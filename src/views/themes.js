/* Vue Thèmes et sous-thèmes. */
import { I, TODAY, thIcon, dueLabel, esc, ETI, etype } from "../core/utils.js";
import { S, doneOk, pref, thStyle } from "../core/state.js";
import { cmpTask, nk, thCmp, thDesc, thKidsV, thRootsV, thPath, thm } from "../core/model.js";
import { FE, FT, ccVars, fl, dnk, dnRecent, eventRow, listBox, lk, section, lateRow, typeCls } from "./parts.js";

/* Contenu affiché sur la carte : ce qui reste à faire ou à venir. D'abord les éléments du thème,
   puis chaque sous-thème sous son propre titre. */
const CARD_MAX=6,SUB_MAX=3;
function thItems(id,max){
 const tk=FT().filter(x=>x.theme===id&&!x.done);let a=tk.filter(x=>x.kind!=="note").sort(cmpTask)
  .concat(FE().filter(x=>x.theme===id&&x.date>=TODAY()).sort((p,q)=>(p.date+(p.time||"")).localeCompare(q.date+(q.time||""))),tk.filter(x=>x.kind==="note").sort((p,q)=>nk(p)-nk(q)));
 const dnl=FT().filter(x=>x.theme===id&&dnk(x)).sort(dnRecent);
 a=a.concat(dnl);
 const r=a.length-max;
 if(a.length)return'<div class="tcfull">'+a.slice(0,max).map(x=>x.kind==="event"?eventRow(x,id,true):lateRow(x,{hideTheme:id})).join("")+(r>0?'<p class="tcr2">+ '+r+(r>1?" autres":" autre")+'</p>':"")+'</div>';
 return''}
const thAdd=t=>'<button type="button" class="tcadd" aria-haspopup="menu" data-act="thAdd" data-theme="'+esc(t.id)+'" aria-label="Ajouter dans '+esc(t.name)+'" title="Ajouter dans ce thème">'+I("plus")+'<span class="tcal">'+(t.parent?"Ajouter à ce sous-thème":"Ajouter à ce thème")+'</span></button>';
const thNb=id=>{const ids=thDesc(id);return FT().filter(x=>ids[x.theme]&&!x.done).length+FE().filter(x=>ids[x.theme]&&x.date>=TODAY()).length};
const thMode=()=>{const m=pref("thCard");return m==="a"||m==="c"?m:"b"};
/* Sous-thèmes d'une carte. Réglage : b = tout affiché (par défaut), a = une ligne par sous-thème, c = sous-thèmes repliés au départ. Dans b et c, chaque sous-thème se plie et se déplie. */
const thSubs=(id,lv)=>thKidsV(id).map(k=>{const m=lv===0?thMode():"b",col=esc(k.color||"#6E7B8B");
 if(m==="a")return'<button type="button" class="tcsum" style="--tc:'+col+'" data-act="themeOpen" data-id="'+esc(k.id)+'" aria-label="Ouvrir le sous-thème '+esc(k.name)+'">'+thIcon(lv+1)+'<span>'+esc(k.name)+'</span><b class="tcn">'+thNb(k.id)+'</b>'+I("r")+'</button>';
 const open=S.thOpen&&S.thOpen[k.id]!==undefined?!!S.thOpen[k.id]:(m!=="c"&&thStyle()!=="plain"&&thStyle()!=="bare");
 const head='<button type="button" class="tcsh" data-act="thFold" data-id="'+esc(k.id)+'" aria-expanded="'+open+'" aria-label="'+(open?"Replier":"Déplier")+' le sous-thème '+esc(k.name)+'"><span class="tcchev'+(open?" o":"")+'">'+I("chev")+'</span>'+thIcon(lv+1)+'<span>'+esc(k.name)+'</span>'+(open?"":'<b class="tcn">'+thNb(k.id)+'</b>')+'</button><button type="button" class="tcgo" data-act="themeOpen" data-id="'+esc(k.id)+'" aria-label="Ouvrir le sous-thème '+esc(k.name)+'" title="Ouvrir">'+I("r")+'</button>';
 return'<section class="tcs" data-act="thFold" data-id="'+esc(k.id)+'" style="--tc:'+col+';"><div class="tcst">'+head+thAdd(k)+'</div>'+(open?thSubs(k.id,lv+1)+(thItems(k.id,SUB_MAX)||(thKidsV(k.id).length?"":'<p class="tcv">Rien en cours</p>')):"")+'</section>'}).join("");
/* Carte d'un thème : ses propres éléments d'abord (sous « Dans … »), puis ses sous-thèmes (sous « Sous-thèmes »). */
function thBody(t){const a=thItems(t.id,CARD_MAX),b=thSubs(t.id,0);if(!a&&!b)return"";
 return'<div class="tcb">'+(a&&b?'<p class="tclab">Dans '+esc(t.name)+'</p>'+a+'<p class="tclab tcsep">Sous-thèmes</p>'+b:a+b)+'</div>'}
