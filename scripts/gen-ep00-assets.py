#!/usr/bin/env python3
"""Deterministic High-DPI Group 2 + Group 6A asset generator for EP00_TEST.

Generates:
- public/episodes/00-ep00-test/media/img/lab_polaroid.png (1600x1000 RGBA)
- public/episodes/00-ep00-test/media/img/orbit_vector.svg (1400x920 SVG)
- public/episodes/00-ep00-test/media/img/next_video_card.png (1600x1000 RGBA)
- public/episodes/00-ep00-test/media/video/rocket_launch_clip.mp4 (1920x1080, 60fps, 10s, yuv420p)
- public/episodes/00-ep00-test/media/gif/mind_blown_minimal.gif (copied) + .mp4 sidecar (60fps, yuv420p)
- public/episodes/00-ep00-test/manim/blackhole_geodesics.webm (1600x1000, 60fps, 12s, VP9 alpha)
- public/episodes/00-ep00-test/data/cosmic_speeds_table.json
- public/episodes/00-ep00-test/data/visual_processing_chart.json
- episodes/00-ep00-test/regions.json
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import math
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUB = ROOT / "public" / "episodes" / "00-ep00-test"
EP_DIR = ROOT / "episodes" / "00-ep00-test"

# Locked Group 2 + Group 6A Palette
PAPER = "#F8F9FA"
CARD = "#FFFDF8"
SOFT = "#EDF4F3"
SHADOW = "#D9E7E5"
GRID = "#CAD8D7"
INK = "#213242"
MUTED = "#526475"
TEAL = "#178379"
CORAL = "#E36548"
AMBER = "#F59E0B"

# Exact geometry constants shared between art and regions.json
POLAROID_W, POLAROID_H = 1600, 1000
ENDCARD_W, ENDCARD_H = 1600, 1000

ROCKET_W, ROCKET_H = 1920, 1080
PLAY_BTN_BOX = (48, 908, 128, 128)
THRUSTER_BOX = (710, 575, 500, 315)

ORBIT_W, ORBIT_H = 1400, 920
PERIGEE_BOX = (160, 470, 100, 100)  # centered on (210, 520)

BH_W, BH_H = 1600, 1000
EVENT_HORIZON_BOX = (590, 290, 420, 420)  # centered on (800, 500), covers r=210


def norm_box(box: tuple[float, float, float, float], w: float, h: float) -> list[float]:
    x, y, bw, bh = box
    return [round(x / w, 4), round(y / h, 4), round(bw / w, 4), round(bh / h, 4)]


def fallow_head_svg(scale: float = 1.0, look: float = 0.0) -> str:
    """Exact Fallow head SVG from src/head.ts (mime variant, no eyebrows)."""
    ink = "#1c2b38"
    ice = "#f5f7f6"
    y = 1 + look * 4
    return f"""<g transform="scale({scale})" stroke="none" fill="{ink}">
      <circle r="72" stroke="{ink}" stroke-width="5"/>
      <path d="M-68 1 A68 68 0 0 1 41 -54 M55 -39 A68 68 0 0 1 67 13" fill="none" stroke="{ice}" stroke-width="2.8"/>
      <g fill="{ice}">
        <path d="M-68 5 L-55 10 L-48 26 L-38 29 L-26 51 L-29 37 L-21 39 L-15 45 L2 49 L18 66 A68.4 68.4 0 0 1 -68 5Z"/>
        <path d="M-51 12 L-31 17 L-23 23 L-14 23 L-7 27 L12 33 L-14 41 L-19 36 L-31 33 L-36 26 L-46 23Z"/>
        <path d="M-7 43 L16 35 Q20 34 21 30 L28 29 L33 23 L40 22 L48 17 L66 18 A68.4 68.4 0 0 1 22 65 L4 46Z"/>
        <path d="M-40 10 Q-37 -10 -15 -6 Q4 -2 7 -16 Q9 -27 20 -24 Q32 -21 28 -30 Q24 -39 36 -44 Q57 -53 44 -70 C60 -64 61 -46 46 -38 Q36 -33 42 -26 C48 -16 38 -10 29 -11 Q19 -13 17 -6 Q13 11 -13 4 Q-31 -3 -40 10Z" stroke="{ink}" stroke-width="1.6"/>
      </g>
      <g fill="{ice}">
        <ellipse cx="28" cy="{y + 2}" rx="4.6" ry="8.6"/>
        <ellipse cx="52" cy="{y}" rx="4.2" ry="8.1"/>
      </g>
    </g>"""


def render_svg_to_png(svg_text: str, out_png: Path) -> None:
    out_png.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="ep00-svg-") as tmp:
        svg_path = Path(tmp) / "art.svg"
        svg_path.write_text(svg_text, encoding="utf-8")
        subprocess.run(
            ["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", str(svg_path), "-frames:v", "1", "-pix_fmt", "rgba", str(out_png)],
            check=True,
        )


def build_lab_polaroid() -> None:
    """1600x1000 bold full-bleed landscape lab Polaroid (>=90% fill)."""
    dots = "\n".join(
        f'<circle cx="{-640 + c * 64}" cy="{-340 + r * 64}" r="2.6" fill="{GRID}"/>'
        for r in range(10)
        for c in range(21)
    )
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {POLAROID_W} {POLAROID_H}" width="{POLAROID_W}" height="{POLAROID_H}" font-family="Lato, sans-serif" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <clipPath id="photoClip">
          <rect x="-692" y="-386" width="1384" height="632" rx="18"/>
        </clipPath>
      </defs>
      <g transform="translate(800 508) rotate(-1.1)">
        <!-- Polaroid Card (>=90% of 1600x1000) -->
        <rect x="-716" y="-426" width="1464" height="888" rx="30" fill="{SHADOW}"/>
        <rect x="-732" y="-444" width="1464" height="888" rx="30" fill="{CARD}" stroke="{INK}" stroke-width="7"/>

        <!-- Inner Landscape Photo Aperture -->
        <rect x="-692" y="-386" width="1384" height="632" rx="18" fill="{SOFT}"/>
        <g clip-path="url(#photoClip)">
          {dots}
          <!-- Left Lab Beaker & Test Tubes -->
          <g transform="translate(-430 65) scale(1.7)">
            <path d="M-26 -78 H26 M-15 -78 V-32 L-54 46 Q-60 58 -44 64 H44 Q60 58 54 46 L15 -32 V-78" fill="{CARD}" stroke="{INK}" stroke-width="4.5"/>
            <path d="M-40 24 Q0 14 40 24 L46 46 Q48 54 38 56 H-38 Q-48 54 -46 46 Z" fill="{TEAL}" opacity="0.92"/>
            <circle cx="-10" cy="4" r="6" fill="{TEAL}"/>
            <circle cx="12" cy="-14" r="5" fill="{CORAL}"/>
            <circle cx="2" cy="-34" r="3.5" fill="{TEAL}"/>
          </g>

          <!-- Right Atom Motif & Sine Graph -->
          <g transform="translate(430 -25)" fill="none">
            <g stroke="{INK}" stroke-width="5">
              <ellipse rx="115" ry="42" transform="rotate(28)" stroke="{TEAL}"/>
              <ellipse rx="115" ry="42" transform="rotate(-28)" stroke="{CORAL}"/>
              <ellipse rx="115" ry="42" transform="rotate(90)" stroke="{INK}" opacity="0.4"/>
              <circle r="16" fill="{CORAL}" stroke="none"/>
            </g>
            <path d="M-125 145 Q-65 95 0 145 T125 145" stroke="{TEAL}" stroke-width="6"/>
          </g>

          <!-- Center Large Fallow Portrait -->
          <g transform="translate(0 -48) scale(1.82)">
            <path d="M-12 52 Q-2 95 2 155 M-2 104 L-84 140 M2 104 L82 64" fill="none" stroke="{INK}" stroke-width="18"/>
            <circle cx="-84" cy="140" r="11.5" fill="{CARD}" stroke="{INK}" stroke-width="5"/>
            <circle cx="82" cy="64" r="11.5" fill="{CARD}" stroke="{INK}" stroke-width="5"/>
            <path d="M-8 50 q-34 10 -82 8 l10 15 -7 12 Q-46 90 -8 50Z" fill="{TEAL}" stroke="{INK}" stroke-width="4.5"/>
            <path d="M-26 42 q20 6 38 0l-1 16q-17 6 -37 0Z" fill="{TEAL}" stroke="{INK}" stroke-width="4.5"/>
            <g transform="translate(0 -26)">{fallow_head_svg(1.08, 0.08)}</g>
          </g>

          <!-- Photo Top-Right Pill -->
          <rect x="448" y="-354" width="212" height="58" rx="29" fill="{TEAL}"/>
          <text x="554" y="-316" text-anchor="middle" font-size="28" font-weight="900" fill="white" letter-spacing="1.2">LAB #00</text>
        </g>
        <rect x="-692" y="-386" width="1384" height="632" rx="18" fill="none" stroke="{INK}" stroke-width="5.5"/>

        <!-- Bottom Polaroid Caption Bar -->
        <text x="-686" y="334" font-size="68" font-weight="900" fill="{INK}">FALLOW LAB</text>
        <text x="-686" y="394" font-size="36" font-weight="700" fill="{TEAL}">Hồ sơ thí nghiệm · Hệ thống v2.2</text>
        <rect x="412" y="302" width="280" height="72" rx="36" fill="{CORAL}"/>
        <text x="552" y="348" text-anchor="middle" font-size="30" font-weight="900" fill="white">QA VERIFIED</text>

        <!-- Top Washi Tape -->
        <rect x="-132" y="-472" width="264" height="56" rx="6" fill="{TEAL}" opacity="0.94" stroke="{INK}" stroke-width="4.5"/>
      </g>
    </svg>"""
    render_svg_to_png(svg, PUB / "media" / "img" / "lab_polaroid.png")


