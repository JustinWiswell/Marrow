// Plays the whole fish chapter by itself. Loaded into the page by run.py.
// bot(seconds) advances the area being played; route() is the order it visits the map.
(()=>{const m=marrow,{G,P,boss,mini,deep,giants,gem,foes,items,cols,input}=m;window.log=[];window.shop=true;window.deaths=0;let wd=0,stuck=0,lastX=0;
const WANT=[['teeth',1],['tail',1],['fins',1],['horn',1],['tail',2],['body',1],['dorsal',1],['teeth',2],['teeth',3]];
window.bot=secs=>{const dt=1/30;for(let k=0;k<secs*30;k++){if(G.mode==='win'||G.mode==='map')return G.mode;const A=m.area(),need=A.slot&&!G.cry[A.slot]&&gem.free&&gem.y<=0;let tx=A.boss?33:need?gem.x:deep.live&&G.best[A.id]?deep.lx:(giants.sky.live||giants.shell.live||giants.stilt.live||giants.flue.live)&&G.best[A.id]?A.zone[0]+12:A.len+3,ty=3,want=false;
 if(P.dead>0&&P.dead<.05&&!wd){deaths++;wd=1;log.push('died '+A.id+' x'+P.x.toFixed(0)+(mini.on?' '+mini.d.name+' '+mini.hp.toFixed(0):'')+(deep.on?' Gloam '+deep.hp.toFixed(0)+' '+deep.st:'')+(giants.sky.on?' Pall '+giants.sky.hp.toFixed(0):giants.shell.on?' Vault '+giants.shell.hp.toFixed(0):giants.flue.on?' Flue '+giants.flue.hp.toFixed(0)+' '+giants.flue.st:giants.stilt.on?' Stilts '+giants.stilt.hp.toFixed(0)+' '+giants.stilt.st:''))}if(!P.dead)wd=0;
 if(shop)for(const[s,n]of WANT)if(G.cry[s]&&!G.own[s][n]&&G.mode==='play'&&!P.dead){m.openMenu();const had=G.meat;m.buy(s,n);m.shut();if(G.meat<had)log.push('t'+G.secs.toFixed(0)+' '+A.id+' '+s+n)}
 if(boss.on&&boss.hp>0){if(boss.st==='stuck'){tx=boss.x-boss.f*3;ty=boss.y+(Math.abs(P.x-tx)>1.5?(boss.y>3.5?-2.4:2.4):0);want=Math.hypot(P.x-(boss.x-boss.f*2.5),P.y-boss.y)<1.9;if(want)tx=boss.x-boss.f*2.3}
   else if(boss.st==='charge'){tx=P.x;ty=P.y>=boss.y?boss.y+3.2:boss.y-3.2;if(ty>6.4)ty=boss.y-3.2;if(ty<.5)ty=boss.y+3.2}
   else{const c=cols.filter(c=>!c.dead).sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x))[0];tx=c?c.x+(P.x>boss.x?3:-3):(boss.x>41?30:52);ty=3.2}}
 else if(giants.sky.on&&giants.sky.st!=='dying'){const s=giants.sky,fl=m.floor(P.x),wave=s.strands.some(q=>q.low===-1&&(q.st==='warn'||q.st==='down'));tx=s.x;ty=fl+(wave?1:2.2);
   if(s.fed&&s.fed.d>.6){const[kx,ky]=giants.knotAt(s.fed);tx=kx+(P.x>kx?.8:-.8);ty=ky;want=Math.hypot(P.x-kx,P.y-ky)<1.9}
   // step out from under anything that is about to fall
   let push=0;for(const q of s.strands){const d=P.x-(s.x+q.u*9.3);if(q.low!==-1&&(q.st==='warn'||q.st==='down')&&Math.abs(d)<.85)push+=(d>0?1:-1)*(1-Math.abs(d))}if(push)tx=P.x+Math.sign(push)*2}
 else if(giants.flue.on&&giants.flue.st!=='dying'){const s=giants.flue,fl=m.floor(P.x),side=P.x<s.cx?-1:1;tx=s.cx+side*6;ty=fl+3.4;
   if(s.st==='whack'){const k=s.kids.filter(k=>k.st==='up').sort((a,b)=>Math.abs(giants.flues.kidHead(a)[0]-P.x)-Math.abs(giants.flues.kidHead(b)[0]-P.x))[0];if(k){const[x,y]=giants.flues.kidHead(k);tx=x+(P.x>x?1:-1);if((x-P.x)*P.f<0)tx=x;ty=y;want=Math.hypot(P.x-x,P.y-y)<2}else tx=s.cx+side*3.2}
   else if(s.st==='aim'){const a=s.aim||[1,0];tx=P.x-a[1]*3*side;ty=P.y+(P.y>fl+3?-3:3);if(s.t>.62){tx=s.cx+side*6;ty=fl+3}}
   else if(s.st==='slack'){const[x,y]=giants.flues.mouth();tx=x+s.dx*1.2;ty=y;if((x-P.x)*s.dx>0){tx=x+s.dx*2.5;ty=y+2.4}else want=Math.hypot(P.x-x,P.y-y)<2.1&&(x-P.x)*P.f>0;if(want||(x-P.x)*P.f<0&&Math.abs(P.x-x)<2)tx=x}}
 else if(giants.stilt.on&&giants.stilt.st!=='dying'){const s=giants.stilt,fl=m.floor(P.x),l=s.legs.find(l=>l.st==='stuck'&&!l.cut),r=s.legs.filter(l=>l.st==='raise'||l.st==='slam'),clear=q=>{const o=P.x>q?1:-1,x=q+o*3;return x<A.zone[0]+1.5||x>A.zone[1]-1.5?q-o*3:x};ty=fl+1.3;tx=P.x;
   if(s.st==='fall'){const[x,y]=giants.stilts.gemAt();tx=x+(P.x>x?.9:-.9);if((x-P.x)*P.f<0)tx=x;ty=y;want=Math.hypot(P.x-x,P.y-y)<2}
   else if(s.st==='black'||s.st==='plunge')tx=clear(s.x);else if(r.length)tx=clear(r[0].aim);
   else if(l){const[x,y]=giants.stilts.joint(l);tx=x+(P.x>x?.8:-.8);if((x-P.x)*P.f<0)tx=x;ty=y;want=Math.hypot(P.x-x,P.y-y)<1.8}}
 else if(giants.shell.on&&giants.shell.st!=='dying'){const s=giants.shell;let best=null,bd=99,flee=null;for(const a of s.arms){if(a.st==='peek'||a.st==='thrust'){flee=a;continue}if(a.cut)continue;for(let i=6;i<=17;i++){const[x,y]=giants.armPt(a,i/18*a.k),d=Math.hypot(x-P.x,y-P.y);if(d<bd){bd=d;best=[x,y]}}}
   if(flee&&flee.t<.75){const dx=P.x-flee.h.x,dy=P.y-flee.h.y,l=Math.hypot(dx,dy)||1,sg=(-dy*(s.cx-P.x)+dx*(s.cy-P.y))>0?1:-1;tx=P.x-dy/l*4*sg;ty=P.y+dx/l*4*sg}else if(best){[tx,ty]=best;want=bd<1.5}else{tx=s.cx;ty=s.cy}}
 else if(deep.on&&deep.st!=='dying'){const s=deep.st,safe=A.zone[0]+3;if(s==='tired'){tx=deep.lx-.9;ty=deep.ly-.1;want=Math.hypot(P.x-deep.lx,P.y-deep.ly)<1.9;if(deep.t<.5)tx=safe}else{tx=s==='loom'?safe+1:s==='coil'||s==='surge'||s==='dark'?A.zone[0]+1:safe;ty=s==='inhale'?m.floor(P.x)+.5:3}}
 else if(mini.on&&mini.st!=='dying'){const s=mini.st,tired=s==='rest',under=mini.d.armour?1.1:0,far=Math.hypot(P.x-mini.x,P.y-mini.y);
   if(tired){tx=(mini.x-P.x)*P.f>0?mini.x+(P.x>mini.x?.9:-.9):mini.x;ty=mini.y-under*.6;want=far<2.1&&(mini.x-P.x)*P.f>0}
   else if(s==='rush'||s==='wind'&&mini.t<.3){tx=P.x+(P.x>mini.x?1:-1)*.6;ty=P.y>=mini.y?P.y+3:P.y-3;if(ty>6.4&&P.y>5.6)ty=P.y-3;if(P.y<1.4)ty=P.y+3}
   else{tx=mini.x+(P.x>mini.x?6:-6);ty=3;if(tx<A.lair[0]+1.5||tx>A.lair[1]-1.5)tx=P.x}}
 else{let b=null,bd=4;for(const e of foes)if(!e.dead&&e.k!=='hunter'&&e.k!=='jelly'&&e.x>P.x-3){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e}}
  const close=need&&Math.abs(P.x-gem.x)<3.5;if(close){tx=gem.x-P.sc*1.5*P.f;ty=m.floor(gem.x)+1.1;want=Math.hypot(P.x-gem.x,P.y-ty)<1.9;if(Math.abs(P.x-gem.x)<.5)tx=P.x-P.f*.4}
  else if(b&&stuck<6){tx=b.x;ty=b.y;want=bd<1.4;if(b.st==='wind'){tx=P.x;ty=P.y+2}}
  if(!close){let md=6;for(const i of items){const d=Math.hypot(i.x-P.x,i.y-P.y);if(i.id!=='pit'&&d<md&&stuck<6){md=d;tx=i.x;ty=i.y;want=false}}
   for(const e of foes)if(e.k==='jelly'&&!e.dead&&Math.abs(e.x-P.x)<1.8&&Math.abs(e.y-P.y)<1.9)ty=P.y>e.y?e.y+2.4:e.y-2.6}
  if(A.pit&&P.x>A.pit[0]-1&&P.x<A.pit[1]+1&&!b)ty=2.6}
 // give up on anything that holds us in one place for long
 if(Math.abs(P.x-lastX)>3){lastX=P.x;stuck=0}else stuck+=dt;if(stuck>12)stuck=0;
 const l=Math.hypot(tx-P.x,ty-P.y);input.x=l>.15?(tx-P.x)/l:0;input.y=l>.15?(ty-P.y)/l:0;if(want&&P.cd<=0){m.release();m.press()}else m.release();m.step(dt)}return A2()};
const A2=()=>m.area().id+' x'+P.x.toFixed(0)+' hp'+P.hp.toFixed(0)+(boss.on?' boss '+boss.hp.toFixed(0):'')+(mini.on?' '+mini.st+' '+mini.hp.toFixed(0):'')+(deep.on?' gloam '+deep.st+' '+deep.hp.toFixed(0):'')+(giants.on()?' giant '+giants.sky.st+giants.shell.st+' '+giants.sky.hp.toFixed(0)+'/'+giants.shell.hp.toFixed(0):'')})
