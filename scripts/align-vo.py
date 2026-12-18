#!/usr/bin/env python3
"""Zero-manual-subtitle VO alignment adapter (whisperx/faster-whisper) and offline alignment audit."""
import argparse
import json
import math
import re
import struct
import sys
import unicodedata
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STYLE_SPEC = json.loads((ROOT / 'specs' / 'style-spec.json').read_text(encoding='utf-8'))
FPS = int(STYLE_SPEC['render_spec']['fps'])
MAX_SILENCE_GAP_SEC = float(STYLE_SPEC['pacing_limits']['max_silence_gap_sec'])
MAX_ANCHOR_DRIFT_FRAMES = int(STYLE_SPEC['pacing_limits']['max_anchor_drift_frames'])


def norm_word(text: str) -> str:
    nfc = unicodedata.normalize('NFC', text).lower()
    return re.sub(r'[^\w]+', '', nfc, flags=re.UNICODE).replace('_', '')


def tokenize(text: str) -> list[str]:
    return [tok for tok in (norm_word(part) for part in re.split(r'\s+', text.strip())) if tok]


def load_words(path: Path) -> list[dict]:
    raw = json.loads(path.read_text(encoding='utf-8'))
    if isinstance(raw, list):
        src = raw
    elif isinstance(raw, dict):
        if 'word_segments' in raw:
            src = raw['word_segments']
        elif 'segments' in raw:
            src = [w for seg in raw['segments'] for w in seg.get('words', [])]
        else:
            raise ValueError(f'Unsupported word timestamps structure in {path}')
    else:
        raise ValueError(f'Invalid JSON in {path}')

    words: list[dict] = []
    for idx, item in enumerate(src):
        text = str(item.get('word') or item.get('text') or item.get('w') or '').strip()
        start = item.get('start', item.get('start_s', item.get('s')))
        end = item.get('end', item.get('e'))
        if end is None and start is not None and 'dur_s' in item:
            end = float(start) + float(item['dur_s'])
        if not text or start is None or end is None:
            raise ValueError(f'Invalid word entry #{idx} in {path}')
        words.append({
            'raw': text,
            'norm': norm_word(text),
            'start': float(start),
            'end': float(end),
        })
    return words


def parse_script_vo_and_anchors(script_path: Path) -> tuple[list[dict], list[dict]]:
    lines_out: list[dict] = []
    anchors_out: list[dict] = []
    current_line_idx = -1
    for line_no, raw_line in enumerate(script_path.read_text(encoding='utf-8').splitlines(), start=1):
        stripped = raw_line.strip()
        if stripped.startswith('**VO:**'):
            sentence = stripped[len('**VO:**'):].strip().strip('"“”')
            tokens = tokenize(sentence)
            current_line_idx = len(lines_out)
            lines_out.append({
                'line': line_no,
                'sentence': sentence,
                'tokens': tokens,
            })
        elif stripped.startswith('>') and current_line_idx >= 0:
            for match in re.finditer(r'\{@([^}]+)\}', stripped):
                anchors_out.append({
                    'line': line_no,
                    'vo_index': current_line_idx,
                    'phrase': match.group(1).strip(),
                    'tokens': tokenize(match.group(1)),
                })
    return lines_out, anchors_out


