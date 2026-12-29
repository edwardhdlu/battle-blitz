// Level 4. A rock pile in the courtyard that gets up. A thin crack runs down
// his body and plain steel barely marks him. Parries charge the sword, and each
// charged hit breaks the crack wider until the third one splits him open.
const golemCracks=3,golemStagger=2.3
const golemAttacks={
 fist:{damage:10},
 hammer:{damage:20},
 boulder:{damage:20},
 stomp:{damage:20,red:true}
}
// Every chain hands over at least one parry, so no exchange is a dead end.
const golemPatterns={
 fists:[['fist',1],['hammer',1]],
 boulder:[['boulder',1.4],['fist',1.02]],
 stomp:[['stomp',1.05],['fist',1.02]]
}
const moltenPatterns={
 fists:[['fist',1],['fist',1],['hammer',1]],
 boulder:[['boulder',1.4],['boulder',1.38],['fist',1]],
 stomp:[['stomp',1.05],['hammer',1.02],['fist',1]]
}
const golemReset=.04
// At half health he splits for good and flies into a rage.
const meltHP=300
const rageSpeed=1.25
const roarLength=.8,meltTime=1.4
// He fights faster in a rage, but does not recover any sooner from being split.
function golemSpeed(o){return o.molten&&!o.staggered?rageSpeed:1}
// The glint keeps the same distance from the blow in real time.
function golemCue(o){return .21*golemSpeed(o)}
function golemArmoured(o){return o.cracks<golemCracks}
function scheduleGolem(o){
 if(!o.deck.length){
  o.deck=['fists','boulder','stomp']
  // Open with the fists, which teach the parry. Shuffle from then on.
  if(o.attack)for(let i=2;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[o.deck[i],o.deck[j]]=[o.deck[j],o.deck[i]]
  }
  if(o.deck[0]===o.attack)o.deck.push(o.deck.shift())
 }
 // The first chain waits for him to get up.
 let at=o.attack?0:.2
 o.attack=o.deck.shift()
 o.attacks=(o.molten?moltenPatterns:golemPatterns)[o.attack].map(([kind,gap])=>{
  at+=gap
  return {kind,at,...golemAttacks[kind]}
 })
 // He grinds shut again while he still has the strength to.
 if(!golemArmoured(o)&&!o.molten){
  o.cracks=0;o.closing=0
  noise(260,900,.5,.24);beep(60,110,.45,.14)
 }
 o.parries=0;o.staggered=false;o.broken=null;o.roar=false
 slamBeats=[];slamTime=Infinity
 comboTimes=o.attacks.filter(a=>!a.red).map(a=>a.at)
 openingStart=at+.13
 openingLength=o.molten?.72:.8
 cycleTime=openingStart+openingLength+golemReset
}
function advanceGolem(o,dt){
 const prev=o.clock
 if(!o.wake){
  // The rock pile in the courtyard turns out not to be one.
  noise(240,70,.55,.42);beep(70,46,.5,.2);shakeAge=0;shakeStrength=2.4
  for(let i=0;i<22;i++)golemChips.push(chip(o.x-42+i*4,floor-2,i%3?undefined:'#7d9a4f'))
 }
 o.wake+=dt
 o.clock+=dt*golemSpeed(o)
 if(o.clock>=cycleTime){
  o.clock-=cycleTime
  scheduleGolem(o)
 }
 const crossed=at=>prev<at&&o.clock>=at
 if(o.roar&&crossed(cycleTime-roarLength+.2)){
  // He comes back up roaring.
  golemFlare=0;shakeAge=0;shakeStrength=4
  noise(500,60,.7,.5);beep(120,38,.65,.3,'sawtooth')
  for(let i=0;i<18;i++)golemChips.push(chip(o.x-34+i*4,floor-70+i%4*6,emberRamp[3+i%4]))
 }
 if(crossed(openingStart)&&golemArmoured(o)&&!player.charges)cutOpening(o,.36)
 for(const a of o.attacks){
  if(a.kind==='boulder'){
   if(crossed(a.at-1.14)){noise(420,120,.3,.3);shakeAge=0;shakeStrength=1}
   if(crossed(a.at-boulderFlight))noise(900,260,.3,.28)
  }else if(a.red){
   if(crossed(a.at-.82))noise(90,380,.6,.2)
  }else if(crossed(a.at-.24))noise(1100,170,.27,.32)
  if(!a.red&&crossed(a.at-golemCue(o)-.06))beep(1500,2100,.1,.06)
  if(!crossed(a.at))continue
  if(a.red){
   slamAge=0
   noise(800,75,.32,.6);beep(100,27,.28,.3)
   if(player.y>floor-waveHeight)incoming(a.damage,true)
  }else{
   if(a.kind==='boulder')shatterBoulder(player.x+boulderReach-6,floor-14)
   if(player.y>floor-20)incoming(a.damage,false)
  }
 }
}
function golemDanger(o){
 return o.attacks.some(a=>a.red&&o.clock>=a.at-.7&&o.clock<a.at)
}
// He never guards, so every hit lands. Returns the damage dealt.
function golemContact(u,o,power){
 if(!golemArmoured(o))return power
 if(!u.boost){
  noise(2600,900,.09,.3);beep(320,150,.1,.14)
  note('TOO HARD',.4)
  return u.combo===2?2:1
 }
 widenCrack(o)
 if(!golemArmoured(o))staggerGolem(o)
 else if(!u.charges&&openingAt(o.clock))cutOpening(o,.16)
 return power
}
function widenCrack(o){
 o.cracks++;o.crackAge=0
 noise(3200,240,.26,.34);beep(170,60,.2,.2)
 for(let i=0;i<8+4*o.cracks;i++)golemChips.push(chip(o.x+o.dir*(9-i%5*2),floor-52+i%6*4,i%2?emberRamp[4+i%3]:undefined))
}
// Do not make the knight stand and wait out an opening he cannot use.
function cutOpening(o,remaining){
 openingLength=Math.min(openingLength,Math.max(0,o.clock-openingStart)+remaining)
 cycleTime=openingStart+openingLength+golemReset
}
function staggerGolem(o){
 if(o.clock<openingStart){
  // Splitting him in the middle of a chain puts a stop to the rest of it.
  dropBoulder(o)
  o.broken={at:o.clock,pose:golemPose(o)}
  o.attacks=o.attacks.filter(a=>a.at<=o.clock)
  comboTimes=comboTimes.filter(at=>at<=o.clock)
  openingStart=o.clock;openingLength=0
 }
 o.staggered=true
 openingLength=Math.max(openingLength,o.clock-openingStart+golemStagger)
 cycleTime=openingStart+openingLength+golemReset
 beep(420,70,.5,.2,'sawtooth')
}
// A block he is holding or has just thrown falls to pieces.
function dropBoulder(o){
 for(const a of o.attacks){
  const s=o.clock-a.at
  if(a.kind!=='boulder'||s<-1.14||s>=0)continue
  const [x,y]=boulderAt(o,s);shatterBoulder(x,y)
 }
}
// Bosses shrug off everything while they change. A ring of their own fire turns
// the sword aside, so it is plain that the hit did not land.
let wardHit=9
function warded(o){return level===4?o.roar:level===5&&!!o.summoning}
function turnAside(o){
 wardHit=0
 sparks(o.x-(level===4?34:22),floor-24);noise(3400,900,.1,.24);beep(980,520,.14,.14,'triangle')
}
function drawWard(o,[bright,mid,deep]){
 if(!o.hp||!warded(o))return
 const left=cycleTime-o.clock,grow=easeStep(level===4?o.rage:o.clock-o.summoning.at,0,.18)*easeStep(left,0,.16)
 const [rx,ry,cy]=level===4?[45,48,44]:[31,47,43],flash=Math.max(0,1-wardHit/.18),spin=reduced.matches?0:time*1.6
 c.save()
 for(let i=0;i<84;i++){
  const a=i/84*Math.PI*2,x=o.x+rx*grow*Math.cos(a),y=floor-cy+ry*grow*Math.sin(a)
  if(y>floor+1)continue
  // Brightest on the side facing the knight, and all along it when struck.
  const face=Math.max(0,-Math.cos(a)),beat=(i+Math.floor(spin*14))%7
  c.globalAlpha=grow*Math.min(1,.62+.38*face+flash)
  const s=flash>.3&&face>.3?3:beat<5?2:1
  box(round(x),round(y),s,s,flash>.2&&face>.2?'#ffffff':beat<2?bright:beat<5?mid:deep)
 }
 c.restore()
}
function meltGolem(o){
 o.molten=true;o.rage=0;o.roar=true;golemFlare=0
 while(golemArmoured(o))widenCrack(o)
 staggerGolem(o)
 // Nothing can touch him while he changes, so he does not linger over it.
 openingLength=o.clock-openingStart+meltTime
 cycleTime=openingStart+openingLength+golemReset
 o.deck=[]
 for(let i=0;i<20;i++)golemChips.push(chip(o.x-30+i*3,floor-60+i%5*8,emberRamp[3+i%4]))
 noise(180,1500,.6,.26)
}
function golemHint(o){
 if(o.roar)return 'Enraged  ·  Nothing can hurt him yet'
 if(openingAt(o.clock)){
  if(!golemArmoured(o))return player.charges?`Sword ×${player.charges}  ·  +10 damage per hit`:'Split open  ·  Strike now'
  return player.charges?`Sword ×${player.charges}  ·  Break the crack wider`:'Too hard  ·  Parry to charge your sword'
 }
 const next=o.attacks.find(a=>o.clock<a.at)
 if(!next)return 'Guard up  ·  Wait for an opening'
 if(next.red)return 'Jump the stomp'
 return next.kind==='boulder'?'Boulder  ·  Parry to charge your sword':'Stone fists  ·  Parry to charge your sword'
}

