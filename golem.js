// Level 4. A courtyard statue held together by the light in its chest. Plain
// steel barely marks the carved armour. Parries charge the sword, and charged
// hits crack the plates off until the core is bare.
const golemPlates=3,golemStagger=2.5
const golemAttacks={
 fist:{damage:10},
 hammer:{damage:20},
 boulder:{damage:20},
 stomp:{damage:20,red:true}
}
const golemPatterns={
 fists:[['fist',1],['hammer',.72]],
 boulder:[['boulder',1.35]],
 stomp:[['stomp',1.05]]
}
const moltenPatterns={
 fists:[['fist',.95],['fist',.46],['hammer',.72]],
 boulder:[['boulder',1.3],['boulder',.62]],
 stomp:[['stomp',1],['hammer',.78]]
}
function golemArmoured(o){return o.plates>0}
function scheduleGolem(o){
 if(!o.deck.length){
  o.deck=['fists','boulder','stomp']
  // Open with the fists, which teach the parry. Shuffle from then on.
  if(o.attack)for(let i=2;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[o.deck[i],o.deck[j]]=[o.deck[j],o.deck[i]]
  }
  if(o.deck[0]===o.attack)o.deck.push(o.deck.shift())
 }
 o.attack=o.deck.shift()
 let at=0
 o.attacks=(o.molten?moltenPatterns:golemPatterns)[o.attack].map(([kind,gap])=>{
  at+=gap
  return {kind,at,...golemAttacks[kind]}
 })
 // The armour climbs back on while he still has the strength to hold it.
 if(!golemDesign.plates)o.plates=0
 else if(!o.plates&&!o.molten){
  o.plates=golemPlates;o.reformAge=0
  noise(260,900,.5,.2)
 }
 o.parries=0;o.staggered=false
 slamBeats=[];slamTime=Infinity
 comboTimes=o.attacks.filter(a=>!a.red).map(a=>a.at)
 openingStart=at+.2
 openingLength=o.molten?.85:.95
 cycleTime=openingStart+openingLength+.15
}
function advanceGolem(o,dt){
 const prev=o.clock
 if(!o.wake&&golemDesign.sleeps){
  // The rock pile in the courtyard turns out not to be one.
  noise(240,70,.55,.42);beep(70,46,.5,.2);shakeAge=0;shakeStrength=2.4
  for(let i=0;i<22;i++)golemChips.push(chip(o.x-42+i*4,floor-2,i%3?undefined:'#7d9a4f'))
 }
 o.wake+=dt
 o.clock+=dt*(o.molten?1.12:1)
 if(o.clock>=cycleTime){
  o.clock-=cycleTime
  scheduleGolem(o)
 }
 const crossed=at=>prev<at&&o.clock>=at
 for(const a of o.attacks){
  if(a.kind==='boulder'){
   if(crossed(a.at-.92)){noise(420,120,.3,.3);shakeAge=0;shakeStrength=1}
   if(crossed(a.at-boulderFlight))noise(900,260,.3,.28)
  }else if(a.red){
   if(crossed(a.at-.6))noise(110,420,.42,.2)
  }else if(crossed(a.at-.14))noise(1500,260,.16,.3)
  if(!a.red&&crossed(a.at-.27))beep(1500,2100,.1,.06)
  if(!crossed(a.at))continue
  if(a.red){
   slamAge=0
   noise(800,75,.32,.6);beep(100,27,.28,.3)
   if(player.y>floor-waveHeight)incoming(a.damage,true)
  }else{
   if(a.kind==='boulder')shatterBoulder(player.x+7,floor-12)
   if(player.y>floor-20)incoming(a.damage,false)
  }
 }
}
function golemDanger(o){
 return o.attacks.some(a=>a.red&&o.clock>=a.at-.55&&o.clock<a.at)
}
// Called for a hit that lands in an opening. Returns the damage dealt.
function golemContact(u,o,power){
 if(!golemArmoured(o))return power
 if(!u.boost){
  noise(2600,900,.09,.3);beep(320,150,.1,.14)
  note(u.stamina?'ARMOUR HOLDS':'ARMOUR',.4)
  return u.combo===2?4:2
 }
 breakPlate(o)
 if(!o.plates)staggerGolem(o)
 return power
}
function breakPlate(o){
 const i=golemPlates-o.plates
 o.plates--
 o.fallen[i]={age:0}
 noise(3200,240,.26,.34);beep(170,60,.2,.2)
 for(let k=0;k<9;k++)golemChips.push(chip(o.x+o.dir*golemDesign.spots[i][0],floor+golemDesign.spots[i][1]))
}
function staggerGolem(o){
 o.staggered=true
 openingLength=Math.max(openingLength,o.clock-openingStart+golemStagger)
 cycleTime=openingStart+openingLength+.15
 shakeAge=0;shakeStrength=2.6
 beep(420,70,.5,.2,'sawtooth')
}
function meltGolem(o){
 o.molten=true;rageAge=0
 while(o.plates)breakPlate(o)
 if(!o.staggered)staggerGolem(o)
 o.deck=[]
 noise(180,1500,.6,.26)
}
function golemHint(o){
 if(openingAt(o.clock)){
  if(!golemArmoured(o))return o.staggered?'Core exposed  ·  Strike now':player.charges?`Sword ×${player.charges}  ·  +10 damage per hit`:'Guard down  ·  Strike now'
  return player.charges?`Sword ×${player.charges}  ·  Crack his armour`:'Armour holds  ·  Parry to charge your sword'
 }
 const next=o.attacks.find(a=>o.clock<a.at)
 if(!next)return 'Guard up  ·  Wait for an opening'
 if(next.red)return 'Jump the stomp'
 return next.kind==='boulder'?'Boulder  ·  Parry to charge your sword':'Stone fists  ·  Parry to charge your sword'
}

