# 03. AUTOPILOT & SPATIAL RULES (SYSTEM LAWS)

> **Vai trò tài liệu:** Bộ luật vận hành tầng nền (System Rules) mà pipeline code (Remotion/Rive) tự động thực thi. Nhờ tài liệu này, người viết kịch bản không cần ghi chú thủ công các chi tiết lặp lại (chớp mắt, tọa độ pixel, giảm âm lượng nhạc nền, tránh che chữ).
> **Đối tượng sử dụng:** Kỹ sư Pipeline, AI Coding Agent, Motion Systems Architect.

---

## 1. BỐN LUẬT TỰ ĐỘNG TẦNG NỀN (CORE AUTO-PILOT RULES)

### 1.1. Luật Auto-Idle (Trạng thái nghỉ tự nhiên)
- **Điều kiện kích hoạt:** Khi không có lệnh `ACT:` mới nào được gọi trong khoảng thời gian **lớn hơn 1.5 giây**.
- **Hành vi mặc định:**
  - Duy trì nhịp thở vi mô (biên độ ngực/vai dao động 1–2% theo chu kỳ 3.5 giây).
  - Chớp mắt ngẫu nhiên theo phân phối chuẩn (mỗi 2.5–4.5 giây/lần).
  - **Auto Eye-Tracking:** Đầu và ánh mắt người que tự động xoay nhẹ hướng về tâm của đối tượng `OBJ` đang ở trạng thái `active` gần nhất.
- **Tác dụng:** Giữ nhân vật sống động trong các đoạn Voiceover giải thích dài mà không gây phân tâm.

### 1.2. Luật Auto-SafeZone (Chống che khuất nội dung)
- **Nguyên tắc bất biến:** Người que **không bao giờ** được đứng đè lên vùng hiển thị chữ (Text), số liệu (Data) hoặc chi tiết chính của hình minh họa.
- **Cơ chế thực thi:**
  - Mọi `OBJ` đều có một vùng đệm bảo vệ ảo (**Safe Padding** = `24px` theo tỷ lệ màn hình gốc 1080p) bao quanh nội dung chữ/số.
  - Khi nhận lệnh di chuyển hoặc tương tác (`point_to`, `sit_on`, `stand_next`), hệ thống tự động ép tọa độ gốc (root position) của người que bám vào các **Điểm Neo An Toàn (Safe Anchor Points)** nằm ngoài vùng đệm này.
  - Chỉ riêng **bàn tay/cánh tay** (tầng IK) được phép vươn qua ranh giới SafeZone trong lúc thực hiện hành động `point_to` hoặc `circle_highlight`, sau đó tự thu về.

### 1.3. Luật Auto-Scale theo Camera (Tỷ lệ nghịch thông minh)
- **Vấn đề:** Khi `CAM:zoom_in` phóng to 2.5x vào một ô nhỏ trong bảng biểu, nếu người que giữ nguyên kích thước gốc thì nhân vật sẽ bị phóng to quá khổ, che kín khung hình.
- **Công thức điều chỉnh:**
  - Khi Camera scale tăng lên hệ số $Z$ (ví dụ $Z = 2.0$), kích thước người que tự động điều chỉnh theo hệ số bù trừ:
    $$\text{CharacterScale} = \text{clamp}\left(\frac{1}{Z^{0.65}}, \; 0.35, \; 1.25\right)$$
  - *Giải thích:* Nhân vật vẫn lớn hơn một chút khi zoom vào để tạo cảm giác gần gũi, nhưng không bao giờ vượt quá ngưỡng an toàn (`min 0.35`, `max 1.25`) để đảm bảo đủ không gian cho dữ liệu.

### 1.4. Luật Auto-Ducking & Audio Mixing (Phối âm thư giãn)
- **Thứ tự ưu tiên âm thanh:** `Voiceover (VO)` > `Tactile SFX` > `Background Music (BGM)`.
- **Ngưỡng kỹ thuật (LUFS / dB):**
  - **Voiceover:** Chuẩn hóa ở `-14 LUFS`, đỉnh (true peak) không quá `-1.5 dB`.
  - **Background Music:** Mặc định ở `-24 dB`; tự động giảm thêm `-6 dB` (sidechain ducking, attack `80ms`, release `400ms`) mỗi khi có tín hiệu VO.
  - **Tactile SFX:** Giới hạn trần ở `-12 dB` đến `-16 dB`, cắt lọc nhẹ dải tần chói (`low-pass filter` mềm ở `8–10 kHz`) để giữ chất âm ấm, không tranh chấp dải tần giọng nói (`1–4 kHz`).
  - **Anti-Repetition:** Tự động áp dụng `pitch_variance` ($\pm 5\%$) cho các SFX lặp lại liên tiếp (tiếng gõ chữ, tiếng bước chân).

---

