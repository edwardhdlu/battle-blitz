// The Dread Captain. He has been waiting on the shoal beside his ship, with a cutlass, a
// pistol, and a hole in his chest the size of one coin. He was the one who taught the
// duelists: he fights in set rhythms, never stops for breath, and can be cut at any point
// in them. At low water it is steel and one pistol. Then he calls the tide, and there are
// waves in the music. Then the sun starts to come up, and he has to finish it before it does.
const captainX=108,captainKnight=53,captainHP=1100
// h comes down over the top, l rises, t is a thrust, s is the pistol. These are parried.
// low is a cut at the ankles and wave is the sea, and those are jumped. Each has its gap
// after the one before. Every rhythm ends on a blow that can be parried.
const captainRhythms=[
 {
  march:[['h',.9],['l',.5],['h',.5],['l',.5]],
  // Pairs, and a long thrust to finish.
  reel:[['h',.9],['l',.4],['h',.66],['l',.4],['t',.7]],
  parley:[['h',.9],['l',.5],['s',.84],['h',.64],['l',.5]],
  scuttle:[['h',.9],['l',.5],['low',.9],['t',.8]]
 },{
  // One two three, one two three, with the sea under it.
  waltz:[['h',.9],['l',.4],['h',.4],['t',.7],['l',.4],['h',.4]],
  undertow:[['h',.9],['l',.5],['wave',1.05],['h',.66],['l',.4]],
  broadside:[['s',.95],['h',.62],['l',.4],['s',.84],['h',.62],['l',.4]],
  scuttle:[['h',.9],['l',.4],['h',.4],['low',.9],['t',.76]]
 },{
  reel:[['h',.85],['l',.38],['h',.6],['l',.38],['h',.6],['l',.38],['s',.8]],
  // Two seas, one behind the other.
  squall:[['wave',1.1],['wave',.95],['h',.64],['l',.38],['h',.38],['t',.7]],
  volley:[['s',.9],['h',.6],['l',.38],['h',.38],['s',.8],['h',.6],['l',.38]],
  tempest:[['h',.85],['l',.4],['wave',1.05],['h',.64],['l',.38],['low',.88],['t',.76]],
  // Every gap shorter than the last, then a held breath before the end.
  cascade:[['h',.85],['l',.5],['h',.46],['l',.42],['h',.4],['l',.38],['t',.78]]
 }
]
const captainGlint=.25,captainRest=.74,captainRedFor=.62,waveRun=.8,wavePlunge=.62,tideCall=1.3,dawnCall=1.2,coinThrown=1.0,coinHome=1.62,foamFrom=2.35,foamFor=1.7
const captainPart=o=>!o.hp?2:o.hp<=bossMaxHP/3?2:o.hp<=bossMaxHP*2/3?1:0
function startCaptain(o){
 o.shown=null
 slamBeats=[];comboTimes=[];slamTime=Infinity;openingStart=Infinity;openingLength=0;cycleTime=Infinity
 o.clock=0;o.act={kind:'idle',t:0,len:.4}
}
function captainDo(o,act){o.was=captainStance(o);o.act={t:0,clean:0,...act}}
function nextCaptainAct(o){
 const set=captainRhythms[o.part]
 if(!o.bag.length){
  o.bag=Object.keys(set)
  // Each part opens with its plainest rhythm. After that they come in any order.
  if(o.taught===o.part)for(let i=o.bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o.bag[i],o.bag[j]]=[o.bag[j],o.bag[i]]}
  o.taught=o.part;if(o.bag[0]===o.last)o.bag.push(o.bag.shift())
 }
 let t=0;const name=o.last=o.bag.shift(),notes=set[name].map(([way,gap],i)=>({way:way==='low'?'sweep':way,gap,i,at:t+=gap})),red=n=>n.way==='sweep'||n.way==='wave'
 captainDo(o,{kind:'rhythm',name,notes,beats:notes.filter(n=>!red(n)),reds:notes.filter(red),end:t})
}
// A whole rhythm turned aside. He goes down for longer the more blows it took.
function dazeCaptain(o,n){captainDo(o,{kind:'dazed',length:reeling(Math.min(2.5,1.3+.17*n))});note('STAGGERED',1.2);noise(140,40,.5,.5);beep(96,30,.5,.4,'triangle');beep(1500,240,.4,.12);shakeAge=0;shakeStrength=3.6}
const captainSteel=(v=.4)=>{noise(4200,1600,.06,v);beep(1240,700,.1,v*.3,'triangle')}
function captainSpray(x,n=10,h=40){for(let i=0;i<n;i++)captainBit(x+(Math.random()-.5)*14,floor-3,(Math.random()-.5)*80,-16-Math.random()*h,i%3?'#7cc8bc':'#e4fff4','drop')}
function advanceCaptain(o,dt){
 if(o.hp&&captainPart(o)>o.part&&o.act.kind!=='tide'&&o.act.kind!=='dawn')captainDo(o,{kind:o.part?'dawn':'tide'})
 const a=o.act,prev=a.t,u=player;o.clock+=dt;a.t+=dt
 const crossed=t=>prev<t&&a.t>=t
 if(a.kind==='idle'){if(a.t>a.len)nextCaptainAct(o);return}
 if(a.kind==='dazed'){if(a.t>a.length+.16)nextCaptainAct(o);return}
 if(a.kind==='tide'||a.kind==='dawn'){
  const call=a.kind==='tide'?tideCall:dawnCall
  if(crossed(.5)){captainSteel(.5);beep(a.kind==='tide'?98:220,a.kind==='tide'?60:440,.9,.2)}
  if(crossed(call)){o.part++;o.bag=[];o.surge=0;note(a.kind==='tide'?'THE TIDE TURNS':'SUNRISE',1.2);shakeAge=0;shakeStrength=4.5;noise(600,90,1.2,.55);if(a.kind==='tide')captainSpray(110,24,70)}
  if(a.t>call+.7)nextCaptainAct(o);return
 }
 for(const b of a.beats){
  // The flashes climb a scale, so a rhythm can be heard as well as seen.
  if(crossed(b.at-captainGlint-.02))beep(b.way==='s'?660:820*1.122**b.i,b.way==='s'?990:1030*1.122**b.i,.09,.08)
  if(b.way==='s'){if(crossed(b.at-.5)){noise(2600,1800,.03,.2);beep(520,420,.04,.08,'square')}}
  else if(crossed(b.at-.13))noise(1800,4200,.13,.22)
  if(crossed(b.at)){
   if(b.way==='s'){noise(2400,60,.26,.7);beep(160,40,.18,.34,'square');shakeAge=0;shakeStrength=2;const [x,y]=captainMuzzle(o);for(let i=0;i<9;i++)captainBit(x-3,y,-30-Math.random()*70,-20+Math.random()*26,i%2?'#a8a8b8':'#ffcf70','smoke')}
   if(u.y<=floor-24&&!guardingNow(u))a.clean=-99
   else{u.clash=0;incoming(b.way==='s'||b.way==='t'?15:10,false,false);if(u.clash>0){a.clean++;if(b.way==='s'){const [x,y]=captainMuzzle(o);captainBit(u.x+18,floor-16,(x-u.x)*5,(y-floor+16)*5-20,'#fff4c8','ball')}}else a.clean=-99}
   if(!u.hp)return
   if(b.way!=='s')captainSteel(.34)
  }
 }
 for(const s of a.reds){
  if(crossed(s.at-captainRedFor))beep(110,330,.5,.12)
  if(s.way==='wave'){
   if(crossed(s.at-waveRun))noise(300,900,.8,.5)
   if(crossed(s.at-wavePlunge)){noise(700,120,.16,.5);beep(130,60,.2,.2);shakeAge=0;shakeStrength=2.2;captainSpray(captainX-26,10,36)}
  }else if(crossed(s.at-.14))noise(900,3200,.2,.4)
  // Caught by one, the knight has lost the rhythm.
  if(crossed(s.at)){if(s.way==='wave'){captainSpray(u.x+6,16,50);noise(700,140,.4,.5)}else{captainSteel(.3);captainSpray(u.x+14,8,20)}if(u.y>floor-12){a.clean=-99;incoming(20,true,false);if(!u.hp)return}}
 }
 if(a.t>a.end+.1&&a.clean===a.beats.length)return dazeCaptain(o,a.notes.length)
 if(a.t>a.end+captainRest)nextCaptainAct(o)
}
// He never has his guard up. Only calling on the sea or the sun puts him out of reach.
function captainContact(u,o){if(o.act?.kind==='tide'||o.act?.kind==='dawn')return false;o.hitAt=[u.x+28,36];return true}
function captainStruck(){noise(1200,260,.08,.3);for(let i=0;i<6;i++)captainBit(player.x+28,floor-34,20+Math.random()*50,-20-Math.random()*50,i%2?'#5ce8c4':'#1c4a48','drop')}
function captainDanger(o){const a=o.act;return !!a?.reds?.some(s=>a.t>s.at-captainRedFor&&a.t<s.at)}
function endCaptain(o){o.was=captainStance({...o,hp:1})}
let captainBits=[]
function captainBit(x,y,vx,vy,color,kind){if(captainBits.length<260)captainBits.push({x,y,vx,vy,color,kind,spin:Math.random()*6,life:kind==='foam'?1+Math.random()*1.2:kind==='smoke'?.3+Math.random()*.5:kind==='ball'?.2:.35+Math.random()*.4})}
function updateCaptain(o,dt){
 if(player.hp&&o.hp)o.shown=captainStance(o)
 for(const k of ['jolt','surge'])o[k]+=dt
 o.tide+=((o.part>0?1:0)-o.tide)*Math.min(1,dt*1.5);o.dawn+=((!o.hp&&deathAge>.6?1:o.part>1?.55:0)-o.dawn)*Math.min(1,dt*(o.hp?.8:1.3))
 for(const s of captainBits){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(s.kind==='foam'){s.vy-=12*dt;s.vx+=8*Math.sin(s.spin+s.life*5)*dt}else if(s.kind==='smoke'){s.vx*=.94;s.vy-=20*dt}else if(s.kind!=='ball')s.vy+=280*dt}
 captainBits=captainBits.filter(s=>s.life>0&&s.y<floor+7)
 if(!o.hp){
  const hit=t=>deathAge<t&&deathAge+dt>=t
  if(hit(.1)){beep(200,70,.8,.16,'sawtooth');noise(500,160,.3,.3)}
  if(hit(.5)){noise(500,80,.2,.45);captainSteel(.4);shakeAge=0;shakeStrength=2;captainSpray(o.x-14,10,26)}
  if(hit(coinThrown))beep(1320,1760,.16,.08,'triangle')
  if(hit(coinHome)){beep(880,1760,.5,.14,'triangle');beep(440,880,.9,.1,'triangle');o.surge=0}
  if(hit(foamFrom)){noise(2600,5200,1.6,.16);beep(660,1320,1.6,.05)}
  if(hit(foamFrom+foamFor-.5))beep(300,180,.12,.06)
 }
}

