// Bodies for the Stone Golem. Each design supplies the stones, where they sit and
// how the head and core look. The fight, the pose and the collapse are shared.
// Paint one pixel at a time, then outline whatever was painted and vein it with
// the fissures that glow once he starts to melt.
function carve(w,h,seed,pixel,heat=['#ff8a35','#ffc861']){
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
// The abstract bodies have no face, only a slit that lights up. `eye` gives its
// half width. The recess is part of the stone, so it stays when the light dies.
const slit=(stone,x,y,half)=>{
 const g=stone.base.getContext('2d')
 g.fillStyle=ink;g.fillRect(x-half-1,y-1,2*half+3,4);g.fillRect(x-half,y-2,2*half+1,6)
 g.fillStyle='#3a2430';g.fillRect(x-half,y,2*half+1,2)
 return stone
}
const big=(w,h,seed,options={})=>rock(w,h,seed,{grain:150,power:2.8,moss:.3,...options})

// Boulder: one great stone hanging over the paving, and two more for hands.
golemDesigns.boulder={
 name:'Boulder',hover:9,
 stones:{body:slit(big(58,54,23,{power:2.5}),32,13,8),fist:big(25,23,54,{moss:.16,power:2.7}),boulder:stones.boulder},
 plates:[
  plateOf(18,32,3,carved,[[8,1],[19,6],[19,26],[8,33],[1,27],[1,7]],knotRune),
  plateOf(18,32,5,carved,[[12,1],[1,6],[1,26],[12,33],[19,27],[19,7]],knotRune),
  rock(27,25,68,{tones:carved,power:2.4,grain:90,rune:sunRune})
 ],
 spots:[[22,-34],[-22,-34],[1,-33]],drift:[12,-18,-2],
 shoulder:[24,-38],core:[1,-33],head:[3,-51],eye:8,
 body:[['body',0,-38]],
 glow:'#ff8a35',coreTones:warmCore,links:warmLink
}

// Menhir: a single standing stone, bound by three carved bands.
golemDesigns.menhir=(()=>{
 const shape=within([[5,78],[2,50],[4,22],[12,5],[22,1],[31,6],[37,24],[39,52],[36,78]])
 const body=slit(big(40,77,29,{moss:.42,grain:170,shape}),21,14,5)
 const band=(w,h,seed)=>plateOf(w,h,seed,carved,[[1,3],[4,1],[w-2,1],[w+1,3],[w+1,h-1],[w-2,h+1],[4,h+1],[1,h-1]],bandRune)
 return {
  name:'Menhir',
  stones:{body,fist:big(21,25,57,{moss:.16,power:4}),boulder:stones.boulder},
  plates:[band(40,12,3),band(43,12,5),band(43,17,7)],
  spots:[[0,-51],[0,-14],[0,-32]],drift:[16,-20,-2],
  shoulder:[18,-42],core:[0,-32],head:[0,-64],eye:5,
  body:[['body',0,-38]],
  glow:'#ff8a35',coreTones:warmCore,links:warmLink
 }
})()

// Cairn: three stones balanced on light, each drifting a little on its own.
golemDesigns.cairn={
 name:'Cairn',hover:3,
 stones:{
  base:big(50,21,33,{moss:.12}),middle:big(43,27,37,{moss:.22}),top:slit(big(31,19,41,{moss:.4}),18,9,6),
  fist:big(23,20,59,{moss:.16,power:2.7}),boulder:stones.boulder
 },
 plates:[
  plateOf(30,12,3,carved,[[1,4],[6,1],[25,1],[31,4],[29,13],[3,13]],['Y..Y..Y..Y..Y','.YY.YY.YY.YY.']),
  plateOf(28,13,5,carved,[[1,1],[29,1],[27,11],[21,14],[8,14],[2,11]],knotRune),
  rock(26,20,68,{tones:carved,power:2.5,grain:90,rune:sunRune})
 ],
 spots:[[-1,-76],[2,-13],[2,-40]],drift:[24,-22,-2],
 shoulder:[20,-42],core:[2,-40],head:[-1,-65],eye:6,
 body:[['base',1,-13,.3],['middle',2,-40,1],['top',-2,-65,1.6]],
 glow:'#ff8a35',coreTones:warmCore,links:warmLink
}

// Dolmen: a gateway. The lintel carries the eye, the core hangs in the opening,
// and the two pillars it stands on are also what it hits you with.
golemDesigns.dolmen=(()=>{
 const pillar=big(20,46,61,{moss:.12,power:5})
 return {
  name:'Dolmen',
  stones:{lintel:slit(big(70,21,43,{moss:.42,power:4.2}),38,11,9),fist:pillar,boulder:stones.boulder},
  plates:[
   plateOf(13,31,3,carved,[[1,3],[9,1],[14,4],[14,28],[9,32],[1,29]],['Y.Y','.Y.','Y.Y','.Y.','Y.Y','.Y.','Y.Y']),
   plateOf(13,31,5,carved,[[14,3],[6,1],[1,4],[1,28],[6,32],[14,29]],['Y.Y','.Y.','Y.Y','.Y.','Y.Y','.Y.','Y.Y']),
   rock(21,21,68,{tones:carved,power:2.1,grain:80,rune:sunRune})
  ],
  spots:[[8,-32],[-8,-32],[0,-32]],drift:[14,-14,0],
  shoulder:[24,-56],core:[0,-32],head:[3,-60],eye:9,
  rest:{near:[25,-24],far:[-25,-24]},
  body:[['lintel',0,-60]],
  glow:'#ff8a35',coreTones:warmCore,links:warmLink
 }
})()
const defaultGolem='sentinel'
let golemDesign=golemDesigns[new URLSearchParams(location.search).get('golem')]||golemDesigns[defaultGolem]
