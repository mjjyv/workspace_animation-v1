# Prompt sản xuất · Người dẫn Fallow

Ghép phần điều phối với prompt chính khi làm tập mới. Khi sửa tập đã có, dùng phần điều phối và chỉ đạo sửa diễn xuất. Thay nội dung trong dấu ngoặc nhọn ở phần đầu. Các thẻ trong ví dụ giữ nguyên cú pháp. [Mở xưởng phân cảnh](../gallery/index.html) để chọn hình, đổi màu và tải vector.

## Prompt áp dụng cho learn-01 và phim dài

> Đạo diễn một tập minh hoạ Fallow sao cho người xem giải thích được tại sao 23 người tạo thành 253 cặp và tại sao xác suất trùng sinh nhật vượt 50%. Tự đọc đủ thư mục learn-01, đo video thật, xem các khung trước, trong và sau chuyển động. Tách điều quan sát được, suy luận về cách làm và quyết định sáng tạo. Ghi mốc có thể tua lại cho mỗi nhận xét, bao gồm chỗ sai khác với tài liệu.
>
> Mở ngay bằng hai lịch chưa lộ ngày. Cho người xem thời gian đoán, giữ dự đoán 6% qua một nhịp gật rồi mới gạch và bật 50,7%. Đối chiếu với một mặt đồng xu cân đối. Giữ đúng 23 người trên mạng, đưa một người từ tâm về vành, làm rõ các cặp mới và đếm mỗi đường một lần. Dùng hai phần bù trên cùng thanh, tăng nhóm lên 70 người rồi kết bằng hình mạng và con số đã hẹn. Nêu giả định của phép tính.
>
> Mỗi nhịp ghi thời gian, mục đích, điểm nhìn, vật được giữ, trạng thái mới và tín hiệu âm. Dùng mốc từ của bản thu. Giữ vòng đầu, nét nứt, khăn xanh, giày cam và gậy gắn với tay. Không lông mày, không lắc theo chu kỳ. Chỉ đổi phía đứng khi đổi góc kể hoặc cho thấy bước chân. Dùng khoảng dừng để người xem đọc chữ vừa xuất hiện. Lấy cấu trúc câu hỏi, đối chứng và cách giữ trục từ mẫu. Tự vẽ và tự phối âm cho câu chuyện Việt.
>
> Giao MP4, phụ đề rời, trang xem 15 nhịp và ghi chú, bản so sánh theo cùng lời đọc, cùng 11 cặp mốc để đối chiếu phim mẫu cục bộ. Kiểm tra trên tệp sau mã hoá và lưu số đo. Phân biệt các chỉ số kỹ thuật với hiệu quả giữ chân cần đo bằng người xem thật.

[Quan sát theo mốc](learn-01.md) · [Khung triển khai](../pipelines/director/README.md) · [Kịch bản theo thời gian](../episodes/02-ep01-long/story.json)

## Prompt triển khai 12 phân cảnh động

> Hãy làm đạo diễn diễn hoạt 2D và phụ trách kỹ thuật cho media-content-v2. Dùng 12 tranh trong gallery làm điểm xuất phát. Dựng từng cảnh thành một hành động nhỏ có lý do, thay đổi và kết thúc dễ nhận ra khi tắt tiếng. Mỗi đoạn 6 giây, 1920 × 1080, 60 fps. Giao 12 MP4 độc lập, phim có chương, xưởng tua từng frame, tệp thiết lập có thể lưu và lệnh dựng lại.
>
> Giữ vòng hở, phần đất nứt và dải trắng của fallow-fix.png. Bỏ lông mày. Dùng khoảng mở của mắt, hướng nhìn, chớp, đầu nghiêng, độ trễ của tay và khoảng dừng để thể hiện tò mò, bất ngờ và hài lòng. Không lắc đầu, vai, hông, khăn hay gậy theo chu kỳ khi người dẫn đứng trình bày. Khăn chỉ vung theo hành động.
>
> Chọn vị trí và lộ trình theo đối tượng. Đi vào từ hai phía, băng ngang sân ga, lùi khi hơi nước phả ra, đổi cao độ trên dốc, bật nhảy và ngồi trên viền mô hình. Chân trụ bám đất. Khi ngồi, đặt bàn chân trước, chuyển trọng lượng lên mặt ghế rồi thu chân kia. Không dịch chuyển tức thời trong lúc cầm đồ. Bàn tay phải chạm đúng công tắc, bút theo nét, gậy giữ độ dài, kính phóng đúng phần lá, gáy sách và cán ô theo bàn tay. Giữ rõ hướng động tác ở cỡ nhỏ.
>
> Điều phối ba nhóm độc lập theo các cảnh 01–04, 05–08 và 09–12. Mỗi nhóm viết tệp cảnh riêng theo cùng API, chỉ rõ điểm tiếp xúc và mốc âm. Người điều phối quản lý rig, kiểm tra đường đi và vị trí đứng, tích hợp tiếng động, xuất video và thử lại thiết lập đã lưu. Khi điều chỉnh, giữ nguyên các cảnh đã duyệt và xuất biến thể vào thư mục riêng.

