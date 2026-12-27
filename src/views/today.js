/* Vue Aujourd'hui. */
import { I, TODAY, addD, cap, dueLabel, esc, etype, fmt, mondayOf, ymd } from "../core/utils.js";
import { holiday } from "../core/holidays.js";
import { S, pref } from "../core/state.js";
import { avs, checked, cmpTask, inHabit, memb, nk, sched } from "../core/model.js";
import { FE, FT, H, dayItems, summaryCard, dnk, dnRecent, eventRow, habitToggle, listBox, rowFor, section, taskRow, lateRow, lateOk, lateBtn } from "./parts.js";

const LATER=[[0,"Tout"],[7,"7 jours"],[30,"1 mois"],[90,"3 mois"]];
const mark=h=>h.replace('<section class="sec">','<section class="sec" data-today="1" data-g="today">');
/* « Plus tard » : un intertitre par jour (7 jours), par semaine (1 mois) ou par mois (3 mois et tout) */
function laterRows(list,n){
 const cle=x=>n===7?x.due:n===30?mondayOf(x.due):x.due.slice(0,7);
 const titre=k=>n===7?cap(fmt(k,{weekday:"long",day:"numeric",month:"long"})):n===30?"Semaine du "+fmt(k,{day:"numeric",month:"long"}):cap(fmt(k+"-01",{month:"long",year:"numeric"}));
 let vu="";
 return list.slice().sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:0).map(x=>{const k=cle(x),sep=k!==vu?'<div class="lsep" data-seg="'+k+'" data-n="'+n+'">'+esc(titre(k))+"</div>":"";vu=k;
  return sep+(x.kind==="event"?eventRow(x,"",true):taskRow(x))}).join("")}
export function vToday(){
 const t=S.tDay||TODAY(),isT=t===TODAY(),me=memb(S.uid);
 const lateAll=FT().filter(x=>!x.done&&x.kind!=="note"&&x.due&&x.due<t).sort(cmpTask),late=lateAll.filter(lateOk);
 const lateDn=FT().filter(x=>dnk(x)&&x.due&&x.due<t).sort(dnRecent),laterDn=FT().filter(x=>dnk(x)&&x.due&&x.due>t).sort(dnRecent),nodateDn=FT().filter(x=>dnk(x)&&!x.due).sort(dnRecent);
 const lateShow=late.concat(lateDn);
 const items=dayItems(t);
 const todo=items.filter(x=>x.kind!=="event"&&x.kind!=="note"&&!x.done).length,left=late.length+todo;
 const evn=items.filter(x=>x.kind==="event").length;
 const dn=FT().filter(x=>x.done&&x.kind!=="note"&&x.doneAt&&ymd(new Date(x.doneAt))===t).length;
 const nodate=FT().filter(x=>!x.done&&!x.due).sort((x,y)=>x.kind==="note"&&y.kind==="note"?nk(x)-nk(y):cmpTask(x,y));
 const later=FT().filter(x=>!x.done&&x.due&&x.due>t).concat(FE().filter(e=>e.date>t).map(e=>Object.assign({},e,{kind:"event",due:e.date}))).sort((x,y)=>x.kind==="note"&&y.kind==="note"&&!x.due&&!y.due?nk(x)-nk(y):cmpTask(x,y));
 {const lim=addD(t,+pref("annivDays")||30),seen={};later.splice(0,later.length,...later.filter(x=>{if(x.kind!=="event"||etype(x)!=="anniv")return true;if(x.date>lim||seen[x.id])return false;seen[x.id]=1;return true}))}
 /* « Plus tard » : période choisie avec le bouton du titre (0 = tout) */
 const laterN=+pref("laterDays")||0,laterOpt=LATER.find(o=>o[0]===laterN)||LATER[0];
 if(laterOpt[0]){const lim=addD(t,laterOpt[0]),dans=x=>x.due<=lim;later.splice(0,later.length,...later.filter(dans));laterDn.splice(0,laterDn.length,...laterDn.filter(dans))}
 const laterBtn='<button class="btn sm" data-act="laterCycle" type="button" title="Changer la période affichée" aria-label="Période affichée : '+laterOpt[1]+'. Toucher pour changer">'+I("cal")+laterOpt[1]+"</button>";
 const pct=(a,b)=>b?Math.round(a/b*100):0;
 let h='<div class="head chead cm"><div><div class="eyebrow">'+(me?"Bonjour "+esc(me.name):"Bienvenue")+'</div><h1 class="h1"><em>'+esc(cap(fmt(t,{weekday:"long"})))+'</em> '+esc(fmt(t,{day:"numeric",month:"long"}))+(holiday(t)?' <span class="hol hold">'+esc(holiday(t))+'</span>':"")+'</h1></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="iconbtn card" data-act="tDayMove" data-v="-1" type="button" aria-label="Jour précédent">'+I("l")+'</button><button class="btn" data-act="tDayToday" type="button">Aujourd\'hui</button><button class="iconbtn card" data-act="tDayMove" data-v="1" type="button" aria-label="Jour suivant">'+I("r")+'</button><button class="btn accent" data-act="newTask" data-d="'+t+'" type="button">'+I("plus")+'Nouvelle tâche</button></div></div>';
 h+=summaryCard(items);
 let cols="",lcol="";
 /* Aujourd'hui : les éléments en retard sont en haut, seul le titre change de style */
 const mergeLate=isT;
 if(!mergeLate)lcol+=section("En retard",late.length,lateShow.length?listBox(lateShow.map(x=>taskRow(x)).join("")):'<div class="card empty">'+(lateAll.length?"Aucun élément de ces types.":"Rien en retard.")+'</div>',lateBtn()).replace('<section class="sec">','<section class="sec" data-g="late">');
 const lateRows=mergeLate?late.map(x=>lateRow(x)):[],dayRows=items.map(rowFor),allRows=lateRows.concat(dayRows);
 cols+=mark(section(isT?"Aujourd'hui":cap(fmt(t,{weekday:"long",day:"numeric",month:"short"})),allRows.length,allRows.length?listBox(allRows.join("")):'<div class="card empty">Rien de prévu '+(isT?"aujourd'hui":"ce jour-là")+'.</div>',(mergeLate?lateBtn():"")+'<button class="btn sm" data-act="newTask" data-d="'+t+'" type="button" >'+I("plus")+(isT?"Ajouter aujourd'hui":"Ajouter à cette date")+'</button>'));
 cols+=section("Plus tard",later.length,(later.length||laterDn.length)?listBox(laterRows(later.concat(laterDn),laterOpt[0])):'<div class="card empty">Rien de prévu plus tard.</div>',laterBtn).replace('<section class="sec">','<section class="sec" data-g="later">');
 const nd=section("Sans date",nodate.length,(nodate.length||nodateDn.length)?listBox(nodate.concat(nodateDn).map(x=>taskRow(x)).join("")):'<div class="card empty">Rien sans date.</div>').replace('<section class="sec">','<section class="sec" data-g="none">');
 h+='<div class="tcols">'+lcol+cols+nd+'</div>';
 return h}
