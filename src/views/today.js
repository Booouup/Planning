/* Vue Aujourd'hui. */
import { I, TODAY, addD, cap, dueLabel, esc, etype, fmt, ymd } from "../core/utils.js";
import { holiday } from "../core/holidays.js";
import { S, pref } from "../core/state.js";
import { avs, checked, cmpTask, inHabit, memb, nk, sched } from "../core/model.js";
import { FE, FT, H, dayItems, eventRow, habitToggle, listBox, rowFor, section, taskRow, lateOk, lateBtn } from "./parts.js";

const mark=h=>h.replace('<section class="sec">','<section class="sec" data-today="1" data-g="today">');
export function vToday(){
 const t=TODAY(),me=memb(S.uid);
 const lateAll=FT().filter(x=>!x.done&&x.kind!=="note"&&x.due&&x.due<t).sort(cmpTask),late=lateAll.filter(lateOk);
 const items=dayItems(t);
 const todo=items.filter(x=>x.kind!=="event"&&x.kind!=="note"&&!x.done).length,left=late.length+todo;
 const evn=items.filter(x=>x.kind==="event").length;
 const dn=FT().filter(x=>x.done&&x.kind!=="note"&&x.doneAt&&ymd(new Date(x.doneAt))===t).length;
 const nodate=FT().filter(x=>!x.done&&!x.due).sort((x,y)=>x.kind==="note"&&y.kind==="note"?nk(x)-nk(y):cmpTask(x,y));
 const later=FT().filter(x=>!x.done&&x.due&&x.due>t).concat(FE().filter(e=>e.date>t).map(e=>Object.assign({},e,{kind:"event",due:e.date}))).sort((x,y)=>x.kind==="note"&&y.kind==="note"&&!x.due&&!y.due?nk(x)-nk(y):cmpTask(x,y));
 {const lim=addD(t,+pref("annivDays")||30),seen={};later.splice(0,later.length,...later.filter(x=>{if(x.kind!=="event"||etype(x)!=="anniv")return true;if(x.date>lim||seen[x.id])return false;seen[x.id]=1;return true}))}
 const pct=(a,b)=>b?Math.round(a/b*100):0;
 let h='<div class="head"><div><div class="eyebrow">'+(me?"Bonjour "+esc(me.name):"Bienvenue")+'</div><h1 class="h1"><em>'+esc(cap(fmt(t,{weekday:"long"})))+'</em> '+esc(fmt(t,{day:"numeric",month:"long"}))+(holiday(t)?' <span class="hol hold">'+esc(holiday(t))+'</span>':"")+'</h1></div><button class="btn accent" data-act="newTask" type="button">'+I("plus")+'Nouvelle tâche</button></div>';
 h+='<div class="grid g3" style="grid-template-columns:repeat(2,1fr)"><div class="card stat"><b>'+left+'</b><span>tâche'+(left>1?"s":"")+' à faire</span><div class="bar"><i style="width:'+pct(dn,dn+left)+'%"></i></div></div><div class="card stat"><b>'+evn+'</b><span>événement'+(evn>1?"s":"")+' aujourd\'hui</span><div class="bar"><i style="width:'+(evn?100:0)+'%;background:var(--k-event)"></i></div></div></div>';
 let cols="",lcol="";
 lcol+=section("En retard",late.length,late.length?listBox(late.map(x=>taskRow(x)).join("")):'<div class="card empty">'+(lateAll.length?"Aucun élément de ces types.":"Rien en retard.")+'</div>',lateBtn()).replace('<section class="sec">','<section class="sec" data-g="late">');
 cols+=mark(section("Aujourd'hui",items.length,items.length?listBox(items.map(rowFor).join("")):'<div class="card empty">Rien de prévu aujourd\'hui.</div>'));
 const fin=pref("showDone")?FT().filter(x=>x.done&&x.kind!=="note"&&x.due!==t&&x.doneAt&&ymd(new Date(x.doneAt))===t):[];
 cols+=section("Plus tard",later.length,later.length?listBox(later.map(x=>x.kind==="event"?eventRow(x,"",true):taskRow(x)).join("")):'<div class="card empty">Rien de prévu plus tard.</div>').replace('<section class="sec">','<section class="sec" data-g="later">');
 const nd=section("Sans date",nodate.length,nodate.length?listBox(nodate.map(x=>taskRow(x)).join("")):'<div class="card empty">Rien sans date.</div>').replace('<section class="sec">','<section class="sec" data-g="none">');
 h+='<div class="tcols">'+lcol+cols+nd+'</div>';
 if(fin.length)h+=section("Terminées aujourd'hui",fin.length,listBox(fin.map(x=>taskRow(x)).join("")));
 return h}
