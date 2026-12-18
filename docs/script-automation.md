# Từ lời đọc đến kịch bản Fallow

Công cụ tạo tập **Remotion** mới ở trạng thái `DRAFT`. Mỗi lần tạo sẽ lấy số tiếp theo. Công cụ không sửa tập cũ, không tự dựng hay đăng video. Motion tiếp tục dùng thư viện cảnh SVG. Director tiếp tục dùng cấu trúc cảnh và mốc từ của phim dài.

## Thử mà không ghi tệp

Chạy từ thư mục gốc dự án. Ví dụ sau lấy lời đọc và mốc có sẵn, rồi tự ngắt câu.

```sh
pnpm run episode:new thu-nghiem --dry-run \
  --voice=public/episodes/01-ep01-short/vo.wav \
  --words=episodes/01-ep01-short/word_timestamps.json
```

Bỏ `--dry-run` để tạo thư mục riêng. Nếu muốn tự chia cảnh, thêm `--text=loi.txt`. Mỗi dòng là một câu hoặc một nhịp. Chữ hoa và dấu câu có thể khác mốc từ. Từ và dấu tiếng Việt phải khớp. Khi chỉ có văn bản, dùng `pnpm run episode:new thu-nghiem --text=loi.txt`. Mốc ước lượng dùng 280 ms mỗi từ và khoảng nghỉ giữa câu. Bản này chưa có WAV, chưa quét hình và chưa gắn trọng âm. Khi thu xong, tạo bản mới với cả ba đầu vào.

Ví dụ tệp lời đọc cho bản thử EP01

```text
Bước vào một căn phòng yên tĩnh, chỉ có đúng hai mươi ba người lạ.
Xác suất để có ít nhất hai người trong số họ trùng đúng ngày sinh nhật là bao nhiêu?
Đáp án thực sự là năm mươi phẩy bảy phần trăm.
```

```sh
pnpm run episode:new ngay-sinh --title="Xác suất trùng ngày sinh" \
  --text=loi.txt --voice=public/episodes/01-ep01-short/vo.wav \
  --words=episodes/01-ep01-short/word_timestamps.json
```

Dùng WAV PCM 16 bit, 48 kHz, một hoặc hai kênh. Tệp JSON có thể là danh sách từ, `word_segments` hoặc `segments[].words`. Ví dụ một mốc là `{"text":"Bước","start_s":0.1,"dur_s":0.271}`. Công cụ không nhận dạng giọng nói. Thiếu văn bản thì ngắt tại dấu kết câu, khoảng nghỉ từ 450 ms hoặc sau 18 từ. Nên cung cấp văn bản khi mốc không có dấu câu.

## Điều chỉnh nội dung

- `--labels=nhan.json` nhận mảng nhãn theo thứ tự câu. Ví dụ `["23 người","Trùng ngày sinh?","50,7%"]`. Dùng `null` để giữ đề xuất. Giới hạn 36 ký tự cho mỗi nhãn.
- `--assets=vat-the.json` nhận danh sách ảnh, bảng, biểu đồ đã có trong thư mục public. Cụm từ khớp đầu tiên trong danh sách sẽ thay thẻ chữ. Nguồn hợp lệ nằm trong `/assets/` hoặc `/episodes/`. Dùng tài sản ổn định vì bản nháp tham chiếu trực tiếp đến tệp này.
- Không đưa lệnh Markdown vào lời đọc. Sửa lệnh dàn cảnh trong `episode_script.md` sau khi tạo. Tệp `plan.json` lưu quyết định ban đầu, không tự cập nhật khi sửa tay.

Ví dụ danh sách vật thể

```json
[
  {"match":"người lạ","type":"image","source":"/episodes/01-ep01-short/people.svg"},
  {"match":"ngày sinh nhật","type":"image","source":"/episodes/01-ep01-short/dates.svg"}
]
```

Hai loại dữ liệu còn lại là `react_table` cho ma trận JSON và `chart` cho biểu đồ theo định dạng của bộ biên dịch.

## Kiểm tra trước khi dựng

Thay mã ví dụ bằng mã mới mà lệnh tạo tập in ra.

```sh
pnpm run script:check 03-ngay-sinh
pnpm run script:check 03-ngay-sinh --strict
node scripts/script-check.mjs 03-ngay-sinh --json
pnpm produce preview 03-ngay-sinh
```

`script:check` chỉ đọc. Lỗi biên dịch, lời lệch mốc hoặc WAV sai sẽ trả mã lỗi. `--strict` cũng trả mã lỗi nếu có cảnh báo hoặc không thể quét bố cục. Bản dựng riêng `staging: birthday` cần quy trình kiểm tra hình và gậy của EP01.

| Mã | Cách xem lại |
|---|---|
| host | Kiểm tra đầu và thân Fallow gần chữ hoặc số trong đoạn khung hình được báo. Dời hoặc thu nhỏ vật thể. |
| crop | Kiểm tra vùng chữ gần mép 24 px, nhất là lúc lia máy giữa các trang. |
| space | Các khối và nhân vật ước tính chiếm hơn 60% khung hình. Giảm zoom hoặc dọn bảng. |
| small | Chữ động ước tính dưới 32 px ở độ phân giải gốc. Rút gọn nhãn. |

Số khung hình bắt đầu từ 0 ở 60 fps. `stop` là mốc kết thúc loại trừ của nhịp. Trong cảnh báo, `end` là khung cuối có nguy cơ. Kiểm tra dùng khung hình học và bề rộng chữ ước lượng, bỏ qua lúc quét dọn. Không đo từng điểm ảnh, chữ nằm trong ảnh, bàn tay hay gậy. Cần xem lại các chuyển cảnh và các cảnh cố tình phóng cận.

## Cách chọn nhịp

Quy tắc tiếng Việt phân biệt lời chào, câu hỏi, đáp án, so sánh, số liệu, kết luận và giải thích. Bộ đọc số dạng chữ chỉ xử lý một số cách nói dưới 100 kèm đơn vị và tối đa một chữ số thập phân. Kiểm tra lại nhãn với số âm, nhiều đại lượng và câu dài.

Bộ lập kế hoạch thử vị trí giữa rồi bên phải, tính khoảng trống từ kích thước vật thể, vị trí trước của Fallow và mức zoom. Mỗi câu dùng tối đa một vật thể. Nếu thiếu thời gian, bản nháp bỏ bớt hiệu ứng hoặc giữ hình trước. Máy chỉ phóng gần khi đủ thời gian trở về toàn cảnh. Mốc cử chỉ chọn cụm từ duy nhất có năng lượng âm thanh RMS cao trong khoảng còn trống. Đây là ước lượng điểm nhấn âm học. Nhiễu và cách ngắt giọng có thể khiến từ mạnh nhất khác từ cần nhấn về nghĩa. Đề xuất khi kiểm tra xét cả câu nên có thể khác mốc đã chọn sau khi trừ thời gian dàn cảnh.
