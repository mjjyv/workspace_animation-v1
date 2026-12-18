"""Check chapter boundaries and frame times in the encoded reel, not just source poses."""
from pathlib import Path
import os, subprocess as sp, json, hashlib
os.chdir(Path(__file__).resolve().parents[2])
out=Path('out/motion')
def inspect(path):
    meta=json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries',
        'stream=width,height,r_frame_rate,nb_frames,time_base:packet=pts,data_hash:chapter=start_time,end_time','-show_data_hash','sha256','-of','json',path]))
    stream=meta['streams'][0]
    assert stream['r_frame_rate']=='60/1' and stream['time_base']=='1/60000'
    pts=sorted(p['pts'] for p in meta['packets'])
    assert pts==list(range(0,1000*len(pts),1000))
    return [p['data_hash'] for p in meta['packets']],meta.get('chapters',[])
master,chapters=inspect(out/'12-scenes.mp4')
assert len(master)==4320 and len(chapters)==12
files=sorted((out/'clips').glob('*.mp4'))
assert len(files)==12
for i,path in enumerate(files):
    assert float(chapters[i]['start_time'])==i*6 and float(chapters[i]['end_time'])==(i+1)*6
    hashes,_=inspect(path)
    assert len(hashes)==360
    # The concat demuxer can add in-band parameter sets to IDR frames.
    assert sum(x==y for x,y in zip(hashes,master[360*i:360*(i+1)]))>=354
poses=json.loads(sp.check_output(['node','--input-type=module','-e',"""
import {inspect} from './pipelines/motion/inspect.mjs';
import {catalog} from './pipelines/motion/stage.mjs';
console.log(JSON.stringify(catalog.map(({id})=>inspect(id))));
"""]))
data={'status':'PASS','fps':60,'frames':len(master),'chapters':len(chapters),'frameIntervalMs':1000/60,
     'sha256':hashlib.sha256((out/'12-scenes.mp4').read_bytes()).hexdigest(),
     'units':'1200x675 before camera. Each pair gives maximum distance per frame and frame index.',
     'joints':['head','hip','hand','backHand','leftFoot','rightFoot','elbow','backElbow'],'poses':poses}
(out/'motion.qa.json').write_text(json.dumps(data,indent=2)+'\n')
print('Verified 4,320 frame timestamps, all 12 clips and chapters.')
