
`````markdown
Tổng Hợp Repository AI Video
Theo từng nhóm.
`````

Toàn bộ **63 repository và công cụ** xuất hiện trong nội dung được hợp nhất (loại bỏ trùng lặp) và phân loại thành 8 nhóm chức năng:

### 1. Bộ kỹ năng cho AI Agent & MCP (AI Skills & MCP)

| Tên Repo / Công cụ                                                                                  | Định danh                 | Chức năng chính                                                                                                                                                       |
| --------------------------------------------------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [remotion-dev/skills](https://github.com/remotion-dev/skills)                                       | `skills`                  | Bộ kỹ năng chính thức dạy AI Agent cách cấu trúc và viết mã tạo video bằng framework Remotion.                                                                        |
| [greensock/gsap-skills](https://github.com/greensock/gsap-skills)                                   | `gsap-skills`             | Gói kỹ năng chính chủ từ GreenSock hướng dẫn AI sử dụng chuẩn xác core API, Timeline, ScrollTrigger và các plugin của GSAP.                                           |
| [Motion AI Kit](https://motion.dev/ai-kit)                                                          | `ai-kit`                  | Bộ công cụ và kỹ năng của đội ngũ Motion dành cho AI Agent, hỗ trợ viết code tối ưu, kiểm tra hiệu năng (Performance Doctor) và tra cứu tài liệu.                     |
| [iart-ai/motion-skills](https://github.com/iart-ai/motion-skills)                                   | `motion-skills`           | Bộ sưu tập hơn 50 kỹ năng (19 gói cài đặt) dạy AI coding agent làm đồ họa chuyển động, kinetic typography, bản đồ Vox-style và video ngắn.                            |
| [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill)               | `motion-design-skill`     | Cung cấp các nguyên lý thiết kế chuyển động (timing, easing, choreography, 12 nguyên tắc hoạt họa Disney) để AI áp dụng vào CSS, GSAP, Motion hoặc Lottie.            |
| [scenario-labs/skills](https://github.com/scenario-labs/skills)                                     | `skills`                  | Kết nối AI Agent qua giao thức MCP để tạo tài nguyên hình ảnh, video, âm thanh nhất quán và điều khiển trực tiếp Blender, Maya, Unreal Engine.                        |
| [ahujasid/blender-mcp](https://github.com/ahujasid/blender-mcp)                                     | `blender-mcp`             | Máy chủ MCP cho phép AI Agent tương tác hai chiều trực tiếp với Blender để dựng mô hình 3D, gắn vật liệu, đặt ánh sáng và render cảnh bằng ngôn ngữ tự nhiên.         |
| [nexu-io/openmotion](https://github.com/nexu-io/openmotion)                                         | `openmotion`              | Studio dựng video agentic mã nguồn mở, biến video mẫu thành motion graphics chỉnh sửa được kèm hơn 300 hướng dẫn `Motion.md` cho 22 AI agent.                         |
| [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar)                                 | `lemo-opuscar`            | Bộ công cụ gồm 99 phong cách làm phim bằng code (kèm prompt mẫu và video demo) để AI coding agent tự dựng phim mà không cần mô hình sinh video.                       |
| [artemnovitckii/claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills) | `claude-animation-skills` | 11 bộ kỹ năng cho Claude Code chuyên tạo hoạt họa ngắn (Reels/Shorts) theo nhiều phong cách: Kurzgesagt, voxel Minecraft, low-poly, line-art, bản đồ 3D.              |
| [haidrrrry/claude-remotion-skill](https://github.com/haidrrrry/claude-remotion-skill)               | `claude-remotion-skill`   | Kỹ năng dạy Claude Code/Desktop tự động dựng video motion graphics hoàn chỉnh với Remotion (từ B-roll, phụ đề đến thiết kế âm thanh) chỉ từ một prompt.               |
| [video-creator/ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp)                             | `ffmpeg-mcp`              | Máy chủ MCP bọc dòng lệnh FFmpeg, cho phép AI Agent tìm kiếm, cắt ghép, chèn lớp phủ (overlay), trích xuất khung hình và phát video cục bộ qua hội thoại.             |
| [sandraschi/vfx-mcp](https://github.com/sandraschi/vfx-mcp)                                         | `vfx-mcp`                 | Máy chủ MCP chuyên xử lý hiệu ứng kỹ xảo (VFX) qua FFmpeg bằng ngôn ngữ tự nhiên: chỉnh màu, chuyển cảnh, tách phông xanh (chroma key), làm mờ và chèn chữ.           |
| [OrenFang/orencut](https://github.com/OrenFang/orencut)                                             | `orencut`                 | Trình biên tập video AI mã nguồn mở dành cho Claude Code và MCP client; tự động cắt khoảng lặng, loại bỏ cảnh quay lỗi và biên tập theo bản chép lời (`whisper.cpp`). |

### 2. Dựng video bằng lập trình (Video-as-Code)

| Tên Repo | Định danh | Chức năng chính |
| --- | --- | --- |
| [remotion-dev/remotion](https://github.com/remotion-dev/remotion) | `remotion` | Framework tạo video MP4 chuyên nghiệp bằng cách viết các component React (HTML, CSS, JS/TS). |
| [motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas) | `motion-canvas` | Thư viện TypeScript chuyên dụng để lập trình video giải thích (explainer videos) và hoạt họa vector với trình xem trước thời gian thực. |
| [ManimCommunity/manim](https://github.com/ManimCommunity/manim) | `manim` | Engine tạo video hoạt họa toán học và khoa học bằng Python (do 3Blue1Brown khởi xướng), chuyên dùng giải thích thuật toán, biểu đồ và công thức. |
| [theatre-js/theatre](https://github.com/theatre-js/theatre) | `theatre` | Thư viện và trình chỉnh sửa motion design độ chính xác cao trên web, kết hợp viết code lẫn giao diện kéo thả keyframe trực quan cho Three.js và DOM. |
| [mifi/editly](https://github.com/mifi/editly) | `editly` | Công cụ dòng lệnh và thư viện Node.js tự động cắt ghép video, hình ảnh, chữ, hiệu ứng chuyển cảnh (GL transitions) và âm thanh thành file MP4 từ JSON/code. |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | `hyperframes` | Trình biên tập video AI mã nguồn mở của HeyGen cho phép viết HTML để kết xuất ra MP4, tích hợp sẵn giao diện Studio và hỗ trợ điều khiển qua Claude Code/Codex. |
| [Zulko/moviepy](https://github.com/Zulko/moviepy) | `moviepy` | Thư viện Python kinh điển để cắt ghép, chèn tiêu đề, compositing và xử lý hiệu ứng video tự động bằng code. |
| [midrender/revideo](https://github.com/midrender/revideo) | `revideo` | Framework mã nguồn mở (fork từ Motion Canvas) tối ưu cho việc tạo và render video bằng code ở quy mô lớn với API thân thiện. |
| [nexu-io/html-video](https://github.com/nexu-io/html-video) | `html-video` | Công cụ biến HTML, CSS và dữ liệu thành file MP4 chạy cục bộ, đi kèm 21 mẫu dựng sẵn và engine render linh hoạt cho coding agent. |
| [dmtrKovalenko/fframes](https://github.com/dmtrKovalenko/fframes) | `fframes` | Framework dựng video bằng lập trình tập trung vào tốc độ kết xuất (rendering) cực nhanh. |
| [etro-js/etro](https://github.com/etro-js/etro) | `etro` | Thư viện TypeScript biên tập và xử lý lớp video (layers, effects) trực tiếp trên trình duyệt thông qua WebGL và Web Audio. |
| [openvideodev/react-video-editor](https://github.com/openvideodev/react-video-editor) | `react-video-editor` | Trình biên tập video trực tuyến dạng timeline (tương tự CapCut/Canva) xây dựng bằng React và Remotion. |

### 3. Hoạt họa 2D, Vector & Canvas (2D Animation & Engines)

| Tên Repo | Định danh | Chức năng chính |
| --- | --- | --- |
| [greensock/GSAP](https://github.com/greensock/gsap) | `GSAP` | Nền tảng hoạt họa JavaScript hiệu năng cao, mạnh về điều khiển timeline phức tạp, hiệu ứng cuộn trang (ScrollTrigger), biến đổi chữ và SVG. |
| [motiondivision/motion](https://github.com/motiondivision/motion) | `motion` | Thư viện hoạt họa cho React và JavaScript (tiền thân là Framer Motion), tối ưu cho chuyển động giao diện mượt mà. |
| [juliangarnier/anime](https://github.com/juliangarnier/anime) | `anime` | Thư viện hoạt họa JavaScript (Anime.js) gọn nhẹ, API đơn giản cho CSS, SVG, thuộc tính DOM và đối tượng JS. |
| [LottieFiles/dotlottie-web](https://github.com/LottieFiles/dotlottie-web) | `dotlottie-web` | Trình phát (player) chính thức trên web cho định dạng hoạt họa vector nhẹ Lottie và dotLottie. |
| [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) | `rive-wasm` | Runtime WebAssembly để chạy các đồ họa vector tương tác thời gian thực được thiết kế từ Rive trên trình duyệt. |
| [pixijs/pixijs](https://github.com/pixijs/pixijs) | `pixijs` | Engine kết xuất đồ họa 2D siêu nhanh sử dụng WebGL/WebGPU cho các cảnh hoạt họa 2D phức tạp và hiệu ứng tương tác. |
| [tsparticles/tsparticles](https://github.com/tsparticles/tsparticles) | `tsparticles` | Thư viện tạo hiệu ứng hạt (particles), pháo hoa, tuyết rơi, mạng lưới kết nối động cho nền video hoặc trang web bằng JS/TS. |
| [rough-stuff/rough](https://github.com/rough-stuff/rough) | `rough` | Thư viện đồ họa gọn nhẹ giúp vẽ hình khối, biểu đồ và minh họa theo phong cách phác thảo vẽ tay (hand-drawn/sketchy) trên Canvas và SVG. |

### 4. Đồ họa 3D, Vật lý & Render GPU (3D, WebGL & GPU Engines)

| Tên Repo | Định danh | Chức năng chính |
| --- | --- | --- |
| [mrdoob/three.js](https://github.com/mrdoob/three.js/) | `three.js` | Thư viện đồ họa 3D nền tảng phổ biến nhất trên web dựa trên WebGL/WebGPU. |
| [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) | `react-three-fiber` | Trình kết xuất (renderer) xây dựng các cảnh 3D của Three.js bằng cú pháp component khai báo của React. |
| [pmndrs/drei](https://github.com/pmndrs/drei) | `drei` | Bộ sưu tập các helper, camera, ánh sáng, control và component dựng sẵn giúp tăng tốc phát triển với React Three Fiber. |
| [pmndrs/react-three-rapier](https://github.com/pmndrs/react-three-rapier) | `react-three-rapier` | Tích hợp engine vật lý Rapier (Rust/WASM) vào React Three Fiber để xử lý va chạm, trọng lực và mô phỏng vật lý tốc độ cao. |
| [pmndrs/react-postprocessing](https://github.com/pmndrs/react-postprocessing) | `react-postprocessing` | Thư viện thêm các hiệu ứng hậu kỳ đồ họa (bloom, đổ bóng, làm mờ độ sâu trường ảnh) cho cảnh 3D trong React Three Fiber. |
| [pmndrs/zustand](https://github.com/pmndrs/zustand) | `zustand` | Thư viện quản lý trạng thái (state management) gọn nhẹ trong hệ sinh thái Poimandres cho các cảnh 3D. |
| [pmndrs/leva](https://github.com/pmndrs/leva) | `leva` | Thư viện tạo bảng điều khiển (GUI) tinh chỉnh thông số cảnh 3D theo thời gian thực. |
| [shinyobjectz/raea](https://github.com/shinyobjectz/raea) | `raea` | Engine kết xuất đa năng viết bằng Rust + Bevy, cho phép AI Agent dùng React/TypeScript để dựng video, motion graphics và cảnh 3D trực tiếp trên GPU cục bộ. |

### 5. Tài nguyên đồ họa & Component dựng sẵn (Graphics, UI & Motion Assets)

| Tên Repo | Định danh | Chức năng chính |
| --- | --- | --- |
| [svg/svgo](https://github.com/svg/svgo) | `svgo` | Công cụ tối ưu hóa và dọn dẹp mã nguồn tệp SVG, loại bỏ dữ liệu thừa để tệp nhẹ hơn và dễ đưa vào làm hoạt họa. |
| [vercel/satori](https://github.com/vercel/satori) | `satori` | Chuyển đổi trực tiếp mã HTML và CSS (hoặc JSX) thành ảnh SVG, thường dùng để tự động tạo ảnh thumbnail, thẻ tiêu đề và đồ họa tĩnh. |
| [Remocn/remocn](https://github.com/Remocn/remocn) | `remocn` | Bộ sưu tập các cảnh quay, hiệu ứng chuyển cảnh (transitions), nền động và hoạt họa dựng sẵn chuẩn production dành riêng cho Remotion. |
| [shadcn-labs/snapcn](https://github.com/shadcn-labs/snapcn) | `snapcn` | Registry theo phong cách `shadcn` cung cấp các component Remotion cho video giới thiệu sản phẩm (khung thiết bị, cửa sổ terminal, hiệu ứng chữ, logo sting). |
| [Leonxlnx/cinetic](https://github.com/Leonxlnx/cinetic) | `cinetic` | Công cụ kết hợp kỹ năng agent để tạo các video ra mắt sản phẩm (launch films) phong cách điện ảnh hoàn toàn bằng code. |

### 6. Âm thanh & Xử lý Media hậu kỳ (Audio & Media Processing)

| Tên Repo | Định danh | Chức năng chính |
| --- | --- | --- |
| [goldfire/howler.js](https://github.com/goldfire/howler.js/) | `howler.js` | Thư viện quản lý và phát âm thanh trên web, hỗ trợ Web Audio API và tương thích đa trình duyệt. |
| [Tonejs/Tone.js](https://github.com/tonejs/tone.js/) | `Tone.js` | Framework Web Audio để tổng hợp âm thanh, tạo nhạc điện tử, hiệu ứng tiếng động (SFX) và đồng bộ nhịp điệu theo timeline bằng code. |
| [katspaugh/wavesurfer.js](https://github.com/katspaugh/wavesurfer.js/) | `wavesurfer.js` | Thư viện hiển thị dạng sóng âm thanh (audio waveform) tương tác trên web, hỗ trợ giao diện biên tập video hoặc đồng bộ phụ đề. |
| [Vanilagy/mediabunny](https://github.com/Vanilagy/mediabunny) | `mediabunny` | Bộ công cụ TypeScript thuần túy (zero-dependency) giúp đọc, ghi, cắt ghép và chuyển đổi định dạng video/âm thanh trực tiếp trên trình duyệt. |
| [FFmpeg/FFmpeg](https://github.com/FFmpeg/FFmpeg) | `FFmpeg` | Bộ công cụ dòng lệnh tiêu chuẩn công nghiệp để giải mã, mã hóa, chuyển đổi định dạng, cắt ghép và xử lý luồng video/âm thanh hậu kỳ. |
| [ffmpegwasm/ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) | `ffmpeg.wasm` | Phiên bản WebAssembly của FFmpeg, cho phép chạy lệnh cắt ghép, nén và chuyển đổi định dạng video/âm thanh ngay trong trình duyệt. |

### 7. Pipeline Sản xuất Video Tự động & Nhân vật AI (Automated Video & Avatars)

| Tên Repo | Định danh | Chức năng chính |
| --- | --- | --- |
| [waoowaoo/waoowaoo](https://www.google.com/search?q=https://github.com/waoowaoo) | `waoowaoo` | Nền tảng AI Agent mã nguồn mở phục vụ sản xuất phim và video theo quy trình chuẩn điện ảnh, chuyển đổi từ tiểu thuyết/kịch bản sang tài nguyên nhân vật và cảnh quay. |
| [ViMax](https://github.com/pingcap/ossinsight/issues/2147) | `ViMax` | Framework tạo video đa tác tử (multi-agent) đóng vai trò trọn gói từ Đạo diễn, Biên kịch, Nhà sản xuất đến Tạo hình video. |
| [Pixelle-Video](https://github.com/pingcap/ossinsight/issues/2147) | `Pixelle-Video` | Engine tự động hóa hoàn toàn quy trình sản xuất video ngắn (Shorts/Reels/TikTok) từ khâu lên ý tưởng đến xuất bản. |
| [Agents365-ai/video-podcast-maker](https://github.com/topics/remotion) | `video-podcast-maker` | Agent skill tự động chuyển đổi một chủ đề thành video giải thích dạng podcast có thuyết minh (TTS), phát âm chuẩn và phụ đề đồng bộ trên Remotion. |
| [KwaiVGI/LivePortrait](https://github.com/pingcap/ossinsight/issues/2147) | `LivePortrait` | Công cụ diễn hoạt ảnh chân dung (portrait animation) giúp điều khiển biểu cảm khuôn mặt và chuyển động đầu chân thực cho nhân vật trong video. |

### 8. Kho tổng hợp tài nguyên (Awesome Lists)

| Tên Repo | Định danh | Chức năng chính |
| --- | --- | --- |
| [vargHQ/awesome-ai-video-agents](https://github.com/vargHQ/awesome-ai-video-agents) | `awesome-ai-video-agents` | Danh sách tổng hợp (cập nhật liên tục) các Agent Skills, MCP servers và công cụ mã nguồn mở giúp AI tự động hóa quy trình làm video. |
| [romanticamaj/awesome-video-toolkit](https://github.com/romanticamaj/awesome-video-toolkit) | `awesome-video-toolkit` | Thư mục phân loại các thư viện mã nguồn mở theo từng công đoạn sản xuất video: lên storyboard, cắt khoảng lặng, tạo phụ đề tự động, xử lý âm thanh và render đồ họa. |
| [zhuyansen/awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills) | `awesome-claude-video-skills` | Danh sách tổng hợp hơn 180 repo kỹ năng và bộ công cụ (có đánh giá mức độ an toàn) giúp Claude Code và Codex tự động dựng video. |
| [sasateguh/awesome-ai-video-for-creators](https://github.com/sasateguh/awesome-ai-video-for-creators) | `awesome-ai-video-for-creators` | Thư mục phân loại chi tiết các dự án mã nguồn mở phục vụ nhà sáng tạo nội dung: từ programmatic video, mô hình tạo sinh đến công cụ hậu kỳ. |
| [sickn33/antigravity-awesome-skills](https://github.com/sickn33/antigravity-awesome-skills) | `antigravity-awesome-skills` | Bộ sưu tập các file `SKILL.md` chuẩn hóa (bao gồm quy trình kết hợp Stitch và Remotion MCP) dành cho các AI coding agent. |
