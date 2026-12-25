// Marrow: creature and scenery models. Every body is one smooth loft; every part is a separate mesh that plugs into it.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
export {T};
export const PI=Math.PI,lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
let seed=7;export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
export const paint=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const std=(c,r=.5)=>new T.MeshStandardMaterial({color:c,roughness:r});
const geom=(p,ix,x={})=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));for(const k in x)g.setAttribute(k,new T.Float32BufferAttribute(x[k],k==='uv'?2:3));g.setIndex(ix);if(!x.normal)g.computeVertexNormals();return g};

/* ---------- lofted body surface ---------- */
// key rows: t along the body, height above mouth line, depth below, half width, centre line
class Surf{
 constructor(key,hinge=.79,cap=.76){this.hinge=hinge;this.cap=cap;this.lut=[1,2,3,4].map(j=>{const c=new T.CatmullRomCurve3(key.map(k=>new T.Vector3(k[0],k[j],0))),raw=[],out=[];for(let i=0;i<=400;i++){const p=c.getPoint(i/400);raw.push([p.x,p.y])}let i=1;for(let n=0;n<=300;n++){const t=n/300;while(i<400&&raw[i][0]<t)i++;const[p,q]=[raw[i-1],raw[i]];out.push(lerp(p[1],q[1],clamp((t-p[0])/(q[0]-p[0]||1))))}return out})}
 v(j,t){const f=clamp(t)*300,i=Math.min(299,Math.floor(f));return lerp(this.lut[j][i],this.lut[j][i+1],f-i)}
 X(t){return -1.55+t*3.1}
 P(t,a){t=clamp(t);const q=this.cap>1?0:clamp((t-this.cap)/(1-this.cap)),cap=Math.sqrt(Math.max(0,1-q**2.3)),s=Math.sin(a),c=Math.cos(a);
  return new T.Vector3(this.X(t),this.v(3,t)+(s>0?this.v(0,t):this.v(1,t))*cap*s,this.v(2,t)*cap*Math.sign(c)*Math.abs(c)**.92)}
 N(t,a){if(t>.9995&&this.cap<1)return new T.Vector3(1,0,0);const e=.004;return this.P(t+e,a).sub(this.P(t-e,a)).cross(this.P(t,a+.01).sub(this.P(t,a-.01))).normalize()}
 loft(ts,a0,a1,m,col){const p=[],n=[],uv=[],c=[],ix=[];ts.forEach((t,i)=>{for(let k=0;k<=m;k++){const a=lerp(a0,a1,k/m);p.push(...this.P(t,a));n.push(...this.N(t,a));uv.push(t,(a+PI/2)/(2*PI));if(col){const q=col(t,Math.sin(a));c.push(q.r,q.g,q.b)}
   if(i&&k){const w=m+1,A=(i-1)*w+k-1,B=i*w+k-1;ix.push(A,B,B+1,A,B+1,A+1)}}});return geom(p,ix,col?{normal:n,color:c}:{normal:n,uv})}
 headT(n){return seq(n,k=>this.hinge+(1-this.hinge)*Math.sin(k*PI/2))}
 lining(dir,n=20){const p=[],ix=[];this.headT(n).forEach((t,i)=>{const a=this.P(t,0);for(let k=0;k<=8;k++){const s=k/8*2-1;p.push(a.x,a.y+dir*.13*(1-s*s)*(a.z/.4),a.z*s*.995);if(i&&k){const A=(i-1)*9+k-1,B=A+9;ix.push(A,B,B+1,A,B+1,A+1)}}});return geom(p,ix)}
 throat(){const s=[],h=this.P(this.hinge,0);for(let i=0;i<36;i++){const v=this.P(this.hinge,i/36*2*PI);s.push(new T.Vector2(v.z*.98,v.y*.98))}const m=new T.Mesh(new T.ShapeGeometry(new T.Shape(s)),new T.MeshBasicMaterial({color:'#2a0612',side:T.DoubleSide}));m.rotation.y=-PI/2;m.scale.x=-1;m.position.x=h.x-.02;return m}
}
export const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

/* ---------- ribbed membrane: every fin and tail ---------- */
const finM=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.45,clearcoat:.3});
export function finBase({root,a0,a1,len,rays=9,bend=0,cols=['#8d2219','#ff7d3a','#ffd48a'],thick=.05,dark='#4a1015',fine=1}){
 const U=Math.round(rays*8*fine),V=Math.round(20*fine),p=[],c=[],ix=[],K=cols.map(x=>new T.Color(x)),D=new T.Color(dark);
 for(const side of[1,-1])for(let i=0;i<=U;i++){const s=i/U,a=lerp(a0,a1,s),rib=Math.cos(s*rays*2*PI),l=len(s)*(1+.035*rib);
  for(let j=0;j<=V;j++){const r=j/V,th=side*(thick*(1-r)**1.5+.006+.012*rib*(1-r*.6))*Math.sin(clamp(Math.min(s,1-s)*14)*PI/2)*(r>.98?0:1);
   p.push((s-.5)*root+Math.cos(a)*l*r,Math.sin(a)*l*r,bend*r*r*l+th);const q=r<.5?K[0].clone().lerp(K[1],r*2):K[1].clone().lerp(K[2],r*2-1);q.lerp(D,rib>.75?.32:0);if(r>.93||s<.012||s>.988)q.lerp(D,.8);c.push(q.r,q.g,q.b);
   if(i&&j){const o=side>0?0:(U+1)*(V+1),A=o+(i-1)*(V+1)+j-1,B=A+V+1;side>0?ix.push(A,B+1,B,A,A+1,B+1):ix.push(A,B,B+1,A,B+1,A+1)}}}
 return new T.Mesh(geom(p,ix,{color:c}),finM)}

/* ---------- player skin ---------- */
const skin=(g,w,h,bump)=>{const d=y=>Math.abs(y/h-.5)*2;
 for(let y=0;y<h;y++){const k=d(y),c=new T.Color('#b8351f').lerp(new T.Color('#ff7d3a'),clamp(k/.38)).lerp(new T.Color('#ffe7bd'),clamp((k-.46)/.16));g.fillStyle=bump?'#888':'#'+c.getHexString();g.fillRect(0,y,w,1)}
 const sx=w/46,sy=h/40;for(let i=33;i>=4;i--)for(let j=0;j<40;j++){const x=(i+(j%2)/2)*sx,y=(j+.5)*sy,k=d(y);g.beginPath();g.arc(x,y,sy*.72,PI*.5,PI*1.5);g.lineWidth=bump?4:2.5;g.strokeStyle=bump?'#333':`rgba(110,22,14,${k<.5?.4:.13})`;g.stroke()}
 if(bump)return;
 g.globalAlpha=.75;g.fillStyle='#6d1a1c';for(const[x0,b]of[[.2,.03],[.36,.034],[.52,.036]]){g.beginPath();for(const s of[1,-1])for(let i=0;i<=60;i++){const k=s>0?i/60:1-i/60,y=lerp(.24,.76,k),e=Math.sin(k*PI)**.6;g.lineTo((x0+.02*Math.sin(k*21)+s*b*(e||0))*w,y*h)}g.fill()}
 g.globalAlpha=1;for(let i=0;i<70;i++){g.fillStyle='rgba(109,26,28,.55)';g.beginPath();g.arc(lerp(.74,.95,rnd())*w,(.5+(rnd()-.5)*.3)*h,3+rnd()*4,0,7);g.fill()}
 g.fillStyle='#5a1218';for(const v of[.25,.75])g.fillRect(.79*w-6,(v-.009)*h,w,.018*h);
 for(const s of[-1,1]){g.strokeStyle='#6d1a1c';g.lineWidth=9;g.lineCap='round';g.beginPath();for(let i=0;i<=20;i++){const k=i/20;g.lineTo((.685-.03*Math.sin(k*PI))*w,(.5+s*lerp(.12,.31,k))*h)}g.stroke()}};
