// The Storm Djinn hurls a ball of lightning. A perfect parry knocks it back and
// he returns it, a little faster each time, until he misses and it goes through
// him. A plain block only pops it back: the rally goes on, but gets no closer.
// He hovers high on the right and only comes down for the attacks that have to be
// jumped. Offsets below are for a full-djinnSize figure. The sprite is drawn at djinnSize.
const djinnSize=.7,djinnX=116,djinnKnight=26,djinnLift=40
// Hit by his own lightning he is thrown back, drops, and lands on his fists.
const fallRecoil=.1,fallLand=.44,fallRise=.6
const djinnHP=650,rageTime=1.7
const quakeWind=.85,quakeGap=1.34,fistStuck=1.05,fistFirst=.68,skimWind=.55,skimTime=.5,skimGap=.85
const handHold=[-44,-73],handBack=[-35,-100],handMeet=[-55,-52]
// The same order every time. The second is for his rage.
const djinnTurns=[['rally','quake','high rally','skims'],['twin','quake','high twin','skims']]
// Medium, fast, slower, and then the lob. Always in that order, so it can be learned.
// Every other rally has high ones in it: a spark runs along the ground beneath the ball,
// so he has to be off his feet when he parries.
const rallyShots={
 rally:[[.62],[.4],[.56],[1]],'high rally':[[.62],[.82,'high'],[.4],[1,'high']],
 twin:[[.6],[.6],[.6]],'high twin':[[.6],[.6,'high'],[.6]]
}
// Two balls at once gallop: one-two, one-two. Each takes two beats to go out and back.
const twinBeat=.5,twinIn=.6,twinGap=.36,highHand=33,hopOver=8
function rallyBack(n){return Math.max(.24,.36*.88**n)}
function startDjinn(o){
 slamBeats=[];comboTimes=[];slamTime=Infinity;openingStart=Infinity;openingLength=0;cycleTime=Infinity
 o.clock=0;nextDjinnAct(o)
}
function nextDjinnAct(o){
 const turns=djinnTurns[o.raged?1:0],kind=turns[o.turn%turns.length],twin=kind.endsWith('twin'),first=!o.turn&&!o.raged
 o.turn++;o.orbs=[]
 if(kind==='quake')o.act={kind,t:0,slams:o.raged?2:1}
 else if(kind==='skims'){
  // Two sparks, then three, then two again.
  o.skimRuns=(o.skimRuns||0)+1;o.act={kind,t:0,count:o.skimRuns%2?2:3}
 }
 else o.act={kind:'rally',shots:rallyShots[kind],twin,t:0,thrown:0,throws:twin?2:1,charge:first?1.05:o.raged?.65:.8,returns:twin?2:3}
}
function djinnSpot(o,[x,y]){const p=djinnPose(o),k=djinnSize;return [o.x+p.dx+x*k,floor+p.dy+y*k]}
function orbAt(o,b){
 const f=Math.min(1,b.t/b.T),[hx,hy]=[player.x+13,floor-(b.high?highHand:13)]
 if(b.under){
  const [x,y]=b.from,s=b.t-b.charge,land=floor-6
  if(s<sparkDrop)return [x,y+(land-y)*Math.max(0,s/sparkDrop)**2]
  return [x+(player.x-x)*(s-sparkDrop)/(b.T-b.charge-sparkDrop),land+Math.sin(b.t*40)]
 }
 if(b.kind==='skim')return [b.from[0]+(player.x-b.from[0])*b.t/b.T,floor-6+Math.sin(b.t*40)]
 if(b.state==='wide')return [hx-b.t*150,hy+b.t*20]
 const [x,y]=b.state==='in'?[hx,hy]:b.to
 return [b.from[0]+(x-b.from[0])*f,b.from[1]+(y-b.from[1])*f-(b.lob?b.high?24:34:b.state==='out'?6:b.high?8:0)*Math.sin(Math.PI*f)]
}
// Before a high ball he gathers a red spark under him while the last one is still on its
// way back. It drops, runs the whole length of the hall, and gets there with the ball.
const sparkDrop=.15
function gatherSpark(o,b){
 const [T,high]=o.act.shots[Math.min(b.n,o.act.shots.length-1)]
 if(!high||b.n>b.returns)return
 const all=b.T+T
 o.orbs.push({kind:'skim',under:true,state:'in',t:0,T:all,charge:o.act.twin?.24:.34,n:0,from:djinnSpot(o,[-8,-2])})
 beep(120,480,.32,.11)
}
// A fast ball is not in the air long enough for the whole of it.
const orbGlint=b=>Math.min(glintLead,b.T-.14)
function throwOrb(o,b){
 o.swing=o.clock;o.flash=0
 noise(700,3600,.2,.22);beep(180+b.n*40,520+b.n*90,.16,.11,'sawtooth')
 const [T,high]=o.act.shots[Math.min(b.n,o.act.shots.length-1)]
 b.state='in';b.t=0;b.T=T;b.high=!!high
}
function advanceDjinn(o,dt){
 const was=o.clock,a=o.act,prev=a.t
 o.clock+=dt;a.t+=dt
 const crossed=t=>prev<t&&a.t>=t
 if(a.kind==='rally'){
  if(a.thrown<a.throws){
   const at=a.charge+a.thrown*twinGap
   if(!a.thrown&&crossed(.02))beep(90,360,a.charge*.9,.1,'sawtooth')
   if(crossed(at-.24))noise(5200,2600,.18,.2)
   if(crossed(at)){
    const b={kind:'ball',n:0,returns:a.returns,from:djinnSpot(o,handMeet)}
    a.thrown++;o.orbs.push(b);throwOrb(o,b)
   }
  }else if(!o.orbs.some(b=>b.state!=='wide')){a.over=(a.over||0)+dt;if(a.over>.32)return nextDjinnAct(o)}
 }else if(a.kind==='quake'){
  for(let i=0;i<a.slams;i++){
   const at=quakeWind+i*quakeGap
   if(crossed(at-.62))beep(110,330,.5,.12)
   if(crossed(at-.1))noise(1800,300,.12,.3)
   if(crossed(at)){
    o.quake=0;shakeAge=0;shakeStrength=4;o.flash=0
    noise(700,60,.4,.6);beep(100,28,.34,.34)
    o.fistX=djinnSpot(o,[-52,0])[0]
    for(let k=0;k<12;k++)stormBit(o.fistX+(k-6)*3,floor-1,(k-6)*14,-50-Math.random()*60,k%3?'#8f9cc0':'#e8fdff')
    if(player.y>floor-14)incoming(20,true)
   }
  }
  if(a.t>quakeWind+(a.slams-1)*quakeGap+fistStuck+.42)return nextDjinnAct(o)
 }else if(a.kind==='skims'){
  for(let i=0;i<a.count;i++){
   const at=skimWind+i*skimGap
   if(crossed(at-.45))beep(210,420,.36,.12)
   if(crossed(at)){o.swing=o.clock;noise(3000,700,.2,.3);o.orbs.push({kind:'skim',state:'in',t:0,T:(o.x-50*djinnSize-player.x)/118,n:0,from:[o.x-50*djinnSize,floor-6]})}
  }
  if(a.t>skimWind+(a.count-1)*skimGap+skimTime+.35)return nextDjinnAct(o)
 }else if(a.kind==='fallen'){
  if(crossed(fallLand)){shakeAge=0;shakeStrength=4;noise(400,60,.36,.5);for(let k=0;k<16;k++)stormBit(djinnSpot(o,[0,0])[0]-18+k*3,floor-2,(k-8)*9,-16-Math.random()*20,k%2?'#8ba2cf':'#ccdcf4',true)}
  if(crossed(a.length+.14))for(let k=0;k<14;k++)stormBit(djinnSpot(o,[0,0])[0]-14+k*2,floor-3,(k-7)*7,-20-Math.random()*30,k%2?'#8ba2cf':'#ccdcf4',true)
  if(a.t>a.length+fallRise)return nextDjinnAct(o)
 }else if(a.kind==='enrage'){
  if(crossed(.4)){
   o.raged=true;o.flash=0;o.bolt=0;o.surge=0;shakeAge=0;shakeStrength=5;note('ENRAGED',1.1)
   for(const x of [22,58,96])skyBolt(o,x)
   noise(2600,60,.8,.55);beep(130,30,.7,.35,'sawtooth');beep(1800,200,.3,.1)
  }
  if(a.t>rageTime)return nextDjinnAct(o)
 }
 for(const b of [...o.orbs]){
  const before=b.t;b.t+=dt
  if(b.state==='wide'){if(b.t>.5)o.orbs.splice(o.orbs.indexOf(b),1);continue}
  if(b.state==='in'&&b.kind==='ball'&&before<b.T-orbGlint(b)-.03&&b.t>=b.T-orbGlint(b)-.03)beep(740*1.09**b.n,980*1.09**b.n,.09,.085)
  if(b.under&&before<b.charge+sparkDrop&&b.t>=b.charge+sparkDrop){
   noise(3000,700,.2,.3);shakeAge=0;shakeStrength=1.4
   for(let k=0;k<10;k++)stormBit(b.from[0]+(k-5)*2,floor-3,(k-5)*15,-20-Math.random()*50,k%2?'#ff5a6a':'#ffffff')
  }
  if(b.t<b.T)continue
  if(b.kind==='skim'){
   if(before<b.T){noise(1600,300,.1,.2);if(player.y>floor-(b.under?hopOver:13))incoming(20,true)}
   if(b.t>b.T+.4)o.orbs.splice(o.orbs.indexOf(b),1)
  }else if(b.state==='in')meetKnight(o,b)
  else meetDjinn(o,b)
  if(o.act!==a)return
 }
}
function meetKnight(o,b){
 const u=player
 // Over his head, or under his feet.
 if(b.high?u.y>floor-hopOver:u.y<=floor-24&&!guardingNow(u)){b.state='wide';b.t=0;return}
 u.clash=0;const health=u.hp
 b.hops=(b.hops||0)+1
 incoming(b.n<3?10:20,false,false)
 if(u.hp<health){
  o.orbs.splice(o.orbs.indexOf(b),1)
  for(let k=0;k<12;k++){const t=k*Math.PI/6;stormBit(u.x+13,floor-13,Math.cos(t)*70,Math.sin(t)*70-20,k%2?'#8fd8ff':'#ffffff')}
  return
 }
 b.from=orbAt(o,b);b.state='out';b.t=0;b.lob=b.high=false
 b.to=[djinnX+handMeet[0]*djinnSize,floor-djinnLift+handMeet[1]*djinnSize]
 if(u.clash>0)sentBack(u)
 if(u.clash<=0){b.T=o.act.twin?2*twinBeat-twinIn:.5;gatherSpark(o,b);return}
 b.n++
 b.T=o.act.twin?2*twinBeat-twinIn:rallyBack(b.n-1)
 beep(420*1.12**b.n,900*1.12**b.n,.16,.1,'triangle')
 gatherSpark(o,b)
}
function meetDjinn(o,b){
 b.from=orbAt(o,b)
 if(b.n<=b.returns){
  // The last one he can manage floats back slowly. Return it and he is beaten.
  b.lob=!o.act.twin&&b.n===b.returns
  throwOrb(o,b);return
 }
 o.orbs.splice(o.orbs.indexOf(b),1)
 const others=o.act.twin&&(o.orbs.some(b=>b.kind==='ball')||o.act.thrown<o.act.throws)
 o.hole=0;o.holeAt=others?[-14,-58]:[-1,-50]
 for(let k=0;k<22;k++){const t=k*Math.PI/11;stormBit(...djinnSpot(o,o.holeAt),Math.cos(t)*(60+k%3*30),Math.sin(t)*(60+k%3*30),k%3?'#8fd8ff':'#ffffff')}
 noise(3200,120,.36,.5);beep(220,40,.4,.3,'sawtooth');o.flash=0;shakeAge=0;shakeStrength=4.4
 const loss=Math.min(o.hp,(others?20:10+10*Math.min(6,b.n))+2*flowing(player)),high=o.hp>bossMaxHP/2
 o.hp-=loss;o.jolt=0;hud()
 numbers.push({x:o.x-10,y:floor-djinnLift-74*djinnSize,dir:1,age:0,value:loss})
 freeze=.07;impactAge=0
 if(!o.hp){o.orbs=[];return}
 if(high&&o.hp<=bossMaxHP/2){rouseDjinn(o);return}
 if(others)return
 o.orbs=[];o.act={kind:'fallen',t:0,length:fallenFor};note('STAGGERED',1.1)
}
// Time for one full combo, starting up to .4 seconds late. Never two.
const fallenFor=1.47
// At half health the sky answers him.
function rouseDjinn(o){
 if(o.raged||o.act.kind==='enrage'||o.hp>bossMaxHP/2)return false
 o.act={kind:'enrage',t:0,grounded:o.act.kind==='fallen'||djinnFist(o)};o.orbs=[];o.turn=0;return true
}
// The fist can be cut for as long as it is down: briefly after the first of two, and for
// longer after the last, when it is well and truly stuck.
const fistDown=(a,i)=>i<a.slams-1?fistFirst:fistStuck
function djinnFist(o){
 const a=o.act;if(a.kind!=='quake')return false
 for(let i=0;i<a.slams;i++){const t=a.t-quakeWind-i*quakeGap;if(t>=0&&t<fistDown(a,i))return true}
 return false
}
function djinnContact(u,o){
 const a=o.act
 if(a.kind==='fallen'&&a.t>fallLand-.04&&a.t<a.length+.06){o.hitAt=[djinnSpot(o,[-14,0])[0],50];return true}
 if(djinnFist(o)){o.hitAt=[u.x+28,34];return true}
 return false
}
function djinnDanger(o){
 const a=o.act;if(!a)return false
 if(o.orbs.some(b=>b.under&&b.t<b.charge+sparkDrop))return true
 if(a.kind==='quake')for(let i=0;i<a.slams;i++){const s=a.t-quakeWind-i*quakeGap;if(s>-.66&&s<0)return true}
 if(a.kind==='skims')for(let i=0;i<a.count;i++){const s=a.t-skimWind-i*skimGap;if(s>-.42&&s<.04)return true}
 return false
}
let stormBits=[]
function stormBit(x,y,vx,vy,color,soft){stormBits.push({x,y,vx,vy,color,soft,life:soft?.6+Math.random()*.5:.22+Math.random()*.22})}
// Forked lightning over the peaks. Kept as points so it holds still while it fades.
function skyBolt(o,x=8+Math.random()*92){
 const points=[[x,-112]];let y=-112
 const end=44+Math.random()*22
 while(y<end){y+=7+Math.random()*9;x+=(Math.random()-.5)*15;points.push([x,Math.min(end,y)])}
 const forks=[1,2].map(()=>{
  const at=2+Math.floor(Math.random()*(points.length-4)),side=Math.random()<.5?-1:1,arm=[points[at]]
  for(let i=0;i<3+Math.random()*3;i++){const [px,py]=arm[arm.length-1];arm.push([px+side*(3+Math.random()*8),py+4+Math.random()*7])}
  return arm
 })
 o.sky.push({age:0,arms:[points,...forks]})
}
function updateDjinn(o,dt){
 for(const k of ['flash','hole','bolt','quake','jolt','surge'])o[k]+=dt
 for(const b of o.sky)b.age+=dt
 o.sky=o.sky.filter(b=>b.age<.4)
 // Once enraged the storm keeps time with him: the sky splits, and he lights up.
 if(o.raged&&o.hp&&!reduced.matches&&(o.nextBolt-=dt)<=0){
  o.nextBolt=1.3+Math.random()*1.1;skyBolt(o);o.surge=0;o.flash=Math.max(.06,Math.min(o.flash,.06))
  noise(420,50,.9,.16)
 }
 for(const s of stormBits){s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.soft){s.vx*=1-2*dt;s.vy-=6*dt}else s.vy+=150*dt;s.life-=dt}
 stormBits=stormBits.filter(s=>s.life>0)
 if(!o.hp&&deathAge>.12&&deathAge<1.1&&Math.random()<dt*70)stormBit(...djinnSpot(o,[-34+Math.random()*60,-20-Math.random()*66]),-10+Math.random()*24,-26-Math.random()*26,Math.random()<.5?'#56699c':'#ccdcf4',true)
 // Loose vapour streams off his back.
 if(o.hp&&!reduced.matches&&Math.random()<dt*26){
  const tone=o.raged?['#1c3266','#2f7fd8','#8fe0ff']:['#33416c','#56699c','#8ba2cf']
  stormBit(...djinnSpot(o,[18+Math.random()*24,-26-Math.random()*56]),20+Math.random()*26,-3-Math.random()*8,tone[Math.floor(Math.random()*3)],'streak')
 }
 if(o.raged&&o.hp&&!reduced.matches&&Math.random()<dt*9)stormBit(...djinnSpot(o,[-24+Math.random()*46,-34-Math.random()*40]),(Math.random()-.5)*60,-20,Math.random()<.5?'#ffffff':'#38c8ff')
}

