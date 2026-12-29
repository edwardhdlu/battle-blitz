const canvas=document.querySelector('canvas'),display=canvas.getContext('2d')
const scene=document.createElement('canvas'),c=scene.getContext('2d')
const floor=110,worldWidth=144

const ink='#0b0d1b',ivory='#fff7db',gold='#ffbb55',sky='#88faff'
const round=Math.round
let spriteFlash=null
function box(x,y,w,h,color){
 c.fillStyle=spriteFlash||color;c.fillRect(round(x),round(y),w,h)
}
function line(x,y,x2,y2,col){
 const n=Math.max(1,Math.ceil(Math.max(Math.abs(x2-x),Math.abs(y2-y))))
 for(let i=0;i<=n;i++)box(x+(x2-x)*i/n,y+(y2-y)*i/n,1,1,col)
}
function disk(x,y,r,col){
 for(let i=-r;i<=r;i++){
  let w=round(Math.sqrt(r*r-i*i))
  box(x-w,y+i,w*2+1,1,col)
 }
}
const colors={X:ink,W:ivory,Y:gold,O:'#cc6336',R:'#ed3443',D:'#8a1e40',B:'#81c7eb',S:'#536799',A:sky,G:'#79bd56',L:'#b0df62',T:'#38805b',K:'#21504d',M:'#45344a',H:'#965537',C:'#d88749'}
function sprite(x,y,rows,palette=colors){
 rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(palette[row[i]])box(x+i,y+j,1,1,palette[row[i]])})
}
// Paint the masonry once at native pixel resolution.
function buildDungeon(){
 const wall=document.createElement('canvas')
 wall.width=160;wall.height=270
 const g=wall.getContext('2d')
 g.translate(8,100)
 function rect(x,y,w,h,color){
  g.fillStyle=color;g.fillRect(round(x),round(y),w,h)
 }
 let seed=37
 function random(n){
  seed=seed*16807%2147483647
  return seed%n
 }
 rect(-8,-100,160,270,'#121525')
 function stone(x,y,w,h,face,rim){
  rect(x,y,w-1,h-1,face)
  rect(x+1,y,w-3,1,rim)
  rect(x+w-2,y+1,1,h-2,'#090e2044')
  rect(x,y+h-2,w-1,1,'#0c10254a')
  rect(x+2+random(w-6),y+2+random(h-5),2,1,'#090e202e')
 }
 for(let row=0;row<21;row++){
  for(let x=-24-random(12);x<152;){
   const w=14+random(11)
   stone(x,row*10-100,w,10,['#21253b','#25283e','#202338','#282b43'][random(4)],'#323550')
   x+=w
  }
 }
 // Recessed gate, dressed stone arch and iron teeth.
 for(let y=0;y<110;y++){
  const dy=Math.max(0,46-y)
  for(const [radius,col] of [[45,'#111424'],[43,'#464966'],[42,'#333752'],[34,'#17192e'],[31,'#0c1021']]){
   if(dy>radius)continue
   const w=round(Math.sqrt(radius*radius-dy*dy))
   rect(72-w,y,2*w+1,1,col)
  }
 }
 for(let i=-7;i<=7;i++){
  const a=(i+.5)*Math.PI/16
  for(let r=35;r<=43;r++)rect(72+r*Math.sin(a),46-r*Math.cos(a),1,1,'#141728')
 }
 for(let i=0;i<5;i++)rect(66+i,1+i*3,13-2*i,3,i?'#505472':'#747894')
 for(const x of [29,107])for(let y=46;y<110;y+=11)stone(x,y,9,11,'#323651','#494d69')
 for(let x=45;x<=99;x+=9){
  const y=46-round(Math.sqrt(31*31-(x-72)**2))
  rect(x-1,y,3,57-y,'#252c45')
  rect(x-1,y,1,55-y,'#37415f')
  rect(x,57,1,3,'#414662')
 }
 for(const y of [34,47]){
  rect(44,y,57,3,'#22283e')
  for(let x=45;x<=99;x+=9)rect(x,y+1,1,1,'#535977')
 }
 for(const side of [-1,1]){
  g.save();g.translate(72,0);g.scale(side,1)
  for(let y=-100;y<110;y+=14)stone(49,y,17,14,'#30324b','#434660')
  for(const y of [30,95]){
   stone(46,y,23,7,'#42445d','#62627d')
   rect(48,y+6,19,2,'#13182b')
  }
  for(let i=0;i<28;i++){
   const x=round(22+i*1.85),y=round(-29+66*Math.sin(i*.097))
   rect(x,y,4,5,'#101122');rect(x+1,y+1,2,3,'#30344a');rect(x,y,2,1,'#484761')
  }
  const light=g.createRadialGradient(57,58,1,57,58,29)
  light.addColorStop(0,'#ffac5080');light.addColorStop(.52,'#ff622424');light.addColorStop(1,'#ff622400')
  rect(28,29,58,58,light)
  rect(55,64,4,13,'#141423');rect(56,65,1,11,'#874433')
  rect(53,64,8,5,'#252238');rect(52,63,10,2,'#ad5940');rect(53,63,8,1,'#ffb35d')
  for(let i=0;i<15;i++){
   const h=1+random(5)
   rect(38+random(39),110-h,3+random(5),h,'#151728')
  }
  g.restore()
 }
 for(let row=0;row<6;row++){
  for(let x=-24+row%2*11;x<152;x+=22)
   stone(x,110+row*10,22,10,row?'#1b1e31':'#383d58',row?'#292e48':'#8a91a9')
 }
 rect(-8,120,160,3,'#090d1f99')
 return wall
}
const dungeon=buildDungeon()
function arena(t){
 // Draw behind the ogre so hit flashes and outlines only affect its silhouette.
 c.save()
 c.imageSmoothingEnabled=false
 for(const x of [15,129]){
  const frame=reduced.matches?0:Math.floor(t*10+x)
  for(let j=0;j<12;j++){
   const dx=round(Math.sin(frame*.9+j*.5)*j*.19)
   const w=round(3*(1-j/12))
   if(j<6)box(x+dx-1,62-j,3,1,'#fff2ac')
   box(x+dx-w,62-j,2*w+1,1,j<8?'#ffac40':'#ff6b32')
   box(x+dx-w-1,62-j,2*w+3,1,'#dc472c')
  }
  for(let k=0;k<3;k++){
   const rise=(frame+6*k)%18
   box(x+4*round(Math.sin(k+rise*.3)),54-rise,1,1,'#fca24b')
  }
 }
 c.drawImage(dungeon,-8,-100)
 c.restore()
}
const steel={"H": "#e9f4ff", "S": "#99afc7", "M": "#566f8d", "D": "#293c56", "G": "#c6ab79", "A": "#b0efff", "N": "#60374a", "K": "#090c18", "W": "#fff3cb"}
const plate={...steel,H:'#e1e2df',L:'#bbbdbe',S:'#919598',M:'#666b70',T:'#44484e',D:'#292c32',K:'#10121d',R:'#903b36',P:'#cf6750',B:'#52232a',F:'#f79672',G:'#c2a17f',C:'#ffe4b7'}
const whiteKnight=[
 '....KPFPPK.KK.....',
 '...KPRBBRPPBK.....',
 '..KPRK..KRLMSK....',
 '..KRK..MSLHSHLM...',
 '..KBKLMSLHLMLHLS..',
 '..KBKSMLLLLLLLLSK.',
 '...K..MGKKMSMKKK..',
 '......KMSKKLKKM...',
 '..MSMKKMSKKLKKMK..',
 '.MHHLSSKMSMLSMSLM.',
 'MLLLSSLLHKMSKSLLLS',
 'KSSMMHHLSSLLHMSSMK',
 '.KRBKSSMKHMSSKRRK.',
 '.KLSKMLLSLLSMKLSK.',
 '.KTDMSLHLSHLSMTMK.',
 '...MLLSRRRRRSLMK..',
 '...KSMRRCRRMSK....',
 '....KMRCCCRSK.....',
 '......SRCRS.......',
 '.......SCS........'
]
// Each piece has its own origin. Overlap at the joints keeps the mail covered.
const warden={
 crest:['.KRRK','KRPPRK'],
 helm:['.KSSSGCSSSK.','KSLHHGCLLLSK','KMLLLGCLLLMK','KGGGGGCGGGGK',
       'KDKKKGCKKKDK','KMSLSGCSLSMK','KMSKSGCSKSMK','SMSKSGCSKSMS',
       'MKSSSGCSSKSM','.LKMSSSMKL..'],
 chest:['KMLLLLLLSK','KSLHHHHLSK','KSLHHHHLSK','KSSMLHLMSK','KMLLSLLSMK','KTMSSSSMTK'],
 belt:['KDDDGCGDDDK'],
 backPad:['.MK..','MLLSK','LHHLS','SSSSM','GGMGG'],
 frontPad:['..MK.','KLSMS','SLHHL','SSSSS','LGGMG'],
 sleeve:['KRBK','KDTK','KMTK'],
 glove:['KLSK','KTDK'],
 backHip:['KSLHSM','KMSLMK','.KMTK.'],
 frontHip:['MSHLSK','KMLSMK','.KTMK.'],
 shin:['.KSSSMK','.KMLLSK','.KTMSDK','.KSHLMK','.KTMSK.'],
 boot:['.KSLMK.','KSLHLSK','KKKKKKK']
}
// Alternate helmets share the same boots, sword and animation anchors.
const knightStyles=new Map([
 ['white',whiteKnight],
 ['lancer',[
  '..KPPFFPPK........',
  '.KPRRBBRPPK.......',
  'KRBK...KRGSMK.....',
  'KK....KMSLHLSM....',
  '.....KMSLHHHLSK...',
  '.....MSLLLLLLLSK..',
  '.....KMGGGGGGGGMK.',
  '.....KMSKKKKKKKK..',
  '..MSMKMSSKAAKKMS..',
  '.MHHLSKMSLLLLMSLM.',
  'MLLLSSLMMSLSMKSLLS',
  ...whiteKnight.slice(11)
 ]],
 ['warden',warden],
 ['crescent',[
  '...C............C.',
  '...CG..........GC.',
  '...LCG..KSSK..GCL.',
  '....LCGMSLHSMGCL..',
  '.....LCGLHHHGCW...',
  '.....KSGGCCGGSK...',
  '....KMLLLLLLLLSK..',
  '...KMTKKKKKKKKTMK.',
  '..MSMKMSKAAAKSMK..',
  '.MHHLKMSMKKKMSMLM.',
  'MLLLSKTMSLSLSMTSLS',
  'KSSMMHRRRRRRRHSSMK',
  ...whiteKnight.slice(12)
 ]]
])
const playerSprite=knightStyles.get(new URLSearchParams(location.search).get('knight'))||knightStyles.get('warden')
const greave=['.KSSSMK','.KMLLSK','.KTMSDK','.KSHLMK','.KTMSK.','.KSLMK.','KSLHLSK','KKKKKKK']
// Four backing pixels per arena unit keep the smaller sprite on an integer grid.
const arenaScale=4, knightScale=3/arenaScale

