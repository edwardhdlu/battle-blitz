// The timing bar. Each coming blow slides left and has to be answered while its
// marker is inside the box: a shield to parry, an arrow to jump. Gold is the gap
// to strike in.
const lane=document.getElementById('timing'),laneContext=lane.getContext('2d')
const laneWidth=144,laneHeight=11,laneBox=12,laneSpeed=88
// A jump needs a head start to be clear of the ground when the blow lands.
const jumpLead=.13
function coming(o){
 const speed=bossSpeed(),until=at=>(at-o.clock)/speed
 if(level>=3)return o.attacks.map(a=>[until(a.at),!!(a.red||a.height>0)])
 const jump=level===2&&o.attack==='ambush'
 return [...comboTimes.map(at=>[until(at),jump]),...slamBeats.map(at=>[until(at),true])]
}
function drawLane(){
 const g=laneContext,rect=(x,y,w,h,colour)=>{g.fillStyle=colour;g.fillRect(x,y,w,h)},at=s=>laneBox+s*laneSpeed
 const snap=v=>Math.round(v*4)/4,boxWidth=perfectWindow*laneSpeed
 g.setTransform(4,0,0,4,0,0);g.clearRect(0,0,laneWidth,laneHeight)
 rect(0,0,laneWidth,laneHeight,'#23253b');rect(0,laneHeight-3,laneWidth,3,'#1c1e32')
 for(let x=laneBox+boxWidth+8;x<laneWidth;x+=12)rect(snap(x),5,2,1,'#3a3c58')
 const speed=bossSpeed(),from=(openingStart-enemy.clock)/speed,to=from+openingLength/speed
 if(Number.isFinite(from)&&openingLength>.2&&to>0){
  const a=Math.max(0,at(from)),b=Math.min(laneWidth,at(to))
  if(b>a){g.globalAlpha=.8;rect(snap(a),3,snap(b-a),5,'#b3602c');rect(snap(a),3,snap(b-a),2,'#f19737');g.globalAlpha=1}
 }
 const marks=coming(enemy).map(([s,jump])=>[jump?s-jumpLead:s,jump]).filter(([s])=>s>-.12&&at(s)<laneWidth+5)
 const live=marks.find(([s])=>s>=0&&s<=perfectWindow)
 const rim=live?(live[1]?'#ff8d9a':'#bff8ff'):'#8d90b4'
 if(live){g.globalAlpha=.45;rect(laneBox,1,boxWidth,laneHeight-2,live[1]?'#e0445a':'#4eb6bd');g.globalAlpha=1}
 else rect(laneBox,1,boxWidth,laneHeight-2,'#34365a')
 for(const [x,y,w,h] of [[laneBox-1,0,boxWidth+2,1],[laneBox-1,laneHeight-1,boxWidth+2,1],[laneBox-1,0,1,laneHeight],[laneBox+boxWidth,0,1,laneHeight]])rect(snap(x),y,snap(w),h,rim)
 for(const [s,jump] of marks.reverse()){
  const x=snap(at(s))
  g.globalAlpha=s<0?1+s/.12:Math.min(1,(laneWidth+5-at(s))/10)
  const shape=jump?[1,3,5,7,7,3,3]:[7,7,7,7,5,3,1]
  shape.forEach((w,j)=>{rect(x-w/2-1,2+j,w+2,1,'#0b0d1b')});rect(x-shape[0]/2,1,shape[0],1,'#0b0d1b');rect(x-shape[6]/2,9,shape[6],1,'#0b0d1b')
  shape.forEach((w,j)=>rect(x-w/2,2+j,w,1,jump?(j<2?'#ffb0a8':j<5?'#ff5a6a':'#c02f4a'):(j<2?'#d8fcff':j<5?'#6fe0f2':'#3a9ab8')))
 }
 g.globalAlpha=1
}
// It takes the place of the text while the fight is on.
function showLane(){
 const on=state==='play'&&!finished()
 if(lane.hidden===on){lane.hidden=!on;ui('hint').hidden=on}
 if(on)drawLane()
}
