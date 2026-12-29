// Two wolves, one on each side of a knight who only ever faces right. The one in
// front bites, and is there to be parried and cut. The one behind can only be
// jumped. Every so often they rush past each other and trade places.
const wolfHome=[2,128],wolfHP=300,wolfReset=.22
const wolfMoves={
 snap:{damage:10,lead:.5,wind:.4,dash:.12,arc:3},
 maul:{damage:20,lead:.9,wind:.8,dash:.2,arc:11},
 heel:{damage:20,red:true,lead:.75,wind:.6,dash:.17},
 cross:{damage:20,red:true,lead:.8,wind:.66,dash:.24},
 pass:{damage:20,red:true,lead:.8,wind:.66,dash:.24}
}
// Each step is a move and the wait since the one before.
const wolfPhrases=[
 {snaps:[['snap',0],['snap',.36]],trip:[['heel',0],['snap',.62]],worry:[['snap',0],['snap',.36],['heel',.8]]},
 {maul:[['maul',0]],herd:[['heel',0],['maul',.86]],drive:[['maul',0],['heel',.86]]}
]
// Once they are hurt they hunt together, the one behind breaking up the rhythm
// of the one in front.
const boldPhrases=[
 {frenzy:[['snap',0],['snap',.36],['snap',.36]],pincer:[['snap',0],['heel',.72],['snap',.62]],hound:[['heel',0],['snap',.62],['snap',.36]]},
 {vice:[['heel',0],['maul',.86],['heel',.86]],rend:[['maul',0],['snap',.62]],hammer:[['maul',0],['heel',.84],['maul',.9]]}
]
const loneWolf={
 flurry:[['snap',0],['snap',.34],['snap',.34],['maul',.92]],
 circle:[['pass',0],['pass',.95],['snap',.72]],
 harry:[['maul',0],['snap',.6],['snap',.34]],
 hunt:[['pass',0],['pass',.95],['maul',.95]]
}
const howlTime=1.35,entrance=.85
function otherSide(o,w){return o.wolves[1-w.coat]}
function rightWolf(o){return o.wolves.find(w=>w.hp>0&&w.side===1)}
function aloneWolf(o){return o.wolves.some(w=>w.hp<=0)?o.wolves.find(w=>w.hp>0):null}
function scheduleWolves(o){
 const alone=aloneWolf(o),lead=o.phrase?0:entrance
 for(const w of o.wolves)w.base=w.side
 o.howling=null;o.felled=null;o.owed=false;o.parries=0
 let moves
 if(alone){
  if(!alone.side){o.phrase='return';moves=[['pass',0],['snap',.72]]}
  else{
   if(!o.deck.length)o.deck=shuffled(Object.keys(loneWolf),o.phrase)
   o.phrase=o.deck.shift();moves=loneWolf[o.phrase]
  }
 }else if(o.turns>=2){o.turns=0;o.phrase='cross';moves=[['cross',0]]}
 else{
  const w=rightWolf(o),bold=o.hp<=bossMaxHP*.7,set=(bold?boldPhrases:wolfPhrases)[w.coat]
  if(bold&&!w.bold){w.bold=true;w.deck=[]}
  if(!w.deck.length)w.deck=w.met?shuffled(Object.keys(set),o.phrase):Object.keys(set)
  w.met=true;o.turns++
  o.phrase=w.deck.shift();moves=set[o.phrase]
 }
 let at=lead+wolfMoves[moves[0][0]].lead-.12
 o.attacks=moves.map(([kind,gap])=>{
  at+=gap
  const m=wolfMoves[kind]
  return {kind,at,...m,bite:!m.red,coat:kind==='cross'?-1:(alone||(kind==='heel'?o.wolves.find(w=>!w.side):rightWolf(o))).coat}
 })
 slamBeats=[];slamTime=Infinity
 comboTimes=o.attacks.filter(a=>a.bite).map(a=>a.at)
 openingStart=at+.1;openingLength=o.phrase==='cross'?.12:.66
 cycleTime=openingStart+openingLength+wolfReset
}
function shuffled(list,last){
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 if(list[0]===last)list.push(list.shift())
 return list
}
function advanceWolves(o,dt){
 const prev=o.clock
 if(!o.wake){noise(240,900,.6,.2);beep(92,70,.5,.12,'sawtooth')}
 o.wake+=dt;o.clock+=dt
 if(o.clock>=cycleTime){o.clock-=cycleTime;scheduleWolves(o);hud()}
 const crossed=at=>prev<at&&o.clock>=at
 if(o.howling&&crossed(.18)){beep(300,640,.5,.16,'triangle');beep(303,652,.5,.07,'sawtooth')}
 if(o.howling&&crossed(.62)){beep(640,410,.62,.15,'triangle');beep(645,404,.62,.06,'sawtooth')}
 for(const a of o.attacks){
  if(crossed(a.at-(a.red?.58:a.kind==='maul'?.6:.36)))beep(a.red?210:a.kind==='maul'?110:150,a.red?420:85,a.red?.4:.22,a.red?.12:.09,a.red?'triangle':'sawtooth')
  if(a.bite&&crossed(a.at-.21))beep(a.kind==='maul'?660:990,a.kind==='maul'?1320:1240,.09,.08)
  if(crossed(a.at-a.dash)){
   noise(a.red?700:2100,a.red?2200:500,.16,.24)
   for(const w of o.wolves)if(w.hp>0&&(a.coat===w.coat||a.coat<0))kickSnow(wolfPose(o,w,o.clock).x,w.side?1:-1,a.kind==='snap'?5:10)
  }
  if(!crossed(a.at))continue
  if(a.red){
   if(player.y>floor-13)incoming(a.damage,true)
   else if(o.owed){fellWolf(o);note('STAGGERED',1.2)}
   o.owed=false
   if(a.kind!=='heel'){for(const w of o.wolves)if(w.hp>0)w.side=1-w.side;hud()}
  }else{
   const before=player.charges+o.parries
   noise(3400,900,.05,.3);beep(320,120,.05,.1,'square')
   if(player.y>floor-22||guardingNow(player))incoming(a.damage,false)
   a.parried=player.charges+o.parries>before
  }
 }
 const front=rightWolf(o)
 if(front)o.x=wolfPose(o,front,o.clock).x-12
}
function wolfDanger(o,w){
 return w.hp>0&&o.attacks.some(a=>a.red&&(a.coat===w.coat||a.coat<0)&&o.clock>=a.at-a.wind&&o.clock<a.at+.04)
}
function wolvesDanger(o){return o.wolves.some(w=>wolfDanger(o,w))}
function fellWolf(o){
 o.felled={at:o.clock}
 openingStart=o.clock;openingLength=1.05+.2*comboTimes.length
 cycleTime=openingStart+openingLength+wolfReset
 shakeAge=0;shakeStrength=3.4
 noise(300,60,.4,.5);beep(420,120,.34,.18,'sawtooth')
 kickSnow(wolfPose(o,rightWolf(o),o.clock).x-8,-1,12)
}
// A swing only counts if something is there to be cut.
function wolfInReach(u,o){
 const w=rightWolf(o)
 if(!w)return null
 const p=wolfPose(o,w,o.clock)
 return p.dir<0&&!p.running&&p.x-wolfArt[w.coat].left[p.frame].front<=u.x+35?w:null
}
function woundWolf(o,power){
 const w=rightWolf(o);power=Math.min(w.hp,power)
 const p=wolfPose(o,w,o.clock)
 w.hp-=power;w.struck=0
 if(!w.hp){w.fallen={x:p.x,y:p.y,age:0,dir:p.dir};w.side=1}
 const tint=w.coat?['#5f6a88','#3a4058']:['#f7fbff','#cfdaec']
 for(let i=0;i<5+power*.4;i++)snowPuffs.push({x:p.x-24+Math.random()*12,y:floor-12-Math.random()*12,vx:20+Math.random()*60,vy:-30-Math.random()*50,life:.3+Math.random()*.3,size:1,color:tint[i%2]})
 return power
}
// The survivor howls from where it stands, out of reach behind him.
function bereave(o){
 if(!o.hp||!o.wolves.some(w=>w.fallen&&!w.fallen.age))return false
 const w=o.wolves.find(w=>w.hp>0)
 w.side=w.base=0;w.rage=0
 o.howling={at:0,from:wolfPose(o,w,o.clock).x};o.attacks=[];o.felled=null;o.owed=false;o.deck=[];o.parries=0
 o.clock=0;comboTimes=[];openingStart=howlTime;openingLength=0;cycleTime=howlTime
 shakeAge=0;shakeStrength=3.4
 hud()
 return true
}
let snowPuffs=[]
function kickSnow(x,dir,n){
 for(let i=0;i<n;i++)snowPuffs.push({x:x+Math.random()*12-6,y:floor-1,vx:dir*(20+Math.random()*60),vy:-20-Math.random()*60,life:.25+Math.random()*.35,size:Math.random()<.4?2:1,color:i%3?'#dcebf8':'#ffffff'})
}
function updateWolves(o,dt){
 for(const w of o.wolves){
  w.struck+=dt;if(w.rage!==undefined)w.rage+=dt
  if(!w.fallen)continue
  const f=w.fallen,was=f.age;f.age+=dt
  if(was<.2&&f.age>=.2){kickSnow(f.x-14,-1,9);kickSnow(f.x+10,1,9);noise(500,70,.24,.4)}
  if(o.hp&&f.age>fadeStart&&f.age<fadeStart+fadeTime&&Math.random()<dt*46)
   snowPuffs.push({x:f.x-26+Math.random()*44,y:floor-2-Math.random()*12,vx:-14-Math.random()*20,vy:-14-Math.random()*22,life:.7+Math.random()*.5,size:1,color:w.coat?'#5f6a88':'#f7fbff',light:true})
 }
 // Hot breath once enraged.
 const w=aloneWolf(o)
 if(w&&!o.howling&&!reduced.matches&&!finished()&&Math.random()<dt*16){
  const p=wolfPose(o,w,o.clock),a=wolfArt[w.coat][p.dir<0?'left':'right'][p.frame]
  snowPuffs.push({x:p.x+p.dir*(a.front-3),y:floor+p.y+a.eye[1]+6,vx:p.dir*14,vy:-10-Math.random()*8,life:.5,size:2,color:Math.random()<.5?'#ff9a8a':'#ffd8cc',light:true})
 }
 for(const s of snowPuffs){s.x+=s.vx*dt;s.y+=s.vy*dt;if(!s.light)s.vy+=230*dt;s.life-=dt}
 snowPuffs=snowPuffs.filter(s=>s.life>0&&s.y<floor+2)
}
function wolvesHint(o){
 if(o.howling)return 'The last wolf is enraged'
 if(o.felled)return 'Staggered  ·  Strike now'
 const next=o.attacks.find(a=>o.clock<a.at)
 if(next?.kind==='cross')return 'They are trading places  ·  Jump'
 if(next?.red)return next.kind==='pass'?'Jump as it charges past':'Behind you  ·  Jump'
 if(!next)return player.charges?`Sword ×${player.charges}  ·  +10 damage per hit`:'Strike while it is close'
 return next.kind==='maul'?'Parry the big leap':'Parry the snap of its jaws'
}
function packHud(){
 enemy.wolves.forEach((w,i)=>{
  const track=ui('pack').children[i]
  for(const bar of track.children)bar.style.width=Math.max(0,w.hp)/wolfHP*100+'%'
  track.classList.toggle('away',w.hp>0&&!w.side)
 })
}

