import {makeSculpt,ramp} from '../sculpt.js';
import {CRY,GLOW} from '../sites.js';
const PI=Math.PI,hyp=Math.hypot,lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const hash=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)},sm=t=>t*t*(3-2*t);
const noise=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=sm(x-a),v=sm(y-b);return lerp(lerp(hash(a,b),hash(a+1,b),u),lerp(hash(a,b+1),hash(a+1,b+1),u),v)};
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],bay=(x,y)=>(B4[(y&3)*4+(x&3)]+.5)/16;
const {Clay,shade}=makeSculpt({noise,bay});
const cell=(x,y,s)=>{const X=x/s,Y=y/s,i=Math.floor(X),j=Math.floor(Y);let b=9,c=9,id=0;for(let a=-1;a<2;a++)for(let d=-1;d<2;d++){const h=hash(i+a,j+d),q=hyp(i+a+.15+h*.7-X,(j+d+.15+hash(i+a+40,j+d)*.7-Y)*1.25);if(q<b){c=b;b=q;id=h}else if(q<c)c=q}return[b,c-b,id]};
const cr=(p,t)=>{const n=p.length-1,f=t*n,i=Math.min(n-1,Math.floor(f)),u=f-i,g=k=>p[clamp(k,0,n)],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)],h=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u);return[h(0),h(1)]};
// a jointed limb. r(t): radius, look(t,u): [brightness, material]
const tube=(c,p,r,look,ink=9)=>{const L=p.reduce((s,q,i)=>i?s+hyp(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0)*2.2|0;for(const pass of[1,0])for(let i=0;i<=L;i++){const t=i/L,[x,y]=cr(p,t),[x2,y2]=cr(p,Math.min(1,t+.004)),[x1,y1]=cr(p,Math.max(0,t-.004)),l=hyp(x2-x1,y2-y1)||1,nx=-(y2-y1)/l,ny=(x2-x1)/l,R=r(t)+(pass?1.6:0);for(let u=-R;u<=R;u+=.5){const X=x+nx*u,Y=y+ny*u;if(pass)c.put(X,Y,ink,0,0,0);else{const v=u/R*.94,[a,m]=look(t,u/R,X,Y);c.put(X,Y,m,a,nx*v,ny*v)}}}};
const paint=(g,c,RP,L,amb=.2,fog=null)=>{const im=g.getImageData(0,0,c.w,c.h),p=new Uint32Array(im.data.buffer);for(let y=0;y<c.h;y++)for(let x=0;x<c.w;x++){const i=y*c.w+x,m=c.m[i];if(!m)continue;const R=RP[m]||RP[1];if(m===9){p[i]=R[0];continue}let l=0;for(const q of L)l+=shade(c,i,x,y,q,q.wet??.35);l+=c.a[i]*amb*(1-.8*c.ny[i]);const n=R.length;let k=clamp(Math.floor(l*(n-1)+(bay(x,y)-.5)*.95),0,n-1);if(fog&&bay(x+1,y)<fog(x,y))continue;p[i]=R[k]}g.putImageData(im,0,0)};
const gem=(g,x,y,k=1,rot=0,glow=1)=>{const s=200*k*glow|0;g.drawImage(GLOW[1],x-(s>>1),y-(s>>1),s,s);g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.drawImage(CRY.lit,-(CRY.lit.width>>1),-CRY.lit.height*.62);g.restore()};
const eye=(g,x,y,r,c,lid='#2a1410',tilt=.5)=>{for(let j=-r-1;j<=r+1;j++){const w=Math.sqrt(Math.max(0,(r+1.5)**2-j*j))|0;g.fillStyle='#050607';g.fillRect(x-w,y+j,w*2+1,1)}for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(i*i+j*j>r*r+1)continue;const shut=j<-r*.15+i*tilt*.6;g.fillStyle=shut?(j<-r*.15+i*tilt*.6-1.5?lid:'#050607'):Math.abs(i+r*.25)<Math.max(1,r*.2)?'#050607':i<-r*.1?c[1]:c[0];g.fillRect(x+i,y+j,1,1)}g.fillStyle='#fff8dc';g.fillRect(x-r*.6|0,y+(r*.2|0),1,1)};
const INK=ramp(['#050708','#050708']);
const S={
 // the reef itself stands up
 reef(g,W,H){const ROCK=ramp(['#070a0b','#14130f','#2a231a','#463926','#695237','#8f724c','#b8976a','#dcc094']),ALG=ramp(['#070a08','#141d0e','#273414','#44561e','#6b8230','#97a84a','#c4cc72','#e8e8a8']),CH=ramp(['#0a0607','#1f0f0e','#3c1a14','#64301e','#94502c','#c27a44','#e4aa6c','#ffdca8']),L=[{x:150,y:-60,z:170,R:620,I:1.55}],RP={1:ROCK,2:ALG,3:CH,9:INK};
  const c=new Clay(W,H,0,0),leg=(p,d=1)=>tube(c,p,t=>{const s=(t*3)%1;return lerp(15,4,t)*(1-.22*Math.sin(s*PI))+(t>.9?-2:0)},(t,u,x,y)=>[d*(.8+.35*noise(x*.12,y*.12)-(((t*3)%1)<.05?.5:0)+(noise(x*.5,y*.5)>.75?.25:0)),3]);
  leg([[500,150],[540,120],[556,170],[548,236]],.5);leg([[300,165],[262,150],[236,186],[232,232]],.5);leg([[440,170],[482,152],[508,190],[516,238]],.7);leg([[330,170],[300,158],[280,190],[284,234]],.75);
  // the dark under the shell, and the plates of the face
  c.add([[262,150],[330,120],[470,116],[548,146],[530,196],[430,214],[330,210],[276,188]],{r:50,top:24,mat:3,f:(x,y,d)=>[(noise(x*.09,y*.09)-.5)*8,.2+.12*noise(x*.1,y*.1)]});
  for(let i=0;i<5;i++)for(const s of[-1,1]){const x=372+s*(7+i*11),y=178+i*3;c.add([[x-8,y-22],[x+8,y-22],[x+10,y+6],[x+s*-3,y+22],[x-9,y+8]],{r:9,top:8,mat:3,f:(X,Y)=>[Math.sin(Y*.8)*.8,.5+.3*noise(X*.2,Y*.2)]})}
  // the shell: boulders, weed and all
  c.add([[232,140],[240,118],[262,104],[270,80],[300,70],[314,46],[344,46],[362,22],[396,28],[420,12],[456,26],[486,22],[506,44],[540,48],[556,76],[590,84],[596,150],[540,150],[480,138],[410,136],[340,142],[282,156]],{r:60,top:46,f:(x,y,d)=>{const S2=16+10*noise(x*.012+3,y*.02),[b,e2,id]=cell(x+noise(x*.05,y*.05)*22,y+noise(x*.06,y*.06+7)*14,S2>21?26:18),[b2]=cell(x+7,y+3,7),q=Math.sqrt(Math.max(0,1-b*b*1.6))*11+Math.sqrt(Math.max(0,1-b2*b2*1.5))*2+(noise(x*.3,y*.3)-.5)*3,al=id>.6||noise(x*.05+9,y*.05)>.66;return[q-(e2<.13?6:0),.62+.35*id+.2*noise(x*.2,y*.2)-(e2<.12?.4:0),al&&b<.62?2:1]}});
  // its real edge, showing where the reef has cracked away
  c.add([[232,138],[282,150],[340,136],[410,130],[480,132],[540,144],[590,144],[590,156],[540,158],[480,146],[410,145],[340,151],[284,166],[236,150]],{r:9,top:11,mat:3,f:(x,y,d)=>[2*Math.sin(x*.5),.85+.3*Math.sin(x*.25)*noise(x*.1,1)]}).bake(.6);
  for(let i=0;i<17;i++){const x=244+i*19;c.spike(x,154-Math.sin((x-240)/320*PI)*10,PI/2+.5-i*.05,10+hash(i,2)*12,3,.3,3,9)}
  // claws
  const claw=(ox,oy,k,f)=>{const P=l=>l.map(([x,y])=>[ox+x*k*f,oy+y*k]),look=(X,Y,d)=>{const[b,,id]=cell(X,Y,9);return[Math.sqrt(Math.max(0,1-b*b*2.6))*2.6*(id>.45?1:0)+(noise(X*.2,Y*.2)-.5)*2.4,.8+.3*noise(X*.07,Y*.07)+(id>.45&&b<.3?.18:0)]};
   c.add(P([[-6,-30],[-46,-62],[-92,-70],[-120,-52],[-98,-54],[-72,-44],[-48,-26],[-28,-10]]),{r:16,top:17,mat:3,f:look});c.add(P([[40,-18],[24,-40],[-6,-42],[-34,-24],[-54,-12],[-86,-14],[-116,-30],[-108,-4],[-76,18],[-36,30],[8,32],[36,16]]),{r:26,top:28,mat:3,f:look})};
  tube(c,[[330,196],[290,216],[252,206],[226,178]],t=>13+5*Math.sin(t*PI),(t,u,x,y)=>{const[b,,id]=cell(x,y,8);return[.62+.3*noise(x*.1,y*.1)+(id>.5&&b<.35?.3:0)-((t*3)%1<.05?.45:0),3]});claw(222,158,.98,1);
  tube(c,[[430,196],[456,214],[470,208]],t=>12,(t,u,x,y)=>[.7+.3*noise(x*.1,y*.1),3]);claw(446,218,.62,1);c.bake(.6);
  for(let i=0;i<9;i++){c.spike(218-i*11,140+i*.8-Math.sin(i*.5)*3,-PI/2,5+hash(i,4)*5,2.4,0,3,9);c.spike(210-i*11,104-i*2.2+Math.abs(i-4)*1.2+(i>6?(i-6)*4:0),PI/2,5+hash(i,5)*4,2.2,0,3,9)}
  for(const[x,y,x0]of[[318,150,330],[352,142,356]])tube(c,[[x0,176],[x0-6,162],[x,y+8]],()=>4,()=>[.9,3]);
  g.fillStyle='rgba(4,8,10,.28)';g.fillRect(0,0,W,H);paint(g,c,RP,L,.16);gem(g,372,194,.42,PI,.62);eye(g,318,154,6,['#c8781c','#ffd24a'],'#64301e',.6);eye(g,350,147,6,['#c8781c','#ffd24a'],'#64301e',-.5);
  for(const[x,y]of[[284,74],[330,46],[384,26],[440,18],[498,32],[546,54]]){for(let i=0;i<30;i++){const X=Math.round(x+Math.sin(i*.13)*2),Y=y-i+4;g.fillStyle='#0c0a10';g.fillRect(X-2,Y,5,1);g.fillStyle=i%4<2?'#c49a4c':'#7e5a2c';g.fillRect(X-1,Y,3,1)}for(let a=-5;a<=5;a++)for(let q=3;q<15;q++){g.fillStyle=q>11?'#f0d890':'#a87a38';g.fillRect(Math.round(x+Math.sin(29*.13)*2+Math.sin(a*.26)*q),Math.round(y-26-Math.cos(a*.26)*q),1,1)}}},
 // some of the stalks are legs
 lily(g,W,H){const ST=ramp(['#0b0910','#1d1622','#3a2a3c','#604558','#8c6a78','#b8949a','#dcc0ba','#f6e6d8']),FL=ramp(['#0a070a','#241018','#4a1f2a','#7a3a3e','#aa5e54','#d49070','#f0c49a','#ffe8cc']),L=[{x:120,y:-40,z:150,R:640,I:1.35},{x:330,y:78,z:36,R:130,I:.9}],RP={1:ST,2:FL,9:INK},c=new Clay(W,H,0,0);
  const leg=(p,d,k=1)=>{const n=p.length-1;tube(c,p,t=>{const s=t*n,f=Math.abs(s-Math.round(s));return k*(lerp(7.5,4,t)+(f<.12?2.6*(1-f/.12):0))},(t,u,x,y)=>{const s=(t*n*11)%1;return[d*(.7+(s<.18?-.45:s<.4?.3:0)+.25*noise(x*.2,y*.2)),1]})};
  leg([[340,62],[420,-6],[492,20],[508,130],[504,234]],.45,.8);leg([[318,60],[262,-22],[214,10],[208,120],[214,234]],.45,.8);
  leg([[350,66],[400,2],[440,40],[446,140],[438,236]],.7);leg([[312,66],[276,4],[250,50],[252,140],[262,236]],.7);
  // the body hangs small between them
  c.add([[300,58],[318,40],[344,34],[372,42],[388,60],[380,84],[356,98],[328,98],[306,82]],{r:28,top:30,mat:2,f:(x,y,d)=>{const s=Math.sin((x*.5+y*.25)*.5);return[s*1.8+(noise(x*.14,y*.14)-.5)*7+(noise(x*.4,y*.4)-.5)*2,.7+.35*noise(x*.09,y*.09)+(s>.7?-.2:0)]}});
  c.add([[382,52],[410,44],[436,54],[430,70],[404,76],[382,70]],{r:14,top:13,mat:2,f:(x,y)=>[Math.sin(x*.7)*1.6,.75]});c.bake(.7);
  leg([[330,72],[316,20],[330,-30]],.9,.9);
  leg([[362,84],[404,30],[424,96],[400,170],[394,238]],1,1.15);leg([[316,82],[272,40],[222,84],[182,150],[172,238]],1,1.15);
  // the drinking tube
  tube(c,[[318,92],[292,112],[262,118],[228,104],[204,96]],t=>lerp(8,3,t)+(t>.94?2.6:0),(t,u,x,y)=>[.95-((t*22)%1<.25?.4:0)+.2*noise(x*.2,y*.2),2]);
  g.fillStyle='rgba(8,6,12,.3)';g.fillRect(0,0,W,H);paint(g,c,RP,L,.17,(x,y)=>clamp((26-y)/40)*.75);gem(g,352,58,.5,.5,.75);
  for(const[x,y,r]of[[318,72,4],[329,64,5],[312,84,3],[326,80,3]])eye(g,x,y,r,['#8fa86a','#e4f0b0'],'#4a1f2a',.2);
  // the knees flower, so that from below they pass for lilies
  for(const[x,y,k]of[[424,96,1],[222,84,1],[446,140,.8],[252,140,.8]]){for(let a=-8;a<=8;a++)for(let q=4;q<20*k;q++){const A=a*.19,l=20*k;g.fillStyle=q>l-4?'#f6e6d8':q%4===0?'#8c6a78':'#b8949a';g.fillRect(Math.round(x+Math.sin(A)*q),Math.round(y-Math.cos(A)*q-2),1,1)}}},
 // the mountain has been following you
 vents(g,W,H){const SH=ramp(['#080607','#17100f','#2a1c18','#432b21','#61402d','#86603f','#b0875a','#dcb884']),IR=ramp(['#070708','#15161a','#282a30','#43464e','#666a72','#92949a','#c0beb8','#f0e8d8']),FT=ramp(['#0a0606','#26100e','#481c16','#742f20','#a04c2e','#c87646','#e8aa70','#ffdcae']),LV=ramp(['#5a1408','#a02a0a','#e05a10','#ff9a28','#ffd868','#fff4c0']),L=[{x:130,y:-20,z:150,R:640,I:1.25},{x:420,y:30,z:40,R:190,I:.7}],RP={1:SH,2:IR,3:FT,4:LV,9:INK},c=new Clay(W,H,0,0);
  // foot
  c.add([[196,196],[214,170],[260,160],[330,166],[430,160],[520,168],[580,190],[590,232],[480,238],[330,236],[226,234],[200,222]],{r:34,top:30,mat:3,f:(x,y,d)=>[(noise(x*.07,y*.07)-.5)*8+Math.sin(x*.24+y*.1)*1.4,.7+.3*noise(x*.05,y*.08)]});
  // iron scales, row over row
  c.bake(.6);for(let r=0;r<5;r++)for(let i=0;i<24;i++){const x=240+i*17+(r%2)*8.5,y=174+r*12+Math.sin(i*.4)*2,k=.8+hash(i,r)*.45;for(let v=-2;v<16*k;v+=.5)for(let u=-9*k;u<=9*k;u+=.5){const q=v/(16*k),w=9*k*Math.sqrt(Math.max(0,1-q*q*q));if(Math.abs(u)>w)continue;const ed=Math.min(w-Math.abs(u),16*k-v);c.put(x+u,y+v,ed<1.5?9:2,(ed<3.2?1.5:.6)+.5*hash(i+9,r)+.25*noise((x+u)*.3,(y+v)*.3),u/(9*k)*.6,ed<3.2?-.5:q*.6-.35)}}
  // head and horns
  c.add([[250,164],[226,150],[196,146],[168,156],[152,176],[156,202],[178,220],[214,226],[246,214]],{r:32,top:30,mat:3,f:(x,y,d)=>[(noise(x*.1,y*.1)-.5)*7+Math.sin(hyp(x-150,y-196)*.5)*1.6,.8+.3*noise(x*.08,y*.08)]});
  c.bake(.6);for(let r=0;r<4;r++)for(let i=0;i<6-r*.5;i++){const x=184+i*13+(r%2)*6-r*3,y=150+r*10+Math.abs(i-3)*1.5,k=.75;for(let v=-2;v<16*k;v+=.5)for(let u=-9*k;u<=9*k;u+=.5){const q=v/(16*k),w=9*k*Math.sqrt(Math.max(0,1-q*q*q));if(Math.abs(u)>w)continue;const ed=Math.min(w-Math.abs(u),16*k-v);c.put(x+u,y+v,ed<1.4?9:2,(ed<2.8?1.4:.6)+.45*hash(i+9,r+20),u/(9*k)*.6,ed<2.8?-.5:q*.6-.35)}}
  // the shell is the mountain
  const coil=(x,y)=>{const X=(x-392)/1.18,Y=y-118,r=hyp(X,Y)+1,a=Math.atan2(Y,X);return{r,a,w:((Math.log(r/5.2)*1.55-a/(2*PI))%1+1)%1}};
  c.add([[236,168],[252,132],[288,96],[326,58],[362,28],[384,10],[398,14],[414,8],[434,24],[470,60],[512,102],[556,140],[590,176],[500,182],[400,178],[310,176]],{r:80,top:60,mat:1,f:(x,y,d)=>{const{w}=coil(x,y),[b,e2,id]=cell(x+noise(x*.06,y*.06)*10,y*1.1,15),seam=Math.min(w,1-w),hot=seam<.035&&noise(x*.05,y*.05)>.3;return[Math.sin(w*PI)*17+Math.sqrt(Math.max(0,1-b*b*1.7))*5-(e2<.1?3:0)-(seam<.05?7:0),hot?1.2:.55+.3*id+.25*noise(x*.2,y*.2)-(e2<.1?.25:0),hot?4:1]}}).bake(.55);
  for(const[x,y,x2,y2]of[[186,156,140,122],[206,152,178,104]])tube(c,[[x,y],[lerp(x,x2,.45)+8,lerp(y,y2,.75)],[x2,y2]],t=>lerp(7,3.2,t),(t,u,X,Y)=>[.95-((t*12)%1<.2?.3:0),3]);
  g.fillStyle='rgba(8,4,4,.25)';g.fillRect(0,0,W,H);paint(g,c,RP,L,.15);
  // hot seams glow by themselves
  const im=g.getImageData(0,0,W,H),p=new Uint32Array(im.data.buffer);for(let i=0;i<c.m.length;i++)if(c.m[i]===4){const x=i%W,y=i/W|0;p[i]=LV[clamp(Math.floor(1.3+noise(x*.13,y*.13)*4+(bay(x,y)-.5)),0,5)]}g.putImageData(im,0,0);
  for(const[x0,y0,l]of[[372,26,34],[424,24,46]]){let x=x0;for(let i=0;i<l;i++){x+=Math.sin(i*.4+x0)*.5;const w=i<l*.3?3:2;g.fillStyle='#5a1408';g.fillRect(x-1|0,y0+i,w+2,1);g.fillStyle=i%7<3?'#ffb030':'#f0701c';g.fillRect(x|0,y0+i,w,1)}}
  // mouth
  for(let y=186;y<222;y++)for(let x=146;x<196;x++){const u=(x-170)/24,v=(y-204)/14,q=u*u+v*v;if(q>1)continue;const l=(1-q)*3.6+noise(x*.2,y*.2)*1.6-.6;g.fillStyle=q>.8?'#050607':['#2a0a06','#5a1408','#a02a0a','#e05a10','#ffb030'][clamp(Math.floor(l+(bay(x,y)-.5)),0,4)];g.fillRect(x,y,1,1)}
  for(let i=0;i<11;i++)for(const s of[-1,1]){const x=150+i*4,y0=204-s*Math.sqrt(Math.max(0,1-((x-170)/24)**2))*13,l=5+hash(i,s+4)*5;for(let j=0;j<l;j++){const w=2.4*(1-j/l);g.fillStyle='#050607';g.fillRect(x-w-1|0,y0+s*j|0,w*2+3|0,1);g.fillStyle=j<2?'#92949a':'#d8d4c8';g.fillRect(x-w|0,y0+s*j|0,Math.max(1,w*2|0),1)}}
  for(const[x,l]of[[160,18],[174,24],[182,13]])for(let i=0;i<l;i++){g.fillStyle=i>l-4?'#ffd868':'#e05a10';g.fillRect(x,216+i,2,1)}
  gem(g,398,18,.62,0,1);for(let i=0;i<60;i++){const k=i/60,x=398+Math.sin(k*9)*6+k*k*40,y=6-k*60,r=6+k*26;g.fillStyle=i%3?'#1a1214':'#241a1a';if(y+r>0)for(let j=-r;j<=r;j+=2)if(y+j>=0)g.fillRect(x-Math.sqrt(r*r-j*j)|0,y+j|0,Math.sqrt(r*r-j*j)*2|0,1)}
  eye(g,139,121,6,['#e05a10','#ffd868'],'#742f20',.6);eye(g,177,103,6,['#e05a10','#ffd868'],'#742f20',.6)}};
export const paintConcept=(id,cv)=>S[id](cv.getContext('2d'),cv.width,cv.height);
