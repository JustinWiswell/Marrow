// Gloam, the angler at the bottom of the trench. He is only ever seen by the light he hangs in front of himself, so most of him is always missing.
import {CRY,GLOW} from './sites.js';
import {makeSculpt,ramp} from './sculpt.js';
const PI=Math.PI,hyp=Math.hypot,lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const line=(p,x)=>{for(let i=1;i<p.length;i++)if(x>=p[i][0]){const[a,b]=p[i-1],[c,d]=p[i];return lerp(d,b,(x-c)/(a-c))}return p[p.length-1][1]};
// the edges of the mouth, from the hinge at 0,0 to the lips
const UP=[[6,2],[-34,-15],[-74,-27],[-112,-30],[-134,-20]],LOW=[[12,4],[-34,-11],[-76,-22],[-116,-27],[-156,-34]];
export function makeGloam(e){const{noise,hash,bay,time,sx,syy}=e,{Clay,shade}=makeSculpt({noise,bay});
 const SKIN=ramp(['#04050a','#0b0e14','#151b21','#222b30','#334240','#4c6058','#718a7c','#a3bca8','#d8ead8']),TOOTH=ramp(['#04050a','#1b2024','#3c474a','#66767a','#94a8a6','#c0d2c8','#e6f4e6','#ffffff','#ffffff']),GUM=ramp(['#04050a','#12070b','#260d14','#431822','#6a2a34','#96484c','#c47a74','#e8b4a4','#ffe4d4']),RAMPS=[SKIN,SKIN,TOOTH,GUM,SKIN,TOOTH,SKIN],BLACK=SKIN[0];
 let skull=null,jaw=null;const EYE=[-66,-62];
 function build(){if(skull)return;const wart=[];for(let i=0;i<190;i++)wart.push([lerp(-150,300,hash(i,1)),lerp(-140,112,hash(i,2)),1.6+hash(i,3)**2*6.5]);
  const grid={};for(const w of wart)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)(grid[(Math.floor(w[0]/16)+a)+','+(Math.floor(w[1]/16)+b)]??=[]).push(w);
  // hide: old, loose and lumpy. folds follow the mouth, rings sink around the eye, and slits open behind the jaw
  const hide=(lip,low)=>(x,y,d)=>{let z=(noise(x*.028+9,y*.028+4)-.5)*22+(noise(x*.09,y*.09)-.5)*7+(noise(x*.27,y*.27)-.5)*2.6,a=.62+.55*noise(x*.05+30,y*.05)+(noise(x*.4,y*.4)-.5)*.22;for(const[wx,wy,r]of grid[Math.floor(x/16)+','+Math.floor(y/16)]||[]){const q=hyp(x-wx,y-wy)/r;if(q<1){z+=r*.75*Math.sqrt(1-q*q);a+=.22*(1-q)}}
   const m=Math.abs(y-line(lip,x));if(x<4&&m<34){const k=1-m/34;z+=Math.sin(m*.62+noise(x*.05,2)*5)*2.1*k;if(m<8+2.5*Math.sin(x*.33))return[z+3*Math.sqrt(1-Math.min(1,m/10)**2)+(noise(x*.5,y*.5)-.5)*2,.85+.3*noise(x*.2,y*.3),3]}
   if(!low){const E=hyp(x-EYE[0],(y-EYE[1])*1.1);if(E<38){const k=1-E/38;z+=Math.sin(E*.7)*1.7*k-(E<14?(14-E)*1.1:0);a-=k*.12}for(const[gx,w]of[[58,1],[78,.9],[97,.8]]){const g=x-gx-(y+10)*(y+10)*.0042*-1;if(y>-52&&y<56&&Math.abs(g)<7){z-=Math.max(0,5-Math.abs(g))*1.5*w;a-=.4*Math.max(0,1-Math.abs(g)/4)}}if(x>14&&Math.abs(y+44-x*.05)<2&&x%15<3){z-=3;a+=.3}}
   return[z,clamp(a*(low?.92:1)*(1-.25*clamp((y-20)/110)),.2,1.4)]};
  skull=new Clay(570,330,192,176);
  // fins first, so the body sits over their roots
  const fin=(p,a0)=>skull.add(p,{r:9,top:4,mat:4,f:(x,y,d)=>{const r=Math.sin(Math.atan2(y-a0[1],x-a0[0])*34);return[r*2.4+(noise(x*.1,y*.1)-.5)*3,.55+.35*(r>0?1:.4)]}});
  fin([[296,-26],[338,-62],[366,-70],[352,-40],[372,-24],[350,-8],[364,26],[334,30],[298,8]],[290,-10]);fin([[120,-112],[142,-150],[168,-146],[182,-124],[212,-122],[216,-96],[200,-66]],[160,-60]);
  skull.add([[-134,-20],[-140,-38],[-128,-62],[-106,-92],[-78,-118],[-36,-134],[20,-138],[80,-126],[150,-98],[226,-60],[290,-34],[318,-26],[318,4],[280,14],[214,42],[150,82],[84,108],[26,114],[-12,98],[-18,60],[-4,22],[6,2],[-34,-15],[-74,-27],[-112,-30]],{r:88,top:74,f:hide(UP,false)}).bake(.85);
  fin([[96,34],[124,26],[156,44],[164,66],[146,72],[138,92],[116,86],[98,66]],[90,40]);skull.bake(.85);
  jaw=new Clay(260,250,190,90);jaw.add([[12,4],[-34,-11],[-76,-22],[-116,-27],[-150,-38],[-164,-26],[-164,2],[-150,34],[-122,66],[-82,94],[-34,110],[18,112],[42,84],[40,30]],{r:58,top:50,f:hide(LOW,true)}).bake(.9);
  for(let i=0;i<13;i++){const k=i/12,x=lerp(-148,-20,k),y=lerp(28,112,Math.sin(k*1.5))+hash(i,41)*-6;jaw.spike(x,y,PI/2+.5-hash(i,42)*.5,8+hash(i,43)*24,1.7,.7*(hash(i,44)-.5),4,6,true)}
  // the far row, seen through the gaps, then the near row, every one a different length
  const row=(c,l,n,x0,x1,dir,far)=>{for(let i=0;i<n;i++){const k=(i+(far?.55:.1)+hash(i,l+7)*.35)/n,x=lerp(x0,x1,k),y=line(dir>0?UP:LOW,x)+dir*(far?-3:1),big=(far?.62:1)*(9+hash(i,l+3)**1.3*24+(1-k)**1.5*24);c.spike(x+(far?7:0),y,dir*(PI/2)+(dir>0?-1:1)*-.02+(.16+.18*k)*(dir>0?-1:1)*-1*(dir>0?1:1),big,(far?1.5:1.9)+big*.055,(dir>0?-.55:.55)*(.5+hash(i,l+5)),far?5:2,6,far)}};
  row(skull,100,13,-126,-14,1,true);row(jaw,200,13,-144,-16,-1,true);row(skull,110,15,-130,-10,1,false);row(jaw,210,15,-153,-12,-1,false)}
 // every pixel of him that is on the screen. X,Y: his jaw hinge. L: the light. glint: how much the teeth catch when the light is out
 let buf=null,bc=null,bg=null,px=null,odd=0,last=null;const fr=new Int32Array(4);
 function render(W,H,X,Y,open,L,glint){if(!buf||buf.width!==W||buf.height!==H){bc=document.createElement('canvas');bc.width=W;bc.height=H;bg=bc.getContext('2d');buf=bg.createImageData(W,H);px=new Uint32Array(buf.data.buffer)}px.fill(0);const c=Math.cos(open),s=Math.sin(open),A=skull,B=jaw,x0=Math.max(0,X-172),x1=Math.min(W,X+376),t=time.value;
  for(let y=0;y<H;y++)for(let x=x0;x<x1;x++){const u=x-X,v=y-Y,i=A.sample(u,v),q=u*c-v*s,w=u*s+v*c,j=B.sample(q,w),a=i<0?0:A.m[i],b=j<0?0:B.m[j];let C=null,k=0,m=0;
   if((b===2||b===6&&!a)&&q<10)C=B,k=j,m=b;else if(a&&a!==2&&a!==5&&(a!==6||!b))C=A,k=i,m=a;else if(b&&b!==5&&b!==6)C=B,k=j,m=b;else if(a===2||a===6)C=A,k=i,m=a;
   else if(a===5)C=A,k=i,m=5;else if(b===5)C=B,k=j,m=5;
   if(!C){// inside the mouth: ribbed flesh that goes back into nothing
    if(u>4||v<line(UP,u)-1||q<-150||w>line(LOW,q)+1)continue;const r=hyp(u,v);if(r>128+4*Math.sin(v*.3))continue;const d=hyp(L.x-x,L.y-y),f=Math.max(0,1-d/L.R),l=f*f*L.I*clamp((r-34)/90)*(.55+.4*Math.sin(r*.42+noise(u*.05,v*.05)*4))*.8;px[y*W+x]=GUM[clamp(Math.floor(l*7+(bay(x,y)-.5)*.9),0,8)];continue}
   if(m===6){px[y*W+x]=BLACK;continue}let l;if(C===B){const nx=B.nx[k]*c+B.ny[k]*s,ny=-B.nx[k]*s+B.ny[k]*c;l=shade(C,k,x,y,L,m===2?.9:.55,nx,ny)}else l=shade(C,k,x,y,L,m===2?.9:.55);if(m===5)l*=.5;if(glint&&(m===2))l+=glint*C.a[k]*(.35+.3*C.nz[k])*clamp(1-(u+150)/150);px[y*W+x]=RAMPS[m][clamp(Math.floor(l*(m===2?7.4:6.6)+(bay(x,y)-.5)*.9),0,8)]}
  bg.putImageData(buf,0,0)}
 // black water with a hole in it where the light is
 const holes={},hole=R=>{R=Math.max(12,Math.round(R/12)*12);return holes[R]??=(()=>{const n=R*2,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),im=g.createImageData(n,n),p=new Uint32Array(im.data.buffer);for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(hyp(x-R+.5,y-R+.5)/R>.3+.68*bay(x,y))p[y*n+x]=0xff090403;g.putImageData(im,0,0);return c})()};
 function dark(g,W,H,k,x,y,R){if(k<.02)return;g.globalAlpha=Math.round(k*24)/24;g.fillStyle='#030409';if(R<8){g.fillRect(0,0,W,H);g.globalAlpha=1;return}const h=hole(R),n=h.width,X=Math.round(x-n/2),Y=Math.round(y-n/2);g.fillRect(0,0,W,Math.max(0,Y));g.fillRect(0,Y+n,W,Math.max(0,H-Y-n));const a=Math.max(0,Y),b=Math.min(H,Y+n);if(b>a){g.fillRect(0,a,Math.max(0,X),b-a);g.fillRect(X+n,a,Math.max(0,W-X-n),b-a)}g.drawImage(h,X,Y);g.globalAlpha=1}
 const flick=()=>1+.05*Math.sin(time.value*7.3)+.04*Math.sin(time.value*17.1);
 function draw(g,d,P){const W=e.W,H=e.H,U=e.U;if(d.dark<.02&&!d.on)return;build();const j=d.shake?Math.round((Math.random()-.5)*d.shake*U):0,X=sx(d.x)-U*6.05+158|0,Y=(syy(d.y)|0)+14+j,lx=sx(d.lx),ly=syy(d.ly),R=d.r*U*flick(),t=time.value;dark(g,W,H,d.dark*.965,lx,ly,R*1.15);
  if(d.seen){const open=.05+d.open*.66+.02*Math.sin(t*1.3);odd^=1;if(odd||!last||Math.abs(last[0]-X)>40){render(W,H,X,Y,open,{x:lx,y:ly,z:30,R:Math.max(1,R*1.3),I:1.75*clamp(d.r/2)},d.glint);last=[X,Y]}g.drawImage(bc,X-last[0],Y-last[1])}
  if(!d.lure)return eye(g,d,P,X,Y,U);
  // the stalk, bright only at the end that holds the light
  const x0=d.seen?X-62:lx+90,y0=d.seen?Y-122:ly-190,mx=lerp(x0,lx,.62),my=Math.min(y0,ly-50)-18,n=54;for(let i=0;i<n;i++){const u=i/n,v=1-u,x=v*v*x0+2*v*u*mx+u*u*lx,y=v*v*y0+2*v*u*my+u*u*(ly-26),q=clamp(1-hyp(x-lx,y-ly)/(R*.8+20)),r=Math.round(lerp(5,2,u));g.fillStyle='#030409';g.fillRect(x-r-1|0,y-r-1|0,r*2+3,r*2+3);g.fillStyle=['#0b0e14','#1b2428','#334240','#5d776c','#8fae9c'][Math.min(4,Math.floor(q*4.6+(i%3===0?.5:0)))];g.fillRect(x-r|0,y-r|0,r*2,r*2);if(q>.35){g.fillStyle='#b8d4c0';g.fillRect(x-r|0,y-r|0,1,r)}}
  if(d.r>.4){const k=clamp(d.r/3.4,.35,1),s=Math.round(200*k);g.drawImage(GLOW[e.calm?1:Math.round(1+Math.sin(t*2.2))],lx-(s>>1),ly-(s>>1),s,s)}
  const im=d.r>.4?CRY.lit:CRY.dim,sw=.1*Math.sin(t*1.7);g.save();g.translate(lx,ly-26);g.rotate(sw);g.scale(.82,-.82);g.drawImage(im,-(im.width>>1),-im.height+4);g.restore();
  // old flesh has grown down over the crystal
  for(let i=0;i<7;i++){const l=8+(i*5)%9;for(let q=0;q<l;q++){const x=lx+(i-3)*4.4*(1+q*.05)+Math.sin(q*.35+t*2+i)*1.6,y=ly-30+q;g.fillStyle='#070a0e';g.fillRect(x-2|0,y|0,5,1);g.fillStyle=d.r>.4?(q<l*.6?'#5d776c':'#8fae9c'):'#151b21';g.fillRect(x-1|0,y|0,3,1)}}
  if(d.flash>.4){g.fillStyle='#ffffff';g.fillRect(lx-3,ly-22,6,34)}eye(g,d,P,X,Y,U)}
 // small, pale, and always on you
 function eye(g,d,P,X,Y,U){if(!d.seen||d.glow<.04)return;const ex=X+EYE[0],ey=Y+EYE[1],a=Math.atan2(syy(P.y)-ey,sx(P.x)-ex),k=Math.min(1,d.glow),r=8,lid=Math.round(lerp(r*2,3,clamp(d.glow*1.6))),C=['#1d2a26','#4f6a58','#9db890','#e4f0c4'],c=i=>C[clamp(Math.floor(i*k+.5),0,3)];if(k>.5){g.globalAlpha=.16*k;g.fillStyle='#9db890';for(const q of[20,13])for(let j=-q;j<=q;j+=2){const w=Math.sqrt(q*q-j*j)|0;g.fillRect(ex-w,ey+j,w*2,1)}g.globalAlpha=1}
  for(let j=-r;j<=r;j++){if(j+r<lid+(j<0?Math.abs(j)*0:0))continue;const w=Math.sqrt(r*r-j*j+4)|0;g.fillStyle=c(1.6);g.fillRect(ex-w,ey+j,w*2+1,1);if(Math.abs(j)<r-2){g.fillStyle=c(3);g.fillRect(ex-w+2,ey+j,w*2-3,1)}}const qx=Math.round(ex+Math.cos(a)*3.4),qy=Math.round(ey+Math.sin(a)*2.4)+1;g.fillStyle='#030409';for(let j=-3;j<=3;j++)if(qy+j>=ey-r+lid)g.fillRect(qx-(Math.abs(j)<3?2:1),qy+j,Math.abs(j)<3?5:3,1);if(qy-2>=ey-r+lid){g.fillStyle='#ffffff';g.fillRect(qx-2,qy-2,2,1)}}
 // after the fish are drawn: they lose the light too, but never enough to lose sight of them
 const over=(g,d)=>dark(g,e.W,e.H,d.dark*.4,sx(d.lx),syy(d.ly),d.r*e.U*1.5);
 const shape=(w,h,k)=>{build();const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),X=w*.42,Y=h*.56;g.fillStyle='#07090f';for(const C of[skull,jaw])for(let y=0;y<C.h;y++){let a=-1;for(let x=0;x<=C.w;x++){const on=x<C.w&&C.m[y*C.w+x];if(on&&a<0)a=x;else if(!on&&a>=0){g.fillRect(Math.round(X+(a-C.ox)*k),Math.round(Y+(y-C.oy)*k),Math.ceil((x-a)*k),Math.ceil(k));a=-1}}}return c};
 return{draw,over,shape,build,dark}}
