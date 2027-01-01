// What happens once a fight is decided: the screen fades in with its tune, the
// winner walks on to the next boss, and a curtain covers the change of scene.
// The walk covers two footfalls per beat, so the march is written to match.
const marchBeat=strideLength/58
const fanfareBeats=[0,.12,.24,.36,.6,.72,.84],marchStart=.84+2*marchBeat
const walkOut=.55,curtainTime=.3
let leaving=false,curtain=0,tune=null

// [start, length, note] with notes as semitones above middle C.
const joyful=[
 ...[-5,-1,2,7,5,9,11].map((n,i)=>[fanfareBeats[i],i===6?2*marchBeat:i===3?.22:.12,n]),
 ...[[0,1,2],[1,.5,7],[1.5,.5,9],[2,1,11],[3,1,7],[4,.5,12],[4.5,.5,11],[5,1,9],[6,.5,6],[6.5,.5,9],[7,2.6,7]].map(([t,l,n])=>[marchStart+t*marchBeat,l*marchBeat,n])
]
const joyfulChords=[[0,.5,[-17,-10,-5]],[.6,.2,[-19,-12,-3]],[.84,.55,[-17,2,7]],
 ...[[0,-17,2],[1,-10,-1],[2,-17,2],[3,-10,-1],[4,-12,4],[5,-15,2],[6,-22,0],[7,-17,-1]].map(([t,...n])=>[marchStart+t*marchBeat,t===7?.75:.22,n])]
const mournful=[[.45,.75,9],[1.2,.35,10],[1.55,.75,9],[2.3,.75,5],[3.05,.75,4],[3.8,2.2,2]]
const mournfulChords=[[0,1.5,[-22,-10,-7]],[1.2,1.1,[-17,-10,-2]],[2.3,.8,[-22,-7,-3]],[3.05,.8,[-15,-8,1]],[3.8,2.4,[-22,-10,-7]]]
const tolls=[0,1.9,3.8]

function playTune(won,out=audio){
 if(!out||muted)return
 stopTune()
 const bus=out.createGain(),soft=out.createBiquadFilter(),from=out.currentTime+.03
 soft.type='lowpass';soft.frequency.value=won?2600:1500
 bus.gain.value=won?1:.75
 soft.connect(bus);bus.connect(out.destination);tune={bus,out}
 const voice=(at,length,note,volume,type,attack=.008,wobble=0)=>{
  const osc=out.createOscillator(),amp=out.createGain(),start=from+at,end=start+length
  osc.type=type;osc.frequency.value=261.63*2**(note/12)
  amp.gain.setValueAtTime(0,start)
  amp.gain.linearRampToValueAtTime(volume,start+attack)
  amp.gain.setTargetAtTime(volume*.55,start+attack,length*.5)
  amp.gain.setTargetAtTime(0,end-.03,won?.03:.12)
  if(wobble){
   const lfo=out.createOscillator(),depth=out.createGain()
   lfo.frequency.value=4.6;depth.gain.setValueAtTime(0,start);depth.gain.linearRampToValueAtTime(wobble,end)
   lfo.connect(depth);depth.connect(osc.detune);lfo.start(start);lfo.stop(end+.8)
  }
  osc.connect(amp);amp.connect(soft);osc.start(start);osc.stop(end+.8)
 }
 for(const [t,l,n] of won?joyful:mournful){
  if(won){voice(t,l,n,.05,'square');voice(t,l,n+12,.03,'triangle')}
  else{voice(t,l,n,.11,'triangle',.07,16);voice(t,l,n-12,.035,'sawtooth',.12,10)}
 }
 for(const [t,l,notes] of won?joyfulChords:mournfulChords)for(const n of notes)voice(t,l,n,won?.045:.04,'triangle',won?.008:.18)
 if(!won)for(const t of tolls)for(const [ratio,level] of [[1,.12],[2.4,.05],[3.8,.025]])voice(t,.5,-22+12*Math.log2(ratio),level,'sine',.005)
}
function stopTune(){
 if(!tune)return
 const {bus,out}=tune;tune=null
 bus.gain.setTargetAtTime(0,out.currentTime,.05)
 setTimeout(()=>bus.disconnect(),500)
}

