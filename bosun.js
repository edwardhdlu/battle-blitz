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
function dazeBosun(o){bosunDo(o,{kind:'dazed',length:reeling(1.5)});note('STAGGERED',1.2);noise(900,160,.24,.35);beep(170,70,.3,.16,'square')}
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
  if(crossed(a.drag)){bosunSand(u.x,14,34);if(u.y>floor-13){incoming(20,true,false);if(!u.hp)return}}
  // Jumping it leaves him open, but no more than that: it takes a parry to stagger him.
  if(crossed(a.end)){bosunClank(.5,.7);shakeAge=0;shakeStrength=1.4}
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
 cock:{lean:-.1,dx:-1,nx:31,ny:-47,fx:4,fy:-32,nf:18,ff:-17,jaw:.9,dy:1},
 reel:{lean:-.14,dx:0,nx:26,ny:-41,fx:4,fy:-31,nf:18,ff:-17,jaw:.6,dy:2},
 bite:{lean:.7,dx:0,dy:9,nx:12,ny:-26,fx:-14,fy:-40,nf:16,ff:-22,jaw:0,hx:4,hy:3,ht:.1},
 gape:{lean:-.12,dx:-4,nx:22,ny:-38,fx:-6,fy:-34,nf:15,ff:-15,jaw:1,ht:-.22},
 whirl:{lean:-.04,dx:-1,nx:33,ny:-49,fx:6,fy:-29,nf:17,ff:-16,jaw:.3},
 loft:{lean:-.16,dx:-2,nx:-3,ny:-74,fx:-14,fy:-70,nf:16,ff:-17,jaw:.6,dy:-1},
 smash:{lean:.3,dx:0,nx:26,ny:-29,fx:18,fy:-25,nf:20,ff:-17,jaw:.9,dy:7,ht:-.1},
 spent:{lean:.36,dx:4,nx:14,ny:-33,fx:14,fy:-20,nf:18,ff:-16,jaw:.55,dy:7,hx:1,hy:4,ht:.1},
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
   else to('cock',easeStep(d,b.at-a.beats[i-1].at>.5?-.5:-.42,-.3)*(1-easeStep(d,-flingFor+.04,-.03)))
   to('hurl',easeStep(d,-flingFor-.05,-.05)*(1-easeStep(d,.08,.3)))
  })
  if(s>a.last+.08){
   to('pay',E(a.last+.12,a.last+.34))
   if(a.bite){const d=s-a.bite;to('gape',easeStep(d,-.52,-.32)*(1-easeStep(d,-.16,-.02)));to('bite',easeStep(d,-.17,0)*(1-easeStep(d,.1,.3)));if(d>-.17&&d<-.03)p.jaw=1}
   const g=s-a.drag;to('brace',easeStep(g,-bosunRedFor-.06,-bosunRedFor+.12)*(1-easeStep(g,-haulFor-.06,-haulFor+.08)));if(g>-bosunRedFor&&g<-haulFor)p.dx+=calm*.7*Math.sin(s*70)
   to('heave',easeStep(g,-haulFor-.06,-haulFor+.1)*(1-easeStep(g,-.06,haulFor*.7)));to('reel',easeStep(g,-.06,haulFor*.7)*(1-E(a.end+.06,a.end+.3)));settle()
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
   // Knocked up and away from the knight, still by the ring, and sent straight back. It
   // never comes round as far as his own face.
   const since=s-B[i-1].at,left=b.at-s,own=easeStep(since,0,.1)*easeStep(left,0,.1),away=(1-(1-Math.min(1,since/.22))**2)*Math.min(1,left/.24)**.75,q=mix(strike,{x:bx-p.nx,y:floor+p.ny+p.dy*.4+1,turn:down,held:false,taut:0},own);q.turn=down-1.65*away;return q
  }
  const since=s-a.last,land=crown(a.far,floor-3,.62),lie=crown(a.far,floor-4,.3)
  if(since<flyFor){const f=since/flyFor,over=a.clean>=0||player.y>floor-24,q=mix(crown(hit[0],hit[1],down),land,f);q.y-=(over?36:8)*4*f*(1-f)*.8;if(over)q.turn-=2*Math.sin(Math.PI*f**.8);return q}
  const g=s-a.drag
  if(g<-bosunRedFor){const w=since-flyFor;return {...land,turn:land.turn+.1*Math.exp(-w*9)*Math.sin(w*40),loose:1}}
  if(g<-haulFor){const f=easeStep(g,-bosunRedFor,-haulFor),q=mix(land,lie,f);q.taut=easeStep(g,-bosunRedFor,-bosunRedFor+.1);q.x+=(reduced.matches?0:1)*q.taut*.7*Math.sin(s*80);return q}
  if(g<0){const f=(1+g/haulFor)**1.7;return crown(a.far+(player.x-a.far)*f,floor-4,.3-.12*f,{taut:1})}
  // It ends with the ring in his hand, and hangs from there.
  const f=easeStep(g,-haulFor*.35,haulFor),f0=easeStep(0,-haulFor*.35,haulFor),k=Math.min(1,(f-f0)/(1-f0)),q=mix(crown(player.x,floor-4,.18,{taut:1}),held,k);q.y-=5*Math.sin(Math.PI*k);q.taut=1-k;return q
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
const bosunSheets={torso:[110,110,55,70],head:[110,100,46,62],anchor:[116,116,58,58],boot:[40,30,16,22],link:[14,14,7,7]}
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
// A great white, more or less as it was, measured from the neck. Only the jaw moves.
function bosunHead(stage,g,raged,dead){
 const S=bosunHide,B=bosunBelly,J=P=>P.map(([x,y])=>{const [a,b]=spun([x-1,y+4],.6*g);return [a+1,b-4]}),teeth=(P,l,w,way,turn=q=>q,gone=[])=>P.forEach(([x,y,m=1],i)=>{if(!gone.includes(i))spike(turn([[x,y],[x+.3,y+way*l*m*.5],[x+.8,y+way*l*m]]),w,clayIvory)})
 slab([[4,-9],[24,-10],...J([[21,-3],[6,-1]])],['#14040c','#3a0e1a','#6c1c28'],{edge:false,R:5})
 puff(J([[-7,3],[-4,-5],[6,-5],[16,-6],[23.4,-8],[24,-4],[17,1.6],[7,5.6],[-3,8]]),B,{R:6,soft:S[0]})
 teeth([[8,-5,.8],[11.4,-5.4],[14.8,-5.8],[18.2,-6.4],[21.4,-7.4,.8]],5,3,-1,J,stage>2?[1,3]:stage>0?[1]:[])
 puff([[-12,6],[-13,-8],[-6,-19],[6,-24],[18,-22],[28,-17],[35,-10.6],[31,-8],[22,-9],[10,-8],[2,-4],[-3,6]],S,{R:12,gain:1.02,spec:.4,soft:S[0]})
 puff([[4,-7],[12,-12],[22,-13],[32,-11.4],[30,-8.4],[22,-8.6],[11,-7.4]],B,{R:4,soft:S[3],edge:false})
 teeth([[7,-8.4,.7],[10.2,-8.8],[13.6,-9.2],[17,-9.4],[20.4,-9.4],[23.6,-9.2,.9],[26.4,-9,.6]],6,3.4,1,q=>q,stage>2?[2,3]:stage>1?[3]:[])
 // A black eye with nothing behind it, until he is angry.
 if(dead){crease([[12,-16.6],[15,-15.4],[18.4,-16.4]],S[0]);crease([[12,-17.6],[15,-16.4],[18.4,-17.4]],S[1])}
 else{
  puff([[12.2,-16.4],[15,-19],[18,-16.4],[15,-13.8]],['#04060c','#0a0e18'],{R:2,edge:false})
  if(raged){for(const [x,y] of [[14,-16],[15,-16],[16,-16],[15,-15],[14,-15],[15,-17]])markAt(x,y,'#ff4a2c');markAt(15,-17,'#ffd0a0');markAt(16,-16,'#14060c')}else{markAt(14,-17,'#e8f4f4');markAt(16,-15,'#3a5064')}
 }
 crease([[11,-20],[16,-20],[20,-17.6]],S[0]);for(let i=0;i<3;i++)crease([[-9+i*3,-8+i*.4],[-10.4+i*3,-4+i*.4],[-9.4+i*3,0]],S[0]);for(const x of [29,30])markAt(x,-14,S[0])
 crease([[-4,-20],[8,-23],[20,-20.6]],S[5])
 const cut=P=>{crease(P,bosunCut[0]);crease(P.map(([x,y])=>[x+1,y]),bosunCut[2])}
 if(stage>0)cut([[-1,-20],[3,-15],[1,-10]])
 if(stage>1){cut([[20,-20],[23,-16],[22,-13]]);slab([[4,-25],[8,-25],[6,-20]],['#4a0c18','#0a0c14'],{edge:false})}
 if(stage>2){cut([[7,-20],[9,-15],[6,-12]]);cut([[26,-17],[29,-12]])}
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
const mooringArt=new Image();mooringArt.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKAAAAEkCAMAAACfR8plAAAC/VBMVEXs5Ozc1OTMxNi0ss6Oi6qAdHpGj4Fzc5tvc5NwbphkaKBsa5ZqapJraZJyZ2xoa5FlaIhkaoFnZ5JkZ45jZI9mZ4VhYopeYYhcX5NbXoZbXYhbXYRaXYVbYHRXWoBUVntdVmNUVXtTV39WV29WWINSVH9TU3tRWH5QVHtQUnYAAABLT3dSTmRNTXFJTHFHTXFNTG1HS3NZR1BISG1IQk5JSGpGS3FESm1GSHBESG9BSGxBRWg+RmtAQmc+RGRCQV4+QWY7QWMcSUg+P2Q9QGo8P2c9PmVLRlg8P2E8QFBOPkVCPEg9N0I4PV89PFc4O2IzO183PEs3Ol0zOVc3NlEyNVcyNFsxMUs0MD46LDAuNFUwM2IwMloxMlcuMFQwMVIAAAAqME8UMDorL1QsLlMtLlApLk0qLE0tLUgwLDknLEgmLU4SKzQpKk80KDQsKDYtLEM1KCwqKkUqKkAmJkIpKkknK00kKUclJkolJkkjJkomJjslJUYwJCgjIzYkIi8jHjAiI0QiI0MiIkAiIj0iHjUgJkQhIUMgITwdI0AdIz8WJCccIT0fID8eHj4fID0fHzshHysaIDsZHjkRICIcHTkcHDkcHDYcHDUfGzAcHC4eHCgdGysiGigcGSwdGSgaGTgaGTcaGSgZGTQZGTEZGSoaFCAYHTYYFzQYFzMYFyUWGzQWGjUWFywXFycPHR8NGh4LGiQWFTAWFS8AAAAWFCcSFS0VEyoUEywUEysUEyoTEioXEyAUEiQTEScTEh8YEh0VERwUEh4SESkSESgSEScSESYQEicRECYSESESECQREB0SEBwOECUQDyQQDyMQDx4QDxsQDiEPDiMPDiEPDR4TDxoSDhgPDhkODh8ODSEODSANDB4NDBwMCx0LCxsLChsMChgLChQKCRkKCRgKCRQLCRIKCRIJCBYJCBMICBUICBIKCBEJCBEICBAIBxQIBxMJBxAIBxAIBw8HBhIHBhEGBhAHBg8GBg4GBQ8GBQwFBQ4FBAsEBAoEAwlEThFoAAAfEUlEQVR42sXcC3RV1ZkH8FMmDm2l2sqoQ1Eo2KFhpdCiWKgRFSQICCJxSBlHcIEPyiAyDgpSUQqMMNQSEG0UIUhBaHgpXlYIqAmNkBZIR4TIS4KhCU0ACY28QhBc8337dfbzPG4S57/XSW5ubnJ/+e99HjdEva8cuYyjuUOeJTjeV/+Pwgg+FzCu7pK2xVMm02Ay7SWao0Uv2fYu2cYl271xjReLL168GNhgVKFDGU9ndhgCDLdpnbmi9RndGNZgeH/anEbwxeowABhmi9Cbu88wqVAGNWgTvmcKL8Uyii4jHm2cwEj9JZ/IHbobjDjDjfJdCu/QAQzScVcdyaVLzdgjKFwNBrWH37PuXF1do4VRWrQCL391rsGpO+fbKhrfYdge89UFG7DhXMO5c+cuXz5Ho3yF8FXUVWCaV/jVZa3BL5FHfXoun4fvc57KqK2CC+vqzsMTRd4Sxn30ewOowdguFF8AILq+ZA2i7+jRoxZiHRkVeurqGrscgzq8+IHSIGkPfWrOHT1Xwea2wpY6NecvxR6X6WgwxoUPLly8AO3RAcCGo6aPpOJoxbkKu6+CzHqdLZFn3jHDALx44SKf4S+9o8ecuqMVEVMO3hNi1F06G6tHS4MXLnzVwBs8FiCsiCMsryPvK8pBGG+eNSECL3Kfq0Fbf7t4hMoxoMWz589eohsogrfL5xtA1dDw0wb6njbY0PBVw5fg+9JjvoMwXP3tQpvvk4QuJc702WgzbXZIgXyOPaJTsusgd+yqUFwiJXRUlJSXlJeX07dGToDyBOkSRmAacPhhDTY0fAkdfukdNLPLNzrChCVko0Enu8VSUX4CZ/tEmFDzCSDxmcBgW4lvC4pa5Vna4tmIRtEgMXox+4vk81ul1ngd+kBLg2G2t3a9VRI7r5+lCW3RaLBBbjA/QLiOjLfWwXjrrZLI42nMc8/F8ylAaDBfyrr8dY4wW0B+wfNLzH9BJk48qyd4LTbcrQDfow1OhPwniyS8jwZv3Ik37qSD5D4//ypyNkKCdHV43USiTHGD5y/O8w38yeCZ2ZfRG+Q7N10sSnahQYwEeA5FyPUkHwxHmtp3VnXVyT4G5PEkn8uWvO4EidMo49jpE86xDmDTC0/Isfj46xz5mhh8FIhXzGR4QbpGtMdc7KysGcltOAuW2y7djtb/FYE8Xrz2fm6x/NxVnX+yK/eL5LfA57i4/OsHBrDx/dWRDQY89THZJl/diNDb9MrMzOEP6iM2SHy/iiNkOptPGNlnT5DrHZvvwmqtwQBdqEoadXUnjh37tPzTT2ETIzSG8XBF/er6C/VKg00kPHGs/FNjhPvK+VU7HYd31a++UK82mIRO6o0F2tOy+dPN5ZtLYAQAyTWvfFlyeBcA6+vrDx5k1/lekv0J31nGO6bZSjZvJjoy7K8KyLXYLkUIPgK8sItfZHnHzpuj6nzVWTq+e7ZKG0dw1GmD6Tbbw5X0dQF9bVAuXS9KQg6s38WFXsMx6EvfqqC/qrP27Qg0Bxu4/C1AJ/doj9Qh+hjw4C5ng35/1vbM/uqObI6QEKMO5EJsMKZQtf0O395332uN9JUIn9/gLtqglipHjuBwB69dX3NkMw6Xkr06gFc76w7TVxasQehwnQVYhSMZIYRd7j78sH/p/0vFWfKa5AOVH/Ka4jC9mCdAkB6E6/uD+Z7hS1LnCL44Ia+dnubOt16zv6hZt3edDCSB1yCWBl3CRubpmf8N+Z/X579uCPEJju2FDjUg+FRgc9m0kPkwshdXF4YAOenvXoT+jjStMcBXpQP/fsyLoGv6mMa95C0RKg3KwGbor2XkDvcyX5UTaNNFtX1mjLgt7uU3wOFq0CE8Ek14RNFFFdp8VVZgMv19pnf3GduiSv0O90pPe+y0tcFk+/sscIR1WGXxqQ0e9pLpT+osKFGkpMO9yjOfXn2aAw8fZg2C8BNM1P4+i2KM0qPFV1X/JmsQeGSKcWV+IuLo7yOMpIue0A73aHN3+s3T9adBd1iswaryT+RY+vvID3xU8hGOeL7P3B3uNYD19UxHgOWfgO89HkK0tbcBBpX513JN0uMe/ah9+s29e0/7e7HqY8KPPtHL24D5aBUTroIRS+jucI951tt7+rR0mPmk/D0tG8D3kRKi27AKhxxC3B51HKGjjI2W7P0efFtVVnWIDeC9efr06WOHjh0mw/vTe38yhRsMnRBu0IixfGXG0H0wEFjPfYc9Q/feBmuM/vwWS0q2gyDadmR7GYjEtoffrio7BDaykQarDh2GoyHE+1MMoS0lsYzg2y75yvaYPgqEIw3oPv74Y9bg62zMd/hWbZi5auaqgBBipJT9sExkj3+z7FAZ4jCwk+zYsePjHR9jsEGQicx/b761v5nzZ85EIxkz+W3NGMmHw+I7TbNkyZIdJB8zofe6lPk4MBtwbGAbsbmiEiN2yI0U+DlNYeGOhUuWCCDvUAFyn5ZAoZASa2Qh8VHZQkghZMeSJQrQ3mByuplT2di6HQdLSkiHe7C2hTREqDVIjFqD85MXzpzZ5dZbiW5rtA73lH1eVsiEhYV+h4rvY+/p1/l45vVnAnSPiQ3GY2R7bMRjI2aOwLcjOt/SuXOX7Vu3bqWbGAHZg/OsNFi4cMlCtUEwek/7eebpZzDzn5F984XJkg5dOnTp1KXTTzv7NsUXICzbWUaASoMLtSnGBu9j/8Z655233vqMlseeUT3t2kM6dOjQqVPbzu1gtEePK3alOF7uJPOsNbjQ0uAhHjhS3vpTki6Yzpi2ndvytINITyQ9f4hP1bEwn9YgnWPFt0MAy4zAd3DE7XqfRrO+X+Lz2JlxJ7mrLF/1LUQhxy3ZgTelBiP7tjt878vx7ynBwXXs7L2Tnb/1BlG4wxdS4DbQbQLfpjLc+EiUJbbbRh6OrXlbt/4zbFv5xnW/p3lfCzFKp5yd/Doov5B0WFhoEdLlyBv0hWUhwq0g9GV5Um+/l8Pvw3tXwZB9BEiaDPCxOfa2bdt2aNM2EG0iG0tiU8KSPBw0W9lms9mDStlHAn9qUviiKlxYuKOQN4hAmOFt2zYdYj7hdAp9G0xyJJkk1H2r0Fco+VDIfGyOscFt0KCWkP5YYvl8owRcZTaIXtHgEgK0+Nz9BfCm/n4qTYAPrnpkH53jwkJFWLhDnuIY/Wn1EVPU8EfCVcVO/wpt5kwAvpj/oroGC+kqlBqM1V8KA8bQ+QFfkXIVhH+R9SLsy0qDhb6PNBjBp/RHiZ2nJpUicmUmA1/MzxdCtgYL4zdozHBeXrt2eOEwAjIVR8TsnKoIjQaZT1wbepF0AekEadf5h507ds4c4Q+nuIjOs9qg36E47QmhZ+wjppAcX6YHKZfiwGvDrp26dr7lFhT6kftlvqniypf9YaAyx0ENRpxdVYZjqbTlpd2SdkvX9K7p6b169bpbto4oou/gKpyFrkFhFGtQXL1625pIKPn8gbn77rv79e/ff/CQzMzMokzuo8JEIp8L+RxrPr/B5WRLbMoBUY40svP0kUe22fD8s5cGRlLSFOXlZWZlDRsBN+GnTiTmEuCLokNpDZKrV9LgJlmYswl1mjDhFsJIie5DIEuCCmmD+cJXWChfXdMGl2/yR86mnBwwSVt2DoiyzW02jqW2sXTpbMNp+PJ4hwl/DeYb14asQU2YUI3Qn8WX7fAZuqVSi4YvLyGtQb6X+Nc29PWJt1xKjhboT8q/s/ezs2e7s5Rs6iB9ZwMwO8/oUF6D+XqDKJSBOQ5hisxEX5jR4tML5B3m63MsGlxYqDeo+9T+JF28YKdoLJptHg8S2bLPvDaE6/+gBptESOccfJZjQSJvp9lgoTzHUoPN1B9PAWzw1Urysouy4e8mpDUI1w3qtaHcYERh8kDqS5F82UXmHKtX17EaDOrv2xEKNDssgm2d7DOurpUGpcydO33udPXg0tj+LD4CVBvMVxoshFd4ntnf3LnEh2nc7H5bB2pG9EGDL2hCceW1HF8je0p/c0kmQR7FTJ8uMZPvL8iXvQ58OTnCBzd5gaDCBn9HMpfpJrE86mc6Op/NHp89frY/hpC3s8kWw6cYGXBddo4CXJ4vfMvhnUevdH8n68AnC4ny2enPPisLx8cQCuAQ05cNPkmI0/g5Be7BMOCkqZOkZE0a4ufRIcB76NGHSMCoZzbZAtUFOpgYi/y5RqEEPE5WIVt6AHwYBhdmsQzR0ndI34f6UmOob3zgBIsOJaAv3InZ8+tCH7jcexiS9XCWlCFZhm5IX5YrrxwfFl1bYFkF2bOLlOMNCImP7KnHf33c91Gg4svK6tmrZ8+eV2K+RdLyWy15xkfwqcYCy6JU+8sWqzCHAeEfeHxgF/x9fbt24pfl11zf6jvfadWq1RSR8VPGNyIF1jVaoJ+mcrK5Dxv8/LgPnDdv3ox5M6RMmTFFSVP7UGj6sEIB/Pz45zJwxoxm8T2LKZA/wFBvARxVs6eQkU03MssRG5zSeCHFwGGp4FkpD3Gk5ONC36c3OENvMDkdbUfcpMfNhwoesoSox8N35k+STbacGWxAg8ePL5+xfB4Z3rxGCo1+hM7hI3c/C2cmzSeECPyc++ZpDY4E30hpZI23jfFkG69qjPTtW8CO7nibBe5h7Ecfmj5drgJWPw1pEHqj8bT+Rs4YqQqn2IVBNo4p6GsLu3dIXziDPuobhY8CuW+eN2YGG2PGzBg5ZqSSrJFZrlxzTd+wFITdDWeoIUPMDinQb9D3jRkTQ5gFpxhytrnSgkjDUZCWBm/pBun4LyQFqan047SeaT2V5a41OIM3KEX1BenktGp1Dck/0VyHuf767xd8H3PDDT+k6SgO3FL8PdnSIBV6k0OF/SIxtTWqSeQzi+SbYttL/AbxilBtUJ3fzH5KsuIEJJLW7rMYKXAnzR5jimUh/D60n5FkfFlBQNW3s4jKyBSba1Ca38xMqy+GscA29+MLspwNFkHoLLM1yISeZQVmUp9D2C9pX5a5Lm17CQfSvcRz+tyJ49Pv1o/4U8xV6Dc4Q2/Q5wUL3cSBAwOABVmWM6a5l7gbZLxeMHpm9uznHv36ZTiA+/cjsSBKrdwJZ1N+XoXrALnBGZYGiS554X4MazEEOJ4ZZR1dhT6QNDhsDB2ZYzKBx0NeN7F06mlJv4yMjCx/yEAHscC5LvixYwpscLVCgeT8O28yNCgJe/mhNDk6UdZlZIUSI/vGECD1gRAbJMkcpvk6mdGEfmSpg+gGZqknMAYkmTxmssd8wxRfr16d7LELtZm2EYN8inCMBJwM8Wy+ni6fS6h3aRIDgLpQahCMHJg5TOmvSyShywdDI8bwjZSBokHF1yXApxIzAiKIGcE+fRWO+Zu6BlmDvQb7vi6S7zqa+EK5xZtvjuFzNDhYKlD4WgFNbLErlFpceTMmKyPSfswbpNeEDKj6iLAtkfGBt5MQrqTClSQ3U2bAKsRrLnZNuHOn0qDsa9ulbScY18GvuHDjASG5H0anyMCMjCeFb+XKYhdzZAGhFSkNKnuxaBD/rpcIZZswmsKMcOGT+5+ECKClTXU/Pv6CtAbHEGA6+Lri6NoV/lSH/JpQoDyM+Ij/FjG1Jx09e3YLB9Lk5uYW565Uc7MfeQ3+zWiw6+CuVNgFfB18n+dHFXYSwggNoo2kmL1daeSPf/SpA28eCBEN9h/WHxrsytKBNmj6dGEqSc/U1G4ZdIQCi3OLi4vxLedqQj/Ff4RHDmTxwNdf+AiwAwd6nkWoANEYJmTAYroAi/UwnyqU4sHf3PSXfW0tvhZBwm4kGf7Qg80VV1dXE0l1dbE1+4r30ehCAkxXZrhDW8mHthYtZKEVmBHQI5/jlRMmTFhJqGoUH8kXUtwNUh+xtfDCgN14j91MqQb09xjWEXOe9LPvi/2Mt/8LS4PSDLdoIdrT59gKtHY5evToPrCNJsBcw0eRxdx2ct++k8ENtlVmWPa18CIAuxlrEoEQCkQpeIl49Gi5QqnAffv9IDDd1qC6fzBsZKDUIwppg5jRZt599114+8ToJ4Twi5NKg7KPH6Vb6scYpAKwZcgitFpHh4QAUUgCXnrDn2JdiDW1VHEsLVEY15fhlo1+V26Q+95dT26txzyBDYo12L5D6w6t27Zuhf9saPO1IP+gCI+A0SYiEBLaIHuvNfjEehyevBN3bYu+tvQfNqV9RPG1JL7IDUIG+mfjXItrtOKjRtoetsjWYHs6OrQmCQTiA0iDdEQAdntSOa7kilGs+CTh+nep7wm/QSokDYYDsUOqS40OzC0OyT6jwfXYYI/+aelEh2krNdhS2X/9GaYPad2GJrVNt44wQoDSHBvHaH6khmP1UAweq8m5hHbo9U/rn8Z9dqG6AnVfasdwIb9gtfv4OZn6UEiP1F+QgQ2mpbXnaS0DW1r604Bt2nTEdAtRyvPLjLmGccDQofB/awfhvn3SucTr36OHBGxrCNX+uE8FdgsTKgVWF5tXM5ABQwdcvMiF+4XQS+vhN9imfZvWqhCMks7iow127Kg4O5pA9apfWo9iigdQHwr3SUKvhypsbQjltLYWqPtcx5ngDBgqgPLZ2MMZ5kBosE2QsHVggQE96rxqNhTgAAnoXy3oDQYJLb42QT5VmFtsMSoNijWoNJj2cz9pPAzCPtJ4gT6HVewlgXM8gPskoXfXpLmTpsOYhNsj0x/5FQ4m+5X8UWyg3CWTSTut5UwygB0HlStCb9Jk/+/eHpn0iDtCGbXAjh1v4EmVXhtXuzOA+076q9CbLP9l3iNBwTYRGei7wZbUG1Ids6sCpddNUoNRfWqVBvCG4OTmGnuIJRah1uBdltiaJOuSwK6naW2JBVgdNMPV/iu7k3CcZsDBDwwWuStOMu9q1+56P62Dwxusro4gVBqUfDGFYGynGIOcYoqrA1q0rkF0pQ/+MWbwz+6KnUyD6NCK8vSziRhBDaYTYDoIccSe6QCjiDhKB81wtaXB9MHpkO5/gaT/DHMX2fiQb7uVYLz6+qtV0dVq/ONMrvtQY20w3QdS4c8kJ78dLMwkPbZufXVA7Oc5OumBazA9XWvQnnYs5P9Q4UgXcolxNY5AYay9xKN/XUSA8BfKNleaknQ6RDRjZ6nH65Tkhh9prGvwQRICfPB+PT9pwkTYSawNjvKB94PwdhZ2IzU1pUWLlBT6FPx3CeJGKhYsPvAtqZb7fsKv7otj+bQGb4P0htzGb/TmH9ELWpxFcYOFTbVal+0+dt0ft8E7ekCG01CYFFhz0GCLFFx8P/KTlnabJeKloVqjKPnJ3LArBmUNMqHXuzf8qQzqug8abnlWucbe9C9+eve+LUrat+fdsvfSK6cYewltsAdOcffbepPOeFIg9DUx3uLP66pR2dXpxz/ir0hgSWNCjzPWNUhbIUBp6f0A4qrGVaOyZvHjUaPwryImjxrFjgnmazvjqn+f2eDgHnfccQdp8C/dH7gNzstpUGgaAuG90iHejxs85rbAbdy4+8cZ2/23q0DzdSf+a8nJfcYa/A0JAj+cfA+96HrggQfu+fDDDx8goR/7GaxnXNTMmiWuZpQ5lq9mLGtwFpkG0uC4yffwb4bAcU0e+TcdkdcgXTYE2Pv2e/gpBIE4rd+gwZv0E+SJ1NNNDKAywxGPg2tewRDg5Mnj7rlnFgkCf0tvzho3S0SaLuOuqA3GPReTf9CmDQ4j3d2DBwUE3n+/qJA3eDs7YMSvj+/HIUJLgwvETvKXWb+h7UGNCJQ68vuapSROffj4+D542envJJPFNwNjc+wk40Kv+U8G7sWwBtnEDSJRdxJxncMveazzfH/wEgi5mqmO0CCZOgocp07obzHitnOeA5cA/gY4ZoN/mLwABgUuGDeHDVyDc8Y1/ch1/FYmYA0OG4WDADNv7317b7hqhaEeB/FWwLPC4/ErldHjJ+w7acNyVW3+q7bSYGINhgDXJOhBEUIajB74ijVqXpnzihl4ZOD1lrXBBX9YACHABf4zxgRGDzsSFsdYgwt84ILmB84JOlbbG1zgajBFOhmTZZiSEv78D9qDn+jdGy+Ni3PjzXHTN2hfe+QTa9bA/x/lpZdeepUFSOIG3nrnnXc47x38505zDS5o/imeM23aS2pe9fOOlPU03n+MwhDgqAXGFH9DnWLH9EWeaXz0gzoPtpecvvXeGv8wE7oXv+KcvmiPpY921ffqO5JwvWjwD2SO+Rpc0PxTrAhDfQDcCL4EazABX74WNwZc2yybTWcIBXDjxo0LEhSIrxIffPzxx2Fja1BbgmvXrp0DG3uMv8FLp96DBz/em773N/J5+jXKZtM5G1ywMZFgDSbmwO1XErghkN1ea3mGBH8c3zZuJO/hp10jNvI582txe9Ua+xrcmIDvxICJtYm1NAhc2yz5Lsn3LLmRR57h9d5NN8HfOXEg9+nA78aO88voN3zpDSXXXnstvF1BuqPIm0gQCJeVk4dd/U2885sQ/m/D8BPhqvsHGrEK3zC+MQnclDzCplT3RlhW8FAfLJON8M57++0Vfv73zyTXXtvyex9++Oc/v/H1RoKseJuGAGXhCvrQH7vztfogns3nzsTA8YZ1i+qThG+vkIHwkSRcwb+zvT3JM5FsE8l7Tai7k/e94L3w9nNvP7eCj4kr2PO+IT+vZAqL7J4o+wPnhOY5CHOsePsFOl7w4K3vI0JJdNOPb+KJYrP/LIErwdcRHzPSBokQG3wB7mOBx+kd/IClOw6SiRHTXU/go33hc/cOuncQjwcbfAwRQu0bU1tAAkQQ/PV8lC+8V8ogKQgcJH9S/g4p3RuZ4X4s0iuUj6zClymQC1Mk4TT7M3aXnjGKkA81lkcqvnvNBsfiwAwf63/9FfqPazyT9mzw+SuEyZQGGh1z7E2YcNWECWN5ADnc1lGKTUZyBXvk8LjRVgF5ctrR2AlSPHwzVsrwsdr3sc2Q5cNpLoj4xBXTJJn+fccOlxGLJuDwgRPGTnALbT/8cLdGhU6jcfMtvglSg4tYg2qHmJRI0zTN9FHNFYqPGacF/Hj0qadpwkWLFnmLdGHKWPG80+gzWjuwfWZaeBxd0qd+GcfLg15eJMXDNy8vepmEPGKs/9wiKaKDabpPes4IvhRTzIVoo1kkCd/0rjJzxdefqxz5wVXeapJly5aVsm3Z4mWLWbaILCZDymIR9jn+FeSW+tjwlG4plbJbygGP3ZAfAI9vVBZL+tDH4la6rJR2Q7Laz+4DuxmwVBIuK10cHKmx8EdG+olknyJc/YGtwWXLojxnJGWMGRZGxfeB0SA+bvGyqI2oK9DxNf46NdcyE8ozTIS7V5MVKK1BX7jMEIrnCFtPEede/U5sD1H6Y3vI7gMCGOST9tVIwi3iZwpYw8YMyyvQshcHCNn3W2wZTRK6rkrZcU7RKQ2qR5rohxOmF6kkYwvZlHvl6ELjKFhLcqr2lFfLU1NbU9PoY2FlrOMl/ogwW5g+TKcepQ+4GyxVjqT6WNw0M8zWEAEucwilNRhwNonjiWln+3Afugp3r2bDbNB9tlsc6/wa6wgthP/Ypw/dS1YrOSAO1MnuJwMw7K1rVVYGrkz6ZAg05tdoML5vC7JuvJG9tTFDfVskoH4lo65B7XxXurg0aneV7DZh3qja2FGlMuQ6y9ogiX+YqS2tVQ9Iti78CE4lHxQbLUJMn6oGgDUQONb52X3qwCkAnpLuwiOheSystHXn4GwJXI/u69Q+tEFjBfpTXEv3Y/Lf7IQcq/WpjPNZxz7CgIqQzbF3gOhop7tLfwGPgl8GBgqDO4rXIM4YHfZ9WN1J4BHBDUZ/8oiP1F6LlNZiV6qQNLhbO1oLpmaMMn3aLhRZV1Mq7SFiHzYapA8eSiZ66FD4L90iH5AVX2Wkx2tCfx+WjjLY4AFHg8DcctON9mOc86yh7NLqAZwdp8SxWz2oQYOiv1qxAvE4qB5namtEUDmgUnqSyrhhByT6w+mfrKmsUaIcA/FKkMaDzSXEVA4VP796RNTaUo/CFmaob7dtH8Y1eEAcB8nRRvPVSHNSaV9vxjkiwO4W6sdAsQbhfLK7lg9rhzWWM5TTFzGW+TWP0WwnOSXupQ1G9YUKA1+VMKE4TteWipaUGT6Aa3D3Kb+/WmOWNWOMBp19S/1Rn7mH4HUCB9YG7iWqT6zIykbNMBhLleHah+lerO7HtSHCCL3FXYE1NSpg0MBBKjC4w8qYwuT2ER78f209//zzeoNN2GHo/Dv7G8hwzxvAMN+WmuhrLsIeZOlPtskr0NkgubZOrsOQBs3+JNvzZA9RQoGazzrHNc2w/khxT/k2bQ+WgNYOG7Mvh+uI7amnnn9Kwpk+0eDX42PCgQyH0Y6AuvCMJ26GzXKSRun/gXgzfAfFZl5lGT4xxdE6TEL4b1Lg/334lIyzHKP1fURuMFSYVIsc9xQOzRbe35kzXhxfMh1KBYLQ+JbBwsAGfWOfxnQo9xemM+ZXbjCgwz6N6dD3JdOf3KC7wz6NXYfm2SNKf+A7ozR4yuFjv3lqlC8pIc6wCrTPsg7kM13TCJv1+GLzaQ1aO7QA46xFl7A2XEiAZ06FdWgDhvfIPxujv1qzP32KbR06gBE6DBKa/dn3kdAGQTja1aDokFr9Lbi7iPMbtcHaWvh/ftaECi2+yjg+p1BvMOiMEpRKoa0J7s62/kwdm98zZ878H8IJKXxFJ7XRAAAAAElFTkSuQmCC'