// Masonry. Each stone is carved once: a chipped block with flat facets, an
// outline and, separately, the fissures that glow once he starts to melt.
function seeded(s){return()=>(s=s*16807%2147483647)/2147483647}
const weathered=['#3a3550','#5a5468','#847d85','#aba394','#d8cfb5']
const carved=['#26304c','#3b4968','#58698a','#8296b0','#c0d2dc']
// Smooth value noise from 0 to 1.
function speckle(x,y,seed){
 const at=(i,j)=>{const v=Math.sin(i*127.1+j*311.7+seed*74.7)*43758.5;return v-Math.floor(v)}
 const i=Math.floor(x),j=Math.floor(y),u=(x-i)**2*(3-2*(x-i)),v=(y-j)**2*(3-2*(y-j))
 return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v
}
function rock(w,h,seed,{tones=weathered,moss=0,power=3.4,rune,grain=42,shape}={}){
 const rand=seeded(seed*7919+13),make=()=>{
  const el=document.createElement('canvas');el.width=w+2;el.height=h+2
  return el
 }
 const base=make(),glow=make(),g=base.getContext('2d'),k=glow.getContext('2d')
 const chips=Array.from({length:12},()=>rand()*.3)
 const inside=(x,y)=>{
  if(shape)return shape(x,y)
  const u=(x-w/2-.5)/(w/2),v=(y-h/2-.5)/(h/2)
  const a=(Math.atan2(v,u)/Math.PI+1)*6
  return Math.abs(u)**power+Math.abs(v)**power<1-chips[Math.floor(a)%12]
 }
 const facets=Array.from({length:Math.max(4,round(w*h/grain))},()=>{
  const x=rand()*w,y=rand()*h
  return {x,y,tone:3.1-2.5*y/h+.9*(x/w-.5)+1.3*(rand()-.5)}
 })
 for(let y=0;y<h+2;y++)for(let x=0;x<w+2;x++){
  if(!inside(x,y))continue
  let color=ink
  if(inside(x-1,y)&&inside(x+1,y)&&inside(x,y-1)&&inside(x,y+1)){
   const near=facets.map(f=>[Math.hypot(f.x-x,(f.y-y)*1.2),f]).sort((a,b)=>a[0]-b[0])
   let tone=round(near[0][1].tone)
   if(near[1][0]-near[0][0]<.8)tone--
   if(!inside(x,y-2)||!inside(x+2,y))tone++
   if(!inside(x,y+2))tone--
   color=tones[Math.max(0,Math.min(4,tone))]
   if(moss&&y<h*.42&&Math.sin(x*1.7+seed)*Math.sin(y*2.1+x*.6)+moss>.75-(h*.42-y)*.09)
    {
     // Broad stones need clumps, or the moss turns into a weave.
     const clump=1.6*speckle(x/4,y/3.2,seed)+.9*speckle(x/1.6,y/1.4,seed+9)-1.6*y/h-.45
     color=grain<100?(x+y)%3?'#6f8b49':'#a3b45c':clump>.75?'#a3b45c':clump>-.35?'#7d9a4f':clump>-1.2?'#5b7a45':'#41573c'
    }
  }
  g.fillStyle=color;g.fillRect(x,y,1,1)
 }
 // A wandering fissure with one branch.
 for(let n=0;n<(w>20?3:2);n++){
  let x=w*(.25+.5*rand()),y=2+rand()*3,lean=rand()-.5
  while(y<h-1){
   if(inside(x-1,y)&&inside(x+1,y)&&inside(x,y+1)){
    k.fillStyle=n?'#ff8a35':'#ffc861';k.fillRect(round(x),round(y),1,1)
   }
   y+=.8;x+=lean+1.5*(rand()-.5)
   if(rand()<.2)lean=-lean
  }
 }
 if(rune){
  g.fillStyle='#e2b566'
  rune.forEach((row,j)=>[...row].forEach((v,i)=>{
   if(v!=='.')g.fillRect(round(w/2-row.length/2)+1+i,round(h/2-rune.length/2)+1+j,1,1)
  }))
 }
 return {base,glow,w,h}
}
const stones={
 foot:rock(17,10,3,{moss:.1}),shin:rock(13,12,5),pelvis:rock(22,11,8),
 belly:rock(25,13,11),chest:rock(40,25,21,{moss:.34,power:3}),
 shoulder:rock(17,16,31,{moss:.3}),arm:rock(12,11,41),forearm:rock(15,13,45),
 boulder:rock(18,16,71,{moss:.2,power:2.4})
}
const fistStone=(()=>{
 const s=rock(20,17,52),g=s.base.getContext('2d')
 // Knuckles on the leading edge and a thumb folded underneath.
 for(const y of [5,9,13]){g.fillStyle=ink;g.fillRect(12,y,7,1);g.fillStyle=weathered[4];g.fillRect(13,y+1,5,1)}
 g.fillStyle=weathered[0];g.fillRect(11,4,1,11)
 return s
})()
const plateStones=[
 rock(23,15,61,{tones:carved,rune:['..Y..','.Y.Y.','Y.Y.Y','.Y.Y.','..Y..']}),
 rock(23,15,64,{tones:carved,rune:['..Y..','.Y.Y.','Y.Y.Y','.Y.Y.','..Y..']}),
 rock(25,19,68,{tones:carved,power:2.8,rune:['Y..Y..Y','.Y.Y.Y.','..YYY..','YYY.YYY','..YYY..','.Y.Y.Y.','Y..Y..Y']})
]
const golemFace=[
 '...XXXXXXXXXXX...',
 '..XLLHHHHHHHHHX..',
 '.XSSLLLLLLLLHHHX.',
 '.XSSSLLMMLLLLLHX.',
 'XSSLLLHHHHHHHHHHX',
 'XDXXXXXXXXXXXXXXX',
 'XDSDEEDDDDDDEEDSX',
 'XDSDEEDSLLSDEEDLX',
 '.XDSSSSSLLLSLLLX.',
 '.XDSSXXXXXXXXLLX.',
 '.XDDSLSXLLXLLHLX.',
 '..XDDSSSSLLLLLX..',
 '...XXXXXXXXXXX...'
]
const boulderFlight=.36
let golemChips=[]
function chip(x,y,color){
 const a=Math.random()*6.3,v=20+Math.random()*50
 return {x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-45,life:.35+Math.random()*.3,size:1+Math.floor(Math.random()*3),color:color||weathered[1+Math.floor(Math.random()*4)]}
}
function shatterBoulder(x,y){
 for(let i=0;i<16;i++)golemChips.push(chip(x,y))
 noise(1100,120,.22,.34)
}
function updateGolemEffects(o,dt){
 o.reformAge+=dt
 for(const f of o.fallen)if(f)f.age+=dt
 for(const s of golemChips){
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=300*dt;s.life-=dt
  if(s.y>floor){s.y=floor;s.vy*=-.4;s.vx*=.6}
 }
 golemChips=golemChips.filter(s=>s.life>0)
}
const toward=(from,to,f)=>[from[0]+(to[0]-from[0])*f,from[1]+(to[1]-from[1])*f]
function golemPose(o){
 const t=o.clock,open=easeStep(t,openingStart-.12,openingStart+.1)*(1-easeStep(t,cycleTime-.24,cycleTime))
 const kneel=o.staggered?open:0
 const breath=reduced.matches?0:Math.sin(time*2.4)
 const p={dx:0,dy:round(breath*.7+3*open+5*kneel),foot:0,front:false,cock:null,
  near:toward([29,-31+breath],[26,-9],open),far:toward([-24,-29-breath],[-26,-9],open)}
 if(golemDesign.pose)golemDesign.pose(p,open,breath)
 else if(golemDesign.body)Object.assign(p,{near:toward([33,-34+2*breath],[32,-10],open),far:toward([-33,-33-2*breath],[-33,-10],open)})
 for(const a of o.attacks){
  const s=t-a.at
  if(a.kind==='boulder'){
   // Dig both hands in, heave the block overhead, then hurl it.
   const dig=easeStep(s,-1.12,-.92)*(1-easeStep(s,-.82,-.56))
   const heave=easeStep(s,-.82,-.56)*(1-easeStep(s,-.45,-.33))
   const hurl=easeStep(s,-.45,-.33)*(1-easeStep(s,-.18,.1))
   p.near=toward(toward(toward(p.near,[36,-7],dig),[13,-77],heave),[42,-52],hurl)
   p.far=toward(toward(toward(p.far,[20,-7],dig),[-9,-77],heave),[24,-56],hurl)
   p.dx+=5*dig-4*heave+6*hurl;p.dy+=6*dig-2*heave+2*hurl
   if(dig+heave+hurl>.4)p.front=true
  }else if(a.red){
   const lift=easeStep(s,-.62,-.22)*(1-easeStep(s,-.12,0))
   const land=easeStep(s,-.12,0)*(1-easeStep(s,.12,.42))
   p.foot=Math.max(p.foot,22*lift)
   // A closed shell stays shut and drops as one stone.
   if(!golemDesign.shell){
    p.near=toward(toward(p.near,[31,-58],lift),[33,-16],land)
    p.far=toward(toward(p.far,[-34,-58],lift),[-33,-16],land)
   }
   p.dx+=-6*lift+3*land;p.dy+=-3*lift+6*land
  }else{
   const quick=a.at-(o.attacks[o.attacks.indexOf(a)-1]?.at??-9)<.6
   const wind=easeStep(s,quick?-.4:-.62,-.24)*(1-easeStep(s,-.13,0))
   const hit=easeStep(s,-.13,0)*(1-easeStep(s,.1,.4))
   if(a.kind==='hammer'){
    // Both fists locked together overhead.
    p.near=toward(toward(p.near,[8,-79],wind),[43,-15],hit)
    p.far=toward(toward(p.far,[-7,-77],wind),[31,-19],hit)
    p.dx+=-6*wind+9*hit;p.dy+=-3*wind+5*hit
    if(wind+hit>.3)p.front=true
    if(wind>.5)p.cock=p.near
   }else{
    const lead=o.attacks.indexOf(a)%2===0
    if(lead)p.near=toward(toward(p.near,[13,-52],wind),[45,-20],hit)
    else p.far=toward(toward(p.far,[-37,-46],wind),[43,-24],hit)
    p.dx+=(lead?-3:-6)*wind+(lead?7:9)*hit;p.dy+=2*hit
    if(!lead&&hit>.3)p.front=true
    if(wind>.5)p.cock=lead?p.near:p.far
   }
  }
 }
 if(golemDesign.shell)for(const hand of [p.near,p.far])hand[1]=Math.max(-60,Math.min(-32,hand[1]))
 // Asleep he is sunk to the shoulders with both fists buried.
 p.sleep=golemDesign.sleeps&&o.hp?1-easeStep(o.wake,0,.42):0
 if(p.sleep){p.near=toward(p.near,[34,-3],p.sleep);p.far=toward(p.far,[-33,-2],p.sleep);p.dy=0}
 const recoil=impact*16
 p.dx-=recoil
 return p
}
// Lay the stones out back to front. The same list feeds the collapse.
function golemParts(o,p){
 const d=golemDesign,st=d.stones,parts=[],add=(stone,x,y,extra)=>parts.push({stone,x,y,...extra})
 if(d.body)return floatingParts(o,p,d,add,parts)
 const {dx,dy}=p,[sx,sy]=d.shoulder,shin=d.shinY??-14
 function arm(side,fist){
  const from=[side*sx+dx,sy+1+dy],elbow=[(from[0]+fist[0])/2+side*5,(from[1]+fist[1])/2+4]
  const at=f=>toward(toward(from,elbow,f),toward(elbow,fist,f),f)
  add(st.arm,...at(.34));add(st.forearm,...at(.68));add(st.fist,...fist)
 }
 if(!p.front)arm(-1,p.far)
 add(st.shin,-11+dx*.2,shin+dy*.5);add(st.foot,-12,-5)
 add(st.shin,11+dx*.2,shin+dy*.5-p.foot*.8);add(st.foot,13+p.foot*.2,-5-p.foot)
 add(st.pelvis,dx*.3,(d.pelvisY??-24)+dy*.8)
 add(st.belly,dx*.6,(d.bellyY??-33)+dy)
 add(st.shoulder,-sx+dx,sy+dy);add(st.shoulder,sx+dx,sy+dy)
 add(st.chest,d.chest[0]+dx,d.chest[1]+dy)
 add('core',d.core[0]+dx,d.core[1]+dy)
 for(const i of [1,2,0])if(golemPlates-o.plates<=i)add(d.plates[i],d.spots[i][0]+dx,d.spots[i][1]+dy,{plate:i})
 add('head',d.head[0]+dx*1.2,d.head[1]+dy*1.3+(o.staggered?3:0))
 if(p.front)arm(-1,p.far)
 arm(1,p.near)
 return parts
}
// A body of loose stones has no legs to stamp with, so the whole mass rises and
// drops. It hovers until the light falters, then settles on the paving.
function floatingParts(o,p,d,add,parts){
 // With legs he stamps one of them. Without, the whole mass has to drop.
 const lift=p.foot*(d.legs?.12:.75),float=reduced.matches?0:Math.sin(time*1.9)
 const sink=(o.staggered?d.hover||(d.sleeps?5:0):0)+(d.bury||27)*(p.sleep||0)
 const at=(x,y,follow=1)=>[x+p.dx*follow,y+(d.hover||d.sleeps?(d.sleeps?.7*(1-p.sleep):1.4)*float*follow:0)+Math.min(p.dy*follow,d.hover||(d.sleeps?4:0))*(o.staggered?0:1)+sink-lift]
 const stone=name=>typeof d.stones[name]==='function'?d.stones[name]():d.stones[name]
 const far=d.stones.fistFar||d.stones.fist,drop=d.shell?sink-lift:0
 if(d.shell||d.coreBehind)add('core',...at(...d.core))
 const arm=(side,hand,stone)=>{
  if(!stone||p.sleep>.5)return
  const from=at(side*d.shoulder[0],d.shoulder[1])
  add(stone,...toward(from,hand,.46))
 }
 if(!p.front){arm(-1,p.far,d.stones.armFar||d.stones.arm);add(far,p.far[0],p.far[1]+drop)}
 const buried=(d.bury||27)*(p.sleep||0)
 for(const [thigh,foot,x] of d.legs||[]){
  const up=x>0?p.foot*.85:0,bend=o.staggered?4:Math.min(4,p.dy*.5)
  // The knee swings out as the foot comes up.
  add(d.stones[thigh],x+p.dx*.35+up*.25,-17+bend*(1-(p.sleep||0))-up*.75+buried)
  add(d.stones[foot],x+(x>0?2:-2)+up*.3,-6-up+buried)
 }
 for(const [name,x,y,follow] of d.body)add(stone(name),...at(x,y,follow))
 if(d.seam)add('seam',...at(d.body[0][1],d.body[0][2]))
 else if(!d.shell&&!d.coreBehind)add('core',...at(...d.core))
 if(d.plates)for(const i of [1,0,2])if(golemPlates-o.plates<=i)add(d.plates[i],...at(...d.spots[i]),{plate:i})
 if(p.front){arm(-1,p.far,d.stones.armFar||d.stones.arm);add(far,p.far[0],p.far[1]+drop)}
 arm(1,p.near,d.stones.arm)
 add(d.stones.fist,p.near[0],p.near[1]+drop)
 return parts
}
// Break a big stone along seeded lines so it can come apart.
const shardCache=new Map()
function shardsOf(stone){
 if(!shardCache.has(stone)){
  const rand=seeded(stone.w*131+stone.h),n=Math.max(2,round(stone.w*stone.h/420)),W=stone.w+2,H=stone.h+2
  const seeds=Array.from({length:n},(_,i)=>[(.15+.7*rand())*W,(i+.5)/n*H])
  const data=stone.base.getContext('2d').getImageData(0,0,W,H).data
  const owner=(x,y)=>{
   if(x<0||y<0||x>=W||y>=H||!data[(y*W+x)*4+3])return -1
   let best=0,near=1e9
   seeds.forEach(([a,b],i)=>{const d=Math.hypot(a-x,b-y)+Math.sin(x*1.3+y*.8);if(d<near){near=d;best=i}})
   return best
  }
  const cells=seeds.map(()=>[])
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=owner(x,y);if(i>=0)cells[i].push([x,y])}
  shardCache.set(stone,cells.filter(list=>list.length>12).map(list=>{
   const xs=list.map(p=>p[0]),ys=list.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys)
   const w=Math.max(...xs)-x0+1,h=Math.max(...ys)-y0+1,make=()=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el}
   const base=make(),glow=make(),g=base.getContext('2d')
   for(const [x,y] of list){
    const i=owner(x,y),edge=owner(x+1,y)!==i||owner(x-1,y)!==i||owner(x,y+1)!==i||owner(x,y-1)!==i,k=(y*W+x)*4
    g.fillStyle=edge?ink:`rgb(${data[k]},${data[k+1]},${data[k+2]})`;g.fillRect(x-x0,y-y0,1,1)
   }
   glow.getContext('2d').drawImage(stone.glow,-x0,-y0)
   return {base,glow,w:w-2,h:h-2,ox:x0+w/2-W/2,oy:y0+h/2-H/2}
  }))
 }
 return shardCache.get(stone)
}
const stoneBody=()=>golemDesign.stones[golemDesign.body[0][0]]
function drawStone(stone,x,y,heat){
 const px=round(x-stone.w/2-1),py=round(y-stone.h/2-1)
 c.drawImage(stone.base,px,py)
 if(heat){c.save();c.globalAlpha*=heat;c.drawImage(stone.glow,px,py);c.restore()}
}
function drawCore(x,y,power,bare,shut=false){
 const [rim,deep,mid,bright,white]=golemDesign.coreTones
 // Nothing shows until he wakes.
 if(shut)return
 x=round(x);y=round(y)
 // The danger outline traces anything drawn, so hold the haze back for it.
 if(bare&&!golemDanger(enemy))drawGlow(x,y,20,golemDesign.glow,.45+.35*power)
 const size=golemDesign.coreSize||1,R=n=>round(n*size)
 disk(x,y,R(7),ink);disk(x,y,R(6),rim)
 disk(x,y,R(5),deep);disk(x,y,R(4),mid);disk(x,y,R(2+power),bright)
 if(power>.6)disk(x,y,1,white)
 if(bare)for(let i=0;i<4;i++){
  const a=time*3+i*Math.PI/2
  box(x+9*Math.cos(a),y+9*Math.sin(a),1,1,bright)
 }
}
function drawGolemHead(x,y,o){
 if(!golemDesign.face)return
 const {face,glow,coreTones}=golemDesign,mood=!o.hp||o.staggered?0:o.molten?2:1,eye=face.eyes[mood]
 x=round(x);y=round(y)
 const {rows,palette}=face
 sprite(x-Math.floor(rows[0].length/2),y-Math.floor(rows.length/2),rows,{...palette,E:eye})
 if(o.molten){box(x-2,y-6,1,2,glow);box(x-1,y-4,1,2,coreTones[3]);box(x+5,y+3,1,2,glow)}
}
function drawGolem(o){
 c.save();c.imageSmoothingEnabled=false
 c.translate(round(o.x),floor);c.scale(o.dir,1)
 if(!o.hp&&deathAge>=.09)drawGolemCollapse(o)
 else{
  const p=golemPose(o),parts=golemParts(o,p)
  const pulse=reduced.matches?.6:.6+.4*Math.sin(time*(o.molten?9:4))
  const heat=o.molten?.6+.4*pulse:0
  // Light holds the stones together. It shows through at every joint.
  const link=(a,b,n)=>{for(let i=0;i<=n;i++)disk(round(a[0]+(b[0]-a[0])*i/n),round(a[1]+(b[1]-a[1])*i/n),i%2?2:3,golemDesign.links[i%2])}
  const [sx,sy]=golemDesign.shoulder
  if(golemDesign.body){
   // Sparks run from the body out to each hand.
   const up=-p.foot*.75
   if(p.foot<1&&!p.sleep)for(const [side,hand] of [[-1,p.far],[1,p.near]])for(let i=0;i<7;i++){
    const f=((reduced.matches?0:time*.9)+i/7)%1,from=[side*sx*.6+p.dx,sy+p.dy+up]
    const [x,y]=toward(from,hand,f)
    disk(round(x),round(y+3*Math.sin(f*Math.PI)),i%2?0:1,golemDesign.links[1])
   }
   if(golemDesign.hover&&!o.staggered&&p.foot<1)for(let i=0;i<9;i++){
    const f=((reduced.matches?0:time*1.3)+i*.37)%1
    box(p.dx-18+i*4.5,-2-f*9,1,2,f<.5?golemDesign.links[1]:golemDesign.links[0])
   }
  }else{
   link([-sx+p.dx,sy+p.dy],p.far,7);link([sx+p.dx,sy+p.dy],p.near,7)
   link([p.dx*.3,-20],[p.dx,-50+p.dy],5)
  }
  if(p.sleep){c.beginPath();c.rect(-90,-190,180,191);c.clip()}
  for(const part of parts){
   let {x,y}=part
   if(part.stone==='seam'){
    // Banked while he guards, stoked when he is open, blazing when stunned.
    const open=openingAt(o.clock)&&state==='play'
    const power=(1-p.sleep)*((o.staggered?.92:o.molten?.74:open?.7:.42)+.1*pulse)
    if(p.sleep<.8)c.drawImage(golemDesign.seam(power,reduced.matches?0:Math.floor(time*7)),round(x-stoneBody().w/2-1),round(y-stoneBody().h/2-1))
   }else if(part.stone==='core')drawCore(x,y,pulse,!golemArmoured(o)&&!p.sleep,p.sleep>.5)
   else if(part.stone==='head')drawGolemHead(x,y,o)
   else{
    if(part.plate!==undefined&&o.reformAge<.6){
     // Loose plates lift off the paving and seat themselves again.
     const f=easeStep(o.reformAge,part.plate*.08,.42+part.plate*.08),rest=fallenPlate(part.plate,9)
     ;[x,y]=toward(rest,[x,y],f);y-=14*Math.sin(Math.PI*f)
    }
    drawStone(part.stone,x,y,part.plate===undefined?heat:0)
   }
  }
  // The same white glint that marks every blockable blow in the game.
  if(p.cock)for(const a of o.attacks){
   const f=1-Math.abs(o.clock-(a.at-.21))/.1
   if(a.red||a.kind==='boulder'||f<=0)continue
   const [x,y]=p.cock.map(round),r=round(9*f)
   box(x-r,y,2*r+1,1,'#ffffff');box(x,y-r,1,2*r+1,'#ffffff');disk(x,y,round(r*.35),sky)
  }
  if(o.staggered)for(let i=0;i<3;i++){
   const a=time*6+i*2.1
   const [hx,hy]=golemDesign.head
   const x=round(hx+1+p.dx+12*Math.cos(a)),y=round(hy-12+p.dy+3*Math.sin(a))
   box(x-2,y,5,1,gold);box(x,y-2,1,5,gold);box(x,y,1,1,ivory)
  }
 }
 c.restore()
}
// Where a plate has got to after falling for this long.
function fallenPlate(i,age){
 const [x,y]=golemDesign.spots[i],rest=1-golemDesign.plates[i].h/2
 const land=(16+Math.sqrt(16*16+4*260*(rest-y)))/520
 const b=Math.min(1,Math.max(0,(age-land)/.2))
 const f=Math.min(age,land+.2)
 return [x+golemDesign.drift[i]*f/(land+.2),age<land?y-16*age+260*age*age:rest-4*b*(1-b)*5]
}
function drawGolemPlates(o){
 if(!o.hp&&deathAge>=.09)return
 c.save();c.imageSmoothingEnabled=false
 c.translate(round(o.x),floor);c.scale(o.dir,1)
 o.fallen.forEach((f,i)=>{
  if(!f||golemPlates-o.plates<=i)return
  c.globalAlpha=o.molten?Math.max(0,1-Math.max(0,f.age-1.2)/.5):1
  drawStone(golemDesign.plates[i],...fallenPlate(i,f.age),0)
 })
 c.restore()
}
// The light goes out and the statue comes down from the feet up.
let golemRubble=null
function drawGolemCollapse(o){
 golemRubble??=golemParts(o,golemPose({...o,staggered:false})).flatMap(part=>
  golemDesign.body&&part.stone.w?shardsOf(part.stone).map(stone=>({...part,stone,x:part.x+stone.ox,y:part.y+stone.oy})):[part]
 ).map((part,i,all)=>{
  const w=part.stone.w||15,h=part.stone.h||13
  const spread=(i*37%all.length)/all.length-.5
  const layer=part.stone==='head'?0:Math.max(0,1-Math.abs(spread)*2.4)*(i%3)
  return {...part,vx:(part.x*.35+spread*46),rest:-h/2-layer*8,delay:.05+.22*Math.min(1,-part.y/80),w}
 })
 const t=deathAge-.09
 for(const part of golemRubble){
  const age=Math.max(0,t-part.delay),drop=Math.max(0,part.rest-part.y)
  const land=Math.sqrt(drop/230),b=Math.min(1,Math.max(0,(age-land)/.16))
  const f=Math.min(1,age/(land+.16))
  const x=part.x+part.vx*f*.5,y=age<land?part.y+230*age*age:Math.max(part.y,part.rest)-4*b*(1-b)*4
  if(part.stone==='seam')continue
  if(part.stone==='core'){
   const dim=Math.max(0,1-t/.8)
   if(dim){c.save();c.globalAlpha=dim;drawCore(x,Math.min(y,-7),dim,false);c.restore()}
  }else if(part.stone==='head')drawGolemHead(x,y,o)
  else drawStone(part.stone,x,y,o.molten||golemDesign.seam?Math.max(0,.9-1.4*t):0)
 }
 // Dust rolls out along the paving.
 const f=Math.min(1,Math.max(0,(t-.2)/.75))
 if(f>0&&f<1&&!reduced.matches){
  c.save();c.globalAlpha=.5*(1-f)
  for(const side of [-1,1])for(let i=0;i<7;i++)
   disk(round(side*(8+i*5+26*Math.sqrt(f))),round(-3-(i%3)*3-9*f),round((3+i%3)*(1.2-f*.5)),i%2?'#8a7f8c':'#b5a99f')
  c.restore()
 }
}
function drawBoulders(o){
 if(!o.hp)return
 c.save();c.imageSmoothingEnabled=false
 for(const a of o.attacks){
  if(a.kind!=='boulder')continue
  const s=o.clock-a.at
  if(s<-.95||s>=0)continue
  const p=golemPose(o)
  let x,y
  if(s<-boulderFlight){
   x=o.x+o.dir*(p.near[0]+p.far[0])/2;y=floor+(p.near[1]+p.far[1])/2-(s<-.8?0:6)
  }else{
   const f=1+s/boulderFlight,from=[o.x+o.dir*16,floor-78],to=[player.x+9,floor-12]
   ;[x,y]=toward(from,to,f);y-=10*Math.sin(Math.PI*f)
   if(!reduced.matches)for(let i=1;i<5;i++){
    const q=Math.max(0,f-i*.06),[tx,ty]=toward(from,to,q)
    box(tx+3*Math.sin(i*4),ty-10*Math.sin(Math.PI*q)-3,2,2,weathered[4-i%3])
   }
  }
  drawStone(golemDesign.stones.boulder,x,y,0)
  const f=1-Math.abs(s+.3)/.1
  if(f>0){
   const r=round(12*f)
   box(x-r,y,2*r+1,1,'#ffffff');box(x,y-r,1,2*r+1,'#ffffff');disk(round(x),round(y),round(r*.3),sky)
  }
 }
 c.restore()
}
function drawGolemChips(){
 for(const s of golemChips)box(s.x,s.y,s.size,s.size,s.color)
}

