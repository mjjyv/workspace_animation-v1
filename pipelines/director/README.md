# Dựng phim có lời và dữ liệu

[Phim](../../out/episodes/02-ep01-long/fallow.mp4) · [Duyệt và ghi chú](../../out/episodes/02-ep01-long/index.html) · [Phụ đề](../../out/episodes/02-ep01-long/fallow.vi.srt) · [Đối chiếu MP4](../../out/episodes/02-ep01-long/compare.mp4) · [Nhật ký learn-01](../../docs/learn-01.md)

## Cách duyệt

Mở `out/episodes/02-ep01-long/index.html` cục bộ. Các tệp trong thư mục đầu ra phải giữ nguyên vị trí tương đối. Dùng phím cách để phát, mũi tên trái và phải để đi từng khung, L để lặp đoạn, M để ghi chú. Đồng hồ hiển thị phút, giây, khung hình ở 60 fps. Xuất Markdown để chuyển góp ý sang máy khác. Ghi chú mặc định nằm trong trình duyệt trên máy hiện tại. Chế độ đặt hai bản cạnh nhau chỉ ghép phần có cùng lời. Phần mở chung tới khoảng 9,5 giây. Câu đáp án ở 19,805 giây bản dài ứng với 9,505 giây bản cũ. MP4 đối chiếu ngắn dùng tiếng bản cũ.

Mở `out/episodes/02-ep01-long/learn.html` khi đang có MP4 nguồn trong dự án. Trang này đặt mẫu và bản mới cạnh nhau ở 11 cặp mốc. Người xem chọn một số, thử phát cả hai rồi bấm **Về mốc** để xem lại. Mỗi video có điều khiển riêng. Trang chỉ đọc tệp cục bộ. Bộ ZIP bỏ video bên thứ ba và trang phụ thuộc vào video đó.

## Lệnh từ thư mục gốc v2

```bash
pnpm test
pnpm run director:build
pnpm run director:review
pnpm run director:learn
```

- `director:build` dựng tập dài, tạo nhạc, ghép chương, đo tệp phát hành rồi chạy toàn bộ bước duyệt. Cần Node hỗ trợ TypeScript trực tiếp, Python 3.11+, FFmpeg có librsvg, drawtext, libx264, AAC, FFprobe, fontconfig và font Lato. Các tệp font có trong [public/fonts](../../public/fonts/). Lần đầu kết xuất từng cảnh độc lập. Lần sau so mã băm của chuỗi SVG, tham số xuất, phiên bản FFmpeg, đường dẫn font và MP4 đã lưu trước khi dùng lại hình. Khi thay font tại chỗ, bỏ thư mục đệm `.cache/director/02-ep01-long` rồi dựng lại. WAV luôn được phối lại.
- `director:review` chạy riêng khi đã có master khớp báo cáo. Tạo bảng hình, phụ đề, MP4 so sánh, trình duyệt và kiểm tra điểm ảnh. Cần cả [bản thử 13 giây](../../out/episodes/01-ep01-short/episode_final.mp4). Khi dựng lại bản ngắn qua Remotion, xem [quy trình gốc](../../README.md).
- `director:learn` là bước độc lập, dùng một MP4, một tệp chép lời và hai tài liệu tại `local-study/update-01/`. Có thể dựng phim Fallow từ ZIP mà không cần video mẫu. Muốn đo phim khác, dùng `python3 pipelines/director/analyze.py input.mp4 out/measurement.json` rồi tự chọn cửa sổ đối chiếu tương ứng. Khi có scenes.md cùng thư mục, mã đo đọc các mốc theo cấu trúc learn-01.
- Kiểm tra nhanh một khung trước khi xuất toàn bộ. Ví dụ dưới đây lấy giây 55,5 của cảnh mạng. Thư mục đích nhận các SVG được đánh số lại từ 0000, khoảng đầu vào bao gồm mốc đầu và loại mốc cuối.

```bash
mkdir -p out/check-frame
node pipelines/director/frames.mjs out/check-frame 3330 3331 1280
ffmpeg -v error -y -i out/check-frame/0000.svg -frames:v 1 out/check-frame/check.png
```

## Chỉnh đúng lớp

