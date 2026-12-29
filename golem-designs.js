// Bodies for the Stone Golem. Each design supplies the stones, where they sit and
// how the head and core look. The fight, the pose and the collapse are shared.
// Paint one pixel at a time, then outline whatever was painted and vein it with
// the fissures that glow once he starts to melt.
function carve(w,h,seed,pixel,heat=['#ff8a35','#ffc861'],glowAt){
 const make=()=>{const el=document.createElement('canvas');el.width=w+2;el.height=h+2;return el}
 const base=make(),glow=make(),g=base.getContext('2d'),k=glow.getContext('2d'),solid=new Set()
 const key=(x,y)=>y*(w+2)+x,at=(x,y)=>x>=0&&y>=0&&x<w+2&&y<h+2&&solid.has(key(x,y))
 const cells=[]
 for(let y=0;y<h+2;y++)for(let x=0;x<w+2;x++){
  const color=pixel(x,y)
  if(color){solid.add(key(x,y));cells.push([x,y,color])}
 }
 const inner=(x,y)=>at(x-1,y)&&at(x+1,y)&&at(x,y-1)&&at(x,y+1)
 for(const [x,y,color] of cells){g.fillStyle=inner(x,y)?color:ink;g.fillRect(x,y,1,1)}
 if(glowAt){
  for(const [x,y] of cells){const color=inner(x,y)&&glowAt(x,y);if(color){k.fillStyle=color;k.fillRect(x,y,1,1)}}
  return {base,glow,w,h}
 }
 const rand=seeded(seed*977+5)
 for(let n=0;n<(w>20?3:2);n++){
  let x=w*(.25+.5*rand()),y=2+rand()*3,lean=rand()-.5
  while(y<h-1){
   if(inner(round(x),round(y))){k.fillStyle=heat[n?0:1];k.fillRect(round(x),round(y),1,1)}
   y+=.8;x+=lean+1.5*(rand()-.5)
   if(rand()<.2)lean=-lean
  }
 }
 return {base,glow,w,h}
}
const tint=(tones,t)=>tones[Math.max(0,Math.min(tones.length-1,round(t)))]
const oval=(w,h,p)=>(x,y)=>Math.abs((x-w/2-.5)/(w/2))**p+Math.abs((y-h/2-.5)/(h/2))**p<=1
const within=points=>(x,y)=>{
 let hit=false
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [a,b]=points[i],[u,v]=points[j]
  if((b>y+.5)!==(v>y+.5)&&x+.5<(u-a)*(y+.5-b)/(v-b)+a)hit=!hit
 }
 return hit
}
const warmCore=['#6a2b2f','#c9552f','#ff9a3d','#ffd774',ivory],warmLink=['#a8472f','#ffb04a']
const golemDesigns={}

// The original: rough field stone in carved blue plates.
golemDesigns.sentinel={
 name:'Sentinel',stones:{...stones,fist:fistStone},plates:plateStones,
 spots:[[21,-59],[-21,-59],[4,-45]],drift:[14,-22,-2],
 shoulder:[20,-53],chest:[0,-47],core:[4,-45],head:[7,-66],
 face:{rows:golemFace,palette:{X:ink,H:weathered[4],L:weathered[3],S:weathered[2],D:weathered[0],M:'#6f8b49'},eyes:['#6a3a35','#ffb04a','#ffd774']},
 glow:'#ff8a35',coreTones:warmCore,links:warmLink
}

