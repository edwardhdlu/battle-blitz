// Level 2. Positions are relative to the knight so the same attacks work
// from either side of the arena after a backstab.
const assassinGap=28,ambushStrike=.60
const dashOut=[-.58,-.41],dashReturn=[.105,.30]
// The first five knives share a fixed duration across all rhythms.
const volleyRhythms=[
 [.78,1.11,1.44,1.93,2.26],
 [.78,1.27,1.60,1.93,2.26],
 [.78,1.11,1.60,1.93,2.26],
 [.78,1.11,1.44,1.77,2.26]
]
const assassinPatterns={
 flurry:{beats:[.50,.77,1.04],delay:.12,window:.78},
 ambush:{beats:[ambushStrike],delay:dashReturn[1],window:.9},
 volley:{delay:.4,window:.83}
}
const knifeFlight=.32,leapDistance=36,hoverHeight=22
function volleyHeight(t){
 const rise=easeStep(t,0,.34),land=easeStep(t,openingStart-.38,openingStart)
 const bob=reduced.matches?0:1.5*Math.sin((t-.34)*7)
 return round((hoverHeight+bob)*rise*(1-land))
}
function scheduleAssassin(){
 const a=enemy
 if(!a.deck.length){
  a.deck=Object.keys(assassinPatterns)
  for(let i=a.deck.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   const pick=a.deck[i]
   a.deck[i]=a.deck[j]
   a.deck[j]=pick
  }
  // Keep all three attacks in the shuffle, but never open with a backstab.
  const excluded=a.attack??'ambush'
  if(a.deck[0]===excluded)a.deck.reverse()
 }
 a.attack=a.deck.shift()
 a.origin=Math.sign(a.x-player.x)
 a.parries=0
 const pattern=assassinPatterns[a.attack]
 if(a.attack==='volley'){
  const options=volleyRhythms.filter(beats=>beats!==a.lastVolley)
  a.lastVolley=options[Math.floor(Math.random()*options.length)]
  // Lock the count when the volley begins, without changing the base pattern.
  comboTimes=a.lastVolley.slice()
  if(a.hp<=bossMaxHP*.66)comboTimes.push(2.59)
  if(a.hp<=bossMaxHP*.33)comboTimes.push(2.92)
 }else comboTimes=pattern.beats
 openingStart=comboTimes[comboTimes.length-1]+pattern.delay
 openingLength=pattern.window
 cycleTime=openingStart+openingLength
}
function easeStep(t,start,end){
 const p=Math.max(0,Math.min(1,(t-start)/(end-start)))
 return p*p*(3-2*p)
}
function stabExtension(dt){
 return easeStep(dt,-.075,0)*(1-easeStep(dt,.04,.125))
}
function dashOffset(dt){
 const out=easeStep(dt,...dashOut),back=easeStep(dt,...dashReturn)
 return assassinGap*(1-2*out+2*back)+12*stabExtension(dt)
}
function advanceAssassin(dt){
 const a=enemy,prev=a.clock
 a.clock+=dt
 if(a.clock>=cycleTime){
  a.clock-=cycleTime
  scheduleAssassin()
 }
 const t=a.clock,behind=a.attack==='ambush',throwing=a.attack==='volley'
 const crossed=at=>prev<at&&t>=at
 let offset=assassinGap
 a.lift=0
 if(behind){
  const dt=t-ambushStrike
  offset=dashOffset(dt)
  if(crossed(ambushStrike-.1))noise(4300,720,.11,.26)
  if(crossed(ambushStrike+dashOut[0])||crossed(ambushStrike+dashReturn[0]))noise(2700,160,.22,.22)
  if(crossed(ambushStrike+dashOut[1]))beep(190,540,.2,.16)
 }else if(throwing){
  const leap=easeStep(t,0,.38)-easeStep(t,openingStart-.38,openingStart)
  offset+=leapDistance*leap
  a.lift=volleyHeight(t)
 }else{
  for(const beat of comboTimes)offset-=7*(easeStep(t,beat-.11,beat)-easeStep(t,beat+.02,beat+.14))
 }
 a.x=player.x+a.origin*offset
 a.dir=behind&&t>=ambushStrike+dashOut[1]&&t<openingStart?a.origin:-a.origin
 player.dir=a.origin
 for(const beat of comboTimes){
  if(!behind&&crossed(beat-(throwing?knifeFlight:.19)))noise(throwing?4400:2300,550,.12,.23)
  if(crossed(beat)&&player.y>floor-16)incoming(behind?40:10,behind)
 }
}
function assassinHint(){
 if(openingAt(enemy.clock))return player.charges?'Sword ×'+player.charges+'  ·  +10 damage per hit':'Guard down  ·  Strike now'
 if(enemy.attack==='ambush'&&enemy.clock>=ambushStrike)return 'Wait for her return'
 if(enemy.attack==='ambush')return enemy.clock<ambushStrike+dashOut[1]?'She’s moving behind you':'Jump the backstab'
 return enemy.attack==='volley'?'Knife volley  ·  Block or parry':'Twin daggers  ·  Block or parry'
}

