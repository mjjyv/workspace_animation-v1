"""Render the 89 s Vietnamese EP01 mix offline, including the last reverb tail."""
from pathlib import Path
import argparse, json, re, subprocess, tempfile, wave

root = Path(__file__).resolve().parents[2]
vo = root / 'episodes/02-ep01-long/vo.wav'
rate, seconds = 48_000, 89
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('output', type=Path)
target = parser.parse_args().output.resolve()
if target == vo.resolve():
    parser.error('Choose an output other than the source voice recording')
target.parent.mkdir(parents=True, exist_ok=True)
pcm = ['-f', 's16le', '-ar', str(rate), '-ac', '2']
# Leave ambience and foley intact during pauses. Only the music bus follows
# speech energy. Padding the VO before splitting keeps the last chord intact.
graph = (
    f'[0:a]apad=whole_len={seconds*rate},atrim=end_sample={seconds*rate},asplit[vo][key];'
    '[1:a][key]sidechaincompress=threshold=0.023:ratio=2.4:attack=16:release=410:'
    'detection=rms:link=average[bed];'
    '[vo][bed][2:a]amix=inputs=3:normalize=0:duration=first,'
    'loudnorm=I=-16.5:TP=-3.4:LRA=9:print_format=json,'
    f'aresample={rate},apad=whole_len={seconds*rate},atrim=end_sample={seconds*rate}[mix]'
)
with tempfile.TemporaryDirectory(prefix='ep01-score-', dir=target.parent) as tmp:
    folder = Path(tmp)
    subprocess.run(['node', root/'pipelines/director/score.mjs', folder], check=True)
    for stem in ['music.pcm', 'foley.pcm']:
        if (folder/stem).stat().st_size != seconds * rate * 4:
            raise ValueError('Wrong stem duration for ' + stem)
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', vo,
                    *pcm, '-i', folder/'music.pcm', *pcm, '-i', folder/'foley.pcm',
                    '-filter_complex', graph, '-map', '[mix]', '-c:a', 'pcm_s16le',
                    folder/'mix.wav'], check=True)
    with wave.open(str(folder/'mix.wav')) as mix:
        if mix.getparams()[:4] != (2, 2, rate, seconds * rate):
            raise ValueError('Wrong WAV format or duration')
    analysis = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-nostats',
                               '-xerror', '-i', folder/'mix.wav', '-af',
                               'loudnorm=print_format=json', '-f', 'null', '-'],
                              check=True, capture_output=True, text=True)
    report = json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}', analysis.stderr)[-1])
    loudness, peak = float(report['input_i']), float(report['input_tp'])
    if not (-17.2 <= loudness <= -15.8 and peak <= -2.5):
        raise ValueError(report)
    (folder/'mix.wav').replace(target)
    print(f'{target} · {seconds} s · {rate} Hz stereo · {loudness} LUFS · {peak} dBTP')