// A carved plate: dressed stone inside a raised border.
function plateOf(w,h,seed,tones,points,rune,trim='#e2b566'){
 const shape=points?within(points):oval(w,h,3.4)
 const rows=rune||[],rw=rows[0]?.length||0
 return carve(w,h,seed,(x,y)=>{
  if(!shape(x,y))return null
  const edge=n=>!shape(x-n,y)||!shape(x+n,y)||!shape(x,y-n)||!shape(x,y+n)
  const rx=x-round(w/2-rw/2)-1,ry=y-round(h/2-rows.length/2)-1
  if(rows[ry]?.[rx]&&rows[ry][rx]!=='.')return trim
  if(edge(2))return tint(tones,3.6-1.6*y/h+(x/w-.5))
  if(edge(3))return tones[0]
  return tint(tones,2.5-1.4*y/h+1.2*(x/w-.5)+(Math.sin(x*.8+y*1.7+seed)>.86?-1:0))
 })
}
const sunRune=['Y..Y..Y','.Y.Y.Y.','..YYY..','YYY.YYY','..YYY..','.Y.Y.Y.','Y..Y..Y']
const knotRune=['..Y..','.Y.Y.','Y.Y.Y','.Y.Y.','..Y..']
const bandRune=['.Y...Y...Y...Y...Y.','Y.Y.Y.Y.Y.Y.Y.Y.Y.Y','.Y...Y...Y...Y...Y.']
// Plain field stones, a few to a body, held together by the light between them.
// Each kind has its own outline: round, slab, wedge, block or lump.
const greys=weathered,cool=['#343650','#50566d','#76808f','#9dabaf','#ccd6cd'],warm=['#3d3248','#605262','#8b7c78','#b5a18c','#e0cda8']
const field=(w,h,seed,tones,points,options={})=>rock(w,h,seed,{tones,grain:120,shape:points&&within(points.map(([x,y])=>[x*w+1,y*h+1])),...options})
const outline={
 lump:[[.03,.68],[.05,.42],[.2,.24],[.34,.05],[.6,0],[.82,.12],[.9,.32],[1,.55],[.95,.84],[.7,.98],[.3,1],[.1,.9]],
 round:[[.03,.55],[.07,.28],[.24,.07],[.5,0],[.77,.08],[.95,.3],[1,.58],[.88,.85],[.64,1],[.32,.98],[.1,.82]],
 slab:[[0,.58],[.07,.18],[.3,0],[.72,.06],[.96,.26],[1,.62],[.88,.96],[.42,1],[.08,.9]],
 wedge:[[.42,0],[.58,.03],[.72,.28],[.9,.58],[1,.94],[.84,1],[.12,1],[0,.9],[.14,.52],[.3,.2]],
 block:[[.1,.03],[.62,0],[.94,.09],[1,.5],[.93,.95],[.5,1],[.05,.94],[0,.42]],
 tall:[[.3,.02],[.66,0],[.9,.13],[.97,.45],[1,.82],[.86,1],[.18,.99],[.02,.8],[.1,.4],[.16,.14]],
 chip:[[0,.42],[.22,.04],[.6,0],[1,.36],[.9,.78],[.5,1],[.14,.88]]
}
const amber={glow:'#ff8a35',coreTones:warmCore,links:warmLink}

// One big lump and two smaller stones.
golemDesigns.lump={
 name:'Lump',hover:5,
 stones:{body:field(62,52,23,greys,outline.lump,{moss:.1}),fist:field(28,19,54,cool,outline.slab),fistFar:field(21,22,57,warm,outline.round),boulder:stones.boulder},
 shoulder:[24,-36],core:[7,-32],head:[4,-58],body:[['body',0,-32]],...amber
}
// Three stones that do not match, one on top of another.
golemDesigns.stack={
 name:'Stack',coreBehind:true,
 stones:{
  base:field(54,21,31,cool,outline.slab),middle:field(35,30,37,warm,outline.block,{moss:.1}),top:field(40,18,41,greys,outline.chip,{moss:.1}),
  fist:field(23,23,59,greys,outline.round),fistFar:field(20,25,53,cool,outline.block),boulder:stones.boulder
 },
 shoulder:[20,-40],core:[2,-55],head:[2,-83],body:[['base',1,-10,.2],['middle',-3,-37,.8],['top',4,-70,1.3]],...amber
}
// A tall stone propped against a round one, with a small one resting on both.
golemDesigns.lean={
 name:'Lean',coreBehind:true,
 stones:{
  tall:field(29,68,43,greys,outline.tall,{moss:.1}),round:field(39,35,47,warm,outline.round),cap:field(22,13,49,cool,outline.chip),
  fist:field(27,18,61,cool,outline.chip),fistFar:field(20,20,63,greys,outline.lump),boulder:stones.boulder
 },
 shoulder:[20,-40],core:[7,-43],head:[-6,-74],body:[['tall',-13,-34,.7],['round',15,-17,.4],['cap',17,-49,1.2]],...amber
}
// A boulder balanced on the point of a wedge.
golemDesigns.perch={
 name:'Perch',coreBehind:true,
 stones:{
  wedge:field(60,37,67,cool,outline.wedge),ball:field(43,36,71,greys,outline.lump,{moss:.12}),
  fist:field(24,21,73,warm,outline.block),fistFar:field(25,16,79,warm,outline.slab),boulder:stones.boulder
 },
 shoulder:[20,-50],core:[1,-41],head:[3,-83],body:[['wedge',0,-18,.2],['ball',2,-63,1]],...amber
}
// No body at all: loose rocks hanging around the light.
golemDesigns.loose={
 name:'Loose',hover:4,coreBehind:true,
 stones:{
  slab:field(41,17,83,greys,outline.slab,{moss:.12}),left:field(20,30,87,warm,outline.block),right:field(23,24,89,cool,outline.chip),under:field(39,24,91,greys,outline.round),
  fist:field(25,21,93,warm,outline.lump),fistFar:field(20,23,97,cool,outline.wedge),boulder:stones.boulder
 },
 shoulder:[18,-42],core:[1,-42],head:[2,-76],body:[['slab',2,-67,1.4],['left',-22,-42,.8],['right',22,-45,1.1],['under',-1,-16,.4]],...amber
}
const defaultGolem='sentinel'
let golemDesign=golemDesigns[new URLSearchParams(location.search).get('golem')]||golemDesigns[defaultGolem]
