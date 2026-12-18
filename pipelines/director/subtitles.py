"""Create optional Vietnamese captions from groups of consecutive aligned words."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[2]
words=json.loads((root/'episodes/02-ep01-long/words.json').read_text())
cues=[
 (0,'Bước vào một căn phòng yên tĩnh,'),
 (7,'chỉ có đúng 23 người lạ.'),
 (15,'Xác suất để có ít nhất hai người'),
 (23,'trong số họ trùng đúng ngày sinh nhật'),
 (31,'là bao nhiêu?'),
 (34,'Bộ não bạn lập tức lấy'),
 (40,'23 chia cho 365,'),
 (50,'rồi đoán khoảng 6%.'),
 (56,'Nghe rất hợp lý.'),
 (60,'Nhưng hoàn toàn sai.'),
 (64,'Đáp án thực sự là 50,7%.'),
 (75,'Cao hơn cả tung đồng xu.'),
 (81,'Đây là lý do trực giác của bạn bị đánh lừa.'),
 (92,'Khi hình dung căn phòng đó,'),
 (98,'bạn tự đặt mình ở trung tâm,'),
 (105,'rồi kiểm tra xem có ai'),
 (111,'trùng ngày sinh với bạn không.'),
 (117,'Như vậy chỉ có 22 phép so sánh.'),
 (127,'Nhưng bài toán chưa bao giờ hỏi về riêng bạn.'),
 (137,'Nó hỏi về bất kỳ cặp nào.'),
 (144,'Mỗi người trong phòng đều có thể'),
 (151,'trùng ngày sinh với bất kỳ ai khác.'),
 (159,'23 người không tạo ra 22 phép so sánh.'),
 (172,'Họ tạo ra 253 cặp.'),
 (181,'Và mỗi một cặp như vậy'),
 (187,'lại là thêm một cơ hội để xảy ra trùng lặp.'),
 (198,'Mỗi lần thêm một người mà chưa bị trùng,'),
 (207,'xác suất để tất cả đều khác nhau lại giảm dần.'),
 (218,'364 phần 365,'),
 (229,'rồi 363,'),
 (235,'nhân dồn xuống chỉ còn 49,3%.'),
 (247,'Lật ngược lại, khả năng có ít nhất'),
 (255,'một cặp trùng nhau đã vượt quá một nửa.'),
 (264,'Đến 70 người, xác suất chạm ngưỡng 99,9%.'),
 (279,'Trí não chúng ta quen đếm từng đường thẳng.'),
 (288,'Còn toán học đếm mọi kết nối.')]
def stamp(s):
    m=round(1000*s)
    return f'{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}'
def write():
    blocks=[]
    for i,(j,text) in enumerate(cues):
        n=cues[i+1][0] if i+1<len(cues) else len(words)
        start=words[j]['start_s']
        stop=words[n-1]['start_s']+words[n-1]['dur_s']+.26
        if n<len(words):stop=min(stop,words[n]['start_s']-.02)
        if not 0<=start<stop<=89:raise ValueError(i)
        blocks.append(f'{i+1}\n{stamp(start)} --> {stamp(stop)}\n{text}\n')
    (root/'out/episodes/02-ep01-long/fallow.vi.srt').write_text('\n'.join(blocks)+'\n')
if __name__=='__main__':write()
