// The Storm Djinn hurls a ball of lightning. A perfect parry knocks it back and
// he returns it, a little faster each time, until he misses and it goes through
// him. A plain block only pops it back: the rally goes on, but gets no closer.
// Where he fights from. size scales him, x is where he hovers, knight is where
// the player stands, and lifts are the heights he plays from, in turn.
const djinnLayouts={
 court:{size:.62,x:121,knight:24,lifts:[0],arc:[5,10]},
 sky:{size:.62,x:117,knight:26,lifts:[42],arc:[0,6]},
 roam:{size:.62,x:119,knight:26,lifts:[4,44,22],arc:[3,8]},
 edge:{size:1,x:135,knight:20,lifts:[0],arc:[2,12]}
}
let djinnLayout=djinnLayouts.court
const djinnHP=650,rageTime=1.45
const quakeWind=.85,quakeGap=.95,fistStuck=1.05,skimWind=.55,skimTime=.5,skimGap=.85
const handHold=[-44,-73],handBack=[-35,-100],handMeet=[-55,-52]
const djinnDecks=[['rally','quake','rally','skims'],['rally','quake','twin','skims','rally']]
function rallyForward(o,n){return Math.max(.38,(o.raged?.72:.82)*.88**n)}
function rallyBack(n){return Math.max(.25,.46*.88**n)}
function startDjinn(o){
 slamBeats=[];comboTimes=[];slamTime=Infinity;openingStart=Infinity;openingLength=0;cycleTime=Infinity
 o.clock=0;nextDjinnAct(o)
}
function nextDjinnAct(o){
 o.turn++
 // The first four turns teach one thing each. Shuffle from then on.
 if(!o.deck.length)o.deck=o.turn===1?[...djinnDecks[0]]:shuffled([...djinnDecks[o.raged?1:0]],o.act?.kind)
 const kind=o.deck.shift(),twin=kind==='twin'
 o.orbs=[]
 if(kind==='quake')o.act={kind,t:0,slams:o.raged?2:1}
 else if(kind==='skims')o.act={kind,t:0,count:2}
 else o.act={kind:'rally',twin,t:0,thrown:0,throws:twin?2:1,charge:o.turn===1?1.05:o.raged?.65:.8,
  returns:o.turn===1?1:o.turn===3?2:twin?1:(o.raged?2:1)+Math.floor(Math.random()*3)}
}
function djinnSpot(o,[x,y]){const p=djinnPose(o),k=djinnLayout.size;return [o.x+p.dx+x*k,floor+p.dy+p.drop+y*k]}
function orbAt(o,b){
 const f=Math.min(1,b.t/b.T),[hx,hy]=[player.x+13,floor-13]
 if(b.kind==='skim')return [b.from[0]+(player.x-b.from[0])*b.t/b.T,floor-6+Math.sin(b.t*40)]
 if(b.state==='wide')return [hx-b.t*150,hy+b.t*20]
 const [x,y]=b.state==='in'?[hx,hy]:b.to,arc=djinnLayout.arc[b.state==='in'?0:1]
 return [b.from[0]+(x-b.from[0])*f,b.from[1]+(y-b.from[1])*f-(b.lob?36:arc)*Math.sin(Math.PI*f)]
}
function throwOrb(o,b){
 o.swing=o.clock;o.flash=0
 noise(700,3600,.2,.22);beep(180+b.n*40,520+b.n*90,.16,.11,'sawtooth')
 b.state='in';b.t=0;b.T=b.lob?1.12:o.act.twin?.8:rallyForward(o,b.n)
}
function advanceDjinn(o,dt){
 const was=o.clock,a=o.act,prev=a.t
 o.clock+=dt;a.t+=dt
 const crossed=t=>prev<t&&a.t>=t
 if(a.kind==='rally'){
  if(a.thrown<a.throws){
   const at=a.charge+a.thrown*.65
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
   if(crossed(at)){o.swing=o.clock;noise(3000,700,.2,.3);o.orbs.push({kind:'skim',state:'in',t:0,T:(o.x-50*djinnLayout.size-player.x)/118,n:0,from:[o.x-50*djinnLayout.size,floor-6]})}
  }
  if(a.t>skimWind+(a.count-1)*skimGap+skimTime+.35)return nextDjinnAct(o)
 }else if(a.kind==='fallen'){
  if(crossed(.2)){shakeAge=0;shakeStrength=3.2;noise(400,60,.36,.5);for(let k=0;k<16;k++)stormBit(djinnSpot(o,[0,0])[0]-18+k*3,floor-2,(k-8)*9,-16-Math.random()*20,k%2?'#8ba2cf':'#ccdcf4',true)}
  if(a.t>a.length+.3)return nextDjinnAct(o)
 }else if(a.kind==='enrage'){
  if(crossed(.4)){
   o.raged=true;o.flash=0;o.bolt=0;shakeAge=0;shakeStrength=4.6
   noise(2600,60,.8,.55);beep(130,30,.7,.35,'sawtooth');beep(1800,200,.3,.1)
  }
  if(a.t>rageTime)return nextDjinnAct(o)
 }
 o.lift+=(o.liftTo-o.lift)*(1-Math.exp(-dt*9))
 for(const b of [...o.orbs]){
  const before=b.t;b.t+=dt
  if(b.state==='wide'){if(b.t>.5)o.orbs.splice(o.orbs.indexOf(b),1);continue}
  if(b.state==='in'&&b.kind==='ball'&&before<b.T-.2&&b.t>=b.T-.2)beep(740*1.09**b.n,980*1.09**b.n,.09,.085)
  if(b.t<b.T)continue
  if(b.kind==='skim'){
   if(before<b.T){noise(1600,300,.1,.2);if(player.y>floor-13)incoming(20,true)}
   if(b.t>b.T+.4)o.orbs.splice(o.orbs.indexOf(b),1)
  }else if(b.state==='in')meetKnight(o,b)
  else meetDjinn(o,b)
  if(o.act!==a)return
 }
}
function meetKnight(o,b){
 const u=player
 if(u.y<=floor-24&&!guardingNow(u)){b.state='wide';b.t=0;return}
 u.clash=0;const health=u.hp
 b.hops=(b.hops||0)+1
 incoming(b.n<3?10:20,false,false)
 if(u.hp<health){
  o.orbs.splice(o.orbs.indexOf(b),1)
  for(let k=0;k<12;k++){const t=k*Math.PI/6;stormBit(u.x+13,floor-13,Math.cos(t)*70,Math.sin(t)*70-20,k%2?'#8fd8ff':'#ffffff')}
  return
 }
 b.from=orbAt(o,b);b.state='out';b.t=0;b.lob=false
 // He drifts to a new height to meet it, where the layout has more than one.
 const {lifts,x,size}=djinnLayout
 if(!o.act.twin)o.liftTo=lifts[++o.perch%lifts.length]
 b.to=[x+handMeet[0]*size,floor-o.liftTo+handMeet[1]*size]
 if(u.clash<=0){b.T=o.act.twin?.5:.62;return}
 b.n++
 b.T=o.act.twin?.5:rallyBack(b.n-1)
 beep(420*1.12**b.n,900*1.12**b.n,.16,.1,'triangle')
}
function meetDjinn(o,b){
 b.from=orbAt(o,b)
 if(b.n<=b.returns){
  // Now and then he floats one back to break the rhythm.
  b.lob=!o.act.twin&&b.n>1&&Math.random()<.3
  throwOrb(o,b);return
 }
 o.orbs.splice(o.orbs.indexOf(b),1)
 const others=o.act.twin&&(o.orbs.length||o.act.thrown<o.act.throws)
 o.hole=0;o.holeAt=others?[-14,-58]:[-1,-50]
 for(let k=0;k<22;k++){const t=k*Math.PI/11;stormBit(...djinnSpot(o,o.holeAt),Math.cos(t)*(60+k%3*30),Math.sin(t)*(60+k%3*30),k%3?'#8fd8ff':'#ffffff')}
 noise(3200,120,.36,.5);beep(220,40,.4,.3,'sawtooth');o.flash=0;shakeAge=0;shakeStrength=4.4
 const loss=Math.min(o.hp,others?20:20+10*Math.min(6,b.n)),high=o.hp>bossMaxHP/2
 o.hp-=loss;o.jolt=0;hud()
 numbers.push({x:o.x-10,y:floor-o.lift-74*djinnLayout.size,dir:1,age:0,value:loss})
 freeze=.07;impactAge=0
 if(!o.hp){o.orbs=[];return}
 if(high&&o.hp<=bossMaxHP/2){rouseDjinn(o);note('ENRAGED',1.1);return}
 if(others)return
 o.orbs=[];o.act={kind:'fallen',t:0,length:1.55+.12*Math.min(6,b.n)};note('STAGGERED',1.1)
}
// At half health the sky answers him.
function rouseDjinn(o){
 if(o.raged||o.act.kind==='enrage'||o.hp>bossMaxHP/2)return false
 o.orbs=[];o.deck=[];o.act={kind:'enrage',t:0};return true
}
function djinnFist(o){
 const a=o.act,t=a.t-quakeWind-(a.slams-1)*quakeGap
 return a.kind==='quake'&&t>=0&&t<fistStuck
}
function djinnContact(u,o){
 const a=o.act
 if(a.kind==='fallen'&&a.t>.1&&a.t<a.length+.06){o.hitAt=[djinnSpot(o,[-6,0])[0],58*djinnLayout.size];return true}
 if(djinnFist(o)){o.hitAt=[u.x+28,34];return true}
 return false
}
function djinnDanger(o){
 const a=o.act;if(!a)return false
 if(a.kind==='quake')for(let i=0;i<a.slams;i++){const s=a.t-quakeWind-i*quakeGap;if(s>-.66&&s<0)return true}
 if(a.kind==='skims')for(let i=0;i<a.count;i++){const s=a.t-skimWind-i*skimGap;if(s>-.42&&s<.04)return true}
 return false
}
let stormBits=[]
function stormBit(x,y,vx,vy,color,soft){stormBits.push({x,y,vx,vy,color,soft,life:soft?.6+Math.random()*.5:.22+Math.random()*.22})}
function updateDjinn(o,dt){
 for(const k of ['flash','hole','bolt','quake','jolt'])o[k]+=dt
 for(const s of stormBits){s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.soft){s.vx*=1-2*dt;s.vy-=6*dt}else s.vy+=150*dt;s.life-=dt}
 stormBits=stormBits.filter(s=>s.life>0)
 if(!o.hp&&deathAge>.12&&deathAge<1.1&&Math.random()<dt*70)stormBit(...djinnSpot(o,[-34+Math.random()*60,-20-Math.random()*66]),-10+Math.random()*24,-26-Math.random()*26,Math.random()<.5?'#56699c':'#ccdcf4',true)
 if(o.raged&&o.hp&&!reduced.matches&&Math.random()<dt*9)stormBit(...djinnSpot(o,[-24+Math.random()*46,-34-Math.random()*40]),(Math.random()-.5)*60,-20,Math.random()<.5?'#ffffff':'#b48cff')
}

