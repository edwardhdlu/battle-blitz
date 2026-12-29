// The Spectral Duelist: ghost fire wearing the last few pieces of a suit of
// armour. He fights in rhythms, and calls up more blades as he weakens.
const duelistAttacks={
 front:{damage:10},rear:{damage:10},both:{damage:20},ghost:{damage:10},low:{damage:20,red:true}
}
// Each entry is a blow and its gap after the one before. One set per stage.
const duelistRhythms=[
 {
  march:[['front',.85],['rear',.48],['front',.48],['rear',.48]],
  gallop:[['front',.85],['rear',.32],['front',.64],['rear',.32],['front',.64],['rear',.32]],
  // A sweep always ends its rhythm, so landing from the jump is a free swing.
  sweep:[['front',.85],['rear',.48],['low',.85]]
 },{
  // One, two-three. The ghosts keep the light beats.
  waltz:[['front',.85],['ghost',.38],['ghost',.38],['rear',.62],['ghost',.38],['ghost',.38]],
  echo:[['front',.85],['rear',.32],['ghost',.6],['ghost',.32],['both',.72]],
  sweep:[['front',.85],['ghost',.38],['ghost',.38],['rear',.48],['low',.85]],
  // Every gap is shorter than the last, then a held breath before the end.
  cascade:[['front',.85],['rear',.48],['ghost',.44],['front',.4],['ghost',.36],['rear',.34],['both',.7]]
 }
]
const duelistStages=[1,1/2],summonTime=1.1,duelistReset=.05
const ghostFire=['#155070','#2a9cc8','#7fe6f8','#e8ffff']
// Where each summoned blade waits, and the angle it hangs at.
const ghostSlots=[[9,-82,108],[21,-73,122]]
function duelistStage(o){return duelistStages.findLastIndex(f=>o.hp<=bossMaxHP*f)}
function scheduleDuelist(o){
 const set=duelistRhythms[o.stage]
 if(!o.deck.length){
  o.deck=Object.keys(set)
  // Each stage opens with its plainest rhythm. Shuffle from then on.
  if(o.taught===o.stage)for(let i=o.deck.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[o.deck[i],o.deck[j]]=[o.deck[j],o.deck[i]]
  }
  o.taught=o.stage
  if(o.deck[0]===o.attack)o.deck.push(o.deck.shift())
 }
 let at=o.attack?0:.35,ghost=0
 o.attack=o.deck.shift()
 o.attacks=set[o.attack].map(([kind,gap],i)=>{
  at+=gap
  return {kind,at,gap,i,...duelistAttacks[kind],blade:kind==='ghost'?ghost++%o.blades:-1}
 })
 o.parries=0;o.summoning=null;o.broken=null;o.felled=null;o.owed=false
 slamBeats=[];slamTime=Infinity
 comboTimes=o.attacks.filter(a=>!a.red).map(a=>a.at)
 openingStart=at+.12;openingLength=.62
 cycleTime=openingStart+openingLength+duelistReset
}
const swordArms={front:['front'],rear:['rear'],both:['front','rear'],low:['front','rear'],ghost:[]}
// Seconds since the same arm last struck, so a wind-up never cuts into it.
function armRest(o,a,arm){
 let last=-1
 for(const b of o.attacks)if(b.at<a.at&&swordArms[b.kind].includes(arm))last=b.at
 return a.at-last
}
function advanceDuelist(o,dt){
 const prev=o.clock
 if(!o.wake){noise(300,1900,.5,.26);beep(150,520,.5,.16)}
 o.wake+=dt;o.clock+=dt
 if(o.clock>=cycleTime){o.clock-=cycleTime;scheduleDuelist(o)}
 const crossed=at=>prev<at&&o.clock>=at
 if(o.summoning)for(let i=o.summoning.from;i<o.blades;i++)if(crossed(o.summoning.at+.3+(i-o.summoning.from)*.22)){
  beep(620+i*160,1240+i*220,.3,.15);noise(5200,2600,.16,.2);o.bladeAge[i]=0
 }
 for(let i=0;i<o.blades;i++)if(o.bladeAge[i]!==undefined)o.bladeAge[i]+=dt
 for(const a of o.attacks){
  // The flashes climb a scale, so a rhythm can be heard as well as seen.
  if(!a.red&&crossed(a.at-.21))beep(a.kind==='both'?660:880*1.122**a.i,a.kind==='both'?1320:1100*1.122**a.i,.09,.075)
  if(a.red&&crossed(a.at-.55))beep(210,420,.4,.12)
  if(crossed(a.at-.11))noise(a.kind==='ghost'?4200:2600,600,.12,.22)
  if(!crossed(a.at))continue
  if(a.red){
   noise(900,90,.24,.45);shakeAge=0;shakeStrength=1.8
   if(player.y>floor-14)incoming(a.damage,true)
   else if(o.owed){fellDuelist(o);note('STAGGERED',1.2)}
   o.owed=false
  }else{
   if(a.kind==='ghost'){shatterGhost(player.x+13,player.y-13);o.bladeAge[a.blade]=-.3}
   if(player.y>floor-22||guardingNow(player))incoming(a.damage,false)
  }
 }
}
function duelistDanger(o){
 return o.attacks.some(a=>a.red&&o.clock>=a.at-.55&&o.clock<a.at)
}
function offBalance(o){return !!o.felled}
// Every blow of a rhythm turned aside. He goes down on one knee, for longer
// the more blows it took.
const riseTime=.32
function fellDuelist(o){
 o.broken={at:o.clock,pose:duelistPose(o,o.clock)}
 o.felled={at:o.clock}
 openingStart=o.clock;openingLength=Math.min(2.6,1.35+.17*comboTimes.length)
 cycleTime=openingStart+openingLength+duelistReset
 o.flare=0;shakeAge=0;shakeStrength=4.2
 noise(140,40,.5,.6);beep(96,30,.55,.45,'triangle');beep(1500,240,.4,.12)
 for(let i=0;i<3;i++)shatterGhost(o.x-16+i*12,floor-46)
}
// Called after each hit. At half health he calls up two spectral blades.
function rouseDuelist(o){
 const stage=duelistStage(o)
 if(stage<=o.stage)return false
 o.broken={at:o.clock,pose:duelistPose(o,o.clock)}
 o.summoning={at:o.clock,from:o.blades};o.felled=null;o.owed=false
 o.stage=stage;o.blades=stage*2;o.deck=[];o.attacks=[];o.parries=0
 comboTimes=[];openingStart=o.clock;openingLength=summonTime
 cycleTime=openingStart+openingLength+duelistReset
 o.flare=0;shakeAge=0;shakeStrength=3.4
 noise(240,2800,.6,.32);beep(130,390,.7,.24,'sawtooth')
 return true
}
let ghostShards=[]
function shatterGhost(x,y){
 for(let i=0;i<9;i++){
  const a=-.9+i*.24
  ghostShards.push({x,y,vx:(60+i%3*25)*Math.cos(a),vy:-(50+i%4*22)*Math.sin(a+.7),life:.3+i%3*.06})
 }
}
// The suit goes a piece at a time. Each one cracks, then breaks away at the
// second mark. The helm only ever cracks.
const armourMarks={rear:[.9,.75],chest:[.65,.5],plate:[.4,.25],helm:[.5,.25]}
const armourPieces={rear:['pFar',11,-51,9],chest:['pChest',1,-46,-22],plate:['pNear',-9,-50,-30]}
const pieceName=key=>armourPieces[key][0]+(key==='chest'?'':duelistPads)
// Where the light shows through, relative to each piece.
const armourCracks={
 rear:[[3,-7],[2,-6],[3,-5],[2,-4],[4,-4],[1,-3],[5,-3],[2,-2]],
 chest:[[-5,-5],[-4,-4],[-5,-3],[-4,-2],[-3,-1],[-4,0],[-2,-2],[3,0],[4,1],[-3,1]],
 plate:[[-5,-8],[-6,-7],[-5,-6],[-6,-5],[-7,-4],[-5,-4],[-4,-3],[-7,-2],[-3,-6]],
 helm:[[2,-10],[3,-9],[2,-8],[3,-7],[4,-6],[3,-5],[5,-7]],
 helmWorse:[[4,-4],[5,-3],[4,-2],[5,-1],[6,0],[3,-1],[5,2],[4,3],[5,4],[1,-9],[0,-8],[6,-4]]
}
let fallenArmour=[],embers=[],emberDebt=0
function hurtDuelist(o,damage){
 const p=duelistPose(o,o.clock),part=o.hp/bossMaxHP
 // Fire bursts out where the sword went in.
 for(let i=0;i<8+damage*.5;i++){
  const a=-.9+Math.random()*1.8
  embers.push({x:o.x+p.dx-4+Math.random()*8,y:floor-44+p.dy+Math.random()*16,vx:(50+Math.random()*70)*Math.cos(a),vy:-34-60*Math.random()+50*Math.sin(a),life:.45+Math.random()*.35,max:.8,size:2+(i%3===0),drag:2.4})
 }
 if(!o.hp){
  for(let i=0;i<o.blades;i++){const g=ghostPose(o,i);shatterGhost(g.x,g.y);shatterGhost(g.x-5,g.y+6)}
  return
 }
 for(const key of Object.keys(armourPieces)){
  if(o.lost[key]||part>armourMarks[key][1])continue
  const [,x,y,vx]=armourPieces[key],flat=key==='chest'?'pFlatChest':'pFlatPad',s=duelistPieces[flat],far=key==='rear'
  o.lost[key]=true
  // The far one slips off behind him. Each lies flat once it has landed.
  fallenArmour.push({name:pieceName(key),flat,far,x:o.x+p.dx+x,y:floor+p.dy+y,vx,vy:far?-12:-70,rest:floor+(far?0:2)-s.y-s.rows.length,bounce:0,still:false})
  for(let i=0;i<(far?6:12);i++)bronzeChip(o.x+p.dx+x,floor+p.dy+y,i)
  shakeAge=0;shakeStrength=Math.max(shakeStrength,3)
  noise(5200,700,.22,.4);beep(1250,310,.28,.2,'triangle');beep(820,150,.4,.16,'triangle')
 }
 if(Object.keys(armourPieces).some(k=>!o.lost[k]))for(let i=0;i<3;i++)bronzeChip(o.x+p.dx-4+i*5,floor+p.dy-46,i)
}
function bronzeChip(x,y,i){
 ghostShards.push({x,y,vx:(i%2?1:-1)*(24+i*9%50),vy:-50-i*23%70,life:.5+i%4*.09,bronze:1+i%3})
}
function drawCracks(key,x,y){
 armourCracks[key].forEach(([a,b],i)=>box(round(x)+a,round(y)+b,1,1,(i+Math.floor(time*7))%4?'#7fe6f8':'#ffffff'))
}
function updateEmbers(o,dt){
 for(const e of embers){
  const slow=Math.exp(-(e.drag||.8)*dt)
  e.vx=e.vx*slow+(e.sway?Math.sin(time*7+e.sway)*34*dt:0);e.vy=e.vy*slow-(e.lift??46)*dt
  e.x+=e.vx*dt;e.y+=e.vy*dt;e.life-=dt
 }
 embers=embers.filter(e=>e.life>0&&e.y<floor+1)
 for(const f of fallenArmour)if(!f.still){
  f.vy+=430*dt;f.x+=f.vx*dt;f.y+=f.vy*dt
  if(f.y>=f.rest&&f.vy>0){
   f.y=f.rest;f.vy*=-.2;f.vx*=.4;noise(1900,300,.09,.2/(1+f.bounce))
   if(++f.bounce>1||f.vy>-14)f.still=true
  }
 }
 if(!o.hp||o.wake<.2||reduced.matches)return
 const p=duelistPose(o,o.clock),X=o.x+p.dx,Y=floor+p.dy
 // He smoulders all the time, burns harder once enraged, and streams fire from
 // whichever limb is moving fast.
 const was=o.trail||p,speed=arm=>Math.hypot(p[arm][0]+p.dx-was[arm][0]-was.dx,p[arm][1]+p.dy-was[arm][1]-was.dy)/Math.max(dt,.001)
 const quick={front:speed('front'),rear:speed('rear')},lunge=Math.abs(p.dx-was.dx)/Math.max(dt,.001)
 o.trail=p
 emberDebt+=dt*(o.felled?22:o.stage?120:80)+dt*.32*Math.min(260,quick.front+quick.rear)+dt*.4*Math.min(150,lunge)
 while(emberDebt>=1){
  emberDebt--
  const u=Math.random(),v=Math.random()
  // Shoulders, arms, waist, legs and crest all give off flame.
  let x,y,vx=(Math.random()-.4)*14,vy=-12-Math.random()*20
  if(u<.34){
   const arm=quick.front>quick.rear?'front':'rear',s=arm==='front'?-5:6
   x=s+(p[arm][0]-s)*v;y=-50+(p[arm][1]+50)*v;vx+=(p.dx-was.dx)/Math.max(dt,.001)*-.12
  }else if(u<.56){x=-7+v*16;y=-52+Math.random()*4}
  else if(u<.72){x=-3+v*8;y=-40+Math.random()*7}
  else if(u<.9){const side=Math.random()<.5;x=side?-1-v*6:4+v*11;y=-30*(1-v)}
  else{x=6+v*24;y=-74+v*9;vx+=16}
  const life=.4+Math.random()*.6
  embers.push({x:X+x,y:Y+y,vx,vy,life,max:life,size:Math.random()<.2?2:1,tall:Math.random()<.6,sway:1+Math.random()*6,back:Math.random()<.45,lift:o.felled?14:46})
 }
}
function drawFallen(far){
 for(const f of fallenArmour)if(f.far===far)drawPiece(f.bounce?f.flat:f.name,f.x,f.y)
}
function drawEmbers(back){
 for(const e of embers){
  if(!!e.back!==back)continue
  const f=e.life/e.max,col=f>.88?'#f4ffff':f>.55?'#a5f1ff':f>.3?'#4fc3ec':f>.14?'#2284c0':'#14477f',s=f>.35?e.size:1
  box(round(e.x),round(e.y),s,e.tall&&f>.3?s+2:s,col)
 }
}
function updateDuelistEffects(o,dt){
 wardHit+=dt
 updateEmbers(o,dt)
 o.flare+=dt
 for(const s of ghostShards){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=190*dt;s.life-=dt}
 ghostShards=ghostShards.filter(s=>s.life>0)
}
function duelistHint(o){
 if(o.summoning)return 'Enraged  ·  Nothing can hurt him yet'
 if(offBalance(o))return 'Staggered  ·  Strike now'
 if(openingAt(o.clock))return player.charges?`Sword ×${player.charges}  ·  +10 damage per hit`:'Strike now'
 const next=o.attacks.find(a=>o.clock<a.at)
 if(next?.red)return 'Jump the low sweep'
 return {march:'Even beats  ·  Parry, slash, parry, slash',gallop:[['front',.85],['rear',.32],['front',.64],['rear',.32],['front',.64],['rear',.32]],
  echo:'His blades repeat the pair',cascade:'Faster and faster, then a pause'}[o.attack]||'Follow the beat'
}

