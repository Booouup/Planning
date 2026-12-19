/* Affiche les nouveautés à la première ouverture après une mise à jour, et à la demande depuis les Réglages. */
import { esc } from "../core/utils.js";
import { NOVELTIES, newer } from "../core/novelties.js";
import { modal } from "../forms/fields.js";

/* Dernière version dont les nouveautés ont été présentées. L'ancienne clé « planning:lastSeen » (0.3.11)
   était écrite sans rien afficher : on ne s'y fie pas. */
const KEY="planning:news";
const cur=()=>typeof __APP_VERSION__==="string"?__APP_VERSION__:"";
const memo=v=>{try{localStorage.setItem(KEY,v)}catch(e){}};
const bloc=(t,l)=>l&&l.length?'<p class="wnt">'+esc(t)+'</p><ul class="wnl">'+l.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>':"";
const upTo=v=>NOVELTIES.filter(n=>!newer(n.v,v));
const open=(list,sub,btn)=>modal('<h3 id="mh">Nouveautés</h3><p class="sub" style="margin:-6px 0 0">'+sub+'</p>'+
  list.map(n=>'<div class="vs"><h4>Version '+esc(n.v)+'</h4>'+bloc("Nouveau",n.nouveau||n.items)+bloc("Modifié",n.modifie)+'</div>').join("")+
  '<div class="acts"><button class="btn primary" type="button" data-act="closeModal">'+btn+'</button></div>');

/* À appeler au tout début, avant que l'application n'enregistre quoi que ce soit :
   si l'appareil n'a aucune trace de Planning, c'est une première installation, sans rien à annoncer. */
export function initWhatsNew(){
 try{if(!Object.keys(localStorage).some(k=>/^(foyer|planning):/.test(k)))memo(cur())}catch(e){}}

export function showWhatsNew(tries){
 const v=cur();if(!v)return;let seen="";try{seen=localStorage.getItem(KEY)||""}catch(e){return}
 if(seen===v)return;
 const list=upTo(v).filter(n=>!seen||newer(n.v,seen));
 if(!list.length){memo(v);return}
 if(document.querySelector("#layer .scrim")){if((tries||0)<6)setTimeout(()=>showWhatsNew((tries||0)+1),4000);return}
 open(list,"Voici ce qui a changé depuis votre dernière visite.","J'ai compris");
 memo(v)}

export function allWhatsNew(){open(upTo(cur()),"Les changements des dernières versions.","Fermer")}
