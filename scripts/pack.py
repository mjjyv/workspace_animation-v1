"""Package v2 sources, gallery and reviewed videos without local study media."""
import argparse, hashlib, json, re, tempfile
from datetime import datetime, timezone
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from xml.etree import ElementTree

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--name', default='media-content-v2-kit.zip', help='Tên ZIP mới trong out/releases')
parser.add_argument('--require-approved', action='store_true', help='Chặn đóng gói nếu còn tập chưa APPROVED biên tập')
parser.add_argument('--no-update-latest', action='store_true', help='Không cập nhật out/releases/LATEST.json')
cli = parser.parse_args()
zip_name = cli.name
if not re.fullmatch(r'[\w.-]+\.zip', zip_name):
    parser.error('Tên ZIP không hợp lệ')

archive = root / 'out/releases' / zip_name
pilot = root / 'out/episodes/01-ep01-short'
showcase = root / 'out/episodes/00-ep00-test'
director = root / 'out/episodes/02-ep01-long'
if any((d / '.busy').exists() for d in [pilot, showcase]):
    raise SystemExit('Tập đang dựng')
for report_name in ['episode_final.qa.json', 'baton.qa.json', 'baton.control.json']:
    if json.loads((pilot / report_name).read_text())['status'] != 'PASS':
        raise SystemExit('Kiểm tra lại ' + report_name)

gallery = list((root / 'gallery').glob('[0-9][0-9]-*.svg'))
assert len(gallery) == 12
for path in gallery:
    ElementTree.parse(path)
    assert path.with_suffix('.png').exists()

EXPLICIT_DUPLICATE_EXCLUDES = {
    'episodes/00-ep00-test/vo_master.wav',
    'episodes/00-ep00-test/media/gif/mind_blown_minimal.gif',
}


def is_duplicate_episode_asset(path: Path) -> bool:
    rel = path.relative_to(root).as_posix()
    if rel in EXPLICIT_DUPLICATE_EXCLUDES:
        return True
    parts = path.relative_to(root).parts
    if len(parts) >= 4 and parts[0] == 'episodes' and parts[2] == 'media':
        canonical = root / 'public' / Path(*parts)
        if canonical.is_file() and canonical.stat().st_size == path.stat().st_size:
            return True
    return False


items = []
excluded_duplicates = []
for folder in ['.agents', 'core', 'docs', 'episodes', 'gallery', 'pipelines', 'public', 'references', 'scripts', 'specs', 'tests']:
    for p in (root / folder).rglob('*'):
        if not p.is_file() or '__pycache__' in p.parts or p.is_relative_to(root / 'local-study'):
            continue
        if is_duplicate_episode_asset(p):
            excluded_duplicates.append(p.relative_to(root).as_posix())
            continue
        items.append(p)

items.extend(root / p for p in ['AGENTS.md', 'README.md', '.gitignore', 'package.json', 'pnpm-lock.yaml', 'svgo.config.mjs', 'tsconfig.json'])
items.extend(pilot / p for p in ['props.json', 'timeline_sync.json', 'episode_final.mp4', 'episode_final.qa.json',
    'episode_final.sheet.png', 'episode_final.frames.json', 'baton.qa.json', 'baton.control.json', 'acting.png',
    'board.png', 'compare.mp4', 'compare.png', 'avant.mp4', 'avant.sheet.png'])

for folder in (pilot, showcase):
    report = json.loads((folder / 'episode_final.qa.json').read_text())
    if report['status'] != 'PASS' or report['video']['frame_count'] != json.loads((folder / 'props.json').read_text())['timeline']['totalFrames']:
        raise ValueError(f'QA không khớp {folder}')
    if report.get('sha256') != hashlib.sha256((folder / 'episode_final.mp4').read_bytes()).hexdigest():
        raise ValueError(f'MP4 không khớp {folder}')

items.extend(showcase / p for p in ['props.json', 'timeline_sync.json', 'episode_final.mp4',
    'episode_final.qa.json', 'episode_final.sheet.png', 'episode_final.frames.json'])

motion = root / 'out/motion'
for report in ['motion.qa.json', 'reel.qa.json']:
    assert json.loads((motion / report).read_text())['status'] == 'PASS'
assert json.loads((motion / 'motion.qa.json').read_text())['sha256'] == hashlib.sha256((motion / '12-scenes.mp4').read_bytes()).hexdigest()
items.extend(motion / p for p in ['12-scenes.mp4', 'catalog.json', 'clips.qa.json', 'index.html',
    'motion.qa.json', 'overview.png', 'reel.qa.json'])
for folder, pattern in [('clips', '*.mp4'), ('posters', '*.png'), ('examples', '*.json'), ('examples', '*.mp4')]:
    items.extend((motion / folder).glob(pattern))

master = hashlib.sha256((director / 'fallow.mp4').read_bytes()).hexdigest()
for report in ['qa.json', 'pixels.json']:
    assert json.loads((director / report).read_text())['status'] == 'PASS', report
for report in ['qa.json', 'film.json', 'pixels.json']:
    assert json.loads((director / report).read_text())['sha256'] == master, report
