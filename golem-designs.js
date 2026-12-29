// Bodies for the Stone Golem. A design supplies the stones, where they sit and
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
// Polished stone, shaded as a rounded solid.
function polished(w,h,seed,tones,{shape=oval(w,h,2.8),detail}={}){
 return carve(w,h,seed,(x,y)=>{
  if(!shape(x,y))return null
  const u=(x-w/2)/(w/2),v=(y-h/2)/(h/2)
  const t=2.5-1.35*v+.75*u-.5*(u*u+v*v)
  return detail?.(x,y,t)||tint(tones,t+((x+y)%2?.12:-.12))
 })
}
// Coursed masonry wrapped around a drum or a block.
function masonry(w,h,seed,tones,{shape=oval(w,h,7),course=5,brick=8,detail}={}){
 const hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7+seed*7.3)*43758.5;return v-Math.floor(v)}
 return carve(w,h,seed,(x,y)=>{
  if(!shape(x,y))return null
  const row=Math.floor(y/course),sx=x+(row%2)*Math.floor(brick/2),u=(x-w/2)/(w/2)
  const special=detail?.(x,y);if(special)return special
  if(y%course===0||sx%brick===0)return tint(tones,.9-.7*y/h+.5*u)
  return tint(tones,2.7-1.1*y/h+.9*u-.7*u*u+1.2*(hash(Math.floor(sx/brick),row)-.5)+(y%course===1?.6:0))
 })
}
// Cut crystal: a lit face and a shaded face meeting along a ridge.
function cut(w,h,seed,tones,points,{ridge=.5,inlay,heat}={}){
 const shape=within(points)
 return carve(w,h,seed,(x,y)=>{
  if(!shape(x,y))return null
  if(inlay?.(x,y))return '#f0c56a'
  const side=x/w-ridge-.12*Math.sin(y*.5)
  if(Math.abs(side)<.6/w)return tones[4]
  return tint(tones,(side>0?2.9:1.4)-1.3*y/h+.5*Math.sin(x*.9+y*.6)*(side>0?1:.5))
 },heat)
}
const warmCore=['#6a2b2f','#c9552f','#ff9a3d','#ffd774',ivory],warmLink=['#a8472f','#ffb04a']
const golemDesigns={}

// 1. The original: a rough field-stone sentinel in carved blue plates.
golemDesigns.sentinel={
 name:'Sentinel',stones:{...stones,fist:fistStone},plates:plateStones,
 spots:[[21,-59],[-21,-59],[4,-45]],drift:[14,-22,-2],
 shoulder:[20,-53],chest:[0,-47],core:[4,-45],head:[7,-66],
 face:{rows:golemFace,palette:{X:ink,H:weathered[4],L:weathered[3],S:weathered[2],D:weathered[0],M:'#6f8b49'},eyes:['#6a3a35','#ffb04a','#ffd774']},
 glow:'#ff8a35',coreTones:warmCore,links:warmLink
}

