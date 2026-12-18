# Hợp đồng cảnh vector

Mỗi file act-a.mjs, act-b.mjs, act-c.mjs xuất `export const scenes={1:desk,2:orbit,...}` với key số nguyên (mỗi file chỉ 4 cảnh mình phụ trách). Mỗi hàm `function desk(t){ ... return background+v.svg+front; }` nhận giây t từ 0 đến 6, trả CHUỖI SVG trong viewBox 1200 × 675. Nền đã tô #f8f9fa, nét tròn, font Lato. Không title, số thứ tự hay text thừa. Giữ margin 38. Không random, không CSS, dùng attribute SVG chuẩn tương thích librsvg. Mỗi hàm thuần, thời gian tuyến tính. Qua 6s cắt sang cảnh khác, tránh đầu và cuối trống.

Import từ '../../core/svg-rig/art.mjs' các helper đúng như scripts/gallery.mjs gồm I,T,R,P,W,L,B,G,D,rep,group,path,line,rect,el,dot,txt,dash,ground,star,steam,leaf,cloud,book, thêm mix(a,b,u), smooth(a,b,t) = smoothstep, clamp(x,min=0,max=1), fade(opacity,svg). Tất cả là named exports.
Import {actor,walk} from '../../core/svg-rig/rig.mjs'. Ví dụ
```js
const step=walk(t,0.15,2.6,115,395,.8); // trả {x,stride}, x là vị trí thực và stride là dữ liệu nội bộ cho bàn chân. Sử dụng lại cả 2. Đi trái thì x1<x0 và dir:-1.
const v=actor(t,{...step,y:570,s:.8,dir:1,lean:8,tilt:-5,reach:smooth(2.3,3,t),hand:[493,338],smile:smooth(4,5,t)});
return plate+v.svg+line(...v.hand,...point,I,6)+v.grip;
```
- actor(t,options) trả {svg, hand:[x,y], back:[x,y], grip, backGrip, head:[x,y], hip:[x,y], shoulder:[x,y], feet:[[x,y],[x,y]]}. Tất cả điểm ra là TOẠ ĐỘ THẾ GIỚI. grip/backGrip là chuỗi SVG vẽ lại bàn tay trước/sau, vẽ đè lên đạo cụ nếu cần. Không gậy mặc định. Đạo cụ cần nối vào v.hand thật.
- Options {x,y,s=1,dir=1} = gốc giữa hai chân trên mặt đất khi đứng, s tỉ lệ, dir là 1 nhìn phải hoặc -1 nhìn trái. Trong hệ local nhân s theo hướng: hông (0,-155), vai (5,-289), đầu (10,-372) bán kính 73, cao cả người 446, mỗi cánh tay 2 đoạn dài 82. Chân mở ±40, đường đất y. Tư thế đi tự vung tay khi có stride. Khi đứng yên KHÔNG lắc. Các option khác đều tuỳ chọn.
- sit:0..1 hạ hông xuống (0,-95) khi ngồi 1, đầu gối phía trước, 2 bàn chân ở khoảng (+76,0) và (+108,0), vai (5,-229), đầu (10,-312). Muốn ngồi trên vật tại (cx,cy) dùng x:cx,y:cy+95*s,sit:1. dangle:0..1 đung đưa chân nhẹ khi đã ngồi.
- lean: độ cúi thân về phía trước (dương 0..28, âm ngả sau), xoay quanh hông. tilt: độ cúi đầu so với dọc (dương nhìn xuống, âm nhìn lên), look:-1..1 mắt lên/xuống, audience:0..1, smile:0..1, surprise:0..1, blink:0..1 (1 mở, không truyền thì tự chớp). crouch:0..1 hạ hông thêm tối đa 42 local.
- hand:[worldX,worldY], reach:0..1 (nếu có hand thì mặc định 1) chuyển từ tay thả sang IK đích phía trước. Tầm với tối đa 163*s, tự giới hạn. back:[x,y], backReach tương tự. Tay sau ưu tiên đích phía sau. Nếu tự chọn góc thay IK thì dùng arm:[upper,lower] và farArm:[upper,lower] góc tuyệt đối độ 0 sang trước, 90 xuống, -90 lên, 180 ra sau. elbow tính theo góc upper, từ elbow đến tay góc lower. Chú ý grade tránh gập khớp, không lật hướng đột ngột. Muốn bước dốc thay đổi y theo step.x và truyền slope:dy/dx. Không truyền stride nếu bay/trượt.
- Chọn lộ trình khác nhau, vị trí đổi có mục đích. Ít nhất 1 cảnh trong nhóm nhân vật ở bên phải nhìn trái hoặc tiến vào từ trên. Tránh ra ngoài hình. Có thể dùng sáng tạo mang tính minh họa. Chú ý thời điểm của tương tác và kích thước nhân vật lúc ngồi. Hãy cho tôi biết mốc giây quan trọng của từng cảnh và SFX gợi ý khi xong.
