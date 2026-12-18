"""Build the decision matrix from the supplied list, without downloading any repository."""
from pathlib import Path
import re,json
root=Path(__file__).resolve().parents[1]
catalog=(root/'references/github-repo-animation.md').read_text()
notes=json.loads((root/'scripts/tool-notes.json').read_text())
used={'remotion-dev/remotion','FFmpeg/FFmpeg','Vanilagy/mediabunny','svg/svgo'}
later={'ManimCommunity/manim','rive-app/rive-wasm','rough-stuff/rough','katspaugh/wavesurfer.js','LottieFiles/dotlottie-web','pixijs/pixijs','mrdoob/three.js'}
sections=re.split('^### ',catalog,flags=re.M)[1:]
seen=set()
assert len(sections)==8
out=['# Ma trận lựa chọn công cụ cho v2','',
     'Phân loại theo [danh mục được cung cấp](../references/github-repo-animation.md). Có 63 dòng trong 8 nhóm. Hai mục cùng định danh skills thuộc hai tổ chức khác nhau. Nhóm 7 có năm liên kết gián tiếp. Dùng tên đầy đủ làm khoá và kiểm tra nguồn chính thức trước khi cài. Đây là quyết định kiến trúc cho dự án, chưa phải kiểm định trực tuyến hoặc so hiệu năng cả 63 sản phẩm.','',
     'Bốn công cụ có trong hệ thống là Remotion, FFmpeg, Mediabunny và SVGO. WhisperX, MFA, Librosa, D3, Chart.js, Figma và Spine được nêu riêng trong tài liệu 04. Xem [kế hoạch](ke-hoach.md) để biết ranh giới thực thi.']
n=0
for i,section in enumerate(sections,1):
    rows=re.findall(r'^\| \[(.*?)\]\((.*?)\)',section,re.M)
    out+=['','## '+section.splitlines()[0]+' · '+str(len(rows)),'','| # | Nguồn theo danh mục | Quyết định | Lý do hoặc điều kiện |','|---:|---|---|---|']
    for name,url in rows:
        if name in seen or name not in notes:
            raise ValueError('Cần kiểm tra lại tên công cụ '+name)
        seen.add(name)
        note=notes[name]
        n+=1
        state='Đã tích hợp' if name in used else 'Thử theo nhu cầu' if name in later else 'Tra cứu' if i==8 or (i==1 and name in ['remotion-dev/skills','LottieFiles/motion-design-skill','iart-ai/motion-skills']) else 'Hoãn'
        src=f'[{name}]({url})' if i!=7 else name
        out.append(f'| {n} | {src} | {state} | {note} |')
assert n==63 and seen==set(notes)
(root/'docs/cong-cu.md').write_text('\n'.join(out)+'\n')
print(n,'items')
