# Kế hoạch triển khai media-content-v2

Quyết định ngày 18/12/2026 · [Hướng dẫn chạy](../README.md) · [Tập thử](../out/episodes/01-ep01-short/episode_final.mp4) · [Prompt điều phối](prompt.md) · [Đánh giá công cụ](cong-cu.md)

## 1. Mục tiêu và mốc hiện tại

Đầu ra đầu tiên là tập minh hoạ tiếng Việt có một người dẫn câm, một câu hỏi và một kết luận. Người xem phải theo được quan hệ giữa các đối tượng kể cả khi tắt âm. V2 dùng cùng thời gian cho lời đọc, cử chỉ, hình và âm hiệu. Khâu dựng có thể chạy lại cục bộ theo mã tập.

**Đã chạy trọn quy trình cho EP01.** Bản 13 giây kiểm chứng cấu trúc ba nhịp, chuyển cảnh giữ đối tượng, đánh dấu, phối âm và kiểm tra MP4. [Nhật ký EP01](../episodes/01-ep01-short/README.md) ghi nguồn lời, công thức, frame và giới hạn. [Xưởng 12 cảnh](../gallery/index.html) dùng để thử bố cục và nhận diện. Mỗi cảnh trong xưởng là một bản vẽ tĩnh chỉnh được, dùng chung đầu nhưng tư thế thân được vẽ riêng. Đã hoàn thành [12 phân cảnh động](chuyen-dong.md) và [xưởng chuyển động](../out/motion/index.html) riêng cho bước đi, ngồi, tương tác và biểu cảm. Đã dựng [bản 89 giây](../out/episodes/02-ep01-long/fallow.mp4) dùng lại lời Việt đầy đủ của v0 và [thử 11 cách kể từ learn-01](learn-01.md). Hạng mục lời mới còn phụ thuộc vào một bản thu khác và quyền phát hành.

## 2. Từ 11 tệp tham chiếu đến quyết định triển khai

