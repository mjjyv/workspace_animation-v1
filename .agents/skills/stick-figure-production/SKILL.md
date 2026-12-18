---
name: stick-figure-production
description: Dựng hoặc sửa tập minh hoạ người que trong media-content-v2, từ kịch bản có mốc lời Việt đến diễn xuất, kiểm tra gậy và MP4.
---

# Quy trình sản xuất hoạt hình người que (`media-content-v2`)

Làm việc từ gốc `media-content-v2`. Nếu shell không thấy `pnpm`/`node`, chạy `export PATH="$HOME/.local/bin:$PATH"`.
Đọc [prompt đạo diễn](../../../docs/prompt.md) trước khi chỉnh sáng tạo và xác định pipeline cho từng tập.

## Khi dựng nhiều tập hoặc demo

Đọc [quy trình theo lô](../../../docs/production-series.md). Kiểm tra danh sách với `pnpm run batch --manifest danh-sach.json --run lan-01 --check`. Dùng lại lệnh với `--resume` thay `--check` khi đầu vào giữ nguyên. Nếu cần thử ngẫu nhiên, thay `--manifest danh-sach.json` bằng `--demo` và lưu số trong `seed.json`. Duyệt từng tệp qua trang HTML, kiểm tra cảnh báo bố cục, phụ đề, ảnh và tiếng. Chỉ bàn giao các mục đạt QA. Ghi rõ các mục lỗi hoặc còn cần kiểm tra bằng mắt.

Tạo Director mới bằng `episode:new` với `--pipeline=director --voice=vo.wav --words=words.json`. Dùng bố cục dữ liệu, quỹ đạo hoặc thẻ chữ, xem lại từ neo và mốc ảnh đại diện. Bản dài dưới đây có dàn cảnh và nhạc riêng.

## 1. Phim dài 89 giây (`pipelines/director/` · `EP01-long`)
Tham chiếu [quy trình dựng](../../../pipelines/director/README.md) và [15 nhịp hình](../../../episodes/02-ep01-long/story.json).

- **Sửa đúng lớp**:
  - Cấu trúc chương/cảnh/poster: `episodes/02-ep01-long/story.json`
  - Mốc lời (295 từ) & xác suất/cặp: `episodes/02-ep01-long/words.json`, `pipelines/director/timeline.mjs`
  - Dáng người & rig: `pipelines/director/art.mjs` (dùng `core/svg-rig/rig.mjs` + `core/fallow/head.ts`)
  - Cảnh theo chương: `episodes/02-ep01-long/scenes/opening.mjs`, `episodes/02-ep01-long/scenes/explain.mjs`, `episodes/02-ep01-long/scenes/proof.mjs`
  - Nhạc/SFX/phụ đề: `pipelines/director/score.mjs`, `pipelines/director/audio.py`, `pipelines/director/subtitles.py`
- **Kiểm nhanh 1 khung trước khi dựng toàn bộ** (ví dụ frame 3330):
  ```bash
  mkdir -p out/check-frame
  node pipelines/director/frames.mjs out/check-frame 3330 3331 1280
  ffmpeg -v error -y -i out/check-frame/0000.svg -frames:v 1 out/check-frame/check.png
  ```
- **Dựng và duyệt**:
  - `pnpm test`
  - `pnpm run director:build` (dựng từng shot có cache tại `.cache/director/02-ep01-long/`, phối âm −16,5 LUFS, QA, rồi chạy bước duyệt). Khi đổi font cục bộ, xoá `.cache/director/02-ep01-long` trước.
  - `pnpm run director:review` (chỉ tái tạo bảng hình, phụ đề, so sánh, pixel QA từ master đã duyệt).
- **Đối chiếu nguồn học `update-01`**: Đọc [nhật ký mốc](../../../docs/learn-01.md) và [mô tả cảnh](../../../specs/guides/scenes.md), chạy `pnpm run director:learn` với MP4 cục bộ tại `local-study/update-01/`. Giữ nguồn học tách khỏi bản phát hành.

## 2. Thư viện 12 phân cảnh động (`pipelines/motion/`)
Tham chiếu [hướng dẫn chuyển động](../../../docs/chuyen-dong.md) và [hợp đồng SVG/rig](../../../pipelines/motion/API.md).

- **Sửa cảnh**: `pipelines/motion/act-a.mjs` (01–04), `pipelines/motion/act-b.mjs` (05–08), `pipelines/motion/act-c.mjs` (09–12). Mỗi hàm thuần nhận `t ∈ [0, 6]` trả SVG `1200×675`, không random/CSS, tương thích `librsvg`. Gắn đạo cụ vào `v.hand`/`v.back` và vẽ lại `v.grip`/`v.backGrip` khi cần.
- **Dựng chuẩn 72s & kiểm tra**:
  ```bash
  pnpm test
  pnpm run motion:build
  ```
