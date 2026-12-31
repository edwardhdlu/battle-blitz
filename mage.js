const mageCrystalCount=5,mageStun=1.7
const mageAttacks={
 spikes:{name:'Bone Spikes',color:'#ffe39c',damage:20,height:16,duration:.09},
 wave:{name:'Necrotic Wave',color:'#68ffae',damage:10,height:12,duration:.06},
 strike:{name:'Scythe Strike',damage:20,height:0,duration:0},
 collapse:{name:'Grave Collapse',color:'#ff7845',damage:30,height:16,duration:.32}
}
// Each entry is an attack and its delay after the previous impact. The scythe
// is a strike, not a spell: the book can go on casting while he swings, and it
// can be blocked anywhere, including in mid-air.
const magePatterns=[
 [['spikes',1.25]],
 [['wave',1.25],['wave',.85]],
 [['strike',1.25]],
 [['wave',1.25],['strike',.26]],
 [['collapse',1.25]]
]
// A jump stays above the hazards for about .45s, so the scythe following one
// this closely has to be blocked before landing. Every chain leaves time to touch down
// before the next jump.
const overlappingChains=[
 [['spikes',1.25],['wave',.22],['strike',.10]],
 [['strike',1.25],['wave',.60],['strike',.22]],
 [['wave',1.25],['strike',.22],['collapse',.95]]
]
function startMageCycle(o){
 // He only has to climb again if he was brought down.
 o.rising=!o.crystals||!o.rotation
 if(!o.crystals)o.crystals=mageCrystalCount
 const patterns=o.phaseTwo?overlappingChains:magePatterns
 let at=0
 o.attacks=patterns[o.rotation++%patterns.length].map(([kind,gap])=>{
  at+=gap
  return {kind,at,...mageAttacks[kind]}
 })
 const last=o.attacks[o.attacks.length-1]
 openingStart=last.at+last.duration+.18
 // While a crystal holds him up he never lands, so there is no opening to wait for.
 openingLength=0
 cycleTime=openingStart+openingLength
 comboTimes=[];slamBeats=[];slamTime=Infinity
 o.parries=0
}
// He turns on the very hit that takes him to half health, still on his knees.
function enrageMage(o){
 o.phaseTwo=true;o.rotation=0;rageAge=0
 shakeAge=0;shakeStrength=3.4
 noise(260,2600,.5,.3);beep(420,70,.6,.24,'sawtooth')
}
function currentAttack(o){
 return o.attacks.find(s=>o.clock<s.at+s.duration+.15)
}
function attackActive(o,s){
 return o.clock<s.at+s.duration+.15
}
// Spells whose telegraph is showing, in the order they land.
function castingSpells(o){
 return o.attacks.filter(s=>s.height&&attackActive(o,s)&&s.at-o.clock<.72)
}
function mageDanger(o){
 // Hold the red outline back until a pending scythe has landed, so it never
 // asks for a jump while the answer is still a block.
 const block=o.attacks.find(s=>!s.height&&s.at>o.clock)
 return o.attacks.some(s=>s.height>0&&!(block&&block.at<s.at)&&
  s.at-o.clock<=(s.kind==='collapse'?.38:.51)&&o.clock<s.at+s.duration)
}
function advanceMage(o,dt){
 const prev=o.clock
 o.clock+=dt
 if(o.clock>=cycleTime){
  o.clock-=cycleTime
  startMageCycle(o)
 }
 o.lift=round(21*(o.rising?easeStep(o.clock,0,.32):1)*(o.crystals?1:1-easeStep(o.clock,openingStart-.18,openingStart)))
 if(!o.crystals&&prev<openingStart&&o.clock>=openingStart){
  shakeAge=0;shakeStrength=2.5
  sparks(o.x,floor-2);noise(390,60,.22,.32)
 }
 for(const s of o.attacks)if(attackActive(o,s))advanceAttack(o,s,prev)
}
function advanceAttack(o,s,prev){
 // Spells hum as they charge. The scythe just cuts the air.
 if(s.height&&prev<s.at-.51&&o.clock>=s.at-.51)beep(230,490,.32,.1)
 if(!s.height&&prev<s.at-.13&&o.clock>=s.at-.13)noise(3100,420,.17,.3)
 if(s.kind==='strike'&&prev<s.at-.24&&o.clock>=s.at-.24)beep(1740,2450,.12,.08)
 if(o.clock<s.at)return
 if(prev<s.at){
  noise(s.height?470:2400,80,.2,.32)
  if(s.height){shakeAge=0;shakeStrength=s.kind==='collapse'?3:1.3}
 }
 // A lingering hazard can catch a late landing, but only hits once.
 if(s.hit||(o.clock>s.at+s.duration&&prev>=s.at))return
 if(s.height&&floor-player.y>=s.height)return
 s.hit=true
 incoming(s.damage,s.height>0,false)
}
function aerialReach(u,o){
 return o.crystals>0&&o.lift>=12&&floor-u.y>=14
}
function crystalPoint(o,i){
 const angle=(i-(o.crystals-1)/2)*.49
 const bob=round(1.5*Math.sin(time*3))
 return [o.x+round(30*Math.sin(angle)),floor-o.lift-42-round(28*Math.cos(angle))+bob]
}
// Broken by an aerial slash or by a perfect parry in mid-air.
function breakCrystal(o){
 player.stamina=Math.min(maxStamina,player.stamina+tick)
 const [x,y]=crystalPoint(o,o.crystals-1)
 o.crystals--
 o.shatter={x,y,start:time}
 beep(1200,2100,.13,.09)
 if(!o.crystals){
  // Resolve the hazards in flight, then skip any remaining casts in the chain.
  const s=currentAttack(o)
  if(s){
   // Anything already on its way still lands.
   o.attacks=o.attacks.filter(other=>other===s||other.at-o.clock<.72)
   const last=o.attacks[o.attacks.length-1]
   openingStart=last.at+last.duration+.18
  }
  openingStart=Math.max(openingStart,o.clock+.18)
  openingLength=mageStun
  cycleTime=openingStart+openingLength
  ringSteel(true)
 }
}
function mageContact(u,o){
 if(openingAt(o.clock))return u.y>=floor-24
 if(!aerialReach(u,o))return false
 breakCrystal(o)
 return true
}
function drawCrystals(o){
 const lit=aerialReach(player,o)
 for(let i=0;i<o.crystals;i++){
  const [x,cy]=crystalPoint(o,i)
  drawGlow(x,cy,lit?14:10,lit?'#d490ff':'#942bff',lit?.95:.6)
  for(let j=-5;j<=5;j++){
   const y=cy+j,w=round((5-Math.abs(j))*.7)
   box(x-w-1,y,2*w+3,1,ink)
   box(x-w,y,w+1,1,lit?'#f8ceff':'#d88aff')
   box(x+1,y,w,1,j<0?'#af4aff':'#7628ca')
   box(x-w,y,1,1,ivory)
  }
 }
 if(o.shatter){
  const f=(time-o.shatter.start)/.32
  if(f<1)for(let i=0;i<9;i++){
   const a=i*2.4
   const x=o.shatter.x+Math.cos(a)*f*16,y=o.shatter.y+Math.sin(a)*f*13+12*f*f
   box(x,y,1,Math.ceil(4*(1-f)),i%2?'#da8eff':ivory)
  }
 }
 if(!o.crystals&&openingAt(o.clock)){
  for(let i=0;i<3;i++){
   const a=time*6+i*2*Math.PI/3
   const x=o.x+10*Math.cos(a),y=floor-58+3*Math.sin(a)
   box(x-2,y,5,1,gold);box(x,y-2,1,5,ivory)
  }
 }
}
// Pose envelopes overlap so the cloak and weapon can settle between casts.
function magePose(o){
 const p={sweep:0,wind:0,raise:0,thrust:0,push:0,strike:-2}
 let swinging=0
 for(const s of o.attacks){
  const t=o.clock-s.at
  if(t<-.75||t>.52)continue
  const release=1-easeStep(t,.07,.47)
  if(s.kind==='strike'){
   if(t>-.75&&(p.strike<-.75||Math.abs(t)<Math.abs(p.strike)))p.strike=t
   swinging=Math.max(swinging,easeStep(t,-.75,-.55)*(1-easeStep(t,.12,.47)))
   p.wind=Math.max(p.wind,easeStep(t,-.66,-.23)*release)
   p.sweep=Math.max(p.sweep,easeStep(t,-.135,.009)*release)
  }else{
   const power=s.kind==='collapse'?1.4:1
   const cast=easeStep(t,-.67,-.26)*(1-easeStep(t,-.18,.02))
   p.raise+=cast*power
   p.thrust+=easeStep(t,-.18,.02)*release*power
   if(s.kind==='wave')p.push=easeStep(t,-.49,-.30)*(1-easeStep(t,-.18,.16))
  }
 }
 // Both hands are on the scythe through a strike, so the book casts alone.
 for(const k of ['raise','thrust','push'])p[k]=Math.min(1.4,p[k])*(1-swinging)
 return p
}
const bookRunes={
 spikes:['..R..','.RRR.','R.R.R','..R..','..R..'],
 wave:['...RR','..R..','.R.R.','..R..','RR...'],
 collapse:['..R..','R.R.R','.RRR.','..R..','.R.R.']
}
let mageAura=null
function drawBookGlow(){
 if(!mageAura)return
 const {x,y,color}=mageAura
 c.save()
 const pulse=reduced.matches?0:Math.sin(time*11)
 c.globalAlpha*=.68+.16*pulse
 drawGlow(x,y,24,color,1)
 c.restore()
}
// Drawn on a bigger frame than his moves are planned on. Measured from his hem, and set
// back a little so the longer scythe still lands on the knight.
const lichSize=1.28,lichPart=.85,lichBack=4
const lichRobes=[['#150c24','#281440','#401f66','#5c2f92','#8450c4','#b688f0'],['#260a1c','#48122e','#741d42','#a82c50','#dc4c5c','#ff9478']]
const lichBone=['#5a4448','#9a8078','#d2bca4','#f4e6c8','#fffdf0'],lichWood=['#2a1a1c','#5a3a2c','#8c6440','#c09860'],lichSteel=['#2a3458','#5c70a4','#98acd8','#dce8ff','#ffffff']
function lichRobe(R,stage,glow){
 const G=clayGold,L=clayHide,cut=stage*1.8,hem=[[18,-3],[16,1],[14,-5],[11,0],[8,-6],[5,2],[2,-4],[-1,1],[-4,-5],[-7,2],[-10,-4],[-13,1],[-15,-4],[-17,-1]].map(([x,y],i)=>[x,y-(i%2?0:cut)-(stage>1&&i%5===2?6:0)-(stage>2&&i%4===1?7:0)])
 slab([...clayRound([[-16,-6],[-11,-20],[-8,-34],[0,-38],[8,-34],[12,-20],[17,-7]]).slice(0,-5),...hem],R.slice(0,5),{R:12,soft:R[0]})
 for(const P of [[[-6,-28],[-9,-14],[-12,-2]],[[-2,-24],[-3,-12],[-5,-2]],[[5,-26],[7,-12],[9,-3]],[[9,-24],[12,-12],[15,-2]]]){crease(P,R[0]);crease(P.map(([x,y])=>[x-1,y]),R[4]);crease(P.map(([x,y])=>[x+1,y]),R[1])}
 if(stage>1){crease([[-13,-10],[-8,-14],[-10,-9]],'#0b0d1b');crease([[8,-18],[13,-15]],'#0b0d1b')}
 slab([[-3.4,-33],[3.4,-33],[4.6,-16],[5,-7],[1,-4],[-3,-7],[-3.6,-16]],[R[0],R[1],R[2]],{R:4,soft:R[0]})
 crease([[-3,-32],[-3,-18],[-2.6,-8],[1,-5]],G[2]);crease([[3,-32],[4,-18],[4.4,-8],[1,-5]],G[2]);for(const y of [-20,-12])motif(['.G.','GYG','.G.'],0,y,{G:G[1],Y:G[3]})
 slab([[-9,-25],[10,-25],[10,-21.6],[-9.6,-21.6]],L,{R:2,soft:L[0]});puff([[-2,-26.6],[3,-26.6],[3.6,-20.4],[-2.4,-20.4]],G,{R:3,soft:G[0]});marks([[0,-24],[1,-24]],glow)
 crease([[8,-22],[9,-17],[10,-13]],G[2],3);motif(['.BB.','BXXB','BBBB','.BB.'],8,-15,{B:lichBone[3],X:'#1a1020'})
 puff([[-13,-28],[-10,-36],[0,-40],[10,-36],[14,-28],[8,-27],[4,-30],[0,-27],[-4,-30],[-8,-27]],R,{R:7,soft:R[0]})
 crease([[-12,-29],[-8,-28],[-4,-31],[0,-28],[4,-31],[8,-28],[13,-29]],G[2]);crease([[-8,-34],[-9,-30]],R[1]);crease([[6,-35],[8,-30]],R[1])
}
function lichSkull(stage,glow,x=0,y=0){
 const B=lichBone,D='#120a18'
 puff([[x-8,y+1],[x-7.6,y-4],[x-3,y-7],[x+2,y-5],[x+3.4,y],[x+1,y+3.6],[x-6,y+4]],B,{R:6,soft:B[0]});puff([[x-7,y+4],[x-3,y+3],[x+1,y+3],[x+.6,y+7],[x-3,y+8.6],[x-6.4,y+7.4]],B.slice(0,4),{R:4,soft:B[0]})
 for(const e of [-7,-1.4])motif(['XXXX',glow?'XCWX':'XXXX','.XX.'],x+e,y-2.6,{X:D,C:glow,W:'#fffdf0'})
 motif(['.X','XX'],x-4,y+1,{X:'#2a1a24'});motif(['BXBXBXB'],x-6,y+4,{B:B[4],X:B[0]});motif(['XBXBXB'],x-6,y+5,{B:B[3],X:B[0]})
 marks([[x+2,y+1],[x+2,y+2]],B[1])
 if(stage>0)crease([[x,y-6],[x-1,y-4],[x+1,y-3]],D)
 if(stage>1)crease([[x-5,y-6],[x-6,y-4],[x-4,y-3]],D)
 if(stage>2&&glow){crease([[x+1,y-3],[x+2,y-1],[x+1,y+1]],D);marks([[x,y-5],[x+1,y-4]],glow)}
}
function lichHead(R,stage,glow){
 puff([[-9,9],[-11,0],[-8,-8],[-1,-13],[6,-14],[13,-11],[10,-5],[11,3],[8,9],[0,12]],R,{R:9,soft:R[0]})
 crease([[3,-12],[8,-4],[8,6]],R[1]);crease([[1,-12],[6,-4],[6,7]],R[4]);crease([[-8,-7],[-2,-11.6],[5,-13]],R[5])
 if(stage){crease([[9,-11],[6,-8],[9,-6]],'#0b0d1b');if(stage>1)crease([[-4,-11],[-2,-8],[-5,-7]],'#0b0d1b');if(stage>2){crease([[9,4],[6,6],[8,9]],'#0b0d1b');crease([[4,-13],[3,-9]],'#0b0d1b')}}
 slab(clayRound([[-8,7],[-9,-1],[-6,-7],[0,-9],[5,-4],[5,4],[1,9],[-5,10]]),['#090512','#120a1e'],{R:5,edge:false})
 lichSkull(stage,glow)
 puff([[-2,9],[2,9],[3,13],[0,15],[-3,13]],clayGold,{R:3,spec:.3,soft:clayGold[0]});motif(['CW','CC'],0,11,{C:glow,W:'#fffdf0'})
}
function lichHand(){for(const [a,b] of [[-4,-4],[-5.4,-1.4],[-5,1.4],[-1.4,-5]])rod([[0,0,2],[a/2-.4,b/2-.4,1.8],[a,b,1.3]],lichBone.slice(1),{soft:lichBone[0]})}
function lichBook(){
 slab([[-12,-6],[0,-4],[12,-6],[12,7],[0,9],[-12,7]],['#3a1418','#6a2424','#9a3c30','#c86a40'],{R:3})
 for(const s of [-1,1]){
  const top=[2,4,6,8,10,11].map(t=>[s*t,-5-2.3*Math.sin(t/11*Math.PI)]),low=[10,8,6,4,2].map(t=>[s*t,5-2*Math.sin(t/11*Math.PI)])
  slab([[s*.6,-5],...top,[s*11,4.6],...low,[s*.6,6.4]],['#8a6a50','#c8a878','#f0dcae','#fff8dc'],{R:7,soft:'#5a3a34'})
  for(let q=0;q<4;q++)for(let t=3;t<10;t++)if((t+q)%5)markAt(s*t,-4+q*2.5,!q&&s<0&&t>7?'#b8303c':'#a07850')
 }
 crease([[0,-5],[0,7]],'#7a5040');clayShade(clayTube([[1,6,2],[1,13,1.4]]),plume.slice(1),{edge:false})
}
// With two spells in the air, each page carries its own rune in cast order.
function drawSpellbook(x,y,casting){
 const s=clayStamp('lichbook',lichPart,1,lichBook)
 c.save();c.imageSmoothingEnabled=false;c.drawImage(clayPicture(s),x-s.ox,y-s.oy);c.restore()
 if(!casting.length)return
 ;[-9,2].forEach((offset,i)=>{
  const spell=casting[Math.min(i,casting.length-1)],color=spell.color
  box(x+offset,y-5,8,9,ink);box(x+offset,y-5,8,9,color+'38');sprite(x+offset+2,y-3,bookRunes[spell.kind],{R:color})
 })
 mageAura={x,y,color:casting[0].color}
}
function lichFrame(o){
 const p=magePose(o)
 return {p,x:round(o.x+lichBack+4*p.wind-15*p.sweep+2*p.raise-3*p.thrust+impact*12),y:round(floor-1-o.lift+Math.sin(time*3)*1.4+(-3*p.wind+9*p.sweep-3*p.raise+3*p.thrust)*(o.lift?1:.5))}
}
function drawMage(o){
 mageAura=null
 const {p,x,y}=lichFrame(o),casting=castingSpells(o),glow=casting.length?casting[0].color:'#68ffe4',look=o.phaseTwo?1:0,R=lichRobes[look],stage=wearStage(o.hp),key=look+'|'+stage+'|'+glow
 if(!o.hp&&deathAge>=.09)return drawMageBones(x,y-39,deathAge-.09)
 clayBegin(lichSize)
 const scythe=lichScythe(x,y,p,glow)
 scythe.behind()
 // Folds trail behind him, more so toward the hem.
 clayPress(clayStamp('lichrobe'+key,lichPart,1,()=>lichRobe(R,stage,glow)),0,0,R[0],j=>{const f=Math.max(0,Math.min(1,(j+30)/30));return f*f*(1.4+Math.sin(time*5-j*.3)*1.8*(reduced.matches?0:1)+10*p.sweep+5*p.push)})
 scythe.arms(R)
 clayPress(clayStamp('lichhead'+key,lichPart,1,()=>lichHead(R,stage,glow)),-1.6+p.wind-2*p.sweep,-31+p.thrust-p.raise,R[0])
 scythe.front(R)
 drawSpellbook(x+27,y-22+(reduced.matches?0:round(2*Math.sin(time*3))),casting)
 clayShow(x,y);scythe.light()
}
function lichScythe(X,Y,p,glow){
 const t=p.strike,z=lichSize,S=lichSteel,B=lichBone,G=clayGold
 // Bare steel for a strike. Only spells colour the blade.
 if(t>-.75)glow='#c9f4ff'
 const angle=-.64-.59*p.wind+3.26*p.sweep+.22*p.raise-.22*p.thrust,hx=3+3*p.wind-9*p.sweep+4*p.raise
 // Keep the cutting edge clear as the mage descends during recovery.
 const reach=Math.max(0,-26*Math.cos(angle),24*Math.sin(angle)-15*Math.cos(angle)),hy=Math.min(-17-3*p.wind+2*p.sweep,(floor-4-Y)/z-reach)
 const point=(l,w,a=angle)=>[hx-Math.sin(a)*l-Math.cos(a)*w,hy-Math.cos(a)*l+Math.sin(a)*w],front=point(-6,0),rear=point(6,0),both=t>-.75
 const free=[-12-7*p.push,-20+6*p.thrust-9*p.raise]
 function sleeve(from,to,R,near){
  const dx=to[0]-from[0],dy=to[1]-from[1],mid=[from[0]+dx*.62,from[1]+dy*.62+2.6]
  rod([[mid[0]-dx*.1,mid[1]-dy*.1,2.2],[...to,1.9]],B,{soft:B[0]})
  rod([[...from,6],[from[0]+dx*.3,from[1]+dy*.3+2,6.6],[...mid,8.4]],near?R:R.slice(0,5),{soft:R[0]})
  const l=Math.hypot(dx,dy+2)||1,nx=-(dy+2)/l,ny=dx/l;crease([[mid[0]+nx*3.8,mid[1]+ny*3.8],[mid[0]+dx/l*1.6,mid[1]+dy/l*1.6],[mid[0]-nx*3.8,mid[1]-ny*3.8]],G[2])
 }
 function shaft(a,b){rod([[...point(a,0),2],[...point((a+b)/2,0),2],[...point(b,0),2]],lichWood,{soft:lichWood[0]})}
 function blade(){
  const outer=[],inner=[];for(let j=0;j<=24;j+=3){const l=26+j*.32-j*j*.032;outer.push(point(l,j));inner.unshift(point(l-6*(1-j/24)-.3,j))}
  clayShade(clayFill([...clayCurve(outer,3),...clayCurve(inner,3)]),S,{R:4,gain:1.1})
  crease(inner,glow);crease(outer.map(([x,y])=>[x,y]),'#ffffff')
  for(const l of [20,23])puff([point(l-1,-1.6),point(l+1,-1.6),point(l+1,1.6),point(l-1,1.6)],G,{R:2,soft:G[0]})
  const [gx,gy]=point(25.4,0);puff([[gx-3.4,gy],[gx,gy-3.4],[gx+3.4,gy],[gx,gy+3.4]],G,{R:4,spec:.4,soft:G[0]});puff([[gx-2,gy],[gx,gy-2],[gx+2,gy],[gx,gy+2]],['#3a1a6a','#7038b8','#b078f0','#f0d8ff'],{R:2,soft:'#3a1a6a'});markAt(gx-.6,gy-.6,glow)
 }
 // In a swing the whole weapon passes in front of him.
 const swinging=p.sweep>.12
 return {
  behind(){if(!swinging){shaft(-17,27);blade()}},
  arms(R){if(!swinging){shaft(-17,8);const [x,y]=point(-16.5,0);puff([[x-1.8,y],[x,y-1.8],[x+1.8,y],[x,y+1.8]],G,{R:2,soft:G[0]})}},
  front(R){
   if(swinging){shaft(-17,27);blade()}
   sleeve([6,-22],rear,R,false)
   if(both)sleeve([-6,-22],front,R,true)
   else{sleeve([-6,-22],free,R,true);clayPress(clayStamp('lichhand',lichPart,1,lichHand),free[0]-.6,free[1]-.2,B[0])}
   for(const [gx,gy] of both?[front,rear]:[rear])for(let k=0;k<3;k++){const q=-1.4+k*1.5,ux=-Math.sin(angle),uy=-Math.cos(angle);rod([[gx+ux*q-uy*1.5,gy+uy*q+ux*1.5,1.6],[gx+ux*q+uy*1.5,gy+uy*q-ux*1.5,1.6]],B.slice(1),{soft:B[0]})}
  },
  light(){
   const at=(l,w,a=angle)=>{const [x,y]=point(l,w,a);return [round(X+x*z),round(Y+y*z)]}
   if(!both){
    const r=round((4*p.raise+2*p.push)*1.2),x=round(X+(free[0]-3)*z),y=round(Y+(free[1]-3)*z)
    if(r){drawGlow(x,y,r+8,glow,.6);disk(x,y,r+2,glow+'55');disk(x,y,r,glow);disk(x,y,round(r*.48),ivory)}
   }
   if(t>-.135&&t<.105){
    c.save();c.globalAlpha=.85*(1-easeStep(t,.01,.105))
    for(let i=0;i<210;i++){const q=i/210,a=angle-q*Math.min(2.2,angle+1.23);line(...at(24+q*4,0,a),...at(29,0,a),q<.34?'#b4faff':'#539dea');box(...at(30,0,a),1,1,ivory)}
    c.restore()
   }
   if(t>-.24&&t<-.02){
    const [gx,gy]=at(26,8),r=round(11*Math.sin(Math.PI*(t+.24)/.22))
    disk(gx,gy,round(r*.62),'#91ebff66');disk(gx,gy,round(r*.32),'#ffffff');box(gx-r,gy,2*r+1,1,'#ffffff');box(gx,gy-r-1,1,2*r+3,'#ffffff')
   }
  }
 }
}
function drawMagic(o){
 // Grave-fire bursts out of him as he loses his temper.
 if(o.phaseTwo&&rageAge<.6){
  const f=rageAge/.6,y0=floor-o.lift-18
  if(f<.5)drawGlow(o.x,y0,34,'#ff4a5c',.9*(1-f*2))
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,d=8+44*Math.sqrt(f)+(i%2)*4,s=f<.45?3:f<.75?2:1
   const x=o.x+Math.cos(a)*d,y=y0+Math.sin(a)*d*.8
   if(y<floor)box(round(x),round(y),s,s,f<.3?'#ffe0c4':i%2?'#ff7968':'#ad315f')
  }
 }
 if(!o.hp)return
 drawCrystals(o)
 for(const s of castingSpells(o))drawSpell(o,s)
}
function drawSpell(o,s){
 const t=o.clock-s.at,x=startX
 if(t<-.72)return
 const glow=s.color
 if(s.kind==='strike')return
 if(s.kind==='wave'){
  const cx=x-round(t*134)
  for(let j=0;j<34;j++){
   const h=round(13*Math.sin(Math.PI*(j+1)/35)**.7*(1-j/45)+1.5*Math.sin(j*.51-time*16))
   const px=cx+j-8
   box(px,floor-h,1,h,'#145565')
   box(px,floor-h,1,round(h*.66),'#209f87')
   box(px,floor-h,1,2,glow)
   if(j<17)box(px,floor-h,1,1,ivory)
   if(j%5===0)box(px,floor-h-2-round(3*Math.sin(time*14+j)),1,1,glow)
  }
  for(let i=0;i<24;i++){
   const a=i*.18
   disk(cx+1-round(6*Math.sin(a)),floor-7-round(5*Math.cos(a)),i<8?2:1,glow)
  }
 }else{
  const collapse=s.kind==='collapse'
  const left=collapse?0:x-16,right=collapse?worldWidth:x+16
  for(let i=left;i<=right;i+=8){
   const phase=i*.73
   const age=t+.045-.04*Math.abs(Math.sin(phase))
   const rise=easeStep(age,0,.05)*(1-easeStep(t,s.duration,s.duration+.14))
   const h=round((s.height+2*Math.cos(phase))*rise)
   const crack=round(4*easeStep(t,-.72,-.14))
   line(i-crack,floor,i,floor+3,glow);line(i,floor+3,i+crack,floor,glow)
   if(t<0){
    box(i,floor-1-round((t+.72)*10*Math.abs(Math.cos(i*7+t*12))),1,2,glow)
   }
   for(let j=0;j<h;j++){
    const w=round(4*(1-j/h))
    const px=i+round(j*.14*Math.cos(phase)+(collapse?Math.sin(j*.45+time*21):0))
    box(px-w,floor-j-1,2*w+1,1,collapse?'#b33154':'#a88482')
    box(px-w,floor-j-1,w+1,1,glow)
    box(px-w,floor-j-1,1,1,ivory)
   }
   if(age>0){
    const f=(age*3.7+i*.13)%1
    box(i+round(5*f*Math.sin(phase)),floor-h-round(9*Math.sin(f*Math.PI)),2,2,glow)
   }
  }
 }
}