def build_orbit_vector() -> None:
    """1400x920 pure SVG Kepler orbit diagram with bold perigee & apogee vectors."""
    cx, cy, rx, ry = 710, 520, 500, 310
    c_focal = math.sqrt(rx * rx - ry * ry)  # ~392.3
    earth_x = round(cx - c_focal, 1)       # ~317.7
    perigee_x = cx - rx                    # 210
    apogee_x = cx + rx                     # 1210

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ORBIT_W} {ORBIT_H}" width="{ORBIT_W}" height="{ORBIT_H}" font-family="Lato, sans-serif" stroke-linecap="round" stroke-linejoin="round">
  <rect x="22" y="24" width="1352" height="872" rx="44" fill="{SHADOW}"/>
  <rect x="8" y="8" width="1352" height="872" rx="44" fill="{CARD}" stroke="{INK}" stroke-width="6"/>
  <path d="M64 162 H1308" stroke="{GRID}" stroke-width="3.5"/>
  <text x="68" y="114" font-size="64" font-weight="900" fill="{INK}">Quỹ đạo Elip &amp; Cận điểm</text>
  <rect x="974" y="46" width="334" height="82" rx="41" fill="{TEAL}"/>
  <text x="1141" y="98" text-anchor="middle" font-size="31" font-weight="900" fill="white">ĐỊNH LUẬT KEPLER</text>

  <!-- Reference Axes -->
  <line x1="{perigee_x}" y1="{cy}" x2="{apogee_x}" y2="{cy}" stroke="{GRID}" stroke-width="3.5" stroke-dasharray="12 12"/>
  <line x1="{cx}" y1="{cy - ry}" x2="{cx}" y2="{cy + ry}" stroke="{GRID}" stroke-width="3" stroke-dasharray="10 12"/>

  <!-- Orbital Ellipse -->
  <ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="none" stroke="{INK}" stroke-width="6.5"/>
  <!-- Direction Arrows -->
  <path d="M{cx - 16} {cy - ry - 14} L{cx + 16} {cy - ry} L{cx - 16} {cy - ry + 14}" fill="none" stroke="{TEAL}" stroke-width="6.5"/>
  <path d="M{cx + 16} {cy + ry - 14} L{cx - 16} {cy + ry} L{cx + 16} {cy + ry + 14}" fill="none" stroke="{TEAL}" stroke-width="6.5"/>

  <!-- Earth at Left Focus -->
  <g transform="translate({earth_x} {cy})">
    <circle r="46" fill="{TEAL}" stroke="{INK}" stroke-width="5.5"/>
    <path d="M-24 -18 Q-6 -28 11 -10 Q22 3 3 19 Q-19 24 -27 6 Z" fill="{CARD}" opacity="0.94"/>
    <path d="M16 -28 Q32 -16 29 6 Q18 16 13 0 Z" fill="{CARD}" opacity="0.94"/>
    <text x="0" y="82" text-anchor="middle" font-size="30" font-weight="900" fill="{INK}">Trái Đất</text>
  </g>

  <!-- Perigee Highlight Marker (exact center 210, 520) -->
  <g transform="translate({perigee_x} {cy})">
    <line x1="0" y1="-36" x2="0" y2="-142" stroke="{CORAL}" stroke-width="7"/>
    <path d="M-15 -126 L0 -152 L15 -126" fill="none" stroke="{CORAL}" stroke-width="7"/>
    <circle r="40" fill="{CORAL}" fill-opacity="0.20" stroke="{CORAL}" stroke-width="5"/>
    <circle r="16" fill="{CORAL}" stroke="{CARD}" stroke-width="4.5"/>
    <rect x="-112" y="-248" width="248" height="84" rx="22" fill="{CORAL}"/>
    <text x="12" y="-208" text-anchor="middle" font-size="29" font-weight="900" fill="white">Cận điểm</text>
    <text x="12" y="-176" text-anchor="middle" font-size="23" font-weight="700" fill="white">v_max = 7,8+ km/s</text>
  </g>

  <!-- Apogee Marker & v_min Vector -->
  <g transform="translate({apogee_x} {cy})">
    <line x1="0" y1="22" x2="0" y2="88" stroke="{MUTED}" stroke-width="5"/>
    <path d="M-10 74 L0 94 L10 74" fill="none" stroke="{MUTED}" stroke-width="5"/>
    <circle r="13" fill="{MUTED}" stroke="{CARD}" stroke-width="4"/>
    <text x="-28" y="-24" text-anchor="end" font-size="29" font-weight="900" fill="{MUTED}">Viễn điểm</text>
    <text x="-28" y="10" text-anchor="end" font-size="23" font-weight="700" fill="{MUTED}">v_min</text>
  </g>
