Dựa trên toàn bộ kiến trúc hệ thống đã thiết kế (đặc biệt là 4 nhóm mã lệnh `OBJ/ACT/CAM/SFX`, bộ luật nền `Auto-Pilot & Spatial Rules`, và luồng `Rive + Remotion + Manim`), để kiểm chứng (stress-test) agent có thực sự vận hành mượt mà ở mọi tình huống hay không, dựng **8 cảnh mẫu (Test Scenes)** dưới đây.

Tám cảnh này được thiết kế theo nguyên lý MECE để quét sạch từ cơ chế diễn xuất, neo không gian, camera, dọn dẹp cho đến phối âm.

### 1. Cảnh Test "Khởi đầu & Phá vỡ bức tường thứ 4" (Hook & Comedic Timing)

- **Mục đích kiểm tra:** Độ tự nhiên của nhân vật, nhịp nghỉ hài hước (`0.2s–0.4s`), tương tác rút ảnh từ mép màn hình và âm thanh xúc giác mặc định (Implicit Binding).
- **Kịch bản mẫu yêu cầu agent:** Người dẫn chuyện hỏi xin một bức ảnh minh họa → người que khựng lại gãi đầu (`think_short`), thò tay rút ảnh Polaroid dán lên bảng (`paste_in`), có độ nảy `spring physics` rồi khoanh tay gật gù tự mãn (`nod_proud`).

- **Điểm cần check:**
  - Ảnh có hơi nghiêng nhẹ rồi khớp thẳng kèm tiếng băng dính/giấy sột soạt (`SFX:paper_stick`) không?
  - Sau khi dán xong, nếu không có lệnh mới quá `1.5s`, người que có tự động thở nhẹ, chớp mắt và liếc nhìn về phía bức ảnh (`Auto-Idle` & `Auto Eye-Tracking`) không?

### 2. Cảnh Test "Tương tác Bảng biểu & SafeZone" (Data Navigation & IK Tracking)

- **Mục đích kiểm tra:** Luật `Auto-SafeZone` (chống che chữ), khả năng truy xuất mục tiêu con (`sub-region`) và IK cánh tay.
- **Kịch bản mẫu yêu cầu agent:** Đưa một bảng so sánh 3 cột × 4 dòng vào giữa màn hình (`pull_heavy` để giả vờ gồng mình kéo nặng). Khi VO đọc đến đâu, người que chỉ đúng ô (`table_1.row2.col3`) hoặc gạch chân (`underline_highlight`).

- **Điểm cần check:**
  - Thân người que có tự động neo ở lề ngoài (`Safe Padding >= 24px`) mà không đè lên chữ không?
  - Chỉ riêng cánh tay (IK) có vươn qua ranh giới vùng đệm để chỉ đúng tâm ô rồi tự thu về không?

### 3. Cảnh Test "Camera Zoom sâu & Auto-Scale" (Non-Physical Freedom)

- **Mục đích kiểm tra:** Công thức `Auto-Scale` nghịch đảo khi zoom và khả năng xử lý Z-Index.
- **Kịch bản mẫu yêu cầu agent:** Phóng to camera `2.5x` (`CAM:zoom_in`) vào một vùng chi tiết nhỏ của biểu đồ hoặc mô phỏng (ví dụ `blackhole_sim.event_horizon`), đồng thời cho người que ngồi vắt vẻo lên cạnh trên (`sit_on -> top_edge`) và khoanh tròn (`circle_highlight`).

- **Điểm cần check:**
  - Khi zoom `2.5x`, người que có bị phình to quá khổ che kín màn hình không, hay đã thu nhỏ đúng tỷ lệ (`clamp(1/Z^0.65, 0.35, 1.25)`) và chân/mông vẫn bám chặt mặt phẳng đang ngồi?
  - Nét khoanh tròn SVG (`Trim Paths`) có khớp chặt với chuyển động xoay tay của người que và không đè mất nhân vật (đúng thứ tự `Z-30` dưới `Z-40`) không?

### 4. Cảnh Test "Đồng bộ từ khóa & Chữ động" (Inline Word Anchor & Kinetic Typography)

- **Mục đích kiểm tra:** Độ chính xác của WhisperX `word_timestamps.json` và hiệu ứng Kinetic Text.
- **Kịch bản mẫu yêu cầu agent:** Một câu VO có chứa con số cụ thể (ví dụ: *"Con số chính xác là 299.792 km mỗi giây."*), dùng thẻ `{@299.792}` để ép người que búng tay/gõ phím ảo làm số bật lên đúng mili-giây phát âm.