const S0=new Surf([[0,.12,.12,.05,.05],[.14,.17,.17,.09,.04],[.34,.4,.38,.24,0],[.54,.6,.55,.37,-.03],[.7,.62,.55,.42,-.06],[.84,.54,.42,.39,-.09],[1,.42,.3,.33,-.08]]);
const amp=x=>.15*clamp((.28-x)/1.83)**1.6,wave=(x,t)=>amp(x)*Math.sin(x*2.5+t);
const ivory=new T.MeshPhysicalMaterial({color:'#fff8e2',roughness:.25,clearcoat:.8});
const cone=(len,r,hook=.22)=>{const g=new T.ConeGeometry(r,len,9,6);g.translate(0,len/2,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/len;p.setX(i,p.getX(i)-y*y*len*hook)}g.computeVertexNormals();return g};
const C2=x=>new T.Color(x);
// keeps a grey fish grey: warm light would otherwise turn its shaded side rusty. Bone, horn and anything already colourful is left alone.
const keepCool=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','{vec3 em=totalEmissiveRadiance,L=outgoingLight-em;float q=smoothstep(.3,.42,(diffuseColor.r-diffuseColor.b)/max(diffuseColor.r,.001));outgoingLight=mix(max(dot(L,vec3(.3,.5,.2)),.03)*vec3(.94,1.,1.07),L,q)+em;}\n#include <opaque_fragment>')};return m};
const glowM=new T.MeshStandardMaterial({color:'#bff8ff',emissive:'#39d9ff',emissiveIntensity:1.5}); // the mark of a Marrow part
// a tapering limb along a curve, coloured along its length. Its first ring is wide and sits inside the body, so it swells out of the skin.
const limb=(pts,rad,col,n=16,m=12)=>{const cu=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),F=cu.computeFrenetFrames(n),p=[],c=[],ix=[];for(let i=0;i<=n;i++){const u=i/n,o=cu.getPoint(u),R=rad(u),q=col(u);for(let k=0;k<=m;k++){const a=k/m*2*PI,x=Math.cos(a)*R,y=Math.sin(a)*R,N=F.normals[i],B=F.binormals[i];p.push(o.x+N.x*x+B.x*y,o.y+N.y*x+B.y*y,o.z+N.z*x+B.z*y);c.push(q.r,q.g,q.b);if(i&&k){const A=(i-1)*(m+1)+k-1,D=A+m+1;ix.push(A,A+1,D+1,A,D+1,D)}}}return geom(p,ix,{color:c})};
const along=(a,u)=>{const q=clamp(u)*(a.length-1),i=Math.min(a.length-2,Math.floor(q));return lerp(a[i],a[i+1],q-i)};let shared;
function skinKit(){if(shared)return shared;const map=paint(1024,1024,(g,w,h)=>skin(g,w,h)),bump=paint(1024,1024,(g,w,h)=>skin(g,w,h,true));for(const t of[map,bump]){t.wrapT=T.RepeatWrapping;t.anisotropy=4}bump.colorSpace=T.NoColorSpace;return shared={map,bump}}
const edgeMat=(k=.014,c='#3a0d14')=>{const e=new T.MeshBasicMaterial({color:c,side:T.BackSide});e.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${k.toFixed(4)};`)};return e};

/* ---------- starter candidates: same sockets, gentler bodies ---------- */
// paints a simple bold skin: back, side and belly bands, one soft marking, a small smile and a blush
// armour, described once and used twice: painted on the skin and raised in the surface, so the two always line up.
// Five great plates lap from skull to tail. t runs tail to nose, d from the spine (0) to the belly (1); null is bare skin.
const BANDS=[.012,.15,.3,.45,.61,.95];
const plate=(t,d)=>{const u=t+.1*d;if(t<BANDS[0]||u>=BANDS[5])return null;let i=0;while(u>BANDS[i+1])i++;const q=clamp((BANDS[i+1]-u)/(BANDS[i+1]-BANDS[i])),e=t<.66?.5:lerp(.5,.17,clamp((t-.66)/.1)),end=e-(i<4?.13*(1-q)**1.4:0)-(t>.86?(t-.86)*1.7:0);return d>end?null:{i,q,rim:end-d,d}};
const plateHigh=(t,d)=>{const s=plate(t,d);if(!s)return 0;const lip=s.i===4?clamp((s.q-.35)/.65)**1.6:s.q**1.4,keel=Math.max(0,1-d/.055),tooth=s.i===4?(s.q>.5?Math.max(0,1-Math.abs(s.q-.86)/.14):0):Math.max(0,1-Math.abs(s.q-.72)/.3);return(.045+.2*lip)*Math.min(1,s.rim*16)+keel*(.06+.36*tooth)+.1*lip*Math.max(0,1-s.rim/.09)*Math.min(1,s.rim*30)};
// scales in relief: small overlapping shingles that match the painted ones, with a low saw along the spine
const scaleHigh=(t,d)=>{const j=Math.floor(d*11),q=t<.004||t>.76?0:1-(((t*256-11.6)/11-(j%2)/2)%1+1)%1,s=((t*13)%1);return(.04*q*Math.min(1,(.8-d)*8)*clamp((.76-t)*14)*(d<.8?1:0))+Math.max(0,1-d/.05)*.15*(1-s)*clamp(t*12)*clamp((.72-t)*9)};
const blendHex=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k);
const paintPlates=(g,side,back,line,belly)=>{const im=g.getImageData(0,0,256,256),D=im.data,P=blendHex(back,'#05070a',.52),F=blendHex(back,side,.3),L=blendHex(side,belly,.72),K=new T.Color(line).multiplyScalar(.4),c=new T.Color(),o={};
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){const s=plate((x+.5)/256,Math.abs(y+.5-128)/128);if(!s)continue;c.copy(P).lerp(F,s.q*.8);if(s.d<.03)c.lerp(L,.45);if(s.q>.87)c.lerp(L,.85);else if(s.q<.09&&s.i<4)c.copy(K);else if(s.rim<.028)c.lerp(L,.6);c.getRGB(o,T.SRGBColorSpace);const i=(y*256+x)*4;D[i]=o.r*255;D[i+1]=o.g*255;D[i+2]=o.b*255}g.putImageData(im,0,0)};
export const softSkin=({back,side,belly,mark,line,hinge=.84,blush,pat},scaly)=>{const t=paint(256,256,g=>{for(let y=0;y<256;y++){const k=Math.abs(y/256-.5)*2;g.fillStyle=k<.3?back:k<.52?side:belly;g.fillRect(0,y,256,1)}g.fillStyle=mark;pat?.(g);if(scaly===2)paintPlates(g,side,back,line,belly);if(scaly===1)for(let i=0;i<17;i++)for(let j=0;j<22;j++){const x=18+(i+(j%2)/2)*11,y=j*11.6;g.fillStyle='rgba(20,22,28,.5)';g.beginPath();g.arc(x,y+5,6.4,PI*.5,PI*1.5);g.fill();g.fillStyle='rgba(240,240,225,.4)';g.beginPath();g.arc(x+2.5,y+5,4,PI*.5,PI*1.5);g.fill()}if(blush){g.fillStyle=blush;for(const s of[-1,1])g.fillRect(206,128+s*52-7,17,14)}g.fillStyle=line;const h=Math.round(hinge*256);for(const y of[64,192])g.fillRect(h-7,y-3,256-h,6)});t.wrapT=T.RepeatWrapping;t.magFilter=T.NearestFilter;return t};
const dots=(L,r)=>g=>{for(const[x,y]of L)for(const s of[-1,1]){g.beginPath();g.arc(x*256,128+s*y*128,r,0,7);g.fill()}};
export const STARTERS=[
 {id:'yolk',name:'Yolk',line:'Just hatched, still carrying its egg yolk.',key:[[0,.08,.08,.04,.05],[.14,.12,.12,.06,.05],[.34,.22,.2,.12,.06],[.52,.36,.5,.26,.06],[.66,.46,.74,.4,.04],[.82,.56,.5,.44,.02],[1,.5,.34,.4,.05]],hinge:.88,soft:1,dorsal:.55,cols:['#5f8a86','#a9cdb8','#e6eed0'],dark:'#2c5a60',arm:'#86b3a0',eye:{s:1.95,t:.8,a:.42,iris:'#4f8580',pupil:.62,lid:'#86b3a0',open:1.25,glint:1.7},skin:{back:'#4f8580',side:'#9fc4b0',belly:'#f6b83c',mark:'#c4e0c8',line:'#2c5a60',hinge:.88,blush:'#e8a48c',pat:g=>{g.fillStyle='#d8ecd0';for(let i=0;i<13;i++)g.fillRect(24+i*13,125,7,6);g.fillRect(180,30,76,34);g.fillRect(180,192,76,34)}}},
 {id:'button',name:'Button',line:'Round, freckled and easily startled.',key:[[0,.1,.1,.05,.03],[.14,.2,.2,.1,.02],[.32,.52,.52,.32,0],[.52,.78,.76,.52,-.01],[.7,.8,.76,.56,-.02],[.86,.66,.58,.5,-.02],[1,.46,.38,.4,.02]],hinge:.9,soft:1,dorsal:.7,cols:['#9a6a2a','#e0a850','#f4e0a0'],dark:'#5a3a18',arm:'#d09a48',eye:{s:1.75,t:.83,a:.4,iris:'#7a5732',pupil:.6,lid:'#d2a04e',open:1.2,glint:1.7},skin:{back:'#b07a30',side:'#e0b060',belly:'#f6ecc8',mark:'#8a5a24',line:'#5a3018',hinge:.9,blush:'#e88a70',pat:dots([[.3,.1],[.42,.2],[.5,.06],[.58,.25],[.66,.12],[.36,.3],[.74,.05]],5)}},
 {id:'tad',name:'Tad',line:'All head and hope, with a tail like a tadpole.',key:[[0,.06,.06,.04,.04],[.16,.1,.1,.06,.04],[.36,.18,.18,.11,.03],[.54,.38,.4,.26,0],[.7,.68,.66,.5,-.02],[.85,.7,.6,.54,-.02],[1,.5,.4,.44,.02]],hinge:.89,soft:1,dorsal:.45,cols:['#4a5a26','#8a9a44','#d2d08a'],dark:'#26361f',arm:'#7a7040',slim:.8,eye:{s:1.9,t:.84,a:.55,iris:'#c49a30',pupil:.6,lid:'#8a9a44',open:1.2,glint:1.7},skin:{back:'#56682c',side:'#94a24c',belly:'#ece8b8',mark:'#42552a',line:'#26361f',hinge:.89,blush:'#d89a70',pat:dots([[.2,.08],[.34,.08],[.48,.1],[.62,.16]],7)},
  // mossier, then swamp-bronze as it grows
  older:[{back:'#465428',side:'#7f8a42',belly:'#dcd6a4',mark:'#2e3c1e',blush:'#b88a5c'},{back:'#40401f',side:'#85703a',belly:'#d8c692',mark:'#262414',line:'#1c1a10',blush:'#a86a40'}]},
 {id:'helm',name:'Helm',line:'A hatchling in a helmet two sizes too big. A cousin of Old Ironjaw.',key:[[0,.09,.09,.05,.03],[.14,.15,.15,.08,.02],[.34,.32,.32,.2,0],[.5,.5,.5,.34,-.01],[.58,.72,.62,.5,-.01],[.82,.72,.56,.52,-.03],[1,.5,.36,.42,.01]],hinge:.89,soft:1,dorsal:.5,cols:['#83527e','#b98aa4','#ecd0c8'],dark:'#50305a',arm:'#b98aa4',eye:{s:1.7,t:.84,a:.42,iris:'#83527e',pupil:.6,lid:'#a88250',open:1.2,glint:1.7},skin:{back:'#83527e',side:'#b98aa4',belly:'#f0dcd0',mark:'#50305a',line:'#4f3620',hinge:.89,pat:g=>{for(let y=0;y<256;y++){const k=Math.abs(y/256-.5)*2;g.fillStyle=k<.22?'#a88250':k<.58?'#d2b47c':'#f0e2b4';g.fillRect(140,y,116,1)}g.fillStyle='#7a5732';g.fillRect(138,0,6,256);g.fillRect(182,86,5,84);g.fillStyle='#e8a48c';for(const s of[-1,1])g.fillRect(204,128+s*54-7,17,14)}}},
 {id:'ember',name:'Ember',line:'Plain grey at first. Colour comes with growing up.',key:[[0,.1,.1,.05,.05],[.14,.16,.16,.09,.04],[.34,.4,.38,.24,.01],[.54,.62,.58,.4,-.01],[.7,.7,.62,.5,-.03],[.85,.64,.52,.48,-.03],[1,.48,.36,.4,.01]],hinge:.88,soft:1,dorsal:.8,cols:['#4c565e','#7d8a90','#b4bdbc'],dark:'#2a2f36',cool:1,eye:{s:1.8,t:.835,a:.45,iris:'#6a6450',pupil:.6,lid:'#7d8a90',open:1.2,glint:1.7},
  skin:{back:'#4e5a64',side:'#86949c',belly:'#d2d8d6',mark:'#39424c',line:'#2a2f36',hinge:.88,blush:'#a89494',pat:g=>{for(const x of[.2,.36,.52])for(let i=-22;i<=22;i++)g.fillRect(x*256-4*(1-Math.abs(i)/24),128+i*1.8,8*(1-Math.abs(i)/24)+1,2)}},
  // the body warms a little at each growth stage: grey hatchling, dusty juvenile, smouldering adult
  older:[{back:'#5c5250',side:'#a08a7c',belly:'#d8d0c0',mark:'#4a302c',line:'#2e2422',blush:'#b08878'},{back:'#6a3e30',side:'#b87a58',belly:'#e4d2b2',mark:'#4a1c14',line:'#32160f',blush:'#c07a60'}]}];
export const starter=id=>{const o=typeof id==='string'?STARTERS.find(s=>s.id===id):id,specs=[o.skin,...(o.older||[]).map(k=>({...o.skin,...k}))],made={},tex=(n,b,j)=>made[n+'-'+b+'-'+j]??=softSkin({...specs[n],...(j?{hinge:[0,.77,.75,1.1,.775,.78][j],blush:null}:{})},b),f=buildPlayer({...o,map:tex(0,0,0)});let n=0,b=0,j=0;const put=()=>f.M.map=tex(n,b,j);f.age=v=>{n=Math.min(v,specs.length-1);f.lidM.color.set(o.older?specs[n].side:o.eye.lid);put()};f.maw=v=>{j=v;put()};f.coat=v=>{b=v;put()};return f};

// ancient forms, grown from fossils. look: parts the form always shows. hp and speed are its trade.
export const FORMS={
 armour:{from:'reef',name:'Plateskull',hp:8,speed:.93,look:{body:2},body:{key:[[0,.08,.08,.05,.05],[.14,.13,.13,.08,.04],[.34,.3,.3,.2,0],[.5,.58,.54,.4,-.01],[.58,.86,.74,.6,-.01],[.82,.86,.66,.62,-.04],[1,.62,.44,.48,.01]],hinge:.86,soft:1,dorsal:.5,cols:['#4f3620','#8a6a3a','#cdb07a'],dark:'#2b1c12',eye:{s:1.15,t:.845,a:.5,iris:'#c8762c',pupil:.5,lid:'#8a6a3a',open:.7,glint:1.1},skin:{back:'#5a4024',side:'#94703c',belly:'#d8c08a',mark:'#4a3018',line:'#2b1c12',hinge:.86,pat:g=>{for(let y=0;y<256;y++){const k=Math.abs(y/256-.5)*2;g.fillStyle=k<.22?'#6e5028':k<.58?'#a8824a':'#e0c890';g.fillRect(140,y,116,1)}g.fillStyle='#3a2612';g.fillRect(138,0,5,256);g.fillRect(180,86,4,84);for(const s of[-1,1])g.fillRect(143,128+s*46,76,3)}}}},
 ribbon:{from:'caves',name:'Ribbon eel',hp:-5,speed:1.13,look:{tail:3},body:{plain:1,key:[[0,.08,.08,.04,.04],[.14,.12,.12,.07,.03],[.34,.26,.26,.16,.01],[.54,.36,.36,.24,0],[.7,.4,.36,.32,-.01],[.85,.38,.32,.32,-.02],[1,.3,.24,.27,0]],hinge:.86,soft:1,dorsal:.6,slim:.78,cols:['#c08a24','#e0ac3c','#ffe08a'],dark:'#4a3410',eye:{s:1.05,t:.85,a:.5,iris:'#f0cc6a',pupil:.5,lid:'#30313a',open:.95,glint:1.2},skin:{back:'#15161c',side:'#30313a',belly:'#c4963a',mark:'#0c0c10',line:'#f0cc6a',hinge:.86,pat:g=>{g.fillStyle='#f0cc6a';for(let x=0;x<256;x+=4)g.fillRect(x,40+Math.round(Math.sin(x*.05)*2),3,3),g.fillRect(x,213+Math.round(Math.sin(x*.05)*2),3,3)}}}}};
// the fish you play: Tad as hatchling and juvenile, Ember, in its plain grey, once adult. Both wear the same parts; only one is awake.
export const grower=()=>{const bodies=[starter('tad'),starter('ember')],root=new T.Group(),worn={},old={};let on=0,F=null,stage=0;const shown=()=>F?old[F]:bodies[on],put=(s,i,snap)=>shown().wear(s,F&&s in FORMS[F].look?FORMS[F].look[s]:i,snap);bodies.forEach((b,i)=>{root.add(b.root);b.root.visible=!i});
 return{root,bodies,wear(s,i,snap){worn[s]=i;put(s,i,snap)},age(n){stage=n;const to=n>1?1:0;if(to!==on){on=to;this.show()}bodies[on].age(on?0:n)},
 // an ancient form replaces the body but wears the same parts
 form(id){id=id||null;if(id===F)return;F=id;if(F&&!old[F]){old[F]=starter(FORMS[F].body);root.add(old[F].root)}this.show()},
 show(){bodies.forEach((b,i)=>b.root.visible=!F&&i===on);for(const k in old)old[k].root.visible=k===F;for(const s in worn)put(s,worn[s],true)},update:(dt,o)=>shown().update(dt,o)}};

/* ---------- the player fish: a body plus three slots with four looks each ---------- */
// o: key (body profile), hinge (mouth corner), map (skin), cols (fin colours), arm, eye, soft (no nubs), dorsal (size)
export function buildPlayer(o={}){
 const S=o.key?new Surf(o.key,o.hinge||.79):S0,E={s:1.4,t:.845,a:.62,iris:'#f2b01e',pupil:.42,lid:'#c2431f',open:.95,glint:1,...o.eye},fin=p=>finBase({...p,...(o.cols?{cols:o.cols}:{}),...(o.dark?{dark:o.dark}:{})}),BC=(o.cols||['#8d2219','#ff7d3a','#ffd48a']).map(C2),BD=C2(o.dark||'#4a1015'),tOf=x=>(x+1.55)/3.1,fy=x=>S.v(3,tOf(x))-S.v(1,tOf(x))*.42,fz=x=>S.v(2,tOf(x))*.9;
 const{map,bump}=o.map?{map:o.map,bump:null}:skinKit(),root=new T.Group(),fish=new T.Group();root.add(fish);
 const M=new T.MeshPhysicalMaterial({map,bumpMap:bump,bumpScale:1.4,roughness:.42,clearcoat:.5,clearcoatRoughness:.35}),FM=finM.clone(),mix3=u=>u<.5?BC[0].clone().lerp(BC[1],u*2):BC[1].clone().lerp(BC[2],u*2-1),edge=edgeMat(.018);
 const sk=(g,p)=>{p.add(new T.Mesh(g,M));if(!o.map)p.add(new T.Mesh(g,edge))};
 if(o.cool){keepCool(M);keepCool(FM)}
 /* one body, four skulls. The trunk stops at the neck; each jaw brings its own whole head, grown from the same surface and
    painted with the same skin, so there is never a join. Rows are at t = .6 .72 .84 .93 1 along the head. */
 /* and six bodies: each tail reshapes everything behind the neck. Radii are at t = 0 .14 .3 .44, then ease into the neck. */
 const NECK=.6,TS=[0,.14,.3,.44],fat=o.slim||1,TK=[{},
  {ext:.12,h:[.09,.12,.25,.43],w:[.05,.07,.15,.26]},                      // fork: slim, quick
  {ext:.22,h:[.075,.1,.25,.45],w:[.12,.12,.17,.28]},                      // shark: narrow stem with side keels
  {ext:1.9,h:[.035,.14,.24,.34],w:[.02,.07,.14,.22],amp:.4,rise:.15,k:2.3}, // eel: one long ribbon of a body
  {ext:.05,h:[.19,.23,.3,.42],w:[.1,.13,.19,.27]},                       // lobe: deep and fleshy to the root
  {ext:.34,h:[.1,.15,.3,.44],w:[.1,.14,.22,.3],mace:.34}];                // club: the spine itself ends in a mace
 const bodyOf=i=>{const k=TK[i],b=Object.create(S);b.k=k;if(k.h){const at4=(a,t)=>{let j=1;while(j<3&&t>TS[j])j++;const q=clamp((t-TS[j-1])/(TS[j]-TS[j-1]));return lerp(a[j-1],a[j],q*q*(3-2*q)*.5+q*.5)*fat};
   b.v=(j,t)=>{const s=S.v(j,t);if(t>=NECK||j===3)return s;const a=(at4(j===2?k.w:k.h,Math.min(t,.44))+(k.mace?k.mace*fat*Math.exp(-(((t-.065)/.036)**2)):0))*(k.mace?Math.sqrt(clamp(t/.03)):1),q=clamp((t-.36)/(NECK-.36));return lerp(a,s,q*q*(3-2*q))};b.X=t=>S.X(t)-k.ext*clamp((.46-t)/.46)**1.25}
  b.tAt=x=>{let lo=0,hi=1;for(let i=0;i<22;i++){const q=(lo+hi)/2;b.X(q)<x?lo=q:hi=q}return(lo+hi)/2};
  b.top=x=>{const t=b.tAt(x);return b.v(3,t)+b.v(0,t)};b.low=x=>{const t=b.tAt(x);return b.v(3,t)-b.v(1,t)};
  b.sway=(x,p)=>k.amp?k.amp*clamp((.28-x)/3.6)**1.15*Math.sin(x*k.k+p):wave(x,p);b.lift=(x,p)=>k.rise?k.rise*clamp((.1-x)/3.3)**1.1*Math.sin(x*k.k+p+1.2):0;return b};
 const trunks=[],moving=(b,geo,mat,parent)=>{const q=new T.Mesh(geo,mat);q.frustumCulled=false;parent.add(q);b.bend.push([geo,geo.attributes.position.array.slice()]);return q};
 const raise=(h,t0,t1,n,a0,high=plateHigh)=>{const G=h.loft(seq(n,k=>lerp(t0,t1,k)),-a0,PI+a0,72),q=G.attributes.position,w=G.attributes.normal,uv=G.attributes.uv;for(let v=0;v<q.count;v++){const t=uv.getX(v),d=Math.abs(uv.getY(v)-.5)*2,z=high(t,d)*clamp(h.v(0,t)*2.4,.3,1)*(o.slim||1)+.003;q.setXYZ(v,q.getX(v)+w.getX(v)*z,q.getY(v)+w.getY(v)*z,q.getZ(v)+w.getZ(v)*z)}G.computeVertexNormals();return G};
 const shellOf=(b,kind)=>{const S2=b.shells??={};if(!S2[kind]){const g=S2[kind]=new T.Group();b.g.add(g);moving(b,kind===2?raise(b,.012,NECK,b.k.ext>1?150:100,.35):raise(b,.004,NECK,b.k.ext>1?190:140,.1,scaleHigh),M,g)}return S2[kind]},helmOf=(q,kind)=>{const H2=q.helms??={};if(!H2[kind]){H2[kind]=new T.Mesh(kind===2?raise(q.h,NECK,Math.min(.955,q.h.hinge>.99?.93:.955),60,-.02):raise(q.h,NECK,.765,36,-.02,scaleHigh),M);q.b.add(H2[kind])}return H2[kind]};
 // back fins grow out of the spine: one sheet per body shape, wide and buried at the root, that bends with the swim
 const crest=(b,hold,t0,t1,n,V,tip,w,ribs)=>{const p=[],c=[],ix=[];for(const side of[1,-1])for(let i=0;i<=n;i++){const u=i/n,t=lerp(t0,t1,u),x=b.X(t),y=b.v(3,t)+b.v(0,t),[tx,ty,bx]=tip(u,x,y),rib=Math.cos(u*ribs*2*PI),W=Math.min(w,b.v(2,t)*.75)*Math.min(1,Math.sin(u*PI)*2.5);for(let k=0;k<=V;k++){const r=k/V;p.push(lerp(x,tx,r)+bx*Math.sin(r*PI),lerp(y-.05,ty,r),side*(W*(1-r)**3+(.03+.012*rib)*(1-r)*Math.min(1,Math.sin(u*PI)*5)));const q=mix3(r*.95);if(rib>.6)q.lerp(BD,.38);if(k===V)q.lerp(BD,.7);c.push(q.r,q.g,q.b);if(i&&k){const A=(side>0?0:(n+1)*(V+1))+(i-1)*(V+1)+k-1,B=A+V+1;side>0?ix.push(A,B+1,B,A,A+1,B+1):ix.push(A,B,B+1,A,B+1,A+1)}}}moving(b,geom(p,ix,{color:c}),FM,hold)};
 const crestOf=(b,kind)=>{const C=b.crests??={};if(!C[kind]){const g=C[kind]=new T.Group();parts.dorsal[kind][0].add(g);
   if(kind===1)crest(b,g,b.k.ext>1?.14:.1,.6,100,7,(u,x,y)=>{const h=(.1+.78*Math.sin(clamp(u*.93+.05)**.8*PI)**.75)*fat*(1+.13*Math.cos(u*22*PI));return[x-h*.3,y+h,0]},.13,11);
   else{crest(b,g,.31,.59,36,9,(u,x,y)=>[b.X(.36)-.12+u*.12,b.top(b.X(.45))+.95*fat,lerp(.17,.13,u)],.2,3);crest(b,g,.1,.19,16,5,(u,x,y)=>[b.X(.1)-.08+u*.04,b.top(b.X(.14))+.26*fat,.04],.07,2)}}return C[kind]};
 const trunkOf=i=>{if(trunks[i])return trunks[i];const b=bodyOf(i),g=new T.Group();b.g=g;b.bend=[];fish.add(g);moving(b,b.loft(seq(i===3?84:i===5?90:46,k=>k*NECK),-PI/2,PI*1.5,40),M,g);if(i===3)eelTrim(b);if(i===5)spikes(b);return trunks[i]=b};
 const spikes=b=>{for(const[t,n,l,o2]of[[.095,7,.24,0],[.055,7,.3,.45],[.02,4,.24,.2]])for(let i=0;i<n;i++){const a=i/n*2*PI+o2,q=b.P(t,a),N=b.N(t,a);N.x-=t<.03?1:.35;N.normalize();moving(b,limb([0,.5,1].map(u=>q.clone().addScaledVector(N,-.07+u*l*(fat+.07)).toArray()),u=>.1*(1-u)**.8+.004,u=>u<.25?BC[1]:BC[1].clone().lerp(BC[2],.4+u*.6),6,8),FM,b.g)}};
 // the eel's fin runs unbroken along its back, round the tip and under the belly, with a line of lights on each flank
 const eelTrim=b=>{const C0=(o.cols||['#4c565e','#7d8a90','#b4bdbc']).map(x=>new T.Color(x)),D=new T.Color(o.dark||'#2a2f36');for(const s of[1,-1]){const p=[],c=[],ix=[],n=110;for(let i=0;i<=n;i++){const t=.5*(i/n)**1.05,x=b.X(t),y=s>0?b.v(3,t)+b.v(0,t):b.v(3,t)-b.v(1,t),q=clamp((.5-t)*9),h=(.2+.05*Math.sin(i*.9))*Math.min(1,q)*(s>0?1:.8),rib=i%4===0;for(let k=0;k<3;k++){p.push(x-k*.05*clamp(t*20),y+s*(h*clamp(.06+t*7)*k/2-.03*clamp(t*20)),0);const v=C0[0].clone().lerp(C0[2],k/2);if(rib)v.lerp(D,.5);if(k===2)v.lerp(D,.35);c.push(v.r,v.g,v.b)}if(i)for(let k=1;k<3;k++){const A=(i-1)*3+k-1,B=A+3;ix.push(A,B,B+1,A,B+1,A+1)}}moving(b,geom(p,ix,{color:c}),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.5}),b.g)}
  if(!o.plain)for(const s of[1,-1])for(let i=0;i<13;i++){const t=.03+i*.033,q=new T.SphereGeometry(.036,8,6);q.translate(b.X(t),b.v(3,t)+.02,s*(b.v(2,t)+.005));moving(b,q,glowM,b.g)}};
 const SK=[{hinge:S.hinge,ext:0,cap:.76,mul:null,eye:{}},
  // shark: longer, lower, pointed snout over a wide mouth
  {hinge:.77,ext:.3,cap:.8,mul:[[1,1,.93,.8,.66],[1,.96,.78,.66,.52],[1,1.02,.97,.84,.7]],eye:{s:.86,iris:'#d9a21c',pupil:.5,open:.22,slope:.4,slit:.62}},
  // armour: broad, square and heavy, with a deep lower jaw
  {hinge:.75,ext:.1,cap:.84,mul:[[1,1.05,1.04,1.02,1],[1,1.1,1.2,1.3,1.36],[1,1.08,1.14,1.18,1.2]],eye:{s:.78,iris:'#e0701c',pupil:.5,open:.02,slope:.62,slit:.42}},
  // lamprey: the head runs into a tube that flares to a round sucker
  {hinge:1,ext:.2,cap:2,mul:[[1,.95,.7,.64,.92],[1,.98,.76,.7,1.2],[1,.95,.8,.72,1.06]],eye:{s:.78,iris:'#ece27a',pupil:.46,open:.12,slope:.7,slit:.3,white:'#d9a08a'}},
  // swordfish (worn with the Sword bill): a straight wedge of a skull drawn out into a long flat blade
  {hinge:.775,ext:1.45,pow:3,lin:1,cap:2,mul:[[1,.9,.56,.2,.05],[1,.9,.5,.15,.04],[1,.93,.66,.27,.05]],eye:{s:.84,iris:'#38b4c8',pupil:.5,open:.1,slope:.55,slit:.42}},
  // nipper: halfway from the starter to the shark, with a firmer chin and a snout just starting to lengthen
  {hinge:.78,ext:.15,cap:.78,mul:[[1,1,.97,.9,.82],[1,1.01,.97,.92,.84],[1,1.01,.97,.9,.82]],eye:{s:.94,iris:'#bd8a2c',pupil:.55,open:.62,slope:.32,slit:.82}}].map((k,lv)=>{const h=Object.create(S);h.hinge=k.hinge;h.cap=k.cap;h.k=k;const T5=[.6,.72,.84,.93,1],mix=(a,t)=>{let i=1;while(i<4&&t>T5[i])i++;const q=clamp((t-T5[i-1])/(T5[i]-T5[i-1])),s=q*q*(3-2*q);return lerp(a[i-1],a[i],i===4||k.lin?q:s)};
   if(k.mul){h.v=(j,t)=>{const b=S.v(j,t);return t<=.6||j===3?b:b*mix(k.mul[j],t)};h.X=t=>S.X(t)+k.ext*clamp((t-.66)/.34)**(k.pow||1.6)}return h});
 const inside=new T.MeshStandardMaterial({color:'#6a1a2c',roughness:.5,side:T.DoubleSide}),gloss=c=>new T.MeshPhysicalMaterial({color:c,roughness:.12,clearcoat:1}),lidM=std(E.lid,.4);
 const heads=SK.map((h,lv)=>{const g=new T.Group();g.position.x=S.X(NECK);fish.add(g);const b=new T.Group();b.position.x=-S.X(NECK);g.add(b);const o={g,b,h,jaw:null,ji:b,eyes:[]};
  sk(h.loft(seq(lv===3?40:16,k=>lerp(NECK,h.hinge,k)),-PI/2,PI*1.5,44),b);
  if(lv<3||lv===5){const H=h.P(h.hinge,0),ht=h.headT(28);sk(h.loft(ht,0,PI,26),b);const j=new T.Group(),i=new T.Group();j.position.set(H.x,H.y,0);i.position.set(-H.x,-H.y,0);j.add(i);b.add(j);sk(h.loft(ht,-PI,0,26),i);b.add(new T.Mesh(h.lining(1),inside));i.add(new T.Mesh(h.lining(-1),inside));b.add(h.throat());
   const tl=(h.X(1)-H.x)*.36,tongue=new T.Mesh(new T.SphereGeometry(1,16,10),std('#d8606a',.4));tongue.scale.set(tl,.045,lv?.2:.13);tongue.position.set(H.x+tl*1.05,H.y-.08,0);i.add(tongue);o.jaw=j;o.ji=i}
  if(lv===4){ // upper jaw: half-round over the mouth, then closing into the solid bill; lower jaw: short, sharp, tucked beneath
   const H=h.P(h.hinge,0),tb=.895,xt=h.X(tb),tu=x=>{let lo=h.hinge,hi=1;for(let i=0;i<20;i++){const q=(lo+hi)/2;h.X(q)<x?lo=q:hi=q}return lo},low=Object.create(h),hb=h.v(1,h.hinge);low.X=t=>lerp(H.x,xt,clamp((t-h.hinge)/(1-h.hinge)));low.v=(j,t)=>{const u=tu(low.X(t)),q=clamp((t-h.hinge)/(1-h.hinge));return j===1?hb*(1-q)**.85+.015:j===2?h.v(2,u)*(1-.3*q):h.v(j,u)};
   sk(h.loft(seq(20,k=>lerp(h.hinge,tb,k)),0,PI,26),b);sk(h.loft(seq(26,k=>lerp(tb-.012,1,k)),-PI/2,PI*1.5,30),b);
   const j=new T.Group(),i=new T.Group(),lt=seq(22,k=>lerp(h.hinge,1,k)),plank=(sf,ts)=>{const p=[],ix=[];ts.forEach((t,n)=>{const a=sf.P(t,0);p.push(a.x,a.y,a.z*.99,a.x,a.y,-a.z*.99);if(n){const A=n*2-2;ix.push(A,A+2,A+3,A,A+3,A+1)}});return new T.Mesh(geom(p,ix),inside)};
   j.position.set(H.x,H.y,0);i.position.set(-H.x,-H.y,0);j.add(i);b.add(j);sk(low.loft(lt,-PI,0,26),i);i.add(plank(low,lt));b.add(plank(h,seq(20,k=>lerp(h.hinge,tb,k))));b.add(h.throat());o.jaw=j;o.ji=i}
  // eyes shrink, sharpen and sink under a brow as the jaws get worse
  const e0={slope:.2,slit:1,white:'#fff6dc',s:1,...h.k.eye},big=E.s*e0.s,pu=e0.pupil||E.pupil;
  for(const s of[1,-1]){const a=s>0?E.a:PI-E.a,t=E.t-[0,.015,.015,.06,.045,.008][lv],e=new T.Group();e.position.copy(h.P(t,a)).addScaledVector(h.N(t,a),-.045*(lv?1.5:1));const q0=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(.34+[0,.06,.12,.18,.18,.03][lv],.1,s).normalize());e.quaternion.copy(q0);
   const part=(r,c,th)=>{const m=new T.Mesh(new T.SphereGeometry(r,28,16,0,7,0,th),gloss(c));m.rotation.x=PI/2;return m},pw=new T.Group(),pm=part(.1605,'#0c0508',pu);pw.add(pm);pw.scale.set(e0.slit,1+.18*(1-e0.slit),1.004);
   const glint=new T.Mesh(new T.SphereGeometry(.026,10,8),new T.MeshBasicMaterial({color:'#fff'}));glint.position.set(.045*s,.06,.143);glint.scale.setScalar(E.glint*[1,.55,.42,.36,.5,.78][lv]);
   const lid=new T.Mesh(new T.SphereGeometry(.176,26,14,0,2*PI,0,PI*.47),lidM);e.add(part(.155,e0.white,PI),part(.1572,e0.iris||E.iris,pu+.26),pw,glint,lid);e.scale.setScalar(big);b.add(e);
   o.eyes.push({e,s,glint,lid,q0,q1:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(.93,.12,s*.3).normalize()),open:e0.open||E.open,slope:e0.slope})}
  // Marrow heads carry the same lights as the eel: a ring behind the lamprey's mouth, a row down each side of the sword
  if(lv===3||lv===4)for(let i=0;i<(lv===3?10:12);i++){const m=new T.Mesh(new T.SphereGeometry(lv===3?.04:.034,8,6),glowM),a=lv===3?i/10*2*PI:i%2?PI-.5:.5;m.position.copy(h.P(lv===3?.9:.895+Math.floor(i/2)*.017,a));b.add(m)}
  return o});
 const at=(x,y,z=0)=>{const g=new T.Group();g.position.set(x,y,z);g.userData={x,z,y};fish.add(g);return g},riders=[];
 const dh=o.dorsal??1,dy=x=>S.v(3,tOf(x))+S.v(0,tOf(x)),dorsal=at(.02,dy(.02)-.08);dorsal.add(fin({root:1.05*Math.min(1,.45+dh*.55),a0:2.35,a1:1.75,len:s=>(.12+.3*Math.sin(s*PI*.92+.12)**.8)*dh,rays:8}));const anal=at(-.62,S.v(3,tOf(-.62))-S.v(1,tOf(-.62))+.06);anal.add(fin({root:.42,a0:-2.5,a1:-2,len:s=>.1+.16*Math.sin(s*PI),rays:5}));riders.push(dorsal,anal);
 const parts={teeth:[],horn:[[]],body:[[],[]],fins:[],dorsal:[[dorsal]],tail:[]};
 // dorsals: 1 sail, 2 shark
 for(const i of[1,2]){const g=new T.Group();fish.add(g);parts.dorsal[i]=[g]}
 // horns: 1 stub, 2 spiral, 3 lure, 4 sword bill
 {const seat=(t,z,m)=>{const g=new T.Group(),p=S.P(t,PI/2);g.position.set(p.x,p.y-.06,0);const r=new T.Group();r.rotation.z=z;r.add(m);g.add(r);g.userData.seat=t;fish.add(g);return[g]};
  // one piece from skin to tip: a wide collar in the body's colour that hardens into horn
  const H0=C2('#d2bd8c'),H1=C2('#efe2bc'),spike=(len,twist)=>limb([[0,-.1,0],[.012,.05,0],[.03*len,len*.5,0],[-.05*len,len,0]],u=>u<.3?lerp(.36,.15,Math.sin(u/.3*PI/2)):.15*(1-(u-.3)/.7)**.85+.006,u=>u<.27?BC[0]:u<.36?BC[0].clone().lerp(BD,.5):H0.clone().lerp(H1,(u-.36)/.64),36,16),twirl=G=>{const q=G.attributes.position,y0=.16;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i);if(y<y0)continue;const a=Math.atan2(z,x),k=1+.3*Math.sin(a+y*19)*clamp((y-y0)*8);q.setXYZ(i,x*k,y,z*k)}G.computeVertexNormals();return G};
  parts.horn[1]=seat(.9,-.95,new T.Mesh(spike(.56),FM));parts.horn[2]=seat(.9,-.98,new T.Mesh(twirl(spike(1.08)),FM));
  const lu=new T.Group(),nod=new T.Group();lu.add(nod);nod.add(new T.Mesh(limb([[0,-.14,0],[-.05,.12,0],[-.1,.5,0],[.18,.78,0],[.6,.74,0]],u=>u<.22?lerp(.32,.085,Math.sin(u/.22*PI/2)):lerp(.085,.035,(u-.22)/.78),u=>Math.sin(u*46)>.75&&u>.25?BC[0].clone().lerp(BD,.6):BC[0].clone().lerp(BC[1],u*.8),40,12),FM));const bulb=new T.Mesh(new T.SphereGeometry(.17,14,10),new T.MeshStandardMaterial({color:'#ffe9a0',emissive:'#ffc050',emissiveIntensity:1.1}));bulb.position.set(.66,.68,0);nod.add(bulb);for(const s of[.3,-.1,-.5]){const m=new T.Mesh(limb([[0,0,0],[.05,-.12,0],[-.02,-.24,0]],u=>.03*(1-u*.7),()=>BC[1],6,6),FM);m.position.set(.66+s*.12,.55,s*.1);nod.add(m)}parts.horn[3]=seat(.86,0,lu);parts.horn[3][0].userData.nod=nod;
  parts.horn[4]=[]}
 // body: 1 scales (painted on the skin), 2 bone plates over the shoulders
 parts.body[2]=[];
 // teeth: 0 none, 1 needles, 2 crusher plates, 3 lamprey ring, 5 short even pegs (4 is the swordfish skull, which has none)
 // teeth are small and rise from inside the lip, so the skin always closes over their roots
 parts.teeth[0]=[];
 const edgeOf=(h,u)=>{const t=h.hinge+(1-h.hinge)*Math.sin((1-Math.min(1,Math.abs(u)))*PI/2),a=u>=0?0:PI;return{p:h.P(t,a),n:h.N(t,a)}};
 {const h=SK[1],o=heads[1],up=new T.Group(),lo=new T.Group();o.b.add(up);o.ji.add(lo);for(const[side,N,l0,g]of[[-1,13,.15,up],[1,12,.11,lo]])for(let i=0;i<N;i++){const u=((i+.5)/N*2-1)*.9,{p,n}=edgeOf(h,u),l=l0*(1-Math.abs(u)*.35),G=cone(l+.05,.055,0);G.scale(1,1,.45);const w=new T.Group(),k=new T.Mesh(G,ivory);w.position.set(p.x-n.x*.03,p.y+(side<0?.045:-.045),p.z-n.z*.03);w.rotation.y=Math.atan2(n.x,n.z);k.rotation.x=side<0?PI-.1:.1;w.add(k);g.add(w)}parts.teeth[1]=[up,lo]}
 {const h=SK[5],o=heads[5],up=new T.Group(),lo=new T.Group();o.b.add(up);o.ji.add(lo);for(const[side,N,l0,g]of[[-1,9,.085,up],[1,8,.05,lo]])for(let i=0;i<N;i++){const u=((i+.5)/N*2-1)*.82,{p,n}=edgeOf(h,u),l=l0*(1-Math.abs(u)*.3),k=new T.Mesh(cone(2,1,0),ivory);k.scale.set(.042,l*.8,.03);k.position.set(p.x-n.x*.05,p.y-side*.02,p.z-n.z*.05);k.rotation.set(0,Math.atan2(n.x,n.z),side<0?PI:0);g.add(k)}parts.teeth[4]=[];parts.teeth[5]=[up,lo]}
 {const h=SK[2],o=heads[2],spike=(x,c,w)=>{const q=Math.max(0,1-Math.abs(x-c)/w);return q**1.15},beak=(side,edge,g)=>{const p=[],c=[],ix=[],n=120,A0=C2('#7d6a45'),A1=C2('#f0e2b8'),A2=C2('#fffbe8');for(let i=0;i<=n;i++){const u=(i/n*2-1)*.97,{p:q,n:m}=edgeOf(h,u),l=edge(Math.abs(u))*(1-Math.abs(u)**6);[[-.06,-.05,A0],[-.01,-.012,A0],[.35*l,side<0?.008:-.02,A1],[l,side<0?.022:-.02,A2],[.3*l,-.07,A0]].forEach(([d,o2,k])=>{p.push(q.x+m.x*o2,q.y+side*d,q.z+m.z*o2);c.push(k.r,k.g,k.b)});if(i)for(let k=1;k<5;k++){const a=(i-1)*5+k-1,b=a+5;ix.push(a,b,b+1,a,b+1,a+1)}}g.add(new T.Mesh(geom(p,ix,{color:c}),new T.MeshStandardMaterial({vertexColors:true,roughness:.4,side:T.DoubleSide,emissive:'#5a5040',emissiveIntensity:.55})))},up=new T.Group(),lo=new T.Group();o.b.add(up);o.ji.add(lo);
  beak(-1,a=>.045+.23*spike(a,.2,.12)+.09*spike(a,.5,.1)+.06*spike(a,.72,.09),up);beak(1,a=>.035+.1*spike(a,.36,.11)+.05*spike(a,.62,.1),lo);parts.teeth[2]=[up,lo]}
 {const h=SK[3],o=heads[3],x=h.X(1),ry=(h.v(0,1)+h.v(1,1))/2,cy=h.v(3,1)+(h.v(0,1)-h.v(1,1))/2,rz=h.v(2,1),g=new T.Group();g.position.set(x,cy,0);g.rotation.y=PI/2;const holder=g;o.b.add(holder);{const inner=new T.Group();inner.scale.set(rz,ry,1);holder.add(inner);holder.add=(...a)=>inner.add(...a)}
  const pr=[[1,0],[.99,.035],[.93,.05],[.86,.02],[.7,-.08],[.5,-.2],[.3,-.32],[.22,-.44]].map(([a,b])=>new T.Vector2(a,b)),cs=['#6a6434','#7d7040','#8a6248','#96505a','#7e2c40','#541428','#2a0814','#0c0206'].map(C2),p=[],c=[],ix=[],n=44;for(let i=0;i<=n;i++){const a=i/n*2*PI;pr.forEach((v,k)=>{p.push(Math.cos(a)*v.x,Math.sin(a)*v.x,v.y);c.push(cs[k].r,cs[k].g,cs[k].b)});if(i)for(let k=1;k<8;k++){const A=(i-1)*8+k-1,B=A+8;ix.push(A,B,B+1,A,B+1,A+1)}}g.add(new T.Mesh(geom(p,ix,{color:c}),new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide})));const d=new T.Mesh(new T.CircleGeometry(.24,18),new T.MeshBasicMaterial({color:'#080104'}));d.position.z=-.42;g.add(d);
  const spin=new T.Group();g.add(spin);const hook=std('#e9d9a6',.35);for(const[N,rad,z,l,o2]of[[14,.76,-.05,.17,0],[11,.55,-.16,.15,.2],[7,.35,-.28,.12,.1]])for(let i=0;i<N;i++){const a=i/N*2*PI+o2,w=new T.Group();w.position.set(Math.cos(a)*rad,Math.sin(a)*rad,z);w.rotation.z=a+PI/2;const k=new T.Mesh(cone(l,.045,0),hook);k.rotation.x=.95;w.add(k);spin.add(w)}parts.teeth[3]=[g];o.spin=spin}
 // fins: 0 stubs, 1 paddles, 2 wings, 3 lobes
 const pair=(x,y,z,make,o={})=>[1,-1].map(s=>{const g=at(x,y,s*z);Object.assign(g.userData,{s,...o});const f=make();f.scale.z=s;g.add(f);return g});
 parts.fins[0]=pair(.45,fy(.45),fz(.45),()=>fin({root:.16,a0:-2.7,a1:-1.7,len:v=>.14+.1*Math.sin(v*PI),rays:4,bend:.2}));
  // the shoulder: a swelling in the skin that every big fin and limb grows from
 const shoulder=(R,dx,dy,u1=1)=>new T.Mesh(limb([[.04,.12,0],[0,-.02,0],[dx*.5,dy*.5,0],[dx,dy,0]],u=>R*(1-u)**.8+.02,u=>BC[1].clone().lerp(BC[0],u*.8),12,14),FM);
 // ram fins: a stiff leading spine with barbs, webbed behind
 parts.fins[1]=[...pair(.5,fy(.5),fz(.5),()=>{const g=new T.Group(),a=-1.25,L=.78;g.add(fin({root:.34,a0:-2.95,a1:a,len:v=>.5+.5*Math.sin(clamp(v*1.02)*PI)**.7,rays:11,bend:.2,thick:.09}),shoulder(.27,-.1,-.42),new T.Mesh(limb([[.1,.1,0],[.17,0,0],[.17+Math.cos(a)*L*.55,Math.sin(a)*L*.55,.03],[.13+Math.cos(a)*L,Math.sin(a)*L,.1]],u=>.1*(1-u)**.6+.012,u=>BC[0].clone().lerp(BC[2],u),14,10),FM));for(const u of[.35,.6,.85]){const m=new T.Mesh(limb([[-.03,0,0],[.09,-.03,0],[.17,-.11,0]],q=>.055*(1-q)+.004,q=>BC[1].clone().lerp(BC[2],q),6,8),FM);m.position.set(.17+Math.cos(a)*L*u,Math.sin(a)*L*u,.08*u*u);g.add(m)}return g},{flap:.2}),...pair(-.22,fy(-.22)-.12,.14,()=>fin({root:.24,a0:-2.75,a1:-1.8,len:v=>.2+.2*Math.sin(v*PI),rays:6,bend:.25,thick:.07}))];
 // wing fins: lights down the leading edge
 parts.fins[2]=pair(.45,fy(.45)+.17,fz(.45),()=>{const g=new T.Group(),len=v=>.55+1.25*v**1.6;g.add(fin({root:.3,a0:-2.75,a1:-1.75,len,rays:12,bend:.12,thick:.09}),shoulder(.3,-.12,-.62));for(let i=0;i<8;i++){const v=.93,q=.26+i*.09,a=lerp(-2.75,-1.75,v),l=len(v),m=new T.Mesh(new T.SphereGeometry(.06-i*.003,8,6),glowM);m.position.set((v-.5)*.3+Math.cos(a)*l*q,Math.sin(a)*l*q,.12*q*q*l);g.add(m)}return g},{flap:.3,wide:-.35});
 // lobe fins: a real upper arm, wrist and webbed hand
 const arm=k=>()=>{const g=new T.Group(),f=fin({root:.2*k,a0:-2.75,a1:-.85,len:v=>(.27+.1*Math.cos(v*8*PI)+.05*Math.sin(v*PI))*k,rays:5,bend:.15,thick:.08*k});f.position.set(-.21*k,-.46*k,0);g.add(new T.Mesh(limb([[.05*k,.16*k,0],[.02*k,-.02*k,0],[-.03*k,-.26*k,0],[-.2*k,-.5*k,0]],u=>along([.3,.24,.17,.15,.13,.1,.08],u)*k,u=>BC[1].clone().lerp(BC[0],u*.9),18,14),FM),f);return g};
 parts.fins[3]=[...pair(.5,fy(.5)-.04,fz(.5)*.86,arm(1),{flap:.35,wide:-.25}),...pair(-.45,fy(-.45)-.05,.15,arm(.68),{flap:-.35,wide:-.25})];
 // tails: 0 stub, 1 fork, 2 sickle, 3 eel
 const tailAt=f=>{const g=at(-1.5,.05);g.userData.end=1;g.add(f);riders.push(g);return[g]};
 parts.tail[0]=tailAt(fin({root:.02,a0:PI-.75,a1:PI+.75,len:s=>.36+.1*Math.sin(s*PI),rays:7,thick:.07}));
 parts.tail[1]=tailAt(fin({root:.02,a0:PI-1.02,a1:PI+1.02,len:s=>.42+.86*Math.abs(s*2-1)**1.7,rays:14,thick:.1}));
 parts.tail[2]=tailAt(fin({root:.02,a0:PI-1.32,a1:PI+1.12,len:s=>.2+1.35*Math.abs(s*2-1)**3.2*(s<.5?1.1:.75),rays:12,thick:.14}));
 parts.tail[3]=[];
 parts.tail[4]=tailAt(fin({up:1,root:.02,a0:PI-1.05,a1:PI+1.05,len:s=>.56+.2*Math.cos((s-.5)*4*PI),rays:12,thick:.13}));
 parts.tail[5]=[];
 const lobes=Object.keys(parts),k={},now={};for(const s of lobes){now[s]=0;k[s]=parts[s].map((_,i)=>i?0:1)}
 let fitted=-1;const base=trunkOf(0),slope=(b,x)=>(b.top(x+.15)-b.top(x-.15))/.3;
 const fit=i=>{const b=trunkOf(i);if(fitted===i)return b;fitted=i;trunks.forEach((q,j)=>{if(q)q.g.visible=j===i});
  for(const g of riders){const d=g.userData;if(d.end){d.x=b.X(0)+.05;g.position.x=d.x;g.position.y=b.v(3,0)+.01}else if(d.y>.1){g.position.y=d.y+b.top(d.x)-base.top(d.x);g.rotation.z=Math.atan(slope(b,d.x))-Math.atan(slope(base,d.x))}else g.position.y=d.y+b.low(d.x)-base.low(d.x)}
  anal.children[0].visible=i!==3;for(const set of parts.fins)for(const g of set){const d=g.userData;if(d.x<.3)g.position.y=d.y+b.low(d.x)-base.low(d.x)}
  return b};
 let phase=0,clock=rnd()*9,coil=0,coilV=0,eff=0;
 const pop=v=>v<=0?0:v>=1?1:1+Math.pow(2,-9*v)*Math.sin((v*3.2-.75)*2*PI/3);
 fish.traverse(m=>{if(m.material===finM)m.material=FM});
 return{root,M,parts,fish,lidM,ride:(g,x)=>{g.userData.x=x;g.userData.y=.05;riders.push(g)},wear(slot,i,snap){now[slot]=i;if(slot==='body')this.coat?.(i);if(slot==='teeth'||slot==='horn')this.maw?.(now.horn===4?4:now.teeth);if(snap)k[slot]=k[slot].map((_,j)=>j===i?1:0)},
  update(dt,{speed=4,open=0,dash=0,flash=0,hurt=0,look=0,brow=0,wind=0}={}){clock+=dt;phase+=dt*speed;const s=1+dash*.3;
   // the harder it swims, the wider the wave: the tail sweeps and rises, and the head swings against it
   eff=lerp(eff,clamp((speed-3)/8),1-Math.exp(-dt*7));fish.rotation.y=Math.sin(phase+.5)*(.05+.21*eff)*(1-.8*clamp(coil));
   for(const sl of lobes)parts[sl].forEach((set,i)=>{k[sl][i]=clamp(k[sl][i]+(now[sl]===i?dt*1.6:-dt*4));const v=now[sl]===i?pop(clamp(k[sl][i]*1.4-.4)):k[sl][i];for(const g of set){g.visible=v>.01;g.scale.setScalar(Math.max(v,.001))}});
   const K=fit(now.tail);
   // the coil: the tail draws slowly aside as a lunge winds up, then a loose spring whips it back through
   for(let i=0;i<3;i++){const h=dt/3;coilV+=((wind-coil)*(wind>0?90:420)-coilV*(wind>0?17:13))*h;coil+=coilV*h}const far=x=>clamp((.28-x)/1.83,0,1.7)**1.5,still=1-.75*clamp(coil),sw=x=>K.sway(x,phase)*s*still*(K.k.amp?1.1+.7*eff:1.15+1.75*eff)+coil*.7*far(x),lf=x=>(K.lift(x,phase)*(1.2+1.3*eff)+(K.k.amp?0:(.02+.1*eff)*clamp((.28-x)/1.83,0,1.6)**1.4*Math.sin(x*2.5+phase+1.4)))*still-coil*.38*far(x);{const kind=now.body,hd=heads[now.horn===4?4:now.teeth];if(kind){shellOf(K,kind);helmOf(hd,kind)}for(const j in K.shells)K.shells[j].visible=+j===kind;for(const j in hd.helms)hd.helms[j].visible=+j===kind;dorsal.children[0].visible=kind!==2;const d=now.dorsal;if(d){const g=crestOf(K,d);for(const q of g.parent.children)q.visible=q===g}}for(const[geo,rest]of K.bend){const a=geo.attributes.position.array;for(let i=0;i<a.length;i+=3){a[i+1]=rest[i+1]+lf(rest[i]);a[i+2]=rest[i+2]+sw(rest[i])}geo.attributes.position.needsUpdate=true}
   for(const g of riders){const x=g.userData.x;g.position.z=sw(x);g.rotation.y=-Math.atan((sw(x+.05)-sw(x-.05))/.1)*1.5;if(g.userData.end){g.position.y=K.v(3,0)+.01+lf(x);g.rotation.z=Math.atan((lf(x+.05)-lf(x-.05))/.1)}}
   
   for(const set of parts.fins)for(const g of set){const d=g.userData,q=Math.sin(clock*(3+dash*4)+(d.flap<0?PI:0))*Math.abs(d.flap||.14);g.position.z=d.z+sw(d.x);g.rotation.set(-d.s*(.72+(d.wide||0)+q-dash*.35),d.s*(.22+q*.4),dash*-.3)}
   {const lv=now.horn===4?4:now.teeth,bl=clock%4.1<.14||brow>1,H=heads[lv];heads.forEach((o,i)=>o.g.visible=i===lv);
    if(H.jaw)H.jaw.rotation.z=-([.07,.1,.17,0,.05,.08][lv]+.02*Math.sin(clock*2)+open*[.8,.66,.62,0,.5,.73][lv]);else{H.g.scale.x=1+open*.16;H.spin.rotation.z=.1*Math.sin(clock*1.3);H.spin.scale.setScalar(1-open*.22)}
    for(const o of H.eyes){o.e.quaternion.slerpQuaternions(o.q0,o.q1,look);o.glint.visible=!bl;const ask=look*Math.min(1,brow)*(o.s<0?(lv?.14:.75):(lv?-.32:-.4));o.lid.rotation.set(bl?.75:-o.open-open*.12+ask,0,-o.s*o.slope*(bl?.4:1))}
    for(const set of parts.horn)for(const g of set){const u=g.userData;if(u.seat){const p=H.h.P(u.seat,PI/2);g.position.set(p.x,p.y-.06,0);if(u.nod)u.nod.rotation.z=.07*Math.sin(clock*1.9)-dash*.25-wind*.1}else if(u.tip)g.position.set(H.h.X(1)-.19,H.h.v(3,.97)+(lv===3?.32:.06),0)}}
   if(hurt>0)M.emissive.set('#ff2a2a');else M.emissive.set('#ffb36b');M.emissiveIntensity=hurt>0?hurt:flash*.6}}}

/* ---------- baking: squash a whole model into one mesh with vertex colours ---------- */
function bake(group){group.updateMatrixWorld(true);const p=[],n=[],c=[],ix=[],v=new T.Vector3(),q=new T.Color();group.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,C=o.material.vertexColors&&g.attributes.color,b=p.length/3,nm=new T.Matrix3().getNormalMatrix(o.matrixWorld),flip=o.matrixWorld.determinant()<0;
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);C?q.fromBufferAttribute(C,i):q.copy(o.material.color);c.push(q.r,q.g,q.b)}
  const I=g.index?g.index.array:Array.from({length:P.count},(_,i)=>i);for(let i=0;i<I.length;i+=3)flip?ix.push(b+I[i],b+I[i+2],b+I[i+1]):ix.push(b+I[i],b+I[i+1],b+I[i+2])});return geom(p,ix,{normal:n,color:c})}
export const time={value:0},beat={value:0}; // time drives the game; beat moves in sprite-like steps
// swim: bends a baked fish along its length on the graphics chip, one phase per creature
const swimPatch=(amp,k)=>s=>{s.uniforms.uT=beat;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position${k?`+normal*${k.toFixed(3)}`:''};{float w=clamp((.7-position.x)/2.4,0.,1.);transformed.z+=${amp.toFixed(3)}*w*w*sin(position.x*2.+uT*7.+modelMatrix[3].x*.0+modelMatrix[3].y*.3);}`)};
const foeM=(amp)=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,side:T.DoubleSide});m.onBeforeCompile=swimPatch(amp);m.customProgramCacheKey=()=>'foe'+amp;return m};
const foeE=(amp,k)=>{const m=new T.MeshBasicMaterial({color:'#1b1330',side:T.BackSide});m.onBeforeCompile=swimPatch(amp,k);m.customProgramCacheKey=()=>'edge'+amp+k;return m};
const mesh=(g,m)=>new T.Mesh(g,m),ball=(r,c,x,y,z,sc=[1,1,1])=>{const m=mesh(new T.SphereGeometry(r,16,12),std(c));m.position.set(x,y,z);m.scale.set(...sc);return m};
function fishFoe({key,hinge=.79,col,eye,teeth,fins,extra,wob=.24,line=.02,jawCol}){
 const s=new Surf(key,hinge),b=new T.Group(),j=new T.Group(),vc=new T.MeshStandardMaterial({vertexColors:true}),H=s.P(hinge,0),red=std('#6b1230');
 const outline=new T.Group();for(const g of[s.loft(seq(30,k=>k*hinge),-PI/2,PI*1.5,24,col),s.loft(s.headT(14),0,PI,14,col)]){b.add(mesh(g,vc));outline.add(mesh(g,vc))}
 const jl=s.loft(s.headT(14),-PI,0,14,jawCol||col);j.add(mesh(jl,vc));b.add(mesh(s.lining(1,12),red));j.add(mesh(s.lining(-1,12),red));const th=s.throat();th.material=std('#200510');b.add(th);
 const[et,ea,er,ec,er2=.62]=eye;for(const z of[1,-1]){const a=z>0?ea:PI-ea,p=s.P(et,a),n=s.N(et,a);b.add(ball(er,ec,p.x,p.y,p.z));p.addScaledVector(n,er*.55).x+=er*.15;b.add(ball(er*er2,'#0d0710',p.x,p.y,p.z))}
 if(teeth)for(const side of[-1,1])for(const z of[1,-1])for(let i=0;i<teeth.n;i++){const k=(i+(side>0?.75:.25))/teeth.n,q=s.P(hinge+(1-hinge)*Math.sin(lerp(.25,1.5,k)),z>0?0:PI),m=mesh(cone(teeth.len*(i%2?.7:1.1),teeth.r),std('#fff3d6'));m.position.set(q.x-.01,q.y-side*.02,q.z*.96);m.rotation.x=(side<0?PI:0)+z*.1;(side<0?b:j).add(m)}
 for(const[x,y,z,o,rx=0]of fins)for(const sgn of z?[1,-1]:[1]){const w=new T.Group(),f=finBase({fine:.6,...o});if(z)f.scale.z=sgn;w.add(f);w.position.set(x,y,z*sgn);w.rotation.set(-sgn*rx,0,0);b.add(w)}
 extra?.(b,j,s,outline);
 const jw=new T.Group();jw.add(j);j.position.set(-H.x,-H.y,0);const bg=bake(b),jg=bake(jw),og=bake(outline),M=foeM(wob),E=foeE(wob,line);
 return()=>{const g=new T.Group(),mat=M.clone();mat.onBeforeCompile=M.onBeforeCompile;mat.customProgramCacheKey=M.customProgramCacheKey;const jm=mesh(jg,mat);jm.position.set(H.x,H.y,0);g.add(mesh(bg,mat),mesh(og,E),jm);g.userData={mat,jaw:jm};return g}}