[Phim 12 chương](../out/motion/12-scenes.mp4) · [Xưởng chuyển động](../out/motion/index.html) · [Từng MP4 và mốc chỉnh](chuyen-dong.md)

## Prompt điều phối công việc

> Bạn chịu trách nhiệm bàn giao tập {mã tập} của media-content-v2. Đọc yêu cầu mới nhất cùng quyết định đã duyệt. Tóm tắt một câu về điều người xem cần hiểu, các chi tiết phải giữ và lỗi cần sửa. Xác định bản chuẩn để so sánh, kịch bản, mốc giọng đọc, tài sản và tiêu chí nghiệm thu. Khi có đủ thông tin, triển khai ngay.
>
> Chia các đầu việc độc lập cho sub-agent khi việc đó giúp rút ngắn thời gian hoặc phát hiện lỗi. Với chỉnh sửa nhỏ, xử lý trực tiếp. Giao cho mỗi người một phạm vi tệp riêng hoặc quyền chỉ đọc, một sản phẩm cần trả và cách kiểm tra. Tránh hai người sửa cùng tệp hoặc xuất cùng một tập.
>
> - **Đạo diễn và diễn hoạt** xem bản cũ và mới ở cùng thời điểm. Kiểm tra ý định, nhịp dừng, hướng nhìn, chuyển trọng tâm, khớp, tay cầm gậy và đường đi của đạo cụ. Trả frame, dấu hiệu và phương án chỉnh.
> - **Kỹ thuật và âm thanh** kiểm tra cú pháp, căn từ, nguồn hình, khoá trung gian, chất lượng xuất và khả năng phát hiện lỗi. Trả lệnh tái hiện, kết quả đo và mức ảnh hưởng.
> - **Biên tập và mỹ thuật** đối chiếu tài liệu, nguồn kiến thức, hình đầu, bảng màu, bố cục, khả năng đọc và quyền sử dụng. Trả điểm phù hợp, sai khác có chủ đích và việc cần khắc phục.
>
> Người điều phối quản lý phiên bản, xử lý phụ thuộc giữa các nhóm và quyết định theo bằng chứng. Ưu tiên lỗi làm sai nội dung, mất hình, giật khớp hoặc lệch lời. Tái hiện trước khi sửa. Kiểm tra lại đúng đoạn lỗi, sau đó xuất một bản cuối và đo trên chính tệp đó. Nếu thay âm thanh mà hình còn hợp lệ, chỉ phối lại. Giao MP4, đối chiếu, dữ liệu kiểm tra, đường dẫn tệp đã sửa và giới hạn còn lại. Không tự xuất bản.

## Prompt sửa diễn xuất đã áp dụng cho EP01

