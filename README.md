# Media Content v2 · Hoạt hình minh hoạ 2D

## Dựng theo lô

Xem [hướng dẫn sản xuất nhiều tập](docs/production-series.md) và [các quyết định từ bộ tài liệu 02](docs/study-02.md). Chạy `pnpm run batch --demo --run thu-01 --check`, rồi chạy `pnpm run batch --demo --run thu-01 --resume` để dựng 13 phim thử. Mở `out/batches/thu-01/index.html` để đối chiếu. Dùng tên lượt mới khi thay đầu vào.


**[Xem phim Fallow 89 giây](out/episodes/02-ep01-long/fallow.mp4)** · [Phòng duyệt và ghi chú](out/episodes/02-ep01-long/index.html) · [Đối chiếu 13 giây](out/episodes/02-ep01-long/compare.mp4) · [Phụ đề Việt](out/episodes/02-ep01-long/fallow.vi.srt)

Bản dài “Nghịch lý ngày sinh” dựng theo 4 chương, 15 nhịp và 295 mốc lời Việt. Từ hai tờ lịch đến mạng 253 cặp, mỗi hình giải quyết một phần câu hỏi. [Phân tích 11 đoạn của learn-01](docs/learn-01.md) và [khung dựng phim có lời](pipelines/director/README.md) giải thích các quyết định. Dựng lại bằng `pnpm run director:build`. Để xem mẫu cạnh phim mới, chạy `pnpm run director:learn` với nguồn cục bộ rồi mở `out/episodes/02-ep01-long/learn.html`.

![Các cảnh của phim dài](out/episodes/02-ep01-long/storyboard.png)

## Thư viện chuyển động và tập thử

[Hướng dẫn Fallow Animation Engine](docs/fallow-engine.md) · Ba lệnh cử chỉ mới, dữ liệu khớp, quy tắc chuyển động và cách đối chiếu 17.220 khung hình.

**[Xem 12 cảnh động](out/motion/12-scenes.mp4)** · [Xưởng chỉnh chuyển động](out/motion/index.html) · [Tải từng cảnh và hướng dẫn dựng](docs/chuyen-dong.md)

![12 cảnh động](out/motion/overview.png)

[Xem 01-ep01-short](out/episodes/01-ep01-short/episode_final.mp4) · [Đối chiếu hai bản](out/episodes/01-ep01-short/compare.mp4) · [Bộ hình tĩnh](gallery/index.html) · [Prompt](docs/prompt.md) · [Kế hoạch](docs/ke-hoach.md) · [63 công cụ](docs/cong-cu.md)

Tập thử “Nghịch lý ngày sinh” dài 13 giây. Người dẫn chọn hai người trong nhóm 23 người, nhận ra hai ngày sinh giống nhau, chờ khán giả đoán rồi đưa đáp án. [Kịch bản](episodes/01-ep01-short/episode_script.md) điều khiển thời gian. [Dàn cảnh](episodes/01-ep01-short/scenes/Birthday.tsx) giữ hai gương mặt trên cùng bảng suốt tập. [Chuyển động](pipelines/remotion/performance.ts) tách khỏi [hình nhân vật](pipelines/remotion/Host.tsx).

![Các nhịp chính](out/episodes/01-ep01-short/episode_final.sheet.png)

## Dựng lại từ thư mục này

**Giữ nguyên bản duyệt.** Chạy `pnpm run verify:isolated` để tạo bản sao riêng dưới `.cache/`, dựng hai tập Remotion, 12 cảnh Motion và phim Director rồi kiểm tra các tệp gốc. Các lệnh dựng đơn lẻ bên dưới ghi vào `out/` của thư mục đang chạy. Chỉ chạy trong bản sao nếu đang thử nghiệm.

Tập [showcase 113 giây](episodes/00-ep00-test/episode_script.md) dùng mã `00-ep00-test`. Tập ngắn dùng `01-ep01-short`. Director dùng `02-ep01-long`.

Môi trường đã thử gồm Linux, Node 22.23.4, pnpm 10.15.0, Python 3.13, FFmpeg và FFprobe 7.1.6, Bash và Brave. Có thể đặt BROWSER_EXECUTABLE tới Chromium hoặc Chrome. Cần bộ mã hoá libx264, prores_ks và AAC. Máy mới cần nguồn tải gói hoặc kho pnpm đã lưu.

```bash
pnpm install --frozen-lockfile
pnpm run doctor
pnpm test
pnpm produce validate 01-ep01-short
pnpm produce all 01-ep01-short
pnpm run review
pnpm run test:baton
```

