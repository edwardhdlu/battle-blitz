// The Drowned Kraken. At first there are only two great tentacles over the stern, and a light
// moving about under the water. A tentacle that has struck lies on the boards a moment, and
// that is where it can be cut. Hurt enough, they slide back, the sea goes quiet, and then the
// rest of it comes up to see who is doing this.
const krakenX=127,krakenKnight=53,krakenHP=660
const krakenBags=[['lash','slam','barrel'],['lash','flurry','bite','slam','barrel']]
// The far arm is b, the near one a. Each set is when the first lands, then the gaps.
const krakenSets=[[[['b',1.25],['a',.72]],[['a',1.2],['b',.72],['a',.78]]],[[['a',1.1],['b',.56],['a',.62]],[['b',1.1],['a',.52],['b',.9]],[['a',1.1],['b',.56],['a',.62],['b',.56]]]]
const krakenOpenFor=[1.15,.98],krakenRedFor=.62,barrelOut=.62,barrelHome=.36,krakenSurface=.6,surfaceAt=1.75,surfaceFor=3
function startKraken(o){
 o.shown=null
 slamBeats=[];comboTimes=[];slamTime=Infinity;openingStart=Infinity;openingLength=0;cycleTime=Infinity
 o.clock=0;o.act={kind:'idle',t:0,len:.45}
}
function krakenDo(o,act){o.was=krakenLook(o);o.act={t:0,clean:0,...act}}
function nextKrakenAct(o){
 if(!o.raged&&o.hp<=bossMaxHP*krakenSurface)return krakenDo(o,{kind:'haul'})
 if(!o.bag.length){
  const bag=[...krakenBags[o.raged?1:0]]
  while(bag.length)o.bag.push(...bag.splice(Math.floor(Math.random()*bag.length),1))
  if(o.bag[0]===o.last)o.bag.push(o.bag.shift())
 }
 const kind=o.last=o.bag.shift(),r=o.raged?1:0,a={kind,beats:[],slams:[]}
 if(kind==='lash'){let t=0;a.beats=krakenSets[r][o.sets++%krakenSets[r].length].map(([arm,gap])=>({arm,at:t+=gap}))}
 if(kind==='slam')a.slams=r?[{arm:'b',at:1.2},{arm:'a',at:2.2}]:o.turns++%2?[{arm:'a',at:1.35},{arm:'b',at:2.4}]:[{arm:'b',at:1.35}]
 if(kind==='flurry'){const [x,y]=o.turns++%2?['a','b']:['b','a'];a.beats=[{arm:x,at:1.1},{arm:y,at:1.66}];a.slams=[{arm:x,at:2.7}]}
 if(kind==='barrel')a.beats=[{arm:'b',at:r?1.85:2.05,barrel:true}]
 if(kind==='bite')a.beats=[{arm:'b',at:1.1},{arm:'bite',at:1.95}]
 const last=[...a.beats,...a.slams].sort((x,y)=>x.at-y.at).pop();a.end=last.at;a.arm=last.arm
 krakenDo(o,a)
}
function dazeKraken(o){krakenDo(o,{kind:'dazed',length:1.55});note('STAGGERED',1.2);noise(700,120,.3,.4);beep(130,48,.4,.2,'sawtooth')}
function krakenRest(o){krakenDo(o,{kind:'idle',len:o.raged?.22:.34})}
const krakenSlap=(v=.4)=>{noise(900,160,.11,v);beep(150,60,.12,v*.5)}
function krakenWet(x,y,n=10,h=50){for(let i=0;i<n;i++)krakenBit(x+(Math.random()-.5)*14,y,(Math.random()-.5)*90,-16-Math.random()*h,i%3?'#3c8c88':'#a8e0d4','drop')}
function krakenStaves(x,y,n=14){for(let i=0;i<n;i++)krakenBit(x+Math.random()*10-5,y+Math.random()*10-5,(Math.random()-.5)*170,-30-Math.random()*100,['#7c5638','#4c3426','#a47c54','#3c4250'][i%4],'plank')}
function advanceKraken(o,dt){
 if(!o.raged&&o.hp&&o.hp<=bossMaxHP*krakenSurface&&(o.act.kind==='idle'||krakenOpen(o)))krakenDo(o,{kind:'haul'})
 const a=o.act,prev=a.t,u=player;o.clock+=dt;a.t+=dt
 const crossed=t=>prev<t&&a.t>=t
 if(a.kind==='idle'){if(a.t>a.len)nextKrakenAct(o);return}
 if(a.kind==='dazed'){if(crossed(.2)){krakenSlap(.5);shakeAge=0;shakeStrength=o.raged?2.4:3.4;krakenWet(104,floor-2,12,40)}if(a.t>a.length+.2)krakenRest(o);return}
 if(a.kind==='haul'){
  if(crossed(.06)){noise(800,90,.6,.45);beep(140,44,.6,.2,'sawtooth')}
  if(a.t>.3&&a.t<.9&&Math.random()<dt*40)krakenWet(106+Math.random()*38,floor-4,1,34)
  // Nothing at all for a moment. Then a good deal.
  if(crossed(1.05))beep(46,64,.8,.3,'sine')
  if(a.t>1.3&&a.t<surfaceAt&&Math.random()<dt*60)krakenWet(112+Math.random()*30,floor-4,1,26)
  if(crossed(surfaceAt)){o.raged=true;o.surge=0;note('ENRAGED',1.1);shakeAge=0;shakeStrength=6;noise(1100,50,.9,.75);beep(150,36,.9,.36,'sawtooth');krakenWet(124,floor-14,60,150)}
  if(a.t>surfaceFor)krakenRest(o);return
 }
 for(const b of a.beats){
  if(crossed(b.at-glintLead-.03))beep(880,1320,.09,.09)
  if(b.barrel){
   if(crossed(.34)||crossed(.78)){noise(900,300,.14,.24);krakenWet(140,floor-2,8,44)}
   if(crossed(b.at-barrelOut)){noise(700,1900,.2,.3);beep(120,220,.16,.12)}
  }else if(crossed(b.at-.14))noise(1000,2400,.15,.26)
  if(b.arm==='bite'&&crossed(b.at-.45))beep(120,70,.34,.18,'sawtooth')
  if(crossed(b.at)){
   if(u.y<=floor-24)a.clean=-9
   else{u.clash=0;incoming(b.barrel||b.arm==='bite'?15:10,false,false);if(u.clash>0)a.clean++;else a.clean=-9}
   if(!u.hp)return
   if(b.barrel){
    noise(1400,300,.1,.4);beep(200,90,.1,.2,'square')
    // Met squarely, it goes back where it came from.
    if(u.clash>0){a.returned=a.t;a.clean=-9}else krakenStaves(u.x+18,floor-16)
   }else krakenSlap(.4)
  }
 }
 if(a.returned&&crossed(a.returned+barrelHome)){noise(1800,160,.16,.55);beep(110,50,.2,.26);shakeAge=0;shakeStrength=3;const [x,y]=krakenTarget(o);krakenStaves(x-8,y+4,20);return dazeKraken(o)}
 for(const s of a.slams){
  if(crossed(s.at-krakenRedFor))beep(110,330,.5,.12)
  if(crossed(s.at-.13))noise(1500,240,.2,.4)
  if(crossed(s.at)){noise(420,50,.34,.6);beep(92,30,.3,.3);shakeAge=0;shakeStrength=4.2;krakenWet(u.x+20,floor-2,18,54);if(u.y>floor-12){incoming(20,true,false);if(!u.hp)return}}
 }
 if(a.beats.length>1&&!a.slams.length&&a.t>a.end+.12&&a.clean===a.beats.length)return dazeKraken(o)
 if(a.t>a.end+krakenOpenFor[o.raged?1:0]+.18&&!a.returned)krakenRest(o)
}
function krakenOpen(o){
 const a=o.act,s=a?.t;if(!a)return false
 if(a.kind==='dazed')return s>.12&&s<a.length+.04
 return a.end!==undefined&&!a.returned&&s>a.end+.14&&s<a.end+krakenOpenFor[o.raged?1:0]+.03
}
function krakenContact(u,o){if(!krakenOpen(o))return false;o.hitAt=[u.x+28,o.raged&&(o.act.kind==='dazed'||o.act.arm==='bite')?22:9];return true}
function krakenStruck(o){noise(1200,260,.08,.3);o.sting=0;for(let i=0;i<7;i++)krakenBit(player.x+28,floor-10,20+Math.random()*60,-30-Math.random()*60,i%2?'#0a2a30':'#3cc4ac','drop')}
function krakenDanger(o){const a=o.act;return !!a?.slams?.some(s=>a.t>s.at-krakenRedFor&&a.t<s.at)}
function endKraken(o){o.was=krakenLook({...o,hp:1})}
let krakenBits=[]
function krakenBit(x,y,vx,vy,color,kind){if(krakenBits.length<220)krakenBits.push({x,y,vx,vy,color,kind,spin:Math.random()*6,life:kind==='plank'?.9+Math.random()*.8:.35+Math.random()*.4})}
function updateKraken(o,dt){
 if(player.hp&&o.hp)o.shown=krakenLook(o)
 for(const k of ['jolt','surge','sting'])o[k]+=dt
 for(const s of krakenBits){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;s.vy+=280*dt;if(s.y>floor-1&&s.x<102){s.y=floor-1;s.vy*=-.3;s.vx*=.6;if(Math.abs(s.vy)<14)s.vy=0}}
 krakenBits=krakenBits.filter(s=>s.life>0)
 if(!o.hp){
  const hit=t=>deathAge<t&&deathAge+dt>=t
  if(hit(.06)){noise(900,60,1,.6);beep(190,34,1.1,.3,'sawtooth')}
  if(hit(.5)||hit(.75)){krakenSlap(.5);shakeAge=0;shakeStrength=2.6;krakenWet(90,floor-2,12,40)}
  if(deathAge>.8&&deathAge<2.1&&Math.random()<dt*70)krakenWet(112+Math.random()*32,floor-3,1,40+40*Math.random())
  if(hit(1.25)){noise(500,60,.8,.5);shakeAge=0;shakeStrength=2}
 }
}

