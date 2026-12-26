// The fish evolution tree: six branches. All balance lives here, shared by the game and the parts catalogue.
// Prices are set so that a normal run ends with about half of the tree. Parts that open dens (Armour jaws, Stub horn, Sail dorsal, Lobe fins, Bone plates, Eel tail) stay within reach.
// tier: growth stage needed (0 hatchling, 1 juvenile, 2 adult). req: the part in the same branch you must own first.
// col/lane: place in the tree. Every multiplier (speed, turn, taken, push, lunge, rest, slam) stacks across the parts you wear.
export const PARTS={
 teeth:{name:'Jaws',list:[{name:'Soft jaws',gives:'A small, harmless-looking bite.',dmg:3,cd:.42},
  {name:'Nipper jaws',look:5,meat:20,tier:0,col:0,lane:0,gives:'A firmer, quicker nip.',costs:'Slips off shells.',dmg:3.7,cd:.38,shell:.3},
  {name:'Shark jaws',look:1,meat:75,tier:1,col:1,lane:0,req:1,gives:'Fast double bite.',costs:'Barely dents shells.',dmg:2.3,cd:.4,twice:1,shell:.25},
  {name:'Armour jaws',look:2,meat:150,marrow:1,tier:2,col:2,lane:0,req:2,gives:'Shears through shells and armour.',costs:'Slower bite.',dmg:6.5,cd:.62,shell:1,crush:1},
  {name:'Lamprey ring',look:3,meat:240,marrow:3,tier:2,col:3,lane:0,req:3,gives:'Latches on, drains and heals.',costs:'Hurt more while latched.',dmg:3.5,cd:.5,latch:1}]},
 horn:{name:'Horn',list:[{name:'No horn'},
  {name:'Stub horn',meat:60,tier:1,col:1,lane:1,gives:'Lunges stab for 6 more.',costs:'Snaps after 3 hits. Regrows at a nest.',ram:6,uses:3},
  {name:'Spiral horn',meat:150,marrow:1,tier:2,col:2,lane:1,req:1,gives:'Lunges stab for 12 more.',costs:'Snaps after 3 hits. Regrows at a nest.',ram:12,uses:3},
  {name:'Lure',meat:130,marrow:1,tier:2,col:2,lane:2,req:1,gives:'Prey drifts closer. Rivals stay calm until bitten.',costs:'No stabbing.',lure:1},
  {name:'Sword bill',meat:240,marrow:3,tier:2,col:3,lane:1,req:2,gives:'Lunges stab for 8 more and never snaps.',costs:'Takes over from your jaws.',ram:8,sword:1,dmg:4.5,cd:.45}]},
 body:{name:'Body',list:[{name:'Slick skin',gives:'Smooth and quick.'},
  {name:'Scales',meat:70,tier:1,col:1,lane:3,gives:'Take 20% less damage.',costs:'A touch slower.',taken:.8,speed:.98},
  {name:'Bone plates',meat:160,marrow:1,tier:2,col:2,lane:3,req:1,gives:'Take 40% less damage.',costs:'Slower swimming.',taken:.6,speed:.91}]},
 fins:{name:'Fins',list:[{name:'Stub fins',gives:'Enough to steer.'},
  {name:'Lobe fins',look:3,meat:35,tier:0,col:0,lane:4,gives:'Grip rock. Currents cannot move you.',costs:'A little slower in open water.',turn:1.25,speed:.95,grip:1},
  {name:'Ram fins',look:1,meat:95,tier:1,col:1,lane:4,req:1,gives:'Lunges hit half as hard again.',costs:'Lose your grip on rock.',slam:1.5,turn:1.4},
  {name:'Wing fins',look:2,meat:230,marrow:3,tier:2,col:3,lane:4,req:2,gives:'Coast fast and ride currents.',costs:'Wide turning.',turn:.7,speed:1.25,ride:1}]},
 dorsal:{name:'Dorsal',list:[{name:'Small dorsal',gives:'Keeps you upright.'},
  {name:'Sail dorsal',meat:65,tier:1,col:1,lane:5,gives:'Much tighter turning.',costs:'Drags a little.',turn:1.5,speed:.96},
  {name:'Shark dorsal',meat:150,marrow:1,tier:2,col:2,lane:5,req:1,gives:'Faster, and recovers sooner after a lunge.',costs:'Turns wider than the sail.',turn:1.15,speed:1.1,rest:.7}]},
 tail:{name:'Tail',list:[{name:'Stub tail',gives:'A small round paddle.'},
  {name:'Lobe tail',look:4,meat:35,tier:0,col:0,lane:6,gives:'Swim 10% faster.',costs:'No extra punch.',speed:1.1},
  {name:'Fork tail',look:1,meat:90,tier:1,col:1,lane:6,req:1,gives:'Swim 22% faster.',costs:'Weaker knockback.',speed:1.22,push:.6},
  {name:'Shark tail',look:2,meat:180,marrow:1,tier:2,col:2,lane:6,req:2,gives:'Lunge goes twice as far.',costs:'Longer recovery after it.',speed:1.18,lunge:2,rest:1.7},
  {name:'Club tail',look:5,meat:180,marrow:1,tier:2,col:2,lane:7,req:2,gives:'Lunges hit harder and knock foes flying.',costs:'Slower than the fork.',speed:1.05,push:2.2,slam:1.4},
  {name:'Eel tail',look:3,meat:200,marrow:2,tier:2,col:3,lane:6,req:3,gives:'Shocks whatever touches you.',costs:'Slower swimming.',speed:.95,shock:1}]}};
export const STAGES=[{name:'Hatchling',eat:0},{name:'Juvenile',eat:70},{name:'Adult',eat:280}];
export const look=(slot,i)=>PARTS[slot].list[i].look??i;
