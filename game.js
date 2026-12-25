// Marrow, level 1: Sunlit Reef
import {T,PI,lerp,clamp,rnd,paint,grower,FOES,meatModel,marrowModel,time,beat} from './models.js';
import {PARTS,STAGES,look} from './evolve.js';
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)},hyp=Math.hypot;

const SIZES=[{eat:0,s:.47,hp:26},{eat:40,s:.51,hp:32},{eat:100,s:.52,hp:38}];

/* ---------- the level ---------- */
const TOP=7,PIT=[112,122],ARENA=[234,264],NESTS=[4,73,148,224];
const floor=x=>{const flat=smooth(228,234,x),pit=smooth(PIT[0],PIT[0]+3,x)*(1-smooth(PIT[1]-3,PIT[1],x));return(.3*Math.sin(x*.35)+.25*Math.sin(x*.13+1)+.6*smooth(20,26,x)*(1-smooth(30,37,x))+.9*smooth(168,174,x)*(1-smooth(178,186,x)))*(1-flat)-6.4*pit};
const roof=x=>9.4-4.4*smooth(77,83,x)*(1-smooth(138,144,x))+.45*Math.sin(x*.55)+.9*smooth(108,113,x)*(1-smooth(121,126,x));
const CURRENTS=[{x0:PIT[0]+2.2,x1:PIT[1]-2.2,y0:-7,y1:1.6,fx:0,fy:7.5},{x0:88,x1:104,y0:2.6,y1:5.4,fx:3,fy:0},{x0:156,x1:170,y0:3.6,y1:7,fx:3.4,fy:0},{x0:192,x1:212,y0:0,y1:3.2,fx:-2.6,fy:0}];
const SPAWN=[];const add=(k,...xs)=>xs.forEach(([x,y])=>SPAWN.push({k,x,y}));
add('shrimp',[11,2.2],[14,3.4],[19,1.6],[24,4],[33,2.4],[39,4.6],[45,1.8],[52,3.2],[66,4.4],[80,2],[86,1.4],[101,1.6],[127,2.6],[140,2],[153,3],[164,2.2],[176,4.8],[199,4.8],[216,3]);
add('crawler',[17],[29],[42],[56],[82],[94],[106],[129],[160],[181],[203]);add('rival',[27,3.4],[38,3],[48,4.4],[57,2.6],[91,2.2],[125,3],[157,4],[168,3.4],[189,2],[206,4],[214,4.6]);
add('jelly',[84,3.4],[90,2.6],[97,3.6],[103,2.8],[110,3.6],[128,3.4],[137,3],[172,4],[193,4.4],[209,3]);add('gold',[63,3.4]);add('elder',[134]);add('hunter',[185,4]);
const FOE={shrimp:{hp:3,r:.46,s:.48,loot:5},crawler:{hp:5,r:.55,s:.62,loot:5,shell:1,hit:4},elder:{hp:14,r:.85,s:1.05,loot:15,shell:1,hit:6,elite:1},jelly:{hp:5,r:.52,s:.6,loot:5,hit:5},rival:{hp:8,r:.56,s:.48,loot:5,hit:5,v:8},gold:{hp:22,r:.82,s:.68,loot:15,hit:7,v:9.5,elite:1},hunter:{hp:44,r:1.05,s:1.05,loot:25,hit:11,v:11,elite:1}};

