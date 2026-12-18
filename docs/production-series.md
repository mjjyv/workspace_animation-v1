# Sản xuất nhiều tập và duyệt theo lô

Từ thư mục gốc, chạy thử lô bốn cảnh [Motion](../scripts/motion-sample.json). Tên lượt chạy chỉ dùng chữ Latin không dấu, chữ số, gạch ngang và gạch dưới. Mỗi lượt mới cần một tên riêng.

```sh
pnpm run batch --manifest scripts/motion-sample.json --run thu-motion --check
pnpm run batch --manifest scripts/motion-sample.json --run thu-motion --resume
```

Mở `out/batches/thu-motion/index.html` sau khi dựng. Tệp `status.json` ghi kết quả từng tập, `queue.json` giữ danh sách và mã kiểm chứng đầu vào. Mỗi tập đạt có MP4, ảnh đại diện, thông số kiểm tra và danh sách SHA-256. Tập có lời kèm SRT. Có thể đọc hai báo cáo QA cạnh nhau và mở các bản khác tỉ lệ ngay trên trang duyệt.

## Bộ 13 phim thử

```sh
pnpm run batch --demo --seed 912253 --run doi-chieu --check
pnpm run batch --demo --seed 912253 --run doi-chieu --resume
```

Bỏ `--seed` để chọn ngẫu nhiên và lưu số trong `seed.json`. Số này điều khiển thứ tự, lựa chọn cảnh Motion, vị trí vào hình, thu phóng, phản chiếu và chu kỳ quỹ đạo. Bảy bài thử có lời luôn được giữ đủ. Không sinh số ngẫu nhiên khi vẽ từng khung. Nếu giữ nguyên nguồn và phiên bản công cụ, cùng mã sẽ tái tạo cùng kế hoạch. Hai lần mã hóa có thể khác từng byte.

| Bài thử | Điều cần xem khi phát |
|---|---|
| Hồ sơ bí mật | Nghe gọi, suy nghĩ, dán ảnh rồi gật đầu |
| Giây phút rời bệ | Phát clip theo lời, dừng, chỉ vùng động cơ và tiến gần |
| Thoát lực hút | Đợi cụm 11,2 rồi gõ số và gạch dưới |
| Phản ứng bất ngờ | Lia sang trang mới, bật GIF, nhún vai và trả camera |
| Bảng này nặng thật | Kéo bảng có tiếng ma sát, chỉ ô tốc độ âm thanh và lùi máy |
| Đỉnh cao và đáy thấp | Đưa biểu đồ vào im lặng, ngồi trên cột và chỉ giá trị thấp nhất |
| Tại chân trời sự kiện | Ghép lớp trong suốt, phóng gần và khoanh vùng |
| Mạng 23 người | So nhịp nổi các cạnh, chuyển cảnh và kết quả 253 cặp |
| Một vòng quanh Mặt Trời | So quỹ đạo hành tinh với vệ tinh ở hai tốc độ |
| Bốn cảnh Motion | Mỗi nhóm lấy một cảnh về di chuyển, sinh hoạt, cơ học hoặc quan sát |

Các câu thoại là trích đoạn bản thu của dự án, có khoảng giữ hình cuối câu. Số liệu trong biểu đồ thị giác dùng để kiểm tra hiển thị. Không coi chúng là số liệu nghiên cứu. Kịch bản, cảnh và lời được chuẩn bị trong bản sao dùng một lần. Muốn đổi lựa chọn mẫu, xem [công thức tạo demo](../scripts/showcase.py). Bản đầy đủ đa định dạng nằm ở [kịch bản EP00](../episodes/00-ep00-test/episode_test_showcase.md).

## Tạo tập có lời

1. Chuẩn bị lời đọc WAV PCM 16 bit 48 kHz, mốc từ thật và các tệp dữ liệu hoặc hình ảnh mà câu chuyện cần. Có thể bổ sung văn bản UTF-8, mỗi dòng một nhịp. Sửa lỗi phát âm và mốc từ trước khi chỉnh hoạt hình.
2. Chọn Remotion cho đối thoại, media và góc máy phức tạp. Xem [hướng dẫn kịch bản](script-automation.md). Chọn Director cho chuỗi cảnh có dữ liệu. Chọn Motion cho một trong 12 tương tác dùng lại.
3. Đặt mục đích từng nhịp, điểm nhìn, từ kích hoạt, vật thể và kết quả cần kiểm chứng. Ghi thuộc tính chung ở cấp tập, chỉ ghi thay đổi ở cấp cảnh.
4. Chạy kiểm tra trước. Duyệt từng mốc nghi ngờ trên hình đã mã hóa, xem cả trước và sau chuyển động. Kiểm tra tên, đơn vị, dấu thập phân và phụ đề.
5. Dựng lô. Khi lỗi một tập, các tập độc lập vẫn chạy tiếp. Xem nhật ký và mã lỗi cuối tiến trình. Mở bản dọc trên điện thoại trước khi duyệt.
6. Xác nhận riêng từng tập. Công cụ không thay bản chính và không đăng lên mạng.