// Where a wolf is and what it is doing at a moment of the phrase. x is the middle
// of its body and y its height off the snow.
function wolfPose(o,w,t){
 const mix=(a,b,f)=>a+(b-a)*f
 if(w.fallen){
  const f=w.fallen,s=1-(1-Math.min(1,f.age/.34))**2
  return {x:f.x-f.dir*9*s,y:f.y*(1-Math.min(1,f.age/.18)),dir:f.dir,frame:f.age<.2?'fall':'dead'}
 }
 let side=w.base,dir=side?-1:1,home=wolfHome[side]
 const pace=reduced.matches?0:7*Math.sin(time*1.7+w.coat*2.2),wrap=v=>((v%1)+1)%1
 const p={x:home+pace,y:0,dir,frame:'walk'+Math.floor(wrap(dir*pace/14)*6)}
 if(!side&&o.wake<entrance){
  const f=1-easeStep(o.wake,.1,entrance);p.x-=52*f;p.frame='walk'+Math.floor(wrap(-f*52/14)*6)
 }
 if(o.howling){
  p.x=mix(o.howling.from,home+16,easeStep(t,0,.2))
  p.x=mix(p.x,home,easeStep(t,howlTime-.25,howlTime));p.frame=t<.16||t>1.12?'howl0':'howl1'
  return p
 }
 const mine=o.attacks.filter(a=>a.coat===w.coat||a.coat<0)
 let last=null
 for(let i=0;i<mine.length;i++){
  const a=mine[i],s=t-a.at,next=mine[i+1],near=last&&last.bite&&a.at-last.at<1.05
  const wind=Math.max(-a.wind,last?last.at-a.at+(last.bite?.2:.28):-9)
  if(s<wind)break
  const from=near?player.x+(dir<0?1:-1)*54:home-dir*(a.kind==='maul'?6:3),begin=near?player.x-dir*49:p.x
  p.running=false
  if(a.bite){
   const hit=player.x-dir*44
   if(s<-a.dash){p.x=mix(begin,from,easeStep(s,wind,wind+.12));p.y=0;p.frame=a.kind==='maul'?(s<wind+.12?'crouch':'coil'):'crouch'}
   else if(s<0){
    const f=1+s/a.dash;p.x=mix(from,hit,f*f*(3-2*f)*.4+f*.6);p.y=-a.arc*Math.sin(Math.PI*Math.min(1,f*1.02));p.frame='leap';p.fast=true
   }else{
    p.y=0;p.fast=false
    const leave=next?(next.at-a.at<1.05?9:.5):openingStart+openingLength-a.at
    if(o.felled&&t>=o.felled.at){
     const g=t-o.felled.at,up=openingLength
     p.x=hit-dir*8*easeStep(g,0,.16);p.frame=g<.16?'reel':g<up-.2?'daze':g<up?'rise':'crouch'
     if(g>up){const f=Math.min(1,(g-up)/wolfReset);p.x=mix(p.x,home+pace,f);p.y=-7*Math.sin(Math.PI*f)}
     return p
    }
    if(a.parried&&s<.34){p.x=hit-dir*9*easeStep(s,0,.1);p.y=-2*Math.sin(Math.PI*Math.min(1,s/.24));p.frame=s<.26?'reel':'rise'}
    else{p.x=hit-dir*(a.parried?mix(9,5,easeStep(s,.34,.5)):5*easeStep(s,.12,.24));p.frame=s<.15?'bite':'crouch'}
    if(s>leave){const f=Math.min(1,(s-leave)/wolfReset);p.x=mix(hit-dir*5,home+pace,f);p.y=-7*Math.sin(Math.PI*f);p.frame=f<1?'crouch':p.frame}
   }
  }else if(a.kind==='heel'){
   const hit=player.x-dir*28
   if(s<-a.dash){p.x=mix(begin,from,easeStep(s,wind,wind+.15));p.frame='crouch'}
   else if(s<0){const f=1+s/a.dash;p.x=mix(from,hit,f);p.frame=f<.35?'run1':f<.7?'run0':'heel';p.fast=true}
   else if(s<.14){p.x=hit;p.frame='heel';p.fast=false}
   else if(s<.42){const f=(s-.14)/.28;p.x=mix(hit,home+pace,easeStep(f,0,1));p.y=-6*Math.sin(Math.PI*f);p.frame='crouch'}
   else{p.x=home+pace;p.frame='walk'+Math.floor(wrap(dir*pace/14)*6)}
  }else{
   const to=wolfHome[1-side]
   if(s<-a.dash){p.x=mix(begin,from,easeStep(s,wind,wind+.15));p.frame='crouch'}
   else if(s<a.dash){
    const f=(s+a.dash)/(2*a.dash);p.x=mix(from,to+dir*7,f);p.running=p.fast=true
    p.frame='run'+Math.floor(wrap(Math.abs(p.x-from)/52)*4)
   }else{
    // Skid round to face him again.
    side=1-side;dir=-dir;home=to;p.dir=dir;p.fast=false
    p.x=mix(to-dir*7,home+pace,easeStep(s,a.dash+.05,a.dash+.4));p.frame=s<a.dash+.3?'crouch':'walk'+Math.floor(wrap(dir*pace/14)*6)
   }
  }
  last=a
 }
 return p
}

