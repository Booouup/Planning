/* Toutes les actions des boutons (attribut data-act). */
import { allWhatsNew } from "../ui/whatsnew.js";
import { $, I, TODAY, ETY, TYPE_COLORS, addD, cap, dueLabel, esc, fmt, mondayOf, norm, pd, rid, ymd } from "../core/utils.js";
import { S, pref } from "../core/state.js";
import { av, checked, curList, nextDue, prioTag, thDesc, thKidsV, thRootsV, thTreeV, thm } from "../core/model.js";
import { exportJson } from "../core/backup.js";
import { applyImport, unknownMembers } from "../core/importer.js";
import { desktop, installUpdate, mac, saveBackup, setAuto, Desk } from "../platform/desktop.js";
import { askInstall, askNotif, installState } from "../platform/web.js";
import { Store } from "../store/store.js";
import { W, put, stripD, toTrash, updUndo } from "../store/mutations.js";
import { toast, toastUndo } from "../ui/toast.js";
import { addMenu, itemMenu, menu } from "../ui/menu.js";
import { parseVoice } from "../parse/voice.js";
import { NAV, moreIsOpen, navHid, navList } from "../views/nav.js";
import { render } from "../views/render.js";
import { ACT, LATE_T, TYPES, dayItems, fl, lateTypes, listBox, rowFor } from "../views/parts.js";
import { holLine } from "../views/calendar.js";
import { closeModal, cmtBox, cmtRow, itemRow, modal, refreshCmts, val } from "../forms/fields.js";
import { srHtml } from "../forms/search.js";
import { itemPanel, itemSync, viewItem, vitRow } from "../forms/view.js";
import { eventForm, habitForm, listForm, profileForm, taskForm, themeForm } from "../forms/forms.js";
import { mapForm } from "../forms/account.js";
import { SAVE } from "../forms/save.js";
import { themeCascade, themeCount } from "./theme-ops.js";
import { qa, voiceForm } from "../input/quickadd.js";

export function savePref(k,v){S.prefs=Object.assign({},S.prefs,{[k]:v});render();const d=Object.assign({},S.prefs);delete d.id;W(Store.set("prefs","main",d,true))}
/* Résultat de recherche : on reste dans l'affichage courant de l'onglet Tâches (Aujourd'hui, Semaine, Mois, Toutes) et on y montre l'élément :
   la semaine ou le mois qui le contient avec son jour encadré, ou la bulle repérée. Ailleurs : son thème, sinon son jour, sinon Toutes. */
function srFlash(id){setTimeout(()=>{const n=document.querySelector('#view .found');if(n)n.scrollIntoView({block:"center",behavior:"smooth"})},60)}
function srGo(it,ev){const d=ev?it.date:it.due;
 if(S.view==="cal"&&d){S.sel=d;S.cal=d.slice(0,8)+"01";S.wk=mondayOf(d)}
 else if(S.view==="today"||S.view==="tasks"||S.view==="cal"){if(S.view==="cal"){S.view="tasks"}}
 else if(it.theme&&thm(it.theme)){S.view="themes";S.theme=it.theme}
 else if(d){S.view="cal";S.calMode="month";S.cal=d.slice(0,8)+"01";S.sel=d;S.wk=mondayOf(d)}
 else S.view="tasks";
 S.found=it.id;render();srFlash(it.id)}
/* Téléphone, semaine : les éléments du jour s'affichent dans une fenêtre, seulement quand on appuie sur le jour */
const dayList=()=>{const it=dayItems(S.sel,false,true);return it.length?listBox(it.map(rowFor).join("")):'<div class="card empty">Journée libre.</div>'};
/* La fenêtre du jour reste ouverte : on la remet à jour quand un élément est validé, supprimé ou déplacé */
document.addEventListener("planning:rendered",()=>{const b=document.getElementById("dayl");if(b)b.innerHTML=dayList()});
function dayModal(){
 modal('<div class="dayw"><h3>'+esc(cap(fmt(S.sel,{weekday:"long",day:"numeric",month:"long"})))+'</h3>'+holLine(S.sel)+'<div style="margin:10px 0 12px"><button class="btn sm" data-act="newTask" data-d="'+S.sel+'" type="button">'+I("plus")+'Ajouter à cette date</button></div>'+'<div id="dayl">'+dayList()+'</div><div class="acts"><button class="btn" data-act="closeModal" type="button">Fermer</button></div></div>')}