const C=x=>new T.Color(x);
const band=(back,side,belly,mark,f)=>{const A=C(back),B=C(side),D=C(belly),K=C(mark);return(t,s)=>{const q=s>0?B.clone().lerp(A,s):B.clone().lerp(D,clamp(-s*2.2));if(f?.(t,s))q.lerp(K,.75);return q}};
export const FOES={
 rival:fishFoe({key:[[0,.1,.1,.05,.03],[.2,.24,.22,.12,.02],[.5,.52,.5,.27,0],[.75,.5,.5,.34,-.05],[1,.3,.4,.28,-.02]],hinge:.76,col:band('#1d3f7a','#2f8fd0','#d9f3ea','#ffd84a',(t,s)=>s>-.3&&s<.12&&t<.75),eye:[.83,.7,.13,'#fff2c4'],teeth:{n:5,len:.13,r:.035},
  fins:[[.05,.44,0,{root:1.1,a0:2.3,a1:1.7,len:s=>.2+.35*(1-s),rays:7,cols:['#1d3f7a','#2f8fd0','#ffd84a'],dark:'#101c44'}],[-1.5,.03,0,{root:.02,a0:PI-.9,a1:PI+.9,len:s=>.4+.45*Math.abs(s*2-1),rays:9,cols:['#1d3f7a','#2f8fd0','#ffd84a'],dark:'#101c44'}],[.35,-.2,.28,{root:.2,a0:-2.7,a1:-1.8,len:s=>.4,rays:5,cols:['#1d3f7a','#2f8fd0','#ffd84a'],dark:'#101c44',bend:.2},.7]]}),
 gold:fishFoe({key:[[0,.1,.1,.05,.03],[.2,.24,.22,.12,.02],[.5,.58,.5,.3,0],[.75,.58,.52,.37,-.05],[1,.3,.4,.3,-.02]],hinge:.76,col:band('#9c5a00','#ffc21f','#fff3b8','#7a2c00',(t,s)=>Math.sin(t*38)>.55&&t<.7&&s>-.4),eye:[.83,.7,.13,'#ff5a3a'],teeth:{n:6,len:.17,r:.04},
  fins:[[.05,.5,0,{root:1.1,a0:2.3,a1:1.7,len:s=>.25+.5*(1-s),rays:8,cols:['#9c5a00','#ffc21f','#fff3b8'],dark:'#5a2600'}],[-1.5,.03,0,{root:.02,a0:PI-1,a1:PI+1,len:s=>.4+.7*Math.abs(s*2-1),rays:11,cols:['#9c5a00','#ffc21f','#fff3b8'],dark:'#5a2600'}],[.35,-.2,.3,{root:.2,a0:-2.7,a1:-1.8,len:s=>.5,rays:6,cols:['#9c5a00','#ffc21f','#fff3b8'],dark:'#5a2600',bend:.2},.7]]}),
 hunter:fishFoe({key:[[0,.09,.09,.05,.04],[.2,.2,.2,.13,.02],[.5,.42,.38,.33,0],[.74,.4,.34,.37,-.04],[.88,.3,.2,.3,-.05],[1,.2,.1,.2,0]],hinge:.8,col:band('#26343f','#4d6572','#e6ecdf','#1b252d',(t,s)=>t>.66&&t<.77&&Math.sin(t*170)>.4&&Math.abs(s)<.55),eye:[.88,.5,.07,'#f4f04a',.5],teeth:{n:9,len:.12,r:.035},wob:.24,
  fins:[[.1,.36,0,{root:.6,a0:2.5,a1:2.0,len:s=>.75*Math.sin(s*2.4+.35),rays:6,cols:['#26343f','#4d6572','#7f97a0'],dark:'#141c22'}],[-1.5,.05,0,{root:.02,a0:PI-1.15,a1:PI+.95,len:s=>.3+1*Math.abs(s*2-1)**2*(s<.5?1.15:.75),rays:9,cols:['#26343f','#4d6572','#7f97a0'],dark:'#141c22'}],[.4,-.2,.3,{root:.34,a0:-2.7,a1:-2,len:s=>.5+.55*s,rays:6,cols:['#26343f','#4d6572','#7f97a0'],dark:'#141c22',bend:.1},.75]]}),
 boss:fishFoe({key:[[0,.1,.1,.06,.02],[.14,.16,.16,.1,.02],[.34,.34,.34,.24,.01],[.5,.62,.6,.42,0],[.66,.74,.68,.5,-.03],[.82,.66,.56,.46,-.08],[1,.46,.38,.36,-.06]],hinge:.75,wob:.2,line:.018,
  col:(t,s)=>{const armour=t>.47,q=armour?C('#5a4a63').lerp(C('#a48f7a'),clamp(s*.5+.5)):C('#c8503f').lerp(C(s>0?'#7c2638':'#ffc9a0'),clamp(Math.abs(s)));const seam=armour&&(Math.abs(t-.485)<.02||Math.abs(t-.62)<.012||Math.abs(t-.75)<.01||(Math.abs(s-.35)<.06&&t<.9)||(Math.abs(s+.3)<.06&&t<.75));if(seam)q.lerp(C('#1c1220'),.85);else if(armour&&Math.sin(t*90)*Math.sin(s*15)>.8)q.lerp(C('#e0c59a'),.5);return q},
  eye:[.87,.62,.1,'#ff9a1f',.5],
  fins:[[-.62,.3,0,{root:.7,a0:2.4,a1:1.9,len:s=>.2+.3*Math.sin(s*PI),rays:7,cols:['#7c2638','#e0644a','#ffc07a']}],[-1.5,.02,0,{root:.02,a0:PI-1.1,a1:PI+1,len:s=>.35+.75*Math.abs(s*2-1)**1.6,rays:12,cols:['#7c2638','#e0644a','#ffc07a']}],[.05,-.4,.4,{root:.36,a0:-2.8,a1:-1.7,len:s=>.45+.25*Math.sin(s*PI),rays:8,cols:['#7c2638','#e0644a','#ffc07a'],bend:.2},.7]],
  extra(b,j,s){ // self-sharpening jaw blades and brow studs
   const bone=std('#f1e2bd',.4);for(const side of[-1,1])for(const z of[1,-1]){const q=s.P(.965,z>0?0:PI);const f=mesh(cone(side<0?.5:.42,.13,.1),bone);f.position.set(q.x-.02,q.y-side*.1,q.z*.62);f.rotation.x=(side<0?PI:0);f.scale.z=.6;(side<0?b:j).add(f);for(const t of[.8,.86,.91]){const p=s.P(t,z>0?0:PI),m=mesh(cone(.17,.09,0),bone);m.position.set(p.x,p.y-side*.03,p.z*.93);m.rotation.x=side<0?PI:0;m.scale.z=.5;(side<0?b:j).add(m)}}
   for(const t of[.5,.57,.64,.71])for(const z of[1,-1]){const a=z>0?1.15:PI-1.15,p=s.P(t,a);b.add(ball(.06,'#d8bf94',p.x,p.y,p.z,[1,.7,1]))}}})};
{ // shrimp: built straight, then bent on the graphics chip, so it can snap shut and shoot off backwards
 const g=new T.Group(),a='#f08a74',b='#ffcdb8',red=std('#d9604c');for(let i=0;i<8;i++)g.add(ball(.215-.016*i,i%2?b:a,.3-i*.16,0,0,[1,1,.85]));
 g.add(ball(.24,a,.52,.02,0,[1.5,.85,.85]));const nose=mesh(cone(.34,.05,0),red);nose.position.set(.82,.1,0);nose.rotation.z=-PI/2+.15;g.add(nose);
 for(const z of[1,-1]){g.add(ball(.065,'#140a12',.76,.15,z*.13));for(const u of[.25,.7])g.add(mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(.85,.05,z*.08),new T.Vector3(1.2,u,z*.2),new T.Vector3(.55,u+.35,z*.4)),10,.016,5),red));for(let i=0;i<7;i++){const q=mesh(cone(i<3?.34:.2,.035,0),red);q.position.set(.55-i*.17,-.1,z*.1);q.rotation.set(PI+z*.3,0,.25);g.add(q)}}
 const t=finBase({root:.02,a0:PI-.75,a1:PI+.75,len:()=>.42,rays:5,fine:.6,cols:['#f08a74','#ffcdb8','#fff'],dark:'#b8433f'});t.position.set(-.9,0,0);g.add(t);const G=bake(g);
 FOES.shrimp=()=>{const o=new T.Group(),m=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,side:T.DoubleSide}),curl={value:.5};m.customProgramCacheKey=()=>'shrimp';
  m.onBeforeCompile=s=>{s.uniforms.uK=curl;s.vertexShader='uniform float uK;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;float sA=max(0.,.35-position.x)*uK;objectNormal.xy=mat2(cos(sA),sin(sA),-sin(sA),cos(sA))*normal.xy;').replace('#include <begin_vertex>','vec3 transformed=position;if(position.x<.35){float R=1./uK,r=R+position.y;transformed.x=.35-r*sin(sA);transformed.y=-R+r*cos(sA);}')};
  o.add(mesh(G,m));o.userData={mat:m,curl};return o}}
