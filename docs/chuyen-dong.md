# Thư viện chuyển động Fallow

[Phát 12 cảnh liên tiếp](../out/motion/12-scenes.mp4) · [Mở xưởng chỉnh cảnh](../out/motion/index.html) · [Xem toàn bộ bố cục](../out/motion/overview.png)

## Xem và chỉnh

Mỗi cảnh mặc định dài 6 giây. Video 72 giây có 12 chương, nhạc và tiếng động. Không có lời thuyết minh. Mỗi đoạn cũng có MP4 riêng trong bảng dưới. Mở xưởng bằng trình duyệt, chọn một hình nhỏ, bấm **Bật tiếng**. Mặc định xưởng lặp cảnh đang chọn. Chuyển sang **Phát cả 12** nếu muốn xem nối tiếp. Dùng phím cách để dừng hoặc phát, phím trái và phải để đi một frame.

- **Vị trí xuất phát** chỉ thay điểm vào. Đích tương tác giữ nguyên. Lúc chỉnh điểm vào ở cuối cảnh, xưởng tự quay về đầu để thấy ngay thay đổi.
- **Đảo hướng** lật cả bối cảnh, đạo cụ và đường đi. Các nhãn vẫn đọc xuôi. **Dịch ngang**, **Dịch dọc** và **Cỡ cảnh** áp dụng cho toàn khung. Khi phóng to hoặc dịch nhiều, kiểm lại mép khung.
- **Tốc độ** đổi thời lượng. Thước tua vẫn hiển thị giây nguồn 0–6 để đối chiếu đúng động tác. Ở tốc độ 1,25×, clip xuất ra dài 4,8 giây. **Kích thước đầu** giữ trục cổ. Hai màu điều khiển cả khăn, giày và đồ vật đồng màu.
- **Lưu thiết lập** ghi một tệp JSON cho 12 cảnh. Mở lại bằng **Mở thiết lập**. Thay đổi chưa lưu sẽ mất khi đóng trang. **Tải khung SVG** xuất chính hình đang xem. **Tải MP4 gốc** tải bản dựng ban đầu. Muốn lấy phim đã chỉnh, dùng JSON với lệnh dựng bên dưới.
- Xem thử [cảnh 05 đã đảo hướng, đổi điểm vào, cỡ đầu 110% và tốc độ 1,25×](../out/motion/examples/05-remix.mp4) cùng [thiết lập mẫu](../out/motion/examples/fallow.json). Có thể nạp tệp này vào xưởng.

## 12 đoạn phim và mốc duyệt

| Bắt đầu | MP4 riêng | Diễn xuất cần quan sát | Mốc trong cảnh |
|---|---|---|---|
| 00:00 | [01 · Góc làm việc](../out/motion/clips/01-desk.mp4) | Đi đến ghế, hạ người, nghĩ ra ý rồi cầm bút viết. | 2,32 s ngồi, 3,65–5,02 s ngòi bút theo nét |
| 00:06 | [02 · Quỹ đạo](../out/motion/clips/02-orbit.mp4) | Nhún gối rời tiểu hành tinh, đáp xuống và vẫy vệ tinh. | 2,86 s chạm bề mặt, 3,63 s vẫy |
| 00:12 | [03 · Số liệu](../out/motion/clips/03-data.mp4) | Từ phải đi vào, nhìn cột 18 trước khi khoanh 51. | 2,13 s chỉ cột thấp, 3,65–4,71 s khoanh |
| 00:18 | [04 · Sân ga](../out/motion/clips/04-train.mp4) | Đi ngang cùng chuyển động máy, dừng và chào đoàn tàu. | 1,51–4,53 s máy đi theo, 4,32 s vẫy |
| 00:24 | [05 · Chiếc lá](../out/motion/clips/05-botany.mp4) | Từ phải tiến tới chậu cây, nâng kính, theo dõi bọ rùa. | 3,78 s phát hiện, 4,12–5,28 s theo dấu |
| 00:30 | [06 · Đòn bẩy](../out/motion/clips/06-lever.mp4) | Ấn thanh, thả lực, lùi và chờ thanh về ngang. | 1,72 s chạm, 3,72 s cân bằng |
| 00:36 | [07 · Ấm nước](../out/motion/clips/07-kitchen.mp4) | Cúi bật công tắc, ghé tai nghe rồi lùi vì hơi nước. | 1,95 s bấm, 3,56 s bật nắp |
| 00:42 | [08 · Leo núi](../out/motion/clips/08-summit.mp4) | Đi từ góc trái dưới lên phải, chống gậy trên dốc và giơ tay. | 0,12–4,94 s đi, 5,26 s chào |
| 00:48 | [09 · Sóng âm](../out/motion/clips/09-sound.mp4) | Bấm loa, lùi nghe, quan sát thay đổi biên độ rồi tần số. | 1,88 s bấm, 2,88–3,72 s và 4,32–5,26 s đổi biến |
| 00:54 | [10 · Thư viện](../out/motion/clips/10-library.mp4) | Từ phải vào, chọn đúng một cuốn, rút ra rồi mở. | 1,83 s nắm gáy, 3,94–4,75 s mở |
| 01:00 | [11 · Hố đen](../out/motion/clips/11-gravity.mp4) | Bay từ phải lên viền mô hình, giật mình khi điểm sáng tới mép. | 2,02 s ngồi, 4,37 s chạm viền |
| 01:06 | [12 · Mưa](../out/motion/clips/12-rain.mp4) | Hứng giọt mưa, ngước nhìn, xoay cán và bung ô rồi bước đi. | 1,44 s hứng, 2,39–2,80 s mở, 2,93–5,87 s đi |

