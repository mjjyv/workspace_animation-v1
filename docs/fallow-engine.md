# Fallow Animation Engine

## Viết một cử chỉ trong kịch bản

Ba lệnh dưới đây là hành động phản ứng. Chúng không cần vật thể đích, giữ nguyên vị trí đứng và không tự phát âm hiệu. Dùng trong bố cục Remotion thông thường. Dàn cảnh riêng `birthday` vẫn kiểm tra đúng chuỗi hành động của tập 13 giây.

| Lệnh | Thời lượng ở 60 fps | Hành vi |
|---|---:|---|
| `[ACT:salute]` | 132 frame | Tay tự do vẫy theo nhịp cảnh sân ga, tay trước giữ gậy |
| `[ACT:wonder]` | 75 frame | Ngẩng mắt, nghiêng đầu và nhấn khoảnh khắc nảy ý tưởng như cảnh bàn viết |
| `[ACT:bow]` | 84 frame | Cúi người, giữ ngắn rồi đứng thẳng theo tư thế Director |

Ví dụ dùng ba lệnh nối tiếp với một câu đã có mốc lời. Chừa đủ thời lượng từ đầu câu đến hết cử chỉ cuối, tối thiểu 291 frame.

```markdown
## SCENE 01
**VO:** "Chào"
> @during [ACT:salute]
> [ACT:wonder]
> [ACT:bow]
```

Chạy `pnpm run fallow:demo` để xem ba cử chỉ cạnh nhau trong `out/reviews/phase2/gestures.mp4`. Đây là bản mẫu câm 3,6 giây. Các cử chỉ bắt đầu cùng lúc để dễ so sánh. Lệnh ghi lại tệp demo, tách biệt với tập phim.

## Dữ liệu đưa vào lớp vẽ

Cả `view(timeline, frame)` của Remotion và `pose(t, options)` của SVG đều có `skeleton` và `face`. Các trường cũ vẫn được trả về để những cảnh đang dùng chúng tiếp tục hoạt động.

| Thành phần | Quy ước |
|---|---|
| [Skeleton](../core/fallow/skeleton.ts) | Điểm cục bộ dạng `{x,y}`, trục y hướng xuống. Có hông, vai, đầu, hai tay và hai chân. Mỗi tay có khuỷu và bàn tay. Mỗi chân có gối, cổ chân, điểm chạm đế và góc. |
| [Expression](../core/fallow/expression.ts) | `blink` là độ mở mắt, `look` là hướng nhìn dọc. `audience`, `smile`, `surprise` và `think` điều khiển hướng về khán giả và biểu cảm. Mảng nháy mắt rỗng giữ mắt mở. |
| [Bước chân](../core/fallow/locomotion.ts) | `walk` tính vị trí tiếp đất trong không gian cảnh. `footContacts` đổi sang tọa độ nhân vật và đảo thứ tự chân khi quay trái. |
| [Tư thế và cử chỉ](../core/fallow/actions.ts) | `samplePose` nội suy các kênh theo giây tuyệt đối. Các mốc phải tăng dần. Hai mốc cùng tên giữ yên tư thế. Kênh mắt có độ dẫn 65 ms trong phép nội suy Director. |
| [Chuyển tiếp](../core/fallow/motion.ts) | `envelope` tạo nhịp vào, giữ và thả. Các mốc dùng cùng đơn vị với thời gian lấy mẫu. `salute` dùng giây để giữ tần số vẫy. |

Dùng `world` và `local` với cùng gốc, tỷ lệ dương và hướng ±1. `end`, `limb` và các kênh khớp dùng độ. `heldProp` nhận radian và tọa độ nắm tay đã giải. Nếu độ dài đã ở đơn vị thế giới thì giữ tỷ lệ bằng 1. Gậy chính dài 145 đơn vị từ nắm tay đến đầu đỏ. Chuôi Remotion dài 23, chuôi Director dài 19. Cảnh biểu đồ có que chỉ riêng dài 95 đơn vị thế giới.

Tay trước dài 82 mỗi đoạn. Tay sau Remotion dài 79 mỗi đoạn để đặt lên hông, còn SVG dùng 82. Chân ngồi trên bảng cần gập sát để chừa chữ, trong khi chuyển động ngồi ghế cần chuyển trọng tâm từng chân. Hai cách dựng dùng chung cấu trúc khớp nhưng giữ các tỷ lệ này.

## Thêm và kiểm tra chuyển động

1. Tạo hàm thuần trong lõi, tách lấy mẫu thời gian khỏi bố cục và lớp vẽ. Mỗi lần gọi phải cho cùng kết quả khi tua ngược.
2. Dùng lại hàm ở cảnh SVG hoặc trong [diễn xuất Remotion](../pipelines/remotion/performance.ts). Đăng ký lệnh kịch bản ở [actions_registry.json](../specs/registries/actions_registry.json). Không thêm ký hiệu riêng vào đầu Fallow.
3. Kiểm tra điểm vào, điểm dừng, tay nắm, độ dài xương, chân trụ và hướng trái/phải. Chạy `pnpm run typecheck`, `pnpm test` và `pnpm run verify:poses`.
4. Dùng `pnpm run verify:isolated` để dựng đủ ba pipeline và so SHA-256 của cây đầu ra trước và sau. Tránh chạy lệnh khác ghi vào `out/` trong lúc đối chiếu.

[Phép đối chiếu](../scripts/verify-poses.mjs) dùng [mốc trước Giai đoạn 2](../tests/fallow-baseline.json) tại commit `0650a8e`. Với 7.560 frame Remotion, dữ liệu so sánh gồm SVG nhân vật, camera, vị trí, gậy, lớp vật thể và nét đánh dấu. Với 4.320 frame Motion và 5.340 frame Director, phép so dùng toàn bộ chuỗi SVG. Phép so này không đo pixel trình duyệt, âm thanh hoặc chất lượng diễn xuất. Khi chủ động đổi hình, duyệt bản mới trước khi thay mốc đối chiếu.
