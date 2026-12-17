/* Vue Thèmes et sous-thèmes. */
import { I, TODAY, dueLabel, esc, ETI, etype } from "../core/utils.js";
import { S, doneOk, pref } from "../core/state.js";
import { cmpTask, nk, thCmp, thDesc, thKidsV, thRootsV, thPath, thm } from "../core/model.js";
import { FE, FT, ccVars, eventRow, listBox, lk, section, taskRow, typeCls } from "./parts.js";

/* Contenu affiché sur la carte : ce qui reste à faire ou à venir. D'abord les éléments du thème,
   puis chaque sous-thème sous son propre titre. */
const CARD_MAX=6,SUB_MAX=3;
function thItem(x){
 const ev=!!x.date,note=x.kind==="note",id=esc(x.id),d=ev?x.date:x.due,its=x.items||[],m=[];
 if(x.kind==="list")m.push(its.filter(i=>i.d).length+"/"+its.length);
 if(d)m.push('<span'+(!ev&&!note&&d<TODAY()?' class="lt"':"")+'>'+esc(dueLabel(d))+(x.time?" "+esc(x.time):"")+'</span>');
 return'<li class="k-'+typeCls(x)+'" style="'+ccVars(x)+'"><span class="tcl">'+(ev||note?I(ev?ETI[etype(x)]:"note"):'<button type="button" class="chk sm p'+(x.prio||0)+'" data-act="toggleTask" data-id="'+id+'" aria-label="Terminer : '+esc(x.title)+'"></button>')+'</span><button type="button" class="tct" data-act="'+(ev?"openEvent":"openTask")+'" data-drag="'+(ev?"event":"task")+'" data-id="'+id+'"><span>'+esc(x.title)+'</span>'+(m.length?'<span class="tcm">'+m.join(" · ")+'</span>':"")+'</button>'+'</li>'}
function thItems(id,max){
 const tk=FT().filter(x=>x.theme===id&&!x.done),a=tk.filter(x=>x.kind!=="note").sort(cmpTask)
  .concat(FE().filter(x=>x.theme===id&&x.date>=TODAY()).sort((p,q)=>(p.date+(p.time||"")).localeCompare(q.date+(q.time||""))),tk.filter(x=>x.kind==="note").sort((p,q)=>nk(p)-nk(q)));
 const r=a.length-max;
 return a.length?'<ul class="tci">'+a.slice(0,max).map(thItem).join("")+(r>0?'<li class="tcr">+ '+r+(r>1?" autres":" autre")+'</li>':"")+'</ul>':""}
const thAdd=t=>'<button type="button" class="tcadd" aria-haspopup="menu" data-act="thAdd" data-theme="'+esc(t.id)+'" aria-label="Ajouter dans '+esc(t.name)+'" title="Ajouter">'+I("plus")+'</button>';
const thSubs=(id,lv)=>thKidsV(id).map(k=>'<section class="tcs" style="--tc:'+esc(k.color||"#6E7B8B")+';"><div class="tcst"><button type="button" class="tcsh" data-act="themeOpen" data-id="'+esc(k.id)+'" aria-label="Ouvrir le sous-thème '+esc(k.name)+'">'+I("tag")+'<span>'+esc(k.name)+'</span>'+I("r")+'</button>'+thAdd(k)+'</div>'+thSubs(k.id,lv+1)+(thItems(k.id,SUB_MAX)||(thKidsV(k.id).length?"":'<p class="tcv">Rien en cours</p>'))+'</section>').join("");
function thBody(t){const a=thItems(t.id,CARD_MAX),b=thSubs(t.id,0);return a||b?'<div class="tcb">'+b+a+'</div>':""}
function thCard(t){const ids=thDesc(t.id),n=FT().filter(x=>ids[x.theme]&&!x.done&&x.kind!=="note").length+FE().filter(x=>ids[x.theme]&&x.date>=TODAY()).length,tot=FT().filter(x=>ids[x.theme]).length+FE().filter(x=>ids[x.theme]).length,k=thKidsV(t.id).length;
 return'<div class="tcw"><div role="button" tabindex="0" class="card tc" style="--tc:'+esc(t.color||"#6E7B8B")+'" data-act="themeOpen" data-drag="theme" data-tdrop="'+esc(t.id)+'" data-id="'+esc(t.id)+'"><b>'+esc(t.name)+(t.priv?lk():"")+'</b><small>'+(n?n+" à venir ou à faire":"Rien en cours")+" · "+tot+" au total"+(k?" · "+k+(k>1?" sous-thèmes":" sous-thème"):"")+(t.due?" · échéance "+esc(dueLabel(t.due).toLowerCase()):"")+'</small>'+thBody(t)+'</div>'+thAdd(t)+'<button type="button" class="rdel tcdel" data-act="themeDel" data-id="'+esc(t.id)+'" aria-label="Supprimer">'+I("trash")+'</button></div>'}