def read_wav_rms(wav_path: Path) -> tuple[int, float, list[float]]:
    """Return (sample_rate, duration_sec, per-10ms RMS energy list)."""
    with wave.open(str(wav_path), 'rb') as wf:
        sr = wf.getframerate()
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        nframes = wf.getnframes()
        raw = wf.readframes(nframes)
    if sw != 2:
        raise ValueError(f'Unsupported WAV sample width {sw * 8}-bit in {wav_path}')
    step = max(1, sr // 100)  # 10 ms bins
    total_samples = len(raw) // 2
    samples = struct.unpack(f'<{total_samples}h', raw)
    bins: list[float] = []
    stride = step * ch
    for i in range(0, len(samples), stride):
        chunk = samples[i:i + stride]
        if not chunk:
            continue
        mean_sq = sum(s * s for s in chunk) / len(chunk)
        bins.append(math.sqrt(mean_sq) / 32768.0)
    return sr, nframes / sr, bins


def format_srt_stamp(sec: float) -> str:
    ms = max(0, round(sec * 1000))
    return f'{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}'


def build_srt(vo_lines: list[dict], words: list[dict]) -> str:
    blocks: list[str] = []
    if vo_lines:
        offset = 0
        for idx, item in enumerate(vo_lines, start=1):
            n = len(item['tokens'])
            group = words[offset:offset + n]
            offset += n
            if not group:
                continue
            start = group[0]['start']
            end = group[-1]['end']
            blocks.append(f'{idx}\n{format_srt_stamp(start)} --> {format_srt_stamp(end)}\n{item["sentence"]}\n')
    else:
        for idx, i in enumerate(range(0, len(words), 7), start=1):
            group = words[i:i + 7]
            start = group[0]['start']
            end = group[-1]['end']
            text = ' '.join(w['raw'] for w in group)
            blocks.append(f'{idx}\n{format_srt_stamp(start)} --> {format_srt_stamp(end)}\n{text}\n')
    return '\n'.join(blocks) + ('\n' if blocks else '')


def run_audit(args) -> int:
    root = args.root.resolve()
    script_path = Path(args.script).resolve() if args.script else None
    words_path = Path(args.words).resolve() if args.words else None
    voice_path = Path(args.voice).resolve() if args.voice else None

    if args.episode:
        ep_dir = root / 'episodes' / args.episode
        if not ep_dir.is_dir():
            raise FileNotFoundError(f'Episode not found: {ep_dir}')
        if not script_path and (ep_dir / 'episode_script.md').is_file():
            script_path = ep_dir / 'episode_script.md'
        if not words_path:
            for cand in ('word_timestamps.json', 'words.json'):
                if (ep_dir / cand).is_file():
                    words_path = ep_dir / cand
                    break
        if not voice_path:
            if script_path:
                m = re.search(r'^voiceover_file:\s*["\']?([^\s"\']+)', script_path.read_text(encoding='utf-8'), re.M)
                if m:
                    cand = root / 'public' / m.group(1).lstrip('/')
                    if cand.is_file():
                        voice_path = cand
            if not voice_path and (ep_dir / 'vo.wav').is_file():
                voice_path = ep_dir / 'vo.wav'

    if not words_path or not words_path.is_file():
        raise FileNotFoundError('Missing --words file (or episode word_timestamps.json / words.json)')

    words = load_words(words_path)
    vo_lines: list[dict] = []
    anchors: list[dict] = []
    if script_path and script_path.is_file():
        vo_lines, anchors = parse_script_vo_and_anchors(script_path)

    script_tokens = [tok for line in vo_lines for tok in line['tokens']]
    word_tokens = [w['norm'] for w in words]

    mismatches: list[dict] = []
    matched = 0
    if script_tokens:
        limit = min(len(script_tokens), len(word_tokens))
        for i in range(limit):
            if script_tokens[i] == word_tokens[i]:
                matched += 1
            else:
                mismatches.append({'index': i, 'script': script_tokens[i], 'aligned': word_tokens[i]})
        match_ratio = round(matched / max(len(script_tokens), len(word_tokens)), 4)
    else:
        matched = len(word_tokens)
        match_ratio = 1.0

    # Detect inter-word silence gaps > max_silence_gap_sec
    silence_gaps: list[dict] = []
    for i in range(1, len(words)):
        gap = words[i]['start'] - words[i - 1]['end']
        if gap > MAX_SILENCE_GAP_SEC:
            silence_gaps.append({
                'after_word_index': i - 1,
                'after_word': words[i - 1]['raw'],
                'before_word': words[i]['raw'],
                'start_s': round(words[i - 1]['end'], 3),
                'end_s': round(words[i]['start'], 3),
                'gap_s': round(gap, 3),
            })

    # Optional WAV energy verification
    wav_info = None
    rms_bins: list[float] = []
    if voice_path and voice_path.is_file():
        sr, dur_s, rms_bins = read_wav_rms(voice_path)
        wav_info = {
            'file': str(voice_path.relative_to(root)) if voice_path.is_relative_to(root) else str(voice_path),
            'sample_rate': sr,
            'duration_s': round(dur_s, 3),
            'exceeds_wav': words[-1]['end'] > dur_s + 0.02 if words else False,
        }

    # Audit {@anchor} resolution & acoustic onset drift
    line_offsets: list[int] = []
    off = 0
    for item in vo_lines:
        line_offsets.append(off)
        off += len(item['tokens'])

    anchor_results: list[dict] = []
    anchor_failures = 0
    for anc in anchors:
        lo = line_offsets[anc['vo_index']]
        n = len(vo_lines[anc['vo_index']]['tokens'])
        segment = words[lo:lo + n]
        seq = anc['tokens']
        hits = [
            i for i in range(len(segment) - len(seq) + 1)
            if all(segment[i + j]['norm'] == seq[j] for j in range(len(seq)))
        ]
        if len(hits) != 1:
            anchor_failures += 1
            anchor_results.append({
                'line': anc['line'],
                'phrase': anc['phrase'],
                'status': 'FAIL',
                'reason': 'missing' if not hits else 'ambiguous',
            })
            continue
        hit_word = segment[hits[0]]
        frame_idx = round(hit_word['start'] * FPS)
        drift_frames = 0
        if rms_bins:
            bin_idx = min(len(rms_bins) - 1, max(0, int(hit_word['start'] * 100)))
            window = rms_bins[bin_idx:min(len(rms_bins), bin_idx + 12)]
            peak = max(window) if window else 0.0
            if peak > 0.005:
                # Find first bin within window exceeding 15% of local peak
                onset_rel = next((k for k, v in enumerate(window) if v >= peak * 0.15), 0)
                drift_frames = round(onset_rel * 0.01 * FPS)
        anchor_results.append({
            'line': anc['line'],
            'phrase': anc['phrase'],
            'start_s': round(hit_word['start'], 3),
            'frame': frame_idx,
            'drift_frames': drift_frames,
            'within_tolerance': drift_frames <= MAX_ANCHOR_DRIFT_FRAMES,
            'status': 'PASS',
        })

    if args.emit_srt:
        srt_path = Path(args.emit_srt)
        srt_path.parent.mkdir(parents=True, exist_ok=True)
        srt_path.write_text(build_srt(vo_lines, words), encoding='utf-8')

    status = 'PASS'
    if mismatches or anchor_failures > 0 or (wav_info and wav_info['exceeds_wav']):
        status = 'FAIL'

    report = {
        'status': status,
        'mode': 'audit',
        'episode': args.episode,
        'words_count': len(words),
        'script_tokens_count': len(script_tokens),
        'match_ratio': match_ratio,
        'mismatch_count': len(mismatches),
        'mismatches': mismatches[:20],
        'max_silence_gap_limit_s': MAX_SILENCE_GAP_SEC,
        'silence_gap_count': len(silence_gaps),
        'silence_gaps': silence_gaps,
        'anchor_count': len(anchor_results),
        'anchor_failures': anchor_failures,
        'max_anchor_drift_limit_frames': MAX_ANCHOR_DRIFT_FRAMES,
        'anchors': anchor_results,
        'wav': wav_info,
        'emitted_srt': str(args.emit_srt) if args.emit_srt else None,
    }

    if args.as_json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        print(
            f"ALIGN AUDIT [{status}] · words={len(words)} · match={match_ratio * 100:.1f}% "
            f"· anchors={len(anchor_results)} (fail={anchor_failures}) "
            f"· silence_gaps(>{MAX_SILENCE_GAP_SEC}s)={len(silence_gaps)}"
        )
        for g in silence_gaps:
            print(f"  [GAP] {g['start_s']}s -> {g['end_s']}s ({g['gap_s']}s) between {g['after_word']!r} and {g['before_word']!r}")
        for m in mismatches[:10]:
            print(f"  [MISMATCH] #{m['index']}: script={m['script']!r} vs aligned={m['aligned']!r}", file=sys.stderr)
    return 0 if status == 'PASS' else 1


def run_align(args) -> int:
    backend = None
    for mod_name in ('whisperx', 'faster_whisper'):
        try:
            __import__(mod_name)
            backend = mod_name
            break
        except ImportError:
            continue

    if backend is None:
        msg = (
            'Forced alignment backend not installed (whisperx / faster-whisper). '
            'Install in an isolated venv: python3 -m venv .venv && .venv/bin/pip install faster-whisper. '
            'For offline timestamp & anchor checks without GPU, use: python3 scripts/align-vo.py audit --episode <id>'
        )
        if args.as_json:
            print(json.dumps({'status': 'UNAVAILABLE', 'mode': 'align', 'message': msg}, ensure_ascii=False, indent=2))
        else:
            print(msg, file=sys.stderr)
        return 2

    wav_path = Path(args.voice).resolve()
    if not wav_path.is_file():
        raise FileNotFoundError(f'Missing WAV input: {wav_path}')

    words_out: list[dict] = []
    if backend == 'faster_whisper':
        from faster_whisper import WhisperModel  # type: ignore
        model = WhisperModel(args.model, device=args.device, compute_type='int8')
        segments, _ = model.transcribe(str(wav_path), language=args.language, word_timestamps=True)
        for seg in segments:
            for w in (seg.words or []):
                words_out.append({
                    'text': w.word.strip(),
                    'start_s': round(float(w.start), 3),
                    'dur_s': round(max(0.02, float(w.end) - float(w.start)), 3),
                })
    else:
        import whisperx  # type: ignore
        audio = whisperx.load_audio(str(wav_path))
        model = whisperx.load_model(args.model, args.device, language=args.language)
        result = model.transcribe(audio)
        align_model, metadata = whisperx.load_align_model(language_code=args.language, device=args.device)
        aligned = whisperx.align(result['segments'], align_model, metadata, audio, args.device)
        for w in aligned.get('word_segments', []):
            if 'start' in w and 'end' in w:
                words_out.append({
                    'text': str(w['word']).strip(),
                    'start_s': round(float(w['start']), 3),
                    'dur_s': round(max(0.02, float(w['end']) - float(w['start'])), 3),
                })

    out_words = Path(args.out_words)
    out_words.parent.mkdir(parents=True, exist_ok=True)
    out_words.write_text(json.dumps(words_out, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    if args.out_srt:
        normalized = [{'raw': w['text'], 'norm': norm_word(w['text']), 'start': w['start_s'], 'end': w['start_s'] + w['dur_s']} for w in words_out]
        Path(args.out_srt).write_text(build_srt([], normalized), encoding='utf-8')
    print(f'ALIGN PASS ({backend}) · {len(words_out)} words -> {out_words}')
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)

    p_audit = sub.add_parser('audit', help='Offline audit of script vs word_timestamps, silence gaps, anchors and optional SRT emission')
    p_audit.add_argument('--episode', help='Episode ID under episodes/<id>')
    p_audit.add_argument('--script', help='Path to episode_script.md')
    p_audit.add_argument('--words', help='Path to word_timestamps.json or words.json')
    p_audit.add_argument('--voice', help='Optional path to 48 kHz WAV file')
    p_audit.add_argument('--emit-srt', help='Optional output path to generate .vi.srt automatically')
    p_audit.add_argument('--root', type=Path, default=ROOT)
    p_audit.add_argument('--json', action='store_true', dest='as_json')

    p_align = sub.add_parser('align', help='Run forced alignment via whisperx or faster-whisper when installed')
    p_align.add_argument('--voice', required=True, help='Input 48 kHz WAV file')
    p_align.add_argument('--out-words', required=True, help='Output word_timestamps.json path')
    p_align.add_argument('--out-srt', help='Optional output SRT path')
    p_align.add_argument('--language', default='vi')
    p_align.add_argument('--model', default='small')
    p_align.add_argument('--device', default='cpu')
    p_align.add_argument('--json', action='store_true', dest='as_json')

    args = parser.parse_args()
    if args.command == 'audit':
        return run_audit(args)
    return run_align(args)


if __name__ == '__main__':
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f'align-vo error: {exc}', file=sys.stderr)
        raise SystemExit(2)
