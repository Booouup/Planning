/* Réordonner les onglets du menu à la souris. */
import { navList } from "../views/nav.js";
import { savePref } from "../actions/actions.js";
import { markDragEnd } from "./dnd.js";

/* Réordonner les onglets du menu (souris) */
const NV={s:null};
document.addEventListener("pointerdown",e=>{if(e.button>0||e.pointerType!=="mouse")return;const b=e.target.closest("#nav button[data-v]:not(.subth)");if(!b||b.dataset.v==="more")return;NV.s={b:b,k:b.dataset.v,x:e.clientX,y:e.clientY,on:false,to:null}});
document.addEventListener("pointermove",e=>{const s=NV.s;if(!s)return;
 if(!s.on){if(Math.hypot(e.clientX-s.x,e.clientY-s.y)<6)return;s.on=true;s.b.classList.add("dragging")}
 document.querySelectorAll("#nav .ins-a,#nav .ins-b").forEach(x=>x.classList.remove("ins-a","ins-b"));
 const t=document.elementFromPoint(e.clientX,e.clientY),tb=t&&t.closest("#nav button[data-v]:not(.subth)");s.to=null;
 if(tb&&tb!==s.b&&tb.dataset.v!=="more"){const r=tb.getBoundingClientRect(),after=e.clientY>r.top+r.height/2;tb.classList.add(after?"ins-a":"ins-b");s.to={k:tb.dataset.v,after:after}}});
const navEnd=ok=>{const s=NV.s;NV.s=null;if(!s)return;document.querySelectorAll("#nav .ins-a,#nav .ins-b,#nav .dragging").forEach(x=>x.classList.remove("ins-a","ins-b","dragging"));
 if(!s.on)return;markDragEnd();if(!ok||!s.to)return;
 const o=navList().map(n=>n[0]).filter(k=>k!==s.k);let i=o.indexOf(s.to.k);i+=s.to.after?1:0;o.splice(i,0,s.k);savePref("navOrder2",o)};
document.addEventListener("pointerup",()=>navEnd(true));
document.addEventListener("pointercancel",()=>navEnd(false));
