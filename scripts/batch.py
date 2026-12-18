"""Offline multi-episode queue. Renderers only see a disposable project copy."""
import argparse, fcntl, hashlib, html, json, random, re, secrets, shutil, subprocess as sp, tempfile
from pathlib import Path
from showcase import generate, shorts, save

ROOT=Path(__file__).resolve().parents[1]
SIZES={'1:1':(1080,1080),'9:16':(1080,1920),'4:5':(1080,1350)}
ID=re.compile(r'[A-Za-z0-9_-]{1,80}')
SOURCES=['core','pipelines','episodes','public','scripts','specs','package.json','pnpm-lock.yaml','tsconfig.json']
FF=['ffmpeg','-v','error','-nostdin','-threads','2','-filter_threads','1']

def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()

def load(p):
    return json.loads(p.read_text())

def run(root,*args):
    sp.run(list(map(str,args)),cwd=root,check=True)

def validate(data):
    jobs=data['jobs']
    if not isinstance(jobs,list) or not jobs:raise ValueError('Empty queue')
    ids=set()
    for job in jobs:
        key=job['id']
        if not isinstance(key,str) or not ID.fullmatch(key) or key.startswith('-') or key in ids:raise ValueError('Duplicate or invalid id '+key)
        ids.add(key)
        if 'title' in job and (not isinstance(job['title'],str) or not job['title'].strip() or len(job['title'])>100 or not job['title'].isprintable()):
            raise ValueError('Invalid title')
        pipe=job['pipeline']
        if pipe not in ('motion','director','remotion'):raise ValueError('Unknown pipeline')
        allowed={'id','title','pipeline','formats'}
        if pipe=='motion':
            allowed.update(['settings','scene'])
            if type(job.get('scene'))!=int or not 1<=job['scene']<=12:raise ValueError('Invalid scene')
            settings=job.get('settings',{})
            if not isinstance(settings,dict) or set(settings)-{'entry','zoom','mirror'}:raise ValueError('Unknown motion settings')
            for name,lo,hi in [('entry',-50,50),('zoom',76,110)]:
                if name in settings and not (type(settings[name]) in (int,float) and lo<=settings[name]<=hi):raise ValueError(name)
            if type(settings.get('mirror',False))!=bool:raise ValueError('Invalid mirror')
        if pipe=='remotion':
            allowed.add('mode')
            if job.get('mode','preview') not in ('preview','final'):raise ValueError('Invalid mode')
        if set(job)-allowed:raise ValueError('Unknown options '+str(set(job)-allowed))
        formats=job.get('formats',[])
        if not isinstance(formats,list) or len(formats)!=len(set(formats)) or any(f not in SIZES for f in formats):
            raise ValueError('Invalid format')
    return jobs

def copy_project(root):
    for name in SOURCES:
        src=ROOT/name
        if src.is_dir():shutil.copytree(src,root/name,ignore=shutil.ignore_patterns('__pycache__','.cache'))
        else:shutil.copy2(src,root/name)
    (root/'node_modules').symlink_to(ROOT/'node_modules',target_is_directory=True)

def fingerprint(root,jobs):
    h=hashlib.sha256(json.dumps(jobs,sort_keys=True).encode())
    for name in SOURCES:
        src=root/name
        for p in sorted(src.rglob('*')) if src.is_dir() else [src]:
            if p.is_file() and '__pycache__' not in p.parts:
                h.update(str(p.relative_to(root)).encode()+b'\0'+digest(p).encode())
    return h.hexdigest()