items.extend(director / p for p in ['fallow.mp4', 'fallow.vi.srt', 'compare.mp4', 'index.html', 'storyboard.png', 'reference.json', 'pilot.json', 'film.json', 'qa.json', 'pixels.json'])

# Verify and attach signoff.json for each packaged episode
episode_signoffs = {}
for ep_id, folder, video_name in [
    ('00-ep00-test', showcase, 'episode_final.mp4'),
    ('01-ep01-short', pilot, 'episode_final.mp4'),
    ('02-ep01-long', director, 'fallow.mp4'),
]:
    signoff_path = folder / 'signoff.json'
    if not signoff_path.is_file():
        raise ValueError(f'Thiếu signoff.json cho {ep_id}. Chạy: pnpm run signoff sync')
    signoff = json.loads(signoff_path.read_text())
    live_sha = hashlib.sha256((folder / video_name).read_bytes()).hexdigest()
    tech = signoff.get('technicalStatus', {})
    editorial = signoff.get('editorialStatus', {})
    if tech.get('status') != 'PASS' or tech.get('sha256') != live_sha:
        raise ValueError(f'signoff.json không khớp MP4 hiện tại cho {ep_id}. Chạy: pnpm run signoff sync')
    if cli.require_approved and editorial.get('status') != 'APPROVED':
        raise ValueError(f'Tập {ep_id} chưa được APPROVED biên tập (editorialStatus={editorial.get("status")})')
    items.append(signoff_path)
    episode_signoffs[ep_id] = {
        'technicalStatus': tech.get('status'),
        'editorialStatus': editorial.get('status'),
        'reviewer': editorial.get('reviewer'),
        'audioLicenseVerified': bool(editorial.get('audioLicenseVerified')),
        'videoSha256': live_sha,
    }

approved_count = sum(1 for v in episode_signoffs.values() if v['editorialStatus'] == 'APPROVED')
release_state = 'APPROVED' if approved_count == len(episode_signoffs) else 'TECH_PASS_PENDING_EDITORIAL'

for doc in items:
    if doc.suffix == '.md' and 'references' not in doc.parts:
        for url in re.findall(r'\]\(([^)]+)\)', doc.read_text()):
            if url.startswith(('http:', 'https:', '#')):
                continue
            target = (doc.parent / url.split('#')[0]).resolve()
            if target not in items and not any(target in p.parents for p in items):
                raise ValueError(f'{doc}: {url}')

archive.parent.mkdir(parents=True, exist_ok=True)
prefix = 'media-content-v2/'
created_at = datetime.now(timezone.utc).isoformat()
with tempfile.TemporaryDirectory(dir=archive.parent) as tmp:
    pending = Path(tmp) / archive.name
    manifest_lines = []
    with ZipFile(pending, 'w', ZIP_DEFLATED, compresslevel=5) as bundle:
        for path in sorted(set(items)):
            rel_name = path.relative_to(root).as_posix()
            data = path.read_bytes()
            if rel_name == 'out/motion/reel.qa.json':
                qa = json.loads(data)
                video = motion / '12-scenes.mp4'
                qa.update(file=video.relative_to(root).as_posix(), sha256=hashlib.sha256(video.read_bytes()).hexdigest())
                data = (json.dumps(qa, indent=2) + '\n').encode()
            manifest_lines.append(hashlib.sha256(data).hexdigest() + '  ' + rel_name)
            bundle.writestr(prefix + rel_name, data)

        package_manifest = {
            'schemaVersion': 1,
            'package': zip_name,
            'createdAt': created_at,
            'releaseState': release_state,
            'episodes': episode_signoffs,
            'excludedDuplicates': sorted(excluded_duplicates),
            'fileCount': len(manifest_lines),
        }
        manifest_bytes = (json.dumps(package_manifest, ensure_ascii=False, indent=2) + '\n').encode()
        manifest_lines.append(hashlib.sha256(manifest_bytes).hexdigest() + '  MANIFEST.json')
        bundle.writestr(prefix + 'MANIFEST.json', manifest_bytes)
        bundle.writestr(prefix + 'SHA256SUMS', '\n'.join(manifest_lines) + '\n')
    with ZipFile(pending) as bundle:
        assert not any('/local-study/' in p or p.endswith('/learn.html') and '/out/' in p for p in bundle.namelist())
        assert bundle.testzip() is None
    pending.replace(archive)

zip_sha = hashlib.sha256(archive.read_bytes()).hexdigest()
zip_bytes = archive.stat().st_size
if not cli.no_update_latest:
    latest = {
        'schemaVersion': 1,
        'latest': zip_name,
        'path': archive.relative_to(root).as_posix(),
        'sha256': zip_sha,
        'bytes': zip_bytes,
        'createdAt': created_at,
        'releaseState': release_state,
        'episodes': episode_signoffs,
        'excludedDuplicates': sorted(excluded_duplicates),
    }
    (archive.parent / 'LATEST.json').write_text(json.dumps(latest, ensure_ascii=False, indent=2) + '\n')

print(len(manifest_lines) + 1, 'files,', zip_bytes, 'bytes,', release_state, archive)
