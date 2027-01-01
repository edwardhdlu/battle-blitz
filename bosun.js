// The Drowned Bosun. The captain's man, come ashore for the coin, with the anchor of the
// captain's own boat and the chain still running up into its bow. What he throws comes back:
// parry it on the way out, and jump it when the chain goes tight and it is dragged home along
// the sand. How far he threw it is how long he takes. He whirls it on a beat, and brings it
// down hard enough to stick. Half beaten, he tears the chain out of the boat, and then a
// parried throw is only the first of them.
const bosunX=120,bosunKnight=53,bosunHP=640
const bosunBags=[['throw','slam','swing'],['throw','slam','snap','swing']]
// When the first throw arrives, then the gaps to any others, and how long until it is dragged.
const bosunThrows=[[[1.35,[],1.15,12],[1.35,[],1.6,-3]],[[1.2,[.62],1.1,11],[1.2,[.55,.55],1.5,-3]]]
const bosunSwings=[[[1.45,.72,.72],[1.45,.72,.98]],[[1.3,.6,.6,.86],[1.3,.6,.86,.6]]]
const bosunSlams=[[1.4],[1.25,1.05]],bosunOpenFor=[1.15,.95],bosunRedFor=.62,bosunSnapAfter=.72,ripAt=1.05
const flingFor=.22,flyFor=.36,haulFor=.24
function startBosun(o){
 slamBeats=[];comboTimes=[];slamTime=Infinity;openingStart=Infinity;openingLength=0;cycleTime=Infinity
 o.clock=0;o.act={kind:'idle',t:0,len:.45}
}
function bosunDo(o,act){o.was=bosunStance(o);o.wasAnchor=bosunAnchorAt(o);o.act={t:0,clean:0,...act}}
function nextBosunAct(o){
 if(!o.raged&&o.hp<=bossMaxHP/2)return bosunDo(o,{kind:'rip'})
 if(!o.bag.length){
  const bag=[...bosunBags[o.raged?1:0]]
  while(bag.length)o.bag.push(...bag.splice(Math.floor(Math.random()*bag.length),1))
  if(o.bag[0]===o.last)o.bag.push(o.bag.shift())
 }
 const kind=o.last=o.bag.shift(),r=o.raged?1:0,a={kind}
 if(kind==='throw'||kind==='snap'){
  const set=bosunThrows[r],[first,gaps,wait,far]=kind==='snap'?[1.2,[],1.85,-3]:set[o.throws++%set.length];let t=first
  a.beats=[{at:t}];for(const g of gaps)a.beats.push({at:t+=g})
  // With the anchor out behind the knight, his teeth are still free.
  if(kind==='snap')a.bite=t+bosunSnapAfter
  a.last=t;a.far=far;a.drag=t+wait;a.end=a.drag+haulFor
 }
 if(kind==='swing'){const set=bosunSwings[r];let t=0;a.beats=set[o.swings++%set.length].map(g=>({at:t+=g}));a.end=t}
 if(kind==='slam'){let t=0;a.slams=bosunSlams[r].map(g=>t+=g);a.end=t}
 bosunDo(o,a)
}
function dazeBosun(o){bosunDo(o,{kind:'dazed',length:1.5});note('STAGGERED',1.2);noise(900,160,.24,.35);beep(170,70,.3,.16,'square')}
const bosunClank=(v=.4,p=1)=>{noise(3000*p,800,.07,v);beep(330*p,170*p,.12,v*.4,'square')}
const bosunRattle=(v=.2)=>{for(let i=0;i<3;i++)noise(2600+i*500,1500,.03,v)}
function bosunRest(o){bosunDo(o,{kind:'idle',len:o.raged?.24:.36})}
function bosunSand(x,n=10,h=34){for(let i=0;i<n;i++)bosunBit(x+(Math.random()-.5)*12,floor-1,(Math.random()-.5)*80,-14-Math.random()*h,i%3?'#5a5266':'#8c8090','sand')}
function advanceBosun(o,dt){
 // The blow that takes him past half ends whatever opening he had left.
 if(!o.raged&&o.hp&&o.hp<=bossMaxHP/2&&(o.act.kind==='idle'||bosunOpen(o)))bosunDo(o,{kind:'rip'})
 const a=o.act,prev=a.t,u=player;o.clock+=dt;a.t+=dt
 const crossed=t=>prev<t&&a.t>=t,late=a.end+bosunOpenFor[o.raged?1:0]
 const met=(amount,high)=>{
  if(u.y<=floor-high){a.clean=-9;return}
  u.clash=0;incoming(amount,false,false);if(u.clash>0)a.clean++;else a.clean=-9
 }
 if(a.kind==='idle'){if(a.t>a.len)nextBosunAct(o)}
 else if(a.kind==='throw'||a.kind==='snap'){
  if(crossed(.12)||crossed(.45))bosunRattle(.16)
  a.beats.forEach((b,i)=>{
   if(crossed(b.at-glintLead-.03))beep(880,1320,.09,.09)
   if(crossed(b.at-flingFor)){noise(900,2600,.2,.34);beep(120,260,.18,.12)}
   if(crossed(b.at)){met(i?10:15,24);bosunClank(.5,.8);if(!u.hp)return}
  })
  if(!u.hp)return
  if(crossed(a.last+flyFor)){noise(420,70,.2,.5);beep(110,44,.18,.2);shakeAge=0;shakeStrength=2.2;bosunSand(a.far,14,44)}
  if(a.bite){
   if(crossed(a.bite-.42))beep(150,90,.3,.14,'sawtooth')
   if(crossed(a.bite-glintLead-.03))beep(880,1320,.09,.09)
   if(crossed(a.bite)){met(15,24);noise(1700,240,.09,.34);beep(190,70,.09,.16);if(!u.hp)return}
  }
  // The chain comes up off the sand and goes tight. Then everything on the end of it follows.
  if(crossed(a.drag-bosunRedFor)){bosunRattle(.34);beep(110,330,.5,.12)}
  if(crossed(a.drag-haulFor))noise(1400,260,.34,.42)
  if(crossed(a.drag)){bosunSand(u.x,14,34);if(u.y>floor-13){a.clean=-9;incoming(20,true,false);if(!u.hp)return}}
  if(crossed(a.end)){bosunClank(.5,.7);shakeAge=0;shakeStrength=1.4;if(a.clean===a.beats.length+(a.bite?1:0))return dazeBosun(o)}
  if(a.t>late+.2)bosunRest(o)
 }else if(a.kind==='swing'){
  if(crossed(.2))bosunRattle(.2)
  a.beats.forEach((b,i)=>{
   if(crossed(b.at-glintLead-.03))beep(880,1320,.09,.09)
   if(crossed(b.at-.16))noise(700,2200,.18,.3)
   if(crossed(b.at)&&u.hp){met(10,24);bosunClank(.5,1);bosunSand(u.x+14,5,18)}
  })
  if(!u.hp)return
  if(a.t>a.end+.16&&a.clean===a.beats.length)return dazeBosun(o)
  if(a.t>late+.2)bosunRest(o)
 }else if(a.kind==='slam'){
  if(crossed(.15))bosunRattle(.22)
  for(const at of a.slams){
   if(crossed(at-bosunRedFor))beep(110,330,.5,.12)
   if(crossed(at-.13))noise(1500,240,.2,.4)
   if(crossed(at)){noise(500,55,.34,.6);beep(96,30,.3,.3);shakeAge=0;shakeStrength=4.2;bosunSand(o.x-46,22,60);bosunSand(u.x+6,8,30);if(u.y>floor-12){incoming(20,true,false);if(!u.hp)return}}
  }
  if(crossed(a.end+.35)||crossed(a.end+.65))bosunRattle(.16)
  if(a.t>late+.2)bosunRest(o)
 }else if(a.kind==='dazed'){if(a.t>a.length+.2)bosunRest(o)}
 else if(a.kind==='rip'){
  if(crossed(.12)||crossed(.42)||crossed(.72)){bosunRattle(.36);noise(700,160,.16,.36);shakeAge=0;shakeStrength=1.8;for(let i=0;i<5;i++)bosunBit(hawse[0]+Math.random()*6-3,hawse[1]+Math.random()*6-3,-20-Math.random()*50,-20-Math.random()*50,'#5c464e','plank')}
  if(crossed(ripAt)){
   o.raged=true;o.surge=0;note('ENRAGED',1.1);shakeAge=0;shakeStrength=5.5;noise(1300,90,.55,.7);beep(170,46,.45,.32,'sawtooth')
   for(let i=0;i<24;i++)bosunBit(hawse[0]+Math.random()*10-5,hawse[1]+Math.random()*12-6,-30-Math.random()*150,-70+Math.random()*90,['#66525a','#4a3a42','#342834','#307068'][i%4],'plank')
  }
  if(a.t>2)bosunRest(o)
 }
}
// He can be cut when he is winded, and only then.
function bosunOpen(o){
 const a=o.act,s=a?.t;if(!a)return false
 if(a.kind==='dazed')return s<a.length+.04
 return a.end!==undefined&&s>a.end+.14&&s<a.end+bosunOpenFor[o.raged?1:0]+.03
}
function bosunContact(u,o){if(!bosunOpen(o))return false;o.hitAt=[u.x+28,26];return true}
function bosunStruck(){noise(1200,260,.08,.3);for(let i=0;i<5;i++)bosunBit(player.x+28,floor-24,20+Math.random()*50,-20-Math.random()*50,i%2?'#8cb0bc':'#8c2430','sand')}
function bosunDanger(o){const a=o.act;return !!a&&(a.drag!==undefined&&a.t>a.drag-bosunRedFor&&a.t<a.drag+.04||!!a.slams?.some(t=>a.t>t-bosunRedFor&&a.t<t))}
function endBosun(o){o.was=bosunStance({...o,hp:1});o.wasAnchor=bosunAnchorAt({...o,hp:1})}
let bosunBits=[]
function bosunBit(x,y,vx,vy,color,kind){if(bosunBits.length<200)bosunBits.push({x,y,vx,vy,color,kind,spin:Math.random()*6,life:kind==='plank'?1+Math.random()*.8:.3+Math.random()*.4})}
function updateBosun(o,dt){
 for(const k of ['jolt','surge'])o[k]+=dt
 for(const s of bosunBits){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;s.vy+=280*dt;if(s.y>floor-1){s.y=floor-1;s.vy*=-.3;s.vx*=.6;if(Math.abs(s.vy)<14)s.vy=0}}
 bosunBits=bosunBits.filter(s=>s.life>0)
 if(!o.hp){
  const hit=t=>deathAge<t&&deathAge+dt>=t
  if(hit(.1)){beep(220,60,.7,.2,'sawtooth');noise(500,120,.4,.3)}
  if(hit(.42)){bosunClank(.5,.6);noise(420,70,.2,.5);shakeAge=0;shakeStrength=2.4;bosunSand(o.x-34,12,36)}
  if(hit(.55)){noise(380,60,.2,.4);shakeAge=0;shakeStrength=1.8;bosunSand(o.x,10,24)}
  if(hit(1.08)){noise(600,50,.4,.6);beep(90,30,.34,.3);shakeAge=0;shakeStrength=4;bosunSand(o.x-24,24,46)}
  if(hit(1.5))beep(520,1040,.5,.07)
 }
}