/* ---------- pixel renderer: 32 screen pixels to one world unit, never scaled or rotated after the fact ---------- */
const U=32,hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),bay=(x,y)=>BAY[(y&3)*4+(x&3)];
const hash=(x,y)=>{let n=(x*374761393+y*668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v);return lerp(lerp(hash(i,j),hash(i+1,j),s),lerp(hash(i,j+1),hash(i+1,j+1),s),t)};
const RAMP={water:['#050a10','#08131b','#0b1d25','#10292e','#173634','#234338','#36503a','#51603c','#74713f'],far:['#0c1a20','#11252b','#193438','#254446'],mid:['#060d12','#0c181d','#142528','#1f3533','#30483d','#475c44'],rock:['#080708','#17110f','#2a1f1a','#443326','#664d34','#8d6f47','#b8965f'],alga:['#141a0e','#27331a','#434f20','#6b752e','#97994a'],ember:['#2a0808','#6b160c','#b8330f','#f0701c','#ffc050','#fff0b0'],nest:['#1c120c','#3f2c1c','#6b4d2e','#987347','#c4a06a','#ead0a0'],pillar:['#12080c','#2e141a','#552630','#813c3e','#a95e4e','#cf8e68'],air:['#1a120e','#2c1b12','#432818','#5e3a1e','#7d5528']};
const C={};for(const k in RAMP)C[k]=RAMP[k].map(hex);
const WW=1024; // backdrop layers repeat every 1024 pixels
class Layer{constructor(w,h,ox=0,oy=0,loop=true){Object.assign(this,{w,h,ox,oy,loop,d:new ImageData(w,h)})}
 set(x,y,c){x=(x|0)-this.ox;y=(y|0)-this.oy;if(this.loop)x=(x%this.w+this.w)%this.w;else if(x<0||x>=this.w)return;if(y<0||y>=this.h)return;const i=(y*this.w+x)*4,d=this.d.data;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
 canvas(){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;c.getContext('2d').putImageData(this.d,0,0);this.d=null;return c}}
// a lit, noisy boulder in a fixed ramp with ordered dither and a hard dark edge; algae settles on its top
function boulder(L,cx,cy,rx,ry,ramp,o={}){cx=Math.round(cx);cy=Math.round(cy);const sd=(cx*13+cy*7)|0,m=1.25;let x0=Math.floor(-rx*m),x1=Math.ceil(rx*m);if(!L.loop){x0=Math.max(x0,L.ox-cx);x1=Math.min(x1,L.ox+L.w-cx);if(x0>x1)return}
 for(let y=Math.floor(-ry*m);y<=ry*m;y++)for(let x=x0;x<=x1;x++){const px=cx+x,py=cy+y,u=x/rx,v=y/ry,w=1+.34*(noise((x+sd)*.09,(y+sd)*.09)-.5)+.16*(noise((x-sd)*.25,(y+sd)*.25)-.5),q=(u*u+v*v)/(w*w);if(q>1)continue;
  const n=noise((px+sd)*.16,(py-sd)*.2)-.5,n2=noise(px*.5,py*.5)-.5;let l=.2+(-u*.42-v*.66)*.62+Math.sqrt(1-q)*.22+n*.42+n2*.2-(o.dark||0);if(Math.abs(noise((px+sd)*.07,(py+sd*2)*.11)-.5)<.025)l-=.3;if(q>.86&&(v>-.2||q>.94))l=-.1;
  let R=ramp;if(o.alga&&v<-.28-.35*noise(px*.13,sd)&&q<.95){R=C.alga;l+=.1}L.set(px,py,R[Math.floor(clamp(l*(R.length-1)+(bay(px,py)-.5)*.9+.4,0,R.length-1))])}}
const bed=px=>Math.round(-floor(px/U)*U),lid=px=>Math.round(-roof(px/U)*U);
/* the whole level's rock, as one list that any chunk can paint its share of */
const COLS=[240,246,253,259],clearOf=(x,r)=>NESTS.every(n=>Math.abs(n-x)>r)&&(x<PIT[0]-1||x>PIT[1]+1)&&COLS.every(c=>Math.abs(c-x)>1.2);
const ROCKS=[],DOMES=[],lilies=[],cracks=[];
{let k=0;const h=()=>hash(k++,77);const walk=(x0,x1,f,step,fn)=>{let x=x0,y=f(x),acc=0;while(x<x1){const nx=x+2,ny=f(nx);acc+=hyp(2,ny-y);if(acc>=step*(.8+h()*.4)){acc=0;const l=hyp(4,f(nx+2)-f(nx-2))||1;fn(nx,ny,(f(nx+2)-f(nx-2))/l,4/l)}x=nx;y=ny}};
 for(let row=0;row<4;row++)walk(-540,9150,bed,29,(x,y,s,c)=>{const r=11+h()*(12+row*3),d=6+row*13;ROCKS.push([x-s*d,y+c*d,r,r*.62,'rock',{dark:.03+row*.055,alga:row<2&&c>.8&&h()<.6}])});
 for(let row=2;row>=0;row--)walk(74*U,147*U,lid,30,(x,y,s,c)=>{const r=12+h()*13,d=5+row*14;ROCKS.push([x+s*d,y-c*d,r,r*.66,'rock',{dark:.12+row*.05}])});
 for(let x=9;x<272;x+=5+h()*5)if(clearOf(x,2.4))DOMES.push([x,2+Math.floor(h()*3)]);
 for(let x=-8;x<276;x+=1+h()*2.3){if(!clearOf(x,2.1))continue;const top=(Math.min(roof(x),7)-floor(x))*U,H=Math.min(38+h()*42,top-52);if(H>24)lilies.push({x:Math.round(x*U),h:Math.round(H),p:Math.floor(h()*3),o:x*3})}
 for(let x0=2;x0<272;x0+=6+h()*4){if(x0>PIT[0]-3&&x0<PIT[1]+1)continue;const g={x:x0*U,p:[]};let x=Math.round(x0*U),y=bed(x)+13;for(let i=0;i<62;i++){x++;y+=Math.round((h()-.48)*2.2);const b=bed(x);if(y<b+9)y=b+9;if(y>b+36)y--;g.p.push([x,y,i]);if(h()>.35)g.p.push([x,y+1,i+3]);if(i%13===6){let bx=x,q=y;for(let j=0;j<9;j++){bx+=h()>.5?1:-1;q++;g.p.push([bx,q,i+j])}}}cracks.push(g)}}
function dome(L,cx,r){const by=bed(cx)+5;if(cx+r<L.ox||cx-r>L.ox+L.w)return;for(let y=-r*1.3;y<=0;y++)for(let u=-r;u<=r;u++){const q=(u/r)**2+(y/(r*1.3))**2;if(q>1)continue;const band=Math.floor(Math.sqrt(q)*6.5+noise(u*.2+cx,y*.2)*.8);let l=.42-u/r*.2-y/r*.28+(band%2?.14:-.1)+(hash(u|0,y|0)-.5)*.1;if(q>.9)l=0;const R=band%3===2?C.alga:C.rock,X=Math.round(cx+u),Y=Math.round(by+y);L.set(X,Y,R[Math.floor(clamp(l*(R.length-1)+(bay(X,Y)-.5)*.8,0,R.length-1))])}}
const CW=512,CY=-320,CHH=620,chunks=[],NCH=19;
function paintChunk(i){const ox=i*CW-CW,L=new Layer(CW,CHH,ox,CY,false);
 for(let x=ox;x<ox+CW;x++){const b=bed(x);for(let y=b+4;y<CY+CHH;y++)L.set(x,y,y-b>30?(noise(x*.12,y*.16)>.66?C.rock[1]:C.rock[0]):C.rock[1]);if(x>74*U&&x<147*U){const r=lid(x);for(let y=CY;y<r-3;y++)L.set(x,y,noise(x*.1,y*.13)>.62?C.rock[1]:C.rock[0])}}
 for(const[x,y,rx,ry,k,o]of ROCKS)if(x+rx*1.3>ox&&x-rx*1.3<ox+CW)boulder(L,x,y,rx,ry,C[k],o);
 for(const[x,n]of DOMES)for(let j=0;j<n;j++)dome(L,Math.round(x*U)+(j-(n-1)/2)*21,13+(j%2)*4);
 for(const n of NESTS){const c=n*U;if(c<ox-70||c>ox+CW+70)continue;for(let j=0;j<9;j++){const a=j/8*2-1;boulder(L,c+a*44,bed(c+a*44)+1-Math.round((1-Math.abs(a))*0)+(j%2)*4,10,7.5,C.nest,{})}}
 chunks[i]=L.canvas()}
let H=234,W=506,S=5,sky,far,mid,front,vents=[];
function backdrop(){const LH2=H+70;
 {const L=new Layer(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y/H;let v=6.3*Math.pow(1-k,1.35)+.9;const g=hyp((x-W*.62)/W*1.5,k*1.5);v+=2.1*Math.max(0,1-g*1.6);for(const[a,w]of[[.3,.028],[.46,.05],[.62,.035],[.78,.06],[.92,.03]]){const e=Math.abs(x/W-a+k*.2-.04);if(e<w*(1+k))v+=.95*(1-k)*(1-e/(w*(1+k)))**.5}v+=(noise(x*.02,y*.05)-.5)*.7;L.set(x,y,C.water[Math.floor(clamp(v+(bay(x,y)-.5)*.95,0,8))])}sky=L.canvas()}
 {const L=new Layer(WW,LH2),B=H*.34;for(let x=0;x<WW;x++){const t=x/WW*PI*2;let h=B+16*Math.sin(t*2)+8*Math.sin(t*5+2);for(const[a,b,z]of[[210,120,78],[700,150,100]]){const d=Math.abs(x-a);if(d<b)h=Math.max(h,B+z*Math.pow(1-d/b,1.5)-(d<9?7:0)+3*(hash(x>>2,1)-.5))}const y0=Math.round(H-h);for(let y=y0;y<LH2;y++)L.set(x,y,C.far[Math.floor(clamp(.9+1.6*(noise(x*.05+y*.03,y*.045)-.3)-(y-y0)*.012+(y-y0<2?1:0)+(bay(x,y)-.5)*.9,0,3))])}
  for(const[a,z]of[[210,78],[700,100]]){let x=a,y=H-B-z+6;for(let i=0;i<z*1.05;i++){y+=.9;x+=Math.sin(i*.35+a)*.8+(hash(i,a)-.5)*1.6;L.set(x,y,C.ember[i<6?4:i<22?3:i<z*.6?2:1]);if(i<z*.5)L.set(x+1,y,C.ember[i<10?3:1])}for(let i=-4;i<5;i++)L.set(a+i,H-B-z+7,C.ember[Math.abs(i)<3?4:3])}far=L.canvas()}
 {const L=new Layer(WW,LH2);vents=[];let k=0;const h=()=>hash(k++,31);for(let x=0;x<WW;x++)for(let y=H-22;y<LH2;y++)L.set(x,y,C.mid[noise(x*.1,y*.12)>.6?1:0]);for(let i=0;i<30;i++){const x=(i+h()*.6)*WW/30,r=16+h()*22;boulder(L,x,H-34+h()*18,r,r*.6,C.mid,{dark:.06})}
  for(const[x,n]of[[120,9],[330,6],[560,11],[640,7],[880,9]]){let y=H-48,w=13+n*.6;for(let i=0;i<n;i++){boulder(L,x+Math.sin(i*1.7+x)*3,y,w,9,C.mid,{});y-=8.5;w*=.93}const vx=x+Math.sin((n-1)*1.7+x)*3;for(let i=-3;i<4;i++){L.set(vx+i,y+3,C.ember[3]);L.set(vx+i,y+4,C.ember[2])}vents.push({x:vx,y:y+2})}
  for(const x of[220,430,470,760,800,985])for(let i=0;i<4;i++)boulder(L,x+(i-1.5)*13,H-56-(i%2)*9,10,15,C.mid,{dark:-.03});mid=L.canvas()}
 {const L=new Layer(WW*2,H);for(let i=0;i<9;i++){const x=(i+hash(i,9)*.5)*WW*2/9,r=30+hash(i,4)*32;boulder(L,x,H+13,r,r*.5,[[4,5,8],[5,7,10],[9,12,14],[14,17,17]],{dark:.1})}front=L.canvas()}}
const pillarArt=(()=>{const L=new Layer(80,232,-40,-226,false);for(let i=0;i<13;i++)boulder(L,Math.sin(i*1.9)*5,-2-i*17.5,21+4*Math.sin(i*2.3),13,C.pillar,{alga:i%4===3});return L.canvas()})(),wallArt=(()=>{const L=new Layer(110,280,-55,-262,false);for(let i=0;i<15;i++)boulder(L,Math.sin(i*2.1)*9,-i*18,36,17,C.rock,{dark:.06,alga:i%5===4});return L.canvas()})();
const LP=[['#2a1418','#6b3238','#a85e50','#d8a078'],['#1c1a24','#4a4256','#7d6f80','#b8a8a0'],['#241a0e','#5e4520','#9a7a38','#d4bc70']];
function lily(g,x,y,l,t){const P=LP[l.p],off=i=>Math.round(Math.sin(t*1.1+l.o+i*.035)*i*.13);for(let i=0;i<l.h;i++){const o=x+off(i);g.fillStyle=P[0];g.fillRect(o-1,y-i,4,1);g.fillStyle=i%4===1?P[3]:P[i%4<1?1:2];g.fillRect(o,y-i,2,1)}
 const cx=x+off(l.h),cy=y-l.h;g.fillStyle=P[0];g.fillRect(cx-4,cy-3,10,6);g.fillStyle=P[2];g.fillRect(cx-3,cy-2,8,4);g.fillStyle=P[3];g.fillRect(cx-2,cy-2,3,1);
 for(let a=-4;a<=4;a++){const open=.3+.08*Math.sin(t*1.7+l.o),n=17-Math.abs(a);let px=cx+1+a*.8,py=cy-2,an=a*open;for(let k=0;k<n;k++){px+=Math.sin(an)+Math.sin(t*1.1+l.o+k*.2)*.12;py-=Math.cos(an);if(k>n*.6)an*=1.06;const X=Math.round(px),Y=Math.round(py);g.fillStyle=P[k>n-4?3:a%2?1:2];g.fillRect(X,Y,1,1);if(k%2&&k>3){g.fillStyle=P[1];g.fillRect(X-2,Y,1,1);g.fillRect(X+2,Y,1,1)}}}}

/* ---------- creature sprites: the swappable 3D parts, rendered tiny, then reduced to a fixed palette with a hard outline ---------- */
const PAL=['#4cc0d0','#2a8496','#0a0a0d','#1a1a20','#30313a','#4c5058','#737a7c','#a3a89c','#2a0d0c','#54190f','#8a2d14','#bd4c1c','#e07a34','#f2ab5e','#2b1c12','#4f3620','#7a5732','#a88250','#d2b47c','#f0e2b4','#fff8dc','#141d14','#26361f','#42552a','#6a7a36','#9aa552','#0f2129','#1b3a44','#2c5a60','#4f8580','#86b3a0','#2b1830','#50305a','#83527e','#b98aa4','#e0a01e','#7a1f2c','#b8433f','#c8cec8','#5c666e','#8b969b','#b4bdbe','#d8707a','#e59a8c'];
const gl=new T.WebGLRenderer({alpha:true,antialias:false,preserveDrawingBuffer:true});gl.setClearColor(0,0);gl.outputColorSpace=T.LinearSRGBColorSpace;gl.toneMapping=T.NoToneMapping;gl.setPixelRatio(1);
const world=new T.Scene(),lab=new T.Scene(),cam=new T.OrthographicCamera(0,1,0,-1,-60,60),labCam=new T.OrthographicCamera(0,1,0,-1,-60,60);
const light=s=>{s.add(new T.HemisphereLight('#b4c0c4','#22201f',1.5));const k=new T.DirectionalLight('#f3efe8',3.1);k.position.set(-.45,1,.75);const g=new T.DirectionalLight('#ff7a4a',.22);g.position.set(.3,-1,.3);s.add(k,g)};light(world);light(lab);
const fs=new T.Scene(),fc=new T.Camera(),quad=new T.Mesh(new T.PlaneGeometry(2,2));fs.add(quad);const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const down=new T.ShaderMaterial({vertexShader:vs,uniforms:{t:{value:null},s:{value:new T.Vector2()}},fragmentShader:'varying vec2 v;uniform sampler2D t;uniform vec2 s;void main(){vec4 a=vec4(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec4 c=texture2D(t,v+vec2(i,j)*s);a+=vec4(c.rgb*c.a,c.a);}gl_FragColor=a.a>4.?vec4(a.rgb/a.a,1.):vec4(0.);}'});
const post=new T.ShaderMaterial({vertexShader:vs,uniforms:{t:{value:null},s:{value:new T.Vector2()},p:{value:PAL.map(h=>new T.Vector3(...hex(h).map(v=>v/255)))}},fragmentShader:`varying vec2 v;uniform sampler2D t;uniform vec2 s;uniform vec3 p[${PAL.length}];
void main(){vec4 c=texture2D(t,v);if(c.a<.5){float n=texture2D(t,v+vec2(s.x,0.)).a+texture2D(t,v-vec2(s.x,0.)).a+texture2D(t,v+vec2(0.,s.y)).a+texture2D(t,v-vec2(0.,s.y)).a;gl_FragColor=n>.5?vec4(.03,.028,.035,1.):vec4(0.);return;}
vec3 q=pow(clamp(c.rgb,0.,1.),vec3(1./2.2));q=(q-.5)*1.12+.5;float b=1e9;vec3 o=p[0];for(int i=0;i<${PAL.length};i++){vec3 d=q-p[i];float m=dot(d*d,vec3(.35,.5,.25));if(m<b){b=m;o=p[i];}}gl_FragColor=vec4(o,1.);}`});
let RA,RB;const sprites=(scene,c)=>{gl.setRenderTarget(RA);gl.clear();gl.render(scene,c);down.uniforms.t.value=RA.texture;quad.material=down;gl.setRenderTarget(RB);gl.render(fs,fc);post.uniforms.t.value=RB.texture;quad.material=post;gl.setRenderTarget(null);gl.clear();gl.render(fs,fc)};
const bare=g=>{g.traverse(o=>{if(o.isMesh&&o.material.side===T.BackSide)o.visible=false});return g};
/* ---------- one frame of the reef, back to front ---------- */
const cv=$('#c'),cx=cv.getContext('2d');let cL=0,cT=0;const grid=v=>Math.round(v*U)/U,sx=x=>Math.round(x*U)-cL,syy=y=>Math.round(-y*U)-cT;
function eggs(g,n,on){const c=sx(n),b=bed(n*U)-cT,t=time.value,glow=on?.5+.5*Math.sin(t*3):0;for(let i=0;i<5;i++){const x=c+(i-2)*12,y=b-7-(i%2)*4;for(const[r,h,k]of[[6,8,'#1c120c'],[5,7,on?(glow>.5?'#f0a040':'#c4803a'):'#987347'],[3,5,on?'#ffd890':'#c4a06a']]){g.fillStyle=k;for(let j=-h;j<=h;j++){const w=Math.round(r*Math.sqrt(1-(j/h)**2));g.fillRect(x-w-(r===3?1:0),y+j-(r===3?1:0),w*2+1,1)}}g.fillStyle='#fff0c8';g.fillRect(x-3,y-4,2,2)}}
function drawWorld(){const g=cx,t=time.value,sh=calm?0:view.shake,jx=sh>0?Math.round((rnd()-.5)*7*sh):0,jy=sh>0?Math.round((rnd()-.5)*7*sh):0;cL=Math.round(view.x*U-W/2)+jx;cT=Math.round(-view.y*U-H/2)+jy;const dip=Math.max(0,cT+190-(H-234)*-.5|0);
 g.drawImage(sky,0,0);const tile=(im,k,y)=>{const w=im.width,o=((Math.round(cL*k)%w)+w)%w;for(let x=-o;x<W;x+=w)g.drawImage(im,x,y)};
 const py=k=>-Math.min(66,Math.round(clamp((cT+H-60)*k,0,66)));tile(far,.14,py(.12));drawSchool(g);const my=py(.3);
 for(const v of vents){const x=((v.x-cL*.42)%WW+WW)%WW-(((v.x-cL*.42)%WW+WW)%WW>W+80?WW:0);if(x<-60||x>W+60)continue;for(let i=0;i<24;i++){const k=(i/24+t*.09+v.x*.01)%1,r=2+k*13,X=Math.round(x+Math.sin(k*7+i+t*.4)*k*11+k*k*26),Y=Math.round(v.y+my-k*95),q=Math.max(1,Math.round(r/2));g.fillStyle=k<.07?'#b8330f':k<.13?'#6b160c':i%3?'#0c181d':'#17282b';for(let j=-q;j<=q;j++){if(k>.55&&(Y+j)&1&&Math.abs(j)>q*.3)continue;const w=Math.round(Math.sqrt(q*q-j*j));g.fillRect(X-w,Y+j,w*2+1,1)}}}
 tile(mid,.42,my);
 const top=syy(TOP);if(top>-4){for(let y=0;y<top-1;y++){g.fillStyle=RAMP.air[Math.floor(clamp(4-(top-y)*.09,0,4))];g.fillRect(0,y,W,1)}for(let x=0;x<W;x+=2){const X=x+cL,w=Math.round(Math.sin(X*.05+t*1.4)*1.6+Math.sin(X*.13-t)*1.1);g.fillStyle='#74713f';g.fillRect(x,top+w-1,2,3);g.fillStyle=(X>>1)%5<2?'#d2b47c':'#a88250';g.fillRect(x,top+w-1,2,1)}}
 for(const l of lilies){const x=l.x-cL;if(x>-40&&x<W+40)lily(g,x,bed(l.x)+6-cT,l,t)}
 for(const c of cols){const x=sx(c.x),b=bed(c.x*U)-cT;if(x<-60||x>W+60||c.k<.02)continue;const h=Math.round(226*c.k),j=c.dead&&c.k>.05?Math.round((rnd()-.5)*4):0;g.drawImage(pillarArt,0,0,80,h+4,x-40+j,b-h,80,h+4)}
 walls.forEach(w=>{const x=sx(w.x),b=bed(w.x*U)-cT;if(x>-70&&x<W+70&&w.k>.01){const h=Math.round(262*w.k);g.drawImage(wallArt,0,0,110,h+10,x-55,b-h,110,h+10)}});
 for(let i=Math.floor((cL+CW)/CW);i<=Math.floor((cL+W+CW)/CW);i++)if(chunks[i])g.drawImage(chunks[i],i*CW-CW-cL,CY-cT);
 for(const k of cracks)if(k.x-cL<W+4&&k.x-cL>-80)for(const[x,y,i]of k.p){g.fillStyle=RAMP.ember[Math.floor(2.1+2.4*(.5+.5*Math.sin(i*.22-t*2.4)))];g.fillRect(x-cL,y-cT,1,1)}
 NESTS.forEach((n,i)=>{if(Math.abs(n-view.x)<W/U)eggs(g,n,i===G.nest)});
 for(const s of ST){const c=s.c,up=c.fy!==0,x=sx(up?lerp(c.x0,c.x1,s.v):c.fx>0?lerp(c.x0,c.x1,s.u):lerp(c.x1,c.x0,s.u)),y=syy(up?lerp(c.y0,c.y1,s.u):lerp(c.y0,c.y1,s.v)),n=Math.round(4+14*Math.sin(s.u*PI));g.fillStyle=s.w>.5?'#86b3a0':'#4f8580';up?g.fillRect(x,y,1,n):g.fillRect(x,y,n,1)}
 for(const w of weeds){const x=sx(w.x);if(x<-20||x>W+20)continue;const y=bed(w.x*U)-cT+4,ripe=w.gone<=0,k=ripe?1:clamp(1-w.gone/8)*.6+.25;for(let b=0;b<4;b++){const h=Math.round((22+(b*9+w.o*3|0)%14)*k);for(let i=0;i<h;i++){const q=x+(b-1.5)*4+Math.round(Math.sin(t*1.5+w.o+b+i*.13)*i*.13);g.fillStyle='#0c140a';g.fillRect(q-1,y-i,4,1);g.fillStyle=i>h-4?'#b6c25a':i%4<2?'#6b8a34':'#4a6a2a';g.fillRect(q,y-i,2,1);if(i%5===3){g.fillStyle='#6b8a34';g.fillRect(q+(i%2?2:-1),y-i,1,1)}}}
  if(ripe)for(let b=0;b<w.n;b++){const q=x+(w.n>1?b*11-6:0)+Math.round(Math.sin(t*1.6+w.o+b)*2),Y=y-37-(b%2)*5+Math.round(Math.sin(t*2+b));g.fillStyle='#0c140a';g.fillRect(q-3,Y-2,7,5);g.fillRect(q-2,Y-3,5,7);g.fillStyle='#a9d04a';g.fillRect(q-2,Y-2,5,5);g.fillStyle=Math.sin(t*4+w.o)>0?'#f4ffb0':'#dcf08a';g.fillRect(q-1,Y-1,2,2)}}
 // creatures sit on whole pixels
 for(const o of world.children)if(o.isGroup||o.isMesh){o.userData.p=[o.position.x,o.position.y];o.position.x=grid(o.position.x);o.position.y=grid(o.position.y)}
 cam.position.set(cL/U,-cT/U,0);sprites(world,cam);g.drawImage(gl.domElement,0,0);for(const o of world.children)if(o.userData.p)[o.position.x,o.position.y]=o.userData.p;
 if(P.ask>.05){const s=Math.max(2,Math.round(H/58)),k=Math.min(1,P.ask*1.2),x=Math.round(W/2+H*.36),y=Math.round(H*.3-Math.sin(k*PI)*8-k*8);['.####.','##..##','....##','...##.','..##..','......','..##..'].forEach((r,j)=>{for(let i=0;i<6;i++)if(r[i]==='#'){g.fillStyle='#0b1413';g.fillRect(x+i*s-s,y+j*s-s,s*3,s*3)}});['.####.','##..##','....##','...##.','..##..','......','..##..'].forEach((r,j)=>{for(let i=0;i<6;i++)if(r[i]==='#'){g.fillStyle=j<3?'#f4ecc8':'#d2b47c';g.fillRect(x+i*s,y+j*s,s,s)}})}
 for(const b of B)if(b.l>0){g.fillStyle=b.c;const z=Math.max(1,Math.round(b.s*U*Math.min(1,b.l*3)*1.3));g.fillRect(sx(b.x),syy(b.y),z,z)}
 for(const p of pops){const x=sx(p.x)-6,y=syy(p.y)-Math.round(p.t*20),d=p.n>1?['111','001','111','100','111']:['010','110','010','010','111'];for(const[o,c]of[[1,'#0b1413'],[0,'#d8f08a']]){g.fillStyle=c;g.fillRect(x+o,y+4+o,6,2);g.fillRect(x+2+o,y+2+o,2,6);d.forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='1')g.fillRect(x+8+i*2+o,y+j*2+o,2,2)})}}
 g.fillStyle='#74713f';for(const[a,b,k]of SNOW){const x=((a-cL*(.5+k)-t*4)%(W+20)+W+20)%(W+20)|0,y=((b-cT*(.5+k)+t*(5+k*7))%H+H)%H|0;if(k>.4||(x+y)%2)g.fillRect(x,y,1,1)}
 if(cT+H<bed(view.x*U)+80)tile(front,1.5,0)}
