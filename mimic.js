// The Hungry Mimic. A chest in a vault that does nothing at all until it is hit. Shut, it
// cannot be hurt. It opens for one of two reasons, and the crack of the lid says which:
// warm light and the chink of coins, or a creak and a pair of eyes. Half beaten, it
// swallows the hoard behind it, and bursts open again caked in the stuff.
const mimicX=92,mimicKnight=36,mimicHP=600
// The flash comes this long before the teeth meet, and the lunge takes this long.
const biteWarn=.29,biteLunge=.17
const mimicBites=[[[0,.68],[0,.52,1.3]],[[0,.48,1.2,1.68],[0,.75,1.23,1.71]]]
const mimicBags=[['gold','teeth','tongue'],['gold','trick','teeth','tongue','spit']]
const spitBeats=[0,.45,.9,1.6],spitFlight=.82,spitBack=.46
const mimicTell=.42,biteAt=1.1,whipAt=1.12,whipGap=1.05,spitAt=1.25,goldLong=1.5,trickTurn=.62,trickBite=1.42,gulpLong=2.5
function startMimic(o){
 slamBeats=[];comboTimes=[];slamTime=Infinity;openingStart=Infinity;openingLength=0;cycleTime=Infinity
 o.clock=0;o.act={kind:'asleep',t:0}
}
function nextMimicAct(o){
 o.shots=[]
 if(!o.raged&&o.hp<=bossMaxHP/2){o.act={kind:'gulp',t:0};o.bag=[];return}
 if(!o.bag.length){
  // Every trick once before any comes round again, and never the same one twice running.
  const bag=[...mimicBags[o.raged?1:0]];o.bag=[]
  while(bag.length)o.bag.push(...bag.splice(Math.floor(Math.random()*bag.length),1))
  if(o.bag[0]===o.last)o.bag.push(o.bag.shift())
 }
 const kind=o.last=o.bag.shift(),r=o.raged?1:0,a=o.act={kind,t:0}
 if(kind==='gold')a.end=mimicTell+.25+goldLong
 if(kind==='trick'){a.bites=[trickBite];a.end=trickBite}
 if(kind==='teeth'){const set=mimicBites[r];a.bites=set[o.sets++%set.length].map(b=>biteAt+b);a.end=a.bites[a.bites.length-1]}
 if(kind==='tongue'){a.whips=r?[whipAt,whipAt+whipGap]:[whipAt];a.end=a.whips[a.whips.length-1]}
 if(kind==='spit'){a.coins=spitBeats.map(b=>({fire:spitAt+b}));a.back=0;a.end=spitAt+spitBeats[spitBeats.length-1]+spitFlight+spitBack}
 a.clean=0
}
function stickMimic(o,length=2){o.act={kind:'stuck',t:0,length};note('STAGGERED',1.2);noise(900,200,.2,.3);beep(190,90,.25,.14,'square')}
const chink=(n=1)=>{for(let i=0;i<n;i++)beep(2100+Math.random()*1500,1900+Math.random()*900,.09+Math.random()*.08,.035,'triangle')}
function creak(up=1){beep(up?92:150,up?168:70,.42,.05,'sawtooth');beep(up?101:141,up?181:76,.42,.04,'square')}
function advanceMimic(o,dt){
 const a=o.act,prev=a.t,u=player
 o.clock+=dt;a.t+=dt
 const crossed=t=>prev<t&&a.t>=t
 if(a.kind==='asleep'){
  // Nobody can wait forever. In the end it is hungrier than it is patient.
  if(a.t>7)wakeMimic(o)
 }else if(a.kind==='wake'){
  if(crossed(.42)){unmaskMimic();shakeAge=0;shakeStrength=4;noise(700,2600,.5,.5);beep(120,420,.55,.2,'sawtooth');mimicCoins(o,14)}
  if(crossed(1.2)){noise(2400,300,.1,.4);beep(170,60,.14,.24)}
  if(a.t>1.5)nextMimicAct(o)
 }else if(a.kind==='gold'){
  if(crossed(.04)||crossed(.2))noise(700,300,.07,.16)
  if(crossed(mimicTell-.1))chink(3)
  if(crossed(mimicTell+.1))chink(2)
  if(crossed(a.end-.12))noise(1800,300,.1,.3)
  if(crossed(a.end))beep(170,60,.12,.2)
  if(a.t>a.end+.35)nextMimicAct(o)
 }else if(a.kind==='teeth'||a.kind==='trick'){
  if(crossed(.04)||crossed(.2))noise(700,300,.07,.16)
  if(a.kind==='trick'){if(crossed(mimicTell-.1))chink(3);if(crossed(trickTurn)){creak();noise(500,160,.3,.2)}}
  else if(crossed(mimicTell-.14))creak()
  for(const at of a.bites){
   if(crossed(at-biteWarn-.03))beep(880,1320,.09,.09)
   if(crossed(at)){
    u.clash=0;incoming(a.kind==='trick'?20:o.raged?15:10,false,false);noise(2600,260,.12,.45);beep(150,55,.12,.2);o.snap=0
    if(u.clash>0)a.clean++
    for(let i=0;i<8;i++)mimicBit(u.x+14,floor-2,(i-3)*13,-14-Math.random()*20,'#6a6478','dust')
   }
  }
  if(a.t>a.end+.1&&a.clean===a.bites.length&&u.hp)return stickMimic(o,a.kind==='trick'?1.55:2)
  if(a.t>a.end+.6)nextMimicAct(o)
 }else if(a.kind==='tongue'){
  if(crossed(.1)){noise(900,400,.2,.2);creak()}
  for(const at of a.whips){
   if(crossed(at-.62))beep(110,330,.5,.12)
   if(crossed(at-.13))noise(2000,300,.22,.42)
   if(crossed(at)){
    noise(500,120,.12,.4);for(let i=0;i<14;i++)mimicBit(20+i*4,floor-1,-20-Math.random()*40,-12-Math.random()*22,i%2?'#6a6478':'#4a4658','dust')
    if(u.y>floor-12)incoming(20,true)
   }
  }
  if(crossed(a.end+1.02))noise(900,300,.16,.25)
  if(a.t>a.end+1.4)nextMimicAct(o)
 }else if(a.kind==='spit'){
  if(crossed(.12)){creak();chink(2)}
  if(crossed(.5))noise(300,1400,.6,.24)
  if(a.t>.2&&a.t<1.1&&Math.floor(prev*13)!==Math.floor(a.t*13)){chink(1);const [x,y]=mimicMouth(o);mimicBit(x+4+Math.random()*16,y-4,-16+Math.random()*30,-50-Math.random()*40,Math.random()<.5?'#fff0b0':'#f4c050')}
  for(const s of a.coins){
   if(crossed(s.fire)){o.shots.push({t:0,state:'in',from:mimicMouth(o),spin:Math.random()*6});o.spat=0;noise(1700,500,.12,.35);chink(1);beep(240,110,.12,.14)}
  }
  if(a.t>a.end+.3&&!o.shots.length)nextMimicAct(o)
 }else if(a.kind==='stuck'){
  if(a.t>a.length+.35)nextMimicAct(o)
  if(crossed(a.length)){noise(1800,300,.1,.35);beep(170,60,.12,.22)}
 }else if(a.kind==='gulp'){
  if(crossed(.1))creak()
  if(crossed(.4)){noise(260,1500,1.2,.5);beep(70,190,1.1,.14,'sawtooth')}
  if(a.t>.4&&a.t<1.5&&Math.floor(prev*14)!==Math.floor(a.t*14))chink(1)
  if(crossed(1.6)){noise(1500,200,.14,.5);beep(130,45,.2,.3);shakeAge=0;shakeStrength=3}
  if(crossed(2.05)){o.raged=true;o.surge=0;note('ENRAGED',1.1);shakeAge=0;shakeStrength=5.5;noise(900,3200,.6,.6);beep(140,520,.6,.24,'sawtooth');chink(5);mimicCoins(o,34)}
  if(a.t>gulpLong+.35)nextMimicAct(o)
 }
 if(o.act===a)flyCoins(o,dt)
}
// Until now the name over its health was as innocent as the rest of it.
function unmaskMimic(){ui('bossName').textContent='HUNGRY MIMIC';canvas.setAttribute('aria-label',canvas.getAttribute('aria-label').replace('Treasure Chest','Hungry Mimic'))}
function wakeMimic(o){o.act={kind:'wake',t:0};noise(400,900,.3,.25)}
function coinAt(o,s){
 const [x,y]=s.from,tx=player.x+13,ty=floor-14
 if(s.state==='out'){const f=Math.min(1,s.t/spitBack),[mx,my]=mimicMouth(o);return [x+(mx+8-x)*f,y+(my-y)*f-20*Math.sin(Math.PI*f)]}
 const f=s.t/spitFlight;return [x+(tx-x)*f,y+(ty-y)*f-34*Math.sin(Math.PI*Math.min(1,f))]
}
function flyCoins(o,dt){
 for(const s of [...o.shots]){
  const was=s.t;s.t+=dt;const gone=()=>o.shots.splice(o.shots.indexOf(s),1)
  if(s.state==='out'){if(s.t>=spitBack){gone();if(feedMimic(o,s))return}continue}
  if(was<spitFlight-biteWarn-.03&&s.t>=spitFlight-biteWarn-.03)beep(760,1080,.08,.09)
  if(s.t<spitFlight)continue
  const u=player
  if(u.y<=floor-26&&!guardingNow(u)){if(s.t>spitFlight+.25)gone();continue}
  const [x,y]=coinAt(o,s);u.clash=0;incoming(15,false,false)
  if(u.clash>0){sentBack(u);s.state='out';s.t=0;s.from=[x,y];beep(640+o.act.back*90,1280+o.act.back*180,.16,.1)}
  else{gone();for(let k=0;k<7;k++)mimicBit(x,y,(k-3)*16,-30-Math.random()*40,k%2?'#f4c050':'#8c5424')}
  if(!u.hp)return
 }
}
// Its own money, straight back down its throat.
function feedMimic(o,s){
 const [x,y]=mimicMouth(o),loss=Math.min(o.hp,10+flowing(player));o.hp-=loss;o.jolt=0;impactAge=0;freeze=.04;shakeAge=0;shakeStrength=2.2
 numbers.push({x:x+6,y:y-14,dir:1,age:0,value:loss});noise(1300,200,.16,.4);chink(2);hud()
 for(let k=0;k<8;k++)mimicBit(x+4,y,(k-4)*14,-30-Math.random()*40,k%2?'#fff0b0':'#cc8a30')
 if(!o.hp){endMimic(o);return true}
 if(++o.act.back===spitBeats.length){o.shots=[];stickMimic(o);return true}
 return false
}
// How a cut meets it: its insides, its lid, or nothing at all.
function mimicContact(u,o){
 const a=o.act,s=a.t;let open=false
 if(a.kind==='asleep')return 'shut'
 if(a.kind==='gold')open=s>mimicTell+.12&&s<a.end+.02
 if(a.kind==='trick')open=s>mimicTell+.12&&s<trickTurn+.04
 if(a.kind==='tongue')open=s>a.end+.08&&s<a.end+1.04
 if(a.kind==='stuck')open=s<a.length+.04
 if(a.kind==='wake'||a.kind==='gulp')return 'busy'
 if(open){o.hitAt=[u.x+27,a.kind==='tongue'?14:28];return 'open'}
 return a.kind==='gold'||a.kind==='trick'&&s<mimicTell+.2||a.kind==='teeth'&&s<mimicTell?'shut':'busy'
}
function mimicClang(o){
 if(o.act.kind==='asleep'){wakeMimic(o);sparks(o.x-30,floor-18);noise(1400,500,.09,.24);beep(220,150,.1,.1);return}
 sparks(o.x-30,floor-20);noise(3400,900,.09,.24);beep(260,180,.09,.1,'square');note('GUARDED',.26);o.knock=0
}
function mimicStruck(o){mimicCoins(o,5);chink(2)}
function endMimic(o){o.end={x:mimicPose({...o,hp:1})};o.shots=[]}
function mimicDanger(o){const a=o.act;return a?.kind==='tongue'&&a.whips.some(w=>a.t>w-.62&&a.t<w)}
let mimicBits=[]
function mimicBit(x,y,vx,vy,color,kind){if(mimicBits.length<240)mimicBits.push({x,y,vx,vy,color,kind,spin:Math.random()*6,life:kind==='coin'?1.1+Math.random()*.9:.3+Math.random()*.4})}
function mimicCoins(o,n){const [x,y]=mimicMouth(o);for(let i=0;i<n;i++)mimicBit(x+8+Math.random()*16,y-4,-70+Math.random()*120,-50-Math.random()*90,'#f4c050','coin')}
function updateMimic(o,dt){
 for(const k of ['jolt','snap','knock','surge','spat'])o[k]+=dt
 for(const s of mimicBits){
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt
  if(s.kind==='dust'){s.vx*=1-2*dt;s.vy*=1-2*dt}else s.vy+=260*dt
  if(s.y>floor-1){s.y=floor-1;s.vy*=-.42;s.vx*=.6;if(Math.abs(s.vy)<14)s.vy=0}
 }
 mimicBits=mimicBits.filter(s=>s.life>0)
 const a=o.act
 if(a?.kind==='gulp'&&a.t>.42&&a.t<1.5&&o.hp&&Math.random()<dt*70){
  const f=a.t<1.5?1:0,x=116+Math.random()*30,y=floor-6-Math.random()*26*(1.6-a.t);if(f)o.flown.push({t:0,x,y,h:30+Math.random()*26,spin:Math.random()*6})
 }
 for(const s of o.flown)s.t+=dt;o.flown=o.flown.filter(s=>s.t<.5)
 if(!o.hp){
  for(const [at,n] of [[coinOut+.36,.05],[coinOut+.58,.03]])if(deathAge<at&&deathAge+dt>=at)beep(1500,1320,.14,n,'triangle')
  // Everything it ever ate comes back up.
  if(deathAge>.12&&deathAge<1&&Math.random()<dt*80){const [x,y]=mimicMouth(o);mimicBit(x+10,y-2,-90+Math.random()*130,-90-Math.random()*90,'#f4c050','coin');if(Math.random()<.3)chink(1)}
  if(deathAge<1.02&&deathAge+dt>=1.02){shakeAge=0;shakeStrength=3.6;noise(900,90,.4,.6);beep(110,36,.32,.3)}
  if(deathAge<.1&&deathAge+dt>=.1){creak();noise(400,1600,.7,.4)}
 }
}
const mimicPaths={
 // Where the tongue lies, from the back of the throat to its tip.
 in:[[14,-20],[4,-22],[-6,-22],[-12,-21],[-16,-20],[-18,-19]],
 loll:[[14,-21],[0,-24],[-16,-26],[-31,-24],[-37,-13],[-42,-4]],
 taste:[[14,-21],[0,-25],[-16,-28],[-30,-29],[-40,-24],[-46,-29]],
 coil:[[14,-21],[0,-26],[-14,-32],[-22,-42],[-14,-52],[-2,-50]],
 over:[[14,-21],[0,-26],[-16,-32],[-32,-40],[-46,-42],[-60,-34]],
 lash:[[14,-21],[-6,-25],[-26,-25],[-37,-10],[-54,-3],[-78,-3]],
 limp:[[14,-19],[-4,-22],[-24,-25],[-35,-12],[-46,-3],[-60,-2]]
}
const mimicMix=(p,q,f)=>p.map((v,i)=>v.map((n,j)=>n+(q[i][j]-n)*f))
function mimicPose(o){
 const calm=reduced.matches?0:1,a=o.act,s=a?.t||0,p={lid:0,tilt:0,dx:0,dy:0,teeth:1,eyes:0,gold:0,tongue:null,grand:o.raged||a?.kind==='gulp'&&s>1.82,swell:0,hoard:o.raged?0:1}
 const rattle=(from,to)=>s>from&&s<to?calm*Math.sin(s*70)*1.1:0,E=(x,y)=>easeStep(s,x,y)
 if(!o.hp)return mimicDeath(o,p)
 // Having eaten, it goes back to being a chest.
 if(!player.hp){p.lid=30*easeStep(deathAge,.1,.2)*(1-easeStep(deathAge,.3,.36))+(deathAge>1&&deathAge<1.5?7*Math.sin(Math.PI*(deathAge-1)/.5):0);p.eyes=deathAge<.36?1:0;return p}
 if(!a||a.kind==='asleep')return p
 if(a.kind==='wake'){
  p.dx=rattle(.05,.38);p.lid=62*E(.38,.48)*(1-E(1.1,1.2));p.tilt=9*E(.38,.5)*(1-E(1.1,1.22));p.eyes=E(.36,.46)*(1-E(1.12,1.2));p.dy=s>1.2?-3*Math.sin(Math.PI*Math.min(1,(s-1.2)/.12)):0
  const f=E(.42,.6)*(1-E(.98,1.14));p.tongue=mimicMix(mimicPaths.in,mimicPaths.taste,f);if(s>.5&&s<1.1)p.dx+=calm*Math.sin(s*60)*.8
 }else if(a.kind==='gold'){
  p.dx=rattle(0,.28);const lift=E(mimicTell-.12,mimicTell+.22);p.lid=52*lift*(1-E(a.end-.1,a.end+.02))+calm*lift*Math.sin(s*3.4)*1.2;p.teeth=0;p.gold=E(mimicTell-.14,mimicTell+.1)*(1-E(a.end-.12,a.end))
 }else if(a.kind==='teeth'||a.kind==='trick'){
  p.dx=rattle(0,.28);let crack=11*E(mimicTell-.12,mimicTell+.2)
  p.eyes=E(mimicTell-.06,mimicTell+.1)
  if(a.kind==='trick'){
   const turn=E(trickTurn,trickTurn+.2);p.gold=E(mimicTell-.14,mimicTell+.1)*(1-turn);p.eyes=turn;p.teeth=turn>.35?1:0;crack=52*E(mimicTell-.12,mimicTell+.18)*(1-.3*turn)
  }
  p.lid=crack
  a.bites.forEach((at,i)=>{
   const d=s-at,first=!i,before=i?at-a.bites[i-1]:9,reach=-Math.min(.6,before-.1);if(d<reach||d>.5)return
   // It rocks back with its mouth wide, then throws itself forward and snaps shut.
   const back=easeStep(d,reach,-.28)*(1-easeStep(d,-biteLunge,-.02)),go=easeStep(d,-biteLunge,0)*(1-easeStep(d,.06,.24)),shut=easeStep(d,-.09,.005)
   p.lid=d<.005?(p.lid+(64-p.lid)*easeStep(d,reach,-.28))*(1-shut):i<a.bites.length-1?16*easeStep(d,.12,.24):0
   p.tilt+=11*back-4*go;p.dx+=5*back-17*go;p.dy=-7*Math.sin(Math.PI*Math.max(0,Math.min(1,(d+biteLunge)/(biteLunge+.03))))*(d<.03?1:0)
   p.eyes=1-shut*(d>0&&i===a.bites.length-1?1:0)
  })
  if(s>a.end+.1)p.eyes=p.lid=0
 }else if(a.kind==='tongue'){
  const P=mimicPaths,w=a.whips.find(x=>s<x+.3)??a.whips[a.whips.length-1],d=s-w,last=w===a.end,out=a.end+1.02
  p.dx=rattle(0,.2);p.eyes=E(.16,.3)*(1-E(out+.14,out+.24));p.lid=(26+16*easeStep(d,-.6,-.3))*E(.14,.34)*(1-E(out+.12,out+.26))
  const wave=calm*Math.sin(s*9)*1.6
  let path=mimicMix(P.in,P.taste,E(.2,.42))
  if(d>-.62){path=mimicMix(w===a.whips[0]?P.taste:P.loll,P.coil,easeStep(d,-.62,-.24));if(d>-.13)path=d<-.05?mimicMix(P.coil,P.over,(d+.13)/.08):mimicMix(P.over,P.lash,Math.min(1,(d+.05)/.05))}
  if(d>.16&&!last)path=mimicMix(P.lash,P.loll,easeStep(d,.16,.34))
  if(last&&d>.3)path=mimicMix(P.lash,P.limp,easeStep(d,.3,.5))
  if(s>out)path=mimicMix(P.limp,P.in,easeStep(s,out,out+.16))
  p.tongue=s<.2||s>out+.2?null:path.map(([x,y],i)=>[x,y+(d<-.13||d>.4?wave*i/5*Math.sin(i+s*6):0)]);p.tilt=5*easeStep(d,-.6,-.2)*(1-easeStep(d,-.12,0))
 }else if(a.kind==='spit'){
  // Back on its heel like a mortar, with its mouth heaped full and the next coin in its teeth.
  const back=E(.06,.46),shut=a.end+.12,down=1-E(shut-.12,shut+.14),swell=E(.14,.7)
  p.dx=rattle(0,.2);p.eyes=E(.16,.3)*(1-E(shut,shut+.12));p.lid=(10+30*E(.16,.6))*down;p.gold=1.7*swell*down;p.tilt=22*back*down
  if(s>.5&&s<spitAt-.06)p.dx+=calm*.9*Math.sin(s*58)
  const n=a.coins.find(c=>s<c.fire);if(n)p.lid-=9*easeStep(s,n.fire-.2,n.fire-.05)*down
  if(o.spat<.2){const f=(1-o.spat/.2)*down;p.dx+=5*f;p.lid+=16*f;p.tilt-=5*f}
 }else if(a.kind==='stuck'){
  const up=E(0,.12)*(1-E(a.length-.02,a.length+.1));p.lid=66*up+calm*up*Math.sin(s*5)*2;p.tilt=3*up;p.eyes=up;p.tongue=up>.2?mimicMix(mimicPaths.in,mimicPaths.loll,E(.04,.26)*(1-E(a.length-.16,a.length))):null;if(s>a.length-.35&&s<a.length)p.dx=calm*Math.sin(s*80)
 }else if(a.kind==='gulp'){
  p.lid=66*E(.08,.34)*(1-E(1.5,1.6))+58*E(2.02,2.12)*(1-E(2.62,2.74));p.tilt=8*E(.1,.4)*(1-E(1.5,1.6))+10*E(2.02,2.14)*(1-E(2.5,2.74));p.eyes=E(.1,.3)*(1-E(1.5,1.56))+E(2.04,2.12)*(1-E(2.6,2.72));p.hoard=1-E(.45,1.5)
  if(s>1.62&&s<2.04){p.dx=calm*Math.sin(s*90)*2;p.dy=-Math.abs(Math.sin((s-1.62)*15))*3}
  if(s>.45&&s<1.5)p.dx=calm*Math.sin(s*50)*.8
  p.gold=E(.5,1)*(1-E(1.5,1.56))
  if(s>2.04)p.tongue=mimicMix(mimicPaths.in,mimicPaths.taste,E(2.1,2.3)*(1-E(2.5,2.66)))
 }
 if(o.knock<.16)p.dx+=2*(1-o.knock/.16)
 if(o.jolt<.18)p.dx+=4*(1-o.jolt/.18)**2
 return p
}
function mimicDeath(o,p){
 const t=deathAge,shake=reduced.matches?0:1,E=(a,b)=>easeStep(t,a,b)
 p.lid=(o.end?.x.lid||0)*(1-E(0,.1))+58*E(0,.12)+46*E(.92,1.04);p.eyes=t<.95?1:t<1.2&&Math.floor(t*22)%2?1:0;p.hoard=0;p.gold=E(.1,.3)*(1-E(.9,1.1))
 p.dx=t<1?shake*Math.sin(t*64)*1.4:0;p.dy=t<1?-Math.abs(Math.sin(t*17))*2.4:0;p.tilt=t<1?6*Math.sin(t*11):0
 p.tongue=t<.9?null:mimicMix(mimicPaths.in,mimicPaths.limp,E(.94,1.12));p.dead=t>1;return p
}
function mimicMouth(o){const p=mimicPose(o);return [o.x-22+p.dx,floor-28+p.dy-p.tilt*.6]}