// Startup, active window, total animation, recovery and impact strength.
const guardAngle=-Math.PI/4,bladeLength=17
const moves=[
 {start:.045,active:.07,length:.24,cool:.31,power:10,stop:.03},
 {start:.035,active:.07,length:.23,cool:.31,power:10,stop:.03},
 {start:.085,active:.09,length:.34,cool:.49,power:20,stop:.052}
]
// Snap breathing to backing pixels (one third of a sprite pixel).
function breathing(t){
 return -round(1.5*(1-Math.cos(t*3.1)))/3
}
// Guarded advance. Each foot stays on its side of the stance.
const strideLength=42
const snapPose=v=>round(v*3)/3
const farPlate={...plate,H:plate.S,L:plate.M,S:plate.T,M:plate.D}
function guardStep(phase){
 // Keep one sole down while the other moves forward, low to the ground.
 const lift=Math.max(0,-Math.sin(phase*Math.PI*2))
 const shift=1.35*Math.cos(phase*Math.PI*2)
 return {shift,lift}
}
function drawWarden(u,lean,dip,lift,gripX,gripY){
 function part(rows,x,y,palette=plate){
  c.save();c.translate(snapPose(x),snapPose(y));sprite(0,0,rows,palette);c.restore()
 }
 const gait=u.floor?(u.gait||0):0
 // Lift gradually after push-off, then extend before the highest ledge.
 const progress=u.jumping?Math.min(1,Math.max(0,(u.vy+jumpSpeed)/(jumpSpeed+64))):0
 const tuck=u.jumping?.5*Math.sin(Math.PI*progress)**2:0
 const stepBlend=u.floor?gait:(u.gait||0)*(1-tuck)
 const waist=lean*.25,hipY=dip*.45
 for(const side of [-1,1]){
  const phase=((u.phase||0)+(side<0?.5:0))%1
  const {shift,lift:heel}=guardStep(phase)
  const foot=side*4+shift*stepBlend-(side<0?1.2:.6)*tuck
  const up=heel*stepBlend+(side<0?1.8:.8)*tuck
  const knee=side*3+stepBlend*(.6+shift*.35)+tuck
  const ankleX=foot
  const shade=side<0&&gait>.35?farPlate:plate
  const ankleY=-3-up*(1-.3*gait)
  const kneeY=-7-up*(.45-.2*gait)
  // Shift individual rows to angle the greave without filtering the pixels.
  for(let i=0;i<warden.shin.length;i++){
   const f=i/(warden.shin.length-1)
   part([warden.shin[i]],knee+(ankleX-knee)*f-3,kneeY+(ankleY-kneeY)*f-1,shade)
  }
  part(warden.boot,foot-3,ankleY,shade)
 }
 // The faulds hang from the belt rather than following the feet.
 part(warden.backHip,waist-6,-6+hipY)
 part(warden.frontHip,waist+2,-6+hipY)
 part(['KDDDDDDDK','KDDDDDDDK','KDDDDDDDK'],waist-4,-9+hipY)
 part(warden.belt,waist-5,-7+hipY)
 c.save();c.translate(lean,dip)
 part(warden.chest,-5,-13)
 part(warden.sleeve,-8,-10)
 part(warden.glove,-8,-9)
 line(6,-11,gripX,gripY,plate.D)
 line(7,-11,gripX+1,gripY,plate.R)
 part(warden.glove,gripX-2,gripY-1)
 part(warden.backPad,-9,-15)
 // Offset each tier above the hips, keeping the pixel edges square.
 const tilt=u.swing>0?0:gait
 part(warden.crest,-2+tilt*1.5,-22)
 part(warden.helm,-5+tilt,-20)
 part(warden.frontPad,4,-15-(lift?2:0))
 c.restore()
}
const shield=[
 '...KKKKK...',
 '.KKGCCCGKK.',
 'KGCLSSSLCGK',
 'KGLMTCTMLGK',
 'KGTMCCCMTGK',
 'KGTDGCGDTGK',
 'KGLMTCTMLGK',
 '.KGLMCMLGK.',
 '.KGLMTMLGK.',
 '..KGLSLGK..',
 '...KGCGK...',
 '....KGK....',
 '.....K.....'
]
const shieldEdge=['.KKGKK.','KGLMSGK','KGLMTGK','KGLMTGK','KGLCTGK','KGLMTGK','KGLMTGK','.KGMSGK','.KGLGK.','..KGK..','...K...']
const stunShield={...plate,G:gold,C:ivory,T:'#ffd463',M:'#bc653f',L:'#fffddd'}
const litShield={...plate,G:sky,C:'#ffffff',T:'#197faa',M:'#369ed9',L:'#ddffff'}
function knight(u,t,run,pose=playerSprite){
 const move=moves[u.combo],cut=u.swing>0,heavy=u.combo===2
 const age=move.length-u.swing-move.start
 const recovery=cut&&age>=move.active
 const recoil=u.hit&&impact>0?round((heavy?3:2)*Math.sin((.24-impact)*32)*Math.pow(impact/.24,2)):0
 const gait=u.floor?(u.gait||0):0
 const lean=!cut?snapPose(gait):age<0?-2:recovery?(heavy&&age<.15?2:0):(heavy?4:2)-recoil
 c.save();c.translate(round(u.x*arenaScale)/arenaScale,round(u.y*arenaScale)/arenaScale);c.scale(u.dir*knightScale,knightScale)
 const stride=u.floor?(run?round(2*Math.sin(t*21)):0):2
 // Move the upper plates together. Knees compress at foot contact.
 const rest=u.floor&&!cut&&!reduced.matches?breathing(t)*(1-gait):0
 const compression=u.floor&&u.landAge<.16?1.6*u.landForce*Math.sin(Math.PI*Math.sqrt(u.landAge/.16)):0
 // Two footfalls per cycle. Let the armor settle just after each contact.
 const bob=pose===warden&&!reduced.matches?.55*gait*Math.cos(4*Math.PI*((u.phase||0)-.055)):0
 const weight=snapPose(rest+gait*.8+bob+compression)
 const dip=heavy&&cut?(age<0?-1:age<.14?2:age<.2?1:0):weight
 const lift=heavy&&cut&&age<0
 const rising=u.combo===1
 const settle=cut?Math.max(0,Math.min(1,(age-move.active-.02)/.09)):1
 const guarding=guardingNow(u)||(!cut&&u.clash>.1)
 const gripX=lift?4:7
 const gripY=lift?-12:-8
 if(pose===warden){
  drawWarden(u,lean,dip,lift,gripX,gripY)
 }else{
  for(const a of [-1,1]){
   const x=a*(4+Math.abs(stride))+round(lean*.55),y=Math.min(0,a*stride)
   sprite(x-3,y-8,greave,plate)
  }
  c.save();c.translate(lean,dip)
  sprite(-9,-22,pose,plate);c.restore()
 }
 c.save()
 c.translate(lean,dip)
 if(guarding){
  const shove=u.clash>0?round(2*u.clash/.24):0
  line(-7,-9,-2,-12,plate.S)
  sprite(-6+shove,-17,shield,u.clash>0?(u.stunFlash?stunShield:litShield):plate)
  if(u.clash>0&&!u.stunFlash){
   const radius=round(7+(.24-u.clash)*35)
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    box(1+radius*Math.cos(a),-12+radius*Math.sin(a),2,1,sky)
   }
  }
 }else sprite(-11,-13,shieldEdge,plate)
 c.restore()
 c.translate(lean+gripX,dip+gripY)
 let angle
 if(!cut){
  angle=guarding?-1.35:guardAngle
 }else if(age<0){
  // Sword lift, followed by a fast downward chop.
  angle=guardAngle+((heavy?-2.17:rising?.32:-2.52)-guardAngle)*(1+age/move.start)
 }else{
  const fade=Math.min(1,Math.max(0,(age-move.active)/.088))
  const start=rising?.32:heavy?-2.17:-2.52
  const end=rising?-1.65:.32
  const progress=Math.min(1,(rising?.2:heavy?.88:.86)+age*(rising?24:8))
  angle=start+(end-start)*progress
  angle+=(guardAngle-angle)*settle
  const fiery=u.boost||u.charges>0
  if(fiery&&fade<1)flameArc(start,end,progress,fade,heavy,t)
  for(let i=0;i<96*progress&&age<move.active+.088;i++){
   const q=i/96
   if(q<fade*.86)continue
   const rad=start+(end-start)*q
   const width=1+round((heavy?6:3)*Math.sin(q*Math.PI)**2*(1-fade))
   for(let j=0;j<width;j++){
    const radius=bladeLength+(heavy?5:2)*Math.sin(q*Math.PI)-j
    const tint=heavy?gold:sky
    const col=fiery?(fade>.7?'#3678ff':j<2?'#efffff':sky):fade>.7?(heavy?'#bc653f':'#427899'):fade>.33?tint:j<2?'#fff':tint
    box(Math.cos(rad)*radius,Math.sin(rad)*radius,1,1,col)
   }
  }
 }
 drawSword(angle,u.charges>0||(cut&&u.boost),t)
 box(-1,-1,3,3,plate.T);box(-1,-1,2,2,plate.L)
 c.restore()
}
// Each tongue curls toward the trailing edge, reversing for the rising slash.
function flameArc(start,end,progress,fade,heavy,t){
 const phase=reduced.matches?0:t*44
 const span=end-start
 for(let i=0;i<64*progress;i++){
  const q=i/64
  if(q<fade*.86)continue
  const radius=bladeLength+(heavy?5:2)*Math.sin(q*Math.PI)
  const flicker=.5+.5*Math.sin(i*.83+phase+Math.sin(i*2.7))
  const height=round((2+(heavy?8:6)*flicker*flicker)*(1-fade))
  for(let j=0;j<height;j++){
   const a=start+span*(q-j*.012)
   const x=Math.cos(a)*(radius+j),y=Math.sin(a)*(radius+j)-j*.32
   const color=j>=height-2?'#3678ff':j>1?'#16caff':sky
   box(x,y,1,1,color)
  }
  if(!reduced.matches&&i%9===4){
   const a=start+span*q
   const r=radius+6+flicker*4
   box(Math.cos(a)*r,Math.sin(a)*r-7*fade,1,1,fade>.5?'#3678ff':sky)
  }
 }
}
// Sample each pixel once in blade coordinates so the bevel stays continuous.
function drawSword(angle,charged,t){
 const dx=Math.cos(angle),dy=Math.sin(angle)
 const tx=round(dx*bladeLength),ty=round(dy*bladeLength)
 if(charged){
  c.save();c.globalAlpha*=.32
  for(let i=5;i<=bladeLength;i+=2)box(dx*i-2,dy*i-2,5,5,'#16caff')
  c.restore()
  const glint=5+(t*20)%12
  box(dx*glint-2,dy*glint,5,1,sky);box(dx*glint,dy*glint-2,1,5,ivory)
 }
 for(let y=Math.min(0,ty)-4;y<=Math.max(0,ty)+4;y++){
  for(let x=Math.min(0,tx)-4;x<=Math.max(0,tx)+4;x++){
   const along=x*dx+y*dy, across=y*dx-x*dy
   const edge=Math.abs(across)
   let color
   if(Math.abs(along-4)<.74&&edge<=3.2){
    color=edge>2.5?plate.C:across<0?plate.G:'#906b48'
   }else if(along>=0&&along<4&&edge<=.8){
    color=plate.T
   }else if(along>=4&&along<bladeLength&&edge<=Math.min(1.08,(bladeLength-along)*1.05)){
    color=across<-.32?'#fbffff':across>.32?'#788da3':'#c2d5e5'
   }else continue
   box(x,y,1,1,charged&&along>=4?(across>0?sky:'#ffffff'):color)
  }
 }
 // Keep the point connected when the endpoint rounds away from the bevel.
 const bx=round(dx*(bladeLength-1)),by=round(dy*(bladeLength-1))
 if(bx!==tx&&by!==ty)box(tx,by,1,1,dx<0?'#fbffff':'#95aec5')
 box(tx,ty,1,1,'#fbffff')
}
const face=[
'.........XXXXXXX.........',
'.......XXTTGGGTTXX.......',
'......XTLGGGGLLGGTX......',
'X....XTGGLLLLLLGGGTX....X',
'XX...XGGGGGGGGGGGGTX..XXX',
'XTX.XTGGTTGGGGGTTGTXXXXTX',
'.XGTGGXXXXXGGXXXXXGGTGTX.',
'..XKTTXYYXXTTXXYYXTTKKX..',
'...XXTGXXGGGGGGXXGTTXX...',
'.....XWGGGTXXTGGGWTX.....',
'.....XWWGTTTTTTGWWTX.....',
'.....XTWWXXXXXXWWTTX.....',
'......XTWTTGGTTWTTX......',
'......XKTTTTTTTTTKX......',
'.......XXKKKKKKKXX.......',
'.........XXXXXXX.........']
// Replace the brows and pupils so the crosses sit directly on the face.
const fallenFace=face.slice()
fallenFace[6]='.XGTGGGXGXGGGGGXGXGGTGTX.'
fallenFace[7]='..XKTTGGXGGTTGGGXGTTKKX..'
fallenFace[8]='...XXTGXGXGGGGGXGXTTXX...'
const steelGlove=[
 '..XXXXXXX..',
 '.XBBBSBBSX.',
 'XSSSSSSSSMX',
 'XYYMSYMSYYX',
 'XSSMSSMSSMX',
 'XMMMMMMMMMX',
 '.XHHHHHYYX.',
 '..XXXXXXX..'
]
const ogrePauldron=[
 '.....XXXXXXX......',
 '...XXBBBBBSSXX....',
 '..XBSSSSSSSSSSX...',
 '.XBSSSSSSSSSSSMX..',
 '.XSSSSSSSSSSSMMMX.',
 'XSSMMSSSSSSMMMYMX.',
 'XSMYYMSSSMMMMMMMX.',
 'XSMYYMMMMMMMMMMMX.',
 'XMMMMMMMMMMMMMYYX.',
 '.XMMMMMMMMMYYYXX..',
 '.XYYYYYYYYYXXX....',
 '..XXXXXXXXX.......']