| Nguồn | Quyết định và bằng chứng | Điểm cần duyệt tiếp |
|---|---|---|
| [01 · Chiến lược kênh](../specs/guides/01-youtube-strategy-prompt.md) | Dùng chủ đề, khán giả, ngôn ngữ, trụ cột, thể loại, câu hỏi và bằng chứng làm đầu vào. EP01 chọn Explainer, xác suất, tiếng Việt. | Chốt nhịp phát hành và nhóm khán giả bằng thử nghiệm. Đo khả năng nhớ ý chính, thời điểm rời xem và thời gian làm một phút phim. Chưa có dữ liệu kênh để kết luận hiệu quả. |
| [02 · Sáng tạo](../specs/guides/02-creative-concept-bible.md) | Nền giấy, mực đậm, hai màu nhấn, nhân vật câm, khoảng dừng có chủ đích. Hai gương mặt được giữ khi đổi cảnh. | Duyệt 30–40% khoảng trống và độ dễ đọc ở kích thước nhỏ. Dùng khoảng ngừng 0,2–0,4 s khi phù hợp lời. |
| [03 · Quy tắc không gian](../specs/guides/03-autopilot-and-spatial-rules.md) | [Bố cục](../pipelines/remotion/layout.ts) kiểm tra điểm đứng, đệm 24 px, giới hạn tỷ lệ khi zoom. [Tư thế](../pipelines/remotion/pose.ts) điều khiển mắt và chớp theo thời gian. | Theo chỉ đạo mới, khi đứng trình bày thì giữ thân ổn định, bỏ lắc và lông mày. EP01 bước vào rồi đứng cố định và chỉ tiến máy 6,5%. Chưa kiểm được mọi giao cắt của nét vẽ trong chuyển động. |
| [04 · Công nghệ](../specs/guides/04-tech-stack-and-pipeline.md) | Dùng TypeScript, SVG khớp xương, React, Remotion, FFmpeg. Giữ tên state và trigger của Rive trong sự kiện. | Chưa có .riv để thẩm định. Nhập mốc từ đã có. Cần mẫu alpha có kiểm chứng trước khi dùng Manim thực tế. |
| [05 · Cú pháp](../specs/guides/05-script-syntax-spec.md) | [Trình biên dịch](../pipelines/remotion/compiler.mjs) kiểm tra ID, đối tượng đang tồn tại, mật độ, camera trở về và ghi chú. Đối chiếu từng từ với bản thu. | Tối đa hai khối hiện hữu. Pan chỉ đổi góc nhìn. Dùng sweep để giải phóng bảng. Neo được làm tròn tới frame gần nhất, tối đa khoảng 8,33 ms ở 60 fps. |
| [06 · Mẫu biên tập](../specs/guides/06-episode-script-template.md) | Lấy cấu trúc YAML, danh sách tài sản, từng câu VO và dòng lệnh. [EP01](../episodes/01-ep01-short/episode_script.md) là mẫu chạy được. | Bổ sung khai báo next_video_card và tài sản thật, mốc từ, vùng con khi chuyển nguyên mẫu 06 thành tập khác. |
| [11 hành động](../specs/registries/actions_registry.json) | Đọc registry trực tiếp. Thời lượng theo cấu hình, quãng đường hoặc số ký tự. Phân biệt đi, ngồi, dán, kéo, gõ, chỉ, đánh dấu, phản ứng và dọn bảng. | Kiểm tra dáng đi, ngồi và đổi hướng với đạo cụ thực. Không coi mọi state của Rive là đã phát qua runtime. |
| [7 chuyển động](../specs/registries/motion_presets.json) | Nội suy lò xo và đường cong, pan, zoom, làm mờ, tốc độ đi và quét bảng. Dàn cảnh riêng có đường chuyển động thay thế. | Duyệt nhịp vào và ra từng động tác. Mục tiêu là có khoảng giữ, tránh áp cùng độ nảy cho mọi vật thể. |
| [10 âm hiệu](../specs/registries/sfx_registry.json) | Sinh WAV cục bộ, tạo cue theo mẫu âm thanh, lọc tần số và biến thiên cao độ có thể tái lập. | Kiểm tra âm lượng từng hiệu ứng khi đổi giọng hoặc thay bản ghi. Mức gain từng cue không bảo đảm đỉnh riêng của cả nhóm. |
| [Danh mục GitHub](../references/github-repo-animation.md) | [Ma trận 63 mục thuộc 8 nhóm](cong-cu.md) ghi chọn, thử, tra cứu hoặc hoãn. Bốn công cụ có trong dự án gồm Remotion, FFmpeg, Mediabunny, SVGO. | Năm liên kết nhóm 7 là tìm kiếm, chủ đề hoặc issue. Dùng tên kèm tổ chức để tránh nhầm hai mục skills. Chưa chạy thử tất cả 63 công cụ. |
| [Hình đầu](../references/media/fallow-fix.png) | [Vector dùng chung](../core/fallow/head.ts) giữ vòng hở, vệt cong và phần nứt. [Ba biến thể](../gallery/heads.png) cho phép chọn A, B, C. B thêm mắt sáng để diễn. | B là lựa chọn cho tập thử. Thay đổi trong xưởng chỉ đi vào SVG tải về. Kiểm tra lại khi thay kích thước, tương phản hoặc kiểu mắt. |

## 3. Kế thừa v0 và v1

Khảo sát gốc trong thư mục chung `docs/animation-2d/khao-sat.md` ghi phạm vi quét mã, tài liệu, 18 skill nội bộ, ví dụ, phiên bản và giới hạn. Dùng kết quả đó làm cơ sở. Từ giai đoạn này, ưu tiên dàn cảnh người que 60 fps theo bộ tham chiếu v2. Không cần cài môi trường v0 hoặc Blender để dựng EP01 từ bộ nguồn v2.

