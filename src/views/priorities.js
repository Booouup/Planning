/* Vue Priorités (matrice d'Eisenhower). */
import { I } from "../core/utils.js";
import { doneOk, pref } from "../core/state.js";
import { cmpTask } from "../core/model.js";
import { FT, listBox, section, taskRow } from "./parts.js";

/* Tâches rangées par priorité choisie : 1 haute, 2 moyenne, 3 basse, 4 aucune (la date d'échéance n'intervient pas) */
export function eisen(){
 const q={1:[],2:[],3:[],4:[]};
 FT().filter(x=>!x.done&&x.kind!=="note").sort(cmpTask).forEach(x=>{q[[4,3,2,1][x.prio||0]||4].push(x)});
 return q}
export function vPrio(){
 const q=eisen();
 const Q=[[1,"Haute","Priorité haute","#D64545"],[2,"Moyenne","Priorité moyenne","#F08A24"],[3,"Basse","Priorité basse","#F2D673"],[4,"Aucune","Sans priorité","#8A93A0"]];
 const card=n=>{const c=Q[n-1];return'<section class="card q" data-q="'+n+'" style="--qc:'+c[3]+'"><header><div><b>'+c[1]+'</b><small>'+c[2]+'</small></div><span class="n">'+q[n].length+'</span></header><div class="qb">'+(q[n].length?q[n].map(x=>taskRow(x)).join(""):'<div class="empty" style="padding:22px 16px">Rien ici.</div>')+'</div></section>'};
 let h='<div class="head"><div><div class="eyebrow">Par priorité</div><h1 class="h1">Priorités</h1></div><button class="btn accent" data-act="newTask" type="button">'+I("plus")+'Nouvelle tâche</button></div>';
 h+='<p class="sub" style="margin:-10px 0 18px">Glissez une tâche d\'une case à l\'autre pour changer sa priorité.</p>';
 h+='<div class="mx simple">'+card(1)+card(2)+card(3)+card(4)+'</div>';
 if(pref("showDone")){const d=FT().filter(x=>x.done&&x.kind!=="note"&&doneOk(x)).sort((p,r)=>(r.doneAt||0)-(p.doneAt||0)).slice(0,100);if(d.length)h+=section("Terminées",d.length,listBox(d.map(x=>taskRow(x)).join("")))}
 return h}
