"""Render each shot independently using the SVG decoder included in FFmpeg."""
from pathlib import Path
import subprocess as sp, json, tempfile, os, argparse, concurrent.futures
root=Path(__file__).resolve().parents[2]
os.chdir(root)
opt=argparse.ArgumentParser()
opt.add_argument('--settings',type=Path)
opt.add_argument('--scene',type=int,choices=range(1,13))
opt.add_argument('--output',type=Path,default=Path('out/motion'))
opt.add_argument('--jobs',type=int,default=2)
opt.add_argument('--picture-only',action='store_true')
opt.add_argument('--reuse-picture',action='store_true')
args=opt.parse_args()
target=args.output.resolve()
cache=target/'picture'
cache.mkdir(parents=True,exist_ok=True)
cfg=[str(args.settings)] if args.settings else []
def run(*cmd):
    sp.run([str(v) for v in cmd],check=True)
ff=['ffmpeg','-nostdin','-loglevel','error','-y']
def picture(i):
    with tempfile.TemporaryDirectory(prefix='v2-frames-') as tmp:
        run('node','pipelines/motion/frames.mjs',tmp,'frames',i,*cfg)
        count=len(list(Path(tmp).glob('*.svg')))
        work=cache/f'{i:02}.tmp.mp4'
        run(*ff,'-framerate',60,'-i',tmp+'/%04d.svg','-filter_threads',1,'-an','-c:v','libx264',
            '-crf',15,'-preset','veryfast','-pix_fmt','yuv420p','-threads',3,'-video_track_timescale',60000,work)
        measured=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',work]))['streams'][0]
        assert (measured['width'],measured['height'],measured['avg_frame_rate'],int(measured['nb_frames']))==(1920,1080,'60/1',count)
        work.replace(cache/f'{i:02}.mp4')
        print(f'{i:02} · {count} frames',flush=True)
ids=[args.scene] if args.scene else list(range(1,13))
if not args.reuse_picture:
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.jobs) as pool:
        list(pool.map(picture,ids))
if not args.picture_only:
    run('python3','pipelines/motion/mix.py',target,*([args.scene] if args.scene else []))
