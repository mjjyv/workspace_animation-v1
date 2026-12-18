---
episode_id: "00-ep00-test"
title: "System Showcase: Từ Ảnh Tĩnh Đến Mô Phỏng Hố Đen"
pillar: "System_QA_Benchmark"
format: "Multi-Format Showcase"
target_duration_sec: 113
bgm_track: "/assets/bgm/cozy_minimal_01.wav"
voiceover_file: "/episodes/00-ep00-test/audio/vo_showcase_master.wav"
status: "READY_FOR_LINT"
---

# KỊCH BẢN KIỂM THỬ TOÀN DIỆN: EP00 SYSTEM SHOWCASE

## 0. ASSETS MANIFEST (KHAI BÁO VẬT THỂ TRONG WORKSPACE)
*(Mọi đường dẫn trỏ trực tiếp tới thư mục workspace của tập EP00_TEST để pipeline pre-load và kiểm tra hợp lệ).*

| Object ID | Loại (`type`) | Nguồn / Nội dung (`source`) | Vùng con (`sub_regions`) |
| :--- | :--- | :--- | :--- |
| `img_polaroid_lab` | `image` | `/episodes/00-ep00-test/media/img/lab_polaroid.png` | `center`, `top_edge` |
| `vid_rocket_launch` | `video` | `/episodes/00-ep00-test/media/video/rocket_launch_clip.mp4` | `play_btn`, `thruster_zone`, `top_edge` |
| `txt_escape_vel` | `kinetic_text` | `"11,2 km/s"` | `bottom_edge` |
| `gif_mindblown` | `gif` | `/episodes/00-ep00-test/media/gif/mind_blown_minimal.gif` | `center`, `top_edge` |
| `img_orbit_diagram` | `image` | `/episodes/00-ep00-test/media/img/orbit_vector.svg` | `center`, `perigee_point` |
| `tbl_cosmic_speeds` | `react_table` | `/episodes/00-ep00-test/data/cosmic_speeds_table.json` | `top_edge`, `row2.col2`, `row3.col2`, `row4.col2` |
| `chart_latency_drop` | `chart` | `/episodes/00-ep00-test/data/visual_processing_chart.json` | `axis_origin`, `peak_bar`, `data_point_min` |
| `sim_blackhole_light` | `manim_alpha` | `/episodes/00-ep00-test/manim/blackhole_geodesics.webm` | `event_horizon`, `top_edge` |
| `txt_light_speed` | `kinetic_text` | `"299,792 km/s"` | `bottom_edge` |
| `card_next_ep` | `image` | `/episodes/00-ep00-test/media/img/next_video_card.png` | `center` |

---

## SCENE 01: HOOK, ẢNH TĨNH & NHỊP NGHỈ HÀI HƯỚC (00:00 – 00:17)
*(Kiểm tra: Wide Shot, tương tác gọi-đáp micro-beat, spring physics khi dán ảnh hero, và Living Micro-Idle).*

**VO:** "Chào mừng đến với phòng thí nghiệm."
> {@Chào mừng} [ACT:walk_to -> center]
> {@phòng thí nghiệm} [ACT:wave_greet]

**VO:** "Này cậu bạn,"
> {@Này cậu} [ACT:alert_react]

**VO:** "trước khi bắt đầu, hãy cho khán giả xem bức ảnh hồ sơ hôm nay nào."
> {@trước khi} [ACT:think_short]
> {@bức ảnh} [OBJ:img_polaroid_lab | pos=center | size=hero] [ACT:paste_in -> img_polaroid_lab]
> {@hôm nay} [ACT:nod_proud]

**VO:** "Rất gọn gàng."
> {@gọn gàng} [ACT:glance_check]

**VO:** "Bây giờ hãy giữ nguyên dáng đó trong hai giây để hệ thống kiểm tra nhịp thở tự nhiên và ánh mắt dõi theo vật thể nhé."
*(Không đặt thẻ ACT mới để kích hoạt Living Micro-Idle & Auto Eye-Tracking hướng về img_polaroid_lab).*

---

## SCENE 02: VIDEO CLIP TRONG KHUNG HÌNH & ĐIỀU KHIỂN PLAY/PAUSE (00:17 – 00:37)
*(Kiểm tra: Nhúng video workspace Full HD, tương tác bấm Play/Pause khớp từ khóa, Zoom In + Semantic Vector Telemetry).*

**VO:** "Ảnh tĩnh thì đơn giản rồi."
> {@Ảnh tĩnh} [ACT:shrug_playful]

