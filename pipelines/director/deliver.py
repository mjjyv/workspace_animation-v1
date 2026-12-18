"""Inspect the actual export, then build portable review assets."""
import argparse, json, math, subprocess as sp, os, hashlib
from pathlib import Path
from analyze import analyze
root=Path(__file__).resolve().parents[2]
os.chdir(root)
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--episode',default='02-ep01-long')
episode=parser.parse_args().episode
custom=episode!='02-ep01-long'
d=Path('out/episodes')/episode
movie=d/'fallow.mp4'
old=Path('out/episodes/01-ep01-short/episode_final.mp4')
spec=json.loads((Path('episodes')/episode/'story.json').read_text())
ff=['ffmpeg','-nostdin','-v','error','-xerror','-y','-threads',3]
def run(*cmd):sp.run(list(map(str,cmd)),check=True)
def read(path):return json.loads(path.read_text())
def report(name,src):
    result=analyze(src)
    (d/name).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    return result

qa=read(d/'qa.json')
if qa['status']!='PASS' or qa['sha256']!=hashlib.sha256(movie.read_bytes()).hexdigest():
    raise ValueError('Export does not match QA')
meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_chapters','-of','json',movie]))
v,a=meta['streams'][:2]
assert v['pix_fmt']=='yuv420p' and v['avg_frame_rate']=='60/1'
assert abs(float(a['duration'])-spec['duration'])<1/60 and a['channels']==2 and a['sample_rate']=='48000'
assert [c['tags']['title'] for c in meta['chapters']]==[c['title'] for c in spec['chapters']]
assert all(abs(float(a['start_time'])-b['at'])<1/60 for a,b in zip(meta['chapters'],spec['chapters']))
run('python3','pipelines/director/subtitles.py','--episode',episode)
run('node','pipelines/director/review.mjs','--episode',episode)
posters=[round(s['poster']*spec['fps']) for s in spec['shots']]
select='+'.join(f'eq(n,{i})' for i in posters)
cols=min(3,len(posters))
rows=math.ceil(len(posters)/cols)
run(*ff,'-i',movie,'-vf',f"select='{select}',scale=512:288:flags=area,tile={cols}x{rows}:padding=6:margin=6:color=0xd2dfda",'-frames:v',1,'-threads',1,'-update',1,d/'storyboard.png')
if not custom:
    # Preserve the short version's voice and timing, jumping to the matching answer.
    def answer(file):return next(w['start_s'] for w in read(file) if w['text']=='Đáp')
    short,long=[answer(Path('episodes')/p) for p in ('01-ep01-short/word_timestamps.json','02-ep01-long/words.json')]
    cut=round(spec['shots'][2]['at']*60)
    jump=round((long-short)*60)
    filters=(f'[0:v]scale=932:524:flags=lanczos[a];[1:v]split[b][c];'
     f'[b]trim=end_frame={cut},setpts=PTS-STARTPTS[b1];[c]trim=start_frame={cut+jump}:end_frame={780+jump},setpts=PTS-STARTPTS[c1];'
     '[b1][c1]concat=n=2:v=1:a=0,scale=932:524:flags=lanczos[b2];'
     '[a][b2]hstack,pad=1920:750:28:112:color=0x182e3a,setsar=1,'
     "drawtext=fontfile=public/fonts/Lato-Black.ttf:text='BẢN 13 GIÂY':x=480-text_w/2:y=38:fontsize=37:fontcolor=white,"
     "drawtext=fontfile=public/fonts/Lato-Black.ttf:text='BẢN 89 GIÂY  /  TRÍCH ĐOẠN':x=1440-text_w/2:y=38:fontsize=37:fontcolor=0xffca5c,"
     "drawtext=fontfile=public/fonts/Lato-Bold.ttf:text='Ghép theo cùng lời đọc    •    Câu hỏi và đáp án':x=(w-text_w)/2:y=676:fontsize=30:fontcolor=white[ab]")
    run(*ff,'-i',old,'-i',movie,'-filter_complex_threads',2,'-filter_complex',filters,'-map','[ab]','-map','0:a:0','-map_chapters','-1','-r',60,'-frames:v',780,'-pix_fmt','yuv420p','-c:v','libx264','-crf',17,'-preset','veryfast','-threads',4,'-c:a','copy','-movflags','+faststart',d/'compare.mp4')
with sp.Popen(list(map(str,[*ff,'-i',movie,'-an','-vf','scale=800:450:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'])),stdout=sp.PIPE) as decode:
    check_cmd=['node','pipelines/director/check.mjs',d/'pixels.json']
    if custom:check_cmd.append(episode)
    sp.run(check_cmd,stdin=decode.stdout,check=True)
    if decode.wait():raise ValueError('Decode failure')
pixels=read(d/'pixels.json')
pixels['sha256']=qa['sha256']
(d/'pixels.json').write_text(json.dumps(pixels,indent=2)+'\n')
if not custom:
    report('pilot.json',old)
report('film.json',movie)
run('python3','core/qa/check-frame-edges.py','--input',movie,'--story',Path('episodes')/episode/'story.json','--out',d/'edges.qa.json')