// Letters are tones, numbers repeat them, and slashes end a row.
const wolfFrames={
 walk0:[-42,-30,'41.2X/35.X2.3X2d3X13.X/32.3Xd2X8d2X5.X4.XdX/29.3X15dcX3.XcX3.XdX/12.2X12.3X7db5d2c3d2X4.XdX2.X2dX/11.X2d2X9.X10dcad8c2d5XcdX.XfbX/11.Xa3d9X8d4cX10c5de2cd2XfedX/12.X9de7d7cd10c5dea2bdXfeaX/12.X4c4dce6d9cd6c9de3aeaeacX/11.X2d7ce6dcd8cd5c8d2ce2a6edX/10.X3d7be3d7c6bc2b3c3d6ced2e3dc4dX/9.X3dc4b3aed5c2be8bc4b2d4c2bde4d4c3Xd3X/8.X3dc2b6ae4c4bde11b2d2c4b2ae2d4cbcXEiX3d4X/7.X3dc2b5a2Xca6b2aeb3a7badc4b3aed4c7b3c4dX/5.2X3dc2b4a2X2.Xc4b4ade6ab2abec3b4ae2d2c4ba8bcb2X/4.X3d2cb4a2X4.X8a2ce9abe3b4a2e2dc4b4a8h2X/3.Xd3c2b4aX7.X7a2bde8aedab4ab2e2c3b7a7gX/.2Xd2c2b4a2X9.X4a4bc3eX5ae2d6a2ec3b5a5eWeWXW/X2d2cb5aX12.Xac6b3ec6X2dc4aeae3b5ae2h2mW2XWhX/X2a2b4a2X14.Xa3b3ad2eX5.Xa3cb2aeae6a2e4hg4hX/.2Xb2a3X17.X2b5a2eX5.Xe3c2aea4e3a2X10gX/.Xca2X20.X2b5a2eX5.Xe3c2aeX5e2X2.2X4g4X/2.2X21.X2db4a2eX7.Xdc2baX.X4eX5.4X/25.Xcdb2ae3X8.Xc3bX2.X4eX/25.Xac2beX11.Xa3bd3X2f2eX/26.Xb3e2X11.Xb3eXe3fefX/26.Xe5hX10.Xe5h5eX/26.X5hgeX10.X4h2g3eX/26.Xh6gX10.Xh5ge2X/27.X5gX11.Xh4g2X/28.5X13.2Xe2X'],
 walk1:[-42,-30,'41.2X/36.X.3X2d3X/29.2X.4XdX8d3X4.X5.X/11.2X13.3X2dX4dc11dcX2.XdX3.XdX/10.Xcd3X9.X7db2db5d2c4dX3.XadX2.XdX/11.Xa3d10X8da2dad8cd3X2.XcdX.XfdX/12.X10de6d2cdcX2cX10c3d3Xbcd2XfedX/12.X4c5de6d5cd2cd11c4dec2bdXfebX/11.X2d7ce8d5cd2cd7c7de4aebeadX/10.X3d7be4d9cd2cd6c6dc2de2a2e4aX/8.2X3dc5b2aed7ce4bc2bc2b3c4d3cdced2e2d4ed2X/7.X4dc2b6ae5c3bde4bc2bc4b3d4cbde5d5c2dX/6.X4dc2b6aXda7bae11b2d3c3babe3d5c3X2d6X/4.2X3d2c2b4a4Xac5b3ae3a2ba5bad2c4b2aed4c3bXEiXc6dX/3.X2d3c2b4a2X4.Xb8ade6ab2abec4b3abed3c10b4c2X/.2Xd3c2b5aX6.Xab6a2be9aed4b4ae2dc4b5a7h2X/X2d2c2b5a2X8.X6a3be9aedcb5a2ecd4b5a2h7gX/X2acb5a2X11.Xa7bd2eXa2X3aed6aeae2c3b7ag2a2e3X/.2Xb3a3X14.Xa4b3a2e2X2.4Xdc5aeae3b5a6eWmWXW/2.X2a2X18.Xb6a2eX6.Xdc2b2ae2ae7ae5hW2hWhX/3.2X19.2Xb6a2eX6.Xdcb3aea2X2e4aeh9gX/23.X3d5a2eX7.Xd2c2aeaX2.X5e2X7g2X/23.X3d4ae2X8.Xdcb2a2X4.X4eX.7X/23.X2dca2e2X10.XdcbaX7.Xe3fX/23.X3ca2X12.Xac2bX7.X3f2eX/23.Xac3eX13.X3e2X6.Xf4eX/24.Xe4hX12.X5hX6.X3eX/24.X5hgX10.X5h2gX6.3X/24.Xh5geX9.Xh6gX/25.X5gX11.X5gX/26.Xe3X13.5X'],
 walk2:[-42,-30,'41.2X/36.X.3X2d3X/29.2X.4XdX8d3X4.X5.X/11.2X13.3X2dX4dc11dcX2.XdX3.XdX/10.Xcd3X9.X7db2db5d2c4dX3.XadX2.XdX/11.Xa3d10X8da2dad8cd3X2.XcdX.XfdX/12.X10de6d2cdcX2cX10c3d3Xbcd2XfedX/12.X4c5de6d5cd2cd11c4dec2bdXfebX/11.X2d7ce8d5cd2cd7c7de4aebeadX/10.X3d7be4d9cd2cd6c6dc2de2a2e4aX/8.2X3dc5b2aed7ce4bc2bc2b3c4d3cdced2e2d4ed2X/7.X4dc2b6ae5c3bde4bc2bc4b3d4cbde5d5c2dX/6.X4dc2b6aXda7bae11b2d3c3babe3d5c3X2d6X/4.2X3d2c2b4a4Xac5b3ae3a2ba5bad2c4b2aed4c3bXEiXc6dX/3.X2d3c2b4a2X4.Xb8ae7ab2abec4b3abed3c10b4c2X/.2Xd3c2b5aX6.Xab6abe10aed4b4ae2dc4b5a7h2X/X2d2c2b5a2X8.Xac4a2bde9aedcb5a2ecd4b5a2h7gX/X2acb5a2X11.Xa5b2a4ea2X3aed6aeae2c3b7ag2a2e3X/.2Xb3a3X14.X4b3a5eX.4Xdc5aeae3b5a6eWmWXW/2.X2a2X17.Xb6a5eX4.Xd2b3ae2ae7ae5hW2hWhX/3.2X17.2Xdc6a5eX3.X2d2b2ae2a4e4aeh9gX/21.X2d2c5a5eX4.X2db3aea2X5e4X7g2X/20.X3d2b4ae2f3X5.Xdcb2a3X2.X3e2fX2.7X/20.Xad2c2a3X5fX5.XdcbaX6.X3efX/21.X3c2X2.Xf5eX4.Xd2baX7.X3efX/21.Xb3e2X2.X4eX5.X4eX7.X3efeX/21.Xe5hX2.Xe2X6.X4hX8.X3e2f2X/22.X4h2gX2.X7.X5hgX8.X4fefX/22.Xh5gX10.Xh5gX8.Xf5eX/22.Xh4gX12.X5gX9.X4eX/23.5X14.Xe3X11.4X'],
 walk3:[-42,-30,'41.2X/35.X2.3X2d3X13.X/32.3Xd2X8d2X5.X4.XdX/29.3X15dcX3.XcX3.XdX/12.2X12.3X7db5d2c3d2X4.XdX2.X2dX/11.X2d2X9.X10dcad8c2d5XcdX.XfbX/11.Xa3d9X8d4cX10c5de2cd2XfedX/12.X9de7d7cd10c5dea2bdXfeaX/12.X4c4dce6d9cd6c9de3aeaeacX/11.X2d7ce6dcd8cd5c8d2ce2a6edX/10.X3d7be3d7c6bc2b3c3d6ced2e3dc4dX/9.X3dc4b3aed5c2be8bc4b2d4c2bde4d4c3Xd3X/8.X3dc2b6ae4c4bde11b2d2c4b2ae2d4cbcXEiX3d4X/7.X3dc2b5a2Xca6b2aeb3a7badc4b3aed4c7b3c4dX/5.2X3dc2b4a2X2.Xc4b4ae7ab2abec3b4ae2d2c4ba8bcb2X/4.X3d2cb4a2X4.Xb8ae10abe3b4a2e2dc4b4a8h2X/3.Xd3c2b4aX6.Xac7ae10aedab4ab2e2c3b7a7gX/.2Xd2c2b4a2X8.Xa2b2a2bae2a3e5ae2d6a2ec3b5a5eWeWXW/X2d2cb5aX11.X5b2a3efece5X2dc4aeae3b5ae2h2mW2XWhX/X2a2b4a2X11.2X2b5aX2e2f2efX2.Xac2b3aeae6a2e4hg4hX/.2Xb2a3X11.2X2dc6a2X6eX2.Xec2b2aea4e3a2X10gX/.Xca2X13.X2d3c6aX.X5eX2.Xe2b3aeX3efe2X2.2X4g4X/2.2X14.X3d3b5aX2.X4eX4.Xdb2a2X.X3e2fX4.4X/18.Xcdcb4a3X3.Xf3eX3.X3e2aX2.X4efX/18.Xa3c4X6.X4eX2.X4heX4.X4eX/19.Xc2e2X9.X3eX.X5hgX5.X4eX/19.Xe4hX8.X2e2f2Xh5gX5.X2e3fX/19.X5hgX8.X3fefX5gX6.X4feX/19.Xh6gX7.Xf4e2Xe3X7.Xf5eX/20.X5gX8.Xf3eX2.X11.X4eX/21.5X10.4X16.Xe2X'],
 walk4:[-42,-30,'41.2X/36.X.3X2d3X/29.2X.4XdX8d3X4.X5.X/11.2X13.3X2dX4dc11dcX2.XdX3.XdX/10.Xcd3X9.X7db2db5d2c4dX3.XadX2.XdX/11.Xa3d10X8da2dad8cd3X2.XcdX.XfdX/12.X10de6d2cdcX2cX10c3d3Xbcd2XfedX/12.X4c5de6d5cd2cd11c4dec2bdXfebX/11.X2d7ce8d5cd2cd7c7de4aebeadX/10.X3d7be4d9cd2cd6c6dc2de2a2e4aX/8.2X3dc5b2aed7ce4bc2bc2b3c4d3cdced2e2d4ed2X/7.X4dc2b6ae5c3bde4bc2bc4b3d4cbde5d5c2dX/6.X4dc2b6aXda7bae11b2d3c3babe3d5c3X2d6X/4.2X3d2c2b4a4Xad5b3ae3a2ba5bad2c4b2aed4c3bXEiXc6dX/3.X2d3c2b4a2X4.Xc8ae7ab2abec4b3abed3c10b4c2X/.2Xd3c2b5aX6.Xac7ae10aec4b4ae2dc4b5a7h2X/X2d2c2b5a2X8.Xcb6ae10abecb5a2ecd4b5a2h7gX/X2acb5a2X10.Xa5baea4ea2X4ae7a2e2c3b7ag2a2e3X/.2Xb3a3X12.2X3b3aXef4ef5Xe5aba2e3b5a6eWmWXW/2.X2a2X13.2X2db5a2X6eX3.Xaea2c2ba2e7ae5hW2hWhX/3.2X13.2X2d3c5aX.X5eX3.Xbae4ba4e4aeh9gX/17.X2d2c3b5aX.X4eX4.X2aXa3ba5e5X7g2X/16.X2d4b5a2X.X2f2eX6.2X.X9eX4.7X/16.X2dc3a5X3.X2feX10.X5h4eX/16.X3c3X8.X2feX10.X4h2g3eX/16.Xa3e2X8.Xef2eX9.Xh5g3eX/17.X5hX8.Xe3f2X7.Xh4gXe2f2X/17.X4h2gX7.X4fefX7.6X3fefX/17.Xh5gX7.Xf5eX12.Xf4eX/17.Xh4gX9.X4eX13.Xf3eX/18.2Xe2X11.4X15.4X'],
 walk5:[-42,-30,'41.2X/36.X.3X2d3X/29.2X.4XdX8d3X4.X5.X/11.2X13.3X2dX4dc11dcX2.XdX3.XdX/10.Xcd3X9.X7db2db5d2c4dX3.XadX2.XdX/11.Xa3d10X8da2dad8cd3X2.XcdX.XfdX/12.X10de6d2cdcX2cX10c3d3Xbcd2XfedX/12.X4c5de6d5cd2cd11c4dec2bdXfebX/11.X2d7ce8d5cd2cd7c7de4aebeadX/10.X3d7be4d9cd2cd6c6dc2de2a2e4aX/8.2X3dc5b2aed7ce4bc2bc2b3c4d3cdced2e2d4ed2X/7.X4dc2b6ae5c3bde4bc2bc4b3d4cbde5d5c2dX/6.X4dc2b6aXda7bae11b2d3c3babe3d5c3X2d6X/4.2X3d2c2b4a4Xad5b3ae3a2ba5bad2c4b2aed4c3bXEiXc6dX/3.X2d3c2b4a2X4.Xd8ae7ab2abec4b3abed3c10b4c2X/.2Xd3c2b5aX6.Xac6abe10aed4b4ae2dc4b5a7h2X/X2d2c2b5a2X8.Xcb4a2be10aeacb5a2ecd4b5a2h7gX/X2acb5a2X9.Xd7bad4ea2X4ae6aeae2c3b7ag2a2e3X/.2Xb3a3X10.X3d2b6a5eX.4Xec5aeae3b5a6eWmWXW/2.X2a2X13.X2dc8a5eX4.Xed3c2aeae7ae5hW2hWhX/3.2X15.X3c8a5eX4.Xed3c2a5e4aeh9gX/20.Xac4e4a5eX5.Xec4b6e6X7g2X/21.Xe4h3Xef3eX7.Xa4b2X4eX5.7X/21.X4h2gX3fe2X9.X4bdX4eX/21.Xh5g2X3fX10.X2a3bXf3eX/21.Xh4gX.Xefe2X10.X2ab6eX/22.2Xe2X3.Xe3fX10.Xae4h2eX/24.X5.X4feX10.X5hgefX/30.Xf4eX10.Xh5g2eX/31.X4eX11.X5geX/32.4X13.3Xe2X'],
 crouch:[-41,-27,'37.X2.X/11.X20.X2.2Xd2XdX/10.Xc3X12.X2.2Xd2XdX2dX2dX/7.5X3d2X9.Xd2X13dX/5.2X5dc4d4X5.X11dc2dc2d2X3.X5.X/4.X8d3c5d6X6dc2dcd2cd2c3dX.XdX3.XdX/3.Xd13c5de4dc2d13cdac2XadX2.XdX/2.Xd2c10b6ce6d16c5XcdX.X2dX/.Xd2cb3a12be8d15c4de2cd2XfbX/Xdc2b12a3bae5d2cb16c3dec2bdXfedX/Xa2b2a4X11aed7cecb7cb2c2dc3de3abefeaX/.X2a2X4.5X6aX5c3be5b2cbcb6d3ce3ae3acX/2.2X11.6Xdc7bde8b4d2c2d2cea2ed4edX/20.X2a5b3ae8b3d4cbcede4dc4dX/21.Xb8adea5b3d2c3bade4d4c3Xd4X/21.Xab6abce3a3b2d2c4b2ae2d4cbcXEiX4d3X/22.Xab4a3be5aba2c3b3abed3c8b4c2d2X/23.Xa7bde4abe4b4ae2d2c4ba9bh2X/22.3X6b2a2e3aec3b4a2e2dc3b5a8hgX/21.X3d8ad3e2ae7a2e2c3b7a5ga2X/20.X4dc8a6e5abeaec3b5a5eWeWXW/20.X4cb7a3e3Xae2ba2beae2ab4a2ehn5m2X/20.Xabc5e3ae3X2.Xbe2a3bde2X5ae6hW2hWhX/21.Xae5h3e2f2X2.XbaX5ae2h2e2a2e10gX/22.X5hgXe3fefX.XaX.X3ae5heX4e7gX/22.Xh6gXf4eX2.X3.X2aeh6gXef4e4X/23.X5g2Xf3eX8.3Xe5gX.Xf3eX/24.5X2.4X12.6X3.4X'],
 coil:[-39,-29,'34.X/6.3X23.2XdX/.5X3d2X20.XcXadX/X10d2X18.2XdX2dX/X2a2d4c4dX15.2XdX2dc2dX4.X5.X/.2Xac3b2c4d2X11.2X7dc2dX2.XdX3.XdX/3.Xb2a2b3c4d2X6.3XdX5dcd2c2dX.XadX2.X2dX/3.X4a3b4c3dX4.XcdX5dcd5c2d2Xecd3XcfX/2.Xd2a2X2a3b4c2d2X3.X5d10c3debc2dXcfdX/.Xca2X2.X2a4b4c2dX2.X3dcd11c2dea3bebfedX/2.2X5.X3a4b3c2d2X2dcd9cb4c2de3ae4a2X/10.X5a3b2ce5d8cbc2b5ce2a6e2d2X/11.X6a3be6d8cbcb2d3c3e4d2c4d6X/12.2X6ae6dcd2cb2cbcb6de5d4c4X6dX/14.3X3ae3d5ce6b4d2cde3d4c2bXEi7c2X/17.3Xed5c2bde5b3d4ce2d4c11b2h2X/19.Xd4c4bde4b3d2c3bed3c4b2aba6h2gX/19.X2a6b2adea2b2d2c4bed2c4b5ah3ga3X/20.Xd4b4ace2aba2c3b2aec5b6a2eWeW.W/20.X8a2bdeabe4b3aec4b4a3e5m/20.2Xc6a2bcd2ed3b4aeab6ae2h5m2X/19.X2dc2b3a5b2e7aeae6ae2hg3hW2hWX/18.X4db9ad2ec5ae2ae4aXh10gX/18.X4cb10a2e3babe3a5e3X8gX/18.Xa2bc5e5aeXec4b3eX4e2f10X/19.Xabe5he3ae2Xeababe5hX4e2f2X/20.Xe5hg4ef2eaX2ae5hg2X2e3fefX/21.Xh6gef4eX.Xaeh6g2Xef4eX/22.X5g2Xf3eX3.2Xe5gX2.Xf3eX/23.5X2.4X6.6X4.4X'],
 leap:[-41,-35,'51.X/50.Xc2X/38.8X2.4Xcd2X2.3X/37.Xc7d2Xc3dea2d2X3d4X/36.3X7d3X4deacde7dX/35.X10dX7deabde2dc4dX/33.3X4d6c4d4c2eabe4c3Xd4X/30.3X7d7c3d4cedeae2cbcXEiX4d3X/29.Xc4dbd9c6d2cedcec8b4c2d2X/28.3Xdb2dba8c4d2c2de2d2c4ba9bh2X/27.X5da2cX8c3d4cbe2dc3b5a8hgX/7.3X.X13.3X4dcX2cX6cb3d2c3bae2c3b7a5ga2X/5.2X3dXd3X9.X7dcd2c2d6b2d2c4baec3b5a5eWeWXW/3.2X10d6X3.X4d5cd2cd6ba2c3b3ae2ab4a2eh7m/.2X2d6cdc8d4X4d5cd2bd11b4ade5ae4h5m2X/X2d3c4b6c7de6d5c2bc10b4ac2d2e2aehgh3g6hX/X3a2b2a5b9ce8d2c6b4abe6a2b2c2d2e2Xe5gW2gWgX/.3X6a12be5d2cbc4b2ac4abae4a5b2c2dX.2X8gX/2.Xd2a3X3aba6b2aed7ce4b2ab6ae7a4b2cd2X.X7eX/.Xca2X3.2X11ae5c3be3b3ab7a2e9a2bc2dX.2Xf3eX/2.2X7.2X8aXdc7bde2b4ab4X2a3X3e2X4a2bc2dX2.4X/13.2X2a5Xda5b3ae4a2XaX2.XaX2.Xa2X2.4Xa2b2ce4X/15.2X4.X2d12aX.XadX2.X4.X8.X2abe5hX/21.Xd2c6a2e3adXdbadX16.Xae5h2gX/21.Xd2cb4a3e4aXb3aX17.2Xh6gX/21.Xdc3b3a2eca3Xca3X20.X5gX/16.5X2d3b3a3e2X3.2X24.5X/14.2X7d2b3a3eX/12.2X2d7cb4a2eX/8.4Xed10b3a2eX/7.X5heb11a3eX/6.X5hgeaX6e3a4X/6.Xh6g6e5X/7.X5gefefe2X/8.4X5eX/11.Xf3eX'],
 bite:[-41,-30,'11.X26.X2.3X/10.Xc3X20.3Xd2X3d2X/7.5X3d2X15.3XcdX8d2X/5.2X5dc4d2X10.3X3dXc11dX.X/4.X8d3c3d2X5.3X4dc2db2dc2d3c3d2Xc3X/3.Xd13c3d2X2.X7db2dbcd8c3decde6X/2.Xd2c10b4c3d3X7dcacda11c2dea2d2e3d4X/.Xd2cb3a10b3cde6d4cX2cX11c3deacde7dX/Xdc2b12a5be6d5cd2cd9c2d4ceabde2dc4dX/Xa2b2a4X9a2be8d5cd2cd6c6d2c2eabe4c3Xd4X/.X2a2X4.5X6ae5d2cb5cdbcd2cb2c4d2c2dcedeae2cbcXEiX4d3X/2.2X11.5Xaed7ce4bc2bc5b3d4c2bedcec8b4c2d2X/20.2X5c3be5bc2bc3b3d2c3bae2d2c4ba9bh2X/20.Xdc7bde11b2d2c4bae2dc3b5a8hgX/20.X2a5b3ae3a2b2a4ba2c3b3ae2c3b7a5ga2X/21.Xd13ab5abe4b4aec3b5ae7XeX/21.X2c6ae11abe3b4a2e2ab4a2e8hX/21.Xd2c5ae11aec7aeae5aeh9gX/21.Xac4b2ae2ae2X2a3X2aec4acaea3e2a2X7g3X/22.X4b2a5eX.2X3.2Xeabca3ceae2f2eX.7X/20.2Xd3b3a5eX7.Xaea2b3c4e3fX/18.2X2d2cb4a5eX7.XbaXa3bcdX2e4fX/16.2X2d3cb5a5eX7.Xa2Xa5b2X2e3fX/15.X2dc4b5a6eX8.X2.X2a3bX.X4eX/15.X2d2b7a4e3X13.X2a2bdX.X3efX/15.X4e3X5e3X16.X2ab2e3X4eX/14.X5hX.X2fe2X20.Xae5h2e2f2X/13.X5hg2X3fefX21.X5hgX3fefX/13.Xh6gXf4eX21.Xh6g5eX/14.X5g2Xf3eX23.X5gXf3eX/15.5X2.4X25.5X.4X'],
 heel:[-41,-29,'11.X/7.4Xd3X/5.2X8d2X25.X/4.X7dc4d2X11.X3.X2.X2.2XdX/2.2Xd11c3d2X6.3Xd3Xd2Xd2XdX2d2X/.X2d2c5bcb5c3d2X3.X19dX/Xd3cb2a8b4c3d4X6db2dc6dc3dX/X2a2b6a2ba5b3cde7dc2dacbdc2dcd2c3dX/.2X3a3X8a5be6d5cX2ca9cdcX/.Xca2X3.3X7a2be8d4cd2cX10cX/2.2X8.3X6ae5d2cb5cdcd10cd3X/15.5Xaed7cecb2cd2cd10ce2d3X/20.2X5c3be4bcbcd6cb2dec2e3dX/20.Xdc7bde4bcb2cb2cb5decde3dX/20.Xda5b3ae4bc2bc3b4d2cdead3ec3X/20.Xad12a4bc3b3d4cbea2d2eced3X/21.X2c6ae5a6b3d2c3badeacd2ece3dX/21.X2cb5ae6aba3b2d2c4b2a2eabede2c3dX/21.Xdc3b2a2e9a2ba2c3b3abedeae4c3Xd2X/20.2Xd3b3a5e2X5abe4b4abedce2c3bXEiX2d4X/17.3X3d2b3a6eX.2X3abe3b4a2e2d3c8b2c4dX/15.2X3d3c2b3a5eX4.2Xaec7a2e2dc4b3a6b3c2X/14.X2d4c3b4a5eX6.2Xec4a2c2edc4b5a8h2X/14.Xc5b6a6eX7.Xea2ba3b2ec3b7ah8gX/12.2X3e9a3e4X8.Xbeaba3bdXc2b5a9e3X/11.X5h3X4e5X12.XbaX4ab2e2ab4ae2h4mWmW.W/10.X5hg2X3fefX16.XaX.X3ae2he4a2e3hn5m/10.Xh6gXf4eX17.X3.2Xaeh2g2eaeXhgh2g4h2X/11.X5g2Xf3eX24.2Xe4geX.X6gW2gWX/12.5X2.4X27.6X3.2X7gX'],
 run0:[-43,-26,'43.5X/12.X24.6X5d2X/11.Xc3X18.3X13dX2.X/12.X3d2X11.5X4db11d3Xc3X/8.5X5d4X5.2X10da4d5c4decde6X/6.2X6d3c5d5X11dcX11c3dea2d2e3d4X/4.2X8d5c5de10d4cd10c5deacde7dX/2.2X2d8c3b6ce6d10cd7c6d2ceabde2dc4dX/.X2d3c15be8d9cd6c4d2c2dc2eabe4c3Xd4X/Xdb2c2b7ab3a3bae5d2cb8cbc3b3c3d4cbcedeae2cbcXEiX4d3X/X3ab17aed7ce9bc2bcb3d2c3badedcec8b4c2d2X/.3X3a8X7aX5c3be14b2d2c4bae2d2c4ba9bh2X/2.Xca2X8.7Xdc7bde13ba2c3b3ae2dc3b5a8hgX/3.2X16.Xda5b3ae4ab3ab3a6b4ae2c3b7a5ga2X/21.Xdc21a5b4acec3b5a5eWeWXW/20.X2dcb6ae13a2b6a2be2ab4a2ehn5m2X/20.X2d3b4a3e4aX14a4be5ae6hW2hWhX/7.5X2.7Xdc2b4a3eca3Xca7X2ae6a2b2e2a2e10g2X/6.X5h2X8dcb4a4e2X3.2X6.X3aeX8a2e2ceX7g2efX/5.X5hged8c2b3a3e2X13.Xba3X3e2X5a2bcdeX8eX/5.Xh6ge9b3a3eX15.XaX2.Xa2X2.4X3a2be5h3eX/6.X5ge12a3eX17.X4.X8.2X2ae5h2g2X/7.2XeX8e2X3a4X34.2Xeh6gX/9.2Xf4e3X2.3X40.2X5gX/11.5X50.5X'],
 run1:[-42,-25,'12.X26.9X/11.Xc3X18.5X9dX/12.X3d2X10.6X14dcX/8.5X5d4X5.X9db10d4X/6.2X6d3c5d5X11dad8c2dec6X/4.2X8d5c5de10d3cX10c2decd2e2d3X/2.2X2d8c3b6ce6d8cd9c4dea2d2e3d4X/.X2d3c15be8d8cd6c7deacde7dX/Xdb2c2b7ab3a3bae5d2cb8cd5c4d2c2dceabde2dc4dX/X3ab17aed7ce3bc3bc2b3c3d4cbc2eabe4c3Xd4X/.3X3a8X7aX5c3be8bc3b3d2c3badedeae2cbcXEiX4d3X/2.Xca2X8.7Xdc7bde11b2d2c4b2aedcec8b4c2d2X/3.2X16.X2a5b3ae3a2b2a4ba2c3b3ae2d2c4ba9bh2X/22.Xd19a6b4ae2dc3b5a8hgX/22.X2c6ae11a5b4ade2c3b7a5ga2X/19.4Xdcb5ae11abe6a2cec3b5a5eWeWXW/13.6X5d5b2ae2a3X2a3X3ae4a3ce2ab4a2ehn5m2X/12.X5he5c3b3a3eX3.2X3.2Xaeabab3cde5ae6hW2hWhX/11.X5hge7b4a3eX9.X2aea6b3e2aeX10gX/11.Xh6ge10a2eX10.Xba2X2a4bX4e2f2X7gX/12.X5g4e7a3eX10.XaX2.X2a2b2e2X4eX.7X/13.4X5e4X2a4X12.X4.X2ae5h2e2f2X/16.Xf3eX4.2X22.Xe5hge3fefX/17.4X30.Xh6g5eX/52.X5gXf3eX/53.5X.4X'],
 run2:[-40,-26,'12.X23.8X/11.Xc3X16.4X8dX/12.X3d2X10.4X13dX.X/8.5X5d4X5.X17d2Xc3X/6.2X6d3c5d5X10d8c2decde6X/4.2X8d5c5de8d13c2dea2d2e3d4X/2.2X2d8c3b6ce6d14c5deacde7dX/.X2d3c15be8d11c6d2ceabde2dc4dX/Xdb2c2b7ab3a3bae5d2cb4cb5c4d2c2dc2eabe4c3Xd4X/X3ab17aed7ce6b3c3d4cbcedeae2cbcXEiX4d3X/.3X3a8X7aX5c3bde5bcb3d2c3badedcec8b4c2d2X/2.Xca2X8.7Xdc7b2de2ba3b2d2c4bae2d2c4ba9bh2X/3.2X16.X2a5b3a2de2ababa2c3b3ae2dc3b5a8hgX/22.Xb8acde4abe4b4ae2c3b7a5ga2X/22.X8a3cde3aed3b4a2ec3b5a5eWeWXW/23.X6a3cbcd2eaed7a2e2ab4a2ehn5m2X/24.2X4a2bc2bcdeaedc5ae2ae5ae6hW2hWhX/26.2X2a7bd2edc2b3ae2a3X2a2X10gX/28.2Xab5eae2d2b3ae2aeX2.2X2.2X7gX/30.Xe5hed2cb3ae2aeX9.7X/29.Xe5hge2c2b2aea3eX/29.Xeh6g4ea5eX/29.Xbe5ge4h5eX/29.X2a5e4hg5eX/30.3Xa2eh6g3eX/33.3Xe5g4X/36.6X'],
 run3:[-41,-26,'38.8X3.X/36.2X7dcX.Xc2X/12.X20.3X9d5Xcd7X/11.Xc3X14.3X17dea2d2e3d4X/12.X3d2X9.3X9d7c5deacde7dX/8.5X5d4X4.X10d9c6deabde2dc4dX/6.2X6d3c5d4X8d10c6d2c2eabe4c3Xd4X/4.2X8d5c5de6d12c4d2c2dcedeae2cbcXEiX4d3X/2.2X2d8c3b6ce6d13c3d4cbcedcec8b4c2d2X/.X2d3c15be8d4cb5cb3d2c3bae2d2c4ba9bh2X/Xdb2c2b7ab3a3bae5d2cb4cbc5b2d2c4bae2dc3b5a8hgX/X3ab17aed7ce10ba2c3b3ae2c3b7a5ga2X/.3X3a8X7aX5c3be4ba10b4aec3b5a5eWeWXW/2.Xca2X8.7Xdc7bde3ba9b4ace2ab4a2ehn5m2X/3.2X16.X2a5b3ae8abe6a2bce5ae6hW2hWhX/22.Xb8ade3ae3abae4a4bc2e2a2e10gX/22.Xac6abce3ae5ae8ab2ceX4e7gX/23.Xac4a3bde2aeb5a2e7ab2cde3f2e5X/24.X9b3ecae2X2a3X3e3Xb3eX5eX/23.Xd2b7ad5e2XaX2.Xa2X2.Xe5h3eX/22.X3db8a5eX.X4.X4.X5hg3X/22.Xcd5e4a4e2X12.Xh6gX/22.Xae5he2ae2f2X15.X5gX/23.X5hgX2e3fefX15.5X/23.Xh6gXef4eX/24.X5gX.Xf3eX/25.5X3.4X'],
 reel:[-39,-40,'60.X/49.4X3.4XdX/46.3X4d3X4db2X/45.X11d2cbh2X/40.5X6d2cXd2cb3hX/38.2X4de5dc2Xbcb3hgX/37.X2c2a2bded4c4b2hgae.W/36.X.3Xe3ace3c3b2ahga2W/34.2XdX2.2X4e3c3b4a2e3m2X/32.2X4d2X2dce4c3b3a2e3mXhWhX/31.X11debc5b2aeh3mhWhgX/30.X6dc5dea5b3ae4h4gX/29.X5d4c5de4b3ae8gX/27.2X4d5c4d2ce7ae6g2X/26.X5d6c3d4ce5a8X/25.2X4d6c3d2c3be5a4X/24.X5d7c2d2c4ba5e4fX/23.X4d6cbcba2c3b3ae2ae6fX/22.X5d5c9b4ad5e4fX/21.X4d5c10b4ac3d4e3fX/20.X4d5c7be6a2b2c2d7eX/20.X6d3c4b2abae4a5b3d2X2e2f2X/19.X8d4b6ae8ab3cd2X3fefX/10.X7.2X5d2c4b8a2e7ab3c2Xf4eX/9.Xc3X2.2Xded7ce2b8a3X3e3Xab2e2X4eX/10.Xc2d2X3de5c3beab4a2XaX2.Xa2X3.Xe5h3X/11.X6dedc7bde2ba2X.2X4.X5.X5hgX/11.X3c2dce2a5b3ae2aeX.XdX10.Xh6gX/10.X2d4c2beb8a2eade2XcdX10.X5gX/9.X3d5baeac6abde2adXd2bdX10.5X/8.X3dc4b3aXab4a2bae3aeb3aX/7.X3dc2b5aX.X8b4eca3X/5.2X3dc2b5aX.2X6b2a6eX/4.X3d2c2b4a2X.X2dc7ad5eX/2.2Xd3c2b4a2X2.X3dc8a5eX/.X2d2c2b5aX4.Xd5e5a4e2X/Xd3cb5a2X5.Xe5he3ae2f2X/X2a2b4a2X7.X5hg2X2e3fefX/.2X3a3X9.Xh6g2Xef4eX/.Xca2X13.X5gX2.Xf3eX/2.2X16.5X4.4X'],
 daze:[-41,-19,'38.7X/33.5X7dX/28.5X12d3X.X/25.3X20dXc2X/24.X14d7c3decd3X/23.Xd2e7d11c5dead2eX/11.X10.X6d14c8dea2d5X/10.Xc3X5.2X8d12c4d2c2dcdebcde3d3X/11.Xc2d5Xde5d2cb2e10c3d4cb2cea2be6dX/12.X8ded7c2de6bcb3d2c3badc2e2aed2c4dX/9.3Xd3c4ded5c3b3de7b2d2c4b2abedeae7cdX/7.2X5d6ceac7bd2cde6ba2c3b3a2bedce2c2bcX3cd2X/5.2X6dc6baea5b3a3cdeb3abe4b4a2e2d3c5b2X2c2d4X/3.2X5d3c5b3ae9a4bde3aec3b4acde2dc4b2a5b2c4dX/.2X2d5c5b6a2X7a5eae3abe6a2bcedc4b7a4b2c2X/X2d3c4b9a2X2.2X4ae5h2e4ae6a3bec3b7a8h2X/X3a2b11a2X5.X3ae5hgeca3ea2e6ae2c2b5a2eah8gX/.3X7a6X7.Xb2aeh6g5e3aeXe4ae7ae2h4e2W4X/2.Xd2a5X13.X4ae5g2ef3eba3Xa2e3Xe4a2e3hn2mWm2XW/.Xca2X19.6Xe9XaX2.Xa2X3.5Xe7g3hWX'],
 rise:[-42,-27,'11.X/10.Xc3X/11.Xc2d6X/12.X8d5X4.17X/12.Xd2c9de4X17dX/11.X2d9c2e2d2e18dcX/10.X3d8be6de17d2X/9.X3dc6bae8de16c2d2X/8.X3dc2b6ae9d16ceded5X/7.X3dc3b5ae7d2cbe13ce2d2ead2e2dX/5.2X3dc2b4a4Xacd7ce2b10c6dea2d2ec3X/4.X3d2c2b4aX4.Xb5c3be8b3c4d2c2deacd2eced3X/2.2Xd3c2b4a2X5.Xac7bd8b2ce3d4cb2eabd2ece3dX/.X2d2c2b5aX8.Xa5b3ab2a7b3d2c3bad2eabede2c3dX/Xd3cb5a2X10.X14a4b2d2c4b2aedeae7cdX/X2a2b4a2X12.X7ade8aba2c3b3abedce3c2bXcXcd3X/.2X3a3X14.2X7ae8abe4b4ae2d3c5bXb2c3d3X/.Xca2X15.2X2d7aea2e5abe3b5ae2dc5b2a4b3c3dX/2.2X16.X2d2cb5a7eX3ae8aedc4b5a4h4b2X/20.X2d3b4aef4e2X.3Xed4ae2aec3b7ah4g3h2X/19.Xcd2c2a4X2f3eX5.Xedcbae3aec2b6a2ea7gX/20.Xd2c2X3.X3f2X6.Xedcbae3aX7a2ehm3eWeWXW/20.Xc3e2X2.X2feX7.Xea5eaX.X4a2e2hg3hW2hWX/20.Xe5hX.X2e2f2X5.XaX5hX3.3X2eh9gX/20.X5hgX2.X3fefX5.X5hgX6.Xf2e7gX/20.Xh6gX.Xf4eX5.Xh6gX5.Xf4e5X/21.X5gX2.Xf3eX7.X5gX6.Xf3eX/22.5X4.4X9.5X8.4X'],
 howl0:[-42,-31,'38.2X/36.2X2d4X/34.2X8d7X5.3X/31.X.XdX8d2e5d5X3d3X4.3X/11.X18.Xd2X5d2c2de2c7e9d4X3dX/10.Xc3X13.3X4dbd7c2e2c4de4d2c2X5d2cb2X/11.Xc2d6X5.2X4db2dad9c2e2a2be3d2cXEiX4cb2h2X/12.X8d5X6dcadca9c2d2e2ace3c7b4hgX/12.Xd2c9d2e5dcX2cX7c5d4ecec5ba3h2g2X/11.X2d9c2e2d2e4cd2cd6c4d2cea2cec3b4ah2g2e2W/10.X3d8be7d4cd2cd3c2b3d4ce3c3b5a3eWhWX/9.X3dc6bae9d3cd2bd4b3d2c3be6b3a2e2mW2hgX/8.X3dc2b6ae6d2cb2cbc2bc4b2d2c4bec4b3ae3h4gX/7.X3dc3b5ae3d7ce6bc3ba2c3b2ae3ab3aeh6gX/5.2X3dc2b4a4Xa6c3be4ba10b4ae6ae5g2X/4.X3d2c2b4aX4.Xbc7bd4ba9b4a2e5a7X/2.2Xd3c2b4a2X5.X2a5b3ab2aba2b2abe6abd3eXaX/.X2d2c2b5aX8.X18abed4ab2ae3fX/Xd3cb5a2X10.Xb6ae5aX4ae2dcab2aece2fX/X2a2b4a2X12.Xab5ade4ae4aedc3b2a3e3fX/.2X3a3X14.2X7aea3eca3Xedc2b2a5e3fX/.Xca2X15.2X2d7a6eX2.Xedcb3a3X3e2fX/2.2X16.X2d2cb5aef5eX3.Xdcb2aX3.X2e3fX/20.X2d3b4aef4e2X4.Xdcb2aX4.X2e2fX/19.Xcd2c2a4X2f3eX6.XdcbaX5.X3e2fX/20.Xd2c2X3.X3f2X7.XdcbaX6.X3efX/20.Xc3e2X2.X2feX8.Xa3e2X5.X4eX/20.Xe5hX.X2e2f2X7.X5hX5.X2e2f2X/20.X5hgX2.X3fefX5.X5hgX6.X3fefX/20.Xh6gX.Xf4eX5.Xh6gX5.Xf4eX/21.X5gX2.Xf3eX7.X5gX6.Xf3eX/22.5X4.4X9.5X8.4X'],
 howl1:[-40,-40,'56.3X/55.Xd3X/55.Xd2XhX/54.X2d2haX/52.2X2dchgX/49.3X3dc2haXWX/41.X3.X2.X6dbhgeWXhX/34.X5.Xd3Xd2X5d2c2haemXWX/33.Xd3X2.Xa4de5dXc2hgW2m2hgX/32.2X4d4Xa2de4d2Xcbage2m2h2gX/29.3Xc8d2Xde4d4cb2ae2mW2gX/28.Xcd2X2dc6d2ce3d5cbae2mh2gX/27.3X5d4c3dX4e4c3bae2h3gX/26.Xc4dcd7c2e3dce2c4bae4gX/25.3X3dcbd5c2edc3ae7bae3gX/24.Xc5dca5ce2ca4e6b3aeg2X/23.3X3d4ca3cec3e3de3a2b4a2X/22.X2e4d4cX3cbec4d2ce8aX/21.2X2d2e6cd3c3b3d4c2e6aX/20.X6de4c2bd4b3d2c3bade3a2X/10.X8.X8de3c2b2c3b2d2c4b3aeaX/9.Xc3X3.3X9dc4bc4ba2c3b6aX/10.Xc2d3Xde7d2cbe5bc8b6aX/11.X6deacd7ce3b2a8b4adeaX/11.X3c3dceb5c3be3b3a4b6a2c2efX/10.X2d5cbeac7bd3b3a3bae4ac2bde2fX/9.X3d5b2aea5b3ab9ae2da2cb2ae3fX/8.X3dc4b4aX12ae2X3ae2dc2b2a2e3fX/7.X3dc2b5a3X7ade3aded3aedc3b2a3e3fX/5.2X3dc2b5aX2.2X7ae4aeb3aXdc2b2aX4e3fX/4.X3d2c2b4a2X.2X2d7aea3eca4Xdcb3a3X3e2fX/2.2Xd3c2b4a2X2.X2d2cb5a7eX3.Xdcb2aX3.X2e3fX/.X2d2c2b5aX4.X2d3b4aef4e2X4.Xdcb2aX4.X2e2fX/Xd3cb5a2X4.Xcd2c2a4X2f3eX6.XdcbaX5.X3e2fX/X2a2b4a2X7.Xd2c2X3.X3f2X7.XdcbaX6.X3efX/.2X3a3X9.Xc3e2X2.X2feX8.Xa3e2X5.X4eX/.Xca2X12.Xe5hX.X2e2f2X7.X5hX5.X2e2f2X/2.2X14.X5hgX2.X3fefX5.X5hgX6.X3fefX/18.Xh6gX.Xf4eX5.Xh6gX5.Xf4eX/19.X5gX2.Xf3eX7.X5gX6.Xf3eX/20.5X4.4X9.5X8.4X'],
 fall:[-38,-27,'52.3X/38.3X4.7X3d3X2.5X/35.3X3d4Xede2ce7d2X4d2X/33.2X5de2c3d4e3d3c4d3cb3X/31.2X8d2e3a2de4dc3X4cb3hgX/28.3X8d3cd3e2ade3c6b4hg2X/26.2X8d6c2dc3eace2c4b3h2geXW/24.2X8d6c5deac2ec3b4a2gaemWX/22.2X8d7c4d2cde4c3b4a3eWmXhX/21.X7d10c3d4ce6b3a2e3mX2hWX/21.X5d11c3d2c3bec4b3ae2hm2hWh2gX/20.X6d6cb3cb2d2c4be3a2b3ae3h5gX/19.X8d3c3bc3ba2c3b3ae6ae7g2X/18.2X5d2cb2c13b4ae5a4X3g2X/10.X6.Xded7ce5ba7b4ad4e2a2X2.3X/9.Xc3X.2X2de5c3bde2b3a4b6ac2d2ef2e2fX/10.Xc2dX3dedc7b2deb3a3bec4a4cd3e4f2X/11.X6de2a5b3a2de7ae2ba3b3c5e4fX/10.2X3cd2cbeb8acdea3e3ae3a5bcd6e3f3X/8.2X3d4cbae8a3cdeded4a2X5a2bc2dX5efe2f2X/7.X5d4b3aX6a3b2cd2eb3aX2.Xe5abc2d2X4e3fefX/5.2X4d2c4b2aX.2X4a6bdea3eX3.3X4ab2c2d2X7eX/3.2X4d2c3b4aX4.2X2a5bca6e5XfeX3a2bce5h3eX/.2X2d4c3b6aX6.2X4a2b2X5he2fe3f2eX3ae5hg3X/X2d3c3b7a2X8.X6ae5hg4ef4e3Xaeh6gX/X3a2b7a3X11.X5aeh6g3ef3eX3.2Xe5gX/.3X6a3X14.X6ae5g8X6.6X/2.Xd2a4X18.8Xe3X'],
 dead:[-41,-17,'44.2X/39.5X2dX/32.7X7dX/28.4X14d5X/25.3X17dc2decd2X2.X/24.X15d7c2deade2XdX/23.X9d12c5dea2d2e5X/11.X10.X6d15c6dce2a2d2eced3X/10.Xc3X6.X8de12c4d3cdc2eacd2ece3dX/11.Xc2d7X5d2cbd2ecb8c3d4cbdc2eabede2c3d2X/10.3X8ded7c3d3e4bcb2d3c3babcedeae7cde2X/6.4X3d3c5de5c3b2c4d2e4bad2c4b2a2e2de2c3bXcXc2de3X/3.3X8d7cec7bd3c4d3e2bcb5eade2d3c5bX2b2c4dX/.2X8d3c7bea5b3a3b4c3d2ebe5hece2d2c3b3a6b3c2X/X4d6c8b3ae8a8b2cd2e5hgebedc4b5a8h2X/X2a2c10b7aX16a4beh6g2ec4b6ah8gX/.2Xab15a2X.X19a2e5geaec2b5a6eW2e3X/3.X13a3X4.2X3a2X2e3X2e4X9e2X2ab4ae2h6mW.W']
}
const wolfCoats=[
 {a:'#5a6788',b:'#93a3c4',c:'#cfdaec',d:'#f7fbff',e:'#46506e',f:'#74829f',g:'#b9c5da',h:'#ffffff',m:'#4b1029',n:'#8f1a30',E:'#3fb4f0',i:'#c8f2ff',W:'#fffbe8',X:'#0b0d1b'},
 {a:'#161827',b:'#2a2e44',c:'#454c69',d:'#6d789a',e:'#10121f',f:'#212539',g:'#343950',h:'#565e7e',m:'#4b1029',n:'#8f1a30',E:'#ffb03a',i:'#fff0b0',W:'#fffbe8',X:'#0b0d1b'}
]
function paintWolf([ox,oy,data],palette,flip){
 const rows=data.split('/').map(r=>r.replace(/(\d+)(.)/g,(_,n,ch)=>ch.repeat(+n))),w=Math.max(...rows.map(r=>r.length)),h=rows.length
 const img=document.createElement('canvas');img.width=w;img.height=h
 const g=img.getContext('2d');let eye=[ox+w-10,oy+8]
 rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){
  if(r[i]==='.')continue
  if(r[i]==='E')eye=[ox+i,oy+j]
  g.fillStyle=typeof palette==='string'?palette:palette[r[i]];g.fillRect(flip?w-1-i:i,j,1,1)
 }})
 return {img,x:flip?-(ox+w-1):ox,y:oy,front:ox+w-1,eye:[flip?-eye[0]:eye[0],eye[1]],flip}
}
function wolfSheet(palette){
 const sheet=flip=>Object.fromEntries(Object.entries(wolfFrames).map(([k,f])=>[k,paintWolf(f,palette,flip)]))
 return {left:sheet(true),right:sheet(false)}
}
const wolfArt=wolfCoats.map(wolfSheet),wolfRage=wolfCoats.map(p=>wolfSheet({...p,E:'#ff2f45',i:'#ffd0c0'})),wolfFlash=wolfSheet(ivory)
const fadeStart=1.5,fadeTime=1.3,fadeCache={}
function fadedWolf(w,art,f){
 const level=Math.floor(f*16),key=w.coat+(art.flip?'l':'r')+level
 if(!fadeCache[key]){
  const img=document.createElement('canvas');img.width=art.img.width;img.height=art.img.height
  const g=img.getContext('2d');g.drawImage(art.img,0,0)
  for(let y=0;y<img.height;y++)for(let x=0;x<img.width;x++)if(bayer[(y&3)*4+(x&3)]<level)g.clearRect(x,y,1,1)
  fadeCache[key]=img
 }
 return fadeCache[key]
}
function drawWolf(o,w){
 const p=wolfPose(o,w,o.clock),way=p.dir<0?'left':'right',snap=v=>round(v*arenaScale)/arenaScale
 const struck=w.struck<.055,jolt=w.struck<.2?4*(1-w.struck/.2)**2:0
 const art=(struck?wolfFlash:w.rage!==undefined?wolfRage[w.coat]:wolfArt[w.coat])[way][p.frame]
 c.save();c.imageSmoothingEnabled=false
 // Echoes would swell the red outline, so only the bites leave them.
 if(p.fast&&!reduced.matches&&!wolfDanger(o,w))for(let k=3;k>0;k--){
  const q=wolfPose(o,w,o.clock-k*.022)
  if(q.dir!==p.dir)continue
  const g=wolfArt[w.coat][way][q.frame];c.globalAlpha=.3-k*.07;c.drawImage(g.img,snap(q.x+g.x),snap(floor+q.y+g.y))
 }
 c.globalAlpha=1
 let img=art.img
 if(w.fallen&&o.hp){
  const f=(w.fallen.age-fadeStart)/fadeTime
  if(f>=1){c.restore();return}
  if(f>0)img=fadedWolf(w,art,f)
 }
 c.drawImage(img,snap(p.x+jolt+art.x),snap(floor+p.y+art.y))
 c.restore()
}
function drawWolves(o,pulse){
 // Whichever is charging is painted first, so the red outline is its alone.
 const order=[...o.wolves].sort((a,b)=>(b.hp>0)-(a.hp>0)||wolfDanger(o,b)-wolfDanger(o,a)||b.side-a.side)
 let outlined=finished()
 for(const w of order){
  if(!outlined&&!wolfDanger(o,w)){if(wolvesDanger(o))dangerOutline(pulse);outlined=true}
  // The fallen lie behind the living.
  c.save();if(w.fallen&&o.hp)c.globalCompositeOperation='destination-over'
  drawWolf(o,w);c.restore()
 }
 if(!outlined&&wolvesDanger(o))dangerOutline(pulse)
}
function drawWolfShadows(o){
 for(const w of o.wolves){
  const p=wolfPose(o,w,o.clock),f=w.fallen&&o.hp?1-easeStep(w.fallen.age,fadeStart,fadeStart+fadeTime):1
  if(f>.05){c.save();c.globalAlpha=.75*f;groundShadow(p.x-p.dir,w.fallen?27:22,-p.y);c.restore()}
 }
}
function drawWolvesFront(o){
 c.save()
 for(const w of o.wolves){
  if(w.hp<=0)continue
  const p=wolfPose(o,w,o.clock),art=wolfArt[w.coat][p.dir<0?'left':'right'][p.frame],x=round(p.x+art.eye[0]),y=round(floor+p.y+art.eye[1])
  if(w.rage!==undefined&&art.eye)drawGlow(x,y,9,'#ff2f45',.5+.2*Math.sin(time*9))
  if(!finished())for(const a of o.attacks){
   if(!a.bite||a.coat!==w.coat)continue
   // The tell: its eye flashes just before the jaws arrive.
   const f=1-Math.abs(o.clock-(a.at-.2))/.11
   if(f>0){
    const big=round((a.kind==='maul'?19:14)*f),q=round(big*.42)
    drawGlow(x,y,20,'#7fe6f8',.75*Math.min(1,f*1.7))
    box(x-big,y,2*big+1,1,'#ffffff');box(x,y-big,1,2*big+1,'#ffffff')
    for(let k=1;k<=q;k++)for(const [ux,uy] of [[1,1],[1,-1],[-1,1],[-1,-1]])box(x+ux*k,y+uy*k,1,1,'#7fe6f8')
    disk(x,y,Math.max(1,round(big*.3)),sky);box(x-1,y-1,3,3,'#ffffff')
   }
   // Jaws closing in front of him.
   const s=o.clock-a.at
   if(s>-.05&&s<.1){
    const shut=Math.min(1,(s+.05)/.05),r=a.kind==='maul'?11:8,jx=player.x+12;c.globalAlpha=1-Math.max(0,s)/.1
    for(const m of [-1,1])for(let k=-r;k<=r;k++){
     const lift=(r*.9-(k*k)/r*.5)*(1-shut*.8);box(jx+k*.8,floor-14+m*lift,1,2,'#ffffff')
     if(k%4===0)box(jx+k*.8,floor-14+m*lift-m*2,1,3,'#fff7db')
    }
    c.globalAlpha=1
   }
  }
  if(o.howling&&!reduced.matches){
   const g=o.clock-.2
   for(let k=0;k<4;k++){
    const f=(g-k*.17)/.55;if(f<=0||f>=1)continue
    c.globalAlpha=(1-f)*.8;const r=6+44*f
    for(let i=-9;i<=9;i++){const an=-.95+i*.055*(1+f*.2);box(p.x+22+r*Math.cos(an),floor-39+r*Math.sin(an),f<.5?2:1,1,k%2?'#ff9a8a':'#ffffff')}
   }
   c.globalAlpha=1
  }
  if(o.felled&&p.frame==='daze')for(let i=0;i<4;i++){
   const a=(reduced.matches?0:time*4.6)+i*Math.PI/2,sx=x+4+13*Math.cos(a),sy=y-9+3*Math.sin(a),n=Math.sin(a)>0?2:1
   box(round(sx)-n,round(sy),2*n+1,1,'#ffdf7a');box(round(sx),round(sy)-n,1,2*n+1,'#ffdf7a');box(round(sx),round(sy),1,1,'#ffffff')
  }
 }
 for(const s of snowPuffs)box(s.x,s.y,s.life>.12?s.size:1,s.life>.12?s.size:1,s.color)
 c.restore()
}