function djinnPose(o){
 const calm=reduced.matches?0:1,a=o.act,p={whole:null,dx:1.5*calm*Math.sin(time*1.1),dy:2*calm*Math.sin(time*2.2),front:'hold',rear:'rest',head:'calm'}
 if(!a){p.front='limp';p.dy-=djinnLift;return p}
 // How far he has come down, and across to the knight, for this act.
 let low=0,near=0,close=0
 const since=o.clock-o.swing,beside=djinnKnight+26+34*djinnSize-o.x
 if(a.kind==='rally'){
  p.front='limp'
  let next=9
  if(a.thrown<a.throws){next=a.charge+a.thrown*twinGap-a.t;p.front='hold'}
  const due=o.orbs.filter(b=>b.state==='out').map(b=>b.T-b.t)
  next=Math.min(next,...due)
  if(next<.24){p.front='back';p.dx+=4*easeStep(-next,-.24,-.1)}
  else if(due.length)p.front='back'
  if(since<.2){p.front='throw';p.dx-=8*(1-since/.2)}
 }else if(a.kind==='quake'){
  const i=a.slams>1&&a.t>quakeWind+fistFirst?1:0,s=a.t-quakeWind-i*quakeGap,stuck=fistDown(a,i),last=quakeWind+(a.slams-1)*quakeGap+fistStuck
  if(s<-.08){
   const f=easeStep(s,-.62,-.3),up=i?1-easeStep(s,fistFirst-quakeGap,-.42):0;p.front=s<(i?-.54:-.68)?'low':'high';p.rear=s<-.6?'rest':'rise';p.dx+=5*f-6*up;p.dy+=8*djinnSize*up-5*f
  }
  else{
   const f=easeStep(s,-.08,0)*(1-easeStep(s,stuck,stuck+.25))
   p.front=s<stuck+.08?'slam':'low';p.dy=p.dy*(1-f)+8*djinnSize*f;p.dx=p.dx*(1-f)-6*f
   // He strains to pull it free.
   if(s>.3&&s<stuck)p.dx+=calm*Math.sin(s*46)*.7
  }
  near=low=easeStep(a.t,.08,.5)*(1-easeStep(a.t,last,last+.4));close=djinnKnight+27+52*djinnSize-o.x
 }else if(a.kind==='skims'){
  const i=Math.min(a.count-1,Math.max(0,Math.floor((a.t-skimWind)/skimGap+.6))),s=a.t-skimWind-i*skimGap,last=skimWind+(a.count-1)*skimGap
  p.front='low';p.dx+=s<0?5*easeStep(s,-.4,-.15):-7*(1-easeStep(s,0,.25));p.dy+=s<0?4:7*(1-easeStep(s,0,.25))
  low=easeStep(a.t,0,.32)*(1-easeStep(a.t,last+.35,last+skimTime+.35))
 }else if(a.kind==='fallen'){
  close=beside;p.head='hurt'
  if(a.t<fallLand){
   // Thrown back and up for a beat, then he drops like a stone.
   const back=easeStep(a.t,0,fallRecoil),f=Math.max(0,(a.t-fallRecoil)/(fallLand-fallRecoil))
   p.whole=a.t<fallRecoil+.13?'tumble0':'tumble1';p.dx=7*back*(1-f);p.dy=-7*back*(1-f);low=f*f;near=(f+f*f*(3-2*f))/2
  }else if(a.t<a.length+.14){
   const s=a.t-fallLand,up=a.t-a.length
   low=near=1;p.whole='slump'+(up>0?0:Math.floor(calm*s*1.9)%2)
   p.dx=up>0?calm*Math.sin(up*70)*.8:0;p.dy=s<.14?-6*Math.sin(Math.PI*s/.14):0
  }else{
   // The whirlwind catches under him again.
   const f=easeStep(a.t,a.length+.14,a.length+fallRise);low=near=1-f;p.front='limp';p.rear='loose';p.dy+=6*(1-f);p.head=f<.5?'hurt':'calm'
  }
 }else if(a.kind==='enrage'){
  p.front='back';p.rear='rise';p.head=a.t>.3?'calm':'hurt';p.dy-=6*easeStep(a.t,.1,.4);if(a.t>.4&&a.t<.9)p.dx+=calm*Math.sin(a.t*90)
  if(a.grounded){low=near=1-easeStep(a.t,0,.38);close=beside}
 }
 p.lean=p.dx;p.dx+=near*close;p.dy-=djinnLift*(1-low)
 if(o.jolt<.2)p.dx+=5*(1-o.jolt/.2)**2
 return p
}