for(const[name,A,B]of[['crawler','#5b7d3a','#c9d86a'],['elder','#b06a00','#ffd23a']]){ // trilobite-style crawler
 const g=new T.Group(),p=[],c=[],ix=[],U=54,V=22,a=C(A),b=C(B),d=C('#22301a');for(let i=0;i<=U;i++){const u=i/U,x=lerp(-1,1,u),w=.62*Math.sqrt(Math.max(0,1-Math.abs(x)**2.6)),ring=Math.abs(Math.sin(u*PI*11));for(let k=0;k<=V;k++){const s=k/V*2-1,lob=Math.abs(s)<.33?.12*Math.cos(s*4.7):0,h=(.4*Math.sqrt(1-s*s*.96)+lob)*Math.sqrt(Math.max(0,1-Math.abs(x)**3))*(u<.68?.9+.1*ring:1.04);p.push(x,h,s*w);const q=a.clone().lerp(b,u<.68?ring*.8:.55);if((u<.68&&ring<.22)||Math.abs(Math.abs(s)-.35)<.05)q.lerp(d,.7);c.push(q.r,q.g,q.b);if(i&&k){const X=(i-1)*(V+1)+k-1,Y=X+V+1;ix.push(X,X+1,Y+1,X,Y+1,Y)}}}
 const sh=mesh(geom(p,ix,{color:c}),new T.MeshStandardMaterial({vertexColors:true}));g.add(sh);const o1=bake(g);for(const z of[1,-1]){g.add(ball(.13,'#ff6a3a',.55,.42,z*.27),ball(.075,'#120a10',.63,.46,z*.32));for(let i=0;i<6;i++){const m=mesh(cone(.26,.045,0),std('#e08a4a'));m.position.set(-.6+i*.24,.06,z*.42);m.rotation.x=PI-z*.7;g.add(m)}const f=mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(.9,.12,z*.15),new T.Vector3(1.3,.5,z*.3),new T.Vector3(1.5,.25,z*.45)),8,.022,5),std('#e08a4a'));g.add(f)}
 const G=bake(g),M=foeM(0),E=foeE(0,.03);FOES[name]=()=>{const o=new T.Group(),m=M.clone();o.add(mesh(G,m),mesh(o1,E));o.userData={mat:m};return o}}
{ // jellyfish: glassy bell, trailing arms
 const pts=[];for(let i=0;i<=16;i++){const a=i/16*1.9;pts.push(new T.Vector2(Math.sin(a)*.8,Math.cos(a)*.72))}const bell=new T.LatheGeometry(pts,32);const bm=()=>new T.MeshPhysicalMaterial({color:'#d58bff',emissive:'#7a2fd0',emissiveIntensity:.35,transparent:true,opacity:.72,roughness:.15,clearcoat:1,side:T.DoubleSide});
 const g=new T.Group();for(let i=0;i<10;i++){const a=i/10*2*PI,l=i%2?1.6:2.1,p=[];for(let k=0;k<=7;k++)p.push(new T.Vector3(Math.cos(a)*.5+Math.sin(k*1.3+i)*.07,-k/7*l-.1,Math.sin(a)*.5+Math.cos(k*1.1+i)*.07));g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),14,i%2?.05:.026,5),std(i%2?'#ffc2f0':'#c77dff')))}g.add(ball(.3,'#ff9be0',0,.12,0,[1,.8,1]));const arms=bake(g),am=new T.MeshStandardMaterial({vertexColors:true,emissive:'#7a2fd0',emissiveIntensity:.3});am.onBeforeCompile=s=>{s.uniforms.uT=beat;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.x+=sin(uT*2.+position.y*2.5)*.12*-position.y;')};
 FOES.jelly=()=>{const o=new T.Group(),m=bm(),b=mesh(bell,m);o.add(b,mesh(arms,am));o.userData={mat:m,bell:b};return o}}

