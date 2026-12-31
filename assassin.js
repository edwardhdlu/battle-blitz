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

const elfColors={X:ink,V:'#34224f',P:'#644197',L:'#a573dd',H:'#d7b7ff',
 T:'#39c8b3',A:'#adffdf',S:'#ad646f',F:'#ffc294',B:'#5b6997',W:ivory,Y:gold}
function cloakDamage(a){
 return Math.min(3,Math.floor(4*(1-a.hp/bossMaxHP)))
}
// A throwing knife: leaf blade, gold collar, bound grip, and a strip of her cloak tied to
// the ring. Drawn pointing along x, then turned to its line of flight.
function throwingKnife(age,held){
 const wave=reduced.matches?0:age*46,S=elfBlade
 if(!held)for(const [y,n,w] of [[1.4,8,2],[-.6,11,2.7]]){
  const P=[];for(let i=0;i<=5;i++){const f=i/5;P.push([-4.8-n*f,y*f+Math.sin(wave-f*6+y)*2.4*f,Math.max(.8,w*(1-f**2.2))])}
  clayShade(clayTube(P),elfCloth.slice(1),{R:2,edge:y<0,soft:elfCloth[1]})
 }
 puff([[-6.2,0],[-4.8,-1.6],[-3.2,0],[-4.8,1.6]],clayGold,{R:2,soft:clayGold[0]})
 rod([[-3.6,0,2.5],[0,0,2.5]],clayHide,{soft:clayHide[0]});marks([[-2,-1],[-2,0]],clayHide[4])
 slab([[.6,-1.2],[4.6,-2.9],[8,-2.4],[13.6,0],[8,2.4],[4.6,2.9],[.6,1.2]],S,{R:3})
 // The ground edge above catches the light, the one below does not.
 crease([[2,-1],[5,-2],[9,-1.4],[12,0]],'#ffffff');crease([[2,0],[11,0]],S[1]);crease([[3,1.4],[6,1.8],[10,1]],S[2])
 puff([[-.6,-2.9],[1.4,-2.6],[1.4,2.6],[-.6,2.9]],clayGold,{R:2,soft:clayGold[0]});markAt(0,-2,clayGold[4])
}
// Where a knife's collar is: from her open hand to the knight's shield.
function knifeAt(a,beat,p){
 const far=assassinGap+leapDistance+elfBack-11*elfSize,high=volleyHeight(beat-knifeFlight)+10*elfSize
 return [player.x+a.origin*(far+(15-far)*p),floor-high+(high-11)*p]
}
function drawKnives(a){
 if(a.attack!=='volley'||finished())return
 for(const beat of comboTimes){
  const age=a.clock-beat+knifeFlight,p=age/knifeFlight
  if(p<0||p>=1)continue
  const [x,y]=knifeAt(a,beat,p),[X,Y]=knifeAt(a,beat,1),[u,v]=knifeAt(a,beat,0),turn=Math.atan2(Y-v,Math.abs(X-u)),long=Math.min(26,Math.hypot(x-u,y-v))
  // The air closes behind it.
  if(!reduced.matches)for(let i=6;i<long;i++){const f=1-i/26;c.globalAlpha=.55*f;for(const k of [-2,2])box(round(x+a.origin*Math.cos(turn)*i),round(y-Math.sin(turn)*i+k*f),1,1,k<0?'#d7c4ff':'#805fc2')}
  c.globalAlpha=1
  clayBegin(1,-a.origin);clayAt.turn=turn;throwingKnife(age);clayShow(round(x),round(y))
 }
}
// Drawn on a slightly bigger frame than her moves are planned on, and set back to match.
const elfSize=1.28,elfPart=.8,elfBack=5
const elfCloth=['#1c1230','#342054','#50317e','#7048ae','#9a6cd8','#c8a4f8'],elfScarf=['#0c3a44','#167068','#28a890','#52d4b6','#a0eedc'],elfLeather=['#14152a','#262b48','#3c466c','#5c6c98','#8c9ecc']
const elfSkin=['#7a4038','#c07858','#f0b088','#ffdcb8'],elfBlade=['#2a4460','#5a86a8','#a4d8ec','#ffffff']
function elfHead(wear){
 const P=elfCloth,T=elfScarf
 puff([[6,5],[7.4,-2],[4,-7],[-2,-10],[-9,-10.4],[-17,-9.4],[-12,-5],[-8,-1],[-7,4],[-3,7],[3,7]],P,{R:8,soft:P[0]})
 crease([[3,-6],[-3,-5],[-7,0]],P[1]);crease([[3,-7],[-3,-8.6],[-10,-9]],P[5]);crease([[-13,-8],[-8,-6]],P[2]);crease([[-5,-3],[-4,4]],P[1])
 slab(clayRound([[7,3],[7,-3],[3,-5],[-1,-2.6],[-1,3],[3,6]]),['#0a0814','#140e20'],{R:4,edge:false})
 motif(['SSSSSs.','GWSGWs.','sSSsss.','TTTTTt.','tTTttd.','.tttd..'],7,-2.4,{S:elfSkin[2],s:elfSkin[1],G:'#1c8a80',W:'#adffdf',T:T[3],t:T[2],d:T[1]},-1)
 slab([[-4.6,-1],[-8,-2.6],[-13.4,-3],[-9.4,.8],[-5.6,2]],elfSkin,{R:3,soft:elfSkin[0]});markAt(-8,-1,elfSkin[1]);markAt(-6,1.6,clayGold[3])
 clayShade(clayTube([[2,-5.6,2],[6,-5,2],[8.4,-1,1.9],[8.6,4,.8]]),['#b8c8d8','#e8f0f8'],{edge:false})
 if(wear>=2){crease([[0,-9],[-3,-5],[-1,-3]],'#0b0d1b');crease([[-1,-9],[-4,-5]],P[5])}
 if(wear===3){crease([[-6,-8],[-9,-4]],'#0b0d1b');crease([[4,-6.6],[1,-4]],'#0b0d1b')}
}
function elfBoot(){puff([[7,0],[5,-2.2],[0,-4.6],[-2.6,-3.4],[-2.6,0]],elfLeather,{R:3,soft:elfLeather[0]})}
function elfBelt(){
 const L=clayHide,G=clayGold,P=elfCloth
 slab([[-3,1],[2,1],[2,9],[0,11.4],[-3,9]],P.slice(1,5),{R:3,soft:P[0]})
 slab([[-6,-2],[6,-2],[6,1.4],[-6,1.4]],L,{R:2,soft:L[0]});motif(['GYG','G.G','GGG'],-1.4,-2,{G:G[2],Y:G[4]})
 for(const x of [-5,3]){puff([[x-1.6,0],[x+2.4,0],[x+2.4,4.6],[x-1.6,4.6]],L,{R:2,soft:L[0]});markAt(x,2,G[3])}
}
function elfDagger(x,y,angle,length,lit){
 const dx=Math.cos(angle),dy=Math.sin(angle),at=(l,n)=>[x+dx*l-dy*n,y+dy*l+dx*n],bend=length*.13
 clayShade(clayTube([[...at(1,0),2.5],[...at(length*.45,bend*.6),2.7],[...at(length*.8,bend*.35),2],[...at(length,-bend*.3),.5]]),lit?['#a4d8ec','#ffffff','#ffffff']:elfBlade)
 rod([[...at(.6,-1.9),1.5],[...at(.6,1.9),1.5]],clayGold.slice(1),{soft:clayGold[0]})
 puff([at(-1.8,-1.4),at(1,-1.8),at(1.2,1.6),at(-1.8,1.4)],elfLeather.slice(1),{R:2,soft:elfLeather[0]})
}
function drawAssassin(a){
 const t=a.clock,live=!!a.hp,wear=cloakDamage(a),z=elfSize
 const dash=a.attack==='ambush',volley=a.attack==='volley',open=openingAt(t),sinceStab=t-ambushStrike
 const rushing=dash&&[dashOut,dashReturn].some(([lo,hi])=>sinceStab>=lo&&sinceStab<hi)
 const stunned=open&&a.parries===comboTimes.length,hurt=hitRecoil(impact),stab=dash?stabExtension(sinceStab):0
 const drawBack=dash?easeStep(sinceStab,-.36,-.1)*(1-easeStep(sinceStab,-.075,0)):0,motion=Math.min(1,a.lift/hoverHeight)
 // Load the hips first, then drive the shoulders through each cut.
 let load=0,drive=0,turn=0
 if((volley||a.attack==='flurry')&&!open)comboTimes.forEach((beat,i)=>{
  const d=t-beat+(volley?knifeFlight:0),wind=easeStep(d,-.21,-.11)*(1-easeStep(d,-.11,-.02)),push=easeStep(d,-.09,0)*(1-easeStep(d,.02,.15))
  load+=wind;drive+=push;turn+=(i%2?-1:1)*(push-wind*.7)
 })
 const still=reduced.matches?0:1,sway=still*Math.sin(time*3.8)
 const settle=open?easeStep(t,openingStart,openingStart+.09)*(1-easeStep(t,cycleTime-.16,cycleTime)):0
 const dip=rushing?6:dash&&!open?3+2*stab:load*2+drive+(stunned?5:2)*settle
 const shoulder=-20+dip+sway*.6,lean=1+(rushing?6:0)+5*stab-2*drawBack+3*drive-2*load+settle*2+sway*.5,hips=lean*.45-turn,headX=lean+drive+stab+settle
 const P=elfCloth,N=elfLeather,L=clayHide,hip=shoulder+9
 c.save()
 // She stops a blade's length short, so that each cut lands on whatever faces her.
 c.translate(round(a.x-a.dir*(4*hurt+elfBack+(volley?0:9*drive))),floor-a.lift)
 clayBegin(z,a.dir)
 // The cloak streams behind the dash, and comes apart at the hem.
 const hem=[],flow=still*time*5
 for(let i=0;i<=9;i++){
  const f=i/9,y=shoulder+(-1-shoulder)*f;let x=lean*(1-f)-4-f*(rushing?22:9+motion*3+4*drive+3*stab)+Math.sin(y*.45+flow)*f*2
  if(wear&&f>.45)x+=(i%2?wear*1.7:-.4)
  hem.push([Math.min(-3,x),y])
 }
 const tail=[];for(let i=0;i<=4;i++)tail.push([hem[9][0]+(3-hem[9][0])*i/4+(i?0:.5),(i%2?-4.4-wear:-1)-(i===4?2:0)])
 slab([[lean+3,shoulder-1],...hem,...tail],P.slice(0,5),{R:7,gain:1.05,soft:P[0]})
 for(const q of [.35,.68]){const F=hem.filter((_,i)=>i%3===0).map(([x,y])=>[x*q,y]);crease(F,P[0]);crease(F.map(([x,y])=>[x-1,y]),P[3])}
 const leg=side=>{
  const stride=rushing?1:drive+stab,foot=side*(6+stride*3)+motion*(side>0?-2:-3)+hips*.4,knee=side*4+3+hips+dip*.4+motion*3,toe=-1-motion*(side>0?6:2)-Math.max(0,side<0?stride*3:load*2),far=side<0
  const cloth=far?P.slice(0,4):P.slice(0,5),boot=far?N.slice(0,4):N,ky=toe-7
  rod([[hips+side*1.6,hip,5.4],[(hips+side*1.6+knee)/2+.6,(hip+ky)/2,4.8],[knee,ky,3.7]],cloth,{soft:P[0]})
  rod([[knee,ky,4.2],[(knee+foot)/2,(ky+toe)/2,4],[foot,toe-1.4,2.8]],boot,{soft:N[0]})
  for(const f of [.4,.75]){const x=knee+(foot-knee)*f,y=ky+(toe-ky)*f;crease([[x-2,y],[x+2,y+.4]],L[3])}
  clayPress(clayStamp('elfboot',.72,a.dir,elfBoot),foot,toe+1,N[0])
  puff([[knee-1.8,ky+1],[knee-1.6,ky-2],[knee+1.6,ky-2],[knee+2.2,ky+.8],[knee,ky+2]],boot,{R:3,spec:.3,soft:N[0]})
 }
 const strikes=[]
 const arm=hand=>{
  let blade=1,lit=false,x=hand*7+lean+turn*2,y=shoulder+5+hand*sway,angle=(hand>0?-.95:-2.45)+sway*.17
  if(open){y+=4;angle=hand>0?.8:2.3}
  if(dash&&!open){
   if(hand===1){
    // Level the blade at the waist, pull it back, then drive straight through.
    const aim=easeStep(sinceStab,-.4,-.21)*(1-easeStep(sinceStab,.07,.17))
    x+=-10*drawBack+5*stab;y+=(-9-y)*aim;angle*=1-aim
    if(stab>.25)strikes.push(['stab',x])
   }else{x-=7*stab;angle-=.55*stab}
  }else if(a.attack&&!open)for(let i=0;i<comboTimes.length;i++){
   if(hand!==(i%2===0?1:-1))continue
   const dt=t-comboTimes[i]+(volley?knifeFlight:0)
   if(volley&&dt>=0&&dt<.4){
    // Follow through empty-handed, reach to the belt, then draw fresh steel.
    const reach=easeStep(dt,.035,.2),draw=easeStep(dt,.2,.4),belt=lean+hand*3
    x=11+(belt-11)*reach+(x-belt)*draw;y=-10+(shoulder+8+10)*reach-3*draw;angle=1.45+(angle-1.45)*draw;blade=easeStep(dt,.2,.35);break
   }
   if(dt<-.23||dt>.15)continue
   const wind=easeStep(dt,-.23,-.1)*(1-easeStep(dt,-.1,0)),thrust=easeStep(dt,-.1,0)*(1-easeStep(dt,.03,.15))
   x+=-6*wind+(11-x)*thrust;y+=-8*wind+(-10-y)*thrust;angle+=(-1.9-angle)*wind+((volley?.45:.02)-angle)*thrust
   if(dt<-.09&&wind>.58)lit=true
   if(!volley&&dt>-.06&&dt<.10)strikes.push(['cut',hand])
  }
  const far=hand<0,sx=lean+(far?-2.4:1.6),ex=(sx+x)/2-hand*(2-drive),ey=(shoulder+y)/2+2.6-2*stab,cloth=far?P.slice(0,4):P.slice(0,5),hide=far?N.slice(0,4):N
  rod([[sx,shoulder+.6,4.2],[ex,ey,3.6]],cloth,{soft:P[0]});rod([[ex,ey,3.9],[(ex+x)/2,(ey+y)/2,3.6],[x,y,2.8]],hide,{soft:N[0]})
  crease([[(ex+x)/2-1,(ey+y)/2-1.6],[(ex+x)/2+1,(ey+y)/2+1.6]],L[3])
  if(blade>0&&volley&&!open){
   // The knife in her hand is the one that leaves it.
   const at=clayAt,[px,py]=clayPoint(x,y);clayAt={...at,k:.4+.6*blade,x:px,y:py,turn:angle};throwingKnife(0,true);clayAt=at
  }else if(blade>0)elfDagger(x,y,angle,4+6*blade,lit)
  else puff([[x-1.6,y-1.4],[x+1.6,y-1.4],[x+1.8,y+1.4],[x-1.4,y+1.4]],elfSkin,{R:2,soft:elfSkin[0]})
  if(live&&a.attack==='flurry'&&hand===1)strikes.push(['glint',x+10*Math.cos(angle),y+10*Math.sin(angle)])
 }
 leg(-1);arm(-1);leg(1)
 // Leather over cloth, strapped and buckled.
 puff([[lean-4.6,shoulder-1],[lean,shoulder-2.4],[lean+4.4,shoulder-1],[lean+3.8,shoulder+4],[hips+3.8,hip+1],[hips,hip+2.4],[hips-3.6,hip+1],[hips-3.2,shoulder+5]],P.slice(0,5),{R:6,soft:P[0]})
 puff([[lean-3.8,shoulder+.4],[lean+.4,shoulder-.8],[lean+3.8,shoulder+.6],[lean+3.2,shoulder+5],[lean-.4,shoulder+7],[lean-3.4,shoulder+5]],N,{R:5,soft:N[0]})
 crease([[lean-3.4,shoulder],[lean,shoulder+3.4],[lean+3,shoulder+6.4]],L[3]);crease([[lean+3.4,shoulder],[lean,shoulder+3.4],[lean-2.8,shoulder+6]],L[2]);motif(['GY','OG'],lean-.6,shoulder+2.8,{G:clayGold[2],Y:clayGold[4],O:clayGold[0]})
 for(let j=0;j<Math.min(2,wear);j++){crease([[lean-3+j*3,shoulder+6],[lean+j*3,shoulder+1.4]],'#e88ab0');crease([[lean-2+j*3,shoulder+6],[lean+1+j*3,shoulder+1.4]],'#0b0d1b')}
 clayPress(clayStamp('elfbelt',.66,a.dir,elfBelt),hips,hip+.4,L[0])
 for(const [w,o,n] of [[4.4,0,rushing?25:16],[3.2,2.6,rushing?19:12]]){
  const S=[];for(let i=0;i<=5;i++){const d=n*i/5;S.push([lean-2-d,shoulder-1.4+o*i/4+Math.sin(flow*1.2-d*.34+o)*d*.17-(drive+stab+(rushing?1:0))*d*.15,Math.max(.7,w*(1-(i/5)**2.6))])}
  rod(S,elfScarf,{soft:elfScarf[0]})
 }
 clayPress(clayStamp('elfhead'+wear,elfPart,a.dir,()=>elfHead(wear)),headX+.6,shoulder-6,P[0])
 puff([[lean+3,shoulder-2.4],[lean-1,shoulder-3],[lean-4,shoulder-1.6],[lean-2,shoulder+.6],[lean+3,shoulder+.4]],elfScarf,{R:3,soft:elfScarf[0]})
 puff([[lean+5,shoulder+1.6],[lean+3.4,shoulder-1],[lean+.4,shoulder-.8],[lean,shoulder+2],[lean+3,shoulder+3.2]],N,{R:4,spec:.3,soft:N[0]});crease([[lean+4.6,shoulder+2],[lean+2.4,shoulder+2.8],[lean+.6,shoulder+2]],clayGold[2])
 arm(1);clayShow(0,0)
 const dot=(x,y,w,h,k)=>box(a.dir>0?round(x*z):round(-x*z)-w+1,round(y*z),w,h,k)
 for(const [kind,x,y] of strikes){
  if(kind==='stab'){dot(x-9,-9.4,23,1,ivory);dot(x-6,-8.5,13,1,elfColors.L)}
  if(kind==='cut')for(let j=0;j<24;j++){const k=j/23;dot(1+j*.8,-10+x*(k-.5)*12,1,j<17?2:1,j<11?elfColors.L:ivory)}
  if(kind==='glint'){
   const pulse=1-Math.abs(t-.11)/.11;if(pulse<=0)continue
   const X=round(x*z*a.dir),Y=round(y*z),r=round((reduced.matches?3:10)*pulse)
   box(X-r,Y,2*r+1,1,sky);box(X,Y-r,1,2*r+1,sky);disk(X,Y,round(r*.38),ivory)
  }
 }
 if(stunned)for(let i=0;i<3;i++){const q=time*7+i*2.094,x=round(headX*z*a.dir+9*Math.cos(q)),y=round((shoulder-15)*z+2.4*Math.sin(q));box(x-1,y,3,1,gold);box(x,y-1,1,3,ivory)}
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
  const behind=Math.max(0,Math.min(1,.5-a.dir*(p.x-a.x+4*a.dir)/36))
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
