# Từ learn-01 tới Nghịch lý ngày sinh

[Xem phim 89 giây](../out/episodes/02-ep01-long/fallow.mp4) · [Phòng duyệt](../out/episodes/02-ep01-long/index.html) · [Đối chiếu cùng lời đọc](../out/episodes/02-ep01-long/compare.mp4) · [15 khung chính](../out/episodes/02-ep01-long/storyboard.png) · [Hướng dẫn dựng](../pipelines/director/README.md)

**Điều đáng học nhất là giữ lại thứ người xem đang so sánh.** Trong mẫu, đường chuẩn nằm yên khi cột thay đổi. Trong Fallow, người ở tâm trở về vành tròn. Từ đúng 23 người ấy, người xem thấy 22 đường của một người biến thành 253 đường của cả nhóm. Đây là đoạn nên duyệt đầu tiên, từ 00:29 đến 00:56.

## Nguồn và phạm vi đối chiếu

Đọc đủ bốn tệp ở `local-study/update-01/`. Không thay đổi chúng.

| Tệp | Dùng để làm gì | Điều cần kiểm tra chéo |
|---|---|---|
| MP4 có mã `mq-lTGn-ykM` | Xác định trực tiếp nội dung khung hình, các pha chuyển tiếp, thời gian, độ lớn và động học hình ảnh | Dài 524,516 giây tính theo container. Luồng hình VP9 1920 × 1080 dài 524,466 giây, 15.734 frame, xấp xỉ 30 fps. Âm thanh AAC stereo 44,1 kHz, khoảng −18,7 LUFS và −2,8 dBTP. |
| `mq-lTGn-ykM.txt` | 73 mốc lời, nhận diện lúc đặt câu hỏi, đổi cách giải thích và quay về lời hẹn ban đầu | Mốc theo câu, có câu mới bắt đầu giữa dòng. Dùng khung hình để xác định chính xác lúc chữ xuất hiện. |
| `overview.md` | Ý đồ kể chuyện, vai trò màu, mô hình sáu nhóm thông tin | Các suy đoán về phần mềm, cách lấy dữ liệu và hậu trường không thể xác nhận từ bản phát. |
| `scenes.md` | Đối chiếu 11 phần lớn với hình và lời | Danh sách 11 cụm ý khác với 6 chương hiển thị và số lần cắt cảnh thực tế. Thời lượng và ranh giới được làm tròn, một số khoảng hở khoảng một giây. |

Tôi giải mã toàn bộ MP4, lấy 2.622 mẫu hình ở 5 Hz, xem các dãy khung đại diện xuyên suốt 11 phần và lấy thêm mốc sát các chuyển tiếp. Tôi đo âm thanh trên bản trộn. Tên tiếng động trong tài liệu là gợi ý thiết kế. Không có đường tiếng tách riêng để xác định từng hiệu ứng. Các tuyên bố của video về hoạt động của nền tảng, đặc biệt phần chính sách tương lai, không được dùng làm thông tin đã xác minh.

## Nhật ký quan sát

Mốc trái dưới đây là vị trí kiểm tra trong video gốc. Mốc phải dẫn tới thủ pháp tương ứng trong phim mới. Có thể mở `out/episodes/02-ep01-long/learn.html` với thư mục nguồn còn nguyên, chọn 01–11, bấm **Phát cả hai**. Trang ghép theo mục đích kể chuyện, không ép hai phim dài khác nhau chạy chung tốc độ kể.

