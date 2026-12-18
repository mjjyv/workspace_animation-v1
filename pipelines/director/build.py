"""Build the narrated film shot by shot. Replace the master only after QA."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import argparse, hashlib, json, os, shutil, subprocess as sp, tempfile
base=Path(__file__).resolve().parents[2]
os.chdir(base)
ff=['ffmpeg','-nostdin','-loglevel','error','-xerror','-y']
def run(*args):sp.run(list(map(str,args)),check=True)
def digest(file):
    with file.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
renderer=sp.check_output(['ffmpeg','-version'])+sp.check_output(['fc-match','-f','%{file}','Lato:weight=black'])
def picture(job):
    i,start,end,folder=job
    clip=folder/f'{i:02}.mp4'
    with tempfile.TemporaryDirectory(prefix='frames-',dir=folder) as d:
        if custom:run('node','pipelines/director/series.mjs',episode,d,start,end)
        else:run('node','pipelines/director/frames.mjs',d,start,end,1920)
        options=['-filter_threads',1,'-an','-c:v','libx264','-preset','veryfast','-crf',15,
                 '-pix_fmt','yuv420p','-threads',3,'-video_track_timescale',60000]
        h=hashlib.sha256(renderer+str([fps,options]).encode())
        for svg in sorted(Path(d).glob('*.svg')):h.update(svg.read_bytes())
        saved=cache/clip.name
        meta=saved.with_suffix('.json')
        expected=[h.hexdigest(),digest(saved)] if saved.exists() else None
        if expected and meta.exists() and json.loads(meta.read_text())==expected:
            shutil.copyfile(saved,clip)
        else:
            run(*ff,'-framerate',fps,'-i',d+'/%04d.svg',*options,clip)
            shutil.copyfile(clip,saved)
            meta.write_text(json.dumps([h.hexdigest(),digest(clip)]))
        actual=sp.check_output(['ffprobe','-v','error','-show_entries','stream=nb_frames','-of','csv=p=0',clip])
        if int(actual)!=end-start:raise ValueError('Frame count '+str(i))
    print(i+1,story['shots'][i]['title'],end-start,flush=True)
    return "file '"+clip.name+"'\n"
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--jobs',type=int,choices=range(1,5),default=2)
    global episode,custom,out,story,fps,frames,cache
    parser.add_argument('--episode',default='02-ep01-long')
    parser.add_argument('--validate-only',action='store_true')
    args=parser.parse_args()
    episode=args.episode
    custom=episode!='02-ep01-long'
    if custom:run('node','pipelines/director/series.mjs',episode)
    source=base/'episodes'/episode
    story=json.loads((source/'story.json').read_text())
    fps=story['fps']
    frames=round(story['duration']*fps)
    out=base/'out/episodes'/episode
    cache=base/'.cache/director'/episode
    if custom:
        import wave
        with wave.open(str(source/'vo.wav')) as voice:
            n=voice.getnframes()
            last=max(w['start_s']+w['dur_s'] for w in json.loads((source/'words.json').read_text()))
            if voice.getframerate()!=48000 or not round(last*48000)<=n<=frames*800:
                raise ValueError('Voice length or sample rate')
    run('python3','core/qa/check-glyphs.py','--episode',episode)
    if args.validate_only:
        if not custom:run('node','--input-type=module','-e',"import {story,validate} from './pipelines/director/timeline.mjs';import {renderFrame} from './pipelines/director/frames.mjs'; for(const s of story.shots)renderFrame(Math.round(s.at*60))")
        return
    out.mkdir(exist_ok=True,parents=True)
    cache.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='edit-',dir=out) as tmp:
        root=Path(tmp)
        marks=[round(s['at']*fps) for s in story['shots']]+[frames]
        with ThreadPoolExecutor(max_workers=args.jobs) as pool:
            parts=pool.map(picture,[(i,a,b,root) for i,(a,b) in enumerate(zip(marks,marks[1:]))])
            (root/'list').write_text(''.join(parts))
        if custom:
            run(*ff,'-i',source/'vo.wav','-af',f'apad=whole_len={frames*800},loudnorm=I=-16.5:TP=-3.4:LRA=9',
                '-ar',48000,'-ac',2,'-c:a','pcm_s24le',root/'mix.wav')
        else:run('python3','pipelines/director/audio.py',root/'mix.wav')
        chapter=';FFMETADATA1\n'
        cues=story['chapters']+[{'at':story['duration']}]
        for a,b in zip(cues,cues[1:]):
            title=a['title']
            if custom:
                if not isinstance(title,str) or not title.isprintable():raise ValueError('Invalid chapter')
                title=''.join(('\\' if c in '\\=;#' else '')+c for c in title)
            chapter+=f"[CHAPTER]\nTIMEBASE=1/{fps}\nSTART={round(a['at']*fps)}\nEND={round(b['at']*fps)}\ntitle={title}\n"
        (root/'chapters').write_text(chapter)
        movie=root/'fallow.mp4'
        run(*ff,'-f','concat','-safe',0,'-i',root/'list','-i',root/'mix.wav','-i',root/'chapters',
            '-map','0:v','-map','1:a','-map_chapters',2,'-c:v','copy','-video_track_timescale',60000,
            '-c:a','aac','-b:a','224k','-movflags','+faststart','-metadata','title='+story['title'],movie)
        run('bash','core/qa/qa-check-video.sh','--input',movie,'--expected-fps',fps,'--expected-frames',frames,
            '--expected-res','1920x1080','--target-lufs','-16.5','--max-tp','-1.5','--out',root/'qa.json')
        qa=json.loads((root/'qa.json').read_text())
        if qa['status']!='PASS':raise ValueError(qa)
        qa.update(file=movie.name,sha256=digest(movie))
        movie.replace(out/movie.name)
        (out/'qa.json').write_text(json.dumps(qa,indent=2)+'\n')
if __name__=='__main__':main()