/* ---------- things on the ground ---------- */
/* ---------- crystals that grow in flesh, and the giant that carries one as its lure ---------- */
const gemM=new T.MeshStandardMaterial({color:'#7fdcf0',emissive:'#1f9fc4',emissiveIntensity:.85,roughness:.18,flatShading:true}),gemHot=new T.MeshStandardMaterial({color:'#e8fcff',emissive:'#8fe8ff',emissiveIntensity:1.1,roughness:.1,flatShading:true});
// a cluster of long facets. list: [x, z, height, radius, lean x, lean z]
export const shards=list=>{const g=new T.Group();for(const[x,z,h,r,lx,lz]of list){const geo=new T.CylinderGeometry(r*.82,r*.7,h*.66,5);geo.translate(0,h*.33,0);const a=new T.Mesh(geo,gemM),tip=new T.ConeGeometry(r*.82,h*.36,5);tip.translate(0,h*.84,0);const b=new T.Mesh(tip,gemHot),s=new T.Group();s.add(a,b);s.position.set(x,0,z);s.rotation.set(lz,x*2,-lx);g.add(s)}return g};
// Gloam: a deep-sea angler many times the size of anything else here. Light reaches him from his own lure, so he appears from the lure outward.
export function angler(){
 const S=new Surf([[0,.07,.07,.04,.06],[.1,.13,.12,.08,.05],[.24,.34,.34,.2,.02],[.4,.72,.72,.44,0],[.56,.95,.92,.62,.02],[.72,.98,.92,.66,.02],[.87,.8,.84,.62,0],[1,.52,.62,.5,-.02]],.6,.8),root=new T.Group(),lit={uR:{value:0},uO:{value:new T.Vector3()}},all=[];
 // everything but the eyes and the lure stays black until the light radius reaches it
 const veil=(m,cold)=>{if(cold)m.customProgramCacheKey=()=>'veil-cold';m.onBeforeCompile=s=>{Object.assign(s.uniforms,lit);s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vW;uniform float uR;uniform vec3 uO;\n'+s.fragmentShader.replace('#include <opaque_fragment>','{float d=distance(vW.xy,uO.xy);float k=1.-smoothstep(uR-3.5,uR,d);'+(cold?'float l=dot(outgoingLight,vec3(.35,.45,.2));outgoingLight=max(l,.03)*vec3(.9,1.,1.28);':'')+'outgoingLight*=k*(.62+.75*exp(-d*.28));outgoingLight+=vec3(.02,.12,.17)*k*exp(-d*.55);}\n#include <opaque_fragment>')};return m};
 const back=C2('#2a2230'),side=C2('#5a4450'),belly=C2('#8a6e64'),mark=C2('#17121c'),hash=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5;return q-Math.floor(q)},col=(t,s)=>{const q=s>0?side.clone().lerp(back,s**.7):side.clone().lerp(belly,clamp(-s*1.5)),i=Math.floor(t*26),j=Math.floor(s*9+(i%2)/2);if(hash(i,j)>.72)q.lerp(mark,.55);if(hash(i+9,j+3)>.88)q.lerp(belly,.35);return q},skin=veil(new T.MeshStandardMaterial({vertexColors:true,roughness:.55,side:T.DoubleSide}),1),two=m=>{m.side=T.DoubleSide;return m},gum=veil(two(std('#5a1a2c'))),bone=veil(std('#d8cfae',.35)),dark=veil(two(std('#1a080e')));
 const H=S.P(S.hinge,0),jaw=new T.Group(),chin=new T.Group();jaw.position.set(H.x,H.y,0);chin.position.set(-H.x,-H.y,0);jaw.add(chin);root.add(jaw);const add=(p,g,m)=>{const q=new T.Mesh(g,m);p.add(q);return q};
 add(root,S.loft(seq(44,k=>k*S.hinge),-PI/2,PI*1.5,34,col),skin);add(root,S.loft(S.headT(20),0,PI,20,col),skin);add(chin,S.loft(S.headT(20),-PI,0,20,col),skin).scale.set(1.09,1,1.02);
 add(root,S.lining(1,16),gum);add(chin,S.lining(-1,16),gum);const th=S.throat();th.material=dark;root.add(th);
 // two dark sheets down the middle of the mouth close the view through it, however wide it opens
 const R=(S.P(1,0).x-H.x)*.9,sheet=(a0,a1)=>{const s=new T.Shape();s.moveTo(-.08,0);for(let i=0;i<=10;i++){const a=lerp(a0,a1,i/10);s.lineTo(Math.cos(a)*R,Math.sin(a)*R)}return new T.ShapeGeometry(s)};const up=add(root,sheet(.05,-.42),dark);up.position.set(H.x,H.y,0);add(jaw,sheet(-.05,.42),dark);
 // needles of every length, too long for the mouth to close on
 for(const s of[1,-1])for(const z of[1,-1])for(let i=0;i<13;i++){const k=(i+(s>0?.2:.7))/13,q=S.P(S.hinge+(1-S.hinge)*Math.sin(lerp(.12,1.52,k)),z>0?0:PI),big=.16+.34*hash(i,s*3+7)*(.35+k*.75),m=add(s>0?root:chin,cone(big,.026+big*.075,.16),bone);m.position.set((q.x+.01)*(s<0?1.06:1),q.y+s*.03,q.z*.97);m.rotation.set(s>0?PI:0,0,(s>0?1:-1)*.1);m.rotation.x+=z*.12}
 // warts and ragged whiskers
 for(let i=0;i<70;i++){const t=lerp(.2,.94,hash(i,1)),a=hash(i,2)*2*PI,low=Math.sin(a)<0&&t>S.hinge,q=S.P(t,a),m=add(low?chin:root,new T.SphereGeometry(.02+.035*hash(i,3),6,5),skin);m.geometry.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:m.geometry.attributes.position.count},()=>side.clone().lerp(belly,.25).toArray()).flat(),3));m.position.copy(q)}
 const FM=veil(finM.clone(),1),cols=['#3a2c38','#5a4450','#8a6e64'],fin=(o,x,y,z,par=root)=>{const f=finBase({cols,dark:'#17121c',thick:.05,...o});f.material=FM;const g=new T.Group();g.add(f);g.position.set(x,y,z);par.add(g);return g};
 const tail=fin({root:.05,a0:PI-.85,a1:PI+.85,len:s=>.52+.1*Math.cos(s*7*PI),rays:8},-1.48,.06,0);fin({root:.5,a0:2.7,a1:1.9,len:s=>.2+.22*Math.sin(s*PI),rays:7},-.72,.5,0);fin({root:.4,a0:-2.7,a1:-1.9,len:s=>.16+.16*Math.sin(s*PI),rays:6},-.76,-.42,0);const arms=[1,-1].map(s=>{const g=fin({root:.2,a0:-2.9,a1:-1.6,len:v=>.38+.1*Math.cos(v*9*PI),rays:6,bend:.2},.02,-.3,s*.6);g.rotation.x=-s*.6;return g});
 for(let i=0;i<9;i++){const t=lerp(.64,.97,i/8),q=S.P(t,-PI/2),l=.12+.16*hash(i,8);add(chin,limb([[0,.04,0],[.02,-l*.5,0],[-.04,-l,0]],u=>.022*(1-u*.8),()=>side,6,6),skin).position.set(q.x*1.05,q.y,(hash(i,5)-.5)*.5)}
 // small, pale, very old eyes: they show before he does
 const eyeM=new T.MeshStandardMaterial({color:'#e8f0d8',emissive:'#a8c0a0',emissiveIntensity:0}),pupM=new T.MeshBasicMaterial({color:'#07080a'}),eyes=[];for(const s of[1,-1]){const a=s>0?.98:PI-.98,q=S.P(.8,a),n=S.N(.8,a),e=new T.Group();e.add(new T.Mesh(new T.SphereGeometry(.082,14,10),eyeM));const p=new T.Mesh(new T.SphereGeometry(.045,10,8),pupM);p.position.set(.05,0,s*.04);p.scale.set(.8,1.25,.8);e.add(p);e.position.copy(q).addScaledVector(n,.012);root.add(e);eyes.push(e);const br=add(root,new T.SphereGeometry(.125,12,8,0,PI*2,0,PI*.42),skin);br.geometry.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:br.geometry.attributes.position.count},()=>back.toArray()).flat(),3));br.position.copy(e.position).add(new T.Vector3(-.01,.0,0));br.rotation.z=-.5}
 // the stalk is a chain of beads that follows wherever the lure hangs
 const beads=Array.from({length:48},(_,i)=>add(root,new T.SphereGeometry(lerp(.1,.034,(i/47)**.6),8,6),skin));beads.forEach(m=>m.geometry.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:m.geometry.attributes.position.count},()=>side.toArray()).flat(),3)));
 const lure=shards([[0,0,.42,.07,0,0],[-.09,.02,.3,.05,-.3,.1],[.09,-.02,.27,.05,.34,-.1],[-.03,.08,.22,.04,-.1,.5],[.04,-.08,.2,.04,.15,-.5]]),crown=shards([[0,0,.2,.055,0,0],[-.07,.03,.15,.04,-.5,.2],[.07,-.03,.14,.04,.5,-.2]]);crown.rotation.z=PI;crown.position.y=.03;lure.add(crown);root.add(lure);const seen=root.children.filter(c=>c!==lure);
 const from=new T.Vector3(.72,.93,0),mid=new T.Vector3(),at=new T.Vector3(2.05,.2,0);
 return{root,lit,lure,at,eyeM,show(v){for(const c of seen)c.visible=v},
  // open 0..1, hang: where the lure is, in his own space
  update(t,{open=.1,swim=1}={}){jaw.rotation.z=-(.12+open*.62);root.updateMatrixWorld();tail.rotation.y=Math.sin(t*2.2*swim)*.45;arms.forEach((g,i)=>g.rotation.z=.25*Math.sin(t*1.8+i));lure.position.copy(at);lure.rotation.z=PI+.12*Math.sin(t*1.7);mid.set(lerp(from.x,at.x,.55),Math.max(from.y,at.y)+.24,0);beads.forEach((b,i)=>{const u=i/47,v=1-u;b.position.set(v*v*from.x+2*v*u*mid.x+u*u*at.x,v*v*from.y+2*v*u*mid.y+u*u*(at.y+.02),0)});lure.getWorldPosition(lit.uO.value)}}}