const mimicLooks=[
 {wood:['#1e1216','#3a201c','#5c3424','#824c2c','#a86a38','#cc9450'],iron:['#14161f','#2a2f3e','#465064','#6c7a90','#a0aebe','#dfe8ee'],tooth:['#6a5a50','#b8a488','#efe2bc','#fffdf0'],tongue:['#4a1028','#842040','#b83c54','#e0707a','#ffb0a8'],eye:'#ffb52c'},
 {wood:['#1e1216','#3a201c','#5c3424','#824c2c','#a86a38','#cc9450'],iron:['#14161f','#2a2f3e','#465064','#6c7a90','#a0aebe','#dfe8ee'],tooth:['#6a5a50','#b8a488','#efe2bc','#fffdf0'],tongue:['#4a1028','#842040','#b83c54','#e0707a','#ffb0a8'],eye:'#ffe45c'}
]
const mimicGold=['#4a2818','#8c5424','#cc8a30','#f4c050','#fff0b0']
const stud=(x,y,k)=>{markAt(x,y,k[5]);markAt(x+1,y+1,k[0])}
// What it swallowed comes back out through the seams and sets there: runs of melted gold
// with whole coins stuck in them.
const goldTooth=['#7a4a18','#d09030','#ffd86a','#fffbe0']
const goldPlate=['#3e2210','#7c4a1a','#b87826','#e2a638','#f8d264','#fff4c0'],goldMelt=['#8c5424','#e2a638','#f4c050','#fff0b0']
function goldSeam(P){crease(P,goldPlate[2]);crease(P.map(([x,y])=>[x,y+1]),mimicGold[0]);crease(P,goldMelt[2],3)}
const coinTones={O:'#4a2818',D:'#a86820',G:'#d89a34',Y:'#f8cc5c',W:'#fff6cc'}
const coinFaces=[['..OOO..','.OWWYO.','OWYGGYO','OWGYDGO','OYGDYGO','.OYGGO.','..OOO..'],['.OOO.','OWYYO','OWDGO','OYGGO','.OOO.']]
// Pinned by the middle, so that they stay put however the lid is turned.
function stuckCoin(x,y,kind=0){
 const F=coinFaces[kind],[a,b]=clayPoint(x,y),X=round(a)-(F[0].length>>1)+clay.ox,Y=round(b)-(F.length>>1)+clay.oy
 F.forEach((r,j)=>[...r].forEach((ch,i)=>{if(coinTones[ch])claySet((Y+j)*clay.w+X+i,clayTone(coinTones[ch]))}))
}
// Coins grown over one another in a lump, the way barnacles do it.
const coinLump=(q,L)=>{for(const [x,y,k=0] of L)stuckCoin(...q([[x,y]])[0],k)}
// The box, measured from its back corner on the floor.
function mimicBox(grand,teeth,stage){
 // What it ate has turned its fittings to gold, until enough blows wear that off again.
 const L=mimicLooks[grand],W=L.wood,I=grand&&stage<3?goldPlate:L.iron,q=P=>P.map(([x,y])=>[x-26,y]),band=P=>slab(q(P),I,{R:2.5,spec:.3,soft:I[0]}),fr=-20,bk=26,far=-30
 slab(q([[far,-24],[fr,-20],[fr,0],[far,-4]]),W.slice(0,5),{R:6,soft:W[0]});slab(q([[fr,-21],[bk,-21],[bk,0],[fr,0]]),W,{R:14,gain:1.02,soft:W[0]})
 for(const y of [-14,-7.4]){crease(q([[fr+1,y],[4,y],[bk-1,y]]),W[0]);crease(q([[fr+1,y+1],[4,y+1],[bk-1,y+1]]),W[4],5);crease(q([[far+1,y-3.6],[fr-1,y-.4]]),W[0])}
 for(const [x,y,n] of [[-14,-17,7],[2,-11,9],[12,-4,8],[-10,-5,6],[14,-18,6]])crease(q([[x,y],[x+n,y+.3]]),W[2])
 if(stage>0){for(const P of [[[-12,-19],[-9,-15],[-12,-11],[-9,-6]],[[-9,-15],[-5,-13]]]){crease(q(P),'#0b0d1b');crease(q(P.map(([x,y])=>[x+1,y])),W[4])}}
 if(stage>1)for(const P of [[[8,-19],[5,-13],[9,-9],[6,-5]],[[5,-13],[1,-12]]]){crease(q(P),'#0b0d1b');crease(q(P.map(([x,y])=>[x+1,y])),W[4])}
 if(stage>2){slab(q([[14,-13],[19,-14],[20,-9],[16,-7],[13,-9]]),['#0b0608','#1c080e'],{R:3,edge:false});crease(q([[13,-9],[14,-13],[19,-14]]),W[4])}
 band([[fr,-4],[bk,-4],[bk,0],[fr,0]]);band([[far,-7],[fr,-3.6],[fr,0],[far,-4]]);for(const x of [fr,bk-4])band([[x,-21],[x+4,-21],[x+4,0],[x,0]]);band([[far,-24.6],[far+3.4,-23.4],[far+3.4,-2.8],[far,-4]])
 for(const x of [fr+2,bk-2])for(const y of [-18,-10,-2])stud(x-26,y,I)
 for(const x of [-9,2,13])stud(x-26,-2,I)
 band([[fr-.4,-22.4],[bk,-22.4],[bk,-19.4],[fr,-19.4]]);band([[far,-26],[fr,-22.4],[fr,-19.4],[far,-23]])
 if(teeth)for(let i=0;i<8;i++){
  if(stage>0&&i===4||stage>1&&i===2||stage>2&&i===5)continue
  const x=fr+1.6+i*5.2-26,h=(i===0||i===3?8.5:i%2?5.6:6.8)*(1-.05*i);spike([[x,-21],[x+.2,-22-h*.5],[x+(i%2?1:-.6),-22-h]],4.6,grand&&i%3!==1?goldTooth:L.tooth)
 }
 if(!grand)return
 // Gold has run into the seams and set there, and coins have grown on in lumps at the
 // corners. Damage knocks them off.
 for(const [y,x0,x1] of [[-14,-15.6,stage<3?11:-3],[-7.4,-15.6,stage<3?21:4]])goldSeam(q([[x0,y],[(x0+x1)/2,y],[x1,y]]))
 for(const [x,y0,y1] of [[-7,-19,-14.6],[6,-13.4,-8],[-1,-6.8,-4.4]])goldSeam(q([[x,y0],[x+.6,(y0+y1)/2],[x,y1]]))
 if(stage<3)coinLump(q,[[25.6,-14.6],[21.6,-11],[26,-9.2],[17,-7.4],[21.6,-5.8],[25.6,-3.6],[12.6,-3.8],[17.6,-2.6],[21.8,-1.6]])
 else coinLump(q,[[25.4,-6],[21.6,-3],[25.8,-2.4]])
 coinLump(q,stage<2?[[-28,-18],[-24,-20],[-20,-16.6],[-24.6,-15],[-20.6,-11.6],[-27.4,-6.6],[-23.6,-4]]:[[-24,-20],[-20,-16.6],[-24.6,-15]])
}
// The lid, measured from its hinge.
function mimicLid(grand,teeth,stage){
 const L=mimicLooks[grand],W=L.wood,I=grand&&stage<3?goldPlate:L.iron,q=P=>P.map(([x,y])=>[x-26,y+21]),fr=-20,bk=26,far=-30
 if(teeth){
  for(let i=0;i<8;i++){if(stage>1&&i===3||stage>2&&i===6)continue;const x=fr+3.4+i*5-26,h=(i===1?9.5:i%2?5.6:7.2)*(1-.05*i);spike([[x,-1.4],[x-.3,-.4+h*.5],[x-.6,-.4+h]],4.6,grand&&i%3?goldTooth:L.tooth)}
  for(let i=0;i<3;i++)spike(q([[far+2+i*3.2,-25+i],[far+1.5+i*3.2,-22+i],[far+1+i*3.2,-18.6+i]]),3.8,L.tooth)
 }
 const arch=[[fr,-22],[fr+.4,-28],[fr+6,-35],[-4,-38.6],[8,-38.8],[18,-35],[bk-.6,-28],[bk,-22]],sh=arch.slice(0,5).map(([x,y])=>[x-9.6,y-3.4])
 slab(q([[far,-26],...sh.slice(1),[8,-38.8],[-4,-38.6],[fr+6,-35],[fr+.4,-28],[fr,-22]]),W.slice(0,5),{R:6,soft:W[0]});for(const k of [1,2,3])crease(q([sh[k],arch[k]]),W[0])
 slab(q(arch),W,{R:13,gain:1.02,soft:W[0]})
 for(const [y,w] of [[-27.6,24],[-32.6,19]]){crease(q([[7-w,y],[3,y],[w-1,y]]),W[0]);crease(q([[7-w,y+1],[3,y+1],[w-1,y+1]]),W[4],5)}
 if(stage>1){crease(q([[2,-38],[5,-34],[1,-30],[4,-26]]),'#0b0d1b');crease(q([[3,-38],[6,-34],[2,-30],[5,-26]]),W[4])}
 if(stage>2)crease(q([[14,-36],[12,-31],[16,-28]]),'#0b0d1b')
 const inner=arch.map(([x,y])=>[3+(x-3)*.84,-22+(y+22)*.8])
 slab(q([...arch,...inner.reverse()]),I,{R:2.5,spec:.35,soft:I[0]});slab(q([[far,-26],sh[1],sh[2],sh[3],[sh[3][0]+3.4,sh[3][1]+.4],[sh[2][0]+3.4,sh[2][1]+1.6],[sh[1][0]+3.4,sh[1][1]+1.2],[far+3.4,-24.8]]),I,{R:2.5,spec:.3,soft:I[0]})
 for(const i of [1,2,4,5,6])stud(3+(arch[i][0]-3)*.92-26,-22+(arch[i][1]+22)*.9+21,I)
 slab(q([[fr-.4,-25],[bk,-25],[bk,-21.6],[fr,-21.6]]),I,{R:2.5,spec:.3,soft:I[0]});slab(q([[far,-28.6],[fr,-25],[fr,-21.6],[far,-25.4]]),I,{R:2.5,spec:.3,soft:I[0]})
 slab(q([[-27.6,-29],[-22.6,-27],[-22.6,-18],[-25,-16],[-27.6,-19.4]]),mimicGold,{R:3,spec:.4,soft:mimicGold[0]});motif(['X','X','X'],-25.4-26,-23+21,{X:'#1a0c08'})
 if(!grand)return
 for(const [y,x0,x1] of [[-27.6,-13,stage<3?18:4],[-32.6,-9,stage<3?15:2]])goldSeam(q([[x0,y],[(x0+x1)/2,y],[x1,y]]))
 for(const [x,y0,y1] of [[1,-32,-28],[-4,-36.6,-33]])goldSeam(q([[x,y0],[x+.6,(y0+y1)/2],[x,y1]]))
 coinLump(q,stage<2?[[-22.4,-37.4],[-17.6,-40.6],[-12.4,-42],[-18.6,-35.4],[-22,-32.4],[-7.4,-41.6],[-13.6,-37.2],[-15.4,-32],[-8.6,-37],[-3,-40]]:[[-17.6,-40.6],[-18.6,-35.4],[-13.6,-37.2],[-8.6,-39]])
 if(stage<3)coinLump(q,[[14.6,-39.2],[19.4,-37],[23.8,-33.4],[19.4,-32.2],[25.8,-28.6]])
}
const mimicSheet=[150,140,105,100]
const mimicPart=(lid,g,at,stage,turn)=>clayStamp('mimic'+stage+g+at+(lid?'lid':'box'),1,1,()=>(lid?mimicLid:mimicBox)(g,at,stage),1,turn*Math.PI/180,mimicSheet)
// Every angle has to be drawn once before it can be used. Doing that in the middle of a
// bite would drop a frame, so they are made a little ahead of time, one every few frames.
const mimicTurns=(g,stage)=>[...[0,2,-2,4,6,8,10,12,...g?[14,16,18,20,22]:[]].flatMap(t=>[[0,g,1,stage,t]]),[0,g,0,stage,0],...Array.from({length:27},(_,i)=>[1,g,1,stage,i*3]),...Array.from({length:19},(_,i)=>[1,g,0,stage,i*3])]
let mimicQueue=[],mimicQueued='',mimicTick=0
function mimicAhead(g,stage){
 const mark=g+'/'+stage
 if(mark!==mimicQueued){
  mimicQueued=mark
  // Worn pieces come next, then the gilded ones. What is behind it can go.
  const next=stage<4?[[stage+1>1||g?1:0,stage+1]]:[]
  if(!g){next.length=0;if(stage<2)next.push([0,stage+1]);next.push([1,2])}
  mimicQueue=[...mimicTurns(g,stage),...next.flatMap(([a,b])=>mimicTurns(a,b))]
  for(const k in clayStamps)if(/^mimic\d/.test(k)&&(+k[5]<stage||+k[6]<g))delete clayStamps[k]
 }
 if(++mimicTick%3)return
 while(mimicQueue.length){
  const [l,a,at,st,turn]=mimicQueue.shift(),name='mimic'+st+a+at+(l?'lid':'box')+'|1|1|'+turn*Math.PI/180
  if(!clayStamps[name]){mimicPart(l,a,at,st,turn);return}
 }
}
function drawMimic(o){
 const p=mimicPose(o),g=p.grand?1:0,L=mimicLooks[g],stage=o.hp?wearStage(o.hp):4,deg=v=>v*Math.PI/180,tilt=round(p.tilt/2)*2,lid=round((p.lid+p.tilt)/3)*3-tilt
 c.save();c.beginPath();c.rect(-40,-240,260,240+floor+1);c.clip()
 clayBegin(1);clayAt.x=round(p.dx);clayAt.y=round(p.dy)
 const turn=([x,y],a,[u,v])=>{const s=Math.sin(a),k=Math.cos(a);return [u+(x-u)*k-(y-v)*s,v+(x-u)*s+(y-v)*k]},pivot=[26,0],B=P=>P.map(q=>turn(q,deg(tilt),pivot)),H=[26,-21],Q=P=>B(P.map(q=>turn(q,deg(lid),H))),hinge=B([H])[0]
 if(lid>3){
  // The dark inside. When it is playing the honest chest there is only gold in there.
  const M=['#0c0508','#1c080e','#340c16'],lit=p.gold>.25
  slab(Q([[26,-21],[-20,-21],[-30,-24],[-26,-29],[10,-35],[26,-30]]),lit?['#1c0e08','#3a1e0c','#5a3212']:M,{R:9})
  slab([...B([[26,-20],[24,-23]]),...Q([[20,-22],[-6,-23]]),...B([[-30,-24],[-20,-20]])],lit?['#1c0e08','#4a260e','#7a4616']:M,{R:12,edge:false})
  slab([...B([[26,-19],[26,-24]]),...Q([[22,-24],[4,-25]]),...B([[-4,-22],[-18,-19]])],lit?['#3a1e0c','#7a4616','#b87828']:['#090408','#14060c','#22090f'],{R:14,edge:false})
  if(p.teeth)for(let i=0;i<3;i++)spike(B([[-29+i*3.6,-23+i*1.5],[-29.6+i*3.6,-27+i*1.5],[-28.6+i*3.6,-30+i*1.5]]),4,L.tooth)
  if(p.gold>.1&&!p.dead){
   const h=7*p.gold;puff(B([[24,-20],[14,-22-h*.7],[0,-22-h],[-14,-21.6-h*.8],[-27,-22-h*.2],[-20,-18],[14,-17]]),mimicGold,{R:6,tex:[4,.5],soft:mimicGold[0]})
   for(const [x,y] of [[-18,-24],[-8,-28],[3,-27],[12,-25],[-13,-23]])if(-y-21<h+1)slab(B([[x-2.4,y],[x+2.4,y],[x+2.4,y+1.4],[x-2.4,y+1.4]]),mimicGold.slice(1),{R:2,soft:mimicGold[0]})
  }
 }
 if(p.tongue&&lid>8){
  const T=L.tongue,n=p.tongue.length-1;rod(B(p.tongue).map(([x,y],i)=>[x,Math.min(y,-2.4-p.dy),11*(1-.6*(i/n)**1.6)]),T,{spec:.4,soft:T[0]})
  const S=clayCurve(B(p.tongue).map(([x,y])=>[x,Math.min(y,-2.4)]),5);crease(S.filter((_,i)=>i%4===0),T[1],3);for(let i=4;i<S.length-3;i+=5)markAt(S[i][0]+1,S[i][1]-2,T[4])
  // A few coins never made it down.
  if(g)for(const f of [.5,.72]){const [x,y]=S[Math.floor(f*(S.length-1))];stuckCoin(x,y-2.4,1)}
 }
 // Shut, there is nothing to see. That is the point of it.
 const at=p.teeth&&lid>3?1:0
 clayPress(mimicPart(0,g,at,stage,tilt),26,0)
 clayPress(mimicPart(1,g,at,stage,tilt+lid),...hinge)
 mimicAhead(g,stage)
 if(p.eyes>.3&&!p.dead){
  // Two lights, well back in the dark. Through a crack they are only slits.
  const wide=lid>22;for(const [x,f] of [[-9,.54],[1,.56]]){const [ex,ey]=B([turn([x,-21],deg(Math.max(lid,8)*f),H)])[0];motif(wide?['.EEE.','EEWEE','.EXE.']:['EWE'],ex-(wide?2:1),ey-(wide?1:-.4),{E:L.eye,W:'#fffbe0',X:'#2a0a08'})}
 }
 clayShow(o.x,floor);c.restore()
 if(p.gold>.05&&o.hp){const [x,y]=mimicMouth(o);c.save();c.globalCompositeOperation='source-atop';drawGlow(round(x+18),round(y-6),30,'#ffc84a',.5*p.gold);c.restore()}
}
function mimicShadow(o){const p=mimicPose(o);groundShadow(o.x+p.dx,34,Math.max(0,-p.dy))}
let vaultLayer=null,vaultFlag=null
const flagW=60,flagH=46,flagDrop=24
// Whose gold it is.
function buildFlag(){
 const layer=document.createElement('canvas');layer.width=flagW;layer.height=flagH;const g=layer.getContext('2d')
 const dot=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)}
 // Black cloth, with worn folds and a hem that has seen some weather.
 for(let x=0;x<flagW;x++){
  const end=flagH-2-[0,1,0,2,5,3,1,0,0,1,3,7,4,1,0,1,0,2,1,0][Math.floor(x/1.5)%20]-(x<2||x>flagW-3?2:0),fold=Math.sin(x*.42+.6)+.5*Math.sin(x*.9)
  dot(x,0,1,end,fold>.75?'#20222f':fold<-.75?'#0a0b12':'#14151f');dot(x,end-1,1,1,'#2c2f40');dot(x,0,1,2,'#33374a')
 }
 const bone='#968f80',lit='#b8b09d',dim='#686256',ink='#0b0c13'
 const disc=(cx,cy,rx,ry,k)=>{for(let y=Math.ceil(cy-ry);y<=cy+ry;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-((y-cy)/ry)**2)));dot(cx-w,y,2*w+1,1,k)}}
 for(const way of [-1,1]){
  const at=f=>[30+way*(f*18),29-f*9]
  const shaft=(grow,k,dy=0)=>{for(let i=-40;i<=40;i++){const [x,y]=at(i/40);dot(Math.round(x),Math.round(y)-1-grow+dy,1,3+2*grow,k)}for(const e of [-1,1]){const [x,y]=at(e);for(const [a,b] of [[e*way*1,-2.4],[e*way*1.6,2]])disc(Math.round(x+a),Math.round(y+b+dy),2+grow,2+grow,k)}}
  shaft(1,ink);shaft(0,bone)
  for(let i=-36;i<=36;i++){const [x,y]=at(i/40);dot(Math.round(x),Math.round(y)+1,1,1,dim)}
 }
 disc(30,14,11,10,ink);dot(23,20,15,9,ink)
 disc(30,14,10,9,bone);dot(24,20,13,7,bone);disc(28,11,6,4,lit);dot(38,12,2,6,dim);dot(35,21,2,6,dim)
 for(const x of [25,35])disc(x,15,3,3,ink);dot(24,13,2,1,'#2c2f40');dot(34,13,2,1,'#2c2f40')
 dot(30,18,1,3,ink);dot(29,20,3,1,ink);for(const x of [26,28,30,32,34])dot(x,23,1,4,ink);dot(24,23,13,1,dim)
 // Long rips up from the hem, each narrowing to a point, and a few holes shot through it.
 for(const [x,top,w,lean] of [[9,22,5,.12],[21,38,4,-.1],[40,37,5,.1],[52,17,6,-.14]])for(let y=top;y<flagH;y++){const k=(y-top)/(flagH-top),n=Math.max(1,Math.round(w*k)),X=Math.round(x+lean*(y-top)-n/2+Math.sin(y*1.7)*.6);g.clearRect(X,y,n,1);dot(X-1,y,1,1,'#2c2f40')}
 g.clearRect(54,34,6,12);g.clearRect(0,40,8,6);g.clearRect(28,42,7,4)
 for(const [x,y,r] of [[5,11,2],[53,8,1.6],[14,35,1.4],[45,3,1.2]]){disc(x,y,r+1,r+1,'#2c2f40');for(let j=-2;j<=2;j++){const n=Math.floor(r*Math.sqrt(Math.max(0,1-(j/(r+.3))**2)));if(Math.abs(j)<=r)g.clearRect(x-n,y+j,2*n+1,1)}}
 // One corner has torn free, so the whole of it sags away from the end that still holds.
 const hung=document.createElement('canvas');hung.width=flagW;hung.height=flagH+flagDrop;const h=hung.getContext('2d')
 for(let x=0;x<flagW;x++){const f=1-x/flagW;h.drawImage(layer,x,0,1,flagH,x,Math.round(15*f+(x<17?(17-x)*.5:0)+2.2*Math.sin(Math.PI*Math.min(1,x/(flagW-4)))),1,flagH)}
 return hung
}
// Hung from a pole over the vault door. The hem stirs, the top hardly at all.
function drawFlag(t){
 vaultFlag??=buildFlag();// Lower on a squat screen, clear of the health bar.
 const X=72-flagW/2,Y=Math.max(-17,round(floor-viewHeight*.78)+25)
 const tall=flagH+flagDrop
 for(let y=0;y<tall;y++)c.drawImage(vaultFlag,0,y,flagW,1,X+round(2.6*(y/tall)**1.3*Math.sin(t*1.3-y*.11)),Y+y,flagW,1)
 // Two ties still hold. The third kept only a scrap.
 for(const [x,l] of [[X+flagW-4,4],[X+36,10]])box(x,Y-3,2,l,'#7c5a2a')
 box(X+3,Y-3,2,4,'#7c5a2a');box(X+1,Y+1,7,2,'#14151f');box(X+2,Y+3,4,2,'#14151f');box(X+3,Y+5,2,2,'#2c2f40')
 for(const x of [X-6,X+flagW+3])box(x,Y-5,3,5,'#b98d3a')
 box(X-4,Y-4,flagW+8,1,'#8a662c');box(X-4,Y-3,flagW+8,2,'#4a3420')
}
function buildVault(){
 const layer=document.createElement('canvas');layer.width=160;layer.height=290
 const g=layer.getContext('2d');g.translate(8,120);g.drawImage(vaultArt,-8,-120)
 paintLedge(g,{top:'#4a4c68',far:'#363a54',joint:'#262a40',lip:'#c09a50',shade:'#0c0e1a'},[[16,'#ffb04a',.34],[128,'#ffb04a',.34],[72,'#ffc85a',.2]])
 for(let i=0;i<16;i++){const x=(i*37)%152-4,y=109+(i*5)%6;g.fillStyle='#a87e36';g.fillRect(x,y,3,1);g.fillStyle='#5a4220';g.fillRect(x,y+1,3,1)}
 paintVignette(g);return layer
}
function drawVault(t,o){
 c.save();c.imageSmoothingEnabled=false
 const still=reduced.matches?0:t,p=mimicPose(o),glow=p.gold
 // Coins wink, one here, one there.
 for(let i=0;i<12;i++){const f=(still*.45+i*.31)%1,x=(i*41)%152-4,y=104-(i*17)%24*(x<24||x>112&&p.hoard>.5?1:.2);if(f<.12&&(x<36||x<112||p.hoard>.5)){box(x,y,1,1,'#fff6c8');if(f>.03&&f<.09){box(x-1,y,3,1,'#ffd86a');box(x,y-1,1,3,'#ffd86a')}}}
 for(let i=0;i<14;i++){const x=(i*47+still*(2+i%3))%156-6,y=96-(i*29+still*(3+i%4))%110;c.globalAlpha=.25+.25*Math.sin(still+i);box(x,y,1,1,'#d8b878')}
 c.globalAlpha=1
 if(glow>.05)drawGlow(o.x-6,floor-38,46,'#ffb83c',.5*glow)
 const flick=reduced.matches?0:Math.sin(t*7)*.05+Math.sin(t*11.3)*.04;for(const x of [16,128])drawGlow(x,42,30,'#ffa63c',.42+flick)
 if(!vaultLayer&&vaultArt.complete&&vaultArt.naturalWidth)vaultLayer=buildVault()
 if(p.hoard>0&&hoardArt.complete){c.save();c.beginPath();c.rect(-20,-200,200,200+ledgeTop+1);c.clip();c.drawImage(hoardArt,82,50+round(44*(1-p.hoard)));c.restore()}
 drawFlag(still)
 if(vaultLayer)c.drawImage(vaultLayer,-8,-120)
 c.restore()
}
// A coin on the turn: full face, then edge on, then full face again.
function spinCoin(x,y,r,spin){
 const w=Math.max(1,round(r*Math.abs(Math.cos(spin)))),X=round(x),Y=round(y);r=round(r)
 for(let j=-r-1;j<=r+1;j++){const k=round((w+1)*Math.sqrt(Math.max(0,1-(j/(r+1.2))**2)));box(X-k,Y+j,2*k+1,1,'#2a1608')}
 for(let j=-r;j<=r;j++){const k=round(w*Math.sqrt(Math.max(0,1-(j/(r+.4))**2)));box(X-k,Y+j,2*k+1,1,j<-r*.3?'#ffe48a':j<r*.4?'#f4c050':'#cc8a30');if(k>1){box(X-k,Y+j,1,1,'#fff6c8');box(X+k,Y+j,1,1,'#8c5424')}}
 if(w>2&&r>3){box(X-1,Y-2,2,4,'#a86820');box(X-1,Y-2,1,3,'#fff0b0')}
}
// One coin in the hoard is not gold. It comes out last, rolls to his feet, and he takes it.
// The sea will want it back.
const seaCoin=['#0a2426','#1c5a58','#2f9a8c','#66dcc0','#d6fff2'],coinOut=1.15,coinRest=2.35,coinX=60
function seaCoinAt(t){
 const f=Math.min(1,(t-coinOut)/(coinRest-coinOut)),x=80-(80-coinX)*(1-(1-f)**1.7)
 // Out in an arc, two small bounces, then a roll that runs down.
 const y=f<.3?22*(1-(f/.3))+13*Math.sin(Math.PI*f/.3):f<.48?6*Math.sin(Math.PI*(f-.3)/.18):f<.6?2.4*Math.sin(Math.PI*(f-.48)/.12):0
 return [x,floor-5-y,f]
}
let seaCoinTaken=0
function drawSeaCoin(u){
 const t=reduced.matches?Math.max(deathAge,coinRest):deathAge;if(t<coinOut)return
 const [x,y,f]=seaCoinAt(t)
 if(u.x>x-7||seaCoinTaken){
  // Gone, with a last wink of light.
  if(!seaCoinTaken){seaCoinTaken=deathAge;beep(1180,1760,.12,.07,'triangle');beep(590,440,.5,.05)}
  const a=(deathAge-seaCoinTaken)/.45;if(a<1){c.globalAlpha=1-a;for(let i=0;i<6;i++){const q=i*Math.PI/3+.3,r=3+11*a;box(x+Math.cos(q)*r,y+Math.sin(q)*r,1,1,seaCoin[4])}drawGlow(round(x),round(y),16,seaCoin[2],.7*(1-a));c.globalAlpha=1}
  return
 }
 const pulse=reduced.matches?0:Math.sin(time*3.4)
 drawGlow(round(x),round(y),17+2*pulse,seaCoin[2],.5+.14*pulse)
 // Rolling, it turns on its rim. At rest it stands a moment longer than it should.
 const wide=f<1?Math.max(1,round(4*Math.abs(Math.cos((1-f)**1.4*13)))):4,X=round(x),Y=round(y)
 for(let j=-5;j<=5;j++){const k=round((wide+1)*Math.sqrt(Math.max(0,1-(j/5.4)**2)));box(X-k,Y+j,2*k+1,1,seaCoin[0])}
 for(let j=-4;j<=4;j++){const k=round(wide*Math.sqrt(Math.max(0,1-(j/4.5)**2)));box(X-k,Y+j,2*k+1,1,seaCoin[j<-1?3:j<3?2:1]);if(k>1)box(X-k,Y+j,1,1,seaCoin[j<2?4:3])}
 if(wide>2){box(X-2,Y-2,5,3,seaCoin[0]);box(X-1,Y+1,3,1,seaCoin[0]);box(X-1,Y-1,1,1,seaCoin[4]);box(X+1,Y-1,1,1,seaCoin[4])}
}
function drawMimicFront(o){
 const a=o.act,t=reduced.matches?0:time,[mx,my]=mimicMouth(o)
 c.save()
 for(const s of o.flown){const f=(s.t/.5)**1.5;spinCoin(s.x+(mx+22-s.x)*f,s.y+(my-2-s.y)*f-s.h*Math.sin(Math.PI*f),2,s.spin+s.t*20)}
 if(o.hp&&a&&!finished()){
  if(a.bites)for(const at of a.bites)starGlint(mx-5,my-5,1-Math.abs(a.t-(at-biteWarn))/.12,16)
  if(a.kind==='spit'){const k=a.coins.findIndex(c=>a.t<c.fire),n=a.coins[k],f=n?k?easeStep(a.t,a.coins[k-1].fire+.14,a.coins[k-1].fire+.3):easeStep(a.t,.5,.75):0;if(f>0){drawGlow(mx+2,my,16,'#ffc84a',.7*f);spinCoin(mx+2,my+7*(1-f),5,.25*Math.sin(t*16))}}
  // The tell, spilling out of the crack before the lid has properly moved.
  if((a.kind==='gold'||a.kind==='trick')&&a.t>mimicTell-.14&&a.t<mimicTell+.12)for(let i=0;i<5;i++){c.globalAlpha=.8;box(mx-6+i*9,my+4-round(3*Math.sin(t*20+i)),2,2,'#ffe48a')}
  c.globalAlpha=1
 }
 for(const s of o.shots){
  if(finished())break
  const [x,y]=coinAt(o,s)
  if(!reduced.matches)for(let k=4;k>0;k--){if(s.t<k*.02)continue;const [u,v]=coinAt(o,{...s,t:s.t-k*.02});c.globalAlpha=.36-k*.07;disk(round(u),round(v),Math.max(1,4-k*.6),s.state==='out'?'#9fe8ff':'#ffc850')}
  c.globalAlpha=1;spinCoin(x,y,5,s.spin+s.t*17);if(s.state==='in')starGlint(x,y,1-Math.abs(s.t-(spitFlight-biteWarn))/.12,15)
 }
 for(const s of mimicBits){if(s.kind==='coin'){c.globalAlpha=Math.min(1,s.life*3);s.vy||s.y<floor-1?spinCoin(s.x,s.y-1,1.6,s.spin+s.life*16):(box(s.x-1,s.y,3,1,'#f4c050'),box(s.x-1,s.y+1,3,1,'#6a4220'))}else{const l=s.life>.3?2:1;c.globalAlpha=1;box(s.x,s.y,l,l,s.color)}}
 c.globalAlpha=1
 if(o.surge<.5&&o.raged){c.globalAlpha=.6*(1-o.surge/.5);const r=16+130*o.surge/.5;for(let i=0;i<48;i++){const q=i*Math.PI/24;box(o.x+Math.cos(q)*r,floor-26+Math.sin(q)*r,3,2,'#ffd86a')}c.globalAlpha=1}
 if(o.hp&&a?.kind==='stuck'&&a.t>.15&&a.t<a.length)for(let i=0;i<4;i++){const q=t*4.6+i*Math.PI/2,x=round(o.x-4+17*Math.cos(q)),y=round(floor-72+4*Math.sin(q)),n=Math.sin(q)>0?2:1;box(x-n,y,2*n+1,1,'#ffdf7a');box(x,y-n,1,2*n+1,'#ffdf7a');box(x,y,1,1,'#ffffff')}
 c.restore()
}
const vaultArt=new Image();vaultArt.src='data:image/png;base64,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'
const hoardArt=new Image();hoardArt.src='data:image/png;base64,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'
