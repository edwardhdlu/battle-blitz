const mageCrystalCount=5,mageStun=2.35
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
 return [o.x+round(26*Math.sin(angle)),floor-o.lift-40-round(26*Math.cos(angle))+bob]
}
// Broken by an aerial slash or by a perfect parry in mid-air.
function breakCrystal(o){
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
function mageHint(o){
 const s=currentAttack(o)
 if(!o.crystals&&openingAt(o.clock))return 'Staggered  ·  Attack now'
 if(!s)return o.crystals?'Break the crystals to bring him down':'He is falling  ·  Get ready'
 const strike=o.attacks.find(a=>!a.height&&a.at>o.clock),gap=strike?strike.at-o.clock:9
 if(s===strike||(strike&&gap<.3))return player.floor?'Scythe strike  ·  Block on the glint':(o.crystals?'Parry in mid-air to break a crystal':'Block the scythe in mid-air')
 if(strike&&strike.at-s.at<.45)return 'Jump, then block the scythe in the air'
 if(!o.crystals)return 'Crystals broken  ·  Dodge this spell'
 if(aerialReach(player,o))return 'Air strike  ·  Break a crystal'
 if(s.kind==='spikes'&&castingSpells(o).some(n=>n.kind==='wave'))return 'Spikes and wave  ·  One jump clears both'
 if(s.kind==='collapse')return 'Grave Collapse  ·  Jump on red'
 return s.name+'  ·  Jump and slash'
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
   const x=o.x+10*Math.cos(a),y=floor-42+3*Math.sin(a)
   box(x-2,y,5,1,gold);box(x,y-2,1,5,ivory)
  }
 }
}
const lichHood=[
 '.............XXXXXX',
 '..........XXXPPVVX.',
 '........XXPPVVVNX..',
 '......XXPPVVVVNNX..',
 '....XXPPVVNNNVVNX..',
 '...XPVVNNNNNNVVVNX.',
 '..XPVNXXXXXXXNNVNX.',
 '.XPVXXWWWWWIIXNVVX.',
 '.XVNXWWWWWWWWIXNVX.',
 'XVNXXWWWWWWWIIXNVX.',
 'XVNXXXXWWXXXXIXNVX.',
 'XNNXFFXWIXFFXIXNVX.',
 '.XNXIIWXXWIIIXNNVX.',
 '..XNXWWIIWWIXNNVNX.',
 '...XNXWIWIWIXNVNX..',
 '....XXXIIIIXXNXX...'
]
const lichMantle=[
 '..XX...........XX..',
 '.XPVXX.......XXVPX.',
 '.XVVPVXXXXXXXVPVVX.',
 'XNVVVYYNNNNNYYVVVNX',
 'XNVNNNOYYOYYONNNVNX',
 'XXNNVNNXYFYXNNVNNXX',
 '..XNVVNNXYXNNVVNX..',
 '...XNVVNNYNNVVNX...',
 '...XNNVVNYNVVNNX...',
 '....XNNVVYVVNNX....',
 '....XOOYYYYYOOX....',
 '....XNNNOYONNNX....',
 '...XNVNOYYYONVNX...',
 '...XNVNYNNNYNVNX...',
 '..XNVVYNNVNNYVVNX..',
 '..XNVYNNVVVNNYVNX..',
 '.XNVYNNVVNVVNNYVNX.',
 '.XNYNNVVNNNVVNNYNX.',
 'XNVNNVVNNNNNVVNNVNX',
 'XVVNNVNNNXNNNVNNVVX',
 'XVNNVNNXX.XXNNVNNVX',
 'XNNXNNX.....XNNXNNX',
 'XNX.XNX.....XNX.XNX',
 'XX..XX.......XX..XX'
]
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
function mageArm(x,y,hx,hy,pal){
 const mx=round((x+hx)/2)+2,my=round((y+hy)/2)+4
 for(let i=0;i<=8;i++){
  disk(x+(mx-x)*i/8,y+(my-y)*i/8,3,ink)
  disk(x+(mx-x)*i/8,y+(my-y)*i/8,2,pal.V)
 }
 line(mx,my,hx,hy,ivory);line(mx,my+1,hx,hy+1,pal.I)
 disk(mx,my,2,gold);disk(mx,my,1,pal.N)
}
const spellbook=[
 '..XXXXXX...XXXXXX..',
 '.XPPPPPPXXXPPPPPPX.',
 'XXPPPPPPPIPPPPPPPXX',
 'XBPHHHHPPIPPHHHHPBX',
 'XBPPPPPPPIPPPPPPPBX',
 'XBPHHHPPPIPPHHHHPBX',
 'XBPPPPPPPIPPPPPPPBX',
 'XBPHHHHPPIPPHHHPPBX',
 'XBPPPPPPPIPPPPPPPBX',
 'XYIIIIIPPIPPIIIIIYX',
 'XBBBBBBIIRIIBBBBBBX',
 '.XXXXXXBBRBBXXXXXX.',
 '.......XXRXX.......',
 '.........R.........'
]
const bookRunes={
 spikes:['..R..','.RRR.','R.R.R','..R..','..R..'],
 wave:['...RR','..R..','.R.R.','..R..','RR...'],
 collapse:['..R..','R.R.R','.RRR.','..R..','.R.R.']
}
// With two spells in the air, each page carries its own rune in cast order.
function drawSpellbook(x,y,casting){
 sprite(x,y,spellbook,{...colors,I:'#d9a875',P:'#fff1c8',B:'#7e3c36'})
 if(!casting.length)return
 ;[2,10].forEach((offset,i)=>{
  const spell=casting[Math.min(i,casting.length-1)],color=spell.color
  box(x+offset,y+2,7,7,ink)
  box(x+offset,y+2,7,7,color+'38')
  sprite(x+offset+1,y+3,bookRunes[spell.kind],{R:color})
 })
 mageAura={x:x+9,y:y+5,color:casting[0].color}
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
function drawMage(o){
 mageAura=null
 const p=magePose(o),casting=castingSpells(o)
 const color=casting.length?casting[0].color:'#68ffe4'
 const pal={...colors,F:color,I:'#bfa399',N:'#302053',V:o.phaseTwo?'#ad315f':'#6634aa',P:o.phaseTwo?'#ff7968':'#c086ff'}
 const x=o.x+round(4*p.wind-15*p.sweep+2*p.raise-3*p.thrust+impact*12)
 const y=floor-39-o.lift+round(Math.sin(time*3)*1.4-3*p.wind+9*p.sweep-3*p.raise+3*p.thrust)
 if(!o.hp&&deathAge>=.09)return drawMageBones(x,y,deathAge-.09)
 c.save()
 // Trailing folds and split hem.
 lichMantle.forEach((row,i)=>{
  const f=i/23
  const drift=f*f*(2+Math.sin(time*5-i*.33)*2+9*p.sweep+4*p.push)
  sprite(x-9+drift,y+14+i,[row],pal)
 })
 sprite(x-10+round(p.wind-2*p.sweep),y+round(p.thrust-p.raise),lichHood,pal)
 const bob=reduced.matches?0:round(2*Math.sin(time*3))
 drawSpellbook(x+13,y+18+bob,casting)
 drawScythe(x,y,p,pal)
 c.restore()
}
function drawScythe(x,y,p,pal){
 const t=p.strike
 // Bare steel for a strike. Only spells colour the blade.
 if(t>-.75)pal={...pal,F:'#c9f4ff'}
 const angle=-.64-.59*p.wind+3.26*p.sweep+.22*p.raise-.22*p.thrust
 const hx=x+round(2+3*p.wind-9*p.sweep+4*p.raise)
 // Keep the cutting edge clear as the mage descends during recovery.
 const reach=Math.max(0,-26*Math.cos(angle),24*Math.sin(angle)-15*Math.cos(angle))
 const hy=Math.min(y+round(22-3*p.wind+2*p.sweep),floor-3-Math.ceil(reach))
 function point(l,w,a=angle){
  return [round(hx-Math.sin(a)*l-Math.cos(a)*w),round(hy-Math.cos(a)*l+Math.sin(a)*w)]
 }
 const front=point(-6,0),rear=point(6,0)
 mageArm(x+6,y+17,...rear,pal)
 if(p.strike>-.75)mageArm(x-6,y+17,...front,pal)
 else{
  const cx=x-12-round(7*p.push),cy=y+19+round(6*p.thrust-9*p.raise)
  mageArm(x-6,y+17,cx,cy,pal)
  disk(cx,cy,2,ivory)
  const r=round(4*p.raise+2*p.push)
  if(r){
   disk(cx-3,cy-3,r+2,pal.F+'55')
   disk(cx-3,cy-3,r,pal.F);disk(cx-3,cy-3,round(r*.48),ivory)
  }
 }
 if(t>-.135&&t<.105){
  c.save()
  c.globalAlpha=.85*(1-easeStep(t,.01,.105))
  for(let i=0;i<168;i++){
   const q=i/168,a=angle-q*Math.min(2.2,angle+1.23)
   line(...point(24+q*4,0,a),...point(29,0,a),q<.34?'#b4faff':'#539dea')
   box(...point(30,0,a),1,1,ivory)
  }
  c.restore()
 }
 for(let j=-1;j<=1;j++)line(...point(-17,j),...point(27,j),j===0?'#b58a60':ink)
 for(const l of [-16,20,23])disk(...point(l,0),1,gold)
 for(let layer=0;layer<3;layer++){
  for(let j=0;j<=24;j+=.25){
   const l=26+j*.32-j*j*.032
   const width=round(6*(1-j/24))
   if(layer===0)line(...point(l+1,j),...point(l-width-1,j),ink)
   else if(layer===1)line(...point(l,j),...point(l-width,j),'#8597c4')
   else{
    box(...point(l-width,j),1,1,pal.F)
    box(...point(l,j),1,1,ivory)
   }
  }
 }
 disk(...point(25,0),3,pal.V);disk(...point(25,0),1,pal.F)
 for(const [gx,gy] of p.strike>-.75?[front,rear]:[rear]){
  box(gx-2,gy-1,5,3,ivory);box(gx-2,gy,4,1,pal.I)
 }
 if(t>-.24&&t<-.02){
  const [gx,gy]=point(26,8)
  const r=round(10*Math.sin(Math.PI*(t+.24)/.22))
  disk(gx,gy,round(r*.62),'#91ebff66')
  disk(gx,gy,round(r*.32),'#ffffff')
  box(gx-r,gy,2*r+1,1,'#ffffff')
  box(gx,gy-r-1,1,2*r+3,'#ffffff')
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

const fallenSkull=[
 '..XXXXXX..',
 '.XWWWWWWX.',
 'XWWWWWWIIX',
 'XWWWIIIWIX',
 'XXXXWWXXXX',
 'XXXIWWIXXX',
 '.XIIXXIIX.',
 '..XWIWIX..',
 '..XXXXXX..'
]
// Each bone falls from its own height, rebounds once, then rests on the pile.
function drawMageBones(x,y,t){
 const palette={X:ink,W:ivory,I:'#bc9987'}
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
   sprite(cx-5,cy,fallenSkull,palette)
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