// 2. The castle itself, up and walking: turrets for shoulders under slate
// roofs, and a portcullis across the gate in its chest.
golemDesigns.keep=(()=>{
 const lime=['#453a4e','#6d5d6b','#9c8983','#cbb594','#f0dfb4'],slate=['#1f2b4a','#304673','#466aa0','#6f9acb','#b0d6ee']
 const iron='#2a2d44',ironLit='#7d88a8'
 const gate=(x,y)=>{const u=x-23,v=y-15;return Math.abs(u)<=8&&(v>=-3?v<=12:Math.hypot(u,v+3)<=8)}
 const turret=(x,y)=>x>=1&&x<=18&&y>=1&&y<=21&&(y>5||(x-1)%6<4)&&(y<8||(x>=2&&x<=17))
 const banded=(w,h,bands)=>({shape:oval(w,h,7),detail:(x,y)=>bands.includes(y)?iron:bands.includes(y+1)?ironLit:null})
 const roof=()=>carve(25,21,9,(x,y)=>{
  if(y<4)return Math.abs(x-13)<=1?'#f0c56a':null
  const r=(y-3)*.72
  if(Math.abs(x-13)>r)return null
  if(y>=20)return '#f0c56a'
  const row=Math.floor(y/3),scale=(x+row*2)%4===0||y%3===0
  return tint(slate,(scale?1:2.5)+1.3*(x-13)/r)
 })
 const cap=roof()
 return {
  name:'Living Keep',
  stones:{
   foot:masonry(19,10,3,lime,{shape:within([[3,1],[17,1],[20,11],[0,11]])}),shin:masonry(13,12,5,lime,banded(13,12,[3])),
   pelvis:masonry(24,10,8,lime),belly:masonry(22,13,11,lime,{course:4}),
   chest:masonry(42,28,21,lime,{shape:within([[1,1],[43,1],[43,14],[36,29],[8,29],[1,14]]),
    detail:(x,y)=>y<=2?lime[4]:gate(x,y)?'#1a1224':gate(x-1,y)||gate(x+1,y)||gate(x,y+1)?lime[4]:null}),
   shoulder:masonry(19,21,31,lime,{shape:turret,brick:6,detail:(x,y)=>x>=9&&x<=10&&y>10&&y<16?'#1a1224':null}),
   arm:masonry(12,11,41,lime,{brick:6}),forearm:masonry(16,14,45,lime,banded(16,14,[3,11])),
   fist:masonry(21,18,52,lime,{course:6,brick:10,detail:(x,y)=>x>16?(y%6===0?iron:ironLit):x===16?iron:null}),
   boulder:rock(18,16,71,{moss:.2,power:2.4})
  },
  plates:[cap,cap,carve(19,20,13,(x,y)=>{
   const u=x-10,v=y-8
   if(!(Math.abs(u)<=9&&(v>=0?v<=11:Math.hypot(u,v)<=9)))return null
   if(Math.abs(u)>7||Math.hypot(u,v)>7.4&&v<0)return '#e2ae58'
   if(u%3===0)return u>0?slate[4]:slate[3]
   return y%5===0?slate[2]:'#1a1b30'
  })],
  spots:[[22,-74],[-22,-74],[1,-45]],drift:[12,-18,-2],
  shoulder:[22,-55],chest:[0,-47],core:[1,-46],head:[3,-69],
  face:{rows:[
   'XXXX..XXXX..XXXX',
   'XHHX..XHHX..XHHX',
   'XLHXXXXLHXXXXLHX',
   'XSLLLLLLLLLLLLHX',
   'XXXXXXXXXXXXXXXX',
   '.XSLLLLLLLLLLHX.',
   '.XSLXXLLLLXXLHX.',
   '.XSXEEXLLXEEXHX.',
   '.XSXEEXLLXEEXHX.',
   '.XDXEEXSLXEEXLX.',
   '.XDSXXSSLLXXLLX.',
   '.XDSXXXXXXXXLLX.',
   '.XDSXIXIXIXXLLX.',
   '.XDDSSSSSLLLLLX.',
   '.XXXXXXXXXXXXXX.'
  ],palette:{X:ink,H:lime[4],L:lime[3],S:lime[2],D:lime[1],I:ironLit},eyes:['#6a3a35','#ffb04a','#ffd774']},
  glow:'#ff8a35',coreTones:warmCore,links:warmLink
 }
})()