| Phần | Chi tiết thấy trên hình mẫu | Cách chuyển vào Fallow |
|---|---|---|
| 01 | 00:00 đã có hai hình dọc. 00:04–00:08 thêm điều kiện giống nhau. 00:09 và 00:12 mới lần lượt lộ hai kết quả. 00:14 đổi phần giữa thành câu hỏi, hai vật ở hai bên vẫn còn. | 00:00 có hai lịch, bánh và dấu hỏi. 00:06,9 mới lật số. Không mở bằng thẻ tiêu đề trống. |
| 02 | 00:15,6 số đếm còn chạy. 00:18 đã đầy lưới. 00:21 một nhóm đổi màu. 00:31 có ô bí mật, đến 00:34 mới xuất hiện phần trăm. | 00:01,2 hai lịch thu lại, 23 gương mặt hiện theo hàng. Trì hoãn kết quả đến sau dự đoán. |
| 03 | 00:43,4 giao diện bình luận trượt lên. 00:44,2 không thấy thanh chương. 00:49 và 00:54 đánh dấu đúng cụm chữ, 01:00 gạch một nhận định. | 00:15,5 cho dự đoán 6% đứng yên. Chờ lời phản bác rồi gạch số, đổi cả nét mặt và nhạc. |
| 04 | 01:06,4 hiện chương một. 01:14 ma trận đã xếp lại. 01:22 và 01:28 giữ cùng trục cột, chỉ định hai nhóm. 01:41 quay lại hai hình mở phim. | 00:35,7 giữ một tâm và 22 đường. Hai nhân vật trên lịch trở lại ở 00:59. |
| 05 | 02:30 có đường cong giả định, 02:32 dấu bác bỏ, 02:35 chuyển thành cột. 03:16–03:19 hình thứ tư chạy lên đầu dãy. | 00:41,7 đưa chính người ở tâm lên vành. Nét san hô đánh dấu cả hai đầu của một đường mới. |
| 06 | 03:43–04:41 giữ dãy tab, đường chuẩn và vị trí trục. Phần nhấn thay đổi giữa cột, con dấu và kính lúp. | 01:12,4–01:17,9 giữ ranh giới của hai phần bù, đổi phía được nhấn. Không cần sáu tab cho một phép tính. |
| 07 | 05:05–05:14 một thẻ vượt lên, thẻ khác rơi xuống. 05:10 số phần trăm vẫn đang chạy, 05:14 mới ổn định. | 00:23,1 đặt đồng xu cạnh kết quả và so với xác suất ra một mặt. Dùng một chuyển động tung rồi dừng. |
| 08 | 05:42 là đám điểm. 05:47 tô nhóm đầu tiên. 05:54 một thanh dài được chọn ra và gắn số. | 01:18 giữ mốc 23 trên đồ thị khi mở rộng tới 70 người. Đường cong tính theo từng cỡ nhóm nguyên. |
| 09 | 06:24 danh sách, 06:29 chuyển thành biểu đồ, 06:35 thêm ngưỡng và 06:47 chốt bằng một tờ ghi chú. | 01:04,5–01:10,8 chuyển từ số người sang thừa số, đưa ra từng tử số trước khi chốt phần trăm. |
| 10 | 07:10 lưới cùng mẫu. 07:14 nội dung kế bên trượt vào. 07:36–07:40 tờ lịch ở đoạn đầu trở lại và các ô cần so được tô riêng. | 00:52,2–01:00,6 trả lời bằng 253 cặp, sau đó đưa hai chân dung ngày 17/6 về giữa ba ví dụ. |
| 11 | 08:21,4 thanh chương đã biến mất. 08:27 vẫn có lời mời tương tác. Khoảng 08:30 chuyển sang cảnh kết, 08:34–08:44 giữ khoảng trống. | 01:22,65 gỡ thanh chương. Kết bằng một đường biến thành cả mạng, người dẫn mở tay và giữ câu trả lời. |

**Sai khác đáng chú ý.** Tài liệu ghi thanh tiến độ từ 00:36. Khung 00:36,4 chưa có, 00:37 đã có, 00:37,6 đang nhấn chương cuối. Đến bình luận nó biến mất và trở lại ở chương một. 02:23 đã bắt đầu chuyển sang chương hai. 04:59,2 đã có số chương bốn. Dùng mốc trong tài liệu để tìm vùng xem rồi đặt mốc dựng theo hình và lời thật.

## Đo nhịp hình

[Đo nguồn](../out/episodes/02-ep01-long/reference.json) · [Đo bản cũ](../out/episodes/02-ep01-long/pilot.json) · [Đo bản mới](../out/episodes/02-ep01-long/film.json) · [Mã đo](../pipelines/director/analyze.py)

