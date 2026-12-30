// The Gorgon. A perfect parry throws her gaze straight back, and one of the snakes
// that bite turns to stone. Miss the moment and the shield has to stay up for as
// long as the gaze lasts. Offsets are from her coils.
const gorgonX=98,gorgonKnight=28,gorgonHP=700
const gorgonTurns=[['bites','gaze','bites','sweep'],['bites','sweep','gaze']]
const biteWind=.95,gazeWind=1.15,sweepWind=.9,sweepGap=.85,shriekTime=1.5
const stunFall=.5,stunRise=2.3,stunEnd=2.75
const gorgonLean={idle:0,gaze:-7,coil:9,lash:-14,hide:11,slump:-40}
// Four snakes for hair, from the root to the head, and room for four more to grow in
// her rage. Every one of them bites.
const hair=[
 [[-6,-73],[-17,-78],[-22,-70],[-30,-70]],[[-4,-76],[-9,-89],[-19,-92],[-25,-87]],
 [[1,-77],[2,-90],[11,-96],[10,-105]],[[4,-73],[15,-79],[21,-70],[31,-74]],
 [[3,-75],[11,-85],[21,-88],[27,-96]],[[-1,-77],[-3,-92],[-10,-101],[-15,-109]],[[-5,-74],[-14,-83],[-24,-80],[-32,-82]],[[4,-70],[14,-66],[21,-58],[30,-61]]
]
const rageSnakes=5
function biteBeat(o){return o.raged?.46:.56}
function biters(o){return hair.map((_,i)=>i).filter(i=>i<4+o.grown&&!o.stone[i])}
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
   // What is stone stays stone. New snakes push up through her hair instead, until
   // there are more alive than she began with.
   note('ENRAGED',1.1);o.raged=true;shakeAge=0;shakeStrength=5
   beep(1500,520,.9,.12,'sawtooth');beep(1130,390,.9,.1,'sawtooth');noise(4200,900,.9,.3)
   o.grown=Math.max(0,Math.min(4,rageSnakes-biters(o).length));o.sprout=0
   for(let i=4;i<4+o.grown;i++)for(let k=0;k<9;k++){const [x,y]=leanPoint(hair[i][1],gorgonLean.gaze);gorgonBit(o.x+x,floor+y,-45+Math.random()*90,-60+Math.random()*40,rageTones[2+k%3])}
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
 for(let i=0;i<hair.length;i++)o.setAge[i]+=dt
 o.sprout+=dt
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
 const age=o.sprout-.07*(i-4),grow=i<4?1:reduced.matches?+(age>0):Math.max(0,age>.5?1:1.18*easeStep(age,0,.38)-.18*easeStep(age,.34,.5))
 const path=hair[i].map((p0,k)=>{
  const root=hair[i][0],q=[root[0]+(p0[0]-root[0])*grow,root[1]+(p0[1]-root[1])*grow],f=k/3,[x,y]=leanPoint(q,lean+(stone?0:(o.trail-lean)*f)),sway=stone?0:still*f*(p.kind==='slump'?1.4:3.6)*(o.raged?1.15:1)
  return [o.x+p.dx+x+sway*Math.sin(time*(o.raged?3.6:2.8)+i*1.9+k)-rise*3*f,floor+p.dy+y+sway*Math.cos(time*(o.raged?3:2.3)+i*1.3+k*.8)+(p.kind==='slump'?9*f*f:0)-rise*2*f]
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
 path.limp=stone||!still;path.phase=i*2.3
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
// A ripple that runs down the body and leaves both ends where they are.
function ripple(P,amp,phase,turns=2.2,speed=7){
 const n=P.length-1
 return P.map(([x,y],i)=>{
  const [ax,ay]=P[Math.max(0,i-1)],[bx,by]=P[Math.min(n,i+1)],l=Math.hypot(bx-ax,by-ay)||1,w=amp*Math.sin(Math.PI*i/n)*Math.sin(i/n*turns*6.283-time*speed+phase)
  return [x-(by-ay)/l*w,y+(bx-ax)/l*w]
 })
}
function blot(x,y,r,color){
 const R=Math.ceil(r)
 for(let j=-R;j<=R;j++){const w=r*r-j*j;if(w>=0){const q=Math.sqrt(w);box(x-q,y+j,Math.max(1,round(2*q)),1,color)}}
}
const snakeTones=['#123230','#1f5a48','#39885a','#79bd6a','#c8e88c'],rageTones=['#052a1c','#0a5c2c','#16983a','#52d648','#d2ff70'],stoneTones=['#2c3238','#565f62','#838c8a','#aeb5ac','#dadccc']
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
 const reach=Math.hypot(path[3][0]-path[0][0],path[3][1]-path[0][1]),P=ripple(curve(path,Math.max(8,Math.ceil(reach/3))),path.limp?0:path.strike>.3?1:1.9,path.phase||0),n=P.length;thick(P,6.6,tones,.36)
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
 const x=o.x,f=floor,a=o.act,still=reduced.matches||!o.hp?0:1,wag=still*Math.sin(time*2.1)*3,curl=still*Math.cos(time*2.1-.9)*4
 const rest=[[x+20,f-5],[x+30,f-4],[x+38+wag*.4,f-8-wag*.5],[x+40+wag+curl*.6,f-20+curl*.5]]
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
 base0:[-28,-23,'20.20X/15.5X20d5X/13.2X30d2X/11.2X3a5d12c11d3a2X/10.X5e2a24c2a5eX/9.X8e3a18b3a6e2dX/8.X4eb7e18a6eb3dcaX/8.X4edb3d25e3db2cbaX/8.Xe7db2d20edb2d4c2baX/8.Xedcd5cb6db7db7dcb4c2b2aX/7.2Xed13c2db7db10c4b3a3X/4.3Xada2cbc2s2b24c4b2s3a3da3X/3.X4e2aea3bsr5b14c8brbas3ad2a4eX/2.X7e8a2s2br15br3b2s6aca6edX/.X9e8as6a2s2ar3a2s7as7a4e4daX/.X4eb3d3e14as7as11a6edbd2c2bX/X2e4db4d4e28a8e2dcb2cb2aX/X2e4d4c2db7e18a7edb5d4c2b2aX/.X2d9cdb9db11db11db6c3b2aX/.Xe17c5db11db4d12c3b3aX/2.Xa3b2s4b36c6b2s2aX/3.X4asbr4b28c9brb2asaX/4.X9a2s3br23br4b2s7aX/5.2X8as9a2s4ar5a2s10as5a2X/7.3X16as11as13a3X'],
 base1:[-26,-23,'20.13X/13.7X13d7X/10.3X27d3X/8.2Xa31da2X/6.2X3e2ad21c5d2a3e2X/5.X7e2a8c11b4c2a5edeX/4.X10e8a7b8a5e4daX/4.X4eb3d10e7a11edbd2cbaX/4.Xe4db4d24e3dcb2cbaX/4.Xe3dcd2cb5d2eb8eb7dbd5c2ba3X/4.Xed7cb3c4db8db3d4cb3c3b3a2d3X/4.Xed34c4b4a3d2a2X/3.Xea4b2sr4b19c5brb2s3a3da4e2X/2.X3e5as2b2s5b5c13b2sb2as2a2c2a5e2dX/.X5e8as2ar3a2s3br3b2sbar4as8a4e5dX/.X4ebd15as8as12a7ebd3cbaX/X2e4db2d33a7e3db3cbaX/X2e4d4cdbe25a6edb4d4c3baX/.X2d9cb9db5a7db9dcb6c3b2aX/.Xe16c5db12db3d11c4b3aX/2.Xa3b2s4b34c6b2s3aX/3.X4asbr4b27c9brbas2aX/4.X8a2s3br23br4b2s7aX/5.2X7as9a2s4ar6a2s9as5a2X/7.3X15as12as11a4X'],
 base2:[-26,-22,'17.22X/12.5X22d5X/10.2X32d2X/8.2X3a5d14c11d3a2X/7.X5ea27cda5eX/6.X7e5a18b5a5e2dX/5.X4eb8e18a7eb3dcaX/5.X4edb3d28e2db2cbaX/4.X2e8db22edb4d4cb2aX/5.Xedcd6cb5db9db6dcb5c3ba2X/4.2Xed14cdb9db11c3b4a2X/2.2Xeaebcbc2s2b25c5b2s4a3e2X/.X4eaba3bsr4b17c8brbas3a4e2dX/.X5e9a2sbr17br2b2s7a2e5dX/X4eb2d9as5a2s3ar4a2s6as6a2edb3cbaX/X2e3db3d14as9as11a2e3dcb2cbaX/Xe3dcd4cdb30adb4d4c3baX/Xed9cdb4d20a6dcb6c3b2aX/Xed16c4db11db3d11c4b3aX/.X4b2s5b32c7b2s2aX/2.X2abasbr5b25c9brb2asaX/3.X9a2s2br23br3b2s7aX/4.2X8as8a2s4ar5a2s9as5a2X/6.4X14as11as11a4X'],
 base3:[-28,-23,'25.13X/18.7X13d7X/15.3X27d3X/13.2Xa31da2X/11.2X3e2ad21c5d2a3e2X/10.X7e2a8c11b4c2a5edeX/9.X10e8a7b8a5e4daX/9.X4eb3d10e7a11edbd2cbaX/9.Xe4db4d24e3dcb2cbaX/9.Xe3dcd2cb5d2eb8eb7dbd5c2baX/6.3Xaed7cb3c4db8db3d4cb3c3b2aX/4.2X2adaed34c4b3a3X/2.2X4eada4b2sr4b19c5brb2s3a3eX/.X7e7as2b2s5b5c13b2sb2as2a4edX/.X9e9as2ar3a2s3br3b2sbar4as5a2e4daX/X5eb3d3e15as8as12aedbd2c2bX/X2e4db3d4e33a2e2dcb2cb2aX/Xe3dcd4cdb6e25aedb4d4c2b2aX/Xed9cdb8db6d5adb10dcb5c3b2aX/Xed16c4db12db3d12c3b3aX/.X5b2s4b34c6b2s2aX/2.X2ab2asr5b26c9brb2asaX/3.X9a2s3br23br4b2s6aX/4.2X8as8a2s5ar5a2s10as4a2X/6.4X14as12as12a3X'],
 idle0:[-36,-79,'32.7X/30.2X7nX/28.2X3n6mkX/27.X3n9lX/26.X2n2l10kX/27.X4k8fX/26.Xj4f4i3hgfX/26.X4j3i3h3gfX/26.X3fi3f3h3gfX/26.Xj2w2ih2wh2g3fX/27.X2v3h2v3g3fX/27.Xj4h4g3fX/27.Xj2h4g5fX/6.Xn19.Xji4g6fX/2.2X.XjiX19.X2g8fX/.Xnj2XjfX20.X3t5fX/.Xj2iXjfX21.X7fX/2.XhgfjfX20.3X4fgf5X/.3X2fjfX19.X2nfji2g3f3nmX/X2jfifi2fX17.Xf3nfhg4fn2mkfX/Xnfh4fgfX14.2X2jf2mfj4fm3lkfiX/.3X2ji3f3X11.X3j2if2l4f3l3kfgfX/3.Xj4fX3nX9.X2j2ihg2f2l2f2l4kfg2fX/2.Xjif3X5n2X6.X2ji2hg3f9k5fj2X/2.XifX2.X3n2m2nX4.X2ji2h6f6k2f2qp2f3jX/3.nX3.Xn5mnmX2.X2ji2h4f3q6f3qpo2f2i2jX/8.Xn2lm4lk2X2jihg4f10q4pof2h3ijX/9.X2k2l2klkf2jihg3f2X11p4oXfg2h2ijX/10.2X6kf2ihg2f2X.Xqo6p7o2X2f4hi2X/12.X5kfh2g2fX3.Xq14oX.X2f4h2iX/13.2Xk2fg4fX5.X12ofX3.2Xf4gfX/15.2X4f2X7.X2f6o4fX5.Xg2fgfX/17.X2fX9.Xjh6fg2fX7.X2n2fX/18.2X10.Xjh7g2fX6.X3nmfX/30.Xji6g3fX5.X3nmlkX/30.Xjhg8fX5.X2nm2lkX/31.Xg9fX5.Xn2ml2kX/30.Xfi9fmX4.Xnm2l2kX/29.X2n9f2nX3.X2nm2lkX/28.X11n3mlX2.Xnm2l2kX/27.X3n11m2lkX.Xnlf3kX/27.X2n4m10lkX2.Xfj2fX/28.X2m11l3kX2.X2j2iX/28.Xn3l12kX.X2fihfX/28.Xn15kf2Xj4fX/29.X14kfefj2f2jiX/30.4X10fcfji2fjifX/34.Xdc3r5cfifXjfhfX/34.Xe10cn2fjfjfX/35.Xd11cfifXfX/36.X3c3r5cfiX.Xn/36.Xe10cbnaX/37.X10c2baX/38.X9c2baX/38.Xe8c2baX/38.Xec3r4c2b2aX/38.X2e7c2b2aX/38.X2ed6c2b2aX/38.X2ed6c2b2aX/38.X2ed6c2b2aX/38.X2e3r3c3b2aX/38.X2ed5c3b2aX/37.X3ed4c4b2aX/37.X2e2d3c4b3aX/37.Xe3d2c5b3aX/38.Xd4c4b4aX/38.Xe3c4b4aX/38.Xe5b6aX/39.Xb9aX/40.X8aX/41.3X3a2X/44.3X'],
 idle1:[-34,-79,'30.7X/28.2X7nX/26.2X3n6mkX/25.X3n9lX/24.X2n2l10kX/25.X4k8fX/24.Xj4f4i3hgfX/24.X4j3i3h3gfX/24.X3fi3f3h3gfX/24.Xj2w2ih2wh2g3fX/25.X2v3h2v3g3fX/25.Xj4h4g3fX/25.Xj2h4g5fX/25.Xji4g6fX/26.X2g8fX/3.nX2.Xn18.X3t5fX/2.X2j2XjiX18.X7fX/2.XjifXjfX17.3X4fgf5X/3.XigXjfX16.X2nfji2g3f3nmX/.3Xjf2jfX15.Xf3nfhg4fn2mkfX/Xnjfjfj2fX14.X2jf2mfj4fm3lkfiX/Xi2h5fX13.X2j2if2l4f3l3kfgfX/.2X2fj2fgfX11.X2jihg2f2l2f2l4kfg2fX/2.X3j4f3X8.X2jihg3f9k5fjX/.X2j6f3n2X5.X2jihg5f6k2f2qp2f2jX/.Xn2f2X2f6nX3.X2jihg3f3q6f3qpo2f2ijX/2.3X2.X2n4mnmX.X2jihg3f10q4pofh3ijX/7.Xnl3m3lkX2jihg2f2X11p4o2f3hijX/8.Xlk5lkfjihg2fX.Xqo6p7oX2f4hjX/9.X7kfihg2fX2.Xq14o3Xf4hiX/10.2X5kfhg2fX4.X12ofX3.Xf4giX/12.X3k5fX6.X2f6o4fX4.X4g2fX/13.3X4fX7.Xjh6fg2fX6.Xg4fX/16.4X8.Xjh7g2fX6.Xfn2fX/28.Xji6g3fX5.X3n2mX/28.Xjhg8fX5.X3nlkX/29.Xg9fX4.X2n2mlkX/28.Xfi9fmX3.X2nm2lkX/27.X2n9f2nX3.Xn2ml2kX/26.X11n3mlX2.Xnm2l2kX/25.X3n11m2lk2X2n2l2kX/25.X2n4m10lk2Xnml3kX/26.X2m11l3kX.X2f2kX/26.Xn3l12kX.X2jfX/26.Xn15kfX2j3iX/27.X14kfe3fh2fX/28.4X10f2cfj2fjfX/32.Xdc3r6c3f2jiX/32.Xe9cfjfjf2hfX/33.Xd7cfjifj2fgfX/34.X3c3r2c3fjf2XfX/34.Xe8cnfj2f2Xn/35.X10c3fX/36.X9cbnaX/36.Xe8c2baX/36.Xec3r4c2b2aX/36.X2e7c2b2aX/36.X2ed6c2b2aX/36.X2ed6c2b2aX/36.X2ed6c2b2aX/36.X2e3r3c3b2aX/36.X2ed5c3b2aX/35.X3ed4c4b2aX/35.X2e2d3c4b3aX/35.Xe3d2c5b3aX/36.Xd4c4b4aX/36.Xe3c4b4aX/36.Xe5b6aX/37.Xb9aX/38.X8aX/39.3X3a2X/42.3X'],
 idle2:[-35,-79,'31.7X/29.2X7nX/27.2X3n6mkX/26.X3n9lX/25.X2n2l10kX/26.X4k8fX/25.Xj4f4i3hgfX/25.X4j3i3h3gfX/25.X3fi3f3h3gfX/25.Xj2w2ih2wh2g3fX/26.X2v3h2v3g3fX/26.Xj4h4g3fX/26.Xj2h4g5fX/26.Xji4g6fX/27.X2g8fX/28.X3t5fX/29.X7fX/28.3X4fgf5X/27.X2nfji2g3f3nmX/6.2X18.Xf3nfhg4fn2mkfX/5.XjnX16.X2jf2mfj4fm3lkfiX/3.3XjfX15.X2j2if2l4f3l3kfgfX/2.XnjXjhX14.X2jihg2f2l2f2l4kfg2fX/2.XjifjhfX12.X2ji2h3f9k5fjX/.3XgfjgfX11.X2ji2h5f6k2f2qp2f2jX/X3j6fX10.Xji2h4f2q6f3qpo2f2ijX/Xn3h4fgf3X6.X2j2h4f9q4pof4ifX/.2X5fg3f2n2X3.X2jih3fX11p4of5hX/3.2X2ji3f5n3X2jihg2f2Xqo6p7oXf5hX/4.Xj4fn4mn2mXjihg2fX.Xq14o2Xf3hgiX/3.Xjif2Xnlm6lfjhg2fX3.X12ofX2.Xf4gfX/3.XifX2.Xlk4l3kfg2fX5.X2f6o4fX3.X3g2fX/4.nX4.X7kfg2fX6.Xjh6fg2fX5.X4fX/11.2X4k4fX7.Xjh7g2fX5.Xn3fX/13.4X3fX8.Xji6g3fX4.X2nmnfX/17.3X9.Xjhg8fX3.X3n2lkX/30.Xg9fX3.X2nml2kX/29.Xfi9fmX.X2nm2lkX/28.X2n9f2nX.X2nml2kX/27.X11n3ml2Xn2ml2kX/26.X3n11m2lkfnm2lkX/26.X2n4m10lkfm2l2kX/27.X2m11l3kX2f3kX/27.Xn3l12kX2jfkX/27.Xn15kfjifX/28.X14k2fihfX/29.4X10fj4fX/33.Xdc3r2cfj2f2jiX/33.Xe5cfji2fjifX/34.Xd4cfi2fjfhgfX/35.X3c2rn2fjfj2fX/35.Xe6cfi4faX/36.X6cfifcfnaX/37.X6cn2c2baX/37.Xe8c2baX/37.Xec3r4c2b2aX/37.X2e7c2b2aX/37.X2ed6c2b2aX/37.X2ed6c2b2aX/37.X2ed6c2b2aX/37.X2e3r3c3b2aX/37.X2ed5c3b2aX/36.X3ed4c4b2aX/36.X2e2d3c4b3aX/36.Xe3d2c5b3aX/37.Xd4c4b4aX/37.Xe3c4b4aX/37.Xe5b6aX/38.Xb9aX/39.X8aX/40.3X3a2X/43.3X'],
 idle3:[-36,-79,'32.7X/30.2X7nX/28.2X3n6mkX/27.X3n9lX/26.X2n2l10kX/27.X4k8fX/26.Xj4f4i3hgfX/26.X4j3i3h3gfX/26.X3fi3f3h3gfX/26.Xj2w2ih2wh2g3fX/27.X2v3h2v3g3fX/27.Xj4h4g3fX/27.Xj2h4g5fX/27.Xji4g6fX/28.X2g8fX/29.X3t5fX/30.X7fX/29.3X4fgf5X/28.X2nfji2g3f3nmX/27.Xf3nfhg4fn2mkfX/26.X2jf2mfj4fm3lkfiX/5.2X18.X2j2if2l4f3l3kfgfX/4.XjnX16.X2jihg2f2l2f2l4kfg2fX/.2X.XjfX15.X2ji2h3f9k5fjX/Xnj2XjhX14.X2ji2h5f6k2f2qp2f2jX/Xj2iXjhfX13.Xji2h4f2q6f3qpo2f2ijX/.XghfjgfX12.X2j2h4f9q4pof3ihfX/.2X2fi3fX10.X2jih3fX11p4of5hX/X2j5fhf5X4.X2jihg2f2Xqo6p7oXf3hghX/Xnfh3fg3f4n2X.X2jihg2fX.Xq14o2Xf2h2giX/.3Xfji3f7n2Xjihg2fX3.X12ofX2.X3g3fX/3.X2j2fX2n4mlmkfjhg2fX5.X2f6o4fX3.X5fX/3.Xj2f2Xn6l2kfig2fX6.Xjh6fg2fX4.X2n2fX/3.XifX2.Xl7kfg2fX7.Xjh7g2fX3.X3nmfX/4.nX4.X6k4fX8.Xji6g3fX2.X3n2lkX/11.6X3fX9.Xjhg8fX2.X2nml2kX/17.3X11.Xg9fX.X2nm2l2kX/30.Xfi9fm2X2nml2kX/29.X2n9f2n2Xnm2l2kX/28.X11n3mlfn2l2kX/27.X3n11m2lkfl3kX/27.X2n4m10lk3fkX/28.X2m11l3kf2iX/28.Xn3l12k3fX/28.Xn15kfjfX/29.X14kf2jiX/30.4X10fjf2hfX/34.Xdc3rcfifjhfgfX/34.Xe5cfifj4fX/35.Xd5cnfj2fcfnX/36.X3c3rc3fc2bX/36.Xe7cn2cb2aX/37.X10c2baX/38.X9c2baX/38.Xe8c2baX/38.Xec3r4c2b2aX/38.X2e7c2b2aX/38.X2ed6c2b2aX/38.X2ed6c2b2aX/38.X2ed6c2b2aX/38.X2e3r3c3b2aX/38.X2ed5c3b2aX/37.X3ed4c4b2aX/37.X2e2d3c4b3aX/37.Xe3d2c5b3aX/38.Xd4c4b4aX/38.Xe3c4b4aX/38.Xe5b6aX/39.Xb9aX/40.X8aX/41.3X3a2X/44.3X'],
 idle4:[-38,-79,'34.7X/32.2X7nX/30.2X3n6mkX/29.X3n9lX/28.X2n2l10kX/29.X4k8fX/28.Xj4f4i3hgfX/28.X4j3i3h3gfX/28.X3fi3f3h3gfX/28.Xj2w2ih2wh2g3fX/29.X2v3h2v3g3fX/29.Xj4h4g3fX/29.Xj2h4g5fX/29.Xji4g6fX/30.X2g8fX/31.X3t5fX/32.X7fX/31.3X4fgf5X/30.X2nfji2g3f3nmX/6.2X21.Xf3nfhg4fn2mkfX/2.2X.XjnX19.X2jf2mfj4fm3lkfiX/.Xnj2XjfX18.X2j2if2l4f3l3kfgfX/.Xj2iXjfX17.X2jihg2f2l2f2l4kfg2fX/2.X2hfjfX16.X2jihg3f9k5fjX/.2Xj2fjfX15.X2jihg5f6k2f2qp2fijX/X2j3fi2fX13.X2jihg3f3q6f3qpo2f2ij2X/Xn2h4fhf4X8.X2jihg3f10q4pofhi2h2jX/.2X2fji4f3n3X4.X2jihg2f2X11p4o2f4h2iX/3.Xji4f7nX2.X2jihg2fX.Xqo6p7o2Xf5hfX/2.Xji3fX2n4m2nm2X2jihg2fX2.Xq14oX.Xfh3gfX/2.Xif4Xnlm6lkfjihg2fX4.X12ofX3.X3fgfX/3.nX4.Xlk5l2kfi2g2fX6.X2f6o4fX3.X3n2fX/10.X8kfg3fX7.Xjh6fg2fX3.X3n2mfX/11.2X5k4f2X8.Xjh7g2fX3.X2nm2lkX/13.5X3fX10.Xji6g3fX3.Xn2ml2kX/18.3X11.Xjhg8fX2.X2nm2lkX/33.Xg9fX2.X2nml2kX/32.Xfi9fm2X2nm2l2kX/31.X2n9f2n2Xnf2l2kX/30.X11n3ml2Xj2f2kX/29.X3n11m2lkfj2ifX/29.X2n4m10lkfihfX/30.X2m11l3k4fX/30.Xn3l12kf2jiX/30.Xn15kfjifX/31.X14kfjfhgX/32.4X11fjfj2fX/36.Xdc3r4cfj4fX/36.Xe8cfi3fn/37.Xd8c2fcbaX/38.X3c3r2cn2c2bX/38.Xe10cb2aX/39.X10c2baX/40.X9c2baX/40.Xe8c2baX/40.Xec3r4c2b2aX/40.X2e7c2b2aX/40.X2ed6c2b2aX/40.X2ed6c2b2aX/40.X2ed6c2b2aX/40.X2e3r3c3b2aX/40.X2ed5c3b2aX/39.X3ed4c4b2aX/39.X2e2d3c4b3aX/39.Xe3d2c5b3aX/40.Xd4c4b4aX/40.Xe3c4b4aX/40.Xe5b6aX/41.Xb9aX/42.X8aX/43.3X3a2X/46.3X'],
 idle5:[-38,-79,'34.7X/32.2X7nX/30.2X3n6mkX/29.X3n9lX/28.X2n2l10kX/29.X4k8fX/28.Xj4f4i3hgfX/28.X4j3i3h3gfX/28.X3fi3f3h3gfX/28.Xj2w2ih2wh2g3fX/29.X2v3h2v3g3fX/29.Xj4h4g3fX/29.Xj2h4g5fX/29.Xji4g6fX/30.X2g8fX/3.nX2.Xn22.X3t5fX/2.Xji2XjiX22.X7fX/2.Xji2XjfX21.3X4fgf5X/2.Xjif2jfX20.X2nfji2g3f3nmX/.3XhfjhfX19.Xf3nfhg4fn2mkfX/Xnjfjfj2fX17.2X2jf2mfj4fm3lkfiX/Xi2h5fX16.X3j2if2l4f3l3kfgfX/.2X2fj2fgfX14.X2j2ihg2f2l2f2l4kfg2f2X/2.X2ji4f4X10.X2ji2hg3f9k5f2jX/.Xji5fX4n2X7.X2ji2h6f6k2f2qp2fi2jX/.Xnf5X7nX5.X2ji2h4f3q6f3qpo2f2i2jX/2.2X4.X2n4m2nX3.X2jihg4f10q4pofg2h2ij2X/8.Xnl3m3lm3X2jihg3f2X11p4oX2f4hijX/9.Xlk5l2kf2jihg2f2X.Xqo6p7o2X2f4h2iX/10.X8kf2i2g2fX3.Xq14oX.2Xfgh3gfX/11.2X5kfghg3fX5.X12ofX4.Xg5fX/13.2X2k6f2X7.X2f6o4fX5.X3nfX/15.3X4fX9.Xjh6fg2fX5.X3nmkX/18.4X10.Xjh7g2fX5.X2nmlkX/32.Xji6g3fX4.X2nm2lkX/32.Xjhg8fX4.X2nml2kX/33.Xg9fX4.Xnm2l2kX/32.Xfi9fmX2.X2n2l2kX/31.X2n9f2nX2.Xnmf3kX/30.X11n3mlX2.XfjfkX/29.X3n11m2lk2X3jiX/29.X2n4m10lk2X2fi2fX/30.X2m11l3k2Xj2fjfX/30.Xn3l12k2X2f2jiX/30.Xn15kfj2fjihfX/31.X14k2fifjf2gfX/32.4X11f2iXjfX2fX/36.Xdc3r5cfnfjf3Xn/36.Xe11cfifX/37.Xd11c2fX/38.X3c3r5cbnX/38.Xe10cb2aX/39.X10c2baX/40.X9c2baX/40.Xe8c2baX/40.Xec3r4c2b2aX/40.X2e7c2b2aX/40.X2ed6c2b2aX/40.X2ed6c2b2aX/40.X2ed6c2b2aX/40.X2e3r3c3b2aX/40.X2ed5c3b2aX/39.X3ed4c4b2aX/39.X2e2d3c4b3aX/39.Xe3d2c5b3aX/40.Xd4c4b4aX/40.Xe3c4b4aX/40.Xe5b6aX/41.Xb9aX/42.X8aX/43.3X3a2X/46.3X'],
 gaze0:[-40,-83,'61.n/57.Xn2.2X/56.Xji2XjiX/56.XjiX2jf3X/56.Xjh4fXjin/32.5X20.Xh3fXjifX/29.3X5nX19.Xj4fifX/7.Xn18.2X4n4mlX18.X4fjf2X/3.Xn.XjiX16.X3nm6l2kX17.Xj2f2jhjiX/2.X2j2XjfX15.X2n3l7kX18.Xjgfi4fXn/2.XjifXjfX15.Xnl4k6fgX17.2X3f4X/.3Xhf2jfX15.Xm2k3f2i4hgfX15.X2n2fX/n2jfjfj2fX15.X3fj2i5h2gfX14.X3nmlX/Xjhi2fi2fX15.X3ji3f3h3gfX14.X2n2l2kX/.X6fhX15.X3f2ih2w3g3fX13.X2nml2kX/.X3jifg2fX14.Xj2w3h2v2g4fX13.X2nml2kX/X2j6f3X14.X2v3h3g5fX12.X2nm2lkX/Xn2f2X3f3nX13.Xj2h4g5fX13.X2nml2kX/.3X2.Xf5nX12.Xjf4g5fX14.Xn3l2kX/6.X5nmnX12.X9fX15.Xnl3kX/6.Xnmn4mkX12.2X3t4fX14.Xfml3kX/7.Xl3m3lX14.X5fgf5X8.2Xj2fk2X/8.Xk4lklX12.3X3f2g2f3nmX4.3X3jhgfX/9.Xk2l4kX10.X2nfjh2g3f2nmkf4X4j2ig2fX/10.X6kX10.X3nfg5fm2lkf2if2j3i2g2fX/11.X4kfj10X2f2mfi4f3l2kfh2f2ih2g3fX/12.X2kf2h12jf2l4f2l4k4fh2g3f2X/13.X3fgh6ij4ihfk3lu5k5fg3f2X/14.X3f2g6hi3h3f7k2f2qp4f2X/15.X11fg6f4k2f3qpo2f2X/16.3X13f2q4f2q4po2X/19.9X3f7q3p4oX/28.2X9p6oX/29.Xq2o4p8oX/29.Xq12ofX/30.X10o3fX/31.X3f4o2fg2fX/31.Xjhg4f3g2fX/32.Xi8g2fX/32.Xjh2g7fX/32.Xjg9fX/33.Xg10fX/32.Xfi9f2nX/32.Xn5f4n4mX/31.X4n9m2lkX/30.X3n8m5lkX/30.X2n3m9l3kX/30.Xn2m4l10k2X/31.X4l12kfeX/31.Xn14kfd2eX/32.X7k7f2cdedX/33.5X2fc3r6cdcaX/38.X12cdcX/38.Xe12cbaX/39.Xa3c3r6cbX/40.Xa10c2baX/41.X10c2baX/42.X9c2baX/42.Xe8c2b2aX/43.Xc3r4c2b2aX/42.X2e7c2b2aX/42.X2ed6c2b2aX/42.X3e6c2b2aX/42.X2e2d5c2b2aX/42.X2e3r3c3b2aX/42.X2ed5c3b2aX/41.X3ed4c4b2aX/41.X2e2d3c4b3aX/41.Xe3d2c5b3aX/42.Xd4c4b4aX/42.Xe3c4b4aX/42.Xe5b6aX/43.Xb9aX/44.X8aX/45.3X3a2X/48.3X'],
 gaze1:[-42,-85,'63.Xn/62.XjiX/59.nX.Xjf3X/58.X2j2XjfXjin/58.Xj2ifj2fifX/59.X2g5f2X/60.X4f3jiX/5.X28.5X21.X3f2j2hfX/4.XnX2.Xn20.3X5nX20.Xjifi4fXn/4.Xjf2XiX18.2X4n4mlX19.Xi2g2f3X/2.3XjfXjiX17.X3nm6l2kX17.Xn4fX/.Xnjfjf2jfX16.X2n3l7kX17.X3nmfX/.Xjifjfj2fX16.Xnl4k6fgX16.X2n2lkX/2.X4fifX17.Xm2k3f2i4hgfX14.X2nml2kX/.2X2ji4fX16.X3fj2i5h2gfX14.X2nml2kX/X3j3fg2fX16.X3ji3f3h3gfX13.X2nm2lkX/.n4fg2fXn2X14.X3f2ih2w3g3fX13.X2nml2kX/2.4X3f4nX13.Xj2w3h2v2g4fX12.X2nm2l2kX/6.2X5nkX13.X2v3h3g5fX12.X2n2l2kX/7.X4n2mX13.Xj2h4g5fX13.Xn2l3kX/7.X2n5mX12.Xjf4g5fX14.Xfl3kX/8.X4m2lnX12.X9fX15.Xjf2kX/9.Xm4lkmX12.2X3t4fX13.2X2jh2fX/9.Xn4l3kX13.X5fgf5X6.2X3jigfX/10.X7kX12.3X3f2g2f3nmX3.2X3j2ig2fX/11.X5kfjX10.X2nfjh2g3f2nmkf3X3j2i2g2fX/12.X4kfhj8X2.X3nfg5fm2lkf2ifj2ihg3fX/13.2X2fg2h8j2X2f2mfi4f3l2kfh2fih2g2f2X/15.X2f2ghi10jf2l4f2l4k4f2g3fX/15.Xj3f2gh9ihfk3lu5k8f2X/16.X7f4ghg2h3f7k2f2qp3f2X/17.3X9fg6f4k2f3qpo2fX/20.5X9f2q4f2q4po2X/25.5X3f7q3p4oX/30.2X9p6oX/31.Xq2o4p8oX/31.Xq12ofX/32.X10o3fX/33.X3f4o2fg2fX/33.Xjhg4f3g2fX/34.Xi8g2fX/34.Xjh2g7fX/34.Xjg9fX/35.Xg10fX/34.Xfi9f2nX/34.Xn5f4n4mX/33.X4n9m2lkX/32.X3n8m5lkX/32.X2n3m9l3kX/32.Xn2m4l10k2X/33.X4l12kfeX/33.Xn14kfd2eX/34.X7k7f2cdedX/35.5X2fc3r6cdcaX/40.X12cdcX/40.Xe12cbaX/41.Xa3c3r6cbX/42.Xa10c2baX/43.X10c2baX/44.X9c2baX/44.Xe8c2b2aX/45.Xc3r4c2b2aX/44.X2e7c2b2aX/44.X2ed6c2b2aX/44.X3e6c2b2aX/44.X2e2d5c2b2aX/44.X2e3r3c3b2aX/44.X2ed5c3b2aX/43.X3ed4c4b2aX/43.X2e2d3c4b3aX/43.Xe3d2c5b3aX/44.Xd4c4b4aX/44.Xe3c4b4aX/44.Xe5b6aX/45.Xb9aX/46.X8aX/47.3X3a2X/50.3X'],
 lash0:[-42,-77,'31.3X/27.4X3nX/25.2X5nmlkX/24.X3nm4l2kX/23.X2nm2l5kfX/22.X2n2l3k4fhfX/21.X2nl3k2f3i2hgX/22.X3k2f3i3h2gfX/22.X3f3i5h2gfX/22.X3ji3f3h2g2fX/22.X3fi2h2wh2g3fX/22.Xj2w3h2v2g4fX/23.X2v2h5g4fX/23.Xj3h4g4fX/24.Xf3g6fX/25.X9fX4.X/26.Xf3t4f5XmX/27.2X5fg2f3nmf3X/28.2Xfi3g2f2nmkfijiX/27.X2nfhg4fm2lkfh2f2X/27.X2nfj5f2l2kfg2f2j3X/26.X2f2m5fl4k4fi4j2X/25.X3jf2l2ful4kf2qpf2hi4j2X/24.X2j2i2f7k2f2qpof2g2h5jX/23.X2ji2h2f6kf4qpo4fg6iX/23.Xji2h9f2q4po2X4f2i3hfX/22.X2jih4f6q3p4oX.3X2fh4fX/22.Xjihg3f5q3p6oX4.2Xf3nfX/21.X2j2h2fX7p7ofX5.X4nmX/20.X2jih3fXq12o2fX5.X2n2mlkX/20.Xjihg2fX.X10o4fX5.Xn2m2lkX/19.X2jhg2fX3.2X6o2f2g2fX5.Xnm3lkX/18.X2jih2fX5.X6f4g2fX5.Xnm2l2kX/14.4X2jihgfX7.X7g4fX5.Xnml3kX/12.2X4nfihg2fX7.Xj2g8fX5.Xn2l3kX/10.2X5nmlfg2fX9.Xg10f2X3.Xn3fkX/9.X5n3l2k2fX10.Xj9f3nX3.X3jX/7.2X4n3l3kf2X11.X8f2n2mnmX.X2j2ihX/.6X2jfn3l5kX12.X2n3f2n6m2lk2Xj5fX/X5jfj2ifl5k2X13.X2n10m3lk2Xfjf2jiX/nj2h4fhg2f3k2X15.Xn7m5l3kX.X2fj2iX/.X2fj7fk2X16.X2n2m6l7kfXjfjf3gX/.X2jfjf2ji3X18.X2nm2l12k2fjfjh4fX/X2i2fjfjifX21.X3l12kfdfifXhf3Xn/.n2XjifXhfX21.Xn10k4f2cd3fjfX/3.Xjf2XjfX22.X5k5fr6cn2d2fX/3.Xif2XifX23.6Xab2r9cdcfX/4.nX2.Xn30.Xab12cbn/41.Xa3c3r6cbaX/42.Xa10c2baX/43.Xa9c2baX/44.X9c2b2aX/45.X8c2b2aX/45.Xe3r4c2b2aX/45.Xe7c2b2aX/44.X3e6c2b2aX/44.X3ed5c2b2aX/44.X3ed5c2b2aX/44.X2e3r3c3b2aX/44.X2e2d4c3b2aX/43.X3ed4c4b2aX/43.X2e2d3c4b3aX/43.Xe3d3c4b3aX/44.Xd4c4b4aX/44.Xe3c4b4aX/44.Xe5b6aX/45.Xb9aX/46.X8aX/47.3X3a2X/50.3X'],
 lash1:[-42,-77,'31.3X/27.4X3nX/25.2X5nmlkX/24.X3nm4l2kX/23.X2nm2l5kfX/22.X2n2l3k4fhfX/21.X2nl3k2f3i2hgX/22.X3k2f3i3h2gfX/22.X3f3i5h2gfX/22.X3ji3f3h2g2fX/22.X3fi2h2wh2g3fX/22.Xj2w3h2v2g4fX/23.X2v2h5g4fX/23.Xj3h4g4fX/24.Xf3g6fX/25.X9fX4.X/26.Xf3t4f5XmX/27.2X5fg2f3nmf3X/28.2Xfi3g2f2nmkfijiX/27.X2nfhg4fm2lkfh2f2X/27.X2nfj5f2l2kfg2f2j3X/26.X2f2m5fl4k4fi4j3X/25.X3jf2l2ful4kf2qpf2hi5j3X/24.X2j2i2f7k2f2qpo2f3gi6jX/23.X2ji2h2f6kf4qpo6fg5ifX/23.Xji2h9f2q4po3X5fi4fX/22.X2j2h4f6q3p4oX2.4X2f3nfX/21.X2jih4f5q3p6oX6.X4nmX/20.X2jihg2fX7p7ofX6.X2n2mlkX/20.Xjihg2f2Xq12o2fX6.Xn2m2lkX/19.X2jhg2fX2.X10o4fX6.Xn2m2lkX/13.6X2jig2fX4.2X6o2f2g2fX6.Xnm2l2kX/10.3X5nfjih2fX6.X6f4g2fX6.Xnml3kX/9.X6n2mkf2gfX8.X7g4fX7.X2l3kX/.X5.2X5nm3lk4fX8.Xj2g8fX7.Xn4fX/Xj5XjX2n5l3k2f2X10.Xg10f2X6.X3jiX/njhj3fjif2l6k3X12.Xj9f3nX4.X2j2ifX/.X2fj2fig2f6kX15.X8f2n2mnmX3.Xj3fjfX/X3jfj5f2k4X15.X2n3f2n6m2lkX3.Xjf2jiX/Xi2fjf2jf4X19.X2n10m3lkX3.XfjfhghX/niXjifjifX22.Xn7m5l3kX2.Xjfji4fX/.XjifXjgfX21.X2n2m6l7kf3XjfXhf3X/.Xif2Xj2fX21.X2nm2l12kf2eXifXjfX2.n/2.nX2.XfX23.X3l12kfd3eXnXj2fX/7.Xn23.Xn10k4f2c2d2eX.XfX/33.X5k5fr6c4dX.n/34.6Xab2r9cdcaX/40.Xab12cbX/41.Xa3c3r6cbaX/42.Xa10c2baX/43.Xa9c2baX/44.X9c2b2aX/45.X8c2b2aX/45.Xe3r4c2b2aX/45.Xe7c2b2aX/44.X3e6c2b2aX/44.X3ed5c2b2aX/44.X3ed5c2b2aX/44.X2e3r3c3b2aX/44.X2e2d4c3b2aX/43.X3ed4c4b2aX/43.X2e2d3c4b3aX/43.Xe3d3c4b3aX/44.Xd4c4b4aX/44.Xe3c4b4aX/44.Xe5b6aX/45.Xb9aX/46.X8aX/47.3X3a2X/50.3X'],
 coil:[-27,-79,'28.8X/26.2X8n2X/25.X3n6m3nX/25.Xn10lmkX/25.Xm12kX/6.Xn16.Xj11f2kX/3.X.XjiX.X13.Xf3j3i4hg2fX/2.Xn2Xjf2XiXn11.Xj2fi3f3h2g2fX/2.Xjf2jfXjiX12.Xj2w2ihw2h3g2fX/2.XjfjhfjifX12.Xj2v2hvhw2g3fX/.3X3fjifX13.Xji4hv3g3fX/X4jififX14.Xjihgh3g5fX/Xnfh5fX15.Xih4g5fX/.3X2fg2fX15.Xj2g8fX/4.X4fX16.X3t5f2X/5.X3fnX16.X6fX/5.X5nX13.4X5fX/5.X4nmnX10.2X3nfji2gf3X/5.X2n3mlkX7.2X2f2nf2jhg3f2n2X/5.Xn3m3lX6.X4jf2mfhg4fnmlmX/6.X2m3l2kX3.2X2j3i2fmfi4fm2l2kfX/7.X3l3kX.2X3ji2hg2f2l4f3l2kfihX/7.Xn5kfX3j2i2h4f4ku6k4fX/8.X5kfij2i2hg6f9kfg2fX/9.X3kf2gih2g5f3q2f4k7fjX/10.2X5fg4fXf6q4f2q3p2fijX/11.Xj6f4X2q8p2q2p2of3ifX/12.X4f2X3.Xq12p3ofi2hiX/13.4X5.Xp3o5p6oXf5hX/23.2X13o2Xf4hiX/24.X2f11oX.Xfh3gfX/24.Xji2f5o3fX3.X5gX/24.Xji2h7fX5.X2g3fX/24.Xjih5g3fX5.X5fX/24.Xj2h5g3fX5.X2n3fX/23.2Xjgfg6fX5.X2n2mfX/22.Xnfi9fX4.X3n2lkX/21.X3n10fX3.X3n2l2kX/20.X8n6fkX2.X2nml2kX/20.X2nmn6mn3mlX.X2nm2l2kX/20.Xn12m2lk2X2n2l2kX/20.Xnm9lm3lk2Xn2l3kX/20.Xn3lk8l3k2X3f2kX/21.Xl10kl3kX4jfX/21.Xm14k2f2ihfX/22.4X2f8k2fj4fX/25.X2e7fkfj2f2jX/26.Xed3r3cfjfjfjifX/26.Xed5cfjifjfjgfX/26.Xed6cn2fjfX2fX/27.Xe2c3r2c2fj2f2Xn/28.Xd7cfi2fX/28.Xe8cfn2aX/29.X9cb2aX/29.Xe8cb2aX/29.Xed3r4cb2aX/29.X2e7c2baX/29.X2ed6c2baX/29.X2ed6c2baX/29.X2ed6c2b2aX/29.X2e3r3c3b2aX/29.X2ed5c3b2aX/28.X3ed4c4b2aX/28.X2e2d3c4b3aX/28.Xe3d2c5b3aX/29.Xd4c4b4aX/29.Xe3c4b4aX/29.Xe5b6aX/30.Xb9aX/31.X8aX/32.3X3a2X/35.3X'],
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
 toneShift({a:rageTones[0],b:rageTones[1],c:rageTones[2],d:rageTones[3],e:rageTones[4],f:'#173c2c',g:'#38784a',h:'#6cb068',i:'#b0dc8c',j:'#f0ffc4',r:'#e6ff9a',s:'#8ab84a',u:'#ffffff',v:'#ffffff',w:'#ffe45c'}),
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
 const flow=(P,amp)=>reduced.matches||!o.hp?P:ripple(P,amp,1,1.3,4.2)
 if(!tail.front)thick(flow(curve(tail.path),1.3),9,tones,.8)
 for(const i of [7,3,4,2])if(i<4+o.grown)snake(i)
 const beat=reduced.matches||!o.hp?0:time*(o.raged?1.35:1),frame={idle:Math.floor(beat*5.5)%6,gaze:Math.floor(beat*7)%2,lash:Math.floor(beat*6)%2}[p.kind]??''
 part('base'+Math.floor(beat*3)%4,0,0);part(p.kind+frame,p.dx,p.dy)
 if(tail.front)thick(flow(curve(tail.path,14),.8),8,tones,.6)
 for(const i of [5,1,6,0])if(i<4+o.grown)snake(i)
}
// Beaten, her own curse takes her from the coils up. Then she breaks apart.
const crumbleStart=1.15
let gorgonRuin=null
function drawGorgon(o){
 c.save()
 if(o.hp){drawGorgonBody(o,o.raged?1:0);c.restore();return}
 const top=floor-128,line_=floor+2-(136*easeStep(deathAge,.12,.8))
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
  const {e,f}=c.getTransform(),w=130,h=132,layer=document.createElement('canvas');layer.width=w;layer.height=h
  const g=layer.getContext('2d');g.imageSmoothingEnabled=false
  g.drawImage(scene,-e/arenaScale-(o.x-66),-f/arenaScale-top,scene.width/arenaScale,scene.height/arenaScale)
  c.save();c.resetTransform();c.clearRect(0,0,scene.width,scene.height);c.restore()
  gorgonRuin=breakGorgon(o,layer)
 }
 const t=deathAge-crumbleStart
 c.imageSmoothingEnabled=false
 for(const part of gorgonRuin){
  const age=Math.max(0,t-part.delay),drop=part.rest-part.y,land=Math.sqrt(Math.max(0,drop)/270),b=Math.min(1,Math.max(0,(age-land)/.15))
  const x=part.x+part.vx*Math.min(1,age/(land+.15))*.5,y=age<land?part.y+270*age*age:part.rest-10*b*(1-b)
  // Long pieces topple over on the way down.
  const img=part.upright&&age<land*.55?part.upright:part.stone.base
  c.drawImage(img,round(o.x+x-img.width/2),round(floor+y-img.height/2))
 }
 // Dust rolls out along the flags.
 const f=(t-.12)/.85
 if(f>0&&f<1&&!reduced.matches){
  c.globalAlpha=.55*(1-f)
  for(const side of [-1,1])for(let i=0;i<8;i++)disk(round(o.x+4+side*(10+i*5+24*Math.sqrt(f))),round(floor-3-(i%3)*3-10*f),round((3+i%3)*(1.25-f*.5)),i%2?'#7f8d88':'#aeb8ae')
  c.globalAlpha=1
 }
 c.restore()
}
// Jagged pieces that come down on each other and settle into a heap. Her head comes
// away whole and ends up in front, still staring.
function breakGorgon(o,layer){
 const w=layer.width,h=layer.height,g=layer.getContext('2d'),blank=()=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el}
 const [hx,hy]=leanPoint([-2,-70],gorgonLean.hide),cx=66+hx,cy=128+hy,size=22
 const head=document.createElement('canvas');head.width=head.height=size
 const k=head.getContext('2d'),face=gorgonArt[2].idle0,from=face.img.getContext('2d').getImageData(0,0,face.img.width,face.img.height)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const r=Math.hypot((x-size/2)*1.06,y-size/2)+1.2*(speckle(x/2.4,y/2.4,6)-.5)
  if(r<9.4)g.clearRect(round(cx-size/2+x),round(cy-size/2+y),1,1)
  // Her face, clear of the hand that covered it, broken off below the jaw.
  const X=x-size/2-2-face.x,Y=y-size/2-70-face.y,q=(Y*from.width+X)*4
  if(X<0||Y<0||X>=from.width||!from.data[q+3]||y>size-5+2*Math.sin(x*1.7))continue
  k.fillStyle=`rgb(${[0,1,2].map(n=>from.data[q]<30?from.data[q+n]:Math.min(228,round(from.data[q+n]*1.2+8)))})`;k.fillRect(x,y,1,1)
 }
 // Hollow eyes, and a dark edge all round.
 k.fillStyle=ink;k.fillRect(4,10,3,2);k.fillRect(9,10,3,2)
 const cut=k.getImageData(0,0,size,size).data,solid=(x,y)=>x>=0&&y>=0&&x<size&&y<size&&cut[(y*size+x)*4+3]>0
 let foot=0
 for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!solid(x,y)&&(solid(x+1,y)||solid(x-1,y)||solid(x,y+1)||solid(x,y-1))){k.fillStyle=ink;k.fillRect(x,y,1,1);foot=y+1}
 const parts=shardsOf({base:layer,glow:blank(),w:w-2,h:h-2}).map((stone,i,all)=>{
  let upright=null
  if(stone.base.height>stone.base.width*1.25&&stone.base.height<26){
   upright=stone.base
   const el=document.createElement('canvas');el.width=upright.height;el.height=upright.width
   const r=el.getContext('2d');r.translate(i%2?el.width:0,i%2?0:el.height);r.rotate(i%2?Math.PI/2:-Math.PI/2);r.drawImage(upright,0,0)
   stone={...stone,base:el,w:el.width-2,h:el.height-2}
  }
  const x=w/2-66+stone.ox,y=h/2-128+stone.oy,spread=(i*41%all.length)/all.length-.5
  // Everything is drawn in toward the middle, so that it heaps.
  return {stone,upright,x,y,vx:2*(x*.62+spread*30+3-x),delay:.02+.22*Math.min(1,-y/90)+.05*Math.abs(spread)}
 })
 const piled=pileRubble(parts)
 const skull={stone:{base:head,w:size-2,h:size-2},x:hx,y:hy,vx:2*(-38-hx),delay:.3,rest:0}
 skull.rest=size/2-foot+1
 return [...piled,skull]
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
 // The back wall: old courses of stone, a serpent carved right along it, and arches
 // open to the night, where the hall goes on and so do the dead.
 const arches=[[13,11,34],[42,7,44],[79,19,22],[115,6,44],[138,7,38]],wall=['#0b1824','#102130','#152a3a','#1b3545','#254552'],night=['#143440','#1d4851','#2b6066','#437c7a','#649a8c']
 const within=(x,y,[cx,r,top],grow=0)=>Math.abs(x-cx)<r+grow&&(y>=top+r||Math.hypot(x-cx,y-top-r)<r+grow)
 const tint=(x,y,v,list)=>{v=Math.max(0,Math.min(list.length-1.01,v));const n=Math.floor(v);return list[n+(v%1>(bayer[(y&3)*4+(x&3)]+.5)/16?1:0)]}
 for(let y=-9;y<108;y++)for(let x=-8;x<152;x++){
  const open=arches.find(a=>within(x,y,a))
  if(open){rect(x,y,1,1,tint(x,y,3.9-Math.hypot((x-70)/60,(y-66)/34)*2.1+(y>92?-(y-92)*.14:0),night));continue}
  const ring=arches.find(a=>within(x,y,a,4)),lit=1.9-Math.hypot((x-70)/90,(y-40)/70)*1.3
  if(ring){
   const a=Math.atan2(y-ring[2]-ring[1],x-ring[0]),d=Math.hypot(x-ring[0],Math.min(0,y-ring[2]-ring[1])),joint=y<ring[2]+ring[1]?Math.abs((a*(ring[1]+3)/7+90)%1)<.17:(y+x*0)%11===0
   rect(x,y,1,1,joint?wall[0]:tint(x,y,lit+(d<ring[1]+1.3?1.9:.8),wall));continue
  }
  const row=Math.floor((y+9)/9),shift=row%2*8,col=Math.floor((x+shift+16)/16),edge=(y+9)%9===0||(x+shift+16)%16===0
  rect(x,y,1,1,edge?wall[0]:tint(x,y,lit+.9*(speckle(col*3.7,row*2.3,5)-.5)+((y+9)%9===1?.5:0),wall))
 }
 // The serpent, winding in and out above the arches.
 for(let x=-8;x<152;x++){
  const y=15+7*Math.sin(x*.105+.9),hump=arches.some(a=>within(x,y+4,a,4))
  if(hump)continue
  for(let k=-3;k<=3;k++)rect(x,y+k,1,1,k===-3?'#3f6a72':k===3?'#0b1824':k<0?'#2c5260':(x+k)%4===0?'#152a3a':'#20404e')
 }
 // Those who fell further in. The last of them are hardly more than mist.
 g.save();g.beginPath()
 for(const [cx,r,top] of arches){g.moveTo(cx+r,107);g.arc(cx,top+r,r-.5,0,Math.PI,true);g.lineTo(cx-r+.5,107);g.lineTo(cx+r,107)}
 g.clip();g.imageSmoothingEnabled=false
 // They stand on a terrace, one row behind another.
 for(const [shade,size,base,at] of [['#33696c',.4,89,[7,20,42,67,91,115,138]],['#235660',.54,96,[79]]]){
  at.forEach((x,i)=>{
   const p=paintPart(fallenParts[size>.5?'strike':['strike','recoil','guard','strike','broken'][i%5]],Object.fromEntries([...'Xabcde'].map(k=>[k,shade])))
   g.save();g.translate(x,base);g.scale((i%3===2?-1:1)*size,size);g.drawImage(p.img,p.x,p.y);g.restore()
  })
  rect(-8,base,160,1,'#5b918e');rect(-8,base+1,160,9,size>.5?'#23525a':'#2c5f66')
 }
 for(let x=-8;x<152;x+=13)rect(x,98,1,8,'#1c4650')
 for(const [cx,r,top] of arches)for(let i=0;i<r*1.6;i++){
  // Leaves hang into the openings and crowd in at the foot.
  const x=cx-r+i*1.3+rand()*2,long=4+rand()*13*(1-.5*Math.abs(x-cx)/r);let q=x
  for(let k=0;k<long;k++){q+=(rand()-.5)*.7;rect(q,top+Math.max(0,r-Math.sqrt(Math.max(0,r*r-(x-cx)**2)))+k,k%3===1?2:1,1,i%2?'#12303a':'#1a4038')}
 }
 g.restore()
 for(let i=0;i<70;i++){const x=rand()*160-8,y=rand()*104-6;if(!arches.some(a=>within(x,y,a,1)))for(let k=0;k<2+rand()*4;k++)rect(x+(rand()-.5)*4,y+k,1+rand()*2,1,i%3?'#1c4038':'#2a5a44')}
 // Moonlight through a hole in the roof.
 for(let y=-120;y<107;y++)for(let x=-8;x<152;x++){
  const m=x+(y+120)*.34-104,d=Math.abs(m)/17
  if(d<1&&(1-d)*.4>(bayer[(y&3)*4+(x&3)]+.5)/16)rect(x,y,1,1,y<20?'#3d6e78':'#5b918e')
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
