const playerMaxHP=100,tick=10,maxStamina=50,punchBeats=[1,1.6,2.6]
const comboWindow=.65,slamWindow=.95
// The white flash on a blow that can be blocked is brightest this long before it lands.
// Where blows come too close together for that, it is given less.
const glintLead=.29,glintTight=.21
let comboTimes,slamTime,slamBeats,cycleTime,openingStart,openingLength
function chooseAttack(){
 if(level===15)return startCaptain(enemy)
 if(level===14)return startKraken(enemy)
 if(level===13)return startBosun(enemy)
 if(level===12)return startCrab(enemy)
 if(level===11)return startMimic(enemy)
 if(level===10)return startWyvern(enemy)
 if(level===9)return startHermit(enemy)
 if(level===8)return startGorgon(enemy)
 if(level===7)return startDjinn(enemy)
 if(level===6)return scheduleWolves(enemy)
 if(level===5)return scheduleDuelist(enemy)
 if(level===4)return scheduleGolem(enemy)
 if(level===3)return startMageCycle(enemy)
 if(level===2)return scheduleAssassin()
 const slam=enemy.streak>=2?!enemy.lastSlam:Math.random()<.5
 enemy.streak=slam===enemy.lastSlam?enemy.streak+1:1
 enemy.lastSlam=slam
 scheduleAttack(slam)
}
function scheduleAttack(slam){
 enemy.parries=0
 comboTimes=slam?[]:punchBeats
 slamTime=slam?1:Infinity
 slamBeats=slam?[slamTime]:[]
 openingStart=slam?slamTime:punchBeats[2]+.18
 openingLength=slam?slamWindow:comboWindow
 cycleTime=openingStart+openingLength+.15
}
function slamPhase(o){
 return o.clock-slamTime
}
function stunned(o){
 return o.parries===punchBeats.length&&o.clock>=openingStart&&openingAt(o.clock)
}
function openingAt(t){
 // The ogre drops his guard as soon as he commits to anything, so there are cuts to be had
 // between his blows. Recovery is still timed from the last one.
 const start=level!==1?openingStart:slamBeats.length?slamTime-windup:comboTimes[0]-punchWindups[0]
 return t>=start&&t<openingStart+openingLength
}
const jumpSpeed=168,riseGravity=478,fallGravity=530
const guardWindow=.34,guardCooldown=.18,parryReset=.3
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const ui=id=>document.getElementById(id)
let enemy,player,audio,muted=false,time=0,impact,power,hitDir,freeze,particles,numbers
let shakeAge=1,shakeStrength=0,slamAge=1
let impactAge=1,moveHit=0,state='ready',message='',messageTime=0,viewHeight
const deathDuration=1.05,victoryPause=.35
// Long enough that the last few frantic taps of a fight cannot skip the screen.
function resultReady(){return endAge()>=(player.hp?.9:.5)}
let deathAge=0,rageAge=Infinity
function finished(){return !player.hp||!enemy.hp}
function beep(freq,end,len,vol=.075,type='triangle'){
 if(!audio||muted)return
 let o=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime
 o.type=type;o.frequency.setValueAtTime(freq,a);o.frequency.exponentialRampToValueAtTime(end,a+len)
 g.gain.setValueAtTime(vol,a);g.gain.exponentialRampToValueAtTime(.0001,a+len)
 o.connect(g);g.connect(audio.destination);o.start();o.stop(a+len)
}
function unlock(){if(muted||!window.AudioContext)return;audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}
function resizeDisplay(){
 const rect=canvas.getBoundingClientRect()
 if(canvas.width===round(rect.width*devicePixelRatio)&&canvas.height===round(rect.height*devicePixelRatio)&&viewHeight)return
 canvas.width=Math.max(1,round(rect.width*devicePixelRatio))
 canvas.height=Math.max(1,round(rect.height*devicePixelRatio))
 display.imageSmoothingEnabled=false
 viewHeight=round(worldWidth*rect.height/rect.width)
 scene.width=worldWidth*arenaScale;scene.height=viewHeight*arenaScale
 c.scale(arenaScale,arenaScale)
}
new ResizeObserver(resizeDisplay).observe(canvas)
window.addEventListener('resize',resizeDisplay)
resizeDisplay()
function noise(hz,end,duration,volume){
 if(!audio||muted)return
 const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate)
 const samples=buf.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),now=audio.currentTime
 src.buffer=buf;filter.type='bandpass';filter.Q.value=.85
 filter.frequency.setValueAtTime(hz,now)
 filter.frequency.exponentialRampToValueAtTime(end,now+duration)
 gain.gain.setValueAtTime(0,now)
 gain.gain.linearRampToValueAtTime(volume,now+.004)
 gain.gain.exponentialRampToValueAtTime(.0001,now+duration)
 src.connect(filter);filter.connect(gain);gain.connect(audio.destination);src.start()
}
// Inharmonic steel partials with a short impact and a longer ringing tail.
function ringSteel(release=false){
 if(!audio||muted)return
 const now=audio.currentTime
 for(const [hz,level,decay] of [[734,.115,.35],[1559,.073,.48],[2393,.045,.27],[4067,.033,.14]]){
  const osc=audio.createOscillator(),amp=audio.createGain()
  osc.frequency.setValueAtTime(hz*(release?.68:1),now)
  amp.gain.setValueAtTime(0,now)
  amp.gain.linearRampToValueAtTime(level,now+.003)
  amp.gain.exponentialRampToValueAtTime(.0001,now+decay)
  osc.connect(amp);amp.connect(audio.destination);osc.start(now);osc.stop(now+decay)
 }
 noise(6100,2300,.056,.44)
 beep(release?152:245,52,.105,.22,'triangle')
}
function updateEffects(dt){
 watchWear(enemy)
 impactAge+=dt;player.hurtAge+=dt
 player.rush=Math.max(0,player.rush-dt/.1)
 if(level===15)updateCaptain(enemy,dt)
 if(level===14)updateKraken(enemy,dt)
 if(level===13)updateBosun(enemy,dt)
 if(level===12)updateCrab(enemy,dt)
 if(level===11)updateMimic(enemy,dt)
 if(level===10)updateWyvern(enemy,dt)
 if(level===9)updateHermit(enemy,dt)
 if(level===8)updateGorgon(enemy,dt)
 if(level===7)updateDjinn(enemy,dt)
 if(level===6)updateWolves(enemy,dt)
 if(level===5)updateDuelistEffects(enemy,dt)
 if(level===4)updateGolemEffects(enemy,dt)
 if(level===3)updateMage(enemy,dt)
 if(level===2)updateShadowLeaks(enemy,dt)
 if(enemy.looseArmor&&(enemy.looseArmor.age+=dt)>=.86)enemy.looseArmor=null
 for(let s of particles){
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=260*dt;s.life-=dt
  if(s.y>floor){s.y=floor;s.vy=-Math.abs(s.vy)*.55}
 }
 particles=particles.filter(s=>s.life>0)
 for(const n of drifting)n.age+=dt
 drifting=drifting.filter(n=>n.age<driftTime)
 for(let n of numbers)n.age+=dt
 numbers=numbers.filter(n=>n.age<.43)
}
function damageText(){
 c.textAlign='center';c.strokeStyle=ink;c.lineWidth=2
 for(const n of numbers){
  const x=round(n.x+n.dir*13*n.age),y=round(n.y-12*(1-(1-n.age/.43)**3))
  c.font=(n.value>=20?16:12)+'px Jersey'
  c.globalAlpha=Math.min(1,(.43-n.age)*8)
  c.strokeText(n.value,x,y);c.fillStyle=n.value>=20?gold:ivory;c.fillText(n.value,x,y)
 }
 c.globalAlpha=1
}

