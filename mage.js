// Breaking the last crystal always plays out the same way: his spells go out, he hangs for
// a beat, drops, and is down for one full combo and a little over, never two.
const mageCrystalCount=5,mageStun=.95,mageHang=.12,mageFall=.44,mageRise=.26,mageClimb=.32
const mageAttacks={
 spikes:{name:'Bone Spikes',color:'#ffe39c',damage:20,height:16,duration:.09},
 wave:{name:'Necrotic Wave',color:'#68ffae',damage:10,height:12,duration:.06},
 strike:{name:'Scythe Strike',damage:20,height:0,duration:0},
 collapse:{name:'Grave Collapse',color:'#ff7845',damage:30,height:16,duration:.32}
}
// Each entry is an attack and its delay after the previous impact. The scythe
// is a strike, not a spell: the book can go on casting while he swings, and it
// can be blocked anywhere, including in mid-air.
const magePatterns=[
 [['spikes',1.25]],
 [['wave',1.25],['wave',.85]],
 [['strike',1.25]],
 [['wave',1.25],['strike',.26]],
 [['collapse',1.25]]
]
// A jump stays above the hazards for about .45s, so the scythe following one
// this closely has to be blocked before landing. Two swings in one chain are kept far
// enough apart that he is back at rest before he winds up again. Every chain leaves time to touch down
// before the next jump.
const overlappingChains=[
 [['spikes',1.25],['wave',.22],['strike',.10]],
 [['strike',1.25],['wave',.75],['strike',.42]],
 [['wave',1.25],['strike',.22],['collapse',.95]]
]
function startMageCycle(o){
 // He only has to climb at the start, or if he was brought down.
 o.rising=!o.attacks.length;o.dazed=!!o.broken
 if(!o.crystals)o.crystals=mageCrystalCount
 o.broken=null
 const patterns=o.phaseTwo?overlappingChains:magePatterns
 let at=0
 o.attacks=patterns[o.rotation++%patterns.length].map(([kind,gap])=>{
  at+=gap
  return {kind,at,...mageAttacks[kind]}
 })
 const last=o.attacks[o.attacks.length-1]
 openingStart=last.at+last.duration+.18
 // While a crystal holds him up he never lands, so there is no opening to wait for.
 openingLength=0
 cycleTime=openingStart+openingLength
 comboTimes=[];slamBeats=[];slamTime=Infinity
 o.parries=0
}
// He turns on the very hit that takes him to half health, still on his knees.
function enrageMage(o){
 o.phaseTwo=true;o.rotation=0;rageAge=0
 shakeAge=0;shakeStrength=3.4
 noise(260,2600,.5,.3);beep(420,70,.6,.24,'sawtooth')
}
function currentAttack(o){
 return o.attacks.find(s=>o.clock<s.at+s.duration+.15)
}
function attackActive(o,s){
 return o.clock<s.at+s.duration+.15
}
// Spells whose telegraph is showing, in the order they land.
function castingSpells(o){
 return o.attacks.filter(s=>s.height&&attackActive(o,s)&&s.at-o.clock<.72)
}
function mageDanger(o){
 // Hold the red outline back until a pending scythe has landed, so it never
 // asks for a jump while the answer is still a block.
 const block=o.attacks.find(s=>!s.height&&s.at>o.clock)
 return o.attacks.some(s=>s.height>0&&!(block&&block.at<s.at)&&
  s.at-o.clock<=(s.kind==='collapse'?.38:.51)&&o.clock<s.at+s.duration)
}
function advanceMage(o,dt){
 const prev=o.clock
 o.clock+=dt
 if(o.clock>=cycleTime){
  o.clock-=cycleTime
  startMageCycle(o)
 }
 if(mageStunned(o)){const f=Math.max(0,Math.min(1,(o.clock-o.broken.at-mageHang)/(mageFall-mageHang)));o.lift=round(o.broken.lift*(1-f*f))}
 else o.lift=round(21*(o.rising?easeStep(o.clock,0,mageClimb):1))
 if(!o.crystals&&prev<openingStart&&o.clock>=openingStart){
  shakeAge=0;shakeStrength=2.5
  sparks(o.x,floor-2);noise(390,60,.22,.4);beep(120,42,.2,.2)
 }
 for(const s of o.attacks){if(attackActive(o,s))advanceAttack(o,s,prev);if(mageStunned(o))break}
}
function advanceAttack(o,s,prev){
 // Spells hum as they charge. The scythe just cuts the air.
 if(s.height&&prev<s.at-.51&&o.clock>=s.at-.51)beep(230,490,.32,.1)
 if(!s.height&&prev<s.at-.13&&o.clock>=s.at-.13)noise(3100,420,.17,.3)
 if(s.kind==='strike'&&prev<s.at-glintLead-.06&&o.clock>=s.at-glintLead-.06)beep(1740,2450,.12,.08)
 if(o.clock<s.at)return
 if(prev<s.at){
  if(s.kind==='wave')mageWaves.push(o.clock-s.at)
  noise(s.height?470:2400,80,.2,.32)
  if(s.height){shakeAge=0;shakeStrength=s.kind==='collapse'?3:1.3}
 }
 // A lingering hazard can catch a late landing, but only hits once.
 if(s.hit||(o.clock>s.at+s.duration&&prev>=s.at))return
 if(s.height&&floor-player.y>=s.height)return
 s.hit=true
 incoming(s.damage,s.height>0,false)
}
function aerialReach(u,o){
 return o.crystals>0&&o.lift>=12&&floor-u.y>=14
}
function crystalPoint(o,i){
 const angle=(i-(o.crystals-1)/2)*.49
 const bob=round(1.5*Math.sin(time*3))
 return [o.x+round(30*Math.sin(angle)),floor-o.lift-42-round(28*Math.cos(angle))+bob]
}
// A spell cut off before it lands goes out in a puff where it was going to be.
let mageSmoke=[]
// Once a wave has reached the knight it belongs to nobody, and rolls on until it is out of
// sight. Each entry is the time since it arrived.
let mageWaves=[]
// Spells cut short, by the last crystal or by his death: they go back where they came from, harmless.
let mageSpent=[]
const waveX=t=>startX-t*134
// The spell written on each page, two to a book. A new one waits for the old one to fade.
// With one book the pages share out whatever is in the air. Enraged, the first book holds
// the first spell of a chain and the second book the second.
let magePages=[0,1,2,3].map(()=>({a:0}))
function updateMage(o,dt){
 for(const s of mageSmoke)s.age+=dt
 mageSmoke=mageSmoke.filter(s=>s.age<s.life)
 if(freeze>0)return
 for(const q of mageSpent){q.age+=dt;q.t=q.t<0?Math.min(-.05,q.t+dt*.5):q.t+dt}
 mageSpent=mageSpent.filter(q=>q.age<.3)
 mageWaves=mageWaves.map(t=>t+dt).filter(t=>waveX(t)>-50)
 const casting=o.hp?castingSpells(o):[]
 magePages.forEach((page,i)=>{
  const book=i>>1,mine=o.phaseTwo?o.attacks.filter(s=>s.height)[book]:book?null:casting[Math.min(i,casting.length-1)],next=casting.includes(mine)?mine:undefined
  if(page.spell!==next&&page.a>0)page.a=Math.max(0,page.a-dt/.18)
  else if(page.spell!==next)page.spell=next
  else if(next)page.a=Math.min(1,page.a+dt/.2)
 })
}
function fizzle(s,t){
 const x=s.kind==='wave'?waveX(t)+(t>0?10:0):startX,wide=s.kind==='collapse'?worldWidth/2:14
 for(let i=0;i<16;i++)mageSmoke.push({x:x+(Math.random()*2-1)*wide,y:floor-2-Math.random()*8,vx:Math.random()*16-8,vy:-10-Math.random()*20,age:-Math.random()*.08,life:.35+Math.random()*.3,color:s.color})
}
function cutSpells(o){
 for(const s of castingSpells(o)){
  const t=o.clock-s.at
  if(t<0){fizzle(s,t);mageSpent.push({s,t,age:0})}
  else if(s.kind!=='wave'){if(!o.hp)fizzle(s,t);mageSpent.push({s,t:Math.max(t,s.duration),age:0})}
 }
 // Nothing outlives him, not even a wave that has already gone by.
 if(!o.hp){for(const t of mageWaves){const s={...mageAttacks.wave,kind:'wave'};fizzle(s,t);mageSpent.push({s,t,age:0})}mageWaves=[]}
}
function mageClimbing(o){return o.dazed&&o.clock<mageClimb}
function mageStunned(o){return !o.crystals&&!!o.broken}
// How far he has gone down, from 0 on his feet to 1 on his knees.
function mageSlump(o){
 if(!mageStunned(o))return 0
 return easeStep(o.clock,openingStart-.1,openingStart+.08)*(1-easeStep(o.clock,cycleTime-mageRise,cycleTime))
}
// Broken by an aerial slash or by a perfect parry in mid-air.
function breakCrystal(o){
 player.stamina=Math.min(maxStamina,player.stamina+tick)
 const [x,y]=crystalPoint(o,o.crystals-1)
 o.crystals--
 o.shatter={x,y,start:time}
 beep(1200,2100,.13,.09)
 if(!o.crystals){
  o.broken={at:o.clock,lift:o.lift,pose:magePose(o)}
  cutSpells(o)
  o.attacks=[]
  openingStart=o.clock+mageFall
  openingLength=reeling(mageStun)
  cycleTime=openingStart+openingLength
  noise(1500,160,.4,.2);beep(520,110,.42,.12,'sawtooth')
  ringSteel(true)
 }
}
function mageContact(u,o){
 // From the moment the last crystal goes he can be cut, all the way down and all the way up.
 if(mageStunned(o))return o.clock<cycleTime
 if(mageClimbing(o))return true
 if(!aerialReach(u,o))return false
 // A greatsword goes through more than one.
 for(let i=kit().tiers?u.tier>2?3:2:1;i>0&&o.crystals>0;i--)breakCrystal(o)
 return true
}
function drawCrystals(o){
 const lit=aerialReach(player,o)
 for(let i=0;i<o.crystals;i++){
  const [x,cy]=crystalPoint(o,i)
  drawGlow(x,cy,lit?14:10,lit?'#d490ff':'#942bff',lit?.95:.6)
  for(let j=-5;j<=5;j++){
   const y=cy+j,w=round((5-Math.abs(j))*.7)
   box(x-w-1,y,2*w+3,1,ink)
   box(x-w,y,w+1,1,lit?'#f8ceff':'#d88aff')
   box(x+1,y,w,1,j<0?'#af4aff':'#7628ca')
   box(x-w,y,1,1,ivory)
  }
 }
 if(o.shatter){
  const f=(time-o.shatter.start)/.32
  if(f<1)for(let i=0;i<9;i++){
   const a=i*2.4
   const x=o.shatter.x+Math.cos(a)*f*16,y=o.shatter.y+Math.sin(a)*f*13+12*f*f
   box(x,y,1,Math.ceil(4*(1-f)),i%2?'#da8eff':ivory)
  }
 }
 if(!o.crystals&&openingAt(o.clock)){
  for(let i=0;i<3;i++){
   const a=time*6+i*2*Math.PI/3
   const x=o.x+1+11*Math.cos(a),y=floor-50+3*Math.sin(a)
   box(x-2,y,5,1,gold);box(x,y-2,1,5,ivory)
  }
 }
}
// Pose envelopes overlap so the cloak and weapon can settle between casts.
function magePose(o){
 const p={sweep:0,wind:0,raise:0,thrust:0,push:0,strike:-2,slump:mageSlump(o)}
 if(mageStunned(o)){
  // Whatever he was in the middle of goes slack.
  const slack=1-easeStep(o.clock,o.broken.at,o.broken.at+.24)
  for(const k of ['sweep','wind','raise','thrust','push'])p[k]=o.broken.pose[k]*slack
  if(slack)p.strike=o.broken.pose.strike>-.75&&p.sweep<.05?Math.min(-.3,o.broken.pose.strike):-2
  return p
 }
 let swinging=0
 for(const s of o.attacks){
  const t=o.clock-s.at
  if(t<-.75||t>.52)continue
  const release=1-easeStep(t,.07,.47)
  if(s.kind==='strike'){
   if(t>-.75&&(p.strike<-.75||Math.abs(t)<Math.abs(p.strike)))p.strike=t
   swinging=Math.max(swinging,easeStep(t,-.75,-.55)*(1-easeStep(t,.12,.47)))
   // Cocked early and held still, then one last pull back with the glint: that hitch
   // always means the blade is next.
   p.wind=Math.max(p.wind,(easeStep(t,-.74,-.52)+.42*easeStep(t,-.4,-.28))*release)
   p.sweep=Math.max(p.sweep,easeStep(t,-.17,.009)*release)
  }else{
   const power=s.kind==='collapse'?1.4:1
   const cast=easeStep(t,-.67,-.26)*(1-easeStep(t,-.18,.02))
   p.raise+=cast*power
   p.thrust+=easeStep(t,-.18,.02)*release*power
   if(s.kind==='wave')p.push=easeStep(t,-.49,-.30)*(1-easeStep(t,-.18,.16))
  }
 }
 // Both hands are on the scythe through a strike, so the book casts alone.
 for(const k of ['raise','thrust','push'])p[k]=Math.min(1.4,p[k])*(1-swinging)
 return p
}
const bookRunes={
 spikes:['..R..','.RRR.','R.R.R','..R..','..R..'],
 wave:['...RR','..R..','.R.R.','..R..','RR...'],
 collapse:['..R..','R.R.R','.RRR.','..R..','.R.R.']
}
let mageAura=[]
// Where his belongings were when last seen, so they can fall from there.
let mageThings={books:[],scythe:[0,0,0]}
function drawBookGlow(){
 const pulse=reduced.matches?0:Math.sin(time*11)
 for(const {x,y,color,a} of mageAura){c.save();c.globalAlpha*=(.68+.16*pulse)*a;drawGlow(x,y,24,color,1);c.restore()}
}
// Drawn on a bigger frame than his moves are planned on. Measured from his hem, and set
// back a little so the longer scythe comes down on the shield in front of the knight.
const lichSize=1.28,lichPart=.85,lichBack=4
const lichCloth=['#150c24','#281440','#401f66','#5c2f92','#8450c4','#b688f0']
const lichBone=['#5a4448','#9a8078','#d2bca4','#f4e6c8','#fffdf0'],lichWood=['#2a1a1c','#5a3a2c','#8c6440','#c09860'],lichSteel=['#2a3458','#5c70a4','#98acd8','#dce8ff','#ffffff']
function lichRobe(R,stage,glow){
 const G=clayGold,L=clayHide,cut=stage*1.8,hem=[[18,-3],[16,1],[14,-5],[11,0],[8,-6],[5,2],[2,-4],[-1,1],[-4,-5],[-7,2],[-10,-4],[-13,1],[-15,-4],[-17,-1]].map(([x,y],i)=>[x,y-(i%2?0:cut)-(stage>1&&i%5===2?6:0)-(stage>2&&i%4===1?7:0)])
 slab([...clayRound([[-16,-6],[-11,-20],[-8,-34],[0,-38],[8,-34],[12,-20],[17,-7]]).slice(0,-5),...hem],R.slice(0,5),{R:12,soft:R[0]})
 for(const P of [[[-6,-28],[-9,-14],[-12,-2]],[[-2,-24],[-3,-12],[-5,-2]],[[5,-26],[7,-12],[9,-3]],[[9,-24],[12,-12],[15,-2]]]){crease(P,R[0]);crease(P.map(([x,y])=>[x-1,y]),R[4]);crease(P.map(([x,y])=>[x+1,y]),R[1])}
 if(stage>1){crease([[-13,-10],[-8,-14],[-10,-9]],'#0b0d1b');crease([[8,-18],[13,-15]],'#0b0d1b')}
 slab([[-3.4,-33],[3.4,-33],[4.6,-16],[5,-7],[1,-4],[-3,-7],[-3.6,-16]],[R[0],R[1],R[2]],{R:4,soft:R[0]})
 crease([[-3,-32],[-3,-18],[-2.6,-8],[1,-5]],G[2]);crease([[3,-32],[4,-18],[4.4,-8],[1,-5]],G[2]);for(const y of [-20,-12])motif(['.G.','GYG','.G.'],0,y,{G:G[1],Y:G[3]})
 slab([[-9,-25],[10,-25],[10,-21.6],[-9.6,-21.6]],L,{R:2,soft:L[0]});puff([[-2,-26.6],[3,-26.6],[3.6,-20.4],[-2.4,-20.4]],G,{R:3,soft:G[0]});marks([[0,-24],[1,-24]],glow)
 crease([[8,-22],[9,-17],[10,-13]],G[2],3);motif(['.BB.','BXXB','BBBB','.BB.'],8,-15,{B:lichBone[3],X:'#1a1020'})
 puff([[-13,-28],[-10,-36],[0,-40],[10,-36],[14,-28],[8,-27],[4,-30],[0,-27],[-4,-30],[-8,-27]],R,{R:7,soft:R[0]})
 crease([[-12,-29],[-8,-28],[-4,-31],[0,-28],[4,-31],[8,-28],[13,-29]],G[2]);crease([[-8,-34],[-9,-30]],R[1]);crease([[6,-35],[8,-30]],R[1])
}
function lichSkull(stage,glow,x=0,y=0){
 const B=lichBone,D='#120a18'
 puff([[x-8,y+1],[x-7.6,y-4],[x-3,y-7],[x+2,y-5],[x+3.4,y],[x+1,y+3.6],[x-6,y+4]],B,{R:6,soft:B[0]});puff([[x-7,y+4],[x-3,y+3],[x+1,y+3],[x+.6,y+7],[x-3,y+8.6],[x-6.4,y+7.4]],B.slice(0,4),{R:4,soft:B[0]})
 for(const e of [-7,-1.4])motif(['XXXX',glow?'XCWX':'XXXX','.XX.'],x+e,y-2.6,{X:D,C:glow,W:'#fffdf0'})
 motif(['.X','XX'],x-4,y+1,{X:'#2a1a24'});motif(['BXBXBXB'],x-6,y+4,{B:B[4],X:B[0]});motif(['XBXBXB'],x-6,y+5,{B:B[3],X:B[0]})
 marks([[x+2,y+1],[x+2,y+2]],B[1])
 if(stage>0)crease([[x,y-6],[x-1,y-4],[x+1,y-3]],D)
 if(stage>1)crease([[x-5,y-6],[x-6,y-4],[x-4,y-3]],D)
 if(stage>2&&glow){crease([[x+1,y-3],[x+2,y-1],[x+1,y+1]],D);marks([[x,y-5],[x+1,y-4]],glow)}
}
function lichHead(R,stage,glow){
 puff([[-9,9],[-11,0],[-8,-8],[-1,-13],[6,-14],[13,-11],[10,-5],[11,3],[8,9],[0,12]],R,{R:9,soft:R[0]})
 crease([[3,-12],[8,-4],[8,6]],R[1]);crease([[1,-12],[6,-4],[6,7]],R[4]);crease([[-8,-7],[-2,-11.6],[5,-13]],R[5])
 if(stage){crease([[9,-11],[6,-8],[9,-6]],'#0b0d1b');if(stage>1)crease([[-4,-11],[-2,-8],[-5,-7]],'#0b0d1b');if(stage>2){crease([[9,4],[6,6],[8,9]],'#0b0d1b');crease([[4,-13],[3,-9]],'#0b0d1b')}}
 slab(clayRound([[-8,7],[-9,-1],[-6,-7],[0,-9],[5,-4],[5,4],[1,9],[-5,10]]),['#090512','#120a1e'],{R:5,edge:false})
 lichSkull(stage,glow)
 puff([[-2,9],[2,9],[3,13],[0,15],[-3,13]],clayGold,{R:3,spec:.3,soft:clayGold[0]});motif(['CW','CC'],0,11,{C:glow,W:'#fffdf0'})
}
function lichHand(){for(const [a,b] of [[-4,-4],[-5.4,-1.4],[-5,1.4],[-1.4,-5]])rod([[0,0,2],[a/2-.4,b/2-.4,1.8],[a,b,1.3]],lichBone.slice(1),{soft:lichBone[0]})}
const bookCovers=[['#3a1418','#6a2424','#9a3c30','#c86a40'],['#0e1c38','#1c3a62','#2f6290','#62a4c4']]
function lichBook(n){
 slab([[-12,-6],[0,-4],[12,-6],[12,7],[0,9],[-12,7]],bookCovers[n],{R:3})
 for(const s of [-1,1]){
  const top=[2,4,6,8,10,11].map(t=>[s*t,-5-2.3*Math.sin(t/11*Math.PI)]),low=[10,8,6,4,2].map(t=>[s*t,5-2*Math.sin(t/11*Math.PI)])
  slab([[s*.6,-5],...top,[s*11,4.6],...low,[s*.6,6.4]],['#8a6a50','#c8a878','#f0dcae','#fff8dc'],{R:7,soft:'#5a3a34'})
  for(let q=0;q<4;q++)for(let t=3;t<10;t++)if((t+q)%5)markAt(s*t,-4+q*2.5,!q&&s<0&&t>7?'#b8303c':'#a07850')
 }
 crease([[0,-5],[0,7]],'#7a5040');clayShade(clayTube([[1,6,2],[1,13,1.4]]),plume.slice(1),{edge:false})
}
// Shut, as it comes out from under his robe.
function lichShutBook(){
 slab([[-6,-8],[5,-8],[6,-7],[6,8],[-6,8]],bookCovers[1],{R:3,soft:bookCovers[1][0]});slab([[5,-6],[7,-6],[7,7],[5,7]],['#8a6a50','#c8a878','#f0dcae'],{R:2});crease([[-4,-7],[-4,7]],bookCovers[1][0])
 for(const y of [-6,6])crease([[-6,y],[5,y]],clayGold[2]);motif(['.G.','GYG','.G.'],0,-1,{G:clayGold[2],Y:clayGold[4]})
}
function drawSpellbook(x,y,n=0){
 const s=clayStamp('lichbook'+n,lichPart,1,()=>lichBook(n)),pages=magePages.slice(n*2,n*2+2)
 c.save();c.imageSmoothingEnabled=false;c.drawImage(clayPicture(s),x-s.ox,y-s.oy);c.restore()
 ;[-9,2].forEach((offset,i)=>{
  const {spell,a}=pages[i];if(!spell||!a)return
  const color=spell.color;c.save();c.globalAlpha*=a
  box(x+offset,y-5,8,9,ink);box(x+offset,y-5,8,9,color+'38');sprite(x+offset+2,y-3,bookRunes[spell.kind],{R:color});c.restore()
 })
 const lit=pages[0].a>=pages[1].a?pages[0]:pages[1]
 if(lit.spell&&lit.a)mageAura.push({x,y,color:lit.spell.color,a:lit.a})
}
// One book for each spell once he is enraged. The second comes out from under his robe,
// shut, swings round to its place and falls open.
const bookOut=.62
function drawBooks(o,x,y,slump){
 const bob=k=>reduced.matches?0:round(2*Math.sin(time*3+k)),low=v=>Math.min(v,floor-11),out=o.phaseTwo?easeStep(rageAge,.08,bookOut):0
 // One on either side of him, and neither follows every lean of his. The near one stays
 // above the knight's head even when its owner is on his knees.
 const home=o.x+lichBack+(x-o.x-lichBack)*(1-.7*out),h=round(y-22+4*slump)
 mageThings.books=[[round(home+27),low(h+bob(0))]]
 drawSpellbook(...mageThings.books[0])
 if(!out)return
 const to=[round(home-27),Math.min(h+2,floor-38)+bob(1.4)],bx=round(x-4+(to[0]-x+4)*out),by=round(y-14+(to[1]-y+14)*out+9*Math.sin(Math.PI*out))
 if(rageAge>=bookOut){mageThings.books.push(to);return drawSpellbook(...to,1)}
 const s=clayStamp('lichshut',lichPart,1,lichShutBook);c.save();c.imageSmoothingEnabled=false;c.drawImage(clayPicture(s),bx-s.ox,Math.min(by,floor-9)-s.oy);c.restore()
}
function lichFrame(o){
 const p=magePose(o)
 return {p,x:round(o.x+lichBack+4*p.wind+1*p.sweep+2*p.raise-3*p.thrust+impact*12),y:round(floor-1-o.lift+Math.sin(time*3)*1.4+(-3*p.wind+13*p.sweep-3*p.raise+3*p.thrust)*(o.lift?1:.5)+7*p.slump)}
}
function drawMage(o){
 mageAura=[]
 const {p,y,...at}=lichFrame(o),shiver=!reduced.matches&&p.slump&&cycleTime-o.clock<.34&&cycleTime-o.clock>mageRise*.5?round(Math.sin(time*70)):0,x=at.x+shiver,casting=castingSpells(o),glow=casting.length?casting[0].color:p.slump>.5?'#3a8c86':'#68ffe4',R=lichCloth,stage=wearStage(o.hp),key=stage+'|'+glow
 if(!o.hp&&deathAge>=.09){drawMageRemains(x,y,deathAge-.09,stage);return drawMageBones(x,y-39,deathAge-.09)}
 clayBegin(lichSize)
 const scythe=lichScythe(x,y,p,glow)
 scythe.behind()
 // Folds trail behind him, more so toward the hem.
 clayPress(clayStamp('lichrobe'+key,lichPart,1,()=>lichRobe(R,stage,glow)),0,0,R[0],j=>{const f=Math.max(0,Math.min(1,(j+30)/30));return f*f*(1.4+Math.sin(time*5-j*.3)*1.8*(reduced.matches?0:1)+10*p.sweep+5*p.push)})
 scythe.arms(R)
 clayPress(clayStamp('lichhead'+key,lichPart,1,()=>lichHead(R,stage,glow)),-1.6+p.wind-2*p.sweep-3.4*p.slump,-31+p.thrust-p.raise+4.4*p.slump,R[0])
 scythe.front(R)
 drawBooks(o,at.x,y,p.slump)
 // His hem folds under him when he goes down.
 c.save();c.beginPath();c.rect(-60,-300,300,300+floor+1);c.clip();clayShow(x,y);c.restore();scythe.light()
}
function lichScythe(X,Y,p,glow,loose){
 const t=p.strike,z=lichSize,S=lichSteel,B=lichBone,G=clayGold
 // Bare steel for a strike. Only spells colour the blade.
 if(t>-.75)glow='#c9f4ff'
 const angle=loose?loose[0]:-.64-.59*p.wind+3.26*p.sweep+.22*p.raise-.22*p.thrust+.7*p.slump,hx=loose?0:3+3*p.wind-9*p.sweep+4*p.raise+6*p.slump
 // Keep the cutting edge clear as the mage descends during recovery.
 const reach=Math.max(0,-26*Math.cos(angle),24*Math.sin(angle)-15*Math.cos(angle)),hy=loose?0:Math.min(-17-3*p.wind+2*p.sweep-3*p.slump,(floor-4-Y)/z-reach)
 if(!loose)mageThings.scythe=[X+hx*z,Y+hy*z,angle]
 const point=(l,w,a=angle)=>[hx-Math.sin(a)*l-Math.cos(a)*w,hy-Math.cos(a)*l+Math.sin(a)*w],front=point(-6,0),rear=point(6,0),both=t>-.75
 const free=[-12-7*p.push+2*p.slump,-20+6*p.thrust-9*p.raise+9*p.slump]
 function sleeve(from,to,R,near){
  const dx=to[0]-from[0],dy=to[1]-from[1],mid=[from[0]+dx*.62,from[1]+dy*.62+2.6]
  rod([[mid[0]-dx*.1,mid[1]-dy*.1,2.2],[...to,1.9]],B,{soft:B[0]})
  rod([[...from,6],[from[0]+dx*.3,from[1]+dy*.3+2,6.6],[...mid,8.4]],near?R:R.slice(0,5),{soft:R[0]})
  const l=Math.hypot(dx,dy+2)||1,nx=-(dy+2)/l,ny=dx/l;crease([[mid[0]+nx*3.8,mid[1]+ny*3.8],[mid[0]+dx/l*1.6,mid[1]+dy/l*1.6],[mid[0]-nx*3.8,mid[1]-ny*3.8]],G[2])
 }
 function shaft(a,b){rod([[...point(a,0),2],[...point((a+b)/2,0),2],[...point(b,0),2]],lichWood,{soft:lichWood[0]})}
 function blade(){
  const outer=[],inner=[];for(let j=0;j<=24;j+=3){const l=26+j*.32-j*j*.032;outer.push(point(l,j));inner.unshift(point(l-6*(1-j/24)-.3,j))}
  clayShade(clayFill([...clayCurve(outer,3),...clayCurve(inner,3)]),S,{R:4,gain:1.1})
  crease(inner,glow);crease(outer.map(([x,y])=>[x,y]),'#ffffff')
  for(const l of [20,23])puff([point(l-1,-1.6),point(l+1,-1.6),point(l+1,1.6),point(l-1,1.6)],G,{R:2,soft:G[0]})
  const [gx,gy]=point(25.4,0);puff([[gx-3.4,gy],[gx,gy-3.4],[gx+3.4,gy],[gx,gy+3.4]],G,{R:4,spec:.4,soft:G[0]});puff([[gx-2,gy],[gx,gy-2],[gx+2,gy],[gx,gy+2]],['#3a1a6a','#7038b8','#b078f0','#f0d8ff'],{R:2,soft:'#3a1a6a'});markAt(gx-.6,gy-.6,glow)
 }
 // In a swing the whole weapon passes in front of him.
 const swinging=p.sweep>.12
 return {
  behind(){if(!swinging){shaft(-17,27);blade()}},
  arms(R){if(!swinging){shaft(-17,8);const [x,y]=point(-16.5,0);puff([[x-1.8,y],[x,y-1.8],[x+1.8,y],[x,y+1.8]],G,{R:2,soft:G[0]})}},
  front(R){
   if(swinging){shaft(-17,27);blade()}
   sleeve([6,-22+4*p.slump],rear,R,false)
   if(both)sleeve([-6,-22],front,R,true)
   else{sleeve([-6+p.slump,-22+6*p.slump],free,R,true);clayPress(clayStamp('lichhand',lichPart,1,lichHand),free[0]-.6,free[1]-.2,B[0])}
   for(const [gx,gy] of both?[front,rear]:[rear])for(let k=0;k<3;k++){const q=-1.4+k*1.5,ux=-Math.sin(angle),uy=-Math.cos(angle);rod([[gx+ux*q-uy*1.5,gy+uy*q+ux*1.5,1.6],[gx+ux*q+uy*1.5,gy+uy*q-ux*1.5,1.6]],B.slice(1),{soft:B[0]})}
  },
  light(){
   const at=(l,w,a=angle)=>{const [x,y]=point(l,w,a);return [round(X+x*z),round(Y+y*z)]}
   if(!both){
    const r=round((4*p.raise+2*p.push)*1.2),x=round(X+(free[0]-3)*z),y=round(Y+(free[1]-3)*z)
    if(r){drawGlow(x,y,r+8,glow,.6);disk(x,y,r+2,glow+'55');disk(x,y,r,glow);disk(x,y,round(r*.48),ivory)}
   }
   if(t>-.17&&t<.105){
    c.save();c.globalAlpha=.85*(1-easeStep(t,.01,.105))
    for(let i=0;i<210;i++){const q=i/210,a=angle-q*Math.min(2.2,angle+1.23);line(...at(24+q*4,0,a),...at(29,0,a),q<.34?'#b4faff':'#539dea');box(...at(30,0,a),1,1,ivory)}
    c.restore()
   }
   if(t>-glintLead-.12&&t<.12-glintLead){
    const [gx,gy]=at(26,8),r=round(11*Math.sin(Math.PI*(t+glintLead+.12)/.24))
    disk(gx,gy,round(r*.62),'#91ebff66');disk(gx,gy,round(r*.32),'#ffffff');box(gx-r,gy,2*r+1,1,'#ffffff');box(gx,gy-r-1,1,2*r+3,'#ffffff')
   }
  }
 }
}
function drawMagic(o){
 for(const s of mageSmoke){const f=s.age/s.life;if(f<0||f>1)continue;c.globalAlpha=(1-f)*.8;disk(round(s.x+s.vx*s.age),round(s.y+s.vy*s.age),round(3*Math.sin(Math.PI*(.25+.7*f))),f<.3?s.color:'#4a4458')}
 c.globalAlpha=1
 // Grave-fire bursts out of him as he loses his temper.
 if(o.phaseTwo&&rageAge<.6){
  const f=rageAge/.6,y0=floor-o.lift-18
  if(f<.5)drawGlow(o.x,y0,34,'#ff4a5c',.9*(1-f*2))
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,d=8+44*Math.sqrt(f)+(i%2)*4,s=f<.45?3:f<.75?2:1
   const x=o.x+Math.cos(a)*d,y=y0+Math.sin(a)*d*.8
   if(y<floor)box(round(x),round(y),s,s,f<.3?'#ffe0c4':i%2?'#ff7968':'#ad315f')
  }
 }
 if(o.hp)drawCrystals(o)
 for(const t of mageWaves)drawNecroticWave(waveX(t),mageAttacks.wave.color)
 for(const q of mageSpent)drawSpell(q.s,q.t,1-easeStep(q.age,0,.3))
 if(o.hp)for(const s of castingSpells(o))drawSpell(s,o.clock-s.at)
}
// Bones for the spells, each worked out once and pushed up through the floor.
const waveTones=['#0a2a34','#125060','#1d8c7c','#3ccf8c','#9cffc0','#f0fff0']
function boneSpike(lean,tall){
 const B=lichBone
 rod([[-lean*.1,6,8],[lean*.1,-tall*.35,6.2],[lean*.45,-tall*.72,3.8],[lean,-tall,.7]],B,{bias:.16,gain:1.1,soft:B[0]})
 for(const f of [.16,.34,.52]){const y=-tall*f,x=lean*f*f,w=3.2*(1-f*.8);crease([[x-w,y-.8],[x,y+.4],[x+w,y-.6]],B[1])}
 crease([[lean*.02-1.6,-1],[lean*.3-.8,-tall*.5]],B[4]);marks([[lean,-tall+1]],'#ffffff')
}
function boneHand(){
 const B=lichBone
 rod([[-1.5,8,2.4],[-1.1,-4,2.2]],B,{soft:B[0]});rod([[1.7,8,2.2],[1.3,-4,2]],B.slice(0,4),{soft:B[0]})
 puff([[-3,-3.4],[-3.2,-7],[0,-8.4],[3.2,-7],[3,-3.4],[0,-2.6]],B,{R:3,soft:B[0]})
 for(const [x,y,u,v] of [[-2.8,-7,-4.6,-13.4],[-.8,-8,-1.4,-16],[1.2,-8,1.8,-15.4],[2.9,-7,4.8,-12.4]]){rod([[x,y,1.9],[(x+u)/2-.2,(y+v)/2,1.8],[u+(u<0?1:-1),v,1]],B,{soft:B[0]});markAt((x+u)/2,(y+v)/2,B[1])}
 rod([[-3,-4.6,1.8],[-5.4,-6.4,1.7],[-5,-9,1]],B,{soft:B[0]})
}
// The flags split along a jagged line, lit from below.
function fissure(x,grow,glow,seed){
 const reach=round(9*grow);let y=floor+1
 for(let i=0;i<=reach;i++)for(const d of i?[-1,1]:[1]){
  y=floor+1+round(1.4*Math.sin(i*1.7+seed+d))
  box(x+d*i,y-1,1,3,'#0a0a14');box(x+d*i,y,1,1,i<reach*.7?glow:'#7a4a3a')
 }
}
function drawSpell(s,t,keep=1){
 const x=startX,still=reduced.matches?0:time
 if(t<-.72||s.kind==='strike')return
 if(s.kind==='wave')return t<0||keep<1?drawNecroticWave(waveX(t),s.color,easeStep(t,-.72,-.54)*keep):undefined
 const collapse=s.kind==='collapse',left=collapse?4:x-21,right=collapse?worldWidth:x+22,gap=collapse?11:7
 const grow=easeStep(t,-.72,-.14)*keep,spots=[];for(let i=left,n=0;i<=right;i+=gap,n++)spots.push([round(i),n])
 drawGlow(collapse?72:x,floor+1,collapse?66:26,s.color,(collapse?.4:.5)*grow*(1-easeStep(t,s.duration,s.duration+.14)))
 for(const [i,n] of spots)fissure(i,grow,s.color,n*2.1)
 // Pebbles jump, more of them the closer it gets.
 if(t<0&&!reduced.matches)for(const [i,n] of spots)for(let k=0;k<2;k++){const f=(still*2.6+n*.37+k*.5)%1;if(k/2<grow)box(i+(k?4:-3)+3*Math.sin(n+k)*f,floor-1-(5+8*grow)*4*f*(1-f),k?1:2,k?1:2,k?'#8d86a0':'#5d5470')}
 c.save();c.beginPath();c.rect(-20,-60,worldWidth+60,60+floor+1);c.clip()
 clayBegin(1);const cx=collapse?72:x
 for(const [i,n] of spots){
  // Each breaks through at its own instant, overshoots a touch, and sinks back.
  const age=t+.045-.04*Math.abs(Math.sin(n*1.9)),rise=easeStep(age,0,.045)*(1+.16*Math.sin(Math.PI*Math.min(1,Math.max(0,age)/.12)))*(1-easeStep(t,s.duration+(collapse?0:.05),s.duration+.15))
  if(rise<=0)continue
  if(collapse){
   const hand=n%2===0,sway=round(1.3*Math.sin(still*17+n*2))
   clayPress(hand?clayStamp('gravehand',1.05,n%4?1:-1,boneHand):clayStamp('gravespike'+n%4,.9,n%4===1?1:-1,()=>boneSpike(4,17)),i-cx+(hand?sway:0),20*(1-rise)+1)
  }else{
   const tall=[16,21,24,19,24,21,16][n],lean=[-8,-5,-2,1,3,5.4,8][n]
   clayPress(clayStamp('bonespike'+n,.95,1,()=>boneSpike(lean,tall)),i-cx,(tall+3)*(1-rise)+1)
  }
 }
 // Fire licks up behind the grave-hands, and dust hangs round the spikes.
 if(collapse&&t>-.05){const d=easeStep(t,-.05,.02)*(1-easeStep(t,s.duration-.04,s.duration+.14));if(d>0)for(const [i,n] of spots)flameTongue(i+5,floor+1,10,(13+4*Math.sin(n*2.3))*d,n+1,1)}
 clayShow(cx,floor);c.restore()
 if(t>-.02&&t<.4)for(const [i,n] of spots)for(let k=0;k<2;k++){
  const f=(t+.02)/.42,dx=(k?1:-1)*(4+n%3*2)*Math.sqrt(f),r=round(3*(1-f));if(r<1)continue
  c.globalAlpha=.7*(1-f);disk(round(i+dx),floor-1-round(7*f+k*2),r,collapse?'#5a3440':'#77708a')
 }
 c.globalAlpha=1
}
// A skull carried along on the front of a cold green surge.
function drawNecroticWave(front,glow,rise=1){
 const X=round(front),t=reduced.matches?0:time,G=waveTones,sw=(k,a)=>a*Math.sin(t*15+k)
 if(X<-50||X>worldWidth+12)return
 drawGlow(X+6,floor-6,24,glow,.55*rise)
 clayBegin(1)
 for(let i=0;i<4;i++){
  // Torn streamers, blown back over the top.
  const y=-3-i*3;rod([[4,y,4.4],[15,y-1+sw(i*1.7,1.2),3.6],[27+i%2*6,y+1.5+sw(i*1.7+1.4,2.4),.8]],G.slice(1),{soft:G[1]})
 }
 puff([[-7,1],[-8.4,-6],[-5,-12.4+sw(0,.7)],[2,-14.6+sw(1,.8)],[9,-11.4],[16,-7+sw(2,.8)],[27,-2.6],[33,1]],G,{R:8,gain:1.08,soft:G[1]})
 for(const [a,b] of [[-2,-13],[4,-13.6],[10,-10.4]])spike([[a,b+3],[a+3,b-1.4+sw(a,1)],[a+8,b-2.6+sw(a+1,1.2)]],4.6,G.slice(2))
 crease([[-6,-3],[2,-1.6],[12,-3],[22,-1]],G[4]);crease([[6,-8],[13,-6],[20,-4]],G[4])
 clayPress(clayStamp('waveskull',.78,1,()=>lichSkull(0,'#68ffae',1.4,0)),-.6,-7.6+sw(3,.6),G[2])
 c.save();c.beginPath();c.rect(-80,-60,320,60+floor+1);c.clip();clayShow(X,floor+round(18*(1-rise)));c.restore()
 for(let i=0;i<9;i++){const f=(t*1.7+i*.37)%1;c.globalAlpha=(1-f)*rise;box(X+4+i*4+f*12,floor-6-(i*5)%9-f*9,i%3?1:2,1,i%2?glow:'#e8fff0')}
 c.globalAlpha=1
}