const elfColors={X:ink,V:'#34224f',P:'#644197',L:'#a573dd',H:'#d7b7ff',
 T:'#39c8b3',A:'#adffdf',S:'#ad646f',F:'#ffc294',B:'#5b6997',W:ivory,Y:gold}
const hood=[
 'XXXXXXX.............',
 '.XVVPLLXXX..........',
 '..XVVPPPLLXXX.......',
 '...XVVPPPPPLLXX.....',
 '....XVVPPPPPLHLXX...',
 '....XVVPPLLHLLLPLX..',
 '....XVVPPLXVVXXXLXX.',
 '...XVVVPLXVVXXXXXXPX',
 '...XVVVPLXXAAXXAXXX.',
 '...XVVVVPXFSFFSFX...',
 '..XVVVVVVXTTTTTTXX..',
 '..XVVXVVVVXVVTTXX...',
 '.XXX..XXXXXXXXX.....'
]
const tornHood=[
 '....................',
 '.......XXX..........',
 '....X..XLLXXX.......',
 '....XXPPPPPLLXX.....',
 ...hood.slice(4)
]
function cloakDamage(a){
 return Math.min(3,Math.floor(4*(1-a.hp/bossMaxHP)))
}
const cuirass=[
 '..XXXXXXXXX..',
 '.XPTTTTTTTPX.',
 'XVVPPVYYVPPVX',
 'XVXVVVYVVPXVX',
 '.XXBBVVVBLXX.',
 '..XVVBBBLPX..',
 '...XVPVVPX...',
 '..XXYYYYYXX..',
 '..XVVVYWVPX..',
 '.XVVPPVLVVPX.',
 'XVVPPVXVVVVPX',
 'XXXXX..XXXXXX'
]
function dagger(x,y,angle,length=10){
 const dx=Math.cos(angle),dy=Math.sin(angle)
 const shaft=(a,b,n,col)=>line(x+a*dx-n*dy,y+a*dy+n*dx,x+b*dx-n*dy,y+b*dy+n*dx,col)
 shaft(-3,1,0,ink)
 shaft(1,length,0,ivory);shaft(2,length-2,1,'#71d7da')
 shaft(2,5,2,'#456c94')
 line(x+dx-2*dy,y+dy+2*dx,x+dx+2*dy,y+dy-2*dx,gold)
 box(x-1,y-1,3,3,ink);box(x,y,1,1,elfColors.P)
}
function drawKnives(a){
 if(a.attack!=='volley'||finished())return
 for(const beat of comboTimes){
  const p=1-(beat-a.clock)/knifeFlight
  if(p<0||p>=1)continue
  // Start at the extended wrist and arrive tip-first at the impact beat.
  const distance=assassinGap+leapDistance-11
  const drop=volleyHeight(beat-knifeFlight)
  const x=player.x+a.origin*(distance-(distance-7)*p),y=floor-10-drop*(1-p)
  const angle=Math.atan2(drop,-a.origin*(distance-7))
  line(x,y,x-9*Math.cos(angle),y-9*Math.sin(angle),'#805fc2')
  dagger(x,y,angle,7)
 }
}
function drawAssassin(a){
 const t=a.clock,live=!!a.hp
 const wear=cloakDamage(a)
 const dash=a.attack==='ambush',volley=a.attack==='volley'
 const open=openingAt(t)
 const sinceStab=t-ambushStrike
 const rushing=dash&&[dashOut,dashReturn].some(([lo,hi])=>sinceStab>=lo&&sinceStab<hi)
 const stunned=open&&a.parries===comboTimes.length
 const hurt=hitRecoil(impact)
 const stab=dash?stabExtension(sinceStab):0
 const drawBack=dash?easeStep(sinceStab,-.36,-.1)*(1-easeStep(sinceStab,-.075,0)):0
 const motion=Math.min(1,a.lift/hoverHeight)
 // Load the hips first, then drive the shoulders through each cut.
 let load=0,drive=0,turn=0
 if((volley||a.attack==='flurry')&&!open){
  comboTimes.forEach((beat,i)=>{
   const d=t-beat+(volley?knifeFlight:0)
   const wind=easeStep(d,-.21,-.11)*(1-easeStep(d,-.11,-.02))
   const push=easeStep(d,-.09,0)*(1-easeStep(d,.02,.15))
   load+=wind;drive+=push;turn+=(i%2?-1:1)*(push-wind*.7)
  })
 }
 const sway=reduced.matches?0:Math.sin(time*3.8)
 const settle=open?easeStep(t,openingStart,openingStart+.09)*(1-easeStep(t,cycleTime-.16,cycleTime)):0
 const dip=rushing?6:dash&&!open?3+2*stab:load*2+drive+(stunned?5:2)*settle
 const shoulder=-19+round(dip+sway)
 const lean=round(1+(rushing?6:0)+5*stab-2*drawBack+3*drive-2*load+settle*2+sway*.7)
 const hips=round(lean*.45-turn)
 const headX=lean+round(drive+stab+settle)
 c.save()
 c.translate(round(a.x-a.dir*4*hurt),floor-a.lift)
 c.scale(a.dir,1)
 // Split cloak, with the hem streaming behind the dash.
 for(let y=shoulder;y<-1;y++){
  const f=(y-shoulder)/(-shoulder)
  let hem=round(lean*(1-f)-5-f*(rushing?25:9+motion*3+4*drive+3*stab)+Math.sin(y*.45+time*5)*f*2)
  // Cut irregular notches into the moving silhouette, not the background.
  if(wear){
   const notch=Math.max(0,5-Math.abs(y+5)*2)
   hem+=notch
   if(wear>=2)hem+=Math.max(0,4-Math.abs(y+10)*2)
   if(wear===3&&y>-5)hem+=6
   hem=Math.min(-3,hem)
  }
  box(hem,y,3-hem,1,ink)
  box(hem+1,y,2-hem,1,elfColors.V)
  box(hem+2,y,2,1,elfColors.P)
  if(y<-4&&hem<-5)box(hem+5,y,1,1,elfColors.P)
  if(wear>=2&&y>=-9&&y<=-7)box(hem+1,y,1,1,elfColors.L)
 }
 for(const side of [-1,1]){
  const stride=rushing?1:drive+stab
  const foot=round(side*(6+stride*3)+motion*(side>0?-2:-3)+hips*.4)
  const knee=round(side*4+3+hips+dip*.4+motion*3)
  const toe=-2-round(motion*(side>0?6:2)+(side<0?stride*3:load*2))
  for(const [r,col] of [[2,ink],[1,elfColors.B]]){
   for(let i=-r;i<=r;i++){
    line(hips+i,shoulder+8,knee+i,toe-5,col)
    line(knee+i,toe-5,foot+i,toe,col)
   }
  }
  box(knee-2,toe-6,4,3,elfColors.V)
  box(knee-1,toe-6,3,1,elfColors.L)
  box(foot-2,toe,7,2,ink);box(foot-1,toe-1,4,1,elfColors.P)
 }
 for(let j=0;j<cuirass.length;j++){
  const x=lean+(hips-lean)*j/(cuirass.length-1)
  sprite(round(x)-7,shoulder-2+j,[cuirass[j]],elfColors)
 }
 if(wear){
  const x=round((hips+lean)/2)
  for(let j=0;j<Math.min(2,wear);j++){
   line(x-4+j*3,shoulder+5,x+j*3,shoulder+1,ink)
   line(x-4+j*3,shoulder+4,x-1+j*3,shoulder+1,elfColors.H)
  }
 }
 // Long pointed ear through the hood and a trailing turquoise scarf.
 for(let i=0;i<8;i++){
  const x=headX-5-i,y=shoulder-6-round(i*.65)
  box(x,y,1,5-Math.floor(i/2),ink)
  if(i<7)box(x,y+1,1,3-Math.floor(i/3),elfColors.F)
 }
 sprite(headX-11,shoulder-13,wear===3?tornHood:hood,elfColors)
 if(wear>=2){
  line(headX-5,shoulder-6,headX-1,shoulder-10,ink)
  line(headX-4,shoulder-6,headX-1,shoulder-9,elfColors.H)
  if(wear===3)line(headX-3,shoulder-5,headX,shoulder-8,elfColors.L)
 }
 for(let i=0;i<(rushing?26:14);i++){
  const y=shoulder-1+Math.sin(time*6-i*.34)*i*.20-(drive+stab+rushing)*i*.17
  box(lean-3-i,y,1,i<10?2:1,elfColors.T)
 }
 for(const hand of [-1,1]){
  let blade=1
  let x=hand*7+lean+turn*2,y=shoulder+5+hand*sway,angle=(hand>0?-.95:-2.45)+sway*.17
  if(open){y+=4;angle=hand>0?.8:2.3}
  if(dash&&!open){
   if(hand===1){
    // Level the blade at the waist, pull it back, then drive straight through.
    const aim=easeStep(sinceStab,-.4,-.21)*(1-easeStep(sinceStab,.07,.17))
    x+=(-10*drawBack+5*stab)
    y+=(-9-y)*aim
    angle*=1-aim
    if(stab>.25){
     line(x-8,-9,x+9,-9,ivory)
     line(x-5,-8,x+4,-8,elfColors.L)
    }
   }else{
    x-=7*stab
    angle-=.55*stab
   }
  }else if(a.attack&&!open)for(let i=0;i<comboTimes.length;i++){
   if(hand!==(i%2===0?1:-1))continue
   const dt=t-comboTimes[i]+(volley?knifeFlight:0)
   if(volley&&dt>=0&&dt<.4){
    // Follow through empty-handed, reach to the belt, then draw fresh steel.
    const reach=easeStep(dt,.035,.2),draw=easeStep(dt,.2,.4)
    const belt=lean+hand*3
    x=11+(belt-11)*reach+(x-belt)*draw
    y=-10+(shoulder+8+10)*reach-3*draw
    angle=1.45+(angle-1.45)*draw
    blade=easeStep(dt,.2,.35)
    break
   }
   if(dt<-.23||dt>.15)continue
   const wind=easeStep(dt,-.23,-.1)*(1-easeStep(dt,-.1,0))
   const thrust=easeStep(dt,-.1,0)*(1-easeStep(dt,.03,.15))
   x+=(-6*wind)+(11-x)*thrust
   y+=-8*wind+(-10-y)*thrust
   angle+=(-1.9-angle)*wind+((volley?.45:.02)-angle)*thrust
   if(dt<-.09&&wind>.58)disk(x,y-6,1,ivory)
   if(!volley&&dt>-.06&&dt<.10){
    for(let j=0;j<19;j++){
     const k=j/18
     box(1+j,-10+hand*(k-.5)*11,1,j<13?2:1,j<9?elfColors.L:ivory)
    }
   }
  }
  const elbowX=round((lean+x)/2-hand*(2-drive))
  const elbowY=round((shoulder+y)/2+3-2*stab)
  for(const n of [-1,0,1]){
   line(lean,shoulder+n,elbowX,elbowY+n,n?ink:elfColors.P)
   line(elbowX,elbowY+n,x,y+n,n?ink:elfColors.P)
  }
  if(blade>0)dagger(x,y,angle,round(4+6*blade))
  else{box(x-1,y-1,3,3,ink);box(x,y,2,1,elfColors.F)}
  if(live&&a.attack==='flurry'&&hand===1){
   const pulse=1-Math.abs(t-.11)/.11
   if(pulse>0){
    const sx=x+10*Math.cos(angle),sy=y+10*Math.sin(angle)
    const r=round((reduced.matches?3:9)*pulse)
    box(sx-r,sy,2*r+1,1,sky);box(sx,sy-r,1,2*r+1,sky)
    disk(sx,sy,round(r*.38),ivory)
   }
  }
 }
 if(stunned)for(let i=0;i<3;i++){
  const angle=time*7+i*2.094
  const x=lean+round(7*Math.cos(angle)),y=shoulder-16+round(2*Math.sin(angle))
  box(x-1,y,3,1,gold);box(x,y-1,1,3,ivory)
 }
 c.restore()
}