</svg>
"""
    out = PUB / "media" / "img" / "orbit_vector.svg"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(svg, encoding="utf-8")


def build_next_video_card() -> None:
    """1600x1000 full-bleed Group 2+6A End-Card (>=92% fill)."""
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ENDCARD_W} {ENDCARD_H}" width="{ENDCARD_W}" height="{ENDCARD_H}" font-family="Lato, sans-serif" stroke-linecap="round" stroke-linejoin="round">
  <rect x="26" y="28" width="1548" height="944" rx="46" fill="{SHADOW}"/>
  <rect x="10" y="12" width="1548" height="944" rx="46" fill="{CARD}" stroke="{INK}" stroke-width="7"/>

  <!-- Top Series Tag -->
  <circle cx="96" cy="96" r="12" fill="{CORAL}"/>
  <text x="128" y="107" font-size="30" font-weight="900" fill="{TEAL}" letter-spacing="1.6">FALLOW SCIENCE · SERIES V2</text>
  <rect x="1308" y="64" width="174" height="64" rx="32" fill="{SOFT}" stroke="{INK}" stroke-width="4.5"/>
  <text x="1395" y="107" text-anchor="middle" font-size="30" font-weight="900" fill="{INK}">TẬP 02</text>

  <!-- Main Heading -->
  <text x="84" y="232" font-size="88" font-weight="900" fill="{INK}">Tập tiếp theo</text>

  <!-- Thumbnail Slot (16:9) -->
  <g transform="translate(84 294)">
    <rect x="12" y="14" width="672" height="378" rx="30" fill="{SHADOW}"/>
    <rect width="672" height="378" rx="30" fill="{SOFT}" stroke="{INK}" stroke-width="6"/>
    <!-- Stylized Space Preview -->
    <circle cx="336" cy="189" r="70" fill="{INK}"/>
    <ellipse cx="336" cy="189" rx="170" ry="52" transform="rotate(-14 336 189)" fill="none" stroke="{CORAL}" stroke-width="7"/>
    <ellipse cx="336" cy="189" rx="126" ry="38" transform="rotate(14 336 189)" fill="none" stroke="{TEAL}" stroke-width="5.5" stroke-dasharray="14 10"/>
    <!-- Play Button -->
    <circle cx="336" cy="189" r="50" fill="{TEAL}" stroke="{CARD}" stroke-width="5.5"/>
    <polygon points="322,166 364,189 322,212" fill="white"/>
    <!-- Duration Chip -->
    <rect x="518" y="302" width="128" height="52" rx="14" fill="{INK}"/>
    <text x="582" y="338" text-anchor="middle" font-size="28" font-weight="900" fill="white">08:42</text>
  </g>

  <!-- Episode Title & Oversized CTA -->
  <g transform="translate(812 316)">
    <text x="0" y="50" font-size="54" font-weight="900" fill="{INK}">Tại Sao Thời Gian Trôi</text>
    <text x="0" y="118" font-size="54" font-weight="900" fill="{INK}">Chậm Gần Hố Đen?</text>
    <text x="0" y="184" font-size="34" font-weight="700" fill="{MUTED}">Thuyết Tương Đối &amp; Lực Hấp Dẫn</text>

    <!-- Primary CTA Pill -->
    <rect x="8" y="242" width="440" height="106" rx="53" fill="{SHADOW}"/>
    <rect x="0" y="232" width="440" height="106" rx="53" fill="{CORAL}" stroke="{INK}" stroke-width="6"/>
    <text x="220" y="300" text-anchor="middle" font-size="42" font-weight="900" fill="white">Xem ngay  ▶</text>
  </g>

  <!-- Clean Footer -->
  <path d="M84 794 H1482" stroke="{GRID}" stroke-width="3.5"/>
  <text x="84" y="866" font-size="32" font-weight="700" fill="{MUTED}">Cảm ơn bạn đã xem! Bấm vào thẻ để chuyển tập.</text>
</svg>
"""
    render_svg_to_png(svg, PUB / "media" / "img" / "next_video_card.png")


