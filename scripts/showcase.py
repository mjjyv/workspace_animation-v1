"""Build independent, word-aligned exercises from the project's recorded studio voice."""
import json, random, re, wave
from pathlib import Path

# Source line range (zero based), object, title, command lines per spoken line.
SCENES = [
 ('portrait',1,'img_polaroid_lab','Hồ sơ bí mật',[
  '@during [ACT:alert_react]',
  '{@trước khi} [ACT:think_short]\n> {@bức ảnh} [OBJ:$ | size=compact] [ACT:paste_in -> $]\n> {@hôm nay} [ACT:nod_proud]']),
 ('launch',7,'vid_rocket_launch','Giây phút rời bệ',[
  '{@đoạn clip} [OBJ:$ | state=paused | radius=18] [ACT:pull_slide -> $]\n> {@bấm chạy} [ACT:press_play -> $.play_btn]',
  '@during [ACT:alert_react]',
  '{@dừng lại} [ACT:pause_frame -> $.play_btn]\n> {@động cơ} [ACT:point_to -> $.thruster_zone] [CAM:zoom_in -> $.thruster_zone | zoom=1.24]\n> [CAM:reset]']),
 ('speed',11,'txt_escape_vel','Thoát lực hút',[
  '@during [ACT:wonder]',
  '{@11,2} [OBJ:$ | size=large] [ACT:type_text -> $]\n> [ACT:underline_highlight -> $]']),
 ('surprise',13,'gif_mindblown','Phản ứng bất ngờ',[
  '{@choáng ngợp} [ACT:alert_react]',
  '{@Trượt sang} [OBJ:$ | pos=right_canvas(1920, 0) | loop=true] [CAM:pan_to -> $]\n> {@phản ứng} [ACT:pop_gif -> $]\n> {@thế nào} [ACT:shrug_playful]\n> [CAM:reset]']),
 ('weight',19,'tbl_cosmic_speeds','Bảng này nặng thật',[
  '{@bảng so} [OBJ:$ | size=compact] [ACT:pull_heavy -> $] [SFX:heavy_drag]',
  '{@hơi nặng} [ACT:shrug_playful]',
  '{@âm thanh} [ACT:point_to -> $.row2.col2] [CAM:zoom_in -> $.row2.col2 | zoom=1.25]\n> [CAM:zoom_out -> $]\n> [CAM:reset]']),
 ('latency',27,'chart_latency_drop','Đỉnh cao và đáy thấp',[
  '@during [OBJ:$ | size=hero] [ACT:paste_in -> $] [SFX:NONE]\n> {@đỉnh cột} [ACT:sit_on -> $.peak_bar | scale=0.52]',
  '{@thấp nhất} [ACT:point_to -> $.data_point_min | scale=0.52]\n> {@rõ rệt} [ACT:nod_proud]']),
 ('gravity',30,'sim_blackhole_light','Tại chân trời sự kiện',[
  '{@hố đen} [OBJ:$] [ACT:paste_in -> $]',
  '@during [CAM:zoom_in -> $.event_horizon | zoom=1.44] [SFX:camera_glide_subtle]\n> {@chân trời} [ACT:circle_highlight -> $.event_horizon]\n> [CAM:reset]'])
]

def save(path,obj):
    path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')

