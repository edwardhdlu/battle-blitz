// What he fights with. Each weapon has its own cuts, its own way of answering a parry, and
// its own way of being held. Everything else about him is the same whichever he carries.
//
// Sword: three cuts, and a parry puts ten more on the next one.
// Greatsword: hold to charge, let go to swing. The charge keeps while his shield is up. Two
// tiers are always there, and each parry opens one more until the next great blow is struck.
// Epee: five quick thrusts, and a buckler. It has to be parried with sooner, but every parry in
// a row makes the thrusts hit harder until one is missed, and anything staggered stays down
// longer and costs nothing to cut.
const weapons={
 sword:{name:'SWORD',verb:'ATTACK',window:.14,moves,cuts,arcs:heroArcs,length:bladeLength,guard:guardAngle,rest:[0,0],charges:3,bonus:10,cost:5,chain:.95,settle:[.02,.09]},
 great:{name:'GREATSWORD',verb:'CHARGE',window:.14,length:27,guard:-2.3,rest:[-3.4,-3.6],charges:2,bonus:0,cost:10,chain:0,settle:[.1,.16],
  tiers:[14,30,52,80],times:[0,.4,.85,1.3],free:2,
  moves:[{start:.09,active:.09,length:.44,cool:.5,power:14,stop:.045,feel:0},{start:.1,active:.1,length:.52,cool:.58,power:52,stop:.085,feel:2}],
  cuts:[[-2.7,-.2,.24],[-2.95,-.12,.27]],arcs:[[[-2.2,8],[-.06,10.2],[.66,10]],[[-2.35,8.4],[-.02,10.2],[.74,10]]]},
 epee:{name:'EPEE',verb:'THRUST',window:.09,stagger:.8,flow:{step:1,most:8},length:20,guard:-.5,rest:[.6,-.6],charges:3,bonus:0,cost:5,chain:.8,settle:[0,.06],
  moves:[...[0,1,0,1].map(feel=>({start:.03,active:.06,length:.17,cool:.21,power:11,stop:.02,feel})),{start:.07,active:.08,length:.3,cool:.44,power:24,stop:.05,feel:2}],
  // Where the hand starts and ends, and how the blade lies. It goes straight in.
  thrusts:[[-12.6,.03],[-10.4,-.1],[-14,.1],[-11,-.05],[-12.4,0]]}
}
let weapon='sword'
try{const w=localStorage.getItem('battle-blitz-weapon');if(weapons[w])weapon=w}catch{}
const kit=()=>weapons[weapon]
const moveOf=u=>kit().moves[Math.min(u.combo,kit().moves.length-1)]
const lastCut=u=>u.combo===kit().moves.length-1
// How far a charge has got, and how far it can.
const tierCap=u=>Math.min(kit().tiers.length,kit().free+u.charges)
function tierOf(u){const T=kit().times,t=u.wind?u.wind.t:0;let n=1;while(n<tierCap(u)&&t>=T[n])n++;return n}
function takeUp(name){
 if(!weapons[name]||state!=='ready')return
 weapon=name;try{localStorage.setItem('battle-blitz-weapon',name)}catch{}
 player.wind=null;player.combo=0;hud();showArms();noise(3800,1400,.09,.2)
}
// Holding on to a swing. Raising the shield puts the charge at stake: a perfect parry keeps it,
// and anything else, or a blow that lands on him, loses it. The tiers he has opened stay open.
const atStake=u=>u.sharp&&u.guard>=guardWindow-kit().window
function loseCharge(u){
 const w=u.wind;if(w.t>0){w.was=Math.max(2,tierOf(u));w.lostAt=time;noise(900,240,.14,.16);beep(260,90,.16,.1)}
 w.t=0;w.tier=1;w.kept=false;if(w.go)u.wind=null
}
function windUp(u,source){if(!u.wind)u.wind={t:0,source,go:false,tier:1};else if(!u.wind.go)u.wind.source=source}
function letFly(source){const w=player.wind;if(w&&w.source===source)w.go=true}
function advanceWind(u,dt){
 const w=u.wind;if(!w)return
 if(u.lost==='sword'||!u.hp||!enemy.hp){u.wind=null;return}
 if(u.hurt>0){w.t=0;w.tier=1}
 // Parried, and already let go: the shield comes down and the answer goes in at once.
 if(w.go&&w.kept&&u.cool<=0&&u.hurt<=0){blockInputs.clear();u.guard=0}
 if(guardingNow(u)){if(!w.kept&&w.t>0&&!atStake(u))loseCharge(u);else if(w.go&&!w.t&&blockInputs.size)u.wind=null;return}
 w.kept=false
 if(u.hurt>0||u.cool>0)return
 if(w.go){startSwing(u);u.wind=null;return}
 w.t+=dt
 const n=tierOf(u);if(n>w.tier){w.tier=n;w.at=time;beep(210*1.32**n,420*1.32**n,.12,.1+.02*n);if(n>2)noise(5200,2600,.08,.16)}
}
// A perfect parry, whatever it was that got parried.
function parried(u){
 u.stamina=Math.min(maxStamina,u.stamina+tick);u.charges=Math.min(kit().charges,u.charges+1);u.clash=.30
 if(u.wind)u.wind.kept=true
 if(kit().flow)u.flow=Math.min(kit().flow.most/kit().flow.step,u.flow+1)
}
const perfectText=u=>u.flow>1?'PERFECT x'+u.flow:'PERFECT'
const flowing=u=>kit().flow?u.flow*kit().flow.step:0
// A great blow, tier three or four, goes straight through a guard. It still has to reach them:
// not in the air, and not behind his back. What is not a guard (the bell, the gold light round
// someone changing) holds against anything.
function breaksGuard(u,o){
 if(!kit().tiers||u.tier<3)return false
 if(level===2){const d=(o.x-u.x)*u.dir;if(o.lift||d<=0||d>assassinGap+1)return false}
 if(level===9&&(!o.raged||['echo','crack'].includes(o.act.kind)))return false
 if(level===11&&o.act.kind==='asleep')return false
 if(level>=9)o.hitAt=level===9?[u.x+32,30]:level===11?[u.x+27,28]:[u.x+27,16]
 sparks(u.x+28,floor-20);noise(3600,300,.16,.34);beep(520,90,.16,.16,'square');return true
}
// With some weapons whatever he brings to its knees stays there longer, and while it is down
// cutting it costs him nothing.
const reeling=seconds=>seconds+(kit().stagger||0)
function staggered(o){
 const a=o.act
 switch(level){
  case 1:case 2:return !!comboTimes.length&&o.parries===comboTimes.length&&openingAt(o.clock)
  case 3:return mageStunned(o)
  case 4:return openingAt(o.clock)&&(o.staggered||!!comboTimes.length&&o.parries===comboTimes.length)
  case 5:case 6:return !!o.felled&&openingAt(o.clock)
  case 10:return a?.kind==='fallen'||!!a?.dazed&&a.t<a.end+a.rest
 }
 return ['fallen','stunned','stagger','stuck','dazed'].includes(a?.kind)
}
const freeCut=u=>!!kit().stagger&&!!enemy.hp&&staggered(enemy)
// Straight back, straight in, and out again.
function thrustPose(u){
 const move=moveOf(u),t=move.length-u.swing,last=lastCut(u),[y,angle]=kit().thrusts[u.combo],[wait,ease]=kit().settle
 const back=Math.min(1,t/(move.start*.5)),out=easeStep(t,move.start*.4,move.start+.012),home=easeStep(t,move.start+move.active+wait,move.start+move.active+wait+ease+(last?.06:0)),push=last?7:4
 const reach=Math.min(1,back)*(1-home)
 return {angle:angle+(kit().guard-angle)*home,aim:[1.6+(8.6-1.6)*out,y+(1-out)*1.2],progress:out,trail:out>.1,reach,lean:(-1.6*back*(1-out)+push*out)*(1-home),dip:(last?2:.6)*out*(1-home),lunge:(last?1.3:.7)*out*(1-home),thrust:true}
}
function drawThrust(u,swing,fade){
 const last=lastCut(u),[x,y]=swing.aim,a=swing.angle,L=kit().length,tip=x+Math.cos(a)*L,ty=y+Math.sin(a)*L,long=(last?30:19)*swing.progress*(1-fade),bright=u.boost||u.charges>0
 for(const [o,k,col] of [[0,1,'#ffffff'],[-1,.8,bright?sky:'#c2d5e5'],[1,.8,bright?sky:'#c2d5e5'],[-2,.45,bright?'#16caff':'#7f95b5'],[2,.45,bright?'#16caff':'#7f95b5']]){
  if(!last&&Math.abs(o)>1)continue
  for(let i=0;i<long*k;i++)box(round(tip+3-i),round(ty+o-Math.sin(a)*i),1,1,col)
 }
 if(fade<.5){const r=last?6:3;for(let i=-r;i<=r;i++){box(round(tip+2+i),round(ty),1,1,'#ffffff');if(Math.abs(i)<r*.7)box(round(tip+2),round(ty+i),1,1,'#ffffff')}}
}
// One pixel at a time in the blade's own directions, as the sword is.
function sampleBlade(angle,back,front,wide,at){
 const dx=Math.cos(angle),dy=Math.sin(angle),X=[-back*dx,front*dx],Y=[-back*dy,front*dy]
 for(let y=Math.floor(Math.min(...Y)-wide);y<=Math.ceil(Math.max(...Y)+wide);y++)for(let x=Math.floor(Math.min(...X)-wide);x<=Math.ceil(Math.max(...X)+wide);x++){
  const col=at(x*dx+y*dy,y*dx-x*dy);if(col)box(x,y,1,1,col)
 }
}
const greatHeat=[null,null,['#ffffff','#d8ecf8','#9fc0dc'],['#ffffff','#a8f4ff','#3cc8f0'],['#ffffff','#f4d0ff','#b070ff']]
function drawGreatsword(angle,charged,t){
 const u=player,w=u.wind,n=w&&w.t>0?tierOf(u):u.swing>0?u.tier:1,hot=greatHeat[n],L=weapons.great.length,pop=w?.at!==undefined?Math.max(0,1-(time-w.at)/.16):0
 // The air round it lights up a tier at a time.
 if(hot&&n>1||charged){const ring=(hot&&n>1?hot:greatHeat[3])[2],r=(n>1?1+n*.7:1.6)+2.4*pop,full=c.globalAlpha;sampleBlade(angle,0,L+r,4+r,(l,a)=>{const e=Math.abs(a)-2.4*Math.min(1,(L+1-l)/5);if(l<4||e>r||e<0)return;c.globalAlpha=full*(e<r*.5?.55:.25);return ring});c.globalAlpha=full}
 sampleBlade(angle,8,L,6,(l,a)=>{
  const e=Math.abs(a)
  if(l>=-7.6&&l<-5.4)return e<1.7?(a<0?'#f0b04c':'#8a5a2c'):null
  if(l>=-5.4&&l<3)return e<1?(Math.round(l)%2?'#5a2e24':'#96583a'):null
  if(l>=3&&l<5)return e<5.6?(e>4.4?'#5a3a24':a<0?'#ffe08c':'#b06c2c'):null
  const half=2.5*Math.min(1,(L-l)/5);if(l<5||e>half)return null
  if(hot&&n>1)return e<.7?hot[0]:a<0?hot[1]:hot[2]
  return e>half-.8?(a<0?'#fbffff':'#5e7494'):e<.6?'#6d83a2':a<0?'#d4e4f0':'#93a9c4'
 })
 if(n>2&&!reduced.matches)for(let i=0;i<n;i++){const l=7+(t*34+i*9)%(L-6),a=Math.sin(t*19+i*2)*4;box(round(Math.cos(angle)*l-Math.sin(angle)*a),round(Math.sin(angle)*l+Math.cos(angle)*a),1,1,hot[0])}
}
function drawEpee(angle,charged,t){
 const L=weapons.epee.length
 if(charged){const full=c.globalAlpha;sampleBlade(angle,0,L+2,3,(l,a)=>{if(l<4||Math.abs(a)>2.2*Math.min(1,(L+2-l)/6))return;c.globalAlpha=full*(Math.abs(a)<1.3?.6:.28);return '#16caff'});c.globalAlpha=full}
 sampleBlade(angle,4,L,5,(l,a)=>{
  const e=Math.abs(a)
  if(l>=-3.4&&l<-2)return e<1.2?'#f0b04c':null
  if(l>=-2&&l<1.6)return e<.8?'#6a3a24':null
  // A cup to keep his hand, open toward him.
  if(l>=1.4&&l<4.4){const r=3.7*Math.sqrt(Math.max(0,1-((l-1.4)/3.1)**2));return e<=r?(e>r-1.1?'#b06c2c':a<0?'#ffe08c':'#f0b04c'):null}
  if(l<4||e>(l<9?.95:.62)*Math.min(1,(L-l)+.5))return null
  return charged?'#ffffff':a<-.1?'#fbffff':'#b4c8dc'
 })
}
// The choice is his until the fight starts.
const arms=document.getElementById('arms')
function showArms(){
 for(const b of arms.children){const on=b.dataset.arm===weapon;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
 document.getElementById('verb').textContent=kit().verb
}
for(const b of arms.children){b.onclick=()=>{takeUp(b.dataset.arm);b.blur()}}
// The charge, at his feet where no thumb can cover it: four cells, the shut ones waiting on a parry.
const tierTint=['#ffb48a','#fff4cf','#67ddff','#d09cff']
function drawTiers(u){
 const w=u.wind,T=kit().times
 if(!kit().tiers||state!=='play'||finished()||!w&&!u.charges)return
 const gone=w?.lostAt!==undefined?Math.max(0,1-(time-w.lostAt)/.22):0,risk=w&&w.t>0&&!w.kept&&guardingNow(u),n=w?tierOf(u):0,cap=tierCap(u),x=round(u.x)-15,y=floor+5
 for(let i=0;i<4;i++){
  const on=!w||i>=cap?0:i<n?1:i===n?Math.max(0,Math.min(1,(w.t-T[i-1])/(T[i]-T[i-1]))):0,pop=w&&i===n-1&&w.at!==undefined&&time-w.at<.1?1:0
  c.globalAlpha=i>=cap?.45:1;box(x+i*8-1,y-1-pop,8,5+2*pop,'#080b15');box(x+i*8,y-pop,6,3+2*pop,i>=cap?'#2a2c44':'#3a3350');if(i>=kit().free&&i<cap&&on<1){box(x+i*8,y,6,1,tierTint[i])}
  if(on)box(x+i*8,y-pop,Math.max(1,round(6*on)),3+2*pop,risk&&i?'#8d93b0':tierTint[i])
  if(gone&&i<w.was){c.globalAlpha=gone;box(x+i*8,y+round(4*(1-gone)),6,3,'#8d93b0')}
 }
 c.globalAlpha=1
}