def rocket_frame_svg(frame_idx: int, total_frames: int) -> str:
    """1920x1080 Full-HD rocket launch vector frame."""
    t = frame_idx / 60.0
    # Phase timeline:
    # 0.0 - 0.8s: pre-ignition
    # 0.8 - 1.2s: gantry retracts, ignition spark
    # 1.2 - 5.5s: blazing ignition flame bloom inside thruster_zone (peaks 2.0-3.5s)
    # 5.5 - 10.0s: liftoff & rapid ascent
    if t < 0.7:
        retract = 0.0
    elif t < 1.3:
        retract = (t - 0.7) / 0.6
    else:
        retract = 1.0

    if t < 0.8:
        plume = 0.0
    elif t < 1.2:
        plume = (t - 0.8) / 0.4
    elif t <= 5.5:
        bloom = 1.0 + 0.18 * math.exp(-((t - 2.4) / 1.1) ** 2)
        plume = bloom + 0.12 * math.sin(t * 28.0)
    else:
        plume = 1.10 + 0.10 * math.sin(t * 32.0)

    if t < 1.2:
        dy = 44.0
        vib_x = 0.0
    elif t < 4.1:
        dy = 44.0
        vib_x = 3.2 * math.sin(t * 58.0)
    elif t < 5.5:
        u = (t - 4.1) / 1.4
        dy = 44.0 - 44.0 * (u * u)
        vib_x = 2.6 * math.sin(t * 52.0)
    else:
        u = t - 5.5
        dy = -165.0 * u - 140.0 * (u * u)
        vib_x = 1.4 * math.sin(t * 45.0)

    alt_km = max(0.0, (44.0 - dy) * 0.018)
    vel_kms = 0.0 if t < 4.1 else min(11.2, (t - 4.1) * 1.95)
    phase = "CHUẨN BỊ" if t < 0.8 else ("ĐÁNH LỬA!" if t < 5.5 else "CẤT CÁNH")
    phase_col = TEAL if t < 0.8 else CORAL

    dots = "\n".join(
        f'<circle cx="{100 + c * 96}" cy="{80 + r * 96}" r="2.6" fill="{GRID}"/>'
        for r in range(8)
        for c in range(18)
    )

    arm_angle = -retract * 54.0
    smoke_xml = ""
    if t >= 1.0:
        s_scale = min(1.0, (t - 1.0) / 1.0)
        fade = max(0.0, 1.0 - max(0.0, t - 6.2) / 2.2)
        if fade > 0.02:
            drift = min(260.0, (t - 1.0) * 34.0)
            for side in (-1, 1):
                sx = 960 + side * (116 + drift * 0.88)
                sy = 834 - 12 * math.sin(t * 5 + side)
                r1 = 56 * s_scale
                r2 = 42 * s_scale
                smoke_xml += (
                    f'<g opacity="{fade:.2f}">'
                    f'<circle cx="{sx:.1f}" cy="{sy:.1f}" r="{r1:.1f}" fill="{CARD}" stroke="{GRID}" stroke-width="5"/>'
                    f'<circle cx="{sx + side * 58:.1f}" cy="{sy + 14:.1f}" r="{r2:.1f}" fill="{CARD}" stroke="{GRID}" stroke-width="5"/>'
                    f'</g>'
                )

    flame_xml = ""
    if plume > 0.01:
        fh = 232.0 * plume
        fw = 74.0 * min(1.25, 0.72 + 0.34 * plume)
        nozzle_y = 656.0 + dy
        flame_xml = f"""<g transform="translate({960 + vib_x:.1f} {nozzle_y:.1f})">
          <path d="M-{fw:.1f} 0 Q-{fw * 1.18:.1f} {fh * 0.56:.1f} 0 {fh:.1f} Q{fw * 1.18:.1f} {fh * 0.56:.1f} {fw:.1f} 0 Z" fill="{CORAL}"/>
          <path d="M-{fw * 0.70:.1f} 0 Q-{fw * 0.78:.1f} {fh * 0.46:.1f} 0 {fh * 0.80:.1f} Q{fw * 0.78:.1f} {fh * 0.46:.1f} {fw * 0.70:.1f} 0 Z" fill="{AMBER}"/>
          <path d="M-{fw * 0.38:.1f} 0 Q-{fw * 0.42:.1f} {fh * 0.32:.1f} 0 {fh * 0.54:.1f} Q{fw * 0.42:.1f} {fh * 0.32:.1f} {fw * 0.38:.1f} 0 Z" fill="{CARD}"/>
          <ellipse cx="0" cy="{fh * 0.24:.1f}" rx="{fw * 0.26:.1f}" ry="10" fill="white" opacity="0.88"/>
        </g>"""

    px, py, pw, ph = PLAY_BTN_BOX
    pcx, pcy = px + pw / 2, py + ph / 2
    btn_icon = (
        f'<polygon points="{pcx - 13},{pcy - 20} {pcx + 22},{pcy} {pcx - 13},{pcy + 20}" fill="white"/>'
        if t < 0.35
        else f'<rect x="{pcx - 16}" y="{pcy - 18}" width="11" height="36" rx="3" fill="white"/><rect x="{pcx + 5}" y="{pcy - 18}" width="11" height="36" rx="3" fill="white"/>'
    )

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ROCKET_W} {ROCKET_H}" width="{ROCKET_W}" height="{ROCKET_H}" font-family="Lato, sans-serif" stroke-linecap="round" stroke-linejoin="round">
  <rect width="{ROCKET_W}" height="{ROCKET_H}" fill="{SOFT}"/>
  {dots}
  <!-- Launchpad Deck -->
  <rect x="0" y="852" width="{ROCKET_W}" height="228" fill="{SHADOW}"/>
  <line x1="0" y1="852" x2="{ROCKET_W}" y2="852" stroke="{INK}" stroke-width="8"/>
  <rect x="778" y="814" width="364" height="38" rx="12" fill="{INK}"/>

  <!-- Launch Tower -->
  <g stroke="{INK}" stroke-width="8" fill="none">
    <rect x="640" y="290" width="90" height="562" fill="{CARD}"/>
    <path d="M640 394 L730 478 M730 394 L640 478 M640 520 L730 604 M730 520 L640 604 M640 646 L730 730 M730 646 L640 730"/>
    <g transform="translate(730 390) rotate({arm_angle:.2f})">
      <line x1="0" y1="0" x2="152" y2="0" stroke="{TEAL}" stroke-width="13"/>
    </g>
    <g transform="translate(730 538) rotate({arm_angle:.2f})">
      <line x1="0" y1="0" x2="152" y2="0" stroke="{TEAL}" stroke-width="13"/>
    </g>
  </g>

  {smoke_xml}
  {flame_xml}

  <!-- Rocket Body -->
  <g transform="translate({960 + vib_x:.2f} {dy:.2f})">
    <!-- Fins -->
    <path d="M-68 514 L-134 636 L-62 610 Z" fill="{CORAL}" stroke="{INK}" stroke-width="8"/>
    <path d="M68 514 L134 636 L62 610 Z" fill="{CORAL}" stroke="{INK}" stroke-width="8"/>
    <!-- Nozzle -->
    <path d="M-38 610 L-54 660 H54 L38 610 Z" fill="{INK}"/>
    <!-- Fuselage -->
    <path d="M-68 318 Q-68 218 0 176 Q68 218 68 318 V610 H-68 Z" fill="{CARD}" stroke="{INK}" stroke-width="9"/>
    <!-- Nosecone -->
    <path d="M-58 280 Q-46 210 0 176 Q46 210 58 280 Z" fill="{CORAL}" stroke="{INK}" stroke-width="8"/>
    <!-- Teal Band & Porthole -->
    <rect x="-64" y="484" width="128" height="46" fill="{TEAL}" stroke="{INK}" stroke-width="7"/>
    <circle cx="0" cy="382" r="38" fill="{TEAL}" stroke="{INK}" stroke-width="8"/>
    <circle cx="-10" cy="372" r="10" fill="white" opacity="0.78"/>
  </g>

  <!-- Telemetry HUD -->
  <g transform="translate(1372 44)">
    <rect x="8" y="10" width="494" height="192" rx="34" fill="{SHADOW}"/>
    <rect width="494" height="192" rx="34" fill="{CARD}" stroke="{INK}" stroke-width="6.5"/>
    <circle cx="48" cy="56" r="12" fill="{phase_col}"/>
    <text x="76" y="68" font-size="34" font-weight="900" fill="{phase_col}">{phase}</text>
    <text x="34" y="122" font-size="32" font-weight="700" fill="{MUTED}">T+ {t:04.1f}s · ALT {alt_km:04.1f} km</text>
    <text x="34" y="164" font-size="32" font-weight="900" fill="{INK}">VEL {vel_kms:04.1f} km/s</text>
  </g>

  <!-- Play/Pause Hotspot inside play_btn -->
  <g opacity="0.9">
    <circle cx="{pcx}" cy="{pcy}" r="50" fill="{INK}" stroke="{CARD}" stroke-width="6"/>
    {btn_icon}
  </g>
