# EP01 · Nhật ký dàn cảnh

[Phim 13 giây](../../out/episodes/01-ep01-short/episode_final.mp4) · [So sánh cùng thời điểm](../../out/episodes/01-ep01-short/compare.mp4) · [Mốc lời](word_timestamps.json) · [Kịch bản](episode_script.md)

![Mười hai tư thế](../../out/episodes/01-ep01-short/acting.png)

## Ý định và điểm chỉnh

| Frame ở 60 fps | Diễn xuất và quan hệ hình ảnh | Điểm điều chỉnh |
|---|---|---|
| 0–151 | Bước vào, mở bảng rồi liếc lần lượt các hàng. Cho người xem kịp nhìn nhóm 23 người. | Thời gian vào hàng trong Birthday.tsx và biến scan trong performance.ts |
| 152–274 | Gậy nâng lên, hai chân dung sáng hơn, đầu nghiêng khi suy nghĩ. | people.pair trong regions.json và khoảng giữ think_short |
| 275–414 | Cùng hai gương mặt di chuyển tới chân hai tờ lịch. Người dẫn dồn trọng tâm và khựng lại. | gather, pull, discovery và glance |
| 415–569 | Khoanh số 17. Tờ thứ hai lặp lại nét khoanh sau 7 frame. Nhìn khán giả, xoè tay và chờ. | dates.day, invite và mức tiến máy 6,5% trong pose.ts |
| 570–642 | Hai lịch thu về phải, câu hỏi xuất hiện ở khoảng trống. | compact bám thời điểm trả lời |
| 643–779 | Con số bật theo nhịp, được gạch chân rồi giữ. Người dẫn gật và mỉm cười. | answer.line, type_text và nod_proud |

Bản cũ tính cờ hiện gậy từ độ vươn tay và cắt đoạn ở 62 đơn vị. Khi đổi lệnh, điểm đích có thể nhảy ngay về cạnh hông. Bản mới neo gậy tại cổ tay, khoảng từ nắm tay đến đầu đỏ là 145 đơn vị trong rig, chuôi thêm 23. Góc tay, thân và phản ứng có khoảng chuyển giao riêng. Người dẫn bước vào từ bên trái trong 63 frame đầu, sau đó dừng hẳn. Đã bỏ lông mày và dao động theo chu kỳ ở thân, đầu và gậy. Khi tia chỉ đi xa, điểm sáng bám đường khoanh thứ nhất hoặc gạch dưới. Vòng còn lại là phản hồi đồ hoạ trên tờ lịch thứ hai.

## Nguồn và phạm vi

- Dùng hai đoạn 0–9,20 s và 19,50–22,85 s của `media-content-v0/public/math-birthday-vo-vi.wav`. Mốc lấy từ `media-content-v0/references/projects/project01-math-birthday/math-birthday-words-vi.json` với các chỉ số [0,34) và [64,75), đoạn hai dịch −10,30 s. Tổng lời 12,55 s, cuối tập chừa 27 frame. Giọng đọc dùng cho bản thử. Cần xác nhận quyền phát hành riêng.
- Với 23 ngày sinh độc lập và phân phối đều trên 365 ngày, loại ngày nhuận, xác suất có ít nhất một cặp bằng 1 − ∏ᵢ₌₀²² (365 − i)/365 ≈ 0,507297. Hai tờ lịch 17/6 chỉ minh hoạ một cặp. 50,7% là xác suất của cả nhóm, không phải xác suất của hai bạn cụ thể.
- Dàn cảnh riêng chọn bằng `staging: birthday`. Các tranh tĩnh dự phòng và hai lịch dùng chung hàm vẽ trong [birthdayArt.ts](../../episodes/01-ep01-short/scenes/birthdayArt.ts). Dàn cảnh dùng cấu trúc 23 người và số 50,7% cố định. Khi chuyển chủ đề, bỏ trường này hoặc viết dàn cảnh khác.
- [QA phương tiện](../../out/episodes/01-ep01-short/episode_final.qa.json) kiểm tra âm và hình. [QA gậy](../../out/episodes/01-ep01-short/baton.qa.json) kiểm tra màu thực sau giải mã ở 960 × 540, lấy 10 mẫu trong thân gậy và quét vùng đầu đỏ. Mỗi frame cần đạt ít nhất 9 mẫu và tìm thấy đầu gậy. Đây là phép phát hiện lỗi hiển thị theo thiết kế hiện tại. Khi đổi màu hoặc đạo cụ, cập nhật bộ dò và xem lại bằng mắt.

## Đối chiếu sau rà soát

| Mốc | Trước | Bản chỉnh |
|---|---|---|
| 165 | Bàn tay chỉ ra xa, gậy ngắn và điểm đánh dấu tách rời. | Thân gậy nối bàn tay với đầu đỏ, hai chân dung nổi rõ. |
| 447 | Máy tiến quá sâu, lịch thứ hai ra ngoài khung. | Giữ hai số 17 cùng dấu bằng, khuôn mặt và nhãn. |
| 526–538 | Nhân vật trở về dáng thả tay. | Cầm gậy, nhìn khán giả và mở tay mời đoán. Tách mắt khỏi vệt trắng bằng viền mực. |
| 620 | Bảng trống giữa câu hỏi và đáp án. | Cặp ngày sinh đứng bên cạnh dấu hỏi. |
| 755 | Tay gập trước ngực, trên bảng chỉ còn số. | Gật xong, mắt cười và hai lịch vẫn đi cùng kết luận. |

Ba hướng rà soát được thực hiện độc lập gồm diễn xuất, tính đúng của quy trình và đối chiếu tài liệu. Hai lỗi cần sửa sau rà soát là mắt chạm vệt trắng ở cỡ nhỏ và khoá ProRes bỏ sót chế độ dàn cảnh. Bổ sung [kiểm tra khoá hình](../../pipelines/remotion/picture-key.mjs) và [đối chứng bộ dò](../../out/episodes/01-ep01-short/baton.control.json) bằng cách che tạm vùng người dẫn duy nhất ở frame 438 trên luồng giải mã. Không thay đổi MP4 gốc.
