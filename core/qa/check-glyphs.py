#!/usr/bin/env python3
"""Verify that every rendered Unicode character in an episode or text file exists in Lato TTF fonts."""
import argparse
import json
import re
import struct
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_FONTS = ('Lato-Regular.ttf', 'Lato-Bold.ttf', 'Lato-Black.ttf')
IGNORED_CHARS = {'\n', '\r', '\t', ' ', '\u00a0', '\ufeff'}


def read_ttf_cmap(ttf_path: Path) -> set[int]:
    """Parse TrueType cmap (format 4 & format 12) in pure Python without external dependencies."""
    data = ttf_path.read_bytes()
    if len(data) < 12:
        raise ValueError(f'Invalid TTF file: {ttf_path}')
    num_tables = struct.unpack_from('>H', data, 4)[0]
    cmap_off = None
    for i in range(num_tables):
        tag, _, off, _ = struct.unpack_from('>4sIII', data, 12 + i * 16)
        if tag == b'cmap':
            cmap_off = off
            break
    if cmap_off is None:
        raise ValueError(f'Missing cmap table in {ttf_path}')

    _, num_sub = struct.unpack_from('>HH', data, cmap_off)
    codepoints: set[int] = set()
    for i in range(num_sub):
        plat, enc, sub_off = struct.unpack_from('>HHI', data, cmap_off + 4 + i * 8)
        if not ((plat == 3 and enc in (1, 10)) or plat == 0):
            continue
        pos = cmap_off + sub_off
        fmt = struct.unpack_from('>H', data, pos)[0]
        if fmt == 4:
            seg_count = struct.unpack_from('>H', data, pos + 6)[0] // 2
            end_codes = struct.unpack_from(f'>{seg_count}H', data, pos + 14)
            start_codes = struct.unpack_from(f'>{seg_count}H', data, pos + 16 + 2 * seg_count)
            id_deltas = struct.unpack_from(f'>{seg_count}h', data, pos + 16 + 4 * seg_count)
            id_range_offsets = struct.unpack_from(f'>{seg_count}H', data, pos + 16 + 6 * seg_count)
            for idx in range(seg_count):
                sc, ec, delta, ro = start_codes[idx], end_codes[idx], id_deltas[idx], id_range_offsets[idx]
                if sc == 0xFFFF and ec == 0xFFFF:
                    continue
                for cp in range(sc, ec + 1):
                    if ro == 0:
                        gid = (cp + delta) & 0xFFFF
                    else:
                        ro_pos = pos + 16 + 6 * seg_count + 2 * idx + ro + 2 * (cp - sc)
                        gid = struct.unpack_from('>H', data, ro_pos)[0]
                        if gid != 0:
                            gid = (gid + delta) & 0xFFFF
                    if gid != 0:
                        codepoints.add(cp)
        elif fmt == 12:
            n_groups = struct.unpack_from('>I', data, pos + 12)[0]
            for g in range(n_groups):
                sc, ec, sg = struct.unpack_from('>III', data, pos + 16 + g * 12)
                for cp in range(sc, ec + 1):
                    if sg + (cp - sc) != 0:
                        codepoints.add(cp)
    return codepoints


def load_font_cmaps(fonts_dir: Path) -> dict[str, set[int]]:
    cmaps: dict[str, set[int]] = {}
    for name in DEFAULT_FONTS:
        font_path = fonts_dir / name
        if not font_path.is_file():
            raise FileNotFoundError(f'Missing required font: {font_path}')
        cmaps[name] = read_ttf_cmap(font_path)
    return cmaps


def iter_json_strings(obj, path='$'):
    if isinstance(obj, str):
        yield path, obj
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            yield from iter_json_strings(item, f'{path}[{i}]')
    elif isinstance(obj, dict):
        for k, v in obj.items():
            # Skip non-rendered technical fields
            if k in ('sha256', 'source', 'file', 'voiceover_file', 'bgm_track', 'id', 'pipeline', 'layout'):
                continue
            yield from iter_json_strings(v, f'{path}.{k}')