// Each bone falls from its own height, rebounds once, then rests on the pile.
function drawMageBones(x,y,t){
 const palette={I:'#bc9987'}
 for(let i=0;i<15;i++){
  const skull=i===14
  const side=i%2?1:-1
  const spread=skull?-2:side*(18-i*1.25)
  const rest=floor-(skull?12:3+Math.floor(i/4))
  const start=y+(skull?6:30-(i*7)%21)
  const v=skull?48:18+i*2
  const age=Math.max(0,t-(skull?.1:i*.006))
  const land=(v+Math.sqrt(v*v+1200*Math.max(0,rest-start)))/600
  const bounce=skull?.23:.12
  const b=Math.min(1,Math.max(0,(age-land)/bounce))
  const cy=age<land?start-v*age+300*age*age:rest-4*b*(1-b)*(skull?5:2)
  const cx=x+spread*(.32+.68*Math.min(1,age/(land+bounce)))
  if(skull){
   const s=clayStamp('lichskull',lichPart,1,()=>lichSkull(2,'',2,0))
   c.save();c.imageSmoothingEnabled=false;c.drawImage(clayPicture(s),round(cx)-s.ox,round(cy)+5-s.oy);c.restore()
   continue
  }
  const angle=side*(.48*Math.sin(i*4)+Math.max(0,land-age)*(7+i))
  const dx=round(4*Math.cos(angle)),dy=round(4*Math.sin(angle))
  const by=round(Math.min(cy,floor-3-Math.abs(dy)))
  for(const d of [-1,1])disk(cx+d*dx,by+d*dy,2,ink)
  line(cx-dx,by-dy+1,cx+dx,by+dy+1,palette.I)
  line(cx-dx,by-dy,cx+dx,by+dy,ivory)
  for(const d of [-1,1])disk(cx+d*dx,by+d*dy,1,ivory)
 }
}