// 3. A forgotten king in marble, still wearing his bronze and his cloak.
golemDesigns.king=(()=>{
 const marble=['#4d4a6b','#7f7c9b','#b3b0c2','#dcd8d8','#fffaf0'],bronze=['#442a38','#84503c','#c08040','#eab75c','#ffe9a6']
 const cloth=['#32142f','#561c38','#852a42','#b0404b','#d8695a']
 const vein=(x,y,t)=>Math.sin(x*.55+y*.9)+Math.sin(x*.21-y*.37)>1.72?tint(marble,t-1.2):null
 const torso=within([[2,3],[12,1],[27,1],[37,3],[39,12],[33,24],[30,28],[9,28],[6,24],[0,12]])
 const guard=(w,h)=>polished(w,h,7,bronze,{shape:within([[1,h*.55],[4,3],[w*.5,1],[w-2,3],[w+1,h*.55],[w-1,h+1],[3,h+1]]),
  detail:(x,y,t)=>y===h-2||y===h-5?bronze[0]:y===h-4?bronze[4]:Math.hypot(x-w/2,y-h*.4)<2.6?'#ffe9a6':Math.hypot(x-w/2,y-h*.4)<3.6?bronze[0]:null})
 return {
  name:'Marble King',
  stones:{
   foot:polished(18,9,3,marble,{shape:within([[2,1],[12,1],[19,7],[19,10],[1,10]]),detail:vein}),
   shin:polished(12,14,5,marble,{detail:(x,y,t)=>y<4?tint(bronze,t):y===4?ink:vein(x,y,t)}),
   pelvis:polished(24,14,8,bronze,{shape:within([[2,1],[23,1],[25,13],[21,15],[17,11],[13,15],[9,11],[4,15],[1,13]]),
    detail:(x,y)=>y<4?bronze[4]:x%5===0?bronze[0]:null}),
   belly:polished(22,12,11,marble,{detail:(x,y,t)=>x===11||y===6?tint(marble,t-1.3):vein(x,y,t)}),
   chest:polished(39,28,21,marble,{shape:torso,detail:(x,y,t)=>x===20&&y>6?tint(marble,t-1.4):(Math.abs(y-14-Math.abs(x-20)*-.12)<.6&&Math.abs(x-20)>3&&Math.abs(x-20)<14)?tint(marble,t-1.3):vein(x,y,t)}),
   shoulder:polished(17,17,31,marble,{detail:vein}),
   arm:polished(12,12,41,marble,{detail:vein}),
   forearm:polished(15,14,45,bronze,{detail:(x,y)=>x===4||x===12?bronze[0]:null}),
   fist:polished(18,16,52,marble,{shape:oval(18,16,3.4),detail:(x,y,t)=>x>10&&y>3&&y%4===0?marble[0]:x===10&&y>3&&y<13?marble[1]:null}),
   boulder:rock(18,16,71,{moss:.2,power:2.4}),
   cloak:carve(54,62,77,(x,y)=>{
    const f=y/62,half=13+13*f+2*Math.sin(y*.21),u=x-28+4*f
    if(Math.abs(u)>half||y>62-5*Math.abs(Math.sin(x*.43))-(x%11<2?6:0))return null
    const fold=Math.sin(u*.62+f*1.4)
    return tint(cloth,1.7+1.3*fold+.7*u/half-.8*f)
   })
  },
  plates:[guard(22,16),guard(22,16),polished(25,20,19,bronze,{
   shape:within([[1,2],[8,1],[13,4],[18,1],[26,2],[25,13],[13,22],[1,13]]),
   detail:(x,y)=>{const d=Math.hypot(x-13,y-10);return d<2.5?'#ffe9a6':d<3.5?bronze[0]:d<8&&Math.abs(((Math.atan2(y-10,x-13)/Math.PI*4+8)%1)-.5)<.13?bronze[4]:y===3?bronze[4]:null}
  })],
  spots:[[21,-59],[-21,-59],[1,-46]],drift:[14,-22,-2],
  shoulder:[20,-54],chest:[0,-47],core:[1,-46],head:[3,-69],behind:[['cloak',-5,-32,.7]],
  face:{rows:[
   '..Y....Y....Y..',
   '..YY..YYY..YY..',
   '..YOY.YRY.YOY..',
   '..YOYYYOYYYOY..',
   '..XYYYYYYYYYX..',
   '.XLLHHHHHHHHHX.',
   '.XSSSSLLLSSSHX.',
   '.XSDEESLSDEEHX.',
   '.XSDDDSLHDDDLX.',
   '.XSSLLSLHLLLLX.',
   '..XSHHHHHHHHX..',
   '..XSHXXXXXHHX..',
   '..XSSHHHHHSHX..',
   '..XSHSHSHSHHX..',
   '...XSHSHSHHX...',
   '....XSHHHHX....',
   '.....XXXXX.....'
  ],palette:{X:ink,H:marble[4],L:marble[3],S:marble[2],D:marble[0],Y:bronze[3],O:bronze[1],R:'#e0445a'},eyes:['#5a4a68','#ffb04a','#ffd774']},
  glow:'#ff9d3d',coreTones:warmCore,links:['#b57a3c','#ffe08a']
 }
})()

