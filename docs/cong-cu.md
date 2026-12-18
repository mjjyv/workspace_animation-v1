# Ma trận lựa chọn công cụ cho v2

Phân loại theo [danh mục được cung cấp](../references/github-repo-animation.md). Có 63 dòng trong 8 nhóm. Hai mục cùng định danh skills thuộc hai tổ chức khác nhau. Nhóm 7 có năm liên kết gián tiếp. Dùng tên đầy đủ làm khoá và kiểm tra nguồn chính thức trước khi cài. Đây là quyết định kiến trúc cho dự án, chưa phải kiểm định trực tuyến hoặc so hiệu năng cả 63 sản phẩm.

Bốn công cụ có trong hệ thống là Remotion, FFmpeg, Mediabunny và SVGO. WhisperX, MFA, Librosa, D3, Chart.js, Figma và Spine được nêu riêng trong tài liệu 04. Xem [kế hoạch](ke-hoach.md) để biết ranh giới thực thi.

## 1. Bộ kỹ năng cho AI Agent & MCP (AI Skills & MCP) · 14

| # | Nguồn theo danh mục | Quyết định | Lý do hoặc điều kiện |
|---:|---|---|---|
| 1 | [remotion-dev/skills](https://github.com/remotion-dev/skills) | Tra cứu | Tra cứu cách cấu trúc composition, dùng cùng tài liệu v0. |
| 2 | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | Hoãn | Chỉ mở khi có dự án GSAP. |
| 3 | [Motion AI Kit](https://motion.dev/ai-kit) | Hoãn | Chỉ dùng cho UI tương tác ngoài video. |
| 4 | [iart-ai/motion-skills](https://github.com/iart-ai/motion-skills) | Tra cứu | Tham khảo bố cục infographic, kiểm tra lại theo bible. |
| 5 | [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill) | Tra cứu | Dùng khi duyệt nhịp, lấy đà và dừng. |
| 6 | [scenario-labs/skills](https://github.com/scenario-labs/skills) | Hoãn | Chỉ cân nhắc khi có yêu cầu sinh tài sản bên ngoài. |
| 7 | [ahujasid/blender-mcp](https://github.com/ahujasid/blender-mcp) | Hoãn | Dành cho tập 3D cần chỉnh Blender. |
| 8 | [nexu-io/openmotion](https://github.com/nexu-io/openmotion) | Hoãn | Tham khảo cách bóc tách video thành mẫu. |
| 9 | [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) | Hoãn | Tham khảo tổ chức prompt, tránh trộn phong cách. |
| 10 | [artemnovitckii/claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills) | Hoãn | Tra cứu kỹ thuật đường nét độc lập. |
| 11 | [haidrrrry/claude-remotion-skill](https://github.com/haidrrrry/claude-remotion-skill) | Hoãn | So cách tổ chức cảnh, phụ đề và âm thanh. |
| 12 | [video-creator/ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp) | Hoãn | FFmpeg CLI hiện có đủ cho hậu kỳ. |
| 13 | [sandraschi/vfx-mcp](https://github.com/sandraschi/vfx-mcp) | Hoãn | Chuỗi filter chạy cục bộ đã có QA. |
| 14 | [OrenFang/orencut](https://github.com/OrenFang/orencut) | Hoãn | Đánh giá khi nhập bản thu dài nhiều đoạn lỗi. |

## 2. Dựng video bằng lập trình (Video-as-Code) · 12

| # | Nguồn theo danh mục | Quyết định | Lý do hoặc điều kiện |
|---:|---|---|---|
| 15 | [remotion-dev/remotion](https://github.com/remotion-dev/remotion) | Đã tích hợp | Lõi render đã dùng và kiểm tra qua MP4. |
| 16 | [motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas) | Hoãn | Đối chứng khi cần biên tập vector trực quan. |
| 17 | [ManimCommunity/manim](https://github.com/ManimCommunity/manim) | Thử theo nhu cầu | Đầu vào alpha cho mô phỏng. Cần thử một cảnh thật. |
| 18 | [theatre-js/theatre](https://github.com/theatre-js/theatre) | Hoãn | Chỉ thêm khi hoạ sĩ cần trình sửa keyframe. |
| 19 | [mifi/editly](https://github.com/mifi/editly) | Hoãn | Tránh hai bộ biên dịch JSON cạnh tranh. |
| 20 | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Hoãn | Đánh giá riêng nếu đổi sang HTML thuần. |
| 21 | [Zulko/moviepy](https://github.com/Zulko/moviepy) | Hoãn | Chưa cần thêm lớp mã hoá bằng Python. |
| 22 | [midrender/revideo](https://github.com/midrender/revideo) | Hoãn | Chỉ so tốc độ nếu Remotion thành nút thắt. |
| 23 | [nexu-io/html-video](https://github.com/nexu-io/html-video) | Hoãn | Giữ một renderer cho timeline chính. |
| 24 | [dmtrKovalenko/fframes](https://github.com/dmtrKovalenko/fframes) | Hoãn | Cần benchmark máy đích trước khi thay renderer. |
| 25 | [etro-js/etro](https://github.com/etro-js/etro) | Hoãn | Phù hợp nhánh biên tập trực tiếp trên web. |
| 26 | [openvideodev/react-video-editor](https://github.com/openvideodev/react-video-editor) | Hoãn | Thử khi cần trình dựng timeline cho biên tập viên. |

## 3. Hoạt họa 2D, Vector & Canvas (2D Animation & Engines) · 8

| # | Nguồn theo danh mục | Quyết định | Lý do hoặc điều kiện |
|---:|---|---|---|
| 27 | [greensock/GSAP](https://github.com/greensock/gsap) | Hoãn | Chưa dùng vòng lặp thời gian riêng trong Remotion. |
| 28 | [motiondivision/motion](https://github.com/motiondivision/motion) | Hoãn | Dành cho điều khiển UI ngoài renderer. |
| 29 | [juliangarnier/anime](https://github.com/juliangarnier/anime) | Hoãn | Easing đã tính theo frame và preset. |
| 30 | [LottieFiles/dotlottie-web](https://github.com/LottieFiles/dotlottie-web) | Thử theo nhu cầu | Dùng nếu nhận motion asset Lottie có quyền. |
| 31 | [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) | Thử theo nhu cầu | Ưu tiên thử rig khi có .riv và phép thử tua ngẫu nhiên. |
| 32 | [pixijs/pixijs](https://github.com/pixijs/pixijs) | Thử theo nhu cầu | Cân nhắc khi profiler cho thấy quá nhiều đối tượng SVG. |
| 33 | [tsparticles/tsparticles](https://github.com/tsparticles/tsparticles) | Hoãn | Chỉ mở nếu hiệu ứng hạt có vai trò kể chuyện. |
| 34 | [rough-stuff/rough](https://github.com/rough-stuff/rough) | Thử theo nhu cầu | Phương án nét phác phải khoá seed, giữ nét vector hiện tại. |

## 4. Đồ họa 3D, Vật lý & Render GPU (3D, WebGL & GPU Engines) · 8

| # | Nguồn theo danh mục | Quyết định | Lý do hoặc điều kiện |
|---:|---|---|---|
| 35 | [mrdoob/three.js](https://github.com/mrdoob/three.js/) | Thử theo nhu cầu | Nhận mô phỏng 3D khi cần chiều sâu thực. |
| 36 | [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) | Hoãn | Chỉ dùng nếu có nhánh React 3D. |
| 37 | [pmndrs/drei](https://github.com/pmndrs/drei) | Hoãn | Phụ thuộc quyết định dùng R3F. |
| 38 | [pmndrs/react-three-rapier](https://github.com/pmndrs/react-three-rapier) | Hoãn | Cần mô phỏng bake sẵn có thể tua. |
| 39 | [pmndrs/react-postprocessing](https://github.com/pmndrs/react-postprocessing) | Hoãn | Chỉ cân nhắc trên nhánh 3D. |
| 40 | [pmndrs/zustand](https://github.com/pmndrs/zustand) | Hoãn | Timeline hiện bất biến, chưa cần kho trạng thái. |
| 41 | [pmndrs/leva](https://github.com/pmndrs/leva) | Hoãn | Phục vụ thử thông số 3D khi cần. |
| 42 | [shinyobjectz/raea](https://github.com/shinyobjectz/raea) | Hoãn | Chỉ đánh giá sau khi có phép đo GPU. |

## 5. Tài nguyên đồ họa & Component dựng sẵn (Graphics, UI & Motion Assets) · 5

| # | Nguồn theo danh mục | Quyết định | Lý do hoặc điều kiện |
|---:|---|---|---|
| 43 | [svg/svgo](https://github.com/svg/svgo) | Đã tích hợp | Đã cài và có cấu hình giữ ID và viewBox. Chỉ tối ưu bản sao. |
| 44 | [vercel/satori](https://github.com/vercel/satori) | Hoãn | Thử cho thumbnail nhiều biến thể. |
| 45 | [Remocn/remocn](https://github.com/Remocn/remocn) | Hoãn | Kiểm tra quyền và độ phù hợp trước khi nhập component. |
| 46 | [shadcn-labs/snapcn](https://github.com/shadcn-labs/snapcn) | Hoãn | Chỉ phù hợp một số tập giao diện. |
| 47 | [Leonxlnx/cinetic](https://github.com/Leonxlnx/cinetic) | Hoãn | Tham khảo dựng sản phẩm khi cần. |

## 6. Âm thanh & Xử lý Media hậu kỳ (Audio & Media Processing) · 6

| # | Nguồn theo danh mục | Quyết định | Lý do hoặc điều kiện |
|---:|---|---|---|
| 48 | [goldfire/howler.js](https://github.com/goldfire/howler.js/) | Hoãn | Không cần bộ phát realtime cho MP4. |
| 49 | [Tonejs/Tone.js](https://github.com/tonejs/tone.js/) | Hoãn | Phương án sáng tác âm thanh nâng cao sau Sound Forge. |
| 50 | [katspaugh/wavesurfer.js](https://github.com/katspaugh/wavesurfer.js/) | Thử theo nhu cầu | Có ích khi cần chỉnh mốc thoại trên sóng âm. |
| 51 | [Vanilagy/mediabunny](https://github.com/Vanilagy/mediabunny) | Đã tích hợp | Đã có CLI đo media kế thừa v0. |
| 52 | [FFmpeg/FFmpeg](https://github.com/FFmpeg/FFmpeg) | Đã tích hợp | Lõi phối âm, encode và đo QA đã chạy. |
| 53 | [ffmpegwasm/ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) | Hoãn | Chỉ dùng nếu xuất video ngay trên trình duyệt. |

## 7. Pipeline Sản xuất Video Tự động & Nhân vật AI (Automated Video & Avatars) · 5

| # | Nguồn theo danh mục | Quyết định | Lý do hoặc điều kiện |
|---:|---|---|---|
| 54 | waoowaoo/waoowaoo | Hoãn | URL tìm kiếm. Chưa dùng. |
| 55 | ViMax | Hoãn | URL là issue tổng hợp. Chưa dùng. |
| 56 | Pixelle-Video | Hoãn | URL là issue tổng hợp. Chưa dùng. |
| 57 | Agents365-ai/video-podcast-maker | Hoãn | URL là trang chủ đề. Chưa dùng. |
| 58 | KwaiVGI/LivePortrait | Hoãn | URL là issue tổng hợp, ngoài phạm vi người que. |

## 8. Kho tổng hợp tài nguyên (Awesome Lists) · 5

| # | Nguồn theo danh mục | Quyết định | Lý do hoặc điều kiện |
|---:|---|---|---|
| 59 | [vargHQ/awesome-ai-video-agents](https://github.com/vargHQ/awesome-ai-video-agents) | Tra cứu | Tìm công cụ theo công đoạn. |
| 60 | [romanticamaj/awesome-video-toolkit](https://github.com/romanticamaj/awesome-video-toolkit) | Tra cứu | Đối chiếu phương án biên tập. |
| 61 | [zhuyansen/awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills) | Tra cứu | Tìm skill và đọc mã trước khi dùng. |
| 62 | [sasateguh/awesome-ai-video-for-creators](https://github.com/sasateguh/awesome-ai-video-for-creators) | Tra cứu | Tra cứu các nhánh sản xuất khác. |
| 63 | [sickn33/antigravity-awesome-skills](https://github.com/sickn33/antigravity-awesome-skills) | Tra cứu | Không tự động cài gói skill tổng hợp. |
