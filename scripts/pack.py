"""Package only the reproducible v2 sources, gallery and reviewed pilot."""
import hashlib, json, re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from xml.etree import ElementTree
root=Path(__file__).resolve().parents[1]
pilot=root/'out/episodes/01-ep01-short'
if (pilot/'.busy').exists():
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
items.extend(root/p for p in ['README.md','.gitignore','package.json','pnpm-lock.yaml','svgo.config.mjs','tsconfig.json'])
items.extend(pilot/p for p in ['props.json','timeline_sync.json','episode_final.mp4','episode_final.qa.json',
    'episode_final.sheet.png','episode_final.frames.json','baton.qa.json','baton.control.json','acting.png',
    'board.png','compare.mp4','compare.png','avant.mp4','avant.sheet.png'])
motion=root/'out/motion'
for report in ['motion.qa.json','reel.qa.json']:
    assert json.loads((motion/report).read_text())['status']=='PASS'
assert json.loads((motion/'motion.qa.json').read_text())['sha256']==hashlib.sha256((motion/'12-scenes.mp4').read_bytes()).hexdigest()
items.extend(p for p in motion.rglob('*') if p.is_file() and 'picture' not in p.parts and p.suffix in ('.json','.html','.mp4','.png'))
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
archive=root/'out/releases/media-content-v2-kit.zip'
archive.parent.mkdir(parents=True,exist_ok=True)
manifest=[]
with ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=5) as bundle:
    for path in sorted(items):
        name=path.relative_to(root)
        manifest.append(hashlib.sha256(path.read_bytes()).hexdigest()+'  '+str(name))
        bundle.write(path,root.name+'/'+str(name))
    bundle.writestr(root.name+'/SHA256SUMS','\n'.join(manifest)+'\n')
with ZipFile(archive) as bundle:
    assert not any('/local-study/' in p for p in bundle.namelist())
    assert bundle.testzip() is None
    print(len(bundle.namelist()),'files,',archive.stat().st_size,'bytes',archive)