function beginEnding(){playTune(player.hp>0)}
function endAge(){return deathAge-deathDuration-(enemy.hp?0:victoryPause+(level===15?3.1:level===14?1.3:level>=8?.75:level===5||level===7?.5:0))}
function endFade(){return finished()?easeStep(endAge(),0,player.hp?.4:.7):0}
// Winning, he heads for the right edge, or back to the mast where there is only sea ahead.
// A tap makes him sprint the rest.
const wayOut=()=>level===14?-1:1,wentOut=x=>wayOut()>0?x>=worldWidth-entryX:x<=entryX
function advanceVictor(dt){
 const u=player,age=endAge()
 u.landAge+=dt
 if(reduced.matches||(age<walkOut&&!leaving)||!u.floor||u.swing>0||wentOut(u.x))return
 u.dir=wayOut();u.guard=0;u.rushing=leaving
 const from=u.x
 u.x+=wayOut()*(leaving?sprintSpeed:walkSpeed)*dt
 u.phase=(u.phase+Math.abs(u.x-from)/(strideLength*(leaving?2.6:1)))%1
 u.gait=Math.min(1,u.gait+dt/.12)
 if(leaving)u.rush=Math.min(1,u.rush+dt/.04)
}
function leave(){
 if(leaving)return
 leaving=true;stopTune()
 if(player.hp&&!reduced.matches&&player.x<worldWidth&&player.x>0)noise(1500,380,.22,.2)
}
function advanceCurtain(dt){
 if(!leaving){curtain=Math.max(0,curtain-dt/curtainTime);return}
 const gone=!player.hp||reduced.matches||wentOut(player.x)
 // Close as he reaches the edge rather than over his run.
 if(gone||(wayOut()>0?player.x>worldWidth-40:player.x<40))curtain=Math.min(1,curtain+dt/(player.hp?.18:.12))
 if(!gone||curtain<1)return
 if(!player.hp)reset()
 else if(level!==lastLevel)reset(true,nextBoss())
 else reset(true,initialLevel)
}

