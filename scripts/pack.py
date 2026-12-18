"""Package v2 sources, gallery and reviewed videos without local study media."""
import argparse, hashlib, json, re, tempfile
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from xml.etree import ElementTree
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--name',default='media-content-v2-kit.zip',help='Tên ZIP mới trong out/releases')
name=parser.parse_args().name
if not re.fullmatch(r'[\w.-]+\.zip',name):
    parser.error('Tên ZIP không hợp lệ')
archive=root/'out/releases'/name
pilot=root/'out/episodes/01-ep01-short'
showcase=root/'out/episodes/00-ep00-test'
if any((d/'.busy').exists() for d in [pilot,showcase]):
    raise SystemExit('Tập đang dựng')
for name in ['episode_final.qa.json','baton.qa.json','baton.control.json']:
    if json.loads((pilot/name).read_text())['status']!='PASS':
        raise SystemExit('Kiểm tra lại '+name)
gallery=list((root/'gallery').glob('[0-9][0-9]-*.svg'))
assert len(gallery)==12
for path in gallery:
    ElementTree.parse(path)
    assert path.with_suffix('.png').exists()
items=[]
for folder in ['.agents','core','docs','episodes','gallery','pipelines','public','references','scripts','specs','tests']:
    items.extend(p for p in (root/folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts and not p.is_relative_to(root/'local-study'))
items.extend(root/p for p in ['AGENTS.md','README.md','.gitignore','package.json','pnpm-lock.yaml','svgo.config.mjs','tsconfig.json'])
items.extend(pilot/p for p in ['props.json','timeline_sync.json','episode_final.mp4','episode_final.qa.json',
    'episode_final.sheet.png','episode_final.frames.json','baton.qa.json','baton.control.json','acting.png',
    'board.png','compare.mp4','compare.png','avant.mp4','avant.sheet.png'])
for folder in (pilot,showcase):
    report=json.loads((folder/'episode_final.qa.json').read_text())
    if report['status']!='PASS' or report['video']['frame_count']!=json.loads((folder/'props.json').read_text())['timeline']['totalFrames']:
        raise ValueError(f'QA không khớp {folder}')
    if report.get('sha256')!=hashlib.sha256((folder/'episode_final.mp4').read_bytes()).hexdigest():
        raise ValueError(f'MP4 không khớp {folder}')
items.extend(showcase/p for p in ['props.json','timeline_sync.json','episode_final.mp4',
    'episode_final.qa.json','episode_final.sheet.png','episode_final.frames.json'])
motion=root/'out/motion'
for report in ['motion.qa.json','reel.qa.json']:
    assert json.loads((motion/report).read_text())['status']=='PASS'
assert json.loads((motion/'motion.qa.json').read_text())['sha256']==hashlib.sha256((motion/'12-scenes.mp4').read_bytes()).hexdigest()
items.extend(motion/p for p in ['12-scenes.mp4','catalog.json','clips.qa.json','index.html',
    'motion.qa.json','overview.png','reel.qa.json'])
for folder,pattern in [('clips','*.mp4'),('posters','*.png'),('examples','*.json'),('examples','*.mp4')]:
    items.extend((motion/folder).glob(pattern))
director=root/'out/episodes/02-ep01-long'
master=hashlib.sha256((director/'fallow.mp4').read_bytes()).hexdigest()
for report in ['qa.json','pixels.json']:
    assert json.loads((director/report).read_text())['status']=='PASS',report
for report in ['qa.json','film.json','pixels.json']:
    assert json.loads((director/report).read_text())['sha256']==master,report
items.extend(director/p for p in ['fallow.mp4','fallow.vi.srt','compare.mp4','index.html','storyboard.png','reference.json','pilot.json','film.json','qa.json','pixels.json'])
for doc in items:
    if doc.suffix=='.md' and 'references' not in doc.parts:
        for url in re.findall(r'\]\(([^)]+)\)',doc.read_text()):
            if url.startswith(('http:', 'https:', '#')):continue
            target=(doc.parent/url.split('#')[0]).resolve()
            if target not in items and not any(target in p.parents for p in items):
                raise ValueError(f'{doc}: {url}')

archive.parent.mkdir(parents=True,exist_ok=True)
prefix='media-content-v2/'
with tempfile.TemporaryDirectory(dir=archive.parent) as tmp:
    pending=Path(tmp)/archive.name
    manifest=[]
    with ZipFile(pending,'w',ZIP_DEFLATED,compresslevel=5) as bundle:
        for path in sorted(items):
            name=path.relative_to(root).as_posix()
            data=path.read_bytes()
            if name=='out/motion/reel.qa.json':
                qa=json.loads(data)
                video=motion/'12-scenes.mp4'
                qa.update(file=video.relative_to(root).as_posix(),sha256=hashlib.sha256(video.read_bytes()).hexdigest())
                data=(json.dumps(qa,indent=2)+'\n').encode()
            manifest.append(hashlib.sha256(data).hexdigest()+'  '+name)
            bundle.writestr(prefix+name,data)
        bundle.writestr(prefix+'SHA256SUMS','\n'.join(manifest)+'\n')
    with ZipFile(pending) as bundle:
        assert not any('/local-study/' in p or p.endswith('/learn.html') and '/out/' in p for p in bundle.namelist())
        assert bundle.testzip() is None
    pending.replace(archive)
print(len(manifest)+1,'files,',archive.stat().st_size,'bytes',archive)
