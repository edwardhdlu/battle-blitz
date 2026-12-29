const mageCrystalCount=5
const spells={
 spikes:{name:'Bone Spikes',color:'#ffe39c',damage:20,height:16,duration:.09},
 wave:{name:'Necrotic Wave',color:'#68ffae',damage:10,height:12,duration:.06},
 harvest:{name:'Soul Harvest',color:'#70dcff',damage:20,height:0,duration:0},
 collapse:{name:'Grave Collapse',color:'#ff7845',damage:30,height:19,duration:.32}
}
function startMageCycle(o){
 if(!o.crystals)o.crystals=mageCrystalCount
 const phaseTwo=o.hp<=bossMaxHP/2
 const patterns=phaseTwo?
  [['spikes','harvest','wave'],['wave','wave','harvest'],['harvest','collapse']]:
  [['spikes'],['wave','wave'],['harvest'],['collapse'],['wave','wave','wave']]
 if(phaseTwo&&!o.phaseTwo)o.rotation=0
 o.phaseTwo=phaseTwo
 const sequence=patterns[o.rotation++%patterns.length]
 let at=0
 o.spells=sequence.map((kind,i)=>{
  at+=!i?1.25:kind==='collapse'?1.15:kind==='wave'&&i===1?.85:1.04
  return {kind,at,...spells[kind]}
 })
 const last=o.spells[o.spells.length-1]
 openingStart=last.at+last.duration+.18
 openingLength=phaseTwo?1.07:1.24
 cycleTime=openingStart+openingLength
 comboTimes=[];slamBeats=[];slamTime=Infinity
 o.parries=0
}
function currentSpell(o){
 return o.spells.find(s=>o.clock<s.at+s.duration+.15)
}
function mageDanger(o){
 const s=currentSpell(o)
 return !!s&&s.height>0&&s.at-o.clock<=(s.kind==='collapse'?.38:.51)&&o.clock<s.at+s.duration
}
function advanceMage(o,dt){
 const prev=o.clock
 o.clock+=dt
 if(o.clock>=cycleTime){
  o.clock-=cycleTime
  startMageCycle(o)
 }
 o.lift=round(21*easeStep(o.clock,0,.32)*(1-easeStep(o.clock,openingStart-.18,openingStart)))
 if(!o.crystals&&prev<openingStart&&o.clock>=openingStart){
  shakeAge=0;shakeStrength=2.5
  sparks(o.x,floor-2);noise(390,60,.22,.32)
 }
 const s=currentSpell(o)
 if(!s)return
 if(prev<s.at-.51&&o.clock>=s.at-.51)beep(s.height?230:620,s.height?490:320,.32,.1)
 if(s.kind==='harvest'&&prev<s.at-.24&&o.clock>=s.at-.24)beep(1740,2450,.12,.08)
 if(o.clock<s.at)return
 if(prev<s.at){
  noise(s.height?470:2400,80,.2,.32)
  if(s.height){shakeAge=0;shakeStrength=s.kind==='collapse'?3:1.3}
 }
 // A lingering hazard can catch a late landing, but only hits once.
 if(s.hit||(o.clock>s.at+s.duration&&prev>=s.at))return
 if(s.height&&floor-player.y>=s.height)return
 s.hit=true
 incoming(s.damage,s.height>0||!player.floor,false)
}
function aerialReach(u,o){
 return o.crystals>0&&o.lift>=12&&floor-u.y>=14
}
function crystalPoint(o,i){
 const angle=(i-(o.crystals-1)/2)*.49
 const bob=round(1.5*Math.sin(time*3))
 return [o.x+round(26*Math.sin(angle)),floor-o.lift-40-round(26*Math.cos(angle))+bob]
}
function mageContact(u,o){
 if(openingAt(o.clock))return u.y>=floor-24
 if(!aerialReach(u,o))return false
 const [x,y]=crystalPoint(o,o.crystals-1)
 o.crystals--
 o.shatter={x,y,start:time}
 beep(1200,2100,.13,.09)
 if(!o.crystals){
  // Resolve the current hazard, then skip any remaining casts in the chain.
  const s=currentSpell(o)
  if(s){
   o.spells=o.spells.slice(0,o.spells.indexOf(s)+1)
   openingStart=s.at+s.duration+.18
  }
  openingLength=2.35
  cycleTime=openingStart+openingLength
  ringSteel(true)
 }
 return true
}
function mageHint(o){
 const s=currentSpell(o)
 if(!o.crystals&&openingAt(o.clock))return 'Staggered  ·  Attack now'
 if(!s)return 'Mage grounded  ·  Attack now'
 if(s.kind==='harvest')return 'Soul Harvest  ·  Block on glint'
 if(!o.crystals)return 'Crystals broken  ·  Dodge this spell'
 if(aerialReach(player,o))return 'Air strike  ·  Break a crystal'
 if(s.kind==='collapse')return 'Grave Collapse  ·  Jump on red'
 return s.name+'  ·  Jump and slash'
}
function drawCrystals(o){
 const lit=aerialReach(player,o)
 for(let i=0;i<o.crystals;i++){
  const [x,cy]=crystalPoint(o,i)
  disk(x,cy,lit?7:5,lit?'#d490ff77':'#942bff44')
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
 const p={sweep:0,wind:0,raise:0,thrust:0,push:0,harvest:-2}
 for(const s of o.spells){
  const t=o.clock-s.at
  if(t<-.75||t>.52)continue
  const release=1-easeStep(t,.07,.47)
  if(s.kind==='harvest'){
   p.harvest=t
   p.wind=easeStep(t,-.66,-.23)*release
   p.sweep=easeStep(t,-.135,.009)*release
  }else{
   const power=s.kind==='collapse'?1.4:1
   const cast=easeStep(t,-.67,-.26)*(1-easeStep(t,-.18,.02))
   p.raise+=cast*power
   p.thrust+=easeStep(t,-.18,.02)*release*power
   if(s.kind==='wave')p.push=easeStep(t,-.49,-.30)*(1-easeStep(t,-.18,.16))
  }
 }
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
function drawMage(o){
 const p=magePose(o),s=currentSpell(o)
 const color=s&&s.at-o.clock<.72?s.color:'#68ffe4'
 const pal={...colors,F:color,I:'#bfa399',N:'#302053',V:o.phaseTwo?'#ad315f':'#6634aa',P:o.phaseTwo?'#ff7968':'#c086ff'}
 const x=o.x+round(4*p.wind-10*p.sweep+2*p.raise-3*p.thrust+impact*12)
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
 for(let i=0;i<2;i++){
  const a=time*2+i*Math.PI,bx=x+17+round(5*Math.sin(a)),by=y+16+round(9*Math.cos(a)-p.raise*6)
  for(const d of [-1,1])for(let j=0;j<5;j++){
   const px=bx+j*d,py=by-round(j*.45)
   box(px,py,1,6,ink);box(px,py+1,1,4,ivory);box(px,py+5,1,1,color)
   if(j>1)box(px,py+2,1,1,pal.V)
  }
 }
 drawScythe(x,y,p,pal)
 c.restore()
}
function drawScythe(x,y,p,pal){
 const t=p.harvest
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
 if(p.harvest>-.75)mageArm(x-6,y+17,...front,pal)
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
 for(const [gx,gy] of p.harvest>-.75?[front,rear]:[rear]){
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
 if(o.hp)drawCrystals(o)
 const s=currentSpell(o)
 if(!s||!o.hp)return
 const t=o.clock-s.at,x=startX
 if(t<-.72)return
 const glow=s.color
 if(s.kind==='harvest')return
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