// YOU lands on the first three notes of the fanfare and WIN on the last three.
// The space takes the note between. Then the letters sway to the march.
function drawVictory(){
 const age=endAge(),word='YOU WIN',y=viewHeight*(level===lastLevel?.44:.5)
 c.save();c.font='30px Jersey';c.textAlign='left';c.lineWidth=3;c.lineJoin='round'
 const gap=1.5,widths=[...word].map(l=>c.measureText(l).width)
 let x=worldWidth/2-(widths.reduce((a,b)=>a+b)+gap*(word.length-1))/2
 const left=x
 for(let i=0;i<word.length;i++){
  const t=reduced.matches?9:age-fanfareBeats[i]
  if(t>=0){
   const drop=t<.1?-11*(1-(t/.1)**2):t<.26?-5*Math.sin(Math.PI*(t-.1)/.16):0
   const sway=reduced.matches?0:easeStep(age,marchStart,marchStart+.3)
   const lift=drop-sway*2.5*Math.max(0,Math.sin(Math.PI*((age-marchStart)/marchBeat-i*.28)))
   const at=round((y+lift)*2)/2
   c.globalAlpha=reduced.matches?endFade():Math.min(1,t/.05)
   c.strokeStyle=ink;c.strokeText(word[i],x,at+1.5);c.strokeText(word[i],x,at)
   c.fillStyle='#b3602c';c.fillText(word[i],x,at+1.5)
   // A gleam runs along the word once it is complete.
   const gleam=Math.abs((age-1.05)*16-i)<.8
   c.fillStyle=t<.1||gleam?ivory:gold;c.fillText(word[i],x,at)
  }
  x+=widths[i]+gap
 }
 c.restore()
 if(level===lastLevel){
  c.globalAlpha=reduced.matches?endFade():easeStep(age,1.1,1.6)
  label("You've reached the end so far",y+17,ivory,10);label('but more bosses to come!',y+28,sky,10)
  c.globalAlpha=1
 }
 if(reduced.matches)return
 const width=worldWidth-2*left
 for(let i=0;i<9;i++){
  const t=age-.84-i*.31
  if(t<0)continue
  const f=t%2.8/.7;if(f>=1)continue
  const n=i*3+Math.floor(t/2.8)*7,sx=left-6+(n*37%100)/100*(width+12),sy=y-26+(n*61%100)/100*34,r=Math.sin(Math.PI*f)*3
  box(sx-r,sy,2*round(r)+1,1,gold);box(sx,sy-r,1,2*round(r)+1,gold);box(sx,sy,1,1,ivory)
 }
}
const gravestone={
 Y:['###.....###','.##.....##.','..##...##..','..##...##..','...##.##...','...##.##...','....###....','....##.....','....##.....','....##.....','....##.....','....##.....','....##.....','...####....'],
 O:['....####....','..###..###..','.##......##.','.##......##.','##........##','##........##','##........##','##........##','##........##','##........##','.##......##.','.##......##.','..###..###..','....####....'],
 U:['####...###','.##.....#.','.##.....#.','.##.....#.','.##.....#.','.##.....#.','.##.....#.','.##.....#.','.##.....#.','.##.....#.','.##.....#.','.##....##.','..##..##..','...####...'],
 D:['#######....','.##...###..','.##.....##.','.##.....##.','.##......##','.##......##','.##......##','.##......##','.##......##','.##......##','.##.....##.','.##.....##.','.##...###..','#######....'],
 I:['####','.##.','.##.','.##.','.##.','.##.','.##.','.##.','.##.','.##.','.##.','.##.','.##.','####'],
 E:['#########','.##.....#','.##.....#','.##......','.##...#..','.##...#..','.######..','.##...#..','.##...#..','.##......','.##......','.##.....#','.##.....#','#########']
}
// The word creeps apart as it fades in, and swells a little with each toll.
function drawDeath(){
 const age=endAge(),fade=endFade(),y=round(viewHeight*.46)
 c.save()
 for(let i=0;i<34;i++){
  c.globalAlpha=fade*.85*Math.sin(Math.PI*(i+.5)/34)**.7
  box(0,y-10+i,worldWidth,1,'#04050b')
 }
 const letters=[...'YOU DIED'],track=reduced.matches?2.5:1+2*(1-Math.exp(-Math.max(0,age)/2.2))
 const widthOf=l=>l===' '?6:gravestone[l][0].length
 let x=worldWidth/2-(letters.reduce((n,l)=>n+widthOf(l),0)+track*(letters.length-1))/2
 const since=age-Math.max(...tolls.filter(t=>t<=age),0),swell=reduced.matches?0:Math.exp(-since*2.2)
 const seen=easeStep(age,.05,.85)
 for(const l of letters){
  if(l!==' '){
   const at=round(x*arenaScale)/arenaScale
   const paint=(dx,dy,colour)=>{c.fillStyle=colour;gravestone[l].forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')c.fillRect(at+i+dx,y+j+dy,1,1)})}
   c.globalAlpha=seen*(.1+.16*swell)
   for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[-1,-1],[1,-1],[-1,1],[1,1]])paint(dx,dy,'#c8102a')
   c.globalAlpha=seen;paint(0,1,'#3d060f');paint(0,0,swell>.55&&age>.5?'#c42a35':'#a81d2b')
  }
  x+=widthOf(l)+track
 }
 c.restore()
}
function drawEnding(){
 if(player.hp)drawVictory()
 else{
  c.globalAlpha=endFade()*.72;box(0,0,worldWidth,viewHeight,'#090c1b');c.globalAlpha=1
  drawDeath()
 }
}
