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
function dazeCrab(o,length){o.act={kind:'dazed',t:0,length};note('STAGGERED',1.2);noise(900,200,.2,.3);beep(190,90,.25,.14,'square')}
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
const crabArms={guard:{near:[36,-15,-.85,0],far:[-21,-37,-1.5,0]},open:{near:[35,-5,.3,.25],small:[32,-25,-.1,.3],far:[-29,-7,.3,.2]},wind:{near:[37,-32,-1.05,0]},hit:{near:[13,-13,.02,0]},
 wide:{near:[37,-17,-.12,1]},shut:{near:[11,-13,.02,.2]},lure:{near:[39,-31,-.6,1]},pluck:{near:[13,-15,.02,.2]},raise:{near:[37,-33,-1.2,.05]},slash:{near:[0,-22,.2,.05]},
 drag:{near:[24,-5,.4,.05]},low:{near:[22,-4,.12,0]},stuck:{near:[30,-4,.34,.1]},roar:{near:[39,-25,-.8,1],small:[25,-50,-1.3,1],far:[-26,-37,-1.3,1]},limp:{near:[34,-4,.2,.35],small:[33,-19,.5,.35],far:[-31,-4,.2,.4]}}
const crabMix=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f)
// There are two to a side. The big one is held low and out in front, the small one above it,
// and each strikes from where it already is. None is held further out than its arm can reach.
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
 const calm=reduced.matches?0:1,a=o.act,s=a?.t||0,G=crabArms,E=(x,y)=>easeStep(s,x,y),breath=calm*Math.sin(time*2.2)
 const p={dx:0,dy:breath*.7,tilt:0,plant:1,walk:0,stir:0,kick:0,flail:0,look:0,droop:0,shut:0,splay:0,bare:o.raged,top:'small',big:[...G.guard.near],small:[26,-41,-.95,0],bigFar:[...G.guard.far],smallFar:[-34,-17,-.7,0]}
 // A pose is for the big claw unless it says otherwise, or has a place for each.
 const arms=(name,f,who='big')=>{
  if(f<=0)return;const g=G[name];if(g.small){p.big=crabMix(p.big,g.near,f);p.small=crabMix(p.small,g.small,f);if(g.far)p.bigFar=crabMix(p.bigFar,g.far,f);return}
  for(const k of who==='both'?['big','small']:[who])p[k]=crabMix(p[k],g.near,f)
 }
 // The claw that is not wanted folds up out of the way of the one that is.
 const fold=(who,f)=>{if(f<=0||who==='both')return;p.top=who;if(who==='small')p.big=crabMix(p.big,[26,-18,-1.4,0],f);else p.small=crabMix(p.small,[20,-45,-1.4,0],f)}
 const snap=f=>{for(const k in crabRoots)p[k][3]*=1-f}
 const loot=()=>{if(o.loot&&o.loot.back===undefined){const k=o.loot.kind==='shield'?'big':'small';p[k][3]=Math.min(p[k][3],.1)}}
 p.big[1]+=breath*.5;p.bigFar[1]-=breath*.5;p.small[1]+=calm*Math.sin(time*2.2+1.2);p.small[2]+=calm*.05*Math.sin(time*1.7);p.smallFar[1]+=calm*Math.sin(time*2+2.4)
 if(!o.hp)return crabDeath(o,p,arms)
 if(!player.hp){
  // Two snaps of triumph, with a little dance from side to side.
  const t=deathAge,up=easeStep(t,.3,.5)*(1-easeStep(t,1.7,2));arms('roar',up);p.dx=calm*up*5*Math.sin(t*9);p.walk=t*2.6;p.stir=up*calm;p.plant=0;for(const k of [.62,.92,1.22]){const f=Math.max(0,1-Math.abs(t-k)/.09);snap(f)}
  loot();return p
 }
 if(!a)return p
 const close=a.end+crabOpenFor[o.raged?1:0]
 // Winded, he settles toward the knight with both claws down.
 const settle=f=>{if(f<=0)return;arms('open',f);p.dx+=11*f;p.dy+=4*f;p.tilt+=.05*f;p.droop=.35*f}
 if(a.kind==='idle'){p.stir=calm*.7;p.walk=s*2.4;p.dx=calm*3*Math.sin(s*9);p.plant=0}
 else if(a.beats){
  const snatch=a.kind==='snatch',duel=a.kind==='duel',rush=a.kind==='rush'
  if(rush){
   // Off sideways, claws drumming, and then in again all at once.
   const back=E(.02,.5)*(1-E(rushAt-.42,rushAt-.02));p.dx=-26*back;p.walk=s*4.2;p.stir=calm*(E(0,.1)*(1-E(.5,.6))+E(rushAt-.45,rushAt-.38)*(1-E(rushAt,rushAt+.08)));p.plant=1-back
   for(const k of [.6,.78,.96]){const f=Math.max(0,1-Math.abs(s-k)/.08);p.big[1]+=6*f;p.small[1]-=5*f;p.bigFar[1]-=6*f;p.dy+=f}
  }
  a.beats.forEach((b,i)=>{
   const d=s-b.at,slow=snatch?1.05:duel?.65:.46,wait=i?Math.min(slow,b.at-a.beats[i-1].at-.12):slow;if(d<-wait||d>.4)return
   const wind=easeStep(d,-wait,-(snatch?.75:Math.min(.3,wait*.7)))*(1-easeStep(d,-crabLunge,0)),go=easeStep(d,-crabLunge,0)*(1-easeStep(d,.1,.32)),hard=b.arm==='p'?.6:1,who=b.arm==='p'?'small':b.arm==='both'?'both':'big'
   fold(who,Math.min(1,easeStep(d,-wait,-(snatch?.75:Math.min(.3,wait*.7))))*(1-easeStep(d,.12,.34)));arms(snatch?'lure':duel?'raise':'wind',wind,who);arms(snatch?'pluck':duel?'slash':'hit',go,who)
   // The small claw is shorter, so it has to come out further.
   if(who!=='big'){p.small[0]+=9*go;if(who==='both')p.small[1]-=12*go+9*wind}
   if(snatch&&d<0)for(const k of [.4,.62,.84])p.small[3]*=1-.8*Math.max(0,1-Math.abs(s-k)/.07)
   p.dx+=-4*wind*hard+(duel?15:9)*go;p.dy-=2.5*wind*hard;p.tilt+=hard*(-.07*wind+.05*go)
  })
  if(!duel&&!a.took)settle(E(a.end+.1,a.end+.3)*(1-E(close-.06,close+.12)))
 }else if(a.kind==='grab'){
  const d=s-a.end,wind=E(.08,.4)*(1-easeStep(d,-.1,0)),go=easeStep(d,-.1,0)*(1-easeStep(d,.12,.34))
  fold('big',Math.max(wind,go));arms('wide',wind);arms('shut',go);if(d<0)for(const k of [.35,.6,.85])p.big[3]*=1-.75*Math.max(0,1-Math.abs(s-k)/.09)
  p.dx+=-7*wind+11*go;p.tilt+=-.05*wind+.05*go;p.dy+=2*wind;p.stir=calm*.4*wind;p.walk=s*3
  if(!a.took)settle(E(a.end+.1,a.end+.3)*(1-E(close-.06,close+.12)))
 }else if(a.kind==='sweep'){
  const w=a.whips.find(x=>s<x+.35)??a.end,d=s-w,again=w!==a.whips[0],wind=easeStep(d,again?-.6:-.72,-.3)*(1-easeStep(d,-.13,-.02)),go=easeStep(d,-.13,0),low=go*(1-easeStep(d,.12,.35))
  p.dy+=5*Math.max(wind,low);const who=a.who??=o.loot&&o.loot.back===undefined?'small':'big';fold(who,d<-.13?again?1:easeStep(d,-.72,-.3):w===a.end?1-easeStep(d,.12,.35):1);if(again)arms('low',1,who);arms('drag',wind,who);arms('low',go,who);if(who==='small')p.small[0]+=7*low;else p.small[1]-=3*wind;p.dx+=-8*wind+17*low;p.tilt+=.04*wind
  if(w===a.end&&d>.08){const f=easeStep(d,.08,.2)*(1-E(close-.06,close+.14));settle(f);arms('stuck',f,who)}
 }else if(a.kind==='dazed'){
  const f=E(0,.16)*(1-E(a.length-.02,a.length+.18));arms('limp',f);p.dy+=6*f;p.dx=11*f;p.tilt=calm*f*.05*Math.sin(s*5);p.droop=.6*f+calm*.15*f*Math.sin(s*6);p.look=calm*f*Math.sin(s*5);p.splay=.4*f
 }else if(a.kind==='break'){
  const n=E(0,.12)*(1-E(shellOff-.02,shellOff+.04));p.dx=calm*n*Math.sin(s*70)*1.8;p.dy+=6*n;arms('open',.6*n)
  const up=E(shellOff,shellOff+.14)*(1-E(1.8,2.1));arms('roar',up);p.dy-=5*up;for(const k of [1.25,1.45,1.65]){const f=Math.max(0,1-Math.abs(s-k)/.08);snap(f)}
 }
 loot()
 if(o.knock<.16)p.dx-=2*(1-o.knock/.16)
 if(o.jolt<.18){p.dx-=3.5*(1-o.jolt/.18)**2;p.tilt-=.04*(1-o.jolt/.18)}
 return p
}
// Up on the tips of its legs, then they all go at once and the whole reef comes down.
function crabDeath(o,p,arms){
 const t=deathAge,calm=reduced.matches?0:1,up=easeStep(t,.08,.34),down=t<.72?0:Math.min(1,(t-.72)/.26)**2,bump=t>.98&&t<1.2?Math.sin(Math.PI*(t-.98)/.22):0
 arms('roar',up*(1-down));p.dy=-9*up*(1-down)+11*down-3*bump;p.tilt=calm*up*(1-down)*.09*Math.sin(t*24);p.stir=calm*up*(1-down);p.walk=t*5
 arms('limp',down);p.splay=down;p.droop=down;p.look=.6*down;p.shut=t>1.25?1:0;p.bare=o.raged;return p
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
// as crabs do, with a big claw and a small one to either side.
const crabShellTones=['#2a0c16','#5e1a22','#9c3226','#d05a32','#f0904c','#ffd292'],crabRageTones=['#2a0614','#64101e','#a01c26','#d83a30','#ff7a4a','#ffcc88'],crabPale=['#5a2c2c','#a8685a','#dca088','#f6d2b0','#fff2da']
const crabLimbs=['#2a0c16','#5e1a22','#8c2c26','#b84c2e','#d87840'],crabBelly=['#6a4a44','#b08c74','#e0c49c','#f8e8c4','#fffbe8']
const crabCoral=[['#0c2a30','#1c5058','#2c7c7c','#58b4a0','#a8e4c4'],['#4a1a30','#8c3448','#cc5c60','#f09480','#ffd0b0'],['#5a4c3c','#9c8860','#d4bc84','#f4e4b4','#fffbe0']],barnacle=['#4a4a50','#8c8c84','#ccc8b0','#f4f0d8']
const crabTurn=([x,y],a)=>{const s=Math.sin(a),k=Math.cos(a);return [x*k-y*s,x*s+y*k]}
const crabMid=[0,-22],crabRoots={big:[23,-21],small:[19,-31],bigFar:[-23,-23],smallFar:[-25,-18]},crabReach=13,crabSmall=.7
// The second pair never should have grown, and did not come in the same colour.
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
  const a=p[key],near=key==='big'||key==='small',s=near?1:-1,big=key[0]==='b',r=T(crabRoots[key]),h=[a[0]+p.dx,a[1]+p.dy],vx=h[0]-r[0],vy=h[1]-r[1],d=Math.max(.1,Math.hypot(vx,vy)),b=Math.sqrt(Math.max(0,crabReach**2-d*d/4)),w=big?1.05:.78
  const e=[(r[0]+h[0])/2+s*Math.abs(vy)/d*b*.7,Math.min(-4,(r[1]+h[1])/2+Math.max(.35,Math.abs(vx)/d)*b)],R=big?rage?crabRageTones:crabShellTones:rage?crabOddRage:crabOddTones,g=Math.round(a[3]*5)/5
  rod([[r[0],r[1],6.4*w],[(r[0]+e[0])/2,(r[1]+e[1])/2,7.6*w],[e[0],e[1],6*w]],L,{soft:L[0]});rod([[e[0],e[1],6*w],[(e[0]+h[0])/2,(e[1]+h[1])/2,7.4*w],[h[0],h[1],5.4*w]],L,{soft:L[0]})
  clayPress(clayStamp('crabclaw'+(big?1:0)+g+(stage>1?1:0)+rage,1,near?-1:1,()=>crabClaw(big,g,stage>1,R),1,snap(a[2]),crabSheets.claw),...h,R[0])
 }
 arm('bigFar');arm('smallFar')
 clayPress(clayStamp('crabshell'+stage+rage,1,-1,()=>crabShell(stage,rage),1,tilt,crabSheets.shell),...T(crabMid),crabLimbs[0])
 for(const s of [-1,1]){
  // Eyes on stalks, always on the knight. One goes blind before the end.
  const u=T([s*6.4,-34]),m=T([s*8.6+p.look*.5,-39+p.droop*5]),v=T([s*9+1.4+p.look*2,-44+p.droop*12]),blind=stage>2&&s<0,S=(rage?crabRageTones:crabShellTones).slice(1),E=p.shut||blind?['#5a2c2c','#a8685a','#c88870']:rage?['#8a1810','#ff4a2c','#ffa050','#fff0c0']:['#8a5a1c','#f0b030','#ffe070','#fffbe0']
  rod([[...u,4.6],[...m,3.6],[...v,3.4]],S,{soft:S[0]});puff([[v[0]-4.3,v[1]],[v[0],v[1]-4.3],[v[0]+4.3,v[1]],[v[0],v[1]+4.3]],E,{R:3,spec:.4,soft:'#2a0c16'})
  if(p.shut||blind)crease([[v[0]-3,v[1]],[v[0]+3,v[1]]],'#2a0c16');else for(const j of [-1,0,1])for(const i of [0,1])markAt(v[0]+1.2+i,v[1]+j,'#14060c')
 }
 for(const k of p.top==='big'?['small','big']:['big','small'])arm(k)
 c.save();c.beginPath();c.rect(-40,-240,260,240+floor+1);c.clip();clayShow(o.x,floor);c.restore()
}
const beachArt=new Image();beachArt.src='data:image/png;base64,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'
