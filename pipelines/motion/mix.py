"""Add a 48 kHz stereo score, per-shot MP4s and a chaptered, gapless reel."""
from pathlib import Path
import subprocess as sp, json, sys, tempfile, shutil
out=Path(sys.argv[1]).resolve()
ids=[int(sys.argv[2])] if len(sys.argv)>2 else list(range(1,13))
reel=len(ids)>1
clips=out/'clips'
clips.mkdir(exist_ok=True)
def run(*args):sp.run(list(map(str,args)),check=True)
def probe(file):return json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_chapters','-of','json',file]))
def verify(file,frames):
    meta=probe(file)
    v,a=meta['streams'][:2]
    assert (v['codec_name'],v['pix_fmt'],v['width'],v['height'],v['r_frame_rate'],int(v['nb_frames']))==('h264','yuv420p',1920,1080,'60/1',frames)
    assert a['codec_name']=='aac' and a['channels']==2 and a['sample_rate']=='48000'
    assert abs(float(a['duration'])-frames/60)<1/60
    return {'name':file.name,'frames':frames,'seconds':float(v['duration']),'audioSeconds':float(a['duration']),'chapters':len(meta['chapters'])}
ff=['ffmpeg','-v','error','-nostdin','-y']
pcm=['-f','s16le','-ar','48000','-ac','2']
encode=['-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','224k','-movflags','+faststart','-video_track_timescale','60000']
with tempfile.TemporaryDirectory(prefix='v2-score-') as temp:
    d=Path(temp)
    run('node','pipelines/motion/sound.mjs',d,*sys.argv[2:])
    catalog=json.loads((d/'catalog.json').read_text())
    results=[]
    chapters=';FFMETADATA1\n'
    paths=''
    total=0
    for i in ids:
        item=catalog[i-1]
        stem=item['slug']
        pic=out/'picture'/f'{i:02}.mp4'
        count=int(probe(pic)['streams'][0]['nb_frames'])
        sound=d/(stem+'.pcm')
        mixed=d/(stem+'.raw')
        filters=[]
        if count!=360:filters+=['atempo='+str(360/count)]
        filters+=['apad=whole_len='+str(count*800),'atrim=end_sample='+str(count*800),'loudnorm=I=-16.5:TP=-2.5:LRA=10']
        run(*ff,*pcm,'-i',sound,'-af',','.join(filters),*pcm,mixed)
        payload=mixed.read_bytes()[:count*3200].ljust(count*3200,b'\0')
        mixed.write_bytes(payload)
        with (d/'reel.raw').open('ab') as f:f.write(payload)
        clip=clips/(stem+'.mp4')
        run(*ff,'-i',pic,*pcm,'-i',mixed,*encode,clip)
        results.append(verify(clip,count))
        chapters+=f"[CHAPTER]\nTIMEBASE=1/60\nSTART={total}\nEND={total+count}\ntitle={i:02} · {item['name']}\n"
        paths+="file '"+pic.as_posix().replace("'","'\\''")+"'\n"
        total+=count
        print(clip.name,count,flush=True)
    if reel:
        (d/'chapters').write_text(chapters)
        (d/'concat').write_text(paths)
        final=out/'12-scenes.mp4'
        tmp=d/'12-scenes.mp4'
        run(*ff,'-f','concat','-safe','0','-i',d/'concat',*pcm,'-i',d/'reel.raw','-i',d/'chapters','-map_chapters','2',*encode,tmp)
        main=verify(tmp,total)
        assert main['chapters']==12
        shutil.move(tmp,final)
        shutil.copyfile(d/'catalog.json',out/'catalog.json')
        (out/'clips.qa.json').write_text(json.dumps({'reel':main,'clips':results},indent=2)+'\n')
        run('bash','core/qa/qa-check-video.sh','--input',final,'--expected-fps',60,'--expected-frames',total,'--expected-res','1920x1080','--target-lufs','-16.5','--max-tp','-1.5','--out',out/'reel.qa.json')
