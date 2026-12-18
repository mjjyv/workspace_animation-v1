---
episode_id: 01-ep01-short
title: Nghịch lý ngày sinh
pillar: Xác suất
format: Explainer
target_duration_sec: 13
voiceover_file: /episodes/01-ep01-short/vo.wav
bgm_track: /assets/bgm/soft.wav
status: DRAFT
staging: birthday
---
# Nghịch lý ngày sinh
## 0. ASSETS MANIFEST
| Object ID | Loại | Nguồn | Vùng con |
| --- | --- | --- | --- |
| `people` | `image` | `/episodes/01-ep01-short/people.svg` | `pair` |
| `dates` | `image` | `/episodes/01-ep01-short/dates.svg` | `day` |
| `answer` | `kinetic_text` | `"50,7%"` | `line` |

## SCENE 01
**VO:** "Bước vào một căn phòng yên tĩnh, chỉ có đúng hai mươi ba người lạ."
> @during [OBJ:people | pos=center] [ACT:paste_in -> people]
> {@hai mươi ba} [ACT:point_to -> people.pair]
> [ACT:think_short]

## SCENE 02
**VO:** "Xác suất để có ít nhất hai người trong số họ trùng đúng ngày sinh nhật là bao nhiêu?"
> @during [ACT:sweep_clear -> ALL]
> [OBJ:dates | pos=center] [ACT:pull_heavy -> dates]
> {@trùng đúng} [CAM:zoom_in -> dates.day] [ACT:circle_highlight -> dates.day]
> [ACT:think_short]
> [CAM:reset]

## SCENE 03
**VO:** "Đáp án thực sự là năm mươi phẩy bảy phần trăm."
> @during [ACT:sweep_clear -> ALL]
> {@năm mươi} [OBJ:answer | pos=center] [ACT:type_text -> answer]
> [ACT:underline_highlight -> answer.line]
> [ACT:nod_proud]
