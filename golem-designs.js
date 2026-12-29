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

// The light is inside the stone. `openings` lists cracks as [x,y,halfWidth]
// points; wherever they run, the body is cut away and lit from within.
const emberRamp=['#24131f','#4a1b25','#8a2f28','#d1562c','#ff9238','#ffcb62','#fff1bd']
function hollowOut(body,openings,seed){
 const W=body.w+2,H=body.h+2,g=body.base.getContext('2d')
 const solid=g.getImageData(0,0,W,H).data,opaque=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&solid[(y*W+x)*4+3]>0
 // How far inside an opening a pixel lies. Negative on the rock around it.
 const depth=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>{
  let best=-99
  for(const path of openings)for(let i=1;i<path.length;i++){
   const [ax,ay,aw]=path[i-1],[bx,by,bw]=path[i],dx=bx-ax,dy=by-ay
   const f=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)))
   best=Math.max(best,aw+(bw-aw)*f-Math.hypot(x-ax-dx*f,y-ay-dy*f))
  }
  return best+(best>-3?1.5*(speckle(x/2.2,y/2.2,seed)-.5):0)
 }))
 const at=(x,y)=>depth[y]?.[x]??-99
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  if(!opaque(x,y))continue
  const d=at(x,y)
  if(d>0){g.fillStyle=d<1.1?ink:emberRamp[0];g.fillRect(x,y,1,1)}
  else if(d>-1.2){
   // The lower lip catches the sky and the upper one hangs in shadow.
   const lower=at(x,y-1)>0||at(x-1,y-1)>0,upper=at(x,y+1)>0
   if(lower||upper){g.fillStyle=lower?granite[4]:dusk[0];g.fillRect(x,y,1,1)}
  }
 }
 // Lit states, painted the first time each is needed.
 const frames=new Map()
 return (power,phase)=>{
  const level=round(Math.max(0,Math.min(1,power))*8),key=level*8+phase%6
  if(!frames.has(key)){
   const el=document.createElement('canvas');el.width=W;el.height=H
   const k=el.getContext('2d'),p=level/8
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(!opaque(x,y))continue
    const d=at(x,y)
    if(d>0){
     const churn=1.5*(speckle(x/2.6+phase*.55,y/2.6-phase*.8,seed+3)-.5)
     // Wide openings keep some ember texture instead of burning out to white.
     const heat=Math.min(d,3.4+.12*d)*(.62+.75*p)+churn*(1+.8*p)+2.7*p-1.1
     k.globalAlpha=1;k.fillStyle=emberRamp[Math.max(0,Math.min(6,Math.floor(heat)))]
     k.fillRect(x,y,1,1)
    }else{
     // Spill onto the rock face, stronger under the opening than above it.
     const reach=3+7*p,a=ditherLevel(x,y,(1+d/reach)*(.5+.5*p),5)
     if(a>0&&d>-reach){k.globalAlpha=.62*a;k.fillStyle=d>-2.2?'#ffb35a':'#e0652f';k.fillRect(x,y,1,1)}
    }
   }
   frames.set(key,el)
  }
  return frames.get(key)
 }
}
// Anvil: flat topped and square, a slab for one hand and a round stone for the
// other. The variants differ only in how the light breaks through the body.
const anvil=(name,openings)=>{
 const body=cut(66,43,23,[[.02,.2],[.2,.03],[.52,.07],[.84,0],[1,.17],[.97,.5],[.8,.8],[.63,1],[.3,.97],[.14,.76],[0,.5]],dusk,.2,150)
 return nine(name,{
  body,seam:hollowOut(body,openings,7),
  near:[cut(37,24,25,outline.slab,granite,.12,120),cut(14,16,27,outline.block,granite)],
  far:[cut(28,28,29,outline.round,dusk,0,120),cut(13,11,31,outline.slab,granite)],
  legs:[cut(15,14,33,outline.round,granite),cut(20,12,35,outline.block,dusk),cut(18,13,37,outline.chip,granite),cut(24,10,39,outline.slab,dusk)],
  pose:drag(32,15),shoulder:[28,-48],core:[5,-41],head:[2,-72]
 })
}
// Split: one deep crack, widest at the middle, running most of the way down.
golemDesigns.split=anvil('Split',[
 [[52,3,.6],[47,9,1.8],[49,14,2.8],[41,20,5.6],[37,25,5.8],[38,30,3.2],[31,35,1.9],[29,42,.6]],
 [[37,25,3],[29,23,1.4],[23,26,.6]],[[43,20,3],[52,24,1.3],[58,23,.5]]
])
// Hollow: a cave worn into the face, with the fire banked at the back.
golemDesigns.hollow=anvil('Hollow',[
 [[30,20,4.5],[37,18,8],[45,22,8.6],[42,28,6.5]],
 [[36,13,3],[32,7,1.3],[33,2,.5]],[[47,29,3],[51,35,1.3],[49,40,.5]],[[28,22,3],[20,25,1.2],[14,23,.5]]
])
// Seams: no single core. Light shows wherever the slabs of the body meet.
golemDesigns.seams=anvil('Seams',[
 [[8,13,.6],[19,17,1.5],[28,16,2.1],[38,22,3.4]],[[38,22,3.4],[46,15,2.1],[56,14,1.4],[65,9,.6]],
 [[38,22,3.4],[36,31,2],[41,37,1.3],[39,43,.6]],[[28,16,1.7],[25,8,1.2],[29,2,.5]],
 [[46,15,1.7],[52,25,1.5],[59,29,.6]],[[36,31,1.5],[25,33,1.1],[17,36,.5]]
])
const defaultGolem='split'
let golemDesign=golemDesigns[new URLSearchParams(location.search).get('golem')]||golemDesigns[defaultGolem]
