// Decode the actual export at half scale. Test for ink along the shaft and coral at the tip.
import {readFileSync,writeFileSync} from 'node:fs';
import {view} from '../../pipelines/remotion/pose.ts';
const dir=process.argv[2];
const {timeline:t}=JSON.parse(readFileSync(dir+'/props.json','utf8'));
const width=t.width/2,height=t.height/2;
const buffer=Buffer.alloc(width*height*3);
let frame=0,fill=0,minInk=1;
const missing=[];
function sample(p,color,r){
  for(let y=Math.round(p.y)-r;y<=Math.round(p.y)+r;y++){
    for(let x=Math.round(p.x)-r;x<=Math.round(p.x)+r;x++){
      if(x<0||y<0||x>=width||y>=height)continue;
      const offset=(y*width+x)*3;
      if(color(buffer[offset],buffer[offset+1],buffer[offset+2]))return true;
    }
  }
  return false;
}
function check(){
  const v=view(t,frame);
  const screen=p=>({x:(960+v.zoom*(v.feet.x+v.scale*v.dir*p.x-v.cam.x))/2,
                    y:(540+v.zoom*(v.feet.y+v.scale*p.y-v.cam.y))/2});
  const tip=screen(v.tip),hand=screen(v.front.hand);
  const red=sample(tip,(r,g,b)=>r>155&&r-g>52&&r-b>60,3);
  let hits=0;
  for(let j=2;j<12;j++){
    const u=j/13;
    const p={x:hand.x+u*(tip.x-hand.x),y:hand.y+u*(tip.y-hand.y)};
    if(sample(p,(r,g,b)=>r<100&&g<115&&b<130,1))hits++;
  }
  minInk=Math.min(minInk,hits/10);
  if(!red||hits<9)missing.push({frame,red,hits});
  frame++;
}
for await(const chunk of process.stdin){
  for(let i=0;i<chunk.length;){
    const size=Math.min(chunk.length-i,buffer.length-fill);
    chunk.copy(buffer,fill,i,i+size);fill+=size;i+=size;
    if(fill===buffer.length){check();fill=0}
  }
}
const status=frame===t.totalFrames&&!fill&&!missing.length?'PASS':'FAIL';
const report={status,decodedFrames:frame,expectedFrames:t.totalFrames,minimumShaftFraction:minInk,missing};
writeFileSync(dir+'/baton.qa.json',JSON.stringify(report,null,2)+'\n');
console.log(status,frame,'frames, min shaft coverage',minInk,'flagged',missing.length);
if(status!=='PASS')process.exitCode=1;
