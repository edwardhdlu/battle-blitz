// Every boss carries the marks of the fight. Four stages, a quarter of its health
// apart, from unhurt (0) to nearly beaten (3). The ogre, assassin and duelist lose
// their own armour and cloth in their own files. The rest are worked out here, by
// cutting into the finished sprites.
function wearStage(hp,max=bossMaxHP){return Math.max(0,Math.min(3,Math.ceil(4*(1-hp/max))-1))}
function unpackRows(data){return data.split('/').map(r=>r.replace(/(\d+)(.)/g,(_,n,ch)=>ch.repeat(+n)))}
function gridOf(rows){const w=Math.max(...rows.map(r=>r.length));return rows.map(r=>[...r.padEnd(w,'.')])}
const besides=[[1,0],[-1,0],[0,1],[0,-1]]
function cutAway(grid,cells,rim){
 // Remove cells, drop the outline that went with them, and finish the new edge.
 const at=(i,j)=>grid[j]?.[i]??'.',gone=new Set(cells.map(([i,j])=>i+','+j))
 for(const [i,j] of cells)if(grid[j]?.[i]!==undefined)grid[j][i]='.'
 const solid=ch=>ch!=='.'&&ch!=='X'
 for(const [i,j] of cells)for(const [a,b] of [...besides,[1,1],[1,-1],[-1,1],[-1,-1]])
  if(at(i+a,j+b)==='X'&&!besides.some(([u,v])=>solid(at(i+a+u,j+b+v)))){grid[j+b][i+a]='.';gone.add((i+a)+','+(j+b))}
 if(rim){for(const [i,j] of cells)for(const [a,b] of besides)if(solid(at(i+a,j+b)))grid[j+b][i+a]=rim}
 else for(const key of gone){const [i,j]=key.split(',').map(Number);if(besides.some(([a,b])=>solid(at(i+a,j+b))))grid[j][i]='X'}
 return grid
}
function clumps(grid,letters){
 const seen=new Set(),out=[]
 grid.forEach((r,j)=>r.forEach((ch,i)=>{
  if(!letters.includes(ch)||seen.has(i+','+j))return
  const list=[],todo=[[i,j]];seen.add(i+','+j)
  while(todo.length){
   const [x,y]=todo.pop();list.push([x,y])
   for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=(x+a)+','+(y+b);if(!seen.has(k)&&letters.includes(grid[y+b]?.[x+a]||'?')){seen.add(k);todo.push([x+a,y+b])}}
  }
  out.push(list)
 }))
 return out
}

// Storm Djinn: his horns snap, his cuffs crack, and the holes his own lightning
// burned through the cloud stop closing.
const hornLeft=[[1,1],[1,.6],[1,.34],[.5,.34]]
const cloudHoles={body:[[4,-43,2.6],[-6,-34,3],[10,-31,3.4]],slump:[[6,-24,2.6],[-4,-20,2.8],[14,-17,3]],tumble:[[-2,-38,2.6],[4,-29,3],[-9,-28,3]]}
function wornDjinn(grid,name,ox,oy,stage){
 const horns=clumps(grid,'opqr').filter(l=>l.length>8).sort((a,b)=>b.length-a.length).slice(0,2).sort((a,b)=>a[0][0]-b[0][0])
 horns.forEach((horn,side)=>{
  const keep=hornLeft[stage][side]
  if(keep===1)return
  const root=horn.filter(([i,j])=>[-1,0,1].some(a=>[-1,0,1].some(b=>!'opqrX.'.includes(grid[j+b]?.[i+a]||'.')))),from=root.length?root:horn.slice(-3)
  const bx=from.reduce((s,p)=>s+p[0],0)/from.length,by=from.reduce((s,p)=>s+p[1],0)/from.length,far=([i,j])=>Math.hypot(i-bx,j-by),most=Math.max(...horn.map(far))
  cutAway(grid,horn.filter(p=>far(p)>keep*most+((p[0]*7+p[1]*3)%3-1)))
 })
 const holes=cloudHoles[Object.keys(cloudHoles).find(k=>name.startsWith(k))]
 if(holes)for(const [x,y,r] of holes.slice(0,stage)){
  const cells=[]
  grid.forEach((row,j)=>row.forEach((ch,i)=>{const a=i+ox-x,b=j+oy-y;if('abcde'.includes(ch)&&Math.hypot(a,b*1.15)+1.1*Math.sin(Math.atan2(b,a)*4+x)<r+stage*.3)cells.push([i,j])}))
  cutAway(grid,cells,'t')
 }
 if(stage>1)for(const cuff of clumps(grid,'klmn').filter(l=>l.length>14)){
  const mid=cuff.reduce((s,p)=>s+p[0],0)/cuff.length
  for(const [i,j] of cuff){const d=round(i-mid-[0,1,0,-1][(j+99)%4]);if(!d)grid[j][i]=stage>2&&j%2?'t':'X'}
 }
 return grid
}
const djinnWear={}
function djinnPart(look,stage,name){
 const key=look+'|'+stage+'|'+name
 return djinnWear[key]??=(([ox,oy,data])=>paintPart([ox,oy,wornDjinn(gridOf(unpackRows(data)),name,ox,oy,stage).map(r=>r.join('')).join('/')],[djinnTones,djinnRage,djinnLit][look]))(djinnParts[name])
}

