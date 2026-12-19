/* Affiche les nouveautés à la première ouverture après une mise à jour. */
import { esc } from "../core/utils.js";
import { NOVELTIES, newer } from "../core/novelties.js";
import { modal } from "../forms/fields.js";

const KEY="planning:lastSeen";
const cur=()=>typeof __APP_VERSION__==="string"?__APP_VERSION__:"";
const bloc=(t,l)=>l&&l.length?'<p class="wnt">'+esc(t)+'</p><ul class="wnl">'+l.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>':"";
export function showWhatsNew(tries){
 const v=cur();if(!v)return;let seen="";try{seen=localStorage.getItem(KEY)||""}catch(e){return}
 if(seen===v)return;
 /* première installation : rien à annoncer, on mémorise simplement la version */
 if(!seen){try{localStorage.setItem(KEY,v)}catch(e){}return}
 const list=NOVELTIES.filter(n=>newer(n.v,seen)&&!newer(n.v,v));
 if(!list.length){try{localStorage.setItem(KEY,v)}catch(e){}return}
 if(document.querySelector("#layer .scrim")){if((tries||0)<6)setTimeout(()=>showWhatsNew((tries||0)+1),4000);return}
 modal('<h3 id="mh">Nouveautés</h3><p class="sub" style="margin:-6px 0 0">Voici ce qui a changé depuis votre dernière visite.</p>'+
  list.map(n=>'<div class="vs"><h4>Version '+esc(n.v)+'</h4>'+bloc("Nouveau",n.nouveau||n.items)+bloc("Modifié",n.modifie)+'</div>').join("")+
  '<div class="acts"><button class="btn primary" type="button" data-act="closeModal">J\'ai compris</button></div>');
 try{localStorage.setItem(KEY,v)}catch(e){}}