// Letters are tones, numbers repeat them, and slashes end a row.
const djinnParts={
 tail0:[-18,-28,'38.bc/35.b.bcb/33.2b2ecb/.b27.3bdede2b/beb.b21.b6ecd3b/.bded3b15.edede2cb2c4b/2.bced18edcd2b3a4b/2.bebcdeb15c2b4a5b/3.3bca11e4b5a5b/4.3bcde14a4c3a4.b/5.3bcacbcbcb2cd2cbc4b2ae.4bc/6.5b4a10e3ab2aed2cb/7.3bc2ecdc2e3a2ecdbcb2a2e3b/8.4ba4bcbcb8edc4b/11.3b12ac2ac4b/3.bdb5.cdcecbcbcbcbcb3a5b/4.bd3b4.2a6e5a5b/4.dededebedededededcb2ac4b/4.b2cde2deabcbcbcbc3a5b/5.3b3cedb2a6e5b/6.2bcb2ecb4eca2ed2b/7.4b6a3ec3b/9.4b3ecac5b/11.ebcb2a6b/12.3ea7b/12.Xedc2a4b/13.X3a4b/14.ae4b'],
 tail1:[-18,-28,'38.bc/35.b.bcb/33.2b2ecb/db27.3bdede2b/bdb.b21.b6ecd3b/.bded3b15.edede2cb2c4b/2.eced18edcd2b3a5b/2.3bcdeb15c2b4a6b/3.3bc2ab11e2b5a5bed2b/4.3bcde14a4c3aed3b/6.2bcacbcbcb2cd2cbc2b2e2a2dc3b/8.3b6a8e5a4b/.eb6.3edcd3e3aed2cb3a4b/.bde3b3.2a3bcbcbcbc7e3b/2.bd3e3b3e12a6b/2.bec4dcdcbcbcbcbcbc3a5b/2.2bcbdc3d2a7e4a4b/3.4bcbedededededc3a/3.be5bcbcbcbcba2e3.b.b/4.7b5a4ea3bdb/5.3bcb2ec4eb2a4ed2b/6.5ba3e4ac2dc3b/9.3b7eadc4b/11.bdebcb3a5b/12.bca3e5b/12.3bcbadebX/13.4bac2aX/15.3baeX'],
 tail2:[-20,-28,'b/eb.b/bc2e3b/.bc2ded3b/2.bc4d3e2b16.3e/2.3b4cdcdeb11.edede2cbc/2.4bcbc17edcd2b3ab.b/3.4bcdeb15c2b4a2bdb/4.2bc2b2a4b11e4acaced2b/2.db.4bede14a2cb3ae3b/2.bd6babcbcbcbdcdbcbcb5ec3b/3.eded5b6a2ba6e3a4b/3.bc3d4edcd4e3adb2c3a4b/3.2b4cd2a8ebcb4a5b/4.2bcbcb3e11ac4b/5.4bcdcbcbcbcbcbcb3a5.b/5.6b4a7e3ac5bcb/6.3bcbedededededcb2abd2e2cb/7.5babcbcbcba6edc2b.b/9.5b5a3ede2a2c3b2cb/14.2e2c4ec2ac4be2b/15.a5e3a5bc3b/16.b6e3ba2c3b/17.bcebcb3a5b/17.2bc2a3e5b/18.bcbcbadcbX/19.4bacae/21.3b2ae'],
 tail3:[-20,-28,'b/eb.b/bc2e3b/.bc2ded3b27.bc/2.bc4d3e2b16.3e2.3bcb/2.3b4cdcdeb11.edede2cbcdecb/3.3bcbc17edcd2b3ae2b/5.2bcdeb15c2b4a2c3b/7.2b2a6b12e2abc3b/3.b.b2.dede14a2c3a4b/4.be2bcacbcbcb2cd2cbc2b5e5b/3.bdededbd6a3ba4e3a6b/4.bc2dc2ecdc4e3acdbcb2a5b/5.2b3ca2b9eb4a4b/6.2bcbce12ac3b/7.4bebcbcbcbcbcbcaea6.b.b/8.4b7a8eac.3beb/9.4bcdededededebc2a2bd2ec2b/10.4bcacbcbcbc2a6ec3b/12.5b7a2edea2c4b/15.bed2e2c3e2c2a5b/15.be2c2a5e2a4b/16.2b3cb4e4b/16.5bedcbc2a/17.5b3a3e/17.bc2bcaedcX/18.4babeaX/20.3b2aX'],
 tail4:[-20,-28,'b/eb.b/bc2e3b/.bc2ded3b27.bc/2.bc4d3e2b16.3e3.2bcb/2.3b4cdcdeb11.edede2cbcdecb/2.4bcbc17edcd2b3ae2b/3.bd2bcdeb15c2b4a2c3b/4.ede2b2a9b11ebc3b/3.bec3dede14a2c3a4b/4.2b3cac4eb2cd2cbc4b2a5b/5.4b2c4a5e8a4b/6.4b3ecdc2e3a2e3cb3a6.bc/7.4b2a3b9e3ade2.4bcb/8.2bc3b11a2ebc2ab3e2c/10.3bcdcbcbcbcbcbcba2ededc3b/11.4b7a8e2cd4b/17.edededededcb2a5b/12.beb2.bc2ebcbcb4a6b/13.bd4b2a4e2a8b/13.2ed5ec4ec3a4b/13.b3cdcd4a3ea5b/14.b2cbdc5eba4b/15.4bedcbc2aeb/16.4b4a2e2b/17.Xdeb2a4b/18.Xe2a4b/19.2a4b'],
 tail5:[-16,-28,'36.bc/33.b.bcb/31.2b2ecb/27.3bdede2b/24.b6ecd3b/21.edede2cb2c5b/beb2.17edcd2b3a5b/.bdcdeb15c2b4a6b/2.ede2a11b11e5b/.bdcdede14a2cb3a4b.bc/2.b2cbabcb2ecbdcdbcbc3b2a7bcb/3.4bc4a8e5a5bde2c/4.4b3ecdce3a3e2c2b3a3ec3b/6.3b2a4bcb8ead4c3b/9.3b11aedb2ac4b/5.b.b2.bcdcbcbcbcbcbca2e6b/6.be3b2.9a3ea6b/5.bdededbdededededebc2a5b/4.b.b2cdedeacbebcbcb3a5b/5.5b3ced2a5ea5b/4.b2e3bcb2ecb3eb3a/5.b3c4b4a5e/5.2b2cbd4b2e2acb/6.5b2ecb3a2b/8.4b3ead3b/9.Xdebcac3b/10.X3a4b/11.Xe4b'],
 body0:[-22,-68,'35.4b.b.bc/31.3b2ed2e2cbc/29.2b4ecdc3b.b/28.bede2d2c4b/26.2b3e2d3c3b/25.2be2d3c5b/24.b4e2cbc7b/23.bde2d2c6bdeded4b/23.be2d2c5bedededed3e2b2.c/23.bdcbc5b7dc5debc/23.bdc5b4dcd3cd3c4de.b/24.5bd8cbcbcbcbcb2c2db/10.b10.3b2eb2dcd2cb3cbcbcbcbcbcb2cbcb/9.ecb5.2bededed2bcbcbc16bc5b/7.b2edb3.2b2ede3dede3bc16bcb.b.b2.e/7.bded2b.be8dc4d9bdeded2cecb8.b/6.b2edec2be4dcdcdcdcdc2d2b2c2b3e3d2bed3b/6.be2dcdbe4dcd11c3b2e3d3c2b2c2b/6.b2e2dbe4dcd11cdcb2eded3c3bc2b/6.be2dcb4d6cb3cb3cbcbe2dcd5bc3b/6.bed2be3dcdcd14c2b2d2c3bc4b/6.2bded4e5cbcbcbcbcbcbcbc2dbc8b/b.3b.b2e3d6e3cbcbcbcbcbcbcb2cd8b/.bdedeb6ded4ecbcbcbcbcbc2be11b/b2edede2dcd2ec2ded2ecb3cb3c4edc7b/be2dcb2dcd2ed3eb2dedcbcbcb4e2d3b2a3b/.b2cdbe2dce3ded3edebcbc5e2d5babe2b/.bd2b2cd3cdcvwdce4d4edevwdbab4a3ded2b/2.2bc2bcd5cvwdcdcede5dvbw2baba2b4dede2b/3.5b4cbcbvw5cd3cbcbvwb5ab5c3deb.b/5.4bc4dcbvw3cbcbcbcbcbv2b3ab6cb4cbcbc/4.c4.b3cdcdvcbcbcbcbc4bvw2a3bc3bcbc6b/4.b.b3.cb2cdvwc2db4cbcbcvw5bc3b3c6b/5.2ebdb2edevwb4cdbcb3cvw8b2ec6b/4.b2ededededvc2bcb3c4avw10ec5b/4.bec5d3cvw11bde6dcdc3b/5.bcb5cbcb2vw8ebe6dcdc3b/6.5bc5bdvw4dcdcbd3cbcbc5b/7.9b2cdcd7c2bcbcbc5b/9.9b2cvwc3d2ba9b/12.2b3ecb2d2vd12b/10.2bd2edc2bcb2cv2b2ed3ed4b2.b/8.2b3e2d2c5bv3bedededed4ebcb/6.cbde2d2cbc5bvwbabd2cdcdcdcd2c2b/8.dcd3c4bcbvw3bab10c2b/9.15b3a4bc7b/10.5b.7bab2a11b/17.b3ab4ab3.6b/18.babab2ab/19.2b2a2b'],
 body1:[-22,-70,'40.b/36.2b.bcb/33.2b3edcb/30.2bd3ec3b/29.b3e2dc3b/27.2be2d2c4b/26.b4ecdc13b.bebc.c/25.b2e2d2c5b3ed3ed2e2c3b/24.b2e2d2c5bedede2dcdc3b.b/23.bded3c5b3dcd4c4b/23.be2d2c4b6d2cbc4b/23.bdcbc4bcd4cbc6b/23.bdc5bcd2cbcbc5b/24.5bd2cbcbc6b/21.3b2eb2d4cbc6b/6.c10.2bededed2bc11be4b/6.b8.2b2ede3dede9beded4eb.b/5.bde2b4.be8dc4d5bc3d5bdcedb.b/5.bed2eb2.be4dcdcdcdcdc2dbcdcd3b5e2bcdcbcbc/5.be2ded2be4dcd11c4bed2e3dc2d5b/5.be4dbe4dcd11cdc2b3e2dcd2cbdcb.b/5.b2d3cb4d6cb3cb3cbcbe2dcd2cbc6bc/5.be2d2be3dcdcd14c2b2d4c4be3b.b.b/.b4.2bded5e4cbcbcbcbcbcbcbc2dbcbc4b2dcedcebc.c/b3e3b2e3d7e2cbcbcbcbcbcbcb2cd6b5cd4b/.e3deb8deded2ecbcbcbcbcb2e8bcbc6b.b/.e4de2dcd2ec6d2e3cb3c3e2dc5bcbcbc4b/.bcdcb2dcd2ed2ecbcbc2d9e2d3b2a10b/.bebcbe2dcededed2ecbcded5e3d5bab2e5b/2.3b2cd3cdcvw2dedebcb5dvw2bab4a5de2b/3.4bcd5cvw5d3ecbcbvbw2baba2b4de2d3ebcb/4.4b4cb2cvw4c3dc3ecvwd5ab7cdc3b/6.3bc4dcbvw11cbv2b3ab4cbcbc4b/9.b3cdcdvdbcbcbcbc3bdvw2a3bc3bc6b/10.cb3cvwc2dc6d2cvw5bcbcbc6b/9.5bvwb3cba2cb3cvw15b/7.2b5evc2bc4b4avw9e3beb/4.dbdede2dcdcvwed3ed2edcbde8dcedc2b/4.bce4dcd2cb2vw5d3cbe8dcdc3b/5.b2cb3c5bdvwcd3c3bd3cbcbc6b/6.4bc5b7cbc2bc2bcbcbcbc4b/7.12bcvw3bdbca11b/10.b.3b2ecb2d2v2dc12b/11.2b3ec2b4cv2b2ed2e3b/10.b3ed2c3bcbv3bededed2eb/9.bdecd2c5bvwbab4dc4d2b/7.eb2e4c3bcbvw3bab3cdc4de2b/7.2bc14b3a4bcbcb2cdeb/8.15bab2a3bcbcbcb2c3bc/17.b3ab4ab2.11b.b/18.babab2ab5.8b/19.2b2a2b'],
 body2:[-21,-68,'45.bcb/42.b.bcb/31.9b4ecb/28.3bdedededebe2c2b/26.2b4ede6dec2b/25.bede3d3cbcbc4bdb/23.2b3e2dcd2c11b/22.bde2d4cbc10b/22.be2dcdbc6b2c4b6.c/22.bdcbc7bc6b3.b.bc/22.bdc6bd2cbc6b.bebcb/23.6b2cbc5bedededc2b/20.3b2eb6c5be4dc3b/5.eb9.2bededed2bc9bdcd2c4b/5.bdb6.2b2ede3dede8bcd2c6b/5.dedb4.be8dc4d3b4c2bdededcdb/4.be3d2b.be4dcdcdcdcdc2db3c2b3e4dc3b/4.be4d2be4dcd11c3b2e4d2c4b/3.2be4dbe4dcd11cdcb2ede2d2c4b/2.bcb2d3cb4d6cb3cb3cbcbe2dcdbc5b/.bedbe2d2be3dcdcd14c2b2d2c4b3e3b.b/.2ed3bded5e4cbcbcbcbcbcbcbc2dbc4b4dcedcebc.c/bededb2e3d7e2cbcbcbcbcbcbcb2cd4b3cd3cdc3b/b4db8ded4ecbcbcbcbcb2e7b2cbcb2c5b/be2dce2dcd2ec4ded2e3cb3c3e2dc8b3e3b.b/.edcb2dcd2ed3ebce3decbc5e2d3b2abed3ec3b/.2bdbe2dce3ded4ed2ed5e3d5babde2d2c2b/2.2b2cd3cdcvwdce3de6dvw2bab4acd4c3b/2.4bcd5cvwdcdc4d4cvbw2baba2bd4c3b/4.3b4cbcbvw9cbcbvwb5a2bc5b/6.2bc5dbvw3cbcb2d3cbv2b3a2bcbc4b/8.b3cd2cvdc3dc2d5bvw2a9b/9.cbcbcvwcd4c3bc2bvw11b/9.4bvwbcbc5b3cvw4b2.2b/8.2b3evc6bcb3cvw5e2b/6.2bede2dcvwcbcabab3abde3deded2b/5.b4e2d2cb2vw7edbe7dede2b/4.b2ecd2c5bdvwc3d3cbd6cdc4db/3.bce4c5b9c4b2cbcb6cd2ceb/4.14bcvw4baba6bcbc8b/6.6b4ecbdc2v13bc6b.b/6.bdb2ede2dc2b2c2dvcb2ed3ed9b/5.b2ededed3c3b2cvc2bedededed2e3b.bc/6.b6c7bvw3bd2cdcdcdcdcecbc/7.2b3c5bcbvw3bab10c2b.b/8.15b3a4bc8b/11.2b2.7bab2a11b/16.b3ab4ab3.6b/17.babab2ab/18.2b2a2b'],
 body3:[-21,-65,'29.4bd5b/26.2b6ed4eb.bc/25.bede5d2cdcdce4b/23.2b3e2dcd6cb2cb3eb.b.b/22.bde2d4cbc9bdcdcedbdb/22.be2dcdbc10b2dcd3c5bc.c/22.bdcbc9b3cbcbc6b.b/22.bdc7b3cd2cbcbc4b.b/23.6b4cbcbc8b/9.bc9.3b2eb2d4cbcbc6bc/7.2beb5.2bededed2bcbcbc8bdbc4.bc/6.2b2e2b2.2b2ede3dede11b3e2b3.bcb/6.bded2b.be8dc4d7bde2dc4bedb/6.2eded2be4dcdcdcdcdc2db2c2b2edec2b4e3b/5.be4dbe4dcd11c3b2e2d2c2b2d2c2b/5.b2e2dbe4dcd11cdcb2e3dc3bdcd2b/2.b2.be2dcb4d6cb3cb3cbcbe2d2c4b2c3b/.bcb.bed2be3dcdcd14c2bd3c2b2c4b/b2e2b.bded4e5cbcbcbcbcbcdcbc2d10b/bed2eb2e3d6e3cbcbcbcbcdcbcb2cd3bc4b/b3deb6ded4ecbcbcbcb2cd2be11b3.b/be2dce2dcd2ec2ded2ecb3cbc2db3edc10b.bcb/bedcb2dcd2ed3e3dedcbcde2d3e2d3b2abed3edecb/.bcdbe2dce3dededed5ec4e2d5babde2dcdcb/.beb2cd5cvwdc5d2c4evwdbab4acdcd2c4b/2.4bcd5cvwdc3ed3e3dvbw2baba2bdcd2c4b/3.4b4cbcbvw4c4dcbcbvwb5a2bcbc4b/6.2bc4dcbvwcbcbcbcbcbcbv2b3a2bcbc4b/8.b3cdcdvd2cbcbcbcbcbcvw2a10b/9.cb3cvwcdc6d2cbvw12b/7.6bvwbcbcb3c2b2cvw4b2.4b/2.eb.2b6evc7b4cvw6e3b/2.bcede4dcdcvwcbcabab3abde7ded3b.b/3.bc3dcdcd2cb2vwecbcbcbcbe9ded2ebcb/4.2bcbcbc5bdvwd3ed3bd7cb4c3b/5.10bdcdc8db2cbcbcbcbc4b/6.11b2cvw5c11bc3b/5.be5b4ecb2d2v3d3be7bc3b/6.bd3ede2dc2b4cv2b2ededed3edcb/6.be2dc2d3c3bcbv3bede3de2dc3b/7.bcbcbc7bvwbabd7c4b/7.10bcbvw3bab2cbcbc5b/9.14b3a10b/15.7bab2a8b/16.b3ab4ab/17.babab2ab/18.2b2a2b'],
 calm0:[-15,-74,'5.X17.X/4.XqX15.XqX/3.XrqX15.XrX/3.XroX15.XroX/2.XrqoX15.XrpX/2.XroX16.XrqoX/.X2roX16.XrqpX/.X2roX17.XqpoX/X3rpX16.X2rpoX/.X2rqoX15.XrqpoX/.Xr2qpX14.X2rp2oX/.X2r2qoX13.X2rpoX/.X2r3qX3.7X2.X2rqpoX/2.X4qp3X7j2X2rqp2oX/2.Xr2q2p2f8jifrqp3oX/2.Xr2qpf8j4ifp3oX/3.Xpopf5j4i2hg2f2oX/4.X2o2f3j4ih3fhfoX/5.2X2i3f2i2hf2i2hfX/5.Xhi2g2i4fih3fX/6.X4f2g2i2hfu2fX/6.Xj3u2fj2f3u2fX/7.Xi2uh2jgf2u3fX/7.Xji2hi4g4fX/7.Xj3h4g4fX/7.Xjitu3tu2t2fX/8.X3bs6bX/8.bde2bd2bedcb/7.b2edb2edbded2b/7.becbdedc2b2c2b/7.bedbe2dc2bdc2b/6.b2e2bed2c3bc2b/6.bec2be2c3bc3b/6.bd3bdc8b/7.3b.b2c3bd2b/7.cb2.be3b.cb/12.3b/12.bcb'],
 calm1:[-15,-74,'5.X17.X/4.XqX15.XqX/3.XrqX15.XrX/3.XroX15.XroX/2.XrqoX15.XrpX/2.XroX16.XrqoX/.X2roX16.XrqpX/.X2roX17.XqpoX/X3rpX16.X2rpoX/.X2rqoX15.XrqpoX/.Xr2qpX14.X2rp2oX/.X2r2qoX13.X2rpoX/.X2r3qX3.7X2.X2rqpoX/2.X4qp3X7j2X2rqp2oX/2.Xr2q2p2f8jifrqp3oX/2.Xr2qpf8j4ifp3oX/3.Xpopf5j4i2hg2f2oX/4.X2o2f3j4ih3fhfoX/5.2X2i3f2i2hf2i2hfX/5.Xhi2g2i4fih3fX/6.X4f2g2i2hfu2fX/6.Xj3u2fj2f3u2fX/7.Xi2uh2jgf2u3fX/7.Xji2hi4g4fX/7.Xj3h4g4fX/7.Xjitu3tu2t2fX/8.X3bs6bX/8.bde2bd2bedcb/8.bedb2edbdedb/7.bedbdedc2b2c2b/7.bedbe2dc2bc3b/7.becbed2c6b/7.bedbe3c2bc2b/8.4bd7b/9.3bec5b/10.b.6b/13.3b/14.b'],
 calm2:[-15,-74,'5.X17.X/4.XqX15.XqX/3.XrqX15.XrX/3.XroX15.XroX/2.XrqoX15.XrpX/2.XroX16.XrqoX/.X2roX16.XrqpX/.X2roX17.XqpoX/X3rpX16.X2rpoX/.X2rqoX15.XrqpoX/.Xr2qpX14.X2rp2oX/.X2r2qoX13.X2rpoX/.X2r3qX3.7X2.X2rqpoX/2.X4qp3X7j2X2rqp2oX/2.Xr2q2p2f8jifrqp3oX/2.Xr2qpf8j4ifp3oX/3.Xpopf5j4i2hg2f2oX/4.X2o2f3j4ih3fhfoX/5.2X2i3f2i2hf2i2hfX/5.Xhi2g2i4fih3fX/6.X4f2g2i2hfu2fX/6.Xj3u2fj2f3u2fX/7.Xi2uh2jgf2u3fX/7.Xji2hi4g4fX/7.Xj3h4g4fX/7.Xjitu3tu2t2fX/8.X3bs6bX/8.bde2bd2bedcb/8.bedb2edbded2b/7.bedbdedc2b2c2b/7.bedbe2dc2bdc2b/8.bcbedc4bc2b/8.bebe2c3bc3b/9.2bdc8b/10.bec4bd2b/10.be3b2.cb/11.c2b/10.bcb'],
 calm3:[-15,-74,'5.X17.X/4.XqX15.XqX/3.XrqX15.XrX/3.XroX15.XroX/2.XrqoX15.XrpX/2.XroX16.XrqoX/.X2roX16.XrqpX/.X2roX17.XqpoX/X3rpX16.X2rpoX/.X2rqoX15.XrqpoX/.Xr2qpX14.X2rp2oX/.X2r2qoX13.X2rpoX/.X2r3qX3.7X2.X2rqpoX/2.X4qp3X7j2X2rqp2oX/2.Xr2q2p2f8jifrqp3oX/2.Xr2qpf8j4ifp3oX/3.Xpopf5j4i2hg2f2oX/4.X2o2f3j4ih3fhfoX/5.2X2i3f2i2hf2i2hfX/5.Xhi2g2i4fih3fX/6.X4f2g2i2hfu2fX/6.Xj3u2fj2f3u2fX/7.Xi2uh2jgf2u3fX/7.Xji2hi4g4fX/7.Xj3h4g4fX/7.Xjitu3tu2t2fX/8.X3bs6bX/8.bde2bd2bedeb/8.2edb2edbded2b/7.becbde2c2bcdcb/7.bedbe2dc2bd2cb/7.be2bedc4bc2b/7.beb2e2c3bc3b/7.bcbe2c3b.4b/8.2be2c3b2.2b/8.bce4b/9.bc3b/9.cb'],
 hurt:[-15,-74,'5.X17.X/4.XqX15.XqX/3.XrqX15.XrX/3.XroX15.XroX/2.XrqoX15.XrpX/2.XroX16.XrqoX/.X2roX16.XrqpX/.X2roX17.XqpoX/X3rpX16.X2rpoX/.X2rqoX15.XrqpoX/.Xr2qpX14.X2rp2oX/.X2r2qoX13.X2rpoX/.X2r3qX3.7X2.X2rqpoX/2.X4qp3X7j2X2rqp2oX/2.Xr2q2p2f8jifrqp3oX/2.Xr2qpf8j4ifp3oX/3.Xpopf5j4i2hg2f2oX/4.X2o2f3j4ih3fhfoX/5.2X2i3f2i2hf2i2hfX/5.Xhi2g2i4fih3fX/6.X4f2g2i2h4fX/6.Xj5fj7fX/7.Xi3f2jg6fX/7.Xji2hi4g4fX/7.Xj3h4g4fX/7.Xjih4g5fX/8.X3bf6bX/8.bde2bd2bedcb/7.b2edb2edbded2b/7.becbdedc2b2c2b/7.bedbe2dc2bdc2b/6.b2e2bed2c3bc2b/6.bec2be2c3bc3b/6.bd3bdc8b/7.3b.b2c3bd2b/7.cb2.be3b.cb/12.3b/12.bcb'],
 tumble0:[-21,-80,'5.2X/.2X.XjiX/X2jXjifX3.2X/XjifjiX3.XjiX/XjifjhfX2.XjfX/Xjifjhf4XjfX/Xj2hfg3f3jfX/.Xg2fi2f2jh2fX16.2X/2.X5fj3fX15.2X2qX/3.X2fih4fX12.3Xr2qX/3.Xj4g2fX12.X3rqoX/2.Xn7fX11.X2rq2oX/2.X2n5fX12.XrqpoX/2.X2n2m3fX12.Xrp2oX/2.X2nmx2lkX11.X2rp2oX/2.Xn2m2l2kX11.X2rpoX/.X2n2ml3kX11.XrqpoX/.X2nm2l3kX10.X2rqpoX/.Xn2mlx3kX10.X2rqpoX17.2X/.Xn3l3kX11.X2rq2pX16.XrqX/.Xfl5kX11.Xr2q3f3X6.7bXqoX/.X2f4kfX6.b.bc2.X2f6jX2.3b2ed3eXrqX2b/Xf2j5fX5.b2ecb.Xihf7jXb4ede3dXroX2eb.b/Xf7jX4.bdecb2.X2if4j4iXe4dcdcX2roX4cdb/Xf3j4ijX2.b2e2db2.Xi2hfj3i3hiXdcd2c2X2rpoX6b.c/Xf2j6ijXb2e2dc2bXj5f2i4hgfX2b2X3rq2oX2b.b6.3X/.X2j2i4hijXe3dc2bX2j5f3h3gf3X3rq2poXb9.X2ji3X/2.Xji5h3fX2dc2bX4j6fh3g2f3r2qp3oXb8.X2j2f2jiX/3.Xi3h2f4jX2bedX2j2ifj2f2i6f3qp3o2X2e2b6.Xjif2j2fX/3.Xj2hf6jiX2dX2j3ijig2f2g2ih2fp5oXc2dedeb5.Xjhfj2fX/4.Xhf4j5iX4bi2hjg9f5o2Xcdcdcede2b3.Xjf2jfX/4.Xjf2j3i3hgfXedebf2h4g6f3o2Xcb6c2de2b2.XjfjhfX/5.Xfj2i4h2gfX2d3bf4g5f5Xbcbcb6c2de2b.X2fi2fX2.3X/5.bXji4h2g2fXcb2ecb8fXc12bcb4cd2bcj5f2X2jiX/6.Xji2h4g2fXb2edc4b4fXbc3bc9bcb4ceb2jihf5j2fX/6.Xjh5g2fXbe2dc3bdb3fXbcbcbe3beded8bcbdf2igfj3h2fX/7.Xg7fXbed2c2b2d2b2X2cbcbcb5e3d2e6bc2bj2g6fX/4.bcb.X6fXb2e2c3bc3bcbcbcbc2be3dcd5c5bc3b5f3X/5.3b.6Xdbe2c3bdc2bcbcbcbcbc2bc3dbcbc3becbc5b2f2X/4.bded2b3dcd2bd4be2c3bcbcbc4ba2bcbc5bdc3bl3bcbX/4.bedede2bc3dcd3be2c3b8e4bcbc5b2c3b2lkbk2b/4.be4ded2bcv3bcbe4b5ed2ed2ba8bc4bl4kX/4.becdc2ded2v2wdbc5b2dedvw4d3ba6bc4b5kX/5.bcb6cvbcbdbcbcbc3bdvwdbabab2a10b4k2X/5.b2cbcbcbcvwb2cd4cbc3bvw5baba8bg4fX/6.9bv2bcbdbc7bva3b3a5b3g5fX/8.7bvw2bcbcb2c4b2vbabababdeb9fX/10.3b3cvde3b2a2bc2vaw5a2bdceb7fX/2.eb.9bcdcwde3b2a2v3w2a4bcdcdceb6X/2.bc3ed3ede2b2cv2cd2e3bwde4b9cdb/2.ebc2de2dcdc2bdbvcdc3db3ed3e3b3cb4ceb/2.bd2b5c4b2cvwd2cd2b4dc4d4b3cbcbdb/3.ed2bcbc5bcbcv2cd3be2dcdc2ded3e2cbcbc2b.b/2.b3d11b2vw5becb5cb3c10bd/2.be3d4bd2cb2v2w3b2e3bcbcbcbcbc13b/3.2dcededb2c2bwbababdede13b2.5b.b/3.bcd3c3d2c6b2e3d2e10b/4.2bc3bcbc2bababab4dcedb.4b/4.bcb2eae3bababa2becd3c2d2b/5.2b4dab6a5bcb3cd3b.bc/6.3b2cda2b2a2b2cdbcbcbcbcd2ebc/6.edba2bcd2aeaba2ba7bc4b/6.edceabaecdcd5ac8b.b/7.3bcb2a3e4a11b/8.2abeaec2aea3b2.5b/10.eaebc6b/12.8b/11.Xebc2bdedbcb/11.Xb2a3dc3b/12.2acbc4b/13.7b/15.3b'],
 tumble1:[-20,-82,'8.X2.X/7.Xi2XiX/6.XjiXjiX/6.Xjf2jfX4.2X/5.X2jfjihX3.XjiX/5.XjifjhgfX2.XjfX/6.Xghfg2f3X2jfX/7.X2fi3f3j2fX/7.X5f2jh2fX/7.Xj2fifi3fX/8.Xgh2g3fX/7.Xn7fX16.3X/6.X3n5fX14.3X2rqX/6.X2n2m3fX13.2X3rq2oX/6.Xn2mx2lkX12.X3rp2o2X/5.X2n2m2l2kX11.X2rq3oX/5.X2nm2l3kX11.Xrqpo2X/5.Xn2ml3kX11.X2rp2oX/4.X2nmlx3kX11.XrqpoX/4.Xfm3l3kX10.X2rp2oX/4.Xfnl4kX10.X3rp2oX/3.Xfjf4kfX10.X2rqpoX/3.X3j5fX3.b6.Xr2qpoX/3.X5jijfX2.bcb5.Xrq3fX/3.X3j5iX.b2eb5.X2f4j3X/3.X2j4ihifXbed2b3.X2if6jiX13.2X/4.Xj2i5hX2e2d2b2.Xf2if3ji2jX.4b3e4bX2qX/4.Xji7hXedc2b2.X5f6iX3ededed2eXrqX/5.Xi3h5fXd2c2bX2j4f2i4hiX2de5dXrqoXb/5.Xj2hf5jX2c2bX3jfig2f5hgfX2cd3cX2roXde2b/5.Xjif6jiXbeX5jfg2f3h3gfXbc4X2rpoX3deb/6.Xf3j6iXdX2j3ifi4f2gfg2f2X5rp2oXbcb2cb/6.Xf2j2i4hgfX2b3i2ji2f2i6f3r2q2p2oX6bcb.b/7.Xj2i4h2gfXedbfhi2g3f2g2i3fp2qp4oX4b3cdcedb.b2X/7.Xji3h3g2fXc3bf3hg8f2p5o2X2cb7c4bcic2X/7.Xji2h3g3fXb2e2bf3g7f6o2Xcbc12bjifXjiX/7.Xjh4g3fX3ec2b9f4X2o2Xbc3bc8b.Xjif3jfX/8.Xg6fXe2d2c2bdb6fXca2b2X14b3.Xjhfj3fX/9.X5fX2ed2c3bd2b3f2Xc2babcdcd6b9.Xjf2jf2X/10.5Xbedbc3bd3b3Xbcbcbab4cdc2deb9.XjfjhfX/10.dcdcb2e5bdc4bcbcbcbc7bdc2de2b5.2Xfifi2fX/2.d8b2cb2c5bd5bcbcbc5bededed2b2c2db2.2Xnfj5fX2.2X/2.bd8e7b2ec4beb3cbcbc2bdedededeb2cedbX3nfj2if3j2XjiX/3.b8dc2v2cb2c5bd4ebcbc4bc3dc3dbcb2cb3nfjigfjh2ijifX/bc.bec3dcd2cvb3c5bc2ded6ec2bad3cd3ce4bcb2mfjhgfif2g2fX/.b2.3bcbcbc2bv4bd5cdb2dvde3db2abcbcbcbc8bdxfg4fX2fX/beb2.3bcbc3bv2c3bdcd3cdecv4d3ba2bcbcbcbc2bmbmb2lbk3f2X.2X/.bd11bvebc3bcbc2db2cvcd2bab2a12blxl5k2X/b2ed2e6bdcdv2e10bvw5baba9bn2bl5k2X/2b5dededb3cvc2dba2c5bvwab3aba4b4cdbfl5k2X/bebc4de2d2b3cdc2da3b2c3vwbabab2ab2eb5c2bf3k2X/be3bcb3c3bcbvw3c2da3vwab6a2bdc2d2bcb2cb3fX/.bd3bcbc4bcdvwb4c2b3eb2a5b5c2d2bcbc2b2X/.b2d9b2cdv3ba2bedede3bcbcbcbcb4ce2b3cb/2.2be2c4b2cb3vw5b2ededeb.bcbcbcbcb4cbc3bcb/3.b3debd2c2v2b2wc4be2dcdceb.18bcb/4.bc2dbdcbc3w3be3bedcdcdceb.12b3.b.2b/3.edebdbd2c2bababdede2b7c2b2.8b/3.e2dbab2c4ba2bededebe7cb/4.c2d2a3bab3ab5d2bcbcbcb2cb/4.eb2cd2babab2abe2dc2d4bcbcb2cb/5.ba2bd2b3a3b2d3cdc9bcb/6.2abeda2beb2cbcd3cd10bcb/5.bdbabe2b2aeaba2bcb3cb2.8b/5.b4ea3e2ae2a3bcbcbcb/5.bdec2d.2bec3bc8b/5.bedbe2ce16b/5.b2dcae2b2a7b.7bc/6.b2c5ad3cd3cbc2.b.b/6.2baebc3bc6b/7.bacea.8b/9.2a5.3b'],
 slump0:[-31,-54,'42.c/16.3X19.bdbc/15.X3rX14.3b2e3b/16.Xp2r2X10.2b3ed3b/17.Xoq2r2X7.b3edc3b/18.Xoq2rqX5.bde2d4b/19.X4qX3.2b2e2dc3b/20.Xq2poX.2bded2c3b.11bc/20.Xrp2oX.b2ed3c4b11eb.b/20.XrqpoXbded2c4bede8dcdcedb.b/20.XrqpoX2e2d2c3bede6dcdcd3cbcbeb/.2X17.Xrqp2oXd2c4b3dcd2cbcbc4bc6b.c/XrqX16.Xrq2poX3c3be2dcd2cbcbc6b.b/XrqX16.Xrq2poXc4bdcd2cbc10bcb/X2roX13.3Xfqp2oXc3b3d4cbc6bcecb/.XrpX11.2X4j2f2oX3bd2cbc7b3ec2ec2b/.XrqoX9.X6j3fX3bd2cbc6b3edc2bd2b/.X2rqX7.2X6jfihfX4bc8bde2d2c2bc2b/.Xr3q2X4.X7jifi2fXdeded5bcb2e2dcd3bc2b/.Xr2qp2r5X5j2ifih3fX5debc2bde2d2c3bc3b/2.X4p5rf4j3ifi2f2gXdcdc3d3be2d3c6b/3.Xo3pq2rf3j4ifih2f2gfX6cd2b2d2c8b/4.X4opqf3ji4fh6fX3cdcdcd4b2c6bX/5.X4opfj3f4ih6fX10c3d6b2jX/6.2X4of3ih2f2jf3g2fX11cdcd5b2jiX/8.3Xfih4f5X2g3bcbcbcbcbcecbcbc3b4ifX/10.b2X4fX5jX2b2e3b3cbc2ed3c8bgX/10.bed4X6jiXde3d2bcb3e2d5bed3ede2b.bcbc/11.e2dXf3j5ifX2dce3b3e2d4babdedede2d2ecb/11.b2Xjf2j2i3h2gXb2c3b3e2d2b4abc2dcd4c2bX/10.2X2jf2j2i4hg2fXb2c2b2evw4babab6cbc2b2jX/7.3X4jf2ji3h3g2fX6b2dvw2b3a2bcbcbc5bh2iX/6.Xf5j2if2i2h3g2fX2c4bdcbcvw2ba2bcbcb2c4bg3hfX/5.Xf4j3ihfj5g3fXc5bcbc2bvwa6bed3b5ghgfX/5.X3j3ih3g8fXcbc3b3cbcbv5b4e2b2f7gfX/4.Xfj3i4g9fX6bcbcb2cvw2bed2edcd2bX3fg5fX/4.Xfj3fg7f5Xbw6bcb3cvb4e2dcdc2b.X3fn4fX/4.X2f3n5f3Xdcbd2bcbc2b2cb2cavede2dcd2c4b.Xf5n2fX/4.Xf4nm2f2Xbac2dc3bc5d5ave3dcd2c4b2.Xf3n2mkfX/4.X3n2mlkX3.2bdbcbvwcb3cbc5beb3c6b3.X3n2mlkX/4.X2n2m2lkX4.3b2evw8b3ed3bc6b4.X2n2m2lkX/4.X2n2mxlkXd3bdede2d2v2wd3ede2c9b4.bcXn3mxlkX/4.Xn2m2l2kXed3ede2d2cb2v2w2d3cdc12bcbXn2m2l2kX/3.X2n2ml3kXd2cd4c5bdvdcwcd2c2bd3ed3ed2ecX2nm2l3kX/3.X2nm2l3kXb2cbd2c5b4cvd2wc2b2edede2dcdc3b2nmlx3kX/3.X5f3kX.14b2d2vbw2becdcd4c5bX5f2kX/3.Xjfjfj2fXdb.9b3edb2cbvw2be5cbc5bX2jfjfjfX/2.Xjfjf2j2fX2d4b4Xb2ecd4bvw7bc6b2eXjfjf2j2fX/2.Xjfjfj4fXdc2ea3eb2ecdc2bcbv4ba8b2ecbXjfjfj4fX/2.Xififi2fhfX3cdaedbde2c5bvwbab3abab2dcac2bdXififi2fhfX/2.X6fg2fX2cba2eb2e2dc9baba6bc2a2bcX6fg2fX/2.Xjgf3g3fX3bacb2e2c6babab4a4b5a3bXjgf3g3fX/3.X7fX4bae9bc2babab2a2babab4a4bX7fX/4.3X3fX3.3b3a4bc6b3a2b9a4b2.3X3fX/7.3X6.2b5a2bcbc6bab8a3b7.3X/20.4Xa4ba3b5a4X'],
 slump1:[-31,-54,'45.bc/17.X24.b.bcb/16.XrX22.b2ecb/16.X2r2X18.2bdecb/16.X4r2X13.4b2ed3b/17.Xpq3rX8.3bdedededcdb/18.Xo2qroX6.b4e2dcd5b.c/19.X3qpX4.2b2e2d2c7b5.c/20.X3poX2.b3e2d2c8b3.bc/20.Xr2poX.be3d3c8b3.bcb/20.XrqpoXb2edcd2c4b2c2b.b.beb/20.Xrqp2oXed2cbc10b2edc2b/.2X17.Xrqp2oXdcd5bcbc3b3ec3b/XrqX16.Xrq2poX2c5bc5be2d2c2b/XrqX16.Xrqp2oXc5bcbc3be2dcd4b/.XroX12.3X3fp2oX5bc6bcdc5bcbc/.XrpX10.2X6jfoX4b2cbc3b2dc2b4ecb/.X2roX8.X7j3fXed3c5bd2cbedecd2b/.X2rq2X6.X7jfihfX9bdcdb3e2dc2b8.b2.c/.Xr3qr2X3.X6j2ifh3fXde3d2b3cb2edcdc9b.bcb/.Xr3q3r4X4j3ifihfhgX6de3b3ecd2c2b4ec2edcb/2.Xpo2pq3rf4j4ifh2f2gfXdcdc3d2b2dcdbc3b3dcd2c2b/3.X2o3pqrf3j3ihfihfh2gfXcdcdcdcd3bd2c4b2dcd2c2b/4.2X3o2pf3j4fih6fX8c4d5b2c2bd3b/6.X5o3f3i2hj6fX9c4d7b2e3b/7.X4of2ih3f3X3g2fXcbcbcbcb6c3bdedec2b/8.4X2h3f2X3j2Xf4bcb3cbc2eb3c2b2ededc2b/9.bed2X2fX7jXd3ebcbcbc2e2d5b3d2c3bX/10.edcd2X4j4ifXdedebcb3e2d4babcd2c3b2fX/8.b.bc2Xjf2j3i4hXbcdc2b3e2d2bab2abcbc4bfijX/7.beb2X3jfj2i4h2gfXbcdcb2evw4babab2c4b2fhij2X/7.3X4jf2ji4h2g2fXbcbcb3dvw2bab2a7b2f3h2jX/6.Xf5j2if2i2h4g2fX5bd2cvbw2b2abc5b2fhg3hifX/5.Xf4j3ihfj2h4g2fXc7bcbvwba7b3f6g2hfX/5.X3j3i2h2g3fg5fX3b2cbdcbcbvw6b2X4f7gfX/4.Xfj3i5g2fi6fXbc3bcdcbc2bvbab6.2X4fg5fX/4.Xfj3fg10f3Xec3b2dcbcbcvw10b.2X3fn4fX/4.X2f3n6f5X11bcbcvwdededededed3bfb4n2fX/4.Xf4nm2f3Xac5dvc6b4cv2ededede5d2edcbn2mkfX/4.X3n2mlkX4bcd2cbcvc5b2cb2abecdcdcd7c3bn2mlkX/4.X2n2m2lkX5.4bvw8baedbe3cb3cbcbc4bn2m2lkX/4.X2n2mxlkX5.2bed2vcbcd3ede2c16bn3mxlkX/4.Xn2m2l2kX5.b2e3d2vwe4d2cbc14bcn2m2l2kX/3.X2n2ml3kX4.b2ed2c3b2vw4c14bebcbnm2l3kX/3.X2nm2l3kXb2.b2edcd3b4cvwcbc2b12e2b2nmlx3kX/3.X5f3kXb.be2d2c7bcb2vw2dbe6dcd2c2b.X5f2kX/3.Xjfjfj2fX2db2ed2c6be2b3dvw2bedcdcdcd2c3bX2jfjfjfX/2.Xjfjf2j2fX2dbc7b2edec2bcvw7bc8bXjfjf2j2fX/2.Xjfjfj4fXdc7b2ecdc4bvw14becXjfjfj4fX/2.Xififi2fhfX2cb2d2bede2c6bvbab3a7b2c2bXififi2fhfX/2.X6fg2fXcbcabc2e3dc5bv3baba6bc2a3bX6fg2fX/2.Xjgf3g3fX3bad3cbc6ba3b4a4b5a2bcXjgf3g3fX/3.X7fX2.2bae9bc2babab2a2babab4abc2bX7fX/4.3X3fX4.2b3a10b5ab9a6b3X3fX/7.3X7.b5a2bcbc8b8a4b6.3X/20.4Xa4ba3b5a4X'],
 hold:[-38,-48,'4.X17.5X/3.XjX5.2X8.X5jX/.3XjfX3.XjiX6.X6jiX/Xjf2jfX3.XjfX5.X3j6iX/Xjfj2iX3.XjfX5.X2j2i4hgfX/Xjfj2hg3X2jfX4.Xfj2i4h2gfX/Xjhfg4f2j2fX4.Xfji3h3g2fX/Xig5f2j2f2X3.Xjfji2h3g3fX/.2X10fn3X2jfjh4g3fX/3.X2fh2g4f3nf2jifg6fX/4.Xg7f2mnmf2ih6fX/5.X6f2m3lkfh2g3f2X/6.2X3fmx3l2kf2g3fX/8.Xlk2lkx3kfg3fX/9.X7kfg3fX/10.2X5k4fX/12.Xfk5fX/13.2X4fX/15.4X'],
 back:[-32,-68,'4.2X5.2X/3.XjiX3.XjiX/.3XjfX3.XjfX/X2jXjiX3.XjhX/Xjf2jigX2.XjgfX/Xjif2hgf2X2j2fX/Xjghfg3f2j2fX/.X7fj2fX/2.2X4fi4fX/4.X2f3g3fX/4.Xig5fX/4.X6fX/3.X3n4fkX/4.X2nmx2lkX/4.Xn2m2l2kX/4.Xn2m2l2kX/4.Xnm2l3kX/4.Xnmlx3kX/4.Xn2l4k2X/4.Xfl4kf2j7X/4.X2f3kf4j2f4jX/4.X2j3f2i2jf6jiX/4.Xf2i5hf4j5iX/4.Xfj2g4hf2j3i3hgfX/5.X4f2ghfj2i4h2gfX/6.2X6fji4h2g2fX/8.3X3fji2h4g2fX/11.2Xfjh5g2fX/13.2Xg7fX/15.X6fX/16.6X'],
 throw:[-43,-48,'27.5X/23.4X5jX/17.6X2jf6jiX/16.Xf6jf3j6iX/15.Xf7jf2j2i4hgfX/13.2Xn2fj5ifj2i4h2gfX/4.4X3.2X5nfi4hfji3h3g2fX/3.X4jX.X5n2mkf4gfji2h3g3fX/3.Xij2ifX4n2m2lk6fjh4g3fX/4.2X2hg3f3m2l2k7fg6fX/5.Xjg3fif3lx2kf7X5fX/6.Xg3fifx4k2X7.5X/.2X.2X4fhg2f3kX/X2jX3jifg4fk2X/Xjihjh3fg3fkX/.Xg8f3X/Xj9fX/Xjhfh2f4X/.X4fX/2.4X'],
 high:[-26,-74,'6.2X/5.Xji4X/4.X2jfjfjiX/4.Xjfjf2j2fX/4.Xifjfj4fX/4.X4fi2fgfX/4.Xj2h3fg2fX/4.Xfg2fg4fX/4.Xn7fX/3.X2nm5fX/3.X2nmlxlfkX/3.Xn2m2l2kX/2.X2n2ml3kX/2.X2nm2l3kX/2.Xn2ml3kX/2.Xnmlx3kX/.Xfn3l3kX/.Xjfl4kfX/.Xfjf3kfX/Xf3j4fX/Xf7jX/Xf3j4ijX/.X2j6ijX/.Xfj2i4hijX/2.Xji6hifX/3.Xi5h2fjf2X/4.X4hf6jX/4.Xj2hf4jijifX/5.Xhf3j3ihihX/6.Xf2j2i3h2gfX/6.Xfj2i4hg2fX/7.Xji3h3g2fX/7.Xji2h3g2fX/8.X4g4fX/9.X6fX/10.X3f2X/11.3X'],
 slam:[-42,-45,'28.X/26.2Xj3X/25.X6jX/24.X4jijifX/23.X3j3ihihX/22.Xf2j2i3h2gfX/21.Xjfj2i4hg2fX/20.X2jfji3h3g2fX/19.X3jfj2h4g2fX/18.X3j2ifgfg5fX/17.X3j2i2h7fX/16.X3j2i2h2g4f2X/15.X3j2ih3g3f2X/14.X3j2ih2g4fX/13.X3j2ih2g4fX/11.2X3j2i3g3f2X/10.Xf3j2i2g4fX/10.X2j3i2g4fX/9.Xfj2ih2g3f2X/9.Xfj2hg4fX/8.Xjfjg5fX/8.X2j6fX/7.Xj8fX/7.Xf3nfg2fX/7.X4nm2fX/6.X3n2mlkfX/6.X2n2m2lkfX/5.X2n2mlx2kX/5.X2nm3l2kX/4.X2n2m2l2kX/4.X2nm2l3kX/3.X2n2m2l2kX/3.X2nm2l3kX/3.Xn2m2l3kX/3.Xnm2lx2kX/2.2X4f3kX/.Xjfjfji2fX/Xjf2jfj2fiX/Xjfjfji2fhX/X7fg2fX/.Xfhfgfg2fX/.Xj7fX/2.X6fX/3.6X'],
 low:[-42,-45,'26.6X/25.X6jX/24.X6jifX/23.X3j5ihX/22.Xf2j2i4hgfX/21.Xjfj2i4h2gfX/20.X2jfji3h3g2fX/19.X3jfji2h3g3fX/18.X3jifj5g3fX/17.X3j2ih8fX/16.X3j2i2hg6fX/14.2X3j2ih3g4f2X/13.Xf3j2ih2g4f2X/13.X3j2i3g4fX/12.Xfj3i2g4f2X/12.Xfj2h2g4fX/12.Xjfg5f2X/11.Xj8fX/11.Xf4n3fX/11.X4nmk2fX/10.X3n2mlkfX/10.X2n2m2lkfX/9.X2n2mlxlkX/8.2Xfnm3l2kX/7.X3jfm2l3kX/7.Xj2i2fl3kX/8.Xig2fl3kX/2.2X4.Xjg2fx2kX/.X2j5Xjg3f2kX/.Xj2i3jfj5fX/.2X2g3h4fh2fX/Xjfi7fg2fX/Xji11fX/.X2g2h7fX/2.X8f2X/3.8X'],
 limp:[-26,-46,'11.4X/9.2X4jX/8.X6jiX/7.X4j5iX/7.X2j3i3hgfX/7.Xj2i4h2gfX/6.Xfji4h2g2fX/6.Xfji2h3g3fX/5.Xjfjh4g3fX/5.X2jfg6fX/5.Xj2i6fX/4.X2ji2h4fX/3.Xf2jih2g2fX/3.X2j2i2g3fX/2.Xfj2ihg3fX/2.Xfj6fX/2.X2f4n2fX/2.Xf5nmfX/2.Xf3n2mlkX/2.X3n2m2lkX/2.X2n2mx2lkX/2.Xn3m2l2kX/2.Xn2m2l3kX/2.Xn2flx3kX/3.X2j3f2kX/2.X6jfX/.X3j3i2fX/.Xj2fihf2j2X/.Xf2j4fjijX/.X2j3f2jfhifX/X2j3f2j2ifgfX/Xjif3Xghg3fX/XjhfX2.Xhg3fX/XjgfX3.X2fXfX/.X2fX3.Xif2X/2.2X5.2X'],
 rest:[7,-48,'4.5X/3.X5jX/2.X6jiX/.X3j5ifX/X3j2i3h2gfX/X2j2i4hg3fX/Xj2i3h3g3fjX/Xji3h3g3f2hj2X/.X6g4f3hifX/2.X8fg2hghifX/3.X6f7gfX/4.3X4f3g5fX/7.2X5f2n3fX/9.2Xf4nmfX/10.X4nmlkX/10.X3n2mlkX/10.X2n2m2lkX/10.Xn3mxlkX/10.Xn2m2l2kX/10.Xnm2lx2kX/10.X6fkX/10.X6jfX/10.X3j3ifX/9.X2jf2ihfj2X/9.Xjfjfg2f3jX/10.X2j2f2jf3iX/9.X2j3fj2ifhgfX/8.X2j2f2XjighfgfX/8.XjifX2.Xig4fX/9.XgfX3.XgfX2fX/9.XifX3.Xjf3X/10.2X4.XifX/17.2X'],
 rise:[7,-68,'14.2X/11.3XjiX4.2X/10.XjiXjfX3.XjiX/10.Xjf2jiX3.XjfX/10.XjfjihgX2.XjgX/10.Xjif2g2f2X2j2fX/10.Xjgh5f2j2fX/11.X6f2j2fX/12.2X3fi4fX/13.X2f3g3fX/14.Xg6fX/13.Xn6fX/13.X2n5fX/13.X2nmx2lkX/13.Xn2m2l2kX/12.X2n2ml3kX/12.X2nm2l3kX/12.Xn2mlx3kX/11.2Xf3l3kX/4.7X2jfm5kX/3.X4j2f4j2f2k2fX/2.X7jfj4i4fX/.X3j5i2fih3g3fX/X3j2i3hg2f3g5fX/X2j2i4hg2fg6fX/Xj2i3h3g7f2X/Xji3h3g5f3X/.Xh5g4f2X/.Xj7f2X/2.X6fX/3.6X'],
 loose:[7,-46,'4.5X/3.X5jX/2.X6jiX/.X3j5ifX/X3j2i3h2gX/X2j2i4hg2fX/Xj2i3h3g2fX/Xji3h3g3fX/.X6g4fgX/2.X8f2hfX/3.X6fh3gX/4.X4fh4gfX/5.Xf7g2fX/6.Xf5g3fX/7.Xf3g5fX/8.X3fn4fX/8.Xf5n2fX/8.Xf3nmnmX/8.X4nm2lkX/8.X3nmx2lkX/8.X2n2m2l2kX/9.X3m2l2kX/9.Xnm2l3kX/9.Xn2fx3kX/9.Xf2j3fkX/8.X4ji2jX/8.X3j3i2fX/8.Xj2figf2j2X/8.Xf2j4fjijX/8.X2j3f2jfhifX/7.X2j3f2j2ifgfX/7.Xjif3Xihg3fX/7.XjgfX2.Xhg3fX/7.Xj2fX2.Xj2fXfX/8.XfX4.X2f2X/9.X6.2X']
}
const djinnTones={a:'#1c2342',b:'#33416c',c:'#56699c',d:'#8ba2cf',e:'#ccdcf4',f:'#141a36',g:'#26335c',h:'#435a92',i:'#7393cc',j:'#b4d2f4',k:'#6a4420',l:'#b07a30',m:'#f0bc58',n:'#ffeaa8',o:'#2a2a38',p:'#52536a',q:'#8f91a6',r:'#d2d4de',s:'#1a7fd8',t:'#7fe0ff',u:'#f4feff',v:'#eafcff',w:'#5fc8ff',x:'#fff6d0',X:'#0b0d1b'}
function paintPart([ox,oy,data],tones){
 const rows=data.split('/').map(r=>r.replace(/(\d+)(.)/g,(_,n,ch)=>ch.repeat(+n))),img=document.createElement('canvas')
 img.width=Math.max(...rows.map(r=>r.length));img.height=rows.length
 const g=img.getContext('2d')
 rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.'){g.fillStyle=tones[r[i]];g.fillRect(i,j,1,1)}})
 return {img,x:ox,y:oy}
}
// Enraged he goes storm-dark, lit from within. For an instant after each strike
// the light takes over completely.
const djinnRage={...djinnTones,a:'#080d20',b:'#101c40',c:'#1b3570',d:'#2c6cc4',e:'#86dcff',f:'#080c1e',g:'#122248',h:'#21488c',i:'#3f8fe0',j:'#b0f0ff',s:'#38c8ff',t:'#e0fcff',u:'#ffffff',v:'#ffffff',w:'#38c8ff'}
const djinnLit={...djinnTones,a:'#1450b8',b:'#1f7cf0',c:'#4cbcff',d:'#a6ecff',e:'#ffffff',f:'#103c94',g:'#1c66d8',h:'#3fa4ff',i:'#9ce4ff',j:'#ffffff',k:'#a87830',l:'#f0bc58',m:'#ffeaa8',n:'#ffffff',s:'#ffffff',t:'#ffffff',u:'#ffffff',v:'#ffffff',w:'#e0fcff'}
const djinnArt=[djinnTones,djinnRage,djinnLit].map(tones=>Object.fromEntries(Object.entries(djinnParts).map(([k,v])=>[k,paintPart(v,tones)])))
const ditherTiles=[]
function clearDithered(level){
 // Knock out an even scatter of pixels from whatever has been drawn so far.
 if(level<=0)return
 level=Math.min(16,Math.floor(level))
 if(!ditherTiles[level]){
  const tile=document.createElement('canvas');tile.width=tile.height=4
  const g=tile.getContext('2d');for(let i=0;i<16;i++)if(bayer[i]<level)g.fillRect(i&3,i>>2,1,1)
  ditherTiles[level]=tile
 }
 c.save();c.globalCompositeOperation='destination-out';c.imageSmoothingEnabled=false
 c.fillStyle=c.createPattern(ditherTiles[level],'repeat');c.fillRect(-20,-160,worldWidth+40,340);c.restore()
}
function drawDjinn(o){
 const p=djinnPose(o),lit=o.raged&&o.hp&&!reduced.matches&&(o.surge<.07||(o.surge>.14&&o.surge<.19)),look=lit?2:o.raged?1:0,worn=wearStage(o.hp),snap=v=>round(v*arenaScale)/arenaScale
 if(!o.hp){p.front='limp';p.rear='loose';p.head='hurt'}
 const part=(name,dx=0,dy=0)=>{const a=worn?djinnPart(look,worn,name):djinnArt[look][name];c.drawImage(a.img,snap(o.x+p.dx+dx+a.x),snap(floor+p.dy+dy+a.y))}
 c.save();c.imageSmoothingEnabled=false
 c.beginPath();c.rect(-60,-200,300,200+floor+2);c.clip()
 const still=reduced.matches?0:time,lean=(p.lean||0)*-.35*djinnSize
 if(p.whole)part(p.whole)
 else{
  // Trailing parts lag behind the shoulders, and the vapour never stops moving.
  const drift=Math.floor(still*(o.raged?10:6))%4,head=p.head==='calm'?'calm'+drift:p.head
  part('tail'+Math.floor(still*(o.raged?17:12))%6,lean,-1)
  part(p.rear,0,p.rear==='rest'?.8*Math.sin(still*2.2-.6):0);part('body'+drift);part(head,0,-.6*Math.sin(still*2.2-.4));part(p.front)
 }
 c.restore()
 // His cloud lights up from inside as a rally builds.
 const heat=Math.max(0,...o.orbs.filter(b=>b.kind==='ball').map(b=>b.n))
 if((heat||o.flash<.2)&&o.hp){
  c.save();c.globalCompositeOperation='source-atop'
  drawGlow(o.x+p.dx,floor+p.dy-52*djinnSize,round(34*djinnSize),o.raged?'#38c8ff':'#7fd0ff',Math.min(.6,.09*heat)+(o.flash<.2?.35*(1-o.flash/.2):0));c.restore()
 }
 if(o.hole<1.3&&o.hp){
  const [hx,hy]=o.holeAt,r=10*djinnSize*(1-easeStep(o.hole,.25,1.3)),at=p.whole?p.whole[0]==='s'?[4,-25]:[-2,-35]:[hx*djinnSize,hy*djinnSize],x=round(o.x+p.dx+at[0]),y=round(floor+p.dy+at[1])
  if(r>=1){
   c.save();c.globalCompositeOperation='source-atop';drawGlow(x,y,round(r+8),'#bff4ff',.9);c.globalCompositeOperation='destination-out'
   for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++)if(Math.hypot(i,j*1.1)+1.3*Math.sin(Math.atan2(j,i)*5+o.hole*9)<r)c.fillRect(x+i,y+j,1,1)
   c.restore()
  }
 }
 if(!o.hp)clearDithered((deathAge-.16)/.8*16)
}
function drawFallingCuffs(o){
 const t=deathAge-.32
 if(o.hp||t<0)return
 // They drop from wherever his wrists were, and stay where they land.
 if(!o.cuffs){
  const p=djinnPose(o),down=p.whole?.[0]==='s',k=djinnSize,x=o.x+p.dx
  o.cuffs=[[x+(down?-34:-27)*k,down?14:37*k-p.dy,-9],[x+(down?33:29)*k,down?14:40*k-p.dy,8]]
 }
 for(const [x,h,v] of o.cuffs){
  const g=330,land=Math.sqrt(2*h/g),s=t-land,y=s<0?h-g*t*t/2:s<.22?9*Math.sin(Math.PI*s/.22):s<.34?2.5*Math.sin(Math.PI*(s-.22)/.12):0
  const X=round(x+v*Math.min(t,land+.34)),Y=round(floor-y)
  box(X-5,Y-8,10,8,ink);box(X-4,Y-7,8,6,'#b07a30');box(X-4,Y-7,8,2,'#ffeaa8');box(X-3,Y-5,5,1,'#f0bc58');box(X-4,Y-2,8,1,'#6a4420');box(X+1,Y-6,2,4,'#3a2413')
 }
}
const orbHeat=[['#bff4ff','#4fb4ff','#2a6fd8'],['#d4f6ff','#6fc8ff','#3a86f0'],['#ece4ff','#a48cff','#6a48e0'],['#f6e6ff','#cf9cff','#9a4ff0'],['#fff6d0','#ffd76a','#e0a02a'],['#ffffff','#ffeaa0','#ffb83a']]
function drawOrb(x,y,r,n,red){
 const [mid,rim,glow]=red?['#ffd0d0','#ff5a6a','#e02a48']:orbHeat[Math.min(5,n)],spin=reduced.matches?0:time
 x=round(x);y=round(y)
 drawGlow(x,y,round(r*3.4),glow,.85);disk(x,y,round(r),rim);disk(x,y,round(r*.78),mid);disk(x,y,Math.max(1,round(r*.5)),'#ffffff')
 for(let i=0;i<4+Math.min(3,n);i++){
  const a=i*1.7+Math.floor(spin*14)*1.3,b=a+.5*Math.sin(i*5+spin*20),d=r*(1.6+.5*Math.abs(Math.sin(i*3+Math.floor(spin*14))))
  line(x+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9,x+Math.cos(b)*r*1.4,y+Math.sin(b)*r*1.4,'#ffffff');line(x+Math.cos(b)*r*1.4,y+Math.sin(b)*r*1.4,x+Math.cos(a)*d,y+Math.sin(a)*d,rim)
 }
}
function zigzag(x,y,X,Y,amp,seed,color,edge){
 const n=Math.max(3,Math.ceil(Math.hypot(X-x,Y-y)/7));let px=x,py=y
 for(let i=1;i<=n;i++){
  const f=i/n,q=i===n?0:Math.sin(seed*7.3+i*12.9)*amp,w=i===n?0:Math.sin(seed*3.1+i*7.7)*amp*.5,nx=x+(X-x)*f+(Math.abs(Y-y)>Math.abs(X-x)?q:w),ny=y+(Y-y)*f+(Math.abs(Y-y)>Math.abs(X-x)?w:q)
  if(edge)line(px+1,py,nx+1,ny,edge);line(px,py,nx,ny,color);px=nx;py=ny
 }
}
function drawDjinnFront(o){
 c.save()
 const p=djinnPose(o),a=o.act,jitter=reduced.matches?0:Math.floor(time*18),X=o.x+p.dx,Y=floor+p.dy,tint=o.raged?'#38c8ff':'#5fc8ff'
 if(o.hp&&a){
  if(a.kind==='rally'&&a.thrown<a.throws){
   const left=a.charge+a.thrown*twinGap-a.t,grow=a.thrown?Math.min(1,1.2-left/.65):easeStep(a.t,.05,a.charge*.75),swing=easeStep(-left,-.08,0),[hx,hy]=(p.front==='back'?handBack:handHold).map((v,i)=>(v+(handMeet[i]-v)*swing)*djinnSize)
   if(left>0&&!(p.front==='throw')&&grow>.05){
    drawOrb(X+hx,Y+hy,1+4.5*grow,0)
    if(grow<.9&&!reduced.matches)for(let i=0;i<5;i++){const t=i*1.26+a.t*5,d=22*(1-(a.t*2.2+i*.2)%1);box(X+hx+Math.cos(t)*d,Y+hy+Math.sin(t)*d,1,1,'#bff4ff')}
   }
  }
  // The tell: lightning leaps between his horns just before he lets go.
  const next=a.kind==='rally'?Math.min(a.thrown<a.throws?a.charge+a.thrown*twinGap-a.t:9,...o.orbs.filter(b=>b.state==='out'&&b.n<=b.returns).map(b=>b.T-b.t)):9
  if(next<.34||(a.kind==='enrage'&&a.t>.4))zigzag(X-14*djinnSize,Y-101*djinnSize,X+12*djinnSize,Y-101*djinnSize,3.4,jitter,'#ffffff',tint)
  if(a.kind==='skims')for(let i=0;i<a.count;i++){const s=a.t-skimWind-i*skimGap;if(s>-.42&&s<0)drawOrb(X-50*djinnSize,Y-24*djinnSize+12*easeStep(s,-.2,0),5*easeStep(s,-.42,-.1)+1,0,true)}
 }
 for(const b of o.orbs){
  if(finished())break
  const [x,y]=orbAt(o,b),red=b.kind==='skim',r=red?(b.under?1+4*Math.min(1,b.t/b.charge):5):5.5+.45*Math.min(5,b.n)
  if(!reduced.matches)for(let k=5;k>0;k--){
   if(b.t<k*.016)continue
   const [tx,ty]=orbAt(o,{...b,t:b.t-k*.016});c.globalAlpha=.42-k*.07;disk(round(tx),round(ty),Math.max(1,round(r*(1-k*.13))),red?'#ff5a6a':orbHeat[Math.min(5,b.n)][1])
  }
  c.globalAlpha=1;drawOrb(x,y,r,b.n,red)
  // It draws itself together out of his storm, and strikes down like lightning.
  if(b.under&&b.t<b.charge&&!reduced.matches)for(let i=0;i<6;i++){const t=i*1.05+b.t*6,d=17*(1-(b.t*3+i*.17)%1);box(x+Math.cos(t)*d,y+Math.sin(t)*d,1,1,i%2?'#ff8a96':'#ffffff')}
  else if(b.under&&b.t<b.charge+sparkDrop+.05)zigzag(b.from[0],b.from[1],x,y,3,jitter,'#ffffff','#ff5a6a')
  if(b.state==='in'&&!red){
   const f=1-Math.abs(b.t-(b.T-orbGlint(b)))/.115
   if(f>0){
    const big=round(16*f),q=round(big*.42),gx=round(x),gy=round(y)
    box(gx-big,gy,2*big+1,1,'#ffffff');box(gx,gy-big,1,2*big+1,'#ffffff')
    for(let k=1;k<=q;k++)for(const [ux,uy] of [[1,1],[1,-1],[-1,1],[-1,-1]])box(gx+ux*k,gy+uy*k,1,1,'#7fe6f8')
   }
  }
 }
 // Raged, current crawls over him and jumps from his cuffs.
 if(o.raged&&o.hp&&!reduced.matches&&!p.whole){
  for(let i=0;i<3;i++){
   const t=Math.floor(time*11+i*3.7),h=k=>{const v=Math.sin(t*(12.9+i*7.1)+k*78.2)*43758.5;return v-Math.floor(v)}
   if(h(0)<.35)continue
   const side=h(1)<.5?-1:1,x=X+side*(8+h(2)*16),y=Y-20-h(3)*42
   zigzag(x,y,x+side*(8+h(4)*9),y+(h(5)-.5)*22,3,t,'#ffffff','#38c8ff')
  }
 }
 // Lightning runs out along the stones from his fist.
 if(o.quake<.3&&!finished()){
  c.globalAlpha=1-o.quake/.3;const reach=20+300*Math.min(.22,o.quake)
  for(const d of [-1,1])for(let k=0;k<2;k++)zigzag(o.fistX-4,floor-2,o.fistX-4+d*reach,floor-3-k*4,4,jitter+k*3+d,k?'#ff8a96':'#ffffff','#ff5a6a')
  c.globalAlpha=1
 }
 if(o.bolt<.36){
  c.globalAlpha=1-o.bolt/.36
  zigzag(X+16,-90,X,Y-96*djinnSize,9,Math.floor(o.bolt*22),'#ffffff','#38c8ff');zigzag(X-10,-90,X,Y-96*djinnSize,11,4+Math.floor(o.bolt*22),'#c8f4ff','#1f7cf0');drawGlow(round(X),round(Y-60*djinnSize),round(48*djinnSize),'#38c8ff',.7);c.globalAlpha=1
 }
 drawFallingCuffs(o)
 for(const s of stormBits){if(s.soft==='streak'){box(s.x,s.y,s.life>.6?4:s.life>.3?3:1,1,s.color);continue}const l=s.soft?(s.life>.5?3:s.life>.25?2:1):s.life>.14?2:1;box(s.x,s.y,l,l,s.color)}
 if(o.hp&&a?.kind==='fallen'&&a.t>fallLand+.1&&a.t<a.length)for(let i=0;i<4;i++){
  const t=(reduced.matches?0:time*4.6)+i*Math.PI/2,sx=round(X-12+14*Math.cos(t)),sy=round(Y-50+4*Math.sin(t)),n=Math.sin(t)>0?2:1
  box(sx-n,sy,2*n+1,1,'#ffdf7a');box(sx,sy-n,1,2*n+1,'#ffdf7a');box(sx,sy,1,1,'#ffffff')
 }
 c.restore()
}