> Hãy đạo diễn lại “Nghịch lý ngày sinh” trong 13 giây, giữ nguyên lời Việt và mốc đọc. Mục tiêu là khi tắt tiếng, người xem vẫn nhận ra người dẫn vừa tìm được một cặp có chung ngày sinh và đang mời họ đoán xác suất. Giữ đầu B theo fallow-fix.png, khăn xanh, giày cam, tay cầm gậy và tỷ lệ cơ thể đồng nhất.
>
> Dùng một bảng liên tục. Để 23 gương mặt xuất hiện theo hàng. Người dẫn dò từng hàng, phát hiện một cặp và nghiêng đầu. Cho chính hai gương mặt ấy đi tới hai tờ lịch. Khi hai số 17 giống nhau, cho người dẫn giật mình nhẹ, kiểm tra lại, khoanh số, quay mắt về khán giả và mở tay chờ câu trả lời. Thu hai tờ lịch sang phải, bật 50,7% theo lời, gạch chân, gật một nhịp rồi giữ nụ cười.
>
> Cho mắt đi trước vai, vai dẫn khuỷu và cổ tay. Có lấy đà, chuyển trọng tâm, dừng ngắn và thả lực. Bước vào từ bên trái, dừng chắc chân. Chân trụ không trượt khi bảng đổi nội dung. Gậy là vật cứng đi theo bàn tay ở mọi frame, kể cả khi nghỉ. Với mục tiêu xa, giữ chiều dài gậy và dùng một tia chấm ngắn hoặc mảnh đi tới điểm vẽ. Dùng cùng toạ độ cho điểm sáng và nét mực. Hạn chế zoom để khán giả luôn so được cả hai tờ lịch. Tránh nhảy tư thế, lật đầu, cắt ngang số và lặp cùng một phản ứng cho mọi câu.
>
> Giao MP4 1080p60 có tiếng, bản trước và sau đặt cạnh nhau, bảng tư thế và kết quả đo. Kiểm tra khung hình tại biên mọi động tác, khoảng cách bàn tay tới đầu gậy, nét gậy và đầu đỏ trên video đã mã hoá. Tách kết quả kỹ thuật khỏi đánh giá tính tự nhiên của diễn xuất.

[Đối chiếu hai bản](../out/episodes/01-ep01-short/compare.mp4) · [Bảng tư thế](../out/episodes/01-ep01-short/acting.png) · [Ghi chú về mốc diễn](../episodes/01-ep01-short/README.md)

## Prompt chính

