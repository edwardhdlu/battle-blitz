// The Reef Crab. A whole reef on its back, and a thief. A claw held shut is a hammer: block
// it. A claw held open is after something. The big one wants the shield and tears it off
// anyone who holds it up, so it has to be jumped. The small one wants the sword, and only a
// shield will keep it off. It can hold one thing at a time, and each is won back with the
// other: hit it hard enough and it drops the shield, parry his own sword and it lets go.
const crabX=110,crabKnight=42,crabHP=620
// The flash comes this long before the blow, and the claw takes this long to arrive.
const crabWarn=.29,crabLunge=.16
const crabSets=[
 [[['p',1.05],['p',1.55],['c',2.35]],[['p',1.05],['c',1.85]],[['c',1.2],['p',1.95],['p',2.45]]],
 [[['p',.95],['p',1.4],['p',1.85],['c',2.55]],[['c',1.05],['p',1.7],['p',2.15],['c',2.85]],[['p',.95],['c',1.65],['p',2.3],['p',2.75]]]
]
const crabBags=[['snips','grab','sweep','snatch'],['snips','rush','grab','sweep','snatch']]
const snatchAt=[1.3,1.15],grabAt=[1.35,1.15],crabDuels=[[[1.05],[1.05,1.75]],[[.95,1.45],[.9,1.6,2.05]]],crabPrise=2
const crabWhip=1.12,crabWhipGap=.95,rushAt=1.65,shellOff=.95,crabOpenFor=[1.1,.95]
function startCrab(o){
 slamBeats=[];comboTimes=[];slamTime=Infinity;openingStart=Infinity;openingLength=0;cycleTime=Infinity
 o.clock=0;o.act={kind:'idle',t:0,len:.45}
}
function nextCrabAct(o){
 if(!o.raged&&o.hp<=bossMaxHP/2){crabGiveBack(o);o.act={kind:'break',t:0};o.bag=[];return}
 // With something of his in its claw it only does what he can still answer.
 const held=player.lost&&o.loot?.back===undefined?player.lost:null,swings=held==='sword'&&o.gloats++%3<2
 if(!held&&!o.bag.length){
  const bag=[...crabBags[o.raged?1:0]];o.bag=[]
  while(bag.length)o.bag.push(...bag.splice(Math.floor(Math.random()*bag.length),1))
  if(o.bag[0]===o.last)o.bag.push(o.bag.shift())
 }
 const kind=held?swings?'duel':'sweep':o.last=o.bag.shift(),r=o.raged?1:0,a=o.act={kind,t:0,clean:0}
 if(kind==='snips'){const set=crabSets[r];a.beats=set[o.sets++%set.length].map(([arm,at])=>({arm,at}));a.end=a.beats[a.beats.length-1].at}
 if(kind==='snatch'){a.beats=[{arm:'p',at:snatchAt[r]}];a.end=snatchAt[r]}
 if(kind==='duel'){a.beats=crabDuels[r][o.duels++%2].map(at=>({arm:'p',at}));a.end=a.beats[a.beats.length-1].at}
 if(kind==='rush'){a.beats=[{arm:'both',at:rushAt}];a.end=rushAt}
 if(kind==='sweep'){a.whips=r?[crabWhip-.05,crabWhip-.05+crabWhipGap]:[crabWhip];a.end=a.whips[a.whips.length-1]}
 if(kind==='grab')a.end=grabAt[r]
}
function dazeCrab(o,length){o.act={kind:'dazed',t:0,length:reeling(length)};note('STAGGERED',1.2);noise(900,200,.2,.3);beep(190,90,.25,.14,'square')}
const crabClack=(v=.3)=>{noise(3200,900,.05,v);beep(420,190,.05,v*.5,'square')}
function sandBurst(x,n=9,h=30){for(let i=0;i<n;i++)crabBit(x+(Math.random()-.5)*10,floor-1,(Math.random()-.5)*70,-12-Math.random()*h,i%3?'#5c6478':'#8a8c94','sand')}
function advanceCrab(o,dt){
 const a=o.act,prev=a.t,u=player;o.clock+=dt;a.t+=dt
 const crossed=t=>prev<t&&a.t>=t,late=a.end+crabOpenFor[o.raged?1:0]
 if(a.kind==='idle'){if(a.t>a.len)nextCrabAct(o)}
 else if(a.kind==='snips'||a.kind==='rush'){
  if(a.kind==='rush'){for(const t of [.05,.2,.35,1.2,1.32,1.44,1.56])if(crossed(t))noise(900,300,.05,.16);if(crossed(.6)||crossed(.78)||crossed(.96))crabClack(.34)}
  else if(crossed(.25)||crossed(.4))crabClack(.2)
  for(const b of a.beats){
   if(crossed(b.at-crabWarn-.03))beep(880,1320,.09,.09)
   if(crossed(b.at)){
    u.clash=0;incoming(b.arm==='p'?10:b.arm==='c'?15:20,false,false);crabClack(b.arm==='p'?.32:.5);if(b.arm!=='p')beep(140,52,.13,.2)
    if(u.clash>0)a.clean++
    if(b.arm!=='p')sandBurst(u.x+14,8,18)
   }
  }
  if(a.t>a.end+.1&&a.clean===a.beats.length&&u.hp)return dazeCrab(o,a.kind==='rush'?1.4:1.5)
  if(a.t>late+.2)crabRest(o)
 }else if(a.kind==='snatch'){
  if(crossed(.4)||crossed(.62)||crossed(.84)){crabClack(.3);beep(990,1480,.06,.05)}
  if(crossed(a.end-.2))beep(880,1320,.09,.09)
  if(crossed(a.end)&&u.y>floor-20){
   const met=guardingNow(u);u.clash=0;incoming(10,false,false);crabClack(.5)
   if(u.clash>0)return dazeCrab(o,1.3)
   if(!met&&u.hp){a.took=true;crabSteal(o,'sword')}
  }
  if(a.t>(a.took?a.end+.55:late+.2))crabRest(o)
 }else if(a.kind==='duel'){
  for(const b of a.beats){
   if(crossed(b.at-crabWarn-.03))beep(880,1320,.09,.09)
   if(crossed(b.at-.1))noise(2900,520,.12,.26)
   if(crossed(b.at)&&u.y>floor-24){
    u.clash=0;incoming(15,false,false)
    if(u.clash>0){crabGiveBack(o);return dazeCrab(o,1.15)}
   }
  }
  if(a.t>a.end+.5)crabRest(o)
 }else if(a.kind==='sweep'){
  if(crossed(.12))crabClack(.24)
  for(const at of a.whips){
   if(crossed(at-.62))beep(110,330,.5,.12)
   if(crossed(at-.14))noise(1600,260,.24,.42)
   if(crossed(at)){noise(600,120,.16,.4);sandBurst(u.x+4,16,40);if(u.y>floor-12)incoming(20,true)}
  }
  if(crossed(a.end+.12)){noise(420,90,.14,.34);shakeAge=0;shakeStrength=1.4}
  if(a.t>late+.2)crabRest(o)
 }else if(a.kind==='grab'){
  // Held low and wide open. Whatever is in front of it when it shuts, it keeps.
  if(crossed(.35)||crossed(.6)||crossed(.85)){crabClack(.36);beep(240,130,.08,.09,'square')}
  if(crossed(a.end-.62))beep(110,330,.5,.12)
  if(crossed(a.end)){
   crabClack(.6);shakeAge=0;shakeStrength=2
   if(u.y>floor-12){const held=guardingNow(u);incoming(held?10:15,true,false);if(held&&u.hp){a.took=true;crabSteal(o,'shield')}}
  }
  if(a.t>(a.took?a.end+.55:late+.2))crabRest(o)
 }else if(a.kind==='dazed'){if(a.t>a.length+.25)crabRest(o)}
 else if(a.kind==='break'){
  if(crossed(.1)||crossed(.38)||crossed(.64)){noise(1800,240,.12,.36);shakeAge=0;shakeStrength=1.6;for(let i=0;i<5;i++)crabBit(o.x+Math.random()*34-4,floor-34-Math.random()*20,(Math.random()-.5)*80,-30-Math.random()*50,'#58b4a0','plank')}
  if(crossed(shellOff)){
   o.raged=true;o.surge=0;note('ENRAGED',1.1);shakeAge=0;shakeStrength=5.5;noise(1400,120,.5,.65);beep(180,50,.4,.3,'sawtooth')
   for(let i=0;i<26;i++)crabBit(o.x-26+Math.random()*52,floor-36-Math.random()*24,(Math.random()-.35)*190,-50-Math.random()*130,['#58b4a0','#f09480','#f4e4b4','#2c7c7c'][i%4],'plank')
  }
  if(crossed(1.25)||crossed(1.45)||crossed(1.65))crabClack(.5)
  if(a.t>2.15)crabRest(o)
 }
 if(o.act===a)return
}
function crabRest(o){o.act={kind:'idle',t:0,len:o.raged?.22:.32}}
// What it has taken goes to the small claw, and flies back to him when it is made to let go.
function crabSteal(o,kind){
 const u=player;u.lost=kind;u.swing=0;u.shieldUp=kind==='shield'?0:u.shieldUp;u.boost=false;u.attackQueued=false;u.guard=0;blockInputs.clear()
 o.loot={kind,age:0,from:[u.x+(kind==='sword'?16:11),floor-14]};o.prised=0;o.gloats=0
 noise(4200,1300,.12,.34);beep(620,210,.22,.12,'square')
}
function crabGiveBack(o){
 if(!o.loot||o.loot.back!==undefined)return
 o.loot.from=crabLootAt(o);o.loot.back=0;ringSteel();noise(3000,900,.1,.3)
}
const lootBack=.28
// Whichever claw took it: the shield in the big one, the sword in the small.
function crabTip(o,p,k,l){const near=k==='big'||k==='small',w=p[k],[x,y]=crabTurn([l,-3],w[2]);return [o.x-p.dx-w[0]-(near?x:-x),floor+p.dy+w[1]+y]}
function crabLootAt(o){
 const l=o.loot,p=crabPose(o),hand=l.kind==='shield'?crabTip(o,p,'big',26):crabTip(o,p,'small',19),mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f)
 if(l.back!==undefined){const f=Math.min(1,l.back/lootBack),q=mix(l.from,[player.x+12,player.y-14],f);q[1]-=26*Math.sin(Math.PI*f);return q}
 return mix(l.from,hand,easeStep(l.age,0,.3))
}
function drawCrabLoot(o){
 const l=o.loot;if(!l)return
 const [x,y]=crabLootAt(o),turn=l.back!==undefined&&!reduced.matches?l.back/lootBack*Math.PI*2:0
 c.save();c.translate(round(x),round(y))
 if(l.kind==='sword'){const a=crabPose(o).small[2];drawSword((l.back!==undefined?guardAngle:Math.atan2(Math.sin(a)-.25,-Math.cos(a)))-turn,player.charges>0,time)}
 else{clayBegin(heroSize,-1);drawHeroShield([0,0],true,l.back!==undefined&&!reduced.matches?Math.max(.3,Math.abs(Math.cos(turn))):1);clayShow(0,0)}
 c.restore()
}
function crabContact(u,o){
 const a=o.act,s=a.t;let open=false
 if(a.kind==='snips'||a.kind==='rush'||a.kind==='sweep'||(a.kind==='snatch'||a.kind==='grab')&&!a.took)open=s>a.end+.12&&s<a.end+crabOpenFor[o.raged?1:0]+.03
 if(a.kind==='dazed')open=s<a.length+.04
 if(open){o.hitAt=[u.x+27,16];return 'open'}
 return a.kind==='idle'||(a.kind==='snips'||a.kind==='sweep')&&s<.45?'shut':'busy'
}
function crabClang(o){sparks(player.x+26,floor-18);noise(3400,900,.09,.24);beep(260,180,.09,.1,'square');note('GUARDED',.26);o.knock=0}
function crabStruck(o){if(player.lost==='shield'&&++o.prised>=crabPrise)crabGiveBack(o);noise(1500,300,.08,.3);for(let i=0;i<5;i++)crabBit(player.x+28,floor-16,20+Math.random()*50,-20-Math.random()*50,i%2?'#f0904c':'#9c3226','sand')}
function endCrab(o){crabGiveBack(o);o.end=crabPose({...o,hp:1})}
function crabDanger(o){const a=o.act;return a?.kind==='sweep'&&a.whips.some(w=>a.t>w-.62&&a.t<w)||a?.kind==='grab'&&a.t>a.end-.8&&a.t<a.end}
let crabBits=[]
function crabBit(x,y,vx,vy,color,kind){if(crabBits.length<200)crabBits.push({x,y,vx,vy,color,kind,spin:Math.random()*6,life:kind==='plank'?1.1+Math.random()*.8:kind==='bubble'?1+Math.random():.3+Math.random()*.4})}
function updateCrab(o,dt){
 o.shown=crabPose(o)
 for(const k of ['jolt','knock','surge'])o[k]+=dt
 if(o.loot){o.loot.age+=dt;if(o.loot.back!==undefined&&(o.loot.back+=dt)>=lootBack){o.loot=null;player.lost=null;beep(740,1480,.1,.08)}}
 for(const s of crabBits){
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt
  if(s.kind==='bubble'){s.vx*=1-2*dt;s.vy=-9}else s.vy+=280*dt
  if(s.y>floor-1&&s.kind!=='bubble'){s.y=floor-1;s.vy*=-.3;s.vx*=.6;if(Math.abs(s.vy)<14)s.vy=0}
 }
 crabBits=crabBits.filter(s=>s.life>0)
 if(o.hp&&!reduced.matches&&Math.random()<dt*(o.act?.kind==='dazed'?9:2.2)){const p=crabPose(o);crabBit(o.x-p.dx,floor-12+p.dy,-6-Math.random()*8,-9,'#cfeaf0','bubble')}
 if(!o.hp){
  const hit=t=>deathAge<t&&deathAge+dt>=t
  if(hit(.12)){noise(700,1900,.5,.3);beep(320,120,.6,.12,'sawtooth')}
  if(hit(.98)){shakeAge=0;shakeStrength=4;noise(700,60,.4,.6);beep(96,32,.32,.3);sandBurst(o.x-14,18,40);sandBurst(o.x+16,18,40)}
  if(deathAge>1.2&&deathAge<2.4&&Math.random()<dt*6)crabBit(o.x-25,floor-8,-4,-9,'#cfeaf0','bubble')
 }
}
// Forward, toward the knight, is positive. Each hand is where, how far turned, how far open.
// The big claw works above and in front, the small one below and behind it, and neither ever
// goes through the other's half. Asked to make room, the small one tucks in under its mouth
// and the big one lifts.
const crabArms={wind:[28,-51,-1.5,0],hit:[13,-13,.02,0],wide:[37,-18,-.12,1],shut:[11,-13,.02,.2],drag:[24,-5,.4,.05],low:[22,-4,.12,0],stuck:[30,-5,.34,.1],open:[35,-9,.3,.25],roar:[33,-46,-1.1,1],limp:[35,-7,.2,.35],high:[25,-43,-1.05,0],back:[17,-47,-1.45,0],over:[13,-25,.12,0]}
const crabHands={wind:[14,-13,-.5,0],hit:[22,-13,.02,0],lure:[31,-15,-.3,1],pluck:[22,-14,.02,.2],raise:[33,-24,-1,.05],slash:[10,-21,.2,.05],drag:[19,-5,.3,.05],low:[29,-4,.12,0],stuck:[28,-5,.3,.1],open:[22,-7,-2.7,.3],roar:[38,-15,-.35,1],limp:[22,-6,-2.8,.35],tuck:[24,-10,-2.55,0],under:[22,-7,.02,0]}
const crabSpare={open:[-30,-7,.3,.2],roar:[-27,-38,-1.3,1],limp:[-32,-5,.2,.4]}
const crabMix=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f)
// Two on the side it fights with, and a spare on the other that it only waves about. None is held further out than its arm can reach.
const crabUnder=[[-3.6,4],[1,8.6],[9,10.8],[16,10.4],[25,8.8],[31,3.4],[33.6,-2],[29,-11],[21,-14.6]]
function crabPose(o){
 const p=crabStance(o),now=o.hp?o.act:'down',s=o.hp?o.act?.t:deathAge
 // Out of whatever he was last seen doing, and into this.
 if(o.posed!==now){o.posed=now;o.from=o.shown}
 if(o.from&&player.hp&&s<.16){const f=easeStep(s,0,.16);for(const k in crabRoots)p[k]=crabMix(o.from[k],p[k],f);for(const k of ['dx','dy','tilt','droop'])p[k]=o.from[k]+(p[k]-o.from[k])*f}
 for(const k in crabRoots){const r=crabRoots[k],vx=p[k][0]-r[0],vy=p[k][1]-r[1],d=Math.hypot(vx,vy),most=2*crabReach-1.5;if(d>most){p[k][0]=r[0]+vx*most/d;p[k][1]=r[1]+vy*most/d}}
 // A claw that is down lies on the sand, not in it, and so does he.
 p.dy=Math.min(p.dy,6.5-20*Math.abs(Math.sin(p.tilt)))
 for(const k in crabRoots){const q=p[k],z=k[0]==='b'?1:crabSmall;let low=0;for(const P of crabUnder){const y=crabTurn(P,q[2])[1]*z;if(y>low)low=y}q[1]=Math.min(q[1],-low-p.dy-.5)}
 return p
}
function crabStance(o){
 const calm=reduced.matches?0:1,a=o.act,s=a?.t||0,E=(x,y)=>easeStep(s,x,y),breath=calm*Math.sin(time*2.2)
 const p={dx:0,dy:breath*.7,tilt:0,plant:1,walk:0,stir:0,kick:0,flail:0,look:0,droop:0,shut:0,splay:0,bare:o.raged,big:[31,-34,-.7,0],small:[26,-11,-.15,0],spare:[-27,-30,-1.25,0]}
 const arms=(name,f,who='big')=>{
  if(f<=0)return
  if(who!=='small')p.big=crabMix(p.big,crabArms[name],f)
  if(who!=='big')p.small=crabMix(p.small,crabHands[name],f)
  if(who==='all')p.spare=crabMix(p.spare,crabSpare[name],f)
 }
 // The claw that is not wanted makes room for the one that is.
 const room=(who,f,to='high')=>{if(f>0&&who!=='both')who==='small'?arms(to,f):arms('tuck',f,'small')}
 const snap=f=>{for(const k in crabRoots)p[k][3]*=1-f}
 const loot=()=>{if(o.loot&&o.loot.back===undefined){const k=o.loot.kind==='shield'?'big':'small';p[k][3]=Math.min(p[k][3],.1)}}
 p.big[1]+=breath*.6;p.small[1]+=calm*.6*Math.sin(time*2.2+1.2);p.small[2]+=calm*.05*Math.sin(time*1.7);p.spare[1]+=calm*Math.sin(time*2+2.4)
 if(!o.hp)return crabDeath(o,p,arms)
 if(!player.hp){
  // Two snaps of triumph, with a little dance from side to side.
  const t=deathAge,up=easeStep(t,.3,.5)*(1-easeStep(t,1.7,2));arms('roar',up,'all');p.dx=calm*up*5*Math.sin(t*9);p.walk=t*2.6;p.stir=up*calm;p.plant=0;for(const k of [.62,.92,1.22]){const f=Math.max(0,1-Math.abs(t-k)/.09);snap(f)}
  loot();return p
 }
 if(!a)return p
 const close=a.end+crabOpenFor[o.raged?1:0]
 // Winded, he settles toward the knight with both claws down.
 const settle=f=>{if(f<=0)return;arms('open',f,'all');p.dx+=11*f;p.dy+=4*f;p.tilt+=.05*f;p.droop=.35*f}
 if(a.kind==='idle'){p.stir=calm*.7;p.walk=s*2.4;p.dx=calm*3*Math.sin(s*9);p.plant=0}
 else if(a.beats){
  const snatch=a.kind==='snatch',duel=a.kind==='duel',rush=a.kind==='rush'
  if(rush){
   // Off sideways, claws drumming, and then in again all at once.
   const back=E(.02,.5)*(1-E(rushAt-.42,rushAt-.02));p.dx=-26*back;p.walk=s*4.2;p.stir=calm*(E(0,.1)*(1-E(.5,.6))+E(rushAt-.45,rushAt-.38)*(1-E(rushAt,rushAt+.08)));p.plant=1-back
   for(const k of [.6,.78,.96]){const f=Math.max(0,1-Math.abs(s-k)/.08);p.big[1]-=5*f;p.small[1]+=5*f;p.spare[1]-=6*f;p.dy+=f}
  }
  a.beats.forEach((b,i)=>{
   const d=s-b.at,slow=snatch?1.05:duel?.65:.46,wait=i?Math.min(slow,b.at-a.beats[i-1].at-.12):slow;if(d<-wait||d>.4)return
   const wind=easeStep(d,-wait,-(snatch?.75:Math.min(.3,wait*.7)))*(1-easeStep(d,-crabLunge,0)),go=easeStep(d,-crabLunge,0)*(1-easeStep(d,.1,.32)),hard=b.arm==='p'?.6:1,who=b.arm==='p'?'small':b.arm==='both'?'both':'big'
   room(who,easeStep(d,-wait,-(snatch?.75:Math.min(.3,wait*.7)))*(1-easeStep(d,.12,.34)),duel?'back':'high')
   // Both at once, one comes in over the other.
   if(rush){arms('wind',wind,'both');arms('over',go);arms('under',go,'small')}
   else{arms(snatch?'lure':duel?'raise':'wind',wind,who);arms(snatch?'pluck':duel?'slash':'hit',go,who)}
   if(snatch&&d<0)for(const k of [.4,.62,.84])p.small[3]*=1-.8*Math.max(0,1-Math.abs(s-k)/.07)
   p.dx+=-4*wind*hard+(duel?15:9)*go;p.dy-=2.5*wind*hard;p.tilt+=hard*(-.07*wind+.05*go)
  })
  if(!duel&&!a.took)settle(E(a.end+.1,a.end+.3)*(1-E(close-.06,close+.12)))
 }else if(a.kind==='grab'){
  const d=s-a.end,wind=E(.08,.4)*(1-easeStep(d,-.1,0)),go=easeStep(d,-.1,0)*(1-easeStep(d,.12,.34))
  room('big',Math.max(wind,go));arms('wide',wind);arms('shut',go);if(d<0)for(const k of [.35,.6,.85])p.big[3]*=1-.75*Math.max(0,1-Math.abs(s-k)/.09)
  p.dx+=-7*wind+11*go;p.tilt+=-.05*wind+.05*go;p.dy+=2*wind;p.stir=calm*.4*wind;p.walk=s*3
  if(!a.took)settle(E(a.end+.1,a.end+.3)*(1-E(close-.06,close+.12)))
 }else if(a.kind==='sweep'){
  const w=a.whips.find(x=>s<x+.35)??a.end,d=s-w,again=w!==a.whips[0],wind=easeStep(d,again?-.6:-.72,-.3)*(1-easeStep(d,-.13,-.02)),go=easeStep(d,-.13,0),low=go*(1-easeStep(d,.12,.35))
  p.dy+=5*Math.max(wind,low);const who=a.who??=o.loot&&o.loot.back===undefined?'small':'big';room(who,d<-.13?again?1:easeStep(d,-.72,-.3):w===a.end?1-easeStep(d,.12,.35):1);if(again)arms('low',1,who);arms('drag',wind,who);arms('low',go,who);p.dx+=-8*wind+17*low;p.tilt+=.04*wind
  if(w===a.end&&d>.08){const f=easeStep(d,.08,.2)*(1-E(close-.06,close+.14));settle(f);arms('stuck',f,who)}
 }else if(a.kind==='dazed'){
  const f=E(0,.16)*(1-E(a.length-.02,a.length+.18));arms('limp',f,'all');p.dy+=6*f;p.dx=11*f;p.tilt=calm*f*.05*Math.sin(s*5);p.droop=.6*f+calm*.15*f*Math.sin(s*6);p.look=calm*f*Math.sin(s*5);p.splay=.4*f
 }else if(a.kind==='break'){
  const n=E(0,.12)*(1-E(shellOff-.02,shellOff+.04));p.dx=calm*n*Math.sin(s*70)*1.8;p.dy+=6*n;arms('open',.6*n,'all')
  const up=E(shellOff,shellOff+.14)*(1-E(1.8,2.1));arms('roar',up,'all');p.dy-=5*up;for(const k of [1.25,1.45,1.65]){const f=Math.max(0,1-Math.abs(s-k)/.08);snap(f)}
 }
 loot()
 if(o.knock<.16)p.dx-=2*(1-o.knock/.16)
 if(o.jolt<.18){p.dx-=3.5*(1-o.jolt/.18)**2;p.tilt-=.04*(1-o.jolt/.18)}
 return p
}
// Up on the tips of its legs, then they all go at once and the whole reef comes down.
function crabDeath(o,p,arms){
 const t=deathAge,calm=reduced.matches?0:1,up=easeStep(t,.08,.34),down=t<.72?0:Math.min(1,(t-.72)/.26)**2,bump=t>.98&&t<1.2?Math.sin(Math.PI*(t-.98)/.22):0
 arms('roar',up*(1-down),'all');p.dy=-9*up*(1-down)+11*down-3*bump;p.tilt=calm*up*(1-down)*.09*Math.sin(t*24);p.stir=calm*up*(1-down);p.walk=t*5
 arms('limp',down,'all');p.splay=down;p.droop=down;p.look=.6*down;p.shut=t>1.25?1:0;p.bare=o.raged;return p
}
function crabShadow(o){groundShadow(o.x-crabPose(o).dx,40,0)}
function drawCrabFront(o){
 const a=o.act;c.save()
 if(o.hp&&a&&!finished()){
  const p=crabPose(o)
  if(a.beats)for(const b of a.beats){const f=1-Math.abs(a.t-(b.at-crabWarn))/.12;if(f>0)starGlint(...crabTip(o,p,b.arm==='p'?'small':'big',b.arm==='p'?18:28),f,b.arm==='p'?14:17)}
  if(a.kind==='dazed'&&a.t<a.length){const t=reduced.matches?0:time;for(let i=0;i<4;i++){const q=t*4.6+i*Math.PI/2,x=round(o.x-p.dx+17*Math.cos(q)),y=round(floor-50+4*Math.sin(q)),n=Math.sin(q)>0?2:1;box(x-n,y,2*n+1,1,'#ffdf7a');box(x,y-n,1,2*n+1,'#ffdf7a');box(x,y,1,1,'#ffffff')}}
 }
 for(const s of crabBits){
  c.globalAlpha=Math.min(1,s.life*3)
  if(s.kind==='bubble'){box(s.x-1,s.y,3,1,s.color);box(s.x,s.y-1,1,3,s.color);box(s.x,s.y,1,1,'#3c6a7c')}
  else if(s.kind==='plank'){const q=s.spin+s.life*9,k=Math.cos(q),j=Math.sin(q);for(let i=-3;i<=3;i++)box(s.x+i*k,s.y+i*j-1,2,2,s.color)}
  else{const l=s.life>.3?2:1;box(s.x,s.y,l,l,s.color)}
 }
 if(o.surge<.5&&o.raged){c.globalAlpha=.6*(1-o.surge/.5);const r=16+130*o.surge/.5;for(let i=0;i<48;i++){const q=i*Math.PI/24;box(o.x+Math.cos(q)*r,floor-26+Math.sin(q)*r,3,2,'#ff9a5c')}}
 c.restore()
}
// Moonlight on the water, a slow surf, and something far out with a lamp lit.
function drawBeach(t){
 c.save();c.imageSmoothingEnabled=false
 const s=reduced.matches?0:t
 for(let i=0;i<26;i++){const y=66+(i*7)%30,w=2+((y-62)>>2),x=33+Math.sin(i*2.7)*(3+(y-60)*.42)+Math.sin(s*.7+i)*1.5;c.globalAlpha=.25+.45*Math.max(0,Math.sin(s*1.6+i*1.9));box(x-w/2,y,w,1,i%3?'#7ea6c4':'#cfe6f0')}
 for(let k=0;k<2;k++){const f=((s*.11+k*.5)%1),y=95+round(9*Math.sin(Math.PI*f));c.globalAlpha=.75*Math.sin(Math.PI*f);for(let x=-8;x<152;x+=3){const j=round(1.6*Math.sin(x*.11+k*2)+Math.sin(x*.043+s*.2));box(x,y+j,3,1,k?'#5cc4b4':'#a8dcd8');if((x*7+k)%5<2)box(x,y+j-1,2,1,'#2f8a88')}}
 c.globalAlpha=1;const g=.55+.2*Math.sin(s*2.1);drawGlow(70,53,7,'#4cd8c0',g);drawGlow(33,2,44,'#8ab4d8',.24)
 if(beachArt.complete)c.drawImage(beachArt,-8,-120)
 c.restore()
}
// The claws, shell and coral of the Reef Crab. It faces us and goes at the knight sideways,
// as crabs do, with a big claw and a small one on the near side and a spare on the other.
const crabShellTones=['#2a0c16','#5e1a22','#9c3226','#d05a32','#f0904c','#ffd292'],crabRageTones=['#2a0614','#64101e','#a01c26','#d83a30','#ff7a4a','#ffcc88'],crabPale=['#5a2c2c','#a8685a','#dca088','#f6d2b0','#fff2da']
const crabLimbs=['#2a0c16','#5e1a22','#8c2c26','#b84c2e','#d87840'],crabBelly=['#6a4a44','#b08c74','#e0c49c','#f8e8c4','#fffbe8']
const crabCoral=[['#0c2a30','#1c5058','#2c7c7c','#58b4a0','#a8e4c4'],['#4a1a30','#8c3448','#cc5c60','#f09480','#ffd0b0'],['#5a4c3c','#9c8860','#d4bc84','#f4e4b4','#fffbe0']],barnacle=['#4a4a50','#8c8c84','#ccc8b0','#f4f0d8']
const crabTurn=([x,y],a)=>{const s=Math.sin(a),k=Math.cos(a);return [x*k-y*s,x*s+y*k]}
const crabMid=[0,-22],crabRoots={big:[21,-28],small:[21,-17],spare:[-25,-18]},crabReach=13,crabSmall=.7
// The small ones never should have grown, and did not come in the same colour.
const crabOddTones=['#240a1c','#561838','#8c2c50','#c44c68','#ec7c80','#ffc0a8'],crabOddRage=['#240618','#5c1034','#9c1c44','#d83454','#ff6c70','#ffb898']
const crabSheets={shell:[150,120,75,76],claw:[100,100,50,50]}
function crabBranch(x,y,s,P,k=1){
 rod([[x,y,5*k],[x+s*2*k,y-7*k,4.4*k],[x+s*k,y-15*k,2.8*k]],P,{soft:P[0]});rod([[x+s*2*k,y-6*k,3.6*k],[x+s*7*k,y-11*k,3*k],[x+s*8*k,y-16*k,2]],P,{soft:P[0]});rod([[x+s*k,y-9*k,3*k],[x-s*4*k,y-13*k,2.4*k],[x-s*5*k,y-17*k,1.8]],P,{soft:P[0]})
}
// The whole reef it carries, measured from the middle of the shell. Broken down to stumps
// once it loses its temper.
function crabShell(stage,bare){
 const S=bare?crabRageTones:crabShellTones,[T1,T2,T3]=crabCoral
 for(const [x,y,s,P,k] of [[-17,-12,-1,T1,1.1],[2,-15,1,T2,1.55],[18,-11,1,T3,1]])bare?(rod([[x,y+2,5*k],[x+s,y-3,4.4*k]],P,{soft:P[0]}),markAt(x+s,y-4,P[4])):crabBranch(x,y,s,P,k)
 puff([[-35,1],[-28,-13],[-14,-18],[0,-19],[14,-18],[28,-13],[35,1],[26,8],[0,11],[-26,8]],S,{R:13,gain:1.05,spec:.35,tex:[2,.1],soft:S[0]})
 for(const s of [-1,1])for(const [x,y,l] of [[33,-1,6],[28,-12,5],[20,-16,4]])spike([[s*(x-3),y+1],[s*x,y-1],[s*(x+l*.7),y-l]],4,S.slice(1))
 for(const [x,y,r] of [[-21,-11,2.8],[-5,-15,2.4],[10,-15,2.8],[23,-9,2.2],[-27,-4,2]]){puff([[x-r,y+r*.8],[x-r*.5,y-r],[x+r*.5,y-r],[x+r,y+r*.8]],barnacle,{R:2,soft:S[0]});markAt(x,y-r+1,'#2a2a30')}
 for(const L of [[[-24,-6],[-12,-11],[0,-12]],[[8,-12],[18,-9],[25,-4]]])crease(L,S[5],3)
 // Paler underneath, with a mouth of folding plates.
 puff([[-25,4],[-14,0],[0,-1],[14,0],[25,4],[18,11],[0,15],[-18,11]],crabBelly,{R:7,spec:.2,soft:S[0]})
 slab([[-7,3],[7,3],[8,8],[4,12],[-4,12],[-8,8]],['#1c0814','#38101e'],{R:3,edge:false})
 for(const s of [-1,1]){puff([[s,4],[s*5,3.4],[s*6.4,8],[s*3,12.4],[s,10]],crabBelly.slice(1),{R:2.4,soft:crabBelly[0]});crease([[s*3,5],[s*4,8],[s*3,11]],crabBelly[1])}
 if(stage>0){crease([[-16,-16],[-12,-10],[-17,-5],[-13,1]],'#16060c');crease([[-15,-16],[-11,-10],[-16,-5]],S[5])}
 if(stage>1){crease([[14,-17],[18,-10],[12,-5],[16,1]],'#16060c');crease([[15,-17],[19,-10],[13,-5]],S[5]);crease([[18,-10],[25,-8]],'#16060c')}
 if(stage>2){crease([[0,-19],[-3,-12],[3,-7],[-1,-2]],'#16060c');crease([[1,-19],[-2,-12],[4,-7]],S[5]);slab([[-4,-19],[3,-19.4],[1,-14],[-2,-15]],['#4a1a30','#8c3a50','#c86a74'],{R:2})}
}
// Wrist at the middle, pointing forward. Shut it is a hammer. Open it is after something.
function crabClaw(big,gape,chip,R){
 const k=big?1:crabSmall,q=P=>P.map(([x,y])=>[x*k,y*k]),h=[13,-6],shut=gape<.1,J=P=>q(P.map(([x,y])=>{const [a,b]=crabTurn([x-h[0],y-h[1]],shut?.2:-.12-.9*gape);return [a+h[0],b+h[1]]}))
 slab(q([[12,-4],[20,-3],[20,3],[13,4]]),['#2a0c16','#4a141c'],{R:3,edge:false})
 puff(q([[9,3],[17,3.4],[25,1.4],[32,-2.6],[31,3],[25,8.4],[16,10],[8,9]]),R,{R:5,spec:.3,soft:R[0]})
 if(shut)slab(q([[14,-5],[29,-4],[30,1],[14,5]]),R.slice(0,3),{edge:false})
 puff(J([[8,-5],[12,-13],[21,-14.4],[29,-10],[33.6,-2.6],[27,-5.6],[19,-6.4],[13,-3]]),R,{R:5,spec:.3,soft:R[0]})
 // Shut, the jaws meet and there is not a tooth to be seen.
 if(!shut)for(const [x,y] of [[16.6,3],[21,2],[25.4,.6]])spike(q([[x,y+1.4],[x+.3,y-1.2],[x+.4,y-3]]),3.4,clayIvory)
 if(!shut)for(const [x,y] of [[18,-6.6],[22.6,-6],[27,-4.8]])spike(J([[x,y-1],[x,y+1.6],[x-.2,y+3]]),3.2,clayIvory)
 for(const [P,f] of [[[[29,-1.6],[32.4,-3],[31.6,1.6],[28.4,3.4]],q],[[[29,-9.6],[33.8,-2.4],[29.6,-5]],J]])slab(f(P),['#1c0c14','#3a1a22','#6a3a38'],{R:2,edge:false})
 puff(q([[-3,-4.6],[4,-10.6],[13,-11],[18,-5],[17,5],[9,10.6],[1,8.6],[-3.6,4]]),R,{R:9,gain:1.05,spec:.3,tex:[4,.12],soft:R[0]})
 crease(q([[3,-7],[9,-8.4],[14,-7]]),R[5]);for(const [x,y] of [[5,-3],[9,1],[3,3],[12,-2],[8,5.4]]){markAt(...q([[x,y]])[0],R[5]);markAt(...q([[x+1.2,y+1.2]])[0],R[1])}
 for(const [x,y] of [[2,-10],[8,-12]])spike(q([[x,y+2],[x-.6,y-1],[x-1.4,y-4]]),3.6,crabPale)
 if(big)for(const [x,y,r] of [[-.4,5.6,2],[3.4,7.6,1.7]])puff(q([[x-r,y+r],[x,y-r],[x+r,y+r]]),barnacle,{R:2,soft:R[0]})
 if(chip){crease(q([[15,-9],[11,-4],[14,1],[10,6]]),'#16060c');crease(q([[14,-9],[10,-4],[13,1]]),R[5])}
}
function drawCrab(o){
 const p=crabPose(o),stage=o.hp?wearStage(o.hp):3,rage=p.bare,snap=(v,n=30)=>Math.round(v*n/Math.PI)*Math.PI/n,tilt=snap(p.tilt),L=crabLimbs
 const T=P=>{const [x,y]=crabTurn([P[0]-crabMid[0],P[1]-crabMid[1]],tilt);return [x+crabMid[0]+p.dx,y+crabMid[1]+p.dy]}
 clayBegin(1,-1)
 for(const i of [0,1,2])for(const s of [-1,1]){
  // Three to a side, stepping by turns. Planted feet stay put while he sways over them.
  const at=T([s*(20-i*4),-17]),q=p.walk*6.283+i*2.1+(s>0?0:3.1),foot=[s*(45-i*9+p.splay*(8-i*3))+p.dx*(1-p.plant)+Math.sin(q)*5*p.stir,-Math.max(0,Math.cos(q))*5*p.stir],kick=p.flail*(5+3*Math.sin(p.kick*9+i*2+s))
  const knee=[at[0]+(foot[0]-at[0])*.62+s*3,Math.min(at[1]-1-(2-i)*2+p.splay*9,-3)],f=[foot[0],Math.min(0,foot[1])-kick]
  rod([[at[0],at[1],6],[(at[0]+knee[0])/2,(at[1]+knee[1])/2-1,6.4],[knee[0],knee[1],4.8]],L,{soft:L[0]});rod([[knee[0],knee[1],5],[(knee[0]+f[0])/2+s,(knee[1]+f[1])/2,4],[f[0],f[1],1.2]],L,{soft:L[0]})
 }
 function arm(key){
  // Two stiff lengths and an elbow. It bends; it never stretches.
  const a=p[key],near=key!=='spare',s=near?1:-1,big=key[0]==='b',r=T(crabRoots[key]),h=[a[0]+p.dx,a[1]+p.dy],vx=h[0]-r[0],vy=h[1]-r[1],d=Math.max(.1,Math.hypot(vx,vy)),b=Math.sqrt(Math.max(0,crabReach**2-d*d/4)),w=big?1.05:.78
  const e=[(r[0]+h[0])/2+s*Math.abs(vy)/d*b*.7,Math.min(-4,(r[1]+h[1])/2+Math.max(.35,Math.abs(vx)/d)*b)],R=big?rage?crabRageTones:crabShellTones:rage?crabOddRage:crabOddTones,g=Math.round(a[3]*5)/5
  rod([[r[0],r[1],6.4*w],[(r[0]+e[0])/2,(r[1]+e[1])/2,7.6*w],[e[0],e[1],6*w]],L,{soft:L[0]});rod([[e[0],e[1],6*w],[(e[0]+h[0])/2,(e[1]+h[1])/2,7.4*w],[h[0],h[1],5.4*w]],L,{soft:L[0]})
  clayPress(clayStamp('crabclaw'+(big?1:0)+g+(stage>1?1:0)+rage,1,near?-1:1,()=>crabClaw(big,g,stage>1,R),1,snap(a[2]),crabSheets.claw),...h,R[0])
 }
 arm('spare')
 clayPress(clayStamp('crabshell'+stage+rage,1,-1,()=>crabShell(stage,rage),1,tilt,crabSheets.shell),...T(crabMid),crabLimbs[0])
 for(const s of [-1,1]){
  // Eyes on stalks, always on the knight. One goes blind before the end.
  const u=T([s*6.4,-34]),m=T([s*8.6+p.look*.5,-39+p.droop*5]),v=T([s*9+1.4+p.look*2,-44+p.droop*12]),blind=stage>2&&s<0,S=(rage?crabRageTones:crabShellTones).slice(1),E=p.shut||blind?['#5a2c2c','#a8685a','#c88870']:rage?['#8a1810','#ff4a2c','#ffa050','#fff0c0']:['#8a5a1c','#f0b030','#ffe070','#fffbe0']
  rod([[...u,4.6],[...m,3.6],[...v,3.4]],S,{soft:S[0]});puff([[v[0]-4.3,v[1]],[v[0],v[1]-4.3],[v[0]+4.3,v[1]],[v[0],v[1]+4.3]],E,{R:3,spec:.4,soft:'#2a0c16'})
  if(p.shut||blind)crease([[v[0]-3,v[1]],[v[0]+3,v[1]]],'#2a0c16');else for(const j of [-1,0,1])for(const i of [0,1])markAt(v[0]+1.2+i,v[1]+j,'#14060c')
 }
 arm('small');arm('big')
 c.save();c.beginPath();c.rect(-40,-240,260,240+floor+1);c.clip();clayShow(o.x,floor);c.restore()
}
const beachArt=new Image();beachArt.src='data:image/png;base64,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'