// On death she comes apart into shadow. Clumps peel away from the feet and
// cloak upward, drift behind her as smoke, and her eyes go out last.
const dissolveStart=.09
let shadowRemains=null
function captureShadowRemains(a){
 drawAssassin(a)
 const {e,f}=c.getTransform(),layer=document.createElement('canvas')
 layer.width=worldWidth;layer.height=floor+4
 const g=layer.getContext('2d')
 g.imageSmoothingEnabled=false
 g.drawImage(scene,-e/arenaScale,-f/arenaScale,worldWidth,viewHeight)
 c.save();c.resetTransform();c.clearRect(0,0,scene.width,scene.height);c.restore()
 const data=g.getImageData(0,0,layer.width,layer.height).data,pixels=[]
 let top=floor
 for(let y=0;y<layer.height;y++)for(let x=0;x<layer.width;x++){
  const i=(y*layer.width+x)*4
  if(data[i+3]<128)continue
  top=Math.min(top,y)
  pixels.push({x,y,rgb:[data[i],data[i+1],data[i+2]]})
 }
 for(const p of pixels){
  // Neighbours share a clump, so wisps come away rather than single specks.
  const hash=n=>{const v=Math.sin((p.x>>1)*12.99+(p.y>>1)*78.23+n*37.7)*43758.5;return v-Math.floor(v)}
  const height=(floor-p.y)/Math.max(1,floor-top)
  const behind=Math.max(0,Math.min(1,.5-a.dir*(p.x-a.x)/28))
  const [r,green,b]=p.rgb
  p.eye=height>.6&&green>240&&b>200&&r<200
  p.start=p.eye?.62:.30*height+.16*(1-behind)+.12*hash(1)
  p.life=p.eye?.12:.26+.2*hash(2)
  p.drift=-a.dir*(6+22*hash(3));p.rise=14+34*hash(4);p.curl=hash(5)*6.3
  p.smoke=(p.x+p.y)%3===0
  p.tint=hash(6)<.22?[173,119,239]:hash(6)<.6?[96,56,150]:[58,32,96]
 }
 return pixels
}
function drawShadowDeath(a){
 shadowRemains??=captureShadowRemains(a)
 const t=deathAge-dissolveStart
 const mix=(from,to,f)=>`rgb(${from.map((v,i)=>round(v+(to[i]-v)*f)).join()})`
 c.save()
 // Smoke first, so what is left of her stays crisp in front of it.
 for(const p of shadowRemains){
  const age=t-p.start
  if(age<0||age>=p.life||reduced.matches)continue
  const f=age/p.life
  if(!p.smoke&&f>.45)continue
  const x=p.x+p.drift*age*(1+f)+2.5*f*Math.sin(p.curl+f*5)
  const y=Math.min(floor,p.y-p.rise*age*(1+f))
  c.globalAlpha=1-f*f
  const colour=mix(p.tint,[24,12,44],f)
  const size=p.smoke?round(1+3*Math.sin(Math.PI*Math.min(1,f+.15))):1
  if(size>2)disk(round(x),round(y),size-2,colour)
  else box(x,y,size,size,colour)
 }
 c.globalAlpha=1
 const dusk=Math.min(1,t/.3)
 for(const p of shadowRemains)if(t<p.start)
  box(p.x,p.y,1,1,p.eye?'#adffdf':mix(p.rgb,p.start-t<.05?[142,88,214]:[34,18,58],p.start-t<.05?.9:dusk*.78))
 c.restore()
}