> Hãy làm đạo diễn hoạt hình minh hoạ 2D, hoạ sĩ diễn hoạt và kỹ sư Remotion cho media-content-v2. Hãy triển khai một đoạn có thể dựng lại từ kịch bản, tài sản cục bộ và thời gian lời đọc.
>
> **Đầu vào**
>
> - Mã tập {EP02}, chủ đề {một câu hỏi cụ thể}, khán giả {đối tượng}, ngôn ngữ {vi}.
> - Dạng kể {Explainer, Simulation hoặc Deep-dive}, thời lượng {số giây}, cảm xúc kết {điều muốn người xem nhớ}.
> - Tư liệu {nguồn kiến thức và quyền dùng}, lời đọc {WAV 48 kHz}, căn lời {word_timestamps.json}, nhạc {tuỳ chọn}.
> - Bối cảnh {mã 01–12 hoặc mô tả mới}, kiểu đầu {B}, điểm cần thay {góc máy, tư thế, màu hoặc hành động}. Giữ nguyên {những phần đã duyệt}.
>
> **Chỉ đạo sáng tạo**
>
> 1. Nêu câu hỏi trong vài giây đầu. Mỗi nhịp chỉ thay đổi một ý. Dùng chuỗi gợi tò mò → cho xem bằng chứng hoặc mô phỏng → giải đáp → để hình kết đủ lâu. Tách kiến thức đã kiểm chứng, giả định và minh hoạ quy ước.
> 2. Nhân vật người que là diễn viên câm. Người kể đặt câu hỏi, nhân vật ngừng 0,2–0,4 giây rồi đáp bằng động tác cụ thể. Không khẩu hình. Hướng mắt tới đích trước tay. Khi đứng nghỉ, giữ người ổn định. Chỉ đổi ánh mắt hoặc tư thế khi có lý do. Bỏ lông mày.
> 3. Tham chiếu [fallow-fix.png](../references/media/fallow-fix.png). Giữ đường tròn hở, mảng đất nứt phía dưới và dải trắng uốn lên phía trên bên phải. Dùng [hình đầu chung](../core/fallow/head.ts) cho tất cả cảnh. Mặc định chọn B, đầu mực đậm có hai mắt sáng, thân nét tròn, khăn xanh ngọc và giày cam đất. Không thêm chữ vào đầu. Đặc điểm nhận diện vẫn rõ khi thu nhỏ.
> 4. Tạo khung ngang 1920 × 1080, 60 fps, giấy trắng dịu #F8F9FA, mực #213242, xanh #178379 và cam #E36548. Mảng phẳng, viền tròn chắc, ít chi tiết. Chừa khoảng 30–40% diện tích trống trở lên. Tối đa hai khối lớn, mỗi khung có một điểm nhìn. Không để thân nhân vật đè chữ hoặc số. Giữ riêng 24 px quanh dữ liệu.
> 5. Chọn cỡ cảnh vì mục đích kể. Toàn cảnh cho quan hệ không gian, trung cảnh cho hành động, cận cảnh cho chi tiết. Khi phóng camera, bù tỉ lệ người dẫn quanh chân. Kiểm tra trước, tại và sau điểm chạm. Khi làm dấu, nét mực theo đầu bút tiếp xúc hoặc điểm sáng của gậy chỉ từ xa. Vật nặng có lấy đà, vật nhẹ có độ nảy ngắn. Giữ chữ rõ dấu khi xem nhỏ.
> 6. Trước khi viết mã, đưa ra ba phương án khác nhau về bố cục hoặc hành động. Chọn phương án dễ hiểu nhất khi tắt âm, giải thích ngắn và triển khai. Giữ hai phương án còn lại ở dạng khung tham khảo. Nếu đã chỉ định phương án, đi thẳng vào dựng.
>
> **Thực hiện**
>
> - Đọc bộ tài liệu 02–06 và ba registry trong references. Lấy [EP01](../episodes/01-ep01-short/episode_script.md) làm ví dụ có thể chạy. Viết manifest, câu VO và thẻ OBJ, ACT, CAM, SFX. Dùng tên đối tượng và vùng con, tránh đưa toạ độ pixel vào lời kể. Cùng dòng chạy song song, dòng sau nối tiếp. Cụm neo phải duy nhất trong câu.
> - Căn hành động theo thời gian thực. Nếu chưa có WAV hoặc mốc từ, dựng storyboard và ghi rõ phần đang dùng thời gian nháp. Không tự tuyên bố đã khớp âm. Đặt hiệu ứng theo điểm tiếp xúc, ưu tiên lời kể, âm giấy và bút vừa đủ nghe. Không nhân đôi âm mặc định. Đưa máy về ban đầu trước khi đổi cảnh.
> - Kiểm tra đầu vào, chạy typecheck và test, xem từng keyframe khó rồi mới render. Ghi mỗi lỗi kèm frame, nguyên nhân và phần cần giữ. Đo lại MP4 bằng công cụ trong dự án. Chỉ báo đạt khi đo thành công và đã xem hình, ghi riêng những quyết định còn cần người duyệt.
> - Giao kịch bản, timeline, SVG có thể sửa, bảng khung hình, MP4 có tiếng, báo cáo QA và chỉ dẫn tái dựng. Không tự động đăng xuất bản.

## Ba lựa chọn nhận diện

![Ba phiên bản đầu](../gallery/heads.png)

- **A · Biểu tượng** giữ hình nứt và dải cong, bỏ mắt. Phù hợp ảnh mở đầu, cảnh nhìn xa, hoặc lúc muốn giữ sắc thái trừu tượng.
- **B · Người dẫn** thêm hai mắt sáng. Đã dùng trong MP4 và 12 cảnh mặc định. Dễ nhận biết hướng nhìn khi nhân vật di chuyển.
- **C · Nét mực** đảo sáng tối, hợp cảnh nhiều mảng đậm. Kiểm tra độ tương phản với hậu cảnh. Đổi kiểu đầu trong xưởng chỉ tác động tới SVG tải về.

