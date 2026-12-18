#!/usr/bin/env python3
"""Scan PNG frames or sampled MP4 frames for non-background ink intruding inside the 24px safe margin."""
import argparse
import json
import subprocess as sp
import sys
from pathlib import Path


def probe_size(media_path: Path) -> tuple[int, int]:
    out = sp.check_output(
        ['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', str(media_path)],
        text=True,
    ).strip()
    w, h = out.split('x')
    return int(w), int(h)


def decode_frame_rgb(media_path: Path, frame_index: int | None = None) -> tuple[int, int, bytes]:
    w, h = probe_size(media_path)
    cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-i', str(media_path)]
    if frame_index is not None:
        cmd += ['-vf', f'select=eq(n\\,{frame_index})', '-vsync', '0']
    cmd += ['-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = sp.check_output(cmd)
    expected = w * h * 3
    if len(raw) != expected:
        raise ValueError(f'Expected {expected} bytes from {media_path} (frame={frame_index}), got {len(raw)}')
    return w, h, raw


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
) -> list[dict]:
    if margin <= 0 or margin * 2 >= min(w, h):
        raise ValueError(f'Margin {margin} out of range for {w}x{h}')
    br, bg_c, bb = bg
    row_stride = w * 3

    def is_ink(idx: int) -> bool:
        return (
            abs(raw[idx] - br) > tol
            or abs(raw[idx + 1] - bg_c) > tol
            or abs(raw[idx + 2] - bb) > tol
        )

    strips = {
        'top': (0, w, 0, margin),
        'bottom': (0, w, h - margin, h),
        'left': (0, margin, margin, h - margin),
        'right': (w - margin, w, margin, h - margin),
    }
    violations: list[dict] = []
    for edge, (x0, x1, y0, y1) in strips.items():
        count = 0
        min_x, min_y, max_x, max_y = w, h, -1, -1
        for y in range(y0, y1):
            row_off = y * row_stride
            for x in range(x0, x1):
                if is_ink(row_off + x * 3):
                    count += 1
                    if x < min_x:
                        min_x = x
                    if y < min_y:
                        min_y = y
                    if x > max_x:
                        max_x = x
                    if y > max_y:
                        max_y = y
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
    parser.add_argument('--frames', help='Comma-separated frame indices to sample when input is a video (e.g. 0,120,240)')
    parser.add_argument('--margin', type=int, default=24, help='Safe margin in pixels (default 24)')
    parser.add_argument('--bg', default='#F8F9FA', help='Expected paper background hex color (default #F8F9FA)')
    parser.add_argument('--tol', type=int, default=22, help='Per-channel RGB tolerance from background (default 22)')
    parser.add_argument('--min-pixels', type=int, default=12, help='Minimum ink pixels in a margin strip to flag (default 12)')
    parser.add_argument('--json', action='store_true', dest='as_json', help='Output JSON report')
    args = parser.parse_args()

    media = args.input
    if not media.is_file():
        raise FileNotFoundError(f'Input not found: {media}')
    bg = parse_hex_color(args.bg)

    frame_list: list[int | None]
    if args.frames:
        frame_list = [int(x.strip()) for x in args.frames.split(',') if x.strip()]
    else:
        frame_list = [None]

    results = []
    failed = 0
    for f_idx in frame_list:
        w, h, raw = decode_frame_rgb(media, f_idx)
        hits = scan_rgb_edges(w, h, raw, margin=args.margin, bg=bg, tol=args.tol, min_pixels=args.min_pixels)
        if hits:
            failed += 1
        results.append({
            'frame': f_idx if f_idx is not None else 0,
            'width': w,
            'height': h,
            'violations': hits,
        })

    report = {
        'status': 'PASS' if failed == 0 else 'FAIL',
        'input': str(media),
        'margin_px': args.margin,
        'bg': args.bg,
        'checked_frames': len(results),
        'failed_frames': failed,
        'frames': results,
    }

    if args.as_json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        if failed == 0:
            print(f"EDGE PASS · {media} · {len(results)} frame sạch biên {args.margin}px")
        else:
            print(f"EDGE FAIL · {media} · {failed}/{len(results)} frame chạm biên {args.margin}px:", file=sys.stderr)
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
