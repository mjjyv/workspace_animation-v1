# Quy trình Duyệt Kỹ thuật & Thẩm mỹ (`signoff.json`)

Tài liệu này khóa chuẩn tách bạch giữa **đạt kỹ thuật (`TECH_PASS`)** và **đạt biên tập / thẩm mỹ (`APPROVED`)** theo quy tắc dự án.

## 1. Vị trí & Lệnh quản trị

- Mỗi tập sau khi dựng xong MP4 có tệp `out/episodes/<id>/signoff.json`.
- Đồng bộ trạng thái kỹ thuật từ báo cáo QA và `sha256` thực tế của MP4:
  ```bash
  pnpm run signoff sync
  ```
- Kiểm tra tính toàn vẹn `signoff.json` (có thể thêm `--require-approved` khi phát hành công khai):
  ```bash
  pnpm run signoff check
  ```
- Người phụ trách xác nhận duyệt thẩm mỹ sau khi nghe-xem ở tốc độ `1x`:
  ```bash
  pnpm run signoff approve <id> --reviewer="Tên người duyệt" --mute-ok --whitespace-ok --audio-licensed --notes="Ghi chú duyệt"
  ```

## 2. Cấu trúc Schema (`schemaVersion: 1`)

| Trường | Nguồn cập nhật | Ý nghĩa |
|---|---|---|
| `technicalStatus.status` | Tự động (`PASS` / `FAIL` / `MISSING`) | Chỉ `PASS` khi báo cáo QA đạt và `sha256` khớp tệp MP4 thực tế. |
| `technicalStatus.sha256` | Tự động | Mã băm SHA-256 của tệp MP4 tại thời điểm đối chiếu. |
| `editorialStatus.status` | Con người (`PENDING` / `APPROVED` / `REJECTED`) | Mặc định `PENDING`. Tự quay về `PENDING` nếu MP4 thay đổi `sha256`. |
| `editorialStatus.muteComprehensible` | Con người (`boolean \| null`) | Tắt tiếng vẫn hiểu mạch nội dung. |
| `editorialStatus.whitespaceChecked` | Con người (`boolean \| null`) | Khoảng trống ≥ 30–40%, không đè chữ/số. |
| `editorialStatus.audioLicenseVerified` | Con người (`boolean`) | Đã xác minh quyền sử dụng giọng đọc và âm thanh nền. |

## 3. Liên kết với Đóng gói (`scripts/pack.py`)

- Khi đóng gói ZIP phát hành, `scripts/pack.py` đọc `signoff.json` của từng tập, xác minh `technicalStatus` và ghi đầy đủ trạng thái biên tập vào `MANIFEST.json` trong gói ZIP cũng như `out/releases/LATEST.json`.
- Dùng cờ `--require-approved` khi muốn chặn đóng gói nếu còn bất kỳ tập nào ở trạng thái `PENDING`.
