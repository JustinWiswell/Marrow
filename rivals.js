// The six creatures that reached a crystal before you did. Each wears the best of the part its area wakes, built from the same parts you grow.
import {STARTERS,starter,shards} from './models.js';
import {look} from './evolve.js';
const base=STARTERS.find(s=>s.id==='ember'),round=STARTERS.find(s=>s.id==='button');
const kind=(from,back,side,belly,dark,iris)=>({...from,older:null,cool:0,cols:[back,side,belly],dark,eye:{...from.eye,s:1.3,iris,lid:side,open:.75,glint:1.2},skin:{...from.skin,back,side,belly,mark:dark,line:dark,blush:null}});
// hp, s: size. wind: warning before a rush, v and len: its speed and length, n: rushes in a row, again: the warning between them, rest: how long it tires for
export const RIVALS={
 reef:{name:'Snapjaw',line:'Three bites, then he tires.',body:kind(base,'#5a2418','#9c4a2c','#dcb48c','#34120c','#e0a01e'),parts:{teeth:3},hp:24,s:.98,hit:5,wind:.75,v:11.5,len:.42,n:3,again:.36,rest:2.2},
 lily:{name:'Whiptail',line:'Fast, and that tail stings. Stay off it.',body:kind(base,'#50305a','#83527e','#dcbcc4','#2b1830','#d2b47c'),parts:{teeth:2,tail:3},gem:[-.8,.2,[[0,0,.42,.075,-.25,0],[.13,.02,.3,.06,.1,.2],[-.13,-.02,.3,.055,-.6,-.2],[.05,.05,.2,.045,.3,.7],[-.04,-.05,.2,.045,-.3,-.7]]],hp:26,s:1,hit:6,wind:.7,v:17,len:.75,n:2,again:.5,rest:2,slap:1},
 vents:{name:'Cinderwing',line:'Those wings can throw you across the vents.',body:kind(base,'#34262a','#6e4838','#e08a4a','#1a1012','#f0701c'),parts:{teeth:2,fins:3},hp:28,s:.98,hit:6,wind:.9,v:12.5,len:.7,n:1,again:.5,rest:2.5,gust:1},
 caves:{name:'Boulderback',line:'Bone on top, soft underneath.',body:kind(round,'#5e4520','#9a7a38','#dcc890','#3a2810','#a8b04a'),parts:{teeth:2,body:2},gem:[-.05,.66,[[0,0,.62,.11,-.15,0],[.2,.05,.46,.09,.25,.25],[-.2,-.05,.44,.085,-.5,-.25],[.08,.16,.32,.07,.1,.8],[-.06,-.16,.32,.07,-.2,-.8]]],hp:26,s:1.02,hit:8,wind:1,v:10,len:.95,n:1,again:.5,rest:2.6,armour:1},
 drift:{name:'Old Banner',line:'He turns as fast as you do. Keep moving.',body:kind(base,'#1f4a48','#4f8580','#c8dcc0','#0f2a2c','#e8d080'),parts:{teeth:2,dorsal:1},hp:28,s:1,hit:6,wind:.55,v:10.5,len:1.15,n:1,again:.5,rest:2,home:3.2,circle:1},
 trench:{name:'Longlance',line:'Let him miss. The horn sticks fast.',body:kind(base,'#242048','#504a86','#b8b0d0','#100e24','#e05a5a'),parts:{teeth:2,horn:2},hp:32,s:1.04,hit:9,wind:1.05,v:19,len:2,n:1,again:.5,rest:1.2,lance:1}};
const made={};
// the giant at the bottom of the trench
export const GLOAM={name:'Gloam',hp:58,s:3.9,hit:10};
export const rival=id=>made[id]??=(()=>{const r=RIVALS[id],f=starter(r.body);for(const s of['teeth','horn','body','fins','dorsal','tail'])f.wear(s,look(s,r.parts[s]||0),true);if(r.gem){const[x,y,l]=r.gem;f.gem=shards(l);f.gem.position.set(x,y,0);f.gem.scale.setScalar(1.75);f.fish.add(f.gem)}return f})();