</svg>"""


def build_rocket_video() -> None:
    out_mp4 = PUB / "media" / "video" / "rocket_launch_clip.mp4"
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    total = 600
    with tempfile.TemporaryDirectory(prefix="ep00-rocket-") as tmp:
        tmp_path = Path(tmp)
        def write_one(i: int) -> None:
            (tmp_path / f"{i + 1:04d}.svg").write_text(rocket_frame_svg(i, total), encoding="utf-8")

        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(write_one, range(total)))

        tmp_mp4 = out_mp4.with_suffix(".tmp.mp4")
        subprocess.run(
            [
                "ffmpeg", "-nostdin", "-y", "-loglevel", "error",
                "-framerate", "60", "-i", str(tmp_path / "%04d.svg"),
                "-an", "-c:v", "libx264", "-crf", "16", "-preset", "veryfast",
                "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(tmp_mp4),
            ],
            check=True,
        )
        tmp_mp4.replace(out_mp4)


def cubic_bezier(p0: tuple[float, float], p1: tuple[float, float], p2: tuple[float, float], p3: tuple[float, float], u: float) -> tuple[float, float]:
    m = 1.0 - u
    x = m**3 * p0[0] + 3 * m**2 * u * p1[0] + 3 * m * u**2 * p2[0] + u**3 * p3[0]
    y = m**3 * p0[1] + 3 * m**2 * u * p1[1] + 3 * m * u**2 * p2[1] + u**3 * p3[1]
    return x, y


def blackhole_frame_svg(frame_idx: int, total_frames: int) -> str:
    """1600x1000 High-Res transparent alpha blackhole geodesic simulation."""
    t = frame_idx / 60.0
    cx, cy = 800.0, 500.0
    rot_photon = (t * 22.0) % 360.0
    rot_accretion = (-t * 36.0) % 360.0

    # Geodesic cubic Beziers scaled to 1600x1000 (>=85% fill)
    geodesics = [
        ((38, 108), (560, 112), (900, 154), (1562, 232), TEAL, 0.34),
        ((38, 186), (570, 192), (875, 256), (1562, 410), TEAL, 0.38),
        ((38, 892), (560, 888), (900, 846), (1562, 768), TEAL, 0.34),
        ((38, 814), (570, 808), (875, 744), (1562, 590), TEAL, 0.38),
        ((38, 286), (600, 286), (950, 246), (1410, 860), CORAL, 0.43),
        ((38, 714), (600, 714), (950, 754), (1410, 140), CORAL, 0.43),
        ((38, 394), (460, 394), (620, 372), (742, 464), CORAL, 0.47),
        ((38, 606), (460, 606), (620, 628), (742, 536), CORAL, 0.47),
    ]

    paths_xml = []
    pulses_xml = []
    for idx, (p0, p1, p2, p3, col, spd) in enumerate(geodesics):
        paths_xml.append(
            f'<path d="M{p0[0]} {p0[1]} C{p1[0]} {p1[1]}, {p2[0]} {p2[1]}, {p3[0]} {p3[1]}" '
            f'fill="none" stroke="{col}" stroke-width="5.5" stroke-opacity="0.76"/>'
        )
        for k in range(2):
            u = (t * spd + idx * 0.17 + k * 0.5) % 1.0
            px, py = cubic_bezier(p0, p1, p2, p3, u)
            pulses_xml.append(
                f'<circle cx="{px:.1f}" cy="{py:.1f}" r="10" fill="{col}" stroke="{CARD}" stroke-width="3"/>'
            )

    # Subtle curved spacetime funnel vertical/horizontal grid arcs
    warp_grid = "".join([
        f'<path d="M{gx} 60 Q{gx + (800 - gx) * 0.24:.1f} 500 {gx} 940" fill="none" stroke="{INK}" stroke-width="2" stroke-opacity="0.12"/>'
        for gx in (240, 440, 1160, 1360)
    ])

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BH_W} {BH_H}" width="{BH_W}" height="{BH_H}" font-family="Lato, sans-serif" stroke-linecap="round" stroke-linejoin="round">
  <!-- Transparent Background: NO background rect -->
  {warp_grid}
  <circle cx="{cx}" cy="{cy}" r="340" fill="none" stroke="{INK}" stroke-width="3" stroke-opacity="0.20" stroke-dasharray="10 16"/>
  <circle cx="{cx}" cy="{cy}" r="435" fill="none" stroke="{INK}" stroke-width="2.2" stroke-opacity="0.14" stroke-dasharray="8 18"/>

  <!-- Light Geodesics -->
  {''.join(paths_xml)}
  {''.join(pulses_xml)}

  <!-- Photon Sphere Dashed Ring (r=246) -->
  <g transform="translate({cx} {cy}) rotate({rot_photon:.2f})">
    <circle r="246" fill="none" stroke="{CORAL}" stroke-width="6" stroke-dasharray="24 16"/>
  </g>

  <!-- Accretion Arcs (r=196) -->
  <g transform="translate({cx} {cy}) rotate({rot_accretion:.2f})">
    <path d="M-196 0 A196 196 0 0 1 139 -138" fill="none" stroke="{TEAL}" stroke-width="9" stroke-opacity="0.88"/>
    <path d="M196 0 A196 196 0 0 1 -139 138" fill="none" stroke="{CORAL}" stroke-width="9" stroke-opacity="0.88"/>
  </g>

  <!-- Event Horizon Core (r=164) -->
  <circle cx="{cx}" cy="{cy}" r="164" fill="#172430" stroke="{INK}" stroke-width="9"/>
  <circle cx="{cx}" cy="{cy}" r="154" fill="none" stroke="{TEAL}" stroke-width="3.5" stroke-opacity="0.48"/>

  <!-- Outer Labels (leaving event_horizon clean for Semantic Zoom LOD overlay) -->
  <g font-weight="900" paint-order="stroke" stroke="{PAPER}" stroke-width="10">
    <text x="82" y="72" font-size="34" fill="{TEAL}">Tia sáng bị bẻ cong</text>
    <text x="1150" y="138" font-size="33" fill="{CORAL}">Vòng photon (1.5 Rs)</text>
    <text x="148" y="944" font-size="34" fill="{INK}">Chân trời sự kiện</text>
  </g>
  <path d="M1140 132 L1000 288" fill="none" stroke="{CORAL}" stroke-width="4" stroke-dasharray="7 7"/>
  <path d="M446 930 L664 618" fill="none" stroke="{INK}" stroke-width="4" stroke-dasharray="7 7"/>
</svg>"""


