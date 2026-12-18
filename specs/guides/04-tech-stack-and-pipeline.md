# 04. TECH STACK & PRODUCTION PIPELINE ARCHITECTURE

> **Vai trò tài liệu:** Bản thiết kế hạ tầng kỹ thuật (Tech Spec) định nghĩa 4 lớp công nghệ, luồng dữ liệu đầu-cuối (End-to-End Pipeline), so sánh phương án và giải pháp cho các điểm nghẽn kỹ thuật cốt lõi.
> **Đối tượng sử dụng:** Kỹ sư Pipeline, AI Coding Agent.

---

## 1. PHÂN RÃ 4 LỚP CÔNG NGHỆ (4-LAYER TECH STACK)

Hệ thống được tách thành 4 lớp độc lập theo nguyên lý MECE để dễ bảo trì và thay thế từng phần:

| Lớp Hệ Thống | Nhiệm vụ Cốt lõi | Công cụ / Thư viện Tiêu chuẩn | Đầu ra (Output) |
| :--- | :--- | :--- | :--- |
| **Lớp 1: Âm thanh & Đồng bộ (Audio & Time-Sync)** | Chuyển giọng đọc (VO) và nhạc thành mốc thời gian chính xác tới mili-giây để kích hoạt sự kiện. | **WhisperX** / **Montreal Forced Aligner (MFA)** (word-level timestamps), **Librosa** (beat detection). | `timeline_sync.json` |
| **Lớp 2: Nhân vật & Rigging (Character & IK)** | Quản lý bộ xương 2D có Inverse Kinematics (IK), biểu cảm và State Machine cho người que. | **Rive** (chính), Spine 2D, hoặc SVG + thuật toán 2-bone IK / FABRIK. | `stickman_host.riv` |
| **Lớp 3: Đồ họa & Mô phỏng (Visuals & Simulation)** | Dựng bảng biểu, biểu đồ dữ liệu động, chữ nổi và mô phỏng toán học/vật lý chính xác. | **Manim** (toán học/vật lý), **D3.js / Chart.js** (biểu đồ), **Three.js** (3D tối giản), **Figma** (vector). | React Components + Video/Alpha Assets |
| **Lớp 4: Camera & Kết xuất (Compositing & Render)** | Quản lý không gian 2D vô tận, camera zoom/pan, đồng bộ kịch bản, phối âm và xuất video cuối. | **Remotion** (React programmatic video), **FFmpeg** (encoding & audio mastering). | `episode_final.mp4` |

---

## 2. KIẾN TRÚC LUỒNG ĐƯỢC CHỌN: HYBRID PIPELINE (RIVE + REMOTION + MANIM)

### 2.1. Sơ đồ Luồng Dữ liệu (Data Flow)
1. **Input:** `episode_script.md` (Kịch bản gắn mã ngữ nghĩa) + `voiceover.wav` (Giọng đọc).
2. **Bước 1 — Audio Alignment:** Chạy **WhisperX** trên `voiceover.wav` → xuất `word_timestamps.json`.
3. **Bước 2 — Script Compilation:** Bộ phân tích (Parser) kết hợp `episode_script.md` + `word_timestamps.json` + thư mục `04_registries/` → sinh ra file **Event Timeline JSON** (chứa chính xác từng mốc giây cho mọi `OBJ`, `ACT`, `CAM`, `SFX`).
4. **Bước 3 — Pre-render Toán học (Nếu có):** Các phân đoạn mô phỏng toán học/vật lý phức tạp được render trước bằng **Manim** (nền trong suốt `.webm`/`.mov` ProRes 4444) và lưu vào thư mục assets của tập.
5. **Bước 4 — Stage & Character Composition (Remotion):**
   - Remotion đọc Event Timeline JSON để dựng sân khấu (nền trắng, bảng biểu, biểu đồ D3, phụ đề động, asset Manim).
   - Nhúng `stickman_host.riv` vào Remotion; truyền trực tiếp lệnh hành động vào **Rive State Machine** và truyền tọa độ mục tiêu vào biến **IK Target**.
   - Áp dụng các luật nền từ `03_autopilot_and_spatial_rules.md` (Auto-Idle, Auto-SafeZone, Auto-Scale).
6. **Bước 5 — Render & Audio Mastering:** Remotion render khung hình → **FFmpeg** ghép track VO + SFX (đã áp dụng pitch variance) + BGM (đã áp dụng Auto-Ducking) → xuất file MP4 chuẩn YouTube (1080p/4K, 60fps).

