// The Gorgon. A perfect parry throws her gaze straight back, and one of the snakes
// that bite turns to stone. Miss the moment and the shield has to stay up for as
// long as the gaze lasts. Offsets are from her coils.
const gorgonX=98,gorgonKnight=28,gorgonHP=700
const gorgonTurns=[['bites','gaze','bites','sweep'],['bites','sweep','gaze']]
const biteWind=.95,gazeWind=1.15,sweepWind=.9,sweepGap=.85,shriekTime=1.5
const stunFall=.5,stunRise=2.3,stunEnd=2.75
const gorgonLean={idle:0,gaze:-7,coil:9,lash:-14,hide:11,slump:-40}
// Four snakes for hair, from the root to the head. Every one of them bites.
const hair=[
 [[-6,-73],[-17,-78],[-22,-70],[-30,-70]],[[-4,-76],[-9,-89],[-19,-92],[-25,-87]],
 [[1,-77],[2,-90],[11,-96],[10,-105]],[[4,-73],[15,-79],[21,-70],[31,-74]]
]
function biteBeat(o){return o.raged?.46:.56}
function biters(o){return [0,1,2,3].filter(i=>!o.stone[i])}
function startGorgon(o){
 slamBeats=[];comboTimes=[];slamTime=Infinity;openingStart=Infinity;openingLength=0;cycleTime=Infinity
 o.clock=0;nextGorgonAct(o)
}
function nextGorgonAct(o){
 const turns=gorgonTurns[o.raged?1:0],kind=turns[o.turn++%turns.length]
 o.act={kind,t:0}
 if(kind==='bites'){
  const jaws=biters(o)
  o.act.bites=jaws.map((snake,i)=>({snake,at:biteWind+i*biteBeat(o)}))
  o.act.clean=true
 }else if(kind==='sweep')o.act.sweeps=o.raged?[sweepWind,sweepWind+sweepGap]:[sweepWind]
 else if(kind==='gaze'){
  // Enraged she looks twice: a glance, then the full stare.
  const looks=o.raged?[[gazeWind,.45],[gazeWind+1.05,1.15]]:[[gazeWind,1.15]]
  o.act.looks=looks.map(([at,long])=>({at,end:at+long,cut:false}));o.act.end=looks[looks.length-1][0]+1.15;o.act.burn=0
 }
}
// How long he has to cut whatever she has left lying in front of him.
function gorgonOpening(o){
 const a=o.act
 if(a.kind==='bites'){const last=a.bites[a.bites.length-1].at;return [last+.04,last+.85]}
 if(a.kind==='sweep'){const last=a.sweeps[a.sweeps.length-1];return [last+.06,last+1.05]}
 if(a.kind==='stunned')return [stunFall-.05,stunUp(a)]
 return [9,9]
}
function stunUp(a){return a.short?stunRise-.35:stunRise}
function gazing(o){const a=o.act;return a?.kind==='gaze'&&a.looks.some(l=>!l.cut&&a.t>=l.at&&a.t<l.end)}
function advanceGorgon(o,dt){
 const a=o.act,prev=a.t,u=player
 o.clock+=dt;a.t+=dt
 const crossed=t=>prev<t&&a.t>=t,[,shut]=gorgonOpening(o)
 for(const b of a.bites||[]){
  if(crossed(b.at-.5))noise(5200,7400,.3,.1)
  if(crossed(b.at-.21))beep(880,1240,.09,.085)
  if(crossed(b.at-.1))noise(2600,700,.1,.2)
  if(!crossed(b.at))continue
  beep(300,110,.05,.1,'square');u.clash=0
  if(u.y<=floor-24&&!guardingNow(u)){a.clean=false;continue}
  incoming(10,false,false)
  if(u.clash<=0)a.clean=false
  else if(a.kind==='bites'&&a.clean&&b===a.bites[a.bites.length-1]){
   // Every one of them turned aside. She goes down as if from her own gaze, for less time.
   o.act={kind:'stunned',t:.2,snake:null,short:true};note('STAGGERED',1.2)
   shakeAge=0;shakeStrength=3.4;noise(300,60,.35,.45);beep(900,160,.3,.1);return
  }
 }
 if(a.kind==='bites'){if(a.t>shut+.3)nextGorgonAct(o)}
 else if(a.kind==='sweep'){
  a.sweeps.forEach((at,i)=>{
   if(crossed(at-.66))beep(180,420,.5,.12)
   if(crossed(at-.13))noise(700,2400,.2,.32)
   if(!crossed(at))return
   noise(500,80,.25,.35);shakeAge=0;shakeStrength=2
   for(let k=0;k<9;k++)gorgonBit(u.x-8+k*5,floor-1,(k-4)*9-20,-20-Math.random()*40,k%2?'#8fae9c':'#5f8074')
   if(u.y>floor-13)incoming(20,true)
  })
  if(a.t>shut+.34)nextGorgonAct(o)
 }else if(a.kind==='gaze'){
  if(crossed(.12))beep(190,760,gazeWind-.15,.1,'triangle')
  for(const look of a.looks){
   if(crossed(look.at-.21))beep(1180,1760,.1,.1)
   if(!crossed(look.at))continue
   beep(520,392,look.end-look.at,.09,'sawtooth');noise(3000,1500,look.end-look.at,.12)
   if(!guardingNow(u)||!u.sharp||u.guard<guardWindow-perfectWindow)continue
   // Parried like anything else: her own look comes back at her.
   look.cut=true;u.guard=0;u.guardAge=Infinity;blockInputs.clear()
   u.stamina=Math.min(maxStamina,u.stamina+tick);u.charges=Math.min(3,u.charges+1);u.clash=.3;u.stunFlash=false
   note('PERFECT',.45);sparks(u.x+2,u.y-9);ringSteel();freeze=.058;shakeAge=0;shakeStrength=2.6;hud()
   if(look===a.looks[a.looks.length-1])return reflectGaze(o)
  }
  if(gazing(o)){
   if(guardingNow(u)){a.burn=0;if(Math.random()<dt*50)gorgonBit(u.x+13,floor-15+Math.random()*8,20+Math.random()*50,-50+Math.random()*80,Math.random()<.5?'#fff8b0':'#ffd23c')}
   else{
    // Every moment in the open turns a little more of him to stone.
    a.burn+=dt
    if(a.burn>=.12){a.burn-=.17;stonePlayer(o,5)}
   }
  }
  if(a.t>a.end+.45)nextGorgonAct(o)
 }else if(a.kind==='stunned'){
  if(crossed(.14)){
   const k=a.snake
   if(k!==null){o.stone[k]=1;o.setAge[k]=0}
   noise(900,200,.35,.4);beep(1400,180,.3,.12);freeze=.07;shakeAge=0;shakeStrength=4;impactAge=0
   const loss=Math.min(o.hp,30),high=o.hp>bossMaxHP/2;o.hp-=loss;hud()
   numbers.push({x:o.x-6,y:floor-88,dir:1,age:0,value:loss});note('STAGGERED',1.2)
   for(let i=0;i<14;i++)gorgonBit(o.x-14+Math.random()*18,floor-84+Math.random()*16,-40+Math.random()*80,-50+Math.random()*50,i%2?'#cfd6cc':'#fff8b0')
   if(!o.hp)return
   if(high&&o.hp<=bossMaxHP/2){rouseGorgon(o);return}
  }
  if(crossed(stunFall))noise(300,70,.2,.25)
  if(a.t>stunUp(a)+stunEnd-stunRise)nextGorgonAct(o)
 }else if(a.kind==='shriek'){
  if(crossed(.35)){
   // The stone cannot hold them any longer.
   note('ENRAGED',1.1);o.raged=true;shakeAge=0;shakeStrength=5
   beep(1500,520,.9,.12,'sawtooth');beep(1130,390,.9,.1,'sawtooth');noise(4200,900,.9,.3)
   o.stone.forEach((s,i)=>{if(s)for(let k=0;k<12;k++){const [x,y]=hairPath(o,i)[3-k%3];gorgonBit(x,y,-50+Math.random()*100,-60+Math.random()*50,k%2?'#8d9690':'#cfd6cc')}})
   o.stone=[0,0,0,0]
  }
  if(a.t>shriekTime)nextGorgonAct(o)
 }
}
function stonePlayer(o,loss){
 const u=player;loss=Math.min(loss,u.hp)
 u.hp-=loss;u.hurt=.1;u.hurtAge=9;u.hurtPower=5;u.hitFrom=1;u.attackQueued=false;u.stoned=.12;shakeAge=0;shakeStrength=1
 numbers.push({x:u.x,y:floor-30,dir:-1,age:0,value:loss});noise(1500,300,.09,.3);beep(240,120,.08,.12,'square')
 for(let i=0;i<4;i++)gorgonBit(u.x-6+Math.random()*12,u.y-4-Math.random()*18,-30+Math.random()*30,-30,'#a9b2a8')
 hud()
}
function reflectGaze(o){
 const jaws=biters(o)
 o.act={kind:'stunned',t:0,snake:jaws.length>1?jaws[0]:null}
 beep(500,1900,.2,.14)
}
function rouseGorgon(o){
 if(o.raged||o.act.kind==='shriek'||o.hp>bossMaxHP/2)return false
 o.act={kind:'shriek',t:0};o.turn=0;return true
}
function gorgonContact(u,o){
 const [from,to]=gorgonOpening(o),t=o.act.t
 if(t<from||t>=to)return false
 o.hitAt=o.act.kind==='stunned'?[o.x-22,62]:[u.x+30,30];return true
}
function gorgonDanger(o){
 const a=o.act
 return a?.kind==='sweep'&&a.sweeps.some(at=>a.t>at-.72&&a.t<at+.03)
}
let gorgonBits=[]
function gorgonBit(x,y,vx,vy,color){gorgonBits.push({x,y,vx,vy,color,life:.3+Math.random()*.4})}
function updateGorgon(o,dt){
 for(const s of gorgonBits){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=230*dt;s.life-=dt;if(s.y>floor){s.y=floor;s.vy*=-.3;s.vx*=.6}}
 gorgonBits=gorgonBits.filter(s=>s.life>0)
 player.stoned=Math.max(0,(player.stoned||0)-dt)
 for(let i=0;i<4;i++)o.setAge[i]+=dt
 o.jolt+=dt
 if(!player.hp)petrifySounds(dt)
 // The hair trails behind wherever her head goes.
 o.trail+=(gorgonLean[gorgonPose(o).kind]-o.trail)*Math.min(1,dt*9)
 if(!o.hp&&deathAge>=crumbleStart&&deathAge-dt<crumbleStart){
  noise(500,60,.7,.55);beep(90,28,.5,.3);shakeAge=0;shakeStrength=4.5
 }
}

