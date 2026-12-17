/* Vue Tâches et notes. */
import { I, TODAY, esc } from "../core/utils.js";
import { S, doneOk, pref } from "../core/state.js";
import { av, cmpTask, nk, whoOf } from "../core/model.js";
import { E, T, okT, eventRow, listBox, section, taskRow, lateOk, lateBtn } from "./parts.js";

export function vTasks(){
 const f=S.f,t=TODAY();
 const a0=T().filter(okT).filter(x=>(f.list==="all"||x.list===f.list)&&(f.who==="all"||!whoOf(x).length||whoOf(x).indexOf(f.who)>=0));const a=a0;
 const evs=E().filter(okT).filter(e=>e.date>=t&&(f.list==="all"||e.list===f.list)&&(f.who==="all"||!whoOf(e).length||whoOf(e).indexOf(f.who)>=0)).map(e=>Object.assign({},e,{kind:"event",due:e.date}));
 const cmpAll=(x,y)=>x.kind==="note"&&y.kind==="note"&&!x.due&&!y.due?nk(x)-nk(y):cmpTask(x,y);
 const open=a.filter(x=>!x.done).concat(evs).sort(cmpAll),done=a.filter(x=>x.done&&doneOk(x)).sort((p,q)=>(q.doneAt||0)-(p.doneAt||0)).slice(0,200);
 const lateAny=open.some(x=>x.due&&x.due<t),g={late:open.filter(x=>x.due&&x.due<t&&lateOk(x)),today:open.filter(x=>x.due===t),next:open.filter(x=>x.due&&x.due>t),none:open.filter(x=>!x.due)};
 let h='<div class="head"><div><div class="eyebrow">Toute la famille</div><h1 class="h1">Tâches et notes</h1><p class="sub">Glissez une tâche pour la réordonner ou changer son jour (sur téléphone : appui long ; glissez à droite pour terminer, à gauche pour reporter à demain).</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn accent" data-act="newTask" type="button">'+I("plus")+'Nouvelle tâche</button></div></div>';
 if(!S.lists.length)h+='<div class="card empty" style="margin-bottom:14px">Organisez vos tâches par étiquette. <button class="btn sm" data-act="seedLists" type="button" style="margin-left:6px">Créer Courses, Maison, École, Privé</button></div>';
 const names={late:"En retard",today:"Aujourd'hui",next:"À venir",none:"Sans date"};
 let any=false,cols="",lcol="",ncol="";
 ["late","today","next","none"].forEach(k=>{if(g[k].length||(k==="late"&&lateAny)){any=true;let sc=section(names[k],g[k].length,g[k].length?listBox(g[k].map(x=>(x.kind==="event"?eventRow(x,"",k!=="today"):taskRow(x,{hideDue:k==="today"}))).join("")):'<div class="card empty">Aucun élément de ces types.</div>',k==="late"?lateBtn():"");if(k==="today")sc=sc.replace('<section class="sec">','<section class="sec" data-today="1">');if(k==="late"||k==="none")sc=sc.replace('<section class="sec">','<section class="sec" data-g="'+k+'">');if(k==="late")lcol=sc;else if(k==="none")ncol=sc;else cols+=sc}});
 if(lcol||ncol||cols)h+='<div class="tcols">'+((lcol||ncol)?'<div class="tcol">'+lcol+ncol+'</div>':"")+cols+'</div>';
 if(!any)h+='<div class="tcols"><div class="card empty" style="grid-column:1/-1">Rien ici pour le moment. Tapez une tâche dans la barre du haut, ou commencez par « note : » ou « liste : ».</div></div>';

 if(pref("showDone")&&done.length)h+=section("Terminées",done.length,listBox(done.map(x=>taskRow(x)).join("")));
 return h}
