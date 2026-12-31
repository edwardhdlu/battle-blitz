// The rules, on one card. It opens by itself the first time anyone plays, and again from
// the ? beside the hint whenever nothing is happening.
const howto=document.getElementById('howto'),howtoSeen='battle-blitz-howto'
const howtoRest=[...howto.parentNode.children].filter(e=>e!==howto)
function openHowto(){
 howto.hidden=false;for(const e of howtoRest)e.inert=true
 howto.scrollTop=0;document.getElementById('ready').focus({preventScroll:true,focusVisible:false})
}
function closeHowto(){
 howto.hidden=true;for(const e of howtoRest)e.inert=false
 document.activeElement?.blur()
 // Private windows and some previews refuse storage. Then it simply shows again next time.
 try{localStorage.setItem(howtoSeen,'1')}catch{}
}
document.getElementById('help').onclick=openHowto
document.getElementById('ready').onclick=closeHowto
// While the card is up the keys belong to it, and the one that closes it does nothing else.
addEventListener('keydown',e=>{
 if(howto.hidden||e.ctrlKey||e.metaKey||e.altKey)return
 e.stopImmediatePropagation()
 if(['Enter',' ','Escape','j','J'].includes(e.key)){e.preventDefault();if(!e.repeat)closeHowto()}
},true)
{
 let seen=false;try{seen=!!localStorage.getItem(howtoSeen)}catch{}
 if(!seen)openHowto()
}