// Joints are offsets from his feet. He always faces left. Blade angles are in
// degrees: 0 points at the knight and 90 straight up.
function duelistPose(o,t){
 const calm=reduced.matches?0:1,bob=calm*Math.sin(time*6.3),sway=calm*Math.sin(time*3.1)
 const p={dx:0,dy:bob*.7,step:0,reach:1,down:0,front:[-17,-37+bob],frontAngle:-33+3*sway,rear:[15,-39+bob],rearAngle:209+3*sway}
 const mix=(a,b,f)=>a+(b-a)*f
 function move(arm,hand,angle,f){
  p[arm]=toward(p[arm],hand,f);p[arm+'Angle']=mix(p[arm+'Angle'],angle,f)
 }
 for(const a of o.attacks){
  const s=t-a.at
  if(s<-1||s>.5)continue
  if(a.kind==='ghost'){
   // He conducts the blades with a flick of the rear sword.
   const f=easeStep(s,-.3,-.12)*(1-easeStep(s,0,.25));move('rear',[13,-62],110,f*.85);continue
  }
  if(a.red){
   const wind=easeStep(s,-.62,-.34)*(1-easeStep(s,-.13,.02)),hit=easeStep(s,-.13,.02)*(1-easeStep(s,.14,.4))
   move('front',[3,-26],180,wind);move('rear',[8,-32],172,wind)
   move('front',[-23,-24],0,hit);move('rear',[-18,-29],-4,hit)
   // The sweep comes round toward us, so the blades foreshorten as they pass
   // instead of swinging up through the air.
   if(hit>0&&s<.02){p.frontAngle=hit<.5?180:0;p.rearAngle=hit<.5?176:-3;p.reach=Math.max(.2,Math.abs(1-2*hit))}
   p.reach*=1-.16*wind*(1-hit);p.dy+=17*wind+17*hit;p.dx+=6*wind-13*hit;p.step+=5*hit
   continue
  }
  for(const arm of swordArms[a.kind]){
   const W=Math.min(a.kind==='both'?.6:.5,armRest(o,a,arm)-.1)
   // He is fully cocked by the time the blade flashes, and holds it there.
   const wind=easeStep(s,-W,-Math.min(.25,W*.55))*(1-easeStep(s,-.12,0)),hit=easeStep(s,-.12,0)*(1-easeStep(s,.06,.34))
   const cut=a.kind==='both'?0:(a.i+(arm==='rear'?1:0))%3
   // Over the shoulder, across the body, or levelled beside his helm. In all
   // three the point stands clear of him, where the flash can be seen.
   const [from,fromAngle,to,toAngle]=a.kind==='both'?(arm==='front'?[[-5,-65],62,[-25,-34],-41]:[[9,-67],116,[-20,-41],-27]):
    [[[5,-69],128,[-25,-35],-38],[[-13,-58],64,[-25,-34],-34],[[3,-67],-6,[-29,-31],-28]][cut]
   move(arm,from,fromAngle,wind);move(arm,to,toAngle,hit)
   // The blade carries on through.
   const through=easeStep(s,0,.09)*(1-easeStep(s,.14,.36))
   p[arm+'Angle']+=(cut===2?0:-22)*through
   const share=a.kind==='both'?.5:1
   p.dx+=(5*wind-12*hit)*share;p.dy+=((a.kind==='both'?5:2.5)*hit-1.5*wind)*share;p.step+=6*hit*share
  }
 }
 if(o.felled||!o.hp){
  // Down on one knee, leaning on a planted sword with the other hanging.
  const f=Math.max(o.felled?1-easeStep(t,cycleTime-duelistReset-riseTime,cycleTime-duelistReset):0,o.hp?0:easeStep(deathAge,.05,.36))
  const sag=f*calm*Math.sin(time*5)
  move('front',[-15,-45+sag],-86,f);move('rear',[20,-31+sag],202,f)
  p.down=f;p.dx+=3*f;p.dy+=17*f+sag*.6;p.step+=2*f
 }
 if(o.summoning){
  const s=t-o.summoning.at,f=easeStep(s,.05,.3)*(1-easeStep(s,summonTime-.28,summonTime))
  move('front',[-10,-76],84,f);move('rear',[12,-77],98,f);p.dy-=3*f
 }
 if(o.broken){
  const f=easeStep(t,o.broken.at,o.broken.at+(o.felled?.2:.16)),was=o.broken.pose
  for(const k of ['front','rear'])p[k]=toward(was[k],p[k],f)
  for(const k of ['dx','dy','step','frontAngle','rearAngle','down'])p[k]=mix(was[k],p[k],f)
 }
 return p
}
function drawPiece(name,x,y,unlit){
 const s=duelistPieces[name];sprite(round(x)+s.x,round(y)+s.y,s.rows,unlit?coldPalette():duelistPalette)
}
// Before he wakes nothing shines through the breaks.
let coldPieces=null
function coldPalette(){
 return coldPieces??=Object.fromEntries(Object.entries(duelistPalette).map(([k,v])=>[k,['#a5f1ff','#e8ffff'].includes(v)?'#2a1231':['#7fe6f8','#2fb4e8'].includes(v)?'#070912':v]))
}
function emberDisk(x,y,r,col){
 for(let j=Math.ceil(y-r);j<=y+r;j++){
  const w=Math.sqrt(Math.max(0,r*r-(j-y)**2)),x0=round(x-w)
  box(x0,j,Math.max(1,round(x+w)-x0),1,col)
 }
}
// One body of fire. Every limb gets each layer before the next goes on, so the
// joints melt together.
const bodyFire=['#0d2247','#14477f','#2284c0','#4fc3ec','#a5f1ff','#f4ffff'],cloakFire=['#0b1a3a','#113463','#1b5f9a','#3297cc','#6fd4f4','#c8f8ff']
// Smooth value noise, so the fire licks instead of fizzing.
function flicker(x,y){
 const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,h=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}
 const u=f*f*(3-2*f),v=g*g*(3-2*g)
 return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v
}
// The body is a field of tapered limbs that melt into one another. Its edge is
// eaten into tongues of flame, and its heat falls away from the heart.
function drawFire(limbs,life=1,palette=bodyFire,style={}){
 const segs=[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9
 for(const {at,w} of limbs)for(let k=1;k<at.length;k++){
  const a=at[k-1],b=at[k],ra=w[k-1]*life/2,rb=w[k]*life/2,r=Math.max(ra,rb)+4
  segs.push([a[0],a[1],b[0]-a[0],b[1]-a[1],(b[0]-a[0])**2+(b[1]-a[1])**2||1,ra,rb-ra])
  x0=Math.min(x0,a[0]-r,b[0]-r);x1=Math.max(x1,a[0]+r,b[0]+r);y0=Math.min(y0,a[1]-r-3,b[1]-r-3);y1=Math.max(y1,a[1]+r,b[1]+r)
 }
 x0=Math.floor(x0);y0=Math.floor(y0);x1=Math.ceil(x1);y1=Math.min(floor+2,Math.ceil(y1))
 const W=x1-x0+1,H=y1-y0+1;if(W<1||H<1||W>200)return
 const t=reduced.matches?0:time,lick=style.lick??1.6,heart=style.heart||[1e3,1e3],field=new Float32Array(W*H)
 // Each limb only touches the pixels around it.
 field.fill(9)
 for(const [ax,ay,dx,dy,l,r,dr] of segs){
  const m=Math.max(r,r+dr)+4
  const xa=Math.max(0,Math.floor(Math.min(ax,ax+dx)-m)-x0),xb=Math.min(W-1,Math.ceil(Math.max(ax,ax+dx)+m)-x0)
  const ya=Math.max(0,Math.floor(Math.min(ay,ay+dy)-m)-y0),yb=Math.min(H-1,Math.ceil(Math.max(ay,ay+dy)+m)-y0)
  for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){
   const px=x+x0-ax,py=y+y0-ay,f=Math.max(0,Math.min(1,(px*dx+py*dy)/l)),qx=px-dx*f,qy=py-dy*f
   const e=Math.sqrt(qx*qx+qy*qy)-r-dr*f,k=y*W+x,d=field[k],h=Math.max(0,1.6-Math.abs(d-e))/1.6
   field[k]=Math.min(d,e)-h*h*.4
  }
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const k=y*W+x;if(field[k]<2&&field[k]>-2)field[k]+=lick*(flicker((x+x0)*.42-t*2.2,(y+y0)*.3+t*7)-.42)
 }
 const at=(x,y)=>x<0||y<0||x>=W||y>=H?9:field[y*W+x]
 for(let y=0;y<H;y++){
  let run=0,last=null
  for(let x=0;x<=W;x++){
   let col=null
   if(x<W){
    const d=at(x,y),px=x+x0,py=y+y0
    if(d<=0){
     const near=Math.max(0,1-Math.hypot((px-heart[0])*1.15,(py-heart[1])*.8)/34),grain=(bayer[(py&3)*4+(px&3)]/16-.47)*.9
     const side=(at(x+1,y+1)-at(x-1,y-1))*.35
     let v
     if(style.hollow)v=d>-1.15?3.4+side*1.6:d>-2.2?1.5+side*.6:.15+1.3*Math.max(0,flicker(px*.35,py*.22+t*4)-.45)*2+near*1.2
     else v=.75+Math.min(1.5,-d*.42)+near*2.3+side*.9+1.4*(flicker(px*.3+9,py*.18+t*5)-.5)
     col=palette[Math.max(0,Math.min(5,Math.floor(v+grain+(style.heat||0))))]
    }else if(at(x-1,y)<=0||at(x+1,y)<=0||at(x,y-1)<=0||at(x,y+1)<=0)col=ink
   }
   if(col!==last){if(last)box(x0+run,y0+y,x-run,1,last);run=x;last=col}
  }
 }
}
let duelistBuild='C',duelistHelm='M',duelistPads='C'
const duelBlade=32
function bladeTip(hand,angle,length=duelBlade){
 const a=angle*Math.PI/180;return [hand[0]-length*Math.cos(a),hand[1]-length*Math.sin(a)]
}
function drawBlade(x,y,angle,ghost=0,length=duelBlade){
 const a=angle*Math.PI/180,ux=-Math.cos(a),uy=-Math.sin(a),nx=-uy,ny=ux
 const along=(from,to,r,col,off=0)=>{for(let d=from;d<=to;d+=.7){const taper=Math.min(1,(length-d)/7+.25);emberDisk(x+ux*d+nx*off,y+uy*d+ny*off,Math.max(.5,r*taper),col)}}
 if(ghost){
  along(-4,length,2.3,ghostFire[0]);along(2,length-1,1.35,ghostFire[1]);along(3,length-3,.7,ghostFire[3])
  for(let d=-4;d<=4;d+=.7)emberDisk(x+nx*d,y+ny*d,1.1,ghostFire[2])
  return
 }
 along(-5,length+1,2.3,ink)
 for(let d=-5;d<=5;d+=.7)emberDisk(x+ux*3+nx*d,y+uy*3+ny*d,1.9,ink)
 along(3,length,1.3,'#a8b8dc');along(4,length-1,.55,'#f7fbff',ny<0?.5:-.5);along(5,length-6,.5,ghostFire[2])
 for(let d=-4;d<=4;d+=.7)emberDisk(x+ux*3+nx*d,y+uy*3+ny*d,.9,d<0?'#f0f6ff':'#8c9cc6')
 along(-4,1,.8,'#7a4a34')
}
// Where everything lies before he wakes, and where it falls when he goes out.
// Until he wakes he is a soldier's grave: his sword driven into the earth with
// the helm on its pommel, the breastplate hung on the guard and a pauldron from
// each end of it. The second sword stands beside it.
const duelistGrave={helm:[1,-46],chest:[1,-31],plate:[-10,-33],rear:[11,-34]}
const plantedSword={front:[0,-32,-90],rear:[25,-31,-97]}
const plumCloth=['#150a1c','#2a1231','#4a1f44','#6d3052','#96485a','#c98f3a']
// Killed, he sinks to one knee and burns away from the feet up.
const ashStart=.52,ashTime=1.05,helmBreak=.4
const helmSeam=j=>9+[0,1,1,0,-1,0,1,2,1,0,0,-1,0,1,0,-1][j%16]
let helmHalves=null
// The two halves, as they stand and as they lie on their sides.
function splitHelm(){
 const {x,y,rows}=duelistPieces['helm'+duelistHelm],dark=Object.keys(duelistPalette).find(k=>duelistPalette[k]===ink)
 const W=rows[0].length,H=rows.length
 return [0,1].map(side=>{
  const up=rows.map((row,j)=>[...row].map((ch,i)=>{const cut=helmSeam(j);return (side?i<cut:i>cut)?'.':i===cut&&ch!=='.'?dark:ch}).join(''))
  const lying=Array.from({length:W},(_,i)=>Array.from({length:H},(_,j)=>side?up[H-1-j][i]:up[j][W-1-i]).join('')).filter(row=>/[^.]/.test(row))
  return {x,y,up,lying,H}
 })
}
function helmSpot(o){
 const p=duelistPose(o,o.clock);return [o.x+p.dx-2+p.dx*.14-6*p.down,floor+p.dy-63+5*p.down]
}
function breakHelm(o){
 const [x,y]=helmSpot(o)
 for(let i=0;i<16;i++)bronzeChip(x-6+i%5*3,y-6+i%4*4,i)
 for(let i=0;i<22;i++)embers.push({x:x-4+Math.random()*9,y:y-8+Math.random()*14,vx:(Math.random()-.5)*110,vy:-30-Math.random()*70,life:.4+Math.random()*.5,max:.9,size:2,drag:2})
 shakeAge=0;shakeStrength=3.2
 noise(6200,500,.3,.42);beep(1600,260,.34,.2,'triangle');beep(540,120,.5,.18,'triangle')
}
function drawHelmBreak(o){
 const [x,y]=helmSpot(o),halves=helmHalves??=splitHelm()
 if(deathAge<helmBreak){
  // The last crack runs down from the crown.
  const n=halves[0].H*easeStep(deathAge,.12,helmBreak-.04)
  for(let j=0;j<n;j++)if(halves[0].up[j]?.[helmSeam(j)]!=='.')box(round(x)+halves[0].x+helmSeam(j),round(y)+halves[0].y+j,j>n-4?2:1,1,j>n-5?'#ffffff':'#a5f1ff')
  return
 }
 const t=deathAge-helmBreak
 halves.forEach((h,side)=>{
  const dir=side?1:-1,rest=floor+2-h.lying.length,drop=y+h.y-34*t+230*t*t,land=drop>=rest-h.H*.4&&t>.12
  const X=round(x+h.x+dir*(3*Math.min(1,t/.06)+34*Math.min(t,.52)))
  if(land)sprite(X-3,round(Math.min(rest,drop+h.H*.4)),h.lying,coldPalette())
  else sprite(X,round(drop),h.up,duelistPalette)
 })
}
let duelistAsh=null
function captureAsh(o){
 const m=c.getTransform(),W=scene.width,data=c.getImageData(0,0,W,scene.height).data
 duelistAsh=[]
 for(let y=floor-104;y<=floor+3;y++)for(let x=round(o.x)-62;x<=worldWidth+4;x++){
  const px=Math.floor(m.a*(x+.5)+m.e),py=Math.floor(m.d*(y+.5)+m.f)
  if(px<0||py<0||px>=W||py>=scene.height)continue
  const k=(py*W+px)*4;if(data[k+3]<128)continue
  const grain=flicker(x*.33,y*.33)*.7+flicker(x*1.7+40,y*1.7)*.3
  duelistAsh.push({x,y,col:`rgb(${data[k]},${data[k+1]},${data[k+2]})`,at:ashTime*.62*(.66*Math.min(1,(floor-y)/80)+.34*grain),n:(x*37+y*91)%100/100})
 }
 c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,scene.height);c.restore()
}
function drawAsh(){
 const t=deathAge-ashStart
 for(const a of duelistAsh){
  const s=t-a.at
  if(s<0){box(a.x,a.y,1,1,s>-.05?'#e8ffff':s>-.1?'#7fe6f8':a.col);continue}
  const f=s/(.3+.35*a.n)
  if(f>=1||a.n>.5||reduced.matches)continue
  box(round(a.x+(9*a.n-3)*f+3*Math.sin(f*6+a.n*40)),round(a.y-(14+46*a.n)*f*f-5*f),1,f<.4&&a.n<.25?2:1,f<.2?'#f4ffff':f<.45?'#a5f1ff':f<.72?'#4fc3ec':'#2284c0')
 }
}
function drawDuelist(o){
 if(!o.hp&&deathAge>=ashStart){
  if(!duelistAsh){drawDuelistBody(o);captureAsh(o)}
  return drawAsh()
 }
 drawDuelistBody(o)
}
function drawDuelistBody(o){
 const up=easeStep(o.wake,.1,.6),life=easeStep(o.wake,0,.5)
 const p=duelistPose(o,o.clock),X=o.x+p.dx-impact*13,Y=floor
 const calm=reduced.matches?0:1,wave=(i,k=1)=>calm*Math.sin(time*9-i*1.3)*k
 const drag=-p.dx*.35+(player.hp?0:0)
 const at=(x,y)=>[X+x,Y+y+p.dy]
 const chest=[0,-50],hip=[2-p.dx*.15,-31+p.dy*.2]
 // A bent elbow, hanging below the line from shoulder to hand.
 const elbow=(s,h)=>{const d=Math.hypot(h[0]-s[0],h[1]-s[1]),drop=Math.sqrt(Math.max(0,27*27-d*d))*.36;return [(s[0]+h[0])/2+drop*.35,(s[1]+h[1])/2+drop]}
 const foot=[-7-p.step*1.6-p.dx*.3,-2],heel=[15-p.dx,-2],head=[-2+p.dx*.14-6*p.down,-63+5*p.down]
 const ground=(x,y)=>[X+x,Y+y]
 // A piece on its way from the grave to his shoulders.
 function piece(name,key,x,y){
  const [px,py]=at(x,y),[sx,sy]=duelistGrave[key],gx=o.x+sx,gy=floor+sy
  drawPiece(name,gx+(px-gx)*up,gy+(py-gy)*up,up<.12)
 }
 const frontHand=at(...p.front),rearHand=at(...p.rear)
 function sword(hand,angle,arm){
  const [rx,ry,ra]=plantedSword[arm],gx=o.x+rx,gy=floor+ry
  drawBlade(gx+(hand[0]-gx)*up,gy+(hand[1]-gy)*up,ra+(angle-ra)*up,0,duelBlade*p.reach)
 }
 sword(rearHand,p.rearAngle,'rear')
 if(up<.5){
  sword(frontHand,p.frontAngle,'front')
  // Earth heaped where the points went in.
  if(up<.05)for(const x of [0,28])for(const [y,w,col] of [[-2,3,'#6b3f42'],[-1,7,'#5a353d'],[0,11,'#50313c'],[1,13,'#3a2230'],[2,11,'#3a2230'],[3,7,'#3a2230']])box(o.x+x-(w>>1),floor+y,w,1,col)
  // What is left of his coat hangs from the guard.
  const w=(1-2*up)*6.4,X0=o.x,F=floor
  drawFire([[-8,-11,-10],[8,11,9]].map(([a,b,d])=>({at:[[X0+a,F-30],[X0+b,F-17],[X0+d+wave(a,.5),F-5]],w:[w,w*.95,w*.3]})),1,plumCloth,{lick:.5,heat:.2})
 }
 if(life>0){
  // Waking, the fire climbs out of the grave.
  const j=(x,y)=>{const [a,b]=at(x,y);return [a,floor+(b-floor)*up]},g=(x,y)=>[X+x,Y+y*up]
  const kneeF=[(hip[0]+foot[0])/2-4,(hip[1]+foot[1])/2+p.dy*.4-1],kneeB=[(hip[0]+heel[0])/2+2,(hip[1]+heel[1])/2+p.dy*.4]
  const mid=(a,b,f,off=0)=>{const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;return [a[0]+dx*f-dy/n*off,a[1]+dy*f+dx/n*off]}
  const arm=(s,h)=>{const e=elbow(s,h);return {at:[j(...s),j(...mid(s,e,.45)),j(...e),j(...mid(e,h,.35)),j(...mid(e,h,.8)),j(...h)],w:[6,5,3.8,4.2,3,4.6]}}
  const leg=(h,k,f,toe)=>({at:[h,mid(h,k,.4),k,mid(k,f,.35,-.9),f,[f[0]+toe,f[1]+1.4]],w:[7.6,6.8,4.6,5,3,2.2]})
  const S1=[-5,-50],S2=[6,-51],K=q=>g(...q),H1=j(hip[0]-2,-30),H2=j(hip[0]+2,-30)
  const V=duelistBuild,heart=j(0,-44),look={hollow:V==='D',heart,heat:-1.1*p.down}
  const cloth={A:cloakFire,B:['#0b0c19','#13162b','#1f2543','#303a62','#4b5a8a','#8193c4'],C:plumCloth,D:['#07080f','#0c0f1d','#141a30','#1f2a4a','#2f6d9a','#6fd4f4']}[V]
  const weave=V==='A'?{lick:2.4,heart}:{lick:V==='D'?1.5:.9,hollow:V==='D',heat:.25}
  // Long strips that trail from a point on his body and lag behind him.
  const strips=list=>drawFire(list.map(([w0,...pts])=>({at:pts.map(([x,y],i)=>j(x+drag*i*.9,y+wave(i+x*.2,i*.7))),w:[w0,...pts.slice(1).map(q=>q[2])]})),life,cloth,weave)
  strips([[7,[5,-51],[14,-45,9],[21,-33,9],[27,-19,6],[34,-9,.8]],[6,[4,-50],[12,-38,9],[17,-24,8],[20,-11,5],[24,-3,.8]]])
  strips([[6,[4,-33],[10,-24,7],[15,-13,6],[20,-4,.8]],[6,[3,-32],[7,-20,7],[9,-9,5],[12,-2,.8]]])
  drawFire([
   {at:[[-1,-11],[4,-14],[11,-12],[18,-6],[26,-2],[35,-5]].map(([x,y],i)=>j(head[0]+x+drag*Math.max(0,i-1)*.5,head[1]+y+wave(i,i*.35)*(1-.6*p.down)+p.down*i*i*.9)),w:[4,6.4,6.4,4.8,3,.8]},
   {at:[j(head[0],head[1]),j(head[0]+2,head[1]+5)],w:[9,7]}
  ],life,bodyFire,{lick:2.2,heart,heat:.6-1.5*p.down})
  drawFire([arm(S2,p.rear)],life,bodyFire,look)
  drawFire([leg(H2,K(kneeB),K(heel),-3)],life,bodyFire,look)
  drawFire([
   {at:[j(-1,-57),j(0,-51)],w:[4,5]},
   {at:[j(-4,-49.5),j(5,-50)],w:[7.4,7.4]},
   {at:[j(.4,-48),j(1,-43),j(hip[0]-.4,-36),j(hip[0],-31)],w:[12.4,10.4,6.2,8]},
   leg(H1,K(kneeF),K(foot),-4)
  ],life,bodyFire,look)
  if(V!=='A'){
   // A sash at the waist and the strips of a coat hanging from it.
   strips([[5,[-1,-33],[-3,-23,5.4],[-4,-12,4],[-6,-4,.8]],[5,[3,-33],[4,-22,6],[5,-11,4.4],[6,-3,.8]]])
   drawFire([{at:[j(-3,-34.5),j(7,-35)],w:[3.6,3.6]}],life,cloth,{lick:.2,heat:1.2})
  }
  if(life>.5&&look.hollow){const [hx,hy]=heart;emberDisk(hx,hy,2.6+.5*wave(0),bodyFire[3]);emberDisk(hx,hy,1.5,'#f2ffff')}
  drawFire([arm(S1,p.front)],life,bodyFire,look)
 }
 // All that is left of the suit: his shoulders and half a breastplate.
 const part=o.hp/bossMaxHP,split=(key,level=0)=>up===1&&part<=armourMarks[key][level]
 for(const key of ['rear','chest','plate'])if(!o.lost[key]){
  const [,x,y]=armourPieces[key]
  piece(pieceName(key),key,x,y);if(split(key))drawCracks(key,...at(x,y))
 }
 // The helm sits in front of everything but the leading sword.
 if(o.hp||deathAge<helmBreak)piece('helm'+duelistHelm,'helm',...head)
 if(split('helm')&&(o.hp||deathAge<helmBreak))drawCracks('helm',...at(...head))
 if(split('helm',1)&&(o.hp||deathAge<helmBreak))drawCracks('helmWorse',...at(...head))
 if(up>=.5)sword(frontHand,p.frontAngle,'front');
}
// The blades he has called up, each either waiting its turn or on its way in.
function ghostPose(o,i){
 const calm=reduced.matches?0:1,[sx,sy,angle]=ghostSlots[i],grown=Math.min(1,Math.max(0,(o.bladeAge[i]??-1)/.28))
 let x=o.x+sx,y=floor+sy+calm*2*Math.sin(time*2.6+i*1.7),a=angle+calm*4*Math.sin(time*2+i)
 const next=o.attacks.find(s=>s.kind==='ghost'&&s.blade===i&&o.clock<s.at)
 if(o.felled){
  const f=easeStep(o.clock,o.felled.at,o.felled.at+.4)*(1-easeStep(o.clock,cycleTime-duelistReset-riseTime,cycleTime-duelistReset))
  y+=26*f;a+=(-90+(i?18:-14)-a)*f
 }
 if(!next)return {x,y,a,grown}
 const s=o.clock-next.at,aim=easeStep(s,-.58,-.26),fly=Math.min(1,Math.max(0,(s+.15)/.15))**1.6
 // Aim, draw back a touch, then go.
 const ready=[o.x-12+(i%2)*9,floor-74+i*5],to=[player.x+13,floor-15]
 const line=Math.atan2(ready[1]-to[1],ready[0]-to[0])*180/Math.PI
 const back=6*easeStep(s,-.3,-.16)*(1-fly)
 x+=(ready[0]+back-x)*aim;y+=(ready[1]-back*.7-y)*aim;a+=(-(180-Math.abs(180-Math.abs(line)))-a)*aim
 const tip=bladeTip([0,0],a);x+=(to[0]-tip[0]-x)*fly;y+=(to[1]-tip[1]-y)*fly
 return {x,y,a,grown,s,fly}
}
function drawDuelistFront(o){
 c.save()
 if(!o.hp)drawHelmBreak(o)
 if(o.hp){
  // Bright arcs hang behind each cut.
  for(const a of o.attacks){
   const s=o.clock-a.at
   if(a.kind==='ghost'||s<-.12||s>.12)continue
   if(a.red){
    const f=Math.min(1,(s+.12)/.12),fade=1-Math.max(0,s)/.12
    for(let k=0;k<34;k++){
     const v=k/33;if(v>f||v<f-.7)continue
     const t=Math.PI*v,x=o.x-14+(v<.5?38:46)*Math.cos(t),y=floor-9+7*Math.sin(t)
     c.globalAlpha=fade*(1-(f-v)/.7);box(x-2,Math.min(floor-2,y),4,1,'#ffd0d0');box(x-2,Math.min(floor-1,y+1),4,1,'#ff5a6a')
    }
    continue
   }
   for(const arm of swordArms[a.kind]){
    let last=null
    for(let k=0;k<=9;k++){
     const back=.1*(1-k/9),t=Math.min(o.clock,a.at+.05)-back,p=duelistPose(o,t),hand=[o.x+p.dx+p[arm][0],floor+p[arm][1]+p.dy]
     const now=[.95,.8,.62].map(f=>bladeTip(hand,p[arm+'Angle'],duelBlade*f))
     if(last)now.forEach(([x,y],i)=>{c.globalAlpha=(k/9)**1.5*(1-Math.max(0,s)/.12)*(1-i*.25);line(...last[i],x,y,i?ghostFire[2]:'#ffffff')})
     last=now
    }
   }
  }
  c.globalAlpha=1
  for(let i=0;i<o.blades;i++){
   const g=ghostPose(o,i);if(!g.grown)continue
   drawGlow(...bladeTip([g.x,g.y],g.a,12).map(round),16,'#37b6e6',.32*g.grown)
   if(g.fly>0&&!reduced.matches)for(let k=1;k<4;k++){const [tx,ty]=bladeTip([g.x,g.y],g.a,-5-k*6);c.globalAlpha=.5-k*.13;line(g.x,g.y,tx,ty,ghostFire[2])}
   c.globalAlpha=g.grown
   drawBlade(g.x,g.y,g.a,1,21*g.grown+3);c.globalAlpha=1
  }
  const p=duelistPose(o,o.clock)
  // The tell: the whole blade lights up and a star breaks from its point.
  for(const a of o.attacks){
   // The sweep flashes red, and sooner, since a jump needs the head start.
   const f=1-Math.abs(o.clock-(a.at-(a.red?.32:.21)))/.11,hue=a.red?'#ff5a6a':'#7fe6f8'
   if(f<=0)continue
   const lit=Math.min(1,f*1.7)
   for(const arm of a.kind==='ghost'?['ghost']:swordArms[a.kind]){
    const g=arm==='ghost'?ghostPose(o,a.blade):{x:o.x+p.dx+p[arm][0],y:floor+p[arm][1]+p.dy,a:p[arm+'Angle']}
    const long=arm==='ghost'?24:duelBlade*p.reach,[tx,ty]=bladeTip([g.x,g.y],g.a,long-2)
    c.globalAlpha=lit
    for(let d=5;d<long;d+=.8){const [bx,by]=bladeTip([g.x,g.y],g.a,d);emberDisk(bx,by,1.7*Math.min(1,(long-d)/7+.3),'#ffffff')}
    c.globalAlpha=1;drawGlow(round(tx),round(ty),20,hue,.75*lit)
    const x=round(tx),y=round(ty),big=round((a.kind==='both'?19:14)*f),q=round(big*.42)
    box(x-big,y,2*big+1,1,'#ffffff');box(x,y-big,1,2*big+1,'#ffffff')
    for(let k=1;k<=q;k++)for(const [ux,uy] of [[1,1],[1,-1],[-1,1],[-1,-1]])box(x+ux*k,y+uy*k,1,1,hue)
    disk(x,y,Math.max(1,round(big*.3)),a.red?'#ff5a6a':sky);box(x-1,y-1,3,3,'#ffffff')
   }
  }
 }
 const r=o.flare/.5
 if(r<1)for(let i=0;i<36;i++){
  const a=i*Math.PI/18,d=10+66*Math.sqrt(r),s=r<.4?3:r<.75?2:1,x=o.x+Math.cos(a)*d,y=floor-36+Math.sin(a)*d*.75
  if(y<floor)box(x,y,s,s,r<.35?ghostFire[3]:i%2?ghostFire[2]:ghostFire[1])
 }
 drawFallen(false)
 drawEmbers(false)
 for(const s of ghostShards){const l=s.life>.15?2:1;box(s.x,s.y,l,s.bronze?l:l+1,s.bronze?['#fff0b8','#d8a456','#8a5a2c'][s.bronze-1]:s.life>.2?ghostFire[3]:ghostFire[2])}
 if(o.hp&&o.felled){
  const p=duelistPose(o,o.clock)
  if(p.down>.5)for(let i=0;i<4;i++){
   const a=(reduced.matches?0:time*4.6)+i*Math.PI/2,x=o.x+p.dx-7+15*Math.cos(a),y=floor-78+p.dy+4*Math.sin(a),n=Math.sin(a)>0?2:1
   box(round(x)-n,round(y),2*n+1,1,'#ffdf7a');box(round(x),round(y)-n,1,2*n+1,'#ffdf7a');box(round(x),round(y),1,1,'#ffffff')
  }
 }
 c.restore()
}
function drawDuelistGlow(o){
 drawEmbers(true);drawFallen(true)
 const life=o.hp?easeStep(o.wake,0,.4):Math.max(0,1-deathAge/1.3)
 if(life)drawGlow(o.x,floor-32,46,'#2a86c8',life*(.3+.4*Math.max(0,1-o.flare/.6)))
}
const duelistPalette={a:'#0b0d1b',b:'#fff0b8',c:'#e6bd6a',d:'#bb8440',e:'#4a2a20',f:'#80502c',g:'#070912',h:'#7fe6f8',i:'#e8ffff',j:'#2fb4e8',k:'#f6d894',l:'#33201c',m:'#a06c34',n:'#a5f1ff',o:'#d8a456',p:'#b98440',q:'#8a5a2c',r:'#5e2c38',s:'#5e3824',t:'#3a2018',u:'#3a1a2a',v:'#6b4024',w:'#ecc878',x:'#c99544',y:'#9a6a30',z:'#d8a856',A:'#84464a',B:'#4fc3ec'}
const duelistPieces={
 helmM:{x:-7,y:-13,rows:[
  '.......a..........',
  '......abaa........',
  '.....abbbba.......',
  '....abbbbbba......',
  '...abbbbcccca.....',
  '..abbbbcccddea....',
  '.abbbbcccddffa....',
  '.abbbccccddfcea...',
  '.abbccbccddfcca...',
  'abbbbbbcbdffcca...',
  'abbbccggccffcca...',
  'ggbbgggggccfcca...',
  'ghbcgihjggdfeca...',
  'agbcgggggdddeca...',
  'abbcgdddffddfca...',
  'abbcgddffffffca...',
  'abbcgdffffffffea..',
  'abcggdffffffffea..',
  'abcggdffffeeeffea.',
  '.acggfffeeeeeeeea.',
  '.abggffeeeeeaaeeea',
  '.abggfeeeeaa..aaa.',
  '.abcffeeea........',
  '..affeeea.........',
  '...aeeea..........',
  '....aea...........',
  '.....a............'
 ]},
 pChest:{x:-9,y:-7,rows:[
  '.....abbbbbbba.....',
  '..abbbbbbbbbbbbba..',
  '.bbbbkkkkkkkkkbbbb.',
  'abbkkkccbfccccclbba',
  'akkkccccbfccdclddfa',
  'akcccccdbfddddlldfa',
  'akcdcdddbfdddlfdffa',
  'accdddddbffdffffffa',
  'acammfdfbfffffffffa',
  '.aakfmmfbfafffanaa.',
  '.i.afaaffannafa.nn.',
  '....anacfa..na.....',
  '.......aa....n.....',
  '.......in..........'
 ]},
 pFlatPad:{x:-12,y:-2,rows:[
  '.......aaaooooaaaa.......',
  '.....aaoooooooooppaaaaa..',
  '...aapppppqqqqppqqqqarra.',
  '.aarapqqqsssssssstttaaaua',
  'arrraqstttttttttttttarra.',
  '.auaaaatttttttttttaauuua.',
  '..a....aaaaaaaaaaa.aaaa..'
 ]},
 pFlatChest:{x:-10,y:-4,rows:[
  '......aaaaaaaa......',
  '....aaccccccccaa....',
  '...accccckkkkkkcaa..',
  '..ackkkkkdvddddccca.',
  '.acccdqqqqvqqqqqqdsa',
  '.acddqqsssqvssssqssa',
  'accqsssssssvsssssssa',
  'adssssssaaassaaaasa.',
  '.aaaaaaa...aa....a..'
 ]},
 pNearA:{x:-11,y:-8,rows:[
  '............aaa....',
  '........aaaawwwa...',
  '.......awwwwwwwxa..',
  '......awwwwwwxxyxa.',
  '.....awwwxxxxxyyvta',
  '....awwxxyyyyybvvta',
  '...awwxbyyyvvvvvtta',
  '..awwxyyvttttttttta',
  '..awxyvtttttttttta.',
  '.awwvvtttkkkkkkkk..',
  'awwytkkkkayyyvvta..',
  'awttkaayvttttttta..',
  '.akkayvttttttzzz...',
  '.aayvttttzzzzata...',
  'axxvtzzzzayvvtta...',
  'axttzaaavtttttx....',
  'ayzzayvttttxxx.....',
  '.aayvttttxxa.......',
  '.axvtxxxxa.........',
  '.ayxxaaa...........',
  '..aaa..............'
 ]},
 pNearB:{x:-12,y:-17,rows:[
  '.....aa.............',
  '....awka............',
  '...awkxa............',
  '...awkwta...........',
  '..awkwxxa...........',
  '.awwkwxvva..........',
  '.awkwxxvxta.........',
  '.awkxxxvyya.........',
  '.awkxxvxyyya........',
  'awwkxxvyyyywa.......',
  'awkwxxvyyyyywaa.....',
  'awkxxxvyyyyyywwa....',
  'awkxxxvyyyyyyvwwa...',
  'awkxxxyvyyyvvvyxxa..',
  'awkxxyyvvvvvbvvvyta.',
  '.axkyyyvvvvvvvvvvva.',
  '.awkyyvvvvvvvvvtbtta',
  '.awkyvvvvvvvvtttttta',
  '..avkvvvvvtttttttaa.',
  '..axkkkttttkkkkaaa..',
  '...aattkkkktaaavta..',
  '....aaaaaaaavtttta..',
  '...axxyyvttttttta...',
  '....ayvtttttttxxx...',
  '....axtttxxxxx......',
  '.....axxxa..........',
  '......aa............'
 ]},
 pNearC:{x:-10,y:-10,rows:[
  '.....aaaaaa.....',
  '...aawwwwwwaa...',
  '..awwwwwwwxxwa..',
  '.awwwwxyyvyyxta.',
  '.awwxvyyyvyvtva.',
  'awwwxyvaaatttvta',
  'awwwxvabbbavvaa.',
  'awwvvabbbwyaaaa.',
  'awxxxabbwyyawwxa',
  'awxyyabyyyyavvta',
  'awxyvvayyyaxxtta',
  '.ayvyvvaaavvvta.',
  'aawtvvvvvttvtta.',
  'aAattttvtttttaa.',
  'aAraattttttaaua.',
  '.araAaaaaaarua..',
  '.aAaAruaruaAua..',
  '.aAuaruaAuaAua..',
  '.aAuaAuaAuarua..',
  '.aruaAuaAuaaa...',
  '..aaaAuarua.....',
  '....aAuaaa......',
  '....arua........',
  '.....aa.........'
 ]},
 pNearD:{x:-11,y:-9,rows:[
  '.........aaa.......',
  '......aaawwwaaa....',
  '.....awwwwkkwwwa...',
  '....awwkkktxkkkxa..',
  '...awwkxxxtxxxxkta.',
  '...awkxxyxxtxyyyka.',
  '..awwkxyyyynyyyvvka',
  '.awwkxxyyytyyyvvvta',
  '.awkxxyyynvvvvvvtta',
  '.awxyyyyvtttvvvvtta',
  'awwxyyvyvtttttvttta',
  'awtxyvttvtttattttta',
  'axtavttttttaBaatta.',
  '.aaawttaatta.BBaa..',
  '.n..ata.Baa....B...',
  '....axa..B.........',
  '....na.............'
 ]},
 pFarA:{x:-7,y:-7,rows:[
  '...aaaaa.........',
  '..axxxxxaa.......',
  '.axxxxxxxxa......',
  'axxxyyyyyxxa.....',
  'axxybvyyyyyxa....',
  'axyvvvvvvybyya...',
  'axvtttttvvvvvta..',
  '.atttttttttvvva..',
  '..akkkkkktttttta.',
  '..ayvvyyykkkkttta',
  '..avtttttvvvakta.',
  '...azzzzzztvvakk.',
  '...ayyyaaazztvta.',
  '...axxtvvvaazzza.',
  '....aaxttvvvaatza',
  '......axxxttttaa.',
  '........aaxxxtta.',
  '..........aaaxx..'
 ]},
 pFarB:{x:-7,y:-15,rows:[
  '...........aa....',
  '..........axka...',
  '..........axxka..',
  '.........axxykta.',
  '.........axvyvka.',
  '........axxvyvvka',
  '........axxvyvvka',
  '.......axxxvyvvka',
  '......axxxxyvvtka',
  '....aaxxxxyyvvttk',
  '...axxxxxyyyvvttk',
  '..axxxxxyyyvvvttk',
  '.axxxyybyyyvvvttk',
  '.axxyyyyyvvvvttka',
  'axxybvvvvvvvvttka',
  'ayvvvvvvvvvvtttk.',
  '.aatttttttttttka.',
  '..aaakkkttttkkka.',
  '..ayyaaakkkkaaa..',
  '..avttttvvavtta..',
  '...axxttttttta...',
  '.....axxxxxtta...',
  '.........aaxx....',
  '...........a.....'
 ]},
 pFarC:{x:-5,y:-9,rows:[
  '....aaaaa.....',
  '...axxxxxaa...',
  '..axxxxxxxxa..',
  '.axxxxvyyyxta.',
  'axxyyyaaavvva.',
  'aytvtabbbavvta',
  '.aaaabbbwyavta',
  'axaaabbwyyatta',
  'axvvabyyyyatta',
  'axyxawyyyavtta',
  'axyvvaaaattva.',
  '.avtvttvtttaa.',
  '.aatttttvtaua.',
  '.aAaaaaaaaaua.',
  '.aAuaruaruaua.',
  '.aAuaAuaruaua.',
  '.aruaAuaruaua.',
  '..aaaruauuaua.',
  '....araAuuaa..',
  '.....aaAua....',
  '.......aua....',
  '........a.....'
 ]},
 pFarD:{x:-7,y:-8,rows:[
  '.....aaaa........',
  '...aaxxxxaaa.....',
  '..axxxkkkxxxa....',
  '.axxkkxytkkxta...',
  '.axkxyytyyykya...',
  'axkxyyynyyyykva..',
  'axxxyyyytvvvvkta.',
  'axyvyvvvvnvvvtka.',
  'axyvtvvvvtvtttta.',
  'axvtttvttvvtttta.',
  '.atttatttttttttta',
  '.iaaaBattatttaaa.',
  '..BB..ayaBattaBB.',
  '.......aB..aa....',
  '........B..nB....'
 ]},
}
// A field of swords left in the ground under a red moon.
function buildSwordfield(){
 const layer=document.createElement('canvas');layer.width=160;layer.height=290
 const g=layer.getContext('2d'),rand=seeded(977);g.translate(8,120)
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(round(x),round(y),w,h)}
 const sky=['#0a0813','#100b1b','#190f26','#251430','#341a39','#47223f','#5e2d45','#7a3c4a']
 for(let y=-120;y<96;y++)for(let x=-8;x<152;x++){
  const v=Math.max(0,Math.min(sky.length-1.01,((y+70)/158)*(sky.length-1))),n=Math.floor(v)+(v%1>(bayer[(y&3)*4+(x&3)]+.5)/16?1:0)
  rect(x,y,1,1,sky[n])
 }
 for(let i=0;i<46;i++)rect(rand()*160-8,-118+rand()*90,1,1,i%6?'#6d4560':'#d9a9a0')
 // The moon is low and huge, with cloud drawn across it.
 ditherGlow(g,66,18,48,48,'#ff7a5a',.34)
 for(let y=-24;y<=24;y++){const w=round(Math.sqrt(24*24-y*y));for(let x=-w;x<=w;x++)rect(66+x,18+y,1,1,ditherLevel(x,y,.5+(x+y)/60,3)>.5?'#c95a48':'#e5846a')}
 for(const [x,y,w,h] of [[56,6,9,5],[70,14,11,6],[60,26,7,4],[78,27,6,4],[53,18,4,3]])for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(Math.hypot((i-w/2+.5)/(w/2),(j-h/2+.5)/(h/2))<1)rect(x+i,y+j,1,1,'#b74e42')
 for(const [x,y,w] of [[30,31,58],[60,9,44],[-8,46,60],[92,44,60],[-6,-8,34],[112,-20,40]])for(let j=0;j<4;j++)for(let i=0;i<w;i++)
  if(ditherLevel(x+i,y+j,Math.sin(Math.PI*i/w)*(1-Math.abs(j-1.5)/3),3)>.5)rect(x+i,y+j,1,1,j<1?'#8f3d42':'#4a1d31')
 // Hills, with a fallen keep on the far one.
 function hill(base,amp,k,phase,col,edge){for(let x=-8;x<152;x++){const y=round(base+amp*Math.sin(x*k+phase)+amp*.4*Math.sin(x*k*2.7+phase*2));rect(x,y,1,120-y,col);rect(x,y,1,1,edge)}}
 hill(66,5,.035,1,'#3f1d38','#7a3a4c')
 for(const [x,y,w,h] of [[108,43,8,30],[118,52,16,20],[134,47,7,26]]){rect(x,y,w,h,'#2f1730');rect(x,y,1,h,'#6b3348');for(let i=0;i<w;i+=3)rect(x+i,y-1-(i*7)%3,2,2,'#2f1730')}
 hill(78,4,.05,3,'#2d152a','#5b2b40')
 // Swords, smaller and fainter with distance.
 function planted(x,y,h,lean,col,edge,hilt){
  for(let j=0;j<h;j++){const px=x+lean*(h-j)/h,w=h>22?2:1;rect(px-(h>22?1:0),y-j,w+(h>22?1:0),1,col);rect(px-(h>22?1:0),y-j,1,1,edge)}
  const tx=x+lean,ty=y-h,q=h>22?5:h>12?3:2
  rect(tx-q,ty,2*q+1,h>22?2:1,hilt);rect(tx,ty-q-1,1+(h>22?1:0),q+1,hilt);if(h>12)rect(tx-(h>22?1:0),ty-q-3,h>22?4:2,2,edge)
 }
 for(let i=0;i<26;i++)planted((i*37)%158-6,80+(i*5)%7,6+i%4,(i%3-1)*1.4,'#2a1022','#7c3443','#2a1022')
 hill(90,3,.045,5,'#21101f','#472338')
 for(let i=0;i<15;i++)planted((i*53)%156-5,95+(i*7)%7,13+(i*5)%7,((i*7)%5-2)*1.3,'#33223a','#7d4a58','#40283a')
 rect(-8,99,160,10,'#1f0d1b')
 for(let x=-8;x<152;x++)if((x*7)%5<3)rect(x,98-(x*x)%3,1,3,'#1f0d1b')
 for(const [x,h,l] of [[5,27,-3],[70,22,2],[141,29,3]])planted(x,107,h,l,'#3d3042','#8a5f68','#4f3238')
 // A torn standard and its pole.
 for(let j=0;j<62;j++)rect(20+(j*.03),46+j,2,1,j%7?'#4a2a36':'#6d4048')
 for(let j=0;j<24;j++){const w=round(17-j*.28+2*Math.sin(j*.7)-(j>17?(j*5)%6:0));rect(3+20-w-3,49+j,w,1,j%8===7?'#4d1626':'#7a2234');rect(3+20-w-3,49+j,1,1,'#b0404a')}
 // Earth, stones and old iron below.
 rect(-8,117,160,60,'#1d0f1c')
 for(let i=0;i<70;i++){const x=(i*43)%160-8,y=121+(i*17)%48,w=3+(i*5)%7;rect(x,y,w,2+i%3,'#33202d');rect(x,y,w,1,'#4c313c')}
 for(const [x,y,l] of [[14,127,20],[96,131,24],[60,142,18]])for(let i=0;i<l;i++){rect(x+i,y+i*.25,1,2,'#5c4654');if(i===l-5)rect(x+i,y+i*.25-2,1,6,'#6d4a3c')}
 paintLedge(g,{top:'#50313c',far:'#3a2230',joint:'#3a2230',lip:'#c27b68',shade:'#0f0812'},[[66,'#ff7a5a',.4]])
 for(let i=0;i<46;i++){const x=(i*i*13)%158-7;rect(x,ledgeLip-1-i%3,1,2+i%3,i%3?'#7d4a44':'#a8604f');rect(x+1,ledgeLip,1,1+i%5,'#4a2630')}
 paintVignette(g)
 return layer
}
const swordfield=buildSwordfield()
function drawSwordfield(t){
 const phase=reduced.matches?0:t
 c.save();c.imageSmoothingEnabled=false
 // Ash blows low across the field.
 for(let i=0;i<18;i++){
  const f=(phase*(.07+.02*(i%4))+i*.37)%1,x=150-f*164,y=30+(i*29)%72+5*Math.sin(f*13+i)
  if(y<floor)box(x,y,1+i%2,1,i%3?'#a8504a':'#e58a6a')
 }
 c.drawImage(swordfield,-8,-120)
 c.restore()
}