function djinnPose(o){
 const calm=reduced.matches?0:1,a=o.act,{size}=djinnLayout,p={dx:1.5*calm*Math.sin(time*1.1),dy:2*calm*Math.sin(time*2.2),drop:0,front:'hold',rear:'rest',head:'calm'}
 if(!a){p.front='limp';p.dy-=o.lift;return p}
 // How far he has come down, and across to the knight, for this act.
 let low=0,near=0,close=0
 const since=o.clock-o.swing
 if(a.kind==='rally'){
  p.front='limp'
  let next=9
  if(a.thrown<a.throws){next=a.charge+a.thrown*.65-a.t;p.front='hold'}
  const due=o.orbs.filter(b=>b.state==='out').map(b=>[b.T-b.t,b])
  for(const [s,b] of due){if(s<next)next=s;if(b.n>b.returns&&s<.2)p.head='roar'}
  if(next<.24){p.front='back';p.dx+=4*easeStep(-next,-.24,-.1);if(next<.1)p.head='roar'}
  else if(due.length||(!a.thrown&&a.t<.1))p.front=due.length?'back':'hold'
  if(since<.2){p.front='throw';p.head='roar';p.dx-=8*(1-since/.2)}
 }else if(a.kind==='quake'){
  const i=Math.min(a.slams-1,Math.max(0,Math.floor((a.t-quakeWind)/quakeGap+.35))),s=a.t-quakeWind-i*quakeGap
  if(s<-.08){const f=easeStep(s,-.62,-.3);p.front=s<-.68?'low':'high';p.rear=s<-.6?'rest':'rise';p.dx+=5*f;p.dy-=5*f;if(s>-.3)p.head='roar'}
  else{
   const f=easeStep(s,-.08,0)*(1-easeStep(s,fistStuck,fistStuck+.25))
   p.front=s<fistStuck+.08?'slam':'low';p.head=s<.4?'roar':'calm';p.dy=p.dy*(1-f)+8*f;p.dx=p.dx*(1-f)-6*f
   // He strains to pull it free.
   if(s>.3&&s<fistStuck)p.dx+=calm*Math.sin(s*46)*.7
  }
  near=low=easeStep(a.t,.08,.5)*(1-easeStep(a.t,quakeWind+(a.slams-1)*quakeGap+fistStuck,quakeWind+(a.slams-1)*quakeGap+fistStuck+.4));close=player.x+27+52*size-o.x
 }else if(a.kind==='skims'){
  const i=Math.min(a.count-1,Math.max(0,Math.floor((a.t-skimWind)/skimGap+.6))),s=a.t-skimWind-i*skimGap
  p.front=s<-.05?'low':s<.24?'throw':'low';p.dx+=s<0?5*easeStep(s,-.4,-.15):-7*(1-easeStep(s,0,.25));p.dy+=s<0?4:7*(1-easeStep(s,0,.25));if(s>-.1&&s<.2)p.head='roar'
  if(s>=-.05&&s<.24)p.front='low'
  low=easeStep(a.t,0,.32)*(1-easeStep(a.t,skimWind+(a.count-1)*skimGap+.35,skimWind+(a.count-1)*skimGap+skimTime+.35))
 }else if(a.kind==='fallen'){
  const f=easeStep(a.t,.02,.2+o.lift*.003)*(1-easeStep(a.t,a.length,a.length+.28))
  low=near=f;close=player.x+25+34*size-o.x
  p.front='limp';p.rear='loose';p.head=f>.2?'hurt':'calm';p.drop=25*size*f;p.dx*=1-f;p.dy=p.dy*(1-f)+(f>.95?calm*Math.sin(time*7)*.5:0)
 }else if(a.kind==='enrage'){
  p.front='back';p.rear='rise';p.head=a.t>.3?'roar':'hurt';p.dy-=6*easeStep(a.t,.1,.4);if(a.t>.4&&a.t<.9)p.dx+=calm*Math.sin(a.t*90)
 }
 p.lean=p.dx;p.dx+=near*close;p.dy-=o.lift*(1-low)
 if(o.jolt<.2)p.dx+=5*(1-o.jolt/.2)**2
 return p
}