for(const [name,n] of [['hp',playerMaxHP/tick],['stamina',maxStamina/tick]])for(let i=0;i<n;i++)ui(name).append(document.createElement('i'))
function hud(){
 for(const [name,value,max] of [['hp',player.hp,playerMaxHP],['stamina',player.stamina,maxStamina]]){
  Array.from(ui(name).children).forEach((el,i)=>{
   el.classList.toggle('on',i*tick<value)
   el.style.setProperty('--fill',Math.max(0,Math.min(1,value/tick-i))*100+'%')
  })
  ui(name==='hp'?'healthValue':'staminaValue').textContent=value+' / '+max
 }
 ui('bossValue').textContent=enemy.hp+' / '+bossMaxHP
 for(const bar of ui('boss').querySelectorAll('i,b'))bar.style.width=enemy.hp/bossMaxHP*100+'%'
 // The hermit's bell is the gold end of his bar, with a notch for each rhythm. It runs down
 // with the rest: the bar is only ever uncovered from the right.
 const bellBar=ui('bellBar');bellBar.hidden=level!==9
 if(level===9){
  const bell=crackLoss*hermitRhythms.length,skin=bossMaxHP-bell
  bellBar.style.left=skin/bossMaxHP*100+'%';bellBar.style.setProperty('--spent',100*(1-Math.max(0,enemy.hp-skin)/bell)+'%')
 }
 if(level===6)packHud()
 ui('hp').classList.toggle('low',player.hp>0&&player.hp<=30)
 // Only looks switched off, so that a tap can still say why it won't work.
 for(const [name,cost] of [['block',tick],['attack',swingPrice(player)],['jump',jumpCost]]){const spent=player.stamina<cost&&state==='play'&&!finished();ui(name).classList.toggle('spent',spent);ui(name).setAttribute('aria-disabled',spent)}
}
// Everything he does draws on the same stamina. A perfect parry gives ten back, and so
// does breaking one of the mage's crystals.
// A blow with a parry behind it swings itself.
const swingPrice=u=>freeCut(u)?0:kit().tiers?(u.wind&&tierOf(u)>2?0:kit().cost):u.charges>0?0:kit().cost
let jumpCost=10,regenTime=.15
function spendStamina(u,cost){
 if(u.stamina<cost){
  if(messageTime<=0||message!=='ENRAGED')note('NO STAMINA',.6)
  beep(150,95,.1,.12);return false
 }
 u.stamina-=cost;u.regen=0;hud();return true
}
const blockInputs=new Set()
function guardingNow(u){
 return u.stamina>=tick&&u.lost!=='shield'&&(u.guard>0||blockInputs.size>0)
}
function enraged(o){return level===1&&o.hp<=bossMaxHP/2}
function bossSpeed(){return level===4?golemSpeed(enemy):enraged(enemy)?1.25:1}
const requestedLevel=Number(new URLSearchParams(location.search).get('level'))
// Every boss keeps the number it was built with, which is what the code calls its level.
// This is the order he meets them in. To move a boss, move its number.
const bossOrder=[1,2,3,4,7,6,8,5,9,10,11,12,13,14,15]
const placeOf=boss=>bossOrder.indexOf(boss)+1
const initialLevel=bossOrder[requestedLevel-1]??1
const bossNames=['Ogre Brute','Elven Assassin','Skeletal Mage','Stone Golem','Spectral Duelist','Twin Wolves','Storm Djinn','Gorgon Seer','Bell Hermit','Red Wyvern','Treasure Chest','Reef Crab','Drowned Bosun','Drowned Kraken','Dread Captain']
// Set to true to show the parry tip and the line of lore under READY?
const introLines=false
const bossLore=[
 'He ate the gatekeeper, then took his job',
 'Her last target never turned around',
 'He died centuries ago and kept studying',
 'He guards a king nobody remembers',
 'Even death could not end his last duel',
 'They have never hunted alone',
 'He broke his chains and kept the storm',
 'Every statue here once carried a sword',
 'He answers the bell so nobody else has to',
 'The castle was his by the time it stopped burning',
 'The treasury has not been robbed in years',
 'It is wearing what the last thief left in',
 'He was told to wait with the boat',
 'It has never let one of his ships go home',
 'He is missing one coin'
]
const lastLevel=bossOrder[bossOrder.length-1],nextBoss=()=>bossOrder[placeOf(level)]
let level=initialLevel,startX,bossMaxHP
const entryX=-26,walkSpeed=58,sprintSpeed=270
function reset(walkIn=false,nextLevel=level){
 level=nextLevel
 const name=bossNames[level-1]
 startX=level===15?captainKnight:level===14?krakenKnight:level===13?bosunKnight:level===12?crabKnight:level===11?mimicKnight:level===10?wyvernKnight:level===9?hermitKnight:level===8?gorgonKnight:level===7?djinnKnight:level===6?62:level===5?38:level===4?38:level===3?54:level===2?(worldWidth-assassinGap)/2:44
 bossMaxHP=[500,350,400,600,550,2*wolfHP,djinnHP,gorgonHP,hermitHP,wyvernHP,mimicHP,crabHP,bosunHP,krakenHP,captainHP][level-1]
 ui('bossName').textContent=name.toUpperCase()
 ui('stage').textContent='LEVEL '+placeOf(level)
 ui('boss').hidden=level===6;ui('pack').hidden=level!==6
 canvas.setAttribute('aria-label','Level '+placeOf(level)+'. '+name+'. J to attack, K to block, Space to jump. Jump over red attacks.')
 leaving=false;stopTune()
 deathAge=0;rageAge=Infinity;shadowRemains=null;golemRubble=null;golemChips=[];golemFlare=9;duelistAsh=null;ghostShards=[];fallenArmour=[];embers=[];emberDebt=0;snowPuffs=[];stormBits=[];gorgonBits=[];hermitBits=[];wyBits=[];mimicBits=[];crabBits=[];bosunBits=[];krakenBits=[];captainBits=[];seaCoinTaken=0;mageSmoke=[];mageWaves=[];mageSpent=[];magePages=[0,1,2,3].map(()=>({a:0}));gorgonRuin=null;stoneKnight=null
 blockInputs.clear()
 player={x:walkIn&&!reduced.matches?entryX:startX,y:floor,dir:1,hp:playerMaxHP,stamina:maxStamina,regen:0,guard:0,guardCool:0,guardAge:Infinity,sharp:true,clash:0,stunFlash:false,charges:0,boost:false,
  hurt:0,hurtAge:Infinity,hurtPower:0,jumping:false,rushing:false,rush:0,landAge:1,landForce:0,phase:0,gait:0,vy:0,floor:true,swing:0,cool:0,attackQueued:false,hit:false,combo:0,chain:0,wind:null,tier:1,flow:0,aloft:0}
 enemy={hp:bossMaxHP,x:level===2?startX+assassinGap:84,deck:[],lift:0,dir:-1,clock:0,lastSlam:null,streak:0}
 if(level===3)Object.assign(enemy,{x:86,crystals:mageCrystalCount,rotation:0,phaseTwo:false,attacks:[],broken:null})
 if(level===4)Object.assign(enemy,{x:98,wake:0,cracks:0,closing:9,crackAge:9,molten:false,rage:0,roar:false,staggered:false,attack:null,attacks:[]})
 if(level===5)Object.assign(enemy,{x:104,wake:0,lost:{},trail:null,felled:null,stage:0,taught:-1,blades:0,bladeAge:[],flare:9,summoning:null,broken:null,attack:null,attacks:[]})
 if(level===15)Object.assign(enemy,{x:captainX,act:null,part:0,taught:-1,tide:0,dawn:0,bag:[],last:'',was:null,jolt:9,surge:9,hitAt:[0,0]})
 if(level===14)Object.assign(enemy,{x:krakenX,act:null,deck:0,slide:9,shown:null,raged:false,bag:[],last:'',sets:0,turns:0,stares:0,dark:0,glare:9,was:null,jolt:9,surge:9,sting:9,hitAt:[0,0]})
 if(level===13)Object.assign(enemy,{x:bosunX,act:null,raged:false,bag:[],last:'',throws:0,swings:0,was:null,wasAnchor:null,jolt:9,surge:9,hitAt:[0,0]})
 if(level===12)Object.assign(enemy,{x:crabX,act:null,raged:false,loot:null,posed:null,from:null,shown:null,duels:0,gloats:0,prised:0,bag:[],last:'grab',sets:0,jolt:9,knock:9,surge:9,hitAt:[0,0]})
 if(level===11)Object.assign(enemy,{x:mimicX,act:null,raged:false,bag:[],last:'gold',sets:0,shots:[],flown:[],jolt:9,snap:9,knock:9,surge:9,spat:9,hitAt:[0,0]})
 if(level===10)Object.assign(enemy,{x:wyvernX,turn:0,act:null,raged:false,shots:[],born:time,jolt:9,surge:9,spat:9,hitAt:[0,0]})
 if(level===9)Object.assign(enemy,{x:hermitX,turn:0,act:null,raged:false,cracks:0,rings:[],bellHit:9,jolt:9,hitAt:[0,0]})
 if(level===8)Object.assign(enemy,{x:gorgonX,turn:0,act:null,raged:false,stone:Array(8).fill(0),setAge:Array(8).fill(9),grown:0,sprout:0,trail:0,jolt:9,hitAt:[0,0]})
 if(level===7)Object.assign(enemy,{x:djinnX,fistX:0,turn:0,act:null,orbs:[],raged:false,swing:-9,flash:9,hole:9,holeAt:[0,-50],bolt:9,quake:9,jolt:9,surge:9,sky:[],nextBolt:1.2,hitAt:[0,0]})
 if(level===6)Object.assign(enemy,{x:116,wake:0,turns:0,phrase:'',attacks:[],howling:null,felled:null,wolves:[0,1].map(coat=>({coat,hp:wolfHP,side:1-coat,base:1-coat,deck:[],struck:9}))})
 scheduleAttack(false)
 slamAge=1;shakeAge=1;shakeStrength=0;power=10;impact=freeze=messageTime=0;impactAge=1;hitDir=1;particles=[];numbers=[];drifting=[]
 state='ready';showArms();hud();ui('hint').textContent='Tap Attack to begin'
}
// Words hold still while they are news, then float up and fade. One that is cut
// short by the next drifts off out of its way.
let drifting=[]
const driftTime=.45
function note(text,duration=.4){
 releaseNote();message=text;messageTime=duration
}
function releaseNote(){
 if(messageTime>0)drifting.push({text:message,age:0})
 messageTime=0
}
function noteColor(text){
 return /^(PERFECT|COUNTER|SPLIT OPEN|TIER)/.test(text)?sky:['STAGGERED','BLOCK','NO STAMINA'].includes(text)?gold:'#ff8787'
}
function drawNotes(){
 const low=level===5||level>=7,y=viewHeight*.78-(low?42:60),x=low?34:72
 for(const n of drifting){
  const f=n.age/driftTime
  c.globalAlpha=1-f*f
  label(n.text,y-(reduced.matches?0:round(15*(1-(1-f)**2))),noteColor(n.text),10,x)
 }
 c.globalAlpha=1
 if(messageTime>0)label(message,y,noteColor(message),10,x)
}
function sparks(x,y){
 for(let i=0;i<10;i++){
  const angle=i*Math.PI/5
  particles.push({x,y,vx:Math.cos(angle)*54,vy:Math.sin(angle)*54-22,life:.16})
 }
}
function startSwing(u){
  u.attackQueued=false
  // Answering the hermit's bell is free.
  if(!(level===9&&bellListening(enemy))&&!spendStamina(u,swingPrice(u)))return
  u.tier=kit().tiers?tierOf(u):1
  u.combo=kit().tiers?+(u.tier>2):u.chain>0?(u.combo+1)%kit().moves.length:0
  // Already overhead if he is at the top of a jump, so it comes down from there.
  u.aloft=kit().tiers&&!u.floor?Math.min(1,(floor-u.y)/18)*easeStep(u.vy,-95,20):0
  const move=moveOf(u)
  u.chain=lastCut(u)?0:kit().chain
  u.swing=move.length;u.cool=move.cool;u.hit=false;u.boost=false
  kit().tiers?noise(1500-180*u.tier,160,.24,.3+.05*u.tier):kit().thrusts?noise(5200,1900,.08,.2):noise(2950,410,.13,.25)
  if(level===9)echoSwing(enemy)
}
function beginFight(){
 player.x=startX;player.gait=0;enemy.clock=0
 chooseAttack();state='play'
}
function press(key,source){
 unlock()
 if(finished()){
  if(resultReady()){
   leave()
  }
  return
 }
 if(state==='paused'){state='play';return}
 if(state==='ready'){
  if(key!=='j'||player.rushing)return
  // Attacking mid-entrance sprints the rest of the way before the fight starts.
  if(player.x<startX){player.rushing=true;noise(1500,380,.22,.2)}
  else beginFight()
  return
 }
 const u=player
 if(key==='k'&&u.lost==='shield'||key==='j'&&u.lost==='sword'){
  if(messageTime<=0||message!=='ENRAGED')note(u.lost==='shield'?'NO SHIELD':'NO SWORD',.6)
  beep(150,95,.1,.12);return
 }
 if(key==='k'&&u.stamina<tick){
  if(messageTime<=0||message!=='ENRAGED')note('NO STAMINA',.6)
  beep(150,95,.1,.12)
 }else if(key==='k'){
  u.attackQueued=false
  if(blockInputs.size||u.guardCool>0){
   if(source){blockInputs.add(source);u.swing=0;u.boost=false}
   return
  }
  if(source)blockInputs.add(source)
  // Raising the shield again straight after a miss still blocks, but only a
  // deliberate press can parry. Otherwise mashing would parry everything.
  u.sharp=u.guardAge>=parryReset
  u.guardAge=0
  u.guard=guardWindow;u.guardCool=guardCooldown;u.swing=0;u.boost=false
  noise(1900,430,.08,.12)
 }else if(key==='j'&&kit().tiers&&!(level===9&&bellListening(enemy))){
  if(u.stamina<swingPrice(u)&&!u.charges)spendStamina(u,kit().cost);else windUp(u,source)
 }else if(key==='j'&&!guardingNow(u)){
  if(u.cool<=0)startSwing(u)
  else if(u.cool<=.11)u.attackQueued=true
 }else if(key===' '&&u.floor){
  u.attackQueued=false
  if(!spendStamina(u,jumpCost))return
  u.jumping=true;u.vy=-jumpSpeed;u.floor=false
  beep(210,490,.12)
 }
}
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.key,e.pointerId)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{blockInputs.delete(e.pointerId);if(b.dataset.key==='j')letFly(e.pointerId)}
 b.onclick=e=>{if(e.detail===0){press(b.dataset.key);letFly()}}
}
onkeydown=e=>{
 const key=e.key.toLowerCase()
 if(state==='ready'&&['1','2','3'].includes(key)&&!e.repeat)return takeUp(Object.keys(weapons)[key-1])
 if(!['j','k',' '].includes(key))return
 e.preventDefault()
 if(!e.repeat){press(key,"keyboard");document.querySelector('[data-key="'+key+'"]').classList.add('down')}
}
onkeyup=e=>{
 const key=e.key.toLowerCase()
 if(key==='k')blockInputs.delete('keyboard')
 if(key==='j')letFly('keyboard')
 for(const b of document.querySelectorAll('button'))if(b.dataset.key===key)b.classList.remove('down')
}
onblur=()=>{
 player.rushing=false
 player.attackQueued=false;player.wind=null
 if(state==='play'&&!finished())state='paused'
 blockInputs.clear()
 document.querySelectorAll('button').forEach(b=>b.classList.remove('down'))
}
function hitEffects(x,y,dir,value,contactX,contactY){
 noise(5400,750,.048,.48);beep(value>10?140:215,37,.16,.25)
 numbers.push({x,y,dir,age:0,value})
 sparks(contactX,contactY)
}
function strike(u){
 u.hit=true
 if(warded(enemy))return turnAside(enemy)
 if(level===15){
  if(!captainContact(u,enemy)){u.hit=false;return}
  captainStruck()
 }else if(level===14){
  if(!krakenContact(u,enemy)){u.hit=false;return}
  krakenStruck(enemy)
 }else if(level===13){
  if(!bosunContact(u,enemy)){u.hit=false;return}
  bosunStruck()
 }else if(level===12){
  const met=crabContact(u,enemy)
  const through=met==='shut'&&breaksGuard(u,enemy)
  if(met==='shut'&&!through)return crabClang(enemy)
  if(met!=='open'&&!through){u.hit=false;return}
  crabStruck(enemy)
 }else if(level===11){
  const met=mimicContact(u,enemy)
  const through=met==='shut'&&breaksGuard(u,enemy)
  if(met==='shut'&&!through)return mimicClang(enemy)
  if(met!=='open'&&!through){u.hit=false;return}
  mimicStruck(enemy)
 }else if(level===10){
  if(!wyvernContact(u,enemy)){u.hit=false;return}
 }else if(level===9){
  if(!hermitContact(u,enemy)&&!breaksGuard(u,enemy))return hermitClank(enemy)
 }else if(level===8){
  if(!gorgonContact(u,enemy)){u.hit=false;return}
 }else if(level===7){
  if(!djinnContact(u,enemy)){u.hit=false;return}
 }else if(level===6){
  // Keep looking for the rest of the cut, in case it leaps onto the blade.
  if(!wolfInReach(u,enemy)){u.hit=false;return}
 }else if(level===3){
  if(!mageContact(u,enemy))return
 }else if(level<4&&!openingAt(enemy.clock)&&!breaksGuard(u,enemy)){
  if(level===2&&Math.abs(enemy.x-u.x)>assassinGap+1)return
  note('GUARDED',.26)
  sparks(enemy.x+enemy.dir*(level===2?6:16),floor-17)
  noise(1800,480,.07,.21);beep(190,85,.09,.09)
  return
 }
 u.boost=kit().tiers?u.tier>2:u.charges>0
 // A parry is not used up on something that could be cut for nothing.
 if(u.boost&&!freeCut(u))u.charges=kit().tiers?0:u.charges-1
 const move=moveOf(u)
 if(kit().tiers&&u.tier>2){shakeAge=0;shakeStrength=u.tier}
 landBlow(u,kit().tiers?kit().tiers[u.tier-1]:move.power+(u.boost?kit().bonus:0)+flowing(u))
}
// Takes it off him, and sees to everything that follows from that.
function landBlow(u,raw){
 const move=moveOf(u);hitDir=u.dir;moveHit=kit().moves[u.combo].feel??u.combo;power=raw
 if(level===4)power=golemContact(u,enemy,power)
 if(level===6)power=woundWolf(enemy,power)
 power=Math.min(enemy.hp,power)
 const wasRed=enraged(enemy),wasHigh=enemy.hp>bossMaxHP/2
 const previousStage=armorStage(enemy.hp)
 enemy.hp-=power;hud()
 if(level===4&&!enemy.hp)dropBoulder(enemy)
 if(level===3&&!enemy.hp)cutSpells(enemy)
 if(level===10&&!enemy.hp)endWyvern(enemy)
 if(level===11&&!enemy.hp)endMimic(enemy)
 if(level===15&&!enemy.hp)endCaptain(enemy)
 if(level===14&&!enemy.hp)endKraken(enemy)
 if(level===13&&!enemy.hp)endBosun(enemy)
 if(level===12&&!enemy.hp)endCrab(enemy)
 const melting=level===4&&enemy.hp&&enemy.hp<=meltHP&&!enemy.molten
 if(melting)meltGolem(enemy)
 const roused=level===5?enemy.hp&&rouseDuelist(enemy):level===6?bereave(enemy):enemy.hp&&(level===8?rouseGorgon(enemy):level===7&&rouseDjinn(enemy))
 if(level>=7)enemy.jolt=0
 const stage=armorStage(enemy.hp)
 if(level===1&&stage>previousStage&&stage>=2){
  const side=stage===2?-1:1
  const {root}=ogrePose(enemy,impact,hitDir,moveHit).arms.find(a=>a.side===side)
  enemy.looseArmor={age:0,x:enemy.x+enemy.dir*root[0],y:root[1],dir:side*enemy.dir}
  noise(3600,420,.19,.23)
 }
 if(level===3&&wasHigh&&enemy.hp&&enemy.hp<=bossMaxHP/2)enrageMage(enemy)
 const raging=!wasRed&&enraged(enemy)
 if(raging){
  rageAge=0
  noise(3200,600,.48,.15)
 }
 impactAge=0;impact=.24;freeze=move.stop
 if(u.boost){
  ringSteel(true);shakeAge=0;shakeStrength=level===4&&enemy.staggered?2.8:1.7
  note(level===4&&enemy.hp&&enemy.staggered?'SPLIT OPEN':kit().tiers?'TIER '+u.tier:'COUNTER +'+(kit().bonus+flowing(u)),level===4?.6:.34)
 }
 if(melting){shakeAge=0;shakeStrength=4}
 if((melting||raging||(level===3&&!rageAge))&&enemy.hp)note('ENRAGED',1.1)
 if(level===5)hurtDuelist(enemy,power)
 // The djinn's comes a moment later, with the lightning, and the Gorgon's with her scream.
 if(roused&&level<7)note('ENRAGED',1.1)
 hitEffects(level>=7?enemy.hitAt[0]:enemy.x,floor-(level>=7?enemy.hitAt[1]:level===6?44:level===5?74:level===4?80:level===3?33+enemy.lift:level===2?33:52),-hitDir,power,level>=6?u.x+26:enemy.x-u.dir*(level===2?5:15),u.y-10)
}
function incoming(amount,red,comboHit=true){
 const u=player
 if(!red&&guardingNow(u)){
  const perfect=u.sharp&&u.guard>=guardWindow-kit().window
  if(!perfect){u.metAt=time;u.flow=0;if(u.wind)u.wind.kept=false}
  // A shield that met a blow is ready to parry the next one.
  u.guardAge=Infinity
  u.guard=0
  shakeAge=0;shakeStrength=perfect?2.6:1.5
  if(perfect){
   u.stunFlash=comboHit&&++enemy.parries===comboTimes.length
   const felled=u.stunFlash&&level>=5
   if(felled)level===6?fellWolf(enemy):fellDuelist(enemy)
   else if(u.stunFlash){
    const bonus=reeling(level===4?.3:comboWindow)
    openingLength+=bonus
    cycleTime+=bonus
   }
   parried(u)
   felled?note('STAGGERED',1.2):note(perfectText(u),.45);sparks(u.x+u.dir*2,u.y-9)
   ringSteel();freeze=.058
   if(level===3&&!u.floor&&enemy.crystals>0)breakCrystal(enemy)
  }else{
   u.stamina-=tick;if(u.stamina<tick)blockInputs.clear();u.regen=0;note('BLOCK',.25);beep(380,160,.09,.15)
  }
 }else{
  const loss=Math.min(u.hp,amount)
  u.attackQueued=false
  u.hp-=loss;u.guard=0
  u.hurt=.24;u.hurtAge=0;u.hurtPower=amount
  freeze=moves[amount>=20?2:0].stop
  const backstab=level===2&&red
  shakeAge=0;shakeStrength=backstab?4.5:amount>=20?2.6:1.5
  if(backstab){freeze=.08;beep(130,32,.18,.26)}
  const source=level===2?-enemy.dir:level===6&&red?-1:u.dir
  u.hitFrom=source
  hitEffects(u.x,u.y-28,-source,loss,u.x+source*3,u.y-10)
 }
 hud()
}
function advanceBoss(dt){
 const before=enemy.clock
 // Enrage speeds up the attack, but not the final slam recovery.
 const speed=bossSpeed()
 let next=before+dt*speed
 if(slamBeats.length&&speed>1&&next>=openingStart&&before<openingStart+slamWindow){
  const untilImpact=Math.max(0,(openingStart-before)/speed)
  next=Math.max(before,openingStart)+(dt-untilImpact)
 }
 enemy.clock=next%cycleTime
 if(enemy.clock<before){
  chooseAttack()
 }
 const crossed=t=>before<t&&enemy.clock>=t
 for(const beat of comboTimes){
  if(crossed(beat-.36))beep(240,370,.09,.065)
  if(crossed(beat)&&player.y>floor-20)incoming(beat===comboTimes[2]?20:10,false)
 }
 for(const beat of slamBeats){
  if(crossed(beat-windup))noise(120,700,.55,.18)
  if(crossed(beat)){
   slamAge=0
   noise(800,75,.32,.6);beep(108,29,.26,.3)
   if(player.y>floor-waveHeight)incoming(20,true)
  }
 }
}
function step(dt){
 advanceCurtain(dt)
 if(state==='ready'){
  time+=dt
  if(level===10)readyWyvern(enemy,dt)
  if(player.x<startX){
   const u=player,from=u.x
   u.x=Math.min(startX,from+(u.rushing?sprintSpeed:walkSpeed)*dt)
   // Bounding strides keep the sprint readable instead of a blur of feet.
   u.phase=(u.phase+(u.x-from)/(strideLength*(u.rushing?2.6:1)))%1
   u.gait=Math.min(1,(startX-u.x)/5)
   u.rush=Math.max(0,Math.min(1,u.rush+(u.rushing?dt/.05:-dt/.1)))
   if(u.rushing&&u.x===startX){
    // Dig in on arrival: squash, dust and straight into the fight.
    u.rushing=false;u.landAge=0;u.landForce=.8
    beginFight()
   }
  }
 }
 if(state!=='play')return
 updateEffects(dt);shakeAge+=dt;slamAge+=dt
 if(finished()){
  if(level===4&&!enemy.hp&&deathAge<.35&&deathAge+dt>=.35){
   shakeAge=0;shakeStrength=3.4
   noise(700,60,.6,.4);beep(90,30,.4,.2)
  }
  if(level===1&&!enemy.hp&&deathAge<ogreKnees&&deathAge+dt>=ogreKnees){shakeAge=0;shakeStrength=1.4;noise(420,90,.12,.22)}
  if(level===1&&!enemy.hp&&deathAge<ogreLanding&&deathAge+dt>=ogreLanding){
   shakeAge=0;shakeStrength=3
   noise(650,90,.17,.34)
   sparks(enemy.x-12,floor-2);sparks(enemy.x+22,floor-2)
  }
  if(level===5&&!enemy.hp&&deathAge<helmBreak&&deathAge+dt>=helmBreak)breakHelm(enemy)
  if(level===5&&!enemy.hp&&deathAge<ashStart&&deathAge+dt>=ashStart){noise(900,4200,1.1,.22);beep(740,1480,.9,.07);beep(494,988,1,.06)}
  if(level===2&&!enemy.hp&&deathAge<dissolveStart&&deathAge+dt>=dissolveStart)noise(1300,140,.75,.2)
  if(!player.hp&&level!==8&&deathAge<.43&&deathAge+dt>=.43){
   shakeAge=0;shakeStrength=1.4
   noise(2800,90,.17,.34)
   sparks(player.x+2,floor-2)
  }
  if(!player.hp&&level!==8&&deathAge<heroSlump&&deathAge+dt>=heroSlump){shakeAge=0;shakeStrength=1.8;noise(1500,80,.2,.3);beep(120,46,.14,.14)}
  const before=endAge()
  deathAge+=dt
  if(before<0&&endAge()>=0)beginEnding()
  // The pause on the last blow has to run out too, or whatever waits on it never moves.
  impact=Math.max(0,impact-dt);freeze=Math.max(0,freeze-dt)
  player.hurt-=dt;player.clash-=dt;player.swing-=dt
  if((player.hp||level===8)&&!player.floor){
   player.vy+=fallGravity*dt;player.y=Math.min(floor,player.y+player.vy*dt)
   player.floor=player.y===floor
  }
  if(player.hp&&endAge()>=0){time+=dt;advanceVictor(dt)}
  return
 }
 rageAge+=dt
 if(freeze>0){freeze-=dt;return}
 time+=dt;impact=Math.max(0,impact-dt)
 if(messageTime>0&&messageTime<=dt)releaseNote();else messageTime-=dt
 const u=player
 for(const k of ['guard','guardCool','clash','swing','cool','chain','hurt'])u[k]-=dt
 u.guardAge+=dt
 if(u.attackQueued&&u.cool<=0&&!guardingNow(u))startSwing(u)
 advanceWind(u,dt)
 if(u.stamina<maxStamina&&(u.regen+=dt)>=regenTime){
  u.stamina++;u.regen-=regenTime;hud()
 }
 u.landAge+=dt
 if(!u.floor){
  u.vy+=(u.vy<0?riseGravity:fallGravity)*dt;u.y+=u.vy*dt
  if(u.y>=floor){
   u.landAge=0;u.landForce=Math.min(1,u.vy/jumpSpeed)
   u.jumping=false;u.floor=true;u.vy=0;u.y=floor
  }
 }
 if(level===15)advanceCaptain(enemy,dt)
 else if(level===14)advanceKraken(enemy,dt)
 else if(level===13)advanceBosun(enemy,dt)
 else if(level===12)advanceCrab(enemy,dt)
 else if(level===11)advanceMimic(enemy,dt)
 else if(level===10)advanceWyvern(enemy,dt)
 else if(level===9)advanceHermit(enemy,dt)
 else if(level===8)advanceGorgon(enemy,dt)
 else if(level===7)advanceDjinn(enemy,dt)
 else if(level===6)advanceWolves(enemy,dt)
 else if(level===5)advanceDuelist(enemy,dt)
 else if(level===4)advanceGolem(enemy,dt)
 else if(level===3)advanceMage(enemy,dt)
 else if(level===2)advanceAssassin(dt)
 else{advanceBoss(dt);u.dir=enemy.x<u.x?-1:1}
 const move=moveOf(u),age=move.length-u.swing
 if(u.hp&&!u.hit&&age>=move.start&&age<move.start+move.active&&u.y>=floor-39)strike(u)
 if(u.hurt>0)u.flow=0
}
function redAttack(){
 if(level===15)return captainDanger(enemy)
 if(level===14)return krakenDanger(enemy)
 if(level===13)return bosunDanger(enemy)
 if(level===12)return crabDanger(enemy)
 if(level===11)return mimicDanger(enemy)
 if(level===10)return wyvernDanger(enemy)
 if(level===9)return hermitDanger(enemy)
 if(level===8)return gorgonDanger(enemy)
 if(level===7)return djinnDanger(enemy)
 if(level===6)return wolvesDanger(enemy)
 if(level===5)return duelistDanger(enemy)
 if(level===4)return golemDanger(enemy)
 if(level===3)return mageDanger(enemy)
 if(level===2)return enemy.attack==='ambush'&&enemy.clock>=ambushStrike+dashOut[1]&&enemy.clock<ambushStrike
 const t=slamPhase(enemy)
 return t>=-windup&&t<0
}
function label(text,y,color,size=12,x=72){
 c.textAlign='center';c.font=size+'px Jersey';c.lineWidth=2;c.strokeStyle=ink
 c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y)
}
// At this point the scene contains only the enemy on transparency.
const mask=document.createElement('canvas'),mc=mask.getContext('2d')
function dangerOutline(pulse){
 if(mask.width!==scene.width||mask.height!==scene.height){
  mask.width=scene.width;mask.height=scene.height
 }
 mc.clearRect(0,0,mask.width,mask.height)
 mc.drawImage(scene,0,0)
 mc.globalCompositeOperation='source-in'
 mc.fillStyle='#ff253f';mc.fillRect(0,0,mask.width,mask.height)
 mc.globalCompositeOperation='source-over'
 c.save();c.resetTransform();c.globalCompositeOperation='destination-over'
 for(const r of [1,2,3]){
  c.globalAlpha=r===1?1:(.12+.16*pulse)/r
  for(let i=0;i<8;i++)c.drawImage(mask,round(r*arenaScale*Math.cos(i*Math.PI/4)),round(r*arenaScale*Math.sin(i*Math.PI/4)))
 }
 c.restore()
}
function burst(x,y,f){
 if(f<0||f>=1)return
 c.save();c.translate(round(x),round(y));c.globalAlpha=1-f*f
 const r=4+Math.sqrt(f)*16
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6+.18,dx=Math.cos(a),dy=Math.sin(a)
  const inner=r*f,outer=r*(i%3===0?1.35:.75)
  if(outer>inner)line(dx*inner,dy*inner,dx*outer,dy*outer,i%3?sky:ivory)
 }
 for(let i=0;i<40;i++){
  const a=i*Math.PI/20
  box(r*Math.cos(a),r*Math.sin(a),1,1,sky)
 }
 if(f<.45)disk(0,0,round(5*(1-f/.45)),ivory)
 c.restore()
}
function shieldBurst(u,f){
 const shove=round(2*u.clash/.24)
 c.save()
 c.translate(round(u.x+u.dir*(11+shove)),round(u.y-12*knightScale))
 const fade=1-f
 const radius=reduced.matches?10:9+17*(1-fade**3)
 c.globalAlpha=fade
 for(let i=0;i<96;i++){
  const a=i*Math.PI/48
  box(radius*Math.cos(a),radius*.74*Math.sin(a),1,1,ivory)
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,dx=Math.cos(a),dy=Math.sin(a)
  const r=(i%2?12:20)*(reduced.matches?.5:1)*fade
  line(0,0,dx*r,dy*r,gold)
  line(0,0,dx*r*.73,dy*r*.73,ivory)
  if(!reduced.matches){
   const x=dx*radius,y=dy*radius*.74
   box(x-2,y,5,1,gold);box(x,y-2,1,5,gold);box(x,y,1,1,ivory)
  }
 }
 if(!reduced.matches)disk(0,0,round(4*fade**3),ivory)
 c.restore()
}
// Bursts where the blow lands, on the outer edge of the shield. Nothing is laid over the
// shield itself, so it keeps its own colours.
function parryFlash(x,y,f){
 c.save();c.translate(round(x),round(y))
 c.globalAlpha=1-f*f
 const radius=8+Math.sqrt(f)*15
 for(let i=-24;i<=24;i++){
  const a=i*.05
  disk(round(Math.cos(a)*radius),round(Math.sin(a)*radius),f<.4?2:1,sky)
  disk(round(Math.cos(a)*(radius-1)),round(Math.sin(a)*(radius-1)),1,ivory)
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4-.35
  const length=(i%2?17:32)*(1-f)**2
  line(0,0,Math.cos(a)*length,Math.sin(a)*length,ivory)
 }
 c.restore()
 burst(x,y,f)
}
function draw(){
 ui('attack').classList.toggle('aerial',level===3&&state==='play'&&!finished()&&aerialReach(player,enemy)&&player.cool<=0&&!guardingNow(player))
 ui('attack').classList.toggle('cooling',player.cool>0&&!finished())
 ui('attack').classList.toggle('lost',player.lost==='sword');ui('block').classList.toggle('lost',player.lost==='shield')
 ui('block').classList.toggle('cooling',player.guardCool>0&&!finished())
 const u=player,t=enemy.clock,red=redAttack(),f=red?Math.sin(t*14)**2:0
 c.clearRect(0,0,worldWidth,viewHeight)
 c.save()
 // Use the stronger impulse so a missed dodge cannot double the shake.
 const kick=reduced.matches?0:shakeStrength*Math.max(0,1-shakeAge/.15)**2
 const slamKick=reduced.matches?0:4*Math.max(0,1-slamAge/.22)**2
 const shakeX=slamKick>kick?slamKick*.35*Math.sin(slamAge*113):kick*Math.cos(shakeAge*124)
 const shakeY=slamKick>kick?slamKick*Math.cos(slamAge*78):kick*Math.sin(shakeAge*100)
 c.translate(round(shakeX),round(viewHeight*.78-floor+shakeY))

 if(u.stoned>0)spriteFlash='#a9b2a8'
 if(u.hurtAge<.055)spriteFlash=ivory
 c.save()
 if(u.hurt>0){
  const recoil=hitRecoil(u.hurt)
  const heavy=u.hurtPower>=20
  c.translate(-u.hitFrom*round((heavy?6:4)*recoil),-round((heavy?2:1)*recoil))
 }
 if(u.hp&&u.swing>0){
  const move=moveOf(u),age=move.length-u.swing
  const stepIn=easeStep(age,0,move.start)*(1-easeStep(age,move.start+move.active,move.length))
  c.translate(u.dir*round(6*stepIn),0)
 }
 if(u.hp)knight(u,time,u.gait>0)
 else if(level===8)drawStoneKnight(u)
 else{
  knight(u,time)
  c.restore();c.save();drawDroppedSword(u)
 }
 c.restore()
 captureHero(!!spriteFlash);spriteFlash=null
 if(level===15)drawCaptain(enemy)
 else if(level===14)drawKraken(enemy)
 else if(level===13)drawBosun(enemy)
 else if(level===12){drawCrab(enemy);if(enemy.loot?.back===undefined)drawCrabLoot(enemy)}
 else if(level===11)drawMimic(enemy)
 else if(level===10)drawWyvern(enemy)
 else if(level===9)drawHermit(enemy)
 else if(level===8)drawGorgon(enemy)
 else if(level===7)drawDjinn(enemy)
 else if(level===6)drawWolves(enemy,f)
 else if(level===5)drawDuelist(enemy)
 else if(level===4)drawGolem(enemy)
 else if(level===3)drawMage(enemy)
 else if(level===2)!enemy.hp&&deathAge>=dissolveStart?drawShadowDeath(enemy):drawAssassin(enemy)
 else if(!enemy.hp&&deathAge>=.09)drawOgreFall(enemy)
 else drawOgre(enemy,impact,hitDir,moveHit)
 if(level!==6&&level<10&&(enemy.hp||(level!==2&&level!==4&&!duelistAsh)))lightEnemy()
 if(level!==6&&!(level===14&&enemy.raged)&&impactAge<(u.boost?.04:.055)){
  c.globalCompositeOperation='source-atop'
  box(0,0,worldWidth,floor,u.boost?sky:ivory)
  c.globalCompositeOperation='source-over'
 }
 if(red&&!finished()&&level!==6)dangerOutline(f)
 c.globalCompositeOperation='destination-over'
 if(level===2)drawShadows(enemy)
 const fell=enemy.hp?0:Math.min(1,deathAge/.6)
 if(level===15)captainShadow(enemy)
 else if(level===14)krakenShadow(enemy)
 else if(level===13)bosunShadow(enemy)
 else if(level===12)crabShadow(enemy)
 else if(level===11)mimicShadow(enemy)
 else if(level===10)wyvernShadow(enemy)
 else if(level===9)groundShadow(enemy.x+3,36)
 else if(level===8)groundShadow(enemy.x+4,34)
 else if(level===7){const p=djinnPose(enemy);if(enemy.hp||deathAge<.8)groundShadow(enemy.x+p.dx,24*djinnSize*(enemy.hp?1:1-deathAge/.8),Math.max(0,-p.dy))}
 else if(level===6)drawWolfShadows(enemy)
 else if(level===1)groundShadow(enemy.x+20*fell,24+16*fell)
 else if(level===5){const w=20*(1-easeStep(deathAge,ashStart+.1,ashStart+.6));if(enemy.hp||w>1)groundShadow(enemy.x,enemy.hp?20:w)}
 else if(level===4)groundShadow(enemy.x,36+6*fell)
 else if(level===3)groundShadow(enemy.x,13+5*fell,enemy.lift*(1-fell))
 else if(enemy.hp)groundShadow(enemy.x,10,enemy.lift)
 // Her shadow spreads into a pool, then drains away after her.
 else if(deathAge<1)groundShadow(enemy.x,(10+8*Math.sin(Math.PI*Math.min(1,deathAge/.8)))*(1-easeStep(deathAge,.55,1)))
 if(level===2)drawCistern(time)
 else if(level===15)drawShoal(time,enemy)
 else if(level===14)drawDeck(time,enemy)
 else if(level===13)drawMooring(time,enemy)
 else if(level===12)drawBeach(time)
 else if(level===11)drawVault(time,enemy)
 else if(level===10)drawKeep(time,enemy)
 else if(level===9)drawMarsh(time,enemy)
 else if(level===8)drawTemple(time,enemy)
 else if(level===7)drawSummit(time,enemy)
 else if(level===6)drawPinewood(time)
 else if(level===5){drawDuelistGlow(enemy);drawSwordfield(time)}
 else if(level===4){drawGolemGlow(enemy);drawCourtyard(time)}
 else if(level===3){drawBookGlow();drawCrypt(time)}
 else arena(time)
 c.globalCompositeOperation='source-over'
 if(level===1){
  if(!finished()||deathAge<.09)drawSlam(slamAge)
  drawLooseArmor(enemy)
 }else if(level===15)drawCaptainFront(enemy)
 else if(level===14)drawKrakenFront(enemy)
 else if(level===13)drawBosunFront(enemy)
 else if(level===12)drawCrabFront(enemy)
 else if(level===11)drawMimicFront(enemy)
 else if(level===10)drawWyvernFront(enemy)
 else if(level===9)drawHermitFront(enemy)
 else if(level===8)drawGorgonFront(enemy)
 else if(level===7){rainfall(time,true);drawDjinnFront(enemy)}
 else if(level===6){snowfall(time,true);drawWolvesFront(enemy)}
 else if(level===5){drawDuelistFront(enemy);drawWard(enemy,['#f4ffff','#7fe6f8','#2284c0'])}
 else if(level===4){
  if(!finished())drawSlam(slamAge)
  drawGolemFire(enemy);drawWard(enemy,['#ffe79a','#ff9a3f','#d1452c']);drawBoulders(enemy);drawGolemChips()
 }else if(level===2)drawKnives(enemy)
 else drawMagic(enemy)
 // The victor walks in front of the dimmed arena.
 if(finished()&&u.hp){
  c.globalAlpha=endFade()*.6;box(-9,-viewHeight,worldWidth+18,viewHeight*2,'#090c1b');c.globalAlpha=1
 }
 if(level===11&&!enemy.hp)drawSeaCoin(u)
 if(u.hp||level===8)groundShadow(u.x,11,floor-u.y)
 else groundShadow(u.x-1,11+5*easeStep(deathAge,.8,heroSlump))
 landingDust(u);sprintDust(u)
 placeHero()
 if(level===15){drawCaptainCoin(enemy);drawTide(enemy)}
 if(level===12&&enemy.loot?.back!==undefined)drawCrabLoot(enemy)
 if(u.clash>0&&u.stunFlash)shieldBurst(u,1-u.clash/.30)
 else if(u.clash>0)parryFlash(u.x+u.dir*14,u.y-12,1-u.clash/.30)
 if(u.boost&&impactAge<.14)burst(level>=6?u.x+26:enemy.x+enemy.dir*(level===2?5:16),u.y-10,impactAge/.14)
 for(const s of particles)line(s.x,s.y,s.x+s.vx*.025,s.y+s.vy*.025,s.life>.06?ivory:gold)
 drawTiers(u);damageText()
 c.restore()
 let hint=''
 if(state==='ready'&&player.rushing)hint=''
 else if(state==='ready'){
  // Quiet band behind the text, closed up around READY? when it stands alone.
  const top=viewHeight*.29-(introLines?17:9),tall=introLines?49:34,middle=top+tall/2
  c.globalAlpha=.72;box(0,top,worldWidth,tall,'#090c1b')
  c.globalAlpha=1;for(const y of [top,top+tall])box(0,y,worldWidth,1,'#6a5a56')
  if(introLines){
   label('READY?',viewHeight*.29,ivory,15)
   label('Block at the perfect time to parry',viewHeight*.29+15,sky,9)
   label(bossLore[level-1],viewHeight*.29+26,'#ff9291',9)
  }else label('READY?',middle+5,ivory,18)
  hint='Tap Attack to begin'
 }else if(finished()&&!resultReady()){
  hint=''
 }else if(finished()){
  hint=leaving?'':!u.hp?'Tap to retry Level '+placeOf(level):
    level!==lastLevel?`Tap for Level ${placeOf(level)+1}  ·  ${bossNames[nextBoss()-1]}`:'Tap to play again'
 }else if(state==='paused'){
  box(0,0,worldWidth,viewHeight,'#090c1bab')
  label('PAUSED',viewHeight*.5,ivory,17)
  hint='Tap any button to resume'
 }else{
  // The duelist's blade flashes where this text would go, so it moves over the knight.
  drawNotes()
 }
 if(finished()&&endAge()>=0)drawEnding()
 if(curtain>0){c.globalAlpha=curtain;box(0,0,worldWidth,viewHeight,'#070913');c.globalAlpha=1}
 ui('help').hidden=state!=='ready'&&state!=='paused'
 arms.hidden=state!=='ready'||player.rushing
 if(ui('hint').textContent!==hint)ui('hint').textContent=hint
 present()
}
reset(true)
let last=performance.now()
function frame(now){
 let dt=Math.min(.05,(now-last)/1000);last=now
 while(dt>0){const h=Math.min(.008,dt);step(h);dt-=h}
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
