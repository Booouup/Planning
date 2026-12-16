/* Vue Tâches et notes. */
import { I, TODAY, esc } from "../core/utils.js";
import { S, doneOk, pref } from "../core/state.js";
import { av, cmpTask, nk } from "../core/model.js";
import { T, listBox, section, taskRow } from "./parts.js";

export function vTasks(){
 const f=S.f,t=TODAY();
 const a0=T().filter(x=>(f.list==="all"||x.list===f.list)&&(f.who==="all"||x.who===f.who));const notes=a0.filter(x=>x.kind==="note").sort((u,v)=>nk(u)-nk(v));const a=a0.filter(x=>x.kind!=="note");
 const open=a.filter(x=>!x.done).sort(cmpTask),done=a.filter(x=>x.done&&doneOk(x)).sort((p,q)=>(q.doneAt||0)-(p.doneAt||0)).slice(0,200);
 const g={late:open.filter(x=>x.due&&x.due<t),today:open.filter(x=>x.due===t),next:open.filter(x=>x.due&&x.due>t),none:open.filter(x=>!x.due)};
 let h='<div class="head"><div><div class="eyebrow">Toute la famille</div><h1 class="h1">Tâches et notes</h1><p class="sub">Glissez une tâche pour la réordonner ou changer son jour (sur téléphone : appui long ; glissez à droite pour terminer, à gauche pour reporter à demain).</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="shop" type="button">'+I("listi")+'Liste de courses</button><button class="btn accent" data-act="newTask" type="button">'+I("plus")+'Nouvelle tâche</button></div></div>';
 h+='<div class="tabs" role="group" aria-label="Étiquettes"><button class="chip" aria-pressed="'+(f.list==="all")+'" data-act="fList" data-v="all" type="button">Toutes</button>'+S.lists.map(l=>f.list===l.id?'<button class="chip" aria-pressed="true" aria-haspopup="menu" data-act="listMenu" data-id="'+esc(l.id)+'" type="button">'+esc(l.name)+I("chev").replace('class="ic"','class="ic" style="width:14px;height:14px"')+'</button>':'<button class="chip" aria-pressed="false" data-act="fList" data-v="'+esc(l.id)+'" type="button">'+esc(l.name)+'</button>').join("")+'<button class="chip" data-act="newList" type="button">'+I("plus")+'Étiquette</button>'+'</div>';
 h+='<div class="tabs toolbar" role="group" aria-label="Personnes"><div class="tabs" style="margin:0"><button class="chip" aria-pressed="'+(f.who==="all")+'" data-act="fWho" data-v="all" type="button">Tout le monde</button>'+S.members.map(m=>'<button class="chip" aria-pressed="'+(f.who===m.id)+'" data-act="fWho" data-v="'+esc(m.id)+'" type="button">'+av(m.id,18)+esc(m.name)+'</button>').join("")+'</div><button class="chip" aria-pressed="'+!!pref("showDone")+'" data-act="fDone" type="button">Terminées</button></div>';
 if(!S.lists.length)h+='<div class="card empty" style="margin-bottom:14px">Organisez vos tâches par étiquette. <button class="btn sm" data-act="seedLists" type="button" style="margin-left:6px">Créer Courses, Maison, École, Perso</button></div>';
 const names={late:"En retard",today:"Aujourd'hui",next:"À venir",none:"Sans date"};
 let any=false;
 ["late","today","next","none"].forEach(k=>{if(g[k].length){any=true;h+=section(names[k],g[k].length,listBox(g[k].map(x=>taskRow(x,{hideDue:k==="today"})).join("")))}});
 if(!any&&!notes.length)h+='<div class="card empty">Rien ici pour le moment. Tapez une tâche dans la barre du haut, ou commencez par « note : » ou « liste : ».</div>';
 if(notes.length)h+=section("Notes",notes.length,listBox(notes.map(x=>taskRow(x)).join("")));
 if(pref("showDone")&&done.length)h+=section("Terminées",done.length,listBox(done.map(x=>taskRow(x)).join("")));
 return h}
