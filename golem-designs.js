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
// Abstract bodies. The core is the eye: it watches the knight through a pupil
// and closes when he is stunned. None of them wears plates yet.
const big=(w,h,seed,options={})=>rock(w,h,seed,{grain:150,power:2.8,...options})
const amber={glow:'#ff8a35',coreTones:warmCore,links:warmLink}

// Causeway: a stand of basalt columns, all one height until they were not.
golemDesigns.causeway=(()=>{
 const t=['#24243c','#3d4260','#5d6685','#8b98ae','#cbd6dc']
 const stand=(w,h,seed,list)=>carve(w,h,seed,(x,y)=>{
  for(let i=list.length-1;i>=0;i--){
   const [cx,top,bottom,r]=list[i],u=(x-cx)/r,a=Math.abs(u)
   if(a>1||y<top+2.4*a||y>bottom-2*a)continue
   if(a>.86)return '#1a1a2e'
   if(y<top+6-2.4*a)return y<top+2.4*a+1?'#eef2ea':t[4]
   if(y<top+7-2.4*a)return t[0]
   const joint=(y+i*11+seed)%19
   return tint(t,(u>.3?3:u>-.36?2:1)-(joint===0?1.6:joint===1?-.7:0)-.7*(y-top)/h+.4*Math.sin(x*3.1+y*1.7+i))
  }
  return null
 })
 return {
  name:'Causeway',
  stones:{
   body:stand(62,76,5,[[14,30,74,5],[23,14,75,5],[33,2,76,5],[43,9,75,5],[52,25,74,5],[8,44,76,5],[18,36,77,5],[28,48,77,5],[38,52,77,5],[48,40,77,5],[57,50,76,5]]),
   fist:stand(26,28,9,[[13,1,24,5],[7,7,27,5],[18,5,28,5]]),fistFar:stand(20,34,4,[[13,1,31,5],[6,9,34,5]]),
   boulder:stones.boulder
  },
  shoulder:[24,-44],core:[1,-45],coreSize:1.15,head:[3,-76],body:[['body',0,-37]],...amber
 }
})()

// Ouroboros: a broken ring that turns slowly around the light it guards.
golemDesigns.ring=(()=>{
 const t=['#3a3344','#635562','#8f8078','#bba98b','#ead9b0'],frames=[],size=72,mid=37,steps=24
 const frame=k=>frames[k]??=carve(size,size,k,(x,y)=>{
  const dx=x-mid,dy=y-mid,d=Math.hypot(dx,dy),spin=(Math.atan2(dy,dx)-k/steps*Math.PI*2/5+Math.PI*4)
  const part=spin/(Math.PI*2/5),f=part%1,n=Math.floor(part)%5
  const outer=35.5-1.4*Math.sin(f*17)-1.8*Math.abs(Math.sin(f*7)),inner=20+1.6*Math.sin(f*11)+1.2*Math.sin(f*23)
  if(d>outer||d<inner||f<.045||f>.955)return null
  const bevel=(d-(outer+inner)/2)/((outer-inner)/2),toward=(dx*.45-dy*.9)/d
  const cell=Math.floor(f*4.6+.4*Math.sin(d*.4)),grain=Math.sin(cell*5.3+Math.floor(d/6)*2.9)
  const seam=(f*4.6+.4*Math.sin(d*.4))%1<.09
  return tint(t,2+1.5*bevel*toward+.65*grain-(seam?1.3:0))
 },undefined,(x,y)=>{
  const dx=x-mid,dy=y-mid,d=Math.hypot(dx,dy),f=((Math.atan2(dy,dx)-k/steps*Math.PI*2/5+Math.PI*4)/(Math.PI*2/5))%1
  return Math.abs(d-28-4*Math.sin(f*19))<.8?(f%.4<.2?'#ffc861':'#ff8a35'):null
 })
 const wedge=(w,h,seed,points)=>big(w,h,seed,{tones:t,grain:80,shape:within(points)})
 return {
  name:'Ring',hover:6,
  stones:{
   ring:()=>frame(reduced.matches?0:Math.floor(time*7)%steps),
   fist:wedge(25,22,57,[[1,5],[17,1],[26,9],[24,20],[9,23],[4,16]]),
   fistFar:wedge(20,26,53,[[6,1],[19,4],[21,18],[14,27],[2,22],[1,9]]),boulder:stones.boulder
  },
  shoulder:[30,-44],core:[0,-44],coreSize:1.5,head:[2,-82],body:[['ring',0,-44]],...amber
 }
})()