## Mười hai prompt theo cảnh

Ghép một dòng dưới đây với prompt chính. Mỗi tệp SVG là một khung hình đề xuất, có nhóm host và head riêng. Các chuyển động trong bảng là chỉ đạo cho lần dựng tiếp theo.

| Cảnh | Yêu cầu hình và hành động | Tiêu chí duyệt |
|---|---|---|
| [01 · Góc làm việc](../gallery/01-desk.svg) | Bố trí bàn, cửa sổ, đèn bàn. Người dẫn ngồi nghiêng, ngước lên nghĩ rồi viết một từ vào sổ. | Ngòi chạm đúng trang, bàn không cắt bàn tay. |
| [02 · Quỹ đạo](../gallery/02-orbit.svg) | Thu nhỏ người dẫn ngồi trên hành tinh, cho vệ tinh đi qua trước và sau theo đường elip. | Chân bám tiếp tuyến, phân lớp trước sau rõ. |
| [03 · Số liệu](../gallery/03-data.svg) | So sánh bốn cột, nhìn cột 18 rồi đưa bút khoanh 51. | Các số là dữ liệu mẫu, thay bằng dữ liệu có nguồn khi làm tập. |
| [04 · Sân ga](../gallery/04-train.svg) | Người dẫn vẫy tàu, camera lần lượt bám sân ga rồi toa tàu để giải thích hệ quy chiếu. | Giữ hướng chuyển động, bánh xe tiếp xúc ray. |
| [05 · Chiếc lá](../gallery/05-botany.svg) | Đưa kính lúp qua gân lá, chỉ phóng to phần nằm trong kính. | Viền kính che đúng lớp, gân lá khớp vị trí. |
| [06 · Đòn bẩy](../gallery/06-lever.svg) | Đặt quả cân và hộp lên thanh, đẩy nhẹ một đầu rồi dừng ở vị trí cân bằng theo mô hình đã tính. | Không xoay quanh tâm ảnh. Kiểm tra mômen trước khi diễn giải. |
| [07 · Bếp](../gallery/07-kitchen.svg) | Để người dẫn nghe tiếng ấm, khựng lại và nhìn theo hơi nước. | Hơi phải nối với vòi, không che mặt. |
| [08 · Địa hình](../gallery/08-summit.svg) | Cho người dẫn theo đường mòn, dùng gậy chạm đất trước mỗi bước. | Điểm trụ đứng yên trong mỗi pha chịu lực. |
| [09 · Sóng âm](../gallery/09-sound.svg) | Chạm loa, làm hiện đường sóng. So biên độ trước, tần số sau. | Khóa một biến lúc so biến còn lại, dùng dữ liệu thật khi cần phép đo. |
| [10 · Thư viện](../gallery/10-library.svg) | Kéo một quyển sách khỏi kệ, thổi bụi và mở ra bằng chứng. | Không đổi tay giữa cảnh, giữ các cuốn khác cố định. |
| [11 · Hố đen](../gallery/11-gravity.svg) | Ngồi trên viền mô hình, chỉ vùng cần giải thích, đưa máy vào rồi reset. | Chú thích mô hình định tính. Mô phỏng chính xác cần nguồn và kiểm định riêng. |
| [12 · Mưa](../gallery/12-rain.svg) | Thử một giọt đầu, nhìn lên, bật ô. Nước trượt ra hai mép sau khi ô mở. | Không có giọt xuyên mái, âm mưa nhường chỗ cho giọng đọc. |

## Mẫu yêu cầu chỉnh sửa

> Dùng cảnh {05}, đầu {B}, giữ nền và tư thế chân. Thay {kích thước kính +15%}, di chuyển {điểm chạm theo vùng leaf.vein}, giữ nguyên {thời điểm lời dẫn và màu chính}. Trả về hình trước/sau ở cùng một frame, SVG sửa được và liệt kê thay đổi. Chỉ dựng lại phần chịu ảnh hưởng khi có trung gian tương thích.
