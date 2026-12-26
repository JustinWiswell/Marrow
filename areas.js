// The seven places in the fish chapter. Each outer area holds one crystal, and each crystal wakes one branch of the evolution tree.
// The six outer sites sit on a perfect hexagon around the crater. That is deliberate, and it is the clue the map gives the player.
const clamp=v=>Math.min(1,Math.max(0,v)),smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)};
const swell=x=>.3*Math.sin(x*.35)+.25*Math.sin(x*.13+1),hill=(x,a,b,h,e=6)=>h*smooth(a,a+e,x)*(1-smooth(b-e,b,x));
// spawns: kind, then [x] for things on the bed or [x,y] for swimmers
const S=o=>Object.entries(o).flatMap(([k,l])=>l.map(([x,y])=>({k,x,y})));
export const WORD={teeth:'Jaw',tail:'Tail',fins:'Fin',body:'Body',dorsal:'Dorsal',horn:'Horn'};
export const NEED=4; // crystals that open the crater
// dark: brightness of the whole backdrop. len: length in world units. cry: where the crystal stands. tint: [colour, strength] for the water, the far hills and the near rocks.
export const AREAS=[
 {id:'reef',name:'Sunlit Reef',line:'Warm shallows, small prey. Home.',slot:'teeth',len:104,cry:46,nests:[5,62],map:['#17110f','#3a2c1c','#6a5a30','#97994a'],
  floor:x=>swell(x)+hill(x,20,37,.6)+hill(x,70,86,.9),currents:[{x0:76,x1:90,y0:3.6,y1:7,fx:3,fy:0}],
  spawn:S({shrimp:[[11,2.2],[14,3.4],[19,1.6],[24,4],[33,2.4],[39,4.6],[53,3.2],[67,4.4],[74,3],[82,2.4],[97,3]],crawler:[[17],[29],[42],[56],[72],[88]],rival:[[27,3.4],[37,3],[57,2.6],[70,4],[80,4.4]],gold:[[93,3.6]]})},
 {id:'lily',name:'Lily Forest',line:'Quick rivals race you through the stalks.',slot:'tail',len:112,cry:76,nests:[5,48],lush:1,tint:{water:['#6a4a5c',.55],far:['#4a3444',.6],mid:['#4a3440',.55]},map:['#1c1018','#46283a','#7d4a5c','#c08a8a'],
  floor:x=>swell(x)*1.4+hill(x,30,44,.8)+hill(x,82,98,.7),currents:[{x0:52,x1:68,y0:3.4,y1:6.4,fx:3.2,fy:0}],
  spawn:S({shrimp:[[10,2.6],[16,4],[22,2],[31,4.4],[40,3],[53,4.8],[60,2.4],[67,3.6],[84,3],[91,4.6],[100,2.6]],crawler:[[26],[58],[88]],rival:[[19,3],[28,4.4],[36,3],[44,4.6],[56,3.4],[64,2.6],[82,4],[90,2.8],[97,4.2]],gold:[[72,3.6]]})},
 {id:'vents',dark:0.85,name:'Black Vents',line:'Hot water shoves back. Hold on.',slot:'fins',len:110,cry:50,nests:[5,84],fire:1,pit:[64,74],secret:['pit',69,-5.3],tint:{water:['#7a3a20',.6],far:['#4a2418',.7],mid:['#3a1a12',.7]},map:['#140807','#40140c','#8a2d14','#f0701c'],
  floor:x=>swell(x)+hill(x,28,40,1),currents:[{x0:66.2,x1:71.8,y0:-7,y1:1.6,fx:0,fy:7.5},{x0:18,x1:34,y0:0,y1:3.6,fx:-2.6,fy:0},{x0:90,x1:104,y0:2.4,y1:6,fx:-2.8,fy:0}],
  spawn:S({shrimp:[[12,3],[20,4.8],[29,4.6],[37,3],[43,4.4],[57,3],[62,4.4],[78,3],[89,2],[97,4.6]],crawler:[[15],[26],[38],[56],[80],[94]],jelly:[[33,4.4],[60,3.4],[77,4]],rival:[[24,4.6],[58,4],[87,3.4]],elder:[[45]]})},
 {id:'caves',dark:0.72,name:'Shell Caverns',line:'Low roof, hard shells, no sky.',slot:'body',len:112,cry:82,nests:[5,52],cave:[12,102],secret:['ledge',60,4.3],tint:{water:['#203a5c',.7],far:['#1c2c44',.7],mid:['#1a2438',.7]},map:['#080a12','#1a2438','#36486a','#6c84a0'],
  floor:x=>swell(x)*.8+hill(x,64,76,-.5),currents:[{x0:56,x1:66,y0:2.8,y1:5.4,fx:3,fy:0}],
  spawn:S({shrimp:[[10,3],[20,2],[27,1.6],[36,2.4],[46,1.8],[61,2],[70,2.6],[88,2],[98,2.4]],crawler:[[16],[24],[32],[41],[58],[66],[72],[90],[96]],jelly:[[30,3.4],[38,3.2],[64,3.6],[92,3.4]],rival:[[44,2.8],[69,2.6]],elder:[[77]]})},
 {id:'drift',dark:0.78,name:'Jelly Drift',line:'Deep open water, full of slow stings.',slot:'dorsal',len:120,cry:88,nests:[5,56],tint:{water:['#1c6a64',.55],far:['#1a4a4a',.6],mid:['#143a3a',.6]},map:['#08161a','#12383c','#2c6a66','#86b3a0'],
  floor:x=>swell(x)-3.4*smooth(10,24,x)*(1-smooth(100,116,x))+hill(x,48,64,1.8),currents:[{x0:28,x1:44,y0:1,y1:4.4,fx:3.2,fy:0},{x0:68,x1:80,y0:-2,y1:1.4,fx:-2.6,fy:0}],
  spawn:S({shrimp:[[12,3],[22,1],[30,-1],[39,2],[50,3],[63,1.4],[73,3],[82,0],[95,2],[105,1]],jelly:[[20,3.6],[27,1.4],[33,3.8],[37,0],[43,4.4],[49,2],[62,4],[66,.6],[71,4.6],[75,1.8],[79,3.6],[93,3.8],[99,1.4],[104,3.6]],rival:[[25,-1],[46,1],[68,-1],[97,-.4]],gold:[[83,1]]})},
 {id:'trench',dark:0.6,name:"Hunter's Trench",line:'Something large lives at the bottom.',slot:'horn',len:114,cry:73,nests:[5,36],cave:[42,100],tint:{water:['#3a2a6a',.6],far:['#2a2048',.7],mid:['#201a38',.7]},map:['#07060f','#1c1838','#3a3068','#7a6ca0'],
  floor:x=>swell(x)*.8-4.2*smooth(42,56,x)*(1-smooth(84,98,x)),currents:[{x0:20,x1:32,y0:2.8,y1:6,fx:-2.4,fy:0}],
  spawn:S({shrimp:[[11,2.4],[18,4],[26,2],[40,3],[50,-1],[59,-2],[90,-1],[101,2.6]],crawler:[[22],[48],[60],[88],[104]],jelly:[[54,1],[92,1.4]],rival:[[16,3],[30,4],[44,1.6],[56,-1],[94,.4]],hunter:[[78,-1.2]]})},
 {id:'crater',dark:0.75,name:"Ironjaw's Crater",line:'The largest light came down here.',boss:1,len:58,nests:[5,17],tint:{water:['#4a3a7a',.45],far:['#2c2a4c',.6],mid:['#241f3c',.6]},map:['#0a0912','#1e1a30','#3c3458','#6a5f8c'],
  floor:x=>swell(x)*(1-smooth(20,26,x)),currents:[],spawn:S({shrimp:[[10,2.6],[13,3.6],[21,2.6]]})}];
