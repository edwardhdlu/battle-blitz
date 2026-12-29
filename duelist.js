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
const duelistStages=[1,1/2],summonTime=1.25,duelistReset=.05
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
function updateDuelistEffects(o,dt){
 o.flare+=dt
 for(const s of ghostShards){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=190*dt;s.life-=dt}
 ghostShards=ghostShards.filter(s=>s.life>0)
}
function duelistHint(o){
 if(o.summoning)return 'He is calling more blades  ·  Strike now'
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
 if(o.felled){
  // Down on one knee, leaning on a planted sword with the other hanging.
  const f=1-easeStep(t,cycleTime-duelistReset-riseTime,cycleTime-duelistReset)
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
function drawPiece(name,x,y){
 const s=duelistPieces[name];sprite(round(x)+s.x,round(y)+s.y,s.rows,duelistPalette)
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
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const px=x+x0,py=y+y0;let d=9
  for(const [ax,ay,dx,dy,l,r,dr] of segs){
   const f=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)),e=Math.hypot(px-ax-dx*f,py-ay-dy*f)-r-dr*f
   const h=Math.max(0,1.6-Math.abs(d-e))/1.6;d=Math.min(d,e)-h*h*.4
  }
  if(d<4)d+=lick*(flicker(px*.42-t*2.2,py*.3+t*7)-.42)
  field[y*W+x]=d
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
let duelistBuild='C',duelistHelm='M'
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
const duelistScraps={helm:[-7,-8],plate:[10,-5],chest:[18,-5],hip:[3,-5],boot:[25,-1],hand:[-20,-2],hand2:[32,-2],chipA:[13,-3]}
function drawDuelist(o){
 const dead=!o.hp&&deathAge>=.09,t=dead?deathAge-.09:0
 const up=dead?1:easeStep(o.wake,.04,.42),life=dead?Math.max(0,1-t/.5):easeStep(o.wake,0,.38)
 const p=duelistPose(o,o.clock),X=o.x+p.dx-impact*13,Y=floor
 const calm=reduced.matches?0:1,wave=(i,k=1)=>calm*Math.sin(time*9-i*1.3)*k
 const drag=-p.dx*.35+(player.hp?0:0)
 const at=(x,y)=>[X+x,Y+y+p.dy]
 const chest=[0,-50],hip=[2-p.dx*.15,-31+p.dy*.2]
 // A bent elbow, hanging below the line from shoulder to hand.
 const elbow=(s,h)=>{const d=Math.hypot(h[0]-s[0],h[1]-s[1]),drop=Math.sqrt(Math.max(0,27*27-d*d))*.36;return [(s[0]+h[0])/2+drop*.35,(s[1]+h[1])/2+drop]}
 const foot=[-7-p.step*1.6-p.dx*.3,-2],heel=[15-p.dx,-2],head=[-2+p.dx*.14-6*p.down,-63+5*p.down]
 const ground=(x,y)=>[X+x,Y+y]
 // A piece on its way up from the grass, or back down to it.
 function piece(name,key,x,y,fixed){
  const [px,py]=fixed?ground(x,y):at(x,y),[sx,sy]=duelistScraps[key],gx=o.x+sx,gy=floor+sy
  if(!dead)return drawPiece(name,gx+(px-gx)*up,gy+(py-gy)*up-Math.sin(Math.PI*up)*5)
  const delay=.04+Math.abs(sx)*.004,fall=Math.max(0,t-delay),land=Math.sqrt(Math.max(0,gy-py)/210)||.01,f=Math.min(1,fall/land)
  const b=Math.min(1,Math.max(0,(fall-land)/.2))
  drawPiece(name,px+(gx-px)*f,fall<land?Math.min(gy,py+210*fall*fall):gy-14*b*(1-b))
 }
 const frontHand=at(...p.front),rearHand=at(...p.rear)
 function sword(hand,angle,restX,length=duelBlade*p.reach){
  // Both blades stand planted in the earth until he takes them up.
  if(!dead)return drawBlade(o.x+restX+(hand[0]-o.x-restX)*up,floor-25+(hand[1]-floor+25)*up,-90+(angle+90)*up,0,length)
  const fall=Math.max(0,t-.05),land=Math.sqrt(Math.max(0,floor-3-hand[1])/210),f=Math.min(1,fall/land)
  const flat=angle>90?186:-6
  drawBlade(hand[0]+(restX>0?7:-7)*f,fall<land?hand[1]+210*fall*fall:floor-3,angle+(flat-angle)*f)
 }
 const shift=dead?t*t*60:0
 sword(rearHand,p.rearAngle,24)
 if(life>0){
  // Waking, the fire climbs out of the heap. Dying, it drifts up and away.
  const j=(x,y)=>{const [a,b]=at(x,y);return [a,floor+(b-floor)*up-shift]},g=(x,y)=>[X+x,Y+y*up]
  const kneeF=[(hip[0]+foot[0])/2-4,(hip[1]+foot[1])/2+p.dy*.4-1],kneeB=[(hip[0]+heel[0])/2+2,(hip[1]+heel[1])/2+p.dy*.4]
  const mid=(a,b,f,off=0)=>{const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;return [a[0]+dx*f-dy/n*off,a[1]+dy*f+dx/n*off]}
  const arm=(s,h)=>{const e=elbow(s,h);return {at:[j(...s),j(...mid(s,e,.45)),j(...e),j(...mid(e,h,.35)),j(...h)],w:[6,5,3.8,4.2,2.8]}}
  const leg=(h,k,f,toe)=>({at:[h,mid(h,k,.4),k,mid(k,f,.35,-.9),f,[f[0]+toe,f[1]+1.4]],w:[7.6,6.8,4.6,5,3,2.2]})
  const S1=[-5,-50],S2=[6,-51],K=q=>g(...q),H1=j(hip[0]-2,-30),H2=j(hip[0]+2,-30)
  const V=duelistBuild,heart=j(0,-44),look={hollow:V==='D',heart,heat:-1.1*p.down}
  const cloth={A:cloakFire,B:['#0b0c19','#13162b','#1f2543','#303a62','#4b5a8a','#8193c4'],C:['#150a1c','#2a1231','#4a1f44','#6d3052','#96485a','#c98f3a'],D:['#07080f','#0c0f1d','#141a30','#1f2a4a','#2f6d9a','#6fd4f4']}[V]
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
   drawFire([{at:[j(-4,-51),j(2,-44),j(7,-36)],w:[3.4,3.2,3]}],life,cloth,{lick:.2,heat:.6})
  }
  if(life>.5&&look.hollow){const [hx,hy]=heart;emberDisk(hx,hy,2.6+.5*wave(0),bodyFire[3]);emberDisk(hx,hy,1.5,'#f2ffff')}
  drawFire([arm(S1,p.front)],life,bodyFire,look)
 }
 // A handful of broken plates, each big enough to tell what it was.
 piece('pBoot','boot',heel[0],heel[1]+1,true)
 piece('pShardA','chipA',22+drag,-41+wave(1,1.4))
 piece('pHand','hand2',...p.rear);piece('pChest','chest',4,-43);piece('pHip','hip',hip[0]-4,-28)
 piece('helm'+duelistHelm,'helm',...head)
 sword(frontHand,p.frontAngle,-18);piece('pHand','hand',...p.front);piece('pShoulder','plate',-7,-49)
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
 for(const s of ghostShards){const l=s.life>.15?2:1;box(s.x,s.y,l,l+1,s.life>.2?ghostFire[3]:ghostFire[2])}
 if(o.hp&&o.felled){
  const p=duelistPose(o,o.clock)
  if(p.down>.5)for(let i=0;i<4;i++){
   const a=(reduced.matches?0:time*4.6)+i*Math.PI/2,x=o.x+p.dx-7+15*Math.cos(a),y=floor-78+p.dy+4*Math.sin(a),n=Math.sin(a)>0?2:1
   box(round(x)-n,round(y),2*n+1,1,'#ffdf7a');box(round(x),round(y)-n,1,2*n+1,'#ffdf7a');box(round(x),round(y),1,1,'#ffffff')
  }
 }
 // The fire leaves him as a last breath of sparks.
 if(!o.hp&&deathAge>.09&&!reduced.matches)for(let i=0;i<26;i++){
  const t=(deathAge-.09-i*.012)/.95
  if(t>0&&t<1)box(o.x-12+(i*13)%38+6*Math.sin(t*7+i),floor-8-(i*7)%40-46*t,t<.5?2:1,2,t<.4?ghostFire[3]:t<.75?ghostFire[2]:ghostFire[1])
 }
 c.restore()
}
function drawDuelistGlow(o){
 const life=o.hp?easeStep(o.wake,0,.4):Math.max(0,1-deathAge*2)
 if(life)drawGlow(o.x,floor-32,46,'#2a86c8',life*(.3+.4*Math.max(0,1-o.flare/.6)))
}
const duelistPalette={a:'#f0f6ff',b:'#a8b8dc',c:'#0b0d1b',d:'#5a6790',e:'#a2b2cf',f:'#5f6d92',g:'#343d5c',h:'#070912',i:'#1a1f34',j:'#e8ffff',k:'#7fe6f8',l:'#b6c6de',m:'#7f8fb2',n:'#2a3148',o:'#4c597c',p:'#2fb4e8',q:'#14477f',r:'#8f9fc0',s:'#1c2236',t:'#5d6b8f',u:'#c8d6ea',v:'#38425f',w:'#f4ffff',x:'#a5f1ff',y:'#4fc3ec',z:'#2284c0',A:'#0d2247',B:'#ffffff',C:'#fff0b8',D:'#e6bd6a',E:'#80502c',F:'#4a2a20',G:'#bb8440',H:'#f0cf86',I:'#c98a3f',J:'#173634',K:'#5f9a7c',L:'#2f6156',M:'#7f8dbb',N:'#47517a',O:'#2c3352',P:'#0f1120',Q:'#1b1f35',R:'#b98a45',S:'#cc9548',T:'#94622f',U:'#33201c',V:'#5e3824',W:'#b98440',X:'#8a5a2c'}
const bronzePieces={...duelistPalette,a:'#fff0b8',b:'#e6bd6a',d:'#80502c',e:'#d8a456',f:'#a06c34',g:'#5e3824',i:'#33201c'}
const duelistPieces={
 helmA:{x:-9,y:-13,rows:[
  '.......cca..........',
  '......caaaaacc......',
  '.....caaabdaalc.....',
  '....caaaalldaac.....',
  '...caaaalllldbbc....',
  '..caaaalllllldbdc...',
  '.caaaalllllmmmbdnc..',
  '.caaalllllmmmmmddc..',
  '.caalllllmmmmmoadc..',
  'caaallllmmmmmmoodnc.',
  'chhhhhhhhhlmmmoonnc.',
  'hhhhhhhhhhhmmmmonnc.',
  'hhjkhhjkphhmmmmonnc.',
  'hhhhhhhhhhhmmmmonnc.',
  'cahhhhmmmmmmmoooonc.',
  'caahhhmlmmolooooonc.',
  'calhhhmmooooooooonnc',
  '.clhqhooooooooooonnc',
  '.cahhholooooooonnnnc',
  '.chhhhoooooonnnnnnnc',
  '..hhhhoooonnnnnnncc.',
  '..hhhhnlnnnnnnccc...',
  '...hhnnnnnnncc......',
  '....cccccccc........'
 ]},
 helmB:{x:-16,y:-16,rows:[
  '.....................c....',
  '....................crc...',
  '...................crrsc..',
  '..................crrtsc..',
  '.................cucsvsc..',
  '...............ccuuuccsc..',
  '..............cuuuuurrc...',
  '.............cuuuuurrtrc..',
  '............cuuuurrrrtvsc.',
  '...........cuuuurrrrttvsc.',
  '..........cccccccrrrttvsc.',
  '........ccaaaaaalcrtttvssc',
  '......chhhhhhhhalccccvvssc',
  '....ccahhjkphhhlmcaabcvssc',
  '...caaaaaallllmmmcabdcvssc',
  '..caaaaalllllmmmmcbddcvssc',
  '.caaallllllmmmmooocccvvssc',
  'caalllmmmmmmmmoonnncvvvssc',
  'clmoohmmmhmmoooonnncvvvssc',
  '.ccnnnnhooohooonnncvvvsssc',
  '...cccnnnhooonnnnncvvssssc',
  '......ccnnnhnnnnncvvvsssc.',
  '........cccnnnnccssssssc..',
  '...........ccccssssssssc..',
  '..............ccccccccc...'
 ]},
 helmC:{x:-13,y:-23,rows:[
  '.c..............................',
  'cbc.............................',
  'cac..........................c..',
  'cabc........................cbc.',
  'caadc.......................cac.',
  'caaac......................caadc',
  'caaabc.....................cabdc',
  'caaabac....................cabdc',
  '.caabbac..................caabdc',
  '..cbbbbac................caaabdc',
  '..cabbbbac..............caaabddc',
  '...cbbbdbacc...........caaabdddc',
  '....cdddddbbcc........caaabbddc.',
  '....cbddddddcucccc.cccaaabbddc..',
  '.....ccddddcuuuuurcaaaaabbdddc..',
  '.......cddcuurruuucaaaabbdddc...',
  '......cuccuurrrrrrtcbbbbdddc....',
  '.....cuuuurrrrrrtttrcddddddc....',
  '.....cuuuccccrrttttvscdddcc.....',
  '.....ccccaaaaccctvvvscccc.......',
  '....ccaaaallllaacvvssc..........',
  '...caaammmoooommncvssc..........',
  '...camnnnnnnnnnnncvssc..........',
  '...clnnhhhhhhhhhcvvssc..........',
  '....chhjkhhjkphhvvvssc..........',
  '.....chhhhhhhhhvvvvssc..........',
  '.....cuttttvvvvvvvsssc..........',
  '.....curttvvvvvvvssssc..........',
  '.....curhvhvhvvvssssc...........',
  '......cvhvhvhssssssc............',
  '.......cssssssssssc.............',
  '........cssssssccc..............',
  '.........cccccc.................'
 ]},
 helmD:{x:-10,y:-13,rows:[
  '..................cc...',
  '.........ccc.....caac..',
  '......cccaaaccc..cannc.',
  '.....caaaaaalllc..cnc..',
  '....caaaaalmonc....c...',
  '...caaallmmmmnc........',
  '...caaammmmmonc........',
  '..caalllmoonnnnc.......',
  '..caalmmonnnnnc........',
  '.caallmmmnnncc.........',
  '.caaahhhhocc..AA.......',
  '.hhhhhhhhhnc.ABBA......',
  'chhjkphhhnnnc.AA.......',
  'chhhhmmonnnnc..........',
  'caallmmmnncc.......ccc.',
  '.clllmmooc........crttc',
  '.cammmmoonc.......crsc.',
  '..clhmhonnnc.......csc.',
  '..camhoonnnc........c..',
  '...cooonnnc............',
  '....cnnnnnc............',
  '.....cnnnc.............',
  '......ccc..............'
 ]},
 helmE:{x:-9,y:-12,rows:[
  '.........caaa.......',
  '......caabbbba......',
  '.....bbbddaadda.....',
  '....caaaaaallldb....',
  '...caaaallllllmdd...',
  '...caaalllllllmmlc..',
  '..caaaaaaabllmmmonc.',
  '.aabbbbddddmmmmonnc.',
  '.bddrcxrcxrcmmmoonc.',
  '.xrxrcxrcprcmmmoonc.',
  '.xrjjcjjcppcmmmoonnc',
  '.xrkkckkcprcmmooonnc',
  'cxrprcprcprcmmooonnc',
  'cxrprcaaaaabmoooonnc',
  'bbbbbbbdddddooooonnc',
  'cprprcqrcqrcoooonnnc',
  'carprcqrcqrcoooonnnc',
  '.coprcqrcqrcooonnnc.',
  '..cmrcqrcqooonnnnnc.',
  '...crcqrcnnnnnnnnc..',
  '...clnnnnnnnnnncc...',
  '....ccccccccccc.....'
 ]},
 helmF:{x:-8,y:-19,rows:[
  '...........................c.',
  '.........................ccbc',
  '........................cabc.',
  '......................ccabdc.',
  '....................ccaaadc..',
  '........c..........caaabddc..',
  '.......cac........caaaaddc...',
  '......caaac......caaabdbdc...',
  '.....caaaaac....caaabdddddc..',
  '....caaaallac..caaadddddddc..',
  '...caaaallllaccaaadbddddcc...',
  '..caaaalllllmcaaadbbbddc.....',
  '..caaalllllmcaaadbbbddc......',
  '.caaalllllmcaaadbbdddddc.....',
  '.caaalaaaamcaaabbdddddc......',
  'aabbbbbdddcaabbbddddcc.......',
  'bddalllhhmcaabbbdddc.........',
  'hhhhhhhhhmcabbddddc..........',
  'hjkhhjkphcaabdddddc..........',
  'hhhhhhhhhhcbddddcc...........',
  'cahhhhmommocddccnc...........',
  'cahhhhooooooccnnnc...........',
  'cahhhoooooooonnnc............',
  'cahhhonnooooonnnc............',
  'cahhonnnnnnonnnc.............',
  'camonnnncnnnnnnc.............',
  '.connncc.cccnnc..............',
  '..cnnc......cc...............',
  '...cc........................'
 ]},
 helmG:{x:-9,y:-13,rows:[
  '........ccc............',
  '.......cCCCccc.........',
  '.....ccCCCCCCCc........',
  '....cCCCCCDDCCDc.......',
  '...cCCCCCDDDDDDFc......',
  '..cCCCCDDDDDDDGEc......',
  '..cCCCDDDDDDGGGGFc.....',
  '..cCCDDDDDDGGGGGEc.....',
  '.CCCCDDDDCCCGGGEFFc....',
  '.DGGGGDDGGDDDGGEEFc....',
  '.hhCDhhhhhhGGGGEEFc....',
  'hhhCGhhhhhhhGGGEEFFc...',
  'hjkCGhjjkphhGGGEEFFc...',
  'hhhCGhhhhhhhGGGGEFFc...',
  'cCCCGhhhhhhGGGGGGFFc...',
  'cCCCGhhGGGGGEEGGGFFc...',
  'cCCCGhhGGGEEEEEEEEFc...',
  'cCDDGhhEEEEEEEEEEEEc...',
  '.cDGhhhEEEEEEEEEEEEFc..',
  '.cCGhhhEEEEEEEFFFEEEFc.',
  '.cCDhhhEEEEEFFFFFFFFFc.',
  '..chhhEEEFFFFFFFccFFFFc',
  '...chhFFFFFFFFcc..cccc.',
  '....cFFFFFFccc.........',
  '.....cccccc............'
 ]},
 helmH:{x:-9,y:-13,rows:[
  '........ccc............',
  '.......caaaccc.........',
  '.....ccaaaaaaac........',
  '....caaaaallaalc.......',
  '...caaaaallllllnc......',
  '..caaaalllllllmoc......',
  '..caaallllllmmmmnc.....',
  '..caallllllmmmmmoc.....',
  '.DDDDGGGGDDDmmmonnc....',
  '.GEEEEllmmGGGmmoonc....',
  '.hhDGhhhhhhEEEmoonc....',
  'hhhDEhhhhhhhmmmoonnc...',
  'hjkDEhjjkphhmmmoonnc...',
  'hhhDEhhhhhhhmmmmonnc...',
  'caaDEhhhhhhmmmmmmnnc...',
  'caaDEhhmmmmmoommmnnc...',
  'caaDEhhmmmoooooooonc...',
  'callEhhooooooooooooc...',
  '.clmhhhoooooooooooonc..',
  '.camhhhooooooonnnooonc.',
  '.calhhhooooonnnnnnnnnc.',
  '..chhhooonnnnnnnccnnnnc',
  '...chhnnnnnnnncc..cccc.',
  '....cnnnnnnccc.........',
  '.....cccccc............'
 ]},
 helmI:{x:-9,y:-13,rows:[
  '........ccc............',
  '.......cHHHccc.........',
  '.....ccHHHHHHzc........',
  '....cHHHHHIIzkIc.......',
  '...cHHHHHIIzkIIJc......',
  '..cHHHHIIIIIzkKLc......',
  '..cHHHIIIIIIKzKKJc.....',
  '..cHHIIIIIIKKKKKLc.....',
  '.HHHHHHHHHHHKKKLJJc....',
  '.HIIIIIIKKIIIKKLLJc....',
  '.hhHHhhhhhhIIIKJLJc....',
  'hhhHIhhhhhhhKKKLJJJc...',
  'hjkHIhjjkphhKKKLJJJc...',
  'hhhHIhhhhhhhKKKJLJJc...',
  'cHHHIhhhhhhKKKKKKJJc...',
  'cHHHIhhKKKKccLKKKJJc...',
  'cHHHIhhKKKcxxcLLLLJc...',
  'cHIIIhhLLcxxxycLLLLc...',
  '.cIKhhhLcxxxyyqcLLLJc..',
  '.cHKhhhcxxxyyqqcJLLLJc.',
  '.cHIhhcxxxxyyqqcJJJJJc.',
  '..chhhcxxyyyqqqcccJJJJc',
  '...chhcxyyyyqqqc..cccc.',
  '....ccxxqqqqqqc........',
  '.....cyqqqqqqqc........',
  '......cccccccc.........'
 ]},
 helmJ:{x:-11,y:-17,rows:[
  '............ccccccc.......',
  '...........caaaaaaac......',
  '..........caalaaaaaac.....',
  '.........caalmmllllllc....',
  '........caamoonnllllmlc...',
  '.......cllnnnnnnnllmmonc..',
  '......cccccccccccnmmmonc..',
  '.....cCCCCCDDDCCCcnmoonc..',
  '....cCCCCCDDDDDDDGcooonnc.',
  '...cCCCCDDDDDDDDDGDcoonnc.',
  '...cCCCDDDDDDGGGGGEcaonnc.',
  '...cCCDDDDDccGGGGGEcaonnc.',
  '..cccccccccCCccGGEEFcnnnc.',
  '..cCCCCCCCCCCCCccEEFFccc..',
  '.cCCGGGGGGGGDDCCCcEFFc....',
  'cDDEEEEEEEEEEDDDCCccFc....',
  '.ccccccccccccEGDDDCDcc....',
  '..cChChhChhChcEGGDDCcc....',
  '..cChDjkDjkDhhcEGGDDDc....',
  '..cChDhhDhhDhhGcEEGGGCc...',
  '...cDDDDDDDDDDEEcEEGGGCc..',
  '...chDhhDhhDhhEEEccEGGGDc.',
  '...chDhhDhhDhhEEEEFcEEEEEc',
  '...cDDDDDDDDDDEEEEFFcEEEEc',
  '...cCDhhDhhDhEEEFFFFccEEc.',
  '...cDDhhDhhDEEEFFFFFc.cc..',
  '....cchhhhhFFFFFFFcc......',
  '......cFFFFFFFFFFc........',
  '.......cccccccccc.........'
 ]},
 helmK:{x:-9,y:-16,rows:[
  '..........cccc........',
  '.......cccCCCCc.......',
  '......cCCCCCCCCc......',
  '.....cCCGGDCDDDCc.....',
  '....cCDEEEEEDDDDDc....',
  '...cDaaccccEEDDGGEc...',
  '...cDalaaaaccEGGGEc...',
  '...ccalalllaacGGGEEc..',
  '..caaallllllllcGGEEc..',
  '.caaaallllllllcCEEEc..',
  '.caaaallllmmmmmcGEEc..',
  '.caalalllmmmmmmocEEc..',
  'caaalallmmmmmmooncc...',
  'caannalmmnnnmmoonnc...',
  'canhhalmnhhhnmoonnc...',
  'canjkalmnhjknmmonnc...',
  'caannalmmnnnmmmmnnc...',
  'caallalmmmmmmmmmnnc...',
  'caallalmmmooooooonc...',
  'caahlalmohohooooooc...',
  'calllalooooooooooonc..',
  'calhmaloohohooooooonc.',
  '.clmmalooooonnnnnnnnc.',
  '.cahmaloohnhnnnnnnnnnc',
  '..cmoaloonnnnnccccccc.',
  '..canalnnnnncc........',
  '...cnalnnnnc..........',
  '....ccccccc...........'
 ]},
 helmL:{x:-7,y:-13,rows:[
  '.......c..........',
  '......cacc........',
  '.....caaaac.......',
  '....caaaaaac......',
  '...caaaallllc.....',
  '..caaaalllmmnc....',
  '.caaaalllmmooc....',
  '.caaallllmmolnc...',
  '.caallallmmollc...',
  'caaaaaalamoollc...',
  'caaallhhlloollc...',
  'hhaahhhhhllollc...',
  'hkalhjkphhmonlc...',
  'chalhhhhhmmmnlc...',
  'caalhmmmoommolc...',
  'caalhmmoooooolc...',
  'caalhmoooooooonc..',
  'calhhmoooooooonc..',
  'calhhmoooonnnoonc.',
  '.clhhooonnnnnnnnc.',
  '.cahhoonnnnnccnnnc',
  '.cahhonnnncc..ccc.',
  '.caloonnnc........',
  '..coonnnc.........',
  '...cnnnc..........',
  '....cnc...........',
  '.....c............'
 ]},
 helmM:{x:-7,y:-13,rows:[
  '.......c..........',
  '......cCcc........',
  '.....cCCCCc.......',
  '....cCCCCCCc......',
  '...cCCCCDDDDc.....',
  '..cCCCCDDDGGFc....',
  '.cCCCCDDDGGEEc....',
  '.cCCCDDDDGGEDFc...',
  '.cCCDDCDDGGEDDc...',
  'cCCCCCCDCGEEDDc...',
  'cCCCDDhhDDEEDDc...',
  'hhCChhhhhDDEDDc...',
  'hkCDhjkphhGEFDc...',
  'chCDhhhhhGGGFDc...',
  'cCCDhGGGEEGGEDc...',
  'cCCDhGGEEEEEEDc...',
  'cCCDhGEEEEEEEEFc..',
  'cCDhhGEEEEEEEEFc..',
  'cCDhhGEEEEFFFEEFc.',
  '.cDhhEEEFFFFFFFFc.',
  '.cChhEEFFFFFccFFFc',
  '.cChhEFFFFcc..ccc.',
  '.cCDEEFFFc........',
  '..cEEFFFc.........',
  '...cFFFc..........',
  '....cFc...........',
  '.....c............'
 ]},
 helmN:{x:-7,y:-13,rows:[
  '.......c..........',
  '......cMcc........',
  '.....cMMMMc.......',
  '....cMMMMMMc......',
  '...cMMMMNNNNc.....',
  '..cMMMMNNNOOPc....',
  '.cMMMMNNNOOQQc....',
  '.cMMMNNNNOOQRPc...',
  '.cMMNNHNNOOQRRc...',
  'cHHHHHHRHOQQRRc...',
  'cHMMNNhhRRQQRRc...',
  'hhHHhhhhhRRQRRc...',
  'hkHRhjkphhOQPRc...',
  'chHRhhhhhOOOPRc...',
  'cMHRhOOOQQOOQRc...',
  'cMHRhOOQQQQQQRc...',
  'cMHRhOQQQQQQQQPc..',
  'cMNhhOQQQQQQQQPc..',
  'cMNhhOQQQQPPPQQPc.',
  '.cNhhQQQPPPPPPPPc.',
  '.cMhhQQPPPPPccPPPc',
  '.cMhhQPPPPcc..ccc.',
  '.cMNQQPPPc........',
  '..cQQPPPc.........',
  '...cPPPc..........',
  '....cPc...........',
  '.....c............'
 ]},
 pShoulder:{x:-8,y:-7,rows:[
  '.......cc......',
  '....cccDDcc....',
  '...cDDDDDDDc...',
  '..cDDDDDWWDWc..',
  '.cDDDWWWWXXXWc.',
  '.cDDWCXXXXCVVUc',
  '.cDWXXXXXVVVUUc',
  'cDDDDDDDDDDDDUc',
  '.cDDDDDDDDDDDc.',
  '.cccUUUUUUUccc.',
  '..cVcccccccUUUc',
  '..cXUccUUUcccc.',
  '...cc..cUUc....',
  '........cc.....'
 ]},
 pChest:{x:-7,y:-6,rows:[
  '....cc....',
  '..ccDDc...',
  '.cDDDWWc..',
  'cDDDDXCUc.',
  'cDDWDWUUc.',
  'cDWWDXXc..',
  '.cWXDXVVc.',
  '..cXDVVUUc',
  '..cDDVUUUc',
  '...cVUUUc.',
  '....cUUc..',
  '.....cc...'
 ]},
 pHip:{x:-4,y:-5,rows:[
  '....ccc..',
  '.cDDDDDc.',
  'cDDDDDWc.',
  'cDDDDWVUc',
  'cDWWXXVUc',
  'cDWXXXVUc',
  'cDWXCVUUc',
  'cDWXVUUUc',
  'cWVXVUUc.',
  'cWcUUUc..',
  '.c.cUUc..',
  '....cc...'
 ]},
 pBoot:{x:-10,y:-14,rows:[
  '........ccc....',
  '.......cDDDcc..',
  '......cDDWWWWc.',
  '.....cWDWVVVUc.',
  '......ccVUUUUc.',
  '.......ccUcccc.',
  '......cDDcXVUc.',
  '......cDDDXVUc.',
  '......cDWDXVUc.',
  '......cDXDccUc.',
  '....cccccDWWcc.',
  '...cWWWWWWWWXc.',
  '..cWWWWWWWXXVUc',
  '.cWWXXVVVVVVVUc',
  'cWWVVUUUUUUUUUc',
  'cXUUUUUUUUUUUUc',
  '.ccccccccccccc.'
 ]},
 pHand:{x:-4,y:-5,rows:[
  '.......c...',
  '.....ccWc..',
  '..ccccWWXc.',
  '.cDDDDcXVUc',
  'cDDWWWUcUUc',
  'cDWXVVUcUUc',
  'cDVVUUUcUc.',
  '.cUUUUccc..',
  '..cccc.....'
 ]},
 pShardA:{x:-5,y:-5,rows:[
  '....cc....',
  '...cDDc...',
  '..cDDWWc..',
  '.cDDWWVXc.',
  'cDDWWCVUUc',
  '.cXVXVUUc.',
  '..cUUUUUc.',
  '...ccUUc..',
  '.....cc...'
 ]},
 helm:{x:-9,y:-9,rows:[
  '......aaaaabc........',
  '.....abdddddec.......',
  '....abdeeeeeeec......',
  '...abdeeffffffec.....',
  '..abdeeffffffffec....',
  '.cbdeefffffffffgec...',
  '.bbeeffhhhhhhggggfc..',
  '.hhhhhhhhhhhhgggggic.',
  '.hjjkhjkhhhhhggiiiic.',
  'chhhhhhhhggggiiiiiiic',
  'ceefffggggggiiiiiiic.',
  'cefffggggggiiiiiicc..',
  'cefggcgciiiiiiicc....',
  '.cggggciiiiiiic......',
  '..ciiiiiiiiiic.......',
  '...ciiiiiiccc........',
  '....cccccc...........'
 ]},
 plate:{x:-6,y:-5,rows:[
  '..ccccccc...',
  '.ceeeeeeec..',
  '.ceeeeeeefc.',
  'ceeffffffgic',
  'caaaaaaaaabc',
  'cbdddddddddc',
  'cefgggggiiic',
  'cegiiiiiiic.',
  '.ciiiiiiiic.',
  '..cccccccc..'
 ]},
 hand:{x:-3,y:-3,rows:[
  '.ccccc.',
  'ceeeefc',
  'ceeefac',
  'cefggac',
  'cegiiic',
  'cfiiiic',
  '.ccccc.'
 ]},
 boot:{x:-8,y:-12,rows:[
  '.......cccc..',
  '......caaaac.',
  '.....caaabbdc',
  '.....cabddddc',
  '.....ccddddc.',
  '.....ceccccc.',
  '.....cefgiic.',
  '.....cccccic.',
  '..ccceeeefc..',
  '.ceeeeffffc..',
  '.ceggggiiiic.',
  'cffiiiiiiiic.',
  '.cccccccccc..'
 ]},
 chipA:{x:-3,y:-4,rows:[
  '...c..',
  '.ccec.',
  'ceeeic',
  'ceffic',
  'cegiic',
  '.cgiic',
  '.cfic.',
  '..cc..'
 ]},
 chipB:{x:-3,y:-3,rows:[
  '.cc...',
  'ceec..',
  'ceffc.',
  '.cgiic',
  '..ciic',
  '...cc.'
 ]},
 chipC:{x:-3,y:-3,rows:[
  '..cc..',
  '.cabc.',
  'caabc.',
  '.cbddc',
  '.cbdc.',
  '..cc..'
 ]}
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
