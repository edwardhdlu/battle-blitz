// The Ogre Brute, on the skeleton that ogrePose works out. Offsets inside the parts below
// were drawn at a larger size, so each part carries its own scale.
const ogreSize=1.2,ogreBack=2,ogrePart=.84
const ogreSkins=[['#12302e','#1f5248','#2f7a50','#4f9f4c','#7fc050','#b4dc62'],['#3a0f22','#6a1a2c','#a02a32','#d2413a','#f4704e','#ffac7c']]
const plume=['#4a0f24','#8e1c30','#d2303a','#ff6a50','#ffb47c']
const rivet=(x,y,pale)=>{markAt(x,y,pale?claySteel[5]:clayGold[3]);markAt(x+1,y+1,pale?claySteel[0]:clayGold[0])}
function ogreBoot(){
 const S=clayHide[0],st=claySteel,go=clayGold
 puff([[-10,0],[-10,-4],[-5,-7],[3,-7],[7,-4],[7,0],[-2,.6]],clayHide,{R:5});slab([[-10.6,-1],[7.4,-1],[7.4,1],[-10.6,1]],clayHide.slice(1,3),{edge:false})
 puff([[-11,0],[-10.6,-4],[-7,-5.4],[-4,-3],[-4,0]],st,{R:4,spec:.4,soft:S})
 rod([[1,-17,13],[1,-11,13],[1,-6,11.4]],st,{soft:st[0],spec:.4})
 for(const t of [-15.5,-7.5]){crease([[-5,t],[1,t+1.4],[7,t]],go[2]);crease([[-3,t],[0,t+1]],go[3])}
 crease([[-1,-14],[-1.6,-11],[-1,-8.6]],st[5]);rivet(4,-12)
}
function ogrePlate(state){
 // state: 0 sound, 1 cracked, 2 torn off.
 const st=claySteel,go=clayGold,g=ogreSkins[ogreHot]
 if(state===2){
  puff([[-9,4],[-8,-4],[-2,-8],[5,-6],[8,0],[6,7],[-3,8]],g,{R:8,soft:g[0]})
  for(const s of [0,4]){crease([[-3+s,-4],[1+s,2]],'#8a3a3c');crease([[-4+s,-4],[s,2]],g[5])}
  crease([[-8,3],[-1,6],[6,5]],clayHide[1]);crease([[-8,2],[-1,5],[6,4]],clayHide[3]);markAt(2,5,go[3]);return
 }
 for(const [a,b,e,d] of [[-4,-5,-7,-15],[4,-5,6,-15]])spike([[a,b],[a+e/2,b+d/2],[a+e,b+d]],6,clayIvory)
 puff([[-11,4],[-10,-4],[-4,-8.4],[4,-8.4],[10,-4],[11,4],[0,6]],st,{R:8,spec:.6,soft:st[0]})
 puff([[-11.6,3],[-4,4.6],[4,4.6],[11.6,3],[11,7],[0,9],[-11,7]],st.slice(0,5),{R:3,soft:st[0]})
 crease([[-11,3],[-4,5],[4,5],[11,3]],go[2]);crease([[-9,4],[-4,5]],go[3])
 for(const a of [-7,0,7])rivet(a,7-Math.abs(a)*.1)
 marks([[3,-4],[4,-3],[5,-2]],st[1]);marks([[-5,-5],[-4,-6]],'#ffffff')
 if(state){
  crease([[1,-8],[4,-4],[0,-1],[4,3],[2,8]],'#0b0d1b');crease([[4,-4],[8,-3]],'#0b0d1b');crease([[2,-8],[5,-4],[1,-1],[5,3]],st[4])
 }
}
// Drawn pointing up, and turned to follow the forearm. The knuckles always lead.
function ogreGlove(hot,back,thumb){
 const st=hot?ogreHotSteel:claySteel,go=clayGold,soft=claySteel[0],T=P=>P.map(([x,y,...w])=>[x*thumb,y,...w])
 puff([[-5.4,8.6],[5.4,8.6],[6.6,3.6],[0,2.6],[-6.6,3.6]],st,{R:4,spec:.3,soft});crease([[-6,4.6],[0,3.6],[6,4.6]],go[2])
 if(back)rod(T([[6,4,3.4],[8,.6,3.8],[7.4,-3,3]]),st.slice(1),{bias:.06,soft})
 puff([[-7,3.6],[-7.6,-2],[-5.6,-6.4],[0,-7.6],[5.6,-6.4],[7.6,-2],[7,3.6],[0,5]],st,{R:7,spec:.45,bias:.1,soft})
 if(back){
  puff([[-5,2.6],[-5.4,-1.4],[-3,-3.4],[3,-3.4],[5.4,-1.4],[5,2.6],[0,3.8]],st,{R:4,spec:.5,bias:.1,soft:st[1]});crease([[-4.6,1.6],[0,2.8],[4.6,1.6]],go[2])
  for(let i=0;i<4;i++){const x=-5.3+i*3.5,y=-4.5-(i===1||i===2?.8:0);puff([[x-1.9,y+1.6],[x-1.7,y-1.2],[x+1.7,y-1.2],[x+1.9,y+1.6]],st.slice(1),{R:2,bias:.12,soft});markAt(x,y,go[3]);markAt(x+1,y+1,go[1])}
 }else{
  for(let i=0;i<4;i++){const x=-5.3+i*3.5;rod([[x,-5,3.8],[x*.97,-.4,3.4]],st.slice(1),{bias:.16,soft});markAt(x-.4,-5.6,go[3]);markAt(x+.6,-5,go[1])}
  rod(T([[7,3.4,3.6],[5.2,1.4,3.8],[.4,1.4,3]]),st.slice(1),{bias:.12,soft})
 }
}
const ogreHotSteel=['#4a1c1c','#8a3020','#cc5a2c','#ff9a48','#ffd48a','#fff6d8']
// He looks along x, a little toward us.
function ogreHead(dead){
 const g=ogreSkins[ogreHot],dark='#0d1a20',f=g.slice(0,5)
 puff([[-10,-3],[-8,-11],[-1,-15.6],[7,-14],[12,-8],[12.6,0],[8,7],[-2,9],[-9,5]],g,{R:11,tex:[8,.12],soft:g[0]})
 // An underbite you could rest a mug on.
 spike([[15,6],[16.6,2.6],[16,-1.6]],4.2,clayIvory.slice(0,3))
 puff([[-7,3],[1,4.6],[9,4],[16,3.4],[18.6,7],[15,12],[6,14.4],[-3,13],[-8,8]],g,{R:7,soft:g[1]})
 crease([[-1,5.4],[7,5],[13,4.6],[18,5]],dark);crease([[2,6.6],[8,6.2],[13,6]],g[1]);crease([[1,10.6],[7,11.6],[12,10.4]],g[1])
 puff([[9,-6],[13.4,-4.4],[17,0],[15.6,3],[11,3],[8.6,-.6]],g.slice(1),{R:4,soft:g[1]});marks([[14,2],[15,2],[14,1]],dark)
 crease([[7,2.4],[4,4],[1,3.6]],g[1])
 if(dead)for(const x of [3,11])motif(['X.X','.X.','X.X'],x,-5.6,{X:dark})
 else{motif(['XXXXXX','XYWWYX','.XOOX.'],2,-4.8,{X:dark,Y:'#ffb52c',W:'#fff6b8',O:'#d8661c'});motif(['XXX','YWX','OX.'],10.4,-4.8,{X:dark,Y:'#ffb52c',W:'#fff6b8',O:'#d8661c'})}
 rod([[-1,-7.4,2.6],[5,-8.2,4.6],[9.6,-6,3.4]],g.slice(1),{soft:g[1]});rod([[10,-7.4,2.6],[13.4,-7,3]],g.slice(1),{soft:g[1]})
 spike([[6.4,8],[8.4,4],[8,-1]],5.2,clayIvory)
 puff([[-3,-3],[-9,-8],[-17,-12.6],[-14,-4.6],[-9,.6],[-4,2.6]],g,{R:4,soft:g[0]});crease([[-6,-2.4],[-10,-5.4],[-14,-9.4]],'#c07060');crease([[-6,-1],[-9,-3]],'#8a4a4a');markAt(-13,-4.6,clayGold[3]);markAt(-13,-3.6,clayGold[2])
 marks([[2,-12],[3,-12],[1,-11.6]],g[5]);marks([[-2,-9],[-6,2],[10,-10]],g[1]);crease([[4,-12],[7,-8.6]],'#a86a58')
}
function ogreKnot(){
 const y=15
 for(const [a,b,e] of [[[4,-9],[13,-10],[20,1]],[[3,-10],[11,-13],[19,-5]],[[2,-9],[8,-14],[16,-10]]])rod([[1,2,6.6],[a[0],a[1]+2,6.2],[b[0],b[1]+2,4.6],[e[0],e[1]+2,.8]],plume,{soft:plume[0]})
 puff([[-3,3],[-2.4,-2],[4,-2],[4.6,3]],clayGold,{R:3})
}
function ogreBuckle(){
 const cl=['#2a1624','#48243a','#6c3650','#8e4c60'],go=clayGold,st=claySteel
 slab([[2,2],[14,1],[14.6,11],[12,15],[9.6,12.6],[7,16],[4.4,13.4],[2.4,12]],cl,{R:5,soft:clayHide[0]});for(const x of [6,10.6])crease([[x,5],[x,13]],cl[0])
 slab([[-13,1],[1,2],[1.6,9],[-5,12],[-13,8]],st,{R:6,spec:.3,soft:st[0]});crease([[-12,7],[-5,10.8],[.8,8]],go[2]);rivet(-9,5);rivet(-3,6)
 puff([[-17,-4],[-6,-1.6],[7,-1.8],[18,-5],[18.6,1],[8,4.6],[-6,4.8],[-17,2]],clayHide,{R:4,soft:clayHide[0]})
 for(const x of [-14,-8,-2,16])rivet(x,x>10?-1.6:.6)
 crease([[-16,-2.6],[-6,-.4],[6,-.6]],clayHide[4],3)
 puff([[4,-5.4],[13,-6.4],[15,-.4],[13.4,5.4],[4.6,6.4],[2.6,.6]],go,{R:4,spec:.4,soft:go[0]});motif(['.DDDD.','D....D','D.DDDD','D.D..D','DDDDDD'],6,-2.6,{D:go[0]})
}
let ogreHot=0
function drawOgre(o,impact,dir,moveHit){
 const damage=armorStage(o.hp),pose=ogrePose(o,impact,dir,moveHit),{arms,feet,head,hip,shoulder,dx,t,twist}=pose,flip=o.dir
 ogreHot=enraged(o)?1:0
 const g=ogreSkins[ogreHot],st=claySteel,go=clayGold,s=ogreSize,glow=t>-.31&&t<-dropTime&&Math.floor(o.clock*16)%2
 const stamp=(key,build,x,y,{f=1,turn=0,soft=st[0]}={})=>clayPress(clayStamp('ogre'+key+ogreHot,ogrePart,flip*f,build,1,turn),x,y,soft)
 c.save();c.translate(round(o.x)-ogreBack*flip,floor)
 if(o.hp&&rageAge<1.15){
  for(const side of [-1,1])for(let i=0;i<7;i++){
   const f=(rageAge-i*.074)/.7
   if(f<0||f>=1)continue
   const x=head[0]*s*flip+side*(9+Math.sqrt(f)*12+2*Math.sin(f*9+i)),y=(2-head[1])*s-f*24,r=round(1+4*Math.sin(Math.PI*f))
   c.globalAlpha=.85*(1-f);disk(x,y,r,'#efb4a1');disk(x-side,y-1,r-1,ivory)
  }
  c.globalAlpha=1
 }
 clayBegin(s,flip)
 // side 1 is the near arm and the far leg: he stands with his far foot forward.
 const [near,far]=[1,-1].map(q=>arms.find(a=>a.side===q)),dim=g.slice(0,5)
 function leg(side,skin){
  const {x,up,knee}=feet.find(q=>q.side===side),top=(side>0?6:-5)+round(dx*.24)
  rod([[top,1-hip,14],[(top+knee)/2+1,-(hip+up+9)/2,13],[knee,-up-10,10.4]],skin,{soft:g[0]});stamp('boot',ogreBoot,x,-up,{f:-1})
 }
 function shoulder_({root:[x,y],elbow,side},skin){
  const state=damage>=(side<0?2:3)?2:damage>=(side<0?1:2)?1:0
  rod([[x,-y,11],[(x+elbow[0])/2,-(y+elbow[1])/2,12],[elbow[0],-elbow[1],9.4]],skin,{soft:g[0]})
  // The shoulder plate rolls with the arm: back as it is drawn, up as it is raised.
  const a=Math.atan2(elbow[1]-y,elbow[0]-x)+Math.PI/2,turn=-round(Math.max(-.5,Math.min(.6,Math.atan2(Math.sin(a),Math.cos(a))*.45))*8)/8
  stamp('plate'+state,()=>ogrePlate(state),x+turn*-.6,-y-1.6,{turn})
 }
 function forearm({elbow,fist,side}){
  const ex=elbow[0],ey=-elbow[1],x=fist[0],y=-fist[1],ax=x-ex,ay=y-ey,l=Math.hypot(ax,ay)||1,ux=ax/l,uy=ay/l,q=f=>[ex+ax*f,ey+ay*f],hot=glow?ogreHotSteel:st
  rod([[ex-ux,ey-uy,9.8],[...q(.3),12],[...q(.68),8.8]],hot,{spec:.5,soft:st[0]})
  if(l>6){for(const [f,w] of [[.03,4.4],[.36,5.2]]){const [a,b]=q(f);crease([[a+uy*w,b-ux*w],[a+ux,b+uy],[a-uy*w,b+ux*w]],go[2])}const [a,b]=q(.2);rivet(a,b)}
  // Turned in steps of a sixteenth, so there are only so many to work out.
  // Side on, his palms face each other: we see the back of the near hand and the palm of the far one.
  stamp('glove'+[!!glow,side>0],()=>ogreGlove(glow,side>0,-1),x,y,{turn:round((Math.atan2(uy,ux)+Math.PI/2)/(Math.PI/8))*(Math.PI/8)})
 }
 leg(1,dim);shoulder_(far,dim);forearm(far)
 leg(-1,g)
 // Side on: a hump of back, and a belly that arrives before he does.
 const rise=shoulder-hip,lean=f=>dx*f,at=(x,f)=>[x+lean(f),-(hip+rise*f)],chest=-twist*1.5
 const body=[at(-9,-.12),at(-14,.2),at(-16.5,.6),at(-15,.98),at(-8,1.2),at(3,1.18),at(12+chest,.98),at(15.5+chest,.68),at(18,.34),at(16,.04),at(9,-.14)]
 const outline=clayRound(body,4),B=clayFill(outline)
 clayShade(B,g,{R:15,gain:1.06,tex:[3,.14],soft:g[0]})
 crease([at(-2,.1),at(8,.05),at(15,.16)],g[1]);marks([at(13,.3),at(14,.3)],g[0]);markAt(...at(13,.24),g[5]);crease([at(-13,.3),at(-10,.2)],g[1])
 if(damage<3){
  // The breastplate wraps round his ribs, with a gold lip and a keel down the middle.
  const lip=[at(-18,.62),at(-8,.5),at(2,.46),at(9,.44),at(14,.52),at(20,.62)],keel=[at(4,1.16),at(9+chest,.86),at(10+chest*.5,.5)]
  const M=clayFill([...lip,at(20,1.05),at(8,1.3),at(-12,1.3),at(-19,1.05)])
  if(M&&B)for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++){const a=i+M.x-B.x,b=j+M.y-B.y;if(a<0||b<0||a>=B.w||b>=B.h||!B.m[b*B.w+a])M.m[j*M.w+i]=0}
  clayShade(M,st,{R:8,spec:.45,soft:st[0]})
  crease(lip,go[2]);crease(lip.slice(1,5).map(([x,y])=>[x,y-.8]),go[3]);crease(keel,st[1]);crease(keel.map(([x,y])=>[x-1,y]),st[4])
  for(const x of [-12,-3,5])rivet(...at(x,.62))
  if(damage){crease([at(12,1.02),at(8,.86),at(12,.7),at(8,.48)],'#0b0d1b');crease([at(8,.86),at(4,.8)],'#0b0d1b')}
 }else{crease([at(0,.62),at(8,.56),at(15,.66)],g[1]);crease([at(10,1),at(10.6,.6)],g[1])}
 if(damage>=2)for(const u of [0,4]){crease([at(5+u,.36),at(1+u,.18)],'#7a2430');crease([at(6+u,.36),at(2+u,.18)],g[5])}
 stamp('belt',ogreBuckle,round(dx*.2),-hip+.6,{soft:clayHide[0]})
 stamp('head'+!o.hp,()=>ogreHead(!o.hp),head[0],-head[1]+8,{soft:g[0]})
 stamp('knot',ogreKnot,head[0]-2-twist*2,-head[1]-3.4,{f:-1,soft:plume[0]})
 shoulder_(near,g);forearm(near)
 clayShow(0,0)
 if(pose.arc&&o.hp&&!reduced.matches){
  // The air his fist has just been through.
  const {base,turn,reach,fade,length}=pose.arc
  for(let i=0;i<90;i++){
   const f=i/90,a=turn+(.12+f)*length
   for(let j=0;j<3;j++){const r=(reach+5.5-j*2.6-f*2)*s;c.globalAlpha=fade*(1-f)*[.75,.45,.25][j];box(round((base[0]+0)*s*flip+Math.cos(a)*r*flip),round(-base[1]*s-Math.sin(a)*r),j?1:2,j?1:2,j?'#9cc4e4':'#ffffff')}
  }
  c.globalAlpha=1
 }
 if(o.hp&&stunned(o))for(let i=0;i<3;i++){
  const a=o.clock*7+i*Math.PI*2/3,x=round(head[0]*s*flip+15*Math.cos(a)),y=round((-head[1]-7)*s+4*Math.sin(a))
  box(x-2,y,5,1,gold);box(x,y-2,1,5,gold);box(x-1,y-1,3,3,gold);box(x,y,1,1,ivory)
 }
 // A short glint on the cocked fist marks the release of the first jab.
 const lead=arms.find(a=>a.lead)
 if(lead&&comboTimes.length&&!reduced.matches){
  const flash=1-Math.abs(o.clock-(comboTimes[0]-.24))/.12
  if(flash>0){
   const r=round(7*flash),x=round((lead.fist[0]-3)*s*flip),y=round((-lead.fist[1]-3)*s)
   box(x-r,y,2*r+1,1,gold);box(x,y-r,1,2*r+1,gold);if(r>2)disk(x,y,1,ivory)
  }
 }
 c.restore()
}
function drawLooseArmor(o){
 const piece=o.looseArmor
 if(!piece||reduced.matches)return
 const {age,dir,x,y}=piece,height=y*ogreSize+46*age-220*age*age,bounce=Math.max(0,1-((age-.55)/.09)**2)
 ogreHot=0
 const s=clayStamp('ogreplate10',ogrePart,dir,()=>ogrePlate(1))
 c.save();c.imageSmoothingEnabled=false;c.globalAlpha=Math.min(1,(.86-age)*5)
 c.translate(round(x+dir*45*age),floor-round(Math.max(9,height)+4*bounce));c.rotate(dir*Math.min(age,.5)*Math.PI*2);c.drawImage(clayPicture(s),-s.ox,-s.oy);c.restore()
}
// Beaten, his knees go first. Then the rest of him follows them forward, flat on his face.
const ogreKnees=.36,ogreLanding=.8
// Hip, pitch, head and its tilt, then knee, sole and boot tilt for each leg and elbow and
// fist for each arm: near one first. Forward is positive, and so is down.
const ogreFalls=[
 {hip:[-1,-21],pitch:0,head:[11,-50],tilt:0,legs:[[-7,-12,-9,0,0],[8,-12,11,0,0]],arms:[[-11,-28,-4,-17],[14,-30,20,-20]]},
 {hip:[-10,-17],pitch:.22,head:[8,-43],tilt:.42,legs:[[0,-6,-18,-5,1.5],[7,-6,-10,-5,1.5]],arms:[[-12,-24,-2,-13],[11,-25,16,-14]]},
 {hip:[-26,-15],pitch:1.5,head:[8,-12],tilt:.5,legs:[[-34,-7,-47,-5,1.55],[-31,-9,-43,-8,1.55]],arms:[[-3,-7,-18,-5],[8,-6,17,-5]]}
]
function ogreFallPose(age){
 const kneel=Math.min(1,Math.max(0,(age-.09)/(ogreKnees-.09))),topple=Math.min(1,Math.max(0,(age-ogreKnees-.07)/(ogreLanding-ogreKnees-.07)))
 const f=topple?topple**2.1:kneel**1.7,[a,b]=topple?[ogreFalls[1],ogreFalls[2]]:[ogreFalls[0],ogreFalls[1]],mix=(p,q)=>Array.isArray(p)?p.map((v,i)=>mix(v,q[i])):p+(q-p)*f
 const p={};for(const k in a)p[k]=mix(a[k],b[k])
 // One heavy bounce off his belly, and the head a moment behind it.
 const hop=(at,h,l)=>h*Math.max(0,1-((age-at-l)/l)**2)
 p.hip[1]-=hop(ogreLanding,2.4,.08);p.head[1]-=hop(ogreLanding+.03,3.4,.09);p.pitch-=hop(ogreLanding,.05,.08);p.age=age
 return p
}
function drawOgreFall(o){
 const p=ogreFallPose(deathAge),flip=o.dir;ogreHot=enraged(o)?1:0
 const g=ogreSkins[ogreHot],st=claySteel,go=clayGold,dim=g.slice(0,5),[hx,hy]=p.hip,S=Math.sin(p.pitch),C=Math.cos(p.pitch),rise=25,snap=v=>Math.round(v/(Math.PI/16))*(Math.PI/16)
 // Anything that would go through the floor spreads along it instead.
 const at=(w,u)=>[hx+w*C+u*rise*S,Math.min(0,hy+w*S-u*rise*C)]
 const stamp=(key,build,x,y,{f=1,turn=0,soft=st[0]}={})=>clayPress(clayStamp('ogre'+key+ogreHot,ogrePart,flip*f,build,1,snap(turn)*f),x,y,soft)
 c.save();c.translate(round(o.x)-ogreBack*flip,floor);clayBegin(ogreSize,flip)
 function leg([kx,ky,x,y,turn],top,skin){
  const [a,b]=at(top,.02);rod([[a,b,14],[(a+kx)/2+1,(b+ky)/2,13],[kx,ky,10.4]],skin,{soft:g[0]});stamp('boot',ogreBoot,x,y,{f:-1,turn})
 }
 function arm([ex,ey,x,y],[a,b],skin,near){
  rod([[a,b,11],[(a+ex)/2,(b+ey)/2,12],[ex,ey,9.4]],skin,{soft:g[0]});stamp('plate2',()=>ogrePlate(2),a,b-1.6,{turn:p.pitch*.6})
  const ax=x-ex,ay=y-ey,l=Math.hypot(ax,ay)||1,ux=ax/l,uy=ay/l;rod([[ex-ux,ey-uy,9.8],[ex+ax*.3,ey+ay*.3,12],[ex+ax*.68,ey+ay*.68,8.8]],st,{spec:.5,soft:st[0]})
  const q=[ex+ax*.36,ey+ay*.36];crease([[q[0]+uy*5.2,q[1]-ux*5.2],[q[0]+ux,q[1]+uy],[q[0]-uy*5.2,q[1]+ux*5.2]],go[2])
  stamp('glovefalse,'+near,()=>ogreGlove(false,near,-1),x,y,{turn:Math.atan2(uy,ux)+Math.PI/2})
 }
 leg(p.legs[1],6,dim);arm(p.arms[1],at(8,1),dim,false);leg(p.legs[0],-5,g)
 clayShade(clayFill(clayRound([at(-9,-.12),at(-14,.2),at(-16.5,.6),at(-15,.98),at(-8,1.2),at(3,1.18),at(12,.98),at(15.5,.68),at(18,.34),at(16,.04),at(9,-.14)],4)),g,{R:15,gain:1.06,tex:[3,.14],soft:g[0]})
 crease([at(-13,.3),at(-10,.2)],g[1]);crease([at(-13,.86),at(-9,.72),at(-10,.5)],g[1]);crease([at(0,.62),at(8,.56)],g[1])
 for(const u of [0,4]){crease([at(-3+u,.42),at(-8+u,.22)],'#7a2430');crease([at(-2+u,.42),at(-7+u,.22)],g[5])}
 stamp('belt',ogreBuckle,hx,hy+.6,{soft:clayHide[0],turn:p.pitch})
 const [x,y]=p.head,t=p.tilt;stamp('headtrue',()=>ogreHead(true),x,y+8*(1-S),{turn:t,soft:g[0]})
 stamp('knot',ogreKnot,x-2*Math.cos(t)+11.4*Math.sin(t),y+8*(1-S)-11.4*Math.cos(t)-2*Math.sin(t),{f:-1,turn:t,soft:plume[0]})
 arm(p.arms[0],at(-3,.98),g,true)
 clayShow(0,0)
 // Dust off the flags, first from his knees and then from the length of him.
 for(const [when,from,to,n,r0] of [[ogreKnees,-20,14,6,4],[ogreLanding,-50,26,13,6]]){
  const f=(p.age-when)/.5;if(f<0||f>1)continue
  for(let i=0;i<n;i++){const q=i/(n-1),r=round(r0*(1-f)*(1-.4*(i%3)/2));if(r<1)continue;c.globalAlpha=.65*(1-f);disk(round((from+(to-from)*q+(q-.5)*26*Math.sqrt(f))*flip),-round(1+(5+i%3*4)*Math.sqrt(f)),r,i%2?'#77708a':'#5d5670')}
 }
 c.restore()
}
