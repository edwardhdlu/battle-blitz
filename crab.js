// The Reef Crab. It wears the wreck of a boat, keel up, and guards itself with its claws.
// Its own trick is the clamp: a claw closes on the shield and will not let go. Whoever is
// still holding on when it crabHeaves gets thrown. Whoever lets go at that moment sends it
// over backwards. Half beaten, it leaves the boat behind.
// It is a thief as well. Hang on to the shield too long and it keeps it, and its small claw
// is quick enough to pluck the sword out of his hand. Each is won back with the other: hit
// it hard enough and it drops the shield, parry his own sword and it loses its grip.
const crabX=99,crabKnight=42,crabHP=620
const crabSets=[
 [[['p',1],['p',1.42],['c',2.2]],[['p',1],['c',1.72]],[['c',1.1],['p',1.8],['p',2.14]]],
 [[['p',.85],['p',1.17],['p',1.49],['c',2.15]],[['c',.95],['p',1.55],['p',1.87],['c',2.5]],[['p',.85],['c',1.5],['p',2.12],['p',2.44]]]
]
const crabBags=[['snips','clamp','sweep','snatch'],['snips','rush','clamp','sweep','snatch']]
const snatchAt=[1.3,1.15],crabDuels=[[[1.05],[1.05,1.75]],[[.95,1.45],[.9,1.6,2.05]]],crabPrise=2
const clampAt=1.2,crabHeaves=[[1.05,1.5],[.95,1.6]],crabLetGo=[.2,.32],crabWhip=1.12,crabWhipGap=.95,rushAt=1.65,shellOff=.95,crabOpenFor=[1.1,.95]
function startCrab(o){
 slamBeats=[];comboTimes=[];slamTime=Infinity;openingStart=Infinity;openingLength=0;cycleTime=Infinity
 o.clock=0;o.act={kind:'idle',t:0,len:.45}
}
function nextCrabAct(o){
 player.x=crabKnight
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
 if(kind==='clamp'){a.heave=crabHeaves[r][Math.floor(Math.random()*2)];a.end=Infinity}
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
   if(crossed(b.at-.2))beep(880,1320,.09,.09)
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
   if(crossed(b.at-.2))beep(880,1320,.09,.09)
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
 }else if(a.kind==='clamp')clampShield(o,a,crossed,dt)
 else if(a.kind==='tipped'){
  if(crossed(.4)){shakeAge=0;shakeStrength=3.4;noise(700,70,.34,.5);beep(96,34,.26,.28);sandBurst(o.x+26,18,44)}
  for(const t of [.7,1,1.3,1.6,1.9])if(crossed(t))crabClack(.1)
  if(crossed(a.length+.12)){noise(700,120,.16,.3);sandBurst(o.x,10,22)}
  if(a.t>a.length+.5)crabRest(o)
 }else if(a.kind==='dazed'){if(a.t>a.length+.25)crabRest(o)}
 else if(a.kind==='break'){
  if(crossed(.1)||crossed(.38)||crossed(.64)){noise(1800,240,.12,.36);shakeAge=0;shakeStrength=1.6;for(let i=0;i<5;i++)crabBit(o.x+Math.random()*34-4,floor-30-Math.random()*26,(Math.random()-.5)*80,-30-Math.random()*50,'#6a5a4a','plank')}
  if(crossed(shellOff)){
   o.raged=true;o.surge=0;note('ENRAGED',1.1);shakeAge=0;shakeStrength=5.5;noise(1400,120,.5,.65);beep(180,50,.4,.3,'sawtooth')
   for(let i=0;i<26;i++)crabBit(o.x-6+Math.random()*46,floor-18-Math.random()*42,(Math.random()-.35)*190,-50-Math.random()*130,['#48403f','#6a5a4a','#8c7858','#2c6464'][i%4],'plank')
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
function crabLootAt(o){
 const l=o.loot,p=crabPose(o),w=p.small,[x,y]=crabTurn([25,-3],w[2]),hand=[o.x-p.dx-w[0]-x,floor+p.dy+w[1]+y],mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f)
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
// The clamp. Once it has hold, only the shield hand matters.
function clampShield(o,a,crossed,dt){
 const u=player,t=a.t
 if(crossed(.15)||crossed(.42)||crossed(.69))crabClack(.26)
 if(crossed(clampAt)){
  if(guardingNow(u)){
   // Met at the perfect moment the claw is knocked aside, but only if he does not hang on.
   const perfect=u.sharp&&u.guard>=guardWindow-perfectWindow;if(perfect)incoming(0,false,false)
   else{u.guardAge=Infinity;note('BLOCK',.25);beep(380,160,.09,.15)}
   shakeAge=0;shakeStrength=2.4;crabClack(.6);beep(150,60,.12,.2);a.held=true;a.perfect=perfect
  }else{incoming(20,false,false);crabClack(.6);a.gone=t;a.fail=1}
 }
 if(a.held&&a.gone===undefined){
  const age=t-clampAt,hold=blockInputs.size>0&&u.hp;u.regen=0;if(hold)u.guard=Math.max(u.guard,.03)
  const when=clampAt+a.heave
  for(let k=.16;k<a.heave;k+=.24)if(crossed(clampAt+k)){noise(2600,1400,.06,.12);beep(150+60*k,170+80*k,.12,.05,'sawtooth')}
  if(crossed(when-crabLetGo[0])){beep(880,1320,.09,.1);noise(300,1100,.3,.24)}
  u.x=crabKnight+clampPull(o,a)
  if(!hold){
   if(age>=a.heave-crabLetGo[0]-.03){u.guard=0;blockInputs.clear();u.x=crabKnight;o.act={kind:'tipped',t:0,length:o.raged?1.5:1.65};noise(500,1700,.24,.4);note('STAGGERED',1.2);crabClack(.4);return}
   u.guard=0;a.gone=t;u.x=crabKnight
   // Straight off again and it only slips. Later, it has the grip to make it hurt.
   if(age>.32){incoming(10,true,false);crabClack(.6);a.fail=1}else noise(2200,700,.1,.24)
  }else if(age>a.heave+crabLetGo[1]){
   u.guard=0;blockInputs.clear();a.gone=t;a.fail=2;u.x=crabKnight;incoming(10,true,false);if(u.hp)crabSteal(o,'shield');noise(1300,160,.26,.5);beep(130,40,.2,.28);sandBurst(u.x,14,30);shakeAge=0;shakeStrength=3.4
  }
 }
 if(a.gone!==undefined&&t>a.gone+(a.fail?.75:.6))crabRest(o)
}
// How far it has dragged him toward it, in short hauls.
function clampPull(o,a){
 const age=a.t-clampAt,f=age/a.heave;return reduced.matches?0:Math.max(0,3*Math.min(1,f)+1.1*Math.sin(age*22)*Math.min(1,age*3)+4*easeStep(age,a.heave-crabLetGo[0],a.heave+.1))
}
function crabContact(u,o){
 const a=o.act,s=a.t;let open=false
 if(a.kind==='snips'||a.kind==='rush'||a.kind==='sweep'||a.kind==='snatch'&&!a.took)open=s>a.end+.12&&s<a.end+crabOpenFor[o.raged?1:0]+.03
 if(a.kind==='tipped')open=s>.16&&s<a.length+.1
 if(a.kind==='dazed')open=s<a.length+.04
 if(open){o.hitAt=[u.x+27,a.kind==='tipped'?26:16];return 'open'}
 return a.kind==='idle'||(a.kind==='snips'||a.kind==='sweep')&&s<.45?'shut':'busy'
}
function crabClang(o){sparks(o.x-31,floor-20);noise(3400,900,.09,.24);beep(260,180,.09,.1,'square');note('GUARDED',.26);o.knock=0}
function crabStruck(o){if(player.lost==='shield'&&++o.prised>=crabPrise)crabGiveBack(o);noise(1500,300,.08,.3);for(let i=0;i<5;i++)crabBit(player.x+28,floor-16,20+Math.random()*50,-20-Math.random()*50,i%2?'#f0904c':'#9c3226','sand')}
function endCrab(o){player.x=crabKnight;crabGiveBack(o);o.end=crabPose({...o,hp:1})}
function crabDanger(o){const a=o.act;return a?.kind==='sweep'&&a.whips.some(w=>a.t>w-.62&&a.t<w)}
let crabBits=[]
function crabBit(x,y,vx,vy,color,kind){if(crabBits.length<200)crabBits.push({x,y,vx,vy,color,kind,spin:Math.random()*6,life:kind==='plank'?1.1+Math.random()*.8:kind==='bubble'?1+Math.random():.3+Math.random()*.4})}
function updateCrab(o,dt){
 for(const k of ['jolt','knock','surge'])o[k]+=dt
 if(o.loot){o.loot.age+=dt;if(o.loot.back!==undefined&&(o.loot.back+=dt)>=lootBack){o.loot=null;player.lost=null;beep(740,1480,.1,.08)}}
 for(const s of crabBits){
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt
  if(s.kind==='bubble'){s.vx*=1-2*dt;s.vy=-9}else s.vy+=280*dt
  if(s.y>floor-1&&s.kind!=='bubble'){s.y=floor-1;s.vy*=-.3;s.vx*=.6;if(Math.abs(s.vy)<14)s.vy=0}
 }
 crabBits=crabBits.filter(s=>s.life>0)
 if(o.hp&&!reduced.matches&&Math.random()<dt*(o.act?.kind==='dazed'||o.act?.kind==='tipped'?9:2.2)){const p=crabPose(o);crabBit(o.x-23-p.dx,floor-17+p.dy+(p.tilt<-.3?-22:0),-6-Math.random()*8,-9,'#cfeaf0','bubble')}
 if(!o.hp){
  const hit=t=>deathAge<t&&deathAge+dt>=t
  if(hit(.12)){noise(700,1900,.5,.3);beep(320,120,.6,.12,'sawtooth')}
  if(hit(.98)){shakeAge=0;shakeStrength=4;noise(700,60,.4,.6);beep(96,32,.32,.3);sandBurst(o.x-14,18,40);sandBurst(o.x+16,18,40)}
  if(deathAge>1.2&&deathAge<2.4&&Math.random()<dt*6)crabBit(o.x-25,floor-8,-4,-9,'#cfeaf0','bubble')
 }
}
const crabArms={guard:{big:[14,-5,-.4,.15],small:[29,-27,-.75,.2]},open:{big:[18,-6,.3,.2],small:[23,-9,.35,.25]},wind:{big:[30,-31,-1,1],small:[30,-36,-1.2,.9]},hit:{big:[10,-8,.02,0],small:[18,-14,.02,0]},
 gape:{big:[14,-8,-.25,1],small:[26,-37,-1.5,.5]},grip:{big:[14,-9,.02,.42],small:[27,-35,-1.3,.5]},drag:{big:[6,-7,.5,.25],small:[28,-33,-1.2,.2]},low:{big:[21,-4,.12,0],small:[28,-32,-1.1,.2]},stuck:{big:[21,-3,.45,.1],small:[22,-10,.4,.3]},
 lure:{big:[14,-5,.35,.1],small:[31,-39,-.75,1]},pluck:{big:[12,-5,.35,.1],small:[20,-17,.02,0]},raise:{big:[14,-5,.35,.1],small:[30,-37,-1.45,.1]},slash:{big:[12,-5,.35,.1],small:[9,-24,.25,.1]},
 roar:{big:[33,-28,-.95,.85],small:[20,-42,-1.75,.85]},flung:{big:[24,-44,-1.1,.7],small:[4,-56,-2.1,.7]},limp:{big:[22,-4,.2,.35],small:[27,-5,.12,.4]}}
const crabMix=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f)
// No claw is ever held further out than its arm can reach.
function crabPose(o){
 const p=crabStance(o)
 for(const [i,k] of [[0,'big'],[1,'small']]){
  const r=crabRoots[i],[x,y]=crabTurn([r[0]-crabMid[0],r[1]-crabMid[1]],p.tilt),s=[x+crabMid[0],y+crabMid[1]],vx=p[k][0]-s[0],vy=p[k][1]-s[1],d=Math.hypot(vx,vy),most=2*crabArm[i]-1.5
  if(d>most){p[k][0]=s[0]+vx*most/d;p[k][1]=s[1]+vy*most/d}
 }
 return p
}
function crabStance(o){
 const calm=reduced.matches?0:1,a=o.act,s=a?.t||0,G=crabArms,E=(x,y)=>easeStep(s,x,y),breath=calm*Math.sin(time*2.2)
 const p={dx:0,dy:breath*.7,tilt:0,shake:0,legs:0,plant:1,walk:0,stir:0,kick:0,flail:0,curl:0,look:0,droop:0,shut:0,bare:o.raged,big:[...G.guard.big],small:[...G.guard.small]}
 const arms=(name,f,which='bs')=>{if(f<=0)return;if(which.includes('b'))p.big=crabMix(p.big,G[name].big,f);if(which.includes('s'))p.small=crabMix(p.small,G[name].small,f)}
 p.big[1]+=breath*.5;p.small[1]-=breath*.5
 if(!o.hp)return crabDeath(o,p,arms)
 if(!player.hp){
  // Two snaps of triumph, and then it settles down to wait for the tide.
  const t=deathAge,up=easeStep(t,.3,.5)*(1-easeStep(t,1.5,1.8));arms('roar',up);for(const k of [.62,.92,1.22]){const f=Math.max(0,1-Math.abs(t-k)/.09);p.big[3]*=1-f;p.small[3]*=1-f}return p
 }
 if(!a)return p
 if(a.kind==='idle'){p.stir=calm*.5;p.walk=s*2.2}
 else if(a.kind==='snips'||a.kind==='rush'||a.kind==='snatch'||a.kind==='duel'){
  const snatch=a.kind==='snatch',duel=a.kind==='duel',rush=a.kind==='rush',close=a.end+crabOpenFor[o.raged?1:0]
  if(rush){
   // Back up, drum the claws, and then come in all at once.
   const back=E(.02,.5)*(1-E(rushAt-.42,rushAt-.02));p.dx=-27*back;p.walk=s*3.4;p.stir=calm*(E(0,.1)*(1-E(.5,.6))+E(rushAt-.45,rushAt-.38)*(1-E(rushAt,rushAt+.08)))
   for(const k of [.6,.78,.96]){const f=Math.max(0,1-Math.abs(s-k)/.08);p.big[1]+=6*f;p.small[1]-=6*f;p.dy+=f}
   p.plant=1-back
  }
  a.beats.forEach((b,i)=>{
   const d=s-b.at,slow=snatch?1.05:duel?.65:.46,wait=i?Math.min(slow,b.at-a.beats[i-1].at-.12):slow,which=b.arm==='p'?'s':b.arm==='c'?'b':'bs'
   if(d<-wait||d>.4)return
   const wind=easeStep(d,-wait,-(snatch?.75:Math.min(.2,wait*.5))),go=easeStep(d,-.1,0),back=easeStep(d,.1,.32)
   const both=snatch||duel?'bs':which;arms(snatch?'lure':duel?'raise':'wind',wind*(1-go),both);arms(snatch?'pluck':duel?'slash':'hit',go*(1-back),both);if(b.arm!=='c'&&go*(1-back)>.25)p.lead=true
   if(snatch&&d<0)for(const k of [.4,.62,.84])p.small[3]*=1-.75*Math.max(0,1-Math.abs(s-k)/.07)
   const heavy=b.arm==='p'?.45:1;p.tilt+=heavy*(-.13*wind*(1-go)+.1*go*(1-back));p.dx+=heavy*(-3*wind*(1-go)+3*go*(1-back));p.dy-=heavy*2*wind*(1-go)
  })
  const f=duel||a.took?0:E(a.end+.1,a.end+.3)*(1-E(close-.06,close+.12));arms('open',f);p.tilt+=.07*f;p.dx+=5*f;p.dy+=2*f;p.droop=.3*f
 }else if(a.kind==='sweep'){
  const w=a.whips.find(x=>s<x+.26)??a.end,d=s-w,again=w!==a.whips[0],close=a.end+crabOpenFor[o.raged?1:0]
  const wind=easeStep(d,again?-.6:-.72,-.3)*(1-easeStep(d,-.13,-.02)),go=easeStep(d,-.13,0)
  p.dy+=5*Math.max(wind,go*(1-easeStep(d,.1,.3)));p.tilt+=.05*wind+.1*go*(1-easeStep(d,.1,.3))
  arms('drag',wind);arms('low',go);p.dx+=-5*wind+8*go*(1-easeStep(d,.12,.35))
  if(w===a.end&&d>.08){const f=easeStep(d,.08,.2)*(1-E(close-.06,close+.14));arms('stuck',f);p.dx+=4*f;p.tilt+=.08*f;if(s>close-.3&&s<close)p.shake=calm*Math.sin(s*60)*.7
   if(s>close)arms('guard',E(close,close+.14))}
 }else if(a.kind==='clamp'){
  const d=s-clampAt,gone=a.gone??1e6
  // The claw opens far wider than for any snap, and works twice before it comes.
  let g=E(.06,.4);arms('gape',g*(1-easeStep(d,-.12,0)));if(d<0)for(const k of [.42,.69])p.big[3]*=1-.55*Math.max(0,1-Math.abs(s-k)/.09)
  p.tilt=-.1*g*(1-easeStep(d,-.12,0));p.dx=-4*g*(1-easeStep(d,-.14,0))
  if(d>-.12){
   const on=easeStep(d,-.12,0)*(1-easeStep(s,gone,gone+.2));arms('grip',on);p.dx+=6*on
   if(a.held&&a.gone===undefined){
    const pull=clampPull(o,a),lean=easeStep(d,.1,a.heave-crabLetGo[0])*.09+.27*easeStep(d,a.heave-crabLetGo[0],a.heave+.1);p.tilt-=lean;p.dx-=pull;p.big[0]+=lean*8;p.shake=calm*Math.sin(s*46)*.6;p.stir=calm*.6;p.walk=s*3
   }
   if(a.fail){const f=easeStep(s,gone,gone+.12)*(1-easeStep(s,gone+.4,gone+.7));arms('roar',f*.8);p.tilt-=.12*f}
  }
 }else if(a.kind==='tipped'){
  // Nothing on the other end. Over it goes, and it takes some getting up.
  const over=Math.min(1,s/.4)**1.7*(1-E(a.length+.06,a.length+.36)),bump=s>.4&&s<.66?Math.sin(Math.PI*(s-.4)/.26):0,far=o.raged?-.95:-.66
  p.tilt=far*over+.1*bump+calm*(s>.66?.035*Math.sin(s*7)*over:0);p.legs=over;p.flail=calm*over;p.kick=s;p.dx=6*over;p.dy=(o.raged?7:17)*over;arms('flung',over);p.big[1]+=calm*over*3*Math.sin(s*9);p.small[1]+=calm*over*3*Math.cos(s*8);p.droop=.25*over
 }else if(a.kind==='dazed'){
  const f=E(0,.16)*(1-E(a.length-.02,a.length+.18));arms('limp',f);p.dy+=4*f;p.dx=6*f;p.tilt=.06*f+calm*f*.03*Math.sin(s*5);p.droop=.6*f+calm*.15*f*Math.sin(s*6);p.look=calm*f*Math.sin(s*5)
 }else if(a.kind==='break'){
  const n=E(0,.12)*(1-E(shellOff-.02,shellOff+.04));p.shake=calm*n*Math.sin(s*70)*1.8;p.dy+=5*n;p.tilt=.06*n;arms('open',.6*n)
  const up=E(shellOff,shellOff+.14)*(1-E(1.8,2.1));arms('roar',up);p.dy-=5*up;p.tilt-=.2*up;for(const k of [1.25,1.45,1.65]){const f=Math.max(0,1-Math.abs(s-k)/.08);p.big[3]*=1-f;p.small[3]*=1-f}
 }
 if(o.loot&&o.loot.back===undefined)p.small[3]=Math.min(p.small[3],.1)
 if(o.knock<.16){p.dx-=2*(1-o.knock/.16)}
 if(o.jolt<.18){p.dx-=3.5*(1-o.jolt/.18)**2;p.tilt-=.05*(1-o.jolt/.18)}
 return p
}
// It rears up, hangs there, and comes down flat with every leg going its own way.
function crabDeath(o,p,arms){
 const t=deathAge,calm=reduced.matches?0:1,up=easeStep(t,.08,.34),down=t<.72?0:Math.min(1,(t-.72)/.26)**2,bump=t>.98&&t<1.2?Math.sin(Math.PI*(t-.98)/.22):0
 arms('roar',up*(1-down));p.tilt=-.62*up*(1-down)+calm*up*(1-down)*.05*Math.sin(t*26);p.legs=.7*up*(1-down);p.flail=calm*up*(1-down);p.kick=t*1.4
 arms('limp',down);p.dy=9*down-2.4*bump;p.dx=5*down;p.splay=down;p.droop=1.1*down;p.look=.6*down;p.shut=t>1.25?1:0;p.bare=o.raged;return p
}
function crabShadow(o){const p=crabPose(o);groundShadow(o.x-p.dx+(p.bare?6:14),p.bare?30:38,0)}
function drawCrabHull(o){
 // The boat it threw off, going over the back of it.
 const a=o.act;if(a?.kind!=='break'||a.t<shellOff)return
 const f=(a.t-shellOff)/.75;if(f>1)return
 const turn=Math.round((-1.9*f)*8)/8,s=clayStamp('crabhull1',1,-1,()=>crabHull(1),1,turn,crabSheets.hull)
 c.save();c.imageSmoothingEnabled=false;c.drawImage(clayPicture(s),round(o.x+10+64*f)-s.ox,round(floor-22-54*Math.sin(Math.PI*Math.min(1,f*.8))+20*f)-s.oy);c.restore()
}
function drawCrabFront(o){
 const a=o.act;c.save()
 if(o.loot?.back===undefined)drawCrabLoot(o)
 if(o.hp&&a&&!finished()){
  const p=crabPose(o)
  if(a.beats)for(const b of a.beats){const f=1-Math.abs(a.t-(b.at-.17))/.11;if(f>0){const w=b.arm==='p'?p.small:p.big,l=b.arm==='p'?22:28,[x,y]=crabTurn([l,-4],w[2]);starGlint(o.x-p.dx-w[0]-x,floor+p.dy+w[1]+y,f,b.arm==='p'?14:17)}}
  if(a.held&&a.gone===undefined){
   const x=player.x+13,y=floor-15
   if(!reduced.matches&&Math.random()<.5)crabBit(x,y,(Math.random()-.3)*60,-20-Math.random()*40,Math.random()<.5?'#fff0b0':'#ffb04a','sand')
  }
  if((a.kind==='dazed'&&a.t<a.length||a.kind==='tipped'&&a.t>.5&&a.t<a.length)){const t=reduced.matches?0:time;for(let i=0;i<4;i++){const q=t*4.6+i*Math.PI/2,x=round(o.x-(a.kind==='tipped'?14:26)+15*Math.cos(q)),y=round(floor-(a.kind==='tipped'?52:44)+4*Math.sin(q)),n=Math.sin(q)>0?2:1;box(x-n,y,2*n+1,1,'#ffdf7a');box(x,y-n,1,2*n+1,'#ffdf7a');box(x,y,1,1,'#ffffff')}}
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
const crabShellTones=['#2a0c16','#5e1a22','#9c3226','#d05a32','#f0904c','#ffd292'],crabPale=['#5a2c2c','#a8685a','#dca088','#f6d2b0','#fff2da'],crabDim=['#1c0a14','#5a1c20','#8c3024','#b84c2c','#d87840']
// The claws are the bright part. Shell and legs are dark, and the face is pale, so that each
// can be told from the others at a glance.
const crabCoat=['#160a1c','#34142e','#5c2244','#8a3854','#b85c66','#eaa08c'],crabLegs=['#160a1c','#2e1230','#4c1e40','#6e3050','#94485c'],crabFar=['#120818','#241026','#3a1834','#522644','#6a3650'],crabFace=['#3a2c38','#786a5c','#b2a47e','#dccf9c','#f8f0cc']
const wreckWood=['#12131c','#2a2832','#48403f','#6a5a4a','#8c7858','#b4a078'],wreckPaint=['#10242c','#1c4048','#2c6464','#4c8c80','#84b49c'],barnacle=['#4a4a50','#8c8c84','#ccc8b0','#f4f0d8'],softPink=['#4a1a30','#8c3a50','#c86a74','#eca094','#ffd4bc']
// Everything on the crab is measured from the middle of its body, so that all of it can be
// tipped together. Forward, toward the knight, is positive.
const crabMid=[0,-15]
const crabFrom=P=>P.map(([x,y])=>[x-crabMid[0],y-crabMid[1]])
const crabTurn=([x,y],a)=>{const s=Math.sin(a),k=Math.cos(a);return [x*k-y*s,x*s+y*k]}
function crabHull(stage){
 const q=crabFrom,W=wreckWood
 // A mast it has never managed to shake off, and what is left of the sail.
 rod(q([[-15,-56],[-11,-74],[-8,-89]]).map(([x,y])=>[x,y,4]),W,{soft:W[0]});spike(q([[-8,-88],[-7,-91],[-7.4,-95]]),4,W);rod(q([[-19,-78],[-10,-79],[0,-81]]).map(([x,y])=>[x,y,2.6]),W,{soft:W[0]})
 slab(q([[-19,-77],[0,-80],[-1,-72],[-3,-68],[-4,-72],[-7,-61],[-9,-67],[-12,-58],[-14,-66],[-17,-62],[-18,-70]]),['#191a26','#2a2c3c','#40445a','#5a607a'],{R:5,tex:[3,.2],soft:W[0]});crease(q([[-9,-78],[-10,-70],[-9,-66]]),'#191a26')
 // The hull, keel up, planks running back to the bow.
 slab(q([[14,-19],[18,-24],[13,-28],[19,-34],[13.4,-39],[16,-46],[8,-48],[9,-55],[-1,-58],[-13,-60],[-26,-55],[-37,-44],[-45,-29],[-48,-13],[-36,-11],[-16,-14],[0,-16]]),W,{R:17,gain:1.04,tex:[6,.12],soft:W[0]})
 slab(q([[17.6,-34],[13.6,-38.6],[-13,-42],[-33,-35],[-46,-22],[-47,-17],[-32,-28.6],[-13,-35]]),wreckPaint,{R:8,tex:[7,.3],edge:false})
 for(const L of [[[13,-27.6],[-14,-27.4],[-34,-21],[-46,-14]],[[17,-34],[-13,-35],[-33,-28],[-46,-17]],[[13,-39],[-13,-42],[-33,-35],[-46,-21]],[[14,-47],[-11,-51],[-28,-45],[-41,-31]]]){crease(q(L),W[0]);crease(q(L).map(([x,y])=>[x,y+1]),W[4],4)}
 for(const [x,y] of [[8,-30.6],[9,-43],[-8,-31],[-9,-46],[-22,-30],[-26,-39],[-36,-24],[4,-20],[-18,-20]]){markAt(...q([[x,y]])[0],W[0]);markAt(...q([[x-1,y-1]])[0],W[5])}
 rod(q([[8,-56],[-1,-60],[-13,-62],[-27,-57],[-39,-45],[-47,-29],[-50,-12]]).map(([x,y])=>[x,y,4.4]),W,{spec:.2,soft:W[0]})
 // A hole someone once tried to mend.
 slab(q([[-24,-36],[-15,-39],[-10,-33],[-14,-26],[-23,-27]]),['#08080e','#14121a'],{R:3});for(const L of [[[-27,-37],[-8,-29]],[[-25,-27],[-11,-38]]])rod(q(L).map(([x,y])=>[x,y,3]),W.slice(1),{soft:W[0]})
 if(stage>0){for(const L of [[[4,-56],[1,-49],[5,-44],[1,-37],[4,-31]],[[1,-49],[-5,-46]],[[-33,-48],[-30,-41],[-34,-36]]]){crease(q(L),'#08080e');crease(q(L).map(([x,y])=>[x+1,y]),W[5])}slab(q([[-3,-25],[6,-26],[8,-21],[2,-18.6],[-5,-20]]),['#08080e','#14121a'],{R:3})}
 for(const [x,y,r] of [[-40,-19,2.6],[-36,-15.4,2.2],[-43,-24,1.9],[-6,-57,1.7],[10,-24,1.8],[-31,-50,2],[-28,-53,1.5]]){puff(q([[x-r,y+r*.7],[x,y-r],[x+r,y+r*.7],[x,y+r]]),barnacle,{R:2,soft:W[0]});markAt(...q([[x+.6,y+.8]])[0],barnacle[1])}
 for(const [x,l] of [[-30,7],[-26,10],[-23,6],[-10,8],[-7,5]]){crease(q([[x,-13],[x+1,-13+l*.5],[x-.6,-13+l]]),'#1c4a34');crease(q([[x+1,-13],[x+2,-13+l*.5]]),'#3c8450')}
}
// Out of its shell it is mostly soft, curled tail.
function crabTail(stage){
 const q=crabFrom,k=softPink
 puff(q([[-4,-28],[-16,-31],[-28,-27],[-34,-17],[-30,-7],[-20,-4],[-14,-8],[-4,-10]]),k,{R:12,spec:.25,soft:k[0]});puff(q([[-28,-9],[-22,-4],[-12,-3],[-8,-7],[-14,-11],[-22,-12]]),k,{R:5,spec:.2,soft:k[0]})
 for(const L of [[[-9,-29],[-12,-19],[-9,-11]],[[-17,-31],[-20,-20],[-17,-12]],[[-25,-28],[-27,-19],[-23,-11]]]){crease(q(L),k[1]);crease(q(L).map(([x,y])=>[x+1,y]),k[4],3)}
 // Splinters of the boat still stuck in it.
 for(const L of [[[-11,-29],[-13,-35],[-12,-39]],[[-22,-28],[-26,-34],[-28,-37]]])spike(q(L),4,wreckWood)
 if(stage>2)for(const L of [[[-14,-26],[-18,-21],[-15,-17]],[[-26,-22],[-29,-17]]])crease(q(L),'#5a0c20')
}
function crabBody(stage,belly){
 const q=crabFrom,R=crabCoat
 puff(q([[21,-13],[23,-20],[18,-28],[7,-32],[-8,-31],[-17,-23],[-15,-12],[-2,-7],[13,-8]]),R,{R:12,gain:1.04,spec:.25,tex:[2,.1],soft:R[0]})
 puff(q([[20,-12.6],[14,-14.4],[2,-13],[-11,-13.6],[-13,-10],[-2,-6.6],[13,-7.6]]),crabPale,{R:4,edge:false});for(const x of [-6,1,8])crease(q([[x,-13],[x+1,-10],[x,-7]]),crabPale[1])
 crease(q([[17,-26],[6,-27.4],[-7,-26],[-14,-20]]),R[1]);crease(q([[17,-27],[6,-28.4],[-7,-27]]),R[5],3)
 for(const [x,y] of [[2,-22],[-5,-20],[8,-19],[-1,-17],[11,-23],[-10,-24]]){markAt(...q([[x,y]])[0],R[5]);markAt(...q([[x+1,y+1]])[0],R[1])}
 for(const L of [[[4,-31],[4,-34.6],[2,-38]],[[-6,-30.6],[-8,-34],[-11,-37]]])spike(q(L),4,crabPale)
 if(stage>1){for(const L of [[[4,-31],[2,-26],[6,-22],[3,-17]],[[2,-26],[-4,-24]]]){crease(q(L),'#16060c');crease(q(L).map(([x,y])=>[x+1,y]),R[5])}}
 if(stage>2){for(const L of [[[14,-28],[11,-23],[15,-18]],[[-9,-30],[-6,-25],[-10,-19]]]){crease(q(L),'#16060c');crease(q(L).map(([x,y])=>[x-1,y]),R[5])}slab(q([[-1,-32],[5,-32],[3,-28],[0,-28.6]]),softPink,{R:2})}
}
// The head, measured from its own middle: a pale mask, a heavy brow, and a mouth of plates.
function crabHead(stage){
 const F=crabFace,R=crabCoat
 for(const L of [[[6,-3],[13,-9],[20,-10],[25,-6]],[[6,-1],[14,-4],[20,-2],[23,3]]])rod(L.map(([x,y],i)=>[x,y,1.9-i*.35]),crabShellTones.slice(1),{soft:R[0]})
 puff([[-10,-3],[-7,-9],[1,-10.6],[8,-7.6],[11,-1],[9,6],[2,9],[-6,7.4],[-10,3]],F,{R:8,gain:1.03,spec:.3,soft:R[0]})
 puff([[-11,-2],[-8,-10],[1,-12],[9,-8.6],[11.4,-3.4],[5,-5.4],[-3,-5.4],[-8,-1]],R,{R:4,spec:.3,soft:R[0]})
 crease([[-5,-9],[1,-10.4],[7,-8]],R[5])
 // The mouth stands open sideways: dark, fringed with teeth, and a feeler to either side.
 slab([[1,2],[10.6,.4],[10,4.6],[6,7],[2,6.4]],['#12060e','#2c0c1c'],{R:3,edge:false})
 for(const x of [3.6,7.6])spike([[x,1],[x+.2,3],[x+.3,5]],3,clayIvory)
 for(const L of [[[9,3],[11.6,6],[10,10.6]],[[1,6],[1.6,9.6],[4,12]]])rod(L.map(([x,y],i)=>[x,y,3-i*.7]),crabShellTones,{soft:R[0]})
 for(const [x,y] of [[-6,1],[-4,4],[-7,-1.6]])markAt(x,y,F[1])
 if(stage>1){crease([[-6,-8],[-3,-3],[-6,2]],'#16060c');crease([[-5,-8],[-2,-3]],F[4])}
}
// Wrist at the middle, pointing forward.
function crabClaw(big,gape,chip){
 const k=big?1:.74,R=crabShellTones,q=P=>P.map(([x,y])=>[x*k,y*k]),h=[13,-6],J=P=>q(P.map(([x,y])=>{const [a,b]=crabTurn([x-h[0],y-h[1]],-.95*gape);return [a+h[0],b+h[1]]}))
 slab(q([[12,-4],[20,-3],[20,3],[13,4]]),['#2a0c16','#4a141c'],{R:3,edge:false})
 puff(q([[9,3],[17,3.4],[25,1.4],[32,-2.6],[31,3],[25,8.4],[16,10],[8,9]]),R,{R:5,spec:.3,soft:R[0]})
 puff(J([[8,-5],[12,-13],[21,-14.4],[29,-10],[33.6,-2.6],[27,-5.6],[19,-6.4],[13,-3]]),R,{R:5,spec:.3,soft:R[0]})
 for(const [x,y] of [[16.6,3],[21,2],[25.4,.6]])spike(q([[x,y+1.4],[x+.3,y-1.2],[x+.4,y-3]]),3.4,clayIvory)
 for(const [x,y] of [[18,-6.6],[22.6,-6],[27,-4.8]])spike(J([[x,y-1],[x,y+1.6],[x-.2,y+3]]),3.2,clayIvory)
 for(const [P,f] of [[[[29,-1.6],[32.4,-3],[31.6,1.6],[28.4,3.4]],q],[[[29,-9.6],[33.8,-2.4],[29.6,-5]],J]])slab(f(P),['#1c0c14','#3a1a22','#6a3a38'],{R:2,edge:false})
 puff(q([[-3,-4.6],[4,-10.6],[13,-11],[18,-5],[17,5],[9,10.6],[1,8.6],[-3.6,4]]),R,{R:9,gain:1.05,spec:.3,tex:[4,.12],soft:R[0]})
 crease(q([[3,-7],[9,-8.4],[14,-7]]),R[5]);for(const [x,y] of [[5,-3],[9,1],[3,3],[12,-2],[8,5.4]]){markAt(...q([[x,y]])[0],R[5]);markAt(...q([[x+1.2,y+1.2]])[0],R[1])}
 for(const [x,y] of [[2,-10],[8,-12]])spike(q([[x,y+2],[x-.6,y-1],[x-1.4,y-4]]),3.6,crabPale)
 if(big){for(const [x,y,r] of [[-.4,5.6,2],[3.4,7.6,1.7]])puff(q([[x-r,y+r],[x,y-r],[x+r,y+r]]),barnacle,{R:2,soft:R[0]})}
 if(chip){crease(q([[15,-9],[11,-4],[14,1],[10,6]]),'#16060c');crease(q([[14,-9],[10,-4],[13,1]]),R[5]);if(big)slab(q([[1,-9],[6,-10.6],[6,-7],[3,-6]]),softPink,{R:2})}
}
const crabRoots=[[17,-15],[17,-23]],crabArm=[11,10]
const crabSheets={hull:[160,160,80,100],body:[90,80,45,42],head:[80,60,34,30],claw:[100,100,50,50]}
function drawCrab(o){
 const p=crabPose(o),stage=o.hp?wearStage(o.hp):3,bare=p.bare,flip=-1,R=crabShellTones,snap=(v,n=30)=>Math.round(v*n/Math.PI)*Math.PI/n
 const tilt=snap(p.tilt),rest=bare?[[-14,11],[-20,9],[-34,-3],[-26,-15],[12,7],[18,-12]]:[[-55,1],[-43,2],[13,7],[-57,-16],[-34,-44],[-20,-49]]
 // Whatever touches the sand first carries the weight.
 const low=Math.max(...rest.map(P=>crabTurn(P,tilt)[1])),lift=Math.min(0,-crabMid[1]-low-1),T=P=>{const [x,y]=crabTurn([P[0]-crabMid[0],P[1]-crabMid[1]],tilt);return [x+crabMid[0]+p.dx,y+crabMid[1]+p.dy+lift]}
 c.save();c.beginPath();c.rect(-40,-240,260,240+floor+1);c.clip();clayBegin(1,flip)
 const stamp=(key,build,at,turn,sheet,soft)=>clayPress(clayStamp('crab'+key,1,flip,build,1,turn,sheet),...at,soft)
 const mid=T(crabMid)
 function leg(i,near){
  // Three on each side. Planted feet stay put while the body moves over them.
  const root=T([10-i*9+(near?0:3),-12]),f=p.legs,sway=Math.sin(p.walk*6.283+i*2.1+(near?0:3.1)),plant=[(near?19:23)-i*15+p.dx*(1-p.plant)+sway*4*p.stir+(p.splay||0)*(i===0?9:i===1?-7:-13),-Math.max(0,Math.cos(p.walk*6.283+i*2.1+(near?0:3.1)))*4*p.stir]
  const loose=T([13-i*11+(near?0:4)+Math.sin(p.kick*9+i*1.7)*4*p.flail,8+2*Math.cos(p.kick*11+i)*p.flail-p.curl*13]),foot=[plant[0]+(loose[0]-plant[0])*f,plant[1]+(loose[1]-plant[1])*f]
  const m=[(root[0]+foot[0])/2,(root[1]+foot[1])/2],out=crabTurn([(i===0?5:i===1?-2:-8),-12+(near?0:-2)],tilt*f),knee=[m[0]+out[0]*(1-.3*p.curl),m[1]+out[1]*(1-.3*p.curl)],S=near?crabLegs:crabFar
  rod([[root[0],root[1],6],[(root[0]+knee[0])/2,(root[1]+knee[1])/2-1,6.6],[knee[0],knee[1],4.8]],S,{soft:R[0]});rod([[knee[0],knee[1],5],[(knee[0]+foot[0])/2+(i?-1:1),(knee[1]+foot[1])/2,4],[foot[0],Math.min(0,foot[1]),1.2]],S,{soft:R[0]})
 }
 function arm(a,big){
  // Two stiff lengths of shell and an elbow. It bends; it never stretches.
  const s=T(big?crabRoots[0]:crabRoots[1]),h=[a[0]+p.dx,a[1]+p.dy],S=big?crabLegs:crabFar,turn=snap(a[2]),g=Math.round(a[3]*5)/5,l=big?crabArm[0]:crabArm[1],vx=h[0]-s[0],vy=h[1]-s[1],d=Math.max(.1,Math.hypot(vx,vy)),b=Math.sqrt(Math.max(0,l*l-d*d/4)),side=vx>=0?1:-1
  const e=[(s[0]+h[0])/2-vy/d*b*side,Math.min(-4,(s[1]+h[1])/2+vx/d*b*side)],w=big?1:.78
  rod([[s[0],s[1],7*w],[(s[0]+e[0])/2,(s[1]+e[1])/2,8.4*w],[e[0],e[1],6*w]],S,{soft:crabCoat[0]});rod([[e[0],e[1],6*w],[(e[0]+h[0])/2,(e[1]+h[1])/2,8*w],[h[0],h[1],5.6*w]],S,{soft:crabCoat[0]})
  puff([[e[0]-4*w,e[1]],[e[0],e[1]-4*w],[e[0]+4*w,e[1]],[e[0],e[1]+4*w]],big?R:crabDim,{R:3,spec:.3,soft:crabCoat[0]})
  stamp('claw'+(big?1:0)+g+(stage>1?1:0),()=>crabClaw(big,g,stage>1),h,turn,crabSheets.claw,R[0])
 }
 for(let i=2;i>=0;i--)leg(i,false)
 if(!p.lead)arm(p.small,false)
 if(!bare)slab([[9,-20],[11,-36],[4,-48],[-6,-40],[-10,-18]].map(T),['#08080e','#14101a'],{R:4})
 if(bare)stamp('tail'+stage,()=>crabTail(stage),mid,tilt,crabSheets.body,R[0])
 stamp('body'+stage,()=>crabBody(stage),mid,tilt,crabSheets.body,R[0])
 if(!bare)stamp('hull'+stage,()=>crabHull(stage),T([crabMid[0]-7,crabMid[1]-2]).map((v,i)=>i?v:v+p.shake),tilt,crabSheets.hull,wreckWood[0])
 for(let i=2;i>=0;i--)leg(i,true)
 arm(p.big,true)
 // His face is never hidden: whatever the claws are doing, it is in front.
 stamp('head'+stage,()=>crabHead(stage),T([20,-25+p.droop*5]),tilt,crabSheets.head,crabCoat[0])
 for(const [a,b,r] of [[[17,-34+p.droop*5],[17+p.look*2,-41+p.droop*13],3.4],[[9,-33+p.droop*5],[6+p.look*2,-45+p.droop*16],4.2]]){
  // Eyes on stalks. One goes blind before the end.
  const [u,v]=[T(a),T(b)];rod([[u[0],u[1],4.4],[(u[0]+v[0])/2,(u[1]+v[1])/2,3.4],[v[0],v[1],3.4]],crabCoat.slice(1),{soft:crabCoat[0]})
  const blind=stage>2&&r===3.4,E=p.shut||blind?['#5a2c2c','#a8685a','#c88870']:p.bare?['#a8301c','#ff6a3c','#ffb060','#fff0c0']:['#8a5a1c','#f0b030','#ffe070','#fffbe0']
  puff([[v[0]-r,v[1]],[v[0],v[1]-r],[v[0]+r,v[1]],[v[0],v[1]+r]],E,{R:3,spec:.4,soft:R[0]});if(p.shut||blind)crease([[v[0]-2,v[1]],[v[0]+2,v[1]]],'#2a0c16');else for(const j of [-1,0,1])markAt(v[0]+1.2,v[1]+j,'#14060c')
 }
 if(p.lead)arm(p.small,false)
 clayShow(o.x,floor);c.restore()
}
// The claw once more, over the knight's shield: jaws in front, shield between them.
function drawCrabGrip(o){
 if(o.loot?.back!==undefined)drawCrabLoot(o)
 const act=o.act;if(!o.hp||!player.hp||act?.kind!=='clamp'||!act.held||act.gone!==undefined)return
 const p=crabPose(o),a=p.big,stage=wearStage(o.hp)>1?1:0,g=Math.round(a[3]*5)/5,turn=Math.round(a[2]*30/Math.PI)*Math.PI/30
 c.save();c.beginPath();c.rect(player.x+4,-100,60,100+floor);c.clip();clayBegin(1,-1)
 clayPress(clayStamp('crabclaw1'+g+stage,1,-1,()=>crabClaw(true,g,!!stage),1,turn,crabSheets.claw),a[0]+p.dx,a[1]+p.dy,crabShellTones[0])
 clayShow(o.x,floor);c.restore()
 // The moment to let go.
 starGlint(player.x+19,floor-25,1-Math.abs(act.t-clampAt-(act.heave-crabLetGo[0]+.06))/.13,20)
}
const beachArt=new Image();beachArt.src='data:image/png;base64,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'