- **Thử biến thể từ JSON xưởng** (không ghi đè bản duyệt):
  ```bash
  python3 pipelines/motion/render.py --scene 5 --settings out/motion/examples/fallow.json --output out/my-cut
  ```

## 3. Tập ngắn & tập mới dùng Remotion (`pipelines/remotion/`, `scripts/`, `episodes/<id>/`)
Đọc [kịch bản mẫu chạy được](../../../episodes/01-ep01-short/episode_script.md), [kịch bản kiểm thử đa định dạng](../../../episodes/00-ep00-test/episode_script.md), [đặc tả cú pháp](../../../specs/guides/05-script-syntax-spec.md), [luật không gian & Auto-Pilot](../../../specs/guides/03-autopilot-and-spatial-rules.md), và 3 registry trong `specs/registries/` (`actions_registry.json`, `motion_presets.json`, `sfx_registry.json`).

- **Phong cách khoá chuẩn (`local-study/learn-01/animation-style.md`)**: Nhóm 2 (*Stick Figure & Minimalist Line Art + Flat Vector*) kết hợp Nhóm 6A (*Kinetic Typography & Data-Driven Motion*).
- **Năng lực đa định dạng v2.2**:
  - 7 loại `OBJ:`: `image`, `kinetic_text`, `react_table`, `manim_alpha`, `chart`, `video`, `gif`.
  - **Infinite Canvas**: Đặt vật thể sang trang kế (`pos=right_canvas(1920, 0)` / `left_canvas(...)`) kết hợp `[CAM:pan_to -> <id>]`; giới hạn mật độ `< 2` khối tính riêng theo từng trang canvas.
  - **Auto-Pilot**: `Auto-Dim` (giảm khối cũ cùng trang xuống `opacity: 0.25, scale: 0.92`), `Auto-Scale` (`clamp(zoom^-0.65, 0.35, 1.25)`), `Auto-Idle` (sau 90 frame nghỉ: chớp mắt + dõi mắt về `OBJ` đang bật, không lắc thân), điều khiển phát/dừng video theo `{@anchor}` qua `press_play` (`media.play`) / `pause_frame` (`media.pause`), và giữ thứ tự lớp `Z-30` (nét đánh dấu) dưới `Z-40` (người que).

### Tạo tập mới
1. Chạy `pnpm run episode:new <slug>` rồi dùng mã tập được in ra.
2. Cập nhật `episode_id`, tiêu đề, thời lượng, đường dẫn WAV 48 kHz, `word_timestamps.json`, `regions.json`. **Bỏ `staging: birthday`** nếu dùng bố cục chung (dàn cảnh `birthday` vẽ trực tiếp trong `episodes/01-ep01-short/scenes/Birthday.tsx` và `episodes/01-ep01-short/scenes/birthdayArt.ts`).
3. Kiểm tra media bằng `pnpm run probe public/episodes/<id>/vo.wav --fps=60`.

### Sửa diễn xuất & dựng tập
1. Lập danh sách nhịp theo lời, điểm nhìn, động tác và thời điểm thả. Tách góc khớp (`pipelines/remotion/performance.ts`) khỏi hình vẽ (`pipelines/remotion/Host.tsx`).
2. Kiểm tra trước khi render:
   ```bash
   pnpm run doctor
   pnpm run typecheck
   pnpm test
   pnpm produce validate <id>
   pnpm produce still <id> <frame>
   ```
3. Dựng và kiểm tra:
   - Đầy đủ: `pnpm produce all <id>` (hoặc duyệt nhanh 960×540: `pnpm produce preview <id>`).
   - Chỉ đổi âm thanh (khi khoá hình `picture.json` còn khớp): `pnpm produce master <id>`.
   - Kiểm gậy trên MP4: `bash core/qa/check-baton.sh <id>`. Với EP01 chạy thêm `pnpm run review` và `pnpm run test:baton` (đối chứng âm tính).

## 4. Đóng gói & Bàn giao
- Đóng gói phát hành (tự loại bỏ `local-study` và tệp trung gian ProRes):
  ```bash
  python3 scripts/pack.py
  ```
- Khi bàn giao, luôn báo rõ:
  1. Đường dẫn MP4, bảng khung hình/so sánh và báo cáo QA (`qa.json`, `baton.qa.json`/`pixels.json`).
  2. Tóm tắt thay đổi so với bản trước và các tệp đã sửa.
  3. Tách riêng **kết quả đo kỹ thuật** khỏi **nhận xét diễn xuất** và ghi rõ phần nào còn dùng dữ liệu nháp.
- Khi điều phối nhiều vai trò độc lập (Đạo diễn, Kỹ thuật/Âm thanh, Biên tập/Mỹ thuật), dùng mục **Prompt điều phối công việc** trong [docs/prompt.md](../../../docs/prompt.md); chỉ người điều phối ghi bản master.