// A flooded lower vault. Cache the masonry and draw only water and motes per frame.
function buildCistern(){
 const layer=document.createElement('canvas')
 layer.width=160;layer.height=270
 const g=layer.getContext('2d')
 g.translate(8,100)
 function rect(x,y,w,h,col){
  g.fillStyle=col;g.fillRect(round(x),round(y),w,h)
 }
 function arch(x,top,r,color){
  for(let y=0;y<r;y++){
   const half=round(Math.sqrt(r*r-(r-y)*(r-y)))
   rect(x-half,top+y,half*2+1,1,color)
  }
  rect(x-r,top+r,r*2+1,110-top-r,color)
 }
 rect(-8,-100,160,270,'#101624')
 for(let j=-12;j<12;j++)for(let i=-1;i<10;i++){
  const x=i*18+(j%2)*9
  rect(x,j*9,17,8,(i+j)%3?'#1c2c3b':'#213543')
  rect(x+1,j*9,15,1,'#2c4150')
 }
 for(const x of [14,72,130]){
  const r=x===72?34:23,top=x===72?8:25
  arch(x,top-4,r+4,'#0c1323')
  arch(x,top-2,r+2,'#435967')
  arch(x,top,r,'#273849')
  arch(x,top+5,r-5,'#0a1222')
  arch(x,top+9,r-8,'#15293b')
  arch(x,top+14,r-11,'#101a2c')
 }
 // Narrow moonlit drain grates in the back wall.
 for(const x of [14,72,130]){
  const y=x===72?26:46
  arch(x,y,8,'#243f55')
  for(let j=0;j<35;j++)rect(x-6,y+j+5,13,1,j<10?'#457081':'#29475d')
  for(let i=-5;i<=5;i+=5)rect(x+i,y+2,2,50,'#0c1729')
  rect(x-8,y+15,17,2,'#101d30')
 }
 for(let j=0;j<36;j++)rect(-8,65+j,160,1,'rgba(10,19,34,'+(j/40)+')')
 for(const x of [36,108]){
  rect(x-8,39,17,65,ink)
  for(let j=0;j<7;j++){
   rect(x-6,39+j*9,13,8,'#253447')
   rect(x-5,39+j*9,3,8,'#354b59')
   rect(x+3,39+j*9,3,8,'#192637')
  }
  for(const y of [36,42,93]){
   rect(x-10,y,21,5,ink);rect(x-9,y,19,3,'#364d5d')
   rect(x-8,y,17,1,'#58727a')
  }
 }
 for(const x of [21,123]){
  for(let y=-45;y<52;y+=5){
   rect(x-1,y,3,4,'#080e19');rect(x,y,1,3,'#4a5b62')
  }
  const glow=g.createRadialGradient(x,57,0,x,57,23)
  glow.addColorStop(0,'#6bfadd99');glow.addColorStop(1,'#31ead000')
  rect(x-23,34,46,46,glow)
  for(let i=-9;i<=9;i++){
   const w=round((9-Math.abs(i))*.65)
   rect(x-w,57+i,w*2+1,1,'#111827')
   if(w>1)rect(x-w+1,57+i,2*w-1,1,w>3?'#afffe3':'#2bbfae')
  }
  rect(x,52,1,11,'#3c7779')
  rect(x-5,62,11,2,'#916e48')
 }
 rect(-8,98,160,12,'#17384a')
 for(let i=0;i<3;i++){
  for(let j=-1;j<9;j++){
   const x=j*21+(i%2)*10,y=111+9*i
   rect(x,y,20,8,i?'#1d293c':'#324453')
   rect(x+2,y,15,1,i?'#2b3d50':'#436372')
  }
 }
 for(const x of [12,53,94,135]){
  rect(x-7,121,15,20,'#0b1321')
  for(let i=-5;i<=5;i+=5)rect(x+i,121,2,19,'#293849')
 }
 for(const x of [21,72,123]){
  // Lantern light broken up on the still water.
  for(let i=0;i<9;i++)rect(x-6+(i*5)%7,98+i,x===72?7:9-i%3*2,1,x===72?'#2f5f78':'#2c8583')
 }
 paintLedge(g,{top:'#3e5566',far:'#304554',joint:'#263947',lip:'#8db4b8',shade:'#0a1320'},[[21,'#4df0cf',.45],[123,'#4df0cf',.45]])
 for(let i=0;i<26;i++){
  const x=(i*i*11)%158-7
  rect(x,ledgeLip,2+i%3,1,'#4e8a76');rect(x+1,ledgeLip+1,1,1+i%5,'#2d5b55')
 }
 paintVignette(g)
 return layer
}
const cistern=buildCistern()
function drawCistern(t){
 c.save()
 c.imageSmoothingEnabled=false
 const phase=reduced.matches?0:t
 for(const x of [21,123]){
  for(let j=0;j<6;j++){
   const w=round(3+2*Math.sin(4*phase+j*4))
   box(x-w+3*Math.cos(j+phase*3),99+j*2,w*2,1,j%2?'#397681':'#48a39f')
  }
  for(let j=0;j<6;j++){
   const age=(phase*.25+j*.37)%1
   box(x+12*Math.sin(j*5+age*3),66-age*32,1,1,'#68dac780')
  }
 }
 const pulse=.24+.05*Math.sin(phase*2.2)
 for(const x of [21,123])drawGlow(x,57,32,'#3ff0cd',pulse)
 c.drawImage(cistern,-8,-100)
 c.restore()
}