Cứ 0,2 giây lấy một ảnh xám 160 × 90 theo thời gian phát. Tính tỷ lệ điểm ảnh đổi ít nhất 26/255 độ sáng so với ảnh trước. Gọi một lần so sánh là ít đổi khi dưới 0,3% điểm ảnh vượt ngưỡng, đổi rộng khi từ 8% trở lên. P90 là mức mà khoảng 90% lượt so sánh không vượt qua. Cửa sổ 13 giây dùng 65 ảnh và 64 hiệu. Chỉ số này cũng phản ứng với cử động diễn viên, diện tích chữ và video lồng bên trong. Không diễn giải nó thành số cú cắt hay tỷ lệ giữ chân.

| Phạm vi đo | Số lượt so | Ít đổi | Đổi rộng | P90 diện tích đổi |
|---|---:|---:|---:|---:|
| Mẫu · 13 giây đầu | 64 | 35,9% | 17,2% | 12,12% |
| EP01 cũ · 13 giây | 64 | 9,4% | 23,4% | 11,30% |
| Fallow mới · 13 giây đầu | 64 | 25,0% | 14,1% | 10,22% |
| Mẫu · toàn phim | 2621 | 55,7% | 8,6% | 6,62% |
| Fallow mới · toàn phim | 444 | 34,7% | 6,1% | 5,56% |

Ở lần dựng dài đầu tiên, chỉ 7,8% lượt so trong 13 giây đầu ít đổi. Sau khi cho người dẫn dừng tay ở các mốc nhìn nhóm người, đọc lịch và chờ người xem đoán, con số này thành 25,0%. Đoạn 13 giây của tập cũ đã đi tới đáp án. Bản mới dành phần cuối của cùng khoảng thời gian để bắt đầu phép chia. Muốn so đúng lời, dùng bản MP4 đặt cạnh nhau hoặc chế độ so sánh trong phòng duyệt.

Mẫu dành nhiều thời gian đọc hơn ở phần kiểm chứng. Trong vùng 03:30–04:59 khoảng 66,1% lượt so sánh ít đổi, còn vùng 05:00–05:35 chỉ 40,0%. Vì thế hãy xem từng đoạn theo ý nghĩa. Tránh buộc mọi câu phải có cùng số lần đổi hình. Bản dài giữ dấu ấn Fallow bằng diễn xuất và nét vẽ. Chỉ có thử nghiệm với người xem mới cho biết mức hấp dẫn thực tế.

## Các quyết định có thể đổi

- **Bố cục.** Mở phim bằng vật thật trong câu chuyện. Sau câu hỏi mới hiện thanh bốn chương. Giữ khoảng trống quanh chữ và vùng bàn tay sắp đi qua. Tắt thanh ở kết bài.
- **Màu.** Mực xanh đen giữ nhận diện. Xanh ngọc chỉ dữ kiện đang xét. San hô đánh dấu một can thiệp hoặc phản bác, vàng đánh dấu điểm nên đọc. Mỗi lần đổi ý còn có nhãn, vị trí, nét gạch hoặc dấu toán học để đọc được khi mất màu.
- **Diễn.** Fallow đứng bên trái khi mở lịch, sang phải khi cân nhắc phép chia, thu nhỏ lúc nhường sân cho mạng liên kết, đi lùi ở cảnh cuối. Giữ đầu vòng hở, dải trắng, phần nứt, khăn và giày. Không có lông mày. Mắt, góc đầu, cánh tay và khoảng dừng diễn thay lời.
- **Âm.** Nhạc và hiệu ứng tổng hợp từ đầu. Nhạc hạ theo giọng, ngắt trước lúc gạch sai. 22 nốt dùng chính thời điểm 22 đường chạm đích. Giọng Việt và mốc từ kế thừa v0. Chưa xác nhận quyền phát hành bản thu.
- **Nội dung.** Ví dụ 17/6 minh hoạ một kết quả có thể xảy ra. Bài toán hỏi bất kỳ cặp nào chung ngày và tháng. 23/365 là phép đoán bị bác bỏ. So riêng một người cho 22 cặp. Cả nhóm cho 23 × 22 ÷ 2 = 253 cặp. Không coi 253 biến cố này là độc lập. Với giả định 365 ngày đồng đều, độc lập giữa người với người, tích từ 364/365 đến 343/365 cho 49,2703% tất cả khác nhau. Lấy phần bù được 50,7297%. Với 70 người kết quả xấp xỉ 99,9160%.
