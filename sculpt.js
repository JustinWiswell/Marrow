// Clay for things too big to build from fish parts. A shape is cut from an outline, puffed up, roughened, and then lit pixel by pixel from one moving light.
const hyp=Math.hypot,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const pack=h=>{const n=parseInt(h.slice(1),16);return(255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0};
export const ramp=l=>Uint32Array.from(l.map(pack));
export function makeSculpt({noise,bay}){
 // w,h: size. ox,oy: where 0,0 sits in it
 class Clay{constructor(w,h,ox,oy){Object.assign(this,{w,h,ox,oy});const n=w*h;this.m=new Uint8Array(n);this.z=new Float32Array(n);this.a=new Float32Array(n).fill(1);this.nx=new Float32Array(n);this.ny=new Float32Array(n);this.nz=new Float32Array(n).fill(1)}
  // a smooth closed outline through the points
  mask(p){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;const g=c.getContext('2d',{willReadFrequently:true});g.translate(this.ox,this.oy);g.beginPath();const n=p.length,at=i=>p[(i+n)%n];g.moveTo(...p[0]);for(let i=0;i<n;i++){const[a,b,c2,d]=[at(i-1),at(i),at(i+1),at(i+2)];g.bezierCurveTo(b[0]+(c2[0]-a[0])/6,b[1]+(c2[1]-a[1])/6,c2[0]-(d[0]-b[0])/6,c2[1]-(d[1]-b[1])/6,c2[0],c2[1])}g.fill();const q=g.getImageData(0,0,this.w,this.h).data,o=new Uint8Array(this.w*this.h);for(let i=0;i<o.length;i++)o[i]=q[i*4+3]>127?1:0;return o}
  dist(k){const{w,h}=this,d=new Float32Array(w*h);for(let i=0;i<d.length;i++)d[i]=k[i]?1e4:0;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(d[i])d[i]=Math.min(d[i],d[i-1]+1,d[i-w]+1,d[i-w-1]+1.41,d[i-w+1]+1.41)}for(let y=h-2;y>0;y--)for(let x=w-2;x>0;x--){const i=y*w+x;if(d[i])d[i]=Math.min(d[i],d[i+1]+1,d[i+w]+1,d[i+w+1]+1.41,d[i+w-1]+1.41)}return d}
  // add a swollen shape. r: how far in from the edge it keeps rising. f(x,y,d) returns [extra height, brightness, material]
  add(p,{r=60,top=r,mat=1,base=0,f}={}){const k=this.mask(p),d=this.dist(k),{w,h,ox,oy}=this;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!k[i])continue;const q=1-Math.min(1,d[i]/r);let z=base+top*Math.sqrt(1-q*q),a=1,m=mat;if(f){const o=f(x-ox,y-oy,d[i]);z+=o[0];a=o[1];m=o[2]??mat}this.z[i]=z;this.a[i]=a;this.m[i]=m}return this}
  // slopes, taken only between neighbours of the same body so edges stay crisp
  bake(s=1){const{w,h,z,m}=this;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!m[i])continue;const L=m[i-1]?z[i-1]:z[i]-3,R=m[i+1]?z[i+1]:z[i]-3,U=m[i-w]?z[i-w]:z[i]-3,D=m[i+w]?z[i+w]:z[i]-3,a=(L-R)*.5*s,b=(U-D)*.5*s,l=1/Math.sqrt(a*a+b*b+1);this.nx[i]=a*l;this.ny[i]=b*l;this.nz[i]=l}return this}
  put(x,y,mat,a,nx,ny){x=Math.round(x+this.ox);y=Math.round(y+this.oy);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;this.m[i]=mat;this.a[i]=a;this.nx[i]=nx;this.ny[i]=ny;this.nz[i]=Math.sqrt(Math.max(.05,1-nx*nx-ny*ny))}
  // one long curved tooth or spine, round in section, with an inked edge
  spike(x,y,ang,len,w,curve,mat,ink=6,under=false){for(const pass of[1,0]){let X=x,Y=y,A=ang;for(let s=0;s<len+pass*2;s+=.5){const t=Math.min(1,s/len),hw=w*(1-t)**.72+.35+(pass?1.1:0),c=Math.cos(A),d=Math.sin(A);for(let u=-hw;u<=hw;u+=.5){const px=X-d*u,py=Y+c*u;if(pass||under){const i=Math.round(py+this.oy)*this.w+Math.round(px+this.ox),q=this.m[i];if(under&&q&&q!==mat&&q!==ink)continue;if(pass&&q===mat)continue}const n=u/hw*.92;pass?this.put(px,py,ink,1,0,0):this.put(px,py,mat,.62+.5*t+(Math.abs(u)<.6?.12:0),-d*n,c*n)}X+=c*.5;Y+=d*.5;A+=curve/len*.5}}return this}
  sample(x,y){x=x+this.ox|0;y=y+this.oy|0;return x<0||y<0||x>=this.w||y>=this.h?-1:y*this.w+x}}
 // how bright one point is. L: {x,y,z,R,I}
 const shade=(c,i,x,y,L,wet=.5,nx=c.nx[i],ny=c.ny[i])=>{const vx=L.x-x,vy=L.y-y,d=Math.sqrt(vx*vx+vy*vy);if(d>=L.R)return 0;const l=1/Math.sqrt(d*d+L.z*L.z),nz=c.nz[i],k=(nx*vx+ny*vy+nz*L.z)*l;if(k<=0)return 0;const f=1-d/L.R,at=f*f*L.I,s=2*k*nz-L.z*l;return(c.a[i]*k+(s>.6?wet*((s-.6)*2.5)**4:0))*at};
 return{Clay,shade,bay,noise}}
