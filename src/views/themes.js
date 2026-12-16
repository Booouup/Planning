/* Vue Thèmes et sous-thèmes. */
import { I, TODAY, dueLabel, esc } from "../core/utils.js";
import { S, doneOk, pref } from "../core/state.js";
import { cmpTask, nk, thCmp, thDesc, thKids, thPath, thm } from "../core/model.js";
import { E, T, eventRow, listBox, lk, section, taskRow } from "./parts.js";

function thCard(t){const ids=thDesc(t.id),n=T().filter(x=>ids[x.theme]&&!x.done&&x.kind!=="note").length+E().filter(x=>ids[x.theme]&&x.date>=TODAY()).length,tot=T().filter(x=>ids[x.theme]).length+E().filter(x=>ids[x.theme]).length,k=thKids(t.id).length;
 return'<div class="tcw"><button type="button" class="card tc" style="--tc:'+esc(t.color||"#6E7B8B")+'" data-act="themeOpen" data-drag="theme" data-tdrop="'+esc(t.id)+'" data-id="'+esc(t.id)+'"><b>'+esc(t.name)+(t.priv?lk():"")+'</b><small>'+(n?n+" à venir ou à faire":"Rien en cours")+" · "+tot+" au total"+(k?" · "+k+(k>1?" sous-thèmes":" sous-thème"):"")+(t.due?" · échéance "+esc(dueLabel(t.due).toLowerCase()):"")+'</small></button><button type="button" class="rdel tcdel" data-act="themeDel" data-id="'+esc(t.id)+'" aria-label="Supprimer">'+I("trash")+'</button></div>'}
export function vThemes(){
 const cur=thm(S.theme);if(cur)return vTheme(cur);
 let h='<div class="head"><div><div class="eyebrow">Regrouper par sujet</div><h1 class="h1">Thèmes</h1></div><button class="btn accent" data-act="newTheme" type="button">'+I("plus")+'Nouveau thème</button></div>';
 const ths=S.themes.filter(t=>!t.parent||!thm(t.parent)).sort(thCmp);
 if(!ths.length)return h+'<div class="card empty" style="padding:30px">Un thème réunit au même endroit tout ce qui concerne un sujet : tâches, listes, notes et événements. Par exemple « Pharmacie », « Travaux » ou « Projet livre ». Vous pourrez ensuite le découper en sous-thèmes (rendez-vous, fournisseurs…). Créez votre premier thème, puis choisissez-le dans le champ « Thème » de n\'importe quel élément.</div>';
 return h+'<div class="tg">'+ths.map(thCard).join("")+'</div>'}
function vTheme(th){
 const ids=thDesc(th.id),tk=T().filter(x=>ids[x.theme]),ev=E().filter(x=>ids[x.theme]),kids=thKids(th.id);
 const todo=tk.filter(x=>!x.done&&x.kind!=="note").sort(cmpTask),notes=tk.filter(x=>!x.done&&x.kind==="note").sort((a,b)=>nk(a)-nk(b));
 const up=ev.filter(x=>x.date>=TODAY()).sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||"")));
 const par=thm(th.parent);
 let h='<button class="back" type="button" data-act="themeBack" data-tdrop="'+esc(par?par.id:"")+'">'+I("l")+(par?esc(par.name):"Thèmes")+'</button>';
 h+='<div class="head"><div><div class="eyebrow">'+(par?"Sous-thème de "+esc(thPath(par)):"Thème")+(th.priv?" · personnel":" · partagé")+'</div><h1 class="h1"><span class="tdot" style="background:'+esc(th.color||"#6E7B8B")+';width:14px;height:14px;vertical-align:3px"></span>'+esc(th.name)+'</h1></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="openTheme" data-id="'+esc(th.id)+'" type="button">Modifier</button><button class="btn" data-act="themeDel" data-id="'+esc(th.id)+'" type="button" style="color:var(--warn)">'+I("trash")+'Supprimer</button><button class="btn" data-act="themeDup" data-id="'+esc(th.id)+'" type="button">'+I("copy")+'Dupliquer</button><button class="btn" data-act="newTheme" data-parent="'+esc(th.id)+'" type="button">'+I("plus")+'Sous-thème</button><button class="btn accent" data-act="newTask" data-theme="'+esc(th.id)+'" type="button">'+I("plus")+'Nouvel élément</button></div></div>';
 {const real=tk.filter(x=>x.kind!=="note"),tot=real.length,dn=real.filter(x=>x.done).length,late=todo.filter(x=>x.due&&x.due<TODAY()).length,nx=todo.filter(x=>x.due&&x.due>=TODAY()).map(x=>x.due).sort()[0],pc=tot?Math.round(dn/tot*100):0,tl=th.due&&th.due<TODAY()&&dn<tot;
  if(tot||th.due)h+='<div class="card prog"><div class="pn"><b>'+dn+'<span>/'+tot+'</span></b>terminées</div><div class="pn"><b>'+todo.length+'</b>à faire</div><div class="pn'+(late?" lt":"")+'"><b>'+late+'</b>en retard</div><div class="pn"><b style="font-size:19px">'+(nx?esc(dueLabel(nx)):"—")+'</b>prochaine échéance</div>'+(th.due?'<div class="pn'+(tl?" lt":"")+'"><b style="font-size:19px">'+esc(dueLabel(th.due))+'</b>échéance du thème</div>':"")+'<div class="bar" style="grid-column:1/-1;margin:0"><i style="width:'+pc+'%"></i></div></div>'}
 if(kids.length)h+=section("Sous-thèmes",kids.length,'<div class="tg" style="margin-top:0">'+kids.map(thCard).join("")+'</div>');
 else h+='<p class="sub" style="margin:-6px 0 14px">Découpez ce thème avec « Sous-thème » (par exemple Rendez-vous, Fournisseurs, À faire).</p>';
 const R=x=>taskRow(x,{hideTheme:th.id});
 if(todo.length)h+=section("À faire",todo.length,listBox(todo.map(R).join("")));
 if(up.length)h+=section("Événements à venir",up.length,listBox(up.map(e=>eventRow(e,th.id)).join("")));
 if(notes.length)h+=section("Notes",notes.length,listBox(notes.map(R).join("")));
 if(pref("showDone")){const d=tk.filter(x=>x.done&&doneOk(x)).sort((a,b)=>(b.doneAt||0)-(a.doneAt||0));if(d.length)h+=section("Terminées",d.length,listBox(d.map(R).join("")))}
 if(!todo.length&&!up.length&&!notes.length)h+='<div class="card empty" style="padding:30px">Rien dans ce thème pour l\'instant. Utilisez « Nouvel élément » pour ajouter une tâche, une note, une liste ou un événement.</div>';
 return h}
