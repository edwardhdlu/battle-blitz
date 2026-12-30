// Every boss that loses its temper gets the same banner, in its own colours:
// edge, letters, glow.
const rageColours={1:['#c8202e','#ffd9b0','#e0402a'],3:['#7a2fe0','#ecd4ff','#8a3ff0'],4:['#e0561a','#ffe9a8','#ff7a2a'],5:['#1f8fc8','#d8fbff','#2f9fe0'],6:['#d02038','#ffe0dc','#ff2f45'],7:['#1f7cf0','#bff4ff','#1f7cf0']}
const rageBannerTime=1.3
let rageBannerAge=9
function announceRage(){rageBannerAge=0}
function drawRageBanner(){
 const t=rageBannerAge
 if(t>=rageBannerTime||finished()||!rageColours[level])return
 const [edge,letters,glow]=rageColours[level],still=reduced.matches,tick=still?0:Math.floor(time*18)
 // Clear of the tall ones' faces, and beside the djinn rather than over him.
 const [cx,cy]=level===7?[62,62]:[72,22]
 const shake=still?0:Math.max(0,1-t/.35)*3,size=t<.09&&!still?34-90*t:26,x=cx+shake*Math.sin(t*95),y=cy+shake*Math.cos(t*120)
 c.save();c.globalAlpha=Math.min(1,(rageBannerTime-t)/.22)
 drawGlow(x,round(y-7),44,glow,.8)
 if(!still)for(const [ax,ay,bx,by,q] of [[x-46,y+3,x+48,y+5,1],[x-44,y-19,x+44,y-17,2]])zigzag(ax,ay,bx,by,3.4,tick+q,letters,edge)
 c.font=size+'px Jersey';c.textAlign='center';c.lineJoin='round'
 c.lineWidth=6;c.strokeStyle='#060a1a';c.strokeText('ENRAGED',x,y);c.lineWidth=2.4;c.strokeStyle=edge;c.strokeText('ENRAGED',x,y)
 c.fillStyle=t<.12||(!still&&tick%7===0)?'#ffffff':letters;c.fillText('ENRAGED',x,y)
 c.restore()
}