// Letters are tones, numbers repeat them, and slashes end a row.
const djinnParts={
 tail0:[-20,-35,'32.5X7.2X/26.6X5e7X2dX/5.21X8e4d4e3dX/3.2X27e3d6c2a2X/.2X24e6dc2b6aX/X3e24d2c4b5a3X/.X2ab4e6b7c9b8a2X/.X2aX4a15e13abcadX/2.Xcd35aX/3.Xba2c24a2b4a2X/3.2XaXa2ba6b7a4b4ae5aeX/2.Xdeae9a16e4a2b2aX/3.2X2cdc30a2X/5.Xaba3b17a4b3a2ea2dX/6.2XaX9a6b3a8eac2aX/8.3X13a4e7ac3aX/8.X3ed24a2X/9.Xacbce5c6acb8aX/10.2X3a11e8a2X/9.X2e21aX/8.X2e2dc18aX/3.4X2.Xa3ba3b4cb3ae2a3X/2.X4e3X7a9e2aX/3.Xac2d3ed14a2X/4.2X2bacd5c8aeX/6.X2aX2b7a5eX/5.Xe2ae8ae2a2X/5.Xedc2d10aX/6.Xba2b4c3b2a2X/7.XaX2a5e3a2dX/8.X.2X9aX/12.X7aX/13.Xdba3X/13.XeaeX/14.XaX/15.X'],
 tail1:[-21,-35,'33.5X/27.6X5e7X/6.21X8e4d4e2dX/4.2X27e3d5c3aX/2.2X24e6dc2b5a2X/.X3e24d2c4b5a2X/.2X2a11b7c9b8a2X/X2ea2X4a18e10abcadX/.X2cde35aX/2.Xab4c24ab5a2X/3.2X4a9b7a4b3a4ea2X/4.X3aX11a12e6adX/4.Xedcde28aX/5.Xbabcbc18a2b3a2eadX/6.XaX9a6b3a8e3aX/7.Xe17ae9a2X/6.X2e3d22a2X/3.X2.Xdcb9c12a3X/2.Xe5X4a13e4aX/2.Xed4e20aX/3.Xb3c2dc17aX/4.X3a3b2a2b4c2b3a4e/3.Xe2a2X8a7eaX/4.Xc2de16aX/5.X2b2ce3c6a2b2a5X/6.X3ab5e8a3e2dX/7.4X5a2e5a2c3aX/11.2X8adb3a2X/12.Xe5c3b2a5X/13.Xaba5eaX3e2dX/14.2X4aX2a2ec2aX/16.5Xedc3aX/20.Xebae2X/20.XdaeX/21.3X'],
 tail2:[-23,-35,'35.5X/29.6X5e2X/8.21X8e4de2X/.7X27e3d5cdX/X29e6dc2b5aX/.X5c24d2c4b5a2X/2.X4a11b7c9b6a2X/.Xe2a3X7a19e7adX/2.Xc2d2e33aX/3.X2b3cdc30adX/4.X4a2ba8b7a2b4a7eaX/5.4X15a9e7aX/5.X4e28a2X/5.Xda5c17ab6aX/6.3Xab8e4b13aX/6.2Xe10a6e10aX/5.X3e2d23aX/4.X.Xacb8c6ab6a3X/3.Xe4X7a13e2aX/4.Xc3e23aX/5.Xa4c15a2b2a5X/6.2X3a3ba3b4cb3a7e2dX/8.4X9a5e3acdc2aX/12.3X12adbab2aX/13.X2e7a3c2b2aXa5X/14.Xa2b4e3ae4aea3e2dX/15.2X5a3e4aed3c2aX/17.4X6a3db4aX/20.Xe6c2b2a3X/21.Xab2a5eaX/22.2X7aeaX/24.X4a2d2aX/25.X2abcbae/26.3X2aeX/29.XaX/30.X'],
 tail3:[-25,-35,'37.5X/31.6X5e2X/10.21X8e4de2X/.9X27e3d5cdX/Xd30e6dc2b5aX/.2Xa5c24d2c4b6aX/3.2X4a11b7c9b3ae4aX/5.5X11a18e4aX/6.X3e32a2X/5.Xde2c3d29a2dX/6.2X2a12b11a7e2a2X/8.2X16a7e5ac2aX/7.X3e29aX/6.X2d4c17a2b5a3X/6.4Xab3a5e5b2a2e8aX/5.Xd3e10a7e11aX/6.2Xcd2c24a2X/8.Xb2a2b5c7a2cb4a2eaX/9.Xa2X10a10e2adcX/10.2Xe20ac2b2aX/12.X2c15a3cb3a7X/13.X3a3b2a2b4cb4a8e3dX/14.4X12a3e2a3d2c2a2X/18.4X12adc2b3aX/20.Xde6a5c2b3a2X/21.2X2b2a2e3a2e5a2dX/23.X5a3e5adcaX/24.3X8acab2aX/25.Xdeb4c2baeXaX/25.3X4a4eX.X/24.X3e6a2X/25.Xcdcd4aX/26.XbabebaX/27.XaX3aX/28.X.XaX/31.X'],
 tail4:[-23,-35,'35.5X/29.6X5e2X/8.21X8e4de2X/.7X27e3d5cdX/X29e6dc2b5aX/.X5c24d2c4b7adX/2.X4a11b7c9b3a4eadaX/3.5X11a4b14e6aX/4.X3e33a2X/3.X2d2c3d27aX2aX/4.3Xab6e5b7ab10aedaX/7.2X6a11e10abc2aX/7.Xe30aX/7.Xd2c18a3b5a2X/7.3Xab6a2e5b2a5e5ac2X/6.Xd2e10a7e8acb2adX/7.2Xacd21ac4a5X/9.2Xb2a2b3c7a4cb4a6e2dX/11.Xa2X11a9e2a2dc2aX/12.X2.2X18ac3b2aX/16.X15a3cb4a2X/17.Xa2b2e3b4cb9a2dX/18.2X3a8e6a2c2aX/20.X15ab3aX/20.Xedc7a2c2b3a2X/17.5X2b3ae3a4ea2X/16.X5e6a3e3a2X/17.Xc2dcd10aX/18.X2ba2b4c2baeX/17.3X2aX5a3eX/16.X3e2ae6a2X/17.X2c3dca4X/18.Xa2be2aX/19.2X3aX/21.3X'],
 tail5:[-20,-35,'32.5X/26.6X5e7X/5.21X8e4d4e2dX/3.2X27e3d5c3aX/.2X24e6dc2b5a2X/X3e24d2c4b5aXa2dX/.X2a11b7c9b3a4eaedaX/2.3X11a7b11e3ac3aX/3.Xe34a2X/2.Xde3c29a2X/3.2X2aba2b2e4b7a2b11aeX/2.X2e8a15e7a2b2aX/3.X2c2d25ab4aX/4.Xa2bab17ac4b4a2X/5.2X2aX8a6b3a8eadeX/7.Xae11a6e8a2b2aX/8.Xcdc21ab4a3X/9.Xb2a2b4c6a4cb4a3eae2dX/10.Xa2X14a6e2ac3aX/11.X.2X19a2b2a2X/12.Xd2e15ab5aX/10.2X.2Xa2b2a2b4c2b5a4X/9.X2e3X5a10e2aX/10.Xcd3ed14aX/11.Xbacd5c6abaeX/7.6XaX2b7a5eX/6.Xd5eae7a2e3a2X/7.2Xcdc4d8a3X/9.Xba2be4c2b2aX/10.XaX2a4e3aX/11.2X7a2X/11.X2ed3a2X/11.Xedba2X/12.XbeaX/13.XaX/14.X'],
 body:[-28,-90,'40.5X7.4X/38.2X5eX5.X4eX/37.X7ed3X.X4e2dX/36.X4e4d2a2eX3e3dca3X/36.X3e3dca4ea2e2dcba3edX/35.X2e4dca4edae2dc2bae2daX/33.2Xa2e3dca3e3daec3b2ae2baX/32.X2eae2d3ca2e2d3cab5ad3aX/31.X3eaed3ca2e2d4cb5a5X/31.X3eaed2cba2ed3c4b2a2X/30.X2e3da4b6a4b2aX/30.X2e3dc8a2e6aX/30.Xe2d4c2a5e2a2d3aX/11.3X16.Xed4ca9ead2aX/9.2X3e3X13.Xed2cba7e2ded2aX/8.X8eX13.X3b2a5e3d2cd2aX/7.X6ed2edX13.X2a2e2ae4d4c2aX/6.X6e2dc2daX12.X6ea3d3c3ba2X/6.X4e3d3c2a6X6.X4e2deda5c2b3aeX/5.X3e4d3ca4e2a2e2X3.X3e3d2cd2a2c3b4aedX/4.2X2e3d4ca5e2da3e3Xa2e2d4c2ba4b4a4dX/3.Xeae3d4ca3e5da5ea2e2d4c2b3a2b5a3cbaX/2.X2eaed5ca3e2d3cb2a3dea2ed3c4b10a3cbaX/.X3edad3c2ba2e2d4cb2a3dcda2d2c4b10a2c3baX/.X2e2dae4b2ae2d3c3b2a5caebc3b11a2c4baX/X2e2d2c3ab3aed3c3b3a4c2b3a2b11a2c2b4aX/X2ed4c7a6b4a4c2b14ac4b5aX/.X2d2c3b6ad8a3c3b9ac2b2a4b6aX/.Xebc3b6ae8a4c3b3a2c2ac3b13aX/.X3a2b6ae2dc5a4c4b3a5c3b3ac9aX/.Xe9a2evw9c4b4a4cbvwb3a2c8aX/.X2e8ae2dvw7c5b4a3c2bvbw3a4c4b2aX/.X2e2d3a3ca2dc2vw3c6b5a2c4bvw3a3c4b3aX/.Xe2d7cae4cvw7b5ac6bav3a2c5b3aX/2.X2d7cbabc3bvw5b6a6b2avwac6b4aX/2.Xe4c5baea2bvw4b7a6b3avaw6b4aX/3.Xbc8b3avw11a5b6avw5b5aX/3.Xea8b3avw21avw4b6aX/4.X11avw21avw10aX/4.X10avw9a2c10avw11aX/4.X2e9a2vwe3d6c8avw12aX/4.X2ed9aevw2d12c2bvw10ab2aX/4.X2e2d7ca2evw13c3b3a4c4b3aX/4.Xe2d8ca2ed2vw10c4b3a3c5b3aX/5.X2d7cba2e2dcvw8c4b4ac6b4aX/5.Xe4c5bae2d11c5b4a6b4aX/6.Xbc8ba2d5cvw3c5b5a5b5aX/6.Xea8bae7cvw6b5a4b6aX/7.X10ae3c5bvw4b15aX/8.2X9a9bvw2b15aX/10.X11a7bvw15aX/10.X8ac8avw6ac9aX/10.Xe2d5cae6avw8a5b4aX/11.Xd4c2ba2e5avw5ab2a4b5aX/11.Xe2c4ba3ed2avw4a2b3a3b5aX/12.Xa5bae3dcvw3c3b4a2b5aX/13.X6ae2d5c5b10aX/14.X5aed5c5b10aX/15.2X4ad3c6b10aX/17.4Xe7b6a6X/21.X12aX/22.X10aX/23.2X6a2X/25.6X'],
 calm:[-20,-104,'6.2X23.2X/5.X2qX21.X2rX/4.XrqX23.XrqX/3.X2roX23.XrqoX/2.X2r2oX23.XrqpX/.X2rpoX24.Xrq2pX/.X2r2oX24.Xrqp2oX/X3rpX26.Xq2poX/X3rqoX24.X2rp2oX/X2r2qpX23.X2rqp2oX/.Xr3qoX22.X2rp2oX/.Xr3qoX21.X2rqp2oX/.X2r3qoX19.X3rp2oX/2.Xr3qpX19.X2rqp2oX/2.Xr2q3p2X16.X2rqp2oX/2.Xr2q3p2rX14.X3rqp2oX/3.X3q3p2r14X3rqp2oX/3.Xr6pq2r2f8jf3rq2p2oX/4.X7pq3rf8jfrq2p2oX/5.X2o6p2qof6jijfp4oX/6.X3o6pof7ihif3oX/7.2X8of7i2h2f2X/9.X7of8h2fX/8.2X2f4of7h2fihfX/7.X2i6f6h2f3i2fX/7.Xi2h4i2f3h2f3i4fX/7.Xh4g2h2i3f3i6fX/8.X4f3g2h3i4fug2fX/8.Xj3u4f2g3f4u3fX/8.X2j4uf3jif5u3fX/9.Xj4uhj2ig2h2u2g3fX/9.Xji4hjh2gh4g3fX/9.Xji4hi8g3fX/9.Xji7h5g4fX/9.Xji2tu3tu5t3fX/10.Xi10t2s3fX/10.Xjht9s3fX/10.Xift9s2fX/11.2X2as5f2sfX/11.2X2e2a3f3aX/10.X4edeafa4eX/10.X3e3daX4e2dX/9.X2e3d2ba3e3dcaX/9.Xe2d3b2a2e2dc2baX/10.Xbcb3ae2adc2b2aX/10.Xd3a3e2da2b3aX/11.2Xa3edcd5aX/13.Xe3dc5aX/13.Xedc2b2a3X/13.Xe2b3aX/14.X5aX/15.2Xa2X/17.X'],
 roar:[-20,-104,'6.2X23.2X/5.X2qX21.X2rX/4.XrqX23.XrqX/3.X2roX23.XrqoX/2.X2r2oX23.XrqpX/.X2rpoX24.Xrq2pX/.X2r2oX24.Xrqp2oX/X3rpX26.Xq2poX/X3rqoX24.X2rp2oX/X2r2qpX23.X2rqp2oX/.Xr3qoX22.X2rp2oX/.Xr3qoX21.X2rqp2oX/.X2r3qoX19.X3rp2oX/2.Xr3qpX19.X2rqp2oX/2.Xr2q3p2X16.X2rqp2oX/2.Xr2q3p2rX14.X3rqp2oX/3.X3q3p2r14X3rqp2oX/3.Xr6pq2r2f8jf3rq2p2oX/4.X7pq3rf8jfrq2p2oX/5.X2o6p2qof6jijfp4oX/6.X3o6pof7ihif3oX/7.2X8of7i2h2f2X/9.X7of8h2fX/8.2X2f4of7h2fihfX/7.X2i6f6h2f3i2fX/7.Xi2h4i2f3h2f3i4fX/7.Xh4g2h2i3f3i6fX/8.X4f3g2h3i4fug2fX/8.Xj3u4f2g3f4u3fX/8.X2j4uf3jif5u3fX/9.Xj4uhj2ig2h2u2g3fX/9.Xji4hjh2gh4g3fX/9.Xji4hi8g3fX/9.Xj14t3fX/9.Xj3tutututu3ts2fX/10.X12t2s2fX/10.X10t4sfX/10.X8t6sX/11.X3t10s/12.2t11s/12.2t10s/12.t2a9s/11.2X2e2a3s3aX/10.X4edeasa4eX/10.X3ed2aeXa3e2dX/9.X2e2da3e2da3dcaX/9.Xe2da3edcdadc2baX/10.Xbcae3dc3a2b2aX/10.Xd2aedc2b3ab3aX/11.2Xae2b8aX/13.2X9aX/15.2Xa6X/17.X'],
 hurt:[-20,-104,'6.2X23.2X/5.X2qX21.X2rX/4.XrqX23.XrqX/3.X2roX23.XrqoX/2.X2r2oX23.XrqpX/.X2rpoX24.Xrq2pX/.X2r2oX24.Xrqp2oX/X3rpX26.Xq2poX/X3rqoX24.X2rp2oX/X2r2qpX23.X2rqp2oX/.Xr3qoX22.X2rp2oX/.Xr3qoX21.X2rqp2oX/.X2r3qoX19.X3rp2oX/2.Xr3qpX19.X2rqp2oX/2.Xr2q3p2X16.X2rqp2oX/2.Xr2q3p2rX14.X3rqp2oX/3.X3q3p2r14X3rqp2oX/3.Xr6pq2r2f8jf3rq2p2oX/4.X7pq3rf8jfrq2p2oX/5.X2o6p2qof6jijfp4oX/6.X3o6pof7ihif3oX/7.2X8of7i2h2f2X/9.X7of8h2fX/8.2X2f4of7h2fihfX/7.X2i6f6h2f3i2fX/7.Xi2h4i2f3h2f3i4fX/7.Xh4g2h2i3f3i6fX/8.X4f3g2h3i5fg2fX/8.Xj7f2g10fX/8.X2j5f3ji5fg3fX/9.Xji4hj2ig2h4g3fX/9.Xji4hjh2gh4g3fX/9.Xji4hi8g3fX/9.Xji7h5g4fX/9.Xj2i3h7g4fX/10.Xi2h13fX/10.Xj2h12fX/10.Xif2g10fX/11.2X2a9fX/11.2X2e2a3f3aX/10.X4edeafa4eX/10.X3e3daX4e2dX/9.X2e3d2ba3e3dcaX/9.Xe2d3b2a2e2dc2baX/10.Xbcb3ae2adc2b2aX/10.Xd3a3e2da2b3aX/11.2Xa3edcd5aX/13.Xe3dc5aX/13.Xedc2b2a3X/13.Xe2b3aX/14.X5aX/15.2Xa2X/17.X'],
 hold:[-54,-68,'6.X25.6X/5.XjX7.3X13.X6jX/4.X2jfX5.X2jiX11.X8j2X/.4XjifX5.XjifX10.X6j5iX/X2jiXjifX5.XjifX9.X5j4i2hiX/Xjif2jihX5.XjhgX8.X5j4i3hgfX/XjifXji2hX4.Xjh2fX7.X4j3i4h2gfX/XjihXj2hgi4X2jg2fX6.Xfj5i4h3gfX/Xji2hfghg4f2jh2fX7.Xfj3i4h3g3fX/Xjg2hi6f2jh2fX7.Xjfji5h4g3fX/.X3f2g5fjh3f2X5.X2jfji4h3g5fX/2.2X6f2h6fn2X3.X2jifgh5g5fX/4.2X3f4h2fg2f3n3X2j3i2fg9fX/5.X2fg2h4g3f5nf2j2i2h9f2X/6.Xg2f3g5f4mnkf2i3hg7fX/7.X9f4m3lfi3h2g5f2X/8.3X5fmx6lkf2h2g5fX/11.X2fm7l3kfh2g5fX/11.Xnk6lx4kf3g4fX/12.X4k2l6kf2g4fX/13.2X9kf2g3f2X/15.2X6kf2g3fX/17.2X2k2fg5fX/19.X8fX/20.X6fX/21.6X'],
 back:[-45,-97,'6.X/5.XjX7.3X/4.X2jfX5.X2jiX/.4XjifX5.XjifX/X2jiXjifX5.XjifX/Xjif2jihX5.XjhgX/XjifXji2hX4.Xjh2fX/XjihXj2hgi4X2jg2fX/Xji2hfghg4f2jh2fX/Xjg2hi6f2jh2fX/.X3f2g5fjh3fX/2.2X6f2h5fX/4.2X3f4h2fgfX/5.X2fg2h4g2fX/6.Xg2f3g4fX/6.X9fX/5.X2n8fX/5.X4nm3flkX/5.X3n3m2l2kX/5.X2n3mx2l2kX/5.X2n4m2l2kX/5.X2n3m3l2kX/5.X2n2m4l2kX/5.Xn2m5l2kX/5.Xn2m2lxl3kX/6.Xm4l4kX/6.Xnl7kfX/6.Xf7kfj5X/6.X2f5kf7j7X/6.Xfj5fi7jf6jX/6.X2j10i2jf8j2X/6.X2jihihi2h4if6j5iX/6.Xfhi9hf5j4i2hiX/6.Xfjf2g6hf5j4i3hgfX/7.X4f5ghf4j3i4h2gfX/8.X6f3gfj5i4h3gfX/9.4X4fgfj3i4h3g3fX/13.2X4fji5h4g3fX/15.2X2fji4h3g5fX/17.2Xfgh5g5fX/19.2Xfg9fX/21.X8f2X/22.X6fX/23.6X'],
 throw:[-60,-68,'38.6X/36.2X6jX/30.6Xf8j2X/23.7X5jf6j5iX/22.X2f9jf5j4i2hiX/21.Xf10jf5j4i3hgfX/20.Xf4j7if4j3i4h2gfX/18.2X2n2f9ifj5i4h3gfX/4.3X9.2X6nf8hfj3i4h3g3fX/3.X3j3X5.X5n2mnmf7hfji5h4g3fX/3.Xjh4jX2.2X5n2m3lkf6gfji4h3g5fX/3.Xifgijif2X5n4m3lkf2g6fgh5g5fX/4.3X3hgX2f3n4m2l3k11fg9fX/7.X2hg2fjf4m2lx4k19f2X/7.Xj2g2f2if2m2l5k2f11X6fX/7.Xjg3fih2fxl6k2X11.6X/7.X5fhg2f7kX/2X3.2X5fh2g3f4k2X/2j3X3jifi2hg3f4kX/j2i3jih2f2h2g3f2k2X/jghi2hg3fh2g2f4X/X10fg3fX/3X2fX2fh5fX/3j2f2jh5fX/j2h2ih3f4X/X2f2g2f2X/.3X2fX/4.2X'],
 high:[-36,-105,'8.X/7.Xj4X.X/6.X2jf2jiXjX/6.Xjhfjhf2jfX/5.X2jf2j2fjh2fX/5.Xj2fjhf2j4fX/5.X3fi2fj3f2gX/5.Xjfi6f2g2fX/5.Xj5hgf3g2fX/6.Xgf4g5fX/5.Xn4fg6fX/5.X2n9fX/4.X4nm5f2X/4.X3n3ml3fX/4.X3n2mxl3kX/3.X3n2m3l3kX/3.X3n2m3l2kX/3.X3nm3l3kX/3.X2n2m3l3kX/2.X3n2m3l3kX/2.X2n2mlxl3kX/2.Xn3m2l4kX/2.Xf4l5kX/.Xjfnkl5kX/.Xj2f6kfX/.Xf2j2f3k2fX/Xf5j5fX/Xf5j2i2jfX/X4j6ijX/X3j4i2h2ijX/Xf2j2i6hijX/Xfj2i8hijX/.Xf2i9hijX/2.Xj11hijX/3.Xi11hijX/4.X9h5fX/4.Xj7hf6jX/5.X6hf8j2X/6.X4hf6j5iX/6.Xj2hf5j4i2hiX/7.Xhf5j4i3hgfX/8.Xf4j3i4h2gfX/8.Xfj5i4h3gfX/9.Xj3i4h3g3fX/9.Xji5h4g3fX/9.Xji4h3g5fX/10.Xgh5g5fX/11.Xfg9fX/12.X8f2X/13.X6fX/14.6X'],
 slam:[-59,-63,'37.6X/36.X6jX/35.X8j2X/34.X6j5iX/33.X5j4i2hiX/32.X5j4i3hgfX/32.X4j3i4h2gfX/30.2Xfj5i4h3gfX/29.X2jfj3i4h3g3fX/28.2X2jfji5h4g3fX/27.X4jfji4h3g5fX/26.X4j2ifgh5g5fX/25.X3j4ih2fg9fX/24.X3j3i4h9f2X/23.X3j3i4h2g7fX/22.X3j3i3h3g6f2X/21.X3j2i4h3g5f2X/20.X3j2i4h2g6fX/19.X3j2i3h3g6fX/18.X3j2i3h3g5f2X/16.2X3j2i3h3g5fX/15.Xf3j2i3h3g5fX/14.Xf3j2i3h3g4f2X/13.Xf3j2i3h3g4fX/13.Xf2j2i3h3g4fX/13.X2j2i3h3g3f2X/12.Xf2ji3h2g4fX/12.Xjfhih3g4fX/11.X2jfjf2g5fX/11.X2ji8fX/11.X2j2i7fX/10.Xj4fhg4fX/10.Xf4nfg4fX/9.Xf6n4fX/9.X4n4m3fX/8.X4n2m3lkfX/8.X4n2m3lkfX/7.X4n2m2l3kX/7.X3n3mx4kX/7.X3n2m2l3kX/6.X3n2m3l3kX/6.X3n2m2l3kX/5.X4nm3l3kX/5.X3n2m2l4kX/4.X4n2m2l3kX/4.X3n2m2l4kX/3.X2n3m3l3kX/3.X2n3mlx4kX/3.Xn2m3l4kX/2.3X5f4kX/.X2jf2jf2jf2kX/X2jf2jf2j3fX/Xjifjifji2f2iX/Xjgfjgfjg2f2iX/Xj2fj2fj3f2gfX/X9f2g2fX/Xjf2hf2gf3g2fX/.X6g5fX/2.X10fX/3.X8fX/4.8X'],
 low:[-59,-64,'37.6X/36.X6jX/35.X8j2X/34.X6j5iX/33.X5j4i2hiX/32.X5j4i3hgfX/31.Xf4j3i4h2gfX/30.Xjfj5i4h3gfX/29.X2jfj3i4h3g3fX/28.X3jfji5h4g3fX/27.X3jifji4h3g5fX/26.X3j3ifgh5g5fX/25.X3j3i2h2fg9fX/24.X3j2i4hg9f2X/23.X3j2i4h2g8fX/21.2X3j2i3h3g6f3X/20.Xf3j2i3h3g6fX/19.Xf3j2i3h3g5f2X/18.Xf3j2i3h3g5fX/18.Xf2j2i3h3g4f2X/18.X2j2i3h3g4fX/17.Xf2ji3h3g3f2X/17.Xjfhih3g4fX/17.Xjfjf2g5fX/16.X2ji8fX/16.X3fn7fX/16.X6n4fX/15.X5nmnm3fX/15.X4n2m2lkfX/14.X4n2m3lkfX/14.X3n2m3l2kX/13.X4n2mxl3kX/11.X.X3n2m2l4kX/10.XjX4n2m2l3kX/9.X3j2fn2m3l3kX/10.Xj2ijf2m2l3kX/10.Xjihi2f3l3kX/11.Xihg2f2l4kX/11.Xfhg2fxl3kX/2.3X5.Xf2jg2fl4kX/.X3jX5.Xjih3f3kX/.Xji2j5Xfj2g2fif2kX/2.X3hi3jifi4fh2fX/.2Xj2fh3i6f2gfX/X2jX4f2g2fi2h2g2fX/Xj2if2X5f2h2g3fX/Xj2h2ij5f3g3fX/.Xg2fg2hg3fg4fX/2.X13fX/3.8X3f2X/11.3X'],
 limp:[-37,-65,'15.6X/14.X6jX/13.X8j2X/12.X6j5iX/11.X5j4i2hiX/10.X5j4i3hgfX/10.X4j3i4h2gfX/10.Xj5i4h3gfX/10.Xj3i4h3g3fX/9.Xfji5h4g3fX/9.Xfji4h3g5fX/8.X2jfgh5g5fX/8.X2ji2fg9fX/7.X2j3i9f2X/7.X2j2i2h7fX/6.X2j2i3hg5fX/6.X2j2i2h2g4fX/5.Xfj2i2h2g5fX/4.Xf2ji3hg5fX/4.Xf2ji2h2g4fX/4.X2j2ih2g4fX/4.X2ji7fX/4.Xfhf4n3fX/4.X2f6n2fX/4.Xf5n3mfX/4.X5n2m2lkX/4.X4n3m2lkX/4.X3n3m2l2kX/4.X2n3mx2l2kX/4.X2n3m3l2kX/4.X2n2m4l2kX/4.X2nm5l2kX/4.Xn2m2lxl3kX/4.Xn3f2l4kX/4.Xf3j3f3kX/3.X8jfkX/2.X4j3ij2iX/2.X2j3i3hi2fX/2.Xji2f4hf2j2X/2.Xjf2jfhg2f4j2X/3.X2jh3f2jfhijijX/2.X2jh3f4j2f2hifX/.X2jh4f2jihif2hgfX/.Xji2f4Xgi2hiX2gfX/X2jhfX4.X2hg5fX/.XihfX5.Xhg3fgfX/.XjgfX5.XjgfXi2fX/.XjgfX5.Xjgf4X/.Xi2fX5.Xj2fX/2.3X7.XfX/13.X'],
 rest:[11,-68,'5.6X/4.X6jX/3.X8j2X/2.X6j5iX/.X5j4i2hiX/X5j4i3hgfX/X4j3i4h2g2fX/Xj5i4h3g2fjX/Xj3i4h3g4fijX/Xji5h4g4fhij2X/Xji4h3g6f2hi2j2X/.Xgh5g6f4hi2jfX/2.Xfg10f6h2ifX/3.X10f5hg3h2fX/4.X7f3g2h7gfX/5.4X4f10g2fX/9.2X4f3g7fX/11.2X5f4n3fX/13.2X2f6n2fX/14.Xf5n3mfX/14.X5n2m2lkX/14.X4n3m2lkX/14.X3n3m2l2kX/14.X2n3mx2l2kX/14.X2n3m3l2kX/14.X2n2m4l2kX/14.X2nm5l2kX/14.Xn2m2lxl3kX/14.Xnm3fl4kX/14.X2f3j3f2kX/14.X8jfX/13.X4j3ij2iX/13.X2j3i3hi2fX/13.Xji2f4hf2j2X/13.Xjf2jfhg2f4j2X/14.X2jh3f2jfhijijX/13.X2jh3f4j2f2hifX/12.X2jh4f2jihif2hgfX/12.Xji2f4Xgi2hiX2gfX/11.X2jhfX4.X2hg5fX/12.XihfX5.Xhg3fgfX/12.XjgfX5.XjgfXi2fX/12.XjgfX5.Xjgf4X/12.Xi2fX5.Xj2fX/13.3X7.XfX/24.X'],
 rise:[11,-97,'20.2X/19.XjiX/15.4X2jfX6.3X/14.X2jiXjifX5.X2jiX/14.Xjif2jifX5.XjifX/14.Xjif2jihX5.XjhfX/14.XjihXi2hgX4.XjhfX/14.Xjihfj2hgf2X.X2jgfX/14.Xj3hf2g3fjX2jh2fX/15.Xgf2g6f2jh2fX/16.X8f2jh2fX/17.2X4f2h5fX/18.X3f4h4fX/18.Xjhg2h4g2fX/19.Xg2f4g3fX/19.X9fX/18.X2n8fX/18.X4nm4fkX/18.X3n3m2l2kX/18.X2n3mxl3kX/18.X2n3m2l3kX/18.X2n2m3l3kX/17.X3nm4l2kX/17.X2n2m4l2kX/17.Xn3mlxl3kX/17.Xnm4l4kX/17.Xf3l6kX/12.5Xjfn7kfX/5.7X7jf6k2fX/4.X6jf6j2i8fX/3.X8j2f5i5hg2fX/2.X6j5if8h2g2fX/.X5j4i2hif5h4g3fX/X5j4i3hg2f6g5fX/X4j3i4h2g2f4g6fX/Xj5i4h3g11fX/Xj3i4h3g9f4X/Xji5h4g7f2X/Xji4h3g7f2X/.Xgh5g6f2X/2.Xfg9fX/3.X8f2X/4.X6fX/5.6X'],
 loose:[11,-65,'5.6X/4.X6jX/3.X8j2X/2.X6j5iX/.X5j4i2hiX/X5j4i3hgfX/X4j3i4h2gfX/Xj5i4h3gfX/Xj3i4h3g4fX/Xji5h4g4fX/Xji4h3g7fX/.Xgh5g6f2hX/2.Xfg10f2hfX/3.X10f4hX/4.X7f6hgX/5.X5f6h2gfX/6.Xfg8h3gfX/7.Xfg6h4g2fX/8.Xf2g2h5g3fX/9.Xf8g3fX/10.Xf6g4fX/11.X2fg7fX/11.X3f5n2fX/11.Xjf7nfX/11.Xf6n2mkX/12.X4n3m2lX/12.X3n4m2lkX/12.X2n3mx2l2kX/12.X2n4m2l2kX/12.X2n3m3l2kX/12.X2n2m4l2kX/12.X2nm5l2kX/12.Xn2m2lxl3kX/12.Xnm3fl4kX/12.X2f3j3f2kX/12.X8jfX/11.X4j3ij2iX/11.X2j3i3hi2fX/11.Xji2f4hf2j2X/11.Xjf2jfhg2f4j2X/12.X2jh3f2jfhijijX/11.X2jh3f4j2f2hifX/10.X2jh4f2jihif2hgfX/10.Xji2f4Xgi2hiX2gfX/9.X2jhfX4.X2hg5fX/10.XihfX5.Xhg3fgfX/10.XjgfX5.XjgfXi2fX/10.XjgfX5.Xjgf4X/10.Xi2fX5.Xj2fX/11.3X7.XfX/22.X']
}
const djinnTones={a:'#1c2342',b:'#33416c',c:'#56699c',d:'#8ba2cf',e:'#ccdcf4',f:'#141a36',g:'#26335c',h:'#435a92',i:'#7393cc',j:'#b4d2f4',k:'#6a4420',l:'#b07a30',m:'#f0bc58',n:'#ffeaa8',o:'#2a2a38',p:'#52536a',q:'#8f91a6',r:'#d2d4de',s:'#1a7fd8',t:'#7fe0ff',u:'#f4feff',v:'#eafcff',w:'#5fc8ff',x:'#fff6d0',X:'#0b0d1b'}
const djinnSmallParts={
 tail0:[-13,-22,'18.11X/4.14X9e2dX/.3X15e3d3c3aX/X4e14dc2b4a2X/.X2a3e13b5aX/.X4a10e10aX/2.X21a2X/2.X8a10e4aX/3.X19a2edX/4.3X3a3b3aba5eadX/6.X8a3e6aX/7.Xa2e11a2X/6.Xe13aX/3.4Xd2c9a2X/2.X4e4a6e2X/3.X2a3c7aX/4.3X5a4e/4.X2e6a2X/4.Xd2a4ea2dX/5.4X4a2X/8.Xe2aX/9.Xae/10.X'],
 tail1:[-13,-22,'18.10X/4.14X8e2dX/.3X15e3d3c2aX/X4e14dc2b4aX/.X2ac15b5aX/Xd4a12e8aX/.2X18a2ea2X/2.X9a8e4aX/3.Xac16aeaX/4.2X3a4b4a5eaX/3.X2e10ae4a2X/2.3Xacb2e9a2X/.X3e13aX/2.X2a2c9a2e/2.X8a4eaX/3.Xac9a3X/4.2Xa5e3a3dX/6.2X8a2X/7.Xd2a3eXa2dX/8.5XaedaX/12.XeaeX/13.XeX/14.X'],
 tail2:[-14,-22,'19.6X/5.14X6e2X/.4X15e3d2cadX/X5e14dc2b3aX/.X3ac15b4aX/Xd7a12e5aX/.2X2ac16a3eaX/3.2X7a3b6e3a2X/2.Xd2e16a2X/3.2X2a5eb9aX/3.Xe7a4e5aX/3.2Xac2b7a2ea2X/2.X2e14a2X/3.X12a4edX/4.4X5a3e2ac2aX/8.X11a3X/9.Xa5e4a3dX/10.3X4ae3a2X/12.Xd2a3eaX/13.2X4adX/15.Xac2ae/16.2Xae/18.X'],
 tail3:[-15,-22,'20.6X/6.14X6e2X/.5X15e3d2cadX/Xd5e14dc2b3aX/.2X3ac15b2ae2aX/3.X9a11e2aX/3.Xd2c16a2eaX/4.X7a3ba4e5aX/3.Xde17a2X/3.XaX3a3eb3a2e5aX/3.Xec6a5e5aX/4.X3acb6a6eX/5.2X16a3X/7.X9a2ca4e2dX/8.3X7a2e2ac2aX/11.2X7ac3aX/13.X2a5e3adX/14.2X8aX/15.Xd2a4eX/14.Xe4a2X/15.XaceaX/16.2XaX/18.X'],
 tail4:[-14,-22,'19.6X/5.14X6e2X/.4X15e3d2cadX/X5e14dc2b3aX/.X3ac15b2a3edX/2.X11a9e2a2X/2.Xdce19aX/3.2X4a7e8aX/3.Xd18aX/4.X4a2be4a4e3adX/4.Xd6a5e7a2X/5.2X9a8e2dX/7.4X14aX/10.X8acb4adX/11.2Xa5e6aX/11.2X11aX/10.Xe2X2a6e2X/10.Xece6aX/11.X5a3e/10.Xe3a4X/10.XdceaX/11.2XaX/13.X'],
 tail5:[-13,-22,'18.10X/4.14X8e2dX/.3X15e3d3c2aX/X4e14dc2b4aX/.X2ac15b2a3eadX/2.X12a7e3a2X/2.Xdc19aX/2.X6a9e7aX/3.Xc18a2X/4.XaX3a2b3aba6eaX/5.Xe7a4e6aX/6.X3ac6ab6edX/7.3X14aX/7.2Xde11a2X/6.X2e4a7e2X/6.2Xa2c9a/5.Xe3X4a5e/5.Xec2e5a3X/6.X2a4eaX/7.X4a2X/7.Xe2aX/8.XeX/9.X'],
 body:[-18,-56,'24.5X3.4X/23.X5e3X4e2X/22.X4eda2eae2da2eX/21.2X2e2da2ea2e2caecaX/20.Xeae2da3edacb2ae2aX/19.X2eaedbae3db4adaX/19.X2eae2b5ab2a4X/19.Xe2d3a2e2ad3aX/7.4X8.Xedba6e3aX/5.2X4eX7.Xeb2a3e3d2aX/4.X5e2dX7.Xa2e2a2dcbcaX/4.X3e2d3a4X2.X3e3da2cb3aX/3.X2e3da4edae3X2e2d2cac2b3adX/2.Xa2ed2ca2e3da2ea2e2dcb3ab3adcaX/.X2eacdba2e2d2c2adaedc2b8a2baX/X3eaeabaedc2b3a2ca2b9a2b2aX/Xe3d4ae2b5a2cb10a2b3aX/Xe2c2b10ac3b5ab2ab5aX/.Xb6ad5ac3b3ac3b8aX/.X6aevw4c2b5a2bvw8aX/.Xe5aed2vw3b5a2bavawac2b3aX/.Xed3cba3bvw7ab3avwa2b4aX/.Xe2c3badavw13avb6aX/2.Xbab5avw13avw5aX/3.X6avw13avw5aX/2.Xe7avw3a2d6avw7aX/3.Xed5ae2vwd5c2bvw7aX/3.Xed4cae2dvw3c3b4a2b4aX/3.Xe2c3baed4c4b5ab5aX/4.X3b3aed3cvw2b11aX/5.X6a5b2v11aX/6.X12av10aX/6.X11av10aX/7.X3cbae3avw10aX/7.Xea2bae2dvw2a2b6aX/8.X4aed3c3b7aX/9.2X2ae3c3b6a2X/11.3Xba2b4a4X/14.X6aX/15.2X2a2X/17.2X'],
 calm:[-13,-65,'4.2X14.X/3.X2qX12.XrX/2.XrqX13.XrqX/.XrqoX13.XrqoX/X2roX14.XrqpX/X2rpX14.Xrp2oX/X2rqoX13.Xrp2oX/.Xr2qX12.X2rpoX/.Xr3qX10.X2rq2oX/.Xr3qrX9.XrqpoX/2.X2q2pr9X2rp2oX/2.Xr4p2rf5jfrp2oX/3.Xpo2poqpf3j2if2oX/4.X7of3ih2fX/5.Xf4of2i2h2fX/5.X2f2of2ih2fihX/4.X3i6fi2hfX/5.X3f2g2i2hfu2fX/5.Xf3ufj2f3u2fX/6.Xi2ufjgfu3fX/6.Xj2h2i2g4fX/6.Xj2h3g5fX/6.Xjtu3tut2fX/7.Xg6sfX/7.2X2a2f2aX/6.X4e2a3eX/6.Xe2dca2e2daX/6.Xecb3adcbaX/6.Xeba2edab2aX/7.Xa2edc3aX/8.Xedb3aX/8.Xeb2a2X/9.X2aX/10.2X'],
 roar:[-13,-65,'4.2X14.X/3.X2qX12.XrX/2.XrqX13.XrqX/.XrqoX13.XrqoX/X2roX14.XrqpX/X2rpX14.Xrp2oX/X2rqoX13.Xrp2oX/.Xr2qX12.X2rpoX/.Xr3qX10.X2rq2oX/.Xr3qrX9.XrqpoX/2.X2q2pr9X2rp2oX/2.Xr4p2rf5jfrp2oX/3.Xpo2poqpf3j2if2oX/4.X7of3ih2fX/5.Xf4of2i2h2fX/5.X2f2of2ih2fihX/4.X3i6fi2hfX/5.X3f2g2i2hfu2fX/5.Xf3ufj2f3u2fX/6.Xi2ufjgfu3fX/6.Xj2h2i2g4fX/6.Xj8t2fX/6.X2tutututufX/7.X5t3sX/8.2t6s/8.2t6s/7.X3a2s2aX/6.X3e3a3eX/6.Xeda2eda2daX/6.Xea2edcacbaX/6.Xdaedb5aX/7.2Xeb5aX/9.X2a4X/10.2X'],
 hurt:[-13,-65,'4.2X14.X/3.X2qX12.XrX/2.XrqX13.XrqX/.XrqoX13.XrqoX/X2roX14.XrqpX/X2rpX14.Xrp2oX/X2rqoX13.Xrp2oX/.Xr2qX12.X2rpoX/.Xr3qX10.X2rq2oX/.Xr3qrX9.XrqpoX/2.X2q2pr9X2rp2oX/2.Xr4p2rf5jfrp2oX/3.Xpo2poqpf3j2if2oX/4.X7of3ih2fX/5.Xf4of2i2h2fX/5.X2f2of2ih2fihX/4.X3i6fi2hfX/5.X3f2g2i2h4fX/5.X5fj7fX/6.Xi3fjg5fX/6.Xj2h2i2g4fX/6.Xj2h3g5fX/6.Xji8fX/7.X2g6fX/7.2X2a2f2aX/6.X4e2a3eX/6.Xe2dca2e2daX/6.Xecb3adcbaX/6.Xeba2edab2aX/7.Xa2edc3aX/8.Xedb3aX/8.Xeb2a2X/9.X2aX/10.2X'],
 hold:[-34,-43,'4.X16.3X/3.XiX4.2X7.2X3jX/.2XjiX3.XjiX5.X5jiX/XjfjiX3.XjfX4.X4j4iX/XjfjigX2.XjfX4.X2j3i2hgfX/Xjfjhgf2XjifX3.Xfj2i3h2gfX/Xjgfg3f2jfX4.Xfji3h2g2fX/.X6fi3f2X.Xjfjh4g3fX/2.2X3fh4f2nX3jfg6fX/3.X2fg5fmnmfj2i6fX/4.X7f3lkfi2g3f2X/5.3X3fx3lkf2g3fX/7.Xn4lx2kfg3fX/8.X7k4fX/9.2X4k4fX/11.2X5fX/13.X3fX/14.3X'],
 back:[-28,-60,'3.2X4.2X/.2XjiX2.XjiX/XjXjiX2.XjiX/XjfjhgX.XjgfX/Xjfjh2f2Xj2fX/Xjhfg3fjifX/Xig5fi2fX/.2X3f2h3fX/3.Xfg5fX/3.X6fX/3.Xn5fX/3.Xn2m2lkX/3.Xn2mxlkX/3.Xnm2l2kX/3.Xnml3kX/3.Xn2lx2kX/3.Xnl4kf3X/3.Xf4kf4j5X/3.X5f2i2jf5jX/3.X2j2i2h2if5j2iX/3.Xfh2g3hf3j4ihfX/4.X4f2gf2j2i2h2gfX/5.2X5fj2i2h2g2fX/7.3X2fji2h2g3fX/10.2Xj4g3fX/12.X6fX/13.2X3fX/15.3X'],
 throw:[-39,-43,'26.3X/22.4X3jX/16.6Xjf5jiX/15.Xf5jf4j4iX/14.Xf6jf2j3i2hgfX/4.2X6.2X2nfj4ifj2i3h2gfX/3.X2j2X2.2X4nmfi3hfji3h2g2fX/3.X2jij2X5n2lkf3gfjh4g3fX/4.Xghi3f2nm2l2k6fg6fX/5.Xf2gfjfm2lx2k12fX/6.X6fl3kf12X/.5X4fh2f3k2X/X6jifh3f2kX/Xi3h8f2X/.2X8f2X/.Xj7fX/.Xih3f3X/2.2Xf2X/4.X'],
 high:[-23,-65,'5.5X/4.XjfjfjX/3.Xjfjf2jfX/3.Xififj3fX/3.X4fi3fX/4.Xghg4fX/3.Xfi6fX/3.Xn6fX/3.Xn2m3fX/2.X2nmlx2kX/2.X2nm2l2kX/2.Xn2ml2kX/.X2nmlx2kX/.Xfm2l3kX/.Xfnl3kfX/.X2f3kfX/Xf2j4fX/X7jX/X4j3ijX/Xf2j5ijX/.Xj3i3hijX/2.X2i4h3fX/3.X4hf4j2X/3.Xj2hf5j2iX/4.Xhf3j5iX/5.Xf2j2i2h2gfX/5.Xfj2i3hg2fX/6.Xji2h3g2fX/6.Xjh3g3fX/7.Xg6fX/8.X4f2X/9.4X'],
 slam:[-37,-40,'24.3X/22.2X3jX/21.X5jiX/20.X4j4iX/20.X2j3i2hgfX/19.Xfj2i3h2gfX/18.Xjfji3h2g2fX/17.X2jfjh4g3fX/16.X3jifg6fX/15.X3j2ig6fX/14.X3j2i2g4f2X/13.X2j3i2g4fX/12.X2j2ih2g3f2X/10.2X2j2ihg4fX/9.X3j2ihg4fX/8.Xfj2i2hg3f2X/8.X2ji2h4fX/7.Xfjihg4fX/7.Xjf2g3f2X/6.X2ji5fX/6.X7fX/6.X4n3fX/5.X4nmkfX/5.X2nm2lkfX/4.X2n2mx2kX/4.X2nm2l2kX/3.X2n2m2lkX/3.X2nm2l2kX/3.Xn2m2l2kX/2.X2nm2l2kX/2.X2n2lx2kX/.2X4f2kX/XjfjfjifkX/Xjfjfj2fX/Xi2fji3fX/X8fX/Xjgfg4fX/.X6fX/2.3Xf2X/5.X'],
 low:[-37,-40,'23.5X/22.X5jX/21.X5jifX/20.X3j4ihX/19.Xf2j2i2h2gfX/18.Xjfj2i2h2g2fX/17.X2jfji2h2g3fX/16.X3jfjh3g3fX/15.X3j2ifg5fX/13.2X2j3i2g5fX/12.Xf2j2ih2g4f2X/11.Xf2j2ihg4f2X/11.X2j2ihg4fX/11.Xji2hg3f2X/10.Xjf2g4fX/10.X7fX/10.X4n3fX/9.X4nmkfX/9.X2nm2lkfX/8.X2n2ml2kX/7.2X2nmlx2kX/6.X2jf2m2lkX/6.Xj2if2l2kX/7.Xhg2fl2kX/2.2X2.Xfj3f2kX/.X2j4Xj3f2kX/.Xj2i2jfi4fX/Xfj2gh4fhfX/Xj6fhg2fX/Xjg9fX/.X8f2X/2.8X'],
 limp:[-23,-41,'9.4X/8.X4jX/7.X5jiX/6.X3j5iX/6.X2j2i2h2gfX/6.Xj2i3hg2fX/5.Xfji3h2g2fX/5.Xfjh4g2fX/4.X2jfg6fX/4.X2ji6fX/3.X2j2ig4fX/3.X2ji2g3fX/2.X2j2ig3fX/2.Xji2fg2fX/2.Xjf2n3fX/2.Xf4nmfX/2.X3n3mfX/2.X2n2m2lkX/2.Xn2mx2lkX/2.Xnm3l2kX/2.Xnm2l3kX/2.X5f2kX/2.X5jfX/.X2j3i2fX/.Xj2fhf2j2X/.Xfji3fjijX/.Xji2f2jfhifX/XjifXfj2ifgfX/XjfX.2Xhg3fX/XjfX2.Xj4fX/XifX2.Xj2f2X/.2X4.XfX/8.X'],
 rest:[6,-43,'5.2X/3.2X2j2X/2.X4jijX/.X4j3ifX/.X2j3ihg2fX/X2j2i2h2g2fjX/Xj2i2h2g3fijX/.X2h3g4f2hi2X/.Xj7f4hifX/2.X6f6gfX/3.3X4f2g2fg2fX/6.2X4f2n3fX/8.2Xf3n2mfX/9.X3nmlkX/9.X2n2mlkX/9.Xn2mxlkX/9.Xnm3lkX/9.Xnm2l2kX/9.X5fkX/9.X5jfX/9.X2j3ifX/8.Xj2fihf2jX/8.Xf2j2fjf2iX/8.X2j3fjifhfX/7.X2j2fXjih3fX/7.XjifX.Xig4fX/8.XgfX2.XgfXfX/8.XifX2.Xjf2X/9.2X4.XfX/16.X'],
 rise:[6,-61,'13.X/11.2XjX4.X/10.Xf2jfX2.XjX/9.XjfjifX2.XjfX/9.XjfjhgX2.XjfX/9.Xjifh2f2X2jfX/9.Xjgfj3f2j2fX/10.X5fji2fX/11.X3fh4fX/12.Xf2g3fX/12.X6fX/12.Xn5fX/11.X2n2mflkX/11.X2nmlxlkX/11.Xn2m2l2kX/11.Xnm2l3kX/11.Xn2lx2kX/8.4Xnl4kX/3.5X4jf4kfX/2.X5jf2j2i5fX/.X5j2if2i2hg3fX/.X2j4ih2f2g5fX/X2j2i3hg8fX/X2ji3h2g6f2X/.Xhih3g4f3X/.Xjf2g4f2X/2.X6fX/3.2X2f2X/5.2X'],
 loose:[6,-41,'4.4X/3.X4jX/2.X4j2iX/.X3j3ihfX/X3j2i2hgfX/X2j2i2h2gfX/Xj2i2h2g3fX/.Xh4g5fX/.Xj7fhgX/2.X6f2hgfX/3.2X3f4g2fX/5.Xf5g2fX/6.Xf3g4fX/7.X7fX/7.X2f3n2fX/7.Xf4nmfX/7.Xf2n2mlkX/7.X2n2mxlkX/8.Xn2m2lkX/8.Xnm2l2kX/8.Xn2l3kX/8.X5fkX/8.X5jfX/7.X2j4ifX/7.Xj2f2hfj2X/7.Xfji2fjfijX/7.X2j2f2jififX/6.X2j3fjih3fX/6.Xjif3Xhg3fX/6.XjgfX2.X4fX/7.X2fX2.Xif2X/8.2X3.XiX/14.X']
}
function paintPart([ox,oy,data],tones){
 const rows=data.split('/').map(r=>r.replace(/(\d+)(.)/g,(_,n,ch)=>ch.repeat(+n))),img=document.createElement('canvas')
 img.width=Math.max(...rows.map(r=>r.length));img.height=rows.length
 const g=img.getContext('2d')
 rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.'){g.fillStyle=tones[r[i]];g.fillRect(i,j,1,1)}})
 return {img,x:ox,y:oy}
}
const djinnRage={...djinnTones,a:'#120f26',b:'#231d45',c:'#40356e',d:'#6f5fa6',e:'#b3a3e0',f:'#0e0c20',g:'#1c1a40',h:'#353272',i:'#5f5bb0',j:'#a9a4ee',s:'#8a3ff0',t:'#dcb0ff',v:'#ffffff',w:'#b48cff'}
const djinnSheet=(parts,tones)=>Object.fromEntries(Object.entries(parts).map(([k,v])=>[k,paintPart(v,tones)]))
const djinnArt=[djinnTones,djinnRage].map(t=>djinnSheet(djinnParts,t)),djinnSmall=[djinnTones,djinnRage].map(t=>djinnSheet(djinnSmallParts,t))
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
 const p=djinnPose(o),{size}=djinnLayout,art=(size<1?djinnSmall:djinnArt)[o.raged?1:0],snap=v=>round(v*arenaScale)/arenaScale
 if(!o.hp){p.front='limp';p.rear='loose';p.head='hurt'}
 const part=(name,dx=0,dy=0)=>{const a=art[name];c.drawImage(a.img,snap(o.x+p.dx+dx+a.x),snap(floor+p.dy+p.drop+dy+a.y))}
 c.save();c.imageSmoothingEnabled=false
 c.beginPath();c.rect(-60,-200,300,200+floor+2);c.clip()
 const still=reduced.matches?0:time,lean=(p.lean||0)*-.35*size
 // Trailing parts lag behind the shoulders.
 part('tail'+Math.floor(still*(o.raged?17:12))%6,lean,-2)
 part(p.rear,0,p.rear==='rest'?.8*Math.sin(still*2.2-.6):0);part('body');part(p.head,0,-.6*Math.sin(still*2.2-.4));part(p.front)
 c.restore()
 // His cloud lights up from inside as a rally builds.
 const heat=Math.max(0,...o.orbs.filter(b=>b.kind==='ball').map(b=>b.n))
 if((heat||o.flash<.2)&&o.hp){
  c.save();c.globalCompositeOperation='source-atop'
  drawGlow(o.x+p.dx,floor+p.dy-52*size,round(34*size),o.raged?'#b48cff':'#7fd0ff',Math.min(.6,.09*heat)+(o.flash<.2?.35*(1-o.flash/.2):0));c.restore()
 }
 if(o.hole<1.3&&o.hp){
  const [hx,hy]=o.holeAt,r=10*size*(1-easeStep(o.hole,.25,1.3)),x=round(o.x+p.dx+hx*size),y=round(floor+p.dy+p.drop+hy*size)
  if(r>=1){
   c.save();c.globalCompositeOperation='source-atop';drawGlow(x,y,round(r+8),'#bff4ff',.9);c.globalCompositeOperation='destination-out'
   for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++)if(Math.hypot(i,j*1.1)+1.3*Math.sin(Math.atan2(j,i)*5+o.hole*9)<r)c.fillRect(x+i,y+j,1,1)
   c.restore()
  }
 }
 if(!o.hp)clearDithered((deathAge-.16)/.8*16)
}
function drawFallingCuffs(o){
 if(o.hp)return
 const t=deathAge-.32,p=djinnPose(o),k=djinnLayout.size,low=p.drop>12*k
 if(t<0)return
 for(const [x,h,v] of [[-27*k+p.dx,low?14*k:37*k-p.dy,-9],[29*k+p.dx,low?14*k:40*k-p.dy,8]]){
  const g=330,land=Math.sqrt(2*h/g),s=t-land,y=s<0?h-g*t*t/2:s<.22?9*Math.sin(Math.PI*s/.22):s<.34?2.5*Math.sin(Math.PI*(s-.22)/.12):0
  const X=round(o.x+x+v*Math.min(t,land+.34)),Y=round(floor-y)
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
 const p=djinnPose(o),a=o.act,{size}=djinnLayout,jitter=reduced.matches?0:Math.floor(time*18),X=o.x+p.dx,Y=floor+p.dy+p.drop,tint=o.raged?'#b48cff':'#5fc8ff'
 if(o.hp&&a){
  if(a.kind==='rally'&&a.thrown<a.throws){
   const left=a.charge+a.thrown*.65-a.t,grow=a.thrown?Math.min(1,1.2-left/.65):easeStep(a.t,.05,a.charge*.75),swing=easeStep(-left,-.08,0),[hx,hy]=(p.front==='back'?handBack:handHold).map((v,i)=>(v+(handMeet[i]-v)*swing)*size)
   if(left>0&&!(p.front==='throw')&&grow>.05){
    drawOrb(X+hx,Y+hy,1+4.5*grow,0)
    if(grow<.9&&!reduced.matches)for(let i=0;i<5;i++){const t=i*1.26+a.t*5,d=22*(1-(a.t*2.2+i*.2)%1);box(X+hx+Math.cos(t)*d,Y+hy+Math.sin(t)*d,1,1,'#bff4ff')}
   }
  }
  // The tell: lightning leaps between his horns just before he lets go.
  const next=a.kind==='rally'?Math.min(a.thrown<a.throws?a.charge+a.thrown*.65-a.t:9,...o.orbs.filter(b=>b.state==='out'&&b.n<=b.returns).map(b=>b.T-b.t)):9
  if(next<.34||(a.kind==='enrage'&&a.t>.4))zigzag(X-14*size,Y-101*size,X+12*size,Y-101*size,3.4,jitter,'#ffffff',tint)
  if(a.kind==='skims')for(let i=0;i<a.count;i++){const s=a.t-skimWind-i*skimGap;if(s>-.42&&s<0)drawOrb(X-50*size,Y-24*size+12*easeStep(s,-.2,0),5*easeStep(s,-.42,-.1)+1,0,true)}
 }
 for(const b of o.orbs){
  if(finished())break
  const [x,y]=orbAt(o,b),red=b.kind==='skim',r=red?5:5.5+.45*Math.min(5,b.n)
  if(!reduced.matches)for(let k=5;k>0;k--){
   if(b.t<k*.016)continue
   const [tx,ty]=orbAt(o,{...b,t:b.t-k*.016});c.globalAlpha=.42-k*.07;disk(round(tx),round(ty),Math.max(1,round(r*(1-k*.13))),red?'#ff5a6a':orbHeat[Math.min(5,b.n)][1])
  }
  c.globalAlpha=1;drawOrb(x,y,r,b.n,red)
  if(b.state==='in'&&!red){
   const f=1-Math.abs(b.t-(b.T-.17))/.11
   if(f>0){
    const big=round(16*f),q=round(big*.42),gx=round(x),gy=round(y)
    box(gx-big,gy,2*big+1,1,'#ffffff');box(gx,gy-big,1,2*big+1,'#ffffff')
    for(let k=1;k<=q;k++)for(const [ux,uy] of [[1,1],[1,-1],[-1,1],[-1,-1]])box(gx+ux*k,gy+uy*k,1,1,'#7fe6f8')
   }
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
  zigzag(X+16,-90,X,Y-96*size,9,Math.floor(o.bolt*22),'#ffffff','#b48cff');zigzag(X-10,-90,X,Y-96*size,11,4+Math.floor(o.bolt*22),'#dcd0ff','#7a4fe0');drawGlow(round(X),round(Y-60*size),round(48*size),'#b48cff',.7);c.globalAlpha=1
 }
 drawFallingCuffs(o)
 for(const s of stormBits){const l=s.soft?(s.life>.5?3:s.life>.25?2:1):s.life>.14?2:1;box(s.x,s.y,l,l,s.color)}
 if(o.hp&&a?.kind==='fallen'&&a.t>.2&&a.t<a.length)for(let i=0;i<4;i++){
  const t=(reduced.matches?0:time*4.6)+i*Math.PI/2,sx=round(X+16*size*Math.cos(t)),sy=round(Y-92*size+4*Math.sin(t)),n=Math.sin(t)>0?2:1
  box(sx-n,sy,2*n+1,1,'#ffdf7a');box(sx,sy-n,1,2*n+1,'#ffdf7a');box(sx,sy,1,1,'#ffffff')
 }
 c.restore()
}

// A temple on the summit, open to the storm.
function buildSummit(){
 const layer=document.createElement('canvas');layer.width=160;layer.height=290
 const g=layer.getContext('2d'),rand=seeded(7117);g.translate(8,120)
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(round(x),round(y),w,h)}
 const sky=['#080a18','#0c1022','#11172e','#19213f','#232e54','#303e68','#42527e']
 for(let y=-120;y<104;y++)for(let x=-8;x<152;x++){
  const v=Math.max(0,Math.min(sky.length-1.01,((y+90)/186)*(sky.length-1))),n=Math.floor(v)+(v%1>(bayer[(y&3)*4+(x&3)]+.5)/16?1:0)
  rect(x,y,1,1,sky[n])
 }
 // Banks of cloud, each lit along its upper edge.
 function bank(y,n,r,body,edge,shade){
  const heads=Array.from({length:n},(_,i)=>[-14+i*188/n+rand()*9,y+rand()*9-4,r*(.6+rand()*.5)])
  for(let py=round(y-r*1.6);py<y+r*1.3;py++)for(let px=-8;px<152;px++){
   let d=9,up=9
   for(const [hx,hy,hr] of heads){d=Math.min(d,Math.hypot((px-hx)/1.7,py-hy)/hr);up=Math.min(up,Math.hypot((px-hx)/1.7,py-1-hy)/hr)}
   if(d<1)rect(px,py,1,1,up>=1?edge:ditherLevel(px,py,(py-y+r)/(r*2),3)>.5?shade:body)
  }
 }
 bank(-92,9,17,'#10162c','#2a365c','#0b0f20');bank(-66,8,16,'#161e3a','#36456f','#10162c');bank(-38,9,13,'#1c2648','#415280','#161e3a')
 ditherGlow(g,34,-14,52,40,'#6f9cf0',.34)
 let bx=30,by=-46
 for(const [nx,ny] of [[25,-34],[32,-24],[26,-8],[31,2],[27,16],[30,28]]){for(let k=0;k<=12;k++){const x=bx+(nx-bx)*k/12,y=by+(ny-by)*k/12;rect(x,y,2,1,'#6f9cf0');rect(x,y,1,1,'#eaf6ff')}if(ny===-8)for(let k=0;k<14;k++)rect(nx+k*.7,ny+k+Math.sin(k)*1.5,1,1,'#a8c8ff');bx=nx;by=ny}
 bank(-12,8,11,'#26325a','#4f6294','#1c2648')
 // Peaks below the summit, standing out of a sea of cloud.
 function peaks(base,amp,k,phase,body,lit,edge){for(let x=-8;x<152;x++){const saw=(q,m)=>{const v=(((q*m+phase)%2)+2)%2;return v<1?v:2-v},y=round(base-amp*(.72*saw(x,k)+.28*saw(x,k*2.7))-2.4*saw(x,k*9));rect(x,y,1,120-y,body);if((((x*k+phase)%2)+2)%2>1)for(let j=0;j<12;j++)if(ditherLevel(x,y+j,.7-j/14,2)>.5)rect(x,y+j,1,1,lit);rect(x,y,1,1,edge)}}
 peaks(76,46,.026,.35,'#202a4c','#2e3b66','#56699c');peaks(92,32,.037,1.2,'#182040','#232e54','#42527e')
 bank(92,10,9,'#34426e','#6f83b4','#28345a')
 // What is left of the colonnade.
 function column(x,h,w,broken,stone,lit,dark){
  rect(x,107-h,w,h,stone);rect(x,107-h,1,h,lit);rect(x+1,107-h,1,h,'#5f6d94')
  for(let k=3;k<w-1;k+=3)rect(x+k,107-h,1,h,dark)
  rect(x+w-2,107-h,2,h,dark);for(let y=107-h+14;y<100;y+=17)rect(x,y,w,1,dark)
  rect(x-2,103,w+4,4,stone);rect(x-2,103,w+4,1,lit)
  if(broken)for(let k=0;k<w;k++)rect(x+k,107-h-(k*7)%5,1,(k*7)%5+1,k<2?lit:stone)
  else{rect(x-2,107-h-4,w+4,4,stone);rect(x-2,107-h-4,w+4,1,lit);rect(x-3,107-h-7,w+6,3,stone);rect(x-3,107-h-7,w+6,1,lit)}
 }
 column(51,40,8,true,'#323c5e','#6474a0','#242c48');column(76,27,8,true,'#323c5e','#6474a0','#242c48')
 column(1,112,11,false,'#3f4a70','#8493bd','#2a3352');column(134,128,12,false,'#3f4a70','#8493bd','#2a3352')
 // One beam still spans the left pair, the rest has come down.
 rect(-8,-16,34,7,'#3f4a70');rect(-8,-16,34,1,'#8493bd');rect(-8,-10,34,1,'#2a3352');for(let i=0;i<6;i++)rect(26+i,-16+(i*5)%4,1,7-(i*5)%4-i%3,'#3f4a70')
 for(const [x,y,w,h] of [[92,100,13,7],[104,102,9,5],[40,102,9,5],[118,103,7,4]]){rect(x,y,w,h,'#323c5e');rect(x,y,w,1,'#6474a0');rect(x+w-2,y+1,2,h-1,'#242c48')}
 rect(-8,117,160,60,'#141a30')
 for(let i=0;i<60;i++){const x=(i*43)%160-8,y=122+(i*17)%46,w=6+(i*5)%9;rect(x,y,w,3+i%3,'#212a48');rect(x,y,w,1,'#36426a')}
 paintLedge(g,{top:'#4a5578',far:'#38426a',joint:'#38426a',lip:'#a8b8dc',shade:'#0c1022'},[[36,'#8fb8f0',.42]])
 // Rain standing on the flags.
 for(const [x,y,w] of [[8,111,16],[44,113,20],[84,110,14],[116,113,18]]){rect(x,y,w,1,'#7f93c4');rect(x+2,y+1,w-4,1,'#5f70a0')}
 for(let i=0;i<22;i++){const x=(i*37)%158-7;rect(x,ledgeLip+1,1,1+(i*3)%5,'#6f83b4')}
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
 rainfall(t,false)
 // Destination-over: the flash has to go down before the sky does.
 if(o.flash<.18&&!reduced.matches){c.globalAlpha=.16*(1-o.flash/.18);box(-9,-160,worldWidth+18,340,'#a8c8ff');c.globalAlpha=1}
 c.drawImage(summit,-8,-120)
 c.restore()
}
