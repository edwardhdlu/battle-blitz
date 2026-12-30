// Two wolves, one on each side of a knight who only ever faces right. The one in
// front bites, and is there to be parried and cut. The one behind can only be
// jumped. Every so often they rush past each other and trade places.
const wolfHome=[2,128],wolfHP=300,wolfReset=.22
const wolfMoves={
 snap:{damage:10,lead:.62,wind:.52,dash:.12,arc:3},
 maul:{damage:20,lead:.9,wind:.8,dash:.2,arc:11},
 heel:{damage:20,red:true,lead:.85,wind:.7,dash:.17},
 cross:{damage:20,red:true,lead:.8,wind:.66,dash:.24},
 pass:{damage:20,red:true,lead:.8,wind:.66,dash:.24}
}
// Each step is a move and the wait since the one before. The rules never change:
// the pale wolf snaps in an even run, the dark one leaps, and anything from behind
// comes first, with time to land before the bites. Each wolf shows its plain
// phrase, then the one that opens with a jump, and then they trade places.
const snapGap=.46,landGap=.82,leapGap=1.02
const wolfPhrases=[
 {snaps:[['snap',0],['snap',snapGap]],trip:[['heel',0],['snap',landGap],['snap',snapGap]]},
 {maul:[['maul',0]],herd:[['heel',0],['maul',leapGap]]}
]
// Once they are badly hurt, the same phrases with one more bite.
const boldPhrases=[
 {snaps:[['snap',0],['snap',snapGap],['snap',snapGap]],trip:[['heel',0],['snap',landGap],['snap',snapGap],['snap',snapGap]]},
 {maul:[['maul',0],['maul',leapGap]],herd:[['heel',0],['maul',leapGap],['maul',leapGap]]}
]
// The last wolf keeps to the routine the pair taught, in the same order. With no
// partner behind him, it charges past and back again instead.
const loneWolf={
 maul:[['maul',0]],
 hunt:[['pass',0],['pass',1],['maul',leapGap]],
 snaps:[['snap',0],['snap',snapGap]],
 circle:[['pass',0],['pass',1],['snap',landGap],['snap',snapGap]]
}
const loneHints={return:'Jump, then two bites',maul:'One big leap',hunt:'Jump twice, then the big leap',snaps:'Two bites',circle:'Jump twice, then two bites'}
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
  if(!alone.side){o.phrase='return';moves=[['pass',0],['snap',landGap],['snap',snapGap]]}
  else{
   if(!o.deck.length)o.deck=Object.keys(loneWolf)
   o.phrase=o.deck.shift();moves=loneWolf[o.phrase]
  }
 }else if(o.turns>=2){o.turns=0;o.phrase='cross';moves=[['cross',0]]}
 else{
  const w=rightWolf(o),bold=o.hp<=bossMaxHP*.5,set=(bold?boldPhrases:wolfPhrases)[w.coat]
  if(!w.deck.length)w.deck=Object.keys(set)
  o.turns++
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
 openingStart=at+.1;openingLength=o.phrase==='cross'?.12:.8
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
 if(next&&aloneWolf(o)&&loneHints[o.phrase])return loneHints[o.phrase]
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
 walk0:[-43,-34,'40.2X/37.3X2s2X/34.X.XrsX4s2X/33.Xc3X8s2X12.X/32.3X2sd3s2r5s8X3.XdX/31.X2dXdc2srs4r8se2dX2.XdX/29.3Xdc2db2s8r6se3dX.XfdX/26.3X4db2dp12r4sea2cd2XfedX/12.X12.X3db3dacsra2c7r4s3re3bdXfebX/11.Xc3X9.Xa3da2dca2cXc6r8sreb2abeb2edX/12.Xc2d11X3dX3cX2cs5r2q6srsreb3ae4aX/13.X11ded3cd3cd2crsrbqrq4s5rse2a2ed4edX/12.X3dc7de4decd3cdrbdbr3q2s5rqred2e9dX/12.X2d8ce6ded5cbcb3q3s3r4qe4d5c3Xd3X/10.2X2d2cb3c2be5d2cde3bc3br3qps2r5qpe2d7cXEiX3d4X/9.X4dc6be3d5cbde3bcbqr3bq3r4q2ped4c7b4c4dX/8.X4dc3ba2baed5c2bade8b2qp6q3ped2c14bcb2X/7.X3d3c2b5aeda6bacde2ba3bqpq2p3q5pedc5b4a8h2X/6.X3d3c2b6aX2c5b2a2ce3a2baq2pes8pedc4b5ah7gX/5.X3d2c3b4a4Xcbab5a2ce5ap3aps8pec3b10a2e3X/4.X3d2c3b4aX3.Xa2b6a2bde2aX5aps2r5pedc2b5a6eWXW.W/3.Xd3c3b4a2X5.X7a4be2aX4aXps3rq3pe8ae5hW2hWX/2.Xd2c4b4aX8.X3a7bd2ec2a2X.Xd3rq4p2e4aXeh8gX/.Xd2cb6a2X10.X2a6b2a2e3X3.Xs3rq6p2eaX.2X7gX/Xc2ab6aX13.2Xa2b5acefX4.Xs3rq8peX3.7X/.3X2a5X16.X2b5a2eX5.X3r2q3pX5pX/4.2X20.Xd2b5a2eX5.Xac3bae2X4eX/26.X2d2b3ae2X6.Xe4baX.X4eX/26.Xac2be3X9.Xa4b2Xe2f2eX/27.Xc3e2X11.Xb3eXe3fefX/27.Xe5hX10.Xe5h5eX/27.X5hgeX10.X4h2g3eX/27.Xh6gX10.Xh5ge2X/28.X5gX11.Xh4g2X/29.X2e2X13.2Xe2X'],
 walk1:[-43,-34,'41.X/38.X.Xs2X/35.3Xs2X3s2X/32.X.XcsX8s2X12.X/31.Xc3Xs2d3sr5s3X.X.X4.XdX/29.4X2dXcdsr2s3r6sXsXdX3.XdX/26.3Xc2dXb2dcrs8r6se2dX2.X2dX/25.Xcd2X3db2db12r4sedcd3XfbX/13.2X11.X7darsa2c12rsea2bdeXfedX/12.X2d10X.X4d2cdX2cXc7r6s2rebabdXfeaX/12.Xa11d2Xdc2d3cd2cd6rq8sre4ae3acX/13.X10d2e2de6cdcrsrcq2r6s3rse2a2ed4edX/11.2Xd9ce6d5cd2cdbr3q3s6rq3e9dX/10.X4d5c2be5dc2d2cb2cb2cb3q3s4r3qe5d4c3Xd2X/9.X4dc7be2d5cbe4bc2br3qps3r5qe3d6cXEiX2d4X/8.X3d3c5baed5cbcade3bcb2q2bqp3r4q2pe2d4c6b3c4dX/7.X3d3c2b5aeda6bade8b2qp6q3ped3c12b2cb2X/5.2X3d2c4b5aX2c5b2acde3a3bp2qpr4q4ped2c4b4a8h2X/4.X4d2c3b4a4Xcbab5a2ce3ab2a5pq7pedc4b5ah7gX/3.X2d3c3b5aX3.Xa2b6a2be5ap3aps8pec4b7a2gae3X/.2Xd2c5b4a2X5.Xa2b4a3bde2aX4a2psr6pedc3b4a6eWmW.W/Xcd2cb7a2X8.X2ac6ba2eXc2a2X2ps2rq4pea2b5ae3hmhW2hWX/.X2ab7aX11.Xac5b2a2ef3X2.2Xd2rq5pe6ae2h8gX/2.2X3a5X13.Xa3b4a3eX5.Xsr2q5pX2e3a2e9gX/2.Xca2X18.2Xb6ac2eX5.Xsr2q5p3X3e2p2X3g4X/3.2X19.X2db6a2eX6.Xsr2q4pX2.X5pX.3X/24.X3d5a2eX7.Xdc2baeaX4.X4eX/23.Xc2dc3ae3X8.Xdc2baeaX4.Xe3fX/24.Xd2cbe2X11.Xdc2baeX5.X3f2eX/24.Xac3eX12.Xa4eX6.Xf4eX/25.Xe4hX12.X5hX6.X3eX/25.X5hgX10.X5h2gX5.X2eX/25.Xh5geX9.Xh6gX6.2X/26.X5gX11.X5gX/27.X2e2X13.X2e2X'],
 walk2:[-43,-34,'41.X/38.X.Xs2X/35.3Xs2X3s2X/32.X.XcsX8s2X12.X/31.Xc3Xs2d3sr5s3X.X.X4.XdX/29.4X2dXcdsr2s3r6sXsXdX3.XdX/26.3Xc2dXb2dcrs8r6se2dX2.X2dX/25.Xcd2X3db2db12r4sedcd3XfbX/13.2X11.X7darsa2c12rsea2bdeXfedX/12.X2d10X.X4d2cdX2cXc7r6s2rebabdXfeaX/12.Xa11d2Xdc2d3cd2cd6rq8sre4ae3acX/13.X10d2e2de6cdcrsrcq2r6s3rse2a2ed4edX/11.2Xd9ce6d5cd2cdbr3q3s6rq3e9dX/10.X4d5c2be5dc2d2cb2cb2cb3q3s4r3qe5d4c3Xd2X/9.X4dc7be2d5cbe4bc2br3qps3r5qe3d6cXEiX2d4X/8.X3d3c5baed5cbcade3bcb2q2bqp3r4q2pe2d4c6b3c4dX/7.X3d3c2b5aeda6bace8b2qp6q3ped3c12b2cb2X/5.2X3d2c4b5aX2c5b2aceb3a3bp2qpr4q4ped2c4b4a8h2X/4.X4d2c3b4a4Xcbab5acde3ab2a5pq7pedc4b5ah7gX/3.X2d3c3b5aX3.Xa2b6abae5ap3aps8pec4b7a2gae3X/.2Xd2c5b4a2X5.Xabc4a2bae3aX4ap2sr6pedc3b4a6eWmW.W/Xcd2cb7a2X8.Xa8bea2ec2a2Xp2sr2q4pea2b5ae3hmhW2hWX/.X2ab7aX11.Xa5b2a5e2X2.X2d2q6pe6ae2h8gX/2.2X3a5X13.X3b4ad4eX3.Xsr2q7p2e3a2X9gX/2.Xca2X16.2Xd8a4eX3.Xsrq10p3eX.2X3g4X/3.2X17.X3dc6a5eX3.Xsrq2pXr2p2X4pqX3.3X/21.X4db5aefXe2X4.Xdcb2aXbaX2.X3e2fX/21.Xc2dc4aXe4fX5.Xdcba2XbaX2.X4efX/21.Xa3ca4Xf5eX4.Xd2ba2XaX4.X4efX/22.Xb3e2X2.X4eX5.X4eX.X6.X4eX/22.Xe5hX2.Xe2X6.X4hX8.X3e2f2X/23.X4h2gX2.X7.X5hgX8.X4fefX/23.Xh5gX10.Xh5gX8.Xf5eX/23.Xh4gX12.X5gX9.X4eX/24.X2e2X14.Xe3X11.X2eX'],
 walk3:[-43,-34,'40.2X/37.3X2s2X/34.X.XrsX4s2X/33.Xc3X8s2X12.X/32.3X2sd3s2r5s8X3.XdX/31.X2dXdc2srs4r8se2dX2.XdX/29.3Xdc2db2s8r6se3dX.XfdX/26.3X4db2dp12r4sea2cd2XfedX/12.X12.X3db3dacsra2c7r4s3re3bdXfebX/11.Xc3X9.Xa3da2dca2cXc6r8sreb2abeb2edX/12.Xc2d11X3dX3cX2cs5r2q6srsreb3ae4aX/13.X11ded3cd3cd2crsrbqrq4s5rse2a2ed4edX/12.X3dc7de4decd3cdrbdbr3q2s5rqred2e9dX/12.X2d8ce6ded5cbcb3q3s3r4qe4d5c3Xd3X/10.2X2d2cb3c2be5d2cde3bc3br3qps2r5qpe2d7cXEiX3d4X/9.X4dc6be3d5cbde3bcbqr3bq3r4q2ped4c7b4c4dX/8.X4dc3ba2baed5c2babe8b2qp6q3ped2c14bcb2X/7.X3d3c2b5aeda6b2ae3ba3bqpq2p3q5pedc5b4a8h2X/6.X3d3c2b6aX2c5b3ae4a2baq2pes8pedc4b5ah7gX/5.X3d2c3b4a4Xcbab5abe6ap3aps8pec3b10a2e3X/4.X3d2c3b4aX3.Xabc6abe4ae5aps2r5pedc2b5a6eWXW.W/3.Xd3c3b4a2X5.Xa2b4a2bde3ae4aXps2r2q3pe8ae5hW2hWX/2.Xd2c4b4aX8.Xa6b2a4ec2a2X.Xdr2q5p2e4aXeh8gX/.Xd2cb6a2X9.2X5b3a2e2f3eX2.Xsr2q6pq2eaX.2X7gX/Xc2ab6aX9.2X2d8a7eX2.Xs3q9peX3.7X/.3X2a5X9.X2d3c6a2X6eX2.Xs2q5pX5pX/4.2X13.X3dc2b6aX.X5eX2.Xdb3aea2X5eX/19.X3db7aX2.X4eX3.X3e2aeX2.X4efX/19.X4c2a5X3.X4eX2.X4he2X3.X5eX/19.Xac2e2X9.X3eX.X5hgX5.X4eX/20.Xe4hX8.X2e2f2Xh5gX5.X2e3fX/20.X5hgX8.X3fefX5gX6.X4feX/20.Xh6gX7.Xf4e2X2e2X7.Xf5eX/21.X5gX8.Xf3eX2.2X10.X4eX/22.X2e2X10.4X16.Xe2X'],
 walk4:[-43,-34,'41.X/38.X.Xs2X/35.3Xs2X3s2X/32.X.XcsX8s2X12.X/31.Xc3Xs2d3sr5s3X.X.X4.XdX/29.4X2dXcdsr2s3r6sXsXdX3.XdX/26.3Xc2dXb2dcrs8r6se2dX2.X2dX/25.Xcd2X3db2db12r4sedcd3XfbX/13.2X11.X7darsa2c12rsea2bdeXfedX/12.X2d10X.X4d2cdX2cXc7r6s2rebabdXfeaX/12.Xa11d2Xdc2d3cd2cd6rq8sre4ae3acX/13.X10d2e2de6cdcrsrcq2r6s3rse2a2ed4edX/11.2Xd9ce6d5cd2cdbr3q3s6rq3e9dX/10.X4d5c2be5dc2d2cb2cb2cb3q3s4r3qe5d4c3Xd2X/9.X4dc7be2d5cbe4bc2br3qps3r5qe3d6cXEiX2d4X/8.X3d3c5baed5cbcade3bcb2q2bqp3r4q2pe2d4c6b3c4dX/7.X3d3c2b5aeda6babe8b2qp6q3ped3c12b2cb2X/5.2X3d2c4b5aX2d5b3aeb3a3bp2qpr4q4ped2c4b4a8h2X/4.X4d2c3b4a4X2cab6ae4ab2a5pq7pedc4b5ah7gX/3.X2d3c3b5aX3.Xa2c7ae6ap3a10pec4b7a2gae3X/.2Xd2c5b4a2X5.X2cb4abae4ae4apqpq4pqpedc3b4a6eWmW.W/Xcd2cb7a2X7.Xa6b2ae2a2ec2a2X4p3r2qpea2b5ae3hmhW2hWX/.X2ab7aX10.X6b2a7eX2.2Xb2pr3q2pe6ae2h8gX/2.2X3a5X9.2Xd2b6aef5eX3.X3p4q3p2e3a2X9gX/2.Xca2X11.3X2d2c7aX6eX3.Xr2p4q5pe2X2.2X3g4X/3.2X12.X3d3cb6a2X6eX3.Xq3p3q6pX5.3X/16.X4d3b7a2Xf4eX4.Xba2X4eX4eX/16.Xa2dcb5a5X2f3eX5.XbX.X5h4eX/17.X3ca5X5.Xf3eX5.XaX.X4h2g3eX/17.Xb3e2X8.Xef2eX6.X2.Xh5g3eX/17.Xe5hX8.Xe3f2X7.Xh4gXe2feX/18.X4h2gX7.X4fefX7.X2e3X3fefX/18.Xh5gX7.Xf5eX8.2X2.Xf4eX/18.Xh4gX9.X4eX13.Xf3eX/19.2Xe2X11.Xe2X15.X2eX'],
 walk5:[-43,-34,'41.X/38.X.Xs2X/35.3Xs2X3s2X/32.X.XcsX8s2X12.X/31.Xc3Xs2d3sr5s3X.X.X4.XdX/29.4X2dXcdsr2s3r6sXsXdX3.XdX/26.3Xc2dXb2dcrs8r6se2dX2.X2dX/25.Xcd2X3db2db12r4sedcd3XfbX/13.2X11.X7darsa2c12rsea2bdeXfedX/12.X2d10X.X4d2cdX2cXc7r6s2rebabdXfeaX/12.Xa11d2Xdc2d3cd2cd6rq8sre4ae3acX/13.X10d2e2de6cdcrsrcq2r6s3rse2a2ed4edX/11.2Xd9ce6d5cd2cdbr3q3s6rq3e9dX/10.X4d5c2be5dc2d2cb2cb2cb3q3s4r3qe5d4c3Xd2X/9.X4dc7be2d5cbe4bc2br3qps3r5qe3d6cXEiX2d4X/8.X3d3c5baed5cbcade3bcb2q2bqp3r4q2pe2d4c6b3c4dX/7.X3d3c2b5aeda6bace8b2qp6q3ped3c12b2cb2X/5.2X3d2c4b5aX2d5b2aceb3a3bp2qpr4q4ped2c4b4a8h2X/4.X4d2c3b4a4Xdcab5abde3ab2a5pq7pedc4b5ah7gX/3.X2d3c3b5aX3.Xa2c6abae5ap3aps8pec4b7a2gae3X/.2Xd2c5b4a2X5.X2cb4a2bae3aX4a3pr6pedc3b4a6eWmW.W/Xcd2cb7a2X6.2X2c7baea2ec2a2X3p4rq2pea2b5ae3hmhW2hWX/.X2ab7aX7.X3d7b2a5e2X2.2Xe4r4pe6ae2h8gX/2.2X3a5X8.Xa2d2b7a5eX4.Xpsqrq5p2e3a2X9gX/2.Xca2X14.X2c2b7a5efX3.Xpr4q6p3X2.2X3g4X/3.2X16.Xbc4e5a5eX4.X2p4q6pX6.3X/21.Xae4he3a5eX5.Xbe4bdX4eX/22.X4h2gX2ef2e2X6.XbX2a3bXf3eX/22.Xh5gXe3fX8.Xa2Xa3bd4eX/22.Xh4gX.Xf3eX8.X.X2ab6eX/23.2Xe2X2.X2e3fX10.Xae4h2eX/25.X5.X4feX10.X5hgefX/31.Xf4eX10.Xh5g2eX/32.X4eX11.X5geX/33.4X13.X3e2X'],
 crouch:[-42,-32,'37.X2.X/36.Xs2XsX/35.2Xa2X2sX/33.2Xd2XsX2sX/30.X.XdXdsXr2srsX/29.Xd2XdXd5s2rsX/27.3X2dX2dsc2drs2r2sX2.X/13.2X11.X2dX4dcd2cs5rsX.XsX/8.5X2d4X7.Xa3dc2dcd9rs2XpsX5.X/6.2X11d3X5.X3d2cd2c10rs2XedX3.XdX/5.X16d3X2.X2cd4cr3c4rq2r3se2dX2.XdX/4.X4d11c5d2X2d9c2rq2rq3r2sedcdX.XfdX/3.Xd4cb13cde4d8crq2rqr2q3rseabcd2XfedX/2.Xd2c14b2cbe6d6c2r2qr2q4s3re3bdXfebX/.Xd2cb4a12b2e4dcdec2b2cbcb2q8sre4aeb2edX/Xca2b16abe2d5cde3bc2b3q6srsre3a2e4aX/.2X3a5X10aedcd3cbcade4b3q4s5rs4e2d4edX/3.3X5.4X6aedac5bade3b3qb2s5rqre12dX/15.7Xcd5b2acde5b3s3r4qe4d5c3Xd4X/21.Xcbab5a2cea4bps3r4qpe2d7cXEiX4d3X/21.Xabc6a2ce2ab2qp3r4q2ped4c7b5c2d2X/22.Xacb4a3bdea2pqe6q3ped2c16b2X/23.Xa9be4a2p4q4pedc5b4a9hX/22.3X9bde3a2pq7pedc4b5ah6g2X/21.X3db9a2e2abe7a2ec3b10aWeWXW/20.X5d9a4eae5a2bedc2b5a6e2mX/20.Xa4c9a4eXbea5be8ae3hmhW2hWX/21.Xabc5e4a2e4Xbe5abdeX4a2e2h8gX/22.Xbe5h4ef2X2.Xcae5ae2h2ea3e9gX/22.Xe5hgXe3fefX.Xc2aX3ae5heX4e4g3X/23.Xh6gef4eX.XbaX.Xeaeh6gXef4eX/24.X5g2Xf3eX2.XbaX.XbeXe5gX.Xf3eX/25.X2e2X2.4X3.XaX2.XaX.2X2e2X3.X2eX'],
 coil:[-40,-35,'33.X/32.XrX/32.2XsX/31.XsX2sX/30.2XsX2sX/28.2XdX3srsX/27.XdXa2dcs2rsX.X3.X/7.4X15.2XadX2drs2rs2XsX.XsX/2.5X4d2X12.Xd2XdXcs5rsXps2X2sX3.X/.X11dX11.XadXcds7rsXsec2esX.XdX/Xcbc4dc5d2X9.2X3dcd2c2rq2rsXrse2deX.X2dX/.X2a8c4d2X6.XdXc2dcd2c3rq2r2srea2de2XfcX/2.2Xa4b5c4dX5.X3dcd3c4rq3rs2re2cdeXcedX/4.X3a3b4c4d2X3.X3d4c2rcqr2q2rs2re3bdebfedX/3.Xd5a3b4c4dX2.Xacd5cbr5q4re4ae4a2X/3.Xa4X2a5b3c3dX2.X5cbcb6q5re2a6e2dX/4.X4.X2a6b4cd3X5cb2c5q4sqreae5dc3d2X/10.X3a6b3c5ecb2cbr2bq7sede3d4c3X2d5X/11.X5a5b2e4de2bc3b2q6sre3d5cbXEiX6dX/12.X7a2be6de4b2q4s4re2d4c7b5cb2X/13.2X6ae4d3cde3b2q2s5rqed4c4ba4b5h2X/15.3X2aedcd5cbdebqb2ds3r3qed3c3b4a4h4gX/18.3Xd4c3ba2de2bas3r4qedc4b6a3gae2X/20.Xda6bacde2bp3r4qpec5b4a4eWeW.W/20.Xdca3b3a2cdeqp6q2pec4b3a2en6m/20.Xa2c6ab2ceaea4q3pe2b5ae3h5m2X/20.2X2c6a3bd2esq6pe7ae2hg3hW2hWX/19.X2d3cb2a6b2ed6aea2e4aXh9gX/18.Xdc2d3b6abadecb5ae3a4e3X8gX/18.Xa3c3b9aea5be3a4e2fX.2Xg5X/19.Xa3b5e6a2eba3b4eX4efeX2.X/20.Xabe5he4a2Xe4ae5hX4e2f2X/21.Xe5hg7ece2ae5hg2X2e3fefX/22.Xh6gef4eba2Xeh6g2Xef4eX/23.X5g2Xf3eXbaX.Xe5gX2.Xf3eX/24.X2e2X2.5XaX2.XeX2e2X4.X2eX'],
 leap:[-42,-39,'49.2X2.2X/48.Xrs2X2sX/36.3X10.Xecd2es2X/35.X2rs5X5.2Xea2d2es5X/34.4Xp5s5X2sreac2d2e4d3X/33.Xrs3X13sreabcde7dX/34.Xp3sr12s2re2abe8dX/32.4X4s5r5s4r3eaed4c3Xd2X/31.Xc3sr3s7r6sre2dece4cXEiX2d4X/29.2X.Xpsrs9r8sed2ce2c6b3c4dX/28.Xcd3Xdbs8r7s2red3c12b2cb2X/29.Xa3dca9r3s6redc5b4a8h2X/27.4Xd2cdrp4rq3r2s5r2qedc4b5ah7gX/26.Xc3dcbqsrX2c2r3qrs4r4qec4b7ag2a2e2X/27.Xa3dc2acdcbr5qs2r5qedc2b5a6eWmW.W/7.4X13.5X3dc2X2cs7q2r5qpe8ae2hn5m/6.X4d4X8.Xc4d4c2dcqsq3b3qr5q3p2e5ae4h5mX/4.2X9d8X.X2a3d4c2dbc3b4qp3q5prs2ea3egh3g5hX/2.2X4d3c12d4X3d4cdc2bcb5q8pq3rse3pe5gW2gWX/.X3d8c12de3d4cb2c3b3q2abq6p3q3r2s2Xpe7gX/Xca2c6b13ce6dbc6b5a2q9p3q2rs2Xp6e2X/.2Xab3a5b8c2b2e4dcde5b6ap2q10p3q2rs2X3p3qefX/3.X8a11be2d5cde3b6a3pb2a10p2q2rs3Xpq2p2eX/3.X2a3X5a7baedcd3cbcade2b7a2X2a2pX4p2X3p2q2rsX.Xq3pX/4.2X3.2X11aedac5babe2b3a4X.X3p2X3pX2.3X2pq2rX2.X2pX/11.2X9aX2d5b3aeb2a2X.2X2.XqpX.XbpX6.X2pqrp5X/13.2X4a4Xdcab6ae3aX.X2dX.XbaX.XqpX7.X3p5hX/15.4X2.X2d2c7ae3adXdcbX.XaX2.XpX9.Xp5h2gX/21.X2d2cb5a2e4aX3bcX.X4.X11.Xh6gX/21.Xd2c3b4aec2a3X3aX20.X5gX/16.6Xd2c3b3a3e2X.Xc3X22.X2p2X/15.X7d4b3a3eX4.X26.2X/13.2Xd7c3b3a3eX/9.4Xedc8b5a2eX/8.X5he2b11a2eX/7.X5hge2a3e7a2eX/7.Xh6g8e6X/8.X5gefef2e3X/9.X2eX5e2X/10.3Xf3eX'],
 bite:[-42,-35,'40.2X/37.X.XrsX/34.X.Xr3X2sX8.X/33.Xc3X2sX3s2X3.X.XsX/32.X.X2sX4sr3sX.Xs2X2sX/31.Xd2Xp2d4s2r3s2Xs2e3s2X/13.2X14.3Xa2dXd2s2rs3r4secd2e3sX/8.5X2d3X10.X2d2Xc2dqrs8r3sea2d2e2s4X/6.2X10d2X6.3Xa3db2d12r2sreac2d2e4d3X/5.X14d2X3.X2d2X3dbcrb2c13reabcde7dX/4.X4d8c5d2X.Xa3d2c2da2ca5r2q2r4s2re2abe8dX/3.Xd4cb11c3dX.X4d3cX2cX2rq3rq8s3eaed4c3Xd2X/2.Xd2c11b6c2d2X2c2d3cdcrsr2c2qrq6srse2dece4cXEiX2d4X/.Xd2cb4a11b3ced2e7cd2cdbr3q4s5red2ce2c6b3c4dX/Xca2b13a5b2e4de5cd2cd5q2s5rqred3c12b2cb2X/.2X3a5X11a2e6dec3bc2bc4q3s3r4qedc5b4a8h2X/3.3X5.4X7ae3d4cde4bc2qc2bqps2r5qpedc4b5ah7gX/15.4X2aedcd5cbde3bc4b3q3r4q2pec4b7ag2a4X/19.3Xd3c4babe7b3qp6q2pedc2b5a3e4X2hX/21.Xda6b2aeb3a2bq2pb2p3q4pe8ae8hgX/21.Xdca2b5ae4ab4a2pr8p2e5aeh8gX/21.Xd2c7ae9a9pqs2p2ea4X5g3X/21.Xa3c6ae4aX3a2pq2pr2p3r5peqX2.5X/22.Xc5b2aec2ae2X2ap2Xabp2q4r3p4qX/22.Xc5b2a5eXc3X2.Xq2p2qr2q4p4qX/21.2Xd4b3a5e2X5.X4p5q2X2p3qX/18.3X3db5a6eX6.Xra3p4q2X3pqpX/17.X3d3cb5a5eX7.Xba2Xa4bd2X3e2fX/16.X2d3c3b5a5eX7.XbaX.Xa4b2X5eX/16.X2d3b7a5eX8.XaX2.X2a3bX.X4eX/16.X4e5a5e3X10.X4.Xab3e2X4eX/15.X5h3X4e3X18.Xae5h2e2f2X/14.X5hg2X3fefX21.X5hgX3fefX/14.Xh6gXf4eX21.Xh6g5eX/15.X5g2Xf3eX23.X5gXf3eX/16.X2e2X2.4X25.X2e2X.X2eX'],
 heel:[-42,-32,'42.X/41.XrX/37.X2.X.XsX/34.X.Xd2Xs2X2sX/8.7X16.X.Xd2XdsX2sX3sX/6.2X7d4X11.Xd2XadXps2d3srsX/5.X13dX8.3X2d2X2dXc2sr2s2rsX/3.2X4d4c7d2X5.X2dX3dXc2dcrs2rs3rsX/2.X2d13c4d2X3.X4dc3dcbs8r2sX/.Xd3c7b8c3dX2.X4d2cbdcps2c7r2s3X/Xc2a2b3a9b5c2d3Xd2cd3ca2cac5rq3r4sX/.3X10a7b3ced2ed6cX2cX7rq3r4s2X/3.X2a4X9a4b2e5d5cd2csrq2rq2r2q3r5sX/4.2X4.2X10a2e6de2cb2cdqrdbqr2qr3se4r3sX/12.3X7ae3d4cdec2bcd2bd4q4sec2e3r3sX/15.5Xaedcd5cade3b2cb2r3q5secd2e3rsX/20.2Xd3c4babe4bcbqr2q4s3rea2d2er2e2X/21.Xda6b2ae4brqbcbq2s5rqeac2d2eced3X/21.Xdca2b5ae3a4brq3s3r4qeabcedece3dX/21.Xd2c7ae4a2b3qps3r4q2peabdede5dX/21.Xd3c5ae6ab2qrq3r4q2pede2ae4cX2cdX/21.Xdc5b2ae6ap2abp6q3pe2deae5c2Xcd2X/21.Xdc4b3a4e2X4a3p4q4pe2dce2c3bXEiXc2d3X/17.4X2d4b3a5eX.Xa4prq7ped2c11b2c3dX/16.X4d2c2b5a5eX2.2X2ae7ac2ed2c4b6a4bcb2X/15.Xd5c2b5a5eX5.2Xae5a2b2edc4b5a8h2X/15.X2c4b7a5eX7.Xbe2a4bedc3b7ah7gX/13.2X3e10a5eX8.Xbae3a2bebc2b5a6eWe3X/12.X5he2X6e6X9.Xc2ae4ae2ab5ae2h5mW.W/11.X5hg2X3fef2X15.Xc2a2X2aeh2e4a2e3hn5m/11.Xh6gXf4eX16.XbaX.X3eh2ge2aeX3h2g3h3X/12.X5g2Xf3eX17.XbaX.XbaXe3g2eX.X5ghWghWX/13.X2e2X2.4X18.XaX2.XaX.2X2e2X3.X8gX'],
 run0:[-44,-29,'43.3X/40.3Xr2s4X/37.3Xr2sX6s6X/34.X.Xsd2X10secd2e5X/33.Xd2Xdc6s2r5sea2d3eceX/14.2X15.3Xc3dq3s2rs6r2se2a2d3e6X/13.X2d4X7.4X3d2b2drpsd9r2sr2eac2d2ece3dX/8.6X6d3X3.Xc7d2ascXc8r6sreabcedece3dX/7.X15d3X.X7d2X2cdc7r8s2eabe2de4cdX/5.2X8d6c5d2X4d3c2d3cs6r5s4redeade4c3Xd4X/4.X4d15cd2e2de6c2d2rs3c2rq3s6re2deae2c2bXEiX4d3X/2.2Xd4c5bc6bc2be6d5c2dcb2cr3q3s4r3qed2cec8b4c2d2X/.X2d2c17be5dc2d7c2br4qps3r5qed2c5b4a5b2h2X/Xc3ab8a2b7ae2d5cbe4b2c2br2qb2q3r4q2pedc5b4a7h2gX/.4X17aed5cbcade3b2cbq3b9q3pedc3b6ah6g2X/4.Xa9X7aeda6babe10b3qr4q4pec3b5a5eWeWXW/5.X9.8X2d5b3aeb3a2b2aq3pqpq6pe2c2b5aeh6mX/21.X2dcab6ae4a2ba3p2a2q6p2qe6a2e3hmhW2hWX/21.X2d2c7ae11ap3q7pqe4ae3h3gh4gX/21.Xd2c2b5a2e4aX5a3p2q9p2eaere9gX/8.5X.7X2dc3b4a2ec2a2Xc2a6Xq12peq2r2e5g2ef2X/7.X5hX9d3b4a4e2X2.3X5.X4aXba2eX4a3bcdX4e3fefX/6.X5hge9c2b4a4eX12.Xc2a2X4a4X2a3bcd9eX/6.Xh6ge9b4a3e2X13.Xb2a2Xc2aX4.2X2a2be5h3eX/7.X5ge13a3eX15.XbaX.XbaX7.X2ae5h2geX/8.X10e7a2e2X16.XbX2.XbaX8.2Xeh6gX/9.3Xf5e10X18.XaX2.XaX11.2X5gX/12.2Xe3X29.X4.X14.X2e2X/14.X53.2X'],
 run1:[-43,-28,'42.3X/39.3X3s3X/36.3Xd8s4X/33.3X3d13s3X/14.2X14.3X4dr5s3r5s2e2s4X/13.X2d4X7.3X4db2dq2sc8rsecd2e3seX/8.6X6d3X3.Xc6dbascac11rea2d3ec3X/7.X15d3X.X6dcX2cXc7r5seac2d2eced4X/5.2X8d6c5d2X3d4cX2cd7r7seabcd2e6dX/4.X4d15cd2e2de5c2d2rs2c3r7s2rea2be8dX/2.2Xd4c5bc6bc2be6d5cd2cdc4r3s6r2e2aed4c3Xd2X/.X2d2c17be5dc2d3cb2cbc5q2s5r2qed2ece4cXEiX2d4X/Xc3ab8a2b7ae2d5cbe3b2c2br3qrs3r5qed2ce2c6b3c4dX/.4X17aed5cbcade3bcbq3b2qs2r5qped3c12b2cb2X/4.Xa9X7aeda6babe8b3qr6q2ped2c4b4a8h2X/5.X9.8X2d5b3aeb3a3bp3qr4q4pedc4b5ah7gX/22.Xdcab6ae4aba3paqpq7pec4b7a2gae3X/22.Xd2c7ae9apq8pedc3b4a6eWmW.W/19.4Xd2cb6ae4aX4ap2q5p2rea2b5ae2hn4m2X/14.5X5dc5b2aec2a2Xc2a2X2pq2p4q2re6ae2h2g2hW2hWX/13.X5he4c5b3a3eX2.3X2.2Xbae2a4bc2e3aeX10gX/12.X5hge7b4a4eX8.Xb2ae3a3bX4e2f2X7gX/12.Xh6ge3ab6a3eX9.Xc3aX2a3bdX4efX.7X/13.X5g2e10a2eX10.Xc2a2Xe2ab2e2X4eX/14.X2eX5e2X5a2eX11.XbaX.Xbeae5h2e2f2X/15.3Xf3eX2.7X12.XbaX.XbaX5hge3fefX/18.4X22.XaX2.Xa2Xh6g5eX/45.X4.X2.X5gXf3eX/54.X2e2X.X2eX'],
 run2:[-41,-29,'38.3X/36.2X3s4X/33.3X9s5X/31.2Xds3d7secd2e5X/14.2X13.2X6d2s3r4sea2d3eceX/13.X2d4X6.3X7ds9rse2a2d3e6X/8.6X6d3X2.Xc7dc3rc6r2sr2eac2d2ece3dX/7.X15d4Xa4d6c5r6sreabcedece3dX/5.2X8d6c5d2X2d8c4r8s2eabe2de4cdX/4.X4d15cde3d8c4r5s4redeade4c3Xd4X/2.2X2d3c4b2c6b2cbe6d5cqr2cr3s6re2deae2c2bXEiX4d3X/.X2d2c17b2e4dcde2c4bcq3s4r3qed2cec8b4c2d2X/Xc3ab7a3b6abe2d5cde5b2qps3r5qed2c5b4a5b2h2X/.4X17aedcd3cbcade4b3q3r4q2pedc5b4a7h2gX/4.X2a7X8aedac5ba2de2bp2be6q3pedc3b6ah6g2X/5.2X7.9X2c5b2ac2de2a2bpr4q4pec3b5a5eWeWXW/22.Xcbab5a2c2de2a3pq6pe2c2b5aeh6mX/22.Xa2b6a4cde2psd8pe6a2e3hmhW2hWX/23.Xab5a6c3edsr8pe4aX3h3gh4gX/24.X5a3b2cbcd2edr2q8p2XaX.X9gX/25.X4a4b2c2bdesr2q7pX2.X3.2X5g2X/26.3X2a2b6e2d2b3ae3aeX8.5X/29.2Xbe5he2c2b2ae4aX/30.Xe5hgecb4aec2aeX/29.Xdeh6g4ea2eba2X/29.Xabe5ge4h3ebaX/30.X2a5e4hg3eaeX/31.2Xa3eh6g3eX/33.3Xae5gXe2X/36.3X2e2X.X'],
 run3:[-42,-29,'38.6X3.3X.X/36.2X6s3XsecXe4X/35.X13secd2e2s4X/34.2Xd13sea2d3eced4X/31.3X2d3s6r3s3reac2d2ece4dX/30.X5ds10r2s3reabcede6dX/14.2X12.3X5ds8r6sr2eabed4c3XdX/13.X2d4X6.2X7dr3c5r8sedeace4cXEiXd5X/8.6X6d3X2.X6d6c5r5s4re2d2e2c6b2c5dX/7.X15d3Xa5d5c6r3s6red3c10b4cb2X/5.2X8d6c5dX2d7c3r2cq3s4r3qed2c5b5a6h2X/4.X4d15cd2e2de5c3bcb2qps3r5qedc4b5a3h5gX/2.2Xd4c5bc9be6d4c4b4q3r4q2pec4b7a3ga3X/.X2d2c17be5dc2dc6b10q2pedc3b5a5eWeW.W/Xc3ab8a2b7ae2d5cbe3b2ap3bqr4q3pea2b5a2ehn5mX/.4X17aed5cbcade2b3a3bqpq6pre6ae6hW2hWX/4.Xa9X7aXda6bade2b3a2b2q7p2qr2e3a2e10gX/5.X9.8Xcd5b2acde5a2p2b8pq2r3e2qe8gX/22.X2cab5a2ce2a2eX2ab2q8p4rs3pe7X/22.Xa2c6a2bdeaded2a2q9pq3r3p2q2X/23.Xa2c4a3bce2ae2ba3papX4pXp3q2p3qpfX/24.X2c8bd2ec2a2X3a2X3aX.Xb3eX5eX/23.Xd3b8a5e2X3a2Xb2aX.Xe5h3eX/22.X3d2b8a5e2XbaX.XbaX2.X5hg2eX/22.Xa2c5e5a4eX.XaX2.XaX3.Xh6gX/23.Xae5he3aef3X3.X4.X5.X5gX/24.X5hgX3e2fefX15.X2e2X/24.Xh6gXef4eX16.2X/25.X5gX.Xf3eX/26.X2e2X3.4X'],
 reel:[-40,-42,'50.3X5.4X/47.3X3d5X3d2X/41.6Xe10d3c3X/40.Xr2s2e2ce3d2c3d2cb2hgX/37.5X6e3dc2X3cb3hgX/36.X4c5ded4c4b3hgeXW/37.4X5ae5c3b2h2geW/35.4X2s5ece3c2b3agaeWm/33.2X8se2ce3c3b3a2e3m2X/30.3X9srea2c5b2a2e4mXhWX/29.Xr13sec6b2aeh3mhWhgX/29.2X5s3r5se6b3ae4h4gX/28.X5s4r6sea2b5ae8gX/28.X3s6r3s4re7ae6g2X/27.X3ds6r2s5re6ae7X/26.X3d8rs4r3qe5ae2X/25.Xdcds8rs2r5qp5ep2q2X/24.X2dbs2r3c6r5q8p4qX/23.2X3da4cb4qr5q4ps3p5qX/22.X4dcX3cr5qp3q5p3s3p5qX/22.X2da2cd2c3q3bq8pqr3s3p3qpX/21.X3dX3cdc6b2q7p2q2r2sXp2q2pX/20.Xc2dcd3cdc5bp2qpa7p3r2sX4pX/21.Xde2decb2c3ba2p2ba8pq3rqX2p2q2X/20.2X6d2bcb5a2ba9pq3r2X3qpqX/18.2Xe5dc2dbcb7a3pXa3p2X4q2Xq4pX/12.2X2.2X2de2d5cbe2b5aX2pa2X3pX.Xpq3pX4pX/11.X2d2X3ded5cbcadeb3a3X2aX.XqpX3.Xp5h2pX/11.Xa6deda6bace2beX2.XbaX.XqpX3.X5hg2X/12.X4d2cecd5b2ace2aeX2.XbX2.XaX4.Xh6gX/11.Xd6cecbab5acdeade2XdcX3.X6.X5gX/10.X3d3c2beabc6abae2adXd2bX11.X2p2X/8.2X3dc5baeacb4a3beb2ae2bacX11.2X/7.X4d2c4b3aXa8bea2ec2a2X/6.X4d2c2b5a3X7bad5eX/5.X3d2c4b4aX3db8a5eX/3.2X3dc4b5aX4dc8a5eX/2.X2d3c3b5a3Xad5e6a4eX/.Xd3c3b5a2X3.Xe5he4aef3X/Xc2a2b6a2X5.X5hg2X3e2fefX/.3X6a2X7.Xh6g2Xef4eX/3.Xa5X10.X5gX2.Xf3eX/4.X16.X2e2X4.4X'],
 daze:[-42,-20,'36.12X/34.2X12s3X/31.3X2s3d10ses2X/27.4X7d10sece2sX/26.X9ds12rec2es2X/25.X9dc3rc4r6secde2s2X/25.X3e3d3cr3c4r8secd2e2s2X/12.X10.2X4d2e8c3r7s2reab2d2ece3X/11.Xc3X2.5X8de5c5r3s6rqeabcd2ece2dX/12.X3d2X4de5d2c2de3c2rq2cr2s5r2qprea2bede4dX/12.X8de3d5cb2de5b2qrs4r4qpr2e2aed2c4dX/9.3X4dc2d2ced5c2bac2d2e3b2qps2r5q2pe2deae7cdX/7.2X5d6cbeca6ba3c2de4be2c5b3ae2dce3c2bXcXcd2X/5.2X6dcbcb2c2bec6b2a5cde3bec5b4ae2d2c6bXb2c2d3X/3.2X5d4c6baeabab5a6be3aea3b5aded2c11b2c3dX/2.X3dcd2c7bab3aeab6a5eae3abe7abe2dc4b7a4bcb2X/.X2d2cbc7b6a3Xab4ae5h2e3abe8ae2c4b6a8h2X/Xc2a2ba2b11aX3.X4ae5hge5ab2e6aec3b8ah7gX/.3X14a2X4.X4aeh6g5eb2a4e2ae2ab5a6eW2e3X/3.X3aX2a8X7.X4ae5g2ef3eb3aXba2eXe6ae3h5mW.W/2.Xca2X.2X16.5X3e5Xe2Xc3aX4a4X2a2e3h2ghW2hWX'],
 rise:[-43,-27,'38.X2.3X/13.2X21.2Xd2X3s3X/12.X2d8X10.3X3d8s2X/12.Xa9d4X.5X5d11s3X/13.X12deX9d2srds3r7s2X/12.Xd10c2e2d2e7d3c8rse4sX/11.X3d6c2be6de3d6c7rpec2e3s2X/9.2X3dc7be8de6c7rp3secd3eceX/8.X4d2c6be10de4c3rc3r6sea2d2eceX/7.X4d2c2b5ae7dcdbe7c3r7sreacd2ece3X/6.X3d3c3b5aec3d5cdec2bc2bcrqr4s5reabd2ece2d2X/5.X3d2c4b4a3X3cd3cbcae6b4q2s5rqrpeabd2e5dX/3.2X3dc4b4a2X2.Xabac5bade4b2q2brs4r4qp2eabedc5dX/2.X2d3c3b5aX5.Xac5b3aeba5b2qs2r5qpe2deae7cdX/.Xd3c3b5a2X7.Xbab6ae3abab3q2r5q2pe2dce3cbcXcXcd3X/Xc2a2b6a2X9.Xab7ae6ap2qr5q3pe2d2c6bXb2c3d2X/.3X6a2X12.X2b6ae4a2p2abp3q5ped2c11b3c2dX/3.X2a4X12.2Xd8ae2ae4apq8pqedc4b7a6b2X/4.2X15.X3dc7a5eaX2pqps5pqedc4b6a8h2X/20.X4db6aef4eX.2Xaedc3aeae2c2b8ah7gX/20.Xc2dc5a2ef3e2X4.Xedc2baeaea2b5a6eWeW3X/20.Xa3ca4Xe3feX6.Xedc2bae2ae6ae5hXW2X2W/21.Xc3e2X2.X2feX7.Xea5e2a3X2a2ehgh4g3hX/21.Xe5hX.X2e2f2X5.Xce5heX3.2X3e9gX/21.X5hgX2.X3fefX4.Xe5hgeX4.Xe2f2e2g5X/21.Xh6gX.Xf4eX4.Xeh6gX5.Xf4eX/22.X5gX2.Xf3eX5.XaX5gX6.Xf3eX/23.X2e2X4.4X7.X.X2e2X8.X2eX'],
 howl0:[-43,-36,'36.X/35.Xr2X7.2X2.2X/34.X.Xrs3X3.Xrs2X2sX/33.Xc3X4s2X2.Xp5s2X/32.3Xr8s2X.X7sX.3X/31.Xcd2X3sr4sesXsr2s2r3eX3d2X/30.3Xp5s4rec8e9d8X/29.Xcd2X3d7re3c4de6dc2X7d2X/28.X.Xa2dcds8r3e2abcde4dcXEiXd4ch2X/27.Xd3X3d11r2s2e2abde4cX3bc2b3hgX/13.2X10.X.Xa3dcds2r2c5r6s2e2ae3c6b3h2gX/12.X2d7X2.Xc3X4d5c2r2qr7sed2e3c3b2a3h2geXW/12.Xa8d4Xc2dc3d4c4r2q4s3red3c4b4a2gWeWX/13.X12d2e2d7cr5q2s5redc5b4a3emXhWX/12.Xd9cd2e2d2e6cq2cb2qrs4r2qea6b3ae2mhW2hgX/11.X3d6c2be6de5c4b3qs2r5qe4b4ae3h4gX/10.X3dc7be8de2c5b4q2r5qpeb6aeh6gX/8.2X3d2c6be10dec4b2q3br5q2peb6ae5g2X/7.X4d2c2b5ae5d4cde8b2qp3q4pe6a7X/6.X4d2c3b5ae2dcd5cae4b2abqpq9p4eaX/5.X3d2c4b4a3X5c4bae4b2abqpqes11pX/3.2X3d2c3b4a2X2.Xaba6badeb4a2babpsr2pq6p2qX/2.X2d3c3b5aX5.Xbca2b5ae9aps2r2q5p3qX/.Xd3c4b4a2X6.Xa2b7ae4a2X2aXps2rq7p3qX/Xc2a2b6a2X9.Xa2b6ae4aedapredcrq7p3qX/.3X7aX12.X4b4ae2a3e3aXedr2q3p2X4p2qX/3.X2a5X11.2Xd8a5ec4Xesr2q2pX2.X3p2qX/4.2X15.X3dc7a6eX2.Xpsr2b2pX3.X3p2qX/20.X4db6aef4eX3.Xedc2baX4.X3e2fX/20.Xc2dc5a2ef4eX5.Xdc2baX5.X4eX/20.Xa3ca4Xe3fe2X6.Xdc2baX5.X4efX/21.Xc3e2X2.X2feX8.Xa4eX6.X4eX/21.Xe5hX.X2e2f2X7.X5hX5.X2e2f2X/21.X5hgX2.X3fefX5.X5hgX5.Xe3fefX/21.Xh6gX.Xf4eX5.Xh6gX5.Xf4eX/22.X5gX2.Xf3eX7.X5gX6.Xf3eX/23.X2e2X4.4X9.X2e2X8.X2eX'],
 howl1:[-41,-42,'57.3X/46.X9.Xd3X/42.2X.XsX7.X2d2XgX/41.X2s2X2sX5.X3d2hX/31.2X8.Xp2sX3s5X3d2hgX/30.Xrs2X7.X4srsX6dchge.W/29.X.Xp2sX6.Xpr2s2e6dc2hgeW.2X/28.Xr3Xp2s2X5.X2re5dXdcbhgaemXWhX/27.X.Xrs2X4s2X3.Xr3e3d2X2c2hgeWm2hgX/26.Xr3Xp2s2r4s2X.X2e2ced4cb2ae2m2h2gX/27.Xrd2X3s2r5sXec3e6cb2ae2mW3gX/26.X.Xa2sr2s4r5s3e7cbae4h2gX/25.Xc3X3s8rs2e3d2e3c3bae2h3gX/26.X2ds2rd7r2e2db2a2cec4bae5gX/24.3Xa3dcq6re2d3a4e6bae3g2X/23.Xc2dXdcdcq3r2qec2a4e2a5b3aeg2X/24.Xa2dcb2cp3r3q3e4se4ab4a2X/22.4X3dacrcab2r3q3s4re8acX/21.Xc3d2cdca2cXb5q2s5rqe7aX/22.Xa2ed3cXcbd5qrs4r4q2e3a2X/22.2X2d2e2cdcbqs3b2qs2r5q2pqeaeX/21.X6de2cdcbc2b3q2r5q3pqpepX/20.X8debd2bcb4qr5q7pX/12.2X3.3X10dec3b3q2bp3q5ps3pX/11.X2d3X2de7dcdbebc3baba2q7prq3pX/11.Xa6dec3d5cdebcb3abp2q6p2q4pqX/12.X5dce3cd3cbcae3b3abp2qes2pr2q4p2qX/11.Xd6ceabac5bade2b4ababps2r2q4p4qX/10.X3d4c2beac5b3ae2b2a2XbXbps2r2q5p3qX/8.2X3dc6baebab6ae3ae2Xadaps2rq7p3qX/7.X4d2c4b3aeab7ae3adedcaredcrq2p2X3p3qX/6.X4d2c2b6a2X2b6ae4ae2babedc2q2pX.X4p2qX/5.X3d2c4b4a3Xd8ae2a3e4aedr2qpX3.X3p2qX/3.2X3d2c3b5a2X3dc7a5ec3XaXsr2baX4.X3p2qX/2.X2d3c3b5a3X4db6aef4eX3.2Xdc2baX4.X3e2fX/.Xd3c4b4a2X2.Xc2dc5a2ef3e2X5.Xdc2baX5.X4eX/Xc2a2b6a2X4.Xa3ca4Xe3feX7.Xdc2baX5.X4efX/.3X7aX7.Xc3e2X2.X2feX8.Xa4eX6.X4eX/3.X2a5X8.Xe5hX.X2e2f2X7.X5hX5.X2e2f2X/4.2X13.X5hgX2.X3fefX5.X5hgX5.Xe3fefX/19.Xh6gX.Xf4eX5.Xh6gX5.Xf4eX/20.X5gX2.Xf3eX7.X5gX6.Xf3eX/21.X2e2X4.4X9.X2e2X8.X2eX'],
 fall:[-38,-30,'42.6X4.3X/41.X6s4X3d2X5.2X/36.6X3e2se9d5X2dX/32.4X2se3c3d3e6d2c6d2c2X/31.X7s3e2ab3de4d3cXcd3cbh2X/30.2X10s2e3abe5c2X2bcb4hgX/28.2Xd6s5r2s3eace3c5b3h2g2X/27.X2d3s7r5sed2e3c3b2a2h2gae.W/26.Xdc3sdc5r6sed4c3b4agaWeW.X/24.2X2db2dc6r5s2reac6b3a3e3mXhX/23.X5da2c6r3s5re6b3ae4m2hWhX/21.2X5dcX2c5r3s4r2qe5b3ae5hW2gX/20.Xc5d2cdcr3c2rps3r4qec7aeh7gX/21.X3d5cdc2bc3q3r4qpe7ae7g2X/21.Xe2de4cd3br9q3pe5a4X3g2X/20.X6d4c2b2q3br4q5p3e2aX3.3X/18.2X5dc2dc8bqpq6p2s3p2eqX/16.2Xde2d5cbe2bc3ab2q7p2r2s3p3q2X/11.2X2.X2ded5cbcade2b3a3qea4p2q2r2s4p3qX/10.X2d2X3deda6ba2deb3a4b3pqp4qrs5p3qX/10.X6dce2c5b2ac2deb4abq6p4qrs5p3qX/9.2X5d2cecbab5a2c2d4eab3peX4p3qrsX5pqf2X/8.X3d5cbea2b6a3c2d2ed5a2X2e4a2bcd2X5e2f2X/6.2X4d4c3be7a3b2cd2e2b4a2Xbae4a2bcd2X3e3fefX/4.2X4d2c6b2aX5a6bcde2ae2aX.Xba3X4abcdeX7eX/2.2X5d3c5b3a3X4a6bc6e3XaX2f3X2a2be5h3eX/.X5d2c4b6aX3.3X5a3bX5he2fe3fef2X2ae5hg2eX/X2d4c5b6aX7.X6ae5hg4ef4eX.2Xeh6gX/X2a5b8a2X8.X6aeh6g3ef3eX4.Xe5gX/.2X10a3X11.X6ae5g5Xe2X6.2X2e2X/2.X6a4X15.6Xa3e2X5.X10.2X'],
 dead:[-41,-17,'39.8X/35.4X8s4X/31.4X13se2s2X/27.4X3ds3d9sec2e2s3X/25.2X10d3s8recd2e3sX/24.X11d9r4sea2de3s2X/23.2X7d3c3rc4r7seacd3ece4X/11.X10.X5d2e8c4r7srseab2d2ece3dX/10.Xc3X3.5X7d2e6c4r4s5rqeabcede5dX/11.X3d3X3de5d2c3d3e2cb4c2d5cbca2eabe2dc5d2X/8.4X9decd5cbc4d2e3bc2d4c4baedeace7cde2X/5.3X5d3c3d2ce5c2ba3c4d2e2bad2c5b2ae2d2e3cbc3Xc2de3X/3.2X8d7cbea6bab5c3d3e2cb5e2aed4c7b3c4dX/.2X6d4c3b2c3beca4b2a6b3c3d2be5heaed2c13b2cb2X/X4d4c11baec2b5aba8b2cae5hgebedc5b4a8h2X/X2a2c9b3ab3aeab16a2b2eh6g2ec4b6ah7gX/.2Xab16a2X21ae5g2edc3b11ae3X/3.X15a2X2.X8ae3X2e2X10eaea2b6a6e2WXW']
}
const wolfCoats=[
 {a:'#62708f',b:'#99a8c6',c:'#cdd8ea',d:'#f2f7fd',e:'#4b5673',f:'#7986a2',g:'#b9c5da',h:'#ffffff',p:'#8d9ab4',q:'#c9d4e6',r:'#f1f6fc',s:'#ffffff',m:'#4b1029',n:'#8f1a30',E:'#3fb4f0',i:'#c8f2ff',W:'#fffbe8',X:'#0b0d1b'},
 {a:'#1c1e2e',b:'#32364d',c:'#505872',d:'#7681a0',e:'#131522',f:'#262a3d',g:'#3b4058',h:'#5f6786',p:'#0c0d16',q:'#171926',r:'#272a3b',s:'#414659',m:'#4b1029',n:'#8f1a30',E:'#ffb03a',i:'#fff0b0',W:'#fffbe8',X:'#0b0d1b'}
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