| Cần đổi | Đầu vào và giới hạn |
|---|---|
| Câu chuyện, chương, tên cảnh, ảnh đại diện | [story.json](../../episodes/02-ep01-long/story.json) điều khiển `title`, `chapters`, `shots`, `at` và `poster` tính bằng giây. Mỗi cảnh ghi vai trò, điểm nhìn và hàm bố cục. Cảnh có thể dùng cùng hàm qua nhiều câu, nhờ vậy không khởi động lại tư thế. |
| Lời và số liệu | [words.json](../../episodes/02-ep01-long/words.json) có 295 mốc của [WAV](../../episodes/02-ep01-long/vo.wav) 88,704 giây. Nguồn là math-birthday-vo-vi.wav và math-birthday-words-vi.json trong v0. Bản dựng chừa đuôi đến 89 giây. [timeline.mjs](timeline.mjs) xác nhận nhịp, tìm cụm từ, tính xác suất và 22 lần nối. |
| Dáng người và bố cục | [art.mjs](art.mjs) dùng khớp trong [rig.mjs](../../core/svg-rig/rig.mjs), tái sử dụng đầu Fallow. Các bộ góc điều khiển tay trước, gậy, thân, đầu, ánh nhìn, mắt, tay sau và khuỵu chân. Ghi hai lần cùng tư thế để dừng. Tách bước đi bằng `route`. Gậy dài 145 đơn vị nhân tỷ lệ người và vẽ từ nắm tay thật. |
| Cảnh theo lời | [opening.mjs](../../episodes/02-ep01-long/scenes/opening.mjs) phụ trách lịch, phép đoán và đồng xu. [explain.mjs](../../episodes/02-ep01-long/scenes/explain.mjs) vẽ mạng cùng các cặp minh hoạ. [proof.mjs](../../episodes/02-ep01-long/scenes/proof.mjs) phụ trách tích, phần bù, đường cong và cảnh kết. [frames.mjs](frames.mjs) gọi hàm theo giây tuyệt đối, hỗ trợ tua ngược và xuất từng đoạn. |
| Nhạc, lời, phụ đề | [score.mjs](score.mjs) sinh nhạc và tiếng động xác định theo mốc. [audio.py](audio.py) giảm nhạc theo cường độ lời, trộn và đo. [subtitles.py](subtitles.py) ghép 36 câu Việt từ các nhóm từ, viết số gọn. SRT là tệp rời, có thể nạp trong trình phát hỗ trợ. |
| Đối chiếu | [learn-01.json](learn-01.json) nối 11 ý của hai video. [review.mjs](review.mjs) tạo trang nhận góp ý có hình trích từ MP4. [deliver.py](deliver.py) kiểm chương và dựng các tệp kiểm tra. |

Đây là dàn cảnh bằng mã cho chủ đề ngày sinh. Khi thay câu chuyện, giữ bộ khớp, phép nội suy, bộ dựng từng cảnh và cách duyệt. Viết lại số liệu, bố cục, mốc diễn và âm theo lời mới. Đổi `at` chỉ chuyển điểm chọn hàm, không tự co giãn các cử chỉ đã viết theo giây. Các mốc đặc thù EP01 trong [check.mjs](check.mjs), [subtitles.py](subtitles.py), bộ phối âm và đoạn so sánh cũng phải khớp bản thu mới. Tránh ghi đè tập đã duyệt khi thử chủ đề khác.

## Cổng kiểm tra

1. [Kiểm thử](../../tests/director.test.mjs) kiểm mốc, hàm bố cục, thời điểm nốt, số đường thực sự vẽ, xác suất, tư thế giữ và độ dài gậy. [build.py](build.py) kiểm số frame từng tệp trước khi ghép.
2. [QA bản phát](../../out/episodes/02-ep01-long/qa.json) đo H.264, độ phân giải, fps, số frame, mức âm và khoảng đen. [Đo chuyển động](../../out/episodes/02-ep01-long/film.json) dùng cùng cách đo như mẫu. SHA-256 nhận diện đúng tệp.
3. [QA điểm ảnh](../../out/episodes/02-ep01-long/pixels.json) giải mã 5.340 khung xuống 800 × 450, dò sân khấu rỗng, đầu san hô và mười điểm dọc thân gậy. Ở 17 frame mờ cả người từ giây 49,28 đến 49,56 chỉ kiểm hình học gậy. Đối chứng xoá chấm đầu trên bản đệm phải làm phép nhận diện thất bại. Bộ dò không kết luận tư thế đẹp hay quỹ đạo đủ tự nhiên.
4. Duyệt thêm khi tắt tiếng, ở tốc độ thật và 0,5×. Có thể hỏi người xem sau đoạn 00:39–00:55 vì sao 22 lại thành 253. Nếu câu trả lời còn mơ hồ, thử kéo dài cảnh người ở tâm đi về vành trước khi tăng tốc đếm.