def build_blackhole_webm() -> None:
    out_webm = PUB / "manim" / "blackhole_geodesics.webm"
    out_webm.parent.mkdir(parents=True, exist_ok=True)
    total = 720
    with tempfile.TemporaryDirectory(prefix="ep00-bh-") as tmp:
        tmp_path = Path(tmp)
        def write_one(i: int) -> None:
            (tmp_path / f"{i + 1:04d}.svg").write_text(blackhole_frame_svg(i, total), encoding="utf-8")

        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(write_one, range(total)))

        tmp_webm = out_webm.with_suffix(".tmp.webm")
        subprocess.run(
            [
                "ffmpeg", "-nostdin", "-y", "-loglevel", "error",
                "-framerate", "60", "-i", str(tmp_path / "%04d.svg"),
                "-an", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
                "-crf", "22", "-b:v", "0", "-auto-alt-ref", "0", "-threads", "4",
                str(tmp_webm),
            ],
            check=True,
        )
        tmp_webm.replace(out_webm)


def build_gif_and_sidecar() -> None:
    src_gif = EP_DIR / "media" / "gif" / "mind_blown_minimal.gif"
    dst_gif = PUB / "media" / "gif" / "mind_blown_minimal.gif"
    dst_mp4 = PUB / "media" / "gif" / "mind_blown_minimal.mp4"
    dst_gif.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src_gif, dst_gif)

    tmp_mp4 = dst_mp4.with_suffix(".tmp.mp4")
    subprocess.run(
        [
            "ffmpeg", "-nostdin", "-y", "-loglevel", "error",
            "-i", str(dst_gif),
            "-vf", "scale=700:466:flags=lanczos,fps=60",
            "-an", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(tmp_mp4),
        ],
        check=True,
    )
    tmp_mp4.replace(dst_mp4)