| Việc | Lệnh hoặc tệp |
|---|---|
| Xem trực tiếp với lời đọc, chưa có bản phối cuối | `pnpm dev 01-ep01-short` |
| Xem frame mốc, đánh số từ 0 | `pnpm produce still 01-ep01-short 166` |
| Duyệt nhanh có âm ở 960 × 540 | `pnpm produce preview 01-ep01-short` |
| Tách khâu xuất ProRes, phối âm và kiểm lại | `pnpm produce render 01-ep01-short`, `pnpm produce master 01-ep01-short`, `pnpm produce qa 01-ep01-short` |
| Kiểm tra media | `pnpm run probe public/episodes/01-ep01-short/vo.wav --fps=60` |
| Đọc kết quả | [Timeline](out/episodes/01-ep01-short/timeline_sync.json), [QA MP4](out/episodes/01-ep01-short/episode_final.qa.json), [gậy chỉ](out/episodes/01-ep01-short/baton.qa.json) |
| Sửa bản vẽ mẫu | [Mã xưởng](scripts/gallery.mjs), [giao diện](scripts/gallery.html), sau đó `pnpm run gallery` với gdk-pixbuf-thumbnailer và ImageMagick |
| Tạo lại tài sản gốc | `pnpm run art` và `pnpm run sfx` ghi lại các SVG và âm thanh sinh sẵn. Sao lưu phần tự chỉnh trước khi chạy. |

## Chuyển sang tập mới

Có thể [tạo kịch bản tự động từ lời đọc](docs/script-automation.md) với `--text` hoặc cặp `--voice`, `--words`. Dùng `pnpm run script:check <id>` để rà lời, nhịp và bố cục mà không ghi đầu ra.

1. Chạy `pnpm run episode:new <slug>` để tạo tập Remotion. Bản mẫu có mốc thời gian nháp. Thêm WAV thật và thay mốc trước khi dựng. Tùy chọn `--pipeline=director` nhận WAV và mốc từ để tạo chuỗi cảnh cùng danh sách dựng.
2. Thay lời đọc WAV 48 kHz, kịch bản và word_timestamps.json cùng một bản thu. Dùng regions.json cho các vùng con theo tỉ lệ của hình. Cập nhật hoặc bỏ các vùng cũ. Chạy validate với mã mới.
3. Chọn một mẫu trong [xưởng](gallery/index.html). Đổi đầu, cỡ và màu, tải SVG rồi đưa vào manifest. Xưởng xuất hình tĩnh có nhóm chỉnh sửa. Nếu cần chuyển động từng phần, tách lớp và đặt điểm xoay, tránh gắn cả người dẫn tĩnh lên người dẫn đã có rig.
4. Duyệt hình ở tốc độ thật và khi tắt tiếng. Kiểm tra QA, nguồn tư liệu, quyền giọng đọc trước khi phát hành. [Quy trình dùng lại](.agents/skills/stick-figure-production/SKILL.md).

Thư mục out/ là sản phẩm sinh ra. Bản đóng gói gọn bỏ tệp ProRes và thư viện cài sẵn. Chạy all để tái tạo trung gian. Lệnh review của EP01 cập nhật bảng tư thế và xuất bản so sánh nếu có avant.mp4. Cần FFmpeg hỗ trợ drawtext để ghi nhãn so sánh. Lệnh test:baton cố ý che hình ở frame 438 trên luồng tạm để xác nhận bộ dò bắt đúng lỗi. Dòng FAIL của phép đo giả lập phải đi kèm kết luận PASS của bài thử. Tập khác dùng `bash core/qa/check-baton.sh <id>` nếu cùng thiết kế gậy.

## Đóng gói

Chạy `pnpm produce qa 00-ep00-test` và `pnpm produce qa 01-ep01-short` để đo MP4 và ghi SHA-256 của từng tập. Sau khi hoàn tất review, kiểm tra đối chứng EP01 và dựng 12 cảnh qua `pnpm run motion:build` cùng bản dài qua `pnpm run director:build`, chạy `python3 scripts/pack.py` để tạo out/releases/media-content-v2-kit.zip kèm SHA256SUMS. Dùng `python3 scripts/pack.py --name media-content-v2-phase1.zip` để giữ bản ZIP mặc định. Bản gọn có tài sản, mã nguồn, bản trước và sau, xưởng và tài liệu. Thư mục local-study và trang cần MP4 mẫu được giữ riêng trên máy. Chạy `sha256sum -c SHA256SUMS` từ thư mục đã giải nén để kiểm toàn bộ tệp.