function drawLab(){cx.drawImage(sky,0,0);cx.drawImage(far,-120,0);cx.drawImage(mid,-330,30);labCam.position.set(0,0,0);sprites(lab,labCam);cx.drawImage(gl.domElement,0,0)}
const SNOW=Array.from({length:60},()=>[rnd()*900,rnd()*300,rnd()]);
const walls=[ARENA[0]-1.3,ARENA[1]+1.3].map((x,i)=>({x,k:i}));

/* ---------- particles and current streaks ---------- */
const B=Array.from({length:130},()=>({l:0,x:0,y:0,vx:0,vy:0,s:0,g:0,c:'#fff'}));let bi=0;
const puff=(x,y,n,f=1,c='#a3b8a0',s=.05,g=1)=>{while(n--){const a=rnd()*6.3,v=rnd()*f*3;Object.assign(B[bi=(bi+1)%130],{l:.5+rnd()*.6,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:s*(.5+rnd()),g,c})}};
const ST=Array.from({length:44},(_,i)=>({c:CURRENTS[i%4],u:rnd(),v:rnd(),w:rnd()}));

/* ---------- seaweed to graze: one ripe bulb heals 1, two heal 2, and it grows back ---------- */
const weeds=[];for(let x=12,i=0;x<232;x+=6.5+hash(i,55)*4.5,i++)if(clearOf(x,2.6))weeds.push({x,n:1+(hash(i,56)>.55?1:0),gone:0,o:i*1.7});for(const x of[243,249.5,256])weeds.push({x,n:2,gone:0,o:x});
const pops=[];const pop=(x,y,n)=>pops.push({x,y,n,t:0});
/* ---------- distant schools: silhouettes that cross the far water now and then ---------- */
const KINDS=[{n:34,rows:['...##....','#.######.','#########','#.#####..','....#....'],gap:11,v:26},{n:18,rows:['.....##......','##..######...','.###########.','..###########','.##########..','##...###.....'],gap:19,v:20},{n:8,rows:['##.......###.........','.##....########......','..################...','...##################','..################...','.##....#######.......','##......###..........'],gap:34,v:14}];
let school=null,schoolT=5;
const newSchool=()=>{const k=KINDS[Math.floor(rnd()*KINDS.length)],d=rnd()<.5?1:-1,n=Math.round(k.n*(.7+rnd()*.6));school={k,d,x:d>0?-40:W+40,y:H*(.2+rnd()*.17),cam:view.x*U,t:0,turn:rnd()<.25?6+rnd()*5:99,fish:Array.from({length:n},()=>{const a=rnd()*6.3,r=Math.sqrt(rnd());return{x:Math.cos(a)*r*k.gap*3.6-r*k.gap,y:Math.sin(a)*r*k.gap*1.05,o:rnd()*6}})}};
const schoolStep=dt=>{if(!school){if((schoolT-=dt)<0)newSchool();return}const s=school;s.t+=dt;if(s.t>s.turn){s.d*=-1;s.turn=99}s.x+=s.d*s.k.v*dt;const X=s.x-(view.x*U-s.cam)*.22;if(X<-260||X>W+260||s.t>90){school=null;schoolT=8+rnd()*14}};
function drawSchool(g){const s=school;if(!s)return;const X=s.x-(view.x*U-s.cam)*.22,t=time.value;for(const f of s.fish){const x=Math.round(X+f.x*s.d+Math.sin(t*.7+f.o)*4),y=Math.round(s.y+f.y+Math.sin(t*.9+f.x*.05)*5+Math.sin(t*1.7+f.o)*1.5);if(x<-26||x>W+26)continue;g.fillStyle=y<H*.27?'#152e2b':y<H*.42?'#0c2023':'#07161b';const flick=Math.sin(t*9+f.o)>0?1:0;s.k.rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#'){const tail=i<2;g.fillRect(s.d>0?x+i:x-i,y+j+(tail&&flick?1:0),1,1)}})}}

/* ---------- sound: tiny synth, no files ---------- */
let AC,mute=false,theme=0;const tone=(f,d,type='sine',v=.15,to=f,w=0)=>{if(!AC||mute)return;const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)};
const SFX={wind:()=>tone(85,.34,'triangle',.13,150),hm:()=>{tone(330,.14,'triangle',.14,300);tone(392,.26,'triangle',.16,620,.17)},graze:()=>{tone(520,.07,'triangle',.1,430);tone(390,.09,'triangle',.08,520,.06)},bite:()=>tone(320,.08,'square',.06,120),hit:()=>{tone(180,.12,'triangle',.25,70);tone(700,.04,'square',.05,300)},clank:()=>{tone(1300,.12,'triangle',.12,900);tone(1950,.08,'sine',.06,1500)},eat:()=>{tone(420,.09,'sine',.18,640);tone(640,.1,'sine',.14,900,.07)},hurt:()=>tone(240,.3,'sawtooth',.12,70),grow:()=>[330,415,494,659].forEach((f,i)=>tone(f,.3,'triangle',.15,f,i*.09)),marrow:()=>[659,880,1109].forEach((f,i)=>tone(f,.3,'sine',.15,f,i*.08)),crash:()=>{tone(90,.6,'sawtooth',.25,28);tone(60,.8,'square',.12,25)},roar:()=>{tone(75,1.1,'sawtooth',.2,40);tone(112,1,'sawtooth',.1,50)},no:()=>tone(160,.12,'square',.05,120)};
const music=dt=>{theme-=dt;if(theme>0||!AC||mute)return;const fight=boss.on;theme=fight?.42:3.2;music.i=(music.i||0)+1;if(fight)tone([98,98,117,87][music.i%4],.35,'triangle',.13);else{tone([196,220,165,147][music.i%4],3,'sine',.05);tone([294,330,247,220][(music.i+1)%4],2.6,'sine',.03,undefined,1.4)}};

/* ---------- state ---------- */
const hero=grower(),model=grower();world.add(hero.root);lab.add(model.root);
const G={mode:'title',meat:0,marrow:0,eaten:0,kills:0,secs:0,nest:0,own:{},worn:{},got:{},tips:{},size:0};
const P={x:4,y:2.4,vx:0,vy:0,f:1,p:0,hp:26,cd:0,bite:9,hit:null,lunge:0,rest:0,inv:0,flash:0,latch:null,dead:0,yaw:0,sc:.36,shockT:0};
const foes=[],items=[],cols=COLS.map(x=>({x,dead:false,k:1}));
const boss={g:bare(FOES.boss()),on:false,hp:92,max:92,x:256,y:3,f:-1,st:'wait',t:0,n:0,yaw:PI,flash:0};boss.g.scale.setScalar(2);world.add(boss.g);boss.g.visible=false;
const part=s=>s==='teeth'&&G.worn.horn===4?PARTS.horn.list[4]:PARTS[s].list[G.worn[s]],stat=k=>{let v=1;for(const s in PARTS)v*=PARTS[s].list[G.worn[s]][k]??1;return v},hornUp=()=>part('horn').ram&&(!part('horn').uses||P.horn>0),maxHp=()=>SIZES[G.size].hp;
const input={x:0,y:0,down:false,held:0};
let sayT=0;const say=(t,d=3.4)=>{$('#say').textContent=t;$('#say').classList.add('on');sayT=d},tip=(k,t,d)=>{if(!G.tips[k]){G.tips[k]=1;say(t,d)}};
const KEY='marrow-reef-2',save=()=>{try{const{meat,marrow,eaten,kills,secs,nest,own,worn,got,tips,size}=G;localStorage.setItem(KEY,JSON.stringify({meat,marrow,eaten,kills,secs,nest,own,worn,got,tips,size}))}catch{}},load=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)),o=d?.own?.teeth;
 // saves from before the Nipper jaws: slide the later jaws along one place, and count the new set as grown if any of them were
 if(o&&o.length===4){o.splice(1,0,o[1]||0);if(d.worn.teeth>0)d.worn.teeth++}return d}catch{return null}};