function gorgonPose(o){
 const calm=reduced.matches?0:1,a=o.act,p={kind:'idle',dx:0,dy:round(calm*Math.sin(time*2.1))}
 if(!a||!o.hp)return {...p,kind:o.hp?'idle':'hide',dy:0}
 if(!player.hp)return {...p,kind:deathAge<.95?'gaze':'idle',dy:deathAge<.95?-3:0}
 const s=a.t
 if(a.kind==='bites'){
  const [from,to]=gorgonOpening(o)
  if(s>a.bites[0].at-.45&&s<to)p.kind='lash'
  if(s>from&&s<to)p.dx=calm*Math.sin(s*40)*.6
 }else if(a.kind==='gaze'){
  p.kind=s<a.end+.1?'gaze':'idle';p.dy=s<gazeWind?-round(3*easeStep(s,.1,.6)):-3+round(calm*Math.sin(s*60)*.5)
 }else if(a.kind==='sweep'){
  const next=a.sweeps.find(at=>s<at+.12)
  if(next!==undefined)p.kind=s<next-.12?'coil':'lash'
 }else if(a.kind==='stunned'){
  p.kind=s<.14?'gaze':s<stunFall-.1?'hide':s<stunUp(a)?'slump':s<stunUp(a)+.18?'hide':'idle'
  if(p.kind==='slump'){p.dy=round(calm*Math.sin(s*5)*.8);p.dx=-6}
 }else if(a.kind==='shriek'){p.kind=s<.35?'hide':s<1.2?'gaze':'idle';if(s>.35&&s<1.1)p.dx=calm*Math.sin(s*90)*1.2}
 if(o.jolt<.16)p.dx+=3*(1-o.jolt/.16)**2
 return p
}
function leanPoint([x,y],degrees){
 const a=degrees*Math.PI/180;x-=4;y+=28
 return [x*Math.cos(a)-y*Math.sin(a)+4,x*Math.sin(a)+y*Math.cos(a)-28]
}
// Four control points for one snake, in arena units.
function hairPath(o,i){
 const p=gorgonPose(o),lean=gorgonLean[p.kind],still=reduced.matches||!o.hp?0:1,stone=o.stone[i],a=o.act
 const rise=a?.kind==='gaze'?easeStep(a.t,.1,.6)*(1-easeStep(a.t,a.end||9,(a.end||9)+.3)):0
 const path=hair[i].map((q,k)=>{
  const f=k/3,[x,y]=leanPoint(q,lean+(stone?0:(o.trail-lean)*f)),sway=stone?0:still*f*(p.kind==='slump'?1.2:2.6)
  return [o.x+p.dx+x+sway*Math.sin(time*2.3+i*1.9+k)-rise*3*f,floor+p.dy+y+sway*Math.cos(time*1.9+i*1.3+k*.8)+(p.kind==='slump'?9*f*f:0)-rise*2*f]
 })
 const b=(a?.bites||[]).find(b=>b.snake===i)
 if(b&&o.hp){
  const s=a.t-b.at,last=a.kind==='bites'&&b===a.bites[a.bites.length-1],hold=last?gorgonOpening(o)[1]-b.at:.1
  // Rear back, strike, and either slip home or lie where it fell.
  const let_go=player.hp?1:1-easeStep(deathAge,0,.22),back=let_go*(s<0?easeStep(s,-.44,-.24):0),out=let_go*(s<0?easeStep(s,-.1,0)**2:1-easeStep(s,hold,hold+.24))
  const [root]=path,limp=last&&s>.06?easeStep(s,.06,.2)*(1-easeStep(s,hold-.12,hold)):0,hit=[player.x+17,floor-15+limp*11+(limp&&still?Math.sin(s*30)*.6:0)]
  const sag=1-limp*.55,aim=[root,[root[0]+(hit[0]-root[0])*.42,root[1]+(hit[1]-root[1])*.2-7*sag],[root[0]+(hit[0]-root[0])*.8,root[1]+(hit[1]-root[1])*(.62+.33*limp)-3*sag],hit]
  for(let k=1;k<4;k++){
   const poise=[root,[o.x-22,floor-92],[o.x-36,floor-83],[o.x-45,floor-70]][k]
   path[k][0]+=(poise[0]-path[k][0])*back*(1-out);path[k][1]+=(poise[1]-path[k][1])*back*(1-out)
   path[k][0]+=(aim[k][0]-path[k][0])*out;path[k][1]+=(aim[k][1]-path[k][1])*out
  }
  path.strike=Math.max(back,out)
 }
 return path
}
function curve(P,n=8){
 const Q=[P[0],...P,P[P.length-1]],out=[]
 for(let i=1;i<Q.length-2;i++)for(let k=0;k<n;k++){
  const t=k/n,[a,b,d,e]=[Q[i-1],Q[i],Q[i+1],Q[i+2]]
  out.push([0,1].map(j=>.5*(2*b[j]+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-e[j])*t*t+(3*b[j]-a[j]-3*d[j]+e[j])*t**3)))
 }
 out.push(P[P.length-1]);return out
}
function blot(x,y,r,color){
 const R=Math.ceil(r)
 for(let j=-R;j<=R;j++){const w=r*r-j*j;if(w>=0){const q=Math.sqrt(w);box(x-q,y+j,Math.max(1,round(2*q)),1,color)}}
}
const snakeTones=['#123230','#1f5a48','#39885a','#79bd6a','#c8e88c'],rageTones=['#0c0b14','#1c1a28','#34303e','#5c5460','#f0b040'],stoneTones=['#2c3238','#565f62','#838c8a','#aeb5ac','#dadccc']
function thick(P,w,tones,taper){
 // Outline first, then a dark body, then light along the upper edge.
 const n=P.length,r=P.map((_,i)=>w/2*(1-taper*i/(n-1)))
 P.forEach(([x,y],i)=>blot(x,y,r[i]+1,ink))
 P.forEach(([x,y],i)=>blot(x,y,r[i],tones[1]))
 P.forEach(([x,y],i)=>blot(x-r[i]*.16,y-r[i]*.2,r[i]*.76,tones[2]))
 P.forEach(([x,y],i)=>blot(x-r[i]*.34,y-r[i]*.42,r[i]*.46,tones[3]))
 P.forEach(([x,y],i)=>{if(i%4<2)box(x-r[i]*.5,y-r[i]*.75,1,1,tones[4]);else if(i%4===2)box(x+r[i]*.2,y-r[i]*.1,1,2,tones[1])})
}
function drawSnake(path,tones,open,stone){
 const reach=Math.hypot(path[3][0]-path[0][0],path[3][1]-path[0][1]),P=curve(path,Math.max(8,Math.ceil(reach/3))),n=P.length;thick(P,6.6,tones,.36)
 const [X,Y]=P[n-1],[px,py]=P[n-4],a=Math.atan2(Y-py,X-px),co=Math.cos(a),si=Math.sin(a),up=co>=0?-1:1
 const at=(x,y)=>[X+x*co-y*si,Y+x*si+y*co]
 const wedge=(len,off,w,grow,col,end=.55)=>{for(let k=0;k<=len;k+=.5){const [x,y]=at(k,off*(k/len));blot(x,y,Math.max(.6,w*(1-end*(k/len)**2))+grow,col)}}
 if(open){
  wedge(6,up*3.4,2.3,1,ink);wedge(5,-up*3.4,1.6,1,ink);wedge(5,0,1.6,.4,'#8a2038')
  wedge(6,up*3.4,2.3,0,tones[2]);wedge(5,-up*3.4,1.6,0,tones[1]);wedge(4,up*3.8,1.1,0,tones[3])
  for(const k of [3,5.4]){const [fx,fy]=at(k,up*1.7);box(fx,fy,1,2,'#fff7db')}
 }else{
  if(!stone&&Math.sin(time*3+path[0][0]*2.1+path[0][1])>.72){const [tx,ty]=at(8,0),[ux,uy]=at(10.5,1);line(tx,ty,ux,uy,'#ff5a6a')}
  wedge(5.4,0,3.1,1,ink,.4);wedge(5.4,0,3.1,0,tones[1],.4);wedge(5,up*.8,2.4,0,tones[2],.4);wedge(3,up*1.5,1.1,0,tones[4])
 }
 const [ex,ey]=at(2.6,up*(open?2.4:.6));box(ex,ey,2,2,stone?tones[0]:ink);if(!stone)box(ex,ey,1,2,'#ffe45c')
}
function tailPath(o){
 const x=o.x,f=floor,a=o.act,still=reduced.matches||!o.hp?0:1,wag=still*Math.sin(time*1.6)*2
 const rest=[[x+20,f-5],[x+30,f-4],[x+38,f-8-wag*.4],[x+41+wag*.4,f-19]]
 if(a?.kind!=='sweep'||!o.hp)return {path:rest,front:false}
 const s=a.t,[,shut]=gorgonOpening(o),i=a.sweeps.findIndex(at=>s<at+.3),at=i<0?a.sweeps[a.sweeps.length-1]:a.sweeps[i],last=at===a.sweeps[a.sweeps.length-1]
 const lay=[[x-14,f-4],[x-36,f-3],[x-58,f-3],[player.x-9,f-4]],high=[[x+18,f-6],[x+34,f-10],[x+38,f-30],[x+26,f-46-wag]]
 const q=s-at
 if(q<-.13){const g=easeStep(q,-.72,-.4);return {path:rest.map((p,k)=>[0,1].map(j=>p[j]+(high[k][j]-p[j])*g)),front:false}}
 // It comes round low, reaches full stretch as it lands, and is drawn in again.
 const g=(player.hp?1:1-easeStep(deathAge,.05,.32))*(q<0?((q+.13)/.13)**1.4:1-(last?easeStep(s,shut,shut+.26):easeStep(q,.08,.26)))
 if(g<=.02)return {path:rest,front:false}
 const wob=last&&q>.1?still*Math.sin(s*26)*.7:0
 return {path:lay.map((p,k)=>[lay[0][0]+(p[0]-lay[0][0])*g,p[1]+(k===3?wob-3*(1-g):0)]),front:true}
}
const gorgonParts={
 base:[-27,-23,'22.14X/16.6X14d6X/12.4X26d4X/10.2X2a30d2a2X/9.X4ea2d21c5da4eX/8.X6e2a8c12b4c2a5edX/7.X9e8a8b8a4e5dX/6.X5eb3d9e8a11ebd3cbaX/6.X2e4db3d25e3db2c2baX/6.Xe5d3cb4d3eb7ebe6db2d4c2b2aX/6.Xed8cb2c5db7db4d3cb4c3b2a3X/4.2X2a36c4b3ad2a2X/3.X3eaea3b2s4b20c5br2s5a4eX/2.X5e6as2b2s4b6c12b2sb2as4a5edX/.X7e9as2ar2ab2s2br3b2s2bar3as6a4e5dX/X5eb3de15as7as12a5ebd3cbaX/X2e4db3d2e32a5e3db2c2baX/Xe5d4cdb3e26a3edb4d4c2b2aX/Xed9cdb9db2d6a3db10dcb6c3b2aX/.X17c5db11db3d12c4b2aX/.Xea3b2s4b34c6b2s3aX/2.X5asr5b26c10br2as2aX/3.2X8a2s3br23br4b2s6a2X/5.2X7as9a2s4ar5a2s10as4a2X/7.3X15as11as12a3X'],
 idle:[-36,-79,'32.7X/30.2X7nX/28.2X3n6mkX/27.X3n9lX/26.X2n2l10kX/27.X4k8fX/26.Xj4f4i3hgfX/26.X4j3i3h3gfX/26.X3fi3f3h3gfX/26.Xj2w2ih2wh2g3fX/27.X2v3h2v3g3fX/27.Xj4h4g3fX/27.Xj2h4g5fX/27.Xji4g6fX/28.X2g8fX/29.X3t5fX/30.X7fX/6.Xn21.3X4fgf5X/2.2X.XjiX19.X2nfji2g3f3nmX/.Xnj2XjfX18.Xf3nfhg4fn2mkfX/.Xj2iXjfX17.X2jf2mfj4fm3lkfiX/2.X2hfjfX16.X2j2if2l4f3l3kfgfX/.2Xj2fjfX15.X2jihg2f2l2f2l4kfg2fX/X2j3fi2fX13.X2jihg3f9k5fjX/Xn2h4fhf2X10.X2jihg5f6k2f2qp2f2jX/.2X2fji3fXn2X7.X2jihg3f3q6f3qpo2f2ijX/3.Xji4f4n2X4.X2jihg3f10q4pofh3ijX/2.Xji3fX3nm3n2X.X2jihg2f2X11p4o2f4hjX/2.Xif4Xn5mn2mX2jihg2fX.Xqo6p7oX2f4hiX/3.nX3.Xn7lkfjihg2fX2.Xq14o3Xf2hghiX/9.X3klkl2kfihg2fX4.X12ofX3.X5gfX/10.2X6kfhg2fX6.X2f6o4fX4.Xg4fX/12.2X3k5fX7.Xjh6fg2fX5.Xf2n2fX/14.3X4fX8.Xjh7g2fX4.X3nmkX/17.4X9.Xji6g3fX4.X3nlkX/30.Xjhg8fX3.X2n2mlkX/31.Xg9fX3.X2nm2lkX/30.Xfi9fmX2.Xn2ml2kX/29.X2n9f2nX.X2nm2l2kX/28.X11n3ml2Xnm2l2kX/27.X3n11m2lkXn2l3kX/27.X2n4m10lk2X3fkX/28.X2m11l3kX4jX/28.Xn3l12kXf2i2fX/28.Xn15kfj2fjfX/29.X14kfj2f2jfX/30.4X11fj2fjihX/34.Xdc3r3cfjifjf2gfX/34.Xe7cfi2fjfX2fX/35.Xd7cn2fj2f2Xn/36.X3c3r3cfi2fX/36.Xe9cfn2aX/37.X10c2baX/38.X9c2baX/38.Xe8c2baX/38.Xec3r4c2b2aX/38.X2e7c2b2aX/38.X2ed6c2b2aX/38.X2ed6c2b2aX/38.X2ed6c2b2aX/38.X2e3r3c3b2aX/38.X2ed5c3b2aX/37.X3ed4c4b2aX/37.X2e2d3c4b3aX/37.Xe3d2c5b3aX/38.Xd4c4b4aX/38.Xe3c4b4aX/38.Xe5b6aX/39.Xb9aX/40.X8aX/41.3X3a2X/44.3X'],
 gaze:[-40,-82,'60.nX/56.2X.Xji2X/55.Xnj2XjfXjXn/55.Xj2ifj2fifX/32.5X19.Xhg5fX/29.3X5nX18.Xj6f2X/5.n21.2X4n4mlX18.X4f3jiX/4.2X2.2X16.X3nm6l2kX17.X3f2j3fn/3.X2j2Xjin14.X2n3l7kX18.Xj2g3f2X/2.2XjifXjfX14.Xnl4k6fgX17.2X3f2X/.n2jXhfjifX14.Xm2k3f2i4hgfX15.X2n2fX/.XjifjfjfX15.X3fj2i5h2gfX14.X3nmlX/2.X4fifX15.X3ji3f3h3gfX14.X2n2l2kX/.2X2ji3fX15.X3f2ih2w3g3fX13.X2nml2kX/X3jh2fg2fX14.Xj2w3h2v2g4fX13.X2nml2kX/Xn7f3X14.X2v3h3g5fX12.X2nm2lkX/.5X3f3nX13.Xj2h4g5fX13.X2nml2kX/6.Xf5nX12.Xjf4g5fX14.Xn3l2kX/6.X5nmnX12.X9fX15.Xnl3kX/6.Xnmn4mkX12.2X3t4fX14.Xfml3kX/7.Xl3m3lX14.X5fgf5X8.2Xj2fk2X/8.Xk4lklX12.3X3f2g2f3nmX4.3X3jhgfX/9.Xk2l4kX10.X2nfjh2g3f2nmkf4X4j2ig2fX/10.X6kX10.X3nfg5fm2lkf2if2j3i2g2fX/11.X4kfj10X2f2mfi4f3l2kfh2f2ih2g3fX/12.X2kf2h12jf2l4f2l4k4fh2g3f2X/13.X3fgh6ij4ihfk3lu5k5fg3f2X/14.X3f2g6hi3h3f7k2f2qp4f2X/15.X11fg6f4k2f3qpo2f2X/16.3X13f2q4f2q4po2X/19.9X3f7q3p4oX/28.2X9p6oX/29.Xq2o4p8oX/29.Xq12ofX/30.X10o3fX/31.X3f4o2fg2fX/31.Xjhg4f3g2fX/32.Xi8g2fX/32.Xjh2g7fX/32.Xjg9fX/33.Xg10fX/32.Xfi9f2nX/32.Xn5f4n4mX/31.X4n9m2lkX/30.X3n8m5lkX/30.X2n3m9l3kX/30.Xn2m4l10k2X/31.X4l12kfeX/31.Xn14kfd2eX/32.X7k7f2cdedX/33.5X2fc3r6cdcaX/38.X12cdcX/38.Xe12cbaX/39.Xa3c3r6cbX/40.Xa10c2baX/41.X10c2baX/42.X9c2baX/42.Xe8c2b2aX/43.Xc3r4c2b2aX/42.X2e7c2b2aX/42.X2ed6c2b2aX/42.X3e6c2b2aX/42.X2e2d5c2b2aX/42.X2e3r3c3b2aX/42.X2ed5c3b2aX/41.X3ed4c4b2aX/41.X2e2d3c4b3aX/41.Xe3d2c5b3aX/42.Xd4c4b4aX/42.Xe3c4b4aX/42.Xe5b6aX/43.Xb9aX/44.X8aX/45.3X3a2X/48.3X'],
 coil:[-27,-79,'28.8X/26.2X8n2X/25.X3n6m3nX/25.Xn10lmkX/25.Xm12kX/6.Xn16.Xj11f2kX/3.X.XjiX.X13.Xf3j3i4hg2fX/2.Xn2Xjf2XiXn11.Xj2fi3f3h2g2fX/2.Xjf2jfXjiX12.Xj2w2ihw2h3g2fX/2.XjfjhfjifX12.Xj2v2hvhw2g3fX/.3X3fjifX13.Xji4hv3g3fX/X4jififX14.Xjihgh3g5fX/Xnfh5fX15.Xih4g5fX/.3X2fg2fX15.Xj2g8fX/4.X4fX16.X3t5f2X/5.X3fnX16.X6fX/5.X5nX13.4X5fX/5.X4nmnX10.2X3nfji2gf3X/5.X2n3mlkX7.2X2f2nf2jhg3f2n2X/5.Xn3m3lX6.X4jf2mfhg4fnmlmX/6.X2m3l2kX3.2X2j3i2fmfi4fm2l2kfX/7.X3l3kX.2X3ji2hg2f2l4f3l2kfihX/7.Xn5kfX3j2i2h4f4ku6k4fX/8.X5kfij2i2hg6f9kfg2fX/9.X3kf2gih2g5f3q2f4k7fjX/10.2X5fg4fXf6q4f2q3p2fijX/11.Xj6f4X2q8p2q2p2of3ifX/12.X4f2X3.Xq12p3ofi2hiX/13.4X5.Xp3o5p6oXf5hX/23.2X13o2Xf4hiX/24.X2f11oX.Xfh3gfX/24.Xji2f5o3fX3.X5gX/24.Xji2h7fX5.X2g3fX/24.Xjih5g3fX5.X5fX/24.Xj2h5g3fX5.X2n3fX/23.2Xjgfg6fX5.X2n2mfX/22.Xnfi9fX4.X3n2lkX/21.X3n10fX3.X3n2l2kX/20.X8n6fkX2.X2nml2kX/20.X2nmn6mn3mlX.X2nm2l2kX/20.Xn12m2lk2X2n2l2kX/20.Xnm9lm3lk2Xn2l3kX/20.Xn3lk8l3k2X3f2kX/21.Xl10kl3kX4jfX/21.Xm14k2f2ihfX/22.4X2f8k2fj4fX/25.X2e7fkfj2f2jX/26.Xed3r3cfjfjfjifX/26.Xed5cfjifjfjgfX/26.Xed6cn2fjfX2fX/27.Xe2c3r2c2fj2f2Xn/28.Xd7cfi2fX/28.Xe8cfn2aX/29.X9cb2aX/29.Xe8cb2aX/29.Xed3r4cb2aX/29.X2e7c2baX/29.X2ed6c2baX/29.X2ed6c2baX/29.X2ed6c2b2aX/29.X2e3r3c3b2aX/29.X2ed5c3b2aX/28.X3ed4c4b2aX/28.X2e2d3c4b3aX/28.Xe3d2c5b3aX/29.Xd4c4b4aX/29.Xe3c4b4aX/29.Xe5b6aX/30.Xb9aX/31.X8aX/32.3X3a2X/35.3X'],
 lash:[-42,-77,'31.3X/27.4X3nX/25.2X5nmlkX/24.X3nm4l2kX/23.X2nm2l5kfX/22.X2n2l3k4fhfX/21.X2nl3k2f3i2hgX/22.X3k2f3i3h2gfX/22.X3f3i5h2gfX/22.X3ji3f3h2g2fX/22.X3fi2h2wh2g3fX/22.Xj2w3h2v2g4fX/23.X2v2h5g4fX/23.Xj3h4g4fX/24.Xf3g6fX/25.X9fX4.X/26.Xf3t4f5XmX/27.2X5fg2f3nmf3X/28.2Xfi3g2f2nmkfijiX/27.X2nfhg4fm2lkfh2fX/27.X2nfj5f2l2kfg2fj2X/26.X2f2m5fl4k4fi2j2X/25.X3jf2l2ful4kf2qpf2h3j2X/24.X2j2i2f7k2f2qpof3h4jX/23.X2ji2h2f6kf4qpo2f2g3ijiX/23.Xji2h9f2q4poX3fgi2h2iX/22.X2jih4f6q3p4o3X3f3hgfX/22.Xjihg3f5q3p6oX2.2Xfh4fX/21.X2j2h2fX7p7ofX4.2X3nfX/20.X2jih3fXq12o2fX4.X3nmkX/20.Xjihg2fX.X10o4fX4.X2nmlkX/19.X2jhg2fX3.2X6o2f2g2fX4.Xn2mlkX/18.X2jih2fX5.X6f4g2fX3.X2nm2lkX/14.4X2jihgfX7.X7g4fX3.X2nm2lkX/12.2X4nfihg2fX7.Xj2g8fX3.Xn2ml2kX/10.2X5nmlfg2fX9.Xg10f2X.Xn3l2kX/9.X5n3l2k2fX10.Xj9f3n2Xnl4kX/2.2X3.2X4n3l3kf2X11.X8f2n2mnm2X4fX/.X2j3X2jfn3l5kX12.X2n3f2n6m2lkX4jX/Xnjh2fif2ifl5k2X13.X2n10m3lkXj2i2fX/.2Xf2j2fhg2f3k2X15.Xn7m5l3k4fjfX/.X3jfj5fk2X16.X2n2m6l7kfjf2jiX/X2i2fjfjif3X18.X2nm2l12kfj2f2hiX/.n2XjifjfX22.X3l12k2fjfjfg2fX/2.XjifXjfX22.Xn10k5fjifjhX2fX/2.Xif2XjfX23.X5k5fr3cfi2fjgf2Xn/3.nX.XifX24.6Xab2r5cfnc4fX/7.Xn31.Xab9cfifbX/41.Xa3c3r4cfnbaX/42.Xa10c2baX/43.Xa9c2baX/44.X9c2b2aX/45.X8c2b2aX/45.Xe3r4c2b2aX/45.Xe7c2b2aX/44.X3e6c2b2aX/44.X3ed5c2b2aX/44.X3ed5c2b2aX/44.X2e3r3c3b2aX/44.X2e2d4c3b2aX/43.X3ed4c4b2aX/43.X2e2d3c4b3aX/43.Xe3d3c4b3aX/44.Xd4c4b4aX/44.Xe3c4b4aX/44.Xe5b6aX/45.Xb9aX/46.X8aX/47.3X3a2X/50.3X'],
 hide:[-14,-79,'17.7X/14.3X7n3X/13.Xn2fn5m3nmX/13.Xfjn2f6lmkX/13.X2j2fjf6klX/12.Xfj3fifn4f3kX/11.Xf2j5fi4h2fX/7.3X.Xj4f2jf3h3gfX/6.X3nX2jhfjfh3fh4gfX/5.X3nmkXhf2ji3fn3g3fX/4.X3n2lk2X2fhg2fhf2g4fX/3.X3n2l2k2X6f3g4fX/3.X2nml3kX.Xih2fng6fX/2.X2nm2l2kX3.X2g8fX/2.Xnm2l2kX4.X3t6fX/.Xfn2l3kX5.X7fX/.Xfnl3kX4.4X5fX/X2jf2k2f5X3nfji2gf2X/Xj2i2f2h4j2f2nfjhg3fn3X/Xjghg4hj4ifmfjg4fnmnmX/.X4f4gi2h2f2m5f2ml2kX/2.2X6f2g3f3l3f4lkfiX/4.3X8f4ku6kfgfX/7.2X7f10k3fX/9.2X2f3q2f4k8fX/10.X2q2p3q4f4qp2fjX/10.X2q7p3q3pof3iX/10.Xq12p3of3ijX/11.X3o5p6of5hfX/11.Xf13oXf5hX/11.Xj2f11o2Xf3hghX/11.Xj2i2f5o3fX2.Xf4gfX/11.Xji3h7fX4.X3gfgX/11.Xji2h4g4fX5.Xg4fX/11.Xj2h5g3fX6.X5fX/11.Xjgfg7fX5.X3n2fX/10.Xn10fX5.X3nmkX/8.2X3n9fX4.X3n2lkX/7.X8n6fnX3.X2n2l2kX/7.X3nmn10mkX.X2nml3kX/7.Xn12m3l2X3n2l2kX/7.Xnm13l2kXnm2l2kX/8.X4lk7l4kX3f3kX/8.Xn9k2l3k2X3jfkX/9.X14kX2j2ifX/10.3X3f7k7fX/12.X2ed5f2kfj2f2jfX/13.Xed3r2c2fjfjfjifX/13.Xed6cfifjfjhfX/14.Xd6cfifj2fgfX/14.Xe2c3rcn2fj2fXfX/15.Xd7cfi2f2Xn/15.Xe8cfn2aX/16.Xd8cb2aX/16.Xe8cb2aX/16.Xed3r4cb2aX/16.X2e7c2baX/16.X2ed6c2baX/16.X2ed6c2baX/16.X2ed6c2b2aX/16.X2e3r3c3b2aX/16.X2ed5c3b2aX/15.X3ed4c4b2aX/15.X2e2d3c4b3aX/15.Xe3d2c5b3aX/16.Xd4c4b4aX/16.Xe3c4b4aX/16.Xe5b6aX/17.Xb9aX/18.X8aX/19.3X3a2X/22.3X'],
 slump:[-37,-66,'7.4X/6.X4nX/5.X2nml2kX/3.2X2n2l2kfjX/2.X3nl3kf2jiX/2.Xnml2k2f4ifX/.X2nl2kf4i3hX/.Xnmlkf3i4hgfX/X2nl2kf2i4h2gfX/Xnl2kf2i4h3g2fX/Xm2kf2h2fhfh2g2fX4.2X.2X/.2Xf2hf2hfh2g3fX3.XnmX2j2X/2.Xjifh6g4fX.X3nfji2fX/3.2fh6g5f2X3nlkfih2fX/4.X4fg6fhgf2n2lkfj3fX/5.X10f2g2fml3kfq3fX/6.X4f2t2f2g3f2l2kf3q2fX/7.3Xt3X6fl2kf3qpofX/12.Xn5f2l2kf2q2pofX/11.X3n3flu2kf2q2p3ofX/11.Xnf3l5kfq2p4ofX/11.Xfj2f4k2f2qp4o2fX/10.Xf2jijfk2f2q3p3ofgfX/10.X2ji2h2f2q3p5of2gfX/10.Xj2ih3f3p6of3gfX/10.Xjihg2f2p8of2g3f3X/9.X2jig3fp7o2f2g5f2n3X/9.Xj2ig2fX6o2f3g6f4nmX/9.XjihgfX.X2o3f4g6fn3m2n3X/9.Xjig2fX2.4Xf3g6fn3m4lfe4X/8.X2jig2fX6.X8f3m5l2kf4e2X/8.XjihgfX8.X6f3m3l5kf6eX/8.Xjih2fX9.X4f3m3l5kf3d5eX/8.Xjig2fX9.X3f3m2l6kf9deX/7.X2jhgfX10.X2n2m3l5k2f6c4dcdX/7.X5fX10.Xn2m3l5kfbr12caX/7.X4nfX10.Xn4l5kf2r4cr7c2bX/6.X3n2mkX10.Xnlkl5kf4a2cr8c2baX/6.X2nm2lkX10.Xf6k2X6a9c2b2aX/6.Xn2ml2kX10.Xj3f2kX2.4X2a9c2b2aX/5.X2nm2lkX10.Xjfjfi2fX6.3X8c2b2aX/5.X2nm2lkX10.Xifj2fXfn8.Xe2c2r3c2b2aX/5.Xnm2l2kX10.XiXjfX.X9.Xecr5c2b2aX/5.Xn2l3kX11.n.XfX11.X2e6c2b2aX/6.X3fkX15.n12.X2ed5c2b2aX/5.X3jiX28.X3ed5c2b2aX/4.Xjf2ihX28.X3ed5c2b2aX/4.Xfj4fX27.X2e3r3c3b2aX/4.Xj2f2jX28.X2e2d4c3b2aX/4.XfjfjifX26.X3e2d3c4b2aX/3.Xjfjif2gX26.X2e2d3c4b3aX/3.XifXhfX2fX25.Xe3d3c4b3aX/4.n2Xjf2Xn27.Xd4c4b4aX/6.XifX29.Xe3c4b4aX/7.2X30.Xe5b6aX/8.n31.Xb9aX/41.X8aX/42.3X3a2X/45.3X']
}
const gorgonTones={a:'#123230',b:'#1f5a48',c:'#39885a',d:'#79bd6a',e:'#c8e88c',f:'#3a4a4c',g:'#6d8a7c',h:'#a3c0a0',i:'#d3e4bc',j:'#f6fbdc',k:'#6a4420',l:'#b07a30',m:'#f0bc58',n:'#ffeaa8',o:'#5a2030',p:'#96343e',q:'#d0584a',r:'#d8cf8a',s:'#a89a58',t:'#7a2a3c',u:'#ff5a6a',v:'#fff8b0',w:'#ffd23c',X:'#0b0d1b'}
// The warriors who came before, each caught at the end of his fight.
const fallenParts={
 guard:[-22,-50,'32.2X/31.X2e2X/31.X4e2X/30.X7e3X/30.X3e2d5e2X/19.X9.X4e4d5e2X/16.3XdX8.X3e2d2c5d3e2X/14.2X4daX6.X4e2d4cb2dc3deX/13.X3db3aX6.X3e2d5cb7caX/13.Xdb3a3X6.X3e2d4cb4c3b2aX/12.X2d2a2X3eX4.X3ed2b4cbcbc3b2aX/12.XdcaX5edX3.X3e2dc2bcb2c3b4aX/12.XdbaX3e3daX2.X3ed4c2bc4b3aX/12.XdbaX2e2d2cbX2.X2e2d4cbc4b4aX/12.XdbaX3d3cbaX.X2e2d5c6b2aX/12.Xd2aX2d2c5X.X2ed4c6b4aX/13.XaXd5cbXaX.Xe2d3c6b4aX/14.Xed4c2b2aX.Xe2d3c5b5aX/15.Xdc4baXaX.Xed2c5b6aX/15.Xecb5a5Xd2c4b6aX/15.Xdab5a2X2eXec3b7aX/15.3X5aX3e2dX2bab5a2X/14.X3eX2a2X2e2d2cXe7aX/14.X4e2XeXed2cb2aX4a3X/13.2X7eXecb4aXd3X/12.XdX2e5dXeb3a2X.X/11.XdX3e6dX2a2X/11.XdX3ed6c2XbX/10.X2dX3ed6c2b2aX/9.X2dcX2e2d6c2b2aX/8.X3dbX2e2d5c2b3aX/8.X2dcbXe2d6c2b3aX/8.Xd2cbaX2d5c3b3aX/8.Xdc2baXe4c5b2a6X/8.Xdc2baXe2c7b2aX5eX/8.Xdcb2a2Xd7b3aX3e2daX/8.Xdcba3Xeb9aX4dcaX/7.3XcbXdcXe10aX2d2cbaX/6.X2eXdXdca2X9aX5cbaX/6.X3eXdcaX2d9Xa4c2baX/7.XbdXca2Xdc2baX6aX3c2baX/7.2Xac3Xdc2b3a7Xec2b2aX/6.X2eXabdXc2b3aX6.Xec2b2aX/5.X2e2aX3aXb3aX7.Xed2b2aX/4.X2e2aXdX2aX3aX8.Xedcb2aX/3.Xed2aXd2b2X3aX9.Xedc4X/2.Xeda2Xc2b5aX10.Xe2X4e2X/.XedaXc3b5aX11.2X3e5dX/XedaX3b4a3X12.2Xe2c4baX/Xda2X4a3X16.Xd7aX/.2X2.4X20.8X'],
 strike:[-23,-63,'44.2X/42.2XedX/40.2Xe2daX/39.X2eda2X/37.2Xed2aX/35.2Xe2da2X/33.2X2eda2X/25.2X4.2X2ed2aX/24.X2eX.2X3e2a2X/24.X2eaX3e3aX/25.X2dXec2a2X/25.2XcaX2aX/23.2XdcXb6X/22.X2dcaXbaX4dX/21.Xdc2a2X2aX3b2aX/20.XeXa2X2aXaX4aX/19.X2edXba2Xa6X/18.X2edcb2aXbaX4edX/17.X2edcb2aXd2aX5daX/16.X3edb2aXd2aX3d2c2bX/16.X4e2aX.XaX3d3cb2aX/16.X3edcX3.Xe2d3c2b2aX/16.X2e3daX.X2ed3c5X/16.X2e2dcbX.X2ed2c2b3aX/17.Xed3ca2Xe2dc2b2aXaX/17.Xed3cbX.X3cb3aXaX/18.Xd3cba2Xea2b2aXaX/18.Xe2c3bX.X6aX/19.X2c3ba4X3aX/19.Xe3b2aX3e4X/20.Xcb4aX3eda2X/19.2Xe5aXe3dbXdX/18.X2eX4aXe2d3caXdX4.3X/18.X3eX2aX3d4caXcdX2.X3dX/17.X4ed2X4d2c3bX2cd2X2d2caX/17.X3e4d6c3baX2b3dc2baX/16.X4e2d7c2b3aX3bc2b3aX/16.X3e2d7c2b4aX7a2X/15.X4e2d5c4b3aX6a2X/15.X3e2d6c3b4a2X4aX/15.Xe4d5c4b3aX2.4X/16.X3d6c3b4aX/16.Xe5c6b3aX/16.Xe3c7b4aX/15.2Xed9b3a2X/14.XdXecb11aXe2X/13.X3dXb11aX4e2X/11.2X3dcXd11aX3dedeX/10.X4dc2b12X2c2dc2daX/9.X4dc2b4a2X7a6cbaX/8.X3d2c2b4aX2.3X5a4c2baX/7.X3dc3b3a2X6.3X2a4c2baX/6.X3dc2b4aX11.3X3cb2aX/6.X2dc2b4aX14.Xe2cb2aX/5.X2dc2b3a2X15.Xe2c2baX/4.X3d2b3aX18.Xdc2baX/3.X3d2b3aX19.Xec2baX/3.X2d2b3aX20.Xec2b2aX/2.5X3aX21.Xedb4X/.2X4d3X22.Xe2X4e2X/X3d5cX22.2X3e5dX/Xd6baX22.2Xe2c4baX/Xc7aX23.Xd7aX/.8X25.8X'],
 broken:[-29,-23,'24.2X/23.XedX4.X/22.X3eX3.XdX/21.X3e2dX.X2eX/20.X3e2dceX3edX2.X/20.X2e2d3c3e2de2XdX/20.Xe2dX2cbX3dcXdedX/20.Xec7bc4bdaX/20.Xeb14aX/20.Xd15aX/4.8X8.18X/3.X7dcX7.Xed2cb2a2X2d2c2baX16.3X/2.X2d6baX6.X2edc2b2a2Xd3c2b2aX10.7Xe3X/2.Xdb7a3X4.X2edcb2aX2.Xd2c2b2aX7.3X4eX6e3X/.X2d2a6X3eX3.Xe2dcb2aX2.Xd2c2b2aX6.X7eXe3d5e3X/.XdbaX2e8dX2.Xedc2baX4.Xc3b2aX6.X4e3dXe4c2d5eX/X2d2aXe5d4cdX.Xedcb2aX4.Xd3b2aX6.Xe4d2cXeb3a3b2d3eX/.X2aXe2d7cb2a2Xedcb2aX4.Xdc2b2aX.X3.X2ed6cX8abc2deX/2.3Xed3cX2c3b2a2Xe5X5.Xdc6XdX2.Xedc7b5X5a3cdX/3.XeX3cbX5ba4X5e2X3.3X4dX2eX2.Xe2b6a4b2a4X2a3bdX/2.X2ecXa2bX6a2X3e6dX2.X3d3cXecbX.Xd13aX4.2X5aX/2.Xd3aXaXa2X4a2Xe2c5baX2.Xd4bX2d3aX.10X4aX6.X4aX/3.6X5aXaX.Xd8aX2.Xc5a5X12.4X8.4X/9.7X3.9X4.9X'],
 recoil:[-11,-50,'17.X/16.Xd3X/15.X2dc2d2X/15.Xc3b3dX/15.3X2a3caX/14.X3e3X2baX/6.4X3.X5edXdbaX/5.X3edX.X3e4dXd2aX/5.Xe2daX.X2e2d3cXdbaX/4.X2ecba2X2e2d4cXdbaX/3.X2edc2a2X2e3Xc2bXd2aX/3.XedcbaX.XedX2c3baXaX/2.X3eb2aX.Xed2c3b3aX/.X4e2aX2.XedXc2b3aX/.X2e3dX3.XeXc2b4aX/X2e4dc4Xeba2b3aX/Xe2d4c4eX6aX/Xe6cb4d3X2aX.X9.2X/Xdb2a5b2cbaXe4XdX7.X2dX/.2X7ab3aX2eX4d2X4.X2dcaX/3.3X7aXd2eX6dX2.X2dcbaX/6.3X3aX4dXd2cdc2d2X2dcb2aX/7.Xe3Xd3cdXd2b4c3dcb2aX/7.X3ed6cXba4bcdc2baX/6.X3e2d7cX3a6b2aX/6.X3e2d3c5b2X5ab2aX/6.X3ed3c5b3a2X5aX/6.Xe3d3c4b4aX.X4aX/6.Xe2d4c3b5aX2.4X/6.Xed4c3b5aX/5.X2ed3c4b4aX/4.2Xe2dc5b4aX/4.2Xe2c2b7aX/4.2Xeb10a2X/4.2Xd10aXcdX/3.X2e11X3caX/3.X2edc2b2aX8cX/3.X2edcb2a2Xab4cbcbX/2.X3edcb2aX.Xabc5baX/2.X3edcbaX3.Xa6baX/2.X3edcbaX4.Xa6baX/2.X2e2dcbaX5.X6baX/2.X2e2dcbaX6.X6bX/3.X2d3caX6.Xd5baX/3.Xed2c2baX6.X5baX/4.6XaX7.X4b2aX/3.2X5e2X7.Xd3b2aX/2.X3e6dX7.X5aX/2.Xe2c5baX7.Xd4aX/2.Xd8aX8.X4aX/3.9X10.4X'],
 relics:[-19,-18,'3.2X/2.X2dX/2.XdcaX/2.XdbaX22.3X/3.Xba3X18.2X3eX/2.2XcaX2eX14.3X5eaX/.X2e2Xed2aX12.X8edX/X2e5a2X12.X8edcaX/Xd2a4X13.X7e4dbX/.4XdbaX11.X5edb4dcbaX/4.XebaX11.X4e2db2d4caX/4.XebaX10.X4e3dcb5cbX/4.XecaX9.X4e3d2cb3c3baX/5.XdaX9.X2e4d4c6baX/5.XeaX9.Xe4d2cbc8baX/5.XebX9.Xed2c3b2c8baX/6.XcaX7.X2ed2b4c6b4aX/6.XeaX7.Xd3c9b7aX/6.XdaX8.2Xba2b2a2b2ab7aX']
}
function toneShift(to){return Object.fromEntries(Object.entries(gorgonTones).map(([k,v])=>[k,to[k]||v]))}
const stoneRow={a:0,b:1,c:2,d:3,e:4,f:0,g:1,h:2,i:3,j:4,k:0,l:1,m:3,n:4,o:0,p:1,q:2,r:3,s:2,t:0,u:2,v:3,w:2}
const gorgonLooks=[gorgonTones,
 toneShift({a:rageTones[0],b:rageTones[1],c:rageTones[2],d:rageTones[3],e:rageTones[4],f:'#3a2c30',g:'#7a6660',h:'#b09a86',i:'#dcc8a8',j:'#fff2d4',o:'#2a1010',p:'#5c1c18',q:'#a03424',r:'#ffb83a',s:'#a86a20',u:'#ffffff',v:'#ffffff',w:'#ffe45c'}),
 toneShift(Object.fromEntries(Object.entries(stoneRow).map(([k,i])=>[k,stoneTones[i]])))]
