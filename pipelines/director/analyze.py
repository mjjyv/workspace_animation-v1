"""Compare local edits and references using the same decode and thresholds."""
import argparse, hashlib, json, re, statistics, subprocess as sp
from pathlib import Path

def analyze(file):
    meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',file]))
    v,a=[next(s for s in meta['streams'] if s['codec_type']==k) for k in ('video','audio')]
    with file.open('rb') as f: digest=hashlib.file_digest(f,'sha256').hexdigest()
    # Use presentation timestamps, including variable-rate sources.
    cmd=['ffmpeg','-nostdin','-v','error','-threads','4','-i',file,'-an','-vf',
         'fps=5,scale=160:90:flags=area,format=gray','-f','rawvideo','-']
    n=160*90
    diffs=[]
    with sp.Popen(cmd,stdout=sp.PIPE) as p:
        prev=p.stdout.read(n)
        while raw:=p.stdout.read(n):
            if len(raw)!=n: raise ValueError('partial frame')
            diffs.append(round(100*sum(abs(x-y)>=26 for x,y in zip(prev,raw))/n,3))
            prev=raw
        if p.wait(): raise RuntimeError(file)
    audio=sp.run(['ffmpeg','-nostdin','-hide_banner','-i',file,'-vn','-af','ebur128=peak=true:framelog=verbose','-f','null','-'],stderr=sp.PIPE,text=True,check=True).stderr.split('Summary:')[-1]
    level=lambda key: float(re.search(key+r':\s+(-?[.0-9]+)',audio)[1])
    def summary(d):
        return {'comparisons':len(d),'median_pct':statistics.median(d),'p90_pct':sorted(d)[int(len(d)*.9)],
                'quiet_pct':round(100*sum(x<.3 for x in d)/len(d),1),
                'big_change_pct':round(100*sum(x>=8 for x in d)/len(d),1)}
    result=dict(file=file.name,sha256=digest,seconds=float(meta['format']['duration']),videoSeconds=float(v['duration']),
                frames=int(v['nb_frames']),size=[v['width'],v['height']],video=v['codec_name'],fps=v['avg_frame_rate'],
                audio=a['codec_name'],sampleRate=int(a['sample_rate']),channels=a['channels'],lufs=level('I'),truePeak=level('Peak'),
                method='5 Hz, 160x90 grayscale, abs(delta) >= 26/255. Quiet < 0.3% changed pixels, big >= 8%. Not a shot counter.',
                full=summary(diffs),opening=summary(diffs[:64]))
    scenes=file.parent/'scenes.md'
    if scenes.exists():
        declared=re.findall(r'scene_id: "([^"]+)"[\s\S]*?time_range: "(\d+):(\d+) - (\d+):(\d+)"',scenes.read_text())
        result['declaredWindows']=[]
        for name,am,asec,bm,bsec in declared:
            start,end=int(am)*60+int(asec),int(bm)*60+int(bsec)
            result['declaredWindows'].append(dict(id=name,start=start,end=end,**summary(diffs[start*5:end*5])))
        result['transcriptAnchors']=len(re.findall(r'^\d+:\d\d ',next(file.parent.glob('*.txt')).read_text(),re.M))
    return result

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('file',type=Path)
    parser.add_argument('report',type=Path)
    opt=parser.parse_args()
    result=analyze(opt.file)
    opt.report.parent.mkdir(exist_ok=True,parents=True)
    opt.report.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(opt.report,result['full'])