**VO:** "Hãy thử cấp độ khó hơn đi."
> {@cấp độ} [ACT:sweep_clear -> ALL]

**VO:** "Lấy cho tôi đoạn clip phóng tên lửa trong thư mục và bấm chạy xem sao."
> {@đoạn clip} [OBJ:vid_rocket_launch | pos=center | state=paused | radius=16] [ACT:pull_slide -> vid_rocket_launch]
> {@bấm chạy} [ACT:press_play -> vid_rocket_launch.play_btn]

**VO:** "Ờ khoan,"
> {@Ờ khoan} [ACT:alert_react]

**VO:** "dừng lại đúng cái khoảnh khắc động cơ sáng ấy."
> {@dừng lại} [ACT:pause_frame -> vid_rocket_launch.play_btn]
> {@động cơ} [ACT:point_to -> vid_rocket_launch.thruster_zone]

**VO:** "Phóng to vào cái phần đuôi tên lửa nào."
> {@Phóng to} [CAM:zoom_in -> vid_rocket_launch.thruster_zone | zoom=2.0] [SFX:camera_glide_subtle]

**VO:** "Để thoát khỏi lực hút Trái Đất,"
> {@Để thoát} [CAM:reset]

**VO:** "tốc độ cần đạt chính xác là 11,2 km mỗi giây."
> {@11,2} [OBJ:txt_escape_vel | text="11,2 km/s" | pos=right_of(vid_rocket_launch)] [ACT:type_text -> txt_escape_vel]

---

## SCENE 03: TRƯỢT BẢNG TRẮNG (PAN), GIF PHẢN ỨNG & AUTO-DIM (00:37 – 00:49)
*(Kiểm tra: CAM:pan_to sang vùng trống mới mà không xóa cảnh cũ, hiển thị GIF, và cơ chế Auto-Dim khi xuất hiện khối thứ 2).*

**VO:** "Nghe con số đó có vẻ choáng ngợp đúng không?"
> {@choáng ngợp} [ACT:alert_react]

**VO:** "Trượt sang bên phải một chút để xem phản ứng của cậu bạn này thế nào."
> {@Trượt sang} [OBJ:gif_mindblown | pos=right_canvas(1920, 0) | loop=true] [CAM:pan_to -> gif_mindblown]
> {@phản ứng} [ACT:pop_gif -> gif_mindblown]
> {@thế nào} [ACT:shrug_playful]

**VO:** "Đùa chút thôi,"
> {@Đùa chút} [ACT:glance_check]

**VO:** "bây giờ lồng sơ đồ quỹ đạo lên để so sánh trực quan hơn."
> {@sơ đồ} [OBJ:img_orbit_diagram | pos=right_of(gif_mindblown)] [ACT:paste_in -> img_orbit_diagram]
> {@trực quan} [ACT:point_to -> img_orbit_diagram.perigee_point]

---

## SCENE 04: BẢNG DỮ LIỆU, SAFEZONE & GHI ĐÈ ÂM THANH (00:49 – 01:09)
*(Kiểm tra: Giới hạn mật độ, SFX Override, Uniform Table Typography, Perched Sit không che chữ).*

**VO:** "Được rồi,"
> {@Được rồi} [ACT:alert_react]

**VO:** "dọn sạch màn hình đi cậu."
> {@dọn sạch} [ACT:sweep_clear -> ALL] [CAM:reset]

**VO:** "Lôi bảng so sánh tốc độ vũ trụ ra đây cho tôi xem."
> {@Lôi bảng} [OBJ:tbl_cosmic_speeds | pos=center | size=hero] [ACT:pull_heavy -> tbl_cosmic_speeds] [SFX:heavy_drag]

**VO:** "Cái bảng này hơi nặng đấy nhá."
> {@hơi nặng} [ACT:shrug_playful]

**VO:** "Đầu tiên là tốc độ âm thanh ở dòng một,"
> {@âm thanh} [ACT:point_to -> tbl_cosmic_speeds.row2.col2]

**VO:** "tiếp theo là tốc độ thoát ở dòng hai,"
> {@tốc độ thoát} [ACT:point_to -> tbl_cosmic_speeds.row3.col2]

**VO:** "và hãy phóng to vào dòng ba để xem tốc độ quỹ đạo."
> {@phóng to} [CAM:zoom_in -> tbl_cosmic_speeds.row4.col2 | zoom=1.2]
> {@dòng ba} [ACT:sit_on -> tbl_cosmic_speeds.top_edge] [ACT:underline_highlight -> tbl_cosmic_speeds.row4.col2]