def build_data_and_regions() -> None:
    data_dir = PUB / "data"
    data_dir.mkdir(parents=True, exist_ok=True)

    cosmic_table = [
        ["Chuyển động", "Vận tốc", "Tỉ lệ"],
        ["Âm thanh", "0,34 km/s", "1x"],
        ["Thoát Trái Đất", "11,2 km/s", "33x"],
        ["Quỹ đạo thấp", "7,8 km/s", "23x"],
    ]
    (data_dir / "cosmic_speeds_table.json").write_text(
        json.dumps(cosmic_table, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    chart = {
        "kind": "bar",
        "title": "Độ trễ xử lý thị giác (ms)",
        "unit": "ms",
        "series": [
            {"id": "peak_bar", "label": "Văn bản", "value": 420, "highlight": True},
            {"id": "bar_table", "label": "Bảng số", "value": 310},
            {"id": "bar_diagram", "label": "Sơ đồ", "value": 180},
            {"id": "data_point_min", "label": "Động học 60fps", "value": 75, "highlight": True},
        ],
    }
    (data_dir / "visual_processing_chart.json").write_text(
        json.dumps(chart, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    regions = {
        "img_polaroid_lab": {},
        "vid_rocket_launch": {
            "play_btn": norm_box(PLAY_BTN_BOX, ROCKET_W, ROCKET_H),
            "thruster_zone": norm_box(THRUSTER_BOX, ROCKET_W, ROCKET_H),
        },
        "gif_mindblown": {},
        "img_orbit_diagram": {
            "perigee_point": norm_box(PERIGEE_BOX, ORBIT_W, ORBIT_H),
        },
        "sim_blackhole_light": {
            "event_horizon": norm_box(EVENT_HORIZON_BOX, BH_W, BH_H),
        },
        "card_next_ep": {},
    }
    (EP_DIR / "regions.json").write_text(
        json.dumps(regions, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate deterministic High-DPI EP00_TEST assets.")
    parser.add_argument(
        "--only",
        nargs="+",
        choices=["data", "gif", "images", "rocket", "blackhole"],
        help="Optional subset of asset groups to regenerate.",
    )
    args = parser.parse_args()
    targets = set(args.only) if args.only else {"data", "gif", "images", "rocket", "blackhole"}

    os.chdir(ROOT)
    if "data" in targets:
        build_data_and_regions()
    if "gif" in targets:
        build_gif_and_sidecar()
    if "images" in targets:
        build_lab_polaroid()
        build_orbit_vector()
        build_next_video_card()
    if "rocket" in targets:
        build_rocket_video()
    if "blackhole" in targets:
        build_blackhole_webm()
    print("EP00_TEST assets generated successfully.")


if __name__ == "__main__":
    main()
