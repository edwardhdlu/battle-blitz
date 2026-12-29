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

// Knuckles on the leading edge and a thumb folded underneath.
function fistOf(w,h,seed,tones,options={}){
 const s=rock(w,h,seed,{tones,...options}),g=s.base.getContext('2d'),left=round(w*.6)
 for(let i=1;i<4;i++){
  const y=round(h*i/4)
  g.fillStyle=ink;g.fillRect(left,y,w-left-1,1);g.fillStyle=tones[4];g.fillRect(left+1,y+1,w-left-3,1)
 }
 g.fillStyle=tones[0];g.fillRect(left-1,round(h*.24),1,round(h*.62))
 return s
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
const eyeRune=['..YYY..','.Y...Y.','Y..Y..Y','.Y...Y.','..YYY..']
const knotRune=['..Y..','.Y.Y.','Y.Y.Y','.Y.Y.','..Y..']
const towerRune=['Y.Y.Y','YYYYY','.YYY.','.YYY.','YYYYY']
const mossTuft=(w,h,seed)=>carve(w,h,seed,(x,y)=>{
 const drop=h*(.45+.55*Math.abs(Math.sin(x*1.9+seed)))
 return y>=1&&x>=1&&x<=w&&y<=drop?((x*3+y*5)%7<2?'#a3b45c':(x+y)%3?'#6f8b49':'#4a6340'):null
})

// Brute: the same stone piled into a gorilla. Huge fists and shoulders, short
// legs, and a small head sunk down in front of the chest.
golemDesigns.brute=(()=>{
 const t=weathered
 return {
  name:'Brute',
  stones:{
   foot:rock(20,10,3,{moss:.1}),shin:rock(16,10,5),pelvis:rock(24,11,8),belly:rock(28,13,11),
   chest:rock(50,28,24,{moss:.36,power:2.8}),shoulder:rock(23,20,31,{moss:.34}),
   arm:rock(15,13,41),forearm:rock(20,16,45,{moss:.12}),fist:fistOf(27,22,52,t),
   boulder:stones.boulder
  },
  plates:[rock(29,18,61,{tones:carved,rune:knotRune}),rock(29,18,64,{tones:carved,rune:knotRune}),rock(27,20,68,{tones:carved,power:2.8,rune:sunRune})],
  spots:[[27,-57],[-27,-57],[1,-36]],drift:[10,-16,-2],
  shoulder:[25,-49],chest:[0,-43],core:[1,-36],head:[11,-57],pelvisY:-20,bellyY:-28,shinY:-12,
  face:{rows:[
   '...XXXXXXXXX...',
   '..XLHHMHHHHHX..',
   '.XSLLLMLLLHHHX.',
   'XSLLHHHHHHHHHHX',
   'XDXXXXXXXXXXXXX',
   'XDDEEDDDDDEEDSX',
   'XDSDDSLLSSDDSLX',
   '.XDSXXXXXXXXLX.',
   '.XDXWXSXSXWXLX.',
   '..XDDSSLLLLLX..',
   '...XXXXXXXXX...'
  ],palette:{X:ink,H:t[4],L:t[3],S:t[2],D:t[0],M:'#6f8b49',W:'#e8dcc0'},eyes:['#6a3a35','#ffb04a','#ffd774']},
  glow:'#ff8a35',coreTones:warmCore,links:warmLink
 }
})()

// Idol: taller and older, with the long solemn face of a carved ancestor.
golemDesigns.idol=(()=>{
 const t=['#40363f','#66575b','#918071','#bfab86','#ead9ab'],teal=['#1d3642','#2f5b63','#4f8a86','#83bda6','#c8ead0']
 const o=(moss=0)=>({tones:t,moss,power:4.2})
 return {
  name:'Idol',
  stones:{
   foot:rock(18,10,3,o()),shin:rock(13,14,5,o()),pelvis:rock(23,11,8,o()),belly:rock(24,13,11,o()),
   chest:rock(39,24,21,o(.26)),shoulder:rock(17,17,31,o(.25)),arm:rock(12,12,41,o()),forearm:rock(15,14,45,o()),
   fist:fistOf(19,17,52,t,{power:4.2}),boulder:stones.boulder
  },
  plates:[
   plateOf(22,17,3,teal,[[1,6],[6,1],[18,1],[23,6],[21,18],[3,18]],eyeRune),
   plateOf(22,17,5,teal,[[1,6],[6,1],[18,1],[23,6],[21,18],[3,18]],eyeRune),
   plateOf(27,21,7,teal,[[1,1],[28,1],[27,11],[14,22],[2,11]],sunRune)
  ],
  spots:[[21,-59],[-21,-59],[1,-45]],drift:[14,-22,-2],
  shoulder:[20,-54],chest:[0,-47],core:[1,-46],head:[4,-70],
  face:{rows:[
   '...MMXXXXXMMX....',
   '..XMMMMHMMMHHX...',
   '..XLMLLLLMLHHX...',
   '..XSLLLLLLLLHX...',
   '.XXLLHHHHHHHHHXX.',
   '.XSXXXXXXXXXXXLX.',
   'YXSDEEDSLDEEDLXYX',
   'YXSDDDSSLHDDDLXYX',
   'XXSSSLSSLHLLLLXXX',
   '..XSLLSSLHLLLX...',
   '..XSLLSSLHLLLX...',
   '..XSLSSLLHHLLX...',
   '..XSLXXXXXXLLX...',
   '..XSSLLLLLLLLX...',
   '..XSXXXXXXXXLX...',
   '..XDSLLLLLLLLX...',
   '..XDDSSLLLLLLX...',
   '...XXXXXXXXXX....'
  ],palette:{X:ink,H:t[4],L:t[3],S:t[2],D:t[0],M:'#6f8b49',Y:'#e2b566'},eyes:['#6a3a35','#ffb04a','#ffd774']},
  glow:'#ff8a35',coreTones:warmCore,links:warmLink
 }
})()

// Warder: squared basalt carved to look like armour, down to a great helm.
golemDesigns.warder=(()=>{
 const t=['#25283f','#434a66','#6b7590','#9ba8b8','#d3dedd'],bronze=['#442a38','#84503c','#b9793f','#e3ad5a','#ffe4a0']
 const o=(moss=0)=>({tones:t,moss,power:6})
 return {
  name:'Warder',
  stones:{
   foot:rock(18,10,3,o()),shin:rock(14,14,5,o()),pelvis:rock(24,11,8,o()),belly:rock(23,12,11,o()),
   chest:rock(40,25,21,o(.24)),shoulder:rock(18,17,31,o(.2)),arm:rock(12,12,41,o()),forearm:rock(17,15,45,o()),
   fist:fistOf(20,18,52,t,{power:6}),boulder:stones.boulder
  },
  plates:[
   plateOf(24,18,3,bronze,[[1,8],[7,1],[18,1],[25,8],[25,19],[1,19]],towerRune,'#442a38'),
   plateOf(24,18,5,bronze,[[1,8],[7,1],[18,1],[25,8],[25,19],[1,19]],towerRune,'#442a38'),
   plateOf(28,25,7,bronze,[[1,1],[29,1],[29,14],[15,26],[1,14]],sunRune,'#442a38')
  ],
  spots:[[22,-59],[-22,-59],[1,-45]],drift:[14,-22,-2],
  shoulder:[21,-54],chest:[0,-47],core:[1,-46],head:[4,-68],
  face:{rows:[
   '......XYYX.....',
   '..XXXXXYOXXXX..',
   '.XSLLLLYOHHHHX.',
   'XDSLLLLYOLHHHHX',
   'XDSLLLLYOLLHHHX',
   'XDSSLLLYOLLLHHX',
   'XYYYYYYYYYYYYYX',
   'XXXXXXXXXXXXXXX',
   'XDXEEEXYOXEEEXX',
   'XDXXXXXYOXXXXXX',
   'XDSSLXXYOXXLLHX',
   'XDSXSLXYOXLXLHX',
   '.XDSXLXYOXXLHX.',
   '.XDSSLXYOXLLLX.',
   '..XDDSSYOLLLX..',
   '...XXXXXXXXX...'
  ],palette:{X:ink,H:t[4],L:t[3],S:t[2],D:t[1],Y:bronze[3],O:bronze[1]},eyes:['#6a3a35','#ffb04a','#ffd774']},
  glow:'#ff8a35',coreTones:warmCore,links:warmLink
 }
})()

// Ruin: lopsided and half reclaimed. One arm is far bigger than the other,
// part of the head is gone, and no two plates match.
golemDesigns.ruin=(()=>{
 const t=['#33363f','#535a58','#7d8576','#a8ab8e','#d6d2ac']
 const o=(moss=0,power=3)=>({tones:t,moss,power})
 const horn=carve(11,11,5,(x,y)=>{
  // Curls out from the temple and ends in a flat break.
  const mid=3+6*(y/11)**1.6,w=2.1+1.5*y/11
  return y>1&&Math.abs(x-mid)<w?tint(t,(x>mid?3.8:2.2)-(y%3===0?1.1:0)):null
 })
 return {
  name:'Ruin',
  stones:{
   foot:rock(18,10,3,o(.2)),shin:rock(14,12,5,o()),pelvis:rock(23,11,8,o()),belly:rock(26,14,11,o(.1)),
   chest:rock(43,27,27,o(.45,2.7)),shoulder:rock(24,22,31,o(.42)),shoulderFar:rock(16,15,33,o(.3)),
   arm:rock(15,13,41,o(.15)),armFar:rock(11,10,43,o()),forearm:rock(20,17,45,o(.25)),forearmFar:rock(13,12,47,o()),
   fist:fistOf(27,23,52,t,{moss:.2}),fistFar:fistOf(17,15,54,t),
   vines:mossTuft(7,17,3),vines2:mossTuft(6,12,7),horn,boulder:stones.boulder
  },
  plates:[
   rock(29,18,61,{tones:carved,moss:.2,rune:knotRune}),
   rock(19,13,66,{tones:carved}),
   rock(23,18,70,{tones:carved,power:2.4,rune:['Y..Y...','.Y.Y...','..YY...','YYY.Y..','..YYY..','.Y.....','Y......']})
  ],
  spots:[[27,-61],[-19,-56],[-1,-43]],drift:[8,-22,-2],
  shoulder:[23,-54],chest:[0,-46],core:[1,-44],head:[5,-65],
  behind:[['horn',-5,-72,1.2]],front:[['vines',16,-33,1],['vines2',-17,-33,1]],
  face:{rows:[
   '..XXXXXX.........',
   '.XMMHHHHXX.......',
   'XSMMLLLHHHX......',
   'XSSLMLLLLHHXX....',
   'XSLLHHHHHHHHHX...',
   'XDXXXXXXXXXXXXXX.',
   'XDSDEEEDDDDEEDSX.',
   'XDSDEEEDSLSDDSLX.',
   '.XDSDDDSLLLSSLLX.',
   '.XDSSXXXXXXXXLLX.',
   '.XMDSXLXXSXXLLX..',
   '..XMDDSSSSLLLX...',
   '...XMXXXXXXXX....'
  ],palette:{X:ink,H:t[4],L:t[3],S:t[2],D:t[0],M:'#6f8b49'},eyes:['#6a3a35','#ffb04a','#ffd774']},
  glow:'#ff8a35',coreTones:warmCore,links:warmLink
 }
})()
for(const name of ['vines','vines2'])golemDesigns.ruin.stones[name].soft=true
const defaultGolem='sentinel'
let golemDesign=golemDesigns[new URLSearchParams(location.search).get('golem')]||golemDesigns[defaultGolem]
