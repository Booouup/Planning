/* Gestes tactiles. */
import { TODAY, addD } from "../core/utils.js";
import { S } from "../core/state.js";
import { Store } from "../store/store.js";
import { W } from "../store/mutations.js";
import { toastUndo } from "../ui/toast.js";
import { A } from "../actions/actions.js";
import { DR, markDragEnd } from "./dnd.js";

/* Gestes sur téléphone : glisser une tâche à droite = terminer, à gauche = reporter à demain */
(function(){let s=null;
 document.addEventListener("touchstart",e=>{if(e.touches.length!==1||document.querySelector(".scrim")){s=null;return}const r=e.target.closest&&e.target.closest('.row.it[data-act="openTask"]');if(!r||e.target.closest("input,.chk,.rdel")){s=null;return}
  const t=S.tasks.find(x=>x.id===r.dataset.id);if(!t||t.kind==="note"){s=null;return}const p=e.touches[0];s={r:r,x:p.clientX,y:p.clientY,dx:0,on:false}},{passive:true});
 document.addEventListener("touchmove",e=>{if(!s)return;const p=e.touches[0],dx=p.clientX-s.x,dy=p.clientY-s.y;
  if(!s.on){if(DR.s&&DR.s.active){s=null;return}if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){s=null;return}if(Math.abs(dx)<14||Math.abs(dx)<Math.abs(dy)*1.5)return;s.on=true;clearTimeout(DR.tm);DR.s=null;s.r.style.transition="none"}
  s.dx=dx;s.r.style.transform="translateX("+Math.max(-140,Math.min(140,dx))+"px)";s.r.classList.toggle("sw-r",dx>0);s.r.classList.toggle("sw-l",dx<0);s.r.dataset.sw=Math.abs(dx)>=80?"1":""},{passive:true});
 document.addEventListener("touchend",()=>{if(!s)return;const q=s;s=null;if(!q.on)return;markDragEnd();const r=q.r;r.style.transition="transform .18s";r.style.transform="";r.classList.remove("sw-r","sw-l");delete r.dataset.sw;
  if(Math.abs(q.dx)<80)return;const t=S.tasks.find(x=>x.id===r.dataset.id);if(!t)return;
  if(q.dx>0)A.toggleTask(r);
  else{const was=t.due||"";W(Store.upd("tasks",t.id,{due:addD(TODAY(),1)},t.priv));toastUndo("Reportée à demain",()=>W(Store.upd("tasks",t.id,{due:was},t.priv)))}});
 document.addEventListener("touchcancel",()=>{if(s&&s.on){s.r.style.transform="";s.r.classList.remove("sw-r","sw-l")}s=null});
})();

/* Semaine et mois sur téléphone : glisser le doigt à gauche = période suivante, à droite = période précédente */
(function(){let s=null;
 document.addEventListener("touchstart",e=>{s=null;if(e.touches.length!==1||document.querySelector(".scrim")||S.view!=="cal")return;
  if(!e.target.closest||!e.target.closest("#view .wk,#view .cal"))return;
  if(e.target.closest("[data-drag]"))return;
  const p=e.touches[0];s={x:p.clientX,y:p.clientY}},{passive:true});
 document.addEventListener("touchend",e=>{if(!s)return;const q=s;s=null;const p=e.changedTouches[0];if(!p)return;
  const dx=p.clientX-q.x,dy=p.clientY-q.y;
  if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5)return;
  A.calMove({dataset:{v:dx<0?"1":"-1"}})},{passive:true});
 document.addEventListener("touchcancel",()=>{s=null});
})();

/* Téléphone, tâches : glisser le doigt à gauche = onglet suivant (récap, semaine, mois), à droite = onglet précédent.
   Actif sur la barre des onglets, et dans le récap hors des lignes de tâches (elles gardent leur propre glissé). */
(function(){let s=null;const ORD=["today","week","month"];
 document.addEventListener("touchstart",e=>{s=null;if(e.touches.length!==1||document.querySelector(".scrim")||!window.matchMedia("(max-width:860px)").matches)return;
  const tg=e.target;if(!tg.closest)return;
  const onBar=!!tg.closest(".tmode");
  if(!onBar&&(S.view!=="today"||!tg.closest("#view")||tg.closest("[data-drag],.row.it,input,textarea,select,button")))return;
  if(!onBar&&S.view!=="today")return;
  const p=e.touches[0];s={x:p.clientX,y:p.clientY}},{passive:true});
 document.addEventListener("touchend",e=>{if(!s)return;const q=s;s=null;const p=e.changedTouches[0];if(!p)return;
  const dx=p.clientX-q.x,dy=p.clientY-q.y;if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5)return;
  const cur=S.view==="today"||S.view==="tasks"?"today":S.calMode==="week"?"week":"month",i=ORD.indexOf(cur)+(dx<0?1:-1);
  if(i<0||i>=ORD.length)return;A.tMode({dataset:{v:ORD[i]}})},{passive:true});
 document.addEventListener("touchcancel",()=>{s=null});
})();
