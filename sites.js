// Everything the visitors left behind, drawn in straight lines and cold light so it never looks grown: crystals, wreckage, the watcher, and the sea map.
import {AREAS,MAP} from './areas.js';
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const LIT=['#0b2c3a','#17708c','#39c4e8','#a8f2ff','#ffffff'],DIM=['#0c1216','#1f2c32','#35454c','#52666d','#7c9096'];
// one faceted shard: a bright face, a dark face, a hard ridge
const shard=(g,x,y,h,w,lean,P)=>{for(let i=0;i<h;i++){const t=i/h,q=Math.max(0,Math.round(w*(t>.68?(1-t)/.32:.8+.2*t/.68))),X=Math.round(x+lean*i),Y=y-i;g.fillStyle='#05080c';g.fillRect(X-q-1,Y,q*2+3,1);g.fillStyle=P[2];g.fillRect(X-q,Y,q+1,1);g.fillStyle=P[1];g.fillRect(X+1,Y,q,1);g.fillStyle=P[3];g.fillRect(X-q,Y,Math.max(1,q>>1),1);g.fillStyle=t>.68?P[4]:P[3];g.fillRect(X,Y,1,1);if((i+(x|0))%17===5&&q>2){g.fillStyle=P[0];g.fillRect(X+1,Y,q,1)}}};
const cluster=(P,k)=>{const[c,g]=cnv(Math.round(96*k),Math.round(84*k)),x=48*k,y=83*k;for(const[d,h,w,l]of[[-19,34,5,-.34],[20,30,5,.38],[-9,54,7,-.13],[11,46,6,.17],[0,72,9,.02],[-27,17,3,-.55],[28,15,3,.6]])shard(g,x+d*k,y,Math.round(h*k),w*k,l,P);return c};
export const CRY={lit:cluster(LIT,1),dim:cluster(DIM,1),bigLit:cluster(LIT,1.9),bigDim:cluster(DIM,1.9)};
export const GLOW=[.75,.9,1.05].map(k=>{const[c,g]=cnv(200,200);for(let y=0;y<200;y++)for(let x=0;x<200;x++){const d=Math.hypot(x-100,y-100)/(92*k),b=((x&1)*2+(y&1)*3+((x>>1)&1)+((y>>1)&1)*.5)%4/4;if(1-d>.12+b*.95){g.fillStyle=d<.3?'#2c8ea6':'#165468';g.fillRect(x,y,1,1)}}return c});
// wreckage: hull ribs, a tilted plate with lit seams, a broken ring. n picks the arrangement
export const wreck=n=>{const[c,g]=cnv(230,120),M=['#0b0d14','#20242f','#363c4c','#565f74','#828ca2'];
 const dot=(x,y,k,s=1)=>{g.fillStyle=M[k];g.fillRect(Math.round(x),Math.round(y),s,s)},plate=(x,y,w,h,a)=>{const C=Math.cos(a),D=Math.sin(a);for(let v=0;v<h;v+=.7)for(let u=0;u<w;u+=.7){const e=u<2||v<2?4:u>w-3||v>h-3?1:u%24<1.2||v%15<1.2?1:(Math.floor(u/24)+Math.floor(v/15))%3===0?2:3;dot(x+u*C-v*D,y+u*D+v*C,e)}for(let u=8;u<w-6;u+=12){g.fillStyle='#39c4e8';g.fillRect(Math.round(x+u*C-7*D),Math.round(y+u*D+7*C),3,2)}},
 arc=(x,y,r,a0,a1,t)=>{for(let a=a0;a<a1;a+=.5/r)for(let k=0;k<t;k++)dot(x+Math.cos(a)*(r-k),y-Math.sin(a)*(r-k),k===0?4:k<t-2?3:1)};
 if(n%3===0){for(let i=0;i<4;i++)arc(44+i*34,120,78-i*9,.25,2.2-i*.12,7);plate(120,92,96,34,-.32)}
 else if(n%3===1){plate(22,58,120,30,.38);arc(176,112,46,.1,3.0,8);arc(176,112,30,.5,2.4,4)}
 else{arc(108,116,96,.12,1.32,9);arc(108,116,96,1.62,2.9,9);plate(64,104,82,26,-.16)}
 return c};
