---
episode_id: "EP01"
title: "[Tiêu đề tập video]"
pillar: "[Trụ cột nội dung từ PKM]"
format: "Explainer / Simulation / Deep-dive"
target_duration_sec: 480
bgm_track: "/assets/bgm/cozy_minimal_01.wav"
voiceover_file: "/episodes/EP01/audio/vo_master.wav"
status: "DRAFT"
---

# KỊCH BẢN SẢN XUẤT: [TÊN TẬP VIDEO]

## 0. ASSETS MANIFEST (KHAI BÁO VẬT THỂ TRONG TẬP)
*(Liệt kê toàn bộ `OBJ:` sẽ xuất hiện để pipeline kiểm tra file và pre-render Manim trước khi dựng).*

| Object ID | Loại (`type`) | Nguồn / Nội dung (`source`) | Vùng con (`sub_regions`) |
| :--- | :--- | :--- | :--- |
| `blackhole_sim` | `manim_alpha` | `/episodes/EP01/manim/blackhole.webm` | `event_horizon`, `top_edge` |
| `img_einstein` | `image` | `/episodes/EP01/img/einstein_polaroid.png` | `center` |
| `tbl_comparison` | `react_table` | `/episodes/EP01/data/gravity_table.json` | `row1.col2`, `row2.col2`, `top_edge` |
| `txt_speed` | `kinetic_text` | `"299,792 km/s"` | `bottom_edge` |

---

## SCENE 01: HOOK & ĐẶT VẤN ĐỀ (00:00 – 00:30)
*(Mục tiêu: Mở đầu sạch sẽ trên nền trắng, tạo ngay 1 nhịp tương tác giữa Người dẫn chuyện và Người que).*

**VO:** "[Câu mở đầu gây tò mò trực diện — không chào hỏi dài dòng]."
> [ACT:walk_to -> center]
> [OBJ:img_einstein | pos=center] [ACT:paste_in -> img_einstein]

**VO:** "[Câu hỏi chuyển tiếp vào chủ đề chính]."
> [ACT:point_to -> img_einstein]

---

## SCENE 02: PHÂN TÍCH DỮ LIỆU / BẢNG BIỂU
*(Minh họa cách người que tương tác với bảng biểu mà không che chữ).*

**VO:** "[Giới thiệu bảng so sánh]."
> [ACT:sweep_clear -> ALL]
> [OBJ:tbl_comparison | pos=center] [ACT:pull_heavy -> tbl_comparison]

**VO:** "[Đọc và so sánh dòng 1 và dòng 2 của bảng]."
> {@dòng 1} [ACT:point_to -> tbl_comparison.row1.col2]
> {@dòng 2} [ACT:sit_on -> tbl_comparison.top_edge] [ACT:underline_highlight -> tbl_comparison.row2.col2]

---

## SCENE 04 (VÍ DỤ MẪU HOÀN CHỈNH): HỎI ĐÁP VỀ HỐ ĐEN

**VO:** "Nhưng liệu ánh sáng có thực sự thoát ra được không? Này cậu, cho xem ví dụ đi."
> [ACT:think_short] *(khựng lại 0.35s, gãi đầu tạo nhịp hài hước)*
> [OBJ:blackhole_sim | pos=center] [ACT:paste_in -> blackhole_sim] *(tự phát SFX:paper_stick)*

**VO:** "Nhìn vào bán kính chân trời sự kiện ngay đây này..."
> [CAM:zoom_in -> blackhole_sim.event_horizon] [SFX:camera_glide_subtle]
> [ACT:sit_on -> blackhole_sim.top_edge] *(người que ngồi lên viền hố đen, tự động Auto-Scale)*
> [ACT:circle_highlight -> blackhole_sim.event_horizon] *(tự phát SFX:marker_circle)*

**VO:** "Con số chính xác là 299.792 km mỗi giây."
> {@299.792} [OBJ:txt_speed | text="299,792 km/s" | pos=right_of(blackhole_sim)] [ACT:type_text -> txt_speed]
> [ACT:nod_proud]

**VO:** "Giờ thì gạt nó sang một bên để xem điều thú vị hơn."
> [ACT:sweep_clear -> ALL] [CAM:reset]

---

## SCENE CUỐI: KẾT LUẬN & ĐIỀU HƯỚNG XEM TIẾP (SESSION WATCH TIME)

**VO:** "[Đúc kết 1 câu cốt lõi, dẫn sang video tiếp theo trong cùng Playlist/Series]."
> [OBJ:next_video_card | pos=center] [ACT:paste_in -> next_video_card]
> [ACT:point_to -> next_video_card]