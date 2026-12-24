/* Bouton retour du téléphone (Android) : revient à l'écran précédent de l'application au lieu de la quitter.
   Ordre : ferme un menu, puis une fenêtre, puis revient à la vue d'avant. Sur la vue de départ, un message
   demande d'appuyer encore une fois ; un second appui dans les 2,5 secondes quitte l'application. */
import { S } from "../core/state.js";
import { toast } from "../ui/toast.js";
import { closeModal } from "../forms/fields.js";
import { render } from "../views/render.js";

if(window.matchMedia&&window.matchMedia("(pointer:coarse)").matches&&window.history&&history.pushState){
 const stack=[],key=()=>JSON.stringify([S.view,S.calMode,S.theme]),depth=()=>(history.state&&history.state.planning)||0;
 let last=null,restoring=false,skipping=false;
 document.addEventListener("planning:rendered",()=>{if(restoring)return;const k=key();if(k===last)return;last=k;stack.push(k);if(stack.length>30)stack.shift()});
 history.replaceState({planning:0},"");
 /* Android ignore les entrées d'historique créées sans geste de la personne : le retour sautait alors hors de la page,
    qui se rechargeait. On les prépare donc juste après un appui : une par chose à fermer, plus une pour le message. */
 const arm=()=>setTimeout(()=>{const need=(document.querySelector(".menu")?1:0)+document.querySelectorAll("#layer .scrim").length+Math.max(0,stack.length-1)+1;
  for(let i=depth()+1;i<=need;i++)history.pushState({planning:i},"")},0);
 ["click","touchend","keydown"].forEach(t=>document.addEventListener(t,e=>{if(e.key!=="Escape")arm()},true));
 window.addEventListener("popstate",()=>{
  if(skipping){skipping=false;return}
  const menu=document.querySelector(".menu");if(menu){menu.remove();return}
  const sc=document.querySelector("#layer .scrim");if(sc){if(!sc.dataset.locked)closeModal();else arm();return}
  if(stack.length>1){stack.pop();const p=JSON.parse(stack[stack.length-1]);restoring=true;S.view=p[0];S.calMode=p[1];S.theme=p[2];try{render()}finally{restoring=false}last=stack[stack.length-1];return}
  toast("Appuyez encore sur retour pour quitter");const d=depth();if(d){skipping=true;history.go(-d)}})}