- **Điểm cần check:**
  - Chữ số có bật ra khớp khít với âm tiết đầu tiên của `299.792` không?
  - Âm thanh gõ phím có bị lặp máy móc không, hay đã được áp dụng `pitch_variance (±5%)`?

### 5. Cảnh Test "Giới hạn mật độ & Dọn dẹp 3 chế độ" (Visual Decluttering)

- **Mục đích kiểm tra:** Kiểm soát khoảng trắng (30–40%) và 3 cơ chế dọn không gian khi chuyển ý.

- **Kịch bản mẫu yêu cầu agent:** Cho chạy liên tiếp 3 tình huống:
  1. Đang có 2 khối nội dung → gạt tay quét sạch toàn bộ (`ACT:sweep_clear -> ALL`).
  2. Giữ nguyên nội dung cũ bên trái và trượt camera sang vùng trắng bên phải (`CAM:pan_to`), sau đó `CAM:zoom_out` để thấy toàn cảnh.
  3. Chèn vật thể thứ 2 khi vật thể thứ 1 chưa xóa → kiểm tra chế độ `Auto-Dim` (giảm độ mờ vật thể cũ xuống `opacity: 0.25`).

- **Điểm cần check:** Mọi chuyển động dọn dẹp có mượt mà, có khoảng thở thị giác trước khi đưa nội dung mới vào không?

### 6. Cảnh Test "Ghép nối Mô phỏng Manim / 3D" (Alpha Asset Integration)

- **Mục đích kiểm tra:** Khả năng đồng bộ giữa asset pre-render (`.webm`/ProRes 4444 nền trong suốt) với sân khấu Remotion và Rive.
- **Kịch bản mẫu yêu cầu agent:** Nạp 1 asset toán học/vật lý động từ Manim (`manim_alpha`), cho người que đứng cạnh (`stand_next`), tương tác chỉ vào 1 điểm động đang di chuyển trên mô phỏng.
- **Điểm cần check:** Viền asset Manim có sạch trên nền trắng dịu (`#F8F9FA`) không, có bị khựng frame hay lệch tốc độ khung hình (60fps) khi render chung với Remotion không?

### 7. Cảnh Test "Ghi đè âm thanh & Auto-Ducking" (Audio Mixing Stress-Test)

- **Mục đích kiểm tra:** Bộ lọc âm thanh ấm (low-pass `8–10 kHz`), ghi đè SFX (`Override` / `Mute`) và luật `Auto-Ducking`.
- **Kịch bản mẫu yêu cầu agent:** Chèn 1 đoạn VO dài có BGM nền nhẹ, xen kẽ 1 lệnh dùng SFX mặc định, 1 lệnh ghi đè `[SFX:heavy_drag]`, và 1 lệnh tắt âm `[SFX:NONE]`.

- **Điểm cần check:**
  - Nhạc nền (mặc định `-24 dB`) có tự hạ xuống thêm `-6 dB` mượt mà (attack `80ms`, release `400ms`) khi VO bắt đầu nói không?
  - Giọng đọc có đạt chuẩn `-14 LUFS` và không bị các SFX tranh chấp dải tần `1–4 kHz` không?

### 8. Cảnh Test "Chuyển tiếp & Kết video" (Session Watch Time End-Screen)

- **Mục đích kiểm tra:** Quy tắc Reset Camera cuối cảnh và bố cục End-Screen chuẩn TV/Desktop/Mobile.
- **Kịch bản mẫu yêu cầu agent:** Kết thúc bằng `[CAM:reset]`, dán thẻ video tiếp theo (`next_video_card`) ở vị trí an toàn và người que chỉ tay vào đó.
- **Điểm cần check:** Chữ trên thẻ và tỷ lệ khoảng trắng có đủ rõ khi thu nhỏ mô phỏng màn hình điện thoại lẫn khi phóng to trên TV không?

**Gợi ý cách triển khai thực tế:** Thay vì yêu cầu agent render cả 8 cảnh cùng lúc ngay từ đầu, bạn nên gom chúng thành một file `test_suite_ep00.md` dài khoảng **45–60 giây**. Chỉ cần chạy đúng 1 file này qua pipeline là bạn sẽ bắt được hầu hết các lỗi tiềm ẩn về tọa độ, tỷ lệ, thời gian và âm thanh trước khi bắt tay vào sản xuất EP01. Bạn có muốn tôi soạn sẵn nội dung file kịch bản chuẩn cú pháp `test_suite_ep00.md` cho 8 cảnh này để bạn ném thẳng vào agent test không?
