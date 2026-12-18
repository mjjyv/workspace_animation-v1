# Đối chiếu tư liệu 02 với quy trình Fallow

Hai thư mục có bảy tệp Markdown. Chúng mô tả yêu cầu, ví dụ và phương pháp thiết kế. Các số đo trong báo cáo QA đến từ video của dự án.

| Tài liệu cục bộ | Cách áp dụng | Điểm kiểm chứng |
|---|---|---|
| update-02 · animation-interactive | Tách gọi, phản ứng, đưa vật thể vào và chờ người xem đọc. | Tua từ lúc gọi đến lúc ảnh hiện trong Hồ sơ bí mật. |
| update-02 · animation-interactive-example | Dùng vùng con và lệnh có sẵn của registry. Tách bảy bài thử để dễ tìm lỗi. | Nút chạy, vùng động cơ, ô vận tốc, cột cao và chân trời sự kiện. |
| update-02 · animation-interactive-prompt | Giữ đủ bảy loại đối tượng, camera rộng, cận cảnh, lia, thu nhỏ và trả góc máy. | [Bộ kịch bản](../scripts/showcase.py) và [kịch bản liên hoàn](../episodes/00-ep00-test/episode_test_showcase.md). |
| learn-02 · animation-agnostic | Tách nội dung và nhịp, bố cục và diễn xuất, cuối cùng là định dạng đầu ra. | Thay số người trong cảnh mạng để thử lại số cạnh. Dùng cùng hình nguồn cho các bản phụ. |
| learn-02 · animation-analysis-architech | Dùng chung hợp đồng thời gian và tài sản. Chọn bộ dựng theo loại cảnh. | Remotion xử lý media, Director dựng cảnh SVG có lời, Motion dùng tương tác tái sử dụng, FFmpeg đo lại MP4. |
| learn-02 · animation-analysis-scene | Lưu thuộc tính chung ở cấp tập, mô tả từng nhịp bằng mục đích, điểm nhìn và thay đổi cần thấy. | Một cảnh có mốc bắt đầu, ảnh duyệt trong khoảng, từ kích hoạt và tham số riêng cho bố cục. |
| learn-02 · animation-resources-overview | Tách đầu vào dùng lại và đầu vào từng tập. | Giữ chung nhân vật, font và hiệu ứng. Kiểm lời, số và tài sản từng tập trước khi dựng. |

## Quyết định thực hiện

Một ví dụ văn bản không thể thay cho mốc thu thực. Công cụ lấy lời và mốc từ bản thu hiện có, cắt phần cần thiết rồi tính lại thời gian trong từng clip. Người biên tập có thể chỉnh khoảng phản ứng, thường thử từ 0,2 đến 0,4 giây. Không cộng độ trễ cố định sau tất cả các lệnh vì sẽ làm lệch neo từ.

Giữ bốn nhóm thẻ `OBJ`, `ACT`, `CAM`, `SFX`. Các hành động phát, dừng và bật GIF đã có. Dùng `manim_alpha` cho mô phỏng trong suốt. Không tạo tên mới trùng chức năng. Biểu đồ và mạng lấy giá trị từ dữ liệu. Trang duyệt tách chữ, thông số và phụ đề khỏi hình.

Khi phóng cận, kiểm tra khoảng trắng và phần số liệu gần thân Fallow. Các bài thử tên lửa và hố đen giảm mức phóng để giữ thêm khoảng thở. Phần biểu đồ dùng tiêu đề ngắn, giữ nguyên trị số gốc. Trong bản thử đầu, đường nhảy cắt trục ở khung 113–121. Chế độ `staging: chart_leap` nâng nhân vật tới khoảng trống phía trên đồ thị trước lúc hạ chân lên cột. Chỉ bật cho tập có yêu cầu này. Bài thử so sánh cả khi tắt và bật, giữ nguyên đường nhảy mặc định cho các tập cũ.

Giới hạn hiện tại gồm nhận dạng lời nói, tổng hợp giọng đọc, cảnh 3D và tái bố cục dọc tự do. Người dựng vẫn cần cung cấp mốc từ và kiểm tra nguồn dữ liệu. Bản dọc giữ nguyên khung ngang. Tham khảo [hướng dẫn dựng lô](production-series.md).
