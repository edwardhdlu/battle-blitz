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
  if(crossed(b.at-glintLead-.03))beep(880,1240,.09,.085)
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
   if(crossed(look.at-glintLead-.03))beep(1180,1760,.1,.1)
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
   if(guardingNow(u)){
    a.burn=0;leanOnShield(u,dt);if(Math.random()<dt*50)gorgonBit(u.x+13,floor-15+Math.random()*8,20+Math.random()*50,-50+Math.random()*80,Math.random()<.5?'#fff8b0':'#ffd23c')
   }else{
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
// Holding her gaze off wears him out: a full look costs two of his three bars.
const gazeToll=.0575
function leanOnShield(u,dt){
 u.regen=0;u.toll=(u.toll||0)+dt
 while(u.toll>=gazeToll&&u.stamina>0){u.toll-=gazeToll;u.stamina--}
 if(u.stamina<tick){
  // The shield drops, and the rest of it lands on him.
  blockInputs.clear();u.guard=0;note('NO STAMINA',.6);beep(150,95,.1,.12)
 }
 hud()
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
 o.trail+=(gorgonPose(o).lean-o.trail)*Math.min(1,dt*9)
 if(!o.hp&&deathAge>=crumbleStart&&deathAge-dt<crumbleStart){
  noise(500,60,.7,.55);beep(90,28,.5,.3);shakeAge=0;shakeStrength=4.5
 }
 if(!o.hp){
  const t=deathAge-crumbleStart,at=when=>t>=when&&t-dt<when
  if(at(maskLand)){beep(620,410,.07,.12);noise(2400,900,.05,.2)}
  if(at(maskFlat)){beep(480,250,.1,.16);noise(1800,500,.09,.28)}
 }
}

// The pose she is in, and which frame of it: she is never quite still.
const swayPace={idle:7,gaze:6,coil:6,lash:8,hide:7,slump:5}
function gorgonPose(o){
 const p=gorgonStance(o),frames=gorgonSway[p.kind],frame=reduced.matches||!o.hp?0:Math.floor(time*swayPace[p.kind]*(o.raged?1.3:1))%frames.length
 return {...p,frame,lean:gorgonLean[p.kind]+frames[frame][0],lift:frames[frame][1]}
}
function gorgonStance(o){
 const calm=reduced.matches?0:1,a=o.act,p={kind:'idle',dx:0,dy:0}
 if(!a||!o.hp)return {...p,kind:o.hp?'idle':'hide',dy:0}
 if(!player.hp)return {...p,kind:deathAge<.95?'gaze':'idle',dy:deathAge<.95?-3:0}
 const s=a.t
 if(a.kind==='bites'){
  const [from,to]=gorgonOpening(o)
  if(s>a.bites[0].at-.55&&s<to)p.kind='lash'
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
 const p=gorgonPose(o),lean=p.lean,still=reduced.matches||!o.hp?0:1,stone=o.stone[i],a=o.act
 const rise=a?.kind==='gaze'?easeStep(a.t,.1,.6)*(1-easeStep(a.t,a.end||9,(a.end||9)+.3)):0
 const age=o.sprout-.07*(i-4),grow=i<4?1:reduced.matches?+(age>0):Math.max(0,age>.5?1:1.18*easeStep(age,0,.38)-.18*easeStep(age,.34,.5))
 const path=hair[i].map((p0,k)=>{
  const root=hair[i][0],q=[root[0]+(p0[0]-root[0])*grow,root[1]+(p0[1]-root[1])*grow],f=k/3,[x,y]=leanPoint(q,lean+(stone?0:(o.trail-lean)*f)),sway=stone?0:still*f*(p.kind==='slump'?1.4:3.6)*(o.raged?1.15:1)
  return [o.x+p.dx+x+sway*Math.sin(time*(o.raged?3.6:2.8)+i*1.9+k)-rise*3*f,floor+p.dy-p.lift+y+sway*Math.cos(time*(o.raged?3:2.3)+i*1.3+k*.8)+(p.kind==='slump'?9*f*f:0)-rise*2*f]
 })
 const b=(a?.bites||[]).find(b=>b.snake===i)
 if(b&&o.hp){
  const s=a.t-b.at,last=a.kind==='bites'&&b===a.bites[a.bites.length-1],hold=last?gorgonOpening(o)[1]-b.at:.1
  // Rear back, strike, and either slip home or lie where it fell.
  const let_go=player.hp?1:1-easeStep(deathAge,0,.22),back=let_go*(s<0?easeStep(s,-.54,-.33):0),out=let_go*(s<0?easeStep(s,-.16,0)**2:1-easeStep(s,hold,hold+.24))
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
 idle0:[-36,-93,'32.3X/22.X7.2X3n2X7.X/21.XnX5.X7nX5.XmX/21.XnkX3.X5n2mnkX3.XnmX/21.XnlX3.X4n2m3lX3.XnkX/21.X2nkX2.Xn5m3lkX2.XnkX/21.X2nkX.X2nk2m3l3kX.X2nkX/21.X2nmX2.Xnm8kX.XnmkX/22.Xn2m3Xn3lkl3kX.X2nlkX/22.Xn2m2n2X8k2X2nl2kX/22.Xnm2l2n2X6kX3nl2kX/23.X4lm2n2fk3f2nml2kX/24.X2kl11fl2kX/25.Xkf11G2fX/25.2X14G2X/24.X5Gl2Gl2Gl6FX/24.X5G8F4zxX/24.XG2FG3Fz3F5zyxX/24.XGFz3F8z3yxX/24.XGFXzFzX4zXz2yX2xX/24.XGFz3XzG2y2z3X3xX/24.XGFz2yzyGyx3y4xXm/25.fF2ylxyGy2x2yl3xXk/25.XGyxlxyGy4xl2xX/25.mX3x2f4xf3xfX2.m/25.kXFxlhfG2xfgflxX3.k/27.XfihfFx6fX/6.Xn17.m.Xjihg8fX2.m/2.2X.XjiX16.k2.X3g7fX3.k/.Xnj2XjfX20.X3t5fX/.Xj2iXjfX16.m4.Xg6fX5.m/2.XhgfjfX16.k3.3X4fgf5X.k/.3X2fjfX19.X2nfji2g3f3nmX/X2jfifi2fX17.Xf3nfhg4fn2mkmX/Xnfh4fgfX14.2X2jf2mfj4fm3l2kiX/.3X2ji3f3X11.X3j2if2l4f3l3kfgfX/3.Xj4fX3nX9.X2j2ihg2f2l2f2l4kfg2fX/2.Xjif3X5n2X6.X2ji2hg3f9k5fj2X/2.XifX2.X3n2m2nX4.X2ji2h6f6k2f2qp2f3jX/3.nX3.Xn5mnmX2.X2ji2h4f3q6f3qpo2f2i2jX/8.Xn2lm4lk2X2jihg4f10q4pof2h3ijX/9.X2k2l2klkf2jihg3f2X11p4oXfg2h2ijX/10.2X6kf2ihg2f2X.Xqo6p7o2X2f4hi2X/12.X5kfh2g2fX3.Xq14oX.X2f4h2iX/13.2Xk2fg4fX5.X12ofX3.2Xf4gfX/15.2X4f2X7.X2f6o4fX5.Xg2fgfX/17.X2fX9.Xjh6fg2fX7.X2n2fX/18.2X10.Xjh7g2fX6.X3nmfX/30.Xji6g3fX5.X3nmlkX/30.Xjhg8fX5.X2nm2lkX/31.Xg9fX5.Xn2ml2kX/30.Xfi9fmX4.Xnm2l2kX/29.X2n9f2nX3.X2nm2lkX/28.X11n3mlX2.Xnm2l2kX/27.X3n11m2lkX.Xnlf3kX/27.X2n4m10lkX2.Xfj2fX/28.X2m11l3kX2.X2j2iX/28.Xn3l12kX.Xjfi2fX/28.Xn15kf2XfjfjfX/29.X14kfeaXjf2jiX/30.4X10f2cfjfjf2hfX/34.Xdc3r6cfifjifgfX/34.Xe10cfifjgfXfX/35.Xd10cnb3f2Xn/36.X3c3r5cbfiX/36.Xe10cbafn/37.X10c2baX/38.X9c2baX/38.Xe8c2baX/38.Xec3r4c2b2aX/38.X2e7c2b2aX/38.X2ed6c2b2aX/38.X2ed6c2b2aX/38.X2ed6c2b2aX/38.X2e3r3c3b2aX/38.X2ed5c3b2aX/37.X3ed4c4b2aX/37.X2e2d3c4b3aX/37.Xe3d2c5b3aX/38.Xd4c4b4aX/38.Xe3c4b4aX/38.Xe5b6aX/39.Xb9aX/40.X8aX/41.3X3a2X/44.3X'],
 idle0f:[-15,-93,'11.3X/.X7.2X3n2X7.X/XnX5.X7nX5.XmX/XnkX3.X5n2mnkX3.XnmX/XnlX3.X4n2m3lX3.XnkX/X2nkX2.Xn5m3lkX2.XnkX/X2nkX.X2nk2m3l3kX.X2nkX/X2nmX2.Xnm8kX.XnmkX/.Xn2m3Xn3lkl3kX.X2nlkX/.Xn2m2n2X8k2X2nl2kX/.Xnm2l2n2X6kX3nl2kX/2.X4lm2n2Xk3X2nml2kX/3.X2kl11Xl2kX/4.XkX11G3X/4.2X14G2X/3.X5Gl2Gl2Gl6FX/3.X5G8F4zxX/3.XG2FG3Fz3F5zyxX/3.XGFz3F8z3yxX/3.XGFXzFzX4zXz2yX2xX/3.XGFz3XzG2y2z3X3xX/3.XGFz2yzyGyx3y4xXm/4.XF2ylxyGy2x2yl3xXk/4.XGyxlxyGy4xl2xX/4.mX3x2X4xX3x2X2.m/4.kXFxlhXG2xXgXlxX3.k/6.2XihXFxX3f3X/4.m.Xjihg2X6fX2.m/4.k2.X3g7fX3.k/8.X3t4f2X/4.m4.Xg4fX7.m/4.k5.5X8.k//22.m/22.k'],
 idle1:[-33,-93,'22.X8.5X/21.XmX5.2X5nX7.X/20.X2nX4.X7nmX5.XmX/20.X2nkX3.X4n3mlkX3.XnmX/21.XnkX2.X3n4m2lkX3.XnkX/21.XnmX2.Xnk4m3lkX2.X2nkX/21.XnmkX.Xnm2k3l3kX2.Xn2kX/21.X2nm3Xnm2l6kX.X2nkX/21.Xn2mln2X3lkl4k2X2nmkX/21.Xn2ml2n2X7k2X2n2lkX/22.X4lm2nf4k2X3nl3kX/23.X2k2lmn5f3nml2k2X/24.Xk4f4G4fl2kX/25.X12G2fX/24.X4Gl10G2X/23.X8Gl2Fl6FX/23.X4G8F5zxX/23.XGFG3F2zF7zyxX/23.XGFX2FzX7z3yxX/23.XGFz3XzG3zX3yX2xX/23.XGF4zyG2yzy3X3xX/23.XGF2yl2yGyx3y4xXm/24.Xzyxl2yGy2xyxl3xXk/24.fG6xy4xl2xX/24.kX2xlf4x2f3xX3.m/25.XFf2hf2xfg2flfX3.k/24.m.XjhgfF7fX/6.2X16.k.Xjhg8fX3.m/2.Xn2Xjin18.Xg3t5fX4.k/.X2jiXjfX14.m4.Xg6fX/2.X2iXjfX14.k4.3X5fX5.m/.2XjgfjfX18.X2nfji2gf5X.k/X2jfgfi2fX15.2X3nfjhg3f3nmX/nj2h4fiX14.Xfjfnmfjg4fn2mkmX/.X3fjfhgfX12.X3jif2m5fm3l2kiX/2.2X2j4f3X9.X2j2ih2f2l3f3l3kfgfX/2.Xji5f3nX7.X2ji2hg2f3ku6kfg2fX/2.Xif3Xf5nX5.X2ji2h4f9k5fjX/3.nX2.X2n4mnX3.X2jihg4fq2f4k3f2qp2fijX/7.Xn4m2lmX.X2jihg4f4q4f4qpo2f2ijX/8.X7lkX2jihg2fXfq13pof3hijX/9.X7kfjihg2fX.X10p5ofg3hijX/10.X6kfi2g2fX2.Xq2o4p8oX2f4hjX/11.2X3kfg4fX3.Xp13oX.X2f4hiX/13.2X5f2X5.Xf10o2fX2.2Xf4giX/15.X3fX7.Xj3f4o4fX5.X4g2fX/16.3X9.Xi2h4fg3fX6.X2g3fX/28.Xj2h5g3fX6.X4fX/28.Xjh6g3fX5.X4nfX/28.Xjhg7fX6.X3nmkX/28.Xjg8fX5.X2nm2lkX/27.Xn11fX4.X2nml2kX/26.X3n9fnkX3.Xn2ml2kX/25.X11n3mlX2.X2nm2lkX/24.X3n11m2lkX.X2n2l2kX/25.Xn4m10lkX.Xn2l3kX/25.Xnm11l3kX.Xn2f2kX/25.Xn3l12kX2.X2jfX/26.Xl14kf2X2j2iX/26.Xm13kfeaX5fX/27.4X10f2cdXjf2jfX/31.Xed3r6cfj2fjifX/31.Xed9cfj2fjhgX/32.Xd8cfjifjfg2fX/33.X3c3r2cfi2fjfX2fX/33.Xe8cn2fif3Xn/34.X10cfifX/35.X9cbfnX/35.Xe8c2baX/35.Xec3r4c2baX/35.X2e7c2baX/35.X2ed6c2b2aX/35.X2ed6c2b2aX/35.X2ed6c2b2aX/35.X2e3r3c3b2aX/35.X2ed5c3b2aX/34.X3ed4c4b2aX/34.X2e2d3c4b3aX/34.Xe3d2c5b3aX/35.Xd4c4b4aX/35.Xe3c4b4aX/35.Xe5b6aX/36.Xb9aX/37.X8aX/38.3X3a2X/41.3X'],
 idle1f:[-13,-93,'2.X8.5X/.XmX5.2X5nX7.X/X2nX4.X7nmX5.XmX/X2nkX3.X4n3mlkX3.XnmX/.XnkX2.X3n4m2lkX3.XnkX/.XnmX2.Xnk4m3lkX2.X2nkX/.XnmkX.Xnm2k3l3kX2.Xn2kX/.X2nm3Xnm2l6kX.X2nkX/.Xn2mln2X3lkl4k2X2nmkX/.Xn2ml2n2X7k2X2n2lkX/2.X4lm2nX4k2X3nl3kX/3.X2k2lmn5X3nml2k2X/4.Xk4X4G4Xl2kX/5.X12G3X/4.X4Gl10G2X/3.X8Gl2Fl6FX/3.X4G8F5zxX/3.XGFG3F2zF7zyxX/3.XGFX2FzX7z3yxX/3.XGFz3XzG3zX3yX2xX/3.XGF4zyG2yzy3X3xX/3.XGF2yl2yGyx3y4xXm/4.Xzyxl2yGy2xyxl3xXk/4.XG6xy4xl2xX/4.kX2xlX4x2X3xX3.m/5.XFX2hX2xXgfXl2X3.k/4.m.XjhgXFX4fXfX/4.k.XjhgfX6fX3.m/7.Xg3t5fX4.k/3.m4.Xg5f2X/3.k5.6X7.m/22.k//21.m/21.k'],
 idle2:[-32,-94,'32.3X/21.2X7.2X3nX/20.X2nX5.X6nX6.2X/21.XnkX3.X4n4mX4.XnmX/21.XnkX2.X4n3m2lkX3.XnkX/21.XnmX2.X2n4m3lkX2.X2nkX/21.X2nkX.Xnmk2m2l3kX2.XnlkX/21.X2nmX.Xn2m7kX2.Xn2kX/21.X2n2m2Xn3lkl4kX.X2nkX/21.Xn3m2nXl7k3X2nlkX/22.Xlm2l2nX6k2X3nl2kX/23.Xk3lmn2f2k2f3nml2kX/24.X2k10fm2l2kX/25.Xf10G2f2kX/24.X14G2X/23.X5Gl2Gl2Gl2FGFGX/23.X5G8F2z2FxX/23.XGFG3Fz4F4z2yxX/23.XG4F9z2y2xX/23.XGFXF2zX4zXz2yX2xX/23.XGFz3XzGy2zy3X2xX/23.XGF2yz2yG5y4xX/23.XGzyxl2yGyx2yxl3xXm/24.fz2xlyxGy4xl2xX.k/23.kXG2x2f4xf4xX/25.XxlhfG2xfgflxfX2.m/23.m2.Xi2hfx7fX2.k/23.k2.Xjh2g7fX2.m/27.Xfg7fX3.k/4.n18.m4.3t5fX/3.XjX.2Xn13.k5.g6fX/2.X2jfXjiX17.3X6f5X.m/3.XihXjfX15.2X2nfji2g3f3nmXk/2.2XjgfjfX14.X3fnfjhg3f2nmlkm/.XjXjf2jfX13.X3jifmfg4f2ml3k2X/Xnji2fi2fX12.X2j2ihf2l4f4lkfhfiX/.Xfg6fX10.X2ji2h3f2l2f2l4kfgfX/2.2X2ji3f2X8.X2ji2h3f11k4fX/.X3j5f2n2X5.X2ji2h6f6k3fq3fjX/.Xn7f4nX3.X2ji2h4f3q6f2qp2of2ijX/2.6Xfn3m2nX2.Xji2h4f11q2po2f3ifX/7.Xn4ml2m2X2jhg3fX2q11p2of4hiX/7.Xn7lkfjig3f2Xq8p6oXf5hX/8.X8kfig2f2X.Xp4op9o2Xf4hiX/9.2X6kfg2fX4.2X13oX.Xfh3giX/11.2X3k4fX6.X2f7o3fX3.Xh4gfX/13.2X4fX7.Xji3fo6fX4.X3g2fX/15.2XfX8.Xjih2gf3g2fX5.Xjg3fX/17.X9.Xjih5g3fX5.X5fX/27.Xj2h5g3fX5.X3n2fX/27.Xjgfg7fX4.X3nmkX/26.Xn10fX5.X2nmlkX/26.X2n10fX3.X2nm2lkX/25.X6n6f2nX2.X2nml2kX/24.X4n10mlk2X2nm2l2kX/24.X2n11m2lk2X2nml2kX/24.Xn4m10l2kXn3l2kX/24.Xnm12l2k2Xnl3kX/25.X3l12kX.X2f2kX/25.Xn14kfX3j2X/26.X14k2fj2ifX/27.4X11fj4fX/30.Xed3r4cfj2fjifX/30.Xed6cfjfjfjiX/31.Xe5cf2ifjfjhfX/32.Xd2c3rn2fjfjgfX/32.Xe7cfj4fX/33.X7cfi3fnX/34.X7c2fb2aX/34.Xe7cn2baX/34.Xec3r4c2baX/34.X2e7c2baX/34.X2ed6c2b2aX/34.X2ed6c2b2aX/34.X2ed6c2b2aX/34.X2e3r3c3b2aX/34.X2ed5c3b2aX/33.X3ed4c4b2aX/33.X2e2d3c4b3aX/33.Xe3d2c5b3aX/34.Xd4c4b4aX/34.Xe3c4b4aX/34.Xe5b6aX/35.Xb9aX/36.X8aX/37.3X3a2X/40.3X'],
 idle2f:[-12,-94,'12.3X/.2X7.2X3nX/X2nX5.X6nX6.2X/.XnkX3.X4n4mX4.XnmX/.XnkX2.X4n3m2lkX3.XnkX/.XnmX2.X2n4m3lkX2.X2nkX/.X2nkX.Xnmk2m2l3kX2.XnlkX/.X2nmX.Xn2m7kX2.Xn2kX/.X2n2m2Xn3lkl4kX.X2nkX/.Xn3m2nXl7k3X2nlkX/2.Xlm2l2nX6k2X3nl2kX/3.Xk3lmn2X2k2X3nml2kX/4.X2k10Xm2l2kX/5.2X10G2X2kX/4.X14G2X/3.X5Gl2Gl2Gl2FGFGX/3.X5G8F2z2FxX/3.XGFG3Fz4F4z2yxX/3.XG4F9z2y2xX/3.XGFXF2zX4zXz2yX2xX/3.XGFz3XzGy2zy3X2xX/3.XGF2yz2yG5y4xX/3.XGzyxl2yGyx2yxl3xXm/4.Xz2xlyxGy4xl2xX.k/3.kXG2x2X4xX4xX/5.XxlhXG2xXgXlx2X2.m/3.m2.Xi2hXxX3f2XfX2.k/3.k2.Xjh2gX6fX2.m/7.Xfg7fX3.k/3.m4.3t4f2X/3.k5.g4fX/10.4X8.m/22.k/21.m/21.k'],
 idle3:[-33,-94,'22.X8.5X/21.XmX5.2X5nX7.X/20.X2nX4.X7nmX5.XmX/20.X2nkX3.X4n3mlkX3.XnmX/21.XnlX2.X3n4m2lkX3.XnkX/21.XnmkX.X2nk3m3lkX2.X2nkX/21.XnmkX.Xnm3k2l3kX2.Xn2kX/21.X2nm3Xnm3l5kX.X2nkX/21.Xn2mln2X3lkl4k2X2nlkX/21.Xn2ml2n2X7k2X2nl2kX/22.X4lm2nf4k2X3nl2kX/23.X2k2lmn5f3nml2kX/24.Xk4f5G4f2kX/25.X13GfX/24.X4Gl2Gl6GF2X/23.X8G3Fl5FGX/23.X4G8F4zy2xX/23.XG5F2zF7zyxX/23.XGFX2FzX7z3yxX/23.XGFz3XzG3zX3yX2xX/23.XGFzy2zyG2yzy3X3xX/23.XGF2yl2yGyx3y4xXm/24.XzyxlxyGy2xyxl3xXk/24.fG3xf7xl2xX/24.kX2xlhf3x2f3xX3.m/26.Xf2hfFxfg2flfX3.k/24.m.XjigfF7fX/24.k2.Xhg8fX3.m/27.Xj3t5fX4.k/24.m3.Xfg5fX/23.k3.4X5fX6.m/26.X3nfji2gf5X.k/3.nX3.n16.2X3nfjhg3f3nmX/2.XjiX.2X15.Xfjf2mfjg4fn2mkm2X/2.Xji2XjiX13.X3jiflm5f4l2k2iX/2.XjifXjfX12.X2j2ih2f2l3f2l4k3fX/.3Xhf2jfX11.X2ji2hg2f3ku6kfg2fX/n2jXjfj2fX11.Xji2h4f8k6fjX/Xjhfifi2fX10.X2j2h4fq3f3k2f3qp2fijX/.Xfg4fh2X8.X2jih4f5q3f4qpof3ifX/2.2Xjifg3f3X4.X2jihg3fq8pq4pofi2hiX/.X2ji5f4n2X2.Xjihg2f2X11p4of5hX/.Xn6f2nm4n2X2jhg2fX.Xq2o4p8oXf4hiX/2.6Xn3ml3mkfjig2fX2.Xp13oX.Xfh3gfX/7.Xn7lkfih2fX4.Xf11ofX2.X5gX/8.X3kl4kfhgfX5.Xj3f4o4fX4.X2g3fX/9.2X6kfg2fX6.Xi2h4fg3fX4.Xjg3fX/11.2X2k5fX7.Xj2h5g3fX4.X5fX/13.4Xf2X8.Xjh6g3fX4.X3nfX/17.X10.Xjhg7fX4.X3nmkX/28.Xjg8fX3.X3n2lkX/27.Xfi10fX2.X2nml2kX/26.X2n10fnX.X2nm2l2kX/26.X11n2ml2X2nml2kX/25.X4n9m2lkXnm2l2kX/24.X3n10m3lkfn2l2kX/25.Xn3m10l2kf2l3kX/25.Xnm11l3kX2f2kX/25.Xn3l12kf2jfX/26.Xl14kf2ifX/26.Xm13k2fhgfX/27.4X10fj4fX/31.Xed3rcf2j2f2jX/31.Xed3cfjifjfjifX/32.Xd4cn2fjfjh2fX/33.X3c2r2fj2fg2fX/33.Xe5cfj5faX/34.X6c3fcfnaX/35.X6cn2cb2aX/35.Xe8c2baX/35.Xec3r4c2baX/35.X2e7c2baX/35.X2ed6c2b2aX/35.X2ed6c2b2aX/35.X2ed6c2b2aX/35.X2e3r3c3b2aX/35.X2ed5c3b2aX/34.X3ed4c4b2aX/34.X2e2d3c4b3aX/34.Xe3d2c5b3aX/35.Xd4c4b4aX/35.Xe3c4b4aX/35.Xe5b6aX/36.Xb9aX/37.X8aX/38.3X3a2X/41.3X'],
 idle3f:[-13,-94,'2.X8.5X/.XmX5.2X5nX7.X/X2nX4.X7nmX5.XmX/X2nkX3.X4n3mlkX3.XnmX/.XnlX2.X3n4m2lkX3.XnkX/.XnmkX.X2nk3m3lkX2.X2nkX/.XnmkX.Xnm3k2l3kX2.Xn2kX/.X2nm3Xnm3l5kX.X2nkX/.Xn2mln2X3lkl4k2X2nlkX/.Xn2ml2n2X7k2X2nl2kX/2.X4lm2nX4k2X3nl2kX/3.X2k2lmn5X3nml2kX/4.Xk4X5G4X2kX/5.X13G2X/4.X4Gl2Gl6GF2X/3.X8G3Fl5FGX/3.X4G8F4zy2xX/3.XG5F2zF7zyxX/3.XGFX2FzX7z3yxX/3.XGFz3XzG3zX3yX2xX/3.XGFzy2zyG2yzy3X3xX/3.XGF2yl2yGyx3y4xXm/4.XzyxlxyGy2xyxl3xXk/4.XG3xX7xl2xX/4.kX2xlhX3x2X3xX3.m/6.2X2hXFxXgfXl2X3.k/4.m.XjigXFX4fXfX/4.k2.XhgfX6fX3.m/7.Xj3t5fX4.k/4.m3.Xfg4f2X/3.k5.6X8.m/22.k//21.m/21.k'],
 idle4:[-37,-94,'32.5X/23.2X6.X5nX7.2X/22.XnmX4.X7nX5.X2mX/22.XnkX3.X4n5mX3.XnmX/22.X2nX3.X3n3m3lkX2.XnkX/22.X2nkX.X2n4m4lkX.X2nkX/22.X2nmX.X2n9kX.XnmkX/22.X2n2mX.X2m3l5kX.XnlkX/23.X3mn2Xn3lkl3k3X2nlkX/23.Xnm2ln2X7k2X3nl2kX/24.Xk3l2nf5kf3nml2kX/25.Xk3l2n5fn3ml2kX/26.Xk4f5G4f2kX/27.X13GfX/26.X4Gl2Gl2Gl3GFGX/25.X8G9FxX/25.X4G8F4zyxX/25.XG5F2zF7zyxX/25.XGFX2FzX4zX2zyXyxX/25.XGF10z4y2xX/25.XGFz3XzG2yzy3X3xf/25.XGFz5y2x3y4xX/26.fz2ylxyGy2xyxl3xXk/26.XG14xX/26.kX2xl2f3x2fxlxfX2.k/27.XF2fhfF2x3fxfX/26.m.XjihfF7fX2.m/29.Xgh8fX/26.k3.X3t5fX4.k/31.X7fX/26.k3.2Xg6f5X.k/29.X2n2fih2g2f3nmX/28.2X2nfjh2g3fn2mkm/27.X3f2mfg5fm2lkf2X/26.X4jflfi4f3l3khiX/6.2X17.X2j3i2fl4f2l3kfg2fX/5.XjnX15.X2ji2hg2f3ku6k5fX/3.3XjiX15.Xji2h4f8k2fqp2fjX/2.XnjXjhfX13.X2j2h4fq3f2k3f2qpo2f2iX/2.XjifjgfX12.X2jih4f5q2f3q3pof3ijX/.3Xgfj2fX11.X2jihg3fq11p3ofi3hjX/X3j5fiX.X8.Xjihg2f2X10p5ofg4hiX/Xn2fh3fhgfXn4X3.X2j2h2fX.Xq2o4p8oX2f2hghfX/.4Xfji4f5nX.X2jih2fX2.Xp13oX.Xfh2gfgX/4.X2j4f2nm3nm2Xjihg2fX3.Xf10o2fX2.2X2g3fX/4.Xj2f2Xn3mlm2lkfjhg2fX5.X3f4o5fX3.X5fX/3.XjifX.Xn6l2kfig2fX6.Xjih4f2g2fX4.X2n2fX/3.XifX3.X8kfg2fX7.Xj2h6g2fX3.X3nmfX/4.nX5.2X5k4fX8.Xjih5g3fX2.X3n2lkX/13.6X2fX9.Xjih5g3fX2.X2nml2kX/19.2X11.Xhg8fX.X2nm2l2kX/31.Xfj9fX.X2nml2kX/30.Xnfi9fn2Xn2ml2kX/29.X3n9f2mkfnm2lkX/29.X4n9m2lfm2l2kX/28.X2n11m3lk2f3kX/28.X2n3m9l3kfjfkX/29.X2m11l3kfifX/29.Xn2l13k3fX/29.Xn14k2fjfX/30.X14kf2jiX/31.4X10fjf2hfX/35.Xec3rcfifjhfgfX/35.Xed4cfifj4fX/36.Xd5cnfj2fcfnX/37.X3c3rc3fc2bX/37.Xe7cn2cb2aX/38.X10c2baX/39.X9c2baX/39.Xe8c2baX/39.Xec3r4c2b2aX/39.X2e7c2b2aX/39.X2ed6c2b2aX/39.X2ed6c2b2aX/39.X2ed6c2b2aX/39.X2e3r3c3b2aX/39.X2ed5c3b2aX/38.X3ed4c4b2aX/38.X2e2d3c4b3aX/38.Xe3d2c5b3aX/39.Xd4c4b4aX/39.Xe3c4b4aX/39.Xe5b6aX/40.Xb9aX/41.X8aX/42.3X3a2X/45.3X'],
 idle4f:[-15,-94,'10.5X/.2X6.X5nX7.2X/XnmX4.X7nX5.X2mX/XnkX3.X4n5mX3.XnmX/X2nX3.X3n3m3lkX2.XnkX/X2nkX.X2n4m4lkX.X2nkX/X2nmX.X2n9kX.XnmkX/X2n2mX.X2m3l5kX.XnlkX/.X3mn2Xn3lkl3k3X2nlkX/.Xnm2ln2X7k2X3nl2kX/2.Xk3l2nX5kX3nml2kX/3.Xk3l2n5Xn3ml2kX/4.Xk4X5G4X2kX/5.X13G2X/4.X4Gl2Gl2Gl3GFGX/3.X8G9FxX/3.X4G8F4zyxX/3.XG5F2zF7zyxX/3.XGFX2FzX4zX2zyXyxX/3.XGF10z4y2xX/3.XGFz3XzG2yzy3X3xX/3.XGFz5y2x3y4xX/4.Xz2ylxyGy2xyxl3xXk/4.XG14xX/4.kX2xl2X3x2Xxlx2X2.k/5.XF2XhXF2xXfXx2X/4.m.XjihXF2X3fXfX2.m/7.XghfX6fX/4.k3.X3t5fX4.k/9.X6fX/4.k5.gf4X7.k/11.X/22.m//22.k'],
 idle5:[-40,-94,'34.3X/32.2X3nX7.2X/23.2X6.X6nX5.XnmX/22.XnmX4.X4n4mX4.XnkX/22.X2nX3.X4n3m2lkX2.X2nkX/22.X2nkX2.X2n4m3lkX2.XnlkX/23.XnmX2.Xnk3m2l3kX2.Xn2kX/23.XnmkX.Xn2m7kX.X2nkX/23.Xn2m3Xn4lkl3k3XnlkX/23.Xnm2ln2Xl7k2X3n2kX/24.Xlml3nX6k2X2nmlkX/24.Xmk2lm2n2f2k2f3nml2kX/25.2X2k2l10fl2kX/27.Xk2f10G2fX/28.X14G2X/27.X4Gl2Gl2Gl6FX/26.X6G7F4zxX/26.X2GFG3Fz3F5zyxX/26.XG5F8z3yxX/26.XGFXzFzX4zXz2yX2xX/26.XGFz3XzG2y2z3X3xX/26.XGFz2yzyGyx3y4xXm/27.fFzylxyGy2x2yl3xXk/27.XG2ylxyGy4xl2xX/27.mX4xf4xf3xfX2.m/27.kXFxl2fG2xfgflxfX2.k/29.X2fhfFx7fX/27.m2.Xghg8fX2.m/27.k2.Xifg7fX3.k/31.X3t5fX/27.m5.g6fX5.m/28.k3.3X2fhgf6X.k/31.X2nfjh2g2f3n2mX/30.X3nfjh4f2nmkfm2X/29.Xj2f2mfg4f3lkfkhiX/7.n20.X2j2if2l4f2l3kfg2fX/6.XiX18.X2ji2hfk2lful5kfg2f2X/4.2X2jX17.X2ji2h3f8k6f2jX/3.njXjifX15.X2ji2h5f5k2f3qp2fi2jX/2.X2jfjhfX14.X2ji2h4f2q5f4qpofh3ijX/2.2XhfjgfX14.Xji2h4f9q4pofg4hiX/.X2jfg4fX12.X2j2h4f11p4oXfg4hiX/Xij2h4fhf5X6.X2jih3f2Xpo6p7o2X2fh3gfX/.nX5f2gfX4n3X2.X2jihg2fX.Xq4op8oX2.Xf4gfX/3.3Xji4f7n2X2jihg2fX3.X12ofX3.2X4fX/4.X2j2fXf2n4mnmkfjihg2fX5.X2f6o4fX3.X3n2fX/4.Xj2fX.X8lkfihg2fX6.Xji3fo2fg3fX2.X3n2mX/3.X2ifX2.Xml2k3l2kfhg2fX7.Xj2h2gf3g2fX3.X2nm2lkX/4.3X4.2X7k4fX8.Xjih6g2fX3.Xn2ml2kX/5.n7.3X3k4fX10.Xih5g3fX2.X2nm2lkX/16.7X11.Xjg8fX2.X2nml2kX/34.Xj10fX.Xnm2l2kX/33.Xfi9fnkX2n2l2kX/32.X2n9f3m2X2f3kX/32.X7n5m3lX2jfkX/31.X2n11m2l2kfifX/31.X2n3m9l3k3fX/31.Xn2m11l2k2f2jX/31.Xn3l12k2fjifX/32.Xl14k2fjhgX/32.Xm14kfjfg2fX/33.5X11fj4fX/37.Xedc3r2cn2fj2f2Xn/38.Xa8cfi2fcX/39.X9c2fcbaX/40.X3c3r3cnc2bX/40.Xe10cb2aX/41.X10c2baX/42.X9c2baX/42.Xe8c2baX/42.Xec3r4c2b2aX/42.X2e7c2b2aX/42.X2ed6c2b2aX/42.X2ed6c2b2aX/42.X2ed6c2b2aX/42.X2e3r3c3b2aX/42.X2ed5c3b2aX/41.X3ed4c4b2aX/41.X2e2d3c4b3aX/41.Xe3d2c5b3aX/42.Xd4c4b4aX/42.Xe3c4b4aX/42.Xe5b6aX/43.Xb9aX/44.X8aX/45.3X3a2X/48.3X'],
 idle5f:[-18,-94,'12.3X/10.2X3nX7.2X/.2X6.X6nX5.XnmX/XnmX4.X4n4mX4.XnkX/X2nX3.X4n3m2lkX2.X2nkX/X2nkX2.X2n4m3lkX2.XnlkX/.XnmX2.Xnk3m2l3kX2.Xn2kX/.XnmkX.Xn2m7kX.X2nkX/.Xn2m3Xn4lkl3k3XnlkX/.Xnm2ln2Xl7k2X3n2kX/2.Xlml3nX6k2X2nmlkX/2.Xmk2lm2n2X2k2X3nml2kX/3.2X2k2l10Xl2kX/5.Xk2X10G3X/6.X14G2X/5.X4Gl2Gl2Gl6FX/4.X6G7F4zxX/4.X2GFG3Fz3F5zyxX/4.XG5F8z3yxX/4.XGFXzFzX4zXz2yX2xX/4.XGFz3XzG2y2z3X3xX/4.XGFz2yzyGyx3y4xXm/5.XFzylxyGy2x2yl3xXk/5.XG2ylxyGy4xl2xX/5.mX4xX4xX3x2X2.m/5.kXFxl2XG2xXgXlx2X2.k/7.3XhXFxX3f2XfX/5.m2.Xghg2X6fX2.m/5.k2.Xifg7fX3.k/9.X3t4f2X/5.m5.g3f2X7.m/6.k5.3X10.k//24.m/24.k'],
 idle6:[-40,-93,'32.4X8.2X/31.X4n2X5.XnmX/22.2X6.X7nX4.XnkX/21.XnmX4.X4n4mkX2.X2nkX/21.X2nX3.X4n3m2lkX2.XnmkX/21.X2nkX2.X2n4m3lkX2.XnlkX/22.XnmX2.Xnk3m2l3kX2.Xn2kX/22.Xn2mX.Xnml7kX.X2nkX/22.Xn2mnX.X4lkl3k2X2nlkX/22.Xnm2ln2Xm7k2X2nl2kX/23.Xlm2l2n2X5kf3nl2kX/24.Xk3l3n5fn2ml2kX/25.X3k5fG6fkX/26.Xkf12G2X/27.X13GFGX/26.X4Gl2GlGFl5FxX/25.X5G8F3zyxX/25.X2GFG3F2z2F5zyxX/25.XG5F8zyXyxX/25.XGFXzFzX4zXy2X2yxX/25.XGFz3XzG3yzXy4xf/26.fFz2yzyGy2x2yl4xf/26.fGzylxyGy3xyl3xX/26.XG2yl2xGy7xX3.m/27.fy3xf4x2fxlfX3.k/27.kX2xlhf2x4fxfX/29.XfhgfF7fX2.m/27.m.Xjhg8fX3.k/27.k2.X2g7fX/31.X3t5fX5.m/27.m4.Xg4fgf5X.k/27.k3.3Xfih2g2f3nmX/30.X2nfjh2g3fn2mkmX/5.nX22.X2f2nfg5fm2l2kjX/4.XjiX20.X3jfmfi4f3l2kfhfX/.4XjfX19.X2j2i2fl4f2l3kfg3fX/n3jXjhX18.X2ji2h2f2klul5k4f2jX/XjhifjgfX16.X2ji2h3f8k2fqp2fi2j2X/.Xfgfi3fX14.X2ji2h7f3k2f2qpo2fh2i2jX/.2X5fifX.X10.X2ji2h4f4q3f2q3po2f2h2i2jX/X3j4fgf2Xn3X6.X2ji2h4f8q3p3oX2fg3h2i2X/nX3f2ji3f5n2X3.X2jihg3fXq9p5o3X2f3hg2iX/2.3Xj3fX3nm4nX2.Xjihg3f2Xqp2o4p7oX2.Xf4g2fX/4.Xif2X2n7mk2X2jhg2f2X2.X13ofX3.2X5fX/3.X2iX2.X8lkf2jig2fX5.X10o2fX5.X3nfX/4.2X4.X3klkl2kf2ig2fX6.X4f4o4fX4.X3nmkX/5.n5.2X6kfhg2fX8.Xihg4f2g2fX4.X2nmlkX/13.2X3k5fX9.Xjh7g2fX3.X2nm2lkX/15.4X3fX10.Xjh6g3fX3.X2nml2kX/19.3X11.Xjhg8fX3.Xn2ml2kX/34.Xg9fX2.X2n3lkX/33.Xfi9fnX2.Xml3kX/32.X2n9f2nmX.X3f2kX/32.X11n2mlk2X3j2X/31.X2n11m2lkX2f2ifX/30.X3n3m10lkXji3fX/31.Xn2m11l2kfjf2jfX/31.Xnm2l12k3fjifX/32.X2l13kfXjfhgX/32.Xn14k2fjfj2fX/33.X2k2X10fcfjfX2fX/34.2X.Xedc3r5cfi2f2X/38.X11c2fcXn/39.X11cncaX/39.Xe3c3r5c2bX/40.Xa10c2baX/41.X10c2baX/42.X9c2baX/42.Xe8c2baX/42.Xec3r4c2b2aX/42.X2e7c2b2aX/42.X2ed6c2b2aX/42.X2ed6c2b2aX/42.X2ed6c2b2aX/42.X2e3r3c3b2aX/42.X2ed5c3b2aX/41.X3ed4c4b2aX/41.X2e2d3c4b3aX/41.Xe3d2c5b3aX/42.Xd4c4b4aX/42.Xe3c4b4aX/42.Xe5b6aX/43.Xb9aX/44.X8aX/45.3X3a2X/48.3X'],
 idle6f:[-19,-93,'11.4X8.2X/10.X4n2X5.XnmX/.2X6.X7nX4.XnkX/XnmX4.X4n4mkX2.X2nkX/X2nX3.X4n3m2lkX2.XnmkX/X2nkX2.X2n4m3lkX2.XnlkX/.XnmX2.Xnk3m2l3kX2.Xn2kX/.Xn2mX.Xnml7kX.X2nkX/.Xn2mnX.X4lkl3k2X2nlkX/.Xnm2ln2Xm7k2X2nl2kX/2.Xlm2l2n2X5kX3nl2kX/3.Xk3l3n5Xn2ml2kX/4.X3k5XG6XkX/5.XkX12G2X/6.X13GFGX/5.X4Gl2GlGFl5FxX/4.X5G8F3zyxX/4.X2GFG3F2z2F5zyxX/4.XG5F8zyXyxX/4.XGFXzFzX4zXy2X2yxX/4.XGFz3XzG3yzXy4xX/5.XFz2yzyGy2x2yl4xX/5.XGzylxyGy3xyl3xX/5.XG2yl2xGy7xX3.m/6.Xy3xX4x2Xxl2X3.k/6.kX2xlhX2xX2fXx2X/8.2XhgXFX4fXfX2.m/6.m.XjhgfX6fX3.k/6.k2.X2g6f2X/10.X3t3fX7.m/6.m4.Xgf3X8.k/6.k5.2X/24.m/24.k'],
 idle7:[-39,-93,'33.3X/31.2X3nX7.2X/22.2X6.X6nX5.XnmX/21.XnmX4.X4n4mX4.XnkX/21.X2nX3.X4n3m2lkX2.X2nkX/21.X2nkX2.X2n4m3lkX2.XnlkX/22.XnmX2.Xnmk2m2l3kX2.Xn2kX/22.XnmkX.Xn2m7kX.X2nkX/22.Xn2m3Xn4lkl3k3XnmkX/22.Xn2mln2Xl7k2X3nlkX/23.Xlml3nX6k2X2nml2kX/23.Xmk2lm2n2f2k2f3nml2kX/24.2Xk3lm9fl2kX/26.Xk3f9G2fX/27.X14G2X/26.X4Gl2Gl2Gl6FX/25.X6G7F4zxX/25.X2GFG7F5zyxX/25.XG5F8z3yxX/25.XGFXzFzX4zXz2yXyxX/25.XGFz3XzG2y2z3X3xX/25.XGFz2yzyGyx3y5xf/26.fFzylxyGy2x2yl3xXk/26.XG2ylxyGy4xl2xX/26.mX4xf4xf3xfX2.m/26.kXFxl2fG2xfgflxfX2.k/28.X2fhfFxfg5fX/26.m2.Xghg8fX2.m/26.k2.Xifg7fX3.k/5.X24.X3t5fX/4.Xjn20.m4.Xg5fX6.m/4.XjfX19.k3.3X3fgf6X.k/.4XjhX22.X2nfji2g2f3n2mX/Xn2jXjhfX20.X3nfjhg3f2nmkfm2X/.XhifjgfX19.Xj2fmfig4f3lkfkhiX/2.Xgfi3fX17.X2jijfl5f2l3kfg2fX/.Xj5fifX15.X2ji2h2f2l2fl5kfg2fjX/X2jh4fgf4X11.X2ji2h3f8k6f2jX/.n3f2ji2fX3nX9.X2jihg5f5k2f3qp2fi2j2X/2.3Xj3fX5n2X5.2X2jihg4f2q5f4qpof2h2i2jX/3.Xjif2X3n3m2nX3.X3jihg4f9q4po2fgh2i2j2X/3.XifX.Xn5mlnmX.X2j2ihg2fXq11p4oX3f3h2ijX/4.Xn3.X8lkX2jih2g2fX.Xpo6p7o3X2f4hifX/10.X2kl5kfjihg3fX2.Xq14oX2.2X2h3gfX/11.2X6kfihg2f2X4.X12ofX5.X5fX/13.X4kf3g2fX7.X2f6o4fX5.X4nfX/14.4X5fX8.Xjh6fg3fX4.X3n2mkX/18.X3fX9.Xjh7g2fX5.X2nm2lkX/19.3X10.Xji7g2fX5.Xn2ml2kX/33.Xhg8fX5.Xnm2lkX/33.Xj9fX4.X2nm2lkX/32.Xfi10fX3.Xnm2l2kX/31.X2n10f2nX2.Xnl2f2kX/31.X11n2mlkX2.Xf2jfX/30.X2n11m2lkX.X3jifX/30.X2n3m10l2k2X2fihfX/30.Xn2m11l2kX.Xj4fX/30.Xn3l12k2Xj2f2jiX/31.Xl14kfji2fjifX/31.Xm14kfifXjfhgX/32.5X10fcn2fjfj2fX/36.Xedc3r6cdfjfX2fX/37.Xa11cfif3X/38.X12c2fX.n/39.X3c3r5cbnX/39.Xe10cb2aX/40.X10c2baX/41.X9c2baX/41.Xe8c2baX/41.Xec3r4c2b2aX/41.X2e7c2b2aX/41.X2ed6c2b2aX/41.X2ed6c2b2aX/41.X2ed6c2b2aX/41.X2e3r3c3b2aX/41.X2ed5c3b2aX/40.X3ed4c4b2aX/40.X2e2d3c4b3aX/40.Xe3d2c5b3aX/41.Xd4c4b4aX/41.Xe3c4b4aX/41.Xe5b6aX/42.Xb9aX/43.X8aX/44.3X3a2X/47.3X'],
 idle7f:[-18,-93,'12.3X/10.2X3nX7.2X/.2X6.X6nX5.XnmX/XnmX4.X4n4mX4.XnkX/X2nX3.X4n3m2lkX2.X2nkX/X2nkX2.X2n4m3lkX2.XnlkX/.XnmX2.Xnmk2m2l3kX2.Xn2kX/.XnmkX.Xn2m7kX.X2nkX/.Xn2m3Xn4lkl3k3XnmkX/.Xn2mln2Xl7k2X3nlkX/2.Xlml3nX6k2X2nml2kX/2.Xmk2lm2n2X2k2X3nml2kX/3.2Xk3lm9Xl2kX/5.Xk3X9G3X/6.X14G2X/5.X4Gl2Gl2Gl6FX/4.X6G7F4zxX/4.X2GFG7F5zyxX/4.XG5F8z3yxX/4.XGFXzFzX4zXz2yXyxX/4.XGFz3XzG2y2z3X3xX/4.XGFz2yzyGyx3y5xX/5.XFzylxyGy2x2yl3xXk/5.XG2ylxyGy4xl2xX/5.mX4xX4xX3x2X2.m/5.kXFxl2XG2xXgXlx2X2.k/7.3XhXFxXg2f2XfX/5.m2.Xghg2X6fX2.m/5.k2.Xifg7fX3.k/9.X3t5fX/6.m4.Xg3f2X7.m/6.k5.4X9.k//24.m/24.k'],
 gaze0:[-41,-92,'31.X9.2X/29.2Xn3X5.XnmX/28.X6nX4.XnkX/19.2X6.X4nm2nkX3.XnkX/18.X2nX4.X3n4XmlX2.X2nkX/18.X2nkX3.X2nXwv2wXlkX.XnmkX/19.X2nX2.X2nXwvHvwX2kX.XnlkX/19.XnmkX2.XnX2wH2wX2kX.XnlkX/19.Xn2mX2.XnXw4X2k3X2n2kX19.n/20.X3m3XnkX6kX3nlkX15.nX2.XiX/20.Xnml2n2X7kX2nml2kX14.X2j2XjiX/20.Xnk2l3nfX3k2f2nml2kX16.X2iXjf3X/21.X2k2lm2n10fkX17.Xjg3fXjiXn/22.2X2kl2f10G3X16.Xjg4fifX/24.Xkf12GF2GX16.X6fX/7.2Xn14.2X6Gl2Gl5F2xX15.X3f3j2X/3.Xn2XjiX13.X5GlG6F3zyxX15.X2jhfj3hiX/2.X2jiXjfX13.X5G3Fz3F4zyxX16.Xhgfi4fn/3.X2iXjfX13.XG6F7zyXyxX15.Xn4f4X/.3Xjf2jfX13.XGF2z2FX4zX2zyXyxX14.X3nf2X/n2jfjfj2fX13.XGFX5zG2yzy2X3xXm12.X3n2lkX/Xi2h5fX14.XFzy3XyGyx3y4xXk12.X2nml2kX/.2X5fhfX13.XGz5yGy2xyxl2xX13.X2nm2l2kX/.X3jifg2fX13.XGzyxlxyGy4xl2xX2.m10.X2nml2kX/Xji6fXnX13.Xzyxl6xf3xfX2.k10.Xnm2l2kX/.nf3X3f3nX12.mX3x2f3x3fl2fX12.X2nml2kX/2.X3.Xf5nX11.kXFxlhfFx6fX2.m10.X2n2l2kX/6.X5nmnX12.2Xh2g7fX3.k10.Xn2l2kX/7.Xmn4mnX9.m2.Xj8fX15.Xml3kX/7.Xn4m2lmX9.k2.Xf3t4fX6.m7.Xj2f2kX/8.Xk6lkX12.2Xg4fgf5X.k5.2X2jigfX/9.Xk3l3kX8.m3.3X3f2g2f3nmX4.2X3jih2fX/10.X6kX8.k2.X2nfjh2g3f2nmkm4X3j2i2gfX/11.X5kf6X5.X3nfg5fm2l2k2if2j2i2g3fX/12.X3kfh6j5X2f2mfi4f3l2kfh2f2ihg3f2X/13.X2f3gi11jf2l4f2l4k4fh2g2f2X/14.X4fgh5ij4ihfk3lu5k9fX/15.X6f4ghi3h3f7k2f2qp4f2X/16.X11fg6f4k2f3qpo2f2X/17.6X10f2q4f2q4po2X/23.6X3f7q3p4oX/29.2X9p6oX/30.Xq2o4p8oX/30.Xq12ofX/31.X10o3fX/32.X3f4o2fg2fX/32.Xjhg4f3g2fX/33.Xi8g2fX/33.Xjh2g7fX/33.Xjg9fX/34.Xg10fX/33.Xfi9f2nX/33.Xn5f4n4mX/32.X4n9m2lkX/31.X3n8m5lkX/31.X2n3m9l3kX/31.Xn2m4l10k2X/32.X4l12kfeX/32.Xn14kfd2eX/33.X7k7f2cdedX/34.5X2fc3r6cdcaX/39.X12cdcX/39.Xe12cbaX/40.Xa3c3r6cbX/41.Xa10c2baX/42.X10c2baX/43.X9c2baX/43.Xe8c2b2aX/44.Xc3r4c2b2aX/43.X2e7c2b2aX/43.X2ed6c2b2aX/43.X3e6c2b2aX/43.X2e2d5c2b2aX/43.X2e3r3c3b2aX/43.X2ed5c3b2aX/42.X3ed4c4b2aX/42.X2e2d3c4b3aX/42.Xe3d2c5b3aX/43.Xd4c4b4aX/43.Xe3c4b4aX/43.Xe5b6aX/44.Xb9aX/45.X8aX/46.3X3a2X/49.3X'],
 gaze0f:[-23,-92,'13.X9.2X/11.2Xn3X5.XnmX/10.X6nX4.XnkX/.2X6.X4nm2nkX3.XnkX/X2nX4.X3n4XmlX2.X2nkX/X2nkX3.X2nXwv2wXlkX.XnmkX/.X2nX2.X2nXwvHvwX2kX.XnlkX/.XnmkX2.XnX2wH2wX2kX.XnlkX/.Xn2mX2.XnXw4X2k3X2n2kX/2.X3m3XnkX6kX3nlkX/2.Xnml2n2X7kX2nml2kX/2.Xnk2l3n2X3k2X2nml2kX/3.X2k2lm2n10XkX/4.2X2kl2X10G3X/6.XkX12GF2GX/6.2X6Gl2Gl5F2xX/5.X5GlG6F3zyxX/5.X5G3Fz3F4zyxX/5.XG6F7zyXyxX/5.XGF2z2FX4zX2zyXyxX/5.XGFX5zG2yzy2X3xXm/6.XFzy3XyGyx3y4xXk/6.XGz5yGy2xyxl2xX/6.XGzyxlxyGy4xl2xX2.m/7.Xzyxl6xX3x2X2.k/7.mX3x2X3xXfXlXfX/7.kXFxlhXFxX3fXfX2.m/9.2Xh2g2X5fX3.k/7.m2.Xj8fX/8.k2.Xf3t3fX7.m/12.2Xg3fX8.k/8.m5.4X/8.k17.m/26.k'],
 gaze1:[-40,-93,'32.X/30.2Xn3X6.2X/21.X7.X6nX4.XnmX/20.XnX5.X4nm2nkX3.XnkX/20.XnkX3.X2n5XmlX3.XnkX/20.X2nX3.X2n2wv2wXlkX.X2nkX/20.X2nkX2.XnXwvHvwX2kX.XnmkX/20.X2nmX2.XnX2wH2wX2kX.XnlkX/21.Xn2mX.Xn6X2kX.X2nlkX18.2X/21.Xn2mn3X2l6k2X2nl2kX17.XjnX/21.Xnm2l2n2X6kX3nl2kX15.n3Xjf3X.n/22.X4l3nf3k2f2nml2kX15.X2jiXjfXjiX/23.Xk3lmn9f2kX17.X2iXj2fifX/4.2X18.X2k3f9GfX18.Xjg5fX/3.XjnX.2Xn14.Xf14G2X17.X6f2X/2.2Xji2XjiX14.X7Gl2Gl6FX16.X3f4jiXn/.njXjhfXjfX13.X5Gl7F4zxX16.Xjifi4fX/X2jfjhfjifX13.X2GFG4Fz3F4zyxX16.Xi2g2f3X/.X2h2f2jfX14.XG6F7z3yxX15.XnfX2fX/.2X6fX14.XGF2zFzX4zXz2yXyxX14.X3nm2X/X4ji3fX14.XGFX2zXzG2y2z3X3xf13.X3n2lkX/ni5fgf2X13.XGFz2X2zGy2x3y4xf13.X2nml2kX/.4X5fnX13.fFz2yxyGy3xyl3xX13.X2nm2l2kX/5.XfXf3nX12.fG2ylxyGy4xl2xX3.m10.X2nml2kX/6.X6nX12.Xyxlxf4x2f3xX3.k9.X2nm2l2kX/6.X4n2mkX11.fG2x2fG3x2fFlfX13.X2nml2kX/6.X3n4mX11.kXxflhf2x6fX2.m10.Xn3l2kX/7.Xl3m3lX12.XjhgfF6fX3.k10.Xnl3kX/8.Xm5lmX9.m.Xi2g7fX14.Xfml3kX/9.X4l3kX8.k2.2X3t5fX5.m8.Xj2fk2X/9.Xn6kX13.Xg6fX2.2X.k6.2X2jhgfX/10.X6kfX7.m4.2X4fgf3XnmX5.2X3jig2fX/11.X4kfh3X5.k3.X2nfi2g3f3nkmX2.2X3j2ig2fX/12.2X2fg2h2j7X.X3nfjg4fn2m2kj2X3j2i2g2fX/13.Xj3gh9jX2fnmfj4fm3lkfi2fj2i2g3fX/14.X4fg2i9jfml4f3l3kfg2fihg3f2X/15.X4f3g8ihf2l2fu5k5f2g2f2X/16.X7f6gh3f8kf2qp5fX/17.4X13f5k3f2qpo3f2X/21.4X8fq5f4q2pof2X/25.5X2f8q4p2oX/29.Xq10p5oX/30.Xpo6p7oX/30.Xq13oX/30.Xp11o2fX/31.2X2f6o4fX/32.Xjh6fg3fX/32.Xjh7g3fX/33.Xi7g2fX/33.Xjg8fX/33.Xj9f2X/33.Xi10fnX/32.Xn10f2nkX/32.X11n2mlX/31.X2n11m2lkX/30.X3n3m10lkX/30.X2n2m11l2kX/31.X2m2l12k2X/31.Xn3l12kfeX/32.X15kf2eX/32.Xm4k10fcdedX/33.5Xe2c3r6cdcaX/38.X12cdcX/39.X12cbaX/39.Xe3c3r6cbX/40.Xa10c2baX/41.X10c2baX/42.X9c2baX/42.Xe8c2b2aX/42.Xec3r4c2b2aX/42.X2e7c2b2aX/42.X2ed6c2b2aX/42.X2ed6c2b2aX/42.X2ed6c2b2aX/42.X2e3r3c3b2aX/42.X2ed5c3b2aX/41.X3ed4c4b2aX/41.X2e2d3c4b3aX/41.Xe3d2c5b3aX/42.Xd4c4b4aX/42.Xe3c4b4aX/42.Xe5b6aX/43.Xb9aX/44.X8aX/45.3X3a2X/48.3X'],
 gaze1f:[-20,-93,'12.X/10.2Xn3X6.2X/.X7.X6nX4.XnmX/XnX5.X4nm2nkX3.XnkX/XnkX3.X2n5XmlX3.XnkX/X2nX3.X2n2wv2wXlkX.X2nkX/X2nkX2.XnXwvHvwX2kX.XnmkX/X2nmX2.XnX2wH2wX2kX.XnlkX/.Xn2mX.Xn6X2kX.X2nlkX/.Xn2mn3X2l6k2X2nl2kX/.Xnm2l2n2X6kX3nl2kX/2.X4l3nX3k2X2nml2kX/3.Xk3lmn9X2kX/4.X2k3X9G2X/5.2X14G2X/5.X7Gl2Gl6FX/4.X5Gl7F4zxX/4.X2GFG4Fz3F4zyxX/4.XG6F7z3yxX/4.XGF2zFzX4zXz2yXyxX/4.XGFX2zXzG2y2z3X3xX/4.XGFz2X2zGy2x3y4xX/5.XFz2yxyGy3xyl3xX/5.XG2ylxyGy4xl2xX3.m/6.XyxlxX4x2X3xX3.k/6.XG2x2XG3x2XFl2X/6.kXxXlhX2xX2f2XfX2.m/8.XjhgXFX5fX3.k/6.m.Xi2gfX5fX/6.k2.2X3t4fX6.m/11.Xg4fX7.k/6.m5.5X/6.k17.m/24.k'],
 gaze2:[-41,-93,'31.X9.2X/28.3Xn2X6.XnmX/27.X6nX5.XnkX/19.2X5.X5nm2nX4.XnkX/18.X2nX4.X3n3X2lkX2.X2nkX/18.X2nkX2.X3nXwv2wXkX2.XnmkX/19.X2nX2.X2nXwvHvwX2kX.XnlkX/19.XnmkX.XnmX2wH2wXkX.X2nlkX/19.Xn2mX2.XlXw4X2k2X2nm2kX18.Xn/20.X3m3XnkX6kX2nmlkX15.nX.XjiX/20.Xnml2n2X7kX2nml2kX14.X2j2XjfX/20.Xnk2l3nfX3k2f2nml2kX15.XjifXjf3X/21.X2k2lm2n10fkX17.XhgfjfXjiXn/22.2X2kl2f10G2X17.Xj5fifX/24.X2f12GFGX17.X6fX/7.2Xn14.X7Gl2Gl5FxX15.Xj3f3j2X/3.Xn.XjiX13.X5GlG6F3zyxX15.Xjihfj3hiX/2.X2j2XjfX13.X2GF2G3Fz3F4zyxX16.X2gfi4fn/2.Xj2iXjfX13.XG6F7zyXyxX15.Xfi3f4X/.3Xhf2jfX13.XGF2z2FX4zXzyX2yxX14.X2n2f2X/n2jfjfj2fX13.XGFX4zGz2yz2X4xf13.X3n2lkX/Xihi2fi2fX14.XFz3XzyGyx3y4xXk12.X2nml2kX/.2X6fX14.XGz2yx2yGy2xyxl2xX13.X2nm2lkX/.X3jifgfX14.XGzyxlxyGy4xlxfX2.m10.X2nml2kX/Xji6f3X13.Xzyxl6xf3xX3.k9.X2nm2l2kX/.nf3X3f3nX12.mX3x2f3x3flfX13.X2nml2kX/2.X3.Xf5nX11.kXFxlhfFx6fX2.m10.Xnm2l2kX/6.X7nX12.Xfh2g7fX3.k10.Xn2l2kX/6.Xnmn4mnX9.m2.Xg8fX14.Xfnl3kX/7.Xl4m2lkX8.k3.Xf3t4fX6.m7.Xjf3kX/8.Xk6lX13.2Xg4fg6X.k5.2X2jh2fX/9.Xk3l3kX8.m3.3X3f2g2f3nmX4.2X3jih2fX/10.X6kX8.k2.X2nfjh2g3f2nmkm4X3j2i2gfX/11.X5kf6X5.X2nfjg5fm2l2k2if2j2i2g3fX/12.X3kfh6j5X2f2m6f3l2kfh2f2i2g3f2X/13.X2f2ghi11jf2l4f2l4k4fhg3f2X/14.X3f2gh5ij4i2fk2lul5k8f2X/15.X6f4ghi3h2f8k2f2qp4fX/16.X11fg6f4k2f3qpo2f2X/17.6X10f2q4f2q4po2X/23.6X3f7q3p4oX/29.Xqpq7p6oX/30.Xpo5p8oX/30.Xq12ofX/30.Xp10o3fX/31.2X2f5o2fg2fX/32.Xjh5f3g2fX/33.Xh8g2fX/33.Xj7g3fX/33.Xjg9fX/34.Xh9fX/34.Xj9fnX/33.Xn9fnmnX/32.X3nf7n2mlmX/32.X4n9m2lkX/31.X2n5m8l2kX/31.X2n3m9l3kX/31.Xn2m4l10k2X/32.X3l13kfeX/32.Xn14kfd2eX/33.X7k7f2cdedX/34.5X2fc3r6cdcaX/39.X12cdcX/39.Xe12cbaX/40.Xa3c3r6cbX/41.Xa10c2baX/42.X10c2baX/43.X9c2baX/43.Xe8c2b2aX/44.Xc3r4c2b2aX/43.X2e7c2b2aX/43.X2ed6c2b2aX/43.X3e6c2b2aX/43.X2e2d5c2b2aX/43.X2e3r3c3b2aX/43.X2ed5c3b2aX/42.X3ed4c4b2aX/42.X2e2d3c4b3aX/42.Xe3d2c5b3aX/43.Xd4c4b4aX/43.Xe3c4b4aX/43.Xe5b6aX/44.Xb9aX/45.X8aX/46.3X3a2X/49.3X'],
 gaze2f:[-23,-93,'13.X9.2X/10.3Xn2X6.XnmX/9.X6nX5.XnkX/.2X5.X5nm2nX4.XnkX/X2nX4.X3n3X2lkX2.X2nkX/X2nkX2.X3nXwv2wXkX2.XnmkX/.X2nX2.X2nXwvHvwX2kX.XnlkX/.XnmkX.XnmX2wH2wXkX.X2nlkX/.Xn2mX2.XlXw4X2k2X2nm2kX/2.X3m3XnkX6kX2nmlkX/2.Xnml2n2X7kX2nml2kX/2.Xnk2l3n2X3k2X2nml2kX/3.X2k2lm2n10XkX/4.2X2kl2X10G2X/6.3X12GFGX/6.X7Gl2Gl5FxX/5.X5GlG6F3zyxX/5.X2GF2G3Fz3F4zyxX/5.XG6F7zyXyxX/5.XGF2z2FX4zXzyX2yxX/5.XGFX4zGz2yz2X4xX/6.XFz3XzyGyx3y4xXk/6.XGz2yx2yGy2xyxl2xX/6.XGzyxlxyGy4xlx2X2.m/7.Xzyxl6xX3xX3.k/7.mX3x2X3xXfXl2X/7.kXFxlhXFxX3fXfX2.m/9.2Xh2g2X5fX3.k/7.m2.Xg8fX/7.k3.Xf3t3fX7.m/12.2Xg3fX8.k/8.m5.4X/8.k17.m/26.k'],
 gaze3:[-41,-92,'39.2X/26.6X6.XnmX/25.X6nX4.X2nkX/17.X6.X7nmX3.XnmkX/16.XnX5.X3n3XmlkX2.XnlkX/16.X2nX3.X2n2Xv2wXlkX2.XnlkX/16.X2nkX2.XnX2wmHvwXkX2.XnlkX/17.XnmX2.XnmXwvH2wXkX.X2n2kX/17.Xn2mX.XnmX2w3X2k2X2nlkX/17.Xn2mnX.X2l2X5kX2nm2kX18.n/18.Xm2ln3X7kX2nmlkX15.X2.XjX.X/18.Xn3l3nX4k2f2nml2kX14.Xn2X2jfXjXn/19.X2k2l3n11fX15.XjiXji2fifX/20.X3kl3f10G2X14.Xjhifg3fX/21.2Xkf12G2FGX14.Xg6f2X/23.X6Gl2Gl4F2zxX14.X4f3jiX/22.X4GlG6F3zy2xX14.X3f2j3fXn/21.X5G4Fz2F4zyxX15.Xj2g3f2X/3.XnX2.X12.X2G5F7z2yXxX15.2X3f2X/2.X2ji2Xin11.XG2Fz2F6zXz2XyxX14.X2n2fX/.3XifXjiX12.XFzX3zXG3yzXy3xXm12.X3n2mkX/XnjXjgXjfX12.XG2z3XzGy2x2yl3xXk12.X2nm2lkX/Xjifjf2jfX12.XGz5yGy3xyl2xX2.m11.Xn2ml2kX/.Xg3fj2fX13.fF2ylxyGy7xX2.k10.X2nm2lkX/.2Xfj4fX13.XGyxl6x2fxlfX13.X2nml2kX/X3ji4fX14.f3x2f3xfg2fxfX12.X2nm2l2kX/ni4fg2f2X13.kX2xlhf2x6fX2.m9.X2n2l2kX/.4X4f2nX14.Xfh2g7fX3.k9.Xn2l3kX/5.2Xf4nX11.m.Xifg7fX5.m8.Xfl3kX/6.X6nX10.k2.2Xf2t5fX5.k7.2Xjf2kX/6.Xn5mnX14.tg6f6X6.2X3jh2fX/7.Xl2m3lmX9.m4.2X2fhg2f4n2mX2.2X3j2igfX/8.Xk6lX8.k3.Xnfjh2g3fn2m2kj2X3j2i2g2fX/9.Xkl5kX10.X2nfjg4fm3lkfi2fj2i2g3fX/10.X5kf11X2fnm6f2l3k4fihg3f2X/10.Xm4kf13jf2l4fl4k5f2g2f2X/11.2Xk2fgh5i3j4i2fk2lul4k2fqp5fX/13.X3f2g5h3i3h2f7k2f3qo3f2X/14.X10f3g6f4kf4qpof2X/15.X16f2q4f2q4poX/16.10X5f7q3p4oX/26.4X9p6oX/29.Xq3o3p8oX/29.Xq12ofX/30.X10o3fX/31.X4f3o2fg2fX/32.Xh2g3f3g2fX/32.Xj8g2fX/32.Xjh3g6fX/33.Xh9f2X/33.Xj10fnX/33.Xi9f2nmX/32.Xn6f4n2mlkX/32.X5n7m2lkX/31.X2n8m5lkX/31.X2n3m9l2kX/31.Xn2m5l8kf2X/31.Xn3l12kf2eX/32.Xl14kfd2eX/33.X8k6fc2d2eX/33.Xm4X3f2r7cdcaX/34.X3.Xeb11cdcX/39.Xab11c2bX/40.Xa3c3r6cbaX/41.Xa10c2baX/42.Xa9c2baX/43.X9c2baX/44.X8c2b2aX/44.Xe3r4c2b2aX/44.Xe7c2b2aX/43.X3e6c2b2aX/43.X3ed5c2b2aX/43.X3ed5c2b2aX/43.X2e3r3c3b2aX/43.X2e2d4c3b2aX/42.X3ed4c4b2aX/42.X2e2d3c4b3aX/42.Xe3d3c4b3aX/43.Xd4c4b4aX/43.Xe3c4b4aX/43.Xe5b6aX/44.Xb9aX/45.X8aX/46.3X3a2X/49.3X'],
 gaze3f:[-25,-92,'23.2X/10.6X6.XnmX/9.X6nX4.X2nkX/.X6.X7nmX3.XnmkX/XnX5.X3n3XmlkX2.XnlkX/X2nX3.X2n2Xv2wXlkX2.XnlkX/X2nkX2.XnX2wmHvwXkX2.XnlkX/.XnmX2.XnmXwvH2wXkX.X2n2kX/.Xn2mX.XnmX2w3X2k2X2nlkX/.Xn2mnX.X2l2X5kX2nm2kX/2.Xm2ln3X7kX2nmlkX/2.Xn3l3nX4k2X2nml2kX/3.X2k2l3n12X/4.X3kl3X10G2X/5.2XkX12G2FGX/7.X6Gl2Gl4F2zxX/6.X4GlG6F3zy2xX/5.X5G4Fz2F4zyxX/5.X2G5F7z2yXxX/5.XG2Fz2F6zXz2XyxX/6.XFzX3zXG3yzXy3xXm/6.XG2z3XzGy2x2yl3xXk/6.XGz5yGy3xyl2xX2.m/7.XF2ylxyGy7xX2.k/7.XGyxl6x2Xxl2X/8.X3x2X3xXgfXx2X/8.kX2xlhX2xX3fXfX2.m/10.2Xh2g2X5fX3.k/8.m.Xifg7fX5.m/8.k2.2Xf2t4fX6.k/13.tg3f2X/9.m4.4X9.m/9.k17.k'],
 coil0:[-27,-94,'23.X/22.XnX7.4X/22.XnkX4.2X4nX/22.XnkX3.X7nX/22.XnkX3.X4n4mX5.2X/22.X2nX2.X3n3m3lkX3.XnmX/22.X2nkX.Xnk4m3lkX3.XnkX/22.X2nmX.Xnm2k3l3kX2.XnmkX/22.X2n2m2Xnm2l6kX.X2nkX/22.X2n2mnXn3lkl3kX2.XnlkX/23.X2m2lnXl7k3X2n2kX/23.Xnm3lnf5k3X3nlkX/24.Xkl9f4n2l2kX/25.Xf7G3f2ml3kX/23.2X12G2f2k2X/22.X6Gl9GfX/22.X6G3Fl2Fl4FX/22.XGF2G8F5zFX/6.Xn14.XG5F10zy2xX/3.X.XjiX.X11.XGFX2FzX7z3y2xX/2.Xn2Xjf2XjXn9.XGFz3XzG3zX5yxX/2.XjiXjfXjifX9.XGFzy2zyG4y4X2xX/2.XjhfjfjifX11.Xz2yl2yG5y5xX/.3X3f2jfX12.fG2xl2yGyx2yxl3xXm/X4jifi2fX11.kXG3xf7xl2xX.k/Xnf2h5fX13.Xxl2fG3xf4xX/.3X3fg2fX11.m.XfihfF2x3flxfX2.m/4.X4fX12.k2.XihfF5fFfX3.k/5.3XfnX14.Xj2g8fX/5.X5nX10.m3.X3t5f2X3.m/5.X5nkX9.k4.Xg5fX5.k/5.X4nmlX12.4X5fX/5.X2n3mlkX9.2X3nfji2gf3X3.m/6.X4m2lX7.2X2f2nf2jhg3f2n2X.k/6.Xnm3l2kX5.X4jf2mfhg4fnmlmX/7.X4l2kX3.2X2j3i2fmfi4fm2l2kmX/8.X6k3X3ji2hg2f2l4f3l2kfkhX/8.Xn4kfX3j2i2h4f4ku6k4fX/9.X4kfij2i2hg6f9kfg2fX/10.X3fgfih2g5f3q2f4k7fjX/11.X5fg4fXf6q4f2q3p2fijX/11.Xj6f4X2q8p2q2p2of3ifX/12.X4f2X3.Xq12p3ofi2hiX/13.4X5.Xp3o5p6oXf5hX/23.2X13o2Xf4hiX/24.X2f11oX.Xfh3gfX/24.Xji2f5o3fX3.X5gX/24.Xji2h7fX5.X2g3fX/24.Xjih5g3fX5.X5fX/24.Xj2h5g3fX5.X2n3fX/23.2Xjgfg6fX5.X2n2mfX/22.Xnfi9fX4.X3n2lkX/21.X3n10fX3.X3n2l2kX/20.X8n6fkX2.X2nml2kX/20.X2nmn6mn3mlX.X2nm2l2kX/20.Xn12m2lk2X2n2l2kX/20.Xnm9lm3lk2Xn2l3kX/20.Xn3lk8l3k2X3f2kX/21.Xl10kl3kX4jfX/21.Xm14k2f2ihfX/22.4X2f8k2fj4fX/25.X2e7fkfj2f2jX/26.Xed3r3cfjfjfjifX/26.Xed5cfjifjfjgfX/26.Xed6cn2fjfX2fX/27.Xe2c3r2c2fj2f2Xn/28.Xd7cfi2fX/28.Xe8cfn2aX/29.X9cb2aX/29.Xe8cb2aX/29.Xed3r4cb2aX/29.X2e7c2baX/29.X2ed6c2baX/29.X2ed6c2baX/29.X2ed6c2b2aX/29.X2e3r3c3b2aX/29.X2ed5c3b2aX/28.X3ed4c4b2aX/28.X2e2d3c4b3aX/28.Xe3d2c5b3aX/29.Xd4c4b4aX/29.Xe3c4b4aX/29.Xe5b6aX/30.Xb9aX/31.X8aX/32.3X3a2X/35.3X'],
 coil0f:[-5,-94,'.X/XnX7.4X/XnkX4.2X4nX/XnkX3.X7nX/XnkX3.X4n4mX5.2X/X2nX2.X3n3m3lkX3.XnmX/X2nkX.Xnk4m3lkX3.XnkX/X2nmX.Xnm2k3l3kX2.XnmkX/X2n2m2Xnm2l6kX.X2nkX/X2n2mnXn3lkl3kX2.XnlkX/.X2m2lnXl7k3X2n2kX/.Xnm3lnX5k3X3nlkX/2.Xkl9X4n2l2kX/3.2X7G3X2ml3kX/.2X12G2X2k2X/X6Gl9G2X/X6G3Fl2Fl4FX/XGF2G8F5zFX/XG5F10zy2xX/XGFX2FzX7z3y2xX/XGFz3XzG3zX5yxX/XGFzy2zyG4y4X2xX/.Xz2yl2yG5y5xX/.XG2xl2yGyx2yxl3xXm/kXG3xX7xl2xX.k/2.Xxl2XG3xX4xX/m.2XihXF2xXfXlx2X2.m/k2.XihXF2X2fXF2X3.k/3.Xj2gX5fXfX/m3.X3t5f2X3.m/k4.Xg5fX5.k/6.6X/18.m/18.k//17.m/17.k'],
 coil1:[-27,-95,'25.X/24.XnX/24.XnkX5.5X/24.XnkX4.X5n2X/24.XnkX3.X7nmX/24.XnkX2.X4n5mX5.2X/24.X2nX2.X3n3m3lkX3.XnmX/24.X2nkX.Xnk3m4lkX3.XnkX/24.X2nmX.Xnm3kl4kX2.XnmkX/24.X2n2m2Xnm4l4kX.X2nkX/24.Xn3mnXn2l6kX2.XnlkX/25.X2m2lnX7k4X2n2kX/26.X4ln2f4k2X4nlkX/26.X11f3nml3kX/25.2X9G3fm2l2k2X/24.X14G2f2kX/24.X6Gl2GlGF4G2X/24.X4G8Fl4FX/24.X2G10F6zX/6.X.n15.X2GX2F10z2y2xX/5.XjX16.XG2F2XzX6z3y2xX/3.3XjfX.X13.XG2F2zXyG3zX2yxX2xX/2.XnjXjf2XjXn11.fGzylzyG5y3X2xX/2.XjifjfXjifX11.XGzxl2yGyx3y5xX/2.XjhfjfjifX12.fGy2x2yGy2xyxl3xXm/.XjX3fjifX13.kX2xlf7xl3xXk/XnjhjififX13.m2.XfifG3x2f3x2X/.X8fX12.k2.Xjihf2x3fFlfX3.m/2.2X2fg2fX16.Xjihg8fX2.k/4.X4fnX12.m3.Xt2g7fX/5.X2f3nX11.k4.X2t5f2X3.m/5.X5nkX13.3Xg5fX5.k/5.X4n2mX12.X3nX5fX/5.X2n3m2lX9.2Xf3nfjhg2f4X3.m/6.X3m3lmX6.2X3jfnf2jh4f3nX.k/7.Xm3l3kX3.2X3j2i2fmfhg3f2nmlkX/7.Xn2l4kX2.X3j2i2h2fml4f4l2kmX/8.X6k3X2j2i3h3fk2l2f4l2kfkhX/9.X4kfh3ji2hg5f11k4fX/10.X2kf2g3ihg6fq2f8kfg2fX/11.Xfg2f4g3fX2f4qf2k9fjX/12.X8f3X2q4pq2f4q3p2fifX/13.X4f3X2.X2q12p2of3iX/14.Xf2X5.Xqo10p3of2i3hX/15.X8.X3o3p8oX5hjX/24.X2f12o2X5hfX/24.Xjif10oX.Xj2h3gX/24.Xj2i2f3o4fX3.Xf3gfgX/24.Xji3h3fg3fX4.X3g3fX/24.Xji2h4g4fX5.X5fX/24.Xjh6g3fX5.X3n2fX/23.2Xjg9fX4.X3nmkfX/22.X2n10fX5.X2n2lkX/21.X4n10fX3.X2nml2kX/20.X9n5fnX2.X3n2l2kX/20.X2n13mkX.X2nml2kX/20.Xn11m4l2X2nm2l2kX/20.Xnm13l2kXnm2l2kX/21.X3l2k7l4k2X2f3kX/21.Xn9k2l3k2X3jfkX/22.X14kX2j2ifX/23.3X3f7k7fX/25.X2ed5f2kfj2f2jfX/26.Xed3r2c2fjfjfjifX/26.Xed6cfifjfjhfX/27.Xd6cfifj2fgfX/27.Xe2c3rcn2fj2fXfX/28.Xd7cfi2f2Xn/28.Xe8cfn2aX/29.Xd8cb2aX/29.Xe8cb2aX/29.Xed3r4cb2aX/29.X2e7c2baX/29.X2ed6c2baX/29.X2ed6c2baX/29.X2ed6c2b2aX/29.X2e3r3c3b2aX/29.X2ed5c3b2aX/28.X3ed4c4b2aX/28.X2e2d3c4b3aX/28.Xe3d2c5b3aX/29.Xd4c4b4aX/29.Xe3c4b4aX/29.Xe5b6aX/30.Xb9aX/31.X8aX/32.3X3a2X/35.3X'],
 coil1f:[-4,-95,'2.X/.XnX/.XnkX5.5X/.XnkX4.X5n2X/.XnkX3.X7nmX/.XnkX2.X4n5mX5.2X/.X2nX2.X3n3m3lkX3.XnmX/.X2nkX.Xnk3m4lkX3.XnkX/.X2nmX.Xnm3kl4kX2.XnmkX/.X2n2m2Xnm4l4kX.X2nkX/.Xn3mnXn2l6kX2.XnlkX/2.X2m2lnX7k4X2n2kX/3.X4ln2X4k2X4nlkX/3.12X3nml3kX/2.2X9G3Xm2l2k2X/.X14G2X2kX/.X6Gl2GlGF4G2X/.X4G8Fl4FX/.X2G10F6zX/.X2GX2F10z2y2xX/.XG2F2XzX6z3y2xX/.XG2F2zXyG3zX2yxX2xX/.XGzylzyG5y3X2xX/.XGzxl2yGyx3y5xX/.XGy2x2yGy2xyxl3xXm/.kX2xlX7xl3xXk/m2.2XiXG3x2X3x2X/k2.XjihX2xXfXFl2X3.m/3.Xjihg2X3f2XfX2.k/m3.Xt2g7fX/k4.X2t5f2X3.m/5.Xg4f2X5.k/6.5X/19.m/18.k//17.m/17.k'],
 coil2:[-27,-95,'23.X/22.XnX7.4X/22.XnkX5.X4nX/22.XnkX4.X6nX/22.XnkX3.X4n4mX5.2X/22.XnlX2.X4n3m2lkX3.XnmX/22.X2nkX.Xnk4m3lkX3.XnkX/22.X2nkX.Xn4m2l3kX2.X2nkX/22.X2nm3Xnm8kX2.Xn2kX/22.X2n2mnXn3lkl4kX.X2nkX/23.X3m2nXl7k3X2nlkX/23.Xnm2lmnf6k2X3nl2kX/24.Xkl6f2k2f3nml2kX/25.Xf6G3fn2m2l2kX/24.X11G3f3kX/23.X5Gl9Gf2X/22.X6G3Fl2FlFG2FX/22.X4G9F2zFzFX/22.XGFG3F10zy2xX/22.XGFX2FzX7z3y2xX/22.XGFz3X5zXz4yxX/22.XGFzy2zyG4y2XyX2xX/6.Xn15.Xz2yl2yG6yX3xX/3.X.XjX15.fG2xl2yGyx3yl3xXm/2.njX2jf3X12.fG3xf2xy4xl3xXk/.X2jfjifXjin12.XxflfG3xf5xX/2.XifjgfjifX10.m.XfihfG2xfgfl2xX2.m/.2X2fjfjifX11.k2.Xi2hfx4fF2fX2.k/X4j2fifX15.Xjh2g7fX/Xn2h5fX12.m3.X3t6fX3.m/.2X3f2gfX12.k4.Xg5f2X4.k/3.2Xg4fX14.4X5fX/5.X3f2nX11.2X3n4fgf2X5.m/5.Xf3nmkX9.X2f3nfjhg3fn3X.k/5.X3n2mlX7.2X3jf2mfjg4fnmnmX/5.Xn3m3lX5.X3j2ihfmfi4f2ml2kmX/6.Xlm3lklX2.2X2j2i2h3fl4f4lkfkjX/7.X3l4k2X3ji2hg3f4kukl4kfg2fX/8.X5kf3j2ihg6f10k3fX/8.Xm4kf3ih2g5f2q2f5k7fX/9.2X2kf2gh2g3fXf6q5f3qp2f2jX/11.X8f3X2q6p4q3po2f2ifX/12.X5f2X2.Xq12p3of4iX/13.5X5.X2o8p5of5hX/24.X13o2Xf4hiX/24.X2f11oX.X3h2gfX/24.Xjif8ofX3.X5gX/24.Xj2i9fX3.Xj2g3fX/24.Xji2h4g3fX5.X2g3fX/24.Xji2h4g3fX5.X5fX/24.Xjh5g4fX4.X4nfX/23.Xfjg8fX4.X3n2mkX/22.Xnfi9fX4.X2nm2lkX/21.X3n10fmX2.X2nm2l2kX/20.X5nm4n3f2nX2.X2nml2kX/20.X2nmn10mlk2X2nm2l2kX/20.Xn5ml5m3lk2X2n2l2kX/20.Xnm13l2kXn2l3kX/20.Xn3lk8l3k3X2f2kX/21.Xl10kl3kX4jfX/21.Xm14kXf2ihfX/22.4X2f8k2fj4fX/25.X2e7fkfj2f2jX/26.Xed3r3cfjfjfjifX/26.Xed5cfjifjfjgfX/26.Xed6cn2fjfX2fX/27.Xe2c3r2c2fj2f2Xn/28.Xd7cfi2fX/28.Xe8cfn2aX/29.X9cb2aX/29.Xe8cb2aX/29.Xed3r4cb2aX/29.X2e7c2baX/29.X2ed6c2baX/29.X2ed6c2baX/29.X2ed6c2b2aX/29.X2e3r3c3b2aX/29.X2ed5c3b2aX/28.X3ed4c4b2aX/28.X2e2d3c4b3aX/28.Xe3d2c5b3aX/29.Xd4c4b4aX/29.Xe3c4b4aX/29.Xe5b6aX/30.Xb9aX/31.X8aX/32.3X3a2X/35.3X'],
 coil2f:[-5,-95,'.X/XnX7.4X/XnkX5.X4nX/XnkX4.X6nX/XnkX3.X4n4mX5.2X/XnlX2.X4n3m2lkX3.XnmX/X2nkX.Xnk4m3lkX3.XnkX/X2nkX.Xn4m2l3kX2.X2nkX/X2nm3Xnm8kX2.Xn2kX/X2n2mnXn3lkl4kX.X2nkX/.X3m2nXl7k3X2nlkX/.Xnm2lmnX6k2X3nl2kX/2.Xkl6X2k2X3nml2kX/3.2X6G3Xn2m2l2kX/2.X11G3X3kX/.X5Gl9G3X/X6G3Fl2FlFG2FX/X4G9F2zFzFX/XGFG3F10zy2xX/XGFX2FzX7z3y2xX/XGFz3X5zXz4yxX/XGFzy2zyG4y2XyX2xX/.Xz2yl2yG6yX3xX/.XG2xl2yGyx3yl3xXm/.XG3xX2xy4xl3xXk/2.XxXlXG3xX5xX/m.2XihXG2xXgXl2xX2.m/k2.Xi2hXxX2fXF3X2.k/3.Xjh2gX4fXfX/m3.X3t6fX3.m/k4.Xg5f2X4.k/6.X3f2X/7.3X9.m/18.k//17.m/17.k'],
 coil3:[-27,-94,'21.X9.2X/20.XnX6.2X2n2X/20.XnkX4.X6nX/20.XnkX3.X4n2mnmX5.2X/20.XnkX2.X4n3m2lkX3.XnmX/20.X2nX2.X3n3m3lkX3.XnkX/20.X2nkX.Xnmk2m2l3kX2.X2nkX/20.X2nmX.Xnm8kX2.Xn2kX/20.X2n2m2Xnm4l4kX.X2nkX/20.Xn3mn2X2l6kX.2XnlkX/21.Xlm2l2nX6k3X3n2kX/22.X4l2nf4k2X3nl2kX/23.Xk9f3nml2kX/23.Xf9G3fl2kX/22.X14GfkX/21.X5Gl2Gl2GlF2GF2X/21.X5G8Fz3FGX/21.XGFG8F5zy2xX/21.XGFX2F9z3yxX/21.XGFzX2zX4zXz3y2xX/6.Xn13.XGF2z2XzG3z3yxX2xX/5.XjX13.XGF2yz2yG4y3X2xX/2.3X2jf3X10.XGzyxl3yx3y5xXm/.XnjXjifXjin9.mXyxlxyGy2xyxl3xXk/2.XifjhfjifX9.kXF2x2f6xl2xX/2.Xjfjf2jfX12.XflhfG2x2f3xfX2.m/.3X3fj2fX10.m.XjihfFx4flfX3.k/Xn3jififX11.k.Xjihg8fX/Xi8fX13.X3g7fX3.m/.3X2fg2fX11.m3.X3t4f2X4.k/4.X4fnX9.k5.Xg5fX/5.X2f2nkX12.4X5fX5.m/5.X4nmX10.2X2nf2jhg2f5X.k/5.X3n2mlX7.2Xj2fnfjih4f3nmX/5.Xn3m2lmX5.X3j2ifmf2g3fmnmlkmX/6.X2m3l2kX2.2X2j2i2hflm4f4l3kjX/6.Xn3l3kX.X3ji2hg3f2l2f3l3kfg2fX/7.X6k2X2j2i2h4f11k3fX/8.X5kf2ji2hg4fq2f7k6fX/9.X3kfg2ihg5f4q2fk4f2qp2f2jX/10.X4f3g3f2X2q2p3qf5qpo2f2ijX/10.Xj7f2X.Xq13pof4ifX/11.X5f2X3.Xqo9p4of5hX/12.5X5.Xp3o2p9oXf5hX/23.Xf12oX.Xf3hgiX/23.Xj2f9oX3.Xf4gfX/23.Xj2i2f2o5fX4.X3g2fX/23.Xji2hg2f2g3fX5.X5fX/23.Xji2h4g3fX5.2Xn3fX/23.Xjh6g3fX4.X3n2mfX/23.Xjg9fX4.X3nlkX/22.Xn10fX4.X2nm2lkX/21.X3n10fX3.X2nml2kX/20.X8n5fnkX.X2nm2l2kX/19.X5n10mlX.X2nml2kX/20.Xn11m3lk2Xn3l2kX/20.Xn3m11lk2Xfl3kX/20.Xn12l3k2Xj2f2kX/20.Xnl9kl4kX2j2i2X/20.Xm14kfjfihfX/21.5X10k2fj3fX/25.X8fk2fj2f2jX/25.X2e3r3c2fjfjfjifX/26.Xed5cf2ifj2fgfX/26.Xed6cn2fj2fifX/27.Xd2c3r3cfj2f2Xn/28.X9c3fX/28.Xe9cn2aX/29.X9cb2aX/29.Xe8cb2aX/29.Xed3r4c2baX/29.X2e7c2baX/29.X2ed6c2baX/29.X2ed6c2b2aX/29.X2ed6c2b2aX/29.X2e3r3c3b2aX/29.X2ed5c3b2aX/28.X3ed4c4b2aX/28.X2e2d3c4b3aX/28.Xe3d2c5b3aX/29.Xd4c4b4aX/29.Xe3c4b4aX/29.Xe5b6aX/30.Xb9aX/31.X8aX/32.3X3a2X/35.3X'],
 coil3f:[-7,-94,'.X9.2X/XnX6.2X2n2X/XnkX4.X6nX/XnkX3.X4n2mnmX5.2X/XnkX2.X4n3m2lkX3.XnmX/X2nX2.X3n3m3lkX3.XnkX/X2nkX.Xnmk2m2l3kX2.X2nkX/X2nmX.Xnm8kX2.Xn2kX/X2n2m2Xnm4l4kX.X2nkX/Xn3mn2X2l6kX.2XnlkX/.Xlm2l2nX6k3X3n2kX/2.X4l2nX4k2X3nl2kX/3.Xk9X3nml2kX/3.2X9G3Xl2kX/2.X14GXkX/.X5Gl2Gl2GlF2GF2X/.X5G8Fz3FGX/.XGFG8F5zy2xX/.XGFX2F9z3yxX/.XGFzX2zX4zXz3y2xX/.XGF2z2XzG3z3yxX2xX/.XGF2yz2yG4y3X2xX/.XGzyxl3yx3y5xXm/.mXyxlxyGy2xyxl3xXk/.kXF2x2X6xl2xX/3.2XlhXG2x2X3x2X2.m/.m.XjihXFxX2fXl2X3.k/.k.Xjihg2X4fXfX/4.X3g7fX3.m/.m3.X3t4f2X4.k/k5.Xg4fX/7.5X7.m/19.k//18.m/18.k'],
 lash0:[-43,-91,'36.X/26.X8.XnX/24.2Xn3X4.X2nkX/23.X6nX3.XnmkX/22.X4nm2nkX2.XnlkX/14.2X5.X4n4mlX2.XnlkX/13.X2nX4.X3n3m3lkX.XnlkX/13.X2nkX2.X2n4m2lklkX.XnlkX/14.X2nX3.Xnk2m6k2X2nlkX/14.Xn2mX2.Xnm2k2l4kX2nl2kX/15.X2mnX.Xnk2l5kX2nm2kX/15.Xn2ln3X7kf2nmlkX/15.Xn3l3n2X4kfn3f2kX/16.Xlk2l4n6f3Gf3X/17.X3kl2m2f12GX/18.2X2k2f7GlG2FG2FxX/20.Xf6Gl3G2F2zFzxX/21.X3Gl2G6F3zyxX/20.X2G2FG3F3zF2zyXyxX/19.X3GFz3F4zX2z3yxX/20.XG2F2zF3zy2z3X3xf/20.XGF2zyzXGzyx3y4xXk/20.XGz4X2zGy3xyl2xX2.m/21.XFz2y2xyGy4xl2xX2.k/21.XGz2ylxyGy2xf3xfX/22.fxyxlxf4x2flxfX2.m/23.X3x2fG2xfg4fX2.k/23.mX2xlhf2x5fX/23.k.Xf3g6fX5.m/26.X9fX4.X.k/23.m3.Xf3t4f5XmX/23.k4.2Xg4fg2f3n2m3X/29.2Xfi3g2f2nm2kijiX/24.m3.X2nfhg4fm2lkfh2f2X/24.k3.X2nfj5f2l2kfg2f2j3X/27.X2f2m5fl4k4fi4j3X/26.X3jf2l2ful4kf2qpf2hi5j2X/25.X2j2i2f7k2f2qpo2f2gh4jijX/24.X2ji2h2f6kf4qpo5fg5ifX/24.Xji2h9f2q4po3X4fi2h2fX/23.X2j2h4f6q3p4oX2.3Xfh2fnfX/22.X2jih4f5q3p6oX5.2X3nmX/22.Xjihg2fX7p7ofX6.X3nlkX/21.X2j2h2f2Xq12o2fX5.X2n2mlkX/20.X2jih2fX2.X10o4fX5.X2nm2lkX/20.Xjihg2fX3.2X6o2f2g2fX5.Xn2m2lkX/15.5X2jhg2fX5.X6f4g2fX6.Xm2l2kX/12.3X4nfjig2fX7.X7g4fX6.Xn2l2kX/11.X5n2mkfg2fX8.Xj2g8fX6.Xnkf2kX/10.X5n3lk3fX10.Xg10f2X5.XfjfX/7.3X3n4l3k2fX11.Xj9f3nX4.X2j2iX/2.5X3jfm2l5k3X12.X8f2n2mnmX2.X2ji2fX/.X3j3f2i2fl5kX14.X2n3f2n6m2lkX.Xj2f2jX/Xni2f2j5f3k3X15.X2n10m3lkX2.Xjfj2iX/.3X2j2fjif4X18.Xn7m5l3kX2.Xfjf2ghX/.X2jifjfjiX21.X2n2m6l7kf2Xjfji4fX/.Xi2f2jfjhfX20.X2nm2l12kfefjfXhf3X/2.n2Xj2fjgfX21.X3l12kfdefifXjfX2.n/4.Xif2X2fX21.Xn10k4f2c2d2fXi2fX/5.nX2.2X23.X5k5fr6cdn2d3X/10.n24.6Xab2r9cdcaXn/41.Xab12cbX/42.Xa3c3r6cbaX/43.Xa10c2baX/44.Xa9c2baX/45.X9c2b2aX/46.X8c2b2aX/46.Xe3r4c2b2aX/46.Xe7c2b2aX/45.X3e6c2b2aX/45.X3ed5c2b2aX/45.X3ed5c2b2aX/45.X2e3r3c3b2aX/45.X2e2d4c3b2aX/44.X3ed4c4b2aX/44.X2e2d3c4b3aX/44.Xe3d3c4b3aX/45.Xd4c4b4aX/45.Xe3c4b4aX/45.Xe5b6aX/46.Xb9aX/47.X8aX/48.3X3a2X/51.3X'],
 lash0f:[-30,-91,'23.X/13.X8.XnX/11.2Xn3X4.X2nkX/10.X6nX3.XnmkX/9.X4nm2nkX2.XnlkX/.2X5.X4n4mlX2.XnlkX/X2nX4.X3n3m3lkX.XnlkX/X2nkX2.X2n4m2lklkX.XnlkX/.X2nX3.Xnk2m6k2X2nlkX/.Xn2mX2.Xnm2k2l4kX2nl2kX/2.X2mnX.Xnk2l5kX2nm2kX/2.Xn2ln3X7kX2nmlkX/2.Xn3l3n2X4kXn3X2kX/3.Xlk2l4n6X3G4X/4.X3kl2m2X12GX/5.2X2k2X7GlG2FG2FxX/7.2X6Gl3G2F2zFzxX/8.X3Gl2G6F3zyxX/7.X2G2FG3F3zF2zyXyxX/6.X3GFz3F4zX2z3yxX/7.XG2F2zF3zy2z3X3xX/7.XGF2zyzXGzyx3y4xXk/7.XGz4X2zGy3xyl2xX2.m/8.XFz2y2xyGy4xl2xX2.k/8.XGz2ylxyGy2xX3x2X/9.XxyxlxX4x2Xlx2X2.m/10.X3x2XG2xXg2fXfX2.k/10.mX2xlhX2xX4fX/10.k.2X3g2X4fX5.m/13.X9fX6.k/10.m3.Xf3t3fX/10.k4.2Xgf3X7.m/17.2X10.k/11.m/11.k'],
 lash1:[-42,-92,'37.2X/26.4X6.XnmX/25.X4nX5.XnkX/24.X6nX4.XnkX/16.X6.X4n4mX3.XnkX/15.XnX4.X4n3m2lkX2.XnkX/15.X2nX3.X2n4mlklkX.X2nkX/15.X2nkX2.Xn4m2l3kX.XnmlX/15.X2nmX2.Xnkl7k2X2nl2kX/16.X3mX2.X4lkl3kX2nm2kX/16.Xnmln3Xn7kX2nmlkX/17.X3l2n2X6kf2nml2kX/17.Xnk2l3n11fkX/18.X3klm2n3f7G3X/19.X3kl2f13GX/20.2Xkf8Gl6FxX/22.X3Gl2GlG4F4zxX/21.X6G6F4zyxX/20.X3G5F7zyXyxX/20.X2G2Fz3F4zXz3y2xX/21.X2F4zX2zy2z3X3xf/21.XGzXzyXzG2yx3y3xXk/21.XG2z2XyzGy3xyl3xX/22.XF3y2xyGy4xlxX3.m/22.XGzyxlxyGy2xf3xfX2.k/23.Xy2xlxf3xfgfl2fX/23.mX2xl2fG2x5fX2.m/23.kXFxfhgfx6fX3.k/25.2X3g7fX5.m/24.m2.X9fX5.k/24.k3.X3t5f5X/29.Xg4fg2f3nm3X/24.m4.3Xjh2g2f2nmkfmjX/24.k3.X2nfj2g3fn2lkfkifX/27.2X2nfig4f2l2kf2g2f3X/26.X4fm5f2l3k5f3j2X/26.X3jif2l2fl4k2fq2f2i4j2X/25.X2j2i2f8kf3qofg2hi4j3X/24.X2jihg2f6k2f3qpo3f2ghi4jiX/23.X2ji2h9f2q4poX5f6iX/22.X2ji2h3f7q3p4o4X3fhi4fX/22.Xji2h4f4q4p6oX3.3X2f3nfX/21.X2j2h3fX8p7oX6.X4nkX/20.X2jih3f2Xq12o2fX6.X2n2mlX/14.6X2jihg2fX2.X10o4fX6.Xn2m2lkX/10.4X4nf2jihg2fX4.Xf7of2g2fX6.Xn2m2lkX/9.X7nmlfihg2fX6.X7f3g2fX6.Xnm2l2kX/.4X.3X6nm2l2kfg2fX7.Xj9g2fX6.Xnml3kX/Xn3jXf2jfn6l2k4fX9.Xh5g5fX6.Xn2l3kX/.Xh3fifi2fl7k4X10.Xj10fX6.Xnl3fkX/.2X2j3fh2f7kX15.X11fX6.Xf3jX/X3jfj4fX2k5X16.Xi9f2nX5.X2j2ifX/Xn2fjf2jif3X20.Xn7f3n3mX4.Xjfh2fX/.2XjifjifX22.X6n7m2lkX3.Xfjf2jX/.XjifXjhfX22.X2n8m5lkX3.Xj2fj2iX/2.XfX.XgfX22.Xn4m9l2kX3.Xjfjf2gfX/3.n2.XifX21.X2nm6l8kf2X.Xjfjh3fX/7.Xn23.Xnm2l12kf2eX2ifjhf2Xn/33.X2l13kf3e4XgfX/33.Xn8k6fc2d2en.XifX/34.X3kX4f2r6c4dX.2X/35.3X.Xabr10cdcaX.n/40.Xab12cbX/41.Xa3c3r6cbaX/42.Xa10c2baX/43.Xa9c2baX/44.X9c2b2aX/45.X8c2b2aX/45.Xe3r4c2b2aX/45.Xe7c2b2aX/44.X3e6c2b2aX/44.X3ed5c2b2aX/44.X3ed5c2b2aX/44.X2e3r3c3b2aX/44.X2e2d4c3b2aX/43.X3ed4c4b2aX/43.X2e2d3c4b3aX/43.Xe3d3c4b3aX/44.Xd4c4b4aX/44.Xe3c4b4aX/44.Xe5b6aX/45.Xb9aX/46.X8aX/47.3X3a2X/50.3X'],
 lash1f:[-27,-92,'22.2X/11.4X6.XnmX/10.X4nX5.XnkX/9.X6nX4.XnkX/.X6.X4n4mX3.XnkX/XnX4.X4n3m2lkX2.XnkX/X2nX3.X2n4mlklkX.X2nkX/X2nkX2.Xn4m2l3kX.XnmlX/X2nmX2.Xnkl7k2X2nl2kX/.X3mX2.X4lkl3kX2nm2kX/.Xnmln3Xn7kX2nmlkX/2.X3l2n2X6kX2nml2kX/2.Xnk2l3n11XkX/3.X3klm2n3X7G3X/4.X3kl2X13GX/5.2XkX8Gl6FxX/7.X3Gl2GlG4F4zxX/6.X6G6F4zyxX/5.X3G5F7zyXyxX/5.X2G2Fz3F4zXz3y2xX/6.X2F4zX2zy2z3X3xX/6.XGzXzyXzG2yx3y3xXk/6.XG2z2XyzGy3xyl3xX/7.XF3y2xyGy4xlxX3.m/7.XGzyxlxyGy2xX3x2X2.k/8.Xy2xlxX3xXgXlXfX/8.mX2xl2XG2xX2fXfX2.m/8.kXFxXhgXxX5fX3.k/10.2X3gfX5fX5.m/9.m2.X8fX6.k/9.k3.X3t3fX/14.Xgf3X/9.m6.X11.m/9.k18.k'],
 lash2:[-43,-92,'35.2X/34.XnmX/24.5X5.XnkX/23.X5nX4.XnkX/22.X7nX3.XnlX/14.2X5.X4n3mlkX2.XnlkX/13.XnmX3.X3n4m2lkX2.XnlkX/13.X2nX3.X2n4m2l3kX.XnlkX/13.X3nX2.Xnmkml5kX.X2n2kX/14.XnmkX2.X2l3kl3k2X2nlkX/14.Xn2mX2.Xnk2l5kX2nm2kX/15.Xm2l4X7kf2nmlkX/15.Xn2l3n3X3k2fn3f2kX/16.X2kl5n6f3Gf3X/17.X3k2mn2f11GFX/18.X3k2f7Gl3FGFxX/19.2Xf6Gl3G2F2zFxX/20.X4Gl2G5F4zyX/19.X3G2FG3F2zF3zyXyxX/19.X2G2Fz3F4zXz3y2xX/19.XG2F3zF3zy2z3X3xf/20.XF3zyzXGzyx3y3xXk/20.XGz4XzG2y2xyl3xX2.m/21.Xz3y2xyGy4xlxfX2.k/21.XG2yxlxyGy2xf3xfX/22.fy2xlxf4x2fl2fX.m/23.X3x2fG2x5fX3.k/22.mXFxl2hfx6fX/23.k2X4g6fX5.m/25.Xi9fX4.Xk/23.m2.2Xf2t5f5XmX/23.k4.tXg3f2gX4n2m2X/29.2Xfi2g3f2nm2kjiX/24.m3.Xnfjhg4fm2lkfif3X/24.k2.X3nfg4f3l2kfg2f2j3X/26.X3f2m4f2l4k4f5j2X/26.X3jf2l2ful4kfqp2fh2i4j3X/25.X2j2i2f7k2f2qp2f3gh6jX/24.X2ji2h2f6kf4qpo5fg5ifX/23.X2ji2h9f2q4po2X5fi3hfX/23.Xji2h4f6q3p4oX.4Xfh4fX/22.X2j2h4f4q4p6oX5.2X4nX/21.X2jih3fX7p7ofX6.X3nmkX/21.Xjihg2f2Xq12o2fX5.X2n2mlkX/20.X2j2h2fX2.X10o4fX5.X2nm2lkX/20.Xjih2fX3.Xp7o2f2g2fX5.Xn2m2lkX/15.5X2jhg2fX4.2X6f4g2fX5.Xnm2l2kX/12.3X4nfjig2fX6.Xj9g2fX5.Xnm2l2kX/11.X5n2mkfg2fX8.Xh5g5fX6.X2l3kX/10.X5n3lk3fX9.Xjg9f2X5.Xnk2fkX/7.3X3nm3l3k2fX11.Xg10fnX5.Xf2jX/.6X3jfm3l4k3X12.Xj9f3nX4.X2jifX/X5jif2i2fl5kX14.Xn7f3n4mX2.X2ji2fX/Xnfh4fhg2f4k2X15.X2n2f3n6m2lkX.Xj2f2jX/.3X2j5f5X17.X2n8m5lkX2.Xjfj2iX/.X2jifjfjiX21.X2n5m7l3kX2.Xfjf2ghX/.Xi2f2jfjfX21.X2n2m6l7kf2Xjfji4fX/2.n2Xj2fjgX21.Xn2m2l12kfefjfXhf3X/4.XifXj2fX21.X3l12kfdefifXjfX2.n/4.XiX.XfX23.X10k4f2c2d2fXi2fX/5.n3.Xn23.Xm4k5fr6cdn2d3X/35.6Xab2r9cdcaXn/41.Xab12cbX/42.Xa3c3r6cbaX/43.Xa10c2baX/44.Xa9c2baX/45.X9c2b2aX/46.X8c2b2aX/46.Xe3r4c2b2aX/46.Xe7c2b2aX/45.X3e6c2b2aX/45.X3ed5c2b2aX/45.X3ed5c2b2aX/45.X2e3r3c3b2aX/45.X2e2d4c3b2aX/44.X3ed4c4b2aX/44.X2e2d3c4b3aX/44.Xe3d3c4b3aX/45.Xd4c4b4aX/45.Xe3c4b4aX/45.Xe5b6aX/46.Xb9aX/47.X8aX/48.3X3a2X/51.3X'],
 lash2f:[-30,-92,'22.2X/21.XnmX/11.5X5.XnkX/10.X5nX4.XnkX/9.X7nX3.XnlX/.2X5.X4n3mlkX2.XnlkX/XnmX3.X3n4m2lkX2.XnlkX/X2nX3.X2n4m2l3kX.XnlkX/X3nX2.Xnmkml5kX.X2n2kX/.XnmkX2.X2l3kl3k2X2nlkX/.Xn2mX2.Xnk2l5kX2nm2kX/2.Xm2l4X7kX2nmlkX/2.Xn2l3n3X3k2Xn3X2kX/3.X2kl5n6X3G4X/4.X3k2mn2X11GFX/5.X3k2X7Gl3FGFxX/6.3X6Gl3G2F2zFxX/7.X4Gl2G5F4zyX/6.X3G2FG3F2zF3zyXyxX/6.X2G2Fz3F4zXz3y2xX/6.XG2F3zF3zy2z3X3xX/7.XF3zyzXGzyx3y3xXk/7.XGz4XzG2y2xyl3xX2.m/8.Xz3y2xyGy4xlx2X2.k/8.XG2yxlxyGy2xX3x2X/9.Xy2xlxX4x2XlXfX.m/10.X3x2XG2xX2fXfX3.k/9.mXFxl2hXxX5fX/10.k2X4gX5fX5.m/12.Xi8fX6.k/10.m2.2Xf2t3fX/10.k4.tXgf2X8.m/17.2X10.k/11.m/11.k'],
 lash3:[-42,-91,'32.X/31.XnX/21.4X6.XnkX/20.X4n2X3.X2nkX/19.X6nmX2.XnmkX/18.X4n4mX2.XnmkX/11.X5.X4n3m2lkX.XnlkX/10.XnX4.X2n4mlklkX.XnlkX/10.X2nX3.Xn4ml4kX.Xnl2kX/10.X3nX2.Xnk2l6k2X2nlkX/11.X2mkX.Xn2lklkl3kX2nl2kX/11.Xn2m2X.Xl7kX2nm2kX/12.X3ln3X6kf2nmlkX/12.Xnkl4n12f3X/13.X3km4n2f10GFX/14.X3k2l2f11GFxX/15.2X2kf8Gl5FzX/17.2X3Gl2Gl5F3zyxX/17.X6G3F2zF3zXyxX/16.X3G6F6z3yxf/16.X2G2Fz3F4z4Xy2xf/17.X2F4zX2z5y4xX/17.XGzXzyXzG2y3xyl2xX2.m/18.X2zyX3yGy4xl2xX2.k/18.XG3ylxyGy6xfX/19.fzyxl2xG3x3flfX2.m/19.fG4xf4x5fX2.k/20.X3xlhf2x5fX/20.kXxf3g7fX5.m/22.2X10fX3.X.k/21.m2.X3ft5f4Xn2X/21.k3.X2t4fg2f4nkm2X/27.gXfh2g2f2n2m2k2iX/21.m4.2Xfj2g4f3lkfh2f3X/22.k2.X3nfg4f2l3kfg2f3j3X/25.Xf2nm4f2l3k5fi5j2X/24.X2j2f2l2ful3kf2qp2fghi5j2X/23.X2j3if7kf3qp4f2gijij2iX/23.Xji2h2f6kf3q2po6f2ih2iX/22.X2jih9fq4p2o4X2fhi4fX/21.X2jihg3f6q2p5oX3.3Xf3nfX/21.Xji2h3f5q3p6oX5.X4nkX/20.X2j2h4f6p7ofX5.X2n2mlX/20.Xjih3fXq11o3fX5.Xn2m2lkX/19.X2j2h2fX.X10ofg2fX5.Xn2m2lkX/19.Xjih2fX2.Xp7o2f2g2fX5.Xnm2l2kX/18.X2jhg2fX3.2X6f4g2fX5.Xnml3kX/17.2Xjih2fX6.X8g3fX5.Xn2l3kX/14.3Xf2jhgfX7.Xj4g6f2X4.Xnl4kX/12.2X4nfig2fX8.X11fnX4.Xk3fX/10.2X4n2mk3fX9.Xj9f3n2X3.X3jX/9.X5n3lk2fX11.X8fn5mX.X2j2ifX/8.X4n3l3k2X11.Xn5fn6mlkX.Xjfh2fX/.4X.3X2n3l4kX13.X3n8m3lkX.Xfjf2jX/Xn3jX3jf2l5kX13.X2n7m4l3k3Xj2fjhiX/Xih4f2i2f4k2X14.X2n3m5l7kfXjfj2fgfX/.2X2j3fg2f2k2X16.Xn2m3l11k2fjfjhfXfX/X3jfjfj2f3X18.Xnm2l11k2fdfifXhf2X.n/Xn2fjf2jfX22.X3l8k3f2c2d3fjfX/.2Xji2fifX23.X6k4fr6cn2d2fX/2.Xif2XjfX24.X2k2Xfab2r9cdcfX/2.XiX.XjfX25.2X2.X2ab12cbn/3.n3.XfX30.X2a3c3r6cbaX/8.n32.2Xa10c2baX/43.Xa9c2baX/44.X9c2b2aX/45.X8c2b2aX/45.Xe3r4c2b2aX/45.Xe7c2b2aX/45.X2e6c2b2aX/44.X3ed5c2b2aX/44.X3ed5c2b2aX/44.X2e3r3c3b2aX/44.X2e2d4c3b2aX/43.X3e2d3c4b2aX/43.X2e2d3c4b3aX/43.Xe3d3c4b3aX/44.Xd4c4b4aX/44.Xe3c4b4aX/44.Xe5b6aX/45.Xb9aX/46.X8aX/47.3X3a2X/50.3X'],
 lash3f:[-32,-91,'22.X/21.XnX/11.4X6.XnkX/10.X4n2X3.X2nkX/9.X6nmX2.XnmkX/8.X4n4mX2.XnmkX/.X5.X4n3m2lkX.XnlkX/XnX4.X2n4mlklkX.XnlkX/X2nX3.Xn4ml4kX.Xnl2kX/X3nX2.Xnk2l6k2X2nlkX/.X2mkX.Xn2lklkl3kX2nl2kX/.Xn2m2X.Xl7kX2nm2kX/2.X3ln3X6kX2nmlkX/2.Xnkl4n15X/3.X3km4n2X10GFX/4.X3k2l2X11GFxX/5.2X2kX8Gl5FzX/7.2X3Gl2Gl5F3zyxX/7.X6G3F2zF3zXyxX/6.X3G6F6z3yxX/6.X2G2Fz3F4z4Xy2xX/7.X2F4zX2z5y4xX/7.XGzXzyXzG2y3xyl2xX2.m/8.X2zyX3yGy4xl2xX2.k/8.XG3ylxyGy6x2X/9.Xzyxl2xG3x3Xl2X2.m/9.XG4xX4xX2fXfX2.k/10.X3xlhX2xX4fX/10.kXxX3g2X5fX5.m/12.2X9fX6.k/11.m2.X3ft3fX/11.k3.X2t2f2X8.m/17.g2X10.k/11.m/12.k'],
 hide0:[-14,-94,'12.2X/11.XnmX6.4X/11.XnkX5.X4nX/11.XnkX4.X6nX/11.XnkX3.X4n4mX6.X/11.X2nX2.X4n2m3lkX4.XmX/11.X2nkX.Xnk4m3lkX3.XnmX/11.X2nmX.Xnmk2m2l3kX2.X2nkX/11.X2n2m2Xnml7kX2.Xn2kX/11.X2n2mnXn3lkl3kX2.X2nkX/12.X3mlnXl7k3X2n2kX/12.Xnm3lnf6k2X3nlkX/13.Xk11f3nml2kX/13.2X7G3fn2m2l2kX/12.X12G2fl3kX/11.X6Gl8Gfk2X/11.X5G4Fl2FlFGF2X/11.X3G2f7F3z2FGX/11.X2GXjn2f9zyzxX/11.XGf2j2fjf6z3y2xX/11.X2fj3fifn2zX4y2xX/11.2f2j5f4y2XxX2xX/7.3X.Xj4f2jfx4yxX2xX/6.X3nX2jhfjfh3fx2yl4xf/5.X3nmkfhf2ji3fnxyxl3xXk/4.X3n2lk2X2fhg2f3xf4xX/3.X3n2l2kf.X5fx3fGlxX/3.X2nml3kX.Xji2fn5fxfX3.k/2.X2nm2l2kX3.Xh2g7fX/2.Xnm2l2kXm3.X3t6fX3.m/.Xfn2l3kXk4.Xg6fX4.k/.Xfnl3kX4.4X5fX/X2jf2k2f5X3nfji2gf2X5.m/Xj2i2f2h4j2f2nfjhg3fn3X.k/Xjghg4hj4ifmfjg4fnmnmX/.X4f4gi2h2f2m5f2ml2km/2.2X6f2g3f3l3f4lkfkX/4.3X8f4ku6kfgfX/7.2X7f10k3fX/9.2X2f3q2f4k8fX/10.X2q2p3q4f4qp2fjX/10.X2q7p3q3pof3iX/10.Xq12p3of3ijX/11.X3o5p6of5hfX/11.Xf13oXf5hX/11.Xj2f11o2Xf3hghX/11.Xj2i2f5o3fX2.Xf4gfX/11.Xji3h7fX4.X3gfgX/11.Xji2h4g4fX5.Xg4fX/11.Xj2h5g3fX6.X5fX/11.Xjgfg7fX5.X3n2fX/10.Xn10fX5.X3nmkX/8.2X3n9fX4.X3n2lkX/7.X8n6fnX3.X2n2l2kX/7.X3nmn10mkX.X2nml3kX/7.Xn12m3l2X3n2l2kX/7.Xnm13l2kXnm2l2kX/8.X4lk7l4kX3f3kX/8.Xn9k2l3k2X3jfkX/9.X14kX2j2ifX/10.3X3f7k7fX/12.X2ed5f2kfj2f2jfX/13.Xed3r2c2fjfjfjifX/13.Xed6cfifjfjhfX/14.Xd6cfifj2fgfX/14.Xe2c3rcn2fj2fXfX/15.Xd7cfi2f2Xn/15.Xe8cfn2aX/16.Xd8cb2aX/16.Xe8cb2aX/16.Xed3r4cb2aX/16.X2e7c2baX/16.X2ed6c2baX/16.X2ed6c2baX/16.X2ed6c2b2aX/16.X2e3r3c3b2aX/16.X2ed5c3b2aX/15.X3ed4c4b2aX/15.X2e2d3c4b3aX/15.Xe3d2c5b3aX/16.Xd4c4b4aX/16.Xe3c4b4aX/16.Xe5b6aX/17.Xb9aX/18.X8aX/19.3X3a2X/22.3X'],
 hide0f:[-14,-94,'12.2X/11.XnmX6.4X/11.XnkX5.X4nX/11.XnkX4.X6nX/11.XnkX3.X4n4mX6.X/11.X2nX2.X4n2m3lkX4.XmX/11.X2nkX.Xnk4m3lkX3.XnmX/11.X2nmX.Xnmk2m2l3kX2.X2nkX/11.X2n2m2Xnml7kX2.Xn2kX/11.X2n2mnXn3lkl3kX2.X2nkX/12.X3mlnXl7k3X2n2kX/12.Xnm3lnX6k2X3nlkX/13.Xk11X3nml2kX/13.2X7G3Xn2m2l2kX/12.X12G2Xl3kX/11.X6Gl8GXk2X/11.X5G4Fl2FlFGF2X/11.X3G2f7F3z2FGX/11.X2GXjn2f9zyzxX/11.XGf2j2fjf6z3y2xX/11.X2fj3fifn2zX4y2xX/11.Xf2j5f4y2XxX2xX/7.3X.Xj4f2jfx4yxX2xX/6.X3nX2jhfjfh3fx2yl4xX/5.X3nmkfhf2ji3fnxyxl3xXk/4.X3n2lk2X2fhg2f3xX4xX/3.X3n2l2kf.X5fx3XGlxX/3.X2nml3kX.XjifXnX3fXx2X3.k/2.X2nm2l2kX3.Xh2gX5f2X/2.Xnm2l2kXm3.X3t6fX3.m/.Xfn2l3kXk4.Xg5f2X4.k/.Xfnl3kX7.6X/X2jf2k2f4X17.m/Xj2i2f2h4j2X14.k/Xjghg4hj4iX/.X4f4gi2hfX12.m/2.2X6f2g2fX12.k/4.3X7fX/7.2X4fX/9.4X'],
 hide1:[-13,-95,'13.X/12.XnX/12.XnkX5.5X/12.XnkX4.X5nX/12.XnkX3.X7nX/12.XnkX2.X4n5mX5.2X/11.X2nkX2.X3n3m3lkX3.XnmX/11.X3nX.X2nk3m4lkX3.XnkX/11.X3nm2X2nm3kl4kX2.XnmkX/12.Xn2mn2X2m3l5kX.X2nkX/12.Xn3mnXn2l2kl3kX2.XnlkX/13.Xm3lnX7k4X2n2kX/13.Xn3lmnf5k2X4nlkX/14.X11f3nm2l2kX/13.X10G2f2m2l3kX/12.X13G2f3k2X/12.X5Gl2Gl2GF3Gf2X/11.X4Gf7Flz3FX/11.X3Gfin6F5zFX/11.XGFXji3f6zyzy2xX/11.XG2fjfXjin5z3y2xX/11.X2fji2fi2f2zX3y3xX/7.3X.Xjfi5f4y4X2xX/6.X3nXfji3f2jif4y4xX/5.X3nmkfjhf2j3fnx2yxl3xXm/4.X3n2lkXigfjih2f2xyxl3xXk/4.X2nml2kf2X2fg3fx2f4xX/3.X2nm2l2kf.Xfi3fxfgfGlxX3.m/2.X3n2l2kX3.Xih2fn4fxfX3.k/2.X2n2l3kf3.X2tg7fX/2.Xn2l3kXk4.Xgt6fX3.m/.Xfnl3kX4.4X6fX4.k/X2jf3k6X3nX5fX/Xj2i3fh3j2f3nfji2gf4X3.m/Xjg5h2j2ijfmnfjhg3f3nX.k/.X3f4g2ihi2fmfjg4fnmlkX/2.2X6f2g3f2l5f3l2kmX/4.2X9f2kl3f3l2kfkiX/6.3X6f11k3fX/9.2X2f2q2f8kfg2fX/10.X6q2fk10fX/10.X2q5pqf4q3p2fjX/10.X2q12p2of3iX/10.Xqo10p3of4ifX/11.X3o2p9ofi4hX/11.X2f12oXf4hgX/11.Xjif10oX.X4hgfX/11.Xj2i2f2o5fX3.Xh3gfX/11.Xji3h2fg4fX3.Xj3g2fX/11.Xji2h4g3fX5.X2g3fX/11.Xjh5g4fX5.X5fX/10.Xfjg8fX5.X4n2fX/8.2Xnfi9fX4.X3n2mkX/7.X4n10fX4.X2n3lkX/6.X6n2m2n4fnkX2.X2nml3kX/6.X2n2mn10mkX.X3n2l2kX/7.X6m2l4m3lX.X2n2l2kX/7.Xn14lk2Xn2l3kX/7.Xn2l2k8l3k2Xfl3kX/7.Xml8k2l4kX2j2fkX/8.2X13kX2j3iX/10.2X3f8k6fX/12.Xed5f2k2fjf2jfX/12.Xed3r2c2f2j2fjifX/12.Xed6cfifjfjhfX/13.Xe6cfifj2fgfX/13.Xedc3rcn2fj2fXfX/14.Xd7cfi2f2Xn/14.Xe8cfn2aX/15.Xd8cb2aX/15.Xe8cb2aX/15.Xed3r4cb2aX/15.X2e7c2baX/15.X2ed6c2baX/15.X2ed6c2baX/15.X2ed6c2b2aX/15.X2e3r3c3b2aX/15.X2ed5c3b2aX/14.X3ed4c4b2aX/14.X2e2d3c4b3aX/14.Xe3d2c5b3aX/15.Xd4c4b4aX/15.Xe3c4b4aX/15.Xe5b6aX/16.Xb9aX/17.X8aX/18.3X3a2X/21.3X'],
 hide1f:[-13,-95,'13.X/12.XnX/12.XnkX5.5X/12.XnkX4.X5nX/12.XnkX3.X7nX/12.XnkX2.X4n5mX5.2X/11.X2nkX2.X3n3m3lkX3.XnmX/11.X3nX.X2nk3m4lkX3.XnkX/11.X3nm2X2nm3kl4kX2.XnmkX/12.Xn2mn2X2m3l5kX.X2nkX/12.Xn3mnXn2l2kl3kX2.XnlkX/13.Xm3lnX7k4X2n2kX/13.Xn3lmnX5k2X4nlkX/14.12X3nm2l2kX/13.X10G2X2m2l3kX/12.X13G2X3k2X/12.X5Gl2Gl2GF3G3X/11.X4Gf7Flz3FX/11.X3Gfin6F5zFX/11.XGFXji3f6zyzy2xX/11.XG2fjfXjin5z3y2xX/11.X2fji2fi2f2zX3y3xX/7.3X.Xjfi5f4y4X2xX/6.X3nXfji3f2jif4y4xX/5.X3nmkfjhf2j3fnx2yxl3xXm/4.X3n2lkXigfjih2f2xyxl3xXk/4.X2nml2kf2X2fg3fx2X4xX/3.X2nm2l2kf.Xfi3fxXgXGlxX3.m/2.X3n2l2kX3.XihfXn3fXx2X3.k/2.X2n2l3kf3.X2tg6f2X/2.Xn2l3kXk4.Xgt6fX3.m/.Xfnl3kX7.X5f2X4.k/X2jf3k4X6.5X/Xj2i3fh3j2X16.m/Xjg5h2j2ijX14.k/.X3f4g2ihifX/2.2X6f2g2fX12.m/4.2X8fX12.k/6.3X4fX/9.4X'],
 hide2:[-14,-95,'12.2X/11.XnmX6.4X/11.XnkX5.X4n2X/11.XnkX4.X7nX/11.XnlX3.X4n4mkX5.X/11.X2nkX.X4n3m2lkX4.XmX/11.X2nkX.X2nk3m3lkX3.XnmX/11.X2nmX.Xnmk2m2l3kX3.XnkX/11.X2n2m2Xnml7kX2.XnmkX/11.X2n2mn2X3lkl4kX.X2nkX/12.X3mlnXn7k4XnlkX/13.Xm3lnf6k2X4n2kX/13.Xn11f3nml2kX/13.2X8G2fn2m2l2kX/12.X12G2fl3kX/11.X6Gl8G2f2X/11.X5G4Fl2FlFGFGX/11.XGFG2f7F3z3FX/11.XGFXjn2f9z2yxX/11.XGFfj2fjf6z3y2xX/11.XGfji2fifn2zX4y2xX/11.X2fj5f4y2XxX2xX/7.3X.Xjfi2f2jf5yxX2xX/6.X3nXfjifjfh3fx2yl4xXm/5.X3nmkfjf2ji3fnxyxl3xXk/4.X3n2lk2X2fhghf3xf4xX/4.X2n2l2kf.X9fGlxX/3.X2nml3kf.Xji3fn4fxfX3.m/2.X3n2l2kX3.Xh2g8fX3.k/2.X2n2l2kXm4.3t6f2X2.m/2.Xn2l3kXk4.Xg6fX4.k/.Xfml3kX4.4X6fX/X2j2f2kf5X3nfji2gf2X5.m/Xj3i2fh5jf2nfjhg3fn3X2.k/Xjghghg2hj3i2fmfjg4fnmnmX/.X4f4gi2hgf2m5f2m2lkm/2.2X6f2g4f2l3f4l3k2X/4.3X8f4ku6kfgfiX/7.3X6f10k3fX/10.X2f3q2f5k7fX/10.X3qp3q5fqpqp2fjfX/10.X2q7p3q3po2f2iX/10.Xq12p3of4iX/11.X2o7p5oX5hfX/11.Xf13oXj5hX/11.Xj2f11o2Xf3h2gX/11.Xj2if7o2fX2.Xf4gfX/12.Xi2h8fX4.X3g2fX/12.Xj3h4g3fX5.X2g3fX/12.Xjh5g4fX5.X5fX/11.2Xjhgf3g3fX5.X3n2fX/10.Xnfjg8fX4.X3nmkfX/9.X3n9fX4.X3n2lkX/8.X5n9fX3.X2nml2kX/7.X5n3m3n3fnkX.X2nm2l2kX/7.X2n11mlmkX.X2nml2kX/7.Xn5m3l3m4lX.Xnm2l2kX/8.Xm12l3kX2n2l2kX/8.Xn2l2k7l4k2X2f3kX/8.Xn9k2l3k2X3jfkX/9.X14kX2j2ifX/10.3X3f7k7fX/12.X2ed5f2kfj2f2jfX/13.Xed3r2c2fjfjfjifX/13.Xed6cfifjfjhfX/14.Xd6cfifj2fgfX/14.Xe2c3rcn2fj2fXfX/15.Xd7cfi2f2Xn/15.Xe8cfn2aX/16.Xd8cb2aX/16.Xe8cb2aX/16.Xed3r4cb2aX/16.X2e7c2baX/16.X2ed6c2baX/16.X2ed6c2baX/16.X2ed6c2b2aX/16.X2e3r3c3b2aX/16.X2ed5c3b2aX/15.X3ed4c4b2aX/15.X2e2d3c4b3aX/15.Xe3d2c5b3aX/16.Xd4c4b4aX/16.Xe3c4b4aX/16.Xe5b6aX/17.Xb9aX/18.X8aX/19.3X3a2X/22.3X'],
 hide2f:[-14,-95,'12.2X/11.XnmX6.4X/11.XnkX5.X4n2X/11.XnkX4.X7nX/11.XnlX3.X4n4mkX5.X/11.X2nkX.X4n3m2lkX4.XmX/11.X2nkX.X2nk3m3lkX3.XnmX/11.X2nmX.Xnmk2m2l3kX3.XnkX/11.X2n2m2Xnml7kX2.XnmkX/11.X2n2mn2X3lkl4kX.X2nkX/12.X3mlnXn7k4XnlkX/13.Xm3lnX6k2X4n2kX/13.Xn11X3nml2kX/13.2X8G2Xn2m2l2kX/12.X12G2Xl3kX/11.X6Gl8G4X/11.X5G4Fl2FlFGFGX/11.XGFG2f7F3z3FX/11.XGFXjn2f9z2yxX/11.XGFfj2fjf6z3y2xX/11.XGfji2fifn2zX4y2xX/11.X2fj5f4y2XxX2xX/7.3X.Xjfi2f2jf5yxX2xX/6.X3nXfjifjfh3fx2yl4xXm/5.X3nmkfjf2ji3fnxyxl3xXk/4.X3n2lk2X2fhghf3xX4xX/4.X2n2l2kf.X6f3XGlxX/3.X2nml3kf.XjifXfn3fXx2X3.m/2.X3n2l2kX3.Xh2gX5fXfX3.k/2.X2n2l2kXm4.3t6f2X2.m/2.Xn2l3kXk4.Xg5f2X4.k/.Xfml3kX7.6X/X2j2f2kf5X16.m/Xj3i2fh5jX15.k/Xjghghg2hj3ifX/.X4f4gi2hgX12.m/2.2X6f2g3fX11.k/4.3X7fX/7.3X3fX/10.3X'],
 hide3:[-15,-94,'11.2X9.X/10.XnmX5.3Xn2X/10.XnkX4.X6nX/10.XnlX3.X5nm2nX6.X/10.X2nkX2.X4n2m2lkX4.XnX/10.X2nkX.X3n4m2lkX3.XnmkX/10.X2nmX.X2nk2m3l3kX2.XnkX/10.X2n2m2Xn2m7kX2.X2nkX/10.X2n2mn2X5l4kX2.Xn2kX/11.X3mlnXnkl6k3X2nkX/12.Xm3lnX7k2X3nlkX/12.Xn3lmn2f3k2X3nml2kX/13.X10f3nm2l2kX/12.2X10G2fml3kX/11.X14G2fk2X/11.X5Gl2Gl2G2F3GX/11.X3Gf7FlFz3FX/11.X2Gfjn6F4zyzxX/11.XGFXi3f7z2y2xX/11.XGfjiXjifn2zXz3y2xX/11.2f2j2fi2f3z3yxXxX/11.2fj6f3y3X3xX/7.4X2j4f2jif3y5xX/6.X3nXjif3j3fnxyxl3xXm/5.X2n2mkfgfjhi3f4xl2xX.k/4.X3n2lk2X3fg2f2x2f3xX/3.X3n2l2kX.X9fFlfX3.m/3.X2n2l2kf2.Xjihfn7fX3.k/2.X2nml3kX3.Xt2g7fX/2.Xnm2l2kXm4.X2t5f2X3.k/.Xfn2l2kX.k2.3Xg6fX/.Xfml3k2X2.X3nX5fX/X2j2fk2f2j2Xf3nfjh2gf5X2.m/Xj2ihf2h5jfmnfjh4f3nmX.k/Xj6gh5ifmfjg4fnmlkm/.X5fgfghghg2fl5f3l3k2X/2.3X5f2g4fkl2f4l2kfghiX/5.3X7f11kfg2fX/8.3X3fq2f8k5fX/10.X2f4q2fk5fqp4fX/10.X2q4p2qf5qpo2f2iX/10.Xq14pof4iX/10.Xq2o10p3ofi3hjX/11.X4op10of5hfX/12.Xf12o2Xf4hgX/12.Xj2f10oX.Xfh4gX/12.Xj2i2fo6fX3.X4g2fX/12.Xji2hgf2g3fX5.X2g3fX/12.Xji2h4g3fX5.X5fX/12.Xjh5g4fX4.X4n2fX/11.Xfjg8fX5.X2n2mkX/10.Xnfi9fX4.X2nm2lkX/9.X3n10fX4.X2n2l2kX/8.X5nm3n4f2nX2.X2nml2kX/8.X4n10mlkX.X2n2l2kX/8.Xn5ml5m3lk2X2n2l2kX/8.Xnmlm11l2kXnml3kX/8.Xn12l3k3X2f2kX/9.Xl9k2l3kX4jfX/9.Xm14kXf2ihfX/10.4Xf9k2fj4fX/13.Xe7f2kfj2f2jX/14.Xed3r2c2fjfjfjifX/14.Xed5cfjifjfjgfX/14.Xed6c3fjfX2fX/15.Xe2c3rcn2fj2f2Xn/16.Xd7cfi2fX/16.Xe8cfn2aX/17.X9cb2aX/17.Xe8cb2aX/17.Xed3r4cb2aX/17.X2e7c2baX/17.X2ed6c2baX/17.X2ed6c2baX/17.X2ed6c2b2aX/17.X2e3r3c3b2aX/17.X2ed5c3b2aX/16.X3ed4c4b2aX/16.X2e2d3c4b3aX/16.Xe3d2c5b3aX/17.Xd4c4b4aX/17.Xe3c4b4aX/17.Xe5b6aX/18.Xb9aX/19.X8aX/20.3X3a2X/23.3X'],
 hide3f:[-15,-94,'11.2X9.X/10.XnmX5.3Xn2X/10.XnkX4.X6nX/10.XnlX3.X5nm2nX6.X/10.X2nkX2.X4n2m2lkX4.XnX/10.X2nkX.X3n4m2lkX3.XnmkX/10.X2nmX.X2nk2m3l3kX2.XnkX/10.X2n2m2Xn2m7kX2.X2nkX/10.X2n2mn2X5l4kX2.Xn2kX/11.X3mlnXnkl6k3X2nkX/12.Xm3lnX7k2X3nlkX/12.Xn3lmn2X3k2X3nml2kX/13.11X3nm2l2kX/12.2X10G2Xml3kX/11.X14G2Xk2X/11.X5Gl2Gl2G2F3GX/11.X3Gf7FlFz3FX/11.X2Gfjn6F4zyzxX/11.XGFXi3f7z2y2xX/11.XGfjiXjifn2zXz3y2xX/11.Xf2j2fi2f3z3yxXxX/11.Xfj6f3y3X3xX/7.4X2j4f2jif3y5xX/6.X3nXjif3j3fnxyxl3xXm/5.X2n2mkfgfjhi3f4xl2xX.k/4.X3n2lk2X3fg2f2x2X3xX/3.X3n2l2kX.X5f2XfXFl2X3.m/3.X2n2l2kf2.Xjihfn4f2XfX3.k/2.X2nml3kX3.Xt2g7fX/2.Xnm2l2kXm4.X2t5f2X3.k/.Xfn2l2kX.k5.g4f2X/.Xfml3k2X7.4X/X2j2fk2f2j3X16.m/Xj2ihf2h5jX15.k/Xj6gh5iX12.m/.X5fgfghghgfX11.k/2.3X5f2g3fX/5.3X6fX/8.3X2fX/11.2X'],
 slump0:[-51,-80,'18.2X/17.XnmX/17.X2nX/17.Xn2mX/18.XmlkX/10.5X3.Xn2lX/9.X5nX2.Xnl2kX/8.X7nX2.Xm2kX/7.X4n4mk2X2nlkX/7.X3n3mk2l2X2nlkX/6.X2n4m3l2kXnmlkX/6.X2n3ml5kXn2lkX.X/6.Xn2m2l2kl2kX2nl2f2XGX/7.Xlklkl4kfn2f5GxX/.2X5.X7k3f7GFX/X2n2X4.X5k2f5G5FyX/Xml2n2X2.4X3f4Gl4F2zyxf/.2Xl3n2X5nf6GF3zXzyxXk/3.Xkl2m2n3mf3GlG3F3zX2yxX2.m/4.X2k5lf3G6FXy2X2yxX2.k/5.X6kf2Gl2F5z2yxl2xX/6.6X4GF6zy2xl2xfX2.m/11.X2G3F2zy2z2y5xfX3.k/11.XG3F2zyXG3y2x2fl2fX4.k/11.XGF4zX2xG2y2xfg2fX4.2X.2X/12.XyzXz2X3xG3x4fX3.XnmX2j2X/13.Xx4yl2xf3x5fX.X3nkji2fX/14.X5xlfgfx6f2X3nlkfih2fX/15.f5xl8fhgf2n2lkfj3fX/16.f2X2x9f2g2fml3kfq3fX/17.m.3X3f2t2f2g3f2l2kf3q2fX/18.k3.2XtXgX6fl2kf3qpofX/26.Xn5f2l2kf2q2pofX/19.mk4.X3n3flu2kf2q2p3ofX/25.Xnf3l5kfq2p4ofX/21.m3.Xfj2f4k2f2qp4o2fX/22.k.Xf2jijfk2f2q3p3ofgfX/24.X2ji2h2f2q3p5of2gfX/24.Xj2ih3f3p6of3gfX/24.Xjihg2f2p8of2g3f3X/23.X2jig3fp7o2f2g5f2n3X/23.Xj2ig2fX6o2f3g6f4nmX/23.XjihgfX.X2o3f4g6fn3m2n3X/23.Xjig2fX2.4Xf3g6fn3m4lfe4X/22.X2jig2fX6.X8f3m5l2kf4e2X/22.XjihgfX8.X6f3m3l5kf6eX/22.Xjih2fX9.X4f3m3l5kf3d5eX/22.Xjig2fX9.X3f3m2l6kf9deX/21.X2jhgfX10.X2n2m3l5k2f6c4dcdX/21.X5fX10.Xn2m3l5kfbr12caX/21.X4nfX10.Xn4l5kf2r4cr7c2bX/20.X3n2mkX10.Xnlkl5kf4a2cr8c2baX/20.X2nm2lkX10.Xf6k2X6a9c2b2aX/20.Xn2ml2kX10.Xj3f2kX2.4X2a9c2b2aX/19.X2nm2lkX10.Xjfjfi2fX6.3X8c2b2aX/19.X2nm2lkX10.Xifj2fXfn8.Xe2c2r3c2b2aX/19.Xnm2l2kX10.XiXjfX.X9.Xecr5c2b2aX/19.Xn2l3kX11.n.XfX11.X2e6c2b2aX/20.X3fkX15.n12.X2ed5c2b2aX/19.X3jiX28.X3ed5c2b2aX/18.Xjf2ihX28.X3ed5c2b2aX/18.Xfj4fX27.X2e3r3c3b2aX/18.Xj2f2jX28.X2e2d4c3b2aX/18.XfjfjifX26.X3e2d3c4b2aX/17.Xjfjif2gX26.X2e2d3c4b3aX/17.XifXhfX2fX25.Xe3d3c4b3aX/18.n2Xjf2Xn27.Xd4c4b4aX/20.XifX29.Xe3c4b4aX/21.2X30.Xe5b6aX/22.n31.Xb9aX/55.X8aX/56.3X3a2X/59.3X'],
 slump0f:[-51,-80,'18.2X/17.XnmX/17.X2nX/17.Xn2mX/18.XmlkX/10.5X3.Xn2lX/9.X5nX2.Xnl2kX/8.X7nX2.Xm2kX/7.X4n4mk2X2nlkX/7.X3n3mk2l2X2nlkX/6.X2n4m3l2kXnmlkX/6.X2n3ml5kXn2lkX.X/6.Xn2m2l2kl2kX2nl4XGX/7.Xlklkl4kXn2X5GxX/.2X5.X7k3X7GFX/X2n2X4.X5k2X5G5FyX/Xml2n2X2.7X4Gl4F2zyxX/.2Xl3n2X5nX6GF3zXzyxXk/3.Xkl2m2n3mX3GlG3F3zX2yxX2.m/4.X2k5lX3G6FXy2X2yxX2.k/5.X6kX2Gl2F5z2yxl2xX/6.6X4GF6zy2xl2x2X2.m/11.X2G3F2zy2z2y5x2X3.k/11.XG3F2zyXG3y2x2Xl2fX4.k/11.XGF4zX2xG2y2xXg2fX/12.XyzXz2X3xG3xX3fX/13.Xx4yl2xX3xX3fX6.k/14.X5xlXgXxX4fX/15.X5xl2fX4fX/16.3X2xX7fX/17.m.3X3f2tfX/18.k3.2XtXgX//19.mk//21.m/22.k'],
 slump1:[-50,-82,'18.2X/17.X2nX/17.X2nkX/18.X2mX/18.XnlkX/10.5X3.Xn2lX/9.X5nX3.Xm2kX/8.X7nX2.XnlkX/7.X4n4mkX.XnlkX/7.X3n3mk2l2X2nlkX/6.X2n4m3l2kX2nlkX/6.X2n3ml5kXn2lkX/7.X2m2l2kl2kX2nl2f4X/.2X4.Xnklkl4kfn2f5GFX/X2nX4.X7k3f7GFX/X3n2X3.X5k2f7G3FxX/.Xlm2n7X3f4Gl4F2zyX/2.Xkl9nf5GF2zFzXzyxf/3.X2kl6mf3GlG2F4zX2yxXk/4.X3k4lf3G5FzXyXz2yxX2.k/5.2X4kf3GlFz2F2z2yX2y2xX/7.5X3G2F5zy3xl2xX/11.XG4Fzy3zy6xfX2.k/10.X2G3F2zXyG2y2x2flxfX4.m/11.XzF4zXx2Gy2xfg3fX5.k/12.Xyz3Xy2xG3xfg3fX3.6X/13.Xx3yl2xf3x5fX2.X2nm3j2X/14.X4xlx2f2x5fX.X3n2kji2fX/15.f5x9fhX3n2lfji2fX/15.k2X2xl8fhg2fnml2k5fX/17.m3X3f2t2fh2g2fm2l2kfqp2fX/17.k3.3XtgXf2g3f2l2kf3q2fX/25.Xn6fl3kf2q2p2fX/18.mk4.X3n4f2l2kf2q2p2ofX/24.X2n2l2fku2kf2q2p3ofX/20.m3.X4f6kfq2p4ofX/21.k.Xf3jif2k3f2qp4o3fX/23.X2j3i3f4q2p4ofgfX/23.Xj2ihg2fq5p4of2gfX/23.Xjihg3f2p7of4gX/22.X2jig3f2p8of3g2fX/22.Xj2ig2fX9of3g3f5X/22.XjihgfX.X4o4f2g7f3nX/22.Xjig2fX2.3Xf5g7f5nX/22.Xjig2fX5.Xf3g7f6mk2X/21.X2jhgfX7.X9f4m4lfe3X/21.Xjih2fX8.X6fn3m5l2kf3e2X/21.Xjih2fX9.X4f4m2l6kf5e2X/21.XjhgfX10.X3f4m2l6kf3d5eX/20.Xj4fX10.X2n3m3l6kf7d2edX/20.Xf3nfX10.Xn3m2l6k2f6c5daX/20.X3nmkX10.Xnm3l6kfbr9cd2cX/19.X3n2lkX10.Xn3l6kf2r4cr8caX/19.X2nml2kX11.Xl6k2f4a2cr8c2bX/19.Xn2ml2kX11.Xf5k3X5a9c3baX/19.Xnm2lkX11.Xj3fk2fX2.3X2a9c2b2aX/18.X2nm2lkX11.Xjfj4fX5.3X8c2b2aX/18.Xnm2l2kX11.Xifjf3Xn7.Xe2c2r3c2b2aX/19.X2f3kX12.nXifX10.Xecr5c2b2aX/19.X2jfkX15.Xn11.X2e6c2b2aX/18.X2j2iX29.X2ed5c2b2aX/18.X2fh2fX27.X3ed5c2b2aX/18.Xj2fjfX27.X3ed5c2b2aX/17.Xj2f2jfX27.X2e3r3c3b2aX/17.Xj2fjihX27.X2e2d4c3b2aX/16.Xjifjf2gfX25.X3e2d3c4b2aX/16.XifXjfX2fX25.X2e2d3c4b3aX/17.n2Xjf3Xn25.Xe3d3c4b3aX/19.XifX29.Xd4c4b4aX/20.Xn30.Xe3c4b4aX/52.Xe5b6aX/53.Xb9aX/54.X8aX/55.3X3a2X/58.3X'],
 slump1f:[-50,-82,'18.2X/17.X2nX/17.X2nkX/18.X2mX/18.XnlkX/10.5X3.Xn2lX/9.X5nX3.Xm2kX/8.X7nX2.XnlkX/7.X4n4mkX.XnlkX/7.X3n3mk2l2X2nlkX/6.X2n4m3l2kX2nlkX/6.X2n3ml5kXn2lkX/7.X2m2l2kl2kX2nl6X/.2X4.Xnklkl4kXn2X5GFX/X2nX4.X7k3X7GFX/X3n2X3.X5k2X7G3FxX/.Xlm2n10X4Gl4F2zyX/2.Xkl9nX5GF2zFzXzyxX/3.X2kl6mX3GlG2F4zX2yxXk/4.X3k4lX3G5FzXyXz2yxX2.k/5.2X4kX3GlFz2F2z2yX2y2xX/7.5X3G2F5zy3xl2xX/11.XG4Fzy3zy6x2X2.k/10.X2G3F2zXyG2y2x2Xlx2X4.m/11.XzF4zXx2Gy2xXg2XfX5.k/12.Xyz3Xy2xG3xXg3fX/13.Xx3yl2xX3xX4fX5.m/14.X4xlx2X2xX3fX7.k/15.X5xXf2X4fX/15.k2X2xl7fX/17.m3X3f2tfX/17.k3.3XtgX//18.mk//20.m/21.k'],
 slump2:[-52,-81,'18.2X/17.X2nX/17.X2nkX/17.Xn2mX/18.XmlkX/10.5X3.Xn2lX/9.X5nX2.Xnl2kX/8.X7nX2.Xm2kX/7.X4n4mk2X2nlkX/7.X3n3mk2l2X2nlkX/6.X2n4m3l2kXn2lkX/6.X2n3ml5kfnl2k3X/7.X2m2l2kl2kXnm3fX2GX/7.Xnklkl4kfnf6GFX/.3X4.X7k3f6G2FxX/X3n2X3.X5k2f4G5FzyX/.Xl3n7X3f4Gl4F2zyxf/2.Xlm9nf6GF3zXzyxXk/3.Xk2l6mf3GlG3F3zX2yxX2.m/4.X3k4lf3G6FXy2X2yxX2.k/5.X6kf2Gl2F5zy2xl2xX/6.6X4GF6zy2xl2xfX2.m/11.X2G3F2zXG3y4xl2fX.k2.m/11.XG3F2z2yx3y2x5fX4.k/11.XGF4zX2xGxy2xfg2fX4.6X/12.XyzXzXy3xG3x4fX3.Xn2m2jiX/13.Xx4yl2xf3x5f3X2nmkji2fX/14.X5xlfg10f3nlkfjh2fX/15.f5xl8fhgf2n2lkfi3fX/16.3X2x5ft2fh2g2fml2k2fq3fX/17.m.3X3ft2f3g3f2l2kf3q2fX/18.k3.2XtXgX6fl2kf3qpofX/19.m5.X2n5f2l2kf2q2po2fX/20.k3.X4n3flu2kf2q2p3ofX/25.Xl2fl6kfq2p4ofX/21.mk.Xjf2jf4k2f2qp4o2fX/24.Xf2ji5f3q2p4ofgfX/24.X2jihgf3q4p4of2gfX/24.Xj2ih3f3p6of4gX/23.X2jihg2f2p8of3g2f2X/23.Xj2ig3f9of3g3fXn3X/23.Xjihg2fX6o3f3g6f3n2X/23.Xjig2fX.2X2o2f5g6f5nmX/23.Xjig2fX3.3X2f3g6fn5mn3X/22.X2jhgfX7.X9fn4m4lfe4X/22.Xjih2fX8.X7fn3m5l2kf4e2X/22.Xjih2fX9.2X4fn3m2l6kf6eX/22.XjigfX11.X3f4m2l6kf3d5eX/21.X2jhgfX11.X2n4m2l6kf9deX/21.X5fX11.Xn3m3l5k2f6c4dcdX/21.X4nfX11.Xn2m2l6kfbr12caX/20.X4nmkX11.Xn3l6kf2r4cr7c2bX/20.X2nm2lkX11.Xml7kf4a2cr8c2baX/20.Xn2ml2kX11.X2f5k2X6a9c2b2aX/20.Xnm2l2kX11.Xfj2f2kX2.4X2a9c2b2aX/20.Xnm2lkX11.Xjfjfi2fX6.3X8c2b2aX/19.X2nml2kX11.Xifj2fXfn8.Xe2c2r3c2b2aX/20.Xm2l2kX11.XiXjfX.X9.Xecr5c2b2aX/20.X3f2kX12.n.XfX11.X2e6c2b2aX/20.X3jfX16.n12.X2ed5c2b2aX/19.X2j2ifX28.X3ed5c2b2aX/19.X2fh2fX28.X3ed5c2b2aX/19.Xj2fjiX28.X2e3r3c3b2aX/18.Xj2f2jiX28.X2e2d4c3b2aX/18.Xjfjf2hfX26.X3e2d3c4b2aX/17.XjifjhfgfX26.X2e2d3c4b3aX/18.XfXjgfXfX26.Xe3d3c4b3aX/18.n2Xj2f2Xn27.Xd4c4b4aX/21.XfX30.Xe3c4b4aX/22.X31.Xe5b6aX/23.n31.Xb9aX/56.X8aX/57.3X3a2X/60.3X'],
 slump2f:[-52,-81,'18.2X/17.X2nX/17.X2nkX/17.Xn2mX/18.XmlkX/10.5X3.Xn2lX/9.X5nX2.Xnl2kX/8.X7nX2.Xm2kX/7.X4n4mk2X2nlkX/7.X3n3mk2l2X2nlkX/6.X2n4m3l2kXn2lkX/6.X2n3ml5kXnl2k3X/7.X2m2l2kl2kXnm4X2GX/7.Xnklkl4kXnX6GFX/.3X4.X7k3X6G2FxX/X3n2X3.X5k2X4G5FzyX/.Xl3n10X4Gl4F2zyxX/2.Xlm9nX6GF3zXzyxXk/3.Xk2l6mX3GlG3F3zX2yxX2.m/4.X3k4lX3G6FXy2X2yxX2.k/5.X6kX2Gl2F5zy2xl2xX/6.6X4GF6zy2xl2x2X2.m/11.X2G3F2zXG3y4xlXfX.k2.m/11.XG3F2z2yx3y2x3X2fX4.k/11.XGF4zX2xGxy2xXg2fX/12.XyzXzXy3xG3xX3fX6.m/13.Xx4yl2xX3xX3fX6.k/14.X5xlXg3X4fX/15.X5xl7fX/16.3X2xX4ftfX/17.m.3X3ftfX/18.k3.2XtXg/19.m/20.k//21.mk'],
 slump3:[-53,-79,'17.2X/16.X2nX/17.X2nX/17.XnmkX/17.XnmlX/11.3X4.Xm2lX/9.2X3n2X2.Xnl2kX/8.X7nX2.Xl2kX/7.X4n3mnk2X2n2kX/7.X3n3mklk2X2nlkX/6.X2n4m3lk2Xn2lkX/6.X2n3ml5kfnl2k4X/6.Xn2m2l2kl2kXnm3f3GFX/7.Xlkl6kfnf6GFX/.2X5.X3kl3k3f6G2FxX/X2n2X4.X5k2f4G5FzyX/Xnm2n2X3.3X3f4GlF2z2FXzxf/.X2l3n3X4nf6GF5zyxXk.m/2.X2kl2m4nmf3GFl3Fz2yXz2yX3.k/3.2X2k6lf3G5Fz2X3y2xX/5.X5klf2GlGF5zy2xl3xX2.m/6.6Xf3G2F5zy3xl2xfX2.k/11.X2G4FzXGyzy2x2flxfX4.m/11.X2GFzF2zyxG2y2xfg3fX4.Xk3X/11.XGzF3z2X2xGy2xfg3fX3.XnX2ji2X/12.Xyxz2X2y2xG3xfg3fX2.X2nmkjifjX/13.X2x3yl2x2f2x6f2X3nlfji3fX/14.2X4xlxfgfx5fiX3n2lk5fX/16.f4xl9f2gfnml2kf2q2fX/16.k3X2x4ft3f2g3f2l2kf2qo2fX/18.m.3X2f2t2f2g4fl2kf2q2p2fX/18.k4.3XgX6f2l2kfq2p2ofX/20.m5.X2n4ful2kf2qp4oX/20.k4.X3nl2f5kfq2p4ofX/26.X3f6kf2qp4o2fX/22.mk.Xf3jf2k3f2q2p3of2gX/25.X2j2ih2f3q3p4of2gfX/25.Xj2ih3fq3p5of4gX/25.Xjihg2f3p7of3g2f4X/24.X2jig3fp8of3g4f3n2X/24.Xj2ig2fX7o2f2g7f4nX/24.XjihgfX.X3o3f3g7fn3m2n3X/24.Xjig2fX2.4X2f2g7f4m3lkfe4X/23.X2jig2fX6.X9f4m4lkf5e2X/23.XjihgfX8.X6fn3m3l5kf6eX/23.Xjih2fX9.X4fn3m2l6kf3d5eX/23.Xjig2fX9.X3fn3m2l6kf8d2eX/22.X2jhgfX10.Xfn4m2l6kf6c4dcdX/22.X5fX11.Xn3m2l5k2fr10cdcaX/22.X3n2fX11.Xnm3l5kfbr4cr7c2bX/21.X4nmX11.Xfn2l6kfar2a2cr9cbaX/21.X2nm2lkX10.Xfml6kX6a10c2baX/21.Xn2ml2kX10.Xj2f5kX.3X3a9c3baX/21.Xnm2l2kX10.Xfj4f2X5.4X8c3baX/20.X2nm2lkX10.Xjfji4fX8.Xe2c2r3c3b2aX/20.X2nml2kX10.Xifjgf2Xn9.Xecr5c2b3aX/20.Xn3l2kX11.nXj2fX11.X2e6c2b3aX/20.Xn2f3kX13.XnX12.X2ed5c2b3aX/21.X2jfkX15.X12.X3ed5c2b2aX/20.X2j2iX29.X3ed5c2b2aX/20.X2fh2fX28.X2e3r3c3b2aX/20.Xj2fjfX28.X2e2d4c3b2aX/19.Xj2f2jfX27.X3e2d3c4b2aX/19.Xj2fjihX27.X2e2d3c4b3aX/18.Xjifjf2gfX26.Xe3d3c4b3aX/18.XifXjfX2fX27.Xd4c4b4aX/19.n2Xjf2Xn28.Xe3c4b4aX/21.XifX30.Xe5b6aX/22.2X32.Xb9aX/23.n33.X8aX/58.3X3a2X/61.3X'],
 slump3f:[-53,-79,'17.2X/16.X2nX/17.X2nX/17.XnmkX/17.XnmlX/11.3X4.Xm2lX/9.2X3n2X2.Xnl2kX/8.X7nX2.Xl2kX/7.X4n3mnk2X2n2kX/7.X3n3mklk2X2nlkX/6.X2n4m3lk2Xn2lkX/6.X2n3ml5kXnl2k4X/6.Xn2m2l2kl2kXnm3X3GFX/7.Xlkl6kXnX6GFX/.2X5.X3kl3k3X6G2FxX/X2n2X4.X5k2X4G5FzyX/Xnm2n2X3.6X4GlF2z2FXzxX/.X2l3n3X4nX6GF5zyxXk.m/2.X2kl2m4nmX3GFl3Fz2yXz2yX3.k/3.2X2k6lX3G5Fz2X3y2xX/5.X5klX2GlGF5zy2xl3xX2.m/6.7X3G2F5zy3xl2x2X2.k/11.X2G4FzXGyzy2x2Xlx2X4.m/11.X2GFzF2zyxG2y2xXg2XfX5.k/11.XGzF3z2X2xGy2xXg3fX/12.Xyxz2X2y2xG3xXg3fX5.mk/13.X2x3yl2x2X2xX4fX/14.2X4xlxXgXxX3fX/16.X4xlX2fX4fX/16.k3X2xX3ft2fX/18.m.3X2f2tfX/18.k4.3XgX/20.m/20.k//22.mk'],
 dieb:[-14,-79,'18.2X/17.X2j5X/15.2X8jX/14.Xjn2f5jifX/13.X2j2fjf5ihX/12.2Xj3fifni3hgfX/11.Xf2j4fXih4gfX/7.3X.Xj4f2jfhXhgXgfX/6.X3nX2jhfjfh3fh2X2gfX/5.X3nmkXhf2ji3fn3g3fX/4.X3n2lk2X2fhg2fh3g4fX/3.X3n2l2kX.X5f3g4fX/3.X2nml3kX.Xji2fng6fX/2.X2nm2l2kX3.Xh2g7fX/2.Xnm2l2kX4.X3t6fX/.Xfn2l3kX5.Xg6fX/.Xfnl3kX4.4X5fX/X2jf2k2f5X3nfji2gf2X/Xj2i2f2h4j2f2nfjhg3fn3X/Xjghg4hj4ifmfjg4fnmnmX/.X4f4gi2h2f2m5f2ml2kX/2.2X6f2g3f3l3f4lkfiX/4.3X8f4ku6kfgfX/7.2X7f10k3fX/9.2X2f3q2f4k8fX/10.X2q2p3q4f4qp2fjX/10.X2q7p3q3pof3iX/10.Xq12p3of3ijX/11.X3o5p6of5hfX/11.Xf13oXf5hX/11.Xj2f11o2Xf3hghX/11.Xj2i2f5o3fX2.Xf4gfX/11.Xji3h7fX4.X3gfgX/11.Xji2h4g4fX5.Xg4fX/11.Xj2h5g3fX6.X5fX/11.Xjgfg7fX5.X3n2fX/10.Xn10fX5.X3nmkX/8.2X3n9fX4.X3n2lkX/7.X8n6fnX3.X2n2l2kX/7.X3nmn10mkX.X2nml3kX/7.Xn12m3l2X3n2l2kX/7.Xnm13l2kXnm2l2kX/8.X4lk7l4kX3f3kX/8.Xn9k2l3k2X3jfkX/9.X14kX2j2ifX/10.3X3f7k7fX/12.X2ed5f2kfj2f2jfX/13.Xed3r2c2fjfjfjifX/13.Xed6cfifjfjhfX/14.Xd6cfifj2fgfX/14.Xe2c3rcn2fj2fXfX/15.Xd7cfi2f2Xn/15.Xe8cfn2aX/16.Xd8cb2aX/16.Xe8cb2aX/16.Xed3r4cb2aX/16.X2e7c2baX/16.X2ed6c2baX/16.X2ed6c2baX/16.X2ed6c2b2aX/16.X2e3r3c3b2aX/16.X2ed5c3b2aX/15.X3ed4c4b2aX/15.X2e2d3c4b3aX/15.Xe3d2c5b3aX/16.Xd4c4b4aX/16.Xe3c4b4aX/16.Xe5b6aX/17.Xb9aX/18.X8aX/19.3X3a2X/22.3X'],
 dief:[-1,-79,'5.2X/4.X2j5X/3.X8jX/2.X8jifX/.X5j5ihX/X2j4g2i3hgfX/X2jXjiXih4gfX/X2j2XighXhgXgfX/Xj3ihg2h2X2gfX/Xj2i2hgh3g3fX/Xji4h3g4fX/Xji3h3g4fX/Xjih3g6fX/.Xh2g7fX/.X3t6fX/2.Xg5f2X/3.6X'],
 diem:[-4,-94,'2.2X/.XnmX6.4X/.XnkX5.X4nX/.XnkX4.X6nX/.XnkX3.X4n4mX6.X/.X2nX2.X4n2m3lkX4.XmX/.X2nkX.Xnk4m3lkX3.XnmX/.X2nmX.Xnmk2m2l3kX2.X2nkX/.X2n2m2Xnml7kX2.Xn2kX/.X2n2mnXn3lkl3kX2.X2nkX/2.X3mlnXl7k3X2n2kX/2.Xnm3lnX6k2X3nlkX/3.Xk11X3nml2kX/3.2X7G3Xn2m2l2kX/2.X12G2Xl3kX/.X6Gl8GXk2X/.X5G4Fl2FlFGF2X/.X3G9F3z2FGX/.X2GX3F10zyzxX/.XG3F2zX7z3y2xX/.XG2F3XzG3zX4y2xX/.XGFy2z2yG4y2XxX2xX/.XGzyl2yGyx4yxX2xX/.XGyxl2yGy2x2yl4xX/.kX3xX5xyxl3xXk/2.XFXlXG4xX4xX/.m.X3.X2x3XGlxX/k6.XFX3.XxX4.k/8.X5.X/m17.m/k17.k//19.m/18.k//17.m/17.k'],
 diea:[-14,-77,'15.2X/14.Xjn2X/13.X2jfXjX/12.2Xj3fifn/11.Xf2j4fX/7.3X.Xj4f2jX/6.X3nX2jhfjfh2fX/5.X3nmkXhf2ji2fXn/4.X3n2lk2X2fhgfX/3.X3n2l2kX.3X2fX/3.X2nml3kX4.2Xn/2.X2nm2l2kX/2.Xnm2l2kX/.Xfn2l3kX/.Xfnl3kX/X2jf2k2f4X/Xj2i2f2h4j2X/Xjghg4hj4iX/.X4f4gi2hfX/2.2X6f2g2fX/4.3X7fX/7.2X4fX/9.4X'],
 bare:[-10,-78,'5.7X/4.X7jX/3.X8jiX/2.X6j4ifX/.X5j3i3hgX/.Xj4g2i5gfX/X2jXjiXihXhgXgfX/.X2j2Xig2h2X2gfX/.Xj3ihg2h2g3fX/.Xj2i2h5g3fX/.Xji3h4g3fX/.Xji2h3g5fX/.Xjih3g6fX/2.X3g7fX/3.X3t4f2X/4.Xg4fX/5.5X'],
 fall0m:[-15,-93,'11.3X/.X7.2X3n2X7.X/XnX5.X7nX5.XmX/XnkX3.X5n2mnkX3.XnmX/XnlX3.X4n2m3lX3.XnkX/X2nkX2.Xn5m3lkX2.XnkX/X2nkX.X2nk2m3l3kX.X2nkX/X2nmX2.Xnm8kX.XnmkX/.Xn2m3Xn3lkl3kX.X2nlkX/.Xn2m2n2X8k2X2nl2kX/.Xnm2l2n2X6kX3nl2kX/2.X4lm2n2Xk3X2nml2kX/3.X2kl11Xl2kX/4.XkX11G3X/4.2X14G2X/3.X5Gl2Gl2Gl6FX/3.X5G8F4zxX/3.XG2FG3Fz3F5zyxX/3.XGFz3F8z3yxX/3.XGFXzFzX4zXz2yX2xX/3.XGFz3XzG2y2z3X3xX/3.XGFz2yzyGyx3y4xXm/4.XF2ylxyGy2x2yl3xXk/4.XGyxlxyGy4xl2xX/4.mX3x2X4xX3xX3.m/4.kXFxl.XG2xX.XlxX3.k/6.2X2.XFxX3.2X/4.m6.2X9.m/4.k17.k//4.m18.m/4.k18.k//22.m/22.k'],
 fall1m:[-14,-94,'12.2X/11.XnmX/10.XnmkX/10.XnkX/9.XnmkX/8.X2nkX3.6X/8.XnmkX2.X6nX/7.X2nmkX.X7nkX/7.X3nk2X2nkn4mlX/8.X2nm2X3n3m3lkX/8.Xn2mkXnm2km4lkX/5.6X2mXn2ml6kX/4.X6GXmXnm3l5kX/3.X8G2Xn2l6kX4.2X/2.X7Gl3GX7kX3.2XnmX/2.X2GXG6F2G2X4kX2.2X2nmkX/.X4GX6FlFG5Xn2X2nm2kX/.X2G2FXF8zFXl4m2n2k2X/X2G2FlF2X6zlzxXk4l2kX/XGzyl3z2G4zyzyzX6kX/XFxl3zGz9yx6X/.4XyG5yX2y4xX/4.XG2x4y2X6xX/3.X2F2x4y2x2X3xX/4.5X2x2l4x2X/8.XG6xX/8.XFl3x2X/9.5X'],
 fall2m:[-17,-17,'23.8X/19.4X8nX/4.10X3.2X5n8kX/.3X10GX.X3n3k9X/X10GXG2F2Xnl2k2X3n2X/XF3G3F2l2FXFzxXn2k2X4n2mX/.2X3F5zXz2yxXnk2X3n3lkX/X3G3z4Gz2y2xX2m2Xnm2l3kX/.XzF7yXy3xXm2l2X2l4kX/2.X2y3x2l2xX2x2Xk2lm2X3k2X/3.X7xX2xX.Xm3kln9X/4.10X3.2X3k4l4n2mX/19.4X8kX/23.8X']
}
const gorgonTones={a:'#123230',b:'#1f5a48',c:'#39885a',d:'#79bd6a',e:'#c8e88c',f:'#3a4a4c',g:'#6d8a7c',h:'#a3c0a0',i:'#d3e4bc',j:'#f6fbdc',k:'#6a4420',l:'#b07a30',m:'#f0bc58',n:'#ffeaa8',o:'#5a2030',p:'#96343e',q:'#d0584a',r:'#d8cf8a',s:'#a89a58',t:'#7a2a3c',u:'#ff5a6a',v:'#fff8b0',w:'#ffd23c',x:'#54443a',y:'#94826a',z:'#cdbb96',F:'#eee2c2',G:'#fffbea',H:'#3a1606',X:'#0b0d1b'}
// How far each frame leans, in degrees, and how high the breath lifts her head.
const gorgonSway={idle:[[0.0,0.0],[2.4,0.2],[3.4,0.7],[2.4,1.3],[0.0,1.5],[-2.4,1.3],[-3.4,0.8],[-2.4,0.2]],gaze:[[0.0,0.0],[2.2,0.5],[0.0,1.0],[-2.2,0.5]],coil:[[0.0,0.0],[1.8,0.4],[0.0,0.8],[-1.8,0.4]],lash:[[0.0,0.0],[2.6,0.5],[0.0,1.0],[-2.6,0.5]],hide:[[0.0,0.0],[1.6,0.5],[0.0,1.0],[-1.6,0.5]],slump:[[0.0,0.0],[2.2,0.8],[0.0,1.6],[-2.2,0.8]]}
// The warriors who came before, each caught at the end of his fight.
const fallenParts={
 guard:[-22,-50,'32.2X/31.X2e2X/31.X4e2X/30.X7e3X/30.X3e2d5e2X/19.X9.X4e4d5e2X/16.3XdX8.X3e2d2c5d3e2X/14.2X4daX6.X4e2d4cb2dc3deX/13.X3db3aX6.X3e2d5cb7caX/13.Xdb3a3X6.X3e2d4cb4c3b2aX/12.X2d2a2X3eX4.X3ed2b4cbcbc3b2aX/12.XdcaX5edX3.X3e2dc2bcb2c3b4aX/12.XdbaX3e3daX2.X3ed4c2bc4b3aX/12.XdbaX2e2d2cbX2.X2e2d4cbc4b4aX/12.XdbaX3d3cbaX.X2e2d5c6b2aX/12.Xd2aX2d2c5X.X2ed4c6b4aX/13.XaXd5cbXaX.Xe2d3c6b4aX/14.Xed4c2b2aX.Xe2d3c5b5aX/15.Xdc4baXaX.Xed2c5b6aX/15.Xecb5a5Xd2c4b6aX/15.Xdab5a2X2eXec3b7aX/15.3X5aX3e2dX2bab5a2X/14.X3eX2a2X2e2d2cXe7aX/14.X4e2XeXed2cb2aX4a3X/13.2X7eXecb4aXd3X/12.XdX2e5dXeb3a2X.X/11.XdX3e6dX2a2X/11.XdX3ed6c2XbX/10.X2dX3ed6c2b2aX/9.X2dcX2e2d6c2b2aX/8.X3dbX2e2d5c2b3aX/8.X2dcbXe2d6c2b3aX/8.Xd2cbaX2d5c3b3aX/8.Xdc2baXe4c5b2a6X/8.Xdc2baXe2c7b2aX5eX/8.Xdcb2a2Xd7b3aX3e2daX/8.Xdcba3Xeb9aX4dcaX/7.3XcbXdcXe10aX2d2cbaX/6.X2eXdXdca2X9aX5cbaX/6.X3eXdcaX2d9Xa4c2baX/7.XbdXca2Xdc2baX6aX3c2baX/7.2Xac3Xdc2b3a7Xec2b2aX/6.X2eXabdXc2b3aX6.Xec2b2aX/5.X2e2aX3aXb3aX7.Xed2b2aX/4.X2e2aXdX2aX3aX8.Xedcb2aX/3.Xed2aXd2b2X3aX9.Xedc4X/2.Xeda2Xc2b5aX10.Xe2X4e2X/.XedaXc3b5aX11.2X3e5dX/XedaX3b4a3X12.2Xe2c4baX/Xda2X4a3X16.Xd7aX/.2X2.4X20.8X'],
 strike:[-23,-63,'44.2X/42.2XedX/40.2Xe2daX/39.X2eda2X/37.2Xed2aX/35.2Xe2da2X/33.2X2eda2X/25.2X4.2X2ed2aX/24.X2eX.2X3e2a2X/24.X2eaX3e3aX/25.X2dXec2a2X/25.2XcaX2aX/23.2XdcXb6X/22.X2dcaXbaX4dX/21.Xdc2a2X2aX3b2aX/20.XeXa2X2aXaX4aX/19.X2edXba2Xa6X/18.X2edcb2aXbaX4edX/17.X2edcb2aXd2aX5daX/16.X3edb2aXd2aX3d2c2bX/16.X4e2aX.XaX3d3cb2aX/16.X3edcX3.Xe2d3c2b2aX/16.X2e3daX.X2ed3c5X/16.X2e2dcbX.X2ed2c2b3aX/17.Xed3ca2Xe2dc2b2aXaX/17.Xed3cbX.X3cb3aXaX/18.Xd3cba2Xea2b2aXaX/18.Xe2c3bX.X6aX/19.X2c3ba4X3aX/19.Xe3b2aX3e4X/20.Xcb4aX3eda2X/19.2Xe5aXe3dbXdX/18.X2eX4aXe2d3caXdX4.3X/18.X3eX2aX3d4caXcdX2.X3dX/17.X4ed2X4d2c3bX2cd2X2d2caX/17.X3e4d6c3baX2b3dc2baX/16.X4e2d7c2b3aX3bc2b3aX/16.X3e2d7c2b4aX7a2X/15.X4e2d5c4b3aX6a2X/15.X3e2d6c3b4a2X4aX/15.Xe4d5c4b3aX2.4X/16.X3d6c3b4aX/16.Xe5c6b3aX/16.Xe3c7b4aX/15.2Xed9b3a2X/14.XdXecb11aXe2X/13.X3dXb11aX4e2X/11.2X3dcXd11aX3dedeX/10.X4dc2b12X2c2dc2daX/9.X4dc2b4a2X7a6cbaX/8.X3d2c2b4aX2.3X5a4c2baX/7.X3dc3b3a2X6.3X2a4c2baX/6.X3dc2b4aX11.3X3cb2aX/6.X2dc2b4aX14.Xe2cb2aX/5.X2dc2b3a2X15.Xe2c2baX/4.X3d2b3aX18.Xdc2baX/3.X3d2b3aX19.Xec2baX/3.X2d2b3aX20.Xec2b2aX/2.5X3aX21.Xedb4X/.2X4d3X22.Xe2X4e2X/X3d5cX22.2X3e5dX/Xd6baX22.2Xe2c4baX/Xc7aX23.Xd7aX/.8X25.8X'],
 broken:[-29,-23,'24.2X/23.XedX4.X/22.X3eX3.XdX/21.X3e2dX.X2eX/20.X3e2dceX3edX2.X/20.X2e2d3c3e2de2XdX/20.Xe2dX2cbX3dcXdedX/20.Xec7bc4bdaX/20.Xeb14aX/20.Xd15aX/4.8X8.18X/3.X7dcX7.Xed2cb2a2X2d2c2baX16.3X/2.X2d6baX6.X2edc2b2a2Xd3c2b2aX10.7Xe3X/2.Xdb7a3X4.X2edcb2aX2.Xd2c2b2aX7.3X4eX6e3X/.X2d2a6X3eX3.Xe2dcb2aX2.Xd2c2b2aX6.X7eXe3d5e3X/.XdbaX2e8dX2.Xedc2baX4.Xc3b2aX6.X4e3dXe4c2d5eX/X2d2aXe5d4cdX.Xedcb2aX4.Xd3b2aX6.Xe4d2cXeb3a3b2d3eX/.X2aXe2d7cb2a2Xedcb2aX4.Xdc2b2aX.X3.X2ed6cX8abc2deX/2.3Xed3cX2c3b2a2Xe5X5.Xdc6XdX2.Xedc7b5X5a3cdX/3.XeX3cbX5ba4X5e2X3.3X4dX2eX2.Xe2b6a4b2a4X2a3bdX/2.X2ecXa2bX6a2X3e6dX2.X3d3cXecbX.Xd13aX4.2X5aX/2.Xd3aXaXa2X4a2Xe2c5baX2.Xd4bX2d3aX.10X4aX6.X4aX/3.6X5aXaX.Xd8aX2.Xc5a5X12.4X8.4X/9.7X3.9X4.9X'],
 recoil:[-11,-50,'17.X/16.Xd3X/15.X2dc2d2X/15.Xc3b3dX/15.3X2a3caX/14.X3e3X2baX/6.4X3.X5edXdbaX/5.X3edX.X3e4dXd2aX/5.Xe2daX.X2e2d3cXdbaX/4.X2ecba2X2e2d4cXdbaX/3.X2edc2a2X2e3Xc2bXd2aX/3.XedcbaX.XedX2c3baXaX/2.X3eb2aX.Xed2c3b3aX/.X4e2aX2.XedXc2b3aX/.X2e3dX3.XeXc2b4aX/X2e4dc4Xeba2b3aX/Xe2d4c4eX6aX/Xe6cb4d3X2aX.X9.2X/Xdb2a5b2cbaXe4XdX7.X2dX/.2X7ab3aX2eX4d2X4.X2dcaX/3.3X7aXd2eX6dX2.X2dcbaX/6.3X3aX4dXd2cdc2d2X2dcb2aX/7.Xe3Xd3cdXd2b4c3dcb2aX/7.X3ed6cXba4bcdc2baX/6.X3e2d7cX3a6b2aX/6.X3e2d3c5b2X5ab2aX/6.X3ed3c5b3a2X5aX/6.Xe3d3c4b4aX.X4aX/6.Xe2d4c3b5aX2.4X/6.Xed4c3b5aX/5.X2ed3c4b4aX/4.2Xe2dc5b4aX/4.2Xe2c2b7aX/4.2Xeb10a2X/4.2Xd10aXcdX/3.X2e11X3caX/3.X2edc2b2aX8cX/3.X2edcb2a2Xab4cbcbX/2.X3edcb2aX.Xabc5baX/2.X3edcbaX3.Xa6baX/2.X3edcbaX4.Xa6baX/2.X2e2dcbaX5.X6baX/2.X2e2dcbaX6.X6bX/3.X2d3caX6.Xd5baX/3.Xed2c2baX6.X5baX/4.6XaX7.X4b2aX/3.2X5e2X7.Xd3b2aX/2.X3e6dX7.X5aX/2.Xe2c5baX7.Xd4aX/2.Xd8aX8.X4aX/3.9X10.4X'],
 relics:[-19,-18,'3.2X/2.X2dX/2.XdcaX/2.XdbaX22.3X/3.Xba3X18.2X3eX/2.2XcaX2eX14.3X5eaX/.X2e2Xed2aX12.X8edX/X2e5a2X12.X8edcaX/Xd2a4X13.X7e4dbX/.4XdbaX11.X5edb4dcbaX/4.XebaX11.X4e2db2d4caX/4.XebaX10.X4e3dcb5cbX/4.XecaX9.X4e3d2cb3c3baX/5.XdaX9.X2e4d4c6baX/5.XeaX9.Xe4d2cbc8baX/5.XebX9.Xed2c3b2c8baX/6.XcaX7.X2ed2b4c6b4aX/6.XeaX7.Xd3c9b7aX/6.XdaX8.2Xba2b2a2b2ab7aX']
}
function toneShift(to){return Object.fromEntries(Object.entries(gorgonTones).map(([k,v])=>[k,to[k]||v]))}
const stoneRow={a:0,b:1,c:2,d:3,e:4,f:0,g:1,h:2,i:3,j:4,k:0,l:1,m:3,n:4,o:0,p:1,q:2,r:3,s:2,t:0,u:2,v:3,w:2,x:0,y:1,z:2,F:3,G:4,H:0}
const gorgonLooks=[gorgonTones,
 toneShift({a:rageTones[0],b:rageTones[1],c:rageTones[2],d:rageTones[3],e:rageTones[4],f:'#173c2c',g:'#38784a',h:'#6cb068',i:'#b0dc8c',j:'#f0ffc4',r:'#e6ff9a',s:'#8ab84a',u:'#ffffff',v:'#ffffff',w:'#ffe45c'}),
 toneShift(Object.fromEntries(Object.entries(stoneRow).map(([k,i])=>[k,stoneTones[i]])))]
const gorgonArt=gorgonLooks.map(tones=>Object.fromEntries(Object.entries(gorgonParts).map(([k,v])=>[k,paintPart(v,tones)])))
// The eye on the brow of her mask. It is only open while she looks.
function gorgonEye(o){const p=gorgonPose(o),[x,y]=leanPoint([-3,-87],p.lean);return [o.x+p.dx+x+.5,floor+p.dy-p.lift+y+.5]}
function drawGorgonBody(o,look,unmasked){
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
 const beat=reduced.matches||!o.hp?0:time*(o.raged?1.35:1)
 part('base'+Math.floor(beat*3)%4,0,0);part(look===2?'dieb':p.kind+p.frame,p.dx,p.dy)
 if(tail.front)thick(flow(curve(tail.path,14),.8),8,tones,.6)
 for(const i of [5,1,6,0])if(i<4+o.grown)snake(i)
 // Her face comes in front of everything that grows out of it.
 if(look!==2){part(p.kind+p.frame+'f',p.dx,p.dy);return}
 // The curse takes her, but not the mask she wears.
 part('dief',p.dx,p.dy)
 if(!unmasked){const a=gorgonPart(o.raged?1:0,worn,'diem');c.drawImage(a.img,round(o.x+p.dx+a.x),round(floor+p.dy+a.y))}
 part('diea',p.dx,p.dy)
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
  drawGorgonBody(o,2,true)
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
 drawFallenMask(o,t)
 // Dust rolls out along the flags.
 const f=(t-.12)/.85
 if(f>0&&f<1&&!reduced.matches){
  c.globalAlpha=.55*(1-f)
  for(const side of [-1,1])for(let i=0;i<8;i++)disk(round(o.x+4+side*(10+i*5+24*Math.sqrt(f))),round(floor-3-(i%3)*3-10*f),round((3+i%3)*(1.25-f*.5)),i%2?'#7f8d88':'#aeb8ae')
  c.globalAlpha=1
 }
 c.restore()
}
// The mask slips off as she goes, lands on its chin in front of her, and tips over flat.
const maskDrop=.06,maskLand=.62,maskFlat=.92
function drawFallenMask(o,t){
 const a=gorgonPart(o.raged?1:0,t<maskFlat?3:0,t<maskDrop+.14?'diem':t<maskLand?'fall0m':t<maskFlat?'fall1m':'fall2m'),w=a.img.width,h=a.img.height
 const p=Math.min(1,Math.max(0,(t-maskDrop)/(maskLand-maskDrop))),from=-61
 let y=from*(1-p*p),x=-2-40*p
 if(t>maskLand&&t<maskFlat){const b=(t-maskLand)/(maskFlat-maskLand);y=-16*b*(1-b)}
 if(t>maskFlat&&t<maskFlat+.07)y=-1
 c.drawImage(a.img,round(o.x+x-w/2),round(floor+3+(t<maskFlat?0:2)+y-h))
}
// Jagged pieces that come down on each other and settle into a heap. Her head comes
// away whole and ends up in front, still staring.
function breakGorgon(o,layer){
 const w=layer.width,h=layer.height,g=layer.getContext('2d'),blank=()=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el}
 const [hx,hy]=leanPoint([-2,-75],gorgonLean.hide),cx=66+hx,cy=128+hy,size=34
 const head=document.createElement('canvas');head.width=head.height=size
 const k=head.getContext('2d'),face=gorgonArt[2].bare.img
 for(let y=-12;y<12;y++)for(let x=-9;x<9;x++)if(Math.hypot(x*1.2,y)<11.5)g.clearRect(round(cx+x),round(cy+y),1,1)
 k.drawImage(face,round((size-face.width)/2),size-2-face.height)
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
 const skull={stone:{base:head,w:size-2,h:size-2},x:hx,y:hy,vx:2*(-16-hx),delay:.3,rest:0}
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
  knight({...u,shieldUp:1,hp:1,swing:0,clash:0,charges:0,boost:false,guard:.3,stamina:maxStamina,hurt:0,gait:0,rush:0,floor:true,jumping:false,vy:0,landAge:1},0,false)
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
function gorgonGlint(x,y,until,size,lead=glintLead){
 const f=1-Math.abs(until-lead)/.115
 if(f<=0)return
 const big=round(size*f),q=round(big*.42);x=round(x);y=round(y)
 box(x-big,y,2*big+1,1,'#ffffff');box(x,y-big,1,2*big+1,'#ffffff');box(x-round(big*.5),y-1,2*round(big*.5)+1,3,'#ffffff');box(x-1,y-round(big*.5),3,2*round(big*.5)+1,'#ffffff')
 for(let k=1;k<=q;k++)for(const [i,j] of [[1,1],[1,-1],[-1,1],[-1,-1]])box(x+i*k,y+j*k,1,1,'#7fe6f8')
}
function drawLastLook(o,u){
 const mid=gorgonEye(o),on=easeStep(deathAge,.02,.12)*(1-easeStep(deathAge,.74,.95))
 if(on<=0)return
 for(const e of [mid]){drawGlow(e[0],e[1],round(8+9*on),'#ffc83c',.7*on);blot(e[0],e[1],1+on,'#fff8b0');blot(e[0],e[1],.8,'#ffffff')}
 const to=[u.x+4,u.y-14]
 gazeLight(mid,to,15*on,'#ffc83c',.5*on);gazeLight(mid,to,7*on,'#fff8b0',.8*on)
}
function drawGorgonFront(o){
 for(const s of gorgonBits)box(s.x,s.y,s.life>.35?2:1,s.life>.35?2:1,s.color)
 const a=o.act,u=player
 if(!a||!o.hp)return
 if(!u.hp){drawLastLook(o,u);return}
 const mid=gorgonEye(o),shield=[u.x+12,u.y-13]
 if(a.kind==='bites')for(const b of a.bites){const [x,y]=hairPath(o,b.snake)[3];gorgonGlint(x-3,y,b.at-a.t,17)}
 if(a.kind==='gaze'&&a.t<a.end){
  const on=gazing(o),next=a.looks.find(l=>a.t<l.at),wind=easeStep(a.t,.1,gazeWind)*(a.looks[a.looks.length-1].cut?0:1),flick=reduced.matches?0:Math.sin(a.t*70)
  for(const e of [mid]){drawGlow(e[0],e[1],round(6+9*wind+(on?3+flick:0)),'#ffc83c',.3+.35*wind);blot(e[0],e[1],1+wind*1.2,'#fff8b0');blot(e[0],e[1],.8,'#ffffff')}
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
 // Fluted shafts of stacked drums, carved, chipped, and slowly going green.
 function column(x,w,top,t,broken,carving){
  const dark=t[t.length-1],edge=i=>top+(broken?[0,3,5,4,7,3,1,4][i%8]:0),inside=i=>i>=0&&i<w
  const tone=(i,lift=0)=>t[Math.max(0,Math.min(t.length-1,Math.floor(i/(w-1)*t.length-lift)))]
  for(let i=0;i<w;i++){const y=edge(i);rect(x+i,y,1,107-y,tone(i,i%3===1?.8:i%3===2?-.9:0))}
  for(let y=top;y<100;y++){if(y>=edge(0))rect(x-1,y,1,1,dark);if(y>=edge(w-1))rect(x+w,y,1,1,dark)}
  // Each drum sits a hair off the one below.
  for(let y=top+17,n=0;y<98;y+=21,n++){
   if(y<edge(3)+4)continue
   rect(x,y,w,1,dark);rect(x,y+1,w-1,1,t[0]);if(n%2)rect(x-1,y-6,1,6,t[1]);else rect(x+w,y-9,1,8,dark)
   const chip=(n*5+x)&3;rect(x+chip,y-1,2,1,dark);rect(x+w-2-chip,y+1,2,2,dark)
  }
  if(carving==='serpent')for(let y=Math.max(top,-118)+8;y<97;y++)for(let i=0;i<w;i++){
   // One long snake, wound all the way up: a dark groove, a lit back, scales, a shaded belly.
   const k=Math.floor(((y+i*.95)%22+22)%22);if(k>8||y<edge(i)+1)continue
   const side=i/(w-1)*2.2
   rect(x+i,y,1,1,k===0||k===8?dark:t[Math.max(0,Math.min(t.length-1,Math.floor(side+(k<3?-1:k<6?((y+i*2)%3?0:.9):1.2))))])
  }
  if(carving==='runes')for(const y of [24,66])if(y-10>edge(3)){
   // A sunken panel with a coiled snake standing out of it.
   rect(x,y-12,w,2,t[0]);rect(x,y-10,w,1,dark);rect(x,y+11,w,1,t[0]);rect(x,y+12,w,1,dark);rect(x+1,y-9,w-2,20,t[t.length-2]);rect(x+1,y-9,1,20,dark)
   for(let k=0;k<17;k++){const q=x+Math.floor(w/2)+Math.round(2.6*Math.sin(k*.62));rect(q-1,y-7+k,3,1,t[1]);rect(q-1,y-7+k,1,1,t[0]);rect(q+2,y-7+k,1,1,dark)}
   rect(x+Math.floor(w/2)-2,y-9,5,3,t[0]);rect(x+Math.floor(w/2)-1,y-8,1,1,dark);rect(x+Math.floor(w/2)+1,y-8,1,1,dark)
  }
  // Moulded foot and square plinth.
  rect(x-1,99,w+2,2,t[1]);rect(x-1,99,w+2,1,t[0]);rect(x-2,101,w+4,2,t[Math.min(2,t.length-1)]);rect(x-3,103,w+6,5,t[1]);rect(x-3,103,w+6,1,t[0]);rect(x+w,104,3,4,dark);rect(x+1,105,2,2,dark)
  if(!broken){
   // Capital: a collar, curling leaves, and a slab on top.
   rect(x,top+4,w,1,dark);rect(x-1,top+2,w+2,2,t[1]);rect(x-1,top+2,w+2,1,t[0])
   for(let k=0;k<w+2;k+=3){rect(x-1+k,top-3,2,5,tone(k,.8));rect(x-1+k,top-3,1,2,t[0]);rect(x+1+k,top-2,1,4,dark)}
   for(const s of [x-3,x+w]){rect(s,top-3,3,4,t[1]);rect(s+1,top-2,1,2,dark);rect(s,top-3,3,1,t[0])}
   rect(x-4,top-7,w+8,4,t[1]);rect(x-4,top-7,w+8,1,t[0]);rect(x-4,top-4,w+8,1,dark)
  }else for(let i=0;i<w;i++)rect(x+i,edge(i),1,1,t[0])
  // Cracks, then moss in the joints and ivy on the shaded side.
  for(let n=0;n<(w>9?3:2);n++){let cx=x+1+rand()*(w-2),y=(broken?edge(3)+6:12)+rand()*60;for(let k=0;k<7+rand()*9;k++){cx+=rand()<.4?(rand()<.5?-1:1):0;if(inside(Math.floor(cx-x)))rect(cx,y+k,1,1,dark)}}
  for(let n=0;n<w*1.6;n++){const i=Math.floor(rand()*w),y=[99,103,edge(i),top+17+21*Math.floor(rand()*4)][n%4];if(y>=edge(i)&&y<106)rect(x+i,y,1,1+rand()*3,n%2?'#3f7a48':'#5a9a58')}
  let ix=x+w-2
  for(let y=106;y>(broken?edge(5):48)+rand()*14;y--){ix=Math.max(x+1,Math.min(x+w,ix+(rand()-.5)*1.3));rect(ix,y,1,1,'#2c5a40');if(y%4===0)rect(ix+(y%8?1:-2),y,2,2,'#4c8a50');if(y%8===0)rect(ix-2,y,1,1,'#7db85c')}
 }
 const far=['#4d707e','#385664','#28404e','#1c303d','#0f1b27'],near=['#7f9ca4','#5c7a86','#425c6b','#2d4352','#13202b']
 rect(-8,-18,160,9,far[1]);rect(-8,-18,160,1,far[0]);for(let x=-4;x<152;x+=9){rect(x,-15,4,4,far[3]);rect(x,-15,4,1,far[2])}
 for(let i=0;i<30;i++)rect(86+i,-18,1,9-Math.abs(i-15)*.6+(i*5)%3,'#1a3848')
 column(24,11,-2,far,false,'serpent');column(48,11,34,far,true,'runes');column(98,11,-2,far,false,'runes');column(121,11,-2,far,false,'serpent')
 // Nobody posed for these. Moss has had time to settle on them.
 function fallen(name,x,y,tones,moss){
  const p=paintPart(fallenParts[name],{X:tones[0],a:tones[1],b:tones[2],c:tones[3],d:tones[4],e:tones[5]});g.drawImage(p.img,x+p.x,y+p.y)
  const d=p.img.getContext('2d').getImageData(0,0,p.img.width,p.img.height).data,W=p.img.width,at=(i,j)=>j>=0&&i>=0&&i<W&&d[(j*W+i)*4+3]>0
  for(let j=0;j<p.img.height;j++)for(let i=0;i<W;i++)if(at(i,j)&&!at(i,j-1)&&speckle((i+x)/3,(j+y)/3,17)>.62)for(let k=0;k<1+(i*5)%moss;k++)if(at(i,j+k))rect(x+p.x+i,y+p.y+j+k,1,1,k?'#3c6a48':'#5fa060')
 }
 const dim=['#101b28','#22343f','#354c5a','#48626f','#5d7884','#7590a0'],clear=['#0f1822','#2c404c','#48606c','#647e8a','#849ca4','#a8bcc0']
 fallen('strike',58,107,dim,3);fallen('recoil',131,107,dim,3)
 fallen('relics',38,109,dim,2);fallen('broken',84,108,dim,3);fallen('guard',18,110,clear,3)
 column(-6,14,-150,near,false,'serpent');column(141,16,-150,near,false,'serpent')
 for(let i=0;i<36;i++){
  const from=i%3?-9:-120,long=i%3?6+rand()*24:52+rand()*48;let x=(i*37)%156-6
  for(let k=0;k<long;k++){x+=Math.sin(k*.3+i)*.25;rect(x,from+k,1,1,k%4<2?'#3f7a48':'#2c5a40');if(k%5===i%5)rect(x+(k%2?1:-1),from+k,1,1,'#7db85c')}
 }
 for(let i=0;i<26;i++){const x=(i*29)%158-7;rect(x,106-(i*3)%4,1,1+(i*3)%4,i%2?'#4c8a54':'#2f6a48')}
 // Night settles over all of it, so whoever is fighting out front stands clear.
 g.globalAlpha=.5;rect(-8,-120,160,237,'#060c17');g.globalAlpha=1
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
