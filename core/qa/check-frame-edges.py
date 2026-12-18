#!/usr/bin/env python3
"""Fast safe-margin edge QA for PNG stills and MP4 videos using style-spec.json thresholds.

Uses input-side fast seeking (-ss before -i) so scanning 10-15 held frames across a 2-minute
60fps MP4 completes in ~1-2 seconds instead of decoding linearly from frame 0.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import subprocess as sp
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STYLE_SPEC = json.loads((ROOT / 'specs' / 'style-spec.json').read_text(encoding='utf-8'))
DEFAULT_BG = STYLE_SPEC['palette_60_30_10']['paper']['hex']
DEFAULT_MARGIN_16_9 = int(STYLE_SPEC['safe_zones']['16:9']['margin_px'])
DEFAULT_MARGIN_9_16 = int(STYLE_SPEC['safe_zones']['9:16']['margin_px'])
VIDEO_EXTS = {'.mp4', '.mov', '.mkv', '.webm', '.m4v'}


def probe_video(media_path: Path) -> dict:
    out = sp.check_output(
        [
            'ffprobe', '-v', 'error', '-select_streams', 'v:0',
            '-show_entries', 'stream=width,height,r_frame_rate,nb_frames,duration',
            '-of', 'json', str(media_path),
        ],
        text=True,
    )
    stream = json.loads(out)['streams'][0]
    w, h = int(stream['width']), int(stream['height'])
    rate_parts = stream.get('r_frame_rate', '60/1').split('/')
    fps = float(rate_parts[0]) / float(rate_parts[1]) if len(rate_parts) == 2 and float(rate_parts[1]) else 60.0
    nb_frames = int(stream['nb_frames']) if str(stream.get('nb_frames', '')).isdigit() else None
    duration = float(stream['duration']) if stream.get('duration') not in (None, 'N/A') else None
    if nb_frames is None and duration is not None:
        nb_frames = max(1, round(duration * fps))
    return {'width': w, 'height': h, 'fps': fps, 'nb_frames': nb_frames or 1, 'duration': duration}


def select_held_frames(
    media_path: Path,
    info: dict,
    timeline_path: Path | None = None,
    story_path: Path | None = None,
    max_samples: int = 12,
) -> list[int]:
    """Choose representative held frames (avoiding frame-0 entrance walk and active camera transitions)."""
    total = info['nb_frames']
    fps = info['fps']

    # 1. Director story.json: sample poster timestamps (the curated held moments of every shot)
    if story_path and story_path.is_file():
        story = json.loads(story_path.read_text(encoding='utf-8'))
        story_fps = float(story.get('fps', fps))
        candidates = []
        for shot in story.get('shots', []):
            if 'poster' in shot:
                f = min(total - 1, max(1, round(float(shot['poster']) * story_fps)))
                candidates.append(f)
        if candidates:
            return sorted(set(candidates))

    # 2. Remotion timeline_sync.json: sample midpoints of held OBJ/ACT segments when camera is static
    if timeline_path and timeline_path.is_file():
        tl = json.loads(timeline_path.read_text(encoding='utf-8'))
        events = tl.get('events', [])
        cam_ranges = [(e['start'], e['end']) for e in events if e.get('kind') == 'CAM']
        sweep_ranges = [(e['start'], e['end']) for e in events if e.get('name') == 'sweep_clear']
        skip_ranges = cam_ranges + sweep_ranges

        def is_transition(frame_idx: int) -> bool:
            if frame_idx < min(round(fps * 1.2), total // 4):
                return True
            return any(a <= frame_idx <= b for a, b in skip_ranges)

        # Prefer settled frames right after ACTs or midpoints of held spans
        held: list[int] = []
        for e in events:
            if e.get('kind') == 'ACT' and e.get('name') not in ('sweep_clear', 'walk_to', 'sit_on'):
                cand = min(total - 1, e['end'] + 4)
                if not is_transition(cand):
                    held.append(cand)
        if not held:
            for e in events:
                if e.get('kind') == 'OBJ':
                    cand = min(total - 1, e['start'] + 20)
                    if not is_transition(cand):
                        held.append(cand)
        held = sorted(set(held))
        if held:
            if len(held) <= max_samples:
                return held
            step = (len(held) - 1) / (max_samples - 1)
            return sorted({held[round(i * step)] for i in range(max_samples)})

    # 3. Generic MP4 fallback: evenly spaced interior frames (10% .. 90%)
    if total <= 1:
        return [0]
    count = min(max_samples, max(1, total - 1))
    lo = max(1, round(total * 0.10))
    hi = max(lo, round(total * 0.90))
    if count == 1 or lo == hi:
        return [lo]
    step = (hi - lo) / (count - 1)
    return sorted({min(total - 1, round(lo + i * step)) for i in range(count)})


def decode_frame_rgb_fast(media_path: Path, info: dict, frame_index: int | None = None) -> bytes:
    """Decode a single frame using fast input-side seeking (-ss before -i) for videos."""
    w, h, fps = info['width'], info['height'], info['fps']
    is_video = media_path.suffix.lower() in VIDEO_EXTS
    cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-threads', '1']
    if is_video and frame_index is not None and frame_index > 0:
        # Fast keyframe seek before -i, then exact frame grab
        seek_sec = frame_index / fps
        cmd += ['-ss', f'{seek_sec:.6f}']
    cmd += ['-i', str(media_path), '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = sp.check_output(cmd)
    expected = w * h * 3
    if len(raw) != expected:
        raise ValueError(f'Expected {expected} bytes from {media_path} (frame={frame_index}), got {len(raw)}')
    return raw


def parse_hex_color(value: str) -> tuple[int, int, int]:
    clean = value.lstrip('#')
    if len(clean) != 6:
        raise ValueError(f'Invalid RGB hex color: {value}')
    return int(clean[0:2], 16), int(clean[2:4], 16), int(clean[4:6], 16)


def scan_rgb_edges(
    w: int,
    h: int,
    raw: bytes,
    margin: int = 24,
    bg: tuple[int, int, int] = (0xF8, 0xF9, 0xFA),
    tol: int = 22,
    min_pixels: int = 12,
    ignore_entry_band: bool = False,
) -> list[dict]:
    if margin <= 0 or margin * 2 >= min(w, h):
        raise ValueError(f'Margin {margin} out of range for {w}x{h}')
    br, bg_c, bb = bg
    lo_r, hi_r = br - tol, br + tol
    lo_g, hi_g = bg_c - tol, bg_c + tol
    lo_b, hi_b = bb - tol, bb + tol
    row_stride = w * 3

    # When ignore_entry_band is enabled on horizontal 16:9 frames, exclude the lower floor/foot
    # entrance strip (y >= 75% of height) on left/right edges so walking-in shoes/shadows don't false-alarm.
    side_y_end = int(h * 0.75) if (ignore_entry_band and w > h) else (h - margin)

    strips = {
        'top': (0, w, 0, margin),
        'bottom': (0, w, h - margin, h),
        'left': (0, margin, margin, side_y_end),
        'right': (w - margin, w, margin, side_y_end),
    }
    violations: list[dict] = []
    for edge, (x0, x1, y0, y1) in strips.items():
        count = 0
        min_x, min_y, max_x, max_y = w, h, -1, -1
        for y in range(y0, y1):
            row_off = y * row_stride
            idx = row_off + x0 * 3
            for x in range(x0, x1):
                r = raw[idx]
                g = raw[idx + 1]
                b = raw[idx + 2]
                if not (lo_r <= r <= hi_r and lo_g <= g <= hi_g and lo_b <= b <= hi_b):
                    count += 1
                    if x < min_x:
                        min_x = x
                    if y < min_y:
                        min_y = y
                    if x > max_x:
                        max_x = x
                    if y > max_y:
                        max_y = y
                idx += 3
        if count >= min_pixels:
            violations.append({
                'edge': edge,
                'pixels': count,
                'box': [min_x, min_y, max_x, max_y],
            })
    return violations


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', required=True, type=Path, help='PNG image or MP4 video file')
    parser.add_argument('--frames', help='Explicit comma-separated frame indices (overrides held-frame sampling)')
    parser.add_argument('--timeline', type=Path, help='Optional Remotion timeline_sync.json for held-frame selection')
    parser.add_argument('--story', type=Path, help='Optional Director story.json for shot-poster held-frame selection')
    parser.add_argument('--max-samples', type=int, default=12, help='Max held frames to sample automatically (default 12)')
    parser.add_argument('--margin', type=int, default=None, help='Safe margin in pixels (default from specs/style-spec.json)')
    parser.add_argument('--bg', default=DEFAULT_BG, help=f'Expected paper background hex color (default {DEFAULT_BG})')
    parser.add_argument('--tol', type=int, default=22, help='Per-channel RGB tolerance from background (default 22)')
    parser.add_argument('--min-pixels', type=int, default=12, help='Minimum ink pixels in a margin strip to flag (default 12)')
    parser.add_argument('--ignore-entry-band', dest='ignore_entry_band', action='store_true', default=None,
                        help='Ignore lower 25%% left/right floor entrance band on horizontal videos')
    parser.add_argument('--no-ignore-entry-band', dest='ignore_entry_band', action='store_false',
                        help='Strictly check full left/right edges including floor band')
    parser.add_argument('--out', type=Path, help='Optional JSON report output path')
    parser.add_argument('--json', action='store_true', dest='as_json', help='Print JSON report to stdout')
    args = parser.parse_args()

    media = args.input
    if not media.is_file():
        raise FileNotFoundError(f'Input not found: {media}')
    bg = parse_hex_color(args.bg)
    info = probe_video(media)
    w, h = info['width'], info['height']
    is_video = media.suffix.lower() in VIDEO_EXTS
    margin = args.margin if args.margin is not None else (DEFAULT_MARGIN_9_16 if h > w else DEFAULT_MARGIN_16_9)
    ignore_entry = args.ignore_entry_band if args.ignore_entry_band is not None else is_video

    # Auto-discover sibling timeline_sync.json if video and neither --frames nor --timeline/--story was given
    timeline_path = args.timeline
    story_path = args.story
    if is_video and not args.frames and timeline_path is None and story_path is None:
        sibling_tl = media.parent / 'timeline_sync.json'
        if sibling_tl.is_file():
            timeline_path = sibling_tl

    if args.frames:
        frame_list = [int(x.strip()) for x in args.frames.split(',') if x.strip()]
        sampling_mode = 'explicit'
    elif is_video:
        frame_list = select_held_frames(media, info, timeline_path=timeline_path, story_path=story_path, max_samples=args.max_samples)
        sampling_mode = 'story_posters' if story_path else ('timeline_held' if timeline_path else 'interior_uniform')
    else:
        frame_list = [0]
        sampling_mode = 'still'

    def check_one(f_idx: int) -> dict:
        raw = decode_frame_rgb_fast(media, info, f_idx if is_video else None)
        hits = scan_rgb_edges(
            w, h, raw,
            margin=margin, bg=bg, tol=args.tol, min_pixels=args.min_pixels,
            ignore_entry_band=ignore_entry,
        )
        return {
            'frame': f_idx,
            'width': w,
            'height': h,
            'margin_px': margin,
            'violations': hits,
        }

    if len(frame_list) > 1:
        with ThreadPoolExecutor(max_workers=min(4, len(frame_list))) as pool:
            results = list(pool.map(check_one, frame_list))
    else:
        results = [check_one(frame_list[0])]
    failed = sum(1 for r in results if r['violations'])

    report = {
        'status': 'PASS' if failed == 0 else 'FAIL',
        'input': str(media),
        'sampling_mode': sampling_mode,
        'ignore_entry_band': ignore_entry,
        'margin_px': margin,
        'bg': args.bg,
        'style_spec_version': STYLE_SPEC['schemaVersion'],
        'checked_frames': len(results),
        'failed_frames': failed,
        'frames': results,
    }

    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    if args.as_json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        if failed == 0:
            print(f"EDGE PASS · {media} · {len(results)} frame ({sampling_mode}) sạch biên {margin}px")
        else:
            print(f"EDGE FAIL · {media} · {failed}/{len(results)} frame ({sampling_mode}) chạm biên {margin}px:", file=sys.stderr)
            for item in results:
                for v in item['violations']:
                    print(
                        f"  frame {item['frame']} · cạnh {v['edge']} · {v['pixels']} px · box={v['box']}",
                        file=sys.stderr,
                    )
    return 0 if failed == 0 else 1


if __name__ == '__main__':
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f'check-frame-edges error: {exc}', file=sys.stderr)
        raise SystemExit(2)
