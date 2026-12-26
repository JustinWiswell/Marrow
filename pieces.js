// Puts sculpted pieces on the screen: turned, stretched, and lit one pixel at a time by whatever is glowing nearby.
import {ramp} from './sculpt.js';
const hyp=Math.hypot,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const RAMPS={
 rock:ramp(['#050406','#0f0a0b','#1d1312','#33201a','#523425','#7a5036','#a8774f','#d8a878','#ffe2b8']),
 flesh:ramp(['#060306','#14080b','#2a0f12','#4c1a1a','#782c26','#a84a38','#d47a58','#f2b08a','#ffe6cc']),
 bone:ramp(['#060507','#1a1618','#38302e','#605448','#8e806a','#bcae90','#e2d8b8','#fbf4dc','#ffffff']),
 cold:ramp(['#04040a','#081119','#0c222d','#113a49','#1b5d72','#2f8ba3','#66bccf','#b2e8f0','#f0feff']),
 fire:ramp(['#1a0806','#3a0f08','#6e1c0a','#a8300c','#dc5412','#ff8a24','#ffb84a','#ffe08a','#fff6d0'])};
const INK=0xff080506;
export const unpack=P=>Object.fromEntries(Object.entries(P).map(([k,[w,h,ox,oy,s]])=>{const b=atob(s),n=w*h,m=new Uint8Array(n),nx=new Float32Array(n),ny=new Float32Array(n),nz=new Float32Array(n).fill(1),a=new Float32Array(n);let i=0;for(let p=0;p<b.length;){const c=b.charCodeAt(p),l=b.charCodeAt(p+1);p+=2;if(!c){i+=l;continue}for(let j=0;j<l;j++,p+=2,i++){const v=b.charCodeAt(p)<<8|b.charCodeAt(p+1),x=((v>>10&63)*4+2-128)/127,y=((v>>5&31)*8+4-128)/127;m[i]=c;nx[i]=x;ny[i]=y;nz[i]=Math.sqrt(Math.max(0,1-x*x-y*y));a[i]=((v&31)*8+4)/255}}
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const q=y*w+x;if(!m[q]&&[q-1,q+1,q-w,q+w].some(j=>m[j]&&m[j]<10))m[q]=10}return[k,{w,h,ox,oy,m,nx,ny,nz,a}]}));
export function makeStage(bay){let W=0,H=0,cv=null,g=null,im=null,px=null,low=null;
 return{get canvas(){return cv},get low(){return low},
  // low[x]: the first row that is hidden behind the ground
  begin(w,h,ground){if(w!==W||h!==H){W=w;H=h;cv=document.createElement('canvas');cv.width=W;cv.height=H;g=cv.getContext('2d');im=g.createImageData(W,H);px=new Uint32Array(im.data.buffer);low=new Int32Array(W)}px.fill(0);for(let x=0;x<W;x++)low[x]=Math.min(H,ground(x))},
  end(){g.putImageData(im,0,0);return cv},
  // turned by the angle whose cosine and sine are c and d. kx, ky: stretch along and across (a negative ky turns it over). lights: [{x,y,z,R,I,cold}]. heat: how brightly its cracks burn. flat: one colour, no light
  put(A,X,Y,c,d,kx,ky,{lights=[],heat=0,flat=null,t=0,amb=0,white=0}={}){const x0=-A.ox*kx,x1=(A.w-A.ox)*kx,yp=-A.oy*ky,yq=(A.h-A.oy)*ky,y0=Math.min(yp,yq),y1=Math.max(yp,yq),sg=ky<0?-1:1,xs=[x0*c-y0*d,x1*c-y0*d,x0*c-y1*d,x1*c-y1*d],ys=[x0*d+y0*c,x1*d+y0*c,x0*d+y1*c,x1*d+y1*c],ya=Math.max(0,Math.ceil(Y+Math.min(...ys))),yb=Math.min(H-1,Math.floor(Y+Math.max(...ys))),xa=X+Math.min(...xs),xb=X+Math.max(...xs),m=A.m,NL=lights.length;
   for(let y=ya;y<=yb;y++){const v=y-Y;let a=xa,b=xb;const cut=(p,q,lo,hi)=>{if(Math.abs(p)<1e-4){if(q<lo||q>hi)b=-1;return}let u=(lo-q)/p,w=(hi-q)/p;if(u>w)[u,w]=[w,u];if(X+u>a)a=X+u;if(X+w<b)b=X+w};cut(c,v*d,x0,x1);cut(-d,v*c,y0,y1);const i0=Math.max(0,Math.ceil(a)),i1=Math.min(W-1,Math.floor(b));
    for(let x=i0;x<=i1;x++){if(y>=low[x])continue;const u=x-X,sx=(u*c+v*d)/kx+A.ox|0,sy=(-u*d+v*c)/ky+A.oy|0;if(sx<0||sy<0||sx>=A.w||sy>=A.h)continue;const i=sy*A.w+sx,q=m[i];if(!q)continue;if(flat!==null){if(q!==10)px[y*W+x]=q===7&&heat>.3?RAMPS.fire[4]:flat;continue}if(q===10){px[y*W+x]=INK;continue}const B=bay(x,y)-.5;
     if(q===7){const l=heat*(5.2+1.3*Math.sin(t*2.6+sx*.06+sy*.045)+1.1*Math.sin(t*1.3-sy*.11));if(l>.6){px[y*W+x]=RAMPS.fire[clamp(Math.floor(l+B*.9),0,8)];continue}}
     const ay=A.ny[i]*sg,nx=A.nx[i]*c-ay*d,ny=A.nx[i]*d+ay*c,nz=A.nz[i],al=A.a[i];let warm=amb*al*(.55-.5*ny-.25*nx+.25*nz),cold=0;
     for(let j=0;j<NL;j++){const L=lights[j],vx=L.x-x,vy=L.y-y,D=Math.sqrt(vx*vx+vy*vy);if(D>=L.R)continue;const e=1/Math.sqrt(D*D+L.z*L.z),k=(nx*vx+ny*vy+nz*L.z)*e;if(k<=0)continue;const f=1-D/L.R,r=2*k*nz-L.z*e,s=(al*k*1.35+(q!==2&&r>.6?.45*((r-.6)*2.5)**3:0))*f*f*L.I;L.cold?cold+=s:warm+=s}
     const l=warm+cold+white,R=cold>warm*1.1?RAMPS.cold:q===4?RAMPS.bone:q===8||q===1?RAMPS.flesh:RAMPS.rock;px[y*W+x]=R[clamp(Math.floor(l*7.4+B*.95),0,8)]}}}}}
