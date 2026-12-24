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
  if(!s.on){if(DR.s&&DR.s.active){s=null;return}if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){s=null;return}if(Math.abs(dx)<14||Math.abs(dx)<Math.abs(dy)*1.5)return;s.on=true;clearTimeout(DR.tm);DR.s=null;s.r.style.transition="none";s.r.dataset.swl=dx>0?(s.r.classList.contains("done")?"Rouvrir":"Terminer"):"Demain"}
  /* La ligne suit le doigt, puis résiste au-delà du seuil ; une petite vibration signale que le geste est pris */
  s.dx=dx;const a=Math.abs(dx),v=Math.sign(dx)*(a<=80?a:Math.min(150,80+(a-80)*.45)),ok=a>=80;
  if(ok&&s.r.dataset.sw!=="1"&&navigator.vibrate)navigator.vibrate(10);
  s.r.style.transform="translateX("+v+"px)";s.r.style.setProperty("--swp",Math.min(1,a/80));s.r.dataset.swl=dx>0?(s.r.classList.contains("done")?"Rouvrir":"Terminer"):"Demain";
  s.r.classList.toggle("sw-r",dx>0);s.r.classList.toggle("sw-l",dx<0);s.r.dataset.sw=ok?"1":""},{passive:true});
 document.addEventListener("touchend",()=>{if(!s)return;const q=s;s=null;if(!q.on)return;markDragEnd();const r=q.r,calme=window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  const reset=()=>{r.style.transform="";r.style.opacity="";r.style.removeProperty("--swp");r.classList.remove("sw-r","sw-l");delete r.dataset.sw;delete r.dataset.swl};
  /* Sous le seuil : la ligne revient avec un léger rebond. Au-delà : elle part du côté choisi, puis l'action s'applique. */
  r.style.transition=calme?"none":"transform .28s cubic-bezier(.2,.9,.3,1.35),opacity .18s";
  if(Math.abs(q.dx)<80){reset();return}
  const fin=()=>{const t=S.tasks.find(x=>x.id===r.dataset.id);reset();if(!t)return;
   if(q.dx>0)A.toggleTask(r);
   else{const was=t.due||"";W(Store.upd("tasks",t.id,{due:addD(TODAY(),1)},t.priv));toastUndo("Reportée à demain",()=>W(Store.upd("tasks",t.id,{due:was},t.priv)))}};
  if(calme){fin();return}
  r.style.transition="transform .17s ease-in,opacity .17s ease-in";r.style.transform="translateX("+(q.dx>0?"":"-")+"105%)";r.style.opacity="0";setTimeout(fin,170)});
 document.addEventListener("touchcancel",()=>{if(s&&s.on){s.r.style.transform="";s.r.style.removeProperty("--swp");s.r.classList.remove("sw-r","sw-l")}s=null});
})();

/* Changement de période ou d'onglet : la page suit le doigt, puis la suivante arrive du côté opposé */
const calme=()=>window.matchMedia("(prefers-reduced-motion:reduce)").matches;
const suivre=(q,e)=>{const p=e.touches[0],dx=p.clientX-q.x,dy=p.clientY-q.y,v=document.querySelector("#view");
 if(!v||calme()||(!q.on&&(Math.abs(dx)<14||Math.abs(dx)<Math.abs(dy)*1.5)))return;q.on=true;v.style.transition="none";v.style.transform="translateX("+dx*.35+"px)"};
const revenir=()=>{const v=document.querySelector("#view");if(!v||!v.style.transform)return;v.style.transition="transform .22s cubic-bezier(.2,.9,.3,1.25)";v.style.transform=""};
const page=(sens,action)=>{const v=document.querySelector("#view");if(!v||!v.animate||calme()){if(v)v.style.transform="";action();return}
 const de=v.style.transform||"translateX(0)";v.style.transition="none";v.style.transform="";
 v.animate({transform:[de,"translateX("+(-sens*70)+"px)"],opacity:[1,0]},{duration:110,easing:"ease-in",fill:"forwards"}).onfinish=a=>{action();a.target.cancel();
  v.animate({transform:["translateX("+sens*70+"px)","translateX(0)"],opacity:[0,1]},{duration:220,easing:"cubic-bezier(.2,.8,.3,1)"})}};

/* Semaine et mois sur téléphone : glisser le doigt à gauche = période suivante, à droite = période précédente */
(function(){let s=null;
 document.addEventListener("touchstart",e=>{s=null;if(e.touches.length!==1||document.querySelector(".scrim")||S.view!=="cal")return;
  if(!e.target.closest||!e.target.closest("#view .wk,#view .cal"))return;
  if(e.target.closest("[data-drag]"))return;
  const p=e.touches[0];s={x:p.clientX,y:p.clientY}},{passive:true});
 document.addEventListener("touchend",e=>{if(!s)return;const q=s;s=null;const p=e.changedTouches[0];if(!p)return;
  const dx=p.clientX-q.x,dy=p.clientY-q.y;
  if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5){revenir();return}
  page(dx<0?1:-1,()=>A.calMove({dataset:{v:dx<0?"1":"-1"}}))},{passive:true});
 document.addEventListener("touchmove",e=>{if(s)suivre(s,e)},{passive:true});
 document.addEventListener("touchcancel",()=>{s=null;revenir()});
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
  const dx=p.clientX-q.x,dy=p.clientY-q.y;if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5){revenir();return}
  const cur=S.view==="today"||S.view==="tasks"?"today":S.calMode==="week"?"week":"month",i=ORD.indexOf(cur)+(dx<0?1:-1);
  if(i<0||i>=ORD.length){revenir();return}page(dx<0?1:-1,()=>A.tMode({dataset:{v:ORD[i]}}))},{passive:true});
 document.addEventListener("touchmove",e=>{if(s)suivre(s,e)},{passive:true});
 document.addEventListener("touchcancel",()=>{s=null;revenir()});
})();
