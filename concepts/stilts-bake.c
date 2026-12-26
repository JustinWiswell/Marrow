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

/* ---- Stilts, in pieces that can move. every piece faces us, flat on, lit later by the game ---- */
static float stbody(V p){float d=99;BD=0;V q=rx(p,-.5);V m=q;m.x=fabsf(m.x);
 float b=ell(m,VV(0,.1,-.9),VV(1.2,.68,1.75));for(int i=0;i<4;i++){float z=.55f-.95f*i,k=1-.12f*i;b=smn(b,cone(m,VV(.5,.1,z),VV(1.62f*k,.34f+.06f*i,z+.1f),.44f*k,.3f*k),.2);float pl=ell(m,VV(0,.42,z-.1f),VV(1.06f*k,.55f*k,.6));pl=smx(pl,-(fabsf(m.x-.02f)-.018f),.05);b=smn(b,pl,.06);b=smn(b,cone(m,VV(.26,.82,z-.2f),VV(.42,1.5f*k,z-.75f),.17,.012),.1);b=smn(b,cone(m,VV(.78f*k,.6,z-.15f),VV(1.2f*k,1.12f*k,z-.6f),.15,.012),.1);}
 b=smn(b,ell(m,VV(0,-.12,1.15),VV(.82,.5,.8)),.16);b=smn(b,cone(m,VV(.2,.24,1.25),VV(.7,.46,1.5),.27,.08),.12);b=smn(b,cone(m,VV(.42,-.3,1.35),VV(.4,-.52,1.7),.27,.24),.1);
 b+=.10f*fbm(mul(p,3.1),5)+.028f*sinf(q.z*13)*ss(.1,.7,m.x);{float a,c,e;vor(mul(p,5.5),&a,&c,&e);b-=.032f*ss(.38,.1,a)*(e>.68f);}
 {float ex[4]={.17,.42,.64,.3},ey[4]={.2,.13,-.02,-.05},ez[4]={1.86,1.72,1.48,1.86},er[4]={.1,.13,.085,.065};for(int i=0;i<4;i++){V c=VV(ex[i],ey[i],ez[i]);b=smx(b,-(len(sub(m,add(c,VV(0,-.01,.05))))-er[i]*1.25f),.05);TAKE(len(sub(m,c))-er[i],5);}}
 TAKE(b*.75f,1);return d;}
static float stfang(V p){float d=99;BD=0;float f=cone(p,VV(0,0,0),VV(.1,-.42,.25),.23,.19);f=smn(f,cone(p,VV(.1,-.42,.25),VV(.08,-.95,.2),.17,.1),.1);f=smn(f,cone(p,VV(.08,-.95,.2),VV(-.1,-1.4,.05),.09,.008),.08);f+=.02f*fbm(mul(p,7),3)-.004f*sinf(p.y*24);TAKE(f*.8f,p.y<-.62f?4:1);return d;}
static float stleg(V p){float d=99;BD=0;float L=SC==12?4.2f:SC==13?4.0f:2.6f,r0=SC==12?.3f:SC==13?.24f:.15f,r1=SC==12?.27f:SC==13?.17f:.012f;V a[2]={{0,0,0},{L,0,0}};float s=cl(p.x/L,0,1),w=mix(r0,r1,s);
 float l=cone(p,a[0],a[1],r0*.82f,r1*.82f);if(SC<14){l=smn(l,ell(p,VV(L-.12f,0,0),VV(.5,r1*1.18f,r1*1.2f)),.2);l=smn(l,ell(p,VV(.25,0,0),VV(.7,r0*1.02f,r0*1.05f)),.2);}
 // bands like a lily stalk, a groove down the side, and bristles
 float k=p.x*2.6f;k-=floorf(k);l+=.022f*ss(.12,.0,fminf(k,1-k));l+=.05f*fbm(mul(p,VV(0,0,0).x+6),3);l+=.012f*ss(.07,0,fabsf(p.y-w*.3f));BD=p.x*2.6f/3.1f;
 float sp=SC==14?.2f:.31f;for(int e=-1;e<2;e+=2){float kk=p.x/sp+(e>0?.5f:0),kn=floorf(kk)+.5f-(e>0?.5f:0),x=kn*sp;if(x>.3f&&x<L-.35f){float ww=mix(r0,r1,x/L),h=(SC==14?.07f:.12f)+.13f*hsh((int)(kn*2),e,SC);l=fminf(l,cone(p,VV(x,e*ww*.6f,.05),VV(x+h*.9f,e*(ww+h),.1),.045,.004));}}
 TAKE(l*.75f,9);return d;}
