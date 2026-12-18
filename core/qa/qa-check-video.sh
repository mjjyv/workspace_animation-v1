#!/usr/bin/env bash
set -euo pipefail

# Black-box Automated Broadcast Video QA Inspector for Antigravity Animation Pipeline.
# Runs ffprobe + EBU R128 loudnorm measurement + blackdetect and outputs structured JSON + PASS/WARN/FAIL.

INPUT=""
EXPECTED_FPS=""
EXPECTED_RES=""
EXPECTED_FRAMES=""
TARGET_LUFS="-14.0"
MAX_TP="-1.0"
OUT_JSON=""

usage() {
  cat <<EOF
Usage: $0 --input <video.mp4> [options]

Options:
  --input <path>            Path to rendered MP4/MOV video (required)
  --expected-fps <24|30>    Optional expected frame rate check
  --expected-res <WxH>      Optional expected resolution check (e.g. 1920x1080 or 1080x1920)
  --target-lufs <-14.0>     Target integrated loudness in LUFS (default: -14.0, tolerance ±1.0 LU)
  --expected-frames <count> Exact expected number of video frames
  --max-tp <-1.0>           Maximum allowed True Peak in dBTP (default: -1.0)
  --out <qa_report.json>    Optional path to write JSON QA report
  -h, --help                Show this help message
EOF
  exit 0
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --) shift ;;
    --input) INPUT="$2"; shift 2 ;;
    --expected-fps) EXPECTED_FPS="$2"; shift 2 ;;
    --expected-res) EXPECTED_RES="$2"; shift 2 ;;
    --expected-frames) EXPECTED_FRAMES="$2"; shift 2 ;;
    --target-lufs) TARGET_LUFS="$2"; shift 2 ;;
    --max-tp) MAX_TP="$2"; shift 2 ;;
    --out) OUT_JSON="$2"; shift 2 ;;
    -h|--help) usage ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done

if [[ -z "$INPUT" || ! -f "$INPUT" ]]; then
  echo "ERROR: --input file is required and must exist." >&2
  exit 1
fi
if [[ -n "$EXPECTED_FRAMES" && ! "$EXPECTED_FRAMES" =~ ^[1-9][0-9]*$ ]]; then
  echo "ERROR: --expected-frames must be a positive integer." >&2
  exit 1
fi

python3 - "$INPUT" "$EXPECTED_FPS" "$EXPECTED_RES" "$EXPECTED_FRAMES" "$TARGET_LUFS" "$MAX_TP" "$OUT_JSON" << 'EOF'
import json, math, os, re, subprocess, sys

inp, exp_fps, exp_res, exp_frames, target_lufs, max_tp, out_json = sys.argv[1:]
target_lufs = float(target_lufs)
max_tp = float(max_tp)

# 1. Stream & container probe
probe = json.loads(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", inp
]).decode())

v_stream = next((s for s in probe["streams"] if s["codec_type"] == "video"), None)
a_stream = next((s for s in probe["streams"] if s["codec_type"] == "audio"), None)

duration = float(probe["format"].get("duration", 0.0))
size_bytes = int(probe["format"].get("size", 0))
bit_rate = int(probe["format"].get("bit_rate", 0))

width = int(v_stream["width"]) if v_stream else 0
height = int(v_stream["height"]) if v_stream else 0
fps_raw = v_stream.get("r_frame_rate", "0/1") if v_stream else "0/1"
num, den = (fps_raw.split("/") if "/" in fps_raw else (fps_raw, "1"))
fps = round(float(num) / float(den), 3) if float(den) else 0.0
v_codec = v_stream.get("codec_name", "") if v_stream else ""
a_codec = a_stream.get("codec_name", "") if a_stream else ""
a_sr = int(a_stream.get("sample_rate", 0)) if a_stream else 0
frame_count = v_stream.get("nb_frames", "") if v_stream else ""
if v_stream and exp_frames and not frame_count.isdigit():
    frame_count = subprocess.check_output([
        "ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0",
        "-show_entries", "stream=nb_read_frames", "-of", "default=nw=1:nk=1", inp,
    ], text=True).strip()