function thCard(t){const ids=thDesc(t.id),n=FT().filter(x=>ids[x.theme]&&!x.done&&x.kind!=="note").length+FE().filter(x=>ids[x.theme]&&x.date>=TODAY()).length,tot=FT().filter(x=>ids[x.theme]).length+FE().filter(x=>ids[x.theme]).length,k=thKidsV(t.id).length;
 return'<div class="tcw"><div role="button" tabindex="0" class="card tc" style="--tc:'+esc(t.color||"#6E7B8B")+'" data-act="themeOpen" data-drag="theme" data-tdrop="'+esc(t.id)+'" data-id="'+esc(t.id)+'"><div class="tchd"><b>'+esc(t.name)+(t.priv?lk():"")+'</b><small>'+(n?n+" à venir ou à faire":"Rien en cours")+" · "+tot+" au total"+(k?" · "+k+(k>1?" sous-thèmes":" sous-thème"):"")+(t.due?" · échéance "+esc(dueLabel(t.due).toLowerCase()):"")+'</small></div>'+thBody(t)+'</div>'+thAdd(t)+'<button type="button" class="rdel tcdel" data-act="themeDel" data-id="'+esc(t.id)+'" aria-label="Supprimer">'+I("trash")+'</button></div>'}
export function vThemes(){
 const cur=thm(S.theme);if(cur)return vTheme(cur);
 let h='<div class="head"><div><div class="eyebrow">Regrouper par sujet</div><h1 class="h1">Thèmes</h1></div><button class="btn accent" data-act="newTheme" type="button">'+I("plus")+'Nouveau thème</button></div>';
 const ths=thRootsV().filter(t=>{const a=fl("theme");return !a.length||a.some(x=>!!thDesc(t.id)[x])});
 if(!ths.length)return h+'<div class="card empty" style="padding:30px">Un thème réunit au même endroit tout ce qui concerne un sujet : tâches, listes, notes et événements. Par exemple « Pharmacie », « Travaux » ou « Projet livre ». Vous pourrez ensuite le découper en sous-thèmes (rendez-vous, fournisseurs…). Créez votre premier thème, puis choisissez-le dans le champ « Thème » de n\'importe quel élément.</div>';
 return h+'<div class="tg">'+ths.map(thCard).join("")+'</div>'}
function vTheme(th){
 const tk=FT().filter(x=>x.theme===th.id),ev=FE().filter(x=>x.theme===th.id),kids=thKidsV(th.id);
 const todo=tk.filter(x=>!x.done&&x.kind!=="note").sort(cmpTask),notes=tk.filter(x=>!x.done&&x.kind==="note").sort((a,b)=>nk(a)-nk(b));
 const up=ev.filter(x=>x.date>=TODAY()).sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||"")));
 const par=thm(th.parent);
 let h='<button class="back" type="button" data-act="themeBack" data-tdrop="'+esc(par?par.id:"")+'">'+I("l")+(par?esc(par.name):"Thèmes")+'</button>';
 h+='<div class="head"><div><div class="eyebrow">'+(par?"Sous-thème de "+esc(thPath(par)):"Thème")+(th.priv?" · privé":" · partagé")+(th.due?" · échéance "+esc(dueLabel(th.due).toLowerCase()):"")+'</div><h1 class="h1"><span class="tdot" style="background:'+esc(th.color||"#6E7B8B")+';width:14px;height:14px;vertical-align:3px"></span>'+esc(th.name)+'</h1></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="openTheme" data-id="'+esc(th.id)+'" type="button">Modifier</button><button class="btn" data-act="themeDel" data-id="'+esc(th.id)+'" type="button" style="color:var(--warn)">'+I("trash")+'Supprimer</button><button class="btn" data-act="themeDup" data-id="'+esc(th.id)+'" type="button">'+I("copy")+'Dupliquer</button><button class="btn" data-act="newTheme" data-parent="'+esc(th.id)+'" type="button">'+I("plus")+'Sous-thème</button><button class="btn accent" data-act="newTask" data-theme="'+esc(th.id)+'" type="button">'+I("plus")+'Nouvel élément</button></div></div>';
 if(kids.length)h+=section("Sous-thèmes",kids.length,'<div class="tg" style="margin-top:0">'+kids.map(thCard).join("")+'</div>');
 else h+='<p class="sub" style="margin:-6px 0 14px">Découpez ce thème avec « Sous-thème » (par exemple Rendez-vous, Fournisseurs, À faire).</p>';
 const R=x=>lateRow(x,{hideTheme:th.id});
 const fin=tk.filter(dnk).sort(dnRecent);
 if(todo.length||fin.length)h+=section("À faire",todo.length,listBox(todo.concat(fin).map(R).join("")));
 if(up.length)h+=section("Événements à venir",up.length,listBox(up.map(e=>eventRow(e,th.id)).join("")));
 if(notes.length)h+=section("Notes",notes.length,listBox(notes.map(R).join("")));
 if(!todo.length&&!fin.length&&!up.length&&!notes.length)h+='<div class="card empty" style="padding:30px">Rien dans ce thème pour l\'instant. Utilisez « Nouvel élément » pour ajouter une tâche, une note, une liste ou un événement.</div>';
 return h}