const gorgonArt=gorgonLooks.map(tones=>Object.fromEntries(Object.entries(gorgonParts).map(([k,v])=>[k,paintPart(v,tones)])))
function gorgonEyes(o){const p=gorgonPose(o);return [[-7,-69.5],[-2,-69.5]].map(q=>{const [x,y]=leanPoint(q,gorgonLean[p.kind]);return [o.x+p.dx+x,floor+p.dy+y]})}
function drawGorgonBody(o,look){
 const p=gorgonPose(o),worn=wearStage(o.hp),tones=look===2?stoneTones:o.raged?rageTones:snakeTones
 const part=(name,dx,dy)=>{const a=gorgonPart(look,worn,name);c.drawImage(a.img,round(o.x+dx+a.x),round(floor+dy+a.y))}
 const tail=tailPath(o),snake=i=>{
  const path=hairPath(o,i),set=look===2||(o.stone[i])
  drawSnake(path,set?stoneTones:tones,!set&&path.strike>.3,set)
 }
 c.imageSmoothingEnabled=false
 if(!tail.front)thick(curve(tail.path),9,tones,.8)
 for(const i of [3,2])snake(i)
 part('base',0,0);part(p.kind,p.dx,p.dy)
 if(tail.front)thick(curve(tail.path,14),8,tones,.6)
 for(const i of [1,0])snake(i)
}
// Beaten, her own curse takes her from the coils up. Then she breaks apart.
const crumbleStart=1.15
let gorgonRuin=null
function drawGorgon(o){
 c.save()
 if(o.hp){drawGorgonBody(o,o.raged?1:0);c.restore();return}
 const top=floor-108,line_=floor+2-(112*easeStep(deathAge,.12,.8))
 if(deathAge<crumbleStart||reduced.matches&&deathAge<crumbleStart+.4){
  c.save();c.beginPath();c.rect(-20,-200,200,line_+200);c.clip();drawGorgonBody(o,o.raged?1:0);c.restore()
  c.save();c.beginPath();c.rect(-20,line_,200,300);c.clip();drawGorgonBody(o,2);c.restore()
  if(deathAge>.12&&deathAge<.8){c.globalCompositeOperation='source-atop';box(-9,line_-1,170,2,'#fff8b0');c.globalCompositeOperation='source-over'}
  const crack=easeStep(deathAge,.82,crumbleStart)
  if(crack>0){
   c.globalCompositeOperation='source-atop'
   for(const [x,y,X,Y] of [[-8,-58,4,-48],[4,-48,-3,-38],[-3,-38,8,-26],[8,-26,2,-14],[2,-14,14,-4],[-6,-74,2,-66],[2,-66,-2,-60],[-24,-8,-10,-12],[18,-16,26,-5]])line(o.x+x,floor+y,o.x+x+(X-x)*crack,floor+y+(Y-y)*crack,ink)
   c.globalCompositeOperation='source-over'
  }
  c.restore();return
 }
 if(!gorgonRuin){
  drawGorgonBody(o,2)
  const {e,f}=c.getTransform(),w=130,h=112,layer=document.createElement('canvas');layer.width=w;layer.height=h
  const g=layer.getContext('2d');g.imageSmoothingEnabled=false
  g.drawImage(scene,-e/arenaScale-(o.x-66),-f/arenaScale-top,scene.width/arenaScale,scene.height/arenaScale)
  c.save();c.resetTransform();c.clearRect(0,0,scene.width,scene.height);c.restore()
  // Uneven lumps, lowest first to let go.
  const lumps=[],rand=seeded(41)
  for(let y=0;y<h;y+=8)for(let x=y%16?-4:0;x<w;x+=9)lumps.push({x,y,w:9,h:8,late:(h-y)/h*.2+rand()*.12,vx:(rand()-.5)*34,rest:rand()})
  gorgonRuin={layer,lumps}
 }
 const t=deathAge-crumbleStart
 for(const l of gorgonRuin.lumps){
  const s=Math.max(0,t-l.late),drop=300*s*s,ground=108-l.h-l.rest*9*Math.max(0,1-Math.abs(l.x-66)/44)
  const y=Math.min(Math.max(l.y,ground),l.y+drop),x=l.x+l.vx*Math.min(s,.5)
  if(y>=ground&&l.rest>.5&&Math.abs(l.x-66)>46)continue
  c.drawImage(gorgonRuin.layer,l.x,l.y,l.w,l.h,round(o.x-66+x),round(top+y),l.w,l.h)
 }
 c.restore()
}
// Whatever brings the knight down here, it is her look that ends him. He goes to
// stone from the feet up with his shield raised, one more statue in the hall.
let stoneKnight=null
const petrifyFrom=.14,petrifyTo=.72
function drawStoneKnight(u){
 const s=arenaScale,w=64,h=60
 if(!stoneKnight){
  const flash=spriteFlash;spriteFlash=null
  knight({...u,hp:1,swing:0,clash:0,charges:0,boost:false,guard:.3,stamina:maxStamina,hurt:0,gait:0,rush:0,floor:true,jumping:false,vy:0,landAge:1},0,false)
  spriteFlash=flash
  const {e,f}=c.getTransform(),grab=()=>{
   const el=document.createElement('canvas');el.width=w*s;el.height=h*s
   el.getContext('2d').drawImage(scene,-round(e+(u.x-32)*s),-round(f+(u.y-50)*s));return el
  }
  const flesh=grab(),stone=grab(),g=stone.getContext('2d'),d=g.getImageData(0,0,w*s,h*s),tones=stoneTones.map(t=>[1,3,5].map(i=>parseInt(t.slice(i,i+2),16)))
  for(let i=0;i<d.data.length;i+=4){
   if(!d.data[i+3])continue
   const light=d.data[i]*.3+d.data[i+1]*.59+d.data[i+2]*.11
   if(light>26)tones[Math.min(4,Math.floor(light/50))].forEach((v,k)=>d.data[i+k]=v)
  }
  g.putImageData(d,0,0);stoneKnight={flesh,stone}
  c.save();c.resetTransform();c.clearRect(0,0,scene.width,scene.height);c.restore()
 }
 const creep=easeStep(deathAge,petrifyFrom,petrifyTo),edge=round(u.y+2-44*creep)
 const half=(art,y,tall)=>{c.save();c.beginPath();c.rect(u.x-40,y,80,tall);c.clip();c.imageSmoothingEnabled=false;c.drawImage(art,u.x-32,u.y-50,w,h);c.restore()}
 if(creep<1)half(stoneKnight.flesh,edge-80,80)
 half(stoneKnight.stone,edge,80)
 if(creep>0&&creep<1){c.globalCompositeOperation='source-atop';box(u.x-34,edge,70,1,'#fff8b0');c.globalCompositeOperation='source-over'}
}
function petrifySounds(dt){
 const crossed=t=>deathAge>=t&&deathAge-dt<t
 if(crossed(.02)){beep(1180,1760,.1,.1);beep(520,300,.7,.1,'sawtooth')}
 for(let i=0;i<7;i++)if(crossed(petrifyFrom+i*.085)){
  noise(1900-i*170,300,.08,.3);beep(260-i*18,120,.06,.1,'square')
  for(let k=0;k<4;k++)gorgonBit(player.x-8+Math.random()*16,player.y-i*5,-30+Math.random()*60,-30-Math.random()*20,k%2?'#aeb5ac':'#838c8a')
 }
 if(crossed(petrifyTo+.05)){noise(420,60,.35,.5);beep(98,34,.35,.28);shakeAge=0;shakeStrength=2.5}
}
function gazeLight(from,to,wide,color,alpha,beyond=0){
 const n=Math.ceil(Math.abs(from[0]-to[0]))+beyond,dir=Math.sign(to[0]-from[0])
 c.fillStyle=color
 for(let i=0;i<n;i++){
  const f=i/(n-beyond),x=round(from[0]+dir*i),y=from[1]+(to[1]-from[1])*f,h=1+wide*f
  for(let j=-Math.ceil(h);j<=h;j++){
   const v=1-Math.abs(j)/(h+.5),py=round(y+j);if(py>floor+3)break
   if(v*1.5>(bayer[(py&3)*4+(x&3)]+.5)/16){c.globalAlpha=alpha*(.55+.45*v);c.fillRect(x,py,1,1)}
  }
 }
 c.globalAlpha=1
}
// The white flash that marks every blow in the game that can be blocked.
function gorgonGlint(x,y,until,size){
 const f=1-Math.abs(until-.17)/.11
 if(f<=0)return
 const big=round(size*f),q=round(big*.42);x=round(x);y=round(y)
 box(x-big,y,2*big+1,1,'#ffffff');box(x,y-big,1,2*big+1,'#ffffff');box(x-round(big*.5),y-1,2*round(big*.5)+1,3,'#ffffff');box(x-1,y-round(big*.5),3,2*round(big*.5)+1,'#ffffff')
 for(let k=1;k<=q;k++)for(const [i,j] of [[1,1],[1,-1],[-1,1],[-1,-1]])box(x+i*k,y+j*k,1,1,'#7fe6f8')
}
function drawLastLook(o,u){
 const eyes=gorgonEyes(o),mid=[(eyes[0][0]+eyes[1][0])/2,eyes[0][1]],on=easeStep(deathAge,.02,.12)*(1-easeStep(deathAge,.74,.95))
 if(on<=0)return
 for(const e of eyes){drawGlow(e[0],e[1],round(8+9*on),'#ffc83c',.7*on);blot(e[0],e[1],1+on,'#fff8b0');blot(e[0],e[1],.8,'#ffffff')}
 const to=[u.x+4,u.y-14]
 gazeLight(mid,to,15*on,'#ffc83c',.5*on);gazeLight(mid,to,7*on,'#fff8b0',.8*on)
}
function drawGorgonFront(o){
 for(const s of gorgonBits)box(s.x,s.y,s.life>.35?2:1,s.life>.35?2:1,s.color)
 const a=o.act,u=player
 if(!a||!o.hp)return
 if(!u.hp){drawLastLook(o,u);return}
 const eyes=gorgonEyes(o),mid=[(eyes[0][0]+eyes[1][0])/2,eyes[0][1]],shield=[u.x+12,u.y-13]
 if(a.kind==='bites')for(const b of a.bites){const [x,y]=hairPath(o,b.snake)[3];gorgonGlint(x-3,y,b.at-a.t,17)}
 if(a.kind==='gaze'&&a.t<a.end){
  const on=gazing(o),next=a.looks.find(l=>a.t<l.at),wind=easeStep(a.t,.1,gazeWind)*(a.looks[a.looks.length-1].cut?0:1),flick=reduced.matches?0:Math.sin(a.t*70)
  for(const e of eyes){drawGlow(e[0],e[1],round(6+9*wind+(on?3+flick:0)),'#ffc83c',.3+.35*wind);blot(e[0],e[1],1+wind*1.2,'#fff8b0');blot(e[0],e[1],.8,'#ffffff')}
  // A thin line shows where she is about to look.
  if(!on&&next&&next.at-a.t<.7)gazeLight(mid,shield,.6,'#ffd23c',.25+.3*wind)
  if(on){
   const look=a.looks.find(l=>a.t<l.end),held=guardingNow(u),open=easeStep(a.t,look.at,look.at+.07),to=[mid[0]+(shield[0]-mid[0])*open,mid[1]+(shield[1]-mid[1])*open]
   gazeLight(mid,to,held?12:15,'#ffc83c',.5,held?0:open===1?34:0);gazeLight(mid,to,(held?5:7)+flick,'#fff8b0',.85,held?0:open===1?30:0)
   if(held&&open===1){
    drawGlow(shield[0]+2,shield[1],13,'#ffd76a',.65)
    for(let i=0;i<7;i++){const q=-1.25+i*.42,l=6+5*Math.abs(Math.sin(a.t*31+i*2));line(shield[0]+2+Math.cos(q)*4,shield[1]+Math.sin(q)*7,shield[0]+2+Math.cos(q)*l*.6-(i%2?4:0),shield[1]+Math.sin(q)*(7+l),i%2?'#ffd76a':'#ffffff')}
   }
  }
  if(next)gorgonGlint(...mid,next.at-a.t,22)
 }else if(a.kind==='stunned'&&!a.short&&a.t<.36){
  const f=easeStep(a.t,0,.12),fade=1-easeStep(a.t,.18,.36),k=a.snake,head=k===null?mid:hairPath(o,k)[3],to=[shield[0]+(head[0]-shield[0])*f,shield[1]+(head[1]-shield[1])*f]
  gazeLight(shield,to,6*fade,'#ffd23c',.7*fade);gazeLight(shield,to,3*fade,'#ffffff',fade);drawGlow(shield[0],shield[1],20,'#ffd76a',fade)
  if(a.t<.12){gazeLight(mid,shield,10,'#ffc83c',.5);gazeLight(mid,shield,4,'#fff8b0',.8)}
  if(f===1)drawGlow(to[0],to[1],22,'#fff8b0',fade)
 }
}