// An old castle courtyard at dusk, with the plinth he stepped down from.
function buildCourtyard(){
 const layer=document.createElement('canvas')
 layer.width=160;layer.height=290
 const g=layer.getContext('2d'),rand=seeded(4242)
 g.translate(8,120)
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(round(x),round(y),w,h)}
 function mound(x,y,rx,ry,cols,density=1){
  for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){
   const d=Math.hypot(i/rx,j/ry)+.22*Math.sin(i*1.9+j)*Math.sin(j*1.7-i*.4)
   if(d>1||rand()>density)continue
   const tone=(j/ry+i/rx*.4+1.2)*cols.length/2.6+Math.sin(i*2.3+j*3.1)*.7
   rect(x+i,y+j,1,1,cols[Math.max(0,Math.min(cols.length-1,Math.floor(tone)))])
  }
 }
 const sky=['#11102c','#191638','#261d49','#3a2758','#573363','#7d4168','#a95566','#d0755f','#eb9f69']
 for(let y=-120;y<70;y++)for(let x=-8;x<152;x++){
  const v=Math.max(0,Math.min(sky.length-1.01,((y+58)/118)*(sky.length-1)))
  const level=Math.floor(v)+(v%1>(bayer[(y&3)*4+(x&3)]+.5)/16?1:0)
  rect(x,y,1,1,sky[level])
 }
 for(let i=0;i<60;i++){
  const x=rand()*160-8,y=-118+rand()*108
  rect(x,y,1,1,i%5?'#8f86b8':'#f4e9d8')
 }
 // Moon with a soft halo and a few seas.
 ditherGlow(g,47,-4,30,30,'#ffd9b0',.4)
 for(let y=-10;y<=10;y++){const w=round(Math.sqrt(100-y*y));rect(47-w,-4+y,2*w+1,1,'#f3dcbc')}
 for(const [x,y,w] of [[43,-9,4],[49,-5,5],[44,-1,3],[50,2,3],[41,-4,2]]){rect(x,y,w,2,'#d9b69d');rect(x+1,y-1,w-1,1,'#e4c6aa')}
 for(const [x,y,w] of [[88,2,46],[20,14,40],[108,-22,30],[-8,-14,26]])for(let j=0;j<4;j++)for(let i=0;i<w;i++)
  if(ditherLevel(x+i,y+j,Math.sin(Math.PI*i/w)*(1-Math.abs(j-1.5)/3),3)>.5)rect(x+i,y+j,1,1,j<1?'#c77a77':'#7a4470')
 // Keep and towers against the afterglow.
 function tower(x,top,w,col,edge,roof){
  rect(x,top,w,80,col);rect(x,top,1,80,edge)
  rect(x-1,top,w+2,3,edge)
  if(roof)for(let j=0;j<roof;j++){const r=round((w/2+2)*j/roof);rect(x+w/2-r,top-roof+j,2*r+1,1,j%4===3?'#241a3c':'#4b2c50')}
  else for(let i=0;i<w;i+=4)rect(x+i,top-3,2,3,col)
 }
 tower(64,8,44,'#33244e','#4c3463',0)
 tower(58,-8,12,'#2c1f47','#533965',17)
 tower(98,-20,14,'#2c1f47','#533965',21)
 tower(82,-1,9,'#38274f','#5c3e69',12)
 for(const [x,y] of [[63,2],[104,-9],[104,4],[86,9],[74,18],[92,20]]){rect(x-1,y-1,3,5,'#1d1534');rect(x,y,1,3,'#ffc66b')}
 for(const [x,y] of [[64,-27],[105,-43]]){rect(x,y,1,4,'#20173a');rect(x+1,y,5,2,'#a43a4a');rect(x+1,y+2,3,1,'#a43a4a')}
 // Curtain wall with a cloister let into it.
 const dark='#231b36',wall='#4c3f5b',edge='#6c5873'
 for(let j=0;j<8;j++)for(let i=-1;i<11;i++){
  const x=i*17+(j%2)*8-8,y=34+j*10,n=(i*7+j*13)%5
  rect(x,y,17,10,dark)
  rect(x+1,y,15,9,n===0?'#554662':n===1?'#443853':wall)
  rect(x+1,y,15,1,edge)
  if(n===2)rect(x+5,y+4,3,1,dark)
 }
 for(let i=0;i<10;i++){const x=i*17-10;rect(x,25,11,9,dark);rect(x+1,25,9,9,wall);rect(x+1,25,9,1,'#c98d7d')}
 rect(-8,34,160,2,'#a87673');rect(-8,36,160,1,dark)
 for(const x of [18,72,126]){
  for(let y=52;y<110;y++){
   const r=17,w=y<69?round(Math.sqrt(r*r-(69-y)**2)):r
   rect(x-w-2,y,2*w+5,1,dark);rect(x-w-1,y,2*w+3,1,'#7b6580');rect(x-w+2,y,2*w-3,1,dark)
   if(w>4)rect(x-w+4,y,2*w-7,1,y<74?'#160f27':'#1c1430')
  }
  for(let i=-4;i<=4;i++){const a=(i+.5)*Math.PI/9;for(let r=14;r<19;r++)rect(x+r*Math.sin(a),69-r*Math.cos(a),1,1,dark)}
  rect(x-3,49,7,6,'#92788c');rect(x-3,49,7,1,'#c79a92')
  // Lamplight deep in the passage.
  ditherGlow(g,x,92,15,20,'#ff9b54',.5,(px,y)=>Math.abs(px-x)<13&&y<108)
  rect(x-1,82,3,4,'#ffcf80');rect(x,78,1,4,'#3b2a3f')
 }
 for(const x of [45,99]){
  rect(x-6,44,13,64,dark);rect(x-5,44,11,64,'#5b4a68');rect(x-5,44,2,64,'#8d7086');rect(x+3,44,3,64,'#463954')
  rect(x-8,42,17,5,'#8d7086');rect(x-8,42,17,1,'#c79a92');rect(x-8,102,17,6,'#6c5873');rect(x-8,102,17,1,'#a07f8c')
  for(let y=56;y<102;y+=12)rect(x-5,y,11,1,dark)
 }
 // Empty plinth: two broken stumps where the statue stood.
 rect(57,99,31,10,dark);rect(58,99,29,9,'#86768a');rect(58,99,29,1,'#d0aca0');rect(55,105,35,4,'#6c5b74');rect(55,105,35,1,'#a88b95')
 for(const x of [63,76]){rect(x,95,7,4,dark);rect(x+1,94,5,5,'#a2948f');rect(x+1,94,3,1,'#d8cfb5')}
 rect(68,102,9,1,'#4d405c');rect(70,104,5,1,'#4d405c')
 // Ivy spills over the battlements and hedges crowd the wall.
 for(const [x0,n,len] of [[-8,9,34],[52,5,18],[84,5,14],[134,8,40]])for(let i=0;i<n;i++){
  const x=x0+i*2.3,l=len*(.45+.55*rand())
  for(let j=0;j<l;j++){
   const px=x+Math.sin(j*.35+i)*1.6
   rect(px,34+j,1,1,'#3b4a38')
   if((j+i)%3)rect(px-1+(j%2)*2,34+j,2,1,(j*i)%4===0?'#8a9450':'#55693f')
  }
 }
 for(const [x,r] of [[34,8],[112,9],[146,11]])mound(x,104,r,r-1,['#87904d','#5e7442','#41573c','#2c3f36','#20302f'])
 // Autumn tree leaning in from the left.
 for(let j=0;j<78;j++){const x=-5+3*Math.sin(j*.06),w=j>66?6+(j-66)/2:4+(j<12?1:0);rect(x-1,32+j,w+2,1,ink);rect(x,32+j,w,1,'#5d3c42');rect(x,32+j,1,1,'#9a6153')}
 for(let j=0;j<24;j++){rect(0+j,44-j*.7,2,2,'#5d3c42')}
 for(const [x,y,rx,ry] of [[-2,14,23,15],[17,22,14,9],[-4,32,15,9]])mound(x,y,rx,ry,['#f0b061','#dd8149','#b95641','#87383f','#54273a'],.94)
 // Retaining wall under the courtyard.
 for(let j=0;j<6;j++)for(let i=-1;i<8;i++){
  const x=i*22+(j%2)*11-8,y=117+j*10
  rect(x,y,22,10,'#171127');rect(x+1,y,20,9,(i+j*2)%4?'#372c46':'#40334e');rect(x+1,y,20,1,'#54445f')
 }
 paintLedge(g,{top:'#75637a',far:'#5a4b65',joint:'#453850',lip:'#e0b3a0',shade:'#140e22'},[[34,'#ffb27a',.4],[112,'#ffb27a',.4]])
 // Roots and grass break up the paving.
 for(let i=0;i<34;i++){
  const x=(i*i*17)%158-7
  rect(x,ledgeLip-1-i%2,1,2+i%2,'#8c9650');rect(x+1,ledgeLip,2,1,'#5e7442');rect(x+1,ledgeLip+1,1,1+i%6,'#41573c')
 }
 for(let i=0;i<9;i++){const x=(i*41)%150-4;rect(x,ledgeTop+3+i%4,2,1,'#b95641');rect(x+1,ledgeTop+2+i%4,1,1,'#dd8149')}
 paintVignette(g)
 return layer
}
const courtyard=buildCourtyard()
function drawCourtyard(t){
 const phase=reduced.matches?0:t
 c.save();c.imageSmoothingEnabled=false
 // Leaves drift across in front of the wall.
 for(let i=0;i<13;i++){
  const f=(phase*(.05+.012*(i%4))+i*.31)%1
  const x=-8+f*130+(i*23%60)-10,y=18+f*92+5*Math.sin(f*19+i)
  if(y<floor-1)box(x,y,1+(Math.sin(phase*6+i*2)>0?1:0),1,i%3?'#dd8149':'#f0b061')
 }
 // Banners stir on the two piers.
 for(const x of [45,99])for(let j=0;j<27;j++){
  const sway=round(Math.sin(phase*2.2-j*.22+x)*j*.055),w=j<22?4:4-(j-21)*.8
  if(w<0)continue
  const px=x+sway,emblem=j>5&&j<16&&Math.abs(j-10.5)
  if(j<22||w>1){
   if(emblem!==false&&emblem<5.5)box(px-(emblem<2?2:0),51+j,emblem<2?5:1,1,gold)
   box(px-w,51+j,1,1,'#e0605a');box(px-w,51+j,2*w+1,1,j%9===8?'#7d2740':'#a7314a')
  }else for(const s of [-1,1])box(px+s*3-1,51+j,2,1,'#a7314a')
 }
 const flicker=.22+(reduced.matches?0:.05*Math.sin(t*7))
 for(const x of [18,72,126])drawGlow(x,84,17,'#ff9b54',flicker)
 c.drawImage(courtyard,-8,-120)
 c.restore()
}
