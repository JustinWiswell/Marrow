// Plays level 1 by itself. Loaded into the page by run.py.
(()=>{const m=marrow,{G,P,boss,foes,items,cols,input}=m;window.log=[];window.shop=true;window.deaths=0;
window.bot=(secs)=>{const dt=1/30;for(let k=0;k<secs*30;k++){if(G.mode==='win')return 'win';let tx=241,ty=3,want=false;
 if(P.dead>0&&P.dead<.05&&!window.wd){deaths++;wd=1;log.push('died '+P.x.toFixed(0)+' boss '+boss.hp.toFixed(0)+' '+boss.st)}if(!P.dead)window.wd=0;
 if(shop)for(const[s,n]of[['teeth',1],['tail',1],['fins',1],['horn',1],['tail',2],['body',1],['dorsal',1],['teeth',2],['teeth',3]])if(!G.own[s][n]&&G.mode==='play'&&!P.dead){m.openMenu();const had=G.meat;m.buy(s,n);m.shut();if(G.meat<had)log.push('t'+G.secs.toFixed(0)+' x'+P.x.toFixed(0)+' '+s+n);else break}
 if(boss.on&&boss.hp>0){if(boss.st==='stuck'){tx=boss.x-boss.f*3;ty=boss.y+(Math.abs(P.x-tx)>1.5?(boss.y>3.5?-2.4:2.4):0);const d=Math.hypot(P.x-(boss.x-boss.f*2.5),P.y-boss.y);want=d<1.9;if(want)tx=boss.x-boss.f*2.3}
   else if(boss.st==='charge'){tx=P.x;ty=P.y>=boss.y?boss.y+3.2:boss.y-3.2;if(ty>6.4)ty=boss.y-3.2;if(ty<.5)ty=boss.y+3.2}
   else{const c=cols.filter(c=>!c.dead).sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x))[0];tx=c?c.x+(P.x>boss.x?3:-3):(boss.x>249?238:260);ty=3.2}}
 else{let b=null,bd=5;for(const e of foes)if(!e.dead&&e.k!=='hunter'&&e.k!=='jelly'&&e.x>P.x-3){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e}}
  if(b){tx=b.x;ty=b.y;want=bd<1.4;if(b.st==='wind'){tx=P.x;ty=P.y+2}}let md=6;for(const i of items){const d=Math.hypot(i.x-P.x,i.y-P.y);if(i.id!=='pit'&&d<md){md=d;tx=i.x;ty=i.y;want=false}}
  if(P.x>112&&P.x<122&&!b)ty=2.5}
 const l=Math.hypot(tx-P.x,ty-P.y);input.x=l>.15?(tx-P.x)/l:0;input.y=l>.15?(ty-P.y)/l:0;if(want&&P.cd<=0)m.press();else m.release();m.step(dt)}return 'x'+P.x.toFixed(0)+' hp'+P.hp.toFixed(0)+' boss '+boss.hp.toFixed(0)+' '+boss.st}})