def stamp(t):
    ms=round(t*1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'

def subtitles(words):
    cues=[]
    for i in range(0,len(words),7):
        group=words[i:i+7]
        end=group[-1]['start_s']+group[-1]['dur_s']
        if i+7<len(words):end=min(end,words[i+7]['start_s'])
        if end<=group[0]['start_s']:raise ValueError('Overlapping subtitle time')
        cues.append(f"{len(cues)+1}\n{stamp(group[0]['start_s'])} --> {stamp(end)}\n"+' '.join(w['text'] for w in group))
    return '\n\n'.join(cues)+'\n'

def pixels(root,movie,key,report):
    with sp.Popen([*FF,'-i',str(movie),'-an','-vf','scale=800:450:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE) as decode:
        args=['node','pipelines/director/check.mjs',str(report)]
        if key!='02-ep01-long':args.append(key)
        sp.run(args,stdin=decode.stdout,cwd=root,check=True)
        if decode.wait():raise ValueError('Decode failure')

def render(root,job):
    pipe,key=job['pipeline'],job['id']
    folder=root/'out/episodes'/key
    ep=root/'episodes'/key
    if pipe=='remotion':
        run(root,'node','scripts/script-check.mjs',key)
        mode=job.get('mode','preview')
        run(root,'node','pipelines/remotion/produce.mjs','all' if mode=='final' else 'preview',key)
        return folder/('episode_final.mp4' if mode=='final' else 'preview.mp4')
    if pipe=='director':
        run(root,'python3','pipelines/director/build.py','--episode',key)
        return folder/'fallow.mp4'
    scene=job['scene']
    catalog=json.loads(sp.check_output(['node','--input-type=module','-e',
        "import {catalog} from './pipelines/motion/stage.mjs';console.log(JSON.stringify(catalog))"],cwd=root))
    item=catalog[scene-1]
    out=root/'out/motion'/key
    out.mkdir(parents=True,exist_ok=True)
    save(out/'scene.json',item)
    save(out/'settings.json',{item['slug']:job.get('settings',{})})
    run(root,'python3','pipelines/motion/render.py','--scene',scene,'--settings',out/'settings.json','--output',out)
    return out/'clips'/(item['slug']+'.mp4')

def qa(root,movie,frames,size,target):
    report=movie.with_suffix('.qa.json')
    run(root,'bash','core/qa/qa-check-video.sh','--input',movie,'--expected-fps',60,
        '--expected-frames',frames,'--expected-res',size,'--target-lufs',target,'--max-tp',-1.5,'--out',report)
    result=load(report)
    streams=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',movie]))['streams']
    v,a=streams[:2]
    if result['status']!='PASS' or result['black_segments'] or (v['codec_name'],v['pix_fmt'],v['avg_frame_rate'],
       a['codec_name'],a['channels'],a['sample_rate'])!=('h264','yuv420p','60/1','aac',2,'48000') or abs(float(a['duration'])-frames/60)>1/60:
        raise ValueError('Failed media gate '+movie.name)
    result.update(file=movie.name,sha256=digest(movie))
    save(report,result)
    return result

def deliver(root,job,src,dest):
    key,pipe=job['id'],job['pipeline']
    ep=root/'episodes'/key
    dest.mkdir()
    movie=dest/'film.mp4'
    shutil.copyfile(src,movie)
    title=job.get('title',key)
    size='1920x1080'
    target=-16.5
    if pipe=='motion':
        frames=360
        item=load(src.parent.parent/'scene.json')
        title=job.get('title',item['name'])
        poster=item['poster']
        shutil.copyfile(src.parent.parent/'settings.json',dest/'settings.json')
    elif pipe=='director':
        story=load(ep/'story.json')
        frames=round(story['duration']*60)
        title=story['title']
        poster=story['shots'][0]['poster']
        save(dest/'story.json',story)
        (dest/'film.vi.srt').write_text(subtitles(load(ep/'words.json')))
        pixels(root,movie,key,dest/'pixels.json')
    else:
        t=load(src.parent/'props.json')['timeline']
        frames=t['totalFrames']
        title=t['meta']['title']
        target=-14
        poster=min((frames-1)/60,max(frames*.65/60,next((e['end']/60+.2 for e in t['events'] if e['kind']=='OBJ'),0)))
        if job.get('mode','preview')=='preview':size='960x540'
        lines=t['lines']
        (dest/'film.vi.srt').write_text('\n\n'.join(f"{i+1}\n{stamp(l['start']/60)} --> {stamp(l['end']/60)}\n{l['sentence']}" for i,l in enumerate(lines))+'\n')
        shutil.copyfile(ep/'episode_script.md',dest/'episode_script.md')
        shutil.copyfile(src.parent/'timeline_sync.json',dest/'timeline.json')
        with (dest/'layout.json').open('w') as out:
            sp.run(['node','scripts/script-check.mjs',key,'--json'],cwd=root,stdout=out,check=True)
    info=qa(root,movie,frames,size,target)
    run(root,*FF,'-ss',poster,'-i',movie,'-vf','scale=640:360','-frames:v',1,'-threads',1,dest/'poster.png')
    for ratio in job.get('formats',[]):
        w,h=SIZES[ratio]
        variant=dest/(ratio.replace(':','x')+'.mp4')
        # Preserve the entire canvas and keep the text outside the drawing.
        (root/'batch-title.txt').write_text(title)
        font=min(55,round(1550/max(1,len(title))))
        vf=(f'scale={w}:-2,pad={w}:{h}:0:(oh-ih)/2:color=0xf8f9fa,'
            f'drawtext=fontfile=public/fonts/Lato-Black.ttf:textfile=batch-title.txt:expansion=none:fontsize={font}:fontcolor=0x213242:x=(w-tw)/2:y=(h-608)/4-th/2,'
            'drawbox=x=(iw-92)/2:y=(ih+608)/2+60:w=92:h=8:color=0x178379:t=fill')
        run(root,*FF,'-i',movie,'-vf',vf,'-c:v','libx264','-threads',3,'-preset','veryfast','-crf',16,'-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',variant)
        qa(root,variant,frames,f'{w}x{h}',target)
    record=dict(id=key,title=title,pipeline=pipe,frames=frames,status='PASS',formats=job.get('formats',[]),
                lufs=info['audio']['integrated_lufs'],files={p.name:digest(p) for p in dest.iterdir()})
    save(dest/'result.json',record)
    return record

def verified(folder):
    data=load(folder/'result.json')
    if data['id']!=folder.name or data.get('status')!='PASS' or 'film.mp4' not in data['files'] or 'film.qa.json' not in data['files']:
        raise ValueError('Incomplete result')
    for name,h in data['files'].items():
        if Path(name).name!=name or digest(folder/name)!=h:raise ValueError('Modified result '+name)
    qa_result=load(folder/'film.qa.json')
    if qa_result['status']!='PASS' or qa_result['sha256']!=data['files']['film.mp4']:
        raise ValueError('Video differs from QA')
    return data

def review(out,records):
    cards=[]
    for item in records:
        if item['status']!='PASS':continue
        key=item['id']
        title=html.escape(item['title'])
        links=' '.join(f'<a href="{key}/{r.replace(":","x")}.mp4">{r}</a>' for r in item['formats'])
        if 'film.vi.srt' in item['files']:links+=f' <a href="{key}/film.vi.srt">Phụ đề</a>'
        if 'story.json' in item['files']:links+=f' <a href="{key}/story.json">Cảnh</a>'
        if 'layout.json' in item['files']:links+=f' <a href="{key}/layout.json">Bố cục</a>'
        if 'episode_script.md' in item['files']:links+=f' <a href="{key}/episode_script.md">Kịch bản</a>'
        cards.append(f'''<article data-kind="{item['pipeline']}"><video preload="none" playsinline controls poster="{key}/poster.png" src="{key}/film.mp4"></video>
        <section><small>{item['pipeline'].upper()} · {item['frames']/60:.2f} s · {item['lufs']} LUFS</small>
        <h2>{title}</h2><label><input type="checkbox"> So sánh</label> <a href="{key}/film.mp4">MP4</a> {links} <a href="{key}/film.qa.json">QA</a></section></article>''')
    page='''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fallow · Phòng duyệt</title><style>
body{margin:auto;max-width:1350px;padding:4vw;background:#f0f3f1;color:#213242;font:16px system-ui}
h1{font-size:clamp(34px,5vw,68px);letter-spacing:-.05em;margin:12px 0}small{color:#086b63;font-weight:700;letter-spacing:.07em}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:24px}
article{border-radius:20px;background:white;overflow:hidden;border:1px solid #dbe2e4}section{padding:22px}h2{margin:.35em 0 .7em}
video{display:block;width:100%;aspect-ratio:16/9}button,a{display:inline-block;color:#11655f;background:#e8f4ef;border:0;border-radius:24px;padding:9px 15px;margin:3px;cursor:pointer;font:600 14px system-ui;text-decoration:none}
button.active,button:hover,a:hover{background:#213242;color:white}nav{margin:24px 0}button{background:white}
</style><small>FALLOW &nbsp; / &nbsp; PHÒNG DUYỆT</small><h1>Chuyển động và lời kể</h1>
<p>Chọn hai phim để so sánh nhịp và góc máy. Khi phát cùng lúc, chỉ phim đầu có tiếng.</p>
<nav><button class="active" data-key="">Tất cả</button><button data-key="remotion">Remotion</button><button data-key="director">Director</button><button data-key="motion">Chuyển động</button><button id="sync" data-key="sync">Phát hai phim đã chọn</button></nav>
<main>'''+''.join(cards)+'''</main><script>document.querySelector('#sync').onclick=()=>{
const selected=[...document.querySelectorAll('article:not([hidden])')].filter(a=>a.querySelector('input').checked);
if(selected.length!==2){alert('Hãy chọn đúng hai phim để đối chiếu.');return}
const videos=selected.map(a=>a.querySelector('video'));
for(const a of document.querySelectorAll('article'))a.hidden=!selected.includes(a);
document.querySelector('#sync').textContent='Phát lại hai phim';
document.querySelectorAll('video').forEach(v=>v.pause());
videos.forEach((v,i)=>{v.currentTime=0;v.muted=i>0;v.play().catch(()=>{})})};
for(const b of document.querySelectorAll('button:not(#sync)'))b.onclick=()=>{
document.querySelector('#sync').textContent='Phát hai phim đã chọn';
document.querySelector('.active').classList.remove('active');b.classList.add('active');
for(const a of document.querySelectorAll('article')){a.hidden=!!b.dataset.key&&a.dataset.kind!==b.dataset.key;a.querySelector('video').pause();a.querySelector('input').checked=false;a.querySelector('video').muted=false}}</script></html>'''
    (out/'index.html').write_text(page)

def queue(root,out,jobs,resume=False,check=False):
    validate({'jobs':jobs})
    signature=fingerprint(root,jobs)
    manifest=out/'queue.json'
    if resume:
        if load(manifest)['sha256']!=signature:raise ValueError('Inputs changed. Start a new run.')
    else:save(manifest,dict(sha256=signature,jobs=jobs))
    records=[]
    for job in jobs:
        key=job['id']
        final=out/key
        try:
            if final.exists():
                if not resume:raise FileExistsError(final)
                result=verified(final)
            elif check:
                if job['pipeline']=='remotion':
                    run(root,'node','scripts/script-check.mjs',key)
                    run(root,'node','pipelines/remotion/produce.mjs','validate',key)
                elif job['pipeline']=='director':
                    run(root,'python3','pipelines/director/build.py','--episode',key,'--validate-only')
                    if not (root/'episodes'/key/'vo.wav').is_file():raise ValueError('Missing voice')
                result=dict(id=key,status='CHECKED')
            else:
                print('Rendering',key,flush=True)
                src=render(root,job)
                with tempfile.TemporaryDirectory(dir=root) as tmp:
                    staging=Path(tmp)/key
                    result=deliver(root,job,src,staging)
                    staging.rename(final)
        except Exception as error:
            result=dict(id=key,status='FAIL',error=str(error))
            print(result,flush=True)
        records.append(result)
        save(out/'status.tmp',records)
        (out/'status.tmp').replace(out/'status.json')
        if not check:review(out,records)
    return all(r['status']!='FAIL' for r in records)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    group=parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--demo',action='store_true')
    group.add_argument('--manifest',type=Path)
    parser.add_argument('--seed',type=int)
    parser.add_argument('--run',required=True)
    parser.add_argument('--resume',action='store_true')
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    if not ID.fullmatch(args.run) or args.seed is not None and not args.demo:parser.error('Invalid run or seed')
    out=ROOT/'out/batches'/args.run
    if args.resume:
        if not (out/'queue.json').is_file():parser.error('Unknown run')
    else:out.mkdir(parents=True,exist_ok=False)
    cache=ROOT/'.cache'
    cache.mkdir(exist_ok=True)
    with (out/'.lock').open('a') as lock,tempfile.TemporaryDirectory(dir=cache,prefix='batch-') as tmp:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        root=Path(tmp)
        copy_project(root)
        if args.demo:
            seed=load(out/'seed.json') if args.resume else args.seed if args.seed is not None else secrets.randbits(32)
            if args.resume and args.seed is not None and args.seed!=seed:parser.error('Seed mismatch')
            save(out/'seed.json',seed)
            jobs=generate(root,seed)+shorts(root,seed)
            random.Random(seed).shuffle(jobs)
        else:jobs=validate(load(args.manifest))
        if not queue(root,out,jobs,args.resume,args.check):raise SystemExit(1)
        print(out)
if __name__=='__main__':main()