Ví dụ tạo Director với giọng đọc sẵn có

```sh
pnpm run episode:new tap-moi --pipeline=director --title="Câu hỏi xác suất" \
  --voice=public/episodes/01-ep01-short/vo.wav \
  --words=episodes/01-ep01-short/word_timestamps.json
```

Dùng tên thực tế do lệnh in ra thay cho `03-tap-moi`. Tập có sẵn `batch.json` riêng. Cũng có thể gộp nhiều tập vào một tệp như sau.

```json
{
  "jobs": [
    {"id":"03-tap-moi","pipeline":"director","formats":["9:16"]},
    {"id":"01-ep01-short","pipeline":"remotion","mode":"preview"},
    {"id":"mua","pipeline":"motion","scene":12,"settings":{"zoom":97,"mirror":false}}
  ]
}
```

- Mỗi mã chỉ xuất hiện một lần trong lô. Remotion mặc định `preview` ở 960×540, chọn `final` cho 1920×1080. Director và Motion dựng ở 1920×1080. Tất cả dùng 60 fps. Bản phụ 1:1, 4:5 hoặc 9:16 giữ toàn bộ khung ngang, thêm tiêu đề và khoảng trống. Chúng không tự dàn lại mọi đối tượng cho bố cục dọc.
- Motion nhận `scene` từ 1 đến 12, `entry` từ −50 đến 50, `zoom` từ 76 đến 110 và `mirror` đúng hoặc sai. Mỗi cảnh dài sáu giây.
- Director dùng `story.json`, `words.json` và `vo.wav`. Mỗi cảnh có `at` tính bằng giây trên lưới 60 fps, `poster` nằm trong cảnh, `role`, `title`, `focus`, `layout`. Chỉ số `anchor` đếm từ 0 trong toàn bộ mốc từ, phải nằm trong cảnh. Chương và cảnh đều bắt đầu ở giây 0. Tập mới dùng lời đã chuẩn hóa. Nhạc và hiệu ứng soạn riêng của phim 89 giây chỉ đi cùng phim đó.
- Bốn bố cục Director gồm `room` với `value` là nội dung chính, `network` với `count` từ 2 đến 32, `orbit` với `period` từ một giây, `bars` với hai mảng `values` và `labels` dài bằng nhau từ 2 đến 7 mục. Giá trị cột phải không âm và có ít nhất một giá trị dương. Phụ đề Director ghép tối đa 7 từ một dòng, cần duyệt lại ngắt câu.

## Dừng, tiếp tục và kiểm chứng

Lượt chạy tạo bản sao đầu vào trong thư mục tạm thuộc dự án. Quy trình gốc chỉ ghi vào bản sao. Mỗi clip được chuyển sang thư mục kết quả sau khi đạt kiểm tra. Dùng lại chính lệnh cũ với `--resume` khi bị ngắt. Công cụ kiểm tra dấu vân tay nguồn và mã của các tệp đã hoàn tất. Tập dở sẽ chạy lại từ đầu. Nếu mã nguồn, thông số, tài sản hoặc kịch bản thay đổi, dùng tên lượt mới. Khi có tệp kết quả bị sửa thì giữ lại để điều tra, không tự ghi đè.

`--check` kiểm tra cấu hình và đầu vào, chưa chạy trình mã hóa. `PASS` là kết quả kỹ thuật của MP4. Mức đích là −14 LUFS cho Remotion và −16,5 LUFS cho hai nhánh còn lại, đỉnh thực tối đa −1,5 dBTP. Cảnh báo bố cục trong `layout.json` cần xem bằng mắt, đặc biệt khi người dẫn di chuyển qua trục biểu đồ. Phim dàn cảnh riêng có thể cần phép kiểm tra bổ sung. Kiểm tra gậy Director dùng ảnh giải mã 800×450, xem từng khung và thử xóa đầu gậy trên bản sao trong bộ nhớ.
