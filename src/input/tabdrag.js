/* Téléphone : maintenir un onglet de la barre du bas, puis le glisser pour changer l'ordre des onglets. « Réglages » reste toujours à la fin. */
import { navList } from "../views/nav.js";
import { savePref } from "../actions/actions.js";
import { markDragEnd } from "./dnd.js";

const SEL="#tabbar button[data-v]",HOLD=400;
let g=null;
const ok=b=>b&&b.dataset.v!=="more"&&b.dataset.v!=="settings";
const marks=()=>document.querySelectorAll("#tabbar .ins-a,#tabbar .ins-b").forEach(x=>x.classList.remove("ins-a","ins-b"));
const noscroll=e=>{if(g&&g.on)e.preventDefault()};
document.addEventListener("pointerdown",e=>{if(e.button>0)return;const b=e.target.closest&&e.target.closest(SEL);if(!ok(b))return;
 g={b:b,k:b.dataset.v,id:e.pointerId,x:e.clientX,y:e.clientY,on:false,to:null,tm:setTimeout(()=>{if(!g)return;g.on=true;b.classList.add("dragging");if(navigator.vibrate)navigator.vibrate(15)},HOLD)}});
document.addEventListener("pointermove",e=>{if(!g||e.pointerId!==g.id)return;
 if(!g.on){if(Math.hypot(e.clientX-g.x,e.clientY-g.y)>10){clearTimeout(g.tm);g=null}return}
 const bar=document.getElementById("tabbar"),r=bar.getBoundingClientRect();
 if(e.clientX<r.left+40)bar.scrollLeft-=12;else if(e.clientX>r.right-40)bar.scrollLeft+=12;
 marks();g.to=null;
 const t=document.elementFromPoint(e.clientX,e.clientY),tb=t&&t.closest&&t.closest(SEL);
 if(tb&&tb!==g.b){if(tb.dataset.v==="settings"){const l=[...bar.querySelectorAll(SEL)].filter(ok).pop();if(l&&l!==g.b){l.classList.add("ins-a");g.to={k:l.dataset.v,after:true}}}
  else if(ok(tb)){const q=tb.getBoundingClientRect(),after=e.clientX>q.left+q.width/2;tb.classList.add(after?"ins-a":"ins-b");g.to={k:tb.dataset.v,after:after}}}});
const end=drop=>{if(!g)return;clearTimeout(g.tm);const s=g;g=null;marks();s.b.classList.remove("dragging");if(!s.on)return;markDragEnd();if(!drop||!s.to)return;
 const o=navList().map(n=>n[0]).filter(k=>k!==s.k);let i=o.indexOf(s.to.k);if(i<0)return;i+=s.to.after?1:0;o.splice(i,0,s.k);savePref("navOrder2",o)};
document.addEventListener("pointerup",()=>end(true));document.addEventListener("pointercancel",()=>end(false));
document.addEventListener("touchmove",noscroll,{passive:false});
document.addEventListener("contextmenu",e=>{if(e.target.closest&&e.target.closest("#tabbar"))e.preventDefault()});