static float map(V p){M=0;return SC==10?stbody(p):SC==11?stfang(p):stleg(p);}
static float ld(V p){int m=M;float d=map(p);M=m;return d;}
static V nor(V p){float e=.0035;V a=VV(1,-1,-1),b=VV(-1,-1,1),c=VV(-1,1,-1),f=VV(1,1,1);return nrm(add(add(mul(a,ld(add(p,mul(a,e)))),mul(b,ld(add(p,mul(b,e))))),add(mul(c,ld(add(p,mul(c,e)))),mul(f,ld(add(p,mul(f,e)))))));}
static float shd(V o,V l,float mx,float k){float r=1,t=.06;for(int i=0;i<60&&t<mx;i++){float h=ld(add(o,mul(l,t)));if(h<.002f)return 0;r=fminf(r,k*h/t);t+=cl(h,.03,.4);}return cl(r,0,1);}
static float occ(V p,V n){float s=0,w=1;for(int i=1;i<6;i++){float h=.09f*i*i*.6f;s+=w*(h-ld(add(p,mul(n,h))));w*=.62f;}return cl(1-1.15f*s,0,1);}
static V alb(int m,V p){float n=fbm(mul(p,2.2),4),f=fbm(mul(p,9),3);switch(m){case 1:if(SC>9)return mul(VV(.20,.105,.13),1+n*1.6f+f*.8f);return mul(VV(.40,.135,.07),1+n*1.6f+f*.9f);case 2:return SC==2?mul(VV(.25,.17,.14),1+n*1.6f+f):mul(VV(.27,.2,.14),1+n*1.3f+f);case 3:return mul(VV(.17,.24,.06),1+n*1.4f+f);case 9:{float k=BD*3.1f;k-=floorf(k);float z=k<.13f?.25f:k<.5f?1.25f:.8f;return mul(VV(.27,.165,.20),z*(1+n*.8f+f*.5f));}case 4:return mul(VV(.86,.78,.62),1+f*.4f);case 5:return VV(.1,.08,.05);case 8:return SC==1?mul(VV(.62,.32,.3),1+n+f*.5f):mul(VV(.24,.055,.05),1+n*1.5f+f);default:return VV(.4,.8,.9);}}
int main(int c,char**v){SC=atoi(v[1]);float x0=atof(v[3]),x1=atof(v[4]),y0=atof(v[5]),y1=atof(v[6]),S=atof(v[7]);int ss_=4,W=ceilf((x1-x0)*S),H=ceilf((y1-y0)*S);unsigned char*o=calloc(W*H*4,1);
 #pragma omp parallel for schedule(dynamic,2)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){float N=0,nx=0,ny=0,al=0;int mc[10]={0};for(int s=0;s<ss_*ss_;s++){float X=x0+(x+((s%ss_)+.5f)/ss_)/S,Y=y1-(y+((s/ss_)+.5f)/ss_)/S;V p=VV(X,Y,5),d=VV(0,0,-1);float t=0,q=1;int hit=0;for(int i=0;i<150&&t<11;i++){p.z=5-t;q=map(p);if(q<.0012f){hit=1;break;}t+=q*.9f;}if(!hit)continue;map(p);int m=M;float bd=BD;V n=nor(p);BD=bd;V a=alb(m,p);float ao=occ(p,n);N++;nx+=n.x;ny+=n.y;al+=(a.x*.4f+a.y*.45f+a.z*.15f)*(.25f+.75f*ao);mc[m]++;}
  if(N<ss_*ss_*.5f)continue;int b=1;for(int i=2;i<10;i++)if(mc[i]>mc[b])b=i;unsigned char*k=o+(y*W+x)*4;k[0]=cl(nx/N*127+128,1,255);k[1]=cl(-ny/N*127+128,1,255);k[2]=cl(al/N*(b==4?300:900),1,255);k[3]=b;}
 FILE*F=fopen(v[2],"wb");fwrite(o,4,W*H,F);fclose(F);printf("%d %d\n",W,H);return 0;}
