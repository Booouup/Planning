/* Bouton retour du téléphone (Android) : revient à l'écran précédent de l'application au lieu de la quitter.
   Ordre : ferme un menu, puis une fenêtre, puis revient à la vue d'avant. Sur la vue de départ, un message
   demande d'appuyer encore une fois ; un second appui dans les 2,5 secondes quitte l'application. */
import { S } from "../core/state.js";
import { toast } from "../ui/toast.js";
import { closeModal } from "../forms/fields.js";
import { render } from "../views/render.js";

if(window.matchMedia&&window.matchMedia("(pointer:coarse)").matches&&window.history&&history.pushState){
 const stack=[],key=()=>JSON.stringify([S.view,S.calMode,S.theme]),guard=()=>history.pushState({planning:1},"");
 let last=null,restoring=false;
 document.addEventListener("planning:rendered",()=>{if(restoring)return;const k=key();if(k===last)return;last=k;stack.push(k);if(stack.length>30)stack.shift()});
 history.replaceState({planning:0},"");guard();
 window.addEventListener("popstate",()=>{
  const menu=document.querySelector(".menu");if(menu){menu.remove();guard();return}
  const sc=document.querySelector("#layer .scrim");if(sc){if(!sc.dataset.locked)closeModal();guard();return}
  if(stack.length>1){stack.pop();const p=JSON.parse(stack[stack.length-1]);restoring=true;S.view=p[0];S.calMode=p[1];S.theme=p[2];try{render()}finally{restoring=false}last=stack[stack.length-1];guard();return}
  toast("Appuyez encore sur retour pour quitter");setTimeout(guard,2500)})}