const mkFoe=o=>{const d=FOE[o.k],g=bare(FOES[o.k]());world.add(g);if(o.k==='rival')g.userData.mat.color.set('#c8b898');if(o.k==='jelly'){const m=g.userData.mat;m.transparent=false;m.opacity=1;m.color.set('#8a5a7a')}const e={...o,d,g,x0:o.x,y0:o.y??0,again:0};foes.push(e);reset(e)};
const reset=e=>{Object.assign(e,{x:e.x0,y:e.d.shell?floor(e.x0):e.y0,vx:0,vy:0,f:-1,yaw:PI,hp:e.d.hp,s:e.d.s,loot:e.d.loot,st:'roam',t:rnd()*2,dead:0,mad:0,stun:0,flash:0,stole:0,shockT:0});e.g.visible=false;e.g.scale.setScalar(e.s)};
SPAWN.forEach(mkFoe);
const drop=(k,x,y,v,o={})=>{const m=k==='meat'?meatModel():marrowModel();m.scale.setScalar(k==='meat'?(v>5?.95:.72):.9);m.position.set(x,y,.1);world.add(m);items.push({k,x,y,v,m,t:0,vx:(rnd()-.5)*2,vy:1.4,...o})};
const secrets=()=>{for(const[id,x,y]of[['pit',117,-5.3],['ledge',99,4.6]])if(!G.got[id])drop('marrow',x,y,1,{keep:1,still:1,id})};
const clearItems=f=>{for(let i=items.length-1;i>=0;i--)if(f(items[i])){world.remove(items[i].m);items.splice(i,1)}};
function fresh(){Object.assign(G,{meat:0,marrow:0,eaten:0,kills:0,secs:0,nest:0,own:Object.fromEntries(Object.keys(PARTS).map(k=>[k,PARTS[k].list.map((_,i)=>i?0:1)])),worn:Object.fromEntries(Object.keys(PARTS).map(k=>[k,0])),got:{},tips:{},size:0})}
function begin(d){fresh();if(d)Object.assign(G,d);clearItems(()=>1);foes.forEach(e=>{e.again=0;reset(e)});secrets();dress(true);respawn();G.mode='play'}
const dress=snap=>{hero.age(G.size);model.age(G.size);for(const s in PARTS)hero.wear(s,s==='horn'&&part('horn').uses&&P.horn<=0?0:look(s,G.worn[s]),snap)};
function respawn(){P.horn=3;dress(true);Object.assign(P,{x:NESTS[G.nest],y:floor(NESTS[G.nest])+1.6,vx:0,vy:0,f:1,p:0,hp:maxHp(),dead:0,inv:1.5,lunge:0,latch:null,bite:9,rest:0,idle:0,peek:0,near:0});foes.forEach(e=>{if(e.x0>P.x-12&&!e.dead||e.st==='gone')e.dead||reset(e)});resetBoss();view.x=P.x+2;view.y=3.4}
function resetBoss(){weeds.forEach(w=>w.gone=0);Object.assign(boss,{on:false,hp:boss.max,x:256,y:3,f:-1,st:'wait',t:0,n:0,flash:0,yaw:PI});boss.g.visible=true;cols.forEach(c=>{c.dead=false;c.k=1})}
const view={x:6,y:3.4,h:6.9,shake:0};let freeze=0;

/* ---------- combat ---------- */
function hurt(n,fx,fy){if(P.inv>0||P.dead||G.mode!=='play')return;P.hp-=n*(P.latch?1.5:1)*stat('taken');P.idle=0;P.latch=null;P.inv=1;P.flash=1;const l=hyp(fx,fy)||1;P.vx+=fx/l*7;P.vy+=fy/l*5;view.shake=.35;SFX.hurt();puff(P.x,P.y,8,1,'#b8433f',.06);if(P.hp<=0)die()}
function die(){P.dead=.01;const lost=Math.floor(G.meat*.25);clearItems(i=>i.mine);G.meat-=lost;if(lost){drop('meat',P.x>ARENA[0]-2?ARENA[0]-6:P.x,P.x>ARENA[0]-2?2:Math.max(P.y,floor(P.x)+.6),lost,{keep:1,mine:1})}puff(P.x,P.y,22,1.3,'#e07a34',.08);say(lost?`You left ${lost} meat where you fell`:'Back to the nest',3)}
function strike(e,n){const d=e.d,t=part('teeth');let k=d.shell?(t.shell??.4):1;if(d.shell&&k<1){SFX.clank();tip('shell','Shells blunt your bite. Armour jaws shear through them.')}else SFX.hit();e.hp-=n*k;e.flash=1;freeze=Math.max(freeze,.045);e.mad=1;const push=stat('push')*(e.k==='hunter'?1.2:4);e.vx+=P.f*push;if(e.st==='wind'&&!d.elite)e.st='roam',e.t=.6;puff(e.x,e.y+(d.shell?.3:0),6,.9,k<1?'#ffe9c9':'#b8433f',.055);if(e.hp<=0)kill(e)}
function kill(e){if(e.dead)return;e.dead=.01;G.kills++;if(P.latch===e)P.latch=null;const v=(e.d.loot+e.stole)*(e.again>=3?.5:1);drop('meat',e.x,e.y+.2,Math.ceil(v));if(e.d.elite||rnd()<.05)drop('marrow',e.x+.3,e.y+.5,1);puff(e.x,e.y,14,1.2,'#a3b8a0',.07);tip('meat','Eat the meat before it rots or a rival takes it')}
const bossZones=()=>[['tail',boss.x-boss.f*2.5,boss.y,1.05],['mid',boss.x-boss.f*.5,boss.y,1.15],['head',boss.x+boss.f*1.75,boss.y-.1,1.2]];
function strikeBoss(z,n){const t=part('teeth'),k=z==='tail'?1:z==='mid'?.35:t.crush?.4:0;if(!k){SFX.clank();puff(boss.x+boss.f*1.8,boss.y,5,1,'#ffe9c9',.06);tip('armour','His head is armour. Go for the soft tail.');return false}SFX.hit();boss.hp-=n*k;boss.flash=1;freeze=Math.max(freeze,.05);puff(P.x+P.f*.6,P.y,8,1,'#b8433f',.07);if(boss.hp<=0)bossDead();return true}
const mouth=()=>{const l=P.sc*(part('horn').sword?2.1:1.5);return[P.x+P.f*Math.cos(P.p)*l,P.y+Math.sin(P.p)*l]};
function snap(n,reach,seen){const[mx,my]=mouth();let any=false;for(const e of foes){if(e.dead||seen.has(e)||Math.abs(e.x-P.x)>5)continue;const ey=e.y+(e.d.shell?.25:0);if(hyp(e.x-mx,ey-my)<e.d.r*(e.s/e.d.s)+reach){seen.add(e);any=true;if(part('teeth').latch&&!P.latch&&e.hp>3){P.latch=e;P.lt=2.2;P.lx=P.x-e.x;P.ly=P.y-e.y}strike(e,n)}}
 if(boss.on&&boss.hp>0&&!seen.has(boss)){let b=null,bd=9;for(const[z,x,y,r]of bossZones()){const d=hyp(x-mx,y-my)-r;if(d<reach&&d<bd){bd=d;b=z}}if(b){seen.add(boss);any=true;if(strikeBoss(b,n)&&part('teeth').latch&&b==='tail'&&!P.latch){P.latch=boss;P.lt=2.2;P.lx=P.x-boss.x;P.ly=P.y-boss.y}}}return any}
