/* Vue Priorités (matrice d'Eisenhower). */
import { TODAY } from "../core/utils.js";
import { I } from "../core/utils.js";
import { doneOk, pref } from "../core/state.js";
import { cmpTask, PRIO_NAMES } from "../core/model.js";
import { FE, FT, dnk, dnRecent, eventRow, lateRow } from "./parts.js";

/* Rendez-vous, sorties et anniversaires à venir : une seule bulle par élément (sa prochaine date) */
const upcoming=()=>{const t=TODAY(),seen={};return FE().filter(e=>e.date>=t).sort((a,b)=>a.date.localeCompare(b.date)).filter(e=>!seen[e.id]&&(seen[e.id]=1))};
const dated=x=>x.kind==="event"?Object.assign({},x,{due:x.date}):x;
/* Tâches rangées par priorité choisie : 1 haute, 2 moyenne, 3 basse, 4 aucune (la date d'échéance n'intervient pas) */
export function eisen(){
 const q={1:[],2:[],3:[],4:[]};
 FT().filter(x=>!x.done).concat(upcoming()).sort((a,b)=>cmpTask(dated(a),dated(b))).forEach(x=>{q[[4,3,2,1][x.prio||0]||4].push(x)});
 return q}
export function vPrio(){
 const q=eisen(),dn={1:[],2:[],3:[],4:[]};
 FT().filter(dnk).sort(dnRecent).forEach(x=>{dn[[4,3,2,1][x.prio||0]||4].push(x)});
 const Q=[[1,PRIO_NAMES[3],"À faire en premier","#C62828"],[2,PRIO_NAMES[2],"À faire vite, ou à confier","#F08A24"],[3,PRIO_NAMES[1],"À planifier","#2F7FC1"],[4,PRIO_NAMES[0],"Quand il y a du temps","#8A93A0"]];
 const card=n=>{const c=Q[n-1];return'<section class="card q" data-q="'+n+'" style="--qc:'+c[3]+'"><header><div><b>'+c[1]+'</b><small>'+c[2]+'</small></div><button class="btn sm" data-act="newTask" data-prio="'+[3,2,1,0][n-1]+'" type="button" style="margin-left:auto" aria-label="Ajouter un élément : '+c[1].toLowerCase()+'">'+I("plus")+'Ajouter à cette priorité</button><span class="n">'+q[n].length+'</span></header><div class="qb">'+((q[n].length||dn[n].length)?q[n].concat(dn[n]).map(x=>x.kind==="event"?eventRow(x,undefined,true):lateRow(x)).join(""):'<div class="empty" style="padding:22px 16px">Rien ici.</div>')+'</div></section>'};
 let h='<div class="head"><div><div class="eyebrow">Par priorité</div><h1 class="h1">Priorités</h1></div><button class="btn accent" data-act="newTask" type="button">'+I("plus")+'Nouvelle tâche</button></div>';
 h+='<p class="sub" style="margin:-10px 0 18px">Glissez une tâche d\'une case à l\'autre pour changer sa priorité.</p>';
 h+='<div class="mx simple">'+card(1)+card(2)+card(3)+card(4)+'</div>';
 return h}
