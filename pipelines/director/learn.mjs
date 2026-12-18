import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const file='out/episodes/02-ep01-long/reference.json';
const {file:name}=JSON.parse(readFileSync(file));
const rel='local-study/update-01/';
if(!existsSync(rel+name))throw Error('Thiếu MP4 cục bộ của update-01');
const entries=JSON.parse(readFileSync('pipelines/director/learn-01.json'));
const template=readFileSync('pipelines/director/learn.html','utf8');
writeFileSync('out/episodes/02-ep01-long/learn.html',template.replace('SOURCE_URL','../../../'+rel+encodeURIComponent(name)).replace('/* PAIRS */',()=>JSON.stringify(entries).replaceAll('<','\\u003c')));