export const meatModel=(()=>{ // a roast: browned outside, a fat cap, a pink cut face, and one bone out of the narrow end
 const g=new T.Group(),lathe=(pts,c)=>{const q=mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),26),new T.MeshStandardMaterial({color:c,side:T.DoubleSide}));q.rotation.z=-PI/2;return q};
 g.add(lathe([[.3,-.5],[.38,-.46],[.44,-.3],[.45,-.1],[.4,.1],[.3,.27],[.17,.4],[.1,.45]],'#a03c20'));
 const face=(r,c,x)=>{const q=mesh(new T.CylinderGeometry(r,r,.03,24),std(c));q.rotation.z=PI/2;q.position.x=x;g.add(q)};face(.37,'#f3dfb4',-.49);face(.3,'#ff8c92',-.505);
 for(const[x,y,z,r]of[[-.22,.37,.12,.16],[-.02,.36,.1,.15],[.14,.28,.1,.11]])g.add(ball(r,'#d9763a',x,y,z,[1.3,.55,1.1]));
 const b=mesh(new T.CylinderGeometry(.075,.085,.5,12),std('#fff2d8'));b.rotation.z=PI/2;b.position.x=.62;g.add(b);for(const s of[1,-1])g.add(ball(.125,'#fff2d8',.88,s*.095,0));
 const w=new T.Group();w.add(g);g.rotation.z=.42;const G=bake(w),M=new T.MeshStandardMaterial({vertexColors:true,roughness:.4,emissive:'#4a1408',emissiveIntensity:.45});return()=>mesh(G,M.clone())})();
export const marrowModel=(()=>{const g=new T.Group(),bone='#fff6dd';const b=mesh(new T.CylinderGeometry(.13,.13,.7,16,1,true),std(bone));b.rotation.z=.6;g.add(b);const core=mesh(new T.CylinderGeometry(.1,.1,.74,14),std('#ffb300'));core.rotation.z=.6;g.add(core);for(const s of[1,-1]){const m=mesh(new T.TorusGeometry(.13,.06,8,18),std(bone));m.position.set(-Math.sin(.6)*.35*s,Math.cos(.6)*.35*s,0);m.rotation.set(PI/2,.6,0,'ZXY');m.rotation.set(PI/2,0,0);m.rotation.y=.6;g.add(m)}const G=bake(g),M=new T.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#ff9d00',emissiveIntensity:.55});return()=>mesh(G,M)})();