| Nguồn | Giữ lại | Tích hợp ở v2 |
|---|---|---|
| v0 · Facts, Birthday, motion, media-probe, qa-check-video, SVGO | Chia cảnh bằng React, hàm thuần theo frame, lời và mốc Việt, kiểm media, giữ ID SVG | [motion.ts](../core/fallow/motion.ts), [probe](../core/qa/media-probe.mjs), [QA](../core/qa/qa-check-video.sh), [SVGO](../svgo.config.mjs), WAV và mốc đã cắt của EP01 |
| v1 · run_episode, validate_episode, test_event_driven | Mỗi tập có dữ liệu riêng, kiểm tra trước khi dựng, sắp sự kiện và xem lại frame mốc | [CLI](../pipelines/remotion/produce.mjs), [compiler](../pipelines/remotion/compiler.mjs), [bộ thử](../tests/pipeline.test.mjs). Không mang phụ thuộc dựng 3D vào đường chạy 2D. |
| v1 · sound_forge, master_video, compare_side_by_side | Âm tự tạo 48 kHz, tách hình và âm, đối chiếu hai lần dựng | [Sinh âm](../scripts/sound.py), [master](../pipelines/remotion/master.py), [so sánh](../scripts/compare.sh). Phần này viết lại theo cơ chế của v1. |

## 4. Hợp đồng dữ liệu và vận hành

