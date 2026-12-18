"""Run real encoders in a disposable project copy, leaving the reviewed out/ tree intact."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]


def snapshot():
    result = {}
    for path in sorted((root / 'out').rglob('*')):
        if path.is_file():
            with path.open('rb') as stream:
                result[str(path.relative_to(root))] = hashlib.file_digest(stream, 'sha256').hexdigest()
    return result


def verify():
    before = snapshot()
    cache = root / '.cache'
    cache.mkdir(exist_ok=True)
    work = Path(tempfile.mkdtemp(prefix='verify-', dir=cache))
    print('Bản dựng độc lập', work, flush=True)
    try:
        for name in ['core', 'pipelines', 'scripts', 'episodes', 'public', 'specs', 'tests', 'node_modules']:
            shutil.copytree(root / name, work / name, symlinks=True,
                            ignore=shutil.ignore_patterns('__pycache__', '.cache'))
        for name in ['package.json', 'pnpm-lock.yaml', 'tsconfig.json']:
            shutil.copy2(root / name, work / name)
        short = Path('out/episodes/01-ep01-short')
        (work / short).mkdir(parents=True)
        if (root / short / 'avant.mp4').exists():
            shutil.copy2(root / short / 'avant.mp4', work / short)
        for command in ['pnpm run doctor', 'pnpm test', 'pnpm run verify:poses',
                        'pnpm produce all 01-ep01-short',
                        'pnpm run review', 'pnpm run test:baton', 'pnpm produce all 00-ep00-test',
                        'pnpm run motion:build', 'pnpm run director:build']:
            print(command, flush=True)
            subprocess.run(command.split(), cwd=work, check=True)
    finally:
        after = snapshot()
        changed = sorted(k for k in before.keys() | after.keys() if before.get(k) != after.get(k))
        (work / 'verification.json').write_text(json.dumps({'original':before, 'changed':changed}, indent=2))
        if changed:
            raise RuntimeError(f'Tệp gốc đã thay đổi: {changed}')
        print(f'Giữ nguyên {len(before)} tệp gốc.', flush=True)


if __name__ == '__main__':
    verify()