function startBite(){if(P.cd>0||P.rest>0||P.dead||P.latch)return;const t=part('teeth');P.cd=t.cd;P.bite=0;P.hit=new Set();P.hit2=new Set();SFX.bite();let best=null,bd=2.2;for(const e of foes){if(e.dead)continue;const d=hyp(e.x-P.x,e.y-P.y);if(d<bd&&(e.x-P.x)*P.f>-.2){bd=d;best=e}}if(best){P.vx+=(best.x-P.x)/bd*2.2;P.vy+=(best.y-P.y)/bd*2.6}}
function eat(it){SFX[it.k==='meat'?'eat':'marrow']();puff(it.x,it.y,7,.7,it.k==='meat'?'#b8433f':'#ffd34d',.05);if(it.id)G.got[it.id]=1;if(it.k==='marrow'){G.marrow++;tip('marrow','Marrow buys the strongest parts');return}
 G.meat+=it.v;if(!it.mine)G.eaten+=it.v;P.hp=Math.min(maxHp(),P.hp+maxHp()*.04*Math.max(1,it.v/5));while(G.size<2&&G.eaten>=SIZES[G.size+1].eat){G.size++;hero.age(G.size);P.hp=maxHp();P.flash=0;P.grew=1;SFX.grow();puff(P.x,P.y,20,1.2,'#ffc050',.07);say(['','You are a juvenile now. A new column of the tree is open.','You grew into a minnow! The adult column of the tree is open.'][G.size],4.5)}
 if(G.meat>=24)tip('evolve','You can afford a new part. Tap the fish, top left.',5)}

/* ---------- rivals and other life ---------- */
function foeStep(e,dt){const d=e.d;if(e.dead){e.dead+=dt;e.y+=dt*.3;e.g.scale.setScalar(e.s*Math.max(.001,1-e.dead*4));if(e.dead>.3)e.g.visible=false;if(e.dead>45&&Math.abs(P.x-e.x0)>16&&!d.elite){e.again++;reset(e)}return}
 const dx=P.x-e.x,near=Math.abs(dx);if(near>24){e.g.visible=false;return}e.g.visible=near<15;const dy=P.y-e.y,dist=hyp(dx,dy);e.t-=dt;e.flash=Math.max(0,e.flash-dt*5);let open=0,pitch=0;
 if(e.stun>0){e.stun-=dt;e.vx*=.9;e.vy*=.9;if(rnd()<dt*12)puff(e.x,e.y,1,.8,'#86d8d0',.05)}
 else if(e.k==='shrimp'){const calmed=part('horn').lure&&!e.mad;e.cool=(e.cool||0)-dt;let k=.5+.12*Math.sin(time.value*5+e.x0);
  if(calmed&&dist<6&&dist>.9&&!P.dead){e.vx+=dx/dist*dt*5;e.vy+=dy/dist*dt*5;e.f=dx>0?1:-1}
  else if(e.st==='curl'){k=2.7;e.vx*=1-9*dt;e.vy*=1-9*dt;if(e.t<=0){const l=dist||1;e.st='blast';e.t=.42;e.vx=-dx/l*10.5;e.vy=clamp(-dy/l*6+1.6,-5,6);puff(e.x+e.f*.2,e.y,9,1,'#a3b8a0',.06)}}
  else if(e.st==='blast'){k=e.t>.26?2.7:e.t>.13?1.2:2.4;if(rnd()<dt*45)puff(e.x+e.f*.5,e.y,1,.3,'#a3b8a0',.045);e.vx*=1-1.8*dt;e.vy*=1-2.4*dt;if(e.t<=0){e.st='roam';e.cool=1.5;e.t=1}}
  else{if(dist<2.7&&e.cool<=0&&!P.dead&&!calmed){e.st='curl';e.t=.17;e.f=dx>0?1:-1}else if(e.t<0){e.t=1+rnd()*2;e.vx+=(e.x0-e.x>0?1:-1)*(1+rnd());e.vy+=(e.y0-e.y)*.6+rnd()-.5;e.f=e.vx>0?1:-1}e.vx*=1-1.9*dt;e.vy*=1-1.9*dt}
  const c=e.g.userData.curl;c.value=lerp(c.value,k,1-Math.exp(-dt*26))}
 else if(d.shell){if(e.t<0){e.t=2+rnd()*3;e.f=e.x>e.x0+2.5?-1:e.x<e.x0-2.5?1:rnd()<.5?-1:1}e.vx=lerp(e.vx,e.f*.55,dt*4)}
 else if(e.k==='jelly'){e.vx=Math.sin(time.value*.4+e.x0)*.25;e.vy=lerp(e.vy,(e.y0+Math.sin(time.value*.9+e.x0)*1-e.y)*1.4,dt*2)}
 else{ // rival, gold, hunter: roam, grab loose meat, wind up, charge
  const big=e.k==='hunter',sees=big?6.5:e.k==='gold'?5:part('horn').lure&&!e.mad?0:4;
  if(e.st==='roam'){let m=null,md=big?0:6;for(const i of items)if(i.k==='meat'&&!i.keep&&i.t>.5){const q=hyp(i.x-e.x,i.y-e.y);if(q<md){md=q;m=i}}
   if(m){const l=md||1;e.vx=lerp(e.vx,(m.x-e.x)/l*3.3,dt*3.5);e.vy=lerp(e.vy,(m.y-e.y)/l*3.3,dt*3.5);open=.5;if(md<.7){world.remove(m.m);items.splice(items.indexOf(m),1);e.stole+=m.v;e.hp+=4;e.s=Math.min(d.s*1.6,e.s*1.14);puff(e.x,e.y,8,.8,'#ffd84a',.05);tip('steal','That rival ate your meat and grew. Bite it to get it back.',4)}}
   else{if(e.t<-3)e.t=0;const tx=e.x0+Math.sin(time.value*(big?.35:.5)+e.x0)*(big?9:3),ty=e.y0+Math.sin(time.value*.7+e.x0)*.7;e.vx=lerp(e.vx,clamp((tx-e.x)*1.2,-2.2,2.2),dt*2);e.vy=lerp(e.vy,clamp((ty-e.y)*1.2,-1.5,1.5),dt*2);if(dist<sees&&e.t<=0&&!P.dead){e.st='wind';e.t=big?.75:.55;if(big)tip('hunter','This hunter is stronger than you. Slip past, or come back bigger.',4);else tip('lunge','Hold Bite to lunge',3)}}}
  else if(e.st==='wind'){open=1;e.vx*=1-6*dt;e.vy*=1-6*dt;e.f=dx>0?1:-1;e.g.position.z=Math.sin(time.value*60)*.05;if(e.t<=0){const l=dist||1;e.st='rush';e.t=big?.75:.5;e.vx=dx/l*d.v;e.vy=dy/l*d.v*.9}}
  else if(e.st==='rush'){open=.7;if(e.t<=0){e.st='roam';e.t=big?1.5:1.6+rnd()}}
  if(e.st!=='wind'&&Math.abs(e.vx)>.25)e.f=e.vx>0?1:-1;pitch=clamp(Math.atan2(e.vy,Math.abs(e.vx)+.6),-.7,.7)}
 e.x+=e.vx*dt;e.y+=e.vy*dt;const lo=floor(e.x);if(d.shell)e.y=lo;else e.y=clamp(e.y,lo+d.r*.9,Math.min(TOP-.5,roof(e.x)-d.r));
 if(!P.dead&&d.hit&&P.latch!==e&&e.stun<=0){const r=d.r*(e.s/d.s)*.8+P.sc*.75,ey=e.y+(d.shell?.25:0);if(e.k==='jelly'?(near<.62&&dy<.05&&dy>-1.45||hyp(dx,dy)<.3):hyp(dx,P.y-ey)<r&&(e.st==='rush'||d.shell||e.k==='hunter')){if(part('tail').shock&&e.shockT<time.value){e.stun=1.6;e.shockT=time.value+3.5;SFX.clank();puff(e.x,e.y,12,1.2,'#86d8d0',.06);strike(e,2)}else{hurt(d.hit,dx,dy+.3);if(e.st==='rush'){e.st='roam';e.t=1.8}}}}
 const g=e.g;e.yaw=lerp(e.yaw,e.f>0?-.3:PI+.3,1-Math.exp(-dt*9));g.position.set(e.x,e.y,e.st==='wind'?g.position.z:0);g.rotation.set(0,steps(e.yaw,14),0);if(pitch)g.rotateZ(steps(pitch,20));if(d.shell)g.rotation.z=Math.atan((floor(e.x+.4)-floor(e.x-.4))/.8)*1;
 g.scale.setScalar(lerp(g.scale.x,e.s,.2));if(g.userData.jaw)g.userData.jaw.rotation.z=-(.05+open*.6);if(g.userData.bell){const q=Math.sin(time.value*3+e.x0)*.09;g.scale.set(e.s*(1+q),e.s*(1-q),e.s*(1+q))}
 const M=g.userData.mat,w=e.st==='wind'?.55+.45*Math.sin(time.value*30):0;if(e.k==='jelly')M.emissiveIntensity=.1+e.flash*2;else{M.emissive.set(e.flash>0?'#ffd890':'#ff3a1a');M.emissiveIntensity=Math.max(e.flash*.45,w*.6)}}