// With nobody in it the robe comes down like a tent, and what he was holding drops beside
// it. The bones land on top.
const emptyRobe=[[-20,0],[-16,-20],[-12,-38],[-10,-50],[-4,-57],[4,-58],[10,-50],[12,-38],[16,-20],[21,0],[10,-3],[0,1],[-10,-3]]
const robeHeap=[[-31,0],[-28,-6],[-21,-10],[-14,-17],[-6,-20],[3,-16],[11,-18],[19,-11],[27,-8],[33,0],[14,1],[0,1],[-14,1]]
function drawMageRemains(x,y,t,stage){
 const R=lichCloth,drop=h=>Math.min(1,t/Math.sqrt(Math.max(1,h)/260)),bounce=(h,n)=>{const l=Math.sqrt(Math.max(1,h)/260);return n*Math.max(0,1-((t-l-.07)/.07)**2)}
 // The scythe topples over behind everything.
 const [sx,sy,sa]=mageThings.scythe,sf=drop((floor-4-sy)*1.3),lie=Math.round((sa+(-1.62-sa)*sf**1.4)*16)/16
 clayBegin(1);clayPress(clayStamp('lichloose'+lie,lichSize,1,()=>lichScythe(0,0,{strike:-2,sweep:0,wind:0,raise:0,thrust:0,push:0,slump:0},lichSteel[2],[lie]).behind(),1,0,[130,130,65,65]),0,0);clayShow(round(sx+(x+4-sx)*sf),round(sy+(floor-4-sy)*sf**2-bounce((floor-4-sy)*1.3,2)))
 mageThings.books.forEach(([bx,by],n)=>{
  const s=clayStamp('lichbook'+n,lichPart,1,()=>lichBook(n)),h=floor-7-by;c.save();c.imageSmoothingEnabled=false;c.drawImage(clayPicture(s),bx-s.ox,round(by+h*drop(h)**2-bounce(h,3))-s.oy);c.restore()
 })
 const f=easeStep(t,0,.46),fall=Math.min(1,t/.42)**2,base=y+(floor-y)*fall,puffed=5*Math.sin(Math.PI*f),mix=(P,Q)=>P.map(([a,b],i)=>[a+(Q[i][0]-a)*f+Math.sign(a)*puffed*.5*(b<-30?1:0),b+(Q[i][1]-b)*f])
 clayBegin(1);puff(mix(emptyRobe,robeHeap),R,{R:11,soft:R[0]})
 for(const [P,Q] of [[[[-6,-44],[-9,-24],[-12,-4]],[[-7,-18],[-15,-11],[-24,-3]]],[[[-1,-40],[-3,-20],[-4,-2]],[[-3,-17],[-6,-9],[-10,-1]]],[[[5,-42],[7,-22],[9,-3]],[[5,-14],[9,-8],[8,-1]]],[[[9,-40],[13,-20],[16,-3]],[[12,-16],[18,-8],[25,-3]]]]){const L=mix(P,Q);crease(L,R[0]);crease(L.map(([a,b])=>[a-1,b]),R[4]);crease(L.map(([a,b])=>[a+1,b]),R[1])}
 // The hood keeps its shape longest, and ends up on its side, empty.
 puff(mix([[-9,-40],[-10,-50],[-3,-55],[4,-50],[4,-41],[-2,-37]],[[-24,-6],[-24,-13],[-17,-17],[-10,-13],[-11,-6],[-17,-3]]),['#090512','#120a1e','#1c1030'],{R:5,soft:R[0]})
 crease(mix([[-9,-40],[-10,-50],[-3,-55],[4,-50]],[[-24,-6],[-24,-13],[-17,-17],[-10,-13]]),R[5])
 crease(mix([[-18,-4],[-9,-6],[0,-3],[10,-6],[19,-4]],[[-28,-2],[-16,-1],[-2,-3],[14,-2],[30,-2]]),clayGold[2],stage>2?3:0);crease(mix([[-4,-34],[0,-30],[5,-34]],[[2,-15],[7,-12],[13,-17]]),clayGold[3])
 c.save();c.beginPath();c.rect(-60,-300,320,300+floor+1);c.clip();clayShow(round(x),round(base));c.restore()
 const d=(t-.34)/.45;if(d>0&&d<1)for(let i=0;i<9;i++){const q=i/8*2-1,r=round(4*(1-d));if(r<1)continue;c.globalAlpha=.5*(1-d);disk(round(x+q*(28+12*Math.sqrt(d))),floor-1-round((3+i%3*3)*Math.sqrt(d)),r,i%2?'#5b4c78':'#4a4458')}
 c.globalAlpha=1
}
// Each bone falls from its own height, rebounds once, then rests on the pile.
function drawMageBones(x,y,t){
 const palette={I:'#bc9987'}
 for(let i=0;i<15;i++){
  const skull=i===14
  const side=i%2?1:-1
  const spread=skull?-2:side*(18-i*1.25)
  const rest=floor-(skull?12:3+Math.floor(i/4))
  const start=y+(skull?6:30-(i*7)%21)
  const v=skull?48:18+i*2
  const age=Math.max(0,t-(skull?.1:i*.006))
  const land=(v+Math.sqrt(v*v+1200*Math.max(0,rest-start)))/600
  const bounce=skull?.23:.12
  const b=Math.min(1,Math.max(0,(age-land)/bounce))
  const cy=age<land?start-v*age+300*age*age:rest-4*b*(1-b)*(skull?5:2)
  const cx=x+spread*(.32+.68*Math.min(1,age/(land+bounce)))
  if(skull){
   const s=clayStamp('lichskull',lichPart,1,()=>lichSkull(2,'',2,0))
   c.save();c.imageSmoothingEnabled=false;c.drawImage(clayPicture(s),round(cx)-s.ox,round(cy)+5-s.oy);c.restore()
   continue
  }
  const angle=side*(.48*Math.sin(i*4)+Math.max(0,land-age)*(7+i))
  const dx=round(4*Math.cos(angle)),dy=round(4*Math.sin(angle))
  const by=round(Math.min(cy,floor-3-Math.abs(dy)))
  for(const d of [-1,1])disk(cx+d*dx,by+d*dy,2,ink)
  line(cx-dx,by-dy+1,cx+dx,by+dy+1,palette.I)
  line(cx-dx,by-dy,cx+dx,by+dy,ivory)
  for(const d of [-1,1])disk(cx+d*dx,by+d*dy,1,ivory)
 }
}

