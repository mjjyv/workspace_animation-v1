// Check the grip from the rig and two independent pixel signals from the H.264 film.
import {writeFileSync} from 'node:fs';
import {renderFrame as legacy} from './frames.mjs';
import {story as pilot} from './timeline.mjs';
import {series} from './series.mjs';
const id=process.argv[3];
const {renderFrame,story}=id?series(id):{renderFrame:legacy,story:pilot};
const w=800,h=450,ratio=w/1200,bytes=Buffer.alloc(w*h*3);
const failures=[];
let frame=0,fill=0,shown=0,fades=0,minInk=10,control=0,minPixels=Infinity;
function near(x,y,test,r=1){
 const a=Math.round(x*ratio),b=Math.round(y*ratio);
 for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
   const n=3*((b+dy)*w+a+dx);
   if(test(bytes[n],bytes[n+1],bytes[n+2]))return true;
 }
 return false;
}
const red=(r,g,b)=>r>145&&r-g>43&&r-b>50;
const ink=(r,g,b)=>r<119&&g<137&&b<147;
function inspect(){
 const svg=renderFrame(frame),time=frame/story.fps;
 // The entire actor dissolves at the end of the network explanation.
 const tip=svg.match(/data-tip="([^"]+)"/);
 const expected=!!id||time<25.75||(time>=29&&time<49.56)||time>=82.65;
 if(expected!==Boolean(tip))failures.push({frame,reason:'Unexpected actor state'});
 if(tip){
   const [x,y,X,Y,s]=tip[1].split(' ').map(Number);
   if(Math.abs(Math.hypot(X-x,Y-y)-s*145)>1e-6)failures.push({frame,reason:'Baton length'});
   if(!id&&time>=49.28&&time<49.56)fades++;
   else{
     shown++;
     let hits=0;
     for(let i=2;i<12;i++){
       const p=i/13;
       if(near(x+p*(X-x),y+p*(Y-y),ink))hits++;
     }
     minInk=Math.min(hits,minInk);
     if(!near(X,Y,red,3)||hits<9)failures.push({frame,reason:'Missing ink or tip',hits});
     if(shown===1){
       // A copy without the tip must fail the same red detector.
       for(let j=-5;j<=5;j++){
         const offset=3*((Math.round(Y*ratio)+j)*w+Math.round(X*ratio)-5);
         bytes.fill(248,offset,offset+33);
       }
       if(!near(X,Y,red,3))control++;
     }
   }
 }
 // Detect a vanished stage, including flashes of paper excluded by blackdetect.
 let pixels=0;
 for(let i=0;i<w*(h-52)*3;i+=12)if(bytes[i+1]<182)pixels++;
 minPixels=Math.min(minPixels,pixels);
 if(pixels<50)failures.push({frame,reason:'Empty stage',pixels});
 frame++;
}
for await(const chunk of process.stdin)for(let i=0;i<chunk.length;){
 const n=Math.min(chunk.length-i,bytes.length-fill);
 chunk.copy(bytes,fill,i,i+n);fill+=n;i+=n;
 if(fill===bytes.length){inspect();fill=0}
}
const status=!fill&&frame===story.duration*story.fps&&control===1&&!failures.length?'PASS':'FAIL';
const result={status,decoded:frame,batonVisible:shown,wholeActorFade:fades,minimumShaftHitsOfTen:minInk,minimumStageSamples:minPixels,erasedTipDetected:control===1,failures};
writeFileSync(process.argv[2],JSON.stringify(result,null,2)+'\n');
console.log(status,shown,'batons,',failures.length,'failures',failures.slice(0,6));
if(status!=='PASS')process.exitCode=1;