// Gorgon: stone spreads over her skin and scales, and her gold cracks.
const stoneCreep=[9,.7,.6,.51],gorgonWear={}
function gorgonPart(look,stage,name){
 if(look===2||!stage)return gorgonArt[look][name]
 return gorgonWear[look+'|'+stage+'|'+name]??=(([ox,oy,data])=>{
  const grid=gridOf(unpackRows(data)),tones={...gorgonLooks[look]}
  'ABCDE'.split('').forEach((k,i)=>tones[k]=stoneTones[i])
  const creep=(i,j)=>.72*speckle((i+ox+90)/6,(j+oy+120)/5,5)+.28*speckle((i+ox)/2+60,(j+oy)/2+90,11)
  grid.forEach((row,j)=>row.forEach((ch,i)=>{
   if(!'abcdefghij'.includes(ch)||j+oy<-62&&stage<3)return
   const d=creep(i,j)-stoneCreep[stage]
   if(d>0)row[i]=d<.025?'A':'ABCDE'[stoneRow[ch]]
  }))
  // The mask splits from the brow down, and in the end a corner of it is gone.
  if(/[fm]$/.test(name)&&!/^fall[12]/.test(name)){
   const all=clumps(grid,'xyzFG').sort((a,b)=>b.length-a.length)[0]||[],left=Math.min(...all.map(p=>p[0])),top=Math.min(...all.map(p=>p[1]))
   const put=(x,y,ch)=>{if('xyzFGklmno'.includes(grid[top+y]?.[left+x]||'?'))grid[top+y][left+x]=ch}
   for(const [x,y,s] of [[12,1,1],[12,2,1],[13,3,1],[12,4,1],[13,5,1],[13,6,2],[12,7,2],[13,8,2],[12,9,2],[14,3,2],[15,2,2],[3,3,3],[4,4,3],[3,8,3],[3,9,3],[2,10,3]])if(s<=stage)put(x,y,'X')
   if(stage>2)for(const [x,y] of [[14,4],[15,4],[16,4],[14,5],[15,5],[16,5],[14,6],[15,6],[14,7]])put(x,y,'x')
  }
  for(const gold of clumps(grid,'klmn').filter(l=>l.length>14)){
   const mid=gold.reduce((s,p)=>s+p[0],0)/gold.length
   for(const [i,j] of gold)if(round(i-mid-[0,1,1,0,-1][(j+100)%5])===0||stage>2&&round(i-mid-5+[0,1,0,-1][(j+100)%4])===0)grid[j][i]='X'
  }
  return paintPart([ox,oy,grid.map(r=>r.join('')).join('/')],tones)
 })(gorgonParts[name])
}

// Skeletal Mage: the robe goes to ribbons and the skull cracks.
const lichWear=[]
function wornLich(stage){
 if(!stage)return {hood:lichHood,mantle:lichMantle}
 return lichWear[stage]??=(()=>{
  const mantle=gridOf(lichMantle),hood=gridOf(lichHood),cloth=[],cap=[]
  mantle.forEach((row,j)=>row.forEach((ch,i)=>{
   const hem=[3,1,0,2,3,1,2,0,1,3,2,0,1,3,2,1,0,2,3][i]*stage*.95+stage*1.1
   if(ch!=='.'&&(j>23-hem||stage>1&&(i===5||i===14&&stage>2)&&j>13||stage>2&&Math.hypot(i-12.5,j-15)<1.5||stage>1&&j<3&&i<4))cloth.push([i,j])
  }))
  cutAway(mantle,cloth)
  hood.forEach((row,j)=>row.forEach((ch,i)=>{if(ch!=='.'&&(j<stage-(i%3===1?1:0)||stage>1&&i>16&&j<5+stage))cap.push([i,j])}))
  cutAway(hood,cap)
  for(const [i,j,s] of [[10,7,1],[10,8,1],[9,9,1],[5,7,2],[5,8,2],[6,9,2],[7,13,2]])if(s<=stage)hood[j][i]='X'
  // A piece of the brow is gone, and the light inside shows.
  if(stage>2)for(const [i,j,ch] of [[9,7,'X'],[10,7,'F'],[11,7,'F'],[12,7,'X'],[9,8,'X'],[10,8,'F'],[11,8,'F'],[12,8,'X'],[10,9,'X'],[11,9,'X']])hood[j][i]=ch
  return {hood:hood.map(r=>r.join('')),mantle:mantle.map(r=>r.join(''))}
 })()
}

