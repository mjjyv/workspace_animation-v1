# 05. SCRIPT SYNTAX SPECIFICATION (EVENT-DRIVEN MARKDOWN)

> **Vai trò tài liệu:** Quy chuẩn cú pháp viết kịch bản cho toàn kênh. Đảm bảo kịch bản vừa **siêu gọn cho mắt người đọc**, vừa **đọc-hiểu chính xác 100% cho bộ phân tích (Parser) và AI Agent** để biên dịch sang Event Timeline JSON.
> **Đối tượng sử dụng:** Người viết kịch bản, AI Scriptwriter, Kỹ sư viết Parser.

---

## 1. CẤU TRÚC 4 NHÓM MÃ NGỮ NGHĨA (SEMANTIC TAGS)

Mọi lệnh điều khiển trong kịch bản đều viết trong ngoặc vuông `[...]` và thuộc đúng 1 trong 4 tiền tố độc lập (MECE):

| Tiền tố | Cú pháp chuẩn | Chức năng | Tra cứu tại |
| :--- | :--- | :--- | :--- |
| **`OBJ:`** | `[OBJ:<id> \| <thuộc_tính>]` | Khai báo hoặc hiển thị vật thể (ảnh, bảng, chữ, mô phỏng) lên bảng trắng. | `assets_manifest` của tập |
| **`ACT:`** | `[ACT:<tên_hành_động> -> <mục_tiêu>]` | Ra lệnh cho người que thực hiện hành động tương tác với mục tiêu. | `04_registries/actions_registry.json` |
| **`CAM:`** | `[CAM:<lệnh_camera> -> <mục_tiêu>]` | Điều khiển góc máy (`zoom_in`, `zoom_out`, `pan_to`, `reset`). | `04_registries/motion_presets.json` |
| **`SFX:`** | `[SFX:<tên_âm_thanh>]` | Chèn âm thanh độc lập hoặc **ghi đè** âm thanh mặc định của `ACT:`. | `04_registries/sfx_registry.json` |

### Quy ước Tham số & Mục tiêu Con (Sub-target Addressing)
- **Mục tiêu toàn phần:** Dùng trực tiếp `id` của đối tượng (ví dụ: `-> img_01`).
- **Mục tiêu con (Sub-region):** Dùng dấu chấm `.` để trỏ sâu vào thành phần bên trong đối tượng:
  - Ô trong bảng: `table_1.row2.col3`
  - Vùng thông số trong ảnh/mô phỏng: `blackhole_sim.event_horizon`
  - Điểm neo vật lý: `table_1.top_edge`, `img_01.left_edge`
- **Toàn bộ sân khấu:** Dùng từ khóa `ALL` (ví dụ: `[ACT:sweep_clear -> ALL]`).

---

## 2. NGUYÊN TẮC KẾ THỪA MẶC ĐỊNH (IMPLICIT BINDING)

Để kịch bản không bị phình to và rối mắt, hệ thống áp dụng 3 luật kế thừa tự động:

1. **Tự động gắn SFX & Motion:** Mỗi mã `ACT:` đã khai báo sẵn `default_sfx` và `motion_preset` trong `actions_registry.json`. Người viết **không cần** ghi lại `[SFX:...]` trừ khi muốn thay đổi âm thanh khác mặc định.
   - *Mặc định:* `[ACT:paste_in -> img_01]` → Tự động phát `SFX:paper_stick` + `MOT:spring_snappy`.
   - *Ghi đè (Override):* `[ACT:paste_in -> img_01] [SFX:heavy_drag]` → Dùng `SFX:heavy_drag` thay cho `SFX:paper_stick`.
   - *Tắt âm (Mute):* `[ACT:paste_in -> img_01] [SFX:NONE]`.
2. **Tự động vận hành tầng nền:** Không bao giờ viết lệnh cho chớp mắt, thở, liếc mắt, tránh che chữ hay giảm âm lượng nhạc nền. Toàn bộ do `03_autopilot_and_spatial_rules.md` tự xử lý.
3. **Thứ tự thực thi:**
   - Các thẻ nằm trên **cùng một dòng** chạy **đồng thời (parallel)**.
   - Các thẻ nằm trên **các dòng kế tiếp** chạy **tuần tự (sequential)**.

---

## 3. CƠ CHẾ ĐỒNG BỘ VỚI GIỌNG ĐỌC (VOICEOVER SYNC)

Kịch bản sử dụng 2 cấp độ neo thời gian để Parser ghép chính xác với file `word_timestamps.json` từ WhisperX:

### Cấp độ 1: Khối lệnh sau câu thoại (Block Sync — Dùng phổ biến nhất)
Đặt khối trích dẫn `>` ngay dưới dòng `**VO:**`. Hành động sẽ kích hoạt ngay khi kết thúc câu thoại (hoặc song song trong quá trình đọc câu đó nếu có cờ `@during`).

```markdown
**VO:** "Nhưng liệu ánh sáng có thực sự thoát ra được không? Này cậu, cho xem ví dụ đi."
> [ACT:think_short]
> [OBJ:blackhole_sim | pos=center] [ACT:paste_in -> blackhole_sim]
```

### Cấp độ 2: Neo chính xác theo từ khóa (Inline Word Anchor — Dùng cho điểm nhấn)

Dùng ký hiệu `{@từ_khóa}` ở đầu dòng lệnh để ép hành động/chữ/SFX bật lên **đúng mili-giây** người dẫn chuyện phát âm từ đó.

```markdown
**VO:** "Con số chính xác là 299.792 km mỗi giây."
> {@299.792} [OBJ:txt_speed | text="299,792 km/s" | pos=right_of(blackhole_sim)] [ACT:type_text -> txt_speed]
```

## 4. QUY TẮC KIỂM DUYỆT KỊCH BẢN (SCRIPT LINTER RULES)

Trước khi đưa kịch bản vào bước biên dịch (Compilation), file kịch bản bắt buộc phải vượt qua 5 kiểm tra sau:

1. **Valid IDs:** Mọi `ACT:`, `SFX:` phải tồn tại trong thư mục `04_registries/`.
2. **Declared Objects:** Mọi mục tiêu sau dấu `->` (trừ `ALL`) phải được khai báo ở phần `ASSETS MANIFEST` đầu tập hoặc bằng thẻ `[OBJ:...]` trước đó.
3. **Density Limit:** Không quá **2 khối nội dung lớn** cùng hiển thị mà chưa có lệnh `[ACT:sweep_clear]` hoặc `[CAM:pan_to]`.
4. **Zoom Reset:** Sau mỗi cụm `[CAM:zoom_in]` phải có lệnh `[CAM:zoom_out]` hoặc `[CAM:reset]` trước khi chuyển sang Scene mới.
5. **Clean Comments:** Ghi chú giải thích cho con người (không phải lệnh cho máy) phải đặt trong ngoặc đơn in nghiêng `*(ghi chú)*` để Parser tự động bỏ qua.
## Cử chỉ Fallow dùng độc lập

Ba lệnh phản ứng `[ACT:salute]`, `[ACT:wonder]` và `[ACT:bow]` không nhận đích. Xem [thời lượng và kịch bản mẫu](../../docs/fallow-engine.md).
