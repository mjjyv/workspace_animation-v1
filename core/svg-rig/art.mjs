const I='#213242',T='#178379',R='#e36548',P='#f8f9fa',W='#fffefa',L='#dcedea',B='#b5d6d1',G='#dbe2e4',D='#799395';
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(x,y,content,s=1,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${content}</g>`;
const path=(d,fill='none',stroke=I,width=5,attr='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${attr}/>`;
const line=(x,y,X,Y,c=I,w=5,attr='')=>path('M'+x+' '+y+'L'+X+' '+Y,'none',c,w,attr);
const rect=(x,y,w,h,r=0,fill=W,c=I,sw=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`;
const el=(x,y,rx,ry,fill=W,c=I,sw=5,attr='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${c}" stroke-width="${sw}" ${attr}/>`;
const dot=(x,y,r,f=I,c='none',sw=4)=>el(x,y,r,r,f,c,sw);
const txt=(x,y,v,z=34,c=I,weight=900)=>`<text x="${x}" y="${y}" font-size="${z}" fill="${c}" text-anchor="middle" font-weight="${weight}">${v}</text>`;
const dash='stroke-dasharray="10 14"';
const ground=(x,y,w)=>line(x,y,x+w,y,I,5)+line(x+24,y+16,x+90,y+16,D,4)+line(x+w-140,y+16,x+w-66,y+16,D,4);
const star=(x,y,s=1,c=R)=>group(x,y,path('M0 -22Q2 0 18 0Q0 2 0 22Q-2 0 -18 0Q0 -2 0 -22Z',c,c,2),s);
const steam=(x,y)=>group(x,y,rep(3,i=>path(`M${i*30} 0 q22 -26 0 -51t0 -55`,'none',D,5)));
const leaf=(x,y,s,a,c=T)=>group(x,y,path('M0 0Q-65 -47 -15 -120 Q44 -78 0 0Z',c,I,4)+path('M0 0L-11 -85','none',W,3),s,a);
const cloud=(x,y,s=1)=>group(x,y,path('M-84 0Q-85 -28 -56 -29Q-49 -80 -6 -69Q19 -67 27 -39Q67 -50 70 -15Q88 -14 92 0Z',W,D,4),s);
function book(x,y,w,h,c,angle=0){return group(x,y,rect(0,0,w,h,6,c)+rect(12,6,w-12,h-12,3,W,I,3)+line(25,h/2,w-15,h/2,D,2),1,angle)}
export {I,T,R,P,W,L,B,G,D,rep,group,path,line,rect,el,dot,txt,dash,ground,star,steam,leaf,cloud,book};
export const mix=(a,b,u)=>a+(b-a)*u;
export const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
export function smooth(a,b,t){
 const u=a===b?Number(t>=a):clamp((t-a)/(b-a));
 return u*u*(3-2*u);
}
export const fade=(opacity,art)=>opacity<=0?'':opacity>=1?art:`<g opacity="${opacity}">${art}</g>`;
