import {readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {headArt} from '../../core/fallow/head.ts';

const args = process.argv.slice(2);
let episode = '02-ep01-long';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--episode' && args[i + 1]) episode = args[++i];
  else if (args[i].startsWith('--episode=')) episode = args[i].slice('--episode='.length);
  else if (!args[i].startsWith('-')) episode = args[i];
  else throw new Error('Tham số không hợp lệ: ' + args[i]);
}

const json = file => JSON.parse(readFileSync(file, 'utf8'));
const story = json(`episodes/${episode}/story.json`);
const out = `out/episodes/${episode}`;
mkdirSync(out, {recursive:true});
for (const rows of [story.chapters,story.shots]) {
  if (!rows?.length || rows[0].at !== 0 ||
      rows.some(({at,title},i) => !Number.isFinite(at) || !title || at >= story.duration || (i && at <= rows[i-1].at))) {
    throw new Error('Các mốc cảnh và chương phải bắt đầu ở 0 và tăng dần trong thời lượng phim.');
  }
}
if (episode === '02-ep01-long') {
  // The first two lines are identical. The short version cuts straight to the answer.
  const answerAt = path => json(path).find(w => w.text === 'Đáp').start_s;
  story.sync = {short:answerAt('episodes/01-ep01-short/word_timestamps.json'),long:answerAt('episodes/02-ep01-long/words.json')};
}
const master = out+'/fallow.mp4';
if (existsSync(master)) {
  const temp = mkdtempSync(join(tmpdir(),'fallow-review-'));
  try {
    const jpg = join(temp,'poster.jpg');
    for (const [i,shot] of story.shots.entries()) {
      const end = story.shots[i+1]?.at ?? story.duration;
      const at = shot.poster >= shot.at && shot.poster < end ? shot.poster : (shot.at+end)/2;
      execFileSync('ffmpeg',['-loglevel','error','-nostdin','-y','-ss',String(at),'-threads','2','-i',master,
        '-frames:v','1','-vf','scale=192:108:flags=area','-q:v','3','-threads','1','-f','image2','-update','1',jpg], {stdio:'inherit'});
      shot.thumb = 'data:image/jpeg;base64,'+readFileSync(jpg).toString('base64');
      rmSync(jpg);
    }
  } finally {rmSync(temp,{recursive:true,force:true});}
}
const html = readFileSync('pipelines/director/review.html','utf8')
  .replace('<!-- logo -->', () => headArt(1,0,0,'mime',0.5))
  .replace('/* story */', () => JSON.stringify(story).replaceAll('<','\\u003c'));
writeFileSync(out+'/index.html',html);
console.log('Trang duyệt phim · '+story.shots.length+' cảnh · '+out+'/index.html');