def collect_episode_files(root: Path, episode_id: str) -> list[Path]:
    ep_dir = root / 'episodes' / episode_id
    if not ep_dir.is_dir():
        raise FileNotFoundError(f'Episode directory not found: {ep_dir}')
    files: list[Path] = []
    for candidate in ('episode_script.md', 'word_timestamps.json', 'story.json', 'words.json'):
        p = ep_dir / candidate
        if p.is_file():
            files.append(p)
    # Include referenced JSON data assets (tables/charts) from episode_script.md
    script_path = ep_dir / 'episode_script.md'
    if script_path.is_file():
        script_text = script_path.read_text(encoding='utf-8')
        for rel in sorted(set(re.findall(r'`(/episodes/[^`\s]+\.json)`', script_text))):
            asset = (root / 'public' / rel.lstrip('/')).resolve()
            if asset.is_file() and asset not in files:
                files.append(asset)
    # Include generated Vietnamese subtitles if present
    out_dir = root / 'out' / 'episodes' / episode_id
    if out_dir.is_dir():
        for srt in sorted(out_dir.glob('*.srt')):
            files.append(srt)
    return files


def check_text_lines(source_label: str, text: str, cmaps: dict[str, set[int]], missing: list[dict]) -> int:
    checked = 0
    for line_no, raw_line in enumerate(text.splitlines(), start=1):
        line = unicodedata.normalize('NFC', raw_line)
        for col_no, ch in enumerate(line, start=1):
            if ch in IGNORED_CHARS or unicodedata.category(ch) in ('Cc', 'Cf'):
                continue
            checked += 1
            cp = ord(ch)
            absent_in = [font for font, cps in cmaps.items() if cp not in cps]
            if absent_in:
                missing.append({
                    'file': source_label,
                    'line': line_no,
                    'column': col_no,
                    'char': ch,
                    'codepoint': f'U+{cp:04X}',
                    'name': unicodedata.name(ch, 'UNKNOWN'),
                    'missing_fonts': absent_in,
                })
    return checked


def check_file(path: Path, root: Path, cmaps: dict[str, set[int]], missing: list[dict]) -> int:
    try:
        label = path.resolve().relative_to(root.resolve()).as_posix()
    except ValueError:
        label = str(path)
    raw = path.read_text(encoding='utf-8')
    if path.suffix == '.json':
        data = json.loads(raw)
        checked = 0
        for json_path, value in iter_json_strings(data):
            checked += check_text_lines(f'{label}:{json_path}', value, cmaps, missing)
        return checked
    return check_text_lines(label, raw, cmaps, missing)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--episode', help='Episode ID under episodes/<id>')
    parser.add_argument('--files', nargs='*', default=[], help='Explicit files to scan')
    parser.add_argument('--text', help='Inline text snippet to check')
    parser.add_argument('--root', type=Path, default=ROOT, help='Workspace root directory')
    parser.add_argument('--fonts-dir', type=Path, help='Directory containing Lato-{Regular,Bold,Black}.ttf')
    parser.add_argument('--json', action='store_true', dest='as_json', help='Output JSON report')
    args = parser.parse_args()

    root = args.root.resolve()
    fonts_dir = (args.fonts_dir or (root / 'public' / 'fonts')).resolve()
    cmaps = load_font_cmaps(fonts_dir)

    targets: list[Path] = []
    if args.episode:
        targets.extend(collect_episode_files(root, args.episode))
    for f in args.files:
        p = Path(f)
        if not p.is_absolute():
            p = (root / p).resolve()
        targets.append(p)

    if not targets and args.text is None:
        parser.error('Specify --episode <id>, --files <path...>, or --text "..."')

    missing: list[dict] = []
    checked_chars = 0
    checked_files: list[str] = []

    for path in targets:
        if not path.is_file():
            raise FileNotFoundError(f'File not found: {path}')
        try:
            checked_files.append(path.resolve().relative_to(root).as_posix())
        except ValueError:
            checked_files.append(str(path))
        checked_chars += check_file(path, root, cmaps, missing)

    if args.text is not None:
        checked_chars += check_text_lines('<inline>', args.text, cmaps, missing)

    report = {
        'status': 'PASS' if not missing else 'FAIL',
        'fonts': {name: len(cps) for name, cps in cmaps.items()},
        'checked_files': checked_files,
        'checked_chars': checked_chars,
        'missing_count': len(missing),
        'missing': missing,
    }

    if args.as_json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        if not missing:
            print(f"GLYPH PASS · {len(checked_files)} tệp · {checked_chars} ký tự khớp 3 font Lato")
        else:
            print(f"GLYPH FAIL · Thiếu {len(missing)} glyph trong Lato:", file=sys.stderr)
            for item in missing[:30]:
                print(
                    f"  {item['file']}:{item['line']}:{item['column']}  {item['char']!r} ({item['codepoint']} {item['name']}) -> thiếu ở {', '.join(item['missing_fonts'])}",
                    file=sys.stderr,
                )
    return 0 if not missing else 1


if __name__ == '__main__':
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f'check-glyphs error: {exc}', file=sys.stderr)
        raise SystemExit(2)