// Where the arms are. Five points each, from the water to the tip, in arena units with the
// deck at nought. What is not out of the water is under it, so an arm never grows.
// The great ones first, which are all there is to see of it until it surfaces.
// Where the arms are. Five points each, from the water to the tip, in arena units with the
// deck at nought. What is not out of the water is under it, so an arm never grows.
// The great ones first, which are all there is to see of it until it surfaces.
const krakenGreat={
 a:{rest:[[116,14],[110,-20],[99,-46],[83,-48],[81,-34]],cock:[[116,14],[116,-38],[108,-78],[90,-94],[79,-80]],hit:[[114,14],[109,-28],[99,-47],[86,-43],[75,-21]],high:[[113,14],[114,-46],[111,-84],[98,-105],[82,-99]],flat:[[114,14],[106,-15],[89,-11],[68,-7],[44,-6]],limp:[[114,14],[107,-21],[97,-13],[86,-7],[72,-7]],rise:[[114,14],[113,-22],[115,-52],[114,-78],[111,-98]],roar:[[113,14],[111,-30],[105,-66],[93,-88],[80,-99]]},
 b:{rest:[[143,14],[150,-42],[141,-84],[121,-94],[115,-79]],cock:[[141,14],[150,-50],[141,-90],[121,-106],[104,-97]],hit:[[141,14],[143,-58],[121,-83],[94,-60],[75,-22]],high:[[141,14],[149,-54],[135,-96],[112,-110],[94,-103]],flat:[[141,14],[137,-42],[110,-28],[79,-8],[44,-6]],limp:[[141,14],[138,-40],[114,-30],[94,-11],[72,-7]],rise:[[141,14],[142,-24],[140,-56],[142,-84],[139,-106]],dip:[[141,14],[149,-24],[151,-32],[147,-18],[142,10]],toss:[[141,14],[146,-54],[131,-90],[109,-88],[95,-66]],lift:[[141,14],[150,-46],[142,-88],[124,-104],[109,-93]],roar:[[141,14],[151,-46],[148,-84],[132,-105],[114,-110]]}
}
const krakenArms={
 a:{rest:[[110,13],[100,-7],[92,-19],[82,-23],[77,-13]],cock:[[110,13],[103,-18],[99,-44],[89,-59],[77,-51]],hit:[[110,13],[103,-12],[94,-25],[82,-27],[70,-19]],high:[[110,13],[103,-34],[102,-72],[91,-94],[76,-90]],flat:[[110,13],[101,-9],[86,-7],[66,-4],[43,-4]],limp:[[110,13],[102,-11],[93,-7],[83,-4],[70,-5]],grip:[[110,13],[106,-14],[98,-22],[90,-12],[84,-4]],rise:[[111,13],[110,-12],[112,-32],[113,-50],[111,-66]],roar:[[110,13],[101,-12],[92,-32],[80,-44],[69,-58]]},
 b:{rest:[[138,12],[147,-36],[143,-70],[129,-84],[118,-74]],cock:[[138,12],[148,-46],[140,-90],[122,-106],[106,-98]],hit:[[138,12],[150,-60],[134,-112],[98,-86],[70,-20]],high:[[138,12],[146,-54],[132,-98],[110,-116],[92,-110]],flat:[[138,12],[134,-40],[108,-24],[78,-5],[43,-4]],limp:[[138,12],[135,-38],[112,-26],[92,-7],[70,-5]],grip:[[138,12],[140,-40],[120,-40],[102,-20],[92,-5]],rise:[[139,12],[142,-20],[142,-50],[143,-76],[141,-98]],dip:[[138,12],[147,-24],[150,-30],[146,-16],[141,10]],toss:[[138,12],[149,-54],[138,-104],[112,-110],[94,-84]],lift:[[138,12],[148,-46],[140,-90],[122,-106],[108,-94]],roar:[[138,12],[149,-46],[146,-86],[130,-108],[112,-114]]}
}
// The head: where it is, how far it has been pulled up, how it leans, its mouth and its eye.
const krakenHeads={up:{x:0,y:-7,turn:0,jaw:.15,lid:.15},bite:{x:-33,y:-5,turn:.34,jaw:0,lid:.3},gape:{x:5,y:-11,turn:-.12,jaw:1,lid:0},slump:{x:-24,y:3,turn:.42,jaw:.5,lid:.5},roar:{x:0,y:-14,turn:-.12,jaw:1,lid:0},sunk:{x:8,y:128,turn:-.12,jaw:.6,lid:.5}}
const armSink=(P,d)=>d>0?P.map(([x,y])=>[x,y+d]):P
const armMix=(p,q,f)=>f<=0?p:p.map(([x,y],i)=>[x+(q[i][0]-x)*f,y+(q[i][1]-y)*f])
const headMix=(p,q,f)=>{if(f<=0)return p;const o={};for(const k in p)o[k]=p[k]+(q[k]-p[k])*f;return o}
function krakenLook(o){
 const calm=reduced.matches?0:1,a=o.act,s=a?.t||0,E=(x,y)=>easeStep(s,x,y),up=!!o.raged,set=up?krakenArms:krakenGreat,t=time
 const sway=(P,k,n)=>P.map(([x,y],i)=>[x+calm*i*.55*Math.sin(t*1.5+k-i*.8)*n,y+calm*i*.5*Math.cos(t*1.2+k*2-i*.7)*n])
 let h={...krakenHeads[up?'up':'sunk']},A=sway(set.a.rest,0,1),B=sway(set.b.rest,2,1);h.y+=calm*1.2*Math.sin(t*1.3);h.turn+=calm*.03*Math.sin(t*.9)
 const head=(n,f)=>{h=headMix(h,typeof n==='string'?krakenHeads[n]:n,f)},arm=(k,n,f)=>{if(k==='a')A=armMix(A,set.a[n],f);else if(k==='b')B=armMix(B,set.b[n],f)}
 if(!o.hp){
  // It lets go of the boat an arm at a time, and the sea has it back.
  const d=deathAge,w=o.was;if(w){h=w.h;A=w.a;B=w.b}
  head('roar',easeStep(d,0,.25));arm('a','roar',easeStep(d,0,.3));arm('b','roar',easeStep(d,.05,.35));h.x+=calm*Math.sin(d*50)*(d<.6?1:0)
  arm('a','limp',easeStep(d,.38,.52));arm('b','limp',easeStep(d,.6,.76));head({...krakenHeads.slump,x:-10,y:4,turn:.22},easeStep(d,.5,1));h.lid=Math.max(h.lid,easeStep(d,.8,1.3))
  arm('a','rise',easeStep(d,1.1,1.5));arm('b','rise',easeStep(d,1.25,1.65));A=armSink(A,120*easeStep(d,1.35,2.2)**1.4);B=armSink(B,150*easeStep(d,1.5,2.4)**1.4)
  head({...krakenHeads.sunk,turn:.06,lid:1},easeStep(d,1.2,2.6)**1.4);return {h,a:A,b:B,up}
 }
 if(!player.hp){const d=deathAge,w=o.shown||o.was;if(w&&d<.3){const f=easeStep(d,0,.3);h=headMix(w.h,h,f);A=armMix(w.a,A,f);B=armMix(w.b,B,f)}const f=easeStep(d,.35,.7);if(up)head({...krakenHeads.roar,jaw:.5+.5*calm*Math.sin(d*7)},f);arm('a','roar',f);arm('b','roar',f);return {h,a:sway(A,0,f*2),b:sway(B,2,f*2),up}}
 if(!a)return {h,a:A,b:B,up}
 const late=a.end+krakenOpenFor[o.raged?1:0]
 for(const b of a.beats||[]){
  const d=s-b.at,again=a.beats.concat(a.slams).some(q=>q.arm===b.arm&&q.at>b.at)
  if(b.arm==='bite'){head('gape',easeStep(d,-.58,-.33)*(1-easeStep(d,-.16,-.02)));head('bite',easeStep(d,-.18,0)*(1-easeStep(d,.1,.3)));if(d>-.14&&d<-.03)h.jaw=1;continue}
  if(b.barrel){arm('b','dip',easeStep(s,0,.34)*(1-easeStep(s,.42,.85)));arm('b','lift',easeStep(s,.46,.9)*(1-easeStep(d,-barrelOut-.05,-.06)));if(d>-barrelOut-.28&&d<-barrelOut)B=B.map(([x,y],i)=>[x+i*1.4*easeStep(d,-barrelOut-.28,-barrelOut),y])}
  else arm(b.arm,'cock',easeStep(d,-.62,-.32)*(1-easeStep(d,-.17,-.01)))
  arm(b.arm,b.barrel?'toss':'hit',easeStep(d,b.barrel?-barrelOut-.02:-.17,b.barrel?-barrelOut+.14:0)*(1-easeStep(d,again?.04:.12,again?.2:.3)));if(d>-.5&&d<0)h.x+=calm*2*easeStep(d,-.5,-.2)
 }
 for(const q of a.slams||[]){
  const d=s-q.at,f=a.slams.length>1&&q!==a.slams[a.slams.length-1];arm(q.arm,'high',easeStep(d,-.95,-.5)*(1-easeStep(d,-.13,-.02)));if(d>-.5&&d<-.13){const w=calm*1.1*Math.sin(s*60);if(q.arm==='a')A=A.map(([x,y],i)=>[x+w*i/4,y]);else B=B.map(([x,y],i)=>[x+w*i/4,y])}
  arm(q.arm,'flat',easeStep(d,-.13,0)*(1-easeStep(d,.05,.22)));if(f)arm(q.arm,'limp',easeStep(d,.05,.2)*(1-easeStep(d,.45,.7)))
 }
 if(a.end!==undefined&&!a.returned){
  const f=E(a.end+.06,a.end+.24)*(1-E(late,late+.18));if(a.arm==='bite'){head('slump',f);h.lid-=.35*f;h.turn+=calm*f*.03*Math.sin(s*9)}
  else{arm(a.arm,'limp',f);if(a.arm==='b')arm('a','cock',.85*f);const P=a.arm==='a'?A:B;if(f>0){const w=calm*f*Math.max(0,1-o.sting/.25);P[3][1]-=4*w;P[4][1]-=7*w;P[4][1]+=calm*f*Math.sin(s*8)}}
 }
 if(a.kind==='dazed'){
  const f=E(0,.2)*(1-E(a.length,a.length+.18))
  if(up){head('slump',f);h.turn+=calm*f*.04*Math.sin(s*5);A=armMix(A,set.a.grip.map(([x,y],i)=>[x+2+i*.4,y]),f);arm('b','rest',f)}
  else{arm('a','limp',f);arm('b','limp',E(.08,.3)*(1-E(a.length,a.length+.18)));const w=calm*f*Math.max(0,1-o.sting/.25);for(const P of [A,B]){P[3][1]-=4*w;P[4][1]-=7*w;P[4][1]+=calm*f*Math.sin(s*6+(P===A?0:2))}}
 }
 if(a.kind==='haul'){
  // Up off the boards and straight down into the sea, and then back with the rest of it.
  const out=E(surfaceAt,surfaceAt+.3);arm('a','rise',up?1-E(surfaceAt+.2,surfaceAt+.45):E(0,.36));arm('b','rise',up?1-E(surfaceAt+.25,surfaceAt+.5):E(.06,.42))
  const d=up?150*(1-out):150*E(.3,1)**1.3;A=armSink(A,d);B=armSink(B,d);const r=E(surfaceAt+.25,surfaceAt+.5)*(1-E(surfaceFor-.5,surfaceFor-.05));arm('a','roar',r);arm('b','roar',r)
  if(up){h=headMix(krakenHeads.sunk,{...krakenHeads.roar,lid:0},out);h.y-=9*Math.sin(Math.PI*E(surfaceAt+.1,surfaceAt+.6));head('up',E(surfaceFor-.5,surfaceFor-.1));if(s<surfaceFor-.5)h.x+=calm*Math.sin(s*52)}
 }
 const w=o.was;if(w&&s<.2){const f=easeStep(s,0,.2);h=headMix(w.h,h,f);A=armMix(w.a,A,f);B=armMix(w.b,B,f)}
 if(o.jolt<.18){const f=(1-o.jolt/.18)**2;h={...h,x:h.x+3*f,turn:h.turn-.06*f}}
 return {h,a:A,b:B,up}
}
function krakenEye(o){const {h}=krakenLook(o),[x,y]=spun([10,-32],h.turn);return [krakenX+h.x-x,floor+h.y+y]}
// What a barrel sent back will hit: the eye, or while that is out of sight, the arm that threw it.
function krakenTarget(o){if(o.raged)return krakenEye(o);const [x,y]=krakenLook(o).b[2];return [x-4,floor+y+8]}
// The barrel: in the arm, in the air, or on its way home.
function krakenBarrel(o){
 const a=o.act,b=a?.beats?.find(q=>q.barrel);if(!b||!o.hp)return null
 const s=a.t,d=s-b.at,tip=krakenLook(o).b[4],hit=[player.x+19,floor-16]
 if(a.returned){const f=(s-a.returned)/barrelHome,[x,y]=krakenTarget(o);return f<1?{x:hit[0]+(x-hit[0])*f,y:hit[1]+(y-hit[1])*f-14*Math.sin(Math.PI*f),turn:-f*9}:null}
 if(s<.3||d>=0)return null
 if(d<-barrelOut)return {x:tip[0]-3,y:floor+tip[1]+2,turn:.3,held:true}
 // From where the arm let it go, in one long arc.
 if(!b.from){const [x,y]=krakenLook({...o,act:{...a,t:b.at-barrelOut-.001}}).b[4];b.from=[x-3,floor+y+2]}
 const f=1+d/barrelOut,from=b.from;return {x:from[0]+(hit[0]-from[0])*f,y:from[1]+(hit[1]-from[1])*f-44*f*(1-f),turn:.3+f*8}
}
// Black going to teal, and lights of its own.
const krakenSkin=['#03070c','#07151c','#0e2830','#1a464a','#2f7872','#76ccb4'],krakenPale=['#0a3a3c','#14706c','#3cc4ac','#c8fff0'],krakenFar=['#03070c','#061016','#0b1e26','#133238','#1f5250'],krakenTeeth=['#4a3a34','#94806c','#d4c4a0','#fff4d8'],krakenHurt=['#02080a','#c8fff0']
const krakenSheet=[220,200,110,150]
function krakenHead(stage,g,lid,dead){
 const S=krakenSkin,F=krakenFar,ring=(x,y,r)=>[0,1,2,3,4,5,6,7,8,9].map(i=>[x+r*Math.cos(i*Math.PI/5),y+r*Math.sin(i*Math.PI/5)]),J=P=>P.map(([x,y])=>{const [a,b]=spun([x-4,y+7],.5*g);return [a+4,b-7+2*g]})
 for(const [x,l,b] of [[-16,15,-4],[-8,18,-2],[14,15,4],[22,12,7]])rod([[x,-6,10],[x+b*.5,-6+l*.6,8],[x+b,-4+l,4],[x+b*2,-5+l,2]],F,{soft:S[0]})
 // All spearhead, and one eye like a lamp.
 slab([[-8,-98],[-30,-78],[-40,-56],[-26,-60],[-14,-66]],F,{R:5,soft:S[0]});slab([[-8,-98],[14,-82],[28,-62],[14,-64],[2,-68]],S,{R:5,soft:S[0]})
 for(const P of [[[-9,-94],[-24,-76],[-34,-60]],[[-7,-94],[8,-80],[22,-64]]])crease(P,S[3],2)
 puff([[-17,16],[-25,-16],[-26,-44],[-19,-66],[-8,-99],[3,-68],[14,-48],[21,-28],[21,-6],[14,16],[-4,20]],S,{R:16,gain:.95,spec:.5,soft:S[0]})
 const dots=[[-9,-84],[-12,-74],[-14,-64],[-17,-54],[-18,-44],[-18,-34],[-16,-24],[-3,-74],[-2,-64],[-6,-54],[-9,-20],[-12,-10]]
 dots.forEach(([x,y],i)=>{const out=dead||i%4<stage;puff(ring(x,y,1.8),out?[S[1],S[3]]:['#0c5048','#2cb4a0','#a0ffe8'],{R:2,edge:false});if(!out)markAt(x,y,'#eafff8')})
 if(stage>0)for(const [k,d] of [[krakenHurt[0],0],['#3cc4ac',1]])crease([[-12+d,-58],[-5+d,-50],[-9+d,-42],[-3+d,-36]],k)
 if(stage>1){for(const [k,d] of [[krakenHurt[0],0],['#3cc4ac',1]])crease([[-20+d,-30],[-11+d,-26],[-14+d,-17]],k);slab([[-34,-66],[-28,-69],[-30,-60]],[S[0]],{edge:false});slab([[18,-74],[24,-70],[18,-68]],[S[0]],{edge:false})}
 if(stage>2)for(const [k,d] of [[krakenHurt[0],0],['#3cc4ac',1]])crease([[-4+d,-88],[0+d,-78],[-4+d,-70],[2+d,-62]],k)
 // The mouth, mostly teeth.
 slab([[3,-13],[24,-15],[31,-9],...J([[28,-4],[20,0],[4,-2]])],['#010304','#12060c'],{edge:false})
 puff(J([[1,-5],[10,-4],[20,-4.6],[30,-7],[27,-1],[16,3.6],[4,2]]),S,{R:4,spec:.4,soft:S[0]})
 for(const [x,l] of [[10,6.4],[14,7.6],[18,7.6],[22,6.6],[26,5.4]])spike([[x,-13],[x+.6,-13+l*.5],[x+1.4,-13+l]],3.6,krakenTeeth)
 for(const [x,l] of [[12,5],[16,6],[20,6],[24,5]])spike(J([[x,-3.6],[x+.5,-4-l*.5],[x+.8,-4-l]]),3.2,krakenTeeth)
 puff([[4,-13],[13,-18],[25,-17],[34,-9],[26,-12],[12,-11]],S,{R:4,spec:.4,soft:S[0]})
 // The eye, and the brow that comes down over it.
 puff(ring(10,-32,11.5),['#02080a','#08282c'],{R:3,soft:S[0]})
 if(!dead){puff(ring(10.6,-32,9.6),['#0c5a54','#22a090','#5cecd0','#c8fff0'],{R:7,spec:.3,edge:false});puff([[11.6,-41],[14,-32],[11.6,-23],[9.2,-32]],['#010406'],{edge:false});for(const q of [[6,-36],[7,-36],[6,-35]])markAt(...q,'#ffffff')
  if(stage>1)crease([[3,-28],[9,-25],[16,-27]],'#0c5a54')}
 const low=dead?17:13*lid;puff([[-5,-37],[2,-47],[13,-48],[24,-38],[23,-34+low],[13,-42+low*1.1],[3,-39+low]],S,{R:4,spec:.4,soft:S[0]})
 for(const [x,y,a] of [[2,-45,-3],[9,-48,-1],[16,-46,2]])spike([[x,y+2],[x+a*.5,y-5],[x+a,y-(stage>2&&a<0?6:11)]],5,S)
}
// An arm is as thick as it is far from its tip, whatever is under the water. Suckers on the
// inside of the curl, a few fins down the back, and lights along the side.
function krakenLimb(P,far,cut,k){
 const C=clayCurve(P,7),S=far?krakenFar:krakenSkin,d=[0];for(let i=C.length-1;i>0;i--)d.push(d[d.length-1]+Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]));d.reverse()
 const wide=s=>k*Math.min(14.5,2.2+1.25*Math.sqrt(s)*.62+s*.085),pts=[],pale=[],out=[];let due=3
 for(let i=0;i<C.length;i+=2){const a=C[Math.max(0,i-1)],b=C[Math.min(C.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,w=wide(d[i]),[x,y]=C[i];pts.push([x,y,w]);pale.push([x-nx*w*.3,y-ny*w*.3,w*.4]);out.push([x,y,nx,ny,w,d[i],(b[0]-a[0])/l,(b[1]-a[1])/l])}
 out.forEach(([x,y,nx,ny,w,s,tx,ty],i)=>{if(i%4===1&&s>44)spike([[x+nx*w*.25,y+ny*w*.25],[x+nx*(w*.5+2)-tx,y+ny*(w*.5+2)-ty],[x+nx*(w*.5+5*k)-tx*4,y+ny*(w*.5+5*k)-ty*4]],5*k,S)})
 const some=P=>P.filter((_,i)=>i%2===0||i===P.length-1)
 rod(some(pts),S,{spec:.4,soft:S[0]});rod(some(pale),krakenPale,{edge:false,bias:far?-.25:-.04})
 for(let i=C.length-1;i>0;i--)if(d[i]>=due){due=d[i]+4.2*k;const a=C[i-1],b=C[Math.min(C.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=wide(d[i]),x=C[i][0]+(b[1]-a[1])/l*w*.34,y=C[i][1]-(b[0]-a[0])/l*w*.34;
  // The great arms have suckers you could lose a hand in.
  if(k>1.3&&w>9){const r=Math.min(2.5,w*.13);due+=r*1.5;puff([0,1,2,3,4,5,6,7].map(q=>[x+(r+.9)*Math.cos(q*.785),y+(r+.9)*Math.sin(q*.785)]),['#0a3a3c','#8cecd4','#d8fff4'],{R:2,edge:false});for(const [i,j] of [[0,0],[1,0],[0,1]])markAt(x+i-.4,y+j-.4,'#06282a')}
  else{markAt(x,y,'#0c5a54');markAt(x+1,y,'#e8fff8')}}
 out.forEach(([x,y,nx,ny,w,s],i)=>{if(i%3===0&&s>12){markAt(x+nx*w*.2,y+ny*w*.2,far?'#2c9c8c':'#7cf4dc');markAt(x+nx*w*.2+1,y+ny*w*.2,'#1c7c74')}})
 if(cut)for(const q of k>1.3?[9,16]:[9]){const [x,y]=C[C.length-q],r=3*k;crease([[x-r,y-r-1],[x+r*.6,y+r]],krakenHurt[0]);crease([[x-r+1,y-r-1],[x+r*.6+1,y+r]],krakenHurt[1])}
}
function krakenKeg(q){
 const s=clayStamp('krakenkeg',1,1,()=>{puff([[-9,-5],[-5,-8],[5,-8],[9,-5],[10,0],[9,5],[5,8],[-5,8],[-9,5],[-10,0]],['#2a1a16','#4c3426','#7c5638','#a47c54','#c8a070'],{R:8,spec:.2});for(const x of [-5,5])crease([[x,-8],[x+1,0],[x,8]],'#3c4250');for(const x of [-6,4])crease([[x,-8],[x+1,0],[x,8]],'#8c94a4');for(const y of [-3,2])crease([[-3,y],[3,y]],'#4c3426')},1,Math.round(q.turn/.26)*.26,[30,30,15,15]);c.drawImage(clayPicture(s),round(q.x)-s.ox,round(q.y)-s.oy)
}
const krakenSea=(x,t)=>floor-5+1.6*Math.sin(x*.16+t*2.1)+.9*Math.sin(x*.31-t*1.6)
const krakenBulk=o=>o.raged?1.15:1.85
function drawKraken(o){
 const {h,a,b,up}=krakenLook(o),stage=o.hp?wearStage(o.hp):3,t=reduced.matches?0:time,keg=krakenBarrel(o),X=78,k=krakenBulk(o),cut=o.hp<bossMaxHP*(up?.45:.8)
 const P=q=>q.map(([x,y])=>[x-X,y]),g=Math.round(Math.max(0,h.jaw)*4)/4,lid=Math.round(h.lid*5)/5,turn=Math.round(h.turn*30/Math.PI)*Math.PI/30
 c.save();c.beginPath();c.rect(-40,-240,142,240+floor+1);for(let x=102;x<156;x+=2)c.rect(x,-240,2,240+round(krakenSea(x,t))+1);c.clip();c.imageSmoothingEnabled=false
 clayBegin(1);krakenLimb(P(b),true,cut,k);clayShow(X,floor);if(keg?.held)krakenKeg(keg)
 if(up){
  clayBegin(1,-1);clayPress(clayStamp('krakenhead'+stage+g+lid+!o.hp,1,-1,()=>krakenHead(stage,g,lid,!o.hp&&h.lid>=1),1,turn,krakenSheet),0,h.y,krakenSkin[0]);clayShow(round(krakenX+h.x),floor)
  if(o.hp||h.lid<1){const [x,y]=spun([10,-32],h.turn);c.save();c.globalCompositeOperation='source-atop';drawGlow(round(krakenX+h.x-x),round(floor+h.y+y),18,'#5cecd0',.34*(1-h.lid*.6)*(1+.15*Math.sin(t*3)));c.restore()}
 }
 clayBegin(1);krakenLimb(P(a),false,cut,k);clayShow(X,floor);if(keg&&!keg.held)krakenKeg(keg)
 c.restore()
}
// Something down there, looking up. It gets nearer as the arms take a beating.
function krakenBelow(o,t){
 const s=o.act?.kind==='haul'?o.act.t:0;if(o.raged||!o.act&&!o.hp)return
 const near=Math.min(1,(1-o.hp/bossMaxHP)/(1-krakenSurface)),rise=easeStep(s,.7,surfaceAt),x=124+6*Math.sin(t*.5)*(1-rise),y=floor+25-5*near-15*rise,blink=Math.abs(Math.sin(t*.37+1))<.05?.15:1,w=6+2*near+5*rise,tall=Math.max(1,w*.62*blink)
 c.save();c.beginPath();c.rect(103,floor-3,60,80);c.clip();drawGlow(round(x),round(y),round(20+10*near+16*rise),'#5cecd0',.3+.16*near+.4*rise)
 c.globalAlpha=.5+.2*near+.3*rise;for(let j=-Math.ceil(tall);j<=tall;j++){const q=round(w*Math.sqrt(Math.max(0,1-(j/(tall+.3))**2)));box(round(x)-q,round(y)+j,q*2+1,1,j<0?'#8cf4dc':'#3cc4ac')}
 c.globalAlpha=.9;const q=Math.max(1,round(tall*.8));for(let j=-q;j<=q;j++)box(round(x)-1+(Math.abs(j)>q*.6?1:0),round(y)+j,Math.abs(j)>q*.6?1:2,1,'#02080a');c.restore()
}
function krakenShadow(o){const {h,a,b}=krakenLook(o);for(const p of [a,b]){const [x,y]=p[4];if(x<98)groundShadow(x+8,20,Math.max(0,-y-6))}if(o.raged&&h.x<-16)groundShadow(92,24,0)}
function drawKrakenFront(o){
 const a=o.act,t=reduced.matches?0:time;krakenBelow(o,t);c.save()
 // The swell it is standing in.
 for(let x=102;x<154;x+=2){const y=round(krakenSea(x,t));c.globalAlpha=.55;box(x,y+1,2,7,'#0e3a40');c.globalAlpha=.9;if((x*7+Math.floor(t*3)*5)%11<7)box(x,y,2,1,'#8cd0c0');c.globalAlpha=.3;box(x,y+2,2,1,'#4c9a90')}
 c.globalAlpha=1
 if(o.hp&&a&&!finished()){
  const L=krakenLook(o),keg=krakenBarrel(o)
  for(const b of a.beats||[]){const f=1-Math.abs(a.t-(b.at-glintLead))/.115;if(f<=0)continue;if(b.arm==='bite')starGlint(krakenX+L.h.x-26,floor+L.h.y-14,f,16);else if(b.barrel){if(keg)starGlint(keg.x,keg.y,f,16)}else{const [x,y]=L[b.arm][4];starGlint(x,floor+y,f,16)}}
  if(a.kind==='dazed'&&a.t<a.length&&a.t>.2){for(let i=0;i<4;i++){const w=t*4.6+i*Math.PI/2,x=round((o.raged?krakenX+L.h.x-34:88)+15*Math.cos(w)),y=round(floor-(o.raged?74:34)+4*Math.sin(w)),n=Math.sin(w)>0?2:1;box(x-n,y,2*n+1,1,'#ffdf7a');box(x,y-n,1,2*n+1,'#ffdf7a');box(x,y,1,1,'#ffffff')}}
 }
 for(const s of krakenBits){c.globalAlpha=Math.min(1,s.life*3);if(s.kind==='plank'){const q=s.spin+s.life*9,k=Math.cos(q),j=Math.sin(q);for(let i=-3;i<=3;i++)box(s.x+i*k,s.y+i*j-1,2,2,s.color)}else{const l=s.life>.3?2:1;box(s.x,s.y,l,l,s.color)}}
 c.globalAlpha=1
 if(o.surge<.5&&o.raged){c.globalAlpha=.6*(1-o.surge/.5);const r=16+130*o.surge/.5;for(let i=0;i<48;i++){const q=i*Math.PI/24;box(krakenX-10+Math.cos(q)*r,floor-44+Math.sin(q)*r,3,2,'#5cecd0')}c.globalAlpha=1}
 c.restore()
}
function drawDeck(t,o){
 c.save();c.imageSmoothingEnabled=false;const s=reduced.matches?0:t
 drawGlow(22,90,60,'#ffb45c',.2+.02*Math.sin(s*7));
 // Rain, and the swell going by behind the rail.
 if(s)for(let i=0;i<26;i++){const q=(s*(1.5+i%5*.12)+i*.37)%1,x=(i*61%176)-4-q*22,y=-viewHeight+q*(viewHeight+floor)+0;c.globalAlpha=.22;line(x,y,x-1.6,y+7,'#a8d4d0')}
 for(let k=0;k<2;k++)for(let x=-8;x<152;x+=3){const y=78+k*10+round(1.5*Math.sin(x*.07+s*(1+k*.4)+k*3)+.8*Math.sin(x*.17-s));if((x+k*5+Math.floor(s*2)*3)%13<6){c.globalAlpha=.4;box(x,y,3,1,'#6cb8ac')}}
 c.globalAlpha=1;if(deckart.complete)c.drawImage(deckart,-8,-120);c.restore()
}
const deckart=new Image();deckart.src='data:image/png;base64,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'