def generate(root,seed):
    source=root/'episodes/00-ep00-test'
    md=(source/'episode_script.md').read_text()
    regions=json.loads((source/'regions.json').read_text())
    words=json.loads((source/'word_timestamps.json').read_text())
    lines=re.findall(r'^\*\*VO:\*\* "(.*)"',md,re.M)
    spans=[0]
    for line in lines:
        spans.append(spans[-1]+sum(any(c.isalnum() for c in w) for w in line.split()))
    if spans[-1]!=len(words):raise ValueError('Studio transcript changed')
    rng=random.Random(seed)
    jobs=[]
    with wave.open(str(root/'public/episodes/00-ep00-test/audio/vo_showcase_master.wav')) as voice:
        if voice.getframerate()!=48000:raise ValueError('Voice rate')
        for slug,i,obj,title,commands in rng.sample(SCENES,len(SCENES)):
            eid='demo-'+slug
            ep=root/'episodes'/eid
            media=root/'public/episodes'/eid
            ep.mkdir();media.mkdir()
            part=words[spans[i]:spans[i+len(commands)]]
            start=round((part[0]['start_s']-.12)*48000)
            last=part[-1]
            end=round((last['start_s']+last['dur_s']+.13)*48000)
            frames=(end-start+799)//800+96
            voice.setpos(start)
            audio=voice.readframes(end-start)
            with wave.open(str(media/'vo.wav'),'wb') as dst:
                dst.setparams(voice.getparams())
                dst.writeframes(audio.ljust(frames*800*voice.getsampwidth()*voice.getnchannels(),b'\0'))
            save(ep/'word_timestamps.json',[dict(w,start_s=round(w['start_s']-start/48000,6)) for w in part])
            save(ep/'regions.json',{obj:regions.get(obj,{})})
            row=next(s for s in md.splitlines() if s.startswith('| `'+obj+'`'))
            if slug=='latency':
                src='/episodes/00-ep00-test/data/visual_processing_chart.json'
                chart=json.loads((root/'public'/src[1:]).read_text())
                chart['title']='Độ trễ'
                save(media/'bars.json',chart)
                row=row.replace(src,'/episodes/'+eid+'/bars.json')
            body=['---','episode_id: '+eid,'title: '+title,'voiceover_file: /episodes/'+eid+'/vo.wav',
                  'target_duration_sec: '+str(frames/60),'target_lufs: -14','status: DRAFT','---',
                  '## ASSETS MANIFEST','| ID | Type | Source | Regions |','|---|---|---|---|',row,'','## SCENE 01']
            if slug=='latency':body.insert(2,'staging: chart_leap')
            for j,cmd in enumerate(commands):
                body.extend(['**VO:** "'+lines[i+j]+'"','> '+cmd.replace('$',obj)])
            (ep/'episode_script.md').write_text('\n'.join(body)+'\n')
            jobs.append(dict(id=eid,pipeline='remotion',mode='preview',title=title))
    return jobs

def shorts(root,seed):
    """Two independent Director episodes plus four distinct Motion families."""
    rng=random.Random(seed)
    jobs=[]
    for eid,title,source,a,b,layout,focus,params in [
        ('pairs','Từ 23 người đến bao nhiêu cặp?', '02-ep01-long',159,181,'network','Mỗi đoạn nối là một cặp khác nhau.',dict(count=23)),
        ('planet','Một vòng quanh Mặt Trời','00-ep00-test',None,None,'orbit','Minh họa quỹ đạo và vệ tinh, không theo tỉ lệ.',dict(period=rng.choice([3,4,5])))]:
        ep=root/'episodes'/('demo-'+eid)
        ep.mkdir()
        src=root/'episodes'/source
        if a is None:
            audio=root/'public/episodes'/source/'audio/vo_showcase_master.wav'
            words=[w for w in json.loads((src/'word_timestamps.json').read_text()) if 45<=w['start_s']<48.1]
        else:
            audio=src/'vo.wav'
            words=json.loads((src/'words.json').read_text())[a:b]
        start=round((words[0]['start_s']-.1)*48000)
        stop=round((words[-1]['start_s']+words[-1]['dur_s']+.1)*48000)
        seconds=(stop-start+72000)//48000
        with wave.open(str(audio)) as voice,wave.open(str(ep/'vo.wav'),'wb') as dst:
            voice.setpos(start)
            dst.setparams(voice.getparams())
            dst.writeframes(voice.readframes(stop-start).ljust(seconds*48000*voice.getsampwidth()*voice.getnchannels(),b'\0'))
        save(ep/'words.json',[dict(w,start_s=round(w['start_s']-start/48000,6)) for w in words])
        shots=[dict(at=0,title=title,role='Giải thích',layout=layout,focus=focus,poster=seconds-.6,anchor=0,**params)]
        if eid=='pairs':
            at=round((words[13]['start_s']-start/48000)*60)/60
            shots[0]['poster']=at-.4
            shots.append(dict(at=at,title='Đếm đúng một lần',layout='room',value='253 cặp',focus='23 × 22 ÷ 2 = 253',role='Đáp án',poster=seconds-.4,anchor=16))
        save(ep/'story.json',dict(id=ep.name,title=title,duration=seconds,fps=60,chapters=[dict(at=s['at'],title=s['title']) for s in shots],shots=shots))
        jobs.append(dict(id=ep.name,title=title,pipeline='director'))
    for family,formats in [([4,8,12],['9:16']),([1,7,10],['4:5']),([5,6],[]),([2,9,11],['1:1'])]:
        scene=rng.choice(family)
        jobs.append(dict(id='motion-%02d'%scene,scene=scene,pipeline='motion',formats=formats,settings=dict(
            entry=rng.randrange(-18,19),zoom=rng.choice([93,97,100]),mirror=bool(rng.getrandbits(1)))))
    rng.shuffle(jobs)
    return jobs