// 4. Something the forest claimed: a hunched boulder with a tree on its back
// and its head slung low between enormous arms.
golemDesigns.mossback=(()=>{
 const clay=['#2d2b33','#4b4744','#726b57','#a09571','#d3c795'],bark=['#2c1b26','#4e2f2e','#7b4b38','#ac7447','#dba967']
 const leaf=['#24382f','#3a5a35','#5f7f3a','#92a746','#cdd069']
 const slab=(w,h,seed)=>carve(w,h,seed,(x,y)=>{
  if(!oval(w,h,3)(x,y))return null
  const ring=Math.hypot((x-w*.45)/1.25,y-h*.55)
  if(y<5+2*Math.sin(x*.8))return tint(leaf,3.2-y*.5+Math.sin(x*1.3))
  return tint(bark,Math.floor(ring)%3===0?1:2.7+(x/w-.5)*1.4-y/h)
 })
 const mushroom=(x0,y0,r)=>(x,y)=>{
  const u=x-x0,v=y-y0
  if(v<=0&&v>-r&&Math.abs(u)<=Math.sqrt(r*r-v*v))return (u+v*2)%4===0?'#ffeccb':u>0?'#e0674f':'#a83d48'
  if(v>0&&v<4&&Math.abs(u)<=1)return '#e8d5b0'
  return null
 }
 const caps=[mushroom(9,13,5),mushroom(17,8,4),mushroom(49,15,4)]
 return {
  name:'Mossback',
  stones:{
   foot:rock(20,10,3,{tones:clay,moss:.2}),shin:rock(16,11,5,{tones:clay}),
   pelvis:rock(27,12,8,{tones:clay}),belly:rock(33,16,11,{tones:clay}),
   chest:rock(46,28,21,{tones:clay,power:2.6}),shoulder:rock(21,19,31,{tones:clay,moss:.35}),
   arm:rock(15,13,41,{tones:clay,moss:.25}),forearm:rock(19,16,45,{tones:clay,moss:.2}),
   fist:(()=>{const s=rock(24,20,52,{tones:clay,power:3}),g=s.base.getContext('2d')
    for(const y of [6,11,16]){g.fillStyle=ink;g.fillRect(15,y,8,1);g.fillStyle=clay[4];g.fillRect(16,y+1,6,1)}
    g.fillStyle=clay[0];g.fillRect(14,5,1,13);return s})(),
   boulder:rock(18,16,71,{moss:.2,power:2.4}),
   shell:carve(60,36,81,(x,y)=>{
    for(const cap of caps){const color=cap(x,y);if(color)return color}
    const u=(x-31)/29,v=(y-25)/16
    if(y>35||u*u+v*v>1)return null
    const clump=Math.sin(x*.7+Math.sin(y*.5)*2)+Math.sin(y*.9-x*.25)
    return tint(leaf,2.2-1.5*v+.8*u+clump*.75-1)
   }),
   tree:carve(34,34,83,(x,y)=>{
    const trunk=17+round(2*Math.sin(y*.2))
    if(y>17&&Math.abs(x-trunk)<=(y>29?3:1.6))return x>trunk?bark[3]:bark[1]
    for(const [a,b,r] of [[12,12,9],[22,10,9],[18,18,8]]){
     const d=Math.hypot(x-a,y-b)+1.2*Math.sin(x*1.7+y*.9)
     if(d<r)return tint(leaf,2.4-(y-b)*.2+(x-a)*.1+Math.sin(x*2.1+y*1.3)*.8)
    }
    return null
   })
  },
  plates:[slab(24,17,3),slab(24,17,5),slab(26,18,9)],
  spots:[[25,-53],[-25,-53],[0,-30]],drift:[10,-18,-2],
  shoulder:[24,-46],chest:[-1,-42],core:[0,-30],head:[14,-52],
  behind:[['tree',-10,-84,1.1],['shell',-5,-61,1]],
  pelvisY:-19,bellyY:-28,shinY:-12,
  face:{rows:[
   '......XXXXXXXXXXX......',
   '...XXXMMMHMMHHHHHXXX...',
   '..XMMLMLLLMLLLLHHHHHX..',
   '.XSLLLLLLLLLLLLLLLHHHX.',
   '.XSXXXXLLLLLLLLXXXXLHX.',
   'XSXDEEEXXLLLLXXEEEDXLHX',
   'XSXXDEEDXXLLXXDEEDXXLLX',
   'XDSSXXXXSSLLLSXXXXLLLLX',
   'XDSSSSSXDDLLDDXSSLLLLLX',
   '.XDWXXXXXXXXXXXXXXXWLX.',
   '.XDWWXDDDDDDDDDDDXWWLX.',
   '..XDWXSSSLLLLLLLLXWLX..',
   '..XDDDSSSSLLLLLLLLLX...',
   '...XXXDDSSSSSLLLXXX....',
   '......XXXXXXXXXX.......'
  ],palette:{X:ink,H:clay[4],L:clay[3],S:clay[2],D:clay[0],M:leaf[3],W:'#fff1c8'},eyes:['#4a3a35','#ffc24a','#fff09a']},
  glow:'#ffa23a',coreTones:['#5a3a22','#b5702a','#ffb52e','#ffe77a',ivory],links:['#5f7f3a','#cdd069']
 }
})()