// Field stones, each painted once: flat facets inside an outline and,
// separately, the fissures that glow once he starts to melt.
function seeded(s){return()=>(s=s*16807%2147483647)/2147483647}
const granite=['#38323f','#5c535c','#857a78','#b0a38f','#dccfae'],dusk=['#2f2c3d','#4c4757','#716a74','#9a9088','#c8bca2']
// Smooth value noise from 0 to 1.
function speckle(x,y,seed){
 const at=(i,j)=>{const v=Math.sin(i*127.1+j*311.7+seed*74.7)*43758.5;return v-Math.floor(v)}
 const i=Math.floor(x),j=Math.floor(y),u=(x-i)**2*(3-2*(x-i)),v=(y-j)**2*(3-2*(y-j))
 return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v
}
const within=points=>(x,y)=>{
 let hit=false
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [a,b]=points[i],[u,v]=points[j]
  if((b>y+.5)!==(v>y+.5)&&x+.5<(u-a)*(y+.5-b)/(v-b)+a)hit=!hit
 }
 return hit
}
function rock(w,h,seed,points,tones=granite,moss=0,grain=110){
 // The first few draws are too alike between nearby seeds to use.
 const rand=seeded(seed*7919+13);for(let i=0;i<12;i++)rand()
 const base=document.createElement('canvas'),glow=document.createElement('canvas')
 base.width=glow.width=w+2;base.height=glow.height=h+2
 const g=base.getContext('2d'),k=glow.getContext('2d')
 const inside=within(points.map(([x,y])=>[x*w+1,y*h+1]))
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
   if(moss&&y<h*.42&&Math.sin(x*1.7+seed)*Math.sin(y*2.1+x*.6)+moss>.75-(h*.42-y)*.09){
    const clump=1.6*speckle(x/4,y/3.2,seed)+.9*speckle(x/1.6,y/1.4,seed+9)-1.6*y/h-.45
    color=clump>.75?'#a3b45c':clump>-.35?'#7d9a4f':clump>-1.2?'#5b7a45':'#41573c'
   }
  }
  g.fillStyle=color;g.fillRect(x,y,1,1)
 }
 // Wandering fissures.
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
 return {base,glow,w,h}
}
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
 body.light=(power,phase)=>{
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
 return body
}
const outline={
 lump:[[.03,.68],[.05,.42],[.2,.24],[.34,.05],[.6,0],[.82,.12],[.9,.32],[1,.55],[.95,.84],[.7,.98],[.3,1],[.1,.9]],
 round:[[.03,.55],[.07,.28],[.24,.07],[.5,0],[.77,.08],[.95,.3],[1,.58],[.88,.85],[.64,1],[.32,.98],[.1,.82]],
 slab:[[0,.58],[.07,.18],[.3,0],[.72,.06],[.96,.26],[1,.62],[.88,.96],[.42,1],[.08,.9]],
 block:[[.1,.03],[.62,0],[.94,.09],[1,.5],[.93,.95],[.5,1],[.05,.94],[0,.42]],
 chip:[[0,.42],[.22,.04],[.6,0],[1,.36],[.9,.78],[.5,1],[.14,.88]],
 anvil:[[.02,.2],[.2,.03],[.52,.07],[.84,0],[1,.17],[.97,.5],[.8,.8],[.63,1],[.3,.97],[.14,.76],[0,.5]]
}
// Nine stones: one for the body, two to a leg, a small one for each arm and a
// big one for each hand. No two sides match.
const golemStones={
 near:rock(37,24,25,outline.slab,granite,.12,120),nearArm:rock(14,16,27,outline.block),
 far:rock(28,28,29,outline.round,dusk,0,120),farArm:rock(13,11,31,outline.slab),
 nearThigh:rock(15,14,33,outline.round),nearFoot:rock(20,12,35,outline.block,dusk),
 farThigh:rock(18,13,37,outline.chip),farFoot:rock(24,10,39,outline.slab,dusk),
 boulder:rock(29,25,71,outline.lump,['#38222d','#6b4438','#9d6c4b','#cb9a66','#efcf95'],.14,90)
}
// The same body at each width of the crack: a hairline, two stages of damage,
// and split from top to bottom.
const golemBodies=[.2,.45,.74,1.12].map((width,stage)=>{
 const wide=path=>path.map(([x,y,w])=>[x,y,Math.max(.35,w*width)])
 const crack=wide([[52,3,.6],[47,9,1.8],[49,14,2.8],[41,20,5.6],[37,25,5.8],[38,30,3.2],[31,35,1.9],[29,42,.6]])
 const forks=[[[37,25,3],[29,23,1.4],[23,26,.6]],[[43,20,3],[52,24,1.3],[58,23,.5]]].map(wide)
 return hollowOut(rock(66,43,23,outline.anvil,dusk,.2,150),[crack,...forks.slice(0,Math.max(0,stage))],7)
})
function golemBody(o){
 // Closing runs back through the same stages.
 return golemBodies[Math.max(o.cracks,golemCracks-Math.floor(o.closing/.15),0)]
}
// Where the front of a boulder meets the shield.
const boulderReach=23
const boulderFlight=.5
// Both hands hold it up behind his shoulder, so the throw has room to travel.
const heldHigh=[[0,-79],[-28,-75]]
let golemChips=[]
function chip(x,y,color){
 const a=Math.random()*6.3,v=20+Math.random()*50
 return {x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-45,life:.35+Math.random()*.3,size:1+Math.floor(Math.random()*3),color:color||granite[1+Math.floor(Math.random()*4)]}
}
function shatterBoulder(x,y){
 for(let i=0;i<16;i++)golemChips.push(chip(x,y))
 noise(1100,120,.22,.34)
}
function updateGolemEffects(o,dt){
 wardHit+=dt;o.closing+=dt;o.crackAge+=dt;golemFlare+=dt
 if(o.molten)o.rage+=dt
 for(const s of golemChips){
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=300*dt;s.life-=dt
  if(s.y>floor){s.y=floor;s.vy*=-.4;s.vx*=.6}
 }
 golemChips=golemChips.filter(s=>s.life>0)
}
const toward=(from,to,f)=>[from[0]+(to[0]-from[0])*f,from[1]+(to[1]-from[1])*f]
function golemPose(o){
 const t=o.clock,open=easeStep(t,openingStart-.12,openingStart+.1)*(1-easeStep(t,cycleTime-.16,cycleTime))
 // Both fists go up for the roar that ends the split.
 const roarAt=cycleTime-roarLength
 const roar=o.roar?easeStep(t,roarAt,roarAt+.26)*(1-easeStep(t,cycleTime-.24,cycleTime-.02)):0
 const kneel=o.staggered?open*(1-roar):0
 const breath=reduced.matches?0:Math.sin(time*2.4)
 const p={dx:0,dy:round(breath*.7+3*open+5*kneel),foot:0,front:false,over:false,cock:null,
  // The hands hang nearly on the ground, too heavy to carry any higher.
  near:[28-2*open,-15+breath*.6+3*open],far:[-32,-15-breath*.6+3*open]}
 for(const a of o.attacks){
  const s=t-a.at
  if(a.kind==='boulder'){
   // Dig both hands in, heave the block overhead, then hurl it.
   // The hands let go at the start of the hurl and follow it through from behind.
   const dig=easeStep(s,-1.36,-1.12)*(1-easeStep(s,-1.04,-.74))
   const heave=easeStep(s,-1.04,-.74)*(1-easeStep(s,-boulderFlight,-.24))
   const hurl=easeStep(s,-boulderFlight,-.24)*(1-easeStep(s,-.02,.4))
   p.near=toward(toward(toward(p.near,[34,-7],dig),heldHigh[0],heave),[22,-58],hurl)
   p.far=toward(toward(toward(p.far,[18,-7],dig),heldHigh[1],heave),[-4,-62],hurl)
   p.dx+=5*dig-7*heave+7*hurl;p.dy+=6*dig-2*heave+2*hurl
   if(dig+heave+hurl>.4)p.front=true
  }else if(a.red){
   const lift=easeStep(s,-.92,-.32)*(1-easeStep(s,-.17,0))
   const land=easeStep(s,-.17,0)*(1-easeStep(s,.16,.6))
   p.foot=Math.max(p.foot,22*lift)
   p.near=toward(toward(p.near,[31,-58],lift),[33,-16],land)
   p.far=toward(toward(p.far,[-34,-58],lift),[-33,-16],land)
   p.dx+=-6*lift+3*land;p.dy+=-3*lift+6*land
  }else{
   // Haul back for as long as the previous blow allows, hang, then let go.
   const room=a.at-(o.attacks[o.attacks.indexOf(a)-1]?.at??0)
   const wind=easeStep(s,-Math.min(.98,room-.06),-.36)*(1-easeStep(s,-.24,0))
   const hit=easeStep(s,-.24,0)*(1-easeStep(s,.14,.6))
   if(a.kind==='hammer'){
    // Both fists locked together overhead.
    p.near=toward(toward(p.near,[8,-79],wind),[37,-15],hit)
    p.far=toward(toward(p.far,[-7,-77],wind),[25,-19],hit)
    p.dx+=-6*wind+9*hit;p.dy+=-3*wind+5*hit
    if(wind+hit>.3)p.front=true
    if(wind>.5)p.cock=p.near
   }else{
    const lead=o.attacks.indexOf(a)%2===0
    if(lead)p.near=toward(toward(p.near,[13,-52],wind),[36,-18],hit)
    else{
     // The far hand comes over the top, where it can be seen, and the near one
     // draws back to let it through.
     p.far=toward(toward(p.far,[-12,-75],wind),[40,-20],hit)
     p.near=toward(p.near,[17,-13],Math.max(wind,hit))
     if(wind>.45||hit>.02)p.over=true
    }
    p.dx+=(lead?-3:-6)*wind+(lead?7:9)*hit;p.dy+=2*hit
    if(wind>.5)p.cock=lead?p.near:p.far
   }
  }
 }
 p.roar=roar
 if(roar){
  const shiver=reduced.matches?0:Math.round(Math.sin(time*70))*roar
  p.near=toward(p.near,[31,-73],roar);p.far=toward(p.far,[-37,-71],roar)
  p.dx+=shiver;p.dy-=5*roar
 }
 if(o.broken){
  // Slump out of whatever he was doing.
  const f=easeStep(t,o.broken.at,o.broken.at+.22),was=o.broken.pose
  for(const key of ['near','far'])p[key]=toward(was[key],p[key],f)
  for(const key of ['dx','dy','foot'])p[key]=was[key]+(p[key]-was[key])*f
  if(f<.5){p.front=was.front;p.over=was.over}
 }
 // Asleep he is sunk to the shoulders with both fists buried.
 p.sleep=o.hp?1-easeStep(o.wake,0,.42):0
 if(p.sleep){p.near=toward(p.near,[34,-3],p.sleep);p.far=toward(p.far,[-33,-2],p.sleep);p.dy=0}
 const recoil=impact*16
 p.dx-=recoil
 return p
}
// Lay the stones out back to front. The same list feeds the collapse.
const golemBury=37
function golemParts(o,p){
 const parts=[],add=(stone,x,y,extra)=>parts.push({stone,x,y,...extra}),st=golemStones
 const buried=golemBury*p.sleep,sway=reduced.matches?0:.7*(1-p.sleep)*Math.sin(time*1.9)
 const settle=o.staggered?5-9*p.roar:Math.min(p.dy,4)
 const at=(x,y)=>[x+p.dx,y+sway+settle+buried-p.foot*.12]
 function arm(side,hand,upper,fist){
  // A buried arm is out of sight.
  if(p.sleep<=.5)add(upper,...toward(at(side*28,-48),hand,.46))
  add(fist,...hand)
 }
 if(!p.front&&!p.over)arm(-1,p.far,st.farArm,st.far)
 for(const [thigh,foot,side] of [[st.farThigh,st.farFoot,-1],[st.nearThigh,st.nearFoot,1]]){
  // He stamps with the near leg, and the knee swings out as the foot comes up.
  const x=side>0?14:-15,up=side>0?p.foot:0,bend=(o.staggered?4-4*p.roar:Math.min(4,p.dy*.5))*(1-p.sleep)
  add(thigh,x+p.dx*.35+up*.21,-17+bend-up*.64+buried)
  add(foot,x+2*side+up*.26,-6-up*.85+buried)
 }
 add(golemBody(o),...at(0,-42),{body:true})
 if(p.front&&!p.over)arm(-1,p.far,st.farArm,st.far)
 arm(1,p.near,st.nearArm,st.near)
 if(p.over)arm(-1,p.far,st.farArm,st.far)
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
    // Once the core is out, its hollow is only a broken face of plain rock.
    const hollow=data[k]===0x24&&data[k+1]===0x13&&data[k+2]===0x1f
    g.fillStyle=edge?ink:hollow?dusk[speckle(x/2.5,y/2.5,9)>.55?2:1]:`rgb(${data[k]},${data[k+1]},${data[k+2]})`;g.fillRect(x-x0,y-y0,1,1)
   }
   glow.getContext('2d').drawImage(stone.glow,-x0,-y0)
   return {base,glow,w:w-2,h:h-2,ox:x0+w/2-W/2,oy:y0+h/2-H/2}
  }))
 }
 return shardCache.get(stone)
}
// The same stone charred, with the moss burnt off it. Dark enough that the red
// outline of a stomp still stands out.
const bakedRamp=['#1d1019','#321620','#4f1f28','#76302c','#a8472f','#e07a3c']
function bakedOf(stone){
 if(!stone.baked){
  const W=stone.base.width,H=stone.base.height,el=document.createElement('canvas');el.width=W;el.height=H
  const g=el.getContext('2d'),d=stone.base.getContext('2d').getImageData(0,0,W,H).data
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const k=(y*W+x)*4;if(!d[k+3])continue
   const light=.3*d[k]+.59*d[k+1]+.11*d[k+2]
   // Leave the outlines and the hollow of the crack dark.
   const v=(light-34)/34+(ditherLevel(x,y,.5,2)-.5)*.5
   g.fillStyle=light<28?`rgb(${d[k]},${d[k+1]},${d[k+2]})`:bakedRamp[Math.max(0,Math.min(5,Math.floor(v)))]
   g.fillRect(x,y,1,1)
  }
  stone.baked=el
 }
 return stone.baked
}
function drawStone(stone,x,y,heat,bake=0){
 const px=round(x-stone.w/2-1),py=round(y-stone.h/2-1)
 c.drawImage(stone.base,px,py)
 if(bake>0){c.save();c.globalAlpha*=Math.min(1,bake);c.drawImage(bakedOf(stone),px,py);c.restore()}
 if(heat>0){c.save();c.globalAlpha*=heat;c.drawImage(stone.glow,px,py);c.restore()}
}
function drawGolem(o){
 c.save();c.imageSmoothingEnabled=false
 c.translate(round(o.x),floor);c.scale(o.dir,1)
 if(!o.hp&&deathAge>=.09)drawGolemCollapse(o)
 else{
  const p=golemPose(o),pulse=reduced.matches?.6:.6+.4*Math.sin(time*(o.molten?9:4))
  // Sparks run from the body out to each hand. The danger outline would trace
  // them, so they stop for a stomp.
  if(p.foot<1&&!p.sleep)for(const [side,hand] of [[-1,p.far],[1,p.near]])for(let i=0;i<7;i++){
   const f=((reduced.matches?0:time*.9)+i/7)%1,[x,y]=toward([side*17+p.dx,-48+p.dy],hand,f)
   disk(round(x),round(y+3*Math.sin(f*Math.PI)),i%2?0:1,'#ffb04a')
  }
  if(p.sleep){c.beginPath();c.rect(-90,-190,180,191);c.clip()}
  for(const {stone,x,y,body} of golemParts(o,p)){
   drawStone(stone,x,y,o.molten?.6+.4*pulse:0,o.molten?Math.floor(6*easeStep(o.rage,0,.55))/6:0)
   if(!body||p.sleep>=.8)continue
   // Banked while he guards, stoked when he is open, blazing when split.
   const stoked=state==='play'&&openingAt(o.clock)
   const power=(o.staggered?.92:o.molten?.74:stoked?.7:.42)+.1*pulse+.45*Math.max(0,1-o.crackAge/.35)
   c.drawImage(stone.light(power*(1-p.sleep),reduced.matches?0:Math.floor(time*7)),round(x-stone.w/2-1),round(y-stone.h/2-1))
  }
  // The same white glint that marks every blockable blow in the game.
  if(p.cock)for(const a of o.attacks){
   const f=1-Math.abs(o.clock-(a.at-golemCue(o)))/(.1*golemSpeed(o))
   if(a.red||a.kind==='boulder'||f<=0)continue
   const [x,y]=p.cock.map(round),r=round(9*f)
   box(x-r,y,2*r+1,1,'#ffffff');box(x,y-r,1,2*r+1,'#ffffff');disk(x,y,round(r*.35),sky)
  }
  if(o.staggered&&!o.roar)for(let i=0;i<3;i++){
   const a=time*6+i*2.1,x=round(3+p.dx+12*Math.cos(a)),y=round(-80+p.dy+3*Math.sin(a))
   box(x-2,y,5,1,gold);box(x,y-2,1,5,gold);box(x,y,1,1,ivory)
  }
 }
 c.restore()
}
// Settle the pieces from the bottom up, each on the ones already down, so that
// nothing is left hanging in the air.
function pileRubble(parts){
 const tops=new Map(),height=x=>tops.get(x)||0
 for(const part of [...parts].sort((a,b)=>b.y+b.stone.h/2-a.y-a.stone.h/2)){
  const {base}=part.stone,W=base.width,H=base.height,data=base.getContext('2d').getImageData(0,0,W,H).data
  const left=round(part.x+part.vx*.5-W/2),columns=[]
  for(let i=0;i<W;i++){
   let top=-1,bottom=-1
   for(let j=0;j<H;j++)if(data[(j*W+i)*4+3]){if(top<0)top=j;bottom=j}
   if(top>=0)columns.push({x:left+i,top:H/2-top,bottom:bottom+1-H/2})
  }
  // Bed it in until nearly all of its underside is supported.
  const seats=columns.map(col=>height(col.x)+col.bottom).sort((a,b)=>a-b)
  const lift=Math.max(...columns.map(col=>col.bottom),seats[Math.floor(seats.length*.06)])
  part.rest=Math.max(part.y,-lift)
  for(const col of columns)tops.set(col.x,Math.max(height(col.x),col.top-part.rest))
 }
 return parts
}
// The light goes out and he comes apart from the feet up.
let golemRubble=null
function drawGolemCollapse(o){
 golemRubble??=pileRubble(golemParts(o,golemPose({...o,staggered:false})).flatMap(part=>
  shardsOf(part.stone).map(stone=>({stone,x:part.x+stone.ox,y:part.y+stone.oy}))
 ).map((part,i,all)=>{
  const spread=(i*37%all.length)/all.length-.5
  return {...part,vx:part.x*.35+spread*46,delay:.05+.22*Math.min(1,-part.y/80)}
 }))
 const t=deathAge-.09
 for(const part of golemRubble){
  const age=Math.max(0,t-part.delay),drop=part.rest-part.y
  const land=Math.sqrt(drop/230),b=Math.min(1,Math.max(0,(age-land)/.16))
  const x=part.x+part.vx*Math.min(1,age/(land+.16))*.5
  const y=age<land?part.y+230*age*age:part.rest-16*b*(1-b)
  drawStone(part.stone,x,y,.9-1.4*t,o.molten?Math.ceil(6*(1-1.5*t))/6:0)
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
const boulderFrom=o=>[o.x+o.dir*(heldHigh[0][0]+heldHigh[1][0])/2,floor+(heldHigh[0][1]+heldHigh[1][1])/2-11]
// Steady across, falling under its own weight, so the arc can be read.
function boulderLob(o,q){
 const from=boulderFrom(o),to=[player.x+boulderReach,floor-14]
 return [from[0]+(to[0]-from[0])*q,from[1]-14*q+(to[1]-from[1]+14)*q*q]
}
function boulderAt(o,s){
 if(s>=-boulderFlight)return boulderLob(o,1+s/boulderFlight)
 const p=golemPose(o)
 return [o.x+o.dir*(p.near[0]+p.far[0])/2,floor+(p.near[1]+p.far[1])/2-(s<-1?2:11)]
}
function drawBoulders(o){
 if(!o.hp)return
 c.save();c.imageSmoothingEnabled=false
 for(const a of o.attacks){
  if(a.kind!=='boulder')continue
  const s=o.clock-a.at
  if(s<-1.14||s>=0)continue
  const [x,y]=boulderAt(o,s)
  if(s>=-boulderFlight&&!reduced.matches)for(let i=1;i<5;i++){
   const [tx,ty]=boulderLob(o,Math.max(0,1+s/boulderFlight-i*.07))
   box(tx+3*Math.sin(i*4),ty-3,2,2,granite[4-i%3])
  }
  drawStone(golemStones.boulder,x,y,0)
  const f=1-Math.abs(s+golemCue(o))/(.1*golemSpeed(o))
  if(f>0){
   const r=round(12*f)
   box(x-r,y,2*r+1,1,'#ffffff');box(x,y-r,1,2*r+1,'#ffffff');disk(round(x),round(y),round(r*.3),sky)
  }
 }
 c.restore()
}
// He burns for the rest of the fight, and it lights the wall behind him.
let golemFlare=9
function drawGolemGlow(o){
 if(!o.molten)return
 if(o.hp){
  // A crest of flame behind his shoulders. This is painted underneath what is
  // already there, so the hot middles go down before the red edges.
  const p=golemPose(o),grown=easeStep(o.rage,.1,.6),tick=reduced.matches?0:Math.floor(time*12),flare=1+.7*Math.max(0,1-golemFlare/.6)
  const tongues=Array.from({length:15},(_,i)=>{
   const tall=[11,17,13,21,15,24,18,26,17,22,14,19,12,15,9][i]
   return {x:-27+i*3.7,h:round((tall+9*(speckle(i*3.1,tick*.9,5)-.5))*grown*flare),lean:-3-5*speckle(i*2.3,tick*.35,8),phase:i}
  })
  for(const [scale,width,color] of [[.42,5,'#ffe08a'],[.7,7,'#ffa53f'],[1,9,'#e2532b'],[1.22,10,'#8f2a2b']])for(const q of tongues){
   const h=round(q.h*scale)
   for(let y=h>0?-3:0;y<h;y++){
    const f=Math.max(0,y/h),w=Math.max(1,round(width*(1-f)**.75))
    box(round(o.x+o.dir*(q.x+p.dx)-q.lean*f*f)-(w>>1),round(floor-57+p.dy-y),w,1,color)
   }
  }
 }
 const lit=(o.hp?easeStep(o.rage,0,.4):Math.max(0,1-deathAge*1.6))*(reduced.matches?1:.88+.12*Math.sin(time*11))
 if(lit>0)drawGlow(o.x,floor-46,78,'#ff5a24',.5*lit+.4*Math.max(0,1-golemFlare/.5))
}
function drawGolemFire(o){
 if(!o.molten||!o.hp)return
 const p=golemPose(o),lit=easeStep(o.rage,.1,.6)
 // Embers climb off him.
 if(!reduced.matches)for(let i=0;i<12;i++){
  const f=(time*.5+i*.618)%1
  if(f<lit)box(round(o.x-32+(i*17.3)%66+4*Math.sin(time*4+i*2.4)*f),round(floor-58+p.dy-54*f),1,f<.4?2:1,f<.35?'#ffe08a':f<.7?'#ff8a35':'#a8332a')
 }
 // A ring of cinders bursts off him when he splits, and again when he roars.
 const r=golemFlare/.45
 if(r<1)for(let i=0;i<40;i++){
  const a=i*Math.PI/20,d=18+74*Math.sqrt(r),s=r<.4?3:r<.75?2:1
  const x=o.x+Math.cos(a)*d,y=floor-44+Math.sin(a)*d*.72
  if(y<floor)box(round(x),round(y),s,s,r<.35?'#ffe79a':i%2?'#ff8a35':'#d1452c')
 }
}
function drawGolemChips(){
 for(const s of golemChips)box(s.x,s.y,s.size,s.size,s.color)
}

// An old castle courtyard at dusk, with an empty plinth and too many loose rocks.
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