// Key poses in pixels above the floor. Keep the feet planted through the slam.
// Time, head height, shoulder height, upper arm and forearm angles, hip height.
const windup=.82,dropTime=.11,waveStart=35,waveSpeed=156
const waveHeight=16
const slamPoses=[
 [-windup,47,31,-43,-115,12],
 [-.67,43,28,-53,-114,10],
 [-.49,48,33,-23,18,13],
 [-.30,52,37,42,117,15],
 [-dropTime,51,36,52,126,15],
 [-.055,46,31,5,15,12],
 [0,36,24,-33,-78,9],
 [.13,36,24,-33,-78,9],
 [.26,39,25,-38,-82,10],
 [.48,44,29,-46,-104,11],
 [.68,47,31,-43,-115,12]
]
// Articulate two rigid links. Only round to pixels when drawing.
function armJoint([x,y],side,length,degrees){
 const a=degrees*Math.PI/180
 return [x+side*length*Math.cos(a),y+length*Math.sin(a)]
}
function hitRecoil(remaining){
 return Math.cos((.24-remaining)*24)*(remaining/.24)**2
}
const punchWindups=[.78,.36,.68]
function ogrePose(o,impact,dir,moveHit){
 const t=slamPhase(o)
 const clamp=x=>Math.max(0,Math.min(1,x))
 const mix=(a,b,f)=>a+(b-a)*f
 // Rebound directly from the first impact into the second lift.
 const between=o.doubleSlam&&o.clock>slamTime+.13&&o.clock<slamBeats[1]-.67
 const poseTime=between?.13+.35*(o.clock-slamTime-.13)/(slamGap-.67-.13):t
 const end=slamPoses.findIndex(p=>p[0]>=poseTime)
 let pose=slamPoses[0]
 if(end>0){
  const a=slamPoses[end-1],b=slamPoses[end]
  const f=(poseTime-a[0])/(b[0]-a[0])
  // Hold the high guard, accelerate through impact, ease up from the floor.
  const weight=t>-dropTime&&t<=0?f:f*f*(3-2*f)
  pose=a.map((v,i)=>mix(v,b[i],weight))
 }
 const idle=clamp(Math.max(-windup-t,t-.68)*4)
 const breath=reduced.matches?0:Math.sin(time*2.4)*idle
 const recoil=hitRecoil(impact)
 const ease=n=>{const v=clamp(n);return v*v*(3-2*v)}
 const index=comboTimes.findIndex((beat,i)=>o.clock>=beat-punchWindups[i]&&o.clock<beat+.22)
 const heavy=index===2
 // The ogre faces us. Its left glove starts on screen right.
 const hand=index===0?-1:1
 const dt=index<0?1:o.clock-comboTimes[index]
 const drive=index===0?.19:heavy?.15:.12
 const jab=ease((dt+drive)/drive)*(1-ease((dt-.035)/.185))
 const load=punchWindups[index]||.36
 const pull=ease((dt+load)/(index===0?.4:heavy?.38:load-drive))*(1-ease((dt+drive)/drive))
 const brace=index===0?pull:0
 // Lower both arms during recovery. Keep the guard closed between attacks.
 let guard=1-ease((o.clock-openingStart+.12)/.12)*(1-ease((o.clock-openingStart-openingLength)/.12))
 if(slamBeats.length)guard*=1-ease((o.clock-slamTime+windup)/.17)*(1-ease((o.clock-openingStart)/.12))
 const twist=hand*(jab-.36*pull)
 const weight=round((heavy?9:7)*jab-(heavy?4:2)*pull-3*brace)
 const dx=weight+round(dir*o.dir*[4,3,6][moveHit]*recoil)
 const dy=round([1,3,-2][moveHit]*recoil-(heavy?9:6)*jab-2*pull-2*brace)
 const head=[2+dx+round(4*guard),round(pose[1]+breath*.85+dy-2*guard-(stunned(o)?3:0))]
 const hip=round(pose[5]+3-jab-2*brace)
 const shoulder=round(pose[2]+breath+dy)
 const arms=[],feet=[]
 for(const side of [-1,1]){
  const lead=side===hand
  // Project the shoulders in three-quarter view. Elbows stay below the
  // guard, and the off hand protects the jaw through the follow-through.
  const front=side===1
  const swing=lead?jab:0,wind=lead?pull:0
  const root=[side*15+dx,shoulder]
  let elbow=armJoint(root,side,11,pose[3])
  let fist=armJoint(elbow,side,12,pose[4]+idle*Math.cos(o.clock*5+side)*3)
  function project(point,x,y,endX,endY){
   point[0]=mix(point[0],mix(x+dx,endX,swing),guard)
   point[1]=mix(point[1],mix(y,endY,swing),guard)
  }
  const h=shoulder
  if(front&&heavy){
   // Raise the fist above the helmet, then drive the elbow down first.
   const raise=ease((dt+load)/.38)
   const drop=ease((dt+drive)/drive)
   const follow=ease((dt+.035)/.215)
   const armBase=[mix(15+dx,17,drop),h+1+3*wind]
   const joint=armJoint(armBase,1,11,mix(mix(-95,68,raise),-50,drop))
   const knuckles=armJoint(joint,1,12,mix(mix(70,105,raise),-26,ease((dt+.125)/.125)))
   for(const [rest,target] of [[root,armBase],[elbow,joint],[fist,knuckles]]){
    for(let axis=0;axis<2;axis++)rest[axis]=mix(rest[axis],target[axis],1-follow)
   }
  }else if(front){
   // Turn the right shoulder away and keep the glove beside the jaw
   // while the left hand travels across the body below it.
   const turn=lead?0:ease((jab-.18)/.65)
   project(root,15-3*wind-26*turn,h+1+wind,17,24)
   project(elbow,14-4*wind-29*turn,h-9+wind+3*turn,24,16)
   project(fist,18-3*wind-24*turn,h+1+2*wind+3*turn,33,12)
   const arc=4*swing*(1-swing)*guard
   fist[0]+=3*arc
   fist[1]+=2*arc
  }else{
   project(root,mix(-10,-13,wind)-(lead?0:jab*3),h-1+wind*2,15,24)
   project(elbow,mix(-9,-21,wind)-(lead?0:jab*2),h-9+4*wind,24,18)
   project(fist,mix(-5,-20,wind),h+3+wind*3,33,12)
   if(lead){
    const pass=4*jab*(1-jab)*guard
    fist[0]+=8*pass
    fist[1]-=20*pass*(1-jab)
    elbow[0]+=3*pass
    elbow[1]-=4*pass
   }
  }
  // The chest rises on the inhale while the guard stays steady.
  if(index<0&&guard===1){
   elbow[1]-=breath*.45
   fist[1]-=breath*.8
  }
  // Limit projected length as each arm turns toward the camera.
  for(const [a,b,length] of [[root,elbow,11],[elbow,fist,12]]){
   const scale=Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1])/length)
   b[0]=a[0]+(b[0]-a[0])/scale
   b[1]=a[1]+(b[1]-a[1])/scale
  }
  arms.push({root,elbow,fist,side,lead})
  const step=side===1?round((heavy?8:5)*jab):0
  feet.push({side,x:side*12+step,up:side===1?round(8*jab*(1-jab)):0,knee:side*11+round(weight*.56)})
 }
 // Fold the lower arm over the belly so the ribs take the landing.
 if(!o.hp){
  head[0]=-4
  Object.assign(arms[0],{root:[-8,30],elbow:[-5,20],fist:[5,18]})
  Object.assign(arms[1],{root:[13,30],elbow:[17,21],fist:[12,11]})
  Object.assign(feet[0],{x:-8,knee:-8})
 }
 return {arms,feet,head,hip,shoulder,dx,t,twist,guard}
}
function armorStage(hp){
 return hp<=bossMaxHP*.25?3:hp<=bossMaxHP*.5?2:hp<=bossMaxHP*.75?1:0
}
function drawLooseArmor(o){
 const piece=o.looseArmor
 if(!piece||reduced.matches)return
 const {age,dir,x,y}=piece
 const height=y+46*age-220*age*age
 const bounce=Math.max(0,1-((age-.55)/.09)**2)
 c.save()
 c.globalAlpha=Math.min(1,(.86-age)*5)
 c.translate(round(x+dir*45*age),floor-round(Math.max(8,height)+4*bounce))
 c.rotate(dir*Math.min(age,.5)*Math.PI*2)
 c.scale(dir,1)
 sprite(-8,-6,ogrePauldron)
 c.restore()
}
const ragePalette={...colors,G:'#ee473c',L:'#ff9570',T:'#b32539',K:'#681e35'}
function drawOgre(o,impact,dir,moveHit){
 const damage=armorStage(o.hp)
 const skin=enraged(o)?ragePalette:colors
 const {arms,feet,head,hip,shoulder,dx,t,twist,guard}=ogrePose(o,impact,dir,moveHit)
 c.save();c.translate(round(o.x),floor);c.scale(o.dir,1)
 if(o.hp&&rageAge<1.15){
  for(const side of [-1,1])for(let i=0;i<7;i++){
   const f=(rageAge-i*.074)/.7
   if(f<0||f>=1)continue
   const x=head[0]+side*(7+Math.sqrt(f)*10+2*Math.sin(f*9+i))
   const y=-head[1]+2-f*22
   const r=round(1+4*Math.sin(Math.PI*f))
   c.globalAlpha=.85*(1-f)
   disk(x,y,r,'#efb4a1');disk(x-side,y-1,r-1,ivory)
  }
  c.globalAlpha=1
 }
 const glow=t>-.31&&t<-dropTime&&Math.floor(o.clock*16)%2
 // Thick stepped segments keep the joints connected through every pose.
 function limb(a,b,r,col){
  const n=Math.max(1,Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))
  for(let i=0;i<=n;i++){
   const x=round(a[0]+(b[0]-a[0])*i/n),y=-round(a[1]+(b[1]-a[1])*i/n)
   box(x-r,y-r+1,2*r,2*r-2,col);box(x-r+1,y-r,2*r-2,2*r,col)
  }
 }
 for(const {side,x,up,knee} of feet){
  const thigh=[side*7+round(dx*.24),hip-1],joint=[knee,up+10]
  limb(thigh,joint,7,ink);limb(thigh,joint,6,skin.K)
  limb([thigh[0],hip-2],[knee+side,up+10],4,skin.T)
  box(knee-2,-up-13,5,2,skin.G)
  // Riveted greaves and outward-facing iron boots.
  c.save();c.translate(x,-up);c.scale(side,1)
  sprite(-6,-10,[
   '..XXXXXXXXXX....',
   '.XBBSSSSSSSMX...',
   '.XSSSSSSSMMMX...',
   '.XMMYYMMMMMMX...',
   '..XMMMMMMMXX....',
   '..XHHHHHHHHXX...',
   '..XMMMMMSSSSXX..',
   '.XMMMMMMMSSSSSX.',
   '.XHHHHHHHHHHHHX.',
   '.XXXXXXXXXXXXXX.'
  ])
  c.restore()
 }
 for(const {root,elbow,fist} of arms){
  for(const [r,col] of [[6,ink],[5,skin.T],[3,skin.G]]){
   limb(root,elbow,r,col);limb(elbow,fist,r,col)
  }
 }
 // The breastplate turns with the shoulders above an exposed midriff.
 for(let y=hip;y<=shoulder+2;y++){
  const f=(y-hip)/(shoulder+2-hip),x=round(dx*f)
  const w=11+round(Math.sin(f*2.1)*(7-3*Math.abs(twist)))
  const mid=x+round(2+twist*4*f)
  const back=o.hp?x-w:Math.min(x-w,-14-Math.min(4,y-hip))
  for(let u=back;u<x+w;u++){
   const edge=Math.min(u-back,x+w-1-u)
   const d=Math.abs(u-mid)
   const row=y-hip-round(d*.22)
   let col=ink
   if(edge>0){
    if(damage===3){
     col=edge<3?skin.K:edge<6||f>.89||f<.2?skin.T:skin.G
     if((f>.51&&f<.61&&d<10)||(d===0&&f>.61))col=skin.T
    }else if(row<8){
     col=edge<4?skin.K:edge<7||y-hip<4?skin.T:skin.G
    }else if(row===8)col=ink
    else if(row===9)col=gold
    else if(row===10)col=colors.H
    else if(f>.94)col=colors.M
    else if(edge<3)col='#30334c'
    else if(u===mid)col=colors.B
    else if(u<mid)col=d>9?'#364465':'#485784'
    else col=d>7?colors.S:'#637eac'
   }
   box(u,-y,1,1,col)
  }
 }
 if(damage){
  // A fracture through the gold edging follows the turning chest.
  const x=round(dx*.64)-5,y=-hip-10
  if(damage<3){
   line(x-2,y-4,x,y-2,ink);line(x-2,y-1,x,y-2,ink)
   line(x-2,y-1,x,y+2,ink);box(x-1,y-2,1,1,colors.B)
  }
  if(damage>=2){
   for(const offset of [0,4]){
    line(x+6+offset,y+3,x+3+offset,y+6,skin.K)
    line(x+7+offset,y+3,x+4+offset,y+6,'#ffac80')
   }
  }
 }
 const belt=round(dx*.2)
 sprite(belt-5,-hip+1,[
  'XMMMMMMMMMX',
  'XMSSSMMMSMX',
  'XMSSSMMMSMX',
  '.XMSSMMMMX.',
  '.XMSSMYMMX.',
  '.XMYYMMMX..',
  '..XMMXMMX..',
  '...XX.XX...'
 ])
 box(belt-13,-hip-2,26,5,ink);box(belt-12,-hip-1,24,3,colors.H)
 for(const offset of [-10,-6,7,11])box(belt+offset,-hip,1,1,gold)
 sprite(belt-3,-hip-3,['.XXXXX.','XYYYYYX','XYHHHYX','XYHYYYX','XYHHHYX','.XYYYX.','..XXX..'])
 box(dx-8,-head[1]+11,17,7,skin.K)
 for(const {root:[x,y],side} of arms){
  c.save();c.translate(x,-y);c.scale(side,1)
  if(damage>=(side<0?2:3)){
   disk(0,0,6,ink);disk(0,0,5,skin.T);disk(1,-1,4,skin.G)
   line(-3,-3,2,-5,skin.L)
   line(-1,2,3,-2,skin.K);line(0,2,4,-2,'#ffac80')
   box(-4,3,9,2,colors.H);box(2,3,2,1,gold)
  }else{
   for(const u of [-4,3])for(let j=0;j<5;j++)box(u+3-j,-10+j,j+1,1,ivory)
   sprite(-8,-6,ogrePauldron)
   if(damage>=(side<0?1:2)){
    line(1,-6,4,-3,ink);line(4,-3,1,-1,ink)
    line(1,-1,5,3,ink);line(2,-1,5,-1,ink)
    line(2,-5,5,-2,colors.B)
   }
  }
  c.restore()
 }
 sprite(head[0]-12,-head[1],o.hp?face:fallenFace,skin)
 box(head[0]-7,-head[1],15,2,colors.D);box(head[0]-6,-head[1],13,1,colors.R)
 if(o.hp&&stunned(o)){
  for(let i=0;i<3;i++){
   const angle=o.clock*7+i*Math.PI*2/3
   const x=head[0]+round(11*Math.cos(angle)),y=-head[1]-6+round(3*Math.sin(angle))
   box(x-2,y,5,1,gold);box(x,y-2,1,5,gold);box(x-1,y-1,3,3,gold);box(x,y,1,1,ivory)
  }
 }
 function bracer(a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1
  const nx=-dy/len,ny=dx/len
  limb(a,b,5,ink);limb(a,b,4,'#303750');limb(a,b,3,glow?colors.O:'#60739a')
  line(a[0],-a[1]-2,b[0],-b[1]-2,'#bbdaea')
  for(const f of [.12,.88]){
   const x=a[0]+dx*f,y=a[1]+dy*f
   line(x-4*nx,-y+4*ny,x+4*nx,-y-4*ny,gold)
   box(round(x)-1,-round(y)-1,2,2,ivory)
  }
 }
 for(const {elbow,fist,lead} of arms.sort((a,b)=>Number(a.lead)-Number(b.lead))){
  const [x,y]=fist
  const along=f=>[x+(elbow[0]-x)*f,y+(elbow[1]-y)*f]
  limb(elbow,fist,5,ink);limb(elbow,fist,4,skin.T)
  bracer(elbow,along(.33))
  c.save();c.translate(round(x),-round(y))
  if(y<elbow[1]-3)c.scale(1,-1)
  sprite(-5,-4,steelGlove,skin)
  c.restore()
  // A short glint on the cocked fist marks the release of the first jab.
  if(lead&&comboTimes.length&&!reduced.matches){
   const flash=1-Math.abs(o.clock-(comboTimes[0]-.24))/.12
   if(flash>0){
    const r=round(6*flash)
    box(x-4-r,-y-3,2*r+1,1,gold)
    box(x-4,-y-3-r,1,2*r+1,gold)
    if(r>2)disk(x-4,-y-3,1,ivory)
   }
  }
 }
 c.restore()
}
function drawSlam(age){
 const t=enemy.clock-(enemy.doubleSlam&&enemy.clock>=slamBeats[1]?slamBeats[1]:slamTime)
 if(!enemy.hp)return
 for(const side of [-1,1]){
  c.save();c.translate(enemy.x,floor);c.scale(side,1)
  if(age<.38&&!reduced.matches){
   // Stone fragments follow short arcs from each point of contact.
   for(let i=0;i<9;i++){
    const progress=age/(.22+.02*i)
    if(progress>=1)continue
    const x=30+(i-3)*5*progress
    const y=-4*progress*(1-progress)*(6+(i*7)%16)
    const size=i%3===0?3:2
    box(x,y-size,size,size,'#515571')
    box(x,y-size,size-1,1,'#b1b7c9')
   }
   if(age<.09){
    const width=round(14*(1-age/.09))
    box(30-width,-2,width*2,2,ivory)
   }
  }
  if(t>=0&&t<.18){
   for(let i=0;i<9;i++){
    const h=round((1-t/.18)*(6+(i*7)%14))
    box(i*5,-h,3,h,colors.O);box(i*5,-h,2,2,ivory)
   }
  }
  if(t>=0){
   const x=round(waveStart+t*waveSpeed)
   for(let j=0;j<16;j++){
    const h=round(waveHeight*(j<4?(j+1)/4:(16-j)/13))
    box(x-j,-h,1,h,colors.O)
    box(x-j,-h,1,1,gold)
    if(j<7)box(x-j,-h+1,1,Math.max(1,h-1),ivory)
   }
   for(let j=0;j<5;j++)box(x-6-j*3,-3-round(waveHeight*Math.abs(Math.sin(t*18+j))),2,1,gold)
  }
  c.restore()
 }
}
