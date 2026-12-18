"""Two-pass loudness, sample-based Foley and staged MP4 QA. Run through produce.mjs."""
import hashlib, json, math, re, subprocess as sp, sys
from pathlib import Path
directory,picture,mode=sys.argv[1:4]
cache_dir=sys.argv[4] if len(sys.argv)>4 else directory
out=Path(directory)
work=Path(cache_dir)
work.mkdir(parents=True,exist_ok=True)
t=json.loads((out/'props.json').read_text())['timeline']
meta=t['meta']
frames=t['totalFrames']
rate=t['fps']
samples=frames*48000//rate
preview=mode=='preview'
w=int(t.get('width',1920))
h=int(t.get('height',1080))
res=f'{w//2}x{h//2}' if preview else f'{w}x{h}'
prefix='preview' if preview else 'episode_final'
def run(*args):
    sp.run(['ffmpeg','-nostdin','-v','error','-y',*map(str,args)],check=True)
def audio(p):
    return ['-i',str(p)]
def normalize(src,dst):
    opts='loudnorm=I=-14:TP=-1.8:LRA=11'
    log=sp.run(['ffmpeg','-hide_banner',*audio(src),'-af',opts+':print_format=json','-f','null','-'],stderr=sp.PIPE,text=True,check=True).stderr
    v=json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',log)[-1])
    if not math.isfinite(float(v['input_i'])):raise ValueError('Silent input: '+str(src))
    for key,k in [('measured_I','input_i'),('measured_TP','input_tp'),('measured_LRA','input_lra'),('measured_thresh','input_thresh'),('offset','target_offset')]:
        opts+=':'+key+'='+v[k]
    run(*audio(src),'-af',opts+':linear=true','-ar',48000,'-ac',2,'-c:a','pcm_s24le',dst)
def mix():
    vo=work/'vo_normalized.wav'
    normalize('public'+meta['voiceover_file'],vo)
    args=audio(vo)
    labels=['[voice]']
    filters=[f'[0:a]apad=whole_len={samples},atrim=end_sample={samples}[voice]']
    idx=1
    if meta.get('bgm_track'):
        args+=['-stream_loop','-1']+audio('public'+meta['bgm_track'])
        filters[0]=filters[0].replace('[voice]','[v]')
        filters+=['[v]asplit[voice][key]',f'[1:a]aresample=48000,atrim=end_sample={samples},volume=-24dB,afade=t=out:st={frames/rate-.4}:d=0.4,asplit[dry][wet]',
          '[wet][key]sidechaincompress=threshold=0.008:ratio=12:attack=80:release=400[duck]',
          '[dry][duck]amix=inputs=2:weights=\'0.5 0.5\':normalize=0[bg]']
        labels+=['[bg]'];idx+=1
    for c in t['cues']:
        src='public'+c['file']
        args+=audio(src)
        hz=round(48000*c['pitch'])
        chain=f'[{idx}:a]aresample=48000,asetrate={hz},aresample=48000,lowpass=f={c["lowpass"]},volume={c["gain"]}dB'
        if c['sync']:
            seconds=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src]))
            length=c['duration']/rate
            tempo=seconds*48000/hz/length
            while tempo<.5:chain+=',atempo=0.5';tempo*=2
            while tempo>2:chain+=',atempo=2';tempo/=2
            chain+=f',atempo={tempo},apad=whole_len={c["duration"]*800},atrim=end_sample={c["duration"]*800},afade=t=out:st={max(0,length-.02)}:d=0.02'
        tag=f'[s{idx}]'
        filters.append(chain+f',adelay={c["sample"]}S:all=1'+tag)
        labels.append(tag);idx+=1
    filters.append(''.join(labels)+f'amix=inputs={len(labels)}:duration=first:normalize=0,atrim=end_sample={samples}[sum]')
    premix=work/'premix.wav'
    run(*args,'-filter_complex',';'.join(filters),'-map','[sum]','-ar',48000,'-ac',2,'-c:a','pcm_f32le',premix)
    normalize(premix,work/'mix.wav')
def qa(mp4):
    report=out/(prefix+'.qa.json')
    sp.run(['bash','core/qa/qa-check-video.sh','--input',str(mp4),'--expected-frames',str(frames),'--expected-res',res,'--expected-fps',str(rate),'--max-tp','-1.5','--out',str(report)],check=True)
    q=json.loads(report.read_text())
    media=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',mp4]))['streams']
    v=next(s for s in media if s['codec_type']=='video')
    a=next(s for s in media if s['codec_type']=='audio')
    if (v['codec_name'],v['pix_fmt'],v['avg_frame_rate'],a['codec_name'],a['channels'],int(a['sample_rate']))!=('h264','yuv420p',f'{rate}/1','aac',2,48000) or abs(float(a['duration'])-frames/rate)>1/rate:
        q['status']='FAIL';q['issues'].append('Codec / CFR / audio format or length mismatch')
    if q['black_segments']:
        q['status']='FAIL';q['issues'].append('Black segment on whiteboard')
    with mp4.open('rb') as stream:
        q['sha256']=hashlib.file_digest(stream,'sha256').hexdigest()
    q.update(file=str(out/(prefix+'.mp4')),pix_fmt=v['pix_fmt'],channels=a['channels'],audio_duration=a['duration'])
    report.write_text(json.dumps(q,indent=2)+'\n')
    if q['status']!='PASS':raise ValueError(q)
    points=sorted(set(min(frames-1,(e['start']+e['end'])//2) for e in t['events'] if e['kind']=='ACT')|{frames-1})
    select='+'.join(f'eq(n\\,{i})' for i in points)
    (out/(prefix+'.frames.json')).write_text(json.dumps(points))
    thumb='270:480' if h>w else '480:270'
    run('-i',mp4,'-vf',f"select='{select}',scale={thumb},tile=3x{math.ceil(len(points)/3)}:padding=5:margin=5:color=0xdde4e4",'-frames:v',1,out/(prefix+'.sheet.png'))
if mode=='qa':
    qa(Path(picture))
else:
    mix()
    tmp=out/(prefix+'.pending.mp4')
    # Chromium previews can carry full-range YUV. Convert the levels as well as
    # the range flag. Keep the reviewed ProRes mastering command unchanged.
    levels=['-vf','scale=in_range=auto:out_range=tv,format=yuv420p','-color_range','tv'] if preview else []
    run('-i',picture,'-i',work/'mix.wav',*levels,'-map','0:v:0','-map','1:a:0','-c:v','libx264','-threads',3,'-crf',16,'-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-ar',48000,'-ac',2,'-movflags','+faststart',tmp)
    qa(tmp)
    tmp.replace(out/(prefix+'.mp4'))