// Every outer area ends in a lair: a nest, then flat ground held by a rival, with the crystal behind it or grown into it.
// hide 'wall': the crystal stands behind the far wall, which falls with the rival. hide 'body': the rival carries it, and drops it.
// Every area but the reef goes on past its rival, to a giant: Stilts in the forest, Flue in the vents, Gloam in the trench, Pall over the drift, Vault in the caverns. zone: the ground it holds.
// dens: [kind, where] for the big secret, then the kind of the small one by the way out. The key to a big one always comes from another area.
const DEN={reef:['rock',28,'clam'],lily:['thicket',24,'pipe'],vents:['pipe',13,'current'],caves:['clam',22,'spines'],drift:['current',37,'thicket'],trench:['spines',29,'rock']};
const HIDE={reef:'wall',lily:'body',vents:'wall',caves:'body',drift:'wall',trench:'lure'},GIANT={lily:'stilt',vents:'flue',trench:'deep',drift:'sky',caves:'shell'};
for(const a of AREAS)if(!a.boss){const f=a.floor,o=a.len,k=a.giant=GIANT[a.id],h=a.hide=k||HIDE[a.id];a.lair=[o+4,o+27];a.nests=[...a.nests,o-2];a.len=o+(k==='deep'?81:k==='sky'||k==='stilt'||k==='flue'?84:k==='shell'?91:h==='wall'?50:41);a.cry=k==='deep'?o+50:k==='flue'?o+66:k==='sky'||k==='stilt'?o+56:k==='shell'?o+63:h==='wall'?o+33:o+17;
 if(k){a.zone=k==='deep'?[o+41,o+67]:k==='sky'||k==='stilt'||k==='flue'?[o+42,o+70]:[o+42,o+67];a.nests.push(o+34)}a.vault=k==='shell';{const[q,x,p]=DEN[a.id];a.dens=[{id:a.id,kind:q,x,s:a.id==='caves'?.86:1,big:1},{id:a.id,kind:p,x:a.len-5.4,s:.74}]}
 const low=k==='deep'?1.7:k==='sky'?5:0,base=x=>f(x)*(1-smooth(o-3,o+3,x))-low*smooth(o+36,o+43,x)+(k==='shell'&&x>o+36?0:.12*Math.sin(x*.9)*smooth(o,o+3,x));
 a.floor=k==='shell'?x=>{const u=(x-o-54.5)/12.4,b=base(x);return u*u<1?Math.min(b,2.1-4.7*Math.sqrt(1-u*u)):b}:base}
// map places, in map pixels: the ring starts at the reef on the left and runs clockwise
export const MAP={w:860,h:440,x:430,y:226,r:112};
AREAS.forEach((a,i)=>{const t=Math.PI-i*Math.PI/3;a.mx=MAP.x+(a.boss?0:Math.cos(t)*MAP.r);a.my=MAP.y-(a.boss?0:Math.sin(t)*MAP.r)});
