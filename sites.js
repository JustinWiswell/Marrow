// Everything the visitors left behind, drawn in straight lines and cold light so it never looks grown: crystals, wreckage, the watcher, and the sea map.
import {AREAS,MAP} from './areas.js';
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
// Crystals. Each is one heavy block with smaller chunks broken off around it, cut differently every time: the seed belongs to the save, the number to the area.
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],bay4=(x,y)=>(B4[(y&3)*4+(x&3)]+.5)/16-.5,roll=n=>()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},mix=(a,b,k)=>a+(b-a)*k;
const CUT={lit:['#062230','#0d4256','#17708c','#2aa3c6','#4fcdeb','#8fe8f8','#ccf8ff','#ffffff'],dim:['#0a1014','#182328','#29373d','#3d4e55','#54676f','#6f838b','#90a3aa','#b4c4c9']};
// one six-sided block. u runs across it and v up its length. three faces show, each meeting the point at its own height
const block=(put,r,{x,y,h,w,lean,flat})=>{const s=Math.sin(lean),c=Math.cos(lean),e=[-1,-.5+r()*.45,.12+r()*.5,1].map(q=>q*w),sh=e.map(()=>h*(.56+r()*.26)),ax=(r()-.5)*w*.9,m=(r()-.5)*.9,top=h*.8,crack=Array.from({length:2+Math.floor(r()*3)},()=>[h*(.12+r()*.6),(r()-.5)*1.6,r()]),seam=r()*9,R=Math.ceil(h+w*2);
 for(let py=-R;py<=R*.4;py++)for(let px=-R;px<=R;px++){const v=px*s-py*c,u0=px*c+py*s;if(v<-w*.5||v>h+w)continue;const tp=.84+.16*clamp(v/(h*.5)),u=u0/tp;let f=-1,tip=0,edge=9;
  if(flat){const lid=top+u*m,k=w*.45*Math.min(1,Math.max(0,1-Math.abs(u-w*.12)/w)*1.7);if(Math.abs(u)>w+1.4||v>lid+k+1.4)continue;if(Math.abs(u)>w||v>lid+k){put(x+px,y+py,-1);continue}if(v>lid-k*.2){f=0;tip=2}else{f=u<e[1]?0:u<e[2]?1:2;edge=Math.min(Math.abs(u-e[1]),Math.abs(u-e[2]))}}
  else{const X=e.map((q,i)=>{const t=clamp((v-sh[i])/(h-sh[i]));return mix(q,ax,t)});if(u<X[0]-1.4||u>X[3]+1.4||v>h+1.4)continue;if(u<X[0]||u>X[3]||v>h){put(x+px,y+py,-1);continue}f=u<X[1]?0:u<X[2]?1:2;edge=Math.min(Math.abs(u-X[1]),Math.abs(u-X[2]));const a=[X[0],X[1],X[2]][f],b=[X[1],X[2],X[3]][f],q=(u-a)/(b-a||1);tip=v>mix(sh[f],sh[f+1],q)?1:0}
  // faces catch the light in turn. it is brightest inside and near the point, and dies away into the rock
  let l=tip===2?6.1:[4.5,3.1,1.7][f]+(tip?[1.3,1.9,1.1][f]:0);l+=mix(-1.5,.7,clamp(v/(h*.75)))+.55*Math.sin(v*.16+seam+f*2)+(Math.sin(u*2.1+seam*3+f)*Math.sin(v*.05+u)>.55?.55:0);
  if(edge<.75)l+=1.5;for(const[q,k,z]of crack){const d=v-q-u*k;if(Math.abs(d)<.65&&(f!==(z>.5?0:2)))l+=z>.5?1.7:-1.3;else if(d>0&&d<3&&z>.5)l+=.5}
  put(x+px,y+py,l)}};
const carve=(n,k)=>{const make=P=>{const r=roll(n),W=Math.round(124*k),H=Math.round(84*k),[c,g]=cnv(W,H),im=g.createImageData(W,H),d=im.data,Q=P.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))),put=(x,y,l)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const q=l<0&&l===-1?[5,8,12]:Q[Math.floor(clamp(l+bay4(x,y)*.9,0,7.99))],i=(y*W+x)*4;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255};
  const cx=W/2,y=H-1,side=r()<.5?-1:1,main={x:cx+(r()-.5)*8*k,y,h:(60+r()*13)*k,w:(13+r()*5.5)*k,lean:side*(.02+r()*.2),flat:false},list=[];
  // chunks lean out from the block, and more of them gather on one side than the other
  const N=3+Math.floor(r()*3);for(let i=0;i<N;i++){const o=(i%3===2?-side:side)*(i===1&&r()<.5?-1:1),q=(10+r()*22);list.push({x:cx+o*q*k,y,h:(46-q*.75+r()*12)*k,w:(6+r()*5.5)*k,lean:o*(.18+q*.014+r()*.22),flat:r()<.35,back:r()<.5})}
  for(const b of list.filter(b=>b.back))block(put,r,b);block(put,r,main);for(const b of list.filter(b=>!b.back))block(put,r,{...b,h:b.h*.8});
  for(let i=0,M=3+Math.floor(r()*4);i<M;i++){const o=r()<.5?-1:1;block(put,r,{x:cx+o*(6+r()*36)*k,y,h:(8+r()*11)*k,w:(3.5+r()*3.5)*k,lean:o*r()*.8,flat:r()<.5})}
  g.putImageData(im,0,0);return c};return{lit:make(CUT.lit),dim:make(CUT.dim)}};
let cut={},seed=1,now=0;const at=i=>cut[i]??=carve(seed*131+i*977+7,1),atBig=()=>cut.big??=carve(seed*131+5557,1.9);
// use(i): which area's crystal to draw from here on. plant(n): a new save, so new crystals
export const CRY={use(i){now=i},plant(n){if(n!==seed){seed=n;cut={}}},get lit(){return at(now).lit},get dim(){return at(now).dim},get bigLit(){return atBig().lit},get bigDim(){return atBig().dim}};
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