// A clearing in deep snow, ringed with pines, under a full moon.
function buildPinewood(){
 const layer=document.createElement('canvas');layer.width=160;layer.height=290
 const g=layer.getContext('2d'),rand=seeded(4242);g.translate(8,120)
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(round(x),round(y),w,h)}
 const sky=['#070b1c','#0a1128','#0e1936','#142446','#1c3358','#28486f','#3a628a']
 for(let y=-120;y<100;y++)for(let x=-8;x<152;x++){
  const v=Math.max(0,Math.min(sky.length-1.01,((y+84)/176)*(sky.length-1))),n=Math.floor(v)+(v%1>(bayer[(y&3)*4+(x&3)]+.5)/16?1:0)
  rect(x,y,1,1,sky[n])
 }
 for(let i=0;i<64;i++)rect(rand()*160-8,-118+rand()*126,1,1,i%6?'#6c86b4':'#e8f2fb')
 ditherGlow(g,84,-2,58,58,'#9cc6f0',.4)
 for(let y=-19;y<=19;y++){const w=round(Math.sqrt(19.4*19.4-y*y));for(let x=-w;x<=w;x++)rect(84+x,-2+y,1,1,ditherLevel(x,y,.75-(x+y)/62,3)>.4?'#eef6fd':'#cfe2f2')}
 for(const [x,y,r] of [[77,-9,4],[90,5,5],[80,6,2.4],[93,-8,2]])for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<r*r)rect(x+i,y+j,1,1,i+j<-r*.6?'#b4cce2':'#c4d8ea')
 // Thin cloud drifting under it.
 for(const [x,y,w] of [[40,12,52],[84,-12,46],[-8,-26,40],[104,24,50]])for(let j=0;j<3;j++)for(let i=0;i<w;i++)if(ditherLevel(x+i,y+j,.8*Math.sin(Math.PI*i/w)*(1-Math.abs(j-1)/2.4),3)>.5)rect(x+i,y+j,1,1,j?'#22395f':'#4a6c98')
 // Hills, then rank on rank of trees. Each rank is darker and nearer.
 for(let x=-8;x<152;x++){const y=round(52+9*Math.sin(x*.036+.6)+4*Math.sin(x*.09+2));rect(x,y,1,70,'#2c4d76');rect(x,y,1,1,'#5f8ab4');for(let j=1;j<9;j++)if(ditherLevel(x,y+j,.8-j/10,2)>.5)rect(x,y+j,1,1,'#40668f')}
 function pine(x,base,h,col,lit,snow){
  rect(x,base-3,h>50?3:2,6,col)
  for(let y=0;y<h;y++){
   const tier=h>50?11:h>34?8:6,k=y%tier,w=.6+y*.2+k*.5,l=round(x-w),r=round(x+w)
   rect(l,base-h+y,r-l+1,1,col)
   if(y>3&&k>tier-3){rect(r-round(w*.6),base-h+y,round(w*.6),1,lit)}
   // Snow lies along the top of each tier, on the side the moon can reach.
   if(y>4&&k<2){rect(l+1+k,base-h+y,Math.max(1,round(w*(k?.5:.9))),1,snow)}
   if(k===tier-1)for(let i=l+(y%2);i<=r;i+=2)rect(i,base-h+y+1,1,1,col)
  }
  rect(x,base-h-1,1,2,snow)
 }
 for(let i=0;i<17;i++)pine(i*10-10+rand()*6,84+rand()*4,26+rand()*12,'#234468','#2c5179','#6f9cc4')
 ditherGlow(g,72,86,96,20,'#7fa8cc',.5)
 for(let i=0;i<9;i++)pine(i*19-12+rand()*8,94+rand()*3,38+rand()*14,'#16304f','#1d3b5e','#4f7ca6')
 ditherGlow(g,72,97,96,13,'#8fb6d6',.42)
 for(const [x,h] of [[-4,94],[17,60],[129,66],[149,98]])pine(x,101,h,'#0c1d35','#132a48','#5d88b0')
 // Eyes that watch from the trees.
 for(const [x,y] of [[25,92],[52,95],[118,93],[139,96]]){rect(x,y,1,1,'#ffc860');rect(x+3,y,1,1,'#ffc860')}
 // Drifts up to the edge of the clearing.
 for(let x=-8;x<152;x++){
  const y=round(100+2*Math.sin(x*.07)+1.3*Math.sin(x*.19+1));rect(x,y,1,12,'#5f86ae');rect(x,y,1,1,'#b9d4ea');if((x*5)%4)rect(x,y+1,1,1,'#84a9cb')
 }
 // Frozen earth and roots under the snow.
 rect(-8,117,160,60,'#121c33')
 for(let i=0;i<64;i++){const x=(i*43)%160-8,y=124+(i*17)%46,w=3+(i*5)%8;rect(x,y,w,2+i%3,'#1e2d4b');rect(x,y,w,1,'#33496e')}
 for(const [x,y,l,k] of [[6,121,40,.32],[70,123,34,-.12],[104,122,44,.26]])for(let i=0;i<l;i++){const t=y+4+i*k+3*Math.sin(i*.3);rect(x+i,t,1,3-round(i/l*2),'#2b2436');rect(x+i,t,1,1,'#4b3f55')}
 paintLedge(g,{top:'#a9c4dc',far:'#8fb0ce',joint:'#a9c4dc',lip:'#f4fbff',shade:'#4d6f97'},[[84,'#ffffff',.5]])
 for(let i=0;i<56;i++){const x=(i*37)%158-7,y=109+(i*5)%7;rect(x,y,2+i%5,1,i%3?'#c3d9ea':'#94b2ce')}
 // Tracks where they have been circling.
 for(let i=0;i<9;i++){const x=i*18-4+(i%2)*3,y=111+(i%3)*2;rect(x,y,2,1,'#7898b8');rect(x+3,y+1,2,1,'#7898b8')}
 // The snow hangs over the lip, with icicles.
 for(let x=-8;x<152;x++){
  const d=round(2.4+1.6*Math.sin(x*.23)+1.2*Math.sin(x*.61+2));rect(x,ledgeLip,1,d+1,'#e4f0fa');rect(x,ledgeLip+d+1,1,1,'#8fb0ce')
  if((x*11)%17===0){const n=4+(x*x)%7;for(let j=0;j<n;j++)rect(x,ledgeLip+d+1+j,j<n*.5&&x%2?2:1,1,j<n*.6?'#b9d9f2':'#7fa8d0')}
 }
 paintVignette(g)
 return layer
}
const pinewood=buildPinewood()
function snowfall(t,near){
 const phase=reduced.matches?0:t
 for(let i=0;i<(near?16:46);i++){
  const speed=near?.2+.03*(i%4):.07+.02*(i%5),f=(phase*speed+i*.6180339)%1
  const x=((i*53.7)%170+14*Math.sin(phase*.7+i)-phase*(near?17:7)*(1+i%3*.2))%170,y=-110+f*(near?290:222)
  box((x+170)%170-12,y,near&&i%3===0?2:1,near&&i%3===0?2:1,near?'#ffffff':i%3?'#7fa0c8':'#cfe2f4')
 }
}
function drawPinewood(t){
 c.save();c.imageSmoothingEnabled=false
 snowfall(t,false)
 c.drawImage(pinewood,-8,-120)
 c.restore()
}
