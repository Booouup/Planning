/* Vue Aujourd'hui. */
import { I, TODAY, addD, cap, dueLabel, esc, fmt, ymd } from "../core/utils.js";
import { S, pref } from "../core/state.js";
import { avs, byTime, checked, cmpTask, inHabit, memb, sched } from "../core/model.js";
import { E, H, T, dayItems, habitToggle, listBox, lk, rowFor, section, taskRow } from "./parts.js";

export function vToday(){
 const t=TODAY(),me=memb(S.uid);
 const late=T().filter(x=>!x.done&&x.kind!=="note"&&x.due&&x.due<t).sort(cmpTask);
 const items=dayItems(t);
 const todo=items.filter(x=>x.kind!=="event"&&x.kind!=="note"&&!x.done).length,left=late.length+todo;
 const evn=items.filter(x=>x.kind==="event").length;
 const hs=H().filter(h=>inHabit(h,S.uid)&&sched(h,t));
 const hd=hs.filter(h=>checked(h.id,t,S.uid)).length;
 const dn=T().filter(x=>x.done&&x.kind!=="note"&&x.doneAt&&ymd(new Date(x.doneAt))===t).length;
 const soon=E().filter(e=>e.date>t&&e.date<=addD(t,7)).sort((a,b)=>a.date.localeCompare(b.date)||byTime(a,b));
 const pct=(a,b)=>b?Math.round(a/b*100):0;
 let h='<div class="head"><div><div class="eyebrow">'+(me?"Bonjour "+esc(me.name):"Bienvenue")+'</div><h1 class="h1"><em>'+esc(cap(fmt(t,{weekday:"long"})))+'</em> '+esc(fmt(t,{day:"numeric",month:"long"}))+'</h1></div><button class="btn accent" data-act="newTask" type="button">'+I("plus")+'Nouvelle tâche</button></div>';
 h+='<div class="grid g3"><div class="card stat"><b>'+left+'</b><span>tâche'+(left>1?"s":"")+' à faire</span><div class="bar"><i style="width:'+pct(dn,dn+left)+'%"></i></div></div><div class="card stat"><b>'+evn+'</b><span>événement'+(evn>1?"s":"")+' aujourd\'hui</span><div class="bar"><i style="width:'+(evn?100:0)+'%;background:var(--k-event)"></i></div></div><div class="card stat"><b>'+hd+'<span style="font-size:20px;color:var(--ink3)">/'+hs.length+'</span></b><span>habitudes faites</span><div class="bar"><i style="width:'+pct(hd,hs.length)+'%"></i></div></div></div>';
 if(late.length)h+=section("En retard",late.length,listBox(late.map(x=>taskRow(x)).join("")));
 h+=section("Aujourd'hui",items.length,items.length?listBox(items.map(rowFor).join("")):'<div class="card empty">Rien de prévu aujourd\'hui.</div>','<button class="btn sm" data-act="newTask" data-d="'+t+'" type="button">'+I("plus")+'Ajouter</button>');
 const fin=pref("showDone")?T().filter(x=>x.done&&x.kind!=="note"&&x.due!==t&&x.doneAt&&ymd(new Date(x.doneAt))===t):[];
 if(fin.length)h+=section("Terminées aujourd'hui",fin.length,listBox(fin.map(x=>taskRow(x)).join("")));
 if(hs.length)h+=section("Habitudes",hd+" / "+hs.length,listBox(hs.map(x=>habitToggle(x,t)).join("")));
 if(soon.length)h+=section("Cette semaine",soon.length,listBox(soon.slice(0,6).map(e=>'<div class="row it k-event" role="button" tabindex="0" data-act="openEvent" data-drag="event" data-id="'+esc(e.id)+'"><span class="time" style="width:78px">'+esc(dueLabel(e.date))+'</span><span class="bar2"></span><span class="sp22"></span><div class="t"><b>'+esc(e.title)+'</b><small>'+esc(e.time||"Toute la journée")+'</small></div>'+(e.priv?lk():avs(e.who,24))+'</div>').join("")));
 return h}