// How he holds himself, forward toward the knight and up from between his feet. sa is the
// way the blade points, pa the pistol: nought is at the knight, and it turns up from there.
// ro is which way up the edge is, and low lets a blade pass the knight's feet or enter the sand.
const captainRestful={dx:0,dy:0,lean:.02,hx:0,hy:0,ht:0,jaw:0,nx:23,ny:-42,sa:.95,ro:1,low:0,fx:-10,fy:-38,pa:-1.5,nf:11,nl:0,ff:-13,fl:0}
const captainPoses={
 h0:{lean:-.12,dx:0,nx:-11,ny:-76,sa:1.8,fx:18,fy:-46,pa:-.6,nf:13,ff:-16},
 h1:{lean:.26,dx:1,nx:17,ny:-54,sa:-1,fx:-20,fy:-48,pa:-2,nf:20,ff:-19,jaw:.4},
 l0:{lean:-.04,dx:1,nx:-5,ny:-41,sa:-1.9,fx:18,fy:-50,pa:-.5,nf:14,ff:-16},
 l1:{lean:.14,dx:-2,nx:12,ny:-49,sa:-.76,fx:-18,fy:-46,pa:-2,nf:20,ff:-18,jaw:.4},
 l2:{lean:-.06,dx:-3,nx:24,ny:-76,sa:.95,fx:-16,fy:-46,pa:-2,nf:19,ff:-18},
 t0:{lean:-.12,dx:-7,nx:-15,ny:-58,sa:-.36,fx:26,fy:-60,pa:.3,nf:16,ff:-17},
 t1:{lean:.34,dx:-1,nx:15,ny:-50,sa:-.85,fx:-26,fy:-52,pa:-2.4,nf:24,ff:-21,jaw:.4},
 s0:{lean:-.08,dx:-7,nx:-6,ny:-40,sa:-1.2,fx:30,fy:-62,pa:-.6,nf:14,ff:-14},
 s1:{lean:-.2,dx:-10,nx:-8,ny:-42,sa:-1.2,fx:26,fy:-71,pa:.4,nf:14,ff:-15,jaw:.3},
 w0:{lean:.04,dx:-3,dy:10,nx:-11,ny:-38,sa:-2.1,fx:22,fy:-48,pa:-.3,nf:20,ff:-20},
 w1:{lean:.36,dx:-1,dy:12,nx:11,ny:-30,sa:-.26,low:1,fx:-24,fy:-42,pa:-2.4,nf:25,ff:-22,jaw:.4},
 w2:{lean:.26,dx:0,dy:10,nx:22,ny:-46,sa:.6,low:1,fx:-20,fy:-42,pa:-2.2,nf:25,ff:-22},
 up:{lean:-.1,dx:1,nx:-9,ny:-80,sa:1.5,fx:-24,fy:-56,pa:-2.6,nf:14,ff:-15,jaw:.6,ht:-.16},
 stab:{lean:.26,dx:2,dy:6,nx:23,ny:-38,sa:-1.5,low:2,fx:10,fy:-40,pa:-1.2,nf:20,ff:-18,jaw:.4},
 spent:{lean:.34,dx:5,dy:6,nx:17,ny:-36,sa:-1,fx:-6,fy:-32,pa:-1.7,nf:18,ff:-18,jaw:.4,hx:1,hy:3,ht:.14},
 daze:{lean:.36,dx:9,dy:12,nx:16,ny:-35,sa:-.9,fx:-10,fy:-30,pa:-1.8,nf:18,ff:-18,jaw:.6,hx:1,hy:4,ht:.16},
 kneel:{lean:.12,dx:3,dy:21,nx:1,ny:-29,sa:-.5,fx:6,fy:-24,pa:-1.6,nf:15,ff:-18,jaw:.1,hx:1,hy:3,ht:.18},
 peace:{lean:-.06,dx:3,dy:21,nx:-3,ny:-28,sa:-.5,fx:-10,fy:-24,pa:-1.6,nf:15,ff:-18,jaw:0,ht:-.2}
}
const capPose=n=>({...captainRestful,...captainPoses[n]})
// Keeps the sword in the world: no further than his arm goes, above the sand, and short of
// the knight until a blow is meant to land.
function captainGrip(p,o){
 const [sx,sy]=spun([-7,-28],p.lean),far=(x,y)=>{const X=x-sx,Y=y-(sy+capHip+p.dy),d=Math.hypot(X,Y);return d>38?[sx+X*38/d,sy+capHip+p.dy+Y*38/d]:[x,y]}
 let [x,y]=far(p.nx,p.ny+p.dy*.4)
 const C=captainBlade*Math.cos(p.sa),S=captainBlade*Math.sin(p.sa)
 if(p.low<1.5){const under=y-S+3.5+1.5*(1-Math.abs(S)/captainBlade);if(under>0)y-=under*Math.min(1,2-p.low)}
 const most=o.x-p.dx-C-(captainKnight+15)+11*Math.min(1,p.low),tip=S-y;if(tip<84&&x>most)x+=(most-x)*easeStep(84-tip,0,42)
 p.nx=x;p.ny=y-p.dy*.4;return p
}
function captainStance(o){return captainGrip(captainHold(o),o)}
function captainHold(o){
 const calm=reduced.matches?0:1,a=o.act,s=a?.t||0,E=(x,y)=>easeStep(s,x,y),br=calm*Math.sin(time*2)
 let p={...captainRestful,dy:br*.5,ny:-42+br*.4,sa:.95+br*.03,hy:br*.4};const to=(n,f)=>{p=poseMix(p,capPose(n),f)}
 if(!o.hp){const t=deathAge,w=o.was||p;p=poseMix(w,capPose('kneel'),easeStep(t,.06,.52)**1.3);p.lean+=calm*.02*Math.sin(t*3);p=poseMix(p,capPose('peace'),easeStep(t,coinHome+.1,coinHome+.7));return p}
 if(!player.hp){const t=deathAge;p=poseMix(o.shown||o.was||p,p,easeStep(t,0,.3));const f=easeStep(t,.4,.7)*(1-easeStep(t,1.9,2.3)),ha=calm*Math.abs(Math.sin((t-.5)*8));p=poseMix(p,{...p,lean:-.16,ht:-.3,jaw:.3+.7*ha,hy:-2*ha,nx:24,ny:-36,sa:-1.1},f);return p}
 if(!a)return p
 let over=0
 for(const b of a.notes||[]){
  const d=s-b.at,gap=b.gap,w=b.way,back=Math.min(.37,gap*.74),next=a.notes[b.i+1],hold=next?Math.min(.16,next.gap*.3):.14
  // His wrist is over before a cut from below starts, and back after it is done.
  if(w==='l'||w==='sweep')over=Math.max(over,easeStep(d,-Math.min(.5,gap-.04),-.25)*(1-(w==='l'?easeStep(d,.06,.15):easeStep(d,.2,.36))))
  if(w==='sweep'){
   to('w0',easeStep(d,-Math.min(.86,gap*.95),-.45)*(1-easeStep(d,-.14,-.03)));if(d>-.45&&d<-.14)p.dx+=calm*.6*Math.sin(s*60)
   to('w1',easeStep(d,-.14,0)*(1-easeStep(d,.03,.14)));to('w2',easeStep(d,.05,.16)*(1-easeStep(d,.2,.36)))
  }else if(w==='wave'){
   // The sword goes into the sand, and the sea answers it.
   to('up',easeStep(d,-gap*.95,-wavePlunge-.14)*(1-easeStep(d,-wavePlunge-.12,-wavePlunge)));to('stab',easeStep(d,-wavePlunge-.12,-wavePlunge)*(1-easeStep(d,-.06,.12)))
  }else{
   to(w+'0',easeStep(d,-Math.min(.85,gap*.95),-back+.02)*(w==='s'?d<0?1:0:1-easeStep(d,-.16,-.005)))
   if(w==='s'){if(d>=0)p=poseMix(p,poseMix(capPose('s0'),capPose('s1'),easeStep(d,.01,.08)),1-easeStep(d,.16,.38))}
   else{to(w+'1',easeStep(d,-.16,0)*(1-easeStep(d,hold*.4,hold+.1)));if(w==='l')to('l2',easeStep(d,.03,.13)*(1-easeStep(d,hold+.02,hold+.16)))}
  }
 }
 p.ro=1-2*over
 // A breath between one rhythm and the next, no more.
 if(a.end!==undefined)to('spent',.55*E(a.end+.16,a.end+.32)*(1-E(a.end+captainRest-.16,a.end+captainRest)))
 if(a.kind==='dazed'){const f=E(0,.18)*(1-E(a.length,a.length+.18));to('daze',f);p.lean+=calm*f*.06*Math.sin(s*5);p.hx+=calm*f*2*Math.sin(s*5+.7)}
 if(a.kind==='tide'||a.kind==='dawn'){const call=a.kind==='tide'?tideCall:dawnCall;to('up',E(.1,.5)*(1-E(call+.5,call+.85)));if(s>.5&&s<call+.4)p.dx+=calm*.5*Math.sin(s*50)}
 if(o.was&&s<.14)p=poseMix(o.was,p,easeStep(s,0,.14))
 if(o.jolt<.18){const f=(1-o.jolt/.18)**2;p.dx-=4*f;p.lean-=.1*f;p.ht-=.2*f}
 return p
}
const captainBlade=40
function captainMuzzle(o){const p=captainStance(o),[x,y]=spun([22,-3],-p.pa);return [o.x-p.dx-p.fx-x,floor+p.fy+p.dy*.4+y]}
// Where the blade catches the light: the tip, or as near to it as is clear of the health bar
// on a short screen.
function captainTip(o){
 const p=captainStance(o),y=p.ny+p.dy*.4,up=Math.sin(p.sa),L=up>0?Math.min(captainBlade,Math.max(8,(97+y)/up)):captainBlade
 return [o.x-p.dx-p.nx-L*Math.cos(p.sa),floor+y-L*up]
}
const capInk={navy:['#04070e','#0a1322','#14233a','#223a56','#3c5c78'],black:['#030408','#090c14','#121722','#1f2634','#343e4e'],red:['#12040a','#2e0a14','#561420','#862430','#b8443e'],gold:['#2c1e14','#6a4a24','#a87c34','#dcb458','#fff0b0'],bone:['#1e2028','#4e5052','#8c8a7c','#c8c2a8','#f4eed8'],steel:['#101824','#2c3c50','#64809a','#b4ccd8','#ffffff'],iron:['#0a0c12','#1c2028','#383e4a','#5c6474','#98a2ae'],moss:['#050e10','#0c2020','#16383a','#26585a','#4c8480'],ghost:['#063c3c','#16948a','#5cecd0','#e8fff8'],ember:['#4a0c08','#c83418','#ff8c3c','#fff0c0'],coral:['#3a1420','#7c2c3c','#b85050','#e88c70','#ffd0a8']}
const capMk=(x,y,k)=>markAt(x,y,k)
function capHatAt(x,y,T,trim=capInk.gold,k=1){
 const H=P=>P.map(([a,b])=>[x+a*k,y+b*k])
 puff(H([[-11,-4],[-10,-15],[0,-19],[10,-15],[12,-4]]),T.slice(0,4),{R:5,soft:'#05070c'})
 slab(H([[-31,-20],[-22,-7],[-10,0],[4,2],[16,-1],[25,-9],[31,-23],[22,-17],[14,-16],[7,-22],[0,-25],[-7,-21],[-13,-14],[-21,-14]]),T,{R:5,gain:1.15,spec:.15,soft:'#05070c'})
 crease(H([[-30,-19],[-21,-13],[-13,-13],[-7,-20],[0,-24],[7,-21],[14,-15],[22,-16],[30,-22]]),trim[2]);crease(H([[-29,-18],[-21,-12],[-13,-12],[-7,-19],[0,-23],[7,-20],[14,-14],[22,-15],[29,-21]]),trim[1],2)
 // Two bones, crossed.
 for(const q of [-1,1]){rod(H([[2-5*q,-14],[2+5*q,-6]]).map(p=>[...p,1.9]),capInk.bone.slice(1),{R:1});}puff(H([[-1,-11],[2,-14.6],[5,-11],[2,-7.4]]),capInk.bone.slice(1),{R:2});capMk(x+1*k,y-11*k,'#05070c');capMk(x+3*k,y-11*k,'#05070c')
}

