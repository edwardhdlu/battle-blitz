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

// Knuckles nearly on the ground, too heavy to carry any higher.
const drag=(reach,height)=>(p,open,breath)=>{
 p.near=[reach-2*open,-height+breath*.6+3*open];p.far=[-reach,-height-breath*.6+3*open]
}
const granite=['#38323f','#5c535c','#857a78','#b0a38f','#dccfae'],dusk=['#2f2c3d','#4c4757','#716a74','#9a9088','#c8bca2']

// Nine stones: one for the body, two to a leg, a small one for each arm and a
// big one for each hand. No two sides match.
const nine=(name,{body,near,far,legs,at=[0,-42],...rest})=>({
 name,x:95,sleeps:true,bury:37,
 stones:{body,fist:near[0],arm:near[1],fistFar:far[0],armFar:far[1],
  thigh:legs[0],foot:legs[1],thighFar:legs[2],footFar:legs[3],boulder:stones.boulder},
 legs:[['thighFar','footFar',-15],['thigh','foot',14]],
 body:[['body',...at,1]],...amber,...rest
})
const cut=(w,h,seed,points,tones=granite,moss=0,grain=110)=>field(w,h,seed,tones,points,{moss,grain})

// Shoulder heavy: the body swells toward the knight over one enormous fist.
golemDesigns.bruiser=nine('Bruiser',{
 body:cut(62,50,3,[[0,.66],[.04,.4],[.17,.2],[.4,.1],[.62,0],[.86,.05],[.98,.27],[1,.52],[.9,.78],[.68,.96],[.34,1],[.1,.9]],granite,.16,150),
 near:[cut(36,31,5,outline.lump,granite,.12,130),cut(16,14,7,outline.round,dusk)],
 far:[cut(23,24,9,outline.block,dusk),cut(12,12,11,outline.chip,granite)],
 legs:[cut(17,13,13,outline.block,dusk),cut(22,11,15,outline.slab,granite),cut(14,14,17,outline.round,dusk),cut(18,11,19,outline.wedge,dusk)],
 pose:drag(31,17),shoulder:[27,-46],core:[10,-40],head:[6,-74]
})

// Flat topped and square, with a slab for one hand and a round stone for the other.
golemDesigns.anvil=nine('Anvil',{
 body:cut(66,43,23,[[.02,.2],[.2,.03],[.52,.07],[.84,0],[1,.17],[.97,.5],[.8,.8],[.63,1],[.3,.97],[.14,.76],[0,.5]],dusk,.2,150),
 near:[cut(37,24,25,outline.slab,granite,.12,120),cut(14,16,27,outline.block,granite)],
 far:[cut(28,28,29,outline.round,dusk,0,120),cut(13,11,31,outline.slab,granite)],
 legs:[cut(15,14,33,outline.round,granite),cut(20,12,35,outline.block,dusk),cut(18,13,37,outline.chip,granite),cut(24,10,39,outline.slab,dusk)],
 pose:drag(32,15),shoulder:[28,-48],core:[5,-41],head:[2,-72]
})

// A tall hump that leans back, one arm hanging lower than the other.
golemDesigns.hunch=nine('Hunch',{
 body:cut(56,60,43,[[.02,.62],[0,.36],[.1,.12],[.3,0],[.52,.04],[.7,.2],[.88,.36],[1,.58],[.94,.82],[.72,.98],[.32,1],[.1,.86]],granite,.3,160),
 near:[cut(31,31,45,outline.block,dusk,.14,120),cut(15,13,47,outline.lump,granite)],
 far:[cut(30,25,49,outline.wedge,granite,.1,120),cut(12,14,51,outline.round,dusk)],
 legs:[cut(18,13,53,outline.lump,dusk),cut(21,11,55,outline.chip,granite),cut(13,14,57,outline.block,granite),cut(20,12,59,outline.lump,dusk)],
 pose:(p,open,breath)=>{p.near=[30-2*open,-18+breath*.6+3*open];p.far=[-33,-13-breath*.6+open]},
 shoulder:[23,-46],core:[9,-37],head:[-6,-82],at:[-1,-47]
})
const defaultGolem='sentinel'
let golemDesign=golemDesigns[new URLSearchParams(location.search).get('golem')]||golemDesigns[defaultGolem]