// The ossuary is painted once. Only the candle flames and dust move.
const cryptCandles=[]
function buildCrypt(){
 const layer=document.createElement('canvas')
 layer.width=160;layer.height=290
 const g=layer.getContext('2d')
 g.translate(8,120)
 const dark='#090e1b',shadow='#11192a',stone='#293849',rim='#425766'
 function rect(x,y,w,h,col){
  g.fillStyle=col;g.fillRect(round(x),round(y),w,h)
 }
 function slab(x,y,w,h,col=stone,edge=rim){
  rect(x,y,w,h,dark)
  rect(x+1,y,w-2,h-2,col)
  rect(x+1,y,w-2,1,edge)
  rect(x+2,y+1,1,h-4,'#a5ebe612')
 }
 function skull(x,y,k){
  const rows=['..aaaaa..','.abbbbba.','abbbbbbaa','abbbbbbaa','aXXabaXXa','aXXabaXXa','.aaXXXaa.','..babaa..','..a.a.a..']
  const colors={X:dark,a:k===2?'#536678':'#435160',b:k===2?'#829899':'#64757b'}
  rows.forEach((row,j)=>[...row].forEach((v,i)=>{
   if(colors[v])rect(x+(i-4)*k,y+j*k,k,k,colors[v])
  }))
 }
 rect(-8,-120,160,290,dark)
 for(let j=0;j<23;j++)for(let i=-1;i<9;i++)
  slab(i*20+(j%2)*10,j*10-120,20,10,'#1b2638','#233349')
 // Receding vaults and a sunken stair behind the fighting floor.
 for(let n=0;n<3;n++){
  const r=52-n*10,cy=26+n*16
  for(let y=-r;y<110-cy;y++){
   const w=round(Math.sqrt(r*r-Math.min(y,0)**2))
   rect(72-w,cy+y,2*w+1,1,[rim,'#263649','#192737'][n])
   if(w>2)rect(74-w,cy+y,2*w-3,1,[stone,'#1c2b3c','#142132'][n])
   if(y>=8-r){
    const v=round(Math.sqrt((r-8)**2-Math.min(y,0)**2))
    rect(72-v,cy+y,2*v+1,1,dark)
   }
  }
  for(let i=-7;i<=7;i++){
   const a=(i+.5)*Math.PI/16
   for(let j=r-8;j<=r;j++)rect(72+j*Math.sin(a),cy-j*Math.cos(a),1,1,dark)
  }
  for(const side of [-1,1]){
   const x=72+side*(r-4)
   for(let y=cy;y<110;y+=12)rect(x-4,y,9,1,dark)
   slab(x-6,cy,13,5,n?shadow:stone,n?stone:rim)
  }
 }
 for(let i=0;i<6;i++)slab(49-i*3,86+i*4,47+i*6,5,'#10192a','#1e2a3a')
 // Carved skull and crossed bones over the entrance.
 g.save();g.translate(0,8)
 for(const side of [-1,1]){
  for(let j=0;j<22;j++){
   rect(72+side*j,-16+j*.5,2,2,'#536575')
   rect(72+side*j,5-j*.5,2,2,'#536575')
  }
  for(const y of [-7,-3])rect(71+side*21,y,4,4,'#76878b')
 }
 skull(71,-16,2)
 g.restore()
 for(const side of [-1,1]){
  g.save();g.translate(72,0);g.scale(side,1)
  // Burial niches filled with skulls.
  for(let y=-39;y<59;y+=19){
   rect(54,y,25,17,dark)
   for(let j=0;j<2;j++)skull(61+j*11,y+6-j,1)
   slab(52,y+15,28,4)
  }
  // Upright stone coffin with a recessed cross.
  for(let j=0;j<47;j++){
   const w=round(Math.min(11,5+j*.8,12-j*.105))
   rect(59-w,58+j,w*2+1,1,dark)
   rect(60-w,58+j,w*2-1,1,rim)
   if(j>2&&j<44)rect(62-w,58+j,w*2-5,1,'#243143')
  }
  for(let j=1;j>=0;j--){
   const col=j?'#526072':shadow
   rect(57,65+j,5,24,col);rect(52,71+j,15,5,col)
  }
  slab(46,101,28,9)
  slab(38,92,12,18)
  slab(36,90,16,4)
  for(const [x,y,h] of [[40,90,5],[44,90,10],[48,90,4],[58,101,6],[64,101,3]]){
   rect(x-1,y-h,3,h,'#b88763');rect(x-1,y-h,1,h,'#ffdd9d')
   const glow=g.createRadialGradient(x,y-h,1,x,y-h,16)
   glow.addColorStop(0,'#ff994337');glow.addColorStop(1,'#fa5f1800')
   rect(x-16,y-h-16,32,32,glow)
   cryptCandles.push([72+side*x-(side<0?1:0),y-h-1])
  }
  g.restore()
 }
 for(let j=0;j<7;j++)for(let i=-1;i<8;i++)
  slab(i*22+j%2*11,110+j*9,22,9,j?'#172233':stone,j?'#253448':'#829897')
 for(let i=0;i<5;i++){
  const x=12+i*30
  slab(x-9,126,19,17,shadow,stone)
  skull(x,129,1)
 }
 // Cold light at the bottom of the stair.
 ditherGlow(g,72,84,34,30,'#5fb0b8',.3,(x,y)=>y<108)
 paintLedge(g,{top:'#3d5060',far:'#2f404f',joint:'#22313f',lip:'#a9bfba',shade:'#080d19'},[[22,'#ff9c52',.55],[122,'#ff9c52',.55]])
 paintVignette(g)
 return layer
}
const crypt=buildCrypt()
function drawCrypt(t){
 const phase=reduced.matches?0:t
 c.save()
 c.imageSmoothingEnabled=false
 for(const [x,y] of cryptCandles){
  const tilt=round(Math.sin(phase*8+x))
  box(x,y-2,1,3,'#fff4bd')
  box(x+tilt,y-3,1,2,'#ffaf57')
  box(x-1,y-1,3,2,'#ff8248')
 }
 for(let i=0;i<24;i++){
  const age=(phase*.085+i*.39)%1
  box(12+i*37%120+4*Math.sin(age*7+i),109-age*114,1,1,'#93d4ca60')
 }
 for(const x of [22,122])drawGlow(x,90,30,'#ff8a42',.2+(reduced.matches?0:.04*Math.sin(phase*9+x)))
 c.drawImage(crypt,-8,-120)
 c.restore()
}
