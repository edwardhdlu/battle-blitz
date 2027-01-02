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
// Measured from his neck. There is nothing to see of him but his eyes. The rest is shadow, and
// only the chin of it moves.
function captainHead(stage,g,eye){
 const G=capInk.ghost
 puff([[-8,-1],[-9,-13],[-1,-18],[8,-15],[10,-7],[5,0]],['#020306','#05080e','#0a1018'],{R:6,soft:'#020306'})
 puff([[-5,-6],[9,-7],[10.6,-3],[9.6,2+3.4*g],[4,4.4+3.4*g],[-2,2+2*g]],['#020306','#05080e','#0a1018'],{R:4,soft:'#020306'})
 puff([[-6,-7],[10,-8],[9.6,0+2.4*g],[5,5+2.4*g],[-3,4+1.6*g]],['#020306','#05080e','#0a1018','#141c28'],{R:5,soft:'#020306'});crease([[9.4,-7],[8.6,0+2.4*g],[5,4+2.4*g]],'#1c2838')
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
const shoalnight=new Image();shoalnight.src='data:image/png;base64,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'
const shoaldawn=new Image();shoaldawn.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKAAAAEkCAMAAACfR8plAAAC/VBMVEX/9tD/9Mz/8Mf/78b/5Jz/4p3/4LD/2KD/15H/1o76zoz6zYz6zYv6zIv6zIr5y4r5y4n7yob5yoj5yYf5yIb6yIH6xYD4x4X4x4T4xoT4xoP4xYP4xYL4xIL4xIHwxJT3w4H3w4D5w3r5wnv3woD3wn/3wX74vnT0uHzxwYjxv4YAAADru47nuYzluZHouI/nuIzmuIz0tHDxr3Tmt4vlt4vltovltYrktYrotIzktIrjs4nksovjsonvqG3oqXzjnXTetozdtI/isYjdsY7hsIjbsI3hr4fgrofZr4vfrYbfrIbeq4XeqoXdqoXXqorSrIndqYTdqITcqITcp4Pbp4PbpoPbpYLapYLapILao4HZo4HZooHUp4rYoYDLpIjYoIDXoIDXn3/Wnn/Bn4XQnIDcmoTam4fgmGjgmkzfk27UkIHQj4PMkobKj4XRjXrKgHTImIi9lIy2k4wAAAC1k4u0kou0kYuzkYuzkIuyj4qxj4qxjoq+iIKwjYqvjYqvjIqui4mti4mtiomsiYmriYmriIjIg3zEgHDDhYC8goGqh4iphoiohYinhIinhIemg4elgoekgYejgIbGfmzCf33Bfn26f4C1fX2oeHqoeHCif4ahfoagfYagfIWfe4Wee4WeeoWdeYWceYWceITFdnCzcnqxc3u4cHarZnandX2ocHWlbHubd4Sad4SadoSZdYSYdYOYdIOXc4OWc4OWcoOUcYKUcIKTb4KSboKRbYGQbIGoanKmanSiaXqbZn6cZ3eSYnSZXmyWWnSQWXuPa4GNaICHY3+GYX6FYH6JYHKPXnKDX36CXX2BXH2AW32IWnV/WnyIWHaAVmx+VmB8V3xuYIlmWoCCUWV8UGh7U290TnyKSlR/Tmt4SW+KTDRxTWpsSnZxR2BsSFxpQWdsPkxkSHZbQ3dePmhdO2FaPFBOOm5FOW1VOGJONF1KNF5GMVozMF9MLEJAKD48L2I8JEA0HjgmJlAsHDQqGjQkGCAiFCwcEiYWDB4MChJVMy7lAAAUn0lEQVR42u2bCXwdxX3Hh+CohqQEGwjhDJhL4UNpgnM5JIqA0kBIQu679IobS6YYm0/u+7RLTBJALrVC7uRh1UrvtE0jgo0VkrqkcdVncPCzVNWWn7FkEl32m0rKp3Pvf86d3bfvWfl89BvP0+7O7Mx3/jPz35n31ujYPBfKddfj8x3w2ALgAuAC4ALgAuAC4ALgAuBvNOAUV8EsFcxUN+DjU4maDhhT75SupgJaNesMKml0dJTFYgndgKAKXvfU6JRDAG8USuRuMCAQrFVc0Y5Hdb5RZUcB+XjhgJDGrhnaadQn1YpGmBApgtGw0tPrRwwAFqQ6CYsDPCiCZzweV0DCBeVjnGoUoMcyLjY/Y97edgLKWhy1w2tuNiu/hnhsPAm8bnjFESQgvIYOFizZKopIyj8mIq87OXdGZUFwrXBAqPFjj80/Cwr93d//wz/+k1V3mE+0Qs+VCXC3rYO7YToNu7/9ne/9zd8eGx8f16IiHPdHZUFwDR3U60il+9CHP/LRj3/ik7ud+trXv/HNb4WsE7YgdvQxclZ0UAtCd9zxvvd/4IPjXJ/69Gc++7nPf2HjxrtY2j333vuV++//6rhfwoJBSUB4DX3vO9/+1je/8fWvffX++79y726PPviB97/vDk+/fPFLX7777vFw3wHAUB7s6GOkNeHee+6++8tf+uJdGzd+4fOf++xnPv2pT37i4x/9yIc/NF6/cltwvEma94CCkD6m5xfglERKAKeMVKFxPN5sQFC5AhwFhMZ2AwA+1gxArXIJKNdjDr4pPNUsC4I9VrJGVID8fFzbo7FrzQF8bMq1B6P2AYCjzh1swwHDu1NcMQjtHKMOQtS4fg0CujKQKADZGOXFoSLxgpuZbIBKqDC8tN1WFsDRZKSgYvDCu9ODANC7y9IAE6HG4Y1qOz88qgA9jI0BdOC517uEzCDUdlo0gwVID1FheCk7UwPQmQECYqF6AKfCNssOKLMo1dnFsWz5AMnZNFE9gJn2oTGAFl2dgHTTtJvtNo39H9xviSOszOPZRWpdO52o3lm88S62abpnd4ow/RCE1o4aGK4C4YoAVNsttu1k+2K2cWffLHz/+//8L//6gx/82w9/+GP840ceeYQD/uQnP/1psr+FvXpw2laz9iRY3zj9+6OPPipMK4yKd087dZwAqX72s//8+c953xM4PO0BHBtvRsD0UzyNtZT/2i0s5wUkucYbHzH9i5UFtbQUwGZacEwQGqkhPmZBGYaHhxtFiDml3ccVojDgGNEw0FhDhPmHAJQicOQqYxPO2f5EOl6jIB2AlC55bPgBKdBAosbA4jEdsKLRjaUBDuhqAKIwIAcUHZs8cccojBdwIKzhgSIQJSAznbUeqAtQWLQQQCddAYCi0+sEJGxjYw46CjhGYbCJxv9IwAdZfDCImJ8SazPW4gsCEipTPs7hgTyUtF/9dBGAKbJpszCqGYv9DwtqYZ0tEyCntBnj8MbApGgkoMOaMYgSLisg/FSAG0SMVwzgtFVrdsAND26AiqLc8AfXXX99jHexxrwf0NMWRJj+6JZb3v2ud77j7W9761vevCFFL37JS1929dWviJ0ksYBjfsA//ZM/hiW+6Y1veN1rX3PTTa++4YZXXX/9dde94uqrX/bSl7z4RS98wfN/5/kveOGLsnrAKEA8FgAca6ySpZR3vbIAWAjgmNbrTQRMVio+wLEUwOpYY0M6YJUAVgMWbDBhKiDnq4YsWG1knJYrFWyvVIQFMct7PC0YBBQWHPPti6uNViogsWDVsGBTAeVCANtLKfY5/wGxNPX8ALQ+FwBjAKfVXNYXNfMZkAFpgNXjA4irPkDuIqvzFBBLF5nwGYTVpgFWcwJWmw5YNQGr0zogJMT4OABWk4ccloQBwGozAHFVAVYdgFUdsAr4xJ3NBaxagNUIwL1VGosKVRWT6pNBV5UrGwWIqy5AmYFbsBGEfsDpEGDVBtxbvKoqVvdi+skBOb+sXp5jvX0AkJ8jXlaj+Hj9rEpAUAGEeK+DMElviAWBMPvkgEIKkLcDV7U2AUB+3ixAxUf6eK8ErIocGqPkE+lNAdwLAMmJAkwyAAHAvc0D1EGCgKoBeAEQ1q+DJITYdVfzAPHe33RAJ98CYGMA+1msJ/AyGgNYP52TEO/1ACrCCEBRej+J9tsVw/3x4mVoASfU+QGHMygrI07s6gbEnrELCPlbH8PD9rsVzjcsNJ5Uaqy4sWHbDIADGWSZdCDMiMGRTtggwIRxAFrci4gdR9ymnMDi1vlZalZALzXrch+fCdgvETz+AKTKdxYGjHcXBgLvLngtO6D3dwSgZ2yA1Ey/uBvvBrjfFxjOANhfOGCEbpvPgO969y239BcM6PhV/UEeIt4MSN4neMtb3/b2d7wz6ySJASS/uMNXAtgv7hvSRd5ZeNUNN7z6ppte89rXveGNb3pz0Mk4AMOEELC/v8cIpVLglQDxzsJ1JaaHSqXKQyWrhLoBASEB1Et/iNcbrYcqJDoJCwLs0VTKLPrCIvnTY6i/pwcD4oIAS6U8gASx5EDswSG+PIClvHyCsGQBaofGCMgOWCrVQ2gbEevH/ZkIbcBSfnmMiD3HcowKwB42S1MBS6XCCYOAZA5xhh43oQlYKhVPGLagAhS8xgiQgJUKqh/PGIil7IC2p6/w963JH+Tju53FUOB5fEbEPRksaCeqN5pRTz66hNJDmArYg92ElQQOz8zMIEkEwu0sxojn5cHwN6mA2GFCwHZUCNn2iuczGIERcwA64Bjg7QVKEPZR4b7v9nyX1EsiPRGyAfsCcBkB11hX+pTEqezmPsDEabu6uvq6+rRrAjCBE0gziaIA12jq09XFlZwJxC7Mr7MgTmTeLpGzgrEFZwtloGMMfV1hCUKNCbsyRsClAZp0XTGS/xNyFby2alUXD4AOR9AFAY2uFSWv4qK16UrOxTgEaVjLGWc6OQxRFN6aNZevitbIhECUAoBpcNr8CFhwja1Tn3XKs0499dSlV1216ipAc5UKyTEhnJgA/1s4QfXA2VjhLl7Tbob2JC5duvS00047nejMM898zllnnX32Oeece955559/wQUXXnjxJZdceumlIyMjExMaItTRCaGjfqwZEZyAnT62dsgJA7lHK0EACgwgDK0VGn8yFzkSgJ0ydHZKlgzqTO43AY9OpHZi+iwG5Xe251OnQcjp8mMBwE5N7e25CRPdLjvW6OECANvbCyH0jcEsUn6wID6NcCQ3ocMPFsUHCbVZkgvL2cXt7QUSRlgwgfLkZb5QAfalAr4yB2A2azn4ZlCfW6JOcfbKVhCWk+vLw4QjbnvkcDgzSF9LgjUlWJFalMtTCEc430zyzJIeO7ub6YoXw2zlWi7UzoNBKKwXYJqbiwWUa0nzb5e15pOYOqFiXA5NmDI/5qgi/eCqLHre8y6//PLWVhMRcGqD0NmvmOJhSojlAiLoBx0YZE13+ulkTUVWVkvJEvCUU0757Wc+8xknn3zyM1o1LV9uM7aZfsYGnFOAc+YKx+UHL7nk4osvvPCC888/79xzzznn7LPOeg5Z551OamtN13KH2traOtugqzZ7FwLOzc3glJmN2qgcFbW25iNk5bV1Qk8tgwtwLm3XhOrhCxACQGFG7m/mPIBi/RwN2NqamxAAOsbWXB4LBvnOYBEGfi2FkFvF5WAKBbTpEsow4IjHC0YDKj/oAgRUUojrjESSNNTHmQFnLCEH3xkWH0pk8HkJR5ye2oCjjxPswvIALqNh2bIzDCFdZvIyfp8JqM9j4WcswBnqCF07ThdgHJ+DcJlOKAANT8PktiBc94AgACEbUxqfRShvVJS2CZVtDED5rIPfJej2pIDLND4DcBEBsqIbUBHKQeh6xuqAhABrPWoxosuWGYrgM21olLD8sjYSjnqeDboFZwzAGdsPpgC6FQRc1sYIfetB6GJmTEDbD1oWXAL1dJ9oohfwMqo234oVANIexW4vo/YkFz3bUDygklnERUw6YLKChotVNga17/XhSpvt6kKAi5/u1+JUwIsgoGOJ71xKyL2AmtchwMVLAoBLFkcATlgVB1bPc0rApkc9gItpWBy2IA9hwAlYdXBfPAeV9PFRFOILAhKlEI4oixn1pgKCnJYFTxJsiyMAhZac5LbgRWpFkxlwzgN4EgmALw5wyeJnnxQAjCQ0AOeUH9xi6i+jtSVNyc4uO6Cy4J9RrV69ev2W9ULOul7+8hOorrjiCphhPdSWTVS3StGTEX2ehL5F8Hbxnj3/u2fPnodZfQ8Tec3Bqt+6desmTVuljEv80Ohj768NoTG4YwsI6x+gYfVfrH5gvQi39m6i4fd+98QTT7ziylvvlGFTrzew9Pf++XvJJ1j3Az/o3mP6ZvEOwgXivn37Ht63g0T6d9/2Tb29vSpu3759K4+92nUr0jy9LK/cO9EuTKw1cdSzG0gAWTtoJIAhPXAn15VXXnkiFfkrrvQq3ZkIHjNJPAqg4djfK7mmMJ3FO1K0T2p7L7GMVK8meHH7dphrxPH9zMRR57c2br4Z9EAiajFdCvPmm2+mk5j8cRuaCVhSmXLEzwev6/NYA1QWMi2mrkRpn3UfNTobhPp4c/OJ+Wzz8S7+UVbFg48Y+87U30mSKcyp0W1C9913m6b7mATQ7xM9jYkc0Av3mfKB65tPjTHqB4kZ9MR//w8JT/wHDeSI/lXnu37kDzyHCHb6jkERzF9M4n4nAfviXaS0RsRBQkfjiP7jevrvJOY3C7t2/bWhjxnnu3Zde+21vIOfRo4+RmTeQvIkYhe2KUk/mPnnRAW4a9cTUMY5r/SJoBTbINcBqGw/eNrfzQxWBgd3ZdVgFmUBdHy7ta2CWU94y/9DphOkyPGNN964zRTLql35Ky5ylIHQAXiAvMty4MBgNh0w5E548skn4zoZTiELkL1rA+quDBYvN6FvZrsAt20mncFjBe8kvbJzGzvfRo9fT7pU9i85Ztd2qvzb+DmLg4OHBp0xnx9kgQPiA0eefIoFenrkAAtPir8iHBpkQZ2z/CC9MnjIG0YmVL3J7zpxI1MAHjp0qHKIqiLOsqsSui3fGyDAgps3b67Qj83sdKcQKXnn65nUJCbH11xzzeadpljLLC6VPBLPN6P7QiRe+TpCK3jqKfFi6REqUcmRCCWmrxiIMsdIHOCMPYsFoKhAvD+XsXPB2PB29Ijv92OP5eQ5Ui/5gc9shBUOpu73AI74x6HmB415jDQ+BShG4Hu41Ag84T18SGrDj96zE96/0x6h0oSZ1oP8+0E34K/IsPrlIWc88isypECs2B1wRM8j7uV0mdeDTj6Mf3koNlQc98ffnRrQL+a5FgAbA7huHflHxc/4JfGHH6+LKBsU4UuNAJSZJIwqdd1Kh577XPKxzlBym0P8vu7ublWGONbxVVl6gb9Yh7QLKz3qZsEpwCk/RX7O0a0kT1yl601kPCIngkW47jX/ujmTuw1byavepuv1gjaJe5BJBc+9tdoHbllpBpjZlu6V8CK7hjx3r3T2hFFb4CwEbfT7SrMc7RrS0/aDRouR1CJOWzwVrgjAlLtJiSm8ZssUwAobMFUrQqRQDix2W0u5nNoqXUirviV0837IWTZtJWrW0ParNJlK7isr3uQqsPiKpEQdcEV32b5BJ0jUYoOVLWtZ98JbVhhcIF+LOmaABpZqoX6d2KK8X/GxXKpO/aAMbEkqM1LKZb25tgUNW6xA7Dypu7y/u6zV6LKBYU+VUoatcKtF1FuGrbXK66ZIh9khKuvp+8tWf5jl0yzd+7tTSEj5LeVyd4jSktW6w4cPo2Al3bC9h8sxOqznaynXpZYyCtTkqX2Fo50tIpVJtGl/ixtR5Ai2kmQR5kS/Nc+FJgOqEU3W4AUearXJdNXqFa8LxeWblGQpOR2cSatS87ruRrCtkXflkYswqjak3dl0wnROpN832Vyl8dWoBXPwRfdP3DzyjV0mdBztJ9sapEfN7eF429dqXgsCzmzeIY+v89STCAV85GSar0v1izV/ObE+Hk3GzvcCPEtGf8buR4a/F0+ymDIM22Tp8wy2QKE2+3sgste8Y2cyH6Ax9jL3W4T9Mo8llM9TpPZd+gzzPjvsZ3FRdFErqEgvpXKirFbIrNn6bo/yg9nmZ5wPTRnXcDUzeXyexpGzDU0ep/VWcPxM1rRZXDxfLXrdkOpTkf4cKWR95x1z/qdqaAwW2Gupzxadbi2Vp20+wFodawffWPLsCTkfIwzO4lqzNSviWqk8fjDk3yw/NytCNq1d++tf87jWv9Zg+2J3rX66gr45MAF9Mx2l0uVdT2e2YM23L07znR22Ilf8wTmkxqA1euzVTNiGPsBs39XUfIR23RpnxCT5P1upT6q0SEPIy2SaxQ7AlJ2k7lV8M9x0MrOGJOCsmWL6DUlF/r+fPJx1qbZoUYfl85Iy0wBn3UJaStCCANBVKBmaQx3EfosWDS3qmEwbAfUtWPX5FABMRLCIOogR6Z+OYr5jdQNa/igVkHbtEBc142ShOwaUvr9NnSSEireMkHYoRHY2lHlXlXUWEzsEASnDJP2kB4yU2FElDQ01woKZ3Axh4MPPB1PvTrV+P0j5+IzgbmZW9yyJ75n1eRKHl3MBzqro8YNA0Cdx08kepjxaDWKABjxdgE4ATqb6pvRekj3MeTrYdBlSv7E41quzkXt6FLMXtMaR9cyg/ZzkXcTczdCQcykzG80mLAi/6YgdzaR+iMjcM4UUhHzFk/h6Wm52l+P6hjX6NgLTYY4z2svM49DHXQd95ME9U16Xk3PT5K1ukvYsd4uMl3PmNR+3YDaJjnQldEwKv03Z6HNvSDaFfuSEzGRB6giU7cyJQsedZll6PMu9H50TltHjvA4K+aBaqETCo6/PhMdLKSU40nlrQG21WZRv7z0rn8NxeYVbBM9vH521ukVZRyCdAGIGx07M2VqHtnCQh+Zwnq05Vt8ZAVlFQ2LxErQHB+BjUB+u6oyUpJ6rs751PYoG050MXcUMyZW0Z9TxFL5IdD2dPasHfcSinH5vkeizlG4mDGwyuWcOsJ93Z/T/NdOV/9A23rIAAAAASUVORK5CYII='