// How he holds himself. Forward, toward the knight, is positive, and every number is measured
// from between his feet. The hands are where they reach for, the anchor hangs off them.
const bosunRestful={dx:0,dy:0,lean:0,hx:0,hy:0,ht:0,jaw:.15,nx:33,ny:-46,fx:-6,fy:-28,nf:13,nl:0,ff:-13,fl:0}
const bosunPoses={
 heft:{lean:-.1,dx:-1,nx:-7,ny:-66,fx:25,fy:-45,nf:16,ff:-16,jaw:.15},
 hurl:{lean:.2,dx:2,nx:34,ny:-46,fx:8,fy:-30,nf:19,ff:-17,jaw:.8,hy:1},
 pay:{lean:.1,dx:2,nx:32,ny:-42,fx:16,fy:-36,nf:16,ff:-14,jaw:.3},
 brace:{lean:-.3,dx:-3,nx:25,ny:-34,fx:15,fy:-31,nf:20,ff:-17,jaw:.7,dy:2},
 heave:{lean:-.32,dx:0,nx:8,ny:-37,fx:-2,fy:-32,nf:18,ff:-18,jaw:1,dy:3},
 bite:{lean:.78,dx:13,dy:9,nx:12,ny:-26,fx:-14,fy:-40,nf:16,ff:-22,jaw:0,hx:4,hy:3,ht:.1},
 gape:{lean:-.12,dx:-4,nx:22,ny:-38,fx:-6,fy:-34,nf:15,ff:-15,jaw:1,ht:-.22},
 whirl:{lean:-.04,dx:-1,nx:33,ny:-49,fx:6,fy:-29,nf:17,ff:-16,jaw:.3},
 loft:{lean:-.16,dx:-2,nx:-3,ny:-74,fx:-14,fy:-70,nf:16,ff:-17,jaw:.6,dy:-1},
 smash:{lean:.3,dx:0,nx:26,ny:-29,fx:18,fy:-25,nf:20,ff:-17,jaw:.9,dy:7,ht:-.1},
 spent:{lean:.36,dx:4,nx:25,ny:-30,fx:14,fy:-20,nf:18,ff:-16,jaw:.55,dy:7,hx:1,hy:4,ht:.1},
 daze:{lean:.32,dx:5,nx:26,ny:-33,fx:4,fy:-19,nf:18,ff:-15,jaw:.7,dy:6,hx:1,hy:4,ht:.14},
 tear:{lean:-.34,dx:-2,nx:-4,ny:-40,fx:-12,fy:-40,nf:16,ff:-18,jaw:.8,dy:2},
 roar:{lean:-.18,dx:0,nx:30,ny:-50,fx:-22,fy:-52,nf:17,ff:-17,jaw:1,ht:-.3},
 kneel:{lean:.2,dx:-4,dy:14,nx:26,ny:-22,fx:8,fy:-14,nf:-8,ff:-18,jaw:.6,hy:3,ht:.2},
 flat:{lean:1.36,dx:-15,dy:17,nx:36,ny:-4,fx:20,fy:-3,nf:-20,ff:-28,jaw:.35,hx:1,hy:-4,ht:-.55}
}
const poseOf=name=>({...bosunRestful,...bosunPoses[name]})
const poseMix=(p,q,f)=>{if(f<=0)return p;const o={};for(const k in p)o[k]=p[k]+(q[k]-p[k])*f;return o}
function bosunStance(o){
 const calm=reduced.matches?0:1,a=o.act,s=a?.t||0,E=(x,y)=>easeStep(s,x,y),breath=calm*Math.sin(time*2.1)
 let p={...bosunRestful,dy:breath*.6,ny:-46+breath*.3,hy:breath*.5};const to=(name,f)=>{p=poseMix(p,poseOf(name),f)}
 if(!o.hp){
  // His knees go, and then the rest of him, face down in the sand.
  const t=deathAge,w=o.was||p;p=poseMix(w,poseOf('kneel'),easeStep(t,.08,.55)**1.4);p=poseMix(p,poseOf('flat'),t<.72?0:Math.min(1,(t-.72)/.36)**2);if(t>1.08&&t<1.3)p.dy-=2.4*Math.sin(Math.PI*(t-1.08)/.22);return p
 }
 if(!player.hp){
  const t=deathAge;p=poseMix(o.was||p,p,easeStep(t,0,.3));const f=easeStep(t,.35,.6)*(1-easeStep(t,1.7,2)),ha=calm*Math.abs(Math.sin((t-.5)*9));p=poseMix(p,{...p,lean:-.14,ht:-.3,jaw:.35+.65*ha,hy:-2*ha,dy:-ha},f);return p
 }
 if(!a)return p
 const settle=()=>{const c=a.end+bosunOpenFor[o.raged?1:0],f=E(a.end+.08,a.end+.26)*(1-E(c-.02,c+.18));to('spent',f);if(f>0){p.dy+=calm*f*1.2*Math.sin(s*11);p.hy+=calm*f*Math.sin(s*11-.6)}}
 if(a.kind==='throw'||a.kind==='snap'){
  a.beats.forEach((b,i)=>{
   const d=s-b.at;if(!i){to('heft',easeStep(d,-1.2,-.7)*(1-easeStep(d,-flingFor-.05,-.08)));if(d>-.7&&d<-.24)p.lean-=.12*easeStep(d,-.5,-.24)}
   else to('heave',.7*easeStep(d,-.42,-.28)*(1-easeStep(d,-flingFor,-.06)))
   to('hurl',easeStep(d,-flingFor-.05,-.05)*(1-easeStep(d,.08,.3)))
  })
  if(s>a.last+.08){
   to('pay',E(a.last+.12,a.last+.34))
   if(a.bite){const d=s-a.bite;to('gape',easeStep(d,-.52,-.32)*(1-easeStep(d,-.16,-.02)));to('bite',easeStep(d,-.17,0)*(1-easeStep(d,.1,.3)));if(d>-.17&&d<-.03)p.jaw=1}
   const g=s-a.drag;to('brace',easeStep(g,-bosunRedFor-.06,-bosunRedFor+.12)*(1-easeStep(g,-haulFor-.06,-haulFor+.08)));if(g>-bosunRedFor&&g<-haulFor)p.dx+=calm*.7*Math.sin(s*70)
   to('heave',easeStep(g,-haulFor-.06,-haulFor+.1)*(1-E(a.end,a.end+.16)));settle()
  }
 }else if(a.kind==='swing'){
  to('whirl',E(.1,.5)*(1-E(a.end+.1,a.end+.3)))
  const q=bosunWhirl(a,s);if(q!==null&&s<a.end+.2){p.dx+=2*Math.cos(q-.9);p.lean+=.09*Math.cos(q-.9);p.nx+=2*Math.cos(q);p.ny+=2*Math.sin(q);p.jaw=.3+.6*Math.max(0,Math.cos(q-.9))}
  settle()
 }else if(a.kind==='slam'){
  a.slams.forEach((at,i)=>{
   const d=s-at,wait=i?.62:.95;to('loft',easeStep(d,-wait,-wait+.36)*(1-easeStep(d,-.13,-.02)));if(d>-.5&&d<-.13)p.dx+=calm*.6*Math.sin(s*60)
   to('smash',easeStep(d,-.13,0)*(1-easeStep(d,i<a.slams.length-1?.2:.3,i<a.slams.length-1?.44:.5)))
  })
  settle()
  if(s>a.end+.3&&s<a.end+bosunOpenFor[o.raged?1:0]){p.lean-=calm*.07*Math.max(0,Math.sin(s*9));}
 }else if(a.kind==='dazed'){
  const f=E(0,.18)*(1-E(a.length-.02,a.length+.18));to('daze',f);p.lean+=calm*f*.06*Math.sin(s*5);p.hx+=calm*f*2.4*Math.sin(s*5+.7);p.hy+=calm*f*1.4*Math.cos(s*10)
 }else if(a.kind==='rip'){
  to('tear',E(0,.2)*(1-E(ripAt-.02,ripAt+.08)));for(const k of [.12,.42,.72])p.lean-=.16*Math.max(0,1-Math.abs(s-k-.08)/.12);if(s<ripAt)p.dx+=calm*.7*Math.sin(s*66)
  to('roar',E(ripAt,ripAt+.16)*(1-E(1.7,1.95)));if(s>ripAt+.1&&s<1.7)p.dx+=calm*.8*Math.sin(s*50)
 }
 if(o.was&&s<.14)p=poseMix(o.was,p,easeStep(s,0,.14))
 if(o.jolt<.18){const f=(1-o.jolt/.18)**2;p.dx-=4*f;p.lean-=.1*f;p.ht-=.2*f}
 return p
}
// The turn of the whirl: once round for every beat, quickest as it comes down on him.
const whirlHit=1.0
function bosunWhirl(a,s){
 const B=a.beats.map(b=>b.at),first=B[0],full=Math.PI*2
 if(s<.3)return null
 if(s<first){const f=(s-.3)/(first-.3),from=Math.PI/2-full;return from+(whirlHit-from)*f**1.77}
 for(let i=1;i<B.length;i++)if(s<B[i]){const f=(s-B[i-1])/(B[i]-B[i-1]);return whirlHit+full*(f-.09*Math.sin(full*f))}
 return whirlHit+Math.min(1.1,(s-B[B.length-1])*3.4)
}
const anchorLong=39
// Where the ring is, on the ground he stands on, and which way the flukes lie from it.
function bosunAnchorAt(o){
 // Carried over from wherever the last thing he did left it.
 const q=bosunAnchorNow(o),w=o.wasAnchor,s=o.act?.t;if(!w||!o.hp||!player.hp||s===undefined||s>=.2)return q
 const f=easeStep(s,0,.2),full=Math.PI*2,turn=w.turn+Math.round((q.turn-w.turn)/full)*full;return {...q,x:w.x+(q.x-w.x)*f,y:w.y+(q.y-w.y)*f,turn:turn+(q.turn-turn)*f}
}
function bosunAnchorNow(o){
 const p=bosunStance(o),a=o.act,s=a?.t||0,bx=o.x-p.dx,hy=p.dy*.4+p.ny+3,rest=-hy>=42?Math.PI/2:Math.asin(Math.max(.05,-hy/42)),held={x:bx-p.nx,y:floor+hy,turn:rest,held:true,taut:0}
 const mix=(q,r,f)=>f<=0?q:f>=1?r:{...r,x:q.x+(r.x-q.x)*f,y:q.y+(r.y-q.y)*f,turn:q.turn+(r.turn-q.turn)*f,held:q.held&&r.held}
 // Set the crown down where it should be, rather than the ring.
 const crown=(x,y,turn,more={})=>({x:x+Math.cos(turn)*anchorLong,y:y-Math.sin(turn)*anchorLong,turn,held:false,taut:0,...more})
 if(!o.hp){
  const t=deathAge,q=o.wasAnchor||held,f=Math.min(1,t/.42);return mix({...q,held:false},crown(o.x-44,floor-3,.16),f*f)
 }
 if(!player.hp&&deathAge<.3&&o.wasAnchor)return mix(o.wasAnchor,held,easeStep(deathAge,0,.3))
 if(!a)return held
 if(a.kind==='throw'||a.kind==='snap'){
  const hit=[player.x+18,floor-15],back={x:bx-p.nx,y:floor+p.ny+3,turn:-1.8,held:true,taut:0},down=1.2,B=a.beats
  if(s<B[0].at-flingFor)return mix(held,back,easeStep(s-B[0].at,-1.2,-.75))
  if(s<=a.last){
   const i=Math.max(0,B.findIndex(b=>s<=b.at)),b=B[i],d=s-b.at,strike=crown(hit[0],hit[1],down,{taut:.6})
   if(!i){const f=1+d/flingFor,q=mix(back,strike,f**1.15);q.y-=12*Math.sin(Math.PI*f);q.held=false;return q}
   // Knocked away, caught short on the chain, and sent straight back.
   const f=(s-B[i-1].at)/(b.at-B[i-1].at),q={...strike},away=Math.sin(Math.PI*f)**.8;q.x+=6*away;q.y-=26*away;q.turn=down-2.3*away;q.taut=away>.8?1:.4;return q
  }
  const since=s-a.last,land=crown(a.far,floor-3,.95),lie=crown(a.far,floor-4,.3)
  if(since<flyFor){const f=since/flyFor,over=a.clean>=0||player.y>floor-24,q=mix(crown(hit[0],hit[1],down),{...land,turn:.95+Math.PI*2},f);q.y-=(over?52:8)*4*f*(1-f)*.8;if(!over)q.turn=down-.25*f;return q}
  const g=s-a.drag
  if(g<-bosunRedFor){const w=since-flyFor;return {...land,turn:land.turn+.1*Math.exp(-w*9)*Math.sin(w*40),loose:1}}
  if(g<-haulFor){const f=easeStep(g,-bosunRedFor,-haulFor),q=mix(land,lie,f);q.taut=easeStep(g,-bosunRedFor,-bosunRedFor+.1);q.x+=(reduced.matches?0:1)*q.taut*.7*Math.sin(s*80);return q}
  if(g<0){const f=(1+g/haulFor)**1.7;return crown(a.far+(player.x-a.far)*f,floor-4,.3-.12*f,{taut:1})}
  const f=Math.min(1,g/haulFor),q=crown(player.x+(bx-p.nx-18-player.x)*f,floor-4-14*Math.sin(Math.PI*f),.18,{taut:1-f});return mix(q,held,easeStep(s,a.end-.04,a.end+.14))
 }
 if(a.kind==='swing'){
  const q=bosunWhirl(a,s);if(q===null)return held
  const swung={x:bx-p.nx-Math.cos(q)*3,y:floor+p.ny+Math.sin(q)*3,turn:q,held:false,taut:1,swing:1}
  if(s<.5)return mix({...held,turn:q},swung,easeStep(s,.3,.5))
  return s>a.end+.12?mix({...swung},held,easeStep(s,a.end+.12,a.end+.3)):swung
 }
 if(a.kind==='slam'){
  const up={x:bx-p.nx,y:floor+p.ny,turn:-1.75,held:true,taut:0};let q=held
  a.slams.forEach((at,i)=>{
   const d=s-at,wait=i?.62:.95;q=mix(q,up,easeStep(d,-wait,-wait+.36));if(d>-.13)q=mix(up,held,Math.min(1,(d+.13)/.13)**1.6)
  })
  return q
 }
 return held
}
// Shark's hide, a dead man's red coat, and iron.
const bosunIron=['#14161e','#2c3038','#4a4e58','#747a84','#a8aeb4','#dfe4e4'],bosunRust=['#2a1410','#5a2a1c','#8c4628'],bosunHide=['#101c2c','#22384e','#3a5a74','#5a8098','#8cb0bc','#c8dcd8'],bosunBelly=['#4a4a56','#8a909a','#c0c8c8','#eef2e8']
const bosunCoat=['#1c0a14','#42141e','#701f28','#9c3434','#c45a48'],bosunLeather=['#1a1014','#3a241e','#5e3c2a','#865a3a','#b48452'],bosunBrass=['#3a2414','#7a4c1e','#b8802e','#e4b850','#ffe89c'],bosunCloth=['#16161e','#30303a','#4c4c56','#6e6e74','#94948c'],bosunCut=['#4a0c18','#8c2430','#c84a4c']
const hawse=[134,49],bosunHip=[0,-24],bosunNeck=[10,-32]
const bosunSheets={torso:[110,110,55,70],head:[80,80,40,48],anchor:[116,116,58,58],boot:[40,30,16,22],link:[14,14,7,7]}
const spun=([x,y],a)=>{const s=Math.sin(a),k=Math.cos(a);return [x*k-y*s,x*s+y*k]}
function bosunShell(x,y,r){puff([[x-r,y+r*.8],[x-r*.4,y-r],[x+r*.4,y-r],[x+r,y+r*.8]],barnacle,{R:2,soft:'#1a1a22'});markAt(x,y-r+1,'#22222a')}
// From the hip up, without the arms or the head.
function bosunTorso(stage,raged){
 const S=bosunHide,C=bosunCoat
 spike([[-13,-26],[-22,-36],[-31,-41]],13,S);if(stage>1){crease([[-22,-40],[-20,-36],[-23,-33]],'#0a0c14');crease([[-21,-40],[-19,-36]],S[5])}
 puff([[-15,1],[-19,-18],[-13,-35],[2,-42],[15,-36],[20,-21],[18,-2],[10,5],[-8,5]],S,{R:14,gain:1.05,spec:.25,soft:S[0]})
 puff([[7,-34],[16,-30],[19,-19],[17,-3],[8,1],[5,-16]],bosunBelly,{R:7,soft:S[0]});for(const x of [2,5,8])crease([[x,-33],[x-1.6,-28],[x-.6,-24]],S[0])
 // The coat goes a piece at a time: first the hem, then the shoulder, then most of it.
 const coat=stage>2?[[-15,-20],[-9,-24],[-4,-18],[0,-22],[2,-10],[4,0],[-15,4],[-19,-12]]:stage>1?[[-15,-30],[-8,-34],[-4,-28],[1,-31],[1,-20],[4,0],[-15,4],[-20,-16]]:[[-15,-38],[-3,-44],[3,-38],[1,-20],[4,0],[-15,4],[-20,-16]]
 slab(coat,C,{R:10,tex:[3,.12],soft:C[0]});if(stage<2)crease([[2,-36],[0,-20],[3,-1]],bosunBrass[3],2)
 if(stage>0){for(const P of [[[-12,-14],[-7,-9],[-11,-4]],[[-4,-30],[-1,-25],[-5,-20]]]){crease(P,C[0]);crease(P.map(([x,y])=>[x+1,y]),S[4])}}
 if(stage>1)for(const [x,y] of [[-12,-34],[-7,-36]]){crease([[x,y],[x+7,y+8]],bosunCut[0]);crease([[x+1,y],[x+8,y+8]],bosunCut[2])}
 if(stage>2){crease([[10,-24],[17,-14]],bosunCut[1]);crease([[8,-20],[15,-10]],bosunCut[1])}
 slab([[-15,-5],[18,-7],[18,-1],[-14,1]],bosunLeather,{R:3,soft:C[0]});slab([[9,-8],[16,-9],[16,0],[9,0]],bosunBrass,{R:3,spec:.4,soft:C[0]});markAt(12,-4,C[0]);markAt(13,-4,C[0])
 slab(stage?[[-16,0],[-20,9],[-15,7],[-12,14],[-8,6],[-3,9],[1,2]]:[[-16,0],[-21,14],[-15,10],[-11,17],[-7,10],[-2,15],[2,2]],C,{R:6,soft:C[0]})
}
// Hammer, eyes and teeth, measured from the neck. Only the jaw moves.
function bosunHead(stage,g,raged,dead){
 const S=bosunHide,J=P=>P.map(([x,y])=>{const [a,b]=spun([x-3,y+3],.62*g);return [a+3,b-3]})
 puff([[-9,1],[-7,-9],[2,-15],[12,-14],[17,-7],[15,1],[2,6]],S,{R:8,spec:.3,soft:S[0]})
 if(g>.05)slab([[4,-6],[19,-7],...J([[17,-2],[6,-1]])],['#1c0814','#48141e','#7c2430'],{edge:false})
 puff(J([[2,-2],[12,-5],[19,-5],[17,1],[10,4.4],[1,4]]),bosunBelly,{R:4,soft:S[0]});for(const x of [9,12.4,15.8])spike(J([[x,-3.6],[x,-5.4],[x,-7.6]]),2.4,clayIvory)
 slab([[5,-8.6],[19.6,-9.4],[19,-6.4],[6,-5.6]],['#2c0c18','#48141e'],{edge:false});for(const x of [7.4,10.6,13.8,17])if(stage<3||x!==10.6)spike([[x,-8],[x+.3,-5.6],[x+.4,-3.4]],2.8,clayIvory)
 // The bar of the hammer runs toward us and away, one eye to each end.
 puff([[3,-26],[7,-32],[14,-31],[19,-23],[21,-13],[20,-6],[14,-5],[8,-10],[4,-17]],S,{R:7,gain:1.05,spec:.4,soft:S[0]});puff([[9,-9],[11,-13.6],[16,-14],[18.6,-10],[16,-6],[11,-5.6]],S.slice(1),{R:4,spec:.4,soft:S[0]})
 if(dead)crease([[12,-10],[14,-9.4],[16,-10]],S[0]);else{const E=raged?['#8a1810','#ff4a2c','#ffd0a0']:['#8a5a1c','#f0a030','#fff0a0'];for(const [x,y,k] of [[13,-10,1],[14,-10,2],[15,-10,1],[13,-9,1],[14,-9,1],[15,-9,0],[12,-10,0],[14,-11,0]])markAt(x,y,E[k]);markAt(15,-10,'#14060c');crease([[11,-12.6],[14,-12.4],[17,-11]],S[0]);}
 crease([[7,-29],[12,-24],[15,-18]],S[5]);for(const [x,y] of [[9,-22],[12,-19],[7,-18]])markAt(x,y,S[0])
 if(stage>0){crease([[5,-24],[11,-21],[9,-16]],bosunCut[0]);crease([[6,-24],[12,-21]],bosunCut[2])}
 if(stage>1)slab([[2.6,-27],[5,-31],[7,-27],[4,-24]],['#4a0c18','#0a0c14'],{edge:false})
}
// Ring at the middle, flukes away along the shank.
function bosunAnchor(raged){
 const I=bosunIron,k=.86,R=P=>P.map(([l,w,t])=>[l*k,w*k,t*k]),Q=P=>P.map(([l,w])=>[l*k,w*k])
 rod(R([[9,-11,3.6],[9,0,4.6],[9,11,3.6]]),bosunLeather,{soft:I[0]});rod(R([[3,0,5.4],[24,0,6.4],[44,0,7.6]]),I,{spec:.5,soft:I[0]})
 for(const q of [-1,1]){rod(R([[31,20*q,3.6],[39,15*q,5.6],[45,7*q,7.2],[47,0,8]]),I,{spec:.4,soft:I[0]});slab(Q([[25,q*22],[35,q*24.4],[38.6,q*17],[33,q*13]]),I.slice(1),{R:4,spec:.5,soft:I[0]})}
 puff(Q([[50.5,-3],[53,0],[50.5,3],[46,3],[46,-3]]),I,{R:3,soft:I[0]});puff(Q([[-5,0],[0,-5],[5,0],[0,5]]),I.slice(1),{R:2,spec:.3,soft:I[0]});for(const [x,y] of [[0,0],[1,0],[0,1]])markAt(x,y,I[0])
 for(const [l,w] of [[14,1],[15,1],[24,-2],[25,-2],[25,-1],[35,7],[36,8],[34,-9],[31,1],[32,2]]){markAt(l,w,bosunRust[2]);markAt(l+1,w+1,bosunRust[1])}
 for(const [l,w,r] of [[38,4,2.2],[35,-10,1.8],[17,-1,1.5]])bosunShell(l,w,r)
}
function bosunLink(flat){flat?rod([[-2.6,0,2.2],[2.6,0,2.2]],bosunIron.slice(1),{soft:bosunIron[0]}):(puff([[-3.4,0],[0,-2.6],[3.4,0],[0,2.6]],bosunIron.slice(1),{R:2,spec:.3,soft:bosunIron[0]}),markAt(0,0,bosunIron[0]))}
// Hangs between two points, or lies along the sand if it is long enough to reach it.
function drawBosunChain(ax,ay,bx,by,sag){
 const d=Math.hypot(bx-ax,by-ay),n=Math.max(2,Math.ceil((d+sag)/2)),P=[];for(let i=0;i<=n;i++){const f=i/n;P.push([ax+(bx-ax)*f,Math.min(floor-1.6,ay+(by-ay)*f+sag*4*f*(1-f))])}
 let run=0,next=2,flat=0
 for(let i=1;i<P.length;i++){const [x,y]=P[i-1],[u,v]=P[i],l=Math.hypot(u-x,v-y);run+=l;if(run<next)continue;next+=4.4
  const turn=Math.round(Math.atan2(v-y,u-x)*6/Math.PI)*Math.PI/6,s=clayStamp('bosunlink'+(flat^=1),1,1,()=>bosunLink(!flat),1,turn,bosunSheets.link);c.drawImage(clayPicture(s),round(u)-s.ox,round(v)-s.oy)}
}
function drawBosunAnchor(q){
 // Turned in steps, so that each way it can lie is only worked out once.
 const step=Math.PI/20,turn=Math.round(q.turn/step)*step,n=((Math.round(turn/step)%40)+40)%40,s=clayStamp('bosunanchor',1,-1,()=>bosunAnchor(),1,n*step,bosunSheets.anchor);c.drawImage(clayPicture(s),round(q.x)-s.ox,round(q.y)-s.oy)
}
function drawBosun(o){
 const p=bosunStance(o),q=bosunAnchorAt(o),stage=o.hp?wearStage(o.hp):3,raged=!!o.raged,S=bosunHide,snap=(v,n=30)=>Math.round(v*n/Math.PI)*Math.PI/n,lean=snap(p.lean),bx=o.x-p.dx
 const T=([x,y])=>{const [a,b]=spun([x,y],lean);return [a+bosunHip[0],Math.min(-2,b+bosunHip[1]+p.dy)]}
 // Never longer than his arm: two stiff lengths and an elbow.
 function limb(from,to,l,down,w,tones,cuff){
  let vx=to[0]-from[0],vy=to[1]-from[1],d=Math.max(.1,Math.hypot(vx,vy));if(d>2*l-1){to=[from[0]+vx*(2*l-1)/d,from[1]+vy*(2*l-1)/d];vx=to[0]-from[0];vy=to[1]-from[1];d=2*l-1}
  const b=Math.sqrt(Math.max(0,l*l-d*d/4)),side=vx>=0?down:-down,e=[(from[0]+to[0])/2-vy/d*b*side,Math.min(-3,(from[1]+to[1])/2+vx/d*b*side)]
  rod([[...from,w],[(from[0]+e[0])/2,(from[1]+e[1])/2,w*1.04],[...e,w*.84]],tones,{spec:.15,soft:tones[0]});rod([[...e,w*.84],[(e[0]+to[0])/2,(e[1]+to[1])/2,w*.86],[...to,w*.68]],cuff||tones,{spec:.15,soft:tones[0]});return to
 }
 function leg(hip,foot,lift,near){
  const B=near?bosunLeather:bosunLeather.slice(0,4),C=near?bosunCloth:bosunCloth.slice(0,4),h=[hip,-25+p.dy],f=[foot-1,-7-lift],dx=f[0]-h[0],dy=f[1]-h[1],d=Math.hypot(dx,dy),l=Math.max(11.5,d/2+.2),b=Math.sqrt(Math.max(0,l*l-d*d/4)),k=[(h[0]+f[0])/2+dy/Math.max(d,.1)*b,Math.min(-4,(h[1]+f[1])/2-dx/Math.max(d,.1)*b)]
  if(k[0]<(h[0]+f[0])/2-1)k[0]=h[0]+f[0]-k[0]
  rod([[...h,14],[(h[0]+k[0])/2,(h[1]+k[1])/2,13.4],[...k,10]],C,{soft:C[0]});rod([[...k,10],[(k[0]+f[0])/2,(k[1]+f[1])/2,9],[...f,8]],B,{soft:B[0]})
  const x=foot,y=-lift;puff([[x-6,y],[x-6,y-6],[x-1,y-9],[x+4,y-7],[x+10,y-4],[x+11,y]],B,{R:5,spec:.25,soft:B[0]});crease([[x-5,y-1.4],[x+10,y-1.4]],B[0])
 }
 const fist=([x,y],tones)=>{puff([[x-5.4,y+1],[x-4.4,y-4.6],[x+2.8,y-5.4],[x+5.6,y-1],[x+4.4,y+4.6],[x-2.2,y+5.4]],tones,{R:4,spec:.25,soft:S[0]});for(const i of [-1.8,.4,2.6])crease([[x+1.8,y+i],[x+5,y+i]],tones[1])}
 const far=[p.fx,p.fy+p.dy*.4],near=[p.nx,p.ny+p.dy*.4],grip=[bx-near[0],floor+near[1]]
 c.save();c.beginPath();c.rect(-40,-240,260,240+floor+1);c.clip();c.imageSmoothingEnabled=false
 // The rest of the chain runs from his other hand up into the boat, until he has it out by the roots.
 const other=[bx-far[0],floor+far[1]]
 if(!o.raged&&o.hp){const pull=o.act?.kind==='rip'?1:0;drawBosunChain(other[0],other[1],hawse[0],hawse[1],pull?0:9)}
 else{const t=o.hp?Math.min(1,o.surge/.4):1;drawBosunChain(other[0],other[1],other[0]+15,floor-2,4+18*(1-t));if(o.hp)drawBosunChain(other[0]+15,floor-2,150,floor-2,0)}
 const behind=q.turn<-1.2&&q.x>o.x-p.dx-14||q.swing&&Math.cos(q.turn)<-.1;if(behind)drawBosunAnchor(q)
 clayBegin(1,-1)
 const hand=limb(T([-2,-30]),far,14,1,9.4,S.slice(0,5));fist(hand,S.slice(0,5));leg(-3,p.ff,p.fl,false)
 clayPress(clayStamp('bosuntorso'+stage+raged,1,-1,()=>bosunTorso(stage,raged),1,lean,bosunSheets.torso),...T([0,0]),bosunCoat[0]);leg(7,p.nf,p.nl,true)
 const g=Math.round(p.jaw*4)/4,[nx,ny]=T(bosunNeck);clayPress(clayStamp('bosunhead'+stage+g+raged+!o.hp,1,-1,()=>bosunHead(stage,g,raged,!o.hp),1,snap(p.lean*.55+p.ht),bosunSheets.head),nx+p.hx,ny+p.hy,S[0]);clayShow(bx,floor)
 if(!behind)drawBosunAnchor(q)
 // Chain between his hands, and from his hand to whatever is on the end of it.
 const lead=[q.x,q.y],len=Math.hypot(lead[0]-grip[0],lead[1]-grip[1]);drawBosunChain(grip[0],grip[1]+4,other[0],other[1]+2,q.held||!o.hp?9:4)
 if(len>7)drawBosunChain(lead[0],lead[1],grip[0],grip[1],q.taut>.5?0:q.loose?40:Math.min(16,len*.2))
 clayBegin(1,-1);fist(limb(T([9,-30]),near,14,1,11.6,S),S);clayShow(bx,floor)
 c.restore()
}
function bosunShadow(o){const p=bosunStance(o),q=bosunAnchorAt(o);groundShadow(o.x-p.dx,o.hp?30:30+14*easeStep(deathAge,.7,1.1));if(!q.held)groundShadow(q.x-Math.cos(q.turn)*22,16,Math.max(0,floor-q.y-Math.sin(q.turn)*anchorLong))}
function drawBosunFront(o){
 const a=o.act;c.save()
 if(o.hp&&a&&!finished()){
  const q=bosunAnchorAt(o),p=bosunStance(o),tip=[q.x-Math.cos(q.turn)*anchorLong,q.y+Math.sin(q.turn)*anchorLong]
  // Never so high that the health bar hides it on a short screen.
  if(a.beats)for(const b of a.beats)starGlint(tip[0],Math.max(tip[1],floor-96),1-Math.abs(a.t-(b.at-glintLead))/.115,16)
  if(a.bite)starGlint(o.x-p.dx-34,floor-60,1-Math.abs(a.t-(a.bite-glintLead))/.115,15)
  if(!reduced.matches){
   // The air behind the swing, and sand thrown up by the drag.
   if(q.swing)for(let i=1;i<22;i++){const w=q.turn-i*.055,r=anchorLong+4;c.globalAlpha=.34*(1-i/22);for(const e of [0,-5])box(round(o.x-p.dx-p.nx-Math.cos(w)*(r+e)),round(floor+p.ny+Math.sin(w)*(r+e)),2,2,'#c8d0dc')}
   c.globalAlpha=1;if(a.drag!==undefined&&a.t>a.drag-haulFor&&a.t<a.end&&Math.random()<.8)bosunBit(tip[0],floor-2,-10-Math.random()*40,-20-Math.random()*50,'#8c8090','sand')
  }
  if(a.kind==='dazed'&&a.t<a.length){const t=reduced.matches?0:time;for(let i=0;i<4;i++){const w=t*4.6+i*Math.PI/2,x=round(o.x-p.dx-34+15*Math.cos(w)),y=round(floor-74+4*Math.sin(w)),n=Math.sin(w)>0?2:1;box(x-n,y,2*n+1,1,'#ffdf7a');box(x,y-n,1,2*n+1,'#ffdf7a');box(x,y,1,1,'#ffffff')}}
 }
 for(const s of bosunBits){c.globalAlpha=Math.min(1,s.life*3);if(s.kind==='plank'){const q=s.spin+s.life*9,k=Math.cos(q),j=Math.sin(q);for(let i=-3;i<=3;i++)box(s.x+i*k,s.y+i*j-1,2,2,s.color)}else{const l=s.life>.3?2:1;box(s.x,s.y,l,l,s.color)}}
 c.globalAlpha=1
 if(o.surge<.5&&o.raged){c.globalAlpha=.6*(1-o.surge/.5);const r=16+130*o.surge/.5;for(let i=0;i<48;i++){const q=i*Math.PI/24;box(o.x-10+Math.cos(q)*r,floor-44+Math.sin(q)*r,3,2,'#ff9a7c')}c.globalAlpha=1}
 c.restore()
}
// The captain's boat, with the fog going by. Its lamp comes on when there is nobody left to
// say it is not the knight's.
function drawMooring(t,o){
 c.save();c.imageSmoothingEnabled=false;const s=reduced.matches?0:t
 for(let k=0;k<2;k++){const f=((s*.09+k*.5)%1),y=97+round(5*Math.sin(Math.PI*f));c.globalAlpha=.6*Math.sin(Math.PI*f);for(let x=-8;x<112;x+=3){const j=round(1.4*Math.sin(x*.11+k*2)+Math.sin(x*.043+s*.2));box(x,y+j,3,1,k?'#6c70a0':'#a4a6c8')}}
 for(let i=0;i<9;i++){const w=34+i%3*16,x=((i*47+s*(3+i%3*1.6))%230)-60,y=50+i*37%44;c.globalAlpha=.1+.05*(i%3);for(let k=0;k<4;k++)box(round(x+k*3),y+k,w-k*6,1,'#9c9ec4')}
 c.globalAlpha=1
 const lit=o.hp?0:easeStep(deathAge,1.45,2.1);if(lit){drawGlow(100,35,30,'#ffb45c',.75*lit*(1+.06*Math.sin(s*9)));c.globalAlpha=lit;box(99,33,3,4,'#ffd88c');box(100,34,1,2,'#fffbe0');c.globalAlpha=1}
 drawGlow(26,38,40,'#a8a0d8',.2)
 // Torn open where the chain came out.
 if(o.raged){for(const [x,y,w,h] of [[127,43,14,13],[124,46,20,6],[130,40,7,20],[137,45,10,9]])box(x,y,w,h,'#06050a');for(const [x,y,w] of [[122,47,3],[125,42,3],[143,44,4],[136,59,2],[129,57,3],[141,54,5]])box(x,y,w,1,'#6c5660')}
 if(mooringArt.complete)c.drawImage(mooringArt,-8,-120);c.restore()
}
const mooringArt=new Image();mooringArt.src='data:image/png;base64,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'
