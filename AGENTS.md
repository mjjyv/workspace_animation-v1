---
description: Quy tắc kiến trúc, nhận diện nhân vật Fallow, ranh giới 3 pipeline và cổng QA cho media-content-v2.
---

# Media Content v2 — Quy tắc làm việc cho Agent

## 1. Môi trường thực thi
- Luôn làm việc từ thư mục gốc `media-content-v2`.
- Trên máy hiện tại, `node` (v22+) và `pnpm` (10.15+) nằm tại `~/.local/bin`. Nếu shell không tìm thấy `pnpm`/`node`, thêm `export PATH="$HOME/.local/bin:$PATH"` trước khi chạy lệnh.
- Công cụ nền bắt buộc: Python 3.11+, FFmpeg/FFprobe (có `librsvg`, `drawtext`, `libx264`, `prores_ks`, `aac`), font Lato tại `public/fonts/`, và Brave/Chromium (hoặc đặt `BROWSER_EXECUTABLE`) cho Remotion.

## 2. Ranh giới 3 pipeline (không sửa nhầm lớp)
Dự án tách bạch lớp lõi `core/` (`core/fallow/`, `core/svg-rig/`, `core/qa/`) khỏi 3 pipeline độc lập trong `pipelines/`:
1. **Remotion Scripted (`pipelines/remotion/`, `episodes/00-ep00-test/`, `episodes/01-ep01-short/`)**: Dành cho tập theo kịch bản Markdown (ví dụ `01-ep01-short` · 13s, `00-ep00-test` · v2.2 showcase). Sửa `episodes/01-ep01-short/scenes/Birthday.tsx` và `birthdayArt.ts` **chỉ** ảnh hưởng tập có `staging: birthday`, không ảnh hưởng bố cục chung hay phim dài 89s.
2. **Motion Library (`pipelines/motion/`, `gallery/`)**: 12 cảnh động 6s thuần SVG (`viewBox 1200×675`) dựng qua `librsvg` + FFmpeg và xưởng chỉnh `out/motion/index.html`.
3. **Director Long-Form (`pipelines/director/`, `episodes/02-ep01-long/`)**: Phim dài 89s (15 nhịp, 295 mốc từ) xuất tại `out/episodes/02-ep01-long/` với cache SHA-256 tách riêng tại `.cache/director/02-ep01-long/`.

## 3. Phong cách dự án & Bất biến nhận diện (Fallow)
- **Phong cách khoá chuẩn (`local-study/learn-01/animation-style.md`)**: Kết hợp **Nhóm 2** (*Stick Figure & Minimalist Line Art + Flat Vector*) cho nhân vật Fallow và sơ đồ phẳng trên bảng trắng, cùng **Nhóm 6A** (*Kinetic Typography & Data-Driven Motion*) cho chữ động, bảng biểu và đồ thị dữ liệu có gia tốc mượt. Không trộn phong cách 3D/Anime/Claymation.
- **Đầu dùng chung (`core/fallow/head.ts`)**: Giữ đường tròn hở, mảng đất nứt phía dưới và dải trắng uốn phía trên bên phải theo `references/media/fallow-fix.png`. Mặc định dùng biến thể **B** (`mime` — đầu mực đậm có hai mắt sáng). **Không vẽ lông mày**, không thêm chữ vào đầu.
- **Bảng màu & khung hình**: 1920 × 1080, 60 fps; nền giấy `#F8F9FA`, mực `#213242`, xanh ngọc `#178379` (khăn), cam đất `#E36548` (giày). Chừa ≥30–40% khoảng trống, đệm tối thiểu 24 px quanh số liệu, không để thân nhân vật đè chữ/số.
- **Năng lực đa định dạng v2.2 (`pipelines/remotion/`)**: Hỗ trợ 7 loại `OBJ:` (`image`, `kinetic_text`, `react_table`, `manim_alpha`, `chart`, `video`, `gif`) với kích thước `size=hero|large|compact`, **Infinite Canvas** (phân trang `right_canvas`/`left_canvas` 1920×1080 với giới hạn `< 2` khối theo từng trang), **Auto-Dim** (`opacity: 0.25, scale: 0.92` cho khối cũ cùng trang), **Micro-Beat Sync** (tách `actCursor`/`camCursor`, neo chặt theo cụm 2–3 từ `{@keyword}` ở câu ngắn 1,5–4s), **Living Micro-Idle** (thở nhịp kép hữu cơ, chớp mắt + liếc mắt dõi theo `OBJ` và khán giả trong các tập tương tác mà vẫn giữ nguyên `01-ep01-short`/`director`/`motion` đứng tĩnh không lắc chu kỳ), **Dynamic Host Scale** (`sceneScale` thích ứng theo lề trống quanh `OBJ` kết hợp `Auto-Scale` `clamp(zoom^-0.65, 0.35, 1.25)`), **Zero-Occlusion Perched Sit** (tư thế ngồi co chân gọn gàng trên cạnh bảng/cột không che chữ hay số liệu), **Uniform Table Typography** (`DataTable.tsx` dùng cỡ chữ đồng nhất toàn bảng với `tabular-nums`), **Semantic Vector Zoom LOD** (`SemanticZoomOverlay.tsx` tăng chi tiết vector sắc nét khi `zoom > 1.25`), và điều khiển phát/dừng video qua `side_effect` (`media.play`/`media.pause`). Thứ tự lớp cố định: `Z-0` nền → `Z-10` vật thể/media → `Z-20` chữ động → `Z-30` nét đánh dấu → `Z-40` người que → `Z-50` camera.
- **Nhân vật câm, không lắc chu kỳ**: Không khẩu hình; khi đứng trình bày giữ thân ổn định, **không lắc đầu/vai/hông/khăn/gậy theo chu kỳ**. Mắt hướng tới đích trước tay, có lấy đà và điểm dừng.
- **Thuần theo thời gian tuyệt đối**: Mọi tư thế/chuyển động phải tính thuần từ `frame` hoặc `t` (giây) để tua ngược/nhảy frame cho kết quả y hệt. Tách góc khớp (`pipelines/remotion/performance.ts` / `core/svg-rig/rig.mjs`) khỏi lớp vẽ hình (`pipelines/remotion/Host.tsx` / `pipelines/director/art.mjs`).
- **Vật lý đạo cụ & gậy chỉ**: Chân trụ bám đất (không trượt). Gậy là vật cứng gắn với nắm tay thật (`v.hand` / cổ tay) ở mọi frame, giữ độ dài cố định (145 × tỷ lệ ở `director`).