## 2. HỆ THỐNG TỌA ĐỘ & NEO KHÔNG GIAN (SPATIAL BINDING)

Tuyệt đối **không dùng tọa độ pixel cứng (hardcode)** trong kịch bản. Mọi tương tác không gian đều tính tương đối theo **Bounding Box** `(x, y, width, height)` của đối tượng mục tiêu.

### 2.1. Bảng Điểm Neo Chuẩn theo Loại Đối Tượng (Anchor Points)

| Loại Đối Tượng (`OBJ`) | Điểm Neo Đứng (`stand`) | Điểm Neo Ngồi (`sit_on`) | Điểm Neo Chỉ Tay (`ik_target`) |
| :--- | :--- | :--- | :--- |
| **Hình ảnh (`img`)** | Mép trái/phải ngoài khung (`x - 60px` hoặc `x + w + 60px`) | Cạnh trên khung ảnh (`top_edge`) | Tâm ảnh hoặc sub-region (`img.param_a`) |
| **Bảng biểu (`table`)** | Lề trái của dòng đang đọc (`row.left - 50px`) | Đường kẻ trên cùng (`header.top_edge`) | Tâm ô cụ thể (`table.row2.col3`) |
| **Biểu đồ (`chart`)** | Chân trục tọa độ (`axis_origin`) | Đỉnh cột/đường biểu đồ (`bar_3.top`) | Điểm dữ liệu (`data_point_max`) |
| **Văn bản nổi (`txt`)** | Bên dưới hoặc bên trái cụm chữ | Không áp dụng (chỉ đứng cạnh) | Gạch chân (`bottom_edge`) hoặc bao quanh |
| **Mô phỏng 3D/Toán (`sim`)** | Cách mép ngoài bán kính `80px` | Đỉnh hình cầu / viền hố đen (`sim.top_edge`) | Tọa độ tâm hoặc điểm đặc biệt (`event_horizon`) |
| **Video Clip (`video`)** | Mép trái/phải ngoài khung (`x - 65px` hoặc `x + w + 65px`) | Viền trên khung phát (`top_edge`) | Nút điều khiển (`play_btn`) hoặc vùng con (`thruster_zone`) |
| **Ảnh động (`gif`)** | Cách mép ngoài `50px` (ưu tiên đứng cùng hàng ngang) | Cạnh trên khung GIF (`top_edge`) | Tâm ảnh (`center`) |

### 2.2. Thứ tự Lớp Hiển thị (Z-Index Hierarchy)
Để tránh lỗi hiển thị đè nét vẽ hoặc mất nhân vật, mọi khung hình tuân thủ 6 lớp cố định từ dưới lên trên:
1. `Z-0`: Nền trắng dịu (`#F8F9FA`) + lưới chấm/giấy mờ nhẹ (tùy chọn).
2. `Z-10`: Đối tượng nội dung tĩnh & mô phỏng (`img`, `table`, `chart`, `sim`).
3. `Z-20`: Văn bản nhấn mạnh & Số liệu động (`Kinetic Typography`).
4. `Z-30`: Lớp đánh dấu trực tiếp (`Annotations`: nét khoanh tròn, gạch chân, mũi tên).
5. `Z-40`: Nhân vật Người que 2D (luôn nổi rõ trên nội dung, trừ trường hợp cố tình đi ra sau vật thể với cờ `behind=true`).
6. `Z-50`: Hiệu ứng Camera & Chuyển cảnh toàn màn hình.

---

## 3. CƠ CHẾ DỌN DẸP KHÔNG GIAN (VISUAL DECLUTTERING)

Để đảm bảo nguyên tắc thoáng (30–40% khoảng trắng) và chống quá tải nhận thức:
- **Giới hạn mật độ:** Tối đa **2 khối nội dung lớn** (ví dụ: 1 ảnh + 1 cụm số liệu, hoặc 1 bảng biểu độc lập) xuất hiện cùng lúc trong một khung hình.
- **3 Chế độ Dọn dẹp Chuẩn:**
  1. **Dọn chủ động (`ACT:sweep_clear`):** Người que gạt tay quét toàn bộ vật thể cũ trượt nhanh ra mép màn hình kèm mờ dần (`MOT:clear_sweep`). Dùng khi kết thúc một ý lớn.
  2. **Trượt bảng trắng (`CAM:pan_to`):** Giữ nguyên nội dung cũ trên Infinite Canvas nhưng trượt camera sang một vùng trắng trống mới bên cạnh. Dùng khi muốn giữ mạch liên kết (có thể `CAM:zoom_out` về sau để xem toàn cảnh).
  3. **Tự động thu gọn (`Auto-Dim`):** Khi đối tượng mới xuất hiện mà chưa xóa đối tượng cũ, hệ thống tự giảm độ mờ (`opacity: 0.25`) và thu nhỏ nhẹ đối tượng cũ để nhường sự tập trung.