// Shed fragments in world space so they linger when she changes direction.
function updateShadowLeaks(a,dt){
 if(reduced.matches||!a.hp)return
 a.leaks??=[]
 for(const p of a.leaks){
  p.age+=dt
  p.x+=p.vx*dt
  p.y-=p.vy*dt
 }
 a.leaks=a.leaks.filter(p=>p.age<p.life)
 const loss=1-a.hp/bossMaxHP
 a.emission=(a.emission||0)+dt*loss*(32+(impactAge<.16?68:0))
 while(a.emission>=1){
  a.emission--
  const high=Math.random()<.4
  a.leaks.push({
   x:a.x-a.dir*(high?5:9),y:floor-a.lift-(high?21:8)+Math.random()*5,
   vx:-a.dir*(9+Math.random()*24),vy:6+Math.random()*25,
   age:0,life:.35+Math.random()*.48,size:1+Math.random()*2.5,
   tint:Math.random()<.25?'#ad77ef':'#412263'
  })
 }
}
// Sample earlier positions so the trail follows both dashes at any frame rate.
// Composited behind the assassin to keep the red silhouette sharp.
function drawShadows(a){
 if(!a.hp||reduced.matches||finished())return
 c.save()
 const t=a.clock-ambushStrike
 if(a.attack==='ambush'){
  for(const [start,end] of [dashOut,dashReturn]){
   if(t<start||t>end+.38)continue
   for(let i=0;i<54;i++){
    const born=start+(end-start)*i/54
    const age=t-born,life=.19+(i*17%19)*.01
    if(age<0||age>=life)continue
    const f=age/life
    const x=player.x+a.origin*dashOffset(born)+Math.sin(i*43)*f*11
    const y=floor-3-(i*13%20)-f*(5+i%12)
    const r=round((2+i%4)*(1-f))
    c.globalAlpha=(1-f)*.88
    if(i%5===0)box(x,y,2,2,'#b488ed')
    else if(i%3===0)box(x-5,y,10,1,'#7448ac')
    else disk(x,y,r,i%2?'#0a071b':'#341c55')
   }
  }
 }
 for(const p of a.leaks||[]){
  const f=p.age/p.life,r=round(p.size*(1-f))
  const x=p.x+2*Math.sin(f*7+p.life*15)
  c.globalAlpha=1-f*f
  disk(x,p.y,r,'#090619')
  box(x-1,p.y-r,Math.max(1,r),1,p.tint)
 }
 // Sparse wisps around the trailing hem.
 for(let i=0;i<8;i++){
  const f=(time*1.6+i*.37)%1
  const x=a.x-a.dir*(8+i%4+f*9)
  const y=floor-a.lift-3-f*(9+i)
  c.globalAlpha=.68*(1-f)
  disk(x,y,round(2*(1-f)),i%3?'#130d28':'#6c469f')
 }
 c.restore()
}