// 5. Older than the castle: black glass slabs that hang in the air around a
// single eye. Gold sails take the place of armour.
golemDesigns.monolith=(()=>{
 const glass=['#17172b','#2b2b4d','#454878','#7079b2','#bcc6f2'],goldTones=['#4d2f3c','#97603c','#d29a47','#f3cb6b','#fff0b0']
 const heat=['#c65cff','#f3b8ff']
 const s=(w,h,seed,points,inlay)=>cut(w,h,seed,glass,points,{inlay,heat})
 const sail=points=>cut(24,24,7,goldTones,points,{ridge:.45})
 const lens=(x,y)=>Math.hypot(x-8.5,(y-11)*.62)
 return {
  name:'Monolith',
  stones:{
   foot:s(17,11,3,[[5,1],[14,1],[18,12],[1,12]]),shin:s(12,15,5,[[1,1],[12,1],[9,16],[5,16]]),
   pelvis:s(20,11,8,[[1,1],[21,1],[11,12]]),belly:s(14,12,11,[[7,0],[15,6],[7,13],[0,6]],(x,y)=>Math.abs(Math.abs(x-7)/7+Math.abs(y-6)/6-.55)<.09),
   chest:s(42,27,21,[[1,2],[14,1],[21,5],[29,1],[42,2],[34,18],[21,28],[9,18]],(x,y)=>y===5+Math.floor(Math.abs(x-21)*-.0)&&Math.abs(x-21)>9&&Math.abs(x-21)<17||Math.abs(y-8-Math.abs(x-21)*-.0-(14-Math.abs(x-21)))<.6&&Math.abs(x-21)>7),
   shoulder:s(15,16,31,[[8,0],[16,8],[8,17],[0,8]]),arm:s(9,13,41,[[5,0],[10,7],[5,14],[0,7]]),
   forearm:s(14,15,45,[[3,1],[12,1],[15,10],[7,16],[0,10]],(x,y)=>y===5),
   fist:s(20,18,52,[[4,1],[17,1],[21,9],[17,18],[4,18],[0,9]],(x,y)=>Math.abs(Math.hypot(x-10,y-9)-4)<.55),
   boulder:rock(18,16,71,{moss:.2,power:2.4}),
   head:s(17,22,61,[[9,0],[17,7],[15,17],[9,23],[2,17],[0,7]],(x,y)=>lens(x,y)>4.4&&lens(x,y)<5.4)
  },
  plates:[sail([[2,24],[3,9],[24,1],[18,14]]),sail([[23,24],[22,9],[1,1],[7,14]]),cut(24,20,9,goldTones,[[1,2],[12,6],[24,2],[20,12],[12,21],[5,12]])],
  spots:[[25,-64],[-25,-64],[0,-46]],drift:[12,-20,-2],
  shoulder:[22,-55],chest:[0,-47],core:[0,-46],head:[2,-74],halo:true,
  face:{stone:'head',eyes:['#3a2a55','#d98cff','#ffd9ff']},
  glow:'#b45cff',coreTones:['#3b1c5c','#7d3bb5','#c878ff','#f3c9ff','#ffffff'],links:['#5d2f94','#d98cff']
 }
})()
for(const [design,name] of [['king','cloak'],['mossback','shell'],['mossback','tree']])golemDesigns[design].stones[name].soft=true
golemDesigns.king.stones.cloak.cloth=true
const defaultGolem='sentinel'
let golemDesign=golemDesigns[new URLSearchParams(location.search).get('golem')]||golemDesigns[defaultGolem]