/* ---------- Old Ironjaw ---------- */
function bossStep(dt){const b=boss;b.flash=Math.max(0,b.flash-dt*5);b.t-=dt;let open=.15,shake=0,pitch=0;
 if(!b.on){if(P.x>ARENA[0]+2.5&&!P.dead&&b.st==='wait'){b.on=true;b.st='roar';b.t=1.7;SFX.roar();view.shake=.8;say('Old Ironjaw. Make him ram the coral, then bite his tail.',4.5)}b.y=3+Math.sin(time.value*.8)*.2}
 else if(b.st==='roar'){open=1;shake=.05}
 else if(b.st==='dying'){b.y-=dt*.35;pitch=lerp(0,-.5,clamp(3-b.t));if(rnd()<dt*14)puff(b.x+(rnd()-.5)*5,b.y+(rnd()-.5)*2,5,1.2,'#ffb36b',.1);if(b.t<=0){b.g.visible=false;b.st='gone';b.on=false;puff(b.x,b.y,50,2,'#fff',.12);for(let i=0;i<4;i++)drop('meat',b.x+(i-1.5)*.9,b.y+1,15,{keep:1});for(let i=0;i<3;i++)drop('marrow',b.x+(i-1)*.9,b.y+1.6,1,{keep:1});say('Eat his Marrow',4);b.won=5}}
 const dx=P.x-b.x,left=cols.filter(c=>!c.dead).length;
 if(b.on&&b.st!=='dying'){
  if(b.st==='roar'&&b.t<=0){b.st='stalk';b.t=1.4}
  else if(b.st==='stalk'){b.f=dx>0?1:-1;const tx=clamp(P.x-b.f*8,ARENA[0]+3.6,ARENA[1]-3.6);b.x+=clamp(tx-b.x,-4.2*dt,4.2*dt);b.y+=clamp(P.y-b.y,-2.6*dt,2.6*dt);open=.25;if(b.t<=0){b.st='wind';b.t=1;b.n=left?1:3;SFX.roar()}}
  else if(b.st==='wind'){open=1;shake=.07;b.f=dx>0?1:-1;if(b.t>.3)b.y+=clamp(P.y-b.y,-2.4*dt,2.4*dt);b.x-=b.f*dt*.7;if(b.t<=0){b.st='charge';b.t=3}}
  else if(b.st==='charge'){open=.8;b.x+=b.f*16*dt;if(rnd()<dt*40)puff(b.x-b.f*2,b.y,1,1,'#a3b8a0',.09);const nose=b.x+b.f*2.9,c=cols.find(c=>!c.dead&&(nose-c.x)*b.f>0&&(nose-c.x)*b.f<1.4);
   if(c&&b.t<2.93){c.dead=true;b.st='stuck';b.t=3.6;view.shake=1;SFX.crash();puff(c.x,b.y,26,2,'#a95e4e',.12);tip('stuck','He is stuck. Get behind him and bite the tail.',3)}
   else if((nose-(b.f>0?ARENA[1]:ARENA[0]))*b.f>0){view.shake=.5;SFX.crash();b.n--;if(left)b.st='stalk',b.t=1;else if(b.n>0)b.st='turn',b.t=.6;else{b.st='stuck';b.t=3.8;b.tired=1;tip('tired','He is worn out. Bite now.',3)}}}
  else if(b.st==='turn'){b.f=dx>0?1:-1;shake=.05;open=1;b.y+=clamp(P.y-b.y,-3.4*dt,3.4*dt);if(b.t<=0){b.st='charge';b.t=3}}
  else if(b.st==='stuck'){open=.5+.3*Math.sin(time.value*9);shake=.03;pitch=Math.sin(time.value*14)*.05;if(b.t<=0){b.st='stalk';b.t=1.5}}
  b.y=clamp(b.y,floor(b.x)+1.35,TOP-1.5);
  if(b.st==='charge'){for(const[z,x,y,r]of bossZones())if(z!=='tail'&&hyp(P.x-x,P.y-y)<r*.82+P.sc*.45)hurt(9,(P.x-b.x)*.3||1,P.y>b.y?2:-2)}else if(b.st!=='stuck'){const[,x,y,r]=bossZones()[2];const q=hyp(P.x-x,P.y-y)||1;if(q<r&&!P.dead){P.vx+=(P.x-x)/q*30*dt;P.vy+=(P.y-y)/q*30*dt}}}
 if(b.won>0&&!P.dead){b.won-=dt;if(b.won<=0)win()}
 const g=b.g;b.yaw=lerp(b.yaw,b.f>0?-.28:PI+.28,1-Math.exp(-dt*8));g.position.set(b.x+(rnd()-.5)*shake,b.y+(rnd()-.5)*shake,0);g.rotation.set(0,b.yaw,0);g.rotateZ(pitch);g.userData.jaw.rotation.z=-(.04+open*.55);const M=g.userData.mat,w=b.st==='wind'||b.st==='turn'?.5+.5*Math.sin(time.value*28):0;M.emissive.set(b.flash>0?'#ffd890':'#ff3a1a');M.emissiveIntensity=Math.max(b.flash*.3,w*.45);
 cols.forEach(c=>{c.k=c.dead?Math.max(0,c.k-dt*(b.st==='stuck'&&c.k>.55?.14:1.6)):Math.min(1,c.k+dt*2);if(c.dead&&c.k>.05&&rnd()<dt*25)puff(c.x+(rnd()-.5),floor(c.x)+rnd()*2,1,1,'#a95e4e',.08,-1)});
 walls.forEach((w,i)=>w.k=lerp(w.k,i||b.on?1:0,dt*4))}
function bossDead(){boss.hp=0;boss.st='dying';boss.t=3;P.latch=null;SFX.crash();SFX.roar();view.shake=1.2}

/* ---------- the player ---------- */
// left alone for 25 seconds, the fish comes up to the glass for a look at whoever is out there
const IDLE=25,LOOK=5.2;
function peekStep(dt){const busy=hyp(input.x,input.y)>.05||input.down||P.latch||P.dead||boss.on||P.lunge>0;
 if(busy){P.idle=0;if(P.peek>0&&P.peek<LOOK)P.peek=LOOK,P.shy=1}else P.idle=(P.idle||0)+dt;
 if(!(P.peek>0)){P.near=0;if(P.idle>IDLE){P.peek=.001;P.shy=0;P.asked=0}return}
 P.peek+=dt;const inn=P.peek<LOOK;P.near=clamp(P.near+(inn?dt/1.25:-dt/(P.shy?.28:1.15)));if(!P.shy)P.inv=Math.max(P.inv,1.05);
 if(!P.asked&&P.peek>1.75){P.asked=1;SFX.hm()}if(!inn&&P.near<=0){P.peek=0;P.idle=0;P.inv=Math.min(P.inv,0)}}
function heroStep(dt){peekStep(dt);if(P.dead){P.dead+=dt;hero.root.visible=P.dead<.15;$('#veil').style.opacity=P.dead>1.1?1:0;if(P.dead>1.9){respawn();$('#veil').style.opacity=0;hero.root.visible=true}return}
 const t=part('teeth');P.cd-=dt;P.rest-=dt;P.inv-=dt;P.bite+=dt;P.flash=Math.max(0,P.flash-dt*3);P.grew=Math.max(0,(P.grew||0)-dt);
 P.wind=input.down&&!input.used&&P.rest<=0&&!P.latch&&!P.lunge?clamp((input.held-.1)/.26):0;if(P.wind>0&&!P.wound)SFX.wind();P.wound=P.wind>0;if(input.down){input.held+=dt;if(input.held>.42&&!P.lunge&&P.rest<=0&&!P.latch&&!input.used){input.used=true;P.lunge=.26*stat('lunge');P.rammed=0;P.hit=new Set();P.bite=0;const l=hyp(input.x,input.y);P.lx2=l>.25?input.x/l:P.f;P.ly2=l>.25?input.y/l:0;SFX.bite();puff(P.x-P.f*.6,P.y,8,1)}}
 const grip=part('fins').grip&&(P.y<floor(P.x)+1.5||P.y>roof(P.x)-1.3||Math.min(...[-1.3,1.3].map(o=>P.y-floor(P.x+o)))<.4);
 if(P.latch){const e=P.latch;P.lt-=dt;P.x=lerp(P.x,e.x+P.lx,.5);P.y=lerp(P.y,e.y+P.ly,.5);P.vx=P.vy=0;P.dr=(P.dr||0)+dt;if(P.dr>.25){P.dr=0;P.hp=Math.min(maxHp(),P.hp+.8);if(e===boss)strikeBoss('tail',1.6);else strike(e,1.6);freeze=0}if(P.lt<0||P.latch&&P.latch!==boss&&P.latch.dead){P.latch=null;P.vx=-P.f*4;P.cd=.4}}
 else{const sp=4.7*stat('speed')*(1+G.size*.04),tr=5.2*stat('turn');
  if(P.lunge>0){P.lunge-=dt;P.vx=P.lx2*12.5;P.vy=P.ly2*12.5;if(Math.abs(P.lx2)>.2)P.f=P.lx2>0?1:-1;{const ram=!P.rammed&&hornUp()?part('horn').ram:0;if(snap((t.dmg*(t.twice?3:2)+ram)*stat('slam'),.45,P.hit)&&ram){P.rammed=1;if(part('horn').uses&&--P.horn<=0){SFX.crash();puff(P.x+P.f*.8,P.y+.3,10,1.2,'#d2b47c',.08);dress();tip('snap','Your horn snapped. It regrows at a nest.')}}}if(P.lunge<=0){P.lunge=0;P.rest=.4*stat('rest');P.vx*=.4;P.vy*=.4}}
  else{const k=1-Math.exp(-tr*dt*(hyp(input.x,input.y)>.1?1:part('fins').ride?.35:.55));{const w=1-.55*P.wind;P.vx=lerp(P.vx,input.x*sp*w,k);P.vy=lerp(P.vy,input.y*sp*.86*w,k)}if(Math.abs(input.x)>.12)P.f=input.x>0?1:-1}
  let cx=0,cy=0;for(const c of CURRENTS)if(P.x>c.x0&&P.x<c.x1&&P.y>c.y0&&P.y<c.y1){cx=c.fx;cy=c.fy;if(cy)tip('pit','That vent pushes you out. Fins that grip rock could hold on.',4)}
  if(grip)cx=cy=0;else if(part('fins').ride&&cx)cx*=1.7;P.x+=(P.vx+cx)*dt;P.y+=(P.vy+cy)*dt}
 // terrain: slide along the bed and roof; the surface is a hard lid, fish do not leave the water
 const r=P.sc*.62;for(const o of[-.45,0,.45]){const lo=floor(P.x+o)+r-Math.abs(o)*.3;if(P.y<lo){const over=lo-P.y,sl=(floor(P.x+.2)-floor(P.x-.2))/.4;if(Math.abs(sl)>1.2){P.x-=Math.sign(sl)*Math.min(over*.6,.2);P.y+=Math.min(over*.35,.12)}else P.y=lo;P.vy=Math.max(P.vy,0)}}
 const hi=Math.min(TOP-r*.7,roof(P.x)-r);if(P.y>hi){P.y=hi;P.vy=Math.min(P.vy,0)}P.y=Math.max(P.y,floor(P.x)+r*.5);
 const x0=boss.on?ARENA[0]+.6:-2,x1=ARENA[1]-.6;P.x=clamp(P.x,x0,x1);
 if(P.bite>.05&&P.bite<.17&&P.lunge<=0&&P.hit&&!P.latch)snap(t.dmg,.46+P.sc*.35,P.hit);if(t.twice&&P.bite>.2&&P.bite<.32&&P.lunge<=0&&P.hit2)snap(t.dmg,.46+P.sc*.35,P.hit2);
 for(let i=items.length-1;i>=0;i--){const it=items[i],d=hyp(it.x-P.x,it.y-P.y);if(d<1.35&&it.t>.18){it.x=lerp(it.x,P.x+P.f*.4,dt*9);it.y=lerp(it.y,P.y,dt*9)}if(d<.78&&it.t>.18){world.remove(it.m);items.splice(i,1);eat(it)}}
 for(const w of weeds){if(w.gone>0){w.gone-=dt;continue}if(P.hp<maxHp()&&Math.abs(P.x-w.x)<.95&&P.y<floor(w.x)+1.7){P.hp=Math.min(maxHp(),P.hp+w.n);w.gone=35;SFX.graze();pop(w.x,floor(w.x)+1.1,w.n);puff(w.x,floor(w.x)+.6,6,.6,'#a9d04a',.05)}else if(Math.abs(P.x-w.x)<4&&P.hp<maxHp()-3)tip('weed','Graze the seaweed to heal a little')}
 NESTS.forEach((x,i)=>{const at=Math.abs(P.x-x)<1.7&&P.y<floor(x)+3;if(at&&(P.atNest!==i)){P.atNest=i;P.hp=maxHp();if(P.horn<3){P.horn=3;dress()}if(i>=G.nest&&i!==0||i!==G.nest){G.nest=i;SFX.marrow();puff(x,floor(x)+.8,14,1,'#ffc050',.06);say('Nest reached. You are healed and saved.',2.6)}save()}else if(!at&&P.atNest===i)P.atNest=null})}