Cột số liệu là dữ liệu mẫu. Quỹ đạo và hố đen là minh hoạ định tính. Đòn bẩy mô tả hai mômen bằng nhau khi tay đã thả với cùng gia tốc trọng trường, bỏ qua khối lượng thanh. Các chuyển động được biên đạo theo thời gian.

## Dựng lại

Từ thư mục media-content-v2, dùng Node 22.18 trở lên, Python 3.13, FFmpeg có bộ giải mã librsvg, libx264, AAC và FFprobe. Cài Lato trên máy để giữ kích thước chữ khi librsvg vẽ. Cần ImageMagick cho bảng ảnh, pnpm 10.15 với các gói theo lockfile cho xưởng. Bản HTML đã đóng gói tự chứa mã, hình vector và tiếng. Giữ cấu trúc thư mục để các liên kết phim hoạt động.

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm run motion:build
```

Để thử thay đổi, lưu tệp thiết lập từ xưởng hoặc dùng bản mẫu. Xuất sang thư mục mới để giữ nguyên bản đã duyệt.

```bash
python3 pipelines/motion/render.py --scene 5 --settings out/motion/examples/fallow.json --output out/my-cut
python3 pipelines/motion/render.py --settings out/motion/examples/fallow.json --output out/my-reel
```

Lệnh đầu chỉ dựng một cảnh. Lệnh thứ hai dựng đủ 12 cảnh và ghép chương theo thời lượng mới. Xem trong thư mục clips hoặc mở 12-scenes.mp4. Khi tốc độ thay đổi, âm thanh đi cùng nhịp bằng atempo. Nếu đổi mạnh quãng đường, kiểm lại nhịp chân và hiệu ứng. Thay góc, màu hoặc điểm vào có thể làm đạo cụ sát mép.

## Tổ chức mã

- [Bước đi](../core/fallow/locomotion.ts) tính các lần đặt chân trong toạ độ thế giới. [Bộ khớp](../core/svg-rig/rig.mjs) tính khuỷu hai đoạn, hướng tay, gối, tư thế ngồi, biểu cảm và vị trí cầm nắm. [Giao diện lập trình](../pipelines/motion/API.md) nêu quy ước. Đầu chung với EP01 nằm ở [head.ts](../core/fallow/head.ts).
- [01–04](../pipelines/motion/act-a.mjs), [05–08](../pipelines/motion/act-b.mjs) và [09–12](../pipelines/motion/act-c.mjs) định nghĩa chuyển động và hình vector của từng cảnh. [Stage](../pipelines/motion/stage.mjs) dùng cùng hàm vẽ cho video và xưởng. Khi tạo thêm đạo cụ, lấy v.hand hoặc v.back làm mốc và đặt lại v.grip hoặc v.backGrip trên lớp cầm.
- [Âm thanh](../pipelines/motion/sound.mjs) sinh nhạc và hiệu ứng theo mốc cục bộ. [Ghép phim](../pipelines/motion/mix.py) dùng hình độc lập từng cảnh và một bản âm liên tục để tránh khoảng hở do mã hoá AAC từng đoạn. Mục tiêu của phim không lời là −16,5 LUFS. EP01 có lời vẫn dùng −14 LUFS.
- [QA phim](../out/motion/reel.qa.json), [QA 12 clip](../out/motion/clips.qa.json) và [QA chuyển động](../out/motion/motion.qa.json) dành cho bản chuẩn 72 giây. Phép đo độ dịch chuyển dùng hệ 1200 × 675 trước camera. Các kiểm thử đo khớp, bước và mốc thời gian. Nhịp hài, cảm xúc và độ rõ của từng cử chỉ vẫn cần xem ở tốc độ thật.