## 4. Hợp đồng dữ liệu, âm thanh & phát hành
- **Âm thanh**: VO đầu vào phải là WAV 48 kHz khớp `word_timestamps.json` / `words.json`. Mục tiêu loudness: **−14 ±1 LUFS** cho tập Remotion có lời (`00-ep00-test`/`01-ep01-short`), **−16,5 LUFS** cho phim Director 89s và Motion 12 cảnh; true peak **≤ −1,5 dBTP**.
- **Không ghi đè bản đã duyệt khi thử nghiệm**: Xuất biến thể vào thư mục riêng (ví dụ `pipelines/motion/render.py --output out/my-cut`). Tạo tập mới bằng `pnpm run episode:new <slug>`. Không tự động đăng xuất bản.
- **Cách ly tư liệu học (`local-study/`)**: Video bên thứ ba (`local-study/update-01/`) và trang `out/episodes/02-ep01-long/learn.html` chỉ dùng cục bộ để đo/đối chiếu, không đóng gói vào bản phát hành `out/releases/media-content-v2-kit.zip`.

## 5. Cổng kiểm tra bắt buộc trước khi báo đạt
- Luôn chạy `pnpm run typecheck` và `pnpm test` sau khi sửa mã.
- Đo QA trên chính tệp MP4 sau mã hoá (`qa.json`, `core/qa/check-baton.sh`, `pixels.json`, `pipelines/motion/verify.py`). Khi thay font tại chỗ cho Director, xoá cache `.cache/director/02-ep01-long` trước khi dựng lại.
- **Tách bạch kỹ thuật và thẩm mỹ**: Kết quả test/QA đạt chỉ xác nhận mặt kỹ thuật; không tự tuyên bố đã khớp âm hoặc diễn xuất tự nhiên khi chưa kiểm tra hình/frame thực tế hoặc còn dùng thời gian nháp.

## 6. Sản xuất nhiều tập

- Dùng [quy trình theo lô](docs/production-series.md) cho tập mới, kiểm tra hồi quy hoặc chuyển tỉ lệ. Mỗi lượt ghi riêng trong `out/batches`. Giữ nguyên tập, video, tài sản nguồn và báo cáo đã duyệt. Không dùng mặc định của lệnh dựng đơn lẻ trên bản duyệt.
- Kiểm tra mã tập, mốc lời, vùng con, giấy phép tài sản và chế độ dựng trước khi xuất. Dùng `--resume` khi nguồn giữ nguyên. Khác đầu vào thì tạo tên lượt khác. Không tự sửa mã kiểm chứng để bỏ qua cổng QA.
- Tập Director mới dùng bố cục của `pipelines/director/series.mjs`. Giữ nhánh dựng riêng của `02-ep01-long`. Dữ liệu, mốc từ và âm thanh đi theo mã tập. Tách ví dụ ngẫu nhiên khỏi nguồn đã duyệt và lưu seed.
- Giữ các thư mục học ở máy cục bộ. Chỉ ghi lại nguyên tắc đã áp dụng và kết quả đo. Phân biệt kết quả kiểm tra kỹ thuật với duyệt biên tập.