// Splinter: slate driven up out of the ground like a broken crown.
golemDesigns.splinter=(()=>{
 const t=['#292a44','#464868','#6d7190','#a0a3b4','#dcd9d2']
 const splinter=(w,h,seed,points,[x0,x1])=>{
  const shape=within(points)
  return carve(w,h,seed,(x,y)=>{
   if(!shape(x,y))return null
   const ridge=x0+(x1-x0)*y/h+1.2*Math.sin(y*.35+seed),side=x-ridge
   if(Math.abs(side)<.7)return t[4]
   const layer=Math.sin((x*.55+y*.9+seed*3)*.55)>.8
   return tint(t,(side>0?2.9:1.35)-(layer?.9:0)-.5*y/h+.35*Math.sin(x*2.3+y*1.1))
  })
 }
 return {
  name:'Splinter',
  stones:{
   tall:splinter(27,84,3,[[19,0],[25,30],[28,85],[2,85],[8,38]],[19,12]),
   left:splinter(31,58,7,[[1,2],[17,20],[31,59],[8,59],[6,30]],[2,20]),
   right:splinter(34,50,11,[[34,0],[31,24],[22,51],[1,51],[12,28]],[33,12]),
   low:splinter(40,25,13,[[7,3],[16,9],[26,1],[34,12],[41,26],[0,26]],[22,18]),
   fist:splinter(36,17,17,[[0,4],[14,0],[37,13],[17,18],[3,15]],[8,30]),
   fistFar:splinter(30,20,19,[[2,2],[13,0],[31,20],[12,17],[0,11]],[6,24]),boulder:stones.boulder
  },
  shoulder:[22,-44],core:[4,-36],coreSize:1.05,head:[5,-82],
  body:[['left',-15,-29,.8],['right',18,-25,.8],['tall',2,-41],['low',1,-11,.5]],...amber
 }
})()

// Crag: one hooked stone curling over the core like a breaking wave.
golemDesigns.crag={
 name:'Crag',
 stones:{
  body:big(68,78,29,{moss:.4,grain:190,shape:within([[9,79],[2,60],[1,36],[8,16],[24,3],[43,1],[59,9],[69,27],[66,46],[57,33],[46,25],[34,25],[25,34],[23,47],[30,58],[44,63],[55,70],[59,79]])}),
  fist:big(35,17,54,{moss:.2,grain:90,shape:within([[1,7],[9,1],[27,2],[36,9],[31,16],[12,18],[3,14]])}),
  fistFar:big(20,20,59,{moss:.2,power:2.1}),
  boulder:stones.boulder
 },
 shoulder:[20,-42],core:[8,-37],coreSize:1.15,head:[8,-78],body:[['body',0,-39]],...amber
}

// Geode: two halves of one shell. They close over the core while he guards,
// swing on their own to strike, and stand open when he can be hurt.
golemDesigns.geode=(()=>{
 const t=['#352c3c','#57484f','#7e6b62','#a99578','#d9c79a'],gem=['#40246e','#7443b8','#b07af0','#e3c4ff','#ffffff']
 const half=(side,seed)=>{
  const rand=seeded(seed*31+7),facets=Array.from({length:22},()=>[rand()*31,rand()*62,rand()])
  const w=31,h=62,edge=y=>7+3.2*Math.sin(y*.62+seed)+2.4*Math.abs((y*.21+seed)%2-1)
  return carve(w,h,seed,(x0,y)=>{
   const x=side>0?x0:w+1-x0,v=(y-h/2-.5)/(h/2)
   if(Math.abs(v)>1)return null
   const rim=30.5*Math.sqrt(1-v*v)**.85+1.2*Math.sin(y*.5+seed)
   const inner=edge(y)
   if(x>rim||x<inner-6)return null
   const depth=x-inner
   if(depth<6&&rim-x>5){
    // Crystal teeth pointing in at the core.
    const tooth=(y+seed)%6,point=Math.abs(tooth-3)
    if(depth<-6+point*2.2)return null
    return tint(gem,(tooth<3?3.4:1.7)-(depth>3?1.3:0)+.5*Math.sin(y*2.2))
   }
   if(depth<8&&rim-x>5)return t[4]
   if(depth<0)return null
   return tint(t,2.4-1.5*v+(side>0?.8:-.5)*(x/w)+1.7*(facets.reduce((a,b)=>Math.hypot(b[0]-x,b[1]-y)<Math.hypot(a[0]-x,a[1]-y)?b:a)[2]-.5)-(speckle(x/3,y/3,seed)>.78?.8:0))
  })
 }
 return {
  name:'Geode',hover:5,shell:true,
  stones:{fist:half(1,3),fistFar:half(-1,8),boulder:stones.boulder},
  pose:(p,open,breath)=>{
   const gap=12+breath*.6+19*open
   p.near=[gap,-37+breath];p.far=[-gap,-37+breath]
  },
  shoulder:[8,-38],core:[0,-37],coreSize:1.35,head:[0,-72],body:[],...amber
 }
})()
const defaultGolem='sentinel'
let golemDesign=golemDesigns[new URLSearchParams(location.search).get('golem')]||golemDesigns[defaultGolem]
