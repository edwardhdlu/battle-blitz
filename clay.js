// Solid shading for figures that move on a skeleton. A flat shape is puffed up into a
// rounded one, lit from the upper left, and cut into a few tones, all at one pixel per
// arena unit. Shapes are laid down back to front. Each gets an ink line round it, which
// softens to a dark tone wherever it falls across a part already drawn.
const clayInk=[11,13,27],clayLight=[-.52,-.7,.49],clayTones={}
function clayTone(hex){return clayTones[hex]??=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function clayLayer(w,h,ox,oy){return {w,h,ox,oy,rgb:new Uint8ClampedArray(w*h*4),ink:new Uint8Array(w*h)}}
const clayStage=clayLayer(230,200,115,170),clayStamps={}
let clay=clayStage,clayAt={k:1,x:0,y:0,flip:1,down:1}
function clayBegin(k,flip=1){clay=clayStage;clay.rgb.fill(0);clay.ink.fill(0);clayAt={k,x:0,y:0,flip,down:1}}
function clayPoint(x,y){const t=clayAt;if(t.turn){const a=Math.cos(t.turn),b=Math.sin(t.turn);[x,y]=[x*a-y*b,x*b+y*a]}return [t.x+x*t.k*t.flip,t.y+y*t.k*t.down]}
function claySet(i,[r,g,b],ink=0){const p=clay.rgb;p[i*4]=r;p[i*4+1]=g;p[i*4+2]=b;p[i*4+3]=255;clay.ink[i]=ink}
// A closed curve through the points, and an open one.
function clayRound(P,n=5){
 const o=[],N=P.length
 for(let i=0;i<N;i++){
  const a=P[(i+N-1)%N],b=P[i],e=P[(i+1)%N],d=P[(i+2)%N]
  for(let k=0;k<n;k++){const t=k/n;o.push([0,1].map(j=>.5*(2*b[j]+(e[j]-a[j])*t+(2*a[j]-5*b[j]+4*e[j]-d[j])*t*t+(3*b[j]-a[j]-3*e[j]+d[j])*t**3)))}
 }
 return o
}
function clayCurve(P,n=7){
 const Q=[P[0],...P,P[P.length-1]],o=[]
 for(let i=1;i<Q.length-2;i++){
  const [a,b,e,d]=Q.slice(i-1,i+3)
  for(let k=0;k<n;k++){const t=k/n;o.push(b.map((_,j)=>.5*(2*b[j]+(e[j]-a[j])*t+(2*a[j]-5*b[j]+4*e[j]-d[j])*t*t+(3*b[j]-a[j]-3*e[j]+d[j])*t**3)))}
 }
 o.push(P[P.length-1]);return o
}
function clayMask(x0,y0,x1,y1){
 const x=Math.max(-clay.ox,Math.floor(x0)-2),y=Math.max(-clay.oy,Math.floor(y0)-2)
 const w=Math.min(clay.w-clay.ox-1,Math.ceil(x1)+3)-x,h=Math.min(clay.h-clay.oy-1,Math.ceil(y1)+3)-y
 return w>0&&h>0?{x,y,w,h,m:new Uint8Array(w*h)}:null
}
function clayFill(P){
 const Q=P.map(p=>clayPoint(...p)),X=Q.map(p=>p[0]),Y=Q.map(p=>p[1]),M=clayMask(Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y))
 if(!M)return M
 // Four by four samples to a pixel. It is in if about half of them are.
 const n=new Uint8Array(M.w*M.h),S=4
 for(let j=0;j<M.h*S;j++){
  const v=M.y+(j+.5)/S-.5,cut=[]
  for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];if(a[1]<=v!==b[1]<=v)cut.push(a[0]+(v-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
  cut.sort((a,b)=>a-b)
  for(let k=0;k+1<cut.length;k+=2)for(let i=Math.max(0,Math.ceil((cut[k]-M.x+.5)*S-.5));i<M.w*S&&(i+.5)/S-.5+M.x<cut[k+1];i++)n[(j>>2)*M.w+(i>>2)]++
 }
 for(let i=0;i<n.length;i++)M.m[i]=n[i]>7?1:0
 return M
}
function clayTube(P){
 const S=clayCurve(P,6).map(([x,y,w])=>[...clayPoint(x,y),Math.max(.55,w*clayAt.k/2)]),M=clayMask(Math.min(...S.map(p=>p[0]-p[2])),Math.min(...S.map(p=>p[1]-p[2])),Math.max(...S.map(p=>p[0]+p[2])),Math.max(...S.map(p=>p[1]+p[2])))
 if(!M)return M
 // Rounded segments rather than dots, so long thin ones stay in one piece.
 for(let s=0;s<S.length-1;s++){
  const [ax,ay,ar]=S[s],[bx,by,br]=S[s+1],vx=bx-ax,vy=by-ay,l=vx*vx+vy*vy||1,r=Math.max(ar,br)
  for(let y=Math.max(0,Math.floor(Math.min(ay,by)-r-M.y));y<=Math.min(M.h-1,Math.max(ay,by)+r-M.y+1);y++)for(let x=Math.max(0,Math.floor(Math.min(ax,bx)-r-M.x));x<=Math.min(M.w-1,Math.max(ax,bx)+r-M.x+1);x++){
   const px=x+M.x,py=y+M.y,u=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/l)),q=ar+(br-ar)*u
   if((px-ax-vx*u)**2+(py-ay-vy*u)**2<=q*q)M.m[y*M.w+x]=1
  }
 }
 return M
}
function clayShade(M,ramp,{R=6,bias=0,gain=1,spec=0,tex=0,soft=null,edge=true}={}){
 if(!M)return
 const {x:X,y:Y,w,h,m}=M,n=w*h,d=new Float32Array(n),tones=ramp.map(clayTone);R=Math.max(1.6,R*clayAt.k)
 for(let i=0;i<n;i++)d[i]=m[i]?99:0
 const D=1.38
 for(let y=1;y<h;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(d[i])d[i]=Math.min(d[i],d[i-1]+1,d[i-w]+1,d[i-w-1]+D,d[i-w+1]+D)}
 for(let y=h-2;y>=0;y--)for(let x=w-2;x>0;x--){const i=y*w+x;if(d[i])d[i]=Math.min(d[i],d[i+1]+1,d[i+w]+1,d[i+w+1]+D,d[i+w-1]+D)}
 for(let i=0;i<n;i++){const q=Math.min(d[i],R);d[i]=Math.sqrt(q*(2*R-q))}
 let a=d,b=new Float32Array(n)
 for(let pass=0;pass<2;pass++){
  for(let i=1;i<n-1;i++)b[i]=.25*a[i-1]+.5*a[i]+.25*a[i+1]
  for(let i=w;i<n-w;i++)a[i]=.25*b[i-w]+.5*b[i]+.25*b[i+w]
 }
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=y*w+x;if(!m[i])continue
  const gx=(a[i+1]-a[i-1])/2,gy=(a[i+w]-a[i-w])/2,l=(-gx*clayLight[0]-gy*clayLight[1]+clayLight[2])/Math.sqrt(gx*gx+gy*gy+1)
  let v=Math.max(0,l*.82*gain+.1+bias);if(spec)v+=spec*Math.max(0,l-.86)*5
  if(tex)v+=(speckle((x+X+90)/2.6,(y+Y+120)/2.6,tex[0])-.5)*tex[1]
  claySet((y+Y+clay.oy)*clay.w+x+X+clay.ox,tones[Math.max(0,Math.min(ramp.length-1,Math.floor(v*ramp.length)))])
 }
 if(edge)clayRim(M,soft)
}
function clayRim({x:X,y:Y,w,h,m},soft){
 const s=soft&&clayTone(soft)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x
  if(m[i]||!(x&&m[i-1]||x<w-1&&m[i+1]||y&&m[i-w]||y<h-1&&m[i+w]))continue
  const q=(y+Y+clay.oy)*clay.w+x+X+clay.ox
  if(s&&clay.rgb[q*4+3]&&!clay.ink[q])claySet(q,s);else claySet(q,clayInk,1)
 }
}
const puff=(P,r,o)=>clayShade(clayFill(clayRound(P)),r,o),slab=(P,r,o)=>clayShade(clayFill(P),r,o)
function rod(P,r,o={}){clayShade(clayTube(P),r,{R:Math.max(...P.map(p=>p[2]))/2+.5,...o})}
// Marks on what is already there. They never reach past its edge.
function markAt(x,y,color){const [a,b]=clayPoint(x,y),i=(round(b)+clay.oy)*clay.w+round(a)+clay.ox;if(clay.rgb[i*4+3])claySet(i,clayTone(color))}
function marks(P,color){for(const [x,y] of P)markAt(x,y,color)}
function crease(P,color,skip=0){clayCurve(P,14).forEach(([x,y],i)=>{if(!skip||i%skip)markAt(x,y,color)})}
function motif(rows,x,y,tones,way=1){
 const [a,b]=clayPoint(x,y),f=clayAt.flip*way,d=clayAt.down
 rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(tones[ch])claySet((round(b)+j*d+clay.oy)*clay.w+round(a)+i*f+clay.ox,clayTone(tones[ch]))}))
}
function spike(P,w,r){rod(P.map(([x,y],i)=>[x,y,Math.max(.8,w*(1-i/(P.length-1))**.8)]),r,{R:w/2})}
// A part that never changes shape is worked out once for each way it can be turned.
function clayStamp(key,k,flip,build,down=1,turn=0,sheet=[110,110,55,60]){
 const name=key+'|'+flip+'|'+down+'|'+turn;if(clayStamps[name])return clayStamps[name]
 const stage=clay,at=clayAt;clay=clayLayer(...sheet);clayAt={k,x:0,y:0,flip,down,turn}
 build();const made=clay;clay=stage;clayAt=at;return clayStamps[name]=made
}
function clayPress(s,x,y,soft=null,shift=null){
 const [a,b]=clayPoint(x,y),X=round(a)-s.ox,Y=round(b)-s.oy,q=soft&&clayTone(soft)
 for(let j=0;j<s.h;j++){
  const dx=shift?round(shift(j-s.oy)*clayAt.flip):0,y=Y+j+clay.oy;if(y<0||y>=clay.h)continue
  for(let i=0;i<s.w;i++){
   const p=j*s.w+i;if(!s.rgb[p*4+3])continue
   const x=X+i+dx+clay.ox;if(x<0||x>=clay.w)continue
   const t=y*clay.w+x
   if(s.ink[p]&&q&&clay.rgb[t*4+3]&&!clay.ink[t])claySet(t,q)
   else claySet(t,[s.rgb[p*4],s.rgb[p*4+1],s.rgb[p*4+2]],s.ink[p])
  }
 }
}
// The stage is used again and again within a frame: the knight, then his shield, then the
// boss. Each showing gets a canvas of its own, so a browser that is behind with its drawing
// never finds the next figure in place of the last.
const clayEasels=[]
let clayTurn=0
function clayPicture(l){
 if(l===clayStage)l.canvas=clayEasels[clayTurn=(clayTurn+1)%12]??=document.createElement('canvas')
 else if(l.canvas)return l.canvas
 l.canvas??=document.createElement('canvas');if(l.canvas.width!==l.w){l.canvas.width=l.w;l.canvas.height=l.h}
 l.canvas.getContext('2d').putImageData(l.data??=new ImageData(l.rgb,l.w,l.h),0,0);return l.canvas
}
function clayShow(x,y){c.save();c.imageSmoothingEnabled=false;c.drawImage(clayPicture(clay),x-clay.ox,y-clay.oy);c.restore()}
const clayGold=['#5a2e1c','#a8602a','#e09a3c','#ffcf70','#fff4c8'],claySteel=['#1c2038','#323c62','#4c5f90','#6d8cbc','#9cc4e4','#e4f6ff']
const clayHide=['#24141c','#46262a','#6e3c30','#9a5a3a','#c8854e'],clayIvory=['#6a5a54','#b8a48c','#ece0be','#fffbe8']