const capSheets={torso:[130,130,65,85],head:[120,110,60,70],sword:[110,110,55,55],gun:[60,60,30,30]},capEdge='#05070c'
const capCloth=(P,T,o={})=>slab(P,T,{R:8,tex:[3,.12],soft:capEdge,...o})
const capHip=-41
// Where the coin was. The light has been getting out through the cracks ever since, and the
// more he is cut the further they run. With the coin home it is whole again.
function capHole(x,y,r,stage,home){
 const T=capInk.ghost
 if(home){puff([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],['#1c5a58','#2f9a8c','#66dcc0','#d6fff2'],{R:3,soft:T[0]});capMk(x-1,y-2,'#ffffff');capMk(x,y-2,'#ffffff');return}
 for(const [a,l] of [[.5,8],[1.9,7],[3.1,9],[4.2,6],[5.4,8]]){const k=l*(.7+.32*stage),at=(d,q)=>[x+(r+d)*Math.cos(a+q),y+(r+d)*Math.sin(a+q)];crease([at(0,0),at(k*.5,.2),at(k,-.1)],T[1]);if(stage>1)crease([at(0,0),at(k*.5,.2)],T[2])}
 puff([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],['#020306','#040a0c'],{R:2,edge:false});for(let i=0;i<20;i++){const q=i*Math.PI/10;capMk(x+r*Math.cos(q),y+r*Math.sin(q),T[i%4?2:3])}
}
// Measured from his belt.
function captainTorso(stage,home){
 const C=capInk.navy,G=capInk.gold
 capCloth([[-9,-33],[-15,-51],[-7,-49],[1,-39],[3,-33]],C.slice(1),{R:5})
 puff([[-15,-29],[-13,-13],[-8,0],[10,0],[14,-15],[16,-29],[6,-36],[-6,-36]],C,{R:12,gain:1.05,soft:capEdge})
 slab([[2,-35],[13,-31],[14,-17],[10,-1],[3,-1],[1,-19]],['#04060c','#0a1018','#121c26'],{R:6,edge:false});capHole(8,-19,4.6,stage,home)
 crease([[2,-35],[0,-19],[2,-1]],G[2]);crease([[1,-35],[-1,-19],[1,-1]],G[1]);for(const y of [-29,-21,-13,-6])capMk(-3,y,G[3])
 if(stage>0){for(const P of [[[-11,-22],[-6,-16],[-9,-9]],[[-7,-30],[-3,-24]]]){crease(P,capEdge);crease(P.map(([x,y])=>[x+1,y]),capInk.ghost[1])}}
 if(stage>1)slab([[-12,-12],[-8,-15],[-5,-9],[-8,-4],[-11,-6]],['#04181a','#0a3a3a'],{R:2,edge:false})
 slab([[-12,-5],[13,-5],[13,0],[-11,1]],capInk.black.slice(1),{R:3});slab([[4,-7],[11,-7],[11,2],[4,2]],G,{R:2,spec:.4});capMk(7,-3,capEdge);capMk(8,-3,capEdge)
 if(stage<3){puff([[-16,-27],[-13,-36],[-3,-38],[3,-33],[-2,-28],[-10,-24]],G,{R:4,spec:.3,soft:capEdge});for(let x=-15;x<0;x+=2.6)if(stage<2||x<-9)crease([[x,-27],[x-.8,-22]],G[1+(Math.round(x)&1)])}
}
// Measured from his neck. There is nothing to see of him but his eyes, and his teeth when
// he is pleased.
function captainHead(stage,g,eye){
 const B=capInk.bone,G=capInk.ghost
 puff([[-8,-1],[-9,-13],[-1,-18],[8,-15],[10,-7],[5,0]],['#020306','#05080e','#0a1018'],{R:6,soft:'#020306'})
 puff([[-5,-6],[9,-7],[10.6,-3],[9.6,2+3.4*g],[4,4.4+3.4*g],[-2,2+2*g]],['#020306','#05080e','#0a1018'],{R:4,soft:'#020306'})
 slab([[1,-5],[10,-6],[9,-1],[3,0]],B.slice(0,4),{R:3});for(const x of [3,5,7,9])capMk(x,-4,capEdge);for(const x of [2,4,6,8])capMk(x,-4,B[4])
 if(g>.05){const d=3.4*g;slab([[2,-3],[9,-3.6],[8.6,-3+d],[3,-2+d]],['#020306'],{edge:false});slab([[2,-2+d],[9,-2.6+d],[8,2+d],[3.4,2.6+d]],B.slice(0,4),{R:3});for(const x of [3.4,5.4,7.4])capMk(x,-2+d,B[4])}
 if(eye)for(const [a,b] of [[0,-11],[7,-10.4]]){crease([[a-2.4,b-1.6],[a+2.6,b+.6]],G[1]);crease([[a-1.6,b-.4],[a+2.6,b+1.4]],G[2]);capMk(a+1,b+.4,G[3]);capMk(a+2,b+1,G[3])}
 spike([[-12,-21],[-26,-27],[-40,-19]],7,capInk.black);if(stage<2)spike([[-12,-20],[-28,-21],[-40,-11]],5,capInk.black)
 capHatAt(-1,-14,capInk.black.slice(1),capInk.gold,.9);if(stage>0)slab([[17,-31],[20,-26],[23,-32]],[capEdge],{edge:false});if(stage>2)slab([[-19,-23],[-15,-17],[-12,-24]],[capEdge],{edge:false})
}
function captainCollar(){capCloth([[-3,-37],[6,-35],[13,-37],[16,-31],[10,-25],[4,-30]],capInk.navy.slice(1),{R:4})}
// From his fist at nought, along the blade. The belly of it is the sharp side: with roll at
// one that is the underside, at minus one he has turned his wrist over for a cut from below,
// and between the two it is seen nearer edge on.
function captainSword(roll){
 const L=captainBlade,T=capInk.steel,G=capInk.gold,q=roll<0?-1:1,bow=y=>y*roll
 const S=[[3,.1,2.9],[L*.25,.7,3.2],[L*.48,1.6,3.5],[L*.68,1.5,3.7],[L*.84,.5,3.7]].map(([x,m,h])=>{const w=Math.max(1.5,h*Math.abs(roll))*q;return [x,m*roll+w,m*roll-w]}),tip=[L+2,-4.4*roll]
 slab([...S.map(a=>[a[0],a[2]]),tip,...S.map(a=>[a[0],a[1]]).reverse()],T,{R:3,spec:.2,soft:capEdge})
 // A dark back, and light all along the edge.
 crease(S.map(a=>[a[0]+1,a[2]+1.6*q]),T[1]);if(Math.abs(roll)>.5){crease([...S.map(a=>[a[0]+1,a[1]-.9*q]),[L,-2.6*roll]],T[4]);for(const k of [1,2])capMk(S[k][0]+3,S[k][1],capEdge)}
 rod([[-7,0,4],[4,0,4]],capInk.red,{soft:capEdge});rod([[3.6,bow(-7),3],[4.4,0,4],[3,bow(7),3],[-3,bow(8.6),3],[-7,bow(4),3]],G,{R:1.8,spec:.4,soft:capEdge})
}
function captainGun(){
 const G=capInk.gold;rod([[-7,5,6.4],[-1,1,6.4],[5,-1,5.6]],bosunLeather,{soft:capEdge});rod([[0,-3,4.4],[11,-3,4.4],[19,-3,6.2]],G,{R:2.4,spec:.4,soft:capEdge});puff([[-10,4],[-5,2],[-4,8],[-8,9]],G,{R:2,soft:capEdge});rod([[1,-5,2.6],[-2,-9,3]],capInk.steel,{R:1.6,soft:capEdge});capMk(20,-3,capEdge);capMk(20,-4,capEdge)
}
function drawCaptain(o){
 const p=captainStance(o),stage=o.hp?wearStage(o.hp):3,home=!o.hp&&deathAge>=coinHome,snap=(v,n=30)=>Math.round(v*n/Math.PI)*Math.PI/n,lean=snap(p.lean),bx=o.x-p.dx,hipY=capHip+p.dy,t=reduced.matches?0:time
 const T=([x,y])=>{const [a,b]=spun([x,y],lean);return [a,Math.min(-2,b+hipY)]},C=capInk.navy,K=capInk.black
 function limb(from,to,l,w,tones){
  let vx=to[0]-from[0],vy=to[1]-from[1],d=Math.max(.1,Math.hypot(vx,vy));if(d>2*l-1){to=[from[0]+vx*(2*l-1)/d,from[1]+vy*(2*l-1)/d];vx=to[0]-from[0];vy=to[1]-from[1];d=2*l-1}
  const b=Math.sqrt(Math.max(0,l*l-d*d/4)),side=vx>=0?1:-1,e=[(from[0]+to[0])/2-vy/d*b*side,Math.min(-3,(from[1]+to[1])/2+vx/d*b*side)],on=f=>[e[0]+(to[0]-e[0])*f,e[1]+(to[1]-e[1])*f]
  rod([[...from,w],[(from[0]+e[0])/2,(from[1]+e[1])/2,w*1.05],[...e,w*.92]],tones,{spec:.15,soft:capEdge});rod([[...e,w*.92],[...on(.5),w*1.05],[...on(.84),w*.95]],tones,{spec:.15,soft:capEdge});rod([[...on(.66),w*1.16],[...on(.8),w*1.2]],capInk.gold,{R:2.4,soft:capEdge});return to
 }
 const hand=([x,y],B)=>{puff([[x-4.6,y+1],[x-3.6,y-4],[x+2.4,y-4.8],[x+5,y-1],[x+3.8,y+4],[x-2,y+4.6]],B,{R:3,spec:.3,soft:capEdge});for(const i of [-1.6,.6,2.6])crease([[x+1,y+i],[x+5,y+i]],B[1])}
 function leg(h,foot,lift,T_){
  const H=[h,hipY+1],f=[foot,-6-lift],dx=f[0]-H[0],dy=f[1]-H[1],d=Math.max(.1,Math.hypot(dx,dy)),l=Math.max(18.5,d/2+.2),b=Math.sqrt(Math.max(0,l*l-d*d/4)),k=[(H[0]+f[0])/2+Math.abs(dy)/d*b,Math.min(-5,(H[1]+f[1])/2-dx/d*b)]
  rod([[...H,11],[(H[0]+k[0])/2,(H[1]+k[1])/2,10.6],[...k,8.6]],T_,{soft:capEdge});rod([[...k,8.6],[(k[0]+f[0])/2,(k[1]+f[1])/2,8],[...f,7]],K,{soft:capEdge});rod([[k[0]-.6,k[1]+1,11.4],[k[0]+(f[0]-k[0])*.2,k[1]+(f[1]-k[1])*.2,10]],K,{R:3,soft:capEdge})
  const x=foot,y=-lift;puff([[x-6,y],[x-6,y-6],[x,y-8],[x+6,y-5],[x+12,y-2.6],[x+12,y]],K,{R:5,spec:.3,soft:capEdge})
 }
 // Cloth hangs from a height and is torn off ragged near the ground, wherever that leaves it.
 const hang=(top,P)=>P.map(([x,f])=>[x+(f>.3?(1.4*Math.sin(t*1.7+x*.2)-2.2*p.lean)*f:0),top*(1-f)])
 const near=[p.nx,p.ny+p.dy*.4],far=[p.fx,p.fy+p.dy*.4],at=a=>Math.round(a*24/Math.PI)*Math.PI/24
 c.save();c.beginPath();c.rect(-40,-240,260,240+floor+1);c.clip();c.imageSmoothingEnabled=false
 clayBegin(1,-1)
 const [sx,sy]=T([-2,-36]);capCloth([[sx,sy],...hang(sy,[[sx-12,.1],[sx-22,.44],[-33,.8],[-39,.99],[-31,.92],[-27,1],[-21,.88],[-15,.99],[-9,.84],[-2,.92]]),[...T([6,0])],[...T([8,-29])]],K)
 const F=limb(T([-5,-28]),far,20,8.6,C.slice(0,4));clayPress(clayStamp('capgun',1,-1,captainGun,1,-at(p.pa),capSheets.gun),...F,capEdge);hand(F,capInk.bone.slice(0,4))
 leg(-4,p.ff,p.fl,K);leg(5,p.nf,p.nl,K.slice(1))
 capCloth(hang(hipY-3,[[-10,0],[-17,.55],[-20,.84],[-13,.7],[-9,.9],[-5,.68],[0,.06]]),C);capCloth(hang(hipY-3,[[5,0],[13,0],[19,.55],[21,.78],[15,.66],[12,.8],[8,.45],[5,.1]]),C)
 clayPress(clayStamp('captorso'+stage+home,1,-1,()=>captainTorso(stage,home),1,lean,capSheets.torso),...T([0,0]),capEdge)
 // Under his chin, and behind it: nothing of the coat is ever over his face.
 clayPress(clayStamp('capcollar',1,-1,captainCollar,1,lean,capSheets.torso),...T([0,0]),capEdge)
 const g=Math.round(p.jaw*4)/4,eye=!home||deathAge<coinHome+.9;clayPress(clayStamp('caphead'+stage+g+eye,1,-1,()=>captainHead(stage,g,eye),1,snap(p.lean*.45+p.ht),capSheets.head),...T([4,-36]).map((v,i)=>v+(i?p.hy:p.hx)),capEdge)
 // The sleeve, then the sword across it, then the fist closed round the grip.
 const roll=Math.round(p.ro*4)/4,N=limb(T([-7,-28]),near,20,9,C);clayPress(clayStamp('capsword'+roll,1,-1,()=>captainSword(roll),1,-at(p.sa),capSheets.sword),...N,capEdge);hand(N,capInk.bone)
 // Going, he goes as foam does: from the edges, upward, a fleck at a time.
 if(!o.hp&&deathAge>foamFrom){
  const f=(deathAge-foamFrom)/foamFor;for(let y=0;y<clay.h;y++)for(let x=0;x<clay.w;x++){const i=y*clay.w+x;if(!clay.rgb[i*4+3])continue
   const v=.55*speckle(x/5,y/5,7)+.15*((x*7+y*13)%16)/16+.5*(clay.h-y-20)/120,q=f*1.3-v*.9;if(q>.1)clay.rgb[i*4+3]=clay.ink[i]=0;else if(q>0)claySet(i,clayTone(q>.05?'#fff4d8':'#8cf0dc'))}
 }
 clayShow(bx,floor)
 if(!home){const [x,y]=captainChest(o);c.globalCompositeOperation='source-atop';drawGlow(round(x),round(y),21,'#5cecd0',(.42+.08*Math.sin(t*3))*(o.hp?1:1-easeStep(deathAge,foamFrom-.6,foamFrom)))}
 c.restore()
}
function captainChest(o){const p=captainStance(o),[x,y]=spun([8,-19],p.lean);return [o.x-p.dx-x,floor+capHip+p.dy+y]}
function captainShadow(o){const p=captainStance(o),f=o.hp?1:1-easeStep(deathAge,foamFrom,foamFrom+foamFor);if(f>.02)groundShadow(o.x-p.dx+4,38*f)}
// The coin, out of his pocket and back where it was taken from.
function drawCaptainCoin(o){
 if(o.hp||deathAge<coinThrown||deathAge>=coinHome)return
 const f=(deathAge-coinThrown)/(coinHome-coinThrown),p=captainStance(o),to=captainChest(o),x=round(player.x+8+(to[0]-player.x-8)*f),y=round(floor-16+(to[1]-floor+16)*f-34*Math.sin(Math.PI*f)),wide=Math.max(1,round(4*Math.abs(Math.cos(f*14))))
 drawGlow(x,y,20,seaCoin[2],.75);for(let j=-5;j<=5;j++){const k=round((wide+1)*Math.sqrt(Math.max(0,1-(j/5.4)**2)));box(x-k,y+j,2*k+1,1,seaCoin[0])}
 for(let j=-4;j<=4;j++){const k=round(wide*Math.sqrt(Math.max(0,1-(j/4.5)**2)));box(x-k,y+j,2*k+1,1,seaCoin[j<-1?3:j<3?2:1])}
}
function waveAt(at,t){return player.x+4+(at-t)/waveRun*104}
function drawCaptainFront(o){
 const a=o.act,t=reduced.matches?0:time;c.save()
 if(o.hp&&a&&!finished()){
  const p=captainStance(o)
  for(const b of a.beats||[]){const f=1-Math.abs(a.t-(b.at-captainGlint))/.1;if(f<=0)continue;const [x,y]=b.way==='s'?captainMuzzle(o):captainTip(o);starGlint(x,y,f,16)}
  if(!reduced.matches)for(const b of [...(a.beats||[]).filter(q=>'hl'.includes(q.way)),...(a.reds||[]).filter(q=>q.way==='sweep')]){
   // The cut itself, left in the air a moment.
   const d=a.t-b.at;if(d<-.15||d>.12)continue;const f=d<0?(d+.15)/.15:1,k=d<0?.75:.75*(1-d/.12),[A,Z,cx,cy,r]=b.way==='h'?[1.9,-.84,o.x-7,floor-54,47]:b.way==='l'?[-2,-.66,o.x-2,floor-48,46]:[-2.2,0,o.x-1,floor-10,49]
   for(let i=0;i<40;i++){const q=i/39;if(q>f)break;const w=A+(Z-A)*q,flat=b.way==='sweep'?.16:1;c.globalAlpha=k*q*q;for(const e of [0,2,4])box(round(cx-Math.cos(w)*(r-e*q*1.5)),round(cy-Math.sin(w)*(r-e*q*1.5)*flat),2,2,e?'#9cf0dc':'#f4fffa')}
  }
  c.globalAlpha=1
  for(const b of a.beats||[])if(b.way==='s'&&a.t>=b.at&&a.t<b.at+.07){const [x,y]=captainMuzzle(o);drawGlow(x,y,26,'#ffcf70',.9);starGlint(x-4,y,1,22);line(x-4,y,player.x+18,floor-16,'#fff4c8')}
  for(const q of a.reds||[])if(q.way==='wave'){
   const g=q.at-a.t,X=waveAt(q.at,a.t);if(g>waveRun+.45||X<-60)continue
   c.save();c.beginPath();c.rect(-9,0,170,117);c.clip()
   // Steep and curling over in front, a long back behind.
   for(let x=round(X)-15;x<X+52;x++){const e=x-X,h=e<0?23*Math.sqrt(Math.max(0,1-(e/15)**2))*(e<-9?.55:1):23/(1+(e/21)**2)+1.2*Math.sin(x*.4+t*9)*Math.min(1,e/12);if(h<1.5)continue
    const y=floor+7-h-(e<0?0:0),day=o.dawn>.3,hollow=e<-2&&e>-10;c.globalAlpha=.95;box(x,y,1,117-y,day?'#5c4870':'#14505c');c.globalAlpha=1;box(x,y+2,1,h*.4,hollow?day?'#3c2c54':'#0c3440':day?'#a86c84':'#2c8484');box(x,y,1,e<2?4:2,'#e4fff4')
    if((x+round(y*3)+round(t*20))%5<2)box(x,y+6+(x*7)%9,1,2,day?'#ffd0a8':'#8ce0cc');if(e<-6)box(x,113+(x&1),1,3,'#e4fff4')}
   c.restore()
  }
  if(a.kind==='dazed'&&a.t<a.length)for(let i=0;i<4;i++){const w=t*4.6+i*Math.PI/2,x=round(o.x-p.dx-12+17*Math.cos(w)),y=round(floor-112+4*Math.sin(w)),n=Math.sin(w)>0?2:1;box(x-n,y,2*n+1,1,'#ffdf7a');box(x,y-n,1,2*n+1,'#ffdf7a');box(x,y,1,1,'#ffffff')}
 }
 if(!o.hp){const p=captainStance(o);if(deathAge>=coinHome){const d=deathAge-coinHome;drawGlow(...captainChest(o).map(round),round(20+26*Math.min(1,d*2)),seaCoin[2],.8*Math.max(0,1-d/1.6))}
  if(!reduced.matches&&deathAge>foamFrom&&deathAge<foamFrom+foamFor-.2&&Math.random()<.9)captainBit(o.x-p.dx+(Math.random()-.5)*44,floor-88*Math.random(),-16+Math.random()*12,-10-Math.random()*26,Math.random()<.5?'#fff4d8':'#a8f4e0','foam')}
 for(const s of captainBits){c.globalAlpha=Math.min(1,s.life*(s.kind==='smoke'?1.4:3));const l=s.kind==='smoke'?3:s.life>.3?2:1;box(s.x,s.y,l,l,s.color)}
 c.globalAlpha=1
 if(o.surge<.5&&(o.part||!o.hp)){c.globalAlpha=.6*(1-o.surge/.5);const r=16+130*o.surge/.5,x=o.hp?o.x-10:o.x-20;for(let i=0;i<48;i++){const q=i*Math.PI/24;box(x+Math.cos(q)*r,floor-56+Math.sin(q)*r,3,2,o.part>1||!o.hp?'#ffe49c':'#7cf4d4')}c.globalAlpha=1}
 c.restore()
}
// High water comes up over everybody's feet.
function drawTide(o){
 if(o.tide<.03)return
 const t=reduced.matches?0:time,day=o.dawn>.3;c.save();for(let x=-9;x<153;x++){const y=round(floor+8-10*o.tide+1.1*Math.sin(x*.13+t*2)+.7*Math.sin(x*.29-t*1.4));if(y>116)continue;c.globalAlpha=.6;box(x,y,1,117-y,day?'#6c4c74':'#10404e');c.globalAlpha=.85;if((x*5+Math.floor(t*3)*7)%17<11)box(x,y,1,1,day?'#ffdcb0':'#a8ece0');c.globalAlpha=.35;if((x*3+Math.floor(t*2)*5)%19<6)box(x,y+4,1,1,day?'#ffc08c':'#5cb8ac')}c.restore()
}
function drawShoal(t,o){
 c.save();c.imageSmoothingEnabled=false;const s=reduced.matches?0:t,d=o.dawn
 for(let i=0;i<22;i++){const y=73+(i*7)%26,w=2+((y-70)>>2),x=(d>.5?34:30)+Math.sin(i*2.7)*(3+(y-70)*.5)+Math.sin(s*.7+i)*1.5;c.globalAlpha=.25+.45*Math.max(0,Math.sin(s*1.6+i*1.9));box(round(x-w/2),y,w,1,d>.3?'#ffe8b0':'#a8ece0')}
 c.globalAlpha=1;if(d>.02)drawGlow(34,66,60,'#ffc070',.5*d)
 if(shoaldawn.complete&&shoalnight.complete){if(d>.01){c.globalAlpha=Math.min(1,d);c.drawImage(shoaldawn,-8,-120);c.globalAlpha=1}c.drawImage(shoalnight,-8,-120)}
 c.restore()
}
const shoalnight=new Image();shoalnight.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKAAAAEkCAMAAACfR8plAAAA51BMVEXw//Do//DI7Ny03OCd0NOUzMhc6MS4tGSUtKx8lJReorBgmLBcnJp8kIhYkpNsjIpsaDhXi4tNhIY7fYRHeHtYcHBDb280aXcva3QkbGwyZnUoXm4wXGswXGkeXGZAVFosVVwgVGAmUWMsTFQjTGEoSGwURFAWQlgsPEYkQEwgP1IgP1EeQFAsNCgcNT8aMFAUMEgeKjYaLDgQKkYMKj4MLDAWJjISKDoUHCgQGigkGCAQGCIOGCQMGDIMGDAIGCoKFiINFCAKDxoIDhgIDB4FDBoMChIHChQGChgFBw8EBw4EBQ4DBQnPDLusAAAagklEQVR42s1cDVvbSJLuC3cbuCRsLmGWHJOQcY5gDEOQseeCL0ie2N5tm/D/f89Vf1d1V7dkg5lUPWXLUqv19lsf3ZIN4kdBGm1IQaqm+lFV1tQ20h607+38gC1qDxHRuSVGGjA11opIPj86wKRHg8BiMqLeLbqAlKLPo662wCD2+FJro62x+4NFsvMwFy/gpWSGB+zfJatNRqukrx9kX5uJtYaT4WibIvC4cOQ/PromY48Xg1uXKw5gnIM4dqJY+bxYI3Zy1nRs02wUg3+BCMwaxf5z2F/N4OcODC5+av35Y7B7PKic7nWOnZ0Hxx9cb6dam8GrRyBlZ825uF2rLgpVshDPVx2uM5BazCdXWbozWNm1zGOuRqlYgAUGrzL8xRzG806Ru1h3ujG4SRZXnsftrGt4BivPEc9VWdfiLo3Kqy4MLjrP3s2WZ8LAINovKA8xnz1mX7W1WcMhjGPwp1kZeB+jfYKvedy9hbtf2x6HPIO5ytJE9gTKZYlQzwOw4hx+yvjLMxjPWdtGsTaDVnragMOK4/LB6AcpNx0ZbOwzoMzzoDKinTW9twmD+nlVA9jMe+OF4a/ZPFs2Z/BHQ+WxZrKuDL5ojUGDa2mt8c8AF8oa+26st1hoW2xgHmFrG0n2iSUwha1pmIr8CFWmi48l42MBqJaEP/PcD/EWW2/RswaIrbVzaBkstpHBx36f6PwcjZ/1noDBRbtCnCKrgnldaCuJZ9DJ57SNZxCJSNbjdA7mnkun1XubDAasjgfPW04T/jpxmVC4EYMd75r4FcVD5xLJVWpRIe6CRVoRq6LP3ThsZ1AuOAazOV8Va40ziAVr5vND6gwCGPYLfvzhM1y9IEk87mS53JRBEl80JqJvHpaRZe8G+DlcrheDVyEGY22Qubz1ddDJwpqbh/Rnw2VcRRfaKkkpZGJdVgyFwsZPQ+IJxq+tKsYibt/4fty5mXksH/PSxwGe66KZJFv7FpazRa59yhtf5LL8QQgGBoMvhR0vtpDHzlKuMM+586McHaRrKWKyCSvC0I+gfFDLzs1cnCZ1gGeQ69vsk/DqALr9CzzVWUkjPER6yVpEttYZHIOkUC9g2R1iIhePGGVOS0hlthLa82SDAJo1gdoUiycS2Vaq5YIwKK2IlLemuE5xVsPSLGy3GwbItpHqfSCJkBjkvNNlJboNBm277yCtc3HKX72RyUVtAWbayHoR0NUGnQJYGHTH/OxKYJlB4trvQURp7qiSfN6YR8WJR5jEZ3DrAIMzDAY0FEVvM6p28gxecRTimFt8T0Xwta+XaKURG/ShznfmEuVoFJs2LiWHTjMYV9vlBlW4WwyyQWg+fv8uv2cANvHc22SstU6WVK9PpGOQqgGSBYjuNhel2exzG4eK+6ALa9YfUr1KPo1bAHJzbuzxZbjSok5U7VsSrZEZlep8GSoh0RI+XQebJ5mJ+QXNAKQMMPHlC8MT5uoFw9t6qllLGARwsFdjs8U5fRU6213M1NsyaWY7XKkVujBt5AHCSD7Xiy2rrCmDA4JuUWZwi7w525F2ttMAFbgrPOPWCkyJwcXTMChN1A2S9cCiCND2sZPtfecREJocYdH9NAwCNpWxCTrFYK3AyBiaeRNPgQ/mEJyxCb5FCWBdQw/bNOXXOotOefivZBDQ1Y67HEDFMMVGGdwif4AOJUWWwbouAdxqblhwZYApg/hVxWBWzjPWVSSmYg0GCcDtVpck5vMMZsbSEoPnjK0Th10AKgbrPMAtV8BODMp6UWCwGHuc4li8agvDsJTKrlcUgXUJ4FbrdAeAGzAY5y3l7t/t+4suidyVwZp4ncbgdjn0K5UcwLoFoBpmg+xC23liuVgsSfU4AMscfD6Hd2cbcNgOEJba9t4zyyBNRy5/32/AnwtCu06Q6UrFAKyk5voBMcjz95lvf8XEYBkg3PIBwkXuvjjNXcrbe6Ixlx147MBgBQxWXQB2Wimss1qo0UJApksp/dpAjiiE3QBiDlP+Yg47oW0DCPgaresyGPh6b20T/hKAyasuMoBvmQE4gqPOTrSdazsCTHk7t+3MOaOSdQBYFXwsWrhLs2TtVav3abpuDQzWuSwRdLyOw6Mih+eWww78ZQHqwkdisFkrBkPsBf1P/bpmHLq1aArQlMjaxWDN+1hUNgI+aXsHelK/BYaUHSp7f1QfOTsH83pidaTNaWVNcaLeMwClaqu24emwY5AiXDoGq0h7MJZ3EXfrxuEVZrBmAboa7kKwjim0eBWDlUJV1e/g/VNlWHyrFXgEzoSTc8upNp6/VKWNLakfElEGR7Axkqg1zh9ZIQYba0HfAea3mi8RxHO4RhwiBuvwuFx9G2E4wwzWBKD5KNyvfz9pA60+VYfV2+ptD/Tt23OB5b3i9dDqCcSssiKH0vEiv9stD9Bw1pMjxAvCp/ZrgIg3tQ34wADnYaMUoXsGCuwdautUYbSHR45B9RkBdG0kbo8BGkYF/PLcyrter3oHqjnU6D40gsozca64+wB20YU/w6DxrIsys7KRrvq5d5P7CJ89U1QBIYj+xbzytkF4SPl79uzZevxZfmzajnyUaYB2JqTtEUD1WbtY/4YfmOtZ9j45dM3hYcSfYvC9i8FPVivNY0cGa3d56bPc1U68KtS/sFH74YucWEy2XIB/QSP+nj37UBttwMcj7Zmmpcq43ECVZIAQ4irj57tw/Lv7HTXohbaL5YcGTOmX35Yen7AILwJ/hsOANIuPMDjyAHGLkR9tAGhiUyxT+QL2m9GIPxWDSkclryYeHmF8gGBEGXxBz3H47HGBUX2xqrBpDn8L+CzK88NDQFiBjYA/bZDHYCPWpHlXHvb7vteeQWiQnOMBms8pg1/qZf0F9DfQDyJwp+U/nIfN6qLqxmD9HXkSFDEo03Mcw9IyWAMobV+0AbYRoBsButGH2nnXe/kCamCj7MLyV2kORxmT5t3MuH6/ZXBkRxCdEwCqzyIzdrUOUGsqyt8zlMONX1G1MxgzFbJEcmcRBh3uE20n2o5GR8aOjs5DDIIcHWr+Pmi7qC9Gypo8h4EfGmvOx1wMjhx+E78Mgy8Cf4RD4M/E3wXisFwHZc0yeOUZlKN2BusihydHPg6fnUDsjQ6tQfzttMagZLhU5oLQxWhk3WJwVB9FiuPvk+Vv1D6PlGKwC4NWTrQZPcJ6ZOzwCJg7AVPaqFfI4tEFmDmXFclsjRCD0W4rV55BEMFyfKLtxPnZm/FvBf5ttDU5317Ffo186RCyOeIZvMIMUh6PIh4PX1juRoY7w1+l+cuLHGUYJABTIQxma6zh8QjxCHOw5w5mEbBRoUbTGiI5jhCvL3J1RnD84Tg8jLWBGQZWY6CtHOZC0DMoMyciCkW2d+rtk9EHyIgPowZejRnt4uKdRwRIOTQ8fiB6oc2oQgqe3i6DLXF0wtioo8k6U6ejWpyf6z4XYtBx+JbEoctfp9jbidfzSUwTdcMYVPIpspNSVV6jyqBSvQFAx+MnH2sh7gJ3Jn9R/L14MoBEGmt6boj2NU/CYB9esP2q7WT0RVtJlzb+DNJ+ajJsy/iYB4j27fhtC7DfgUEin9dpTFiTo7UopC5mxm55DHwao/tN2wF7ft+C4rbteZ4jzhzC/noM8qPdAoOIQojBVH/1xmk4rlT9YJHrw8Sd0Qq2K/0ejjoGeX1EBvVvKtdO4gcyyHFJefNqOhqUGezLHEdPxKBy85oh2DmNxbr8/ZoyZSAm3PaLDNpa14HBXKZ3N4dwnSoTGGT7DJW6JQa7Kcuh7Om1olZZjRLtxOBgIB7MH+JwQPbp90rPhpKsxyq9v1ipB+b31vD2KAzG2VzZykcYbJAhBuP6aBn0v2gWo20gVJ+xP2XiYUAleR8PAji5Wq2AwWYU7OEIB9aLCYNGA4fur2UxfwjbZDaZKXk0BqNcaWTfIsUM4kiUUZYgcDMkot+Ho49kDmHTh+v3LVdKpP3vDI6/PmJQbWfAPTaDIZuVx0PONo3UuPS2tcozGMDNVkFXbkvFYL+vx2zeIXofwqOFqKMO+jT/V0C6/8kQ+OtrBhE4JH+AzADbFhgMCKWtNjruEJtBeXAa4L/97Q8Sg/2KsU3F/SVkD3qBqOtXmMHK7qtozE2o/vE3ADjR+7fAIPBl4rAKjNGZLk+dY1ABXFkRPH+bcKjOgVjuX08sRCcAsFeZb3oDuInnyEcdiMakPq22k8VGAeFkgv5aOEANzCF0AEtFnSFsFqvQsdKq3fizra9BJtcTyYuKMi2oomineiEIha4vPve1mZoTbL1a0xspfFZmk8DTbCadE/W1EYcm6mJshsESb43XKsuZ460XVPMX8CldeZlFUcd8mlms2gTizbwrDvr6vbHWhTfiA4VP4YphIY50rfNMJtgwg26WDGJqVRSDVZY7q01Q69fVRDMzoRmBnNpBVvD/B6PrYK9WnSuMjggnLgb1nDDhnWoA8nFnc8fUQfz/Gy2XTaPjL1iKNOFQzxRO/schtHOC5pBMYEnUWaxJrMJUB8j6PWvOt47FdmmoNtpclhBHEs6C2fI8o7GKY9BFTuWtcjh7iRZyvkJR6BCiGEyjLlTlCcl5ilEsw+9S7H+qInWj742vPqQqNc6uSY0hTk2d6FcLXJ02DKL/o1W5XyIFv7dy53PYi6szAWNgi8vpbA7rLG5chHtf9701Vb+r4lh0ddDjmkVzClf7+Jz2v91y6w0fS7Q2YmlSbeinia2Ds5zO7u87cuj/USxBx/4XtYTPJuINKZqHOY/eK+FjLqQQroOEC///yODHNA36xU/Io0bX86rxdaUPR8CWfWjmfEzyBCGVEwAnFULpFhCzBJZNITUXO4KWxIx6RpbanDaMLSHPnUH9vL5O1zJuSXPvAd7jFY6FlcRgk9YZrN6vMU/e+kvk22P77ueSOPZm9xjg/f1K0oKT5A6pg/g/xTZ8jhqOjluNxwcaAbyXUe7GOS24nIzWNkSPu6nzsTV//fsUYIQvfrJA6mAkJDO78BZM44vnWJ2/DMA4j3FNFHE9y8h6/PWP9ezBVGaeweJ60Ecezt9l08Tzba87OhOD3FyRA5jGnq+DUX2h/1O5n1/XOD32RmP1mqxPvLUwiAqOfYIkopoRzwnJmspi7llzno+9H88laAohCGcrSdepq0hoHYwrITcH89KvjrHBXILvPT2XCcCVKoSltb+w1fU4z5rjLVeP+mklqlydIbVGVUGGwdWsoCsRj93OHXSNHSzF58ycF/oJd8foKcIsAqjnOg7ZLDBIYwetU8w6IPg83FOxdcix31gOrycTbvVMAa4MgyH+mPXgcXXcO66CVtrWFruiPDYKffB1MJqMAYHMrLfCXV3uHqhPs6PBa24OX3xvhSshzgM6D5vVwoo82yJ10HKmtNGW16qwv0rW4Mdm3Z+uTxDAVcwgqYMzl8WRLkPsNZS3tvnQVirL/4Tcp93fOxQRNklxhXZuPWjk2FqZP8oRwVul52IG1RI/ii8mhfStwD2piQJqakPM1xr+vzs3tObgubGJGHbPkGYrc+HIizPuRsUiRAweb088g+66AVY6C95jITMJ9LQlu/bZaK9bui8mAO9nT8LgsV/R2MtOku9EZjyD6J50qwDDE5AShSYnIoD3vg6ejoOOlU21Inl5+nIfdPzSfkZtnZD27vh4fO0ROoD5ZzIxQMexGJ9G6q6BrmQwT53gMZzaMdn9/iyj135NyBLo60kI09jFM4ExEQX5b7CXp5rB8X7EbToqIqadv3+fMTGIvidhYtBxLezViMf8Z8tPQDeN/Tnm0Pn9aLZzrERPvAKXCYH2vjjhIfGe0v0EV8rhKaMe4UrV6dUqfeLFByGqg1FOYO5c/Jn48rE3HXMe9RE4xmO19+y60EXPU+NnqlwKrxSDp2ksoTgcq+gzWbzv8pjkAs3bMdpH85jEH7lPsRhZ/oDBNMqntFrsI4SG02nC5Ck9NxybXkfPCRkPu0whM92K1EHsIRpTjr99nSfIy5FHQ0RMUcXBeRwp/0yfONjeFydVbkrz1W7vaw01MeY5rpauTfy8n32CTteD92T9KpBvkujX3rXYzHbneuja4Hu76HlrfuFFns1EsRdVG8Od9bHPkvGY8fUpjsdwjDxrncTfdqXfdSb3xcEz6krx7GYRTven47xmePSVcNLOFrm/IncmIsQbveY0eNlplCXjTD0ch1hU77YOrrL35xF/8bMZdg4lOaw87OqMyRQye5+ecpUqjGEy6fq9EvIxAjgdhKyLYmiq5zgTgy4KudkuPxf72WQ2K3NI7pMog6cDiWrraZTDJv6s2jx+yc66SewGX3TnMPavjkH4LQtXAx3KYm7EOR31YpV+m1jGlTKof2vjPTrVHtfr6FABpy6PQz5PaUSMU/R4f/yMgfsGdBJlinuSZACGvoBQdPV9hLwkHLcZhOHq7JySPt0yv1byK9aBgxsqjM4PVDcCKozOJBuZI4NcB3QTfsWQFQsQ+h3ovj2hU1QDp8azSP4JitGp8yWdzwmvkw7fF/PqAE4B2tQyqPnU+Wpry74RE43jcbg6Ekt9nEN2XP7eJMbVilPYn3ypZAaY9oelfpYz9WXfvGfjzwGE8wZkXRPw0igsK3nWTwDaV+1xXaUZJdgMmoGKXxsbvqoS9NG6a5bNDVpvMIOWOvfDTRxtWva9jSl3KjakJdCcz60tzaqGy4oMrhCDBJ8HOE748nFo1w37fl0wQNQbHpm1zTRdW9OKM+OfF68yAB13/wwZ63I5WjNPB6kDUAs0N5kozPxuZpb53YwDGOEjs59B919uPrZziq/Cg8z46L1JWsmTdR6po74H8edXpQ+XP63hbbyvdF5JBLfz92gb29fMsdy5uX5+73hNkY7/IRw+vggW+8GbrwcHbw4ODvRO/Qqf1THY9bs+lo43kQMtLMe/26PF8w1AC+LrPw5Cp3r74OyjUSd66xcw28aLx+LkH8jO9Jm4L/3+y0dznA4GPquXP/3nrwcCX+HNRyq/aDzoCnqPUyOK5zeh7wPgGLVXr2fWCErcB+wzAN6gEb+xLYXt7YzydUZw4f0RE27rjGI4Y/bGPeo2Z6S9U3SesMc+cldNsETXx3vPSP/4GliivlEfCcf2XOFOHcZX8Dg+xlfG5q+sPg3PYhmm+yzmIb7mGTr3Ix2XCPjUsW+Wd4R2z71HPnQ97FKmyDHA9y1lMfUjahGY2NVbYtht3B7M2dkeGtOQnBPO+4aOGxvuqaN7ts0uvcrH0EPEp2HQjmDXXHsXcYrlW8CZjsDv+TYk/gjIhwGDHSbtxR7bJT1qBs32rnodDhNufP9Y9vD1GN2L+DOCMe5ifPQae+4c/S6G6TjCuP0eYG/4zV1lSFg5i/jBXKqRnIWrY0weccJhYAPed4Vu+y2M8Rsa7zDmL+XTbbv90NPN0Fi4Sth3s2fed4dRj7TtmYJ0o1UMEWaFb4jHGnlW+VadasZxNkRtw5UcthvVWH+O0J7pXjA+J9+GdGzqXIH33dDe/Ih2/bEb1Jaid0duiA733Dk3pAU9L75+eN8bCoIF478ZxmLP2x0m59zs3URjgEbf9jzpcT/DYeKbZLQ27MTff3IRt0rmyLDMveLtOWkXn0faxnKbWJsKddodsqRHrHPmmvjKEfrkap2Q3ZIeBHOcyP8iK4lpgzXlM4NlXupTRGPjMLI+n5f7znF4W+buNokVwbcpcDYvxGxXKcV0NDaRxluX/tp9VrY2v4UcYxmM4mgbHMY1Al2XHhNxbrXjYbnYWLk6hWsUx+B8w9ybtwqpZXzvvpKZtnfibo41OpPWvduOdTGtdWm7XNQlNV6sWTfaYrJ7XqF6UYpPcbtmbcp4hZ0DGf7n3eu0q4O3LfHWvfbGnCCEHftm6q9YmxM6p865OjpP+Zt3nYNjXsWa9WyeXwGUjs27xDnrc9HFp7eFatBZmFEU4tWrKK2uyh51Nc0eu5tzRupXuWJxaz7IYmYtmK43s1UqwZSvoW06RxmF2os169Om9XG+1joMtRfcOMvrokebm9vmn8yK+nHWJ/MHjqOlDq69xstw8hA+7bVFYU21IX/IU2V+XylJVqjRueKh6+QsD7eZ7Pf7Xxnhzw0xuE6VnZdqYm7tl9ZEo6+clK8puD46zZ/MNUvoY7yvXv3rX8ZeEb/GfhEdVlC8v+dM3KwxI2KApXWTKOZSJx47RMNtGWAp/kX5qmr7dSpJ3mUrS77u+Rgs56XI8REikQNI2zPPdW7LM7jajvBlntuI9krxf6ncPkZlLvAXP90qVxgGYO5eMlo7MVlOojAUGd/mLpi9q2P6ifp0qJ4/f+42+bbPn7+e04xg8TlPRlUwRahVzM3eO7OHez7IAPSdot4gNC9fQ/vnzy+fvy7Ug8IqmKvpgq4UuXziACY1E2CBvAYS1dvr3H1Jyfg8EC3PVHkGac/KtZdGFI2lSo39nV3Lk/ZiXrr30sYlCRmBrzuAVMll+HTZMgOUnjZHDN5l17fFLDYYVPgBLgA3V1z6Q5eXhMM7NrfZ2J+jZzNtMxsP0B4FDCb8FK7bTpzkn3dxFV6ka4016qDx5GXwqc5sXxNC7YnqHCehspA4FZmaytRBJPi4calytfKwwkP8pt3O1jmKjsFmY7DLdyC3fL1Cn13kGTyvdbpcpvflLXMCG4O3/BqvONvbOSOgD37Wn3S5gT2k3/Y6c8vGYNsKk6v5cP0AUeMFNAAy1B1aq29NDJRj6S6XxV3vCjFKAPM6jFX59XZu8lh7FhAjvFp99cndB+TuSQqzUUGSy3m0yrOmLGq8Bqehj8HXHo9iHe5uDXd8jCrWbN1W2NS857Yd6k1qoijeU6QjvjPc3YVEuUV3BgqJZwFvg8LHu3QuKdVFs5op8svck/oeVeDhMasdXMW46/AMj1s7uvVgOYeKMZOJLGbOtWXRc32Z6ZfMJ6Yf0braIh7XKxS1ML3DmVLIKnOt1y5n5jaPdHsVzvyY0hjMrGUS0Re6NFkaeOTnAuDtMszHgRM/G9qozPFnMIhu6zLqFbN4eX6prx1yAY3O16I7u0hEcaQ/zdtnveiu7q74DCjKSGDntRl/xAITVwrP3d28Ve9YDuf/D9RWC4ezAKUEAAAAAElFTkSuQmCC'
const shoaldawn=new Image();shoaldawn.src='data:image/png;base64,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'