let beatT=0;const steps=(a,n)=>Math.round(a/PI*n)/n*PI;
function heroDraw(dt){const v=hyp(P.vx,P.vy);P.sc=lerp(P.sc,SIZES[G.size].s,dt*3);P.p=lerp(P.p,clamp(Math.atan2(P.vy,Math.abs(P.vx)+1.2),-.8,.8),1-Math.exp(-dt*9));P.yaw=lerp(P.yaw,P.f>0?-.32:PI+.32,1-Math.exp(-dt*11));
 const t=part('teeth'),b=P.bite,one=b<.2?Math.sin(b/.2*PI):0,two=t.twice&&b>.2&&b<.38?Math.sin((b-.2)/.18*PI):0,g=hero.root;P.pull=lerp(P.pull||0,P.wind||0,1-Math.exp(-dt*(P.wind>0?9:30)));g.position.set(P.x-P.f*.17*P.pull,P.y+(calm?0:Math.sin(time.value*2.2)*.04),0);g.rotation.set(0,steps(P.yaw,14),0);g.rotateZ(steps(P.p,20));g.scale.setScalar(P.sc*(1+.12*Math.sin((P.grew||0)*PI)));g.visible=!P.dead||P.dead<.15;if(P.inv>0&&P.inv<1&&Math.sin(P.inv*45)>.4&&!P.dead)g.visible=false;
 // the visit: swing round to face the glass, swim up, tilt one way, then the other
 const n=P.near||0,e=n*n*(3-2*n),pk=P.peek||0,ask=clamp((pk-1.35)*3)*clamp((LOOK-pk)*3),turn=smooth(0,.55,n);
 if(e>0){const skew=part('horn').sword?.62:0,yaw=P.f>0?lerp(P.yaw,-PI/2+skew,turn):lerp(P.yaw,PI*1.5-skew,turn),big=H/U*.5,bob=calm?0:Math.sin(time.value*2.4)*.07,roll=ask*(pk<3.3?.34*smooth(1.35,1.75,pk):lerp(.34,-.3,smooth(3.3,3.65,pk)));
  g.position.set(lerp(g.position.x,view.x,e),lerp(g.position.y,view.y-.15+bob,e),e*24);g.rotation.set(0,steps(yaw,14),0);g.rotateX(steps(roll,40));g.rotateZ(steps(P.p*(1-e),20));g.scale.setScalar(lerp(P.sc,big,e))}
 P.ask=ask*e;
 beatT+=dt;if(beatT<(P.wind>0||P.lunge>0||P.rest>0?1/30:1/15)&&G.mode!=='title')return;const bt=beatT;beatT=0;beat.value=time.value;hero.update(bt,{look:turn,brow:pk>2.72&&pk<2.86||pk>4.3&&pk<4.42?2:P.ask,wind:P.wind||0,speed:P.wind>0?1.4:3+v*1.9+(n>0&&n<1?9:0),open:Math.max(P.ask*.13,one,two,P.lunge>0?.9:0,P.latch?.35:0,input.down&&input.held>.12&&!input.used?.4:0),dash:P.lunge>0?1:clamp((v-5)/8),flash:P.grew||0,hurt:P.flash*.7})}

/* ---------- one step of the world ---------- */
function step(dt){time.value+=dt;if(sayT>0&&(sayT-=dt)<=0)$('#say').classList.remove('on');
 if(G.mode==='play'){G.secs+=dt;if(freeze>0){freeze-=dt;dt*=.08}heroStep(dt);foes.forEach(e=>foeStep(e,dt));bossStep(dt);music(dt);
  for(let i=items.length-1;i>=0;i--){const it=items[i];it.t+=dt;if(!it.still){it.vx*=1-1.5*dt;it.vy=Math.max(it.vy-2.2*dt,-1);it.x+=it.vx*dt;it.y=Math.max(it.y+it.vy*dt,floor(it.x)+.45);it.y=Math.min(it.y,TOP-.4)}if(!it.keep&&it.t>(it.k==='meat'?8:20)){world.remove(it.m);items.splice(i,1);puff(it.x,it.y,5,.5,'#7a8a5a',.05);continue}it.m.position.set(it.x,it.y+Math.sin(it.t*3)*.05,.1);it.m.rotation.y=it.k==='meat'?.55+.3*Math.sin(it.t*2):it.t*1.6;if(it.k==='meat'&&!it.keep){it.m.material.color.setScalar(it.t>5?.55:1);it.m.visible=it.t<6||Math.sin(it.t*18)>-.3}}}
 heroDraw(dt);
 for(const b of B)if(b.l>0){b.l-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=1-2*dt;b.vy+=(b.g*1.3-b.vy*2)*dt}
 for(const s of ST)s.u=(s.u+dt*(s.c.fy?1.1:.32))%1;
 schoolStep(dt);for(let i=pops.length-1;i>=0;i--)if((pops[i].t+=dt)>.9)pops.splice(i,1);
 // vents: slow embers from the bed
 if(rnd()<dt*7){const x=view.x+(rnd()-.5)*16;puff(x,floor(x)+.1,1,.35,rnd()<.5?'#f0701c':'#b8330f',.05,1.1)}
 // camera: one pixel scale everywhere, so it scrolls instead of zooming
 const vh=H/U,half=W/U/2,k=1-Math.exp(-dt*3.2),fight=boss.on||boss.st==='gone';let tx=P.x+P.f*1.5+P.vx*.12,ty=clamp(P.y+.1,Math.min(floor(P.x-1.5),floor(P.x),floor(P.x+1.5))+vh/2-1.3,Math.max(TOP-vh/2+.55,floor(P.x)+vh/2-1.3));if(G.mode==='title'){tx=P.x-half*.42;ty=vh/2-1.3}
 if(fight){tx=boss.st==='gone'?P.x:clamp((P.x+boss.x)/2,P.x-half+2.2,P.x+half-2.2);const lo=ARENA[0]-1.6+half,hi=ARENA[1]+1.6-half;tx=lo<hi?clamp(tx,lo,hi):(lo+hi)/2}view.x=lerp(view.x,tx,k);view.y=lerp(view.y,ty,k);view.shake=Math.max(0,view.shake-dt*1.6)}
let labT=0;function labStep(dt){labT+=dt;time.value+=dt;beatT+=dt;if(beatT>1/15){beat.value=time.value;model.update(beatT,{speed:4.5,open:sel.slot==='teeth'?Math.max(0,Math.sin(labT*2.6)):.05});beatT=0}{const q=$('#mini'),k=W/LW/U;model.root.scale.setScalar(q.offsetWidth*k/5.6);model.root.position.set((q.offsetLeft+q.offsetWidth*.52)*k,-(q.offsetTop+q.offsetHeight*.55)*k,0)};model.root.rotation.set(.06,steps(Math.sin(labT*.55)*.4+(sel.slot==='tail'?.15:-.25),16),0)}

/* ---------- screen, input ---------- */
let LW=0,LH=0,turned=false;
function size(){const w=innerWidth,h=innerHeight,dpr=devicePixelRatio||1;turned=h>w&&matchMedia('(pointer:coarse)').matches;LW=turned?h:w;LH=turned?w:h;const st=$('#stage').style;st.width=LW+'px';st.height=LH+'px';st.transformOrigin='0 0';st.transform=turned?`translateX(${w}px) rotate(90deg)`:'none';
 S=Math.max(1,Math.round(LH*dpr/224));while(LW*dpr/S>680||LH*dpr/S>300)S++;const nW=Math.ceil(LW*dpr/S),nH=Math.ceil(LH*dpr/S);cv.style.width=nW*S/dpr+'px';cv.style.height=nH*S/dpr+'px';if(sky&&nW===W&&nH===H)return;W=nW;H=nH;cv.width=W;cv.height=H;cx.imageSmoothingEnabled=false;
 gl.setSize(W,H,false);RA?.dispose();RB?.dispose();const o={minFilter:T.NearestFilter,magFilter:T.NearestFilter,type:T.HalfFloatType};RA=new T.WebGLRenderTarget(W*3,H*3,o);RB=new T.WebGLRenderTarget(W,H,{...o,depthBuffer:false});down.uniforms.s.value.set(1/(W*3),1/(H*3));post.uniforms.s.value.set(1/W,1/H);for(const c of[cam,labCam]){c.left=0;c.right=W/U;c.top=0;c.bottom=-H/U;c.updateProjectionMatrix()}backdrop()}
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(size,120)});size();
const at=e=>turned?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];let sid=null;const stage=$('#stage'),pad=$('#pad');
// the cross is a fixed backdrop: any angle and any strength, always read from its centre; only the thumb marker slides
const aim=(x,y)=>{const cX=pad.offsetLeft+pad.offsetWidth/2,cY=pad.offsetTop+pad.offsetHeight/2,dx=x-cX,dy=y-cY,l=hyp(dx,dy);const q=l<7?0:Math.min(1,l/46);input.x=l?dx/l*q:0;input.y=l?-dy/l*q:0;lit()};
const nub=$('#nub'),lit=()=>{const s=v=>Math.abs(v)>.38?Math.sign(v):0;pad.dataset.x=s(input.x);pad.dataset.y=s(input.y);nub.style.transform=`translate(${input.x*46}px,${-input.y*46}px)`},home=()=>{input.x=input.y=0;sid=null;lit()};
const nearPad=p=>hyp(p[0]-pad.offsetLeft-pad.offsetWidth/2,p[1]-pad.offsetTop-pad.offsetHeight/2)<pad.offsetWidth*.85;
stage.addEventListener('pointerdown',e=>{if(G.mode!=='play'||e.target.closest('button'))return;const p=at(e);if(sid===null&&nearPad(p)){sid=e.pointerId;stage.setPointerCapture(sid);aim(...p)}else if(p[0]>LW*.5){bid=e.pointerId;press()}});
stage.addEventListener('pointermove',e=>{if(e.pointerId===sid)aim(...at(e))});let bid=null;
const lift=e=>{if(e.pointerId===sid)home();else if(e.pointerId===bid)release()};stage.addEventListener('pointerup',lift);stage.addEventListener('pointercancel',lift);
const press=()=>{if(input.down||G.mode!=='play')return;input.down=true;input.held=0;input.used=false;$('#bite').classList.add('on');startBite()},release=()=>{input.down=false;$('#bite').classList.remove('on')};
$('#bite').addEventListener('pointerdown',e=>{e.preventDefault();bid=e.pointerId;press()});stage.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest?.('button'))e.preventDefault()},{passive:false});
const keys={};const keyMove=()=>{const x=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),y=(keys.ArrowUp||keys.w?1:0)-(keys.ArrowDown||keys.s?1:0),l=hyp(x,y)||1;input.x=x/l;input.y=y/l;lit()};
addEventListener('keydown',e=>{if(e.repeat)return;keys[e.key]=1;if(e.key===' '||e.key==='j'){if(G.mode==='play'){e.preventDefault();press()}}else if(e.key==='e'){G.mode==='menu'?shut():G.mode==='play'&&openMenu()}else if(e.key==='Escape'||e.key==='p'){G.mode==='menu'?shut():G.mode==='play'?hold():G.mode==='pause'&&go()}else keyMove()});addEventListener('keyup',e=>{keys[e.key]=0;if(e.key===' '||e.key==='j')release();else keyMove()});

