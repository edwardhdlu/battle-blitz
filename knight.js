// The knight, seen from the side like everyone he fights. Timing, reach and the sword
// itself belong to art.js and game.js. This only decides what he looks like doing it.
const heroSize=.92
const heroSteel=['#1c2038','#39466e','#5f76a8','#8fb0d8','#c4def0','#f4fbff'],heroFar=['#1c2038','#2e3a60','#4a5f90','#7090bc','#9cbcd8']
const heroTrim=['#5a2e1c','#b06c2c','#f0b04c','#ffe08c'],heroCloth=['#3a0c1c','#741828','#b42c34','#e8584c','#ff9470'],heroBelt=['#3a1c18','#6a3a24','#96583a']
function drawHeroShield(at,face,wide=1){
 const rim=heroTrim,field=heroCloth,cross=heroTrim[3],[x,y]=at
 if(weapon==='great')return drawTowerShield(at,face,wide)
 if(weapon==='epee')return drawBuckler(at,face,wide)
 if(!face){
  // Slung low on the far arm, almost edge on.
  // Its point rests on the floor when he goes to his knees.
  const w=P=>P.map(([i,j])=>[x+i,Math.min(-.6,y+j)])
  puff(w([[-2.2,-6.4],[1.4,-7],[3,-3],[2.8,2],[0,6.4],[-1.8,2]]),rim,{R:2.4,spec:.3,soft:rim[0]});puff(w([[-1.2,-5],[.9,-5.4],[1.8,-2],[1.6,1.4],[-.1,4.4],[-1,1]]),field,{R:2.4,edge:false});return
 }
 const w=P=>P.map(([i,j])=>[x+i*wide,y+j])
 puff(w([[-4.8,-6.8],[0,-8],[4.8,-6.8],[5,0],[2.8,5],[0,7.4],[-2.8,5],[-5,0]]),rim,{R:3,spec:.3,soft:rim[0]});if(wide>.4)puff(w([[-3.4,-5.4],[0,-6.2],[3.4,-5.4],[3.6,0],[0,5],[-3.6,0]]),field,{R:4,spec:.3,edge:false})
 crease(w([[0,-4.6],[0,0],[0,3.8]]),cross);if(wide>.6)crease(w([[-2.4,-1.4],[0,-1.4],[2.4,-1.4]]),cross)
}
// What goes with the greatsword: a wall with a straight top, as tall as he is to the eyes.
function drawTowerShield([x,y],face,wide){
 const rim=heroTrim,w=(P,k=1)=>P.map(([i,j])=>[x+i*k,Math.min(-.5,y+j)])
 if(!face){
  puff(w([[-2.6,-10],[1.2,-10.4],[3.4,-5],[3.6,3],[1.2,9],[-2,8]]),rim,{R:2.4,spec:.3,soft:rim[0]});puff(w([[-1.5,-8.4],[.8,-8.7],[2.1,-4],[2.3,2.4],[.6,6.8],[-1.1,6]]),heroCloth,{R:2.4,edge:false});return
 }
 puff(w([[-6.6,-10.4],[0,-11.6],[6.6,-10.4],[7,-2],[6.6,5.6],[3.4,8.8],[0,10],[-3.4,8.8],[-6.6,5.6],[-7,-2]],wide),rim,{R:3.4,spec:.35,soft:rim[0]})
 if(wide>.4)puff(w([[-5,-8.8],[0,-9.8],[5,-8.8],[5.4,-2],[5,4.8],[2.6,7.2],[0,8],[-2.6,7.2],[-5,4.8],[-5.4,-2]],wide),heroCloth,{R:5,spec:.3,edge:false})
 crease(w([[0,-8.6],[0,-2],[0,6.8]],wide),rim[3]);if(wide>.6){crease(w([[-4.4,-2],[0,-2],[4.4,-2]],wide),rim[3]);puff(w([[-2.2,-2],[0,-4.4],[2.2,-2],[0,.4]],wide),rim,{R:2,spec:.6,soft:rim[0]})}
}
// What goes with the epee: no bigger than it has to be, and held out at the end of his arm.
function drawBuckler([x,y],face,wide){
 const ring=(r,k,n=12)=>Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n;return [x+Math.cos(a)*r*k,Math.min(-.5,y+Math.sin(a)*r)]})
 if(!face){puff(ring(4.8,.62),heroTrim,{R:2.2,spec:.3,soft:heroTrim[0]});puff(ring(3.5,.58),heroCloth,{R:3,spec:.3,edge:false});puff(ring(1.5,.7,8),heroSteel,{R:1.5,spec:.7,edge:false});return}
 puff(ring(5.4,wide,16),heroTrim,{R:2.6,spec:.4,soft:heroTrim[0]});puff(ring(4.1,wide,14),heroCloth,{R:4,spec:.3,edge:false});if(wide>.5)puff(ring(1.9,wide,8),heroSteel,{R:1.9,spec:.7,soft:heroSteel[0]})
}
// A leg from hip to sole. The knee always bends forward.
function drawHeroLeg(hip,foot,near,toe=0,down=null){
 const S=near?heroSteel:heroFar,[hx,hy]=hip,[fx,fy]=foot
 if(down){const [x,y]=down;rod([[hx,hy,5.2],[x,y,4.6],[fx,fy-1.6,3.6]],S,{soft:S[0]});puff([[fx-3.4,fy],[fx-3.2,fy-2.6],[fx+1.6,fy-3],[fx+2,fy]],S,{R:2,spec:.3,soft:S[0]});markAt(x+.6,y,heroTrim[2]);return}
 const ay=fy-2.4,d=Math.hypot(fx-hx,ay-hy),bend=Math.sqrt(Math.max(.4,4.1**2-(d/2)**2)),kx=(hx+fx)/2-(ay-hy)/(d||1)*-bend,ky=(hy+ay)/2-(fx-hx)/(d||1)*bend*.5
 rod([[hx,hy,5.2],[kx,ky,4.8],[fx,ay,3.8]],S,{soft:S[0]})
 // Above zero the toe comes up, below it the heel does.
 const heel=Math.min(0,toe),tip=-Math.max(0,toe)
 puff([[fx-2.4-heel*.2,fy+heel],[fx-2.4-heel*.4,fy-2.8+heel],[fx+.6,fy-3.2+heel*.6],[fx+4,fy-1.5+tip],[fx+4.3,fy+tip]],S,{R:2.4,spec:.3,soft:S[0]});markAt(kx+.8,ky,heroTrim[2])
}
function drawHeroBody(u,p){
 const S=heroSteel,G=heroTrim,C=heroCloth,{lean,dip,head,wind,drift,feet}=p,pitch=p.pitch||0,[ox,oy]=p.hip||[0,0],ps=Math.sin(pitch),pc=Math.cos(pitch),q=P=>P.map(([x,y,...w])=>{
  x+=lean*Math.min(1.3,Math.max(0,(-y-7)/9));y+=dip*(y<-8?1:.6);if(!p.hip)return [x,y,...w]
  const j=y+9;return [x*pc-j*ps+ox,Math.min(-.4,x*ps+j*pc-9+oy),...w]
 })
 // The cape hangs from his shoulders and goes wherever the air takes it.
 const flap=(k,o)=>wind*k+Math.sin(time*(5+wind*.8)+o)*(reduced.matches?0:.35+wind*.16)*k,up=drift
 const drape=1-.55*(p.drape||0),cape=P=>q(P.map(([x,y,...w])=>[x*(x<-5?drape:1)-(x<-5?2.2*(1-drape):0),y,...w]))
 slab(cape([[-1.4,-17.4],[-5.8,-15.6],[-8-flap(.45,0),-10-up*.5],[-10-flap(1,.8),-3.4-up-wind*.45],[-8.4-flap(.86,1.4),-3.2-up*.8-wind*.3],[-7-flap(.75,1.8),-1.8-up*.7-wind*.24],[-4.8-flap(.5,2),-2.8-up*.4],[-2,-4],[1,-12]]),C,{R:5,soft:C[0]})
 crease(q([[-5,-14],[-6.8-flap(.4,.2),-9-up*.4],[-8-flap(.8,1),-4.4-up*.8-wind*.3]]),C[1]);crease(q([[-3,-13],[-4.6-flap(.25,.4),-8-up*.2],[-5.4-flap(.5,1.4),-3.6-up*.5]]),C[3],3)
 drawHeroLeg(q([[1.4,-9]])[0],feet[1],false,p.toe[1],p.knees&&p.knees[1])
 // The far arm carries the shield, whichever way it is held.
 const hold=[p.sling[0]-.6+(5.4+p.shove-p.sling[0])*p.raise,p.sling[1]+(-11-p.sling[1])*p.raise],[ax,ay]=q([[2,-14.4]])[0],[bx,by]=q([hold])[0],al=Math.hypot(bx-ax,by-ay),ab=Math.sqrt(Math.max(0,5**2-(al/2)**2))
 rod([[ax,ay,4.6],[(ax+bx)/2-(by-ay)/(al||1)*ab*.3,(ay+by)/2+ab*.8,4.2],[bx,by,3.4]],heroFar,{soft:S[0]})
 if(u.lost==='shield');else if(p.flat)puff([[p.flat-6,-.4],[p.flat-3,-2.4],[p.flat+4,-2.4],[p.flat+7,-.4]],heroTrim,{R:2,soft:heroTrim[0]})
 else if(p.raise<.3)drawHeroShield(q([[p.sling[0]+3*p.raise,p.sling[1]-6*p.raise]])[0],false)
 drawHeroLeg(q([[-1.6,-9]])[0],feet[0],true,p.toe[0],p.knees&&p.knees[0])
 puff(q([[-5,-8.4],[-5.6,-13],[-3.4,-17],[2,-17.4],[4.8,-14.6],[5,-10],[3.8,-8]]),S,{R:5,gain:1.05,spec:.35,soft:S[0]})
 slab(q([[-5,-9],[4.6,-9],[5,-5.2],[1.6,-6.2],[.4,-4.6],[-1.4,-6.2],[-5.4,-5]]),S,{R:2.6,soft:S[0]});slab(q([[-5.2,-10],[4.8,-10],[4.8,-8.2],[-5.2,-8.2]]),heroBelt,{R:1.6,soft:'#1c1018'});for(const [x,k] of [[2.4,3],[3.4,2]])markAt(...q([[x,-9]])[0],G[k])
 // Helmet, a beat behind the shoulders, and the plume a beat behind that.
 const h=P=>q(P).map(([x,y,...w])=>[x+head[0],y+head[1],...w]),sway=flap(.5,2.6)
 rod(h([[-1,-25.6,2.6],[-5-sway*.4,-28.2,4],[-9-sway,-26-up*.4,3.8],[-10.8-sway*1.2,-21.6-up*.8-wind*.5,1.4]]),C,{soft:C[0]})
 puff(h([[-6.4,-17.4],[-5,-23],[-2,-26.4],[2.6,-26],[5,-23],[5.4,-20],[5,-17],[0,-17.6]]),S,{R:5,gain:1.05,spec:.4,soft:S[0]})
 puff(h([[1,-19.6],[5.6,-19.8],[6,-17],[4,-15.4],[.6,-16]]),heroFar,{R:2.6,soft:S[0]});crease(h([[.6,-20.6],[3,-20.8],[5.6,-20.6]]),'#0c0e1c');crease(h([[.6,-21.6],[3,-21.8],[5.2,-21.6]]),S[5]);crease(h([[-5.4,-19],[-2.4,-20],[.4,-20.4]]),G[2]);if(u.hp)markAt(...h([[4,-20.6]])[0],'#ffb04a')
 // The sword arm, nearest of all.
 const [gx,gy]=p.grip,[sx,sy]=q([[-1.6,-14.6]])[0],mx=(sx+gx)/2,my=(sy+gy)/2,d=Math.hypot(gx-sx,gy-sy),b=Math.sqrt(Math.max(0,5.4**2-(d/2)**2))
 rod([[sx,sy,5],[mx-(gy-sy)/(d||1)*b*.4,my+b*.8,4.6],[gx,gy,3.8]],S,{spec:.3,soft:S[0]})
 puff(q([[-5,-13],[-4.6,-16.6],[-1.6,-18],[1.4,-16.4],[1.6,-13.2],[-1.6,-12.4]]),S,{R:3.6,gain:1.08,spec:.45,soft:S[0]});crease(q([[-4.8,-13.2],[-1.6,-12.8],[1.4,-13.4]]),G[2])
}
// Every cut is thrown from the shoulder. For each, where the hand is on its arc (angle
// from the shoulder, and how far out) when cocked, at contact and at full extension. The
// blade trails the hand on the way up, and passes it on the way through.
const heroShoulder=[-1.5,-13.2],heroReach=10.2
const heroArcs=[[[-2.05,7.4],[-.08,heroReach],[.62,9.8]],[[1.02,8.6],[.02,heroReach],[-1.5,9.2]],[[-2.3,7.8],[-.04,heroReach],[.68,10]]]
function heroHand(combo,angle){
 const [a0,a1,a2]=kit().cuts[combo],[h0,h1,h2]=kit().arcs[combo],early=(angle-a0)/(a1-a0),[p,q,f]=early<1?[h0,h1,Math.max(0,early)]:[h1,h2,Math.min(1,(angle-a1)/(a2-a1))]
 const h=p[0]+(q[0]-p[0])*f,r=p[1]+(q[1]-p[1])*f;return [heroShoulder[0]+Math.cos(h)*r,heroShoulder[1]+Math.sin(h)*r]
}
// The streak follows the real path of the point, so it bends where the arm does.
function drawHeroTrail(u,swing,fade,heavy,t){
 const fiery=weapon==='great'?u.tier>2:u.boost||u.charges>0,blue=weapon==='great'&&u.tier>3?['#f4d0ff','#b070ff','#6a3ad0']:[sky,'#16caff','#3678ff'],{progress,start,end}=swing,steps=weapon==='great'?240:150,at=q=>{const a=start+(end-start)*q,[x,y]=heroHand(u.combo,a);return [x,y,a,kit().length+(heavy?3.5:1)*Math.sin(q*Math.PI)]}
 if(fiery)for(let i=0;i<72*progress;i++){
  const q=i/72;if(q<fade*.86*progress)continue
  const [x,y,a,r]=at(q),flicker=.5+.5*Math.sin(i*.83+(reduced.matches?0:t*44)+Math.sin(i*2.7)),tall=round((2+(heavy?8:6)*flicker*flicker)*(1-fade)),back=Math.sign(end-start)
  for(let j=0;j<tall;j++)box(x+Math.cos(a-back*j*.05)*(r+j),y+Math.sin(a-back*j*.05)*(r+j)-j*.32,1,1,j>=tall-2?blue[2]:j>1?blue[1]:blue[0])
 }
 for(let i=0;i<steps*progress;i++){
  const q=i/steps;if(q<fade*.86*progress)continue
  const [x,y,a,r]=at(q),wide=1+round((heavy?7:4)*(q/progress)**1.5*(1-fade)),tint=heavy?gold:sky
  for(let j=0;j<wide;j++)box(x+Math.cos(a)*(r-j),y+Math.sin(a)*(r-j),1,1,fiery?(fade>.7?blue[2]:j<2?'#efffff':blue[0]):fade>.7?(heavy?'#bc653f':'#427899'):fade>.33?tint:j<2?'#fff':tint)
 }
}
// Beaten, his knees give. He kneels there a moment with his head going down, and then he
// goes forward, one hand still out toward his sword.
const heroKneel=.43,heroSlump=1.06
const heroEnds=[
 {hip:[0,0],pitch:0,head:[0,0],feet:[[-3.6,0],[3.4,0]],knees:[[-1.6,-5],[4,-5]],grip:[6.6,-9],sling:[7,-8.8]},
 {hip:[-1.6,.6],pitch:-.24,head:[-1.4,.4],feet:[[-4.4,0],[2.8,0]],knees:[[-1,-4.8],[4.6,-4.6]],grip:[3,-19],sling:[8.4,-11]},
 {hip:[-1.6,3.4],pitch:.12,head:[0,0],feet:[[-8,0],[-5,0]],knees:[[1,-1.8],[4,-1.8]],grip:[5.4,-4.4],sling:[7.4,-5.4]},
 {hip:[-1,3.6],pitch:.42,head:[1,1.6],feet:[[-8,0],[-5,0]],knees:[[1,-1.8],[4,-1.8]],grip:[7.4,-2.4],sling:[7.4,-5]},
 {hip:[-4.6,5.2],pitch:1.48,head:[.6,.4],feet:[[-15.6,0],[-13,0]],knees:[[-9.6,-2],[-8,-2]],grip:[12.6,-1.6],sling:[7.4,-5]}
]
function heroDeath(body){
 const t=reduced.matches?9:deathAge,times=[0,.1,heroKneel,.76,heroSlump],i=Math.max(0,times.findLastIndex(x=>t>=x)),j=Math.min(4,i+1),raw=i===j?1:Math.min(1,(t-times[i])/(times[j]-times[i]))
 const f=[1-(1-raw)**2,raw**1.8,raw*raw*(3-2*raw),raw**2.3,1][i],mix=(p,q)=>Array.isArray(p)?p.map((v,n)=>mix(v,q[n])):p+(q-p)*f,p={...body,lean:0,dip:0,toe:[0,0],shove:0}
 for(const k in heroEnds[0])p[k]=mix(heroEnds[i][k],heroEnds[j][k])
 const hop=(at,h,l)=>h*Math.max(0,1-((t-at-l)/l)**2),gone=easeStep(t,.8,heroSlump)
 p.hip=[p.hip[0],p.hip[1]-hop(heroKneel,1,.05)-hop(heroSlump,1.6,.06)];p.head=[p.head[0],p.head[1]+hop(heroKneel,1.6,.09)]
 // The cape is last to arrive, and settles over him.
 p.drape=easeStep(t,.9,1.4);p.wind=2.6*hop(heroKneel-.2,1,.14)+3*(1-easeStep(t,1.05,1.35))*gone;p.drift=1.6*hop(.28,1,.14)+2.4*hop(1.02,1,.16)
 p.flat=t>.94?7:0;return p
}
// A blow taken square on the shield knocks it back against him. It stays up through the hit.
function shieldJolt(u){const age=time-(u.metAt??-9);return u.hp&&age>=0&&age<.2?1-easeStep(age,.03,.2):0}
function knight(u,t){
 const cut=u.swing>0,heavy=lastCut(u),swing=cut?cutPose(u):null,move=cut?moveOf(u):null,held=!cut&&u.hp&&u.wind&&u.wind.t>0?u.wind:null,calm=reduced.matches?0:1,k=heroSize
 const fade=cut?Math.min(1,Math.max(0,(move.length-u.swing-move.start-move.active)/.088)):0
 const recoil=u.hit&&impact>0?round((heavy?3:2)*Math.sin((.24-impact)*32)*Math.pow(impact/.24,2)):0
 const gait=u.floor?(u.gait||0):0,rush=u.rush||0,phase=u.phase||0
 const air=u.floor||!u.hp?0:Math.max(-1,Math.min(1,u.vy/jumpSpeed))*Math.min(1,(floor-u.y)/8)
 const flinch=u.hurt>0&&!cut?-(u.hurtPower>=20?3:2)*Math.min(1,u.hurt/.16)*u.hitFrom*u.dir:0
 const jolt=shieldJolt(u),block=u.hp&&(guardingNow(u)||(!cut&&(u.clash>.1||jolt>0))),dropped=!u.hp&&deathAge>.1
 // The shield protects him from the moment it is asked for. The arm takes a few frames
 // to show it: out, round to face the blow, a touch too far, and settled.
 const lapse=Math.max(0,Math.min(.1,time-(u.shieldSeen??time)));u.shieldSeen=time
 u.shieldUp=(u.clash>0||jolt>0)&&block||!calm?+block:Math.max(0,Math.min(1,(u.shieldUp||0)+(block?lapse/.11:-lapse/.13)));if(cut)u.shieldUp=0
 // The fight's clock stops when he falls, so there his arm gives way by the time since.
 if(u.hp)u.shieldHeld=u.shieldUp;else u.shieldUp=reduced.matches?0:(u.shieldHeld||0)*(1-easeStep(deathAge,.02,.16))
 const fencing=weapon==='epee',up=u.shieldUp,brace=up*up*(3-2*up),over=block?Math.sin(Math.PI*Math.min(1,up))*1.6:0,struck=u.clash>0?u.clash/.3:0
 const lean=cut?swing.lean-recoil:gait+4*rush+flinch-air*.5-brace*(.4+2*struck)
 const breath=u.floor&&!cut&&calm?round(.5-.5*Math.cos(t*3.1))*(gait>.3?0:1):0
 const compression=u.floor&&u.landAge<.16?3*u.landForce*Math.sin(Math.PI*Math.sqrt(u.landAge/.16)):0,bob=calm*.8*gait*Math.cos(4*Math.PI*(phase-.055))
 const dip=(cut?swing.dip:breath*.8+gait*.6+bob+air*.8+brace*(1+struck))+compression
 let angle=cut?swing.angle:kit().guard-(weapon==='great'?-.5:.72)*brace+.7*rush-air*.42-flinch*.12+gait*.08*Math.cos(4*Math.PI*phase)
 // Walking, the sword arm swings against the leg beneath it. Hit, it is thrown wide.
 const pump=Math.sin(2*Math.PI*phase)*gait,rest=[6.4+1.6*brace+1.3*pump-1.6*Math.abs(flinch),-8.6-air*1.6-1.4*brace-1.2*Math.abs(flinch)+.5*Math.abs(pump)];rest[0]+=kit().rest[0];rest[1]+=kit().rest[1]
 const hold=cut?swing.reach:0,aim=cut?swing.aim||heroHand(u.combo,!swing.trail?kit().cuts[u.combo][0]:hold<1?kit().cuts[u.combo][2]:angle):rest
 let gripX=lean+rest[0]+(aim[0]-rest[0])*hold,gripY=dip+rest[1]+(aim[1]-rest[1])*hold
 // Charging, it goes up and back over his shoulder, and shakes when it can hold no more.
 // Behind the shield it is brought in beside him. Off the ground it trails him on the way up
 // and is hauled overhead at the top, ready to come down.
 if(held){
  const f=easeStep(held.t,0,.22)*(1-brace),full=(held.t>=kit().times[tierCap(u)-1]?calm:0)*(1-brace),off=u.floor?0:Math.min(1,(floor-u.y)/14),high=off*easeStep(u.vy,-95,20),low=off-high
  const at=-2.75-.3*low+.72*high,hx=-3.4-1.4*low+2.6*high,hy=-18.6+2.4*low-3.2*high
  angle+=(at-angle)*f+.05*full*Math.sin(t*46);gripX+=(lean+hx-gripX)*f;gripY+=(dip+hy-gripY)*f+.4*full*Math.sin(t*61)
 }
 // Feet. On the ground one stays planted while the other swings past it.
 const progress=u.jumping?Math.min(1,Math.max(0,(u.vy+jumpSpeed)/(jumpSpeed+64))):0,tuck=u.jumping?Math.sin(Math.PI*progress)**2:0,lunge=cut?swing.lunge:0
 const feet=[],toe=[]
 for(const i of [0,1]){
  // The far leg leads. A cut drives off the back foot, and a guard sits between the two.
  const s=guardStep((phase+(i?.5:0))%1),stance=(i?3.4:-3.6)*(1-.75*gait)+(i?.8:-1)*brace
  const x=stance+s.shift*(1+.5*rush)*gait+(i?3.4:-2.4)*lunge+(i?1.8:-1.8)*tuck-(i?.4:2)*Math.max(0,-air)+(i?1.4:-.6)*Math.max(0,air)-(i?0:1.6)*Math.min(1,Math.abs(flinch)/2)
  const up=s.lift*(3.1+2.2*rush)*gait+(i?3.8:2)*tuck
  // Push off the ball of the foot, land on the heel, and point both in the air going up.
  const off=Math.max(0,-s.shift/4.5-.35)*(1-Math.min(1,s.lift*1.6)),land=Math.max(0,s.shift/4.5-.3)
  feet.push([x/k,-up/k]);toe.push(gait*(1.3*land-1.9*off)-(i?0:1.8)*lunge-1.8*Math.max(0,-air)*(i?.6:1)+1*Math.max(0,air))
 }
 const wind=Math.max(0,gait*1.6+rush*5+lunge*1.4+Math.max(0,flinch)*.4),drift=u.floor?0:Math.max(-1.5,Math.min(5,u.vy/jumpSpeed*5+1))
 c.save();c.translate(round(u.x*arenaScale)/arenaScale,round(u.y*arenaScale)/arenaScale);c.scale(u.dir,1)
 // Struck down in the air, he comes to the floor as he folds.
 if(!u.hp)c.translate(0,(floor-u.y)*Math.min(1,deathAge/.36)**2)
 clayBegin(k)
 const shove=u.clash>0?round(2*u.clash/.24):0,body={lean:lean/k,dip:dip/k,head:[flinch*.5-struck*brace,cut?.6*lunge:-breath*.5],wind,drift,feet,toe,raise:brace,shove,sling:[7-1.2*pump-10.4*hold+(fencing?3.4:0),-8.8-1.6*air-.6*hold-(fencing?6.2-4*hold:0)],grip:[gripX/k,gripY/k]}
 if(kit().tiers&&u.hp&&!u.floor){const off=Math.min(1,(floor-u.y)/14);body.hip=[0,0];body.pitch=off*(cut?.26*swing.reach*(swing.trail?1:-.6):held?-.16:0)}
 drawHeroBody(u,u.hp?body:heroDeath(body));clayShow(0,0)
 if(up>=.3){
  // The blade stands between his helmet and the shield, where both can be seen.
  if(!dropped&&u.lost!=='sword'){c.save();c.translate(round(gripX),round(gripY));drawSword(angle,u.charges>0,t);c.restore()}
  clayBegin(k);drawHeroShield([lean*.45/k+(fencing?10:7.6)+shove+over-2.6*jolt,dip/k-(fencing?11.4:10.6)-over*.7],true,.35+.65*Math.min(1,(up-.3)/.5));clayShow(0,0)
 }
 // The scene holds nothing but him at this point.
 if(spriteFlash){c.globalCompositeOperation='source-atop';box(-60,-80,120,120,spriteFlash);c.globalCompositeOperation='source-over'}
 if(block&&u.clash>0&&!u.stunFlash){const radius=round(7+(.24-u.clash)*35);for(let i=0;i<16;i++){const a=i*Math.PI/8;box(4+radius*Math.cos(a),-11+radius*Math.sin(a),2,1,sky)}}
 c.save();c.translate(lean,dip);if(cut&&swing.trail&&fade<1)swing.thrust?drawThrust(u,swing,fade):drawHeroTrail(u,swing,fade,heavy,t);c.restore()
 if(!dropped&&up<.3&&u.lost!=='sword'){
  c.translate(round(gripX),round(gripY));drawSword(angle,u.charges>0||(cut&&u.boost),t)
  box(-2,-2,4,4,heroTrim[0]);box(-1,-1,3,3,heroTrim[1]);box(-1,-1,2,1,heroTrim[3])
 }
 c.restore()
}