export const watcherArt=(()=>{const[c,g]=cnv(92,22);for(let y=0;y<22;y++){const q=y<8?20+y*3.2:46-(y-8)*2.6;g.fillStyle=y<1?'#2a4a50':'#07141a';g.fillRect(Math.round(46-q),y,Math.round(q*2),1)}return c})();
/* ---------- the sea map: a chart of the bed seen from above ---------- */
export function seaMap({Layer,noise,hash,bay,boulder,C,hex}){const L=new Layer(MAP.w,MAP.h,0,0,false),W=C.water,R=C.rock,ramps=AREAS.map(a=>a.map.map(hex)),pick=(P,v,x,y)=>P[Math.floor(clamp(v+(bay(x,y)-.5)*.9,0,P.length-1))];
 for(let y=0;y<MAP.h;y++)for(let x=0;x<MAP.w;x++){const n=noise(x*.018,y*.022)*.6+noise(x*.05+9,y*.06)*.28+noise(x*.16,y*.18)*.12,e=Math.max(Math.abs(x-MAP.x)/(MAP.w/2),Math.abs(y-MAP.y)/(MAP.h/2)),land=clamp((e+(n-.5)*.75-.8)/.2);let c;
  if(land>.25)c=pick(R,.4+land*2.6+(n-.5)*4,x,y);else{let v=.5+n*5.4-land*4;if(Math.abs((n*9)%1-.5)<.035)v-=1.1;c=pick(W.slice(0,6),v,x,y)}
  AREAS.forEach((a,i)=>{const r=a.boss?50:39,d=Math.hypot(x-a.mx,(y-a.my)*1.08);if(d>r*1.5)return;const q=d/r+(noise(x*.09+i*7,y*.09)-.5)*.55;if(q<1)c=a.boss&&q>.72?pick(R,1.2+(1-Math.abs(q-.86)*7)*3,x,y):pick(ramps[i],(1-q)*2.4+(noise(x*.2,y*.22)-.4)*2.4,x,y)});
  L.set(x,y,c)}
 // a few landmarks so each site reads at a glance
 const at=(i,f)=>{const a=AREAS[i];f(Math.round(a.mx),Math.round(a.my))},px=(x,y,h,w=1,t=1)=>{const c=hex(h);for(let i=0;i<w;i++)for(let j=0;j<t;j++)L.set(x+i,y+j,c)};
 at(0,(x,y)=>{for(const[u,v,r]of[[-24,6,8],[-14,17,6],[21,12,9],[26,-6,6],[-22,-12,6]])boulder(L,x+u,y+v,r,r*.8,C.alga,{})});
 at(1,(x,y)=>{for(let i=0;i<13;i++){const u=x-31+i*5,h=9+(i*7)%9,b=y+17+(i*5)%9-(i>4&&i<9?-6:0);px(u,b-h,'#1c1018',3,h);px(u+1,b-h,'#d8a078',1,h);px(u-1,b-h-3,'#d8a078',5,2);px(u,b-h-5,'#a85e50',3,2)}});
 at(2,(x,y)=>{for(const[u,v,r]of[[-22,10,10],[20,14,9],[24,-10,7],[-20,-14,7]]){boulder(L,x+u,y+v,r,r,C.mid,{});px(x+u-2,y+v-r+1,'#fff0b0',4,2);px(x+u-1,y+v-r+3,'#f0701c',2,r)}});
 at(3,(x,y)=>{for(const[u,v,r]of[[-24,8,9],[22,10,10],[-8,22,7],[24,-12,7]]){boulder(L,x+u,y+v,r+3,r,C.rock,{});for(let j=0;j<r;j++)px(x+u-r/2+j/4|0,y+v+r*.5-j|0,'#05070d',Math.max(1,r-j>>0),1)}});
 at(4,(x,y)=>{for(const[u,v]of[[-26,4],[-15,18],[20,16],[27,-2],[-20,-15],[17,-18]]){px(x+u-3,y+v,'#8a5a7a',7,3);px(x+u-2,y+v-2,'#b98aa4',5,2);for(const k of[-2,0,2])px(x+u+k,y+v+3,'#50305a',1,5)}});
 at(5,(x,y)=>{for(let i=-30;i<31;i++){const w=8*(1-(i/31)**2);for(let j=-w;j<w;j++)L.set(x+i,y+19+j+i*.25,hex(j<-w+2?'#7a6ca0':'#040308'))}});
 for(let i=0;i<16;i++){const x=hash(i,41)*MAP.w,y=hash(i,42)*MAP.h,e=Math.max(Math.abs(x-MAP.x)/(MAP.w/2),Math.abs(y-MAP.y)/(MAP.h/2));if(e<.86)continue;let X=x,Y=y;for(let k=0;k<26;k++){X+=hash(i,k)*3-1.2;Y+=hash(k,i)*2.6-1.1;px(X|0,Y|0,k%5<2?'#f0701c':'#b8330f',2,1)}}
 return L.canvas()}
