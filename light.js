// Lighting and grounding shared by every arena. Everything static is
// painted once at arena resolution, with ordered dithering instead of smooth
// gradients so the light sits on the same pixel grid as the masonry.
// Backing pixels per arena unit.
const arenaScale=4
const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
function ditherLevel(x,y,value,levels){
 const v=Math.max(0,Math.min(1,value))*levels
 const threshold=(bayer[(y&3)*4+(x&3)]+.5)/16
 return (Math.floor(v)+(v%1>threshold?1:0))/levels
}
function ditherGlow(g,cx,cy,rx,ry,color,strength,inside){
 const alpha=g.globalAlpha
 g.fillStyle=color
 for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){
  if(inside&&!inside(x,y))continue
  const a=ditherLevel(x,y,(1-Math.hypot((x-cx)/rx,(y-cy)/ry))**1.4,6)
  if(!a)continue
  g.globalAlpha=alpha*strength*a
  g.fillRect(x,y,1,1)
 }
 g.globalAlpha=alpha
}
const glowCache=new Map()
function glowSprite(color,r){
 const key=color+r
 if(!glowCache.has(key)){
  const layer=document.createElement('canvas')
  layer.width=layer.height=2*r+1
  ditherGlow(layer.getContext('2d'),r,r,r,r,color,1)
  glowCache.set(key,layer)
 }
 return glowCache.get(key)
}
function drawGlow(x,y,r,color,alpha){
 c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=alpha
 c.drawImage(glowSprite(color,r),Math.round(x)-r,Math.round(y)-r)
 c.restore()
}
// The fighters stand on the middle of a shallow ledge rather than its edge.
const ledgeTop=107,ledgeLip=117
function paintLedge(g,{top,far,joint,lip,shade},pools){
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 rect(-8,ledgeTop,160,ledgeLip-ledgeTop,top)
 rect(-8,ledgeTop,160,2,far)
 rect(-8,ledgeTop,160,1,shade)
 for(let i=-6;i<=6;i++)for(let y=ledgeTop+1;y<ledgeLip;y++){
  // Joints converge toward the centre of the back wall.
  const x=Math.round(72+(i+.5)*(17+(y-ledgeTop)*.55))
  rect(x,y,1,1,joint)
 }
 for(let i=0;i<22;i++)rect((i*47)%158-7,ledgeTop+3+(i*5)%7,2+i%3,1,i%3?far:joint)
 for(const [x,color,strength] of pools)
  ditherGlow(g,x,ledgeTop+4,34,9,color,strength,(px,y)=>y>ledgeTop&&y<ledgeLip)
 rect(-8,ledgeLip,160,1,lip)
 rect(-8,ledgeLip+1,160,3,shade)
 // Let the stonework below fall away into the dark.
 for(let y=ledgeLip+4;y<172;y++)for(let x=-8;x<152;x++){
  const a=ditherLevel(x,y,(y-ledgeLip-8)/52,5)
  if(a){g.globalAlpha=.75*a;rect(x,y,1,1,'#070915');g.globalAlpha=1}
 }
}
// Darken the corners behind the fighters, never the fighters themselves.
// Baked into each cached arena, so it costs nothing per frame.
function paintVignette(g){
 g.fillStyle='#060814'
 for(let y=0;y<290;y++)for(let x=0;x<160;x++){
  const a=ditherLevel(x,y,(Math.hypot((x-80)/98,(y-192)/150)-.55)*1.15,7)
  if(a){g.globalAlpha=.68*a;g.fillRect(x-8,y-120,1,1)}
 }
 g.globalAlpha=1
}
function groundShadow(x,width,height=0){
 const fade=Math.max(.25,1-height/70),w=width*(1-Math.min(.45,height/90))
 c.save();c.globalAlpha*=.62*fade
 for(const [y,f] of [[-2,.55],[-1,.86],[0,1],[1,.93],[2,.6]])
  box(x-w*f,floor+y,2*w*f,1,'#04060f')
 c.restore()
}
// Lighting passes only touch a window around each fighter. Widths and heights
// are in arena units: x from the fighter, y from the floor.
function layer(w,h){
 const el=document.createElement('canvas')
 el.width=w*arenaScale;el.height=h*arenaScale
 return el.getContext('2d')
}
const heroWindow=[112,88],enemyWindow=[112,104]
const heroArt=layer(...heroWindow),heroRim=layer(...heroWindow),heroKey=layer(...heroWindow)
const enemyRim=layer(...enemyWindow)
function windowAt(x,[w,h]){
 const {e,f}=c.getTransform()
 return [round(e+(round(x)-w/2)*arenaScale),round(f+(floor+8-h)*arenaScale)]
}
// Recolour the outer silhouette on the sides that face a light.
function rimLight(target,scratch,sx,sy,color,strength,size){
 const {width:w,height:h}=scratch.canvas,source=target.canvas
 function blend(mode,dx){
  scratch.globalCompositeOperation=mode
  scratch.drawImage(source,sx,sy,w,h,dx,0,w,h)
 }
 target.save();target.resetTransform()
 target.globalCompositeOperation='source-atop';target.globalAlpha=strength
 for(const side of [1,-1]){
  blend('copy',0)
  blend('destination-out',side*size)
  // Skip anything too thin to have a lit side, such as a blade.
  blend('destination-in',-side*size*5)
  scratch.globalCompositeOperation='source-in';scratch.fillStyle=color;scratch.fillRect(0,0,w,h)
  target.drawImage(scratch.canvas,sx,sy)
 }
 target.restore()
}
const rims={1:'#d9793f',2:'#37b7a6',3:'#d08a4c',4:'#e59a72',5:'#e0705a',6:'#a9d0f4',7:'#8fb8f0',8:'#7fd0b0',9:'#b8ccd8',10:'#e88a54',11:'#e8b45a',12:'#9cc4e4',13:'#b4acd8',14:'#7cc8b4',15:'#8cd8cc'}
function lightEnemy(){
 rimLight(c,enemyRim,...windowAt(enemy.x,enemyWindow),rims[level],.42,arenaScale)
}
// The knight is painted first, lifted onto a layer, then laid over the scene
// with a dark keyline so grey armour never dissolves into grey stone.
let heroAt=[0,0]
function captureHero(flashing){
 const {width:w,height:h}=heroArt.canvas
 heroAt=windowAt(player.x,heroWindow)
 for(const g of [heroArt,heroKey]){
  g.globalCompositeOperation='copy';g.drawImage(scene,...heroAt,w,h,0,0,w,h)
 }
 heroArt.globalCompositeOperation='source-over'
 if(!flashing)rimLight(heroArt,heroRim,0,0,rims[level],.5,arenaScale)
 heroKey.globalCompositeOperation='source-in';heroKey.fillStyle='#080a17';heroKey.fillRect(0,0,w,h)
 c.save();c.resetTransform();c.clearRect(0,0,scene.width,scene.height);c.restore()
}
function placeHero(){
 const [x,y]=heroAt
 c.save();c.resetTransform()
 for(const [dx,dy] of [[arenaScale,0],[-arenaScale,0],[0,arenaScale],[0,-arenaScale]])c.drawImage(heroKey.canvas,x+dx,y+dy)
 c.drawImage(heroArt.canvas,x,y)
 c.restore()
}
function landingDust(u){
 const f=u.landAge/.26
 if(f>=1||!u.floor||reduced.matches)return
 c.save();c.globalAlpha=.75*(1-f)
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const x=u.x+side*(4+i*3+Math.sqrt(f)*(6+i*3)),y=floor-1-i%2-f*(3+i)
  disk(round(x),round(y),round(2.4*(1-f)*u.landForce),i%2?'#8d8fa6':'#b9b6bf')
 }
 c.restore()
}
function sprintDust(u){
 if(!u.rushing||reduced.matches)return
 c.save()
 for(let i=0;i<5;i++){
  const x=u.x-8-i*6
  if(x<entryX)break
  c.globalAlpha=u.rush*(.7-i*.13)
  disk(round(x),floor-1-round(i*.8+2*Math.abs(Math.sin(i*2.3+u.phase*6))),Math.max(1,3-(i>>1)),i%2?'#8d8fa6':'#b9b6bf')
 }
 c.restore()
}
// Nearest sampling below about 1.5x drops whole columns of the finer knight
// pixels, so resolve through a whole multiple there.
const resolve=document.createElement('canvas'),resolveContext=resolve.getContext('2d')
function present(){
 const scale=canvas.width/scene.width
 let source=scene
 if(scale>1&&scale<1.5){
  if(resolve.width!==scene.width*2||resolve.height!==scene.height*2){resolve.width=scene.width*2;resolve.height=scene.height*2}
  resolveContext.imageSmoothingEnabled=false
  resolveContext.globalCompositeOperation='copy'
  resolveContext.drawImage(scene,0,0,resolve.width,resolve.height)
  source=resolve
 }
 display.imageSmoothingEnabled=scale<1.5&&scale!==1
 display.drawImage(source,0,0,canvas.width,canvas.height)
}