frame_count = int(frame_count) if frame_count.isdigit() else None

# 2. EBU R128 Loudness check
loud_proc = subprocess.run(
    ["ffmpeg", "-hide_banner", "-xerror", "-i", inp, "-map", "0:a:0", "-af", "loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json", "-f", "null", "-"],
    stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True
)
m_loud = re.findall(r'\{[^{}]*"input_i"[^{}]*\}', loud_proc.stderr, re.S)
loud = json.loads(m_loud[-1]) if m_loud else {}
in_i = float(loud.get("input_i", -99.0))
in_tp = float(loud.get("input_tp", 0.0))
in_lra = float(loud.get("input_lra", 0.0))

# 3. Unexpected solid-black segment detection (>= 0.4s black)
blk_proc = subprocess.run(
    ["ffmpeg", "-hide_banner", "-xerror", "-i", inp, "-map", "0:v:0", "-vf", "blackdetect=d=0.4:pix_th=0.05", "-f", "null", "-"],
    stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True
)
black_segments = []
for m in re.finditer(r"black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)", blk_proc.stderr):
    black_segments.append({
        "start_s": float(m.group(1)),
        "end_s": float(m.group(2)),
        "duration_s": float(m.group(3)),
    })

# 4. Evaluate QA Gates
issues = []
warnings = []

if not v_stream:
    issues.append("Missing video stream")
if not a_stream:
    issues.append("Missing audio stream")
if duration <= 0:
    issues.append("Invalid duration <= 0s")
if exp_fps and abs(fps - float(exp_fps)) > 0.05:
    issues.append(f"FPS mismatch: got {fps}, expected {exp_fps}")
if exp_res and f"{width}x{height}" != exp_res:
    issues.append(f"Resolution mismatch: got {width}x{height}, expected {exp_res}")
if exp_frames and frame_count != int(exp_frames):
    issues.append(f"Frame-count mismatch: got {frame_count}, expected {exp_frames}")
if a_stream and (loud_proc.returncode or not m_loud):
    issues.append("Audio loudness measurement failed")
if v_stream and blk_proc.returncode:
    issues.append("Video black-frame analysis failed")
if not math.isfinite(in_i) or abs(in_i - target_lufs) > 1.0:
    issues.append(f"Loudness out of range: {in_i} LUFS (target {target_lufs} ± 1.0 LU)")
if in_tp > max_tp:
    issues.append(f"True Peak exceeds limit: {in_tp} dBTP (max {max_tp} dBTP)")
if a_sr and a_sr != 48000:
    warnings.append(f"Audio sample rate is {a_sr} Hz (48000 Hz recommended for broadcast)")
# Ignore tiny black fade-out in final 1.0s; warn on mid-video black freezes
mid_blacks = [b for b in black_segments if b["start_s"] > 0.5 and b["end_s"] < duration - 1.0]
if mid_blacks:
    warnings.append(f"Detected {len(mid_blacks)} mid-video black segment(s): {mid_blacks}")

status = "FAIL" if issues else ("WARN" if warnings else "PASS")
report = {
    "status": status,
    "file": inp,
    "video": {"codec": v_codec, "width": width, "height": height, "fps": fps, "frame_count": frame_count, "duration_s": round(duration, 3), "bitrate_kbps": round(bit_rate / 1000, 1), "size_mb": round(size_bytes / 1048576, 2)},
    "audio": {"codec": a_codec, "sample_rate": a_sr, "integrated_lufs": in_i if math.isfinite(in_i) else None, "true_peak_dbtp": in_tp if math.isfinite(in_tp) else None, "lra_lu": in_lra if math.isfinite(in_lra) else None},
    "black_segments": black_segments,
    "issues": issues,
    "warnings": warnings,
}

if out_json:
    os.makedirs(os.path.dirname(os.path.abspath(out_json)), exist_ok=True)
    with open(out_json, "w") as f:
        json.dump(report, f, indent=2)

print(json.dumps(report, indent=2))
sys.exit(1 if status == "FAIL" else 0)
EOF
