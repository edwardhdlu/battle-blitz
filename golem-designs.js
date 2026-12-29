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

// Fuse overlapping stones into one craggy mass.
function heap(w,h,list){
 const make=()=>{const el=document.createElement('canvas');el.width=w+2;el.height=h+2;return el}
 const base=make(),glow=make(),g=base.getContext('2d'),k=glow.getContext('2d')
 for(const [stone,x,y] of list){
  g.drawImage(stone.base,x,y)
  // Whatever is laid on top also hides the fissures underneath.
  k.globalCompositeOperation='destination-out';k.drawImage(stone.base,x,y)
  k.globalCompositeOperation='source-over';k.drawImage(stone.glow,x,y)
 }
 return {base,glow,w,h}
}
// Knuckles nearly on the ground, too heavy to carry any higher.
const drag=(reach,height)=>(p,open,breath)=>{
 p.near=[reach-2*open,-height+breath*.6+3*open];p.far=[-reach,-height-breath*.6+3*open]
}
const granite=['#38323f','#5c535c','#857a78','#b0a38f','#dccfae'],dusk=['#2f2c3d','#4c4757','#716a74','#9a9088','#c8bca2']

// Heap: low, broad and mossy, a hillside that got up.
golemDesigns.heap=(()=>{
 const f=(w,h,seed,shape,moss=0,tones=granite)=>field(w,h,seed,tones,outline[shape],{moss,grain:95})
 return {
  name:'Heap',x:95,sleeps:true,
  stones:{
   body:heap(68,58,[[f(32,34,3,'block',.12,dusk),0,14],[f(34,38,5,'lump',.16),34,10],[f(44,30,9,'slab',.42),12,0],[f(50,34,13,'lump'),10,23]]),
   leg:f(20,15,17,'block',0,dusk),arm:f(18,16,19,'round',0,dusk),armFar:f(16,15,23,'chip',0,dusk),
   fist:f(30,26,29,'lump',.12),fistFar:f(27,25,31,'block',.12),boulder:stones.boulder
  },
  pose:drag(31,17),shoulder:[27,-42],core:[8,-35],head:[4,-66],
  body:[['leg',-15,-7,.1],['leg',15,-7,.1],['body',0,-37,1]],...amber
 }
})()

// Shelf: tilted layers of rock thrusting forward over the knight.
golemDesigns.shelf=(()=>{
 const f=(w,h,seed,points,moss=0,tones=granite)=>field(w,h,seed,tones,points,{moss,grain:80})
 const shelf=[[0,.62],[.1,.3],[.42,.12],[.8,0],[1,.22],[.94,.58],[.6,.82],[.2,1],[.04,.86]]
 return {
  name:'Shelf',x:95,sleeps:true,
  stones:{
   body:heap(70,68,[[f(40,34,33,outline.lump,0,dusk),6,33],[f(44,28,35,shelf,.1,dusk),2,24],[f(50,27,37,shelf,0),10,13],[f(52,25,41,shelf,.44),18,0]]),
   leg:f(21,16,43,outline.wedge,0,dusk),arm:f(20,14,47,outline.slab,0,dusk),
   fist:f(33,21,53,shelf,.1),fistFar:f(25,26,59,outline.wedge,.1),boulder:stones.boulder
  },
  pose:drag(32,15),shoulder:[25,-42],core:[6,-31],head:[14,-76],
  body:[['leg',-14,-7,.1],['leg',12,-7,.1],['body',0,-42,1]],...amber
 }
})()

// Rampart: the hill took a piece of the castle with it when it rose.
golemDesigns.rampart=(()=>{
 const f=(w,h,seed,shape,moss=0,tones=granite)=>field(w,h,seed,tones,outline[shape],{moss,grain:95})
 const brick=['#372a43','#574862','#7d6a80','#a68d95','#d3b3a6']
 const wall=(w,h,seed,crenels)=>carve(w,h,seed,(x,y)=>{
  // Broken along the lower edge, still crenellated along the top.
  if(x<1||x>w||y<1||y>h-5*speckle(x/4,1,seed))return null
  if(crenels&&y<6&&(x+3)%12>7)return null
  const row=Math.floor(y/6),sx=x+(row%2)*5
  if(y%6===0||sx%10===0)return brick[0]
  return tint(brick,2.7+.8*(x/w-.5)-1.1*y/h+(y%6===1?.8:0)+.9*(speckle(Math.floor(sx/10)*3,row*3,seed)-.5))
 })
 const pole=carve(18,30,3,(x,y)=>{
  if(x>=1&&x<=4)return y<4?'#f0c56a':x===3?'#c08a5a':'#8a5a44'
  const tail=17-3*Math.abs(Math.sin(y*1.1))
  if(y>3&&y<17&&x>4&&x<tail)return y>8&&y<12&&x>7&&x<11?gold:y%5===0?'#7d2740':'#b8394f'
  return null
 })
 return {
  name:'Rampart',x:95,sleeps:true,
  stones:{
   body:heap(70,78,[[pole,8,0],[wall(34,38,5,true),6,20],[f(33,36,63,'lump',.16,dusk),0,38],[f(38,40,67,'block',.3),32,26],[f(48,33,71,'lump',.14),12,44]]),
   leg:f(20,15,73,'block',0,dusk),arm:f(18,16,79,'round',0,dusk),
   fist:f(30,26,83,'block',.14),fistFar:heap(28,27,[[wall(20,22,9,false),6,4],[f(24,20,89,'lump',.1),0,7]]),boulder:stones.boulder
  },
  pose:drag(31,17),shoulder:[27,-42],core:[9,-34],head:[6,-80],
  body:[['leg',-15,-7,.1],['leg',15,-7,.1],['body',0,-46,1]],...amber
 }
})()
const defaultGolem='sentinel'
let golemDesign=golemDesigns[new URLSearchParams(location.search).get('golem')]||golemDesigns[defaultGolem]
