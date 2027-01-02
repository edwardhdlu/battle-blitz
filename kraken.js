// The Drowned Kraken. At first there are only two great tentacles over the stern, and a light
// moving about under the water. A tentacle that has struck lies on the boards a moment, and
// that is where it can be cut. Hurt enough, they break the boat up from the stern forward and
// he has to jump for it, twice. Then the sea goes quiet, and the rest of it comes up in the gap.
const krakenX=127,krakenKnight=53,krakenHP=660
const krakenBags=[['lash','slam','barrel'],['lash','flurry','spear','slam','barrel','gaze']]
// The far arm is b, the near one a. Each set is when the first lands, then the gaps.
const krakenSets=[[[['b',1.25],['a',.72]],[['a',1.2],['b',.72],['a',.78]]],[[['a',1.1],['b',.56],['a',.62]],[['b',1.1],['a',.52],['b',.9]],[['a',1.1],['b',.56],['a',.62],['b',.56]]]]
const krakenOpenFor=[1.15,.98],krakenRedFor=.62,barrelOut=.62,barrelHome=.36,krakenSurface=.6,boatBreaks=[2.05,3.65],deckWide=111,deckSlide=.52,surfaceAt=5.25,surfaceFor=6.5
// Its stare. Everything goes dark but the eye, and then that shuts too. It opens again in the
// same place every time, only nearer: pale, to be turned aside, or red, raking the deck. Each is
// how long it looks before it strikes, and whether it is red. The last is right on top of him.
const gazeSets=[[[[.62],[.56],[.78,1]],[[.85],[.78,1],[.56]],[[.78,1],[.56],[.85]]],[[[.58],[.54],[.74,1],[.54]],[[.85],[.74,1],[.54],[.54]],[[.74,1],[.54],[.85],[.52]]]]
const gazeShut=.5,gazeFirst=1,gazeGap=.34,gazeGreat=1.1
// Where, far enough out over the stern for a red one to pass under him, and how big.
const gazeSpot=[112,-68],gazeSizes=[1,1.3,1.6,1.9]
function planGaze(o,a){
 const set=gazeSets[o.hp<bossMaxHP*.3?1:0];let t=gazeFirst
 a.looks=set[o.stares++%set.length].map(([hold,red],i)=>{const e={red:!!red,open:t,at:t+hold,size:gazeSizes[i]};t=e.at+gazeGap;return e})
 a.great={open:t+.3,at:t+.3+gazeGreat,size:2.6,great:true};a.looks.push(a.great);a.end=a.great.at;a.arm='gaze'
}
const gazeMeets=()=>[player.x+17,floor-14]
function advanceGaze(o,a,crossed){
 const u=player
 if(crossed(.02)){beep(90,40,.9,.3,'sine');noise(500,60,.8,.3)}
 if(crossed(gazeShut)){noise(300,120,.12,.3);beep(70,50,.14,.2)}
 for(const e of a.looks){
  if(crossed(e.open)){noise(900,260,.1,.24);beep(e.red?150:e.great?64:210,e.red?96:e.great?52:170,.22,.2,'triangle')}
  if(e.red){if(crossed(e.at-krakenRedFor))beep(110,330,.5,.12);if(crossed(e.at-.2))noise(600,2200,.34,.3)}
  else if(crossed(e.at-glintLead-.03))beep(880,1320,.09,e.great?.12:.09)
  if(e.great&&crossed(e.at-.95))beep(60,240,.9,.26,'sawtooth')
  if(!crossed(e.at))continue
  if(e.red){if(u.y>floor-12)incoming(20,true,false);beep(420,90,.26,.16,'sawtooth')}
  else{
   if(e.great){noise(2400,200,.34,.6);beep(620,60,.4,.26,'sawtooth');shakeAge=0;shakeStrength=3.6}else{noise(3200,900,.1,.3);beep(980,240,.12,.14,'sawtooth')}
   if(u.y>floor-24){u.clash=0;incoming(e.great?15:10,false,false);if(u.hp&&u.clash>0){e.turned=true;if(e.great)a.turned=a.t}}
  }
  if(!u.hp)return
 }
 // It cannot bear to be looked at either.
 if(a.turned&&crossed(a.turned+.2)){const [x,y]=gazeSpot;for(let i=0;i<18;i++)krakenBit(x,floor+y,(Math.random()-.5)*170,(Math.random()-.7)*130,i%2?'#a8fce8':'#ffffff','drop');noise(1800,160,.2,.55);shakeAge=0;shakeStrength=4;o.glare=0;dazeKraken(o,true)}
}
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
  // The first thing it does when it has come up is look at him.
  if(o.raged&&!o.stares)o.bag.sort((x,y)=>(y==='gaze')-(x==='gaze'))
 }
 const kind=o.last=o.bag.shift(),r=o.raged?1:0,a={kind,beats:[],slams:[]}
 if(kind==='lash'){let t=0;a.beats=krakenSets[r][o.sets++%krakenSets[r].length].map(([arm,gap])=>({arm,at:t+=gap}))}
 if(kind==='slam')a.slams=r?[{arm:'b',at:1.2},{arm:'a',at:2.2}]:o.turns++%2?[{arm:'a',at:1.35},{arm:'b',at:2.4}]:[{arm:'b',at:1.35}]
 if(kind==='flurry'){const [x,y]=o.turns++%2?['a','b']:['b','a'];a.beats=[{arm:x,at:1.1},{arm:y,at:1.66}];a.slams=[{arm:x,at:2.7}]}
 if(kind==='barrel')a.beats=[{arm:'b',at:r?1.85:2.05,barrel:true}]
 if(kind==='spear')a.beats=[{arm:'b',at:1.1},{arm:'spear',at:1.95}]
 if(kind==='gaze'){planGaze(o,a);return krakenDo(o,a)}
 const last=[...a.beats,...a.slams].sort((x,y)=>x.at-y.at).pop();a.end=last.at;a.arm=last.arm
 krakenDo(o,a)
}
function dazeKraken(o,eye=false){krakenDo(o,{kind:'dazed',length:reeling(1.55),eye});note('STAGGERED',1.2);noise(700,120,.3,.4);beep(130,48,.4,.2,'sawtooth')}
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
  boatBreaks.forEach((at,i)=>{
   if(crossed(at-1.05)){noise(500,120,.5,.3);krakenWet(i?116:140,floor-4,10,44)}
   if(crossed(at-krakenRedFor))beep(110,330,.5,.12)
   if(crossed(at-.3))noise(260,700,.24,.2)
   if(crossed(at-.13))noise(1500,240,.2,.4)
   if(crossed(at)){
    shakeAge=0;shakeStrength=6;noise(900,40,.6,.8);noise(2600,300,.3,.4);beep(84,26,.5,.36)
    for(const x of [14,40,62,86])krakenStaves(x,floor-4,9);krakenWet(60,floor-2,26,110)
    if(u.y>floor-12){incoming(20,true,false);if(!u.hp)return}
    // The blow throws him across to the next part of the boat, however well he jumped.
    o.deck=i+1;o.slide=0;u.y=Math.min(u.y,floor-1);u.vy=-(u.y<floor-20?96:150);u.floor=false;u.jumping=true
   }
   if(crossed(at+.34)||crossed(at+.5))krakenWet(112+Math.random()*26,floor-4,14,70)
  })
  if(a.t>.3&&a.t<.9&&Math.random()<dt*40)krakenWet(106+Math.random()*38,floor-4,1,34)
  // Nothing at all for a moment. Then a good deal.
  if(crossed(surfaceAt-.75))beep(46,64,.8,.3,'sine')
  if(a.t>surfaceAt-.45&&a.t<surfaceAt&&Math.random()<dt*60)krakenWet(112+Math.random()*30,floor-4,1,26)
  if(crossed(surfaceAt)){o.raged=true;o.bag=[];o.surge=0;note('ENRAGED',1.1);shakeAge=0;shakeStrength=6;noise(1100,50,.9,.75);beep(150,36,.9,.36,'sawtooth');krakenWet(124,floor-14,60,150)}
  if(a.t>surfaceFor)krakenRest(o);return
 }
 if(a.kind==='gaze'){advanceGaze(o,a,crossed);if(o.act!==a||!u.hp)return}
 for(const b of a.beats){
  if(crossed(b.at-glintLead-.03))beep(880,1320,.09,.09)
  if(b.barrel){
   if(crossed(.34)||crossed(.78)){noise(900,300,.14,.24);krakenWet(140,floor-2,8,44)}
   if(crossed(b.at-barrelOut)){noise(700,1900,.2,.3);beep(120,220,.16,.12)}
  }else if(crossed(b.at-.14))noise(1000,2400,.15,.26)
  if(b.arm==='spear'&&crossed(b.at-.45))beep(120,70,.34,.18,'sawtooth')
  if(crossed(b.at)){
   if(u.y<=floor-24)a.clean=-9
   else{u.clash=0;incoming(b.barrel||b.arm==='spear'?15:10,false,false);if(u.clash>0)a.clean++;else a.clean=-9}
   if(!u.hp)return
   if(b.barrel){
    noise(1400,300,.1,.4);beep(200,90,.1,.2,'square')
    // Met squarely, it goes back where it came from.
    if(u.clash>0){a.returned=a.t;a.clean=-9}else krakenStaves(u.x+18,floor-16)
   }else krakenSlap(.4)
  }
 }
 if(a.returned&&crossed(a.returned+barrelHome)){noise(1800,160,.16,.55);beep(110,50,.2,.26);shakeAge=0;shakeStrength=3;const [x,y]=krakenTarget(o);krakenStaves(x-8,y+4,20);if(o.raged)krakenWet(x-6,y+6,14,30);return dazeKraken(o,o.raged)}
 for(const s of a.slams){
  if(crossed(s.at-krakenRedFor))beep(110,330,.5,.12)
  if(crossed(s.at-.13))noise(1500,240,.2,.4)
  if(crossed(s.at)){noise(420,50,.34,.6);beep(92,30,.3,.3);shakeAge=0;shakeStrength=4.2;krakenWet(u.x+20,floor-2,18,54);if(u.y>floor-12){incoming(20,true,false);if(!u.hp)return}}
 }
 if(a.beats.length>1&&!a.slams.length&&a.t>a.end+.12&&a.clean===a.beats.length)return dazeKraken(o)
 if(a.t>a.end+krakenOpenFor[o.raged?1:0]+.18&&!a.returned&&!a.turned)krakenRest(o)
}
function krakenOpen(o){
 const a=o.act,s=a?.t;if(!a)return false
 if(a.kind==='dazed')return s>.12&&s<a.length+.04
 return a.end!==undefined&&!a.returned&&!a.turned&&s>a.end+.14&&s<a.end+krakenOpenFor[o.raged?1:0]+.03
}
function krakenContact(u,o){if(!krakenOpen(o))return false;o.hitAt=[u.x+28,o.raged&&(o.act.kind==='dazed'||o.act.arm==='spear'||o.act.arm==='gaze')?22:9];return true}
function krakenStruck(o){noise(1200,260,.08,.3);o.sting=0;for(let i=0;i<7;i++)krakenBit(player.x+28,floor-10,20+Math.random()*60,-30-Math.random()*60,i%2?'#0a2a30':'#3cc4ac','drop')}
function krakenDanger(o){const a=o.act;return !!a?.slams?.some(s=>a.t>s.at-krakenRedFor&&a.t<s.at)||a?.kind==='haul'&&boatBreaks.some(at=>a.t>at-krakenRedFor&&a.t<at)}
// How far the boat has still to go by under him.
const deckShift=o=>deckWide*easeStep(o.slide??9,0,deckSlide),deckEdge=o=>o.deck?Math.min(102,102-deckWide+deckShift(o)):102
function endKraken(o){o.was=krakenLook({...o,hp:1})}
let krakenBits=[]
function krakenBit(x,y,vx,vy,color,kind){if(krakenBits.length<220)krakenBits.push({x,y,vx,vy,color,kind,spin:Math.random()*6,life:kind==='plank'?.9+Math.random()*.8:.35+Math.random()*.4})}
function updateKraken(o,dt){
 if(player.hp&&o.hp)o.shown=krakenLook(o)
 for(const k of ['jolt','surge','sting','slide','glare'])o[k]+=dt
 {const a=o.act,want=o.hp&&player.hp&&a?.kind==='gaze'&&a.t<a.end+.12?1:0;o.dark+=(want-o.dark)*Math.min(1,dt*(want?7:o.glare<.5?16:6))}
 for(const s of krakenBits){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;s.vy+=280*dt;if(s.y>floor-1&&s.x<deckEdge(o)){s.y=floor-1;s.vy*=-.3;s.vx*=.6;if(Math.abs(s.vy)<14)s.vy=0}}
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
// The near one comes up well clear of the stern post and goes over the top of it.
const krakenGreat={
 a:{rest:[[124,14],[115,-22],[100,-47],[83,-48],[81,-34]],cock:[[124,14],[119,-38],[109,-78],[90,-94],[79,-80]],hit:[[124,14],[115,-30],[100,-48],[86,-43],[75,-21]],high:[[123,14],[117,-46],[112,-84],[98,-105],[82,-99]],flat:[[125,14],[112,-22],[91,-13],[68,-7],[44,-6]],limp:[[125,14],[112,-24],[98,-15],[86,-7],[72,-7]],rise:[[123,14],[118,-22],[117,-52],[115,-78],[111,-98]],roar:[[123,14],[115,-32],[106,-66],[93,-88],[80,-99]]},
 b:{rest:[[143,14],[150,-42],[141,-84],[121,-94],[115,-79]],cock:[[141,14],[150,-50],[141,-90],[121,-106],[104,-97]],hit:[[141,14],[143,-58],[121,-83],[94,-60],[75,-22]],high:[[141,14],[149,-54],[135,-96],[112,-110],[94,-103]],flat:[[141,14],[137,-42],[110,-28],[79,-8],[44,-6]],limp:[[141,14],[138,-40],[114,-30],[94,-11],[72,-7]],rise:[[141,14],[142,-24],[140,-56],[142,-84],[139,-106]],dip:[[141,14],[149,-24],[151,-32],[147,-18],[142,10]],toss:[[141,14],[146,-54],[131,-90],[109,-88],[95,-66]],lift:[[141,14],[150,-46],[142,-88],[124,-104],[109,-93]],roar:[[141,14],[151,-46],[148,-84],[132,-105],[114,-110]]}
}
const krakenArms={
 a:{coil:[[121,13],[115,-11],[110,-28],[97,-34],[87,-27]],spear:[[121,13],[111,-14],[97,-20],[84,-18],[69,-16]],rest:[[121,13],[111,-14],[98,-27],[85,-27],[77,-14]],cock:[[121,13],[112,-20],[99,-45],[85,-58],[73,-49]],hit:[[121,13],[111,-17],[96,-29],[82,-28],[70,-19]],high:[[121,13],[111,-35],[104,-72],[91,-94],[76,-90]],flat:[[122,13],[110,-17],[89,-10],[66,-4],[43,-4]],limp:[[122,13],[110,-18],[96,-11],[84,-5],[70,-5]],grip:[[121,13],[112,-17],[100,-23],[90,-12],[84,-4]],rise:[[121,13],[116,-12],[115,-32],[114,-50],[111,-66]],roar:[[121,13],[111,-15],[96,-33],[82,-45],[69,-58]]},
 b:{rest:[[138,12],[147,-36],[126,-92],[104,-99],[94,-82]],cock:[[138,12],[148,-46],[128,-106],[102,-113],[85,-96]],hit:[[138,12],[148,-60],[122,-106],[90,-78],[71,-20]],high:[[138,12],[146,-54],[124,-110],[96,-120],[75,-106]],flat:[[138,12],[134,-40],[108,-24],[78,-5],[43,-4]],limp:[[138,12],[135,-38],[112,-26],[92,-7],[70,-5]],grip:[[138,12],[140,-40],[120,-40],[102,-20],[92,-5]],rise:[[139,12],[142,-20],[142,-50],[143,-76],[141,-98]],dip:[[138,12],[147,-24],[150,-30],[146,-16],[141,10]],toss:[[138,12],[149,-54],[126,-104],[98,-102],[82,-74]],lift:[[138,12],[148,-46],[128,-104],[104,-112],[88,-95]],roar:[[138,12],[149,-46],[146,-86],[130,-108],[112,-114]]}
}
// The head: where it is, how far it has been pulled up, how it leans, how its beard is spread, and its eye.
// Far too big to be seen all at once. Measured from a point at the edge of the picture.
const krakenHeads={up:{x:0,y:-4,turn:0,jaw:0,lid:.15},lean:{x:-5,y:1,turn:.1,jaw:.5,lid:.3},draw:{x:7,y:-9,turn:-.07,jaw:.25,lid:.35},slump:{x:-6,y:6,turn:.2,jaw:.3,lid:.3},roar:{x:2,y:-18,turn:-.1,jaw:1,lid:0},sunk:{x:8,y:276,turn:0,jaw:.5,lid:.4}}
const krakenAt=142,krakenTall=1.75
const armSink=(P,d)=>d>0?P.map(([x,y])=>[x,y+d]):P
const armMix=(p,q,f)=>f<=0?p:p.map(([x,y],i)=>[x+(q[i][0]-x)*f,y+(q[i][1]-y)*f])
const headMix=(p,q,f)=>{if(f<=0)return p;const o={};for(const k in p)o[k]=p[k]+(q[k]-p[k])*f;return o}
// Its brow hangs out over the boat, so until that is clear of the water it stays out past the
// stern, and only then leans in.
const clearStern=h=>h.y>8?{...h,x:h.x+34*easeStep(h.y,8,60)}:h
function krakenLook(o){
 const calm=reduced.matches?0:1,a=o.act,s=a?.t||0,E=(x,y)=>easeStep(s,x,y),up=!!o.raged,set=up?krakenArms:krakenGreat,t=time
 const sway=(P,k,n)=>P.map(([x,y],i)=>[x+calm*i*.55*Math.sin(t*1.5+k-i*.8)*n,y+calm*i*.5*Math.cos(t*1.2+k*2-i*.7)*n])
 let h={...krakenHeads[up?'up':'sunk']},A=sway(set.a.rest,0,1),B=sway(set.b.rest,2,1);h.y+=calm*1.2*Math.sin(t*1.3);h.turn+=calm*.03*Math.sin(t*.9)
 const head=(n,f)=>{h=headMix(h,typeof n==='string'?krakenHeads[n]:n,f)},arm=(k,n,f)=>{if(k==='a')A=armMix(A,set.a[n],f);else if(k==='b')B=armMix(B,set.b[n],f)}
 if(!o.hp){
  // It lets go of the boat an arm at a time, and the sea has it back.
  const d=deathAge,w=o.was;if(w){h=w.h;A=w.a;B=w.b}
  head('roar',easeStep(d,0,.25));arm('a','roar',easeStep(d,0,.3));arm('b','roar',easeStep(d,.05,.35));h.x+=calm*Math.sin(d*50)*(d<.6?1:0)
  arm('a','limp',easeStep(d,.38,.52));arm('b','limp',easeStep(d,.6,.76));head({...krakenHeads.slump,x:-4,y:8,turn:.12},easeStep(d,.5,1));h.lid=Math.max(h.lid,easeStep(d,.8,1.3))
  arm('a','rise',easeStep(d,1.1,1.5));arm('b','rise',easeStep(d,1.25,1.65));A=armSink(A,130*easeStep(d,1.46,2.3)**1.3);B=armSink(B,150*easeStep(d,1.6,2.45)**1.3)
  head({...krakenHeads.sunk,turn:.06,lid:1},easeStep(d,1.2,2.6)**1.4);return {h:clearStern(h),a:A,b:B,up}
 }
 if(!player.hp){const d=deathAge,w=o.shown||o.was;if(w&&d<.3){const f=easeStep(d,0,.3);h=headMix(w.h,h,f);A=armMix(w.a,A,f);B=armMix(w.b,B,f)}const f=easeStep(d,.35,.7);if(up)head({...krakenHeads.roar,jaw:.5+.5*calm*Math.sin(d*7)},f);arm('a','roar',f);arm('b','roar',f);return {h,a:sway(A,0,f*2),b:sway(B,2,f*2),up}}
 if(!a)return {h,a:A,b:B,up}
 const late=a.end+krakenOpenFor[o.raged?1:0]
 for(const b of a.beats||[]){
  const d=s-b.at,again=a.beats.concat(a.slams).some(q=>q.arm===b.arm&&q.at>b.at)
  if(b.arm==='spear'){
   // Drawn back beside the eye like a spear, and straight in. All its weight goes after it,
   // which is what brings the eye down where he can get at it.
   arm('a','coil',easeStep(d,-.68,-.36)*(1-easeStep(d,-.16,-.03)));if(d>-.4&&d<-.16)A=A.map(([x,y],i)=>[x+calm*.12*i*Math.sin(s*64),y])
   arm('a','spear',easeStep(d,-.16,0)*(1-easeStep(d,.1,.28)));arm('a','limp',easeStep(d,.1,.3)*(1-E(late-.05,late+.15)))
   head('draw',easeStep(d,-.62,-.33)*(1-easeStep(d,-.16,-.02)));head('lean',easeStep(d,-.18,0)*(1-easeStep(d,.1,.3)));continue}
  if(b.barrel){arm('b','dip',easeStep(s,0,.34)*(1-easeStep(s,.42,.85)));arm('b','lift',easeStep(s,.46,.9)*(1-easeStep(d,-barrelOut-.05,-.06)));if(d>-barrelOut-.28&&d<-barrelOut)B=B.map(([x,y],i)=>[x+i*1.4*easeStep(d,-barrelOut-.28,-barrelOut),y])}
  else arm(b.arm,'cock',easeStep(d,-.62,-.32)*(1-easeStep(d,-.17,-.01)))
  arm(b.arm,b.barrel?'toss':'hit',easeStep(d,b.barrel?-barrelOut-.02:-.17,b.barrel?-barrelOut+.14:0)*(1-easeStep(d,again?.04:.12,again?.2:.3)));if(d>-.5&&d<0)h.x+=calm*2*easeStep(d,-.5,-.2)
 }
 for(const q of a.slams||[]){
  const d=s-q.at,f=a.slams.length>1&&q!==a.slams[a.slams.length-1];arm(q.arm,'high',easeStep(d,-.95,-.5)*(1-easeStep(d,-.13,-.02)));if(d>-.5&&d<-.13){const w=calm*1.1*Math.sin(s*60);if(q.arm==='a')A=A.map(([x,y],i)=>[x+w*i/4,y]);else B=B.map(([x,y],i)=>[x+w*i/4,y])}
  arm(q.arm,'flat',easeStep(d,-.13,0)*(1-easeStep(d,.05,.22)));if(f)arm(q.arm,'limp',easeStep(d,.05,.2)*(1-easeStep(d,.45,.7)))
 }
 if(a.kind==='gaze')h.lid=Math.max(h.lid*(1-E(0,.2)),1.25*E(gazeShut-.12,gazeShut)*(1-E(a.end+.16,a.end+.3)))
 if(a.end!==undefined&&!a.returned&&!a.turned){
  const f=E(a.end+.06,a.end+.24)*(1-E(late,late+.18));if(a.arm==='spear'||a.arm==='gaze'){head('slump',f);if(a.arm==='gaze')arm('a','limp',f);h.lid-=.35*f;h.turn+=calm*f*.03*Math.sin(s*9)}
  else{arm(a.arm,'limp',f);if(a.arm==='b')arm('a','cock',.85*f);const P=a.arm==='a'?A:B;if(f>0){const w=calm*f*Math.max(0,1-o.sting/.25);P[3][1]-=4*w;P[4][1]-=7*w;P[4][1]+=calm*f*Math.sin(s*8)}}
 }
 if(a.kind==='dazed'){
  const f=E(0,.2)*(1-E(a.length,a.length+.18))
  if(up){head('slump',f);h.turn+=calm*f*.04*Math.sin(s*5);A=armMix(A,set.a.grip.map(([x,y],i)=>[x+2+i*.4,y]),f);arm('b','rest',f)}
  else{arm('a','limp',f);arm('b','limp',E(.08,.3)*(1-E(a.length,a.length+.18)));const w=calm*f*Math.max(0,1-o.sting/.25);for(const P of [A,B]){P[3][1]-=4*w;P[4][1]-=7*w;P[4][1]+=calm*f*Math.sin(s*6+(P===A?0:2))}}
 }
 if(a.kind==='haul'){
  // Up off the boards and straight down into the sea, and then back with the rest of it.
  const out=E(surfaceAt-.06,surfaceAt+.56);arm('a','rise',up?1-E(surfaceAt+.42,surfaceAt+.72):E(0,.36));arm('b','rise',up?1-E(surfaceAt+.46,surfaceAt+.76):E(.06,.42))
  const d=up?150*(1-out):150*E(.3,1)**1.3;A=armSink(A,d);B=armSink(B,d)
  // One and then the other comes back to bring it down on the deck, and goes with the wreck.
  if(!up)boatBreaks.forEach((at,i)=>{
   if(s<at-1.1||s>at+.9)return
   const k=i?'a':'b',q=s-at,w=q>-.5&&q<-.13?calm*1.2*Math.sin(s*60):0
   let P=armMix(set[k].rise,set[k].high,E(at-.85,at-.45));P=armMix(P,set[k].flat,E(at-.13,at)).map(([x,y],j)=>[x+w*j/4+(q>0?deckShift(o):0),y]);P=armSink(P,150*(1-E(at-1.1,at-.6))+90*E(at+.1,at+.7));if(k==='a')A=P;else B=P
  })
  const r=E(surfaceAt+.45,surfaceAt+.75)*(1-E(surfaceFor-.5,surfaceFor-.05));arm('a','roar',r);arm('b','roar',r)
  if(up){h=headMix(krakenHeads.sunk,{...krakenHeads.roar,lid:0},out);h.y-=7*Math.sin(Math.PI*E(surfaceAt+.2,surfaceAt+.8));head('up',E(surfaceFor-.5,surfaceFor-.1));if(s<surfaceFor-.5)h.x+=calm*Math.sin(s*52)}
 }
 const w=o.was;if(w&&s<.2){const f=easeStep(s,0,.2);h=headMix(w.h,h,f);A=armMix(w.a,A,f);B=armMix(w.b,B,f)}
 // It screws its eye up at every cut, and shuts it on a barrel.
 if(up){
  const q=o.sting,shut=1-easeStep(q,.1,.24),squint=1-easeStep(q,.36,.6),f=Math.max(0,1-q/.3)**2;h={...h,x:h.x+2*f,y:h.y-7*f,turn:h.turn-.07*f}
  h.lid=Math.max(h.lid,.6*squint,1.25*shut);if(a.kind==='dazed'&&a.eye)h.lid=Math.max(h.lid,1.25*E(0,.05)*(1-E(.6,.9)))
 }
 if(o.jolt<.18){const f=(1-o.jolt/.18)**2;h={...h,x:h.x+3*f,turn:h.turn-.06*f}}
 return {h:clearStern(h),a:A,b:B,up}
}
// What its eye is doing: how wide the pupil is, and where it has gone. It watches him, goes to
// a thread when it is cut, and rolls when it has been knocked silly.
function krakenGaze(o){
 const a=o.act,s=a?.t||0;if(!o.hp)return deathAge<.5?[0,0,0]:[2,0,1]
 if(!player.hp)return [1,1,1]
 if(a?.kind==='dazed'&&s>.1&&s<a.length){if(o.sting<.3)return [0,0,0];const q=Math.floor(s*8)%6;return [2,...[[3,0],[1.5,-3],[-1.5,-3],[-3,0],[-1.5,3],[1.5,3]][reduced.matches?0:q]]}
 if(a?.kind==='haul')return s<surfaceAt+.95?[2,0,0]:[0,0,0]
 if(o.sting<.6)return [0,0,0]
 if(a?.kind==='gaze'&&s<a.end+.15)return [2,1.5,player.y<floor-10?-3.5:1.5]
 // Then on him, wherever he is, and narrowing as it picks its moment.
 const near=[...(a?.beats||[]),...(a?.slams||[])].some(b=>s>b.at-.55&&s<b.at+.05);return [near?0:1,1.5,player.y<floor-10?-3.5:1.5]
}
function krakenEye(o){const {h}=krakenLook(o),[x,y]=spun([10*krakenTall,-32*krakenTall],h.turn);return [krakenAt+h.x-x,floor+h.y+y]}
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
// Hardly lighter than the water it came out of. Only the eye, the suckers and a few small
// lights show.
const krakenSkin=['#010306','#03080e','#060e16','#0a1720','#11262f','#1d4048'],krakenPale=['#062426','#0c4a48','#2c9c8c','#a0f8e0'],krakenFar=['#010306','#02060b','#040b12','#07111a','#0c1c26'],krakenHurt=['#02080a','#c8fff0']
const krakenSheet=[180,312,106,278],krakenIron=['#14161c','#343842','#5c6270','#98a0ac']
// A line that stays whole at this size.
function krakenLine(P,color,wide=0){clayCurve(P,44).forEach(([x,y])=>{markAt(x,y,color);if(wide)markAt(x+wide,y,color)})}
function krakenHead(stage,g,lid,dead,[wide,lx,ly]=[1,0,0]){
 const S=krakenSkin,ring=(x,y,r,f=1)=>[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>[x+r*Math.cos(i*Math.PI/6),y+r*f*Math.sin(i*Math.PI/6)]),lit=(x,y,r,on)=>puff(ring(x,y,r),on?['#0c5048','#2cb4a0','#a0ffe8','#eafff8']:[S[1],S[3]],{R:2,edge:false})
 // Claw marks, two or three together, with the light getting out of them.
 const scar=(x,y,dx,dy,n=3)=>{for(let i=0;i<n;i++){const a=x+i*3.4,b=y+i*1.1,k=i%2?1:.72,P=[[a,b],[a+dx*.5*k+.7,b+dy*.5*k],[a+dx*k,b+dy*k]];krakenLine(P,krakenHurt[0],1);krakenLine(P.map(([u,v])=>[u+.9,v]),'#1c7c70');krakenLine(P.slice(0,2).map(([u,v])=>[u+.9,v+1]),'#5cecd0')}}
 // It goes up and back, out of sight, and hangs forward over its own brow.
 puff([[-46,24],[-54,-30],[-50,-84],[-30,-126],[-12,-154],[6,-136],[30,-116],[36,-92],[28,-68],[23,-58],[29,-46],[28,-34],[22,-22],[24,-4],[16,22],[-6,28]],S,{R:22,gain:.9,spec:.35,soft:S[0]})
 // Arms, where there might have been a mouth. They spread when it is roused.
 for(const [x,y,b,w] of [[-10,-16,-2,13],[1,-14,1,12],[11,-14,3,12],[17,-16,-11,10]]){const o=g*(x<0?-5:x<5?4:x<15?-4:-2);rod([[x,y,w],[x+b*(b<-5?.6:.3)+o*.5,y+14,w],[x+b*.9+o,y+28,w*.86],[x+b*.7+o*1.3,y+40,w*.7]],S,{spec:.3,soft:S[0]})}
 [[19,-64,1.3],[17,-73,1],[22,-82,1.3],[15,-90,1],[24,-98,1.2],[6,-62,1],[3,-74,1.3],[9,-84,1],[-6,-66,1.1],[-4,-88,1]].forEach(([x,y,r],i)=>lit(x,y,r,!dead&&i%4>=stage))
 if(stage>0)scar(15,-66,5,11)
 if(stage>1){scar(8,-13,3,12,2);scar(20,-84,4,9,2)}
 if(stage>2){scar(1,-74,5,13);scar(21,-27,-2,11,2)}
 krakenEyeball(stage,lid,dead,[wide,lx,ly])
}
function krakenEyeball(stage,lid,dead,[wide,lx,ly],red=false){
 const S=krakenSkin,ring=(x,y,r,f=1)=>[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>[x+r*Math.cos(i*Math.PI/6),y+r*f*Math.sin(i*Math.PI/6)])
 // The eye. Folds round it, a lit ring in it, and a slit that is always on him.
 puff(ring(10,-32,13.6),[S[1],S[2],S[3]],{R:3,spec:.2,soft:S[0]});puff(ring(10.3,-32,11),['#02080a','#08282c'],{R:3,edge:false})
 if(!dead){
  puff(ring(10.6,-32,9.8),red?['#4c0612','#9c1826','#ec4440','#ffa078','#ffe8d0']:['#0a4844','#1c9486','#48dcc0','#a8fce8','#e8fff8'],{R:7,spec:.25,edge:false});for(let i=0;i<20;i++){const q=i*Math.PI/10;krakenLine([[10.9+4.4*Math.cos(q),-32+6*Math.sin(q)],[10.8+7.6*Math.cos(q+.1),-32+7.8*Math.sin(q+.1)]],red?i%2?'#b02028':'#ffb890':i%2?'#22a090':'#8cf4dc')}
  // A slit for watching him, a thread when it is hurt, and wide open when it cannot see straight.
  const px=11.4+lx,py=-32+ly,pw=[.75,3,5.6][wide],ph=[8.6,8,6.2][wide];puff([[px,py-ph],[px+pw*.85,py-ph*.5],[px+pw,py],[px+pw*.85,py+ph*.5],[px,py+ph],[px-pw*.85,py+ph*.5],[px-pw,py],[px-pw*.85,py-ph*.5]],['#010406'],{edge:false})
  if(wide!==1)for(const P of [[[2.4,-35],[5,-33.6],[6.4,-34.6]],[[3,-28],[5.4,-29],[7,-27.6]],[[18.6,-36],[16.4,-34.6],[15.6,-35.6]],[[18.4,-28],[16,-29.4]]])krakenLine(P,'#c04458')
;puff(ring(6.6,-36,1.5),['#ffffff'],{edge:false});puff(ring(14.8,-27.6,.8),['#d8fff4'],{edge:false})
  if(stage>1)krakenLine([[3,-29],[6,-26.6],[9,-27.6]],'#b03c50')
 }
 const low=dead?18:14*lid
 puff([[-5,-36],[-2,-43],[5,-48],[14,-48.6],[22,-42],[25,-35],[22.6,-35.6+low*.9],[15,-41.6+low*1.1],[7,-42+low*1.1],[0,-38+low*.9]],S,{R:4,spec:.45,tex:[3,.1],soft:S[0]});krakenLine([[0,-40],[7,-45],[15,-45.6],[21,-40]],S[1])
 puff([[-3,-27],[2,-22],[10,-20],[18,-22.6],[22,-28],[18,-20],[10,-17.6],[1,-19.6]],S,{R:3,spec:.2,soft:S[0]})
 if(low>12){krakenLine([[-1,-27.4],[4,-23.6],[11,-22],[18,-24],[22,-28]],'#020608',.7);krakenLine([[-2,-31],[4,-27],[11,-25.6],[18,-27.6],[22.6,-32]],S[1]);krakenLine([[0,-35],[6,-31],[12,-30],[19,-32.4]],S[1]);krakenLine([[0,-28.6],[5,-25],[11,-23.6],[17,-25.4]],S[4])}
}
// Which picture of it is wanted. They are big, so only the last few dozen are kept.
const krakenFaces=[]
function krakenFace(stage,g,lid,turn,dead,look){
 const key='krakenhead'+stage+g+lid+dead+look,name=key+'|-1|1|'+turn,at=krakenFaces.indexOf(name);if(at>=0)krakenFaces.splice(at,1);krakenFaces.push(name)
 if(krakenFaces.length>40)delete clayStamps[krakenFaces.shift()]
 const was=clayAt;clayAt={k:krakenTall,x:0,y:0,flip:-1,down:1};const s=clayStamp(key,krakenTall,-1,()=>krakenHead(stage,g,lid,dead,look),1,turn,krakenSheet);clayAt=was;return s
}
// An arm is as thick as it is far from its tip, whatever is under the water. Suckers on the
// inside of the curl, a few fins down the back, and lights along the side.
function krakenLimb(P,far,cut,k,struck){
 const C=clayCurve(P,7),S=struck?['#8cf4dc','#c8fff0','#f4fffa','#ffffff','#ffffff','#ffffff']:far?krakenFar:krakenSkin,d=[0];for(let i=C.length-1;i>0;i--)d.push(d[d.length-1]+Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]));d.reverse()
 const wide=s=>k*Math.min(14.5,2.2+1.25*Math.sqrt(s)*.62+s*.085),pts=[],pale=[],out=[];let due=3
 for(let i=0;i<C.length;i+=2){const a=C[Math.max(0,i-1)],b=C[Math.min(C.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,w=wide(d[i]),[x,y]=C[i];pts.push([x,y,w]);pale.push([x-nx*w*.3,y-ny*w*.3,w*.4]);out.push([x,y,nx,ny,w,d[i],(b[0]-a[0])/l,(b[1]-a[1])/l])}
 out.forEach(([x,y,nx,ny,w,s,tx,ty],i)=>{if(i%4===1&&s>44)spike([[x+nx*w*.25,y+ny*w*.25],[x+nx*(w*.5+2)-tx,y+ny*(w*.5+2)-ty],[x+nx*(w*.5+5*k)-tx*4,y+ny*(w*.5+5*k)-ty*4]],5*k,S)})
 const some=P=>P.filter((_,i)=>i%2===0||i===P.length-1)
 rod(some(pts),S,{spec:.4,soft:S[0]});rod(some(pale),struck?S:krakenPale,{edge:false,bias:far?-.25:-.04})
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
const krakenBulk=o=>o.raged?1.4:1.85
function drawKraken(o){
 const {h,a,b,up}=krakenLook(o),stage=o.hp?wearStage(o.hp):3,t=reduced.matches?0:time,keg=krakenBarrel(o),X=78,k=krakenBulk(o),struck=up&&o.hp&&o.sting<.07?o.act?.kind==='dazed'||['spear','gaze'].includes(o.act?.arm)&&o.act.t>o.act.end?'head':o.act?.arm:'',cut=o.hp<bossMaxHP*(up?.45:.8)
 const P=q=>q.map(([x,y])=>[x-X,y]),g=Math.round(Math.max(0,h.jaw)*4)/4,lid=Math.round(h.lid*4)/4,turn=Math.round(h.turn*20)/20
 c.save();c.beginPath();const edge=round(deckEdge(o));c.rect(-40,-240,40+edge,240+floor+1);for(let x=edge;x<156;x+=2)c.rect(x,-240,2,240+round(krakenSea(x,t))+1);c.clip();c.imageSmoothingEnabled=false
 clayBegin(1);krakenLimb(P(b),true,cut,k,struck==='b');clayShow(X,floor);if(keg?.held)krakenKeg(keg)
 if(up){
  // However it leans, what hangs under its eye stays on its own side of the stern.
  c.save();c.beginPath();c.rect(-40,-240,220,240+floor-46);for(let j=46;j>=-16;j--){const x=edge+2-Math.round(26*(Math.max(0,j)/46)**2);c.rect(x,floor-j,180-x,1)}
  {const [x,y]=krakenEye(o).map(round);for(let j=-29;j<=Math.min(29,floor-9-y);j++){const q=Math.round(29*Math.sqrt(1-(j/29.5)**2));c.rect(x-q,y+j,2*q+1,1)}}c.clip()
  if(h.y<270){const f=krakenFace(stage,g,lid,turn,!o.hp&&h.lid>=1,krakenGaze(o));c.drawImage(clayPicture(f),round(krakenAt+h.x)-f.ox,round(floor+h.y)-f.oy);if(struck==='head'){c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=.4;box(66,-240,100,240+floor,'#e8fff8');c.restore()}}
  c.restore()
  if(o.hp||h.lid<1){const [x,y]=krakenEye(o);c.save();c.globalCompositeOperation='source-atop';const hit=o.hp?Math.max(0,1-o.sting/.22):0;drawGlow(round(x),round(y),30+8*hit,hit>.1?'#c8fff0':'#5cecd0',(.3+.3*hit)*Math.max(.15,1-h.lid*.6)*(1+.15*Math.sin(t*3)));c.restore()}
 }
 clayBegin(1);krakenLimb(P(a),false,cut,k,struck==='a');clayShow(X,floor);if(keg&&!keg.held)krakenKeg(keg)
 c.restore()
}
// Something down there, looking up, and never all of it at once: the water is thick with
// silt, and what shows of it comes and goes. It gets nearer as the arms take a beating.
const murkDots=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47)
function krakenBelow(o,t){
 const s=o.act?.kind==='haul'?o.act.t:0;if(o.raged||!o.act&&!o.hp)return
 const there=s>boatBreaks[0]-.3&&s<surfaceAt?s<boatBreaks[0]?1-easeStep(s,boatBreaks[0]-.3,boatBreaks[0]-.05):easeStep(s,surfaceAt-1.1,surfaceAt-.7):1
 const near=Math.min(1,(1-o.hp/bossMaxHP)/(1-krakenSurface)),rise=easeStep(s,surfaceAt-1.1,surfaceAt),x=round(126+5*Math.sin(t*.5)*(1-rise)),y=round(floor+27-5*near-16*rise),blink=Math.abs(Math.sin(t*.37+1))<.05?.15:1,w=11+3*near+5*rise,tall=Math.max(1,w*.6*blink),thick=.57-.09*near-.07*rise
 const murk=(X,Y)=>.62*speckle(X/8+t*.34,Y/5-t*.1,11)+.38*speckle(X/3.4-t*.42,Y/2.6+t*.12,12)+.16*murkDots[((Y%4+4)%4)*4+(X%4+4)%4]
 c.save();c.beginPath();c.rect(deckEdge(o)+1,floor-3,160,80);c.clip()
 drawGlow(x,y,round(24+10*near+22*rise),'#3cae9c',(.24+.14*near+.42*rise)*there)
 if(there>.02)for(let Y=y-Math.ceil(tall);Y<=y+Math.ceil(tall);Y++){
  const j=Y-y,q=round(w*Math.sqrt(Math.max(0,1-(j/(tall+.3))**2))),slit=(1.2+.12*w)*Math.sqrt(Math.max(0,1-(j/(tall*.86+.1))**2))
  for(let X=x-q;X<=x+q;X++){
   // Lost in it, a smear through it, or for a moment quite clear.
   const v=murk(X,Y)-thick-(.06+.16*rise)*(((X-x)/w)**2+(j/(tall+.3))**2);if(v<-.1)continue
   const dark=Math.abs(X-x-.5)<slit,clear=v>.03;c.globalAlpha=there*(dark?clear?.9:.5:clear?.5+.14*near+.2*rise:.26+.1*rise)
   box(X,Y,1,1,dark?'#02080a':clear&&v>.09-.12*rise&&j<-tall*.15+.1*Math.abs(X-x)?'#8cf4dc':clear&&v>.2?'#5cdcc4':'#3cae9c')
  }
 }
 // The silt itself, rolling by in front, and a few flecks of it that catch the light.
 for(let Y=floor-1;Y<floor+46;Y+=2)for(let X=round(deckEdge(o)/2)*2+1;X<154;X+=2){const v=speckle(X/11-t*.22,Y/5+t*.07,21)+.1*murkDots[((Y>>1)%4)*4+(X>>1)%4];if(v>.56){c.globalAlpha=(1-.45*rise)*(v>.66?.5:.28);box(X,Y,2,2,'#06181c')}}
 for(let i=0;i<9;i++){const X=104+((i*17.3+t*(2+i%3))%48),Y=floor+3+((i*11.7-t*(1.4+i%4*.5))%40+40)%40;c.globalAlpha=.25+.25*Math.sin(t*1.3+i*2);if(c.globalAlpha>.1)box(round(X),round(Y),1,1,'#8cc8b8')}
 c.restore()
}
function krakenShadow(o){const {h,a,b}=krakenLook(o);for(const p of [a,b]){const [x,y]=p[4];if(x<98)groundShadow(x+8,20,Math.max(0,-y-6))}if(o.raged&&h.x<-16)groundShadow(92,24,0)}
// The eye by itself, at any size, with nothing round it. And the shape of it, to edge in red.
function loneEye(size,lid,red,look,stage){
 const name='loneeye'+[size,lid,red,look,stage]+'|-1|1|0',at=krakenFaces.indexOf(name);if(at>=0)krakenFaces.splice(at,1);krakenFaces.push(name);if(krakenFaces.length>40)delete clayStamps[krakenFaces.shift()]
 return clayStamp('loneeye'+[size,lid,red,look,stage],size,-1,()=>krakenEyeball(stage,lid,false,look,red),1,0,[Math.ceil(36*size),Math.ceil(40*size),Math.ceil(28*size),Math.ceil(53*size)])
}
function drawLoneEye(e,x,y,lid,look,edge,stage){
 const f=loneEye(e.size,lid,e.red,look,stage),p=clayPicture(f),X=round(x+10*e.size)-f.ox,Y=round(y+32*e.size)-f.oy
 if(edge){const q=f.edged??=(()=>{const m=document.createElement('canvas');m.width=f.w;m.height=f.h;const g=m.getContext('2d');g.drawImage(p,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#ff3a3a';g.fillRect(0,0,f.w,f.h);return m})();for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])c.drawImage(q,X+i,Y+j)}
 c.drawImage(p,X,Y)
}
// A look, from one place to another. As wide as it is given, and white down the middle.
function gazeRay(x0,y0,x1,y1,w,f,red){
 const n=Math.ceil(Math.hypot(x1-x0,y1-y0));c.save()
 for(const [k,col,al] of red?[[2.2,'#a01828',.35],[1.2,'#ff4a44',.8],[.45,'#ffe0c8',1]]:[[2.2,'#1c9486',.35],[1.2,'#5cecd0',.8],[.45,'#ffffff',1]]){c.globalAlpha=al*f;const q=Math.max(1,Math.round(w*k));for(let i=0;i<=n;i++){const g=i/n;box(Math.round(x0+(x1-x0)*g-q/2),Math.round(y0+(y1-y0)*g-q/2),q,q,col)}}
 c.restore()
}
function drawStare(o,t){
 if(o.dark<.02)return
 const a=o.act,on=a?.kind==='gaze',s=on?a.t:0,[mx,my]=gazeMeets(),stage=o.hp?wearStage(o.hp):3
 c.save();c.globalAlpha=.95*o.dark;box(-12,-240,170,420,'#01040a');c.restore();c.save();c.imageSmoothingEnabled=false
 drawGlow(player.x+4,floor,30,'#2c8c84',.3*o.dark)
 // Its own eye is the last thing to go.
 if(on&&s<gazeShut){const [ex,ey]=krakenEye(o),L=krakenLook(o),f=krakenFace(stage,Math.round(Math.max(0,L.h.jaw)*4)/4,Math.round(L.h.lid*4)/4,Math.round(L.h.turn*20)/20,false,krakenGaze(o)),gone=easeStep(s,gazeShut-.12,gazeShut)
  c.save();c.globalAlpha=o.dark*(1-gone);c.beginPath();for(let j=-25;j<=25;j++){const q=Math.round(25*Math.sqrt(1-(j/25.5)**2));c.rect(Math.round(ex)-q,Math.round(ey)+j,2*q+1,1)}c.clip();c.drawImage(clayPicture(f),round(krakenAt+L.h.x)-f.ox,round(floor+L.h.y)-f.oy);c.restore();drawGlow(round(ex),round(ey),34,'#5cecd0',.34*o.dark*(1-gone))
 }
 if(on&&!finished())for(const e of a.looks){
  const d=s-e.at,wide=e.great?.2:.13,open=easeStep(s,e.open,e.open+.12)*(1-easeStep(d,e.turned&&!e.great?.08:wide,(e.turned&&!e.great?.08:wide)+.1));if(open<=0)continue
  const q=easeStep(d,-.4,0),x=gazeSpot[0],y=floor+gazeSpot[1],lid=Math.round(5*(1-open))/4,charge=e.great?easeStep(d,-.95,-.05)*(d<.1?1:0):0,X=x-2,jump=player.y<floor-10?-3.5:1.5
  drawGlow(round(x),round(y),round((17+5*q)*e.size+20*charge),e.red?'#ff4a44':'#5cecd0',(.3+.25*q+.14*charge)*open*o.dark)
  c.globalAlpha=o.dark*Math.min(1,open*3);drawLoneEye(e,x,y,lid,[d>-.34?0:d>-.5||e.great&&d>-.7?1:2,1.5,jump],e.red&&d>-krakenRedFor&&d<.09,stage);c.globalAlpha=1
  if(e.red){
   // Down the deck from the stern end, and past him.
   if(d>-.2&&d<.09){const g=(d+.2)/.4,fx=100+(2*player.x-200)*g;gazeRay(X,y,fx,floor-1,2.4,d>.03?1-(d-.03)/.06:1,true);for(let k=0;k<7;k++){const X2=fx+k*5;if(X2<101){c.globalAlpha=.8*(1-k/7);box(round(X2),floor-2-(k*7%5),3,2+(k*7%5),k<3?'#ffb088':'#d03038')}}c.globalAlpha=1;drawGlow(round(fx),floor,16,'#ff4a44',.6)}
   continue
  }
  // It gathers itself: everything that is left of the light goes in.
  if(charge>0)for(let i=0;i<16;i++){const q=(i*.37+s*1.9)%1,w=i*2.4+1,R=(1-q)*52+18;c.globalAlpha=charge*q;box(round(x+Math.cos(w)*R),round(y+Math.sin(w)*R*.8),2,1,i%3?'#5cecd0':'#ffffff')}
  c.globalAlpha=1;const W=e.great?8:1.6+e.size,k=e.great?.2:.11
  if(d>-.05&&d<k)gazeRay(X,y,mx,my,W,d<k*.4?1:1-(d-k*.4)/(k*.6))
  if(e.turned&&d>.03&&d<(e.great?.21:.16))gazeRay(mx,my,X,y,W*.85,e.great?1:1-(d-.03)/.13)
  const g=1-Math.abs(s-(e.at-glintLead))/.12;if(g>0)starGlint(X,y,g,e.great?28:17)
 }
 c.restore()
}
function drawKrakenFront(o){
 const a=o.act,t=reduced.matches?0:time;krakenBelow(o,t);c.save()
 // The swell it is standing in.
 for(let x=round(deckEdge(o)/2)*2;x<154;x+=2){const y=round(krakenSea(x,t));c.globalAlpha=.55;box(x,y+1,2,7,'#0e3a40');c.globalAlpha=.9;if((x*7+Math.floor(t*3)*5)%11<7)box(x,y,2,1,'#8cd0c0');c.globalAlpha=.3;box(x,y+2,2,1,'#4c9a90')}
 c.globalAlpha=1
 if(o.hp&&a&&!finished()){
  const L=krakenLook(o),keg=krakenBarrel(o)
  for(const b of a.beats||[]){const f=1-Math.abs(a.t-(b.at-glintLead))/.115;if(f<=0)continue;if(b.arm==='spear'){const [x,y]=L.a[4];starGlint(x-2,floor+y,f,17)}else if(b.barrel){if(keg)starGlint(keg.x,keg.y,f,16)}else{const [x,y]=L[b.arm][4];starGlint(x,floor+y,f,16)}}
  if(a.kind==='dazed'&&a.t<a.length&&a.t>.2){for(let i=0;i<4;i++){const w=t*4.6+i*Math.PI/2,x=round((o.raged?krakenAt+L.h.x-42:88)+15*Math.cos(w)),y=round(floor-(o.raged?96:34)+4*Math.sin(w)),n=Math.sin(w)>0?2:1;box(x-n,y,2*n+1,1,'#ffdf7a');box(x,y-n,1,2*n+1,'#ffdf7a');box(x,y,1,1,'#ffffff')}}
 }
 c.globalAlpha=1;drawStare(o,t)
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
 c.globalAlpha=1;// The part he is on, and while there is anything left of it, the part he was on.
 const n=o.deck||0,shift=n?deckShift(o):deckWide,put=(k,x)=>{if(deckParts[k].complete)c.drawImage(deckParts[k],x-8,-120)}
 put(n,shift-deckWide)
 if(n&&o.slide<1.6)for(let i=0;i<4;i++){
  const w=28,late=Math.max(0,o.slide-[.1,0,.05,.12][i]),x=-8+i*w+shift+[-6,-2,3,8][i]*late*3,y=300*late*late
  c.save();c.translate(round(x+w/2),round(floor+y));c.rotate([.62,-.35,.4,.8][i]*late);c.drawImage(deckParts[n-1],i*w,0,w,292,-w/2,-120-floor,w,292);c.restore()
 }
 if(deckart.complete)c.drawImage(deckart,-8,-120);c.restore()
}
const deckart=new Image();deckart.src='data:image/png;base64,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'
const deckParts=['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHAAAAEkCAMAAADAVkUsAAABIFBMVEV88NCgzMjwtFxMmpBclKBCgnpAfnbIfDSkfFQ9dW81cGyKZESKYkR8WkB8VjgxZmcnW1wsWmgmV1gkUFofTlZqSjZaQDRXQDJMOjBMNigYTFAZRUoZQ0gkQkUcPEwcOkQfNzgUNkIQOkJMNCY8LCg6KiQsMDgkGhoRNT0RNDwONT0OMjoWMEASJjINMTkNIjAMMDgLLTYLLDUKKzQLKTIKKTIIICgMGiYeFhocFhocFBYaEhQUEA8SDRAQDRIKFSAHFh4JFCAKEhwEEBoEDRQKDBIKChAGCxMGCxIFCA8HBwwEBw0CBgsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABNBkkoAAAAYHRSTlP//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////wBzbeRDAAAFVUlEQVR42u2cSZbaOhSGOUx457xUZnk4Y6J4C6Hq2TN5wCa8/13EVmOrb/CVMHCvSlSgBJ9u88sSKeowVrYDAssBh19//gzDgEAEIhCBCEQgAhGIQAQisDSQIhA8hxSBTw8cKAIRmL14UwQ+PbA4EYEVNlEUgQjM3nlTBD49sCzRdbZAIPhWvzqwKBGBlc6HtPbZAoHwxzWKQOjT0+sDyxHfD1g8id7zIUUgArPPhxSBTw8sRAwcSBEIf8anCIR+F+P1gUWICKzzmwoliQh8UWBJIgJrA+GJOwEWjOnugODEtwWWS+L+gNBEBFYDFiPuDEiZVQIuKPryOYQl+n8LmiKwHBCUuCNgIekHPCwj/ZiH4DF9HPA/abWA/0t7HLCM9EOfKCni4g6BwNIPAktIPzGkcMTgx5AoAl8JCEYMf3aNPgRIQaUfDqlCqh5SKOK7AwuUaToQiIjAEVr6MSC49GOfAwaPKQIfCgQhRj88Tt8ECCf9OBBY+lkhhSDuDwhdNY8D2u9ilIlp6E2FFwP6/y4GrPQTikYj0WoeIvCZgbBEBCoMGOknASGln/QnfyBjisAdADcS9wmEjGkOkEJIPy2kOohWDikCI8BvdWwFtlVsRdYDCmZ9D8fxx+fn51o04p4wmHvjuOaxElCTxbsA5QFYDr0oVgQoz6ML8PtkFYG/NauQw4vq4QUS+NNtOvDnFjOAX27TgV9bLCmkFx14KZ7D1wcWrFIP8CV0+M9s9YHymtyR6YbwRqauAgmzjj1OiBylXtE71jvlu6N9m0cezsLIWbWPs3q1+DjPTRlB1kZY59Ya98WDsnEgEbD2HLNWZxH71TviY7EmgD7rrEda4zVkjI3XNiIt/9VJ4Fn6aHRierj+TLTWE1l9iutcRQ5Vjh1Bt/HxrZpLJ1WPEgcq3i816ouxEjVXXyLYaT1QpR+s+xphP/f6vMSYWF3zMCWC7hFE18f0yu2ZBEwWzap1vQ47s6pJa4zt1uhqldkpa4Aa10UWZ2driVZLxNZg64qcNvdO08xSpbyZumj9uRKttWdJ4lX6bz17EPCrnnHgtU9o16XnGn/e2sZDf63SetHHgzL/wkRmHg97sG7aeIjkLOJ79gyYh6vxR9MI99kEvGmtX7o0ft9qt6VL4/d9Tfw8sUrzbI2THQuRQ7/GjBz6oxnPRp4OoWw83KElr38Jfk4ebrNcLdrAxFyEdXv1KirRw+u9M3GspeFcNLNF/RKjUvwcD7eANdKCql5G9bd4C1bp9Bqn0/zVNOFRwzB/KaP8189Fh466YrwT69PsfcZ4A+vBeYmme6hROe/Eb2aiU2ucN/CbBGKgSjnvJG4bT+1y3iBum+ia5M+h4B2b40q0fRS8QX5rgqroQzrkwOMEPCoumtcuG2jo1bjOMeDVM3fDfCVjjAr6F/Dwyjw8Mg+PviQ6PfStsbJKLW0K3x1Ah44toG/fENm1yapZgM5Y9WvVNKuDCTp0r38NJzac1yhriLXO5OrQ3IOoymey8L5SL4lipbGvf2YeN6ylMh6utTS60niu00uxX0O7CEU41+juyu+hXLkaxxpjdqnAhL2NyGGJ/Zk7l6Ec3rurCPoYvuJb5trpmzv+sKVuE93zvWsjrK5Dt8xn3xzrYvz0lLS7Daz/wVhY43wh3eK3/Xxt1xaczy13px9kzy1cNLcsP/qEfek46zDlRJKWv+h8ZuC2BSTXxzFT+MYqoJ4A0tQ/2jr0daADMA9pQq2lXQui6+nmHGY7uO5L89/18fvpjcOY4aFegxs8TMnflrVG83P1MK6jmM9Jz3OGNFcTYe1rvrL/A75VtBn4F5BvwnfXvmmxAAAAAElFTkSuQmCC','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHAAAAEkCAMAAADAVkUsAAABIFBMVEX/8LDwtFx88NCgzMhMmpBclKBCgnpAfnbIfDSkfFQ9dW81cGyKZESKYkR8WkBcZHBMVGIxZmcnW1wsWmgmV1gkUFofTlZqSjZaQDRXQDJMOjBMNigYTFAZRUoZQ0gkQkUcPEwcOkQfNzgUNkIQOkI6KiQWMEAeIiwRNT0RNDwONT0OMjoSJjINMTkNIjAMMDgLLTYLLDUKKzQLKTIKKTIkGhoMGiYIICgcFhoUFhwcFBYaEhQUEA8SDRAQDRIKFSAHFh4JFCAKEhwEEBoEDRQKDBIGCxMGCxIFCA8HBwwEBw0CBgsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwgM3aAAAAYHRSTlP//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////wBzbeRDAAAFR0lEQVR42u2ZS5KbMBBAzc6pypDZOXjWqpxAVWYcs2PBKbj/LQISEvr/UcbjbkWu2Jb7qb8C5jRXlhMAAQhAAAIQgAAEIAABCEAAAhCAAAQgAAEIQAACEIAABCAAAQhAAAIQgAAEIAABCEAAAhCAAAQgAAEIQAAC0Akcvz1wHgFYPEtHABYv/BGATw+sSnwRYE3iqwArEl8GWI/4OsBqRAAeeDMzArD4/eEIwOK33CMAiz/FGAFY/MHQCMCnB1YgvhzweKL6+PIbAufKxBcEHk3UH19+f+DBRMPTxO8PPJZoepqYAfz9928N4G9BqgD7TGA0sY91aa6JzweMJcYDM0zsN6kHbJpmmZnACGLfnE4JwHQTnxUYTnwaYLJPE7M03cT6wLTCL3UKPxMwjfilgUV8mgNMIn5tYAmfZgFTiF8cWMCnecAEIgB9z0tHAOYC829NM4HRxEDg5Y1LJSDiMtYFdijTp5HADlUAroG7cB56O0h2IF7kwnkIHyM7cgcS3oHAjVkPuCfN5fPCeWh59/m5hzj2HUsa+bt53uPIgBvvKKBUFiuQ8WoBOa8OUCoYj9Jff/7kA5EolYGdC/i+yAJ8LwjsbBa+M1mAfR7w42M/K9bc+VCFs8it/Ar8iBMFeL8LZ8Uid0HeZRgD3uPE5tJOS5peZnFgmRh2yADsNSkG7PSy6E1SCNh1eh32S5PfQexNmTrsDIVPDyr2KXlTrLV1pk6Dcdty4vYmE/hjlQWITK0NHQbc3SY4Dz/Y0S9+iMl/kDwQYmu4BjYwli4gHm/r64mseSBd9BiSZmQV3Jo/R2SugwLJHh9o26u4Zywav77pzIPq7JCqXxsb8LEMTKZoPmNbBUsNUfmKjIfqe+ZSk94H1WS1afFg55J1FTZbKIMYBTt8x1SuMWvJ6KQpBE/27+ZS6kHuV8G3Yk4+LLmp+RhLk+cruTglQGIT9tmje7CVhtPHzE7BpXsG2AY270NU68hPKUsFD3IwqXFkntyDuyZrHkt+ZUmz/2qf3MdWaXGre1XpBOoHLIYWD5ooQuzWLG1blSoOpOYvBf6sJ/8JeK8nFHi73YZtxgr9nTrMutjn82m4ZY/BMG1jPpWhuUTawWLhYNmjf6aIy8LhiMljmLfvGAuHSR8TmaLQz+xr5ekYJIYxkhtHFkO3BnemRw0Sw3Li3xm10O2dsIoOtzAsVjXqkPc/fQbUrGX3WwxL9dFECwVbrqt47SSrpF3oEeIxdFXrlYmzlpVVZmEMZwwXHefz+m8x0hRTKuKqmzcfXJ2GaDqTuezeuSu2yhxbuQ6tpyfVdKYvoi4Dz7cqqA6ppvP2erW6wb9KtGSNodnGTVNzbZgu047DVlksnLYpbr1ZVDX75rUrC+OqwVGzLIbGlJHFYmHIqpAY0r03ZO+NEh7B+9oqX/8lQOpLZWiq2DeS7x3bEuMjXWLY/L3q4qqIrwZL1sirQs5DoRcoFbalg6cOvav2/rRdlxptpLquTJPl1FFW+c4UQy/de6XeS/mvnR3XReXnobH38WS3nXfMRrbKfxqbe+k+aW357lb089B6hxN9XZp7nRp795R9/UZOfPHMn4yzhFBdNIbx93zJEbDHUO505j5l/t1gufYh35liGHqPkeSHlCydpBkyAoCB2S5zB+OUr01dMUyxxWfjrMYwOC5eeywhdMVwSozX5NA1b4VvqdLJes/vrnD9OQCTFTjUke2ZAnVpXI+M7adiXszZp0Vk2c/uOky1z/4caouhnIP/xUK936T7QZgUOEX1/CnHFz4LHbWv9ckh4HkP+RvwVFFW4D+r8Dt1o1Bv5wAAAABJRU5ErkJggg==','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHAAAAEkCAMAAADAVkUsAAABIFBMVEV88NCgzMjwtFxMmpBclKBCgnpAfnbIfDSkfFSMfFw9dW81cGyKZESKYkR8WkB8VjgxZmcnW1wsWmgmV1gkUFofTlZqSjZaQDRXQDJMRDRMOjBMNigYTFAZRUoZQ0gkQkUcPEwcOkQfNzgUNkIQOkJMNCY8LCg6KiQsMDgkGhoWMEAeKDIRNT0RNDwONT0OMjoSJjIUGiINMTkMMDgLLTYLLDUKKzQLKTIKKTINIjAIICgMGiYeFhocFhocFBYaEhQUEA8SDRAQDRIKFSAHFh4JFCAKEhwEEBoEDRQKDBIKChAGCxMGCxIFCA8HBwwEBw0CBgsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABx5JL7AAAAYHRSTlP//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////wBzbeRDAAAF2ElEQVR42u2bzXarNhDHOd6kPafX3aUuXtsqxyv2Ia7ZwcKvoPd/iwsSQl8jIYGQ3d75K3ISI/RjRqORIE5BM6tAYA5gf/366vsegQhEIAIRiEAEIhCBCEQgAhGIQAQiEIEIRCACEYhABCIQgQhEIAIRiEAEIvAXBV5H7Q+8zhoO991eQAPTC6UGahipCXhLBbw6OJNut+7GNbTt1gMXMP1NUbcR6MFonGTAQIwJpNuBt0BtBd5i9ULgKmI8kBNzAevswDovsB41Aus8wHoG0n2ANQysBXANsVgwyOYx4i5A3rvNG4D1HkDRfWqg4Ta7+9p6YzMQYtaqjDdSAE1mXZvE6SdKGZGuJhamJRBvOFLPwIEoMRuBglm7lRyoWuMA0tTA+u2AKqbbGWhhEIjAaGA0sVjD22LimwLZGrEHkGYAUqBfeI3YBUg9KVsFricWCoMuAem+QGoEZzIgNbp9FbA3gTQZUI9ACaTWfAczWpcG2PeG6U7iCqAWgdmBVALpbkAtHibe/wyoaWCI56VO3uowXQ1cayL4gLb+ehmQ5gFeXwqkeYHUCVxJfD8gReB24F9CuYD/Cu1i4jsAg/9gicAdgRHETX907hCIwPXAcOK2j0Z0CERg9Odp4okIRGBuYDwRgQiMXoM3fzaxQyACoz/QGkn8JYGhTzGSAYMfKvxngbEfu44jIhCB0Wtwin8O6BCIwOj/KIkhIhCBrwHGEBGIwHjgjzySwCqLJDIfcGLmt5DSz+/vbzmo428yaOxja36jVI5jIBAKghigNi3eDnhyajXwomhsKu+A9wL+OUgByhtSeSJRFR00OvAfTS7g52cy4EW18OKYFsmA5/NZB55h/a6InGNkAO/3uw68w/pbEbnHyHLpRQdeHJlGcSndNoZhQNWlWYCqS2mOKE3oUnse7uzSMAu1KF0H/G1UKJAQK7etBFbVo1KBFZFF6EEsVcNxRY+5GuXBKtePsWVxGjpWVwt7TTieCCB2iLBKxj7GV/2SWJ3LoyIcSE4VP8cqvL9R1fR97t8q1Uly4DLYPwHFtRCfB42+Hq5+NR9bO6nJQtOu2TBARPWgKASoFXDBYgxVlvDg8aRXQ65R0Hx8goG2f3T/VpOPKzsOXB4k8l0tTicLAQ8e58LtI5BvtRiqHJaS2c6KOKIU6nvZgw99DAENfpyAlRmnp4po1wie7Y5/RxzPUQqadLS8ajsU9DHRfazbK4EyHlkh7PV4PDkL8cawyBWm3znwj3x6EfCeTxzYwGpZVQt/z90WOkcr7VhpsdTCqGuLOJ8Wy618cl5FA9amGSxsQVu2yOeL0cK2TV+dhVmYU7R4PtvnWKHyBOrGolkYGilhYwhXMYbZSsQYpiGOwO2zOmgO8rrTPPRZ6M+F/qtZnH+2jRG5dFuMqpkG9PVUylGe3Mrf01uZbTXiMPE9s7QUkpkAkNHqCbYTWUNZLcy83jRDH30/fpWlZ60bjn58jF9DqyZ0Hrp66hlwIoJjy3kfrKqtoOhq/Osh5/X8RSea9nHgh7uVYSEcg5zXT6+lIx4572N6LRfXfbeFE68X30pHK0Y6lAeLCMf9PIatOUY2EBprDjwMwMMEDMql8LUb2tDKtVpo8WdZCGY6ZuGBWXhgFjaLuXSe5e1c1ZjRXSr1FK0M4PIWwzkPzShtnFEzA4FWLbBr2z4Pp6AJyTXOecjGx5FpAGLJecs7SNPC1rKx9PP0XKqeD9+nsPXQZyOXb0VW1hTPmi8Y+p6mhefZ4h4gaAbytt5dW8p9jpwWjlVnv33pM4XahSqV6mbGv39TRmTc04SL5z6otHZuhM+XFjbG3UyT9I507s90qX6tISU6Shf814I+s3wXvJP270tD7IuzkYIWLtqz/qkCA261Rx9v/7VRcY8fPrvt5wDh2WHY6aeZ+OFzk7pyaRv1RGtr0OygaZypYmGobeueTc0G5n0SNVkY93Ruk40jMFGODMsfzKV2nrby5PL6ERav7G/Az4wagT8B0uPIkn8ktUgAAAAASUVORK5CYII='].map(s=>{const i=new Image();i.src=s;return i})