// Twin Wolves: each keeps its own cuts, counted from its own health.
const wolfCuts=[[-13,6,1],[-24,7,2],[-18,-1,3],[-7,-3,3]],wolfWear={}
function woundRows(rows,stage){
 const grid=gridOf(rows),w=grid[0].length;let eye=[w-10,8]
 grid.forEach((r,j)=>r.forEach((ch,i)=>{if(ch==='E')eye=[i,j]}))
 for(const [x,y,s] of wolfCuts)if(s<=stage)for(let k=0;k<3;k++)for(let t=0;t<7-(k%2);t++){
  const i=eye[0]+x-3+k*3-round(t*.5),j=eye[1]+y-3+t+(k===1?-1:0)
  if('abcdefghpqrs'.includes(grid[j]?.[i]||'?'))grid[j][i]=t<1||t>4?'m':'n'
 }
 return grid.map(r=>r.join(''))
}
function wolfLook(w){
 const stage=wearStage(w.hp,wolfHP),raged=w.rage!==undefined
 if(!stage)return (raged?wolfRage:wolfArt)[w.coat]
 return wolfWear[w.coat+'|'+raged+'|'+stage]??=wolfSheet(raged?{...wolfCoats[w.coat],E:'#ff2f45',i:'#ffd0c0'}:wolfCoats[w.coat],stage)
}

// Stone Golem: more cracks open in his body, and pieces come off his fists.
const wornCracks=[
 [[[60,9,.6],[57,15,1.1],[60,21,.9],[55,27,.5]]],
 [[[11,10,.5],[15,16,1.2],[12,23,1.1],[18,29,.5]]],
 [[[26,5,.5],[28,12,1.3],[24,19,.9]],[[52,29,.6],[48,35,1.3],[51,40,.7]]]
]
const stoneBites={near:[[[.86,.1,6]],[],[[.1,.8,6],[.5,.98,4]]],far:[[],[[.16,.12,7]],[[.96,.62,6]]],farThigh:[[],[[.9,.1,4]],[]],nearArm:[[],[],[[.1,.2,4]]]}
const golemWear={}
function wornStone(name,stage){
 const stone=golemStones[name],bites=stoneBites[name]?.slice(0,stage).flat()
 if(!bites?.length)return stone
 return golemWear[name+stage]??=(()=>{
  const W=stone.w+2,H=stone.h+2,copy=from=>{const el=document.createElement('canvas');el.width=W;el.height=H;el.getContext('2d').drawImage(from,0,0);return el}
  const base=copy(stone.base),glow=copy(stone.glow),g=base.getContext('2d'),k=glow.getContext('2d')
  const deep=(x,y)=>Math.max(...bites.map(([a,b,r])=>r-Math.hypot(x-a*W,y-b*H)+2.4*(speckle(x/2.5,y/2.5,31)-.5)))
  const data=g.getImageData(0,0,W,H).data
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const d=deep(x,y);if(d<=-1||!data[(y*W+x)*4+3])continue
   g.clearRect(x,y,1,1);k.clearRect(x,y,1,1)
   if(d<=0){g.fillStyle=ink;g.fillRect(x,y,1,1)}
  }
  return {...stone,base,glow}
 })()
}

// The moment a stage is passed, something visibly comes off.
function watchWear(o){
 const now=level===6?0:wearStage(o.hp),was=o.wear||0
 o.wear=now
 if(now<=was||![3,4,7,8].includes(level)||!o.hp)return
 noise(3000,500,.22,.26);beep(level===8?900:520,120,.16,.12,'square')
 for(let i=0;i<14;i++){
  const a=-.4-i*.17,v=40+i%4*18
  if(level===7){const [x,y]=djinnSpot(o,[now===3?-14:12,-100]);stormBit(x,y,Math.cos(a)*v,Math.sin(a)*v,i%3?'#d2d4de':'#52536a')}
  else if(level===8){const q=hairPath(o,now)[1];gorgonBit(q[0]+i%5,q[1]+i%8*3,Math.cos(a)*v,Math.sin(a)*v,stoneTones[1+i%4])}
  else if(level===4)golemChips.push(chip(o.x-24+i*4,floor-62+i%5*7))
  else particles.push({x:o.x-8+i,y:floor-o.lift-18-i%5*4,vx:Math.cos(a)*v*.6,vy:Math.sin(a)*v*.6,life:.4})
 }
}