/* ---------- evolution tree ---------- */
const sel={slot:'teeth',i:1};const cost=p=>`${p.meat} meat${p.marrow?' + 1 Marrow':''}`;
// why a part cannot be bought yet, or '' when it can
const block=(k,i)=>{const p=PARTS[k].list[i];return G.size<p.tier?`Eat ${STAGES[p.tier].eat-G.eaten} more meat to grow`:p.req&&!G.own[k][p.req]?`Needs ${PARTS[k].list[p.req].name}`:G.meat<p.meat?`Needs ${p.meat-G.meat} more meat`:G.marrow<(p.marrow||0)?'Needs 1 Marrow':''};
const nodes=Object.entries(PARTS).flatMap(([k,s])=>s.list.map((p,i)=>i?{k,i,p}:0).filter(Boolean));
$('#tabs').innerHTML=Object.entries(PARTS).map(([k,s])=>`<button id="t-${k}"><b>${s.name}</b><small></small></button>`).join('');for(const k in PARTS)$('#t-'+k).onclick=()=>pick(k,suggest(k));
// the part to show first in a branch: the next one you can afford, else the next one along, else what you wear
const suggest=k=>{const l=nodes.filter(n=>n.k===k&&!G.own[k][n.i]);return(l.find(n=>!block(k,n.i))||l[0]||{i:G.worn[k]}).i};
const HEAD=[()=>'Born with',...STAGES.map((s,i)=>()=>G.size>=i?s.name:`${s.name}: eat ${s.eat-G.eaten}`),()=>'+ 1 Marrow'];let shown='',heads=[];
// draws one body part's tree: only the columns it uses, so every box stays large
function branch(k){shown=k;const L=PARTS[k].list,top=L[1].lane,cols=[-1,...new Set(L.slice(1).map(p=>p.col))].sort((a,b)=>a-b),N=cols.length,rows=Math.max(...L.slice(1).map(p=>p.lane-top))+1;heads=cols;
 const cx=p=>(cols.indexOf(p.col??-1)+.5)/N*100,cy=p=>((p.lane??top)-top+.5)/rows*100,hw=43/N;$('#web').style.setProperty('--n',N);$('#web').style.setProperty('--r',rows);$('#cols').style.setProperty('--n',N);
 $('#links').innerHTML=L.map((p,i)=>{if(!i)return'';const q=L[p.req||0],x0=cx(q)+hw,x1=cx(p)-hw,m=cx(L[p.req||0])+50/N;return`<path id="w-${i}" d="M${x0} ${cy(q)}H${m}V${cy(p)}H${x1}"/>`}).join('');
 $('#nodes').innerHTML=L.map((p,i)=>`<button id="n-${i}" style="grid-area:${(p.lane??top)-top+1}/${cols.indexOf(p.col??-1)+1}"><span>${p.name}</span><em></em></button>`).join('');L.forEach((_,i)=>$('#n-'+i).onclick=()=>pick(k,i))}
function openMenu(){if(P.dead||G.mode!=='play')return;G.mode='menu';release();home();$('#menu').hidden=false;$('#hud').hidden=true;model.age(G.size);const n=nodes.find(n=>!G.own[n.k][n.i]&&!block(n.k,n.i));if(n){sel.slot=n.k;sel.i=n.i}else sel.i=suggest(sel.slot);for(const s in PARTS)model.wear(s,look(s,s===sel.slot?sel.i:G.worn[s]),true);drawMenu()}
function shut(){G.mode='play';$('#menu').hidden=true;$('#hud').hidden=false;dress()}
function pick(slot,i){if(slot!==sel.slot)model.wear(sel.slot,look(sel.slot,G.worn[sel.slot]));sel.slot=slot;sel.i=i;model.wear(slot,look(slot,i));drawMenu()}
function drawMenu(){const k=sel.slot,L=PARTS[k].list;if(shown!==k)branch(k);$('#mm').textContent=`${G.meat} meat, ${G.marrow} Marrow`;
 for(const s in PARTS){const t=$('#t-'+s);t.setAttribute('aria-pressed',s===k);t.className=nodes.some(n=>n.k===s&&!G.own[s][n.i]&&!block(s,n.i))?'can':'';t.lastChild.textContent=PARTS[s].list[G.worn[s]].name}
 $('#cols').innerHTML=heads.map(c=>`<b class="${c<0||G.size>=Math.min(c,2)?'on':''}">${HEAD[c+1]()}</b>`).join('');
 L.forEach((p,i)=>{const own=G.own[k][i],on=G.worn[k]===i,b=own?'':block(k,i),shut=!own&&(G.size<p.tier||p.req&&!G.own[k][p.req]),n=$('#n-'+i);n.className=[p.marrow?'rare':'',own?'own':shut?'shut':b?'':'can',on?'worn':'',sel.i===i?'see':''].join(' ');n.lastChild.textContent=on?'Wearing':own?'Owned':p.meat+' meat';if(i)$('#w-'+i).setAttribute('class',own?'own':shut?'':'can')});
 const p=L[sel.i],own=G.own[k][sel.i],on=G.worn[k]===sel.i,b=on?'Wearing':own?(P.atNest!=null?'':'Swap at a nest'):block(k,sel.i),go=$('#grow1');
 $('#pn').textContent=p.name;$('#pg').textContent=p.gives||'Nothing there yet.';$('#pc').textContent=p.costs||'';go.textContent=b||(own?'Wear':'Grow: '+cost(p));go.disabled=!!b;
 $('#trade').hidden=!G.marrow;$('#trade').textContent='1 Marrow for 25 meat'}
function buy(slot,i){const p=PARTS[slot].list[i],own=G.own[slot][i];if(!own){if(block(slot,i)){SFX.no();return}G.meat-=p.meat;G.marrow-=p.marrow||0;G.own[slot][i]=1;P.hp=Math.min(maxHp(),P.hp+maxHp()*.3);SFX.grow();P.grew=1}G.worn[slot]=i;if(slot==='horn')P.horn=3;sel.slot=slot;sel.i=i;model.wear(slot,look(slot,i));save();drawMenu()}
$('#grow1').onclick=()=>buy(sel.slot,sel.i);
$('#trade').onclick=()=>{if(G.marrow){G.marrow--;G.meat+=25;SFX.eat();drawMenu()}};
// corner buttons act the moment a finger lands, so a slide or a second thumb on the pad cannot cancel them
let tapped=0;const tap=(id,fn)=>{const el=$(id);el.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();e.stopPropagation();tapped=performance.now();fn()});el.addEventListener('click',e=>{if(!e.detail)fn()})};
addEventListener('click',e=>{if(e.detail&&performance.now()-tapped<400){e.stopPropagation();e.preventDefault()}},true);
tap('#x',()=>shut());tap('#me',()=>openMenu());
const hold=()=>{G.mode='pause';release();home();$('#stop').hidden=false},go=()=>{G.mode='play';$('#stop').hidden=true};tap('#pause',()=>hold());$('#resume').onclick=go;$('#mute').onclick=()=>{mute=!mute;$('#mute').textContent='Sound: '+(mute?'off':'on')};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='play')hold()});
const startAudio=()=>{try{AC??=new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch{}};
const play=d=>{startAudio();begin(d);$('#title').hidden=$('#win').hidden=true;$('#hud').hidden=false;if(!d)tip('go','Use the pad to swim. Tap Bite to snap up prey.',5)};
function win(){G.mode='win';save();home();$('#hud').hidden=true;$('#win').hidden=false;const m=Math.floor(G.secs/60),s=Math.floor(G.secs%60);$('#tally').textContent=`${m} min ${s} s, ${G.kills} kills, ${G.eaten} meat eaten`;$('#next').hidden=true;
 const list=Object.keys(PARTS).flatMap(k=>G.own[k].map((o,i)=>o&&i?[k,i]:0).filter(Boolean));$('#legs').innerHTML=list.length?list.map(([k,i])=>`<button id="leg-${k}-${i}">${PARTS[k].list[i].name}</button>`).join(''):'<span>You won with no upgrades. That is its own mark.</span>';if(!list.length)$('#next').hidden=false;
 list.forEach(([k,i])=>$(`#leg-${k}-${i}`).onclick=e=>{document.querySelectorAll('#legs button').forEach(b=>b.setAttribute('aria-pressed',b===e.target));$('#next').hidden=false;SFX.marrow();try{localStorage.setItem('marrow-legacy-1',k+':'+i)}catch{}});try{localStorage.removeItem(KEY)}catch{}}
$('#again').onclick=()=>play();$('#start').onclick=()=>play(load());$('#fresh').onclick=()=>play();

/* ---------- heads-up display ---------- */
const bar=(s,v)=>{const q='scaleX('+clamp(v).toFixed(3)+')',el=$(s);if(el.style.transform!==q)el.style.transform=q},txt=(s,v)=>{const el=$(s);if(el.textContent!==String(v))el.textContent=v};
function hud(){txt('#hp',`HP: ${Math.max(0,Math.ceil(P.hp))}/${maxHp()}`);$('#hp').classList.toggle('low',P.hp<maxHp()*.3);txt('#nm',G.meat);txt('#nw',G.marrow);$('#boss').hidden=!boss.on;if(boss.on)bar('#boss i',boss.hp/boss.max);const can=nodes.some(n=>!G.own[n.k][n.i]&&!block(n.k,n.i));$('#me').classList.toggle('go',can)}

/* ---------- run ---------- */
const draw=()=>G.mode==='menu'?drawLab():drawWorld();
fresh();dress(true);secrets();P.x=9;P.y=2.6;view.x=6;const had=load();$('#load').textContent='Start as a small fish. Eat, grow teeth, fins and a tail, and take the reef from Old Ironjaw.';$('#start').hidden=false;$('#start').textContent=had?'Continue':'Start';$('#fresh').hidden=!had;
for(let i=0;i<6;i++)step(.03);
$('#start').hidden=$('#fresh').hidden=true;const blurb=$('#load').textContent;$('#load').textContent='Loading the reef: 0%';
let last=0;const frame=n=>{const dt=Math.min(.04,(n-last)/1000);last=n;if(G.mode==='pause'||G.mode==='win')return;G.mode==='menu'?labStep(dt):step(dt);if(G.mode==='play')hud();draw()};
const build=i=>{if(i<NCH){paintChunk(i);$('#load').textContent=`Loading the reef: ${Math.round((i+1)/NCH*100)}%`;draw();setTimeout(build,0,i+1);return}$('#load').textContent=blurb;$('#start').hidden=false;$('#fresh').hidden=!had;window.marrow.ready=true;if(!window.marrow.held)gl.setAnimationLoop(frame)};
window.marrow={school:()=>school,kill,weeds,newSchool,G,P,boss,foes,items,cols,input,view,step,hud,draw,labStep,openMenu,shut,buy,pick,press,release,play,dims:()=>[W,H,S],held:false,stop:()=>{window.marrow.held=true;gl.setAnimationLoop(null)},floor,roof,strikeBoss,win,ARENA};
build(0);