const overDay=()=>{if(document.querySelector("#layer .dayw"))$("#layer").dataset.stack="1"};
const sheet=()=>{const s=document.querySelectorAll("#layer .scrim");if(s.length)s[s.length-1].classList.add("sheet")};
const fpChips=(k,items)=>{const x=fl(k);return'<div class="fpg">'+items.map(i=>'<button type="button" class="chip" aria-pressed="'+(x.indexOf(i[0])>=0)+'" data-act="fPTog" data-k="'+k+'" data-v="'+esc(i[0])+'">'+(i[2]||"")+esc(i[1])+'</button>').join("")+'</div>'};
/* Thèmes du filtre : un thème principal par ligne ; ses sous-thèmes se déplient d'un appui (« 3 sous-thèmes ▸ ») */
const fpThemes=()=>{const x=fl("theme"),
 chip=(t,sm,lab)=>'<button type="button" class="chip'+(sm?" sm":"")+'" aria-pressed="'+(x.indexOf(t.id)>=0)+'" data-act="fPTog" data-k="theme" data-v="'+esc(t.id)+'" style="--c:'+(t.color||"#8A93A0")+'">'+(sm?"":'<i class="ccd" style="background:'+(t.color||"#8A93A0")+'"></i>')+esc(lab||t.name)+'</button>',
 subs=(id,d)=>d>5?[]:thKidsV(id).flatMap(k=>[[k,d]].concat(subs(k.id,d+1))),
 subChips=id=>subs(id,1).map(o=>chip(o[0],1,(o[1]>1?"↳ ":"")+o[0].name)).join("");
 S.thOpen=S.thOpen||{};
 return'<div class="thl2">'+thRootsV().map(t=>{const ks=subs(t.id,1),n=ks.filter(o=>x.indexOf(o[0].id)>=0).length+(x.indexOf(t.id)>=0?1:0),open=!!S.thOpen[t.id]&&ks.length;
  return'<div class="thr" style="--c:'+(t.color||"#8A93A0")+'"><div class="thh">'+chip(t)+(ks.length?'<button type="button" class="thm" data-act="fPThO" data-v="'+esc(t.id)+'" aria-expanded="'+!!open+'">'+(n?n+" choisi"+(n>1?"s":"")+" · ":"")+ks.length+" sous-thème"+(ks.length>1?"s":"")+(open?" ▾":" ▸")+'</button>':"")+'</div>'+(open?'<div class="thc">'+subChips(t.id)+'</div>':"")+'</div>'}).join("")+'</div>'};
const fpHtml=()=>{const sec=(t,h,ic)=>'<div class="fpt">'+I(ic)+t+'</div>'+h,n=ACT().length,CC=[["type","Types"],["prio","Priorités"],["theme","Thèmes"]];
 return'<h3>Filtres'+(n?" · "+n:"")+'</h3>'+sec("Type",fpChips("type",TYPES.map(o=>[o[0],o[1],'<span class="cci" style="color:'+((pref("typeColors")||{})[o[0]]||(TYPE_COLORS.find(t=>t[0]===o[0])||[0,0,"#8A93A0"])[2])+'">'+I({task:"tasks",list:"listi",note:"note",rdv:"rdv",anniv:"gift",sortie:"pin"}[o[0]])+'</span>'])),"tag")+sec("Pour",fpChips("who",S.members.map(m=>[m.id,m.name,av(m.id,18)])),"users")+(S.themes.length?sec("Thème",fpThemes(),"theme"):"")+(S.lists.length?sec("Étiquette",fpChips("list",S.lists.map(l=>[l.id,l.name])),"listi"):"")
 +sec("Affichage",'<div class="fpg">'+CC.map(c=>'<button type="button" class="chip" aria-pressed="'+((pref("colorCode")||"type")===c[0])+'" data-act="fPCc" data-v="'+c[0]+'">Couleurs : '+c[1]+'</button>').join("")+'<button type="button" class="chip" aria-pressed="'+!!pref("showDone")+'" data-act="fPDone">Terminées affichées</button></div>',"palette")
 +'<div class="acts"><button class="btn" type="button" data-act="fClear" data-k="all">Tout effacer</button><span class="sp"></span><button class="btn accent" type="button" data-act="closeModal">Voir les résultats</button></div>'};