export function vThemes(){
 const cur=thm(S.theme);if(cur)return vTheme(cur);
 let h='<div class="head"><div><div class="eyebrow">Regrouper par sujet</div><h1 class="h1">Thèmes</h1></div><button class="btn accent" data-act="newTheme" type="button">'+I("plus")+'Nouveau thème</button></div>';
 const ths=thRootsV().filter(t=>!S.f.theme||S.f.theme==="all"||!!thDesc(t.id)[S.f.theme]);
 if(!ths.length)return h+'<div class="card empty" style="padding:30px">Un thème réunit au même endroit tout ce qui concerne un sujet : tâches, listes, notes et événements. Par exemple « Pharmacie », « Travaux » ou « Projet livre ». Vous pourrez ensuite le découper en sous-thèmes (rendez-vous, fournisseurs…). Créez votre premier thème, puis choisissez-le dans le champ « Thème » de n\'importe quel élément.</div>';
 return h+'<div class="tg">'+ths.map(thCard).join("")+'</div>'}
function vTheme(th){
 const ids=thDesc(th.id),tk=FT().filter(x=>ids[x.theme]),ev=FE().filter(x=>ids[x.theme]),kids=thKidsV(th.id);
 const todo=tk.filter(x=>!x.done&&x.kind!=="note").sort(cmpTask),notes=tk.filter(x=>!x.done&&x.kind==="note").sort((a,b)=>nk(a)-nk(b));
 const up=ev.filter(x=>x.date>=TODAY()).sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||"")));
 const par=thm(th.parent);
 let h='<button class="back" type="button" data-act="themeBack" data-tdrop="'+esc(par?par.id:"")+'">'+I("l")+(par?esc(par.name):"Thèmes")+'</button>';
 h+='<div class="head"><div><div class="eyebrow">'+(par?"Sous-thème de "+esc(thPath(par)):"Thème")+(th.priv?" · privé":" · partagé")+(th.due?" · échéance "+esc(dueLabel(th.due).toLowerCase()):"")+'</div><h1 class="h1"><span class="tdot" style="background:'+esc(th.color||"#6E7B8B")+';width:14px;height:14px;vertical-align:3px"></span>'+esc(th.name)+'</h1></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="openTheme" data-id="'+esc(th.id)+'" type="button">Modifier</button><button class="btn" data-act="themeDel" data-id="'+esc(th.id)+'" type="button" style="color:var(--warn)">'+I("trash")+'Supprimer</button><button class="btn" data-act="themeDup" data-id="'+esc(th.id)+'" type="button">'+I("copy")+'Dupliquer</button><button class="btn" data-act="newTheme" data-parent="'+esc(th.id)+'" type="button">'+I("plus")+'Sous-thème</button><button class="btn accent" data-act="newTask" data-theme="'+esc(th.id)+'" type="button">'+I("plus")+'Nouvel élément</button></div></div>';
 if(kids.length)h+=section("Sous-thèmes",kids.length,'<div class="tg" style="margin-top:0">'+kids.map(thCard).join("")+'</div>');
 else h+='<p class="sub" style="margin:-6px 0 14px">Découpez ce thème avec « Sous-thème » (par exemple Rendez-vous, Fournisseurs, À faire).</p>';
 const R=x=>taskRow(x,{hideTheme:th.id});
 if(todo.length)h+=section("À faire",todo.length,listBox(todo.map(R).join("")));
 if(up.length)h+=section("Événements à venir",up.length,listBox(up.map(e=>eventRow(e,th.id)).join("")));
 if(notes.length)h+=section("Notes",notes.length,listBox(notes.map(R).join("")));
 if(pref("showDone")){const d=tk.filter(x=>x.done&&doneOk(x)).sort((a,b)=>(b.doneAt||0)-(a.doneAt||0));if(d.length)h+=section("Terminées",d.length,listBox(d.map(R).join("")))}
 if(!todo.length&&!up.length&&!notes.length)h+='<div class="card empty" style="padding:30px">Rien dans ce thème pour l\'instant. Utilisez « Nouvel élément » pour ajouter une tâche, une note, une liste ou un événement.</div>';
 return h}