1. **Biên tập** lưu bản thu 48 kHz và hình dưới public/episodes. Tên trong YAML phải khớp thư mục. Đọc các bảng cấu hình tại references/ thay cho thư mục 04_registries được nhắc trong đặc tả.
2. **Căn lời** nhận mảng v0 với text, start_s, dur_s hoặc word_segments, segments[].words của WhisperX hoặc w, s, e. So khớp sau khi chuẩn hoá chữ và dấu câu. Dòng lệnh đầu mặc định sau câu, @during ở đầu câu, {@cụm từ} neo duy nhất. Thẻ cùng dòng song song, dòng tiếp không neo nối sau lệnh dài nhất.
3. **Khóa thời gian** ghi props.json và timeline_sync.json. Frame đầu là 0, mỗi đoạn gồm đầu và loại cuối. 60 fps tương ứng 800 mẫu ở 48 kHz. EP01 có 16 sự kiện và 13 cue. Dùng SFX:NONE khi cần im lặng hoặc thay âm mặc định trên cùng dòng.
4. **Bố cục** đặt OBJ theo vị trí tương đối. Vùng con dùng [x,y,w,h] trong khoảng 0–1. Bảng JSON hình chữ nhật sinh row2.col2. Bố cục chung hỗ trợ ảnh, chữ, bảng, thanh dữ liệu đơn giản và video alpha tắt tiếng. Thứ tự chính là nền, hình, chữ, nét đánh dấu, người dẫn và hiệu ứng toàn khung. behind=true là ngoại lệ có chủ đích.
5. **Diễn hoạt** đọc [frame hiện tại](https://www.remotion.dev/docs/use-current-frame) và [metadata](https://www.remotion.dev/docs/calculate-metadata) từ timeline. [Bộ điều khiển](../pipelines/remotion/performance.ts) pha chuyển động lấy đà, tiếp xúc và thả. Mỗi cánh tay gồm hai đoạn. Gậy theo cùng biến đổi của cổ tay, điểm đánh dấu lấy toạ độ từ đường vẽ. [Dàn cảnh birthday](../episodes/01-ep01-short/scenes/Birthday.tsx) thay động tác xoá bảng bằng chuyển tiếp hai gương mặt. Bỏ staging khi dùng bố cục chung.
6. **Dựng và phối** xuất ProRes 422, chuẩn hoá giọng hai lượt, nhạc nền −24 dB, giảm nền theo giọng với attack 80 ms và release 400 ms, trộn tín hiệu trực tiếp và tín hiệu nén để mức giảm xấp xỉ tối đa 6 dB. Biến thiên cao độ giới hạn ±5%. Chuẩn hoá toàn bản trước AAC bằng [bộ lọc FFmpeg](https://ffmpeg.org/ffmpeg-filters.html). Dùng cùng ảnh trung gian khi khoá hình tương thích. Khoá .busy ngăn hai tiến trình ghi cùng tập.
7. **Nghiệm thu** kiểm mã, thử dữ liệu sai, tua ngược, chiều dài khớp và biến thiên giữa frame. Kiểm H.264 yuv420p, 1920 × 1080, 60 fps, số frame, AAC stereo 48 kHz, âm lượng −14 ±1 LUFS, đỉnh ≤ −1,5 dBTP, không đoạn đen. Đo gậy trên MP4 riêng. Xem bảng tư thế và bản so sánh, kiểm lời và cảm xúc bằng người duyệt.

## 5. Các đợt tiếp theo

Ước lượng dưới đây tính theo ngày công kỹ thuật sau khi có đủ tài sản. Thời gian thu âm và duyệt mỹ thuật tính riêng. Mỗi đợt chỉ bắt đầu khi đã có đầu vào liên quan.

| Ưu tiên | Phụ trách và đầu vào | Sản phẩm có thể kiểm tra | Điều kiện hoàn tất |
|---|---|---|---|
| P0 · đã dựng | Điều phối, kỹ thuật, diễn hoạt · EP01 | MP4 13 giây, so sánh, 12 mẫu tĩnh, prompt, báo cáo | Qua QA kỹ thuật và kiểm gậy. Người dùng duyệt nhịp diễn trước khi cố định phong cách. |
| P1 · đã dựng | Diễn hoạt và mỹ thuật · cả 12 cảnh | Phim 72 giây, 12 đoạn 6 giây, trình chỉnh và cấu hình JSON | Dáng và tỷ lệ ổn định. Không trượt chân chịu lực, tay xuyên mặt, mất gậy hoặc che số. Xem 1× và 0,5×. |
| P1 · đã dựng | Đạo diễn, âm thanh, kỹ thuật · learn-01 | [Phim 89 giây, phụ đề và phòng duyệt](../pipelines/director/README.md) | So theo lời, kiểm 253 cặp và xác suất, dò gậy trên MP4. Cần lấy phản hồi người xem về độ dễ hiểu. |
| P1 · 2–3 ngày, song song | Kỹ thuật · bộ thử P0 | Kiểm vùng an toàn trên hình sau biến đổi, tuyến nhìn, camera và khung đối chứng | Mở rộng đối chứng gậy mất một frame sang lỗi cắt mép, trùng ô và thiếu glyph. Báo đúng frame, đúng vùng. |
| P2 · 3–5 ngày | Biên tập và âm thanh · WAV mới 60–90 giây có quyền dùng | Tập mới có bảng, chữ dài và ít nhất một tương tác sử dụng lại. Thử [WhisperX](https://github.com/m-bain/whisperX) hoặc MFA, chỉ dùng Librosa nếu cần lấy beat. | Đối chiếu tối thiểu 20 neo với tai người nghe, xử lý neo mơ hồ, không tích luỹ sai lệch về cuối. Mục tiêu sai số ≤2 frame sau hiệu chỉnh. |
| P3 · 2–4 ngày mỗi thử nghiệm | Kỹ thuật hình · chỉ khi có .riv hoặc mô phỏng cần alpha | Đối chiếu Rive và SVG cùng động tác, thử một clip Manim có alpha ở 60 fps | Tua bất kỳ cho cùng tư thế, mép trong suốt sạch, đủ frame, có phương án quay về SVG. Đo thời gian dựng và RAM trước khi chọn. |
| P4 · sau tập thứ hai | Sản xuất và biên tập | Chốt phiên bản tài sản, quyền dùng, phụ đề, thông số máy và lịch sản xuất | Dựng lại từ bộ nguồn sạch, nghiệm thu lời và hình. Đo thêm 4K hoặc khung dọc khi có yêu cầu phát hành tương ứng. |

## 6. Cách phối hợp và xử lý lỗi

Dùng [prompt điều phối](prompt.md). Chốt cùng một phiên bản kịch bản trước khi chia việc. Mỹ thuật quản lý vector và vùng tương tác. Diễn hoạt quản lý các khớp và chuyển cảnh. Kỹ thuật quản lý biên dịch, âm thanh và QA. Người điều phối giữ quyền ghi bản master và tổng hợp kết quả. Nếu thay kích thước hình, phải rà lại vùng đích và chuyển động cùng lúc. Nếu chỉ thay âm, kiểm khoá hình trước khi dựng lại.

Khi có lỗi, lưu mã tập, bản trước, frame đầu sai, điều mong đợi, quan sát và cách tái hiện. Ưu tiên sai kiến thức, mất hình, lỗi khớp và lệch lời trước yếu tố trang trí. Khi công cụ đo đạt mà hình vẫn khó hiểu, giữ tập ở DRAFT và xem lại đoạn chuyển tiếp. Không lấy số lượng test thay cho quyết định mỹ thuật.
