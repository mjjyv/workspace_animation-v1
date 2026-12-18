1. Khi nào dùng Orchestrator, khi nào dùng /swarm?

Theo tài liệu kỹ thuật từ Google Cloud, mỗi công cụ giải quyết một kiểu "việc khó" khác nhau:

Loại việc khó	Nên chọn gì?	Lý do
Khó về tư duy sâu, các bước phụ thuộc nhau
(VD: Gỡ một lỗi kiến trúc hóc búa, tái cấu trúc một luồng thanh toán lõi)	Chỉ chọn Orchestrator (không cần /swarm)	Orchestrator ghép cặp một model lập kế hoạch thông minh (như Gemini 4 Carbon hoặc Neon) với một model thực thi tốc độ cao (Gemini 4 Hydrogen) trong cùng một luồng. Nó giữ được tư duy mạch lạc mà vẫn tiết kiệm quota.
Khó vì phạm vi rộng, chia nhỏ được
(VD: Xây đồng thời cả API backend, giao diện frontend và bộ test)	Gõ lệnh /swarm	Chia việc cho nhiều Worker chạy song song trên các nhánh Git riêng biệt, kèm Verifier kiểm tra chéo giúp rút ngắn thời gian từ vài ngày xuống vài giờ.
Cực khó: Vừa rộng, vừa đòi hỏi gỡ lỗi/tư duy nặng ở từng phần
(VD: Nâng cấp thư viện lõi qua hàng chục service khác nhau)	Orchestrator + /swarm	Chọn Orchestrator ở menu model trước, sau đó gõ /swarm. Mỗi Worker sinh ra sẽ thừa hưởng cơ chế lập kế hoạch thông minh và thực thi tiết kiệm quota của Orchestrator.


2. Cách thiết lập tối ưu từ menu trong ảnh của bạn

Trong menu con của Orchestrator (bên phải ảnh bạn gửi), bạn đang có 3 lựa chọn model lập kế hoạch (Planner):
• Gemini 4 Carbon: Mạnh nhất về suy luận kiến trúc dài hơi, an ninh mạng và các bài toán hóc búa nhất — nên chọn khi gặp tác vụ cực khó.
• Gemini 4 Neon: Cân bằng tốt nhất giữa tốc độ, độ thông minh lập trình và chi phí (rẻ hơn Carbon khoảng 32% mỗi tác vụ) — phù hợp làm mặc định cho hầu hết dự án.
• Claude Opus 5.5: Rất mạnh về tư duy code và xử lý ngữ cảnh tinh tế, nhưng lưu ý hạn mức (quota) thường cạn nhanh hơn các dòng Gemini.
Quy trình gợi ý: Nếu việc khó nhưng chỉ xoay quanh 1–2 tệp như trên thanh trạng thái của bạn (2 files changed), hãy chọn Orchestrator (Gemini 4 Carbon hoặc Neon) và chạy đơn luồng để tránh lãng phí quota. Chỉ khi cần sửa đổi đồng loạt trên nhiều thư mục hoặc nhiều tính năng độc lập mới cần gõ thêm /swarm.