let templeLayer=null
// A drowned green hall, and the warriors who got this far before him.
function buildTemple(){
 const layer=document.createElement('canvas');layer.width=160;layer.height=290
 const g=layer.getContext('2d'),rand=seeded(8088);g.translate(8,120)
 const rect=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(round(x),round(y),w,h)}
 const air=['#0a121e','#0e1b2b','#13283a','#1a3848','#244c58','#3a6a6c']
 for(let y=-120;y<108;y++)for(let x=-8;x<152;x++){
  const v=Math.max(0,Math.min(4.99,(1-Math.hypot((x-84)/116,(y-40)/112))*5.7)),n=Math.floor(v)+(v%1>(bayer[(y&3)*4+(x&3)]+.5)/16?1:0)
  rect(x,y,1,1,air[n])
 }
 // Moonlight through a hole in the roof.
 for(let y=-120;y<107;y++)for(let x=-8;x<152;x++){
  const m=x+(y+120)*.34-104,d=Math.abs(m)/17
  if(d<1&&(1-d)*.62>(bayer[(y&3)*4+(x&3)]+.5)/16)rect(x,y,1,1,y<20?'#3d6e78':'#5b918e')
 }
 function column(x,w,top,t,broken){
  for(let i=0;i<w;i++){const f=i/(w-1),k=Math.min(t.length-1,Math.floor(f*t.length)),y=top+(broken?(i*7)%5+(i>w/2?4:0):0);rect(x+i,y,1,107-y,t[i%3===2?Math.min(t.length-1,k+1):k])}
  for(let y=top+19;y<100;y+=23)rect(x,y,w,1,t[t.length-1])
  rect(x-2,103,w+4,4,t[1]);rect(x-2,103,w+4,1,t[0])
  if(!broken){rect(x-3,top-5,w+6,5,t[1]);rect(x-3,top-5,w+6,1,t[0]);rect(x-2,top-1,w+4,1,t[t.length-1])}
 }
 const far=['#3a5a68','#2d4959','#223a4a','#1a2d3c'],near=['#7f9ca2','#5e7c88','#445f70','#304757','#203242']
 rect(-8,-18,160,9,far[1]);rect(-8,-18,160,1,far[0]);for(let x=-4;x<152;x+=9){rect(x,-15,4,4,far[3]);rect(x,-15,4,1,far[2])}
 for(let i=0;i<30;i++)rect(86+i,-18,1,9-Math.abs(i-15)*.6+(i*5)%3,'#1a3848')
 column(26,8,-4,far);column(50,8,34,far,true);column(100,8,-4,far);column(122,8,-4,far)
 // Nobody posed for these. Moss has had time to settle on them.
 function fallen(name,x,y,tones,moss){
  const p=paintPart(fallenParts[name],{X:tones[0],a:tones[1],b:tones[2],c:tones[3],d:tones[4],e:tones[5]});g.drawImage(p.img,x+p.x,y+p.y)
  const d=p.img.getContext('2d').getImageData(0,0,p.img.width,p.img.height).data,W=p.img.width,at=(i,j)=>j>=0&&i>=0&&i<W&&d[(j*W+i)*4+3]>0
  for(let j=0;j<p.img.height;j++)for(let i=0;i<W;i++)if(at(i,j)&&!at(i,j-1)&&speckle((i+x)/3,(j+y)/3,17)>.62)for(let k=0;k<1+(i*5)%moss;k++)if(at(i,j+k))rect(x+p.x+i,y+p.y+j+k,1,1,k?'#3c6a48':'#5fa060')
 }
 const dim=['#101b28','#22343f','#354c5a','#48626f','#5d7884','#7590a0'],clear=['#0f1822','#2c404c','#48606c','#647e8a','#849ca4','#a8bcc0']
 fallen('strike',58,107,dim,3);fallen('recoil',131,107,dim,3)
 fallen('relics',38,109,dim,2);fallen('broken',84,108,dim,3);fallen('guard',18,110,clear,3)
 column(-4,11,-150,near);column(142,14,-150,near)
 for(let i=0;i<36;i++){
  const from=i%3?-9:-120,long=i%3?6+rand()*24:52+rand()*48;let x=(i*37)%156-6
  for(let k=0;k<long;k++){x+=Math.sin(k*.3+i)*.25;rect(x,from+k,1,1,k%4<2?'#3f7a48':'#2c5a40');if(k%5===i%5)rect(x+(k%2?1:-1),from+k,1,1,'#7db85c')}
 }
 for(let i=0;i<26;i++){const x=(i*29)%158-7;rect(x,106-(i*3)%4,1,1+(i*3)%4,i%2?'#4c8a54':'#2f6a48')}
 rect(-8,117,160,60,'#122229');for(let i=0;i<60;i++){const x=(i*43)%160-8,y=122+(i*17)%46,w=6+(i*5)%9;rect(x,y,w,3+i%3,'#1e343a');rect(x,y,w,1,'#30504e')}
 paintLedge(g,{top:'#52736a',far:'#40605a',joint:'#365048',lip:'#a8cc94',shade:'#0c181c'},[[76,'#b8f0d0',.34]])
 for(let i=0;i<30;i++){const x=(i*31)%158-7;rect(x,118,1,1+(i*3)%6,i%2?'#5a9a50':'#3f7a48')}
 paintVignette(g);return layer
}
function drawTemple(t,o){
 templeLayer??=buildTemple()
 c.save();c.imageSmoothingEnabled=false
 // Laid under what is already drawn, so the nearest goes first.
 const a=o.act,dim=o.hp&&a?.kind==='gaze'?easeStep(a.t,.1,.7)*(1-easeStep(a.t,a.end,a.end+.3)):0
 if(dim){c.globalAlpha=.42*dim;box(-9,-140,170,300,'#04080f');c.globalAlpha=1}
 for(let i=0;i<16;i++){
  // Fireflies.
  const still=reduced.matches?0:t,x=(i*53+7*Math.sin(still*.5+i*2)+160)%150-4,y=20+(i*31)%74+5*Math.sin(still*.7+i),on=Math.sin(still*1.7+i*2.6)
  if(on>.1){c.globalAlpha=Math.min(1,on*1.4);box(x,y,1,1,'#e4ff9a');c.globalAlpha=on*.35;box(x-1,y-1,3,3,'#8fd86a');c.globalAlpha=1}
 }
 c.drawImage(templeLayer,-8,-120);c.restore()
}