// The ruins of a temple on a mountaintop. Its front has fallen away, leaving a
// view over snowy peaks and a sea of cloud.
function buildSummit(){
 const layer=document.createElement('canvas');layer.width=160;layer.height=290
 const g=layer.getContext('2d'),rand=seeded(7117);g.translate(8,120)
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(round(x),round(y),w,h)}
 const sky=['#0a0e20','#101730','#182242','#223158','#304572','#45608f','#6482ae']
 for(let y=-120;y<104;y++)for(let x=-8;x<152;x++){
  const v=Math.max(0,Math.min(sky.length-1.01,((y+74)/164)*(sky.length-1))),n=Math.floor(v)+(v%1>(bayer[(y&3)*4+(x&3)]+.5)/16?1:0)
  rect(x,y,1,1,sky[n])
 }
 // Storm cloud overhead, lit from below.
 function bank(y,n,r,body,edge,under){
  const heads=Array.from({length:n},(_,i)=>[-14+i*188/n+rand()*9,y+rand()*9-4,r*(.6+rand()*.5)])
  for(let py=round(y-r*1.6);py<y+r*1.4;py++)for(let px=-8;px<152;px++){
   let d=9,down=9,up=9
   for(const [hx,hy,hr] of heads){const q=(px-hx)/1.7;d=Math.min(d,Math.hypot(q,py-hy)/hr);down=Math.min(down,Math.hypot(q,py+1-hy)/hr);up=Math.min(up,Math.hypot(q,py-1-hy)/hr)}
   if(d<1)rect(px,py,1,1,(edge.top?up:down)>=1?edge.col:ditherLevel(px,py,(py-y+r)/(r*2),3)>.5?under:body)
  }
 }
 bank(-88,9,18,'#0e1429',{col:'#2a365c'},'#141c38');bank(-60,8,16,'#131b36',{col:'#3a4a78'},'#1b2648');bank(-34,8,11,'#1b2648',{col:'#54699c'},'#263560')
 // Snowy peaks. Light falls on their left faces.
 function peak(ax,ay,slope,snow,rock,lit,cap,shade,edge){
  for(let x=-8;x<152;x++){
   const d=Math.abs(x-ax),jag=2.2*Math.sin(x*.55+ax)+1.4*Math.sin(x*1.3+ay),y=round(ay+d*slope+(d>2?jag:0))
   if(y>104)continue
   const left=x<ax+1.5*Math.sin(y*.3),line=round(ay+snow+3.4*Math.sin(x*.8+ax)+2.4*Math.sin(x*1.9))
   for(let j=y;j<106;j++){
    const leftHere=x<ax+(j-ay)*.13+2*Math.sin(j*.33),white=j<line||(j<line+9&&((x*3+j*5)%11<2))
    rect(x,j,1,1,white?(leftHere?cap:shade):leftHere?lit:rock)
   }
   rect(x,y,1,1,left?edge:shade)
  }
 }
 peak(122,58,.8,11,'#2c3b63','#3a4c7a','#8fa6cc','#6079a8','#a6badb')
 peak(12,44,.86,15,'#2c3b63','#3a4c7a','#a9bfe0','#6079a8','#c3d5ee')
 peak(58,16,1.0,27,'#27355a','#384b7a','#d3e2f4','#7189b8','#f0f7ff')
 peak(92,64,.95,9,'#223054','#30416c','#9db3d8','#5a72a2','#b7cae6')
 // A sea of cloud laps at the summit.
 bank(88,9,9,'#5d76a6',{top:true,col:'#c6d8f0'},'#48608f');bank(98,11,8,'#7088b6',{top:true,col:'#dce9f8'},'#50699a')
 // Two worn steps run the whole width, and carry what still stands.
 function slab(y,h,face,top,seam,shift){rect(-8,y,160,h,face);rect(-8,y,160,1,top);for(let x=shift-8;x<152;x+=23)rect(x,y+1,1,h-1,seam)}
 slab(97,5,'#46527a','#a3b3d6','#2c3658',9);slab(102,6,'#38436a','#8193bd','#232c4b',20)
 function column(x,h,w,broken){
  const base=97,tone=['#b4c3e2','#8797c0','#65749f','#4c5a85','#36426a','#28325a']
  for(let i=0;i<w;i++){const f=i/(w-1);rect(x+i,base-h,1,h,tone[Math.min(5,Math.floor(f*5.4))]);if(i%3===2)rect(x+i,base-h,1,h,tone[Math.min(5,Math.floor(f*5.4)+1)])}
  for(let y=base-h+17;y<base-4;y+=19)rect(x,y,w,1,'#2c3658')
  rect(x-1,base-5,w+2,2,'#8797c0');rect(x-2,base-3,w+4,3,'#5a6893');rect(x-2,base-3,w+4,1,'#b4c3e2')
  if(broken)for(let i=0;i<w;i++){const n=(i*7)%5+(i>w/2?3:0);for(let k=0;k<n;k++){g.clearRect(x+i,base-h+k,1,1)}}
  else{rect(x-1,base-h-3,w+2,3,'#8797c0');rect(x-3,base-h-6,w+6,3,'#65749f');rect(x-3,base-h-6,w+6,1,'#c6d4ee')}
 }
 // Broken stumps are painted on a layer of their own so the view shows past them.
 function stump(x,h,w){
  const saved=document.createElement('canvas');saved.width=layer.width;saved.height=layer.height
  saved.getContext('2d').drawImage(layer,0,0);column(x,h,w,true)
  g.save();g.globalCompositeOperation='destination-over';g.resetTransform();g.drawImage(saved,0,0);g.restore()
 }
 stump(50,30,9);stump(76,15,9)
 // The left corner still holds its beam and a piece of the gable.
 rect(-8,-32,55,10,'#4c5a85');rect(-8,-32,55,1,'#b4c3e2');rect(-8,-23,55,1,'#28325a');for(let x=-4;x<44;x+=8){rect(x,-30,3,6,'#36426a');rect(x,-30,1,6,'#65749f')}
 for(let i=0;i<7;i++)rect(47+i,-32+(i*5)%6,1,10-(i*5)%6-(i%3)*2,'#4c5a85')
 rect(-8,-36,52,4,'#5a6893');rect(-8,-36,52,1,'#c6d4ee')
 for(let y=-62;y<-36;y++){const w=round((y+62)*1.9)+4;rect(-8,y,Math.min(w,48),1,'#3f4c76');rect(Math.min(w,48)-9,y,3,1,'#8797c0');rect(Math.min(w,48)-6,y,1,1,'#c6d4ee')}
 column(2,120,11);column(29,120,11);column(137,150,12)
 // One drum of a fallen column on its side.
 rect(98,87,17,10,'#5a6893');for(let i=0;i<4;i++)rect(98,88+i*2.6,17,1,i<1?'#a3b3d6':'#44517c');rect(98,87,17,1,'#c6d4ee')
 for(let y=-5;y<5;y++){const w=round(Math.sqrt(25-y*y)*.62);rect(97-w,92+y,2*w+1,1,'#8797c0')}rect(96,90,3,4,'#5a6893')
 rect(-8,117,160,60,'#161d36')
 for(let i=0;i<60;i++){const x=(i*43)%160-8,y=122+(i*17)%46,w=6+(i*5)%9;rect(x,y,w,3+i%3,'#242e50');rect(x,y,w,1,'#3c4a76')}
 paintLedge(g,{top:'#56638c',far:'#424e78',joint:'#3a456c',lip:'#b4c3e2',shade:'#0e1428'},[[40,'#a8c4f0',.42]])
 // Rain standing on the flags.
 for(const [x,y,w] of [[8,111,16],[44,113,20],[84,110,14],[116,113,18]]){rect(x,y,w,1,'#8fa3d0');rect(x+2,y+1,w-4,1,'#6c7dac')}
 for(let i=0;i<22;i++){const x=(i*37)%158-7;rect(x,ledgeLip+1,1,1+(i*3)%5,'#7f93c4')}
 paintVignette(g)
 return layer
}
const summit=buildSummit()
function rainfall(t,near){
 const f=reduced.matches?0:t
 for(let i=0;i<(near?14:46);i++){
  const v=near?330:210,y=((i*61.8+f*v*(1+i%3*.12))%250)-120,x=((i*47.3-y*.3-f*24)%176+176)%176-14
  if(near||y<floor)for(let k=0;k<(near?6:4);k++)box(x-k*.3,y+k,1,1,near?'#a8bce6':i%3?'#4a5a88':'#6f83b4')
 }
 if(!near)for(let i=0;i<9;i++){const p=(f*2.6+i*.37)%1,x=(i*53+Math.floor(f*2.6+i*.37)*29)%148;if(p<.4){box(x-p*5,floor+1+i%6,1,1,'#a8bce6');box(x+p*5,floor+1+i%6,1,1,'#a8bce6')}}
}
function drawSummit(t,o){
 c.save();c.imageSmoothingEnabled=false
 // Everything here is laid under what is already drawn, so the nearest goes first.
 rainfall(t,false)
 for(const b of o.sky){
  c.globalAlpha=b.age<.07||(b.age>.11&&b.age<.17)?1:Math.max(0,.75*(1-b.age/.4))
  for(const [colour,grow] of [['#ffffff',0],['#5fc8ff',1]])b.arms.forEach((arm,k)=>{
   if(k&&grow)return
   for(let i=1;i<arm.length;i++)for(let g=grow?-1:0;g<=(grow||(k?0:1));g+=grow?3:1)line(arm[i-1][0]+g,arm[i-1][1],arm[i][0]+g,arm[i][1],k?'#a8e0ff':colour)
  })
  drawGlow(round(b.arms[0][3][0]),-40,56,'#2f86f0',.5*(1-b.age/.4))
 }
 c.globalAlpha=1
 if(o.flash<.18&&!reduced.matches){c.globalAlpha=(o.raged?.13:.16)*(1-o.flash/.18);box(-9,-160,worldWidth+18,340,'#a8c8ff');c.globalAlpha=1}
 // The sky blackens behind his rage.
 if(o.raged){c.globalAlpha=.42;box(-9,-160,worldWidth+18,340,'#03061a');c.globalAlpha=1}
 c.drawImage(summit,-8,-120)
 c.restore()
}
