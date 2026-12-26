// sculpts one creature as a signed distance field and lights it. usage: g scene out.raw W H SS
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
typedef struct{float x,y,z;}V;
#define VV(a,b,c) ((V){(a),(b),(c)})
static inline V add(V a,V b){return VV(a.x+b.x,a.y+b.y,a.z+b.z);}static inline V sub(V a,V b){return VV(a.x-b.x,a.y-b.y,a.z-b.z);}static inline V mul(V a,float s){return VV(a.x*s,a.y*s,a.z*s);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline float len(V a){return sqrtf(dot(a,a));}static inline V nrm(V a){return mul(a,1.f/(len(a)+1e-9f));}
static inline V crs(V a,V b){return VV(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float cl(float v,float a,float b){return v<a?a:v>b?b:v;}static inline float mix(float a,float b,float t){return a+(b-a)*t;}static inline float ss(float a,float b,float x){float t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline float hsh(int x,int y,int z){unsigned n=x*374761393u+y*668265263u+z*2147483647u*3u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffffff)/16777215.f;}
static float ns(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float u=p.x-x,v=p.y-y,w=p.z-z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 float a=mix(mix(hsh(x,y,z),hsh(x+1,y,z),u),mix(hsh(x,y+1,z),hsh(x+1,y+1,z),u),v),b=mix(mix(hsh(x,y,z+1),hsh(x+1,y,z+1),u),mix(hsh(x,y+1,z+1),hsh(x+1,y+1,z+1),u),v);return mix(a,b,w);}
static float fbm(V p,int o){float s=0,a=.5;for(int i=0;i<o;i++){s+=a*(ns(p)-.5f);p=mul(p,2.03f);p.x+=7;a*=.5;}return s;}
// distance to the nearest of a set of scattered points, and to the second
static void vor(V p,float*d1,float*d2,float*id){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);*d1=*d2=9;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){int a=x+i,b=y+j,c=z+k;V q=VV(a+.15f+.7f*hsh(a,b,c),b+.15f+.7f*hsh(a+31,b,c),c+.15f+.7f*hsh(a,b+57,c));float d=len(sub(p,q));if(d<*d1){*d2=*d1;*d1=d;*id=hsh(a+5,b+9,c+2);}else if(d<*d2)*d2=d;}}
static inline float smn(float a,float b,float k){float h=fmaxf(k-fabsf(a-b),0)/k;return fminf(a,b)-h*h*k*.25f;}static inline float smx(float a,float b,float k){return -smn(-a,-b,k);}
static inline float cone(V p,V a,V b,float r0,float r1){V pa=sub(p,a),ba=sub(b,a);float h=cl(dot(pa,ba)/dot(ba,ba),0,1);return len(sub(pa,mul(ba,h)))-mix(r0,r1,h);}
static inline float ell(V p,V c,V r){V q=sub(p,c);V a=VV(q.x/r.x,q.y/r.y,q.z/r.z),b=VV(a.x/r.x,a.y/r.y,a.z/r.z);float k=len(a);return k*(k-1)/(len(b)+1e-6f);}
static inline V ry(V p,float a){float c=cosf(a),s=sinf(a);return VV(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}static inline V rz(V p,float a){float c=cosf(a),s=sinf(a);return VV(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}static inline V rx(V p,float a){float c=cosf(a),s=sinf(a);return VV(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
static int SC;static _Thread_local int M;static _Thread_local float BD,TB;// material of the last map() call: 1 hide 2 rock 3 weed 4 tooth 5 eye 6 crystal 7 ember 8 flesh
#define TAKE(D,m) do{float q_=(D);if(q_<d){d=q_;M=m;}}while(0)
/* ---- a crab under the reef. x right, y up, z towards us. it faces us, turned a little to the left ---- */
static float claw(V p,float open){// palm at the origin, fingers along -x
 float d=ell(p,VV(.15,0,0),VV(1.05,.72,.55));d=smn(d,ell(p,VV(-.5,-.18,0),VV(.75,.46,.42)),.35);
 // fixed finger: a hooked, tapering arc
 V a[5]={{-.75,-.3,0},{-1.35,-.45,0},{-1.95,-.4,.02},{-2.4,-.16,.04},{-2.62,.12,.05}};float r[5]={.4,.33,.24,.15,.03};for(int i=0;i<4;i++)d=smn(d,cone(p,a[i],a[i+1],r[i],r[i+1]),.12);
 V q=sub(p,VV(-.55,.3,0));q=rz(q,open);V b[5]={{0,0,0},{-.55,.26,0},{-1.15,.3,.02},{-1.65,.1,.04},{-1.98,-.22,.05}};float s[5]={.36,.31,.24,.15,.03};float e=9;for(int i=0;i<4;i++)e=smn(e,cone(q,b[i],b[i+1],s[i],s[i+1]),.12);d=smn(d,e,.1);
 // blunt teeth along both cutting edges
 for(int i=0;i<6;i++){float t=i/6.f;V c=VV(-1.0-1.25*t,-.12-.05*t+.16*t*t,.02);d=smn(d,len(sub(p,c))-(.13-.08*t),.07);V c2=VV(-.45-1.1*t,.04+.02*t-.12*t*t,.02);d=smn(d,len(sub(q,c2))-(.12-.07*t),.07);}
 return d;}
static float crab(V p){float d=99;V o=p;p=ry(p,.42);
 // the shell, wide and flat, with a brow that overhangs the face
 float sh=ell(p,VV(0,.9,-1.1),VV(4.3,1.75,2.9));sh=smx(sh,-(p.y-.12f-.1f*cosf(p.x*1.1f)),.25);
 if(sh<1.2f){float a,b,i;V w=add(p,VV(.35f*fbm(mul(p,.9),2),.3f*fbm(add(mul(p,.9),VV(4,0,0)),2),0));vor(mul(w,.85),&a,&b,&i);float a2,b2,i2;vor(mul(w,2.3),&a2,&b2,&i2);float up=ss(.15,1.1,p.y);float rk=-up*(.55f*sqrtf(fmaxf(0,1-a*a*1.25f))*(.45f+.75f*i)+.13f*sqrtf(fmaxf(0,1-a2*a2*1.4f)))+.12f*up*(b-a<.12f)-.12f*fbm(mul(p,5),3);sh+=rk;TAKE(sh*.62f,(up>.35f&&fbm(add(mul(p,1.1),VV(0,3,0)),2)+.25f*i>.1f)?3:up>.3f?2:1);}else TAKE(sh*.8f,1);
 // edge of the shell: a row of blunt horns
 for(int i=-6;i<=6;i++){if(abs(i)<3)continue;float t=i/6.f*1.35f;V c=VV(4.05f*sinf(t),.16f,-1.1f+2.75f*cosf(t));V n=VV(sinf(t),-.12f,cosf(t));float z=cone(p,c,add(c,mul(n,.42f-.05f*(i&1))),.24,.03);TAKE(z,1);}
 // the face under it
 float f=ell(p,VV(0,-.35,.35),VV(2.1,.95,1.15));f=smn(f,ell(p,VV(0,-.6,-1),VV(3,.95,1.8)),.5);f+=.04f*sinf(p.x*9)*ss(.4,-.6,p.y)-.05f*fbm(mul(p,4),3);TAKE(f*.85f,1);
 V m=p;m.x=fabsf(m.x);// mouth: two tall doors, half open, with feelers over them
 V dr=sub(m,VV(.36,-.72,1.25));dr=ry(dr,.5);float g=fmaxf(ell(dr,VV(0,0,0),VV(.33,.78,.2)),-9);g+=.018f*sinf(dr.y*22);TAKE(g*.8f,1);
 V d2=sub(m,VV(.82,-.62,1.12));d2=rz(ry(d2,.7),-.25);TAKE(ell(d2,VV(0,0,0),VV(.24,.62,.17))*.8f,1);
 TAKE(ell(m,VV(0,-.7,1.12),VV(.3,.55,.22)),8);
 {V c=sub(p,VV(0,-.72,1.5));for(int i=0;i<5;i++){V u=rz(c,(i-2)*.42f);float h=.6f-.09f*abs(i-2);V q=VV(fabsf(u.x),fabsf(u.y+0)-0,fabsf(u.z));float x=fmaxf(q.x*.8f+q.z*.6f-.065f*ss(h,h*.5f,fabsf(u.y)),fabsf(u.y)-h);TAKE(x*.8f,6);}}
 // eyes: small and far back in deep sockets, on short thick stalks
 float st=cone(m,VV(.95,-.1,.95),VV(1.2,.0,1.95),.26,.24);st=smx(st,-(len(sub(m,VV(1.22,-.02,2.12)))-.2f),.06);TAKE(st,1);TAKE(len(sub(m,VV(1.21,-.02,2.06)))-.2f,5);{V e=sub(m,VV(1.21,-.02,2.05));float l=fmaxf(len(e)-.245f,-(e.y-.035f-.55f*e.x));TAKE(l*.9f,1);l=fmaxf(len(e)-.235f,e.y+.12f);TAKE(l*.9f,1);}
 for(int i=0;i<2;i++){V a=VV(.5,-.3,1.4),b=VV(.8f+.3f*i,-.45f-.45f*i,2.3),c=VV(1.7f+.5f*i,-1.3f-.4f*i,2.9);TAKE(cone(m,a,b,.07,.035),1);TAKE(cone(m,b,c,.035,.012),1);}
 // walking legs
 for(int i=0;i<4;i++){float z=.1f-.95f*i;V a=VV(2.4,-.35,z),b=VV(3.9f+.1f*i,.65f-.1f*i,z+.5f-.35f*i),c=VV(5.1f+.05f*i,-.7,z+.7f-.5f*i),e=VV(5.35,-2.9,z+.8f-.55f*i);V q=m;if(p.x<0){b.y-=.15f;c.x+=.15f;}float l=cone(q,a,b,.42,.34);l=smn(l,cone(q,b,c,.36,.25),.12);l=smn(l,cone(q,c,e,.27,.03),.1);l+=.03f*fbm(mul(p,7),2)-.03f*fmaxf(0,sinf(p.y*7+p.x*5));TAKE(l*.85f,1);}
 // the near claw comes right out at us. the far one is held back
 {V s0=VV(-2.0,-.6,.7),s1=VV(-3.3,-1.15,2.0),s2=VV(-3.0,-.55,3.35);float l=cone(p,s0,s1,.42,.5);l=smn(l,cone(p,s1,s2,.46,.36),.2);V q=sub(p,VV(-3.1,-.05,3.85));q=ry(q,-.35);q=rz(q,-.18);q=rx(q,.25);float c=claw(mul(q,1/1.22f),.42)*1.22f;l=smn(l,c,.22);float a,b,i;if(l<.4f){vor(mul(p,5.2),&a,&b,&i);l-=.045f*ss(.42,.1,a)*(i>.4f)+.05f*fbm(mul(p,6),3);}TAKE(l*.8f,1);}
 {V s0=VV(2.0,-.6,.6),s1=VV(3.5,-1.2,1.5),s2=VV(3.1,-1.75,2.6);float l=cone(p,s0,s1,.4,.46);l=smn(l,cone(p,s1,s2,.44,.34),.2);V q=sub(p,VV(2.75,-1.95,2.95));q=ry(q,.45);q=rz(q,.3);float c=claw(mul(q,1/.86f),.3)*.86f;l=smn(l,c,.2);float a,b,i;if(l<.4f){vor(mul(p,5.2),&a,&b,&i);l-=.04f*ss(.42,.1,a)*(i>.4f)+.05f*fbm(mul(p,6),3);}TAKE(l*.8f,1);}
 return d;}
/* ---- a sea spider as tall as the forest ---- */
static float limb(V p,V*a,float*r,int n,float sp){// jointed, banded, bristled
 float d=99,acc=0;for(int i=0;i<n;i++){V u=sub(a[i+1],a[i]);float L=len(u);V T=mul(u,1/L);V pa=sub(p,a[i]);float s=dot(pa,T),h=cl(s/L,0,1);
  float w=mix(r[i],r[i+1],h)*(.78f+.3f*powf(fabsf(2*h-1),5));float q=len(sub(pa,mul(u,h)))-w;if(q<d)TB=acc+s;d=smn(d,q,.07);
  if(sp>0&&q<.6f){V sd=nrm(crs(T,VV(.3,.2,1)));for(int e=-1;e<2;e+=2){float k=s/sp,kn=floorf(k)+.5f;if(kn*sp>0&&kn*sp<L){V b=add(a[i],mul(T,kn*sp));V o=nrm(add(mul(sd,e),mul(T,.55)));float w2=mix(r[i],r[i+1],kn*sp/L);d=fminf(d,cone(p,add(b,mul(o,w2*.6f)),add(b,mul(o,w2+.17f)),.035,.006));}}}
  acc+=L;}return d;}
static float spider(V p){float d=99;BD=0;V o=VV(1.3,2.05,-.2);V q=sub(p,o);q=ry(q,.5);q=rx(q,-.12);V m=q;m.x=fabsf(m.x);float sd=q.x<0?-1:1;
 // a low, plated body slung between the legs, head down
 float b=ell(m,VV(0,.1,-.9),VV(1.25,.72,1.75));for(int i=0;i<4;i++){float z=.55f-.95f*i,k=1-.12f*i;b=smn(b,cone(m,VV(.5,.1,z),VV(1.6f*k,.42,z+.1f),.42f*k,.27f*k),.2);float pl=ell(m,VV(0,.42,z-.1f),VV(1.05f*k,.55f*k,.6));b=smn(b,pl,.07);b=smn(b,cone(m,VV(0,.8,z-.2f),VV(0,1.25f*k,z-.55f),.2,.02),.12);}
 b=smn(b,ell(m,VV(0,-.12,1.15),VV(.78,.5,.8)),.18);b=smn(b,cone(m,VV(.2,.22,1.25),VV(.62,.42,1.5),.26,.1),.12);
 b+=.085f*fbm(mul(p,3.1),4)+.03f*sinf(q.z*13)*ss(.1,.7,m.x);
 {float ex[4]={.17,.42,.62,.3},ey[4]={.2,.13,-.02,-.04},ez[4]={1.86,1.72,1.48,1.86},er[4]={.08,.105,.066,.05};for(int i=0;i<4;i++){V c=VV(ex[i],ey[i],ez[i]);b=smx(b,-(len(sub(m,add(c,VV(0,-.01,.04))))-er[i]*1.12f),.04);TAKE(len(sub(m,c))-er[i],5);}}
 TAKE(b*.78f,1);
 // fangs, folded under
 {float f=cone(m,VV(.3,-.38,1.5),VV(.38,-.85,1.95),.24,.17);f=smn(f,cone(m,VV(.38,-.85,1.95),VV(.16,-1.55,1.85),.15,.015),.1);TAKE(f*.85f,1);}
 {V e[5]={{.6,-.25,1.35},{1.25,.1,2.1},{1.3,-.75,2.75},{.95,-1.5,3.0},{.7,-1.95,3.05}};float g[5]={.17,.15,.12,.09,.02};float l=limb(m,e,g,4,.2);if(l*.8f<d)BD=TB;TAKE(l*.8f,9);}
 {V c=sub(q,VV(0,.75,-.75));for(int i=0;i<7;i++){V u=rx(rz(c,-(i-3)*.42f),((i%3)-1)*.45f-.1f);float h=1.35f-.17f*abs(i-3);float w=.13f*ss(h,h*.6f,u.y);float x=fmaxf(fabsf(u.x)*.8f+fabsf(u.z)*.62f-w,fmaxf(u.y-h,-u.y-.2f));TAKE(x*.72f,6);}}
 // legs. on the left they already stand on the far side of you
 for(int i=0;i<4;i++){float k=1-.12f*i,z=.65f-.95f*i,w=sd<0?(i==0?1.5f:i==1?3.1f:i==2?4.5f:6.0f):(i==0?1.1f:i==1?2.0f:i==2?3.0f:4.1f);float zz=sd<0?.62f*i:-.8f*i;V j=VV(1.6f*k,.42f,z);float up=2.5f+.35f*((i+(sd>0))&1);
  V a[6]={j,VV(1.75f+.3f*w,1.35f,z+.3f+zz*.3f),VV(1.6f+.72f*w,up,z+.8f+zz),VV(1.75f+1.02f*w,.2f-.35f*(i&1),z+1.3f+zz*1.2f),VV(1.7f+1.14f*w,-2.4,z+1.4f+zz*1.3f),VV(1.75f+1.2f*w,-5.2,z+1.45f+zz*1.35f)};float r[6]={.27f*k,.25,.24,.2,.13,.05};float l=limb(m,a,r,5,.36);l+=.02f*fbm(mul(p,7),2);if(l*.8f<d)BD=TB;TAKE(l*.8f,9);}
 return d;}
/* ---- one of the chimneys is hollow for a reason ---- */
static float worm(V p){float d=99;
 V c[7]={{4.7,-4,-1.4},{4.6,-2.0,-1.3},{4.35,-.2,-1.0},{3.75,1.35,-.5},{2.75,2.0,-.35},{1.5,1.75,.35},{.45,1.2,1.65}};float r[7]={1.5,1.25,1.1,1.05,1.2,1.36,1.55};
 float t=99,al=0,acc=0;for(int i=0;i<6;i++){V ba=sub(c[i+1],c[i]),pa=sub(p,c[i]);float h=cl(dot(pa,ba)/dot(ba,ba),0,1),q=len(sub(pa,mul(ba,h)))-mix(r[i],r[i+1],h);if(q<t)al=acc+h*len(ba);acc+=len(ba);t=smn(t,q,.35);}
 if(t<1.1f){// stacked like the other chimneys: swollen rings of slag, with fire in the joints
  float w=al*1.05f+.35f*fbm(mul(p,.8),2),k=w-floorf(w),rg=sinf(k*3.14159f);float a,b,i;vor(mul(p,1.25),&a,&b,&i);float e=ss(9.6,8.6,al);{float a2,b2,i2;vor(mul(p,3.4),&a2,&b2,&i2);float fd=1-.8f*ss(7.6,9.3,al);t-=.2f*powf(rg,.6f)+fd*(.5f*(.45f+.7f*i))*sqrtf(fmaxf(0,1-a*a*1.5f))+.1f*sqrtf(fmaxf(0,1-a2*a2*1.6f))+.13f*fbm(mul(p,4),4)-.12f;if(b-a<.07f)t+=.06f;}M=1;TAKE(t*.6f,(b-a<.085f)&&fbm(add(mul(p,.9),VV(9,0,0)),2)>.02f?7:2);}else TAKE(t*.75f,2);
 // the mouth. axis runs from the last bend out through the lips
 V ax=nrm(sub(c[6],c[5])),mo=add(c[6],mul(ax,.35));V up=nrm(crs(crs(ax,VV(0,1,0)),ax)),sd=crs(ax,up);V q=sub(p,mo);float z=dot(q,ax),u=dot(q,up),v=dot(q,sd),R=sqrtf(u*u+v*v),A=atan2f(v,u);
 // four hooked lips folded back like petals
 {for(int j=0;j<2;j++){float n=j?8:11,w=6.28318f/n,k=A/w+.5f*j,kn=floorf(k);k=(k-kn-.5f)*w;float hh=hsh((int)kn,j,1),g=hsh((int)kn,j,5);V m=VV(R*cosf(k),R*sinf(k),z);V b0=VV(1.42f+.1f*j,.08f*(g-.5f),-.55),b1=VV(2.0f+.7f*hh-.3f*j,.3f*(g-.5f),.45f+.65f*hh);float l=cone(m,b0,b1,.38,.02);float a1,a2,a3;vor(mul(p,2.6),&a1,&a2,&a3);l-=.1f*(1-a1)+.1f*fbm(mul(p,5),3)-.03f;d=smn(d,l*.62f,.08);if(l*.62f<=d+.012f)M=2;}}
 // hollow it out
 float hole=R-(1.2f-.42f*ss(.1,-1.9,z))-.05f*sinf(z*11+.4f*sinf(A*3))-.04f*fbm(mul(p,5),3);hole=fmaxf(hole,fmaxf(-z-3.0f,z-1.8f));if(-hole>d){d=-hole*.8f;M=8;}d=fmaxf(d,-hole*.8f);
 // rows of teeth going down
 for(int j=0;j<4;j++){float zz=.1f-.55f*j,n=15-2*j,f=A/(6.28318f/n)+.5f*(j&1);float k=(f-floorf(f)-.5f)*(6.28318f/n);float rr=1.17f-.1f*j;V m=VV(R*cosf(k),R*sinf(k),z-zz);rr-=.05f*j;float L=(.36f+.3f*hsh((int)floorf(f),j,3))*(1-.04f*j);TAKE(cone(m,VV(rr+.22f,0,-.12),VV(rr-L,0,.22),.12,.004)*.88f,4);}
 // something blue, a long way down
 {V m=VV(u,v,z+2.05f);for(int i=0;i<5;i++){V w=rz(m,i*1.2566f);w=ry(w,.4);float x=fmaxf(fabsf(w.x)*.8f+fabsf(w.y)*.62f-.1f*ss(.9,.3,w.z),fmaxf(w.z-.85f,-w.z));TAKE(x*.75f,6);}TAKE(fmaxf(fabsf(z+2.5f)-.12f,R-.75f),7);}
 return d;}
static float map(V p){M=0;return SC==0?crab(p):SC==1?spider(p):worm(p);}
static float ld(V p){int m=M;float d=map(p);M=m;return d;}
static V nor(V p){float e=.0035;V a=VV(1,-1,-1),b=VV(-1,-1,1),c=VV(-1,1,-1),f=VV(1,1,1);return nrm(add(add(mul(a,ld(add(p,mul(a,e)))),mul(b,ld(add(p,mul(b,e))))),add(mul(c,ld(add(p,mul(c,e)))),mul(f,ld(add(p,mul(f,e)))))));}
static float shd(V o,V l,float mx,float k){float r=1,t=.06;for(int i=0;i<60&&t<mx;i++){float h=ld(add(o,mul(l,t)));if(h<.002f)return 0;r=fminf(r,k*h/t);t+=cl(h,.03,.4);}return cl(r,0,1);}
static float occ(V p,V n){float s=0,w=1;for(int i=1;i<6;i++){float h=.09f*i*i*.6f;s+=w*(h-ld(add(p,mul(n,h))));w*=.62f;}return cl(1-1.15f*s,0,1);}
static V alb(int m,V p){float n=fbm(mul(p,2.2),4),f=fbm(mul(p,9),3);switch(m){case 1:if(SC==1)return mul(VV(.20,.105,.13),1+n*1.6f+f*.8f);return mul(VV(.40,.135,.07),1+n*1.6f+f*.9f);case 2:return SC==2?mul(VV(.25,.17,.14),1+n*1.6f+f):mul(VV(.27,.2,.14),1+n*1.3f+f);case 3:return mul(VV(.17,.24,.06),1+n*1.4f+f);case 9:{float k=BD*3.1f;k-=floorf(k);float z=k<.13f?.25f:k<.5f?1.25f:.8f;return mul(VV(.27,.165,.20),z*(1+n*.8f+f*.5f));}case 4:return mul(VV(.86,.78,.62),1+f*.4f);case 5:return VV(.1,.08,.05);case 8:return SC==1?mul(VV(.62,.32,.3),1+n+f*.5f):mul(VV(.24,.055,.05),1+n*1.5f+f);default:return VV(.4,.8,.9);}}
int main(int c,char**v){SC=atoi(v[1]);int W=atoi(v[3]),H=atoi(v[4]),S=atoi(v[5]);float*o=calloc(W*H*S*S*6,4);
 V eye,at;float fov;if(SC==0){eye=VV(-3.4,-1.15,11.6);at=VV(-1.55,.12,0);fov=.355;}else if(SC==1){eye=VV(-2.2,-2.6,12.4);at=VV(-1.35,.35,0);fov=.345;}else{eye=VV(-5.6,-.5,10.6);at=VV(-.75,.2,0);fov=.385;}
 V f=nrm(sub(at,eye)),r=nrm(crs(f,VV(0,1,0))),u=crs(r,f);int w=W*S,h=H*S;
 V key=SC==0?nrm(VV(-.75,.85,.1)):SC==1?nrm(VV(-.45,.8,-.42)):nrm(VV(-.5,.95,.1));V kc=SC==0?VV(1.2,1.2,.78):SC==1?VV(1.75,1.45,1.3):VV(1.0,.6,.38);V sky=SC==0?VV(.03,.07,.075):SC==1?VV(.05,.05,.075):VV(.05,.032,.032);
 V gp=SC==0?ry(VV(0,-.75,1.75),-.42):SC==1?VV(1.2,3.3,-.6):VV(1.5,2.0,1.0);V gc=SC==2?VV(1.9,.62,.16):VV(.16,.62,.8);float gi=SC==0?1.1f:SC==1?.9f:0;
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){float X=(2*(x+.5f)/w-1)*fov*W/H,Y=(1-2*(y+.5f)/h)*fov;V d=nrm(add(f,add(mul(r,X),mul(u,Y)))),p;float t=6,q=1;int hit=0;for(int i=0;i<190&&t<24;i++){p=add(eye,mul(d,t));q=map(p);if(q<.0012f*t*.25f){hit=1;break;}t+=q*.9f;}
  float*k=o+(y*w+x)*6;if(!hit)continue;map(p);int m=M;float bd=BD;V n=nor(p);BD=bd;V a=alb(m,p);float ao=occ(p,n),kd=fmaxf(0,dot(n,key)),sh=kd>0?shd(add(p,mul(n,.02)),key,7,9):0;V hv=nrm(sub(key,d));float gl=m==4?.6f:m==8?.5f:m==1||m==9?.2f:.05f,sp=powf(fmaxf(0,dot(n,hv)),m==4?40:22)*gl*sh,rim=powf(1-fmaxf(0,-dot(n,d)),3.2f);
  V L=add(mul(kc,kd*sh*1.25f+(SC==2?.13f:.05f)*fmaxf(0,dot(n,nrm(VV(-.9,.15,.35))))*(.3f+.7f*ao)),mul(sky,ao*(1.1f+.9f*n.y)));V g=sub(gp,p);float gd=len(g);g=mul(g,1/gd);if(gi>0)L=add(L,mul(gc,gi*fmaxf(0,dot(n,g)*.8f+.2f)*ao/(.35f+gd*gd*.8f)));
  if(SC==2){V ax=nrm(VV(-.95,-.6,.55)),mo=VV(.2,1.25,1.8);float dp=dot(sub(p,mo),ax);V s0=add(mo,mul(ax,-1.9f));V e=sub(s0,p);float ed=len(e);L=add(L,mul(gc,1.5f*fmaxf(0,dot(n,mul(e,1/ed))*.75f+.25f)*(.35f+.65f*ao)/(.5f+ed*ed*.45f)*ss(3.4,.2,fabsf(dp+.6f)*1.0f)));L=add(L,mul(gc,.16f*ao*fmaxf(0,-n.y)*ss(-.5,-3.5,p.y)));}
  if(m==4){float in=.1f;if(SC==2){float dp=dot(sub(p,VV(.45,1.2,1.65)),nrm(VV(-1.05,-.55,1.3)));in=(.03f+.5f*powf(fmaxf(0,dot(n,nrm(VV(-.7,.75,.35)))),1.3f))*(.25f+.75f*ao)*(.25f+.75f*ss(-1.3,.45,dp));}L=add(L,VV(in*1.5f,in*1.15f,in*.9f));}if(SC==2&&m==2)L=add(L,mul(gc,ao*(.03f+.15f*ss(-.4,-2.6,p.y))*fmaxf(0,.45f-.7f*n.y+.35f*n.x)));V C=VV(a.x*L.x+sp*kc.x,a.y*L.y+sp*kc.y,a.z*L.z+sp*kc.z);C=add(C,mul(sky,rim*ao*(SC==1?1.8f:1.f)));
  if(m==6){float z=.55f+.6f*fmaxf(0,dot(n,nrm(VV(-.6,.6,.6))));C=VV(.22*z+.55*powf(z,6)*.5,.78*z+.1,.95*z+.12);}if(m==7){float z=.7f+fbm(mul(p,5),2)*1.4f;C=VV(1.3*z,.5*z*z,.08);}if(m==5){V R=sub(d,mul(n,2*dot(d,n)));float hi=powf(fmaxf(0,dot(R,nrm(VV(-.4,.7,.6)))),24);V e=SC==0?VV(.85,.48,.08):VV(.75,.85,.5);float fc=fmaxf(0,-dot(n,d));C=add(mul(e,SC==1?.75f+.7f*fc:fc>.93f?.02f:.5f+.6f*fc),VV(hi,hi,hi*.9f));}
  k[0]=C.x;k[1]=C.y;k[2]=C.z;k[3]=1;k[4]=t;k[5]=m;}
 FILE*F=fopen(v[2],"wb");fwrite(o,4,(size_t)w*h*6,F);fclose(F);return 0;}