**VO:** "Thu nhỏ lại để nhìn tổng thể bảng một lần nữa."
> {@Thu nhỏ} [CAM:zoom_out -> tbl_cosmic_speeds]
> {@tổng thể} [CAM:reset]

---

## SCENE 05: BIỂU ĐỒ ĐỘNG, TỰ DO PHI VẬT LÝ & MUTE OVERRIDE (01:09 – 01:22)
*(Kiểm tra: Tắt âm SFX bằng [SFX:NONE], leo ngồi gọn lên đỉnh cột biểu đồ không che 420 ms, Auto-Ducking BGM).*

**VO:** "Sang góc phải tiếp theo,"
> {@Sang góc phải} [OBJ:chart_latency_drop | pos=right_canvas(1920, 0) | size=hero] [CAM:pan_to -> chart_latency_drop]

**VO:** "dựng nhanh biểu đồ tốc độ xử lý hình ảnh trong im lặng để giữ không khí tập trung."
> {@dựng nhanh} [ACT:paste_in -> chart_latency_drop] [SFX:NONE]
> {@tập trung} [ACT:glance_check]

**VO:** "Cậu ngồi thẳng lên đỉnh cột cao nhất kia đi,"
> {@ngồi thẳng} [CAM:zoom_in -> chart_latency_drop | zoom=1.25]
> {@đỉnh cột} [ACT:sit_on -> chart_latency_drop.peak_bar]

**VO:** "rồi chỉ xuống điểm thấp nhất này để thấy mức chênh lệch rõ rệt."
> {@thấp nhất} [ACT:point_to -> chart_latency_drop.data_point_min]
> {@rõ rệt} [CAM:reset]

---

## SCENE 06: MÔ PHỎNG MANIM ALPHA, ZOOM 2.5X & SEMANTIC VECTOR LOD (01:22 – 01:46)
*(Kiểm tra: Manim nền trong suốt, zoom sâu 2.5x Auto-Scale + Semantic Vector Zoom LOD, nét khoanh SVG Z-30 dưới Z-40).*

**VO:** "Và cuối cùng là bài kiểm tra khó nhất."
> {@cuối cùng} [ACT:sweep_clear -> ALL]
> {@khó nhất} [ACT:alert_react]

**VO:** "Đưa mô phỏng hố đen từ Manim lên giữa màn hình."
> {@hố đen} [OBJ:sim_blackhole_light | pos=center | size=hero] [ACT:paste_in -> sim_blackhole_light]

**VO:** "Phóng to sát vào chân trời sự kiện,"
> {@Phóng to} [CAM:zoom_in -> sim_blackhole_light.event_horizon | zoom=2.5] [SFX:camera_glide_subtle]

**VO:** "ngồi lên viền trên và khoanh tròn vùng bẻ cong ánh sáng cho khán giả thấy."
> {@ngồi lên} [ACT:sit_on -> sim_blackhole_light.event_horizon]
> {@khoanh tròn} [ACT:circle_highlight -> sim_blackhole_light.event_horizon]

**VO:** "Ngay cả khi di chuyển ở tốc độ 299.792 km mỗi giây,"
> {@Ngay cả} [CAM:zoom_out -> ALL]
> {@299.792} [OBJ:txt_light_speed | text="299,792 km/s" | pos=right_of(sim_blackhole_light)] [ACT:type_text -> txt_light_speed]

**VO:** "ánh sáng cũng không thể thoát ra."
> {@ánh sáng} [ACT:point_to -> sim_blackhole_light.event_horizon]

---

## SCENE 07: DỌN BẢNG & ĐIỀU HƯỚNG XEM TIẾP (01:46 – 01:53)
*(Kiểm tra: Reset Camera sạch sẽ, phản ứng ăn mừng và End-Card lớn dễ đọc trên cả TV và điện thoại).*

**VO:** "Toàn bộ hệ thống đã hoạt động trơn tru."
> {@Toàn bộ} [ACT:sweep_clear -> ALL] [CAM:reset]
> {@trơn tru} [ACT:celebrate_small]

**VO:** "Gạt bảng đi và mời khán giả bấm sang tập tiếp theo."
> {@mời khán giả} [OBJ:card_next_ep | pos=center | size=hero] [ACT:paste_in -> card_next_ep]
> {@tập tiếp theo} [ACT:point_to -> card_next_ep]
> [ACT:nod_proud]
