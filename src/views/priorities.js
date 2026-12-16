/* Vue Priorités (matrice d'Eisenhower). */
import { I, TODAY, addD } from "../core/utils.js";
import { doneOk, pref } from "../core/state.js";
import { cmpTask } from "../core/model.js";
import { T, listBox, section, taskRow } from "./parts.js";

export function eisen(){
 const ud=Number(pref("urgentDays")),im=Number(pref("impMin")),lim=addD(TODAY(),ud);
 const q={1:[],2:[],3:[],4:[]};
 T().filter(x=>!x.done&&x.kind!=="note").sort(cmpTask).forEach(x=>{const imp=(x.prio||0)>=im,urg=!!x.due&&x.due<=lim;q[imp?(urg?1:2):(urg?3:4)].push(x)});
 return q}
export function vPrio(){
 const q=eisen(),ud=Number(pref("urgentDays")),im=String(pref("impMin"));
 const Q=[[1,"À faire maintenant","Urgent et important","var(--warn)"],[2,"À planifier","Important, pas urgent","var(--accent)"],[3,"À déléguer ou expédier","Urgent, pas important","#C99A1E"],[4,"À écarter ou plus tard","Ni urgent, ni important","var(--ink3)"]];
 const card=n=>{const c=Q[n-1];return'<section class="card q" data-q="'+n+'" style="--qc:'+c[3]+'"><header><div><b>'+c[1]+'</b><small>'+c[2]+'</small></div><span class="n">'+q[n].length+'</span></header><div class="qb">'+(q[n].length?q[n].map(x=>taskRow(x)).join(""):'<div class="empty" style="padding:22px 16px">Rien ici.</div>')+'</div></section>'};
 let h='<div class="head"><div><div class="eyebrow">Matrice d\'Eisenhower</div><h1 class="h1">Priorités</h1></div><button class="btn accent" data-act="newTask" type="button">'+I("plus")+'Nouvelle tâche</button></div>';
 h+='<p class="sub" style="margin:-10px 0 18px">Important : priorité '+({"3":"haute","2":"haute ou moyenne","1":"haute, moyenne ou basse"}[im]||"haute ou moyenne")+'. Urgent : échéance '+(ud<=0?"aujourd\'hui ou dépassée":ud===1?"d\'ici demain":"dans les "+ud+" jours")+'. Glissez une tâche d\'une case à l\'autre pour changer sa priorité et son échéance. Réglable dans <button class="pill" data-act="nav" data-v="settings" type="button">Réglages</button></p>';
 h+='<div class="mx"><span></span><span class="ax">Urgent</span><span class="ax">Pas urgent</span><span class="ax axv">Important</span>'+card(1)+card(2)+'<span class="ax axv">Pas important</span>'+card(3)+card(4)+'</div>';
 if(pref("showDone")){const d=T().filter(x=>x.done&&x.kind!=="note"&&doneOk(x)).sort((p,r)=>(r.doneAt||0)-(p.doneAt||0)).slice(0,100);if(d.length)h+=section("Terminées",d.length,listBox(d.map(x=>taskRow(x)).join("")))}
 return h}
