// The Ogre Brute, on the skeleton that ogrePose works out. Offsets inside the parts below
// were drawn at a larger size, so each part carries its own scale.
const ogreSize=1.2,ogreBack=6,ogrePart=.84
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
// Drawn pointing up, and turned to follow the forearm, so the knuckles always lead.
// thumb is the side it is on. From the palm side we see four curled fingers with the
// thumb folded over them, and from the back a plate with the knuckles along its edge.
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
function ogreHead(dead){
 const g=ogreSkins[ogreHot],dark='#0d1a20'
 puff([[11,-3],[17,-7],[23,-9],[19,-2],[13,3]],g.slice(0,5),{R:4,soft:g[0]});puff([[-10,-3],[-16,-6],[-21,-7],[-17,-1],[-11,3]],g,{R:4,soft:g[0]})
 crease([[14,-1],[19,-5.6]],'#8a4a4a');crease([[-13,-1],[-18,-5]],'#c07060')
 puff([[-12,-3],[-9,-11],[-1,-15],[7,-13],[12,-5],[12,4],[6,9],[-5,10],[-12,5]],g,{R:11,tex:[8,.12],soft:g[0]})
 puff([[-14,3],[-9,3.4],[-3,2.6],[4,3],[11,1],[12,7],[6,13],[-6,14],[-13,10]],g,{R:7,soft:g[1]})
 crease([[-13,4.4],[-6,3.6],[3,4.4],[9,3]],dark);crease([[-10,5.6],[-5,5],[2,5.6]],g[1]);crease([[-8,10],[-3,11],[2,10]],g[1])
 puff([[-8,-1],[-5,-5],[-2,-5],[1,-1],[-1,2],[-6,2]],g.slice(1),{R:4,soft:g[1]});motif(['XX.XX'],-6,1,{X:dark})
 rod([[-13,-7.6,3],[-7,-7,4.4],[-4,-4,1.8]],g.slice(1),{soft:g[1]});rod([[11,-8.4,3],[4,-7.4,4.4],[-1,-4,1.8]],g.slice(1),{soft:g[1]})
 for(const x of [-10,2])dead?motif(['X...X','.X.X.','..X..','.X.X.','X...X'],x,-5.6,{X:dark}):motif(['XXXXX','XYWYX','.XOX.'],x,-4.2,{X:dark,Y:'#ffb52c',W:'#fff6b8',O:'#d8661c'})
 for(const [x,q] of [[-10.4,-1],[6.4,1]])spike([[x,7],[x+q*1.6,4],[x+q*1.2,.4]],4.8,clayIvory)
 marks([[7,-9],[6,-8],[-5,-11],[9,0]],g[1]);marks([[-3,-12],[-2,-12],[-4,-12]],g[5]);crease([[3,-11],[7,-6]],'#a86a58')
}
function ogreKnot(){
 const y=15
 for(const [a,b,e] of [[[4,-9],[13,-10],[20,1]],[[3,-10],[11,-13],[19,-5]],[[2,-9],[8,-14],[16,-10]]])rod([[1,2,6.6],[a[0],a[1]+2,6.2],[b[0],b[1]+2,4.6],[e[0],e[1]+2,.8]],plume,{soft:plume[0]})
 puff([[-3,3],[-2.4,-2],[4,-2],[4.6,3]],clayGold,{R:3})
}
function ogreBuckle(){
 const cl=['#2a1624','#48243a','#6c3650','#8e4c60'],go=clayGold,st=claySteel
 slab([[-6,2],[6,2],[5.6,12],[3,15],[1,13],[-1,16],[-3.6,14],[-5.6,12]],cl,{R:5,soft:clayHide[0]});for(const x of [-2,2.6])crease([[x,5],[x,13]],cl[0])
 for(const x of [-12,11]){slab([[x-6,1],[x+5,1],[x+5.4,8],[x,10.6],[x-6,8]],st,{R:5,spec:.3,soft:st[0]});crease([[x-5,7],[x,9.4],[x+4.6,7]],go[2]);rivet(x-1,5)}
 puff([[-18,-4],[-8,-2],[8,-2],[18,-4],[18,2],[8,4.4],[-8,4.4],[-18,2]],clayHide,{R:4,soft:clayHide[0]})
 for(const x of [-15,-10,9,14])rivet(x,0)
 crease([[-17,-2.6],[-7,-.8],[7,-.8],[17,-2.6]],clayHide[4],3)
 puff([[-6,-5],[5,-5],[6.4,1],[5,6.4],[-6,6.4],[-7,1]],go,{R:4,spec:.4,soft:go[0]});motif(['.DDDD.','D....D','D.DDDD','D.D..D','DDDDDD'],-3,-2,{D:go[0]})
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
 for(const {side,x,up,knee} of feet){
  rod([[side*7+round(dx*.24),1-hip,13],[(side*7+knee)/2+side,-(hip+up+9)/2,12.4],[knee,-up-10,10.4]],side<0?g:g.slice(0,5),{soft:g[0]})
  stamp('boot',ogreBoot,x,-up,{f:-side})
 }
 // The barrel of his body turns with the shoulders.
 const left=[],right=[],lip=[],top=shoulder+3
 for(let i=0;i<=6;i++){
  const f=i/6,y=hip-2+(top-hip+2)*f,x=dx*f,w=12.4+Math.sin(.15+f*2.1)*(7-3*Math.abs(twist))-(i===6?5:i===5?1:0),flank=10*f*f*Math.max(0,-twist)
  left.push([o.hp?x-w+flank:Math.min(x-w,-14),-y]);right.push([x+w,-y])
 }
 const body=[...left,...right.reverse()],mid=dx*.6+2+twist*3
 clayShade(clayFill(clayRound(body,3)),g,{R:15,gain:1.06,tex:[3,.14],soft:g[0]})
 crease([[mid-9,-hip-2.6],[mid-2,-hip-1],[mid+7,-hip-2]],g[1]);marks([[mid,-hip-4],[mid+1,-hip-4]],g[0]);markAt(mid,-hip-3,g[5])
 if(damage<3){
  // The breastplate, with its gold lip.
  const at=u=>-(hip+9+Math.abs(u-mid)*.24),edge=[-1,-.6,-.2,0,.2,.6,1].map(f=>{const u=mid+f*15;return [u,at(u)]})
  const high=-shoulder-3,M=clayFill([...edge,[dx+17,-shoulder+1],[dx+11,high],[dx-11,high],[dx-17+10*Math.max(0,-twist),-shoulder+1]]),B=clayFill(clayRound(body,3))
  if(M&&B)for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++){const a=i+M.x-B.x,b=j+M.y-B.y;if(a<0||b<0||a>=B.w||b>=B.h||!B.m[b*B.w+a])M.m[j*M.w+i]=0}
  clayShade(M,st,{R:8,spec:.45,soft:st[0]})
  crease(edge,go[2]);crease(edge.slice(1,4).map(([x,y])=>[x,y-.8]),go[3]);crease([[mid,high+1],[mid,at(mid)-2]],st[1]);crease([[mid-1,high+1],[mid-1,at(mid)-2]],st[4])
  for(const u of [-7,7])rivet(mid+u,at(mid+u)-3)
  if(damage){crease([[mid-7,high+4],[mid-4,high+7],[mid-6,high+10],[mid-3,at(mid)]],'#0b0d1b');crease([[mid-4,high+7],[mid-1,high+8]],'#0b0d1b')}
 }else{crease([[mid-9,-hip-13],[mid,-hip-10],[mid+9,-hip-13]],g[1]);crease([[mid,-hip-19],[mid,-hip-11]],g[1])}
 if(damage>=2)for(const u of [0,4]){crease([[mid+4+u,-hip-7],[mid+1+u,-hip-3.4]],'#7a2430');crease([[mid+5+u,-hip-7],[mid+2+u,-hip-3.4]],g[5])}
 stamp('belt',ogreBuckle,round(dx*.2),-hip+.6,{soft:clayHide[0]})
 // Whichever arm is working comes in front of the other.
 arms.sort((a,b)=>Number(a.lead)-Number(b.lead))
 for(const {root,elbow,side} of arms){
  const [x,y]=root,state=damage>=(side<0?2:3)?2:damage>=(side<0?1:2)?1:0,ax=(elbow[0]-x)*side,ay=elbow[1]-y
  rod([[x,-y,10.4],[(x+elbow[0])/2,-(y+elbow[1])/2,11.4],[elbow[0],-elbow[1],9]],g,{soft:g[0]})
  // The shoulder plate rides up as the arm does.
  const lift=Math.max(0,Math.atan2(ay,Math.max(1,ax))+.5),turn=-round(Math.min(.9,lift*.62)*8)/8
  stamp('plate'+state,()=>ogrePlate(state),x+side*(1.4-1.4*-turn),-y-1+turn*2,{f:side,turn})
 }
 stamp('head'+!o.hp,()=>ogreHead(!o.hp),head[0]-1,-head[1]+7.4,{soft:g[0]})
 stamp('knot',ogreKnot,head[0]-.4-twist*2,-head[1]-3.4,{f:-1,soft:plume[0]})
 for(const {elbow,fist,side} of arms){
  const ex=elbow[0],ey=-elbow[1],x=fist[0],y=-fist[1],ax=x-ex,ay=y-ey,l=Math.hypot(ax,ay)||1,ux=ax/l,uy=ay/l,q=f=>[ex+ax*f,ey+ay*f],hot=glow?ogreHotSteel:st
  rod([[ex-ux,ey-uy,9.4],[...q(.3),11.6],[...q(.68),8.6]],hot,{spec:.5,soft:st[0]})
  if(l>6){for(const [f,w] of [[.03,4.2],[.36,5]]){const [a,b]=q(f);crease([[a+uy*w,b-ux*w],[a+ux,b+uy],[a-uy*w,b+ux*w]],go[2])}const [a,b]=q(.2);rivet(a,b)}
  // Turned in steps of a sixteenth, so there are only so many to work out.
  const turn=round((Math.atan2(uy,ux)+Math.PI/2)/(Math.PI/8))*(Math.PI/8)
  // His hands turn over as a real pair would. Raised, both show us the palm side with the
  // thumbs in. The far one rolls over as it is thrown across him, and once they point at
  // the floor we see the backs of both.
  const back=side>0?turn>2||turn<-1.3:turn>1.3||turn<-1.9,thumb=(side>0)===back?1:-1
  stamp('glove'+[!!glow,back,thumb],()=>ogreGlove(glow,back,thumb),x,y,{turn})
 }
 clayShow(0,0)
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