---

## 3. SO SÁNH 3 PHƯƠNG ÁN TRIỂN KHAI (PIPELINE TRADE-OFF MATRIX)

| Tiêu chí Đánh giá | Luồng A: Thủ công (After Effects + Limber) | Luồng B: Lập trình thuần (Remotion + SVG IK) | Luồng C: Lai — **KHUYÊN DÙNG** (Rive + Remotion + Manim) |
| :--- | :--- | :--- | :--- |
| **Độ mượt & Biểu cảm nhân vật** | Rất cao (tùy biến từng frame). | Trung bình (dễ cứng nếu code IK chưa tốt). | **Rất cao** (Rive xử lý nội suy xương & State Machine cực mượt). |
| **Xử lý Bảng biểu & Toán học** | Thấp (vẽ & sửa số liệu thủ công rất chậm). | Xuất sắc (sinh tự động từ data). | **Xuất sắc** (Remotion + D3 + Manim đảm nhiệm). |
| **Tốc độ Sản xuất & Scale** | Chậm (lặp lại thao tác mỗi tập). | Rất nhanh (tái sử dụng 100% code). | **Nhanh** (Rig nhân vật 1 lần trong Rive, dùng mãi mãi). |
| **Khả năng Tự động hóa bằng AI** | Rất thấp (AI khó thao tác GUI). | Tối đa (AI viết JSON/Code). | **Rất cao** (AI điều khiển nhân vật qua biến State Machine). |
| **Chi phí Thiết lập Ban đầu** | Trung bình. | Cao (phải tự code engine diễn hoạt). | **Tối ưu** (tách bạch việc diễn xuất cho Rive và dữ liệu cho Code). |

---

## 4. GIẢI PHÁP CHO 2 ĐIỂM NGHẼN KỸ THUẬT CỐT LÕI

### Điểm nghẽn 1: Khớp Tọa độ Chỉ tay & Khoanh vùng (Spatial Coordinate Binding)
- **Thách thức:** Khi người que nhận lệnh `[ACT:point_to -> table_1.row2.col3]` hoặc `[ACT:circle_highlight -> img_01.param_a]`, làm sao Rive biết chính xác vị trí pixel của ô bảng đó trong không gian React/Remotion (đặc biệt khi đang zoom)?
- **Giải pháp Kỹ thuật:**
  1. Mọi component trong Remotion phải đăng ký `id` và kích thước/vị trí vào một **Layout Registry** tập trung (sử dụng hệ tọa độ chuẩn hóa của Canvas gốc `1920x1080`, không dùng tọa độ màn hình sau khi zoom).
  2. Khi lệnh `ACT` kích hoạt, Remotion tra cứu Bounding Box `(x, y, w, h)` của `target_id`, tính toán điểm đích `(targetX, targetY)` và truyền thẳng vào 2 biến số (`Number Inputs`) là `ik_x`, `ik_y` của Rive State Machine.
  3. Với hành động khoanh tròn (`circle_highlight`), Remotion sinh một đường SVG `<path>` bao quanh đúng Bounding Box của mục tiêu và chạy hiệu ứng `stroke-dashoffset` (Trim Paths) đồng bộ với chuyển động xoay cổ tay của người que.

### Điểm nghẽn 2: Tránh Che Chữ & Xử lý Tỷ lệ Khi Zoom (Collision & Scale)
- **Thách thức:** Người que đứng đè lên chữ hoặc trở nên khổng lồ khi camera zoom in sâu vào một thông số nhỏ.
- **Giải pháp Kỹ thuật:**
  1. **Tính vị trí đứng tự động:** Trước khi di chuyển người que đến đối tượng `target_id`, hàm `resolveSafePosition(targetBox, actionType)` sẽ kiểm tra các điểm neo khả dụng (`left`, `right`, `top_edge`) và chọn điểm neo có khoảng trống lớn nhất trên Canvas (không giao cắt với Bounding Box của các `OBJ` khác đang hiển thị).
  2. **Camera Container tách biệt:** Toàn bộ nội dung và người que nằm chung trong một `<CameraCanvas>` sử dụng `transform: scale(Z) translate(tx, ty)`. Riêng component `<StickFigure>` nhận prop `cameraZoom={Z}` để tự động áp dụng công thức `Auto-Scale` nghịch đảo quanh điểm gốc (chân nhân vật), giữ cho nhân vật bám chặt mặt phẳng đang đứng mà không bị phình to quá khổ.