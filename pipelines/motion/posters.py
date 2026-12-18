import subprocess as sp,json,os
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[2])
out=Path('out/motion')
folder=out/'posters'
folder.mkdir(exist_ok=True)
posters=[]
for scene in json.loads((out/'catalog.json').read_text()):
    name=scene['slug']
    dest=folder/(name+'.png')
    sp.run(['ffmpeg','-loglevel','error','-nostdin','-y','-ss',str(scene['poster']),'-i',out/'clips'/(name+'.mp4'),'-frames:v','1','-vf','scale=960:540',dest],check=True)
    posters.append(dest)
sp.run(['montage',*posters,'-tile','3x4','-geometry','560x315+5+5','-background','#d6e3e1',out/'overview.png'],check=True)