// The ossuary is painted once. Only the candle flames and dust move.
const cryptCandles=[]
function buildCrypt(){
 const layer=document.createElement('canvas')
 layer.width=160;layer.height=290
 const g=layer.getContext('2d')
 g.translate(8,120)
 const dark='#090e1b',shadow='#11192a',stone='#293849',rim='#425766'
 function rect(x,y,w,h,col){
  g.fillStyle=col;g.fillRect(round(x),round(y),w,h)
 }
 function slab(x,y,w,h,col=stone,edge=rim){
  rect(x,y,w,h,dark)
  rect(x+1,y,w-2,h-2,col)
  rect(x+1,y,w-2,1,edge)
  rect(x+2,y+1,1,h-4,'#a5ebe612')
 }
 function skull(x,y,k){
  const rows=['..aaaaa..','.abbbbba.','abbbbbbaa','abbbbbbaa','aXXabaXXa','aXXabaXXa','.aaXXXaa.','..babaa..','..a.a.a..']
  const colors={X:dark,a:k===2?'#536678':'#435160',b:k===2?'#829899':'#64757b'}
  rows.forEach((row,j)=>[...row].forEach((v,i)=>{
   if(colors[v])rect(x+(i-4)*k,y+j*k,k,k,colors[v])
  }))
 }
 rect(-8,-120,160,290,dark)
 for(let j=0;j<23;j++)for(let i=-1;i<9;i++)
  slab(i*20+(j%2)*10,j*10-120,20,10,'#1b2638','#233349')
 // Receding vaults and a sunken stair behind the fighting floor.
 for(let n=0;n<3;n++){
  const r=52-n*10,cy=26+n*16
  for(let y=-r;y<110-cy;y++){
   const w=round(Math.sqrt(r*r-Math.min(y,0)**2))
   rect(72-w,cy+y,2*w+1,1,[rim,'#263649','#192737'][n])
   if(w>2)rect(74-w,cy+y,2*w-3,1,[stone,'#1c2b3c','#142132'][n])
   if(y>=8-r){
    const v=round(Math.sqrt((r-8)**2-Math.min(y,0)**2))
    rect(72-v,cy+y,2*v+1,1,dark)
   }
  }
  for(let i=-7;i<=7;i++){
   const a=(i+.5)*Math.PI/16
   for(let j=r-8;j<=r;j++)rect(72+j*Math.sin(a),cy-j*Math.cos(a),1,1,dark)
  }
  for(const side of [-1,1]){
   const x=72+side*(r-4)
   for(let y=cy;y<110;y+=12)rect(x-4,y,9,1,dark)
   slab(x-6,cy,13,5,n?shadow:stone,n?stone:rim)
  }
 }
 for(let i=0;i<6;i++)slab(49-i*3,86+i*4,47+i*6,5,'#10192a','#1e2a3a')
 // Carved skull and crossed bones over the entrance.
 g.save();g.translate(0,8)
 for(const side of [-1,1]){
  for(let j=0;j<22;j++){
   rect(72+side*j,-16+j*.5,2,2,'#536575')
   rect(72+side*j,5-j*.5,2,2,'#536575')
  }
  for(const y of [-7,-3])rect(71+side*21,y,4,4,'#76878b')
 }
 skull(71,-16,2)
 g.restore()
 for(const side of [-1,1]){
  g.save();g.translate(72,0);g.scale(side,1)
  // Burial niches filled with skulls.
  for(let y=-39;y<59;y+=19){
   rect(54,y,25,17,dark)
   for(let j=0;j<2;j++)skull(61+j*11,y+6-j,1)
   slab(52,y+15,28,4)
  }
  // Upright stone coffin with a recessed cross.
  for(let j=0;j<47;j++){
   const w=round(Math.min(11,5+j*.8,12-j*.105))
   rect(59-w,58+j,w*2+1,1,dark)
   rect(60-w,58+j,w*2-1,1,rim)
   if(j>2&&j<44)rect(62-w,58+j,w*2-5,1,'#243143')
  }
  for(let j=1;j>=0;j--){
   const col=j?'#526072':shadow
   rect(57,65+j,5,24,col);rect(52,71+j,15,5,col)
  }
  slab(46,101,28,9)
  slab(38,92,12,18)
  slab(36,90,16,4)
  for(const [x,y,h] of [[40,90,5],[44,90,10],[48,90,4],[58,101,6],[64,101,3]]){
   rect(x-1,y-h,3,h,'#b88763');rect(x-1,y-h,1,h,'#ffdd9d')
   const glow=g.createRadialGradient(x,y-h,1,x,y-h,16)
   glow.addColorStop(0,'#ff994337');glow.addColorStop(1,'#fa5f1800')
   rect(x-16,y-h-16,32,32,glow)
   cryptCandles.push([72+side*x-(side<0?1:0),y-h-1])
  }
  g.restore()
 }
 for(let j=0;j<7;j++)for(let i=-1;i<8;i++)
  slab(i*22+j%2*11,110+j*9,22,9,j?'#172233':stone,j?'#253448':'#829897')
 for(let i=0;i<5;i++){
  const x=12+i*30
  slab(x-9,126,19,17,shadow,stone)
  skull(x,129,1)
 }
 // Cold light at the bottom of the stair.
 ditherGlow(g,72,84,34,30,'#5fb0b8',.3,(x,y)=>y<108)
 paintLedge(g,{top:'#3d5060',far:'#2f404f',joint:'#22313f',lip:'#a9bfba',shade:'#080d19'},[[22,'#ff9c52',.55],[122,'#ff9c52',.55]])
 paintVignette(g)
 return layer
}
const crypt=buildCrypt()
function drawCrypt(t){
 const phase=reduced.matches?0:t
 c.save()
 c.imageSmoothingEnabled=false
 for(const [x,y] of cryptCandles){
  const tilt=round(Math.sin(phase*8+x))
  box(x,y-2,1,3,'#fff4bd')
  box(x+tilt,y-3,1,2,'#ffaf57')
  box(x-1,y-1,3,2,'#ff8248')
 }
 for(let i=0;i<24;i++){
  const age=(phase*.085+i*.39)%1
  box(12+i*37%120+4*Math.sin(age*7+i),109-age*114,1,1,'#93d4ca60')
 }
 for(const x of [22,122])drawGlow(x,90,30,'#ff8a42',.2+(reduced.matches?0:.04*Math.sin(phase*9+x)))
 c.drawImage(crypt,-8,-120)
 c.restore()
}