export const A={
 nav(el){S.view=el.dataset.v;if(S.moreOpen===false&&navHid().indexOf(S.view)>=0)S.moreOpen=null;if(S.view==="themes")S.theme=null;$("#scroll").scrollTop=0;render()},
 viewDone(el){A.toggleTask(el);closeModal()},
 toggleTask(el){const t=S.tasks.find(x=>x.id===el.dataset.id);if(!t)return;
  if(!t.done&&t.repeat&&t.due){const nd=nextDue(t.due,t.repeat);updUndo([["tasks",t,Object.assign({due:nd},t.items?{items:t.items.map(i=>Object.assign({},i,{d:0}))}:{})]],"Prochaine échéance : "+dueLabel(nd).toLowerCase());return}
  updUndo([["tasks",t,Object.assign({done:!t.done,doneAt:t.done?0:Date.now(),doneBy:t.done?"":S.uid},(t.kind==="list"&&t.items)?{items:t.items.map(i=>Object.assign({},i,{d:t.done?0:1}))}:{})]],t.done?"Tâche rouverte":"Tâche terminée")},
 viewAdd(tg){const t=S.tasks.find(x=>x.id===tg.dataset.vadd),v=tg.value.trim();if(!t||!v)return;const n=(t.items||[]).length;W(Store.upd("tasks",t.id,{items:(t.items||[]).concat([{t:v,d:0}]),done:false,doneAt:0,doneBy:""},t.priv));tg.value="";const m=tg.closest(".vs"),box=m&&m.querySelector(".vi");if(box){box.insertAdjacentHTML("beforeend",vitRow(t.id,n,{t:v,d:0},t.priv));const h=m.querySelector("h4");h.textContent="À cocher · "+m.querySelectorAll(".vit.on").length+" sur "+m.querySelectorAll(".vit").length}tg.focus()},
 viewItemTog(el){A.toggleItem(el);const on=!el.classList.contains("on");el.classList.toggle("on",on);el.setAttribute("aria-pressed",on);const c=el.querySelector(".chk");if(c)c.classList.toggle("on",on);const m=el.closest(".vs"),h=m&&m.querySelector("h4");if(h){const a=m.querySelectorAll(".vit"),n=m.querySelectorAll(".vit.on").length;h.textContent="À cocher · "+n+" sur "+a.length}},
 itemCmt(el){const w=el.closest(".vitw");if(!w)return;const nx=w.nextElementSibling;if(nx&&nx.classList.contains("vicm")){nx.remove();return}const t=S.tasks.find(x=>x.id===el.dataset.id),n=Number(el.dataset.i),it=t&&!t.priv&&(t.items||[])[n];if(!it)return;w.insertAdjacentHTML("afterend",itemPanel(t.id,n,it));const f=w.nextElementSibling.querySelector(".vicin");if(f)f.focus()},
 itemCmtAdd(el){const p=el.closest(".vicm"),f=p&&p.querySelector(".vicin"),txt=f?f.value.trim():"";if(!txt)return;const t=S.tasks.find(x=>x.id===el.dataset.id),n=Number(el.dataset.i);if(!t||t.priv||!t.items||!t.items[n])return;
  const items=t.items.map((it,j)=>j===n?Object.assign({},it,{c:(it.c||[]).concat([{by:S.uid,t:txt,at:Date.now()}])}):it);t.items=items;W(Store.upd("tasks",t.id,{items:items},t.priv));itemSync(t,n,true)},
 itemCmtDel(el){const t=S.tasks.find(x=>x.id===el.dataset.id),n=Number(el.dataset.i),at=Number(el.dataset.at);if(!t||!t.items||!t.items[n])return;
  const items=t.items.map((it,j)=>j===n?Object.assign({},it,{c:(it.c||[]).filter(c=>!(c.at===at&&c.by===S.uid))}):it);t.items=items;W(Store.upd("tasks",t.id,{items:items},t.priv));itemSync(t,n,true);toast("Commentaire supprimé")},
 toggleItem(el){const t=S.tasks.find(x=>x.id===el.dataset.id);if(!t||!t.items)return;const i=Number(el.dataset.i);const items=t.items.map((it,j)=>j===i?Object.assign({},it,{d:it.d?0:1}):it);const done=items.length>0&&items.every(it=>it.d);W(Store.upd("tasks",t.id,{items:items,done:done,doneAt:done?Date.now():0,doneBy:done?S.uid:""},t.priv))},
 itemAdd(){const c=document.getElementById("f-items");if(!c)return;c.insertAdjacentHTML("beforeend",itemRow({}));const r=c.querySelectorAll(".iin");r[r.length-1].focus()},
 itemChk(el){el.classList.toggle("on")},
 itemDel(el){const r=el.closest(".irow");if(r)r.remove()},
 newNote(el){const th=thm(S.view==="themes"?S.theme:"");taskForm({kind:"note",list:curList(),theme:th?th.id:"",vis:th&&th.priv?"priv":undefined})},
 newChecklist(el){taskForm({kind:"list",due:el.dataset.d||"",list:curList()})},
 openTask(el){const t=S.tasks.find(x=>x.id===el.dataset.id);if(t){overDay();viewItem(t,false)}},
 editItem(el){if(el.dataset.k==="event"){const e=S.events.find(x=>x.id===el.dataset.id);if(e)eventForm(e)}else{const t=S.tasks.find(x=>x.id===el.dataset.id);if(t)taskForm(t)}},
 newTask(el){if(el.dataset.kind==="event")taskForm({kind:"event",date:el.dataset.d||S.sel,list:curList()});else{const th=thm(el.dataset.theme||(S.view==="themes"?S.theme:""));taskForm({due:el.dataset.d||"",list:el.dataset.list||curList(),theme:th?th.id:"",prio:el.dataset.prio?+el.dataset.prio:0,vis:th&&th.priv?"priv":undefined})}},
 openEvent(el){const e=S.events.find(x=>x.id===el.dataset.id);if(e){overDay();viewItem(e,true)}},
 newEvent(el){eventForm({date:el.dataset.d||S.sel,list:curList()})},
 openHabit(el){const h=S.habits.find(x=>x.id===el.dataset.id);if(h)habitForm(h)},
 newHabit(){habitForm({})},
 newList(){listForm({})},
 catAdd(){const n=val("f-newcat").trim();if(!n){const e=$("#f-newcat");if(e)e.focus();return}
  const ex=S.lists.find(l=>norm(l.name)===norm(n));let id=ex?ex.id:rid();
  if(!ex)W(Store.set("lists",id,{name:n,at:Date.now()}));
  const s=$("#f-list");if(!s.querySelector('option[value="'+id+'"]')){const o=document.createElement("option");o.value=id;o.textContent=n;s.insertBefore(o,s.querySelector('option[value="__new"]'))}
  s.value=id;$("#ncat").hidden=true;s.hidden=false;$("#f-newcat").value=""},
 catCancel(){const s=$("#f-list");s.value="";s.hidden=false;$("#ncat").hidden=true},
 listMenu(el){const l=S.lists.find(x=>x.id===el.dataset.id);if(!l)return;const r=el.getBoundingClientRect(),d=document.createElement("div");d.className="menu card";d.setAttribute("role","menu");d.style.cssText="left:"+Math.max(12,Math.min(r.left,innerWidth-224))+"px;top:"+(r.bottom+6)+"px";
  d.innerHTML='<button type="button" role="menuitem" data-act="openList" data-id="'+esc(l.id)+'">Renommer</button><button type="button" role="menuitem" data-act="delList" data-id="'+esc(l.id)+'" style="color:var(--warn)">Supprimer</button>';document.body.appendChild(d)},
 delList(el){const l=S.lists.find(x=>x.id===el.dataset.id);if(!l)return;const n=S.tasks.filter(t=>t.list===l.id).length;
  modal('<h3>Supprimer l\'étiquette ?</h3><p class="sub" style="margin:0">« '+esc(l.name)+' » sera retirée pour toute la famille. '+(n?(n>1?"Les "+n+" tâches qu'elle contient sont conservées":"La tâche qu'elle contient est conservée")+", sans étiquette.":"Elle ne contient aucune tâche.")+'</p><div class="acts"><button class="btn" type="button" data-act="closeModal">Annuler</button><button class="btn danger" type="button" data-act="del" data-k="lists" data-p="0" data-armed="1" data-id="'+esc(l.id)+'">Supprimer</button></div>')},
 toggleHabit(el){const h=el.dataset.id,d=el.dataset.d,hb=S.habits.find(x=>x.id===h),pv=!!(hb&&hb.priv),cid=[h,d,S.uid].join("_");
  if(checked(h,d,S.uid))W(Store.del("checks",cid,pv));else put("checks",cid,{habit:h,date:d,uid:S.uid},pv)},
 scope(el){S.scope=el.dataset.v;S.qv=S.scope==="priv"?"priv":"shared";render()},
 async install(){if(installState()!=="guide"){await askInstall();return}
  modal('<h3>Installer Planning</h3><p class="sub" style="margin:0">Sur iPhone et iPad, l\'installation se fait depuis Safari :</p><p class="sub" style="margin:0">1. Touchez le bouton Partager de Safari.<br>2. Choisissez « Sur l\'écran d\'accueil ».<br>3. Touchez « Ajouter ».</p><div class="acts"><button class="btn primary" type="button" data-act="closeModal">J\'ai compris</button></div>')},
 async remind(){try{const ok=await askNotif();$("#rem").hidden=ok;toast(ok?"Rappels activés.":"Rappels refusés.");render()}catch(e){toast("Impossible d'activer les rappels.")}},
 newTheme(el){themeForm({parent:(el&&el.dataset&&el.dataset.parent)||""})},
 openTheme(el){const t=thm(el.dataset.id);if(t)themeForm(t)},
 themesMenu(el){const r=el.getBoundingClientRect(),d=document.createElement("div");d.className="menu card";d.setAttribute("role","menu");d.style.cssText="left:"+Math.max(10,Math.min(r.left+r.width/2-120,innerWidth-250))+"px;bottom:"+(innerHeight-r.top+10)+"px;max-height:60vh;overflow:auto;min-width:230px";
  d.innerHTML='<button type="button" role="menuitem" data-act="nav" data-v="themes">'+I("theme")+'Tous les thèmes</button>'+thTreeV().map(o=>'<button type="button" role="menuitem" data-act="themeOpen" data-id="'+esc(o.t.id)+'" style="padding-left:'+(12+16*o.d)+'px"><span class="tdot" style="background:'+esc(o.t.color||"#6E7B8B")+'"></span>'+esc(o.t.name)+'</button>').join("");document.body.appendChild(d)},
 themesTab(el){if(S.view==="themes"&&!S.theme){A.themesMenu(el);return}S.view="themes";S.theme=null;$("#scroll").scrollTop=0;render()},
 setR(el){const id=el.dataset.id;S.setR=(el.dataset.toggle&&S.setR===id)?null:id;render()},
 thFold(el){S.thOpen=S.thOpen||{};S.thOpen[el.dataset.id]=!S.thOpen[el.dataset.id];render()},
 themeOpen(el){S.view="themes";S.theme=el.dataset.id;$("#scroll").scrollTop=0;render()},
 themeBack(){const t=thm(S.theme);S.theme=t&&t.parent&&thm(t.parent)?t.parent:null;$("#scroll").scrollTop=0;render()},
 rowDel(el){
  if(!el.dataset.armed){el.dataset.armed="1";el.classList.add("armed");el.innerHTML=I("trash")+"Supprimer ?";setTimeout(()=>{if(el.isConnected){delete el.dataset.armed;el.classList.remove("armed");el.innerHTML=I("trash")}},3000);return}
  const col=el.dataset.k,pv=el.dataset.p==="1",old=(col==="events"?S.events:S.tasks).find(x=>x.id===el.dataset.id);
  const data=old?Object.assign({},old):null;if(data){delete data.id;delete data.priv;if(col==="events")delete data.kind}
  const tid=old?toTrash(col,old,null,true):null;W(Store.del(col,el.dataset.id,pv));
  if(data)toastUndo("Élément supprimé",()=>{if(tid)W(Store.del("trash",tid,true));W(Store.set(col,el.dataset.id,data,pv));toast("Suppression annulée")});else toast("Élément supprimé")},
 themeDel(el){const id=el.dataset.id,t=thm(id);if(!t)return;
  if(!el.dataset.armed){const c=themeCount(id),orig=el.innerHTML;el.dataset.armed="1";el.classList.add("armed");el.innerHTML=I("trash")+"Tout supprimer"+(c?" ("+c+") ":" ")+"?";setTimeout(()=>{if(el.isConnected){delete el.dataset.armed;el.classList.remove("armed");el.innerHTML=orig}},3000);return}
  themeCascade(id)},
 catSel(el){S.cat=el.dataset.v;render()},
 whoPick(el){const c=el.closest("[data-who]");if(!c)return;const bs=[...c.querySelectorAll("button")];
  if(c.dataset.all==="1"){c.dataset.all="0";bs.forEach(b=>b.setAttribute("aria-pressed",String(b===el)));return}
  el.setAttribute("aria-pressed",String(el.getAttribute("aria-pressed")!=="true"));
  if(!bs.some(b=>b.getAttribute("aria-pressed")==="true")){c.dataset.all="1";bs.forEach(b=>b.setAttribute("aria-pressed","true"))}},
 typeColor(el){savePref("typeColors",Object.assign({},pref("typeColors")||{},{[el.dataset.t]:el.dataset.v}))},
 typeColorsReset(){savePref("typeColors",{})},
 lateMenu(el){const r=el.getBoundingClientRect(),d=document.createElement("div"),cur=lateTypes();d.className="menu card";d.setAttribute("role","menu");d.style.cssText="left:"+Math.max(8,Math.min(r.left,innerWidth-248))+"px;top:"+(r.bottom+6)+"px;min-width:230px";
  d.innerHTML='<div class="eyebrow" style="padding:8px 12px 2px">Afficher dans « En retard »</div>'+LATE_T.map(o=>'<button type="button" role="menuitemcheckbox" aria-checked="'+(cur.indexOf(o[0])>=0)+'" data-act="lateType" data-v="'+o[0]+'">'+(cur.indexOf(o[0])>=0?"✓ ":"　")+o[1]+'</button>').join("");document.body.appendChild(d)},
 lateType(el){const v=el.dataset.v,c=lateTypes(),n=c.indexOf(v)>=0?c.filter(x=>x!==v):c.concat(v);savePref("lateTypes",n)},
 ccPanel(){const tc=pref("typeColors")||{},IC={task:"tasks",list:"listi",note:"note",rdv:"rdv",anniv:"gift",sortie:"pin"},
  ends={type:TYPE_COLORS.map(t=>'<span class="cci" style="color:'+(tc[t[0]]||t[2])+'" title="'+t[1]+'">'+I(IC[t[0]])+'</span>').join(""),prio:[3,2,1].map(n=>prioTag({prio:n})).join(""),theme:'<span class="cci">'+I("theme")+"</span>"};
  modal('<h3>Code couleurs</h3><p class="sub">Que doit indiquer la couleur d\'une bulle ?</p><div class="ccl">'+[["type","Types d\'éléments","Tâche, rendez-vous, sortie, note…"],["prio","Priorités","Rouge haute, orange moyenne, bleu basse"],["theme","Thèmes","La couleur du thème de l\'élément"]].map(o=>'<button type="button" class="cco" aria-pressed="'+((pref("colorCode")||"type")===o[0])+'" data-act="ccPick" data-v="'+o[0]+'">'+I("palette")+'<span><b>'+o[1]+'</b><small>'+o[2]+'</small></span><span class="cce">'+ends[o[0]]+'</span></button>').join("")+'</div><div class="acts"><span class="sp"></span><button class="btn" type="button" data-act="closeModal">Fermer</button></div>');sheet()},
 ccPick(el){savePref("colorCode",el.dataset.v);closeModal()},
 ccMenu(){A.ccPanel()},
 ccSet(el){savePref("colorCode",el.dataset.v)},
 filterMenu(){A.fPanel()},
 fClear(el){const k=el.dataset.k,open=!!document.querySelector("#layer .scrim");(k==="all"?["type","who","theme","list"]:[k]).forEach(x=>{S.f[x]="all"});S.fo="";render();if(open){if(k==="all")closeModal();else A.fPanel()}},
 fPanel(){const m=document.querySelector("#layer .modal.fpm");if(m){const t=m.scrollTop;m.innerHTML=fpHtml();m.scrollTop=t;return}modal(fpHtml());sheet();const n=document.querySelector("#layer .scrim.sheet .modal");if(n)n.classList.add("fpm")},
 fPTog(el){const k=el.dataset.k,v=el.dataset.v;let c=fl(k).slice();const i=c.indexOf(v);if(i>=0)c.splice(i,1);else c.push(v);S.f[k]=c.length?c:"all";render();A.fPanel()},
 fPThO(el){S.thOpen=S.thOpen||{};S.thOpen[el.dataset.v]=!S.thOpen[el.dataset.v];A.fPanel()},
 fPDone(){savePref("showDone",!pref("showDone"));A.fPanel()},
 fPCc(el){savePref("colorCode",el.dataset.v);A.fPanel()},
 fTog(el){const k=el.dataset.k,v=el.dataset.v,m=el.closest(".menu");let c=fl(k).slice();if(v==="all")c=[];else{const i=c.indexOf(v);if(i>=0)c.splice(i,1);else c.push(v)}S.f[k]=c.length?c:"all";render();if(m)setTimeout(()=>A.fMenuSub({dataset:{v:k}}),0)},
 fList(el){S.f.list=el.dataset.v;S.fo="";render()},
 annivSort(el){savePref("annivSort",el.dataset.v)},
 newAnniv(){taskForm({kind:"event",etype:"anniv",vis:"shared"})},
 fTheme(el){S.f.theme=el.dataset.v;S.fo="";render()},
 fType(el){S.f.type=el.dataset.v;S.fo="";render()},
 fWho(el){S.f.who=el.dataset.v;S.fo="";render()},
 fDone(){savePref("showDone",!pref("showDone"))},
 async deskAuto(){try{await setAuto(!Desk.auto)}catch(e){toast("Réglage impossible sur cet ordinateur.")}render()},
 async deskUpdate(){const p=installUpdate();render();try{await p}catch(e){toast("Mise à jour impossible. Vérifiez votre connexion Internet, puis réessayez.")}render()},
 dictate(){
  if(desktop){qa.focus();return toast(mac?"Cliquez dans la barre d'ajout, puis utilisez la dictée du Mac (Édition → Démarrer la dictée).":"Appuyez sur Windows + H pour dicter dans la barre d'ajout, puis sur Entrée.")}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR)return toast("La dictée n'est pas disponible ici. Utilisez le micro de votre clavier dans la barre d'ajout.");
  if(S.rec){S.rec._stop=true;S.rec.stop();return}
  const r=new SR();r.lang="fr-FR";r.interimResults=true;r.continuous=true;r.maxAlternatives=1;let fin="",base="";
  r.onresult=e=>{let t="";for(let i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;fin=(base+t).trim();t=fin;qa.value=t;qa.dispatchEvent(new Event("input"))};
  r.onerror=e=>{if(e.error==="no-speech"||e.error==="aborted")return;r._stop=true;toast(e.error==="not-allowed"||e.error==="service-not-allowed"?"Micro refusé : autorisez-le dans le navigateur ou l'application.":e.error==="no-speech"?"Je n'ai rien entendu.":e.error==="network"?"La dictée a besoin d'une connexion Internet.":"Dictée impossible ("+e.error+").")};
  /* La dictée ne s'arrête que si on réappuie sur le micro : si le navigateur coupe de lui-même (silence, durée), on la relance en gardant le texte déjà dit */
  r.onend=()=>{if(!r._stop){base=fin?fin+" ":"";try{r.start();return}catch(x){}}S.rec=null;$("#mic").classList.remove("on");if(fin.trim()){const o=parseVoice(fin);qa.value="";$("#qprev").innerHTML="";if(o.title)voiceForm(o);else toast("Je n'ai pas compris, réessayez.")}};
  S.rec=r;$("#mic").classList.add("on");toast("Je vous écoute… dites par exemple : « rendez-vous dentiste demain à 14 h 30, priorité haute »");
  try{r.start()}catch(e){S.rec=null;$("#mic").classList.remove("on")}},
 search(){modal('<div class="srch"><input class="in" id="sq" placeholder="Rechercher une tâche, une note, un thème…" autocomplete="off" aria-label="Rechercher"><div id="sres" class="sres"></div></div>');const i=$("#sq");$("#sres").innerHTML=srHtml("");i.focus();i.addEventListener("input",()=>{$("#sres").innerHTML=srHtml(i.value)})},
 srOpen(el){const k=el.dataset.k,id=el.dataset.id;closeModal();
  if(k==="theme"){S.view="themes";S.theme=id;$("#scroll").scrollTop=0;render();return}
  if(k==="event"){const e=S.events.find(x=>x.id===id);if(e){srGo(e,true);viewItem(e,true)}return}
  const t=S.tasks.find(x=>x.id===id);if(t){srGo(t,false);viewItem(t,false)}},
 cmtOpen(el){const col=el.dataset.k==="events"?"events":"tasks",it=S[col].find(x=>x.id===el.dataset.id);if(!it||it.priv)return;
  modal('<h3 id="mh">Commentaires</h3><p class="sub" style="margin:-6px 0 0">'+esc(it.title||"")+'</p>'+cmtBox(it,col).replace(/<span class="l">[^<]*<\/span>/,"")+'<div class="acts"><button class="btn" type="button" data-act="closeModal">Fermer</button></div>');const f=$("#f-cmt");if(f)f.focus()},
 cmtDel(el){const i=$("#f-cmt");if(!i)return;const col=i.dataset.src==="events"?"events":"tasks",it=S[col].find(x=>x.id===i.dataset.id);if(!it)return;
  const at=Number(el.dataset.at),arr=(it.comments||[]).filter(c=>!(c.at===at&&c.by===S.uid));if(arr.length===(it.comments||[]).length)return;
  it.comments=arr;W(Store.upd(col,it.id,{comments:arr},it.priv));refreshCmts();toast("Commentaire supprimé")},
 cmtAdd(){const i=$("#f-cmt");if(!i)return;const txt=i.value.trim();if(!txt)return;
  const col=i.dataset.src==="events"?"events":"tasks",it=S[col].find(x=>x.id===i.dataset.id);if(!it)return;
  const c={by:S.uid,t:txt,at:Date.now()},arr=(it.comments||[]).concat([c]);it.comments=arr;
  W(Store.append(col,it.id,"comments",c,it.priv));$("#cmts").insertAdjacentHTML("beforeend",cmtRow(c));i.value="";i.focus()},
 famTasks(el){S.f.who=el.dataset.id;S.f.list="all";S.view="tasks";$("#scroll").scrollTop=0;render()},
 tMode(el){const m=el.dataset.v;if(m==="today"||m==="all"){S.view=m==="all"?"tasks":"today";$("#scroll").scrollTop=0;render();return}S.view="cal";if(m===S.calMode){$("#scroll").scrollTop=0;render();return}A.calMode({dataset:{v:m}})},
 calMode(el){const m=el.dataset.v;if(m===S.calMode)return;S.calMode=m;if(m==="week")S.wk=mondayOf(S.sel||TODAY());else S.cal=(S.sel||TODAY()).slice(0,8)+"01";render()},
 themeDup(el){const t=thm(el.dataset.id);if(!t)return;const ids=thDesc(t.id),map={},ths=S.themes.filter(x=>ids[x.id]);ths.forEach(x=>{map[x.id]=rid()});
  ths.forEach(x=>{const d=stripD(x,"themes");d.parent=x.id===t.id?(t.parent||""):map[x.parent];if(x.id===t.id){d.name=x.name+" (copie)";d.ord=Date.now()}d.at=Date.now();put("themes",map[x.id],d,!!x.priv)});
  S.tasks.concat(S.events).filter(x=>ids[x.theme]).forEach(x=>{const ev=x.kind==="event",d=stripD(x,ev?"events":"tasks");d.theme=map[x.theme];d.at=Date.now();delete d.ord;delete d.comments;
   if(!ev){d.done=false;d.doneAt=0;d.doneBy="";if(d.items)d.items=d.items.map(i=>({t:i.t,d:0}))}put(ev?"events":"tasks",rid(),d,!!x.priv)});
  toast("Thème dupliqué : « "+t.name+" (copie) »")},
 async exportData(){const j=exportJson(),fn="planning-sauvegarde-"+TODAY()+".json";
  if(desktop){try{toast("Sauvegarde enregistrée dans Téléchargements : "+await saveBackup(fn,j))}catch(e){toast("Enregistrement impossible. Utilisez « Copier ».")}return}
  const b=new Blob([j],{type:"application/json"}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast("Sauvegarde générée. Si rien ne se télécharge, utilisez « Copier ».")},
 async exportCopy(){const j=exportJson();try{await navigator.clipboard.writeText(j);toast("Sauvegarde copiée. Collez-la dans un fichier texte.")}catch(e){modal('<h3>Sauvegarde</h3><p class="sub" style="margin:0">Copiez ce texte et gardez-le dans un fichier.</p><textarea class="in" id="bk" readonly style="height:220px">'+esc(j)+'</textarea><div class="acts"><button class="btn primary" type="button" data-act="closeModal">Fermer</button></div>');const t=$("#bk");if(t)t.select()}},
 importData(){modal('<h3>Restaurer une sauvegarde</h3><p class="sub" style="margin:0">Choisissez un fichier de sauvegarde ou collez son contenu. Les éléments déjà présents ne sont pas modifiés.</p><input type="file" id="impf" accept=".json,application/json" class="in"><textarea class="in" id="impt" placeholder="…ou collez ici" style="height:110px"></textarea><div class="acts"><button class="btn" type="button" data-act="closeModal">Annuler</button><button class="btn primary" type="button" data-act="importRun">Importer</button></div>')},
 async importRun(){let txt=val("impt").trim();const f=$("#impf");if(!txt&&f&&f.files[0]){try{txt=await f.files[0].text()}catch(e){}}
  let j;try{j=JSON.parse(txt)}catch(e){return toast("Fichier non reconnu.")}
  if(!j||j.app!=="Planning"||!j.data)return toast("Ce n'est pas une sauvegarde Planning.");
  const un=unknownMembers(j);if(un.length){S.imp=j;mapForm(un);return}
  A.importEnd(j,{})},
 importMap(){const map={};document.querySelectorAll("#layer [data-map]").forEach(e=>{map[e.dataset.map]=e.value});A.importEnd(S.imp,map);S.imp=null},
 importEnd(j,map){const n=applyImport(j,map);closeModal();toast(n?n+" élément(s) restauré(s).":"Rien à ajouter : tout est déjà là.")},
 trashRestore(el){const e=S.trash.find(x=>x.id===el.dataset.id);if(!e)return;const g=S.trash.filter(x=>x.grp===e.grp);
  g.forEach(x=>{put(x.col,x.oid,x.data,x.priv);W(Store.del("trash",x.id,true))});toast(g.length>1?"Restauré avec son contenu.":"Élément restauré.")},
 trashDel(el){const e=S.trash.find(x=>x.id===el.dataset.id);if(!e)return;S.trash.filter(x=>x.grp===e.grp).forEach(x=>W(Store.del("trash",x.id,true)));toast("Supprimé définitivement.")},
 trashEmpty(el){if(!el.dataset.armed){el.dataset.armed="1";el.textContent="Vider définitivement ?";setTimeout(()=>{if(el.isConnected){delete el.dataset.armed;el.textContent="Vider"}},3000);return}S.trash.forEach(x=>W(Store.del("trash",x.id,true)))},
 moreToggle(){S.moreOpen=!moreIsOpen();render()},
 moreMenu(el){const r=el.getBoundingClientRect(),d=document.createElement("div");d.className="menu card";d.setAttribute("role","menu");d.style.cssText="right:12px;bottom:"+(innerHeight-r.top+10)+"px;min-width:210px";
  d.innerHTML=navList().filter(n=>navHid().indexOf(n[0])>=0).map(n=>'<button type="button" role="menuitem" data-act="nav" data-v="'+n[0]+'">'+I(n[2])+esc(n[1])+'</button>').join("");document.body.appendChild(d)},
 navVis(el){const k=el.dataset.v,h=navHid(),i=h.indexOf(k);if(i>=0)h.splice(i,1);else{if(NAV.length-h.length<=1)return toast("Gardez au moins un onglet affiché.");h.push(k)}savePref("navHidden2",h)},
 navMove(el){const k=el.dataset.v,d=+el.dataset.d,o=navList().map(n=>n[0]),i=o.indexOf(k),j=i+d;if(i<0||j<0||j>=o.length)return;o.splice(i,1);o.splice(j,0,k);savePref("navOrder2",o)},
 blocPick(el){S.blocPick=el.dataset.v;document.querySelectorAll(".bso").forEach(b=>{b.classList.toggle("on",b===el);b.setAttribute("aria-pressed",b===el)});const p=$("#bsp");if(p)p.dataset.s=el.dataset.v;const d=$("#bsd");if(d)d.textContent=el.dataset.d},
 blocOk(){const v=S.blocPick||"band";closeModal();savePref("thStyle",v)},
 setPref(el){savePref(el.dataset.k,!pref(el.dataset.k))},
 calMove(el){const v=Number(el.dataset.v);if(S.calMode==="week"){S.wk=addD(S.wk||mondayOf(S.sel||TODAY()),7*v);S.sel=addD(S.sel||TODAY(),7*v);render();return}const d=pd(S.cal);d.setMonth(d.getMonth()+v);S.cal=ymd(d).slice(0,8)+"01";render()},
 tDayMove(el){S.tDay=addD(S.tDay||TODAY(),+el.dataset.v);render()},
 tDayToday(){S.tDay="";render()},
 calToday(){S.cal=TODAY().slice(0,8)+"01";S.sel=TODAY();S.wk=mondayOf(TODAY());render()},
 selDay(el){S.sel=el.dataset.d;render();
  if(S.view==="cal"&&el.closest&&el.closest(".cell")&&pref("dayView")!=="below"&&window.matchMedia("(max-width:860px)").matches)dayModal()},
 seedLists(){["Courses","Maison","École","Privé"].forEach((n,i)=>put("lists",rid(),{name:n,at:Date.now()+i},false))},
 editProfile(){profileForm(false)},
 theme(){const r=document.documentElement,c=r.dataset.theme||"auto",n=c==="auto"?"dark":c==="dark"?"light":"auto";if(n==="auto")delete r.dataset.theme;else r.dataset.theme=n;try{localStorage.setItem("foyer:theme",n)}catch(e){}toast("Thème : "+({auto:"automatique",dark:"sombre",light:"clair"})[n])},
 menu(el){menu(el)},
 thAdd(el){addMenu(el)},
 itemMenu(el){itemMenu(el)},
 /* Sort un élément d'une liste pour en faire un autre élément (tâche, liste, note, rendez-vous, sortie, anniversaire) : thème, destinataires, visibilité et échéance sont repris ; le nouvel élément est créé avant le retrait, pour ne jamais perdre l'élément. */
 itemTo(el){document.querySelectorAll(".menu").forEach(m=>m.remove());const kind=el.dataset.k||"task",t=S.tasks.find(x=>x.id===el.dataset.id);if(!t||!t.items)return;const n=Number(el.dataset.i),it=t.items[n];if(!it)return;
  const nid=rid(),pv=!!t.priv,ts=Date.now(),ev=!!ETY[kind],col=ev?"events":"tasks",who=pv?[]:(t.who||[]).slice(),tk=kind==="task";
  const d=ev?{title:it.t,kind:"event",etype:kind,date:t.due||TODAY,time:"",end:"",place:"",notes:"",theme:t.theme||"",remind:"",prio:0,list:"",repeat:"",who:who,by:S.uid,at:ts}
   :{title:it.t,kind:kind,items:[],notes:"",due:t.due||"",time:"",end:"",place:"",list:"",theme:t.theme||"",who:who,prio:0,repeat:"",remind:"",done:tk&&!!it.d,doneAt:tk&&it.d?ts:0,doneBy:tk&&it.d?S.uid:"",by:S.uid,at:ts};
  if(it.c&&it.c.length&&!pv)d.comments=it.c.slice();
  put(col,nid,d,pv);
  const rest=t.items.filter((_,j)=>j!==n),all=rest.length>0&&rest.every(x=>x.d);
  W(Store.upd("tasks",t.id,{items:rest,done:all,doneAt:all?(t.doneAt||ts):0,doneBy:all?(t.doneBy||S.uid):""},pv));
  const redo=()=>setTimeout(()=>{const u=S.tasks.find(x=>x.id===t.id);if(u&&$("#layer .vw"))viewItem(u,false)},80);
  toastUndo("Élément transformé en "+(ETY[kind]||{task:"tâche",list:"liste à cocher",note:"note"}[kind]).toLowerCase(),()=>{
   W(Store.del(col,nid,pv));
   const cur=S.tasks.find(x=>x.id===t.id);if(!cur)return;const its=(cur.items||[]).slice();its.splice(Math.min(n,its.length),0,it);const dn=its.length>0&&its.every(x=>x.d);
   W(Store.upd("tasks",t.id,{items:its,done:dn,doneAt:dn?(cur.doneAt||Date.now()):0,doneBy:dn?(cur.doneBy||S.uid):""},pv));redo()});
  redo()},
 closeModal(){closeModal()},
 whatsNew(){allWhatsNew()},
 scrim(el,e){if(e.target===el&&!el.dataset.locked)closeModal()},
 pick(el){if(el.dataset.m)el.setAttribute("aria-pressed",el.getAttribute("aria-pressed")!=="true");else{document.querySelectorAll('#layer [data-g="'+el.dataset.g+'"]').forEach(b=>b.setAttribute("aria-pressed","false"));el.setAttribute("aria-pressed","true")}},
 del(el){if(!el.dataset.armed){el.dataset.armed="1";el.textContent="Confirmer la suppression";return}
  if(el.dataset.k==="themes"){closeModal();themeCascade(el.dataset.id);return}
  let undo=null;{const kk=el.dataset.k;if(kk==="tasks"||kk==="events"||kk==="habits"){const o=S[kk].find(x=>x.id===el.dataset.id);if(o){const data=Object.assign({},o);delete data.id;delete data.priv;if(kk==="events")delete data.kind;const tid=toTrash(kk,o,null,true);if(kk!=="habits")undo={kk:kk,data:data,tid:tid}}}}
  W(Store.del(el.dataset.k,el.dataset.id,el.dataset.p==="1"));if(undo){const id=el.dataset.id,pv=el.dataset.p==="1";toastUndo("Élément supprimé",()=>{if(undo.tid)W(Store.del("trash",undo.tid,true));W(Store.set(undo.kk,id,undo.data,pv));toast("Suppression annulée")})}if(el.dataset.k==="lists"){S.tasks.filter(t=>t.list===el.dataset.id).forEach(t=>W(Store.upd("tasks",t.id,{list:""},t.priv)));{const fa=fl("list");if(fa.indexOf(el.dataset.id)>=0){const r=fa.filter(i=>i!==el.dataset.id);S.f.list=r.length?r:"all"}}if(S.cat===el.dataset.id)S.cat="all"}closeModal()}
};
Object.keys(SAVE).forEach(k=>{A[k]=el=>SAVE[k](el.dataset.id||"")});
A.openList=el=>{const l=S.lists.find(x=>x.id===el.dataset.id);if(l)listForm(l)};
