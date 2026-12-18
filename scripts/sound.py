"""Deterministic 48kHz Foley, following v1 sound_forge's offline bank design."""
import json, math, random, wave, array
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sr=48000
def save(name, values):
    p=root/'public'/name.lstrip('/')
    p.parent.mkdir(exist_ok=True,parents=True)
    with wave.open(str(p),'wb') as f:
        f.setparams((1,2,sr,0,'NONE','PCM'))
        f.writeframes(array.array('h',(round(32760*max(-1,min(1,v))) for v in values)).tobytes())
def tone(f,t):return math.sin(2*math.pi*f*t)
def foley(key,sec,f,seed):
    rng=random.Random(seed)
    lp=0
    n=round(sr*sec)
    for i in range(n):
        t=i/sr
        x=i/n
        lp+=min(1,f*6/sr)*(rng.uniform(-1,1)-lp)
        if key in ['step_soft','text_pop','think_pop']:
            y=(.58*tone(f*(1-.11*x),t)+.19*tone(f*1.85,t)+.3*lp)*math.exp(-6*x)
        elif key=='switch_click_warm':
            y=(.62*tone(f*(1-.2*x),t)+.24*tone(f*2.4,t)*math.exp(-22*x)+.18*lp)*math.exp(-10*x)
        elif key=='tape_pause_soft':
            y=(.68*tone(f*(1-.3*x),t)+.22*tone(f*2.1,t)*math.exp(-18*x)+.22*lp)*math.exp(-9*x)
        elif key=='bubble_pop_warm':
            y=(.65*tone(f*(1+.9*x),t)+.2*tone(f*1.5,t)+.12*lp)*math.exp(-8*x)
        else:
            y=lp*math.sin(math.pi*x)**.75*(.69+.23*tone(6,t)+.08*tone(29,t))
            if key.startswith('marker'): y+=.055*tone(405+19*tone(3,t),t)
            if key=='paper_stick':y+=.46*tone(210,t)*math.exp(-35*t)
            if key=='heavy_drag':y+=.08*tone(95,t)*math.sin(math.pi*x)
            if key=='card_slide_soft':y+=.12*tone(260,t)*math.sin(math.pi*x)*math.exp(-8*x)
        yield y*min(1,t/.003)*min(1,(sec-t)/.026)**2
bank=json.loads((root/'specs/registries/sfx_registry.json').read_text())['sfx']
for idx,(key,duration,hz) in enumerate([
 ('paper_stick',.32,3150),('paper_slide',.54,2200),('marker_circle',.7,1800),
 ('marker_underline',.5,2350),('text_pop',.16,520),('step_soft',.12,170),
 ('heavy_drag',.95,880),('think_pop',.19,700),('sweep_whoosh_soft',.45,1200),
 ('camera_glide_subtle',.8,650),('card_slide_soft',.45,2600),
 ('switch_click_warm',.14,440),('tape_pause_soft',.18,160),('bubble_pop_warm',.17,320)]):
    save(bank['SFX:'+key]['file'],foley(key,duration,hz,idx+22))
def music():
    for i in range(8*sr):
        t=i/sr
        k=int(t*2)
        dt=t-k/2
        f=[293.66,440,554.37,659.25,493.88,440,369.99,440,246.94,369.99,440,554.37,329.63,440,493.88,369.99][k]
        yield min(1,dt/.012,(.5-dt)/.06)*math.exp(-5*dt)*(.35*tone(f,dt)+.09*tone(f*2,dt)+.15*tone(f/2,dt))
def cozy_minimal():
    notes=[261.63,329.63,392.00,493.88,220.00,329.63,392.00,440.00,
           174.61,261.63,329.63,392.00,196.00,293.66,392.00,440.00]
    bass=[130.81,130.81,110.00,110.00,87.31,87.31,98.00,98.00]
    for i in range(8*sr):
        t=i/sr
        k=int(t*2)
        dt=t-k/2
        f=notes[k]
        b=bass[int(t)]
        bt=t-int(t)
        pluck=min(1,dt/.015,(.5-dt)/.08)*math.exp(-4.2*dt)*(.28*tone(f,dt)+.06*tone(f*2,dt))
        pad=min(1,bt/.04,(1.0-bt)/.12)*math.exp(-1.8*bt)*(.16*tone(b,bt)+.08*tone(b*2,bt))
        yield pluck+pad
save('assets/bgm/soft.wav',music())
save('assets/bgm/cozy_minimal_01.wav',cozy_minimal())
