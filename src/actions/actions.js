/* Toutes les actions des boutons (attribut data-act). */
import { $, I, TODAY, addD, dueLabel, esc, mondayOf, norm, pd, rid, ymd } from "../core/utils.js";
import { S, pref } from "../core/state.js";
import { checked, nextDue, thDesc, thTree, thm } from "../core/model.js";
import { exportJson } from "../core/backup.js";
import { applyImport, unknownMembers } from "../core/importer.js";
import { desktop, installUpdate, mac, saveBackup, setAuto, Desk } from "../platform/desktop.js";
import { askInstall, askNotif, installState } from "../platform/web.js";
import { Store } from "../store/store.js";
import { W, put, stripD, toTrash } from "../store/mutations.js";
import { toast, toastUndo } from "../ui/toast.js";
import { menu } from "../ui/menu.js";
import { parseVoice } from "../parse/voice.js";
import { NAV, moreIsOpen, navHid, navList } from "../views/nav.js";
import { render } from "../views/render.js";
import { closeModal, cmtRow, itemRow, modal, val } from "../forms/fields.js";
import { srHtml } from "../forms/search.js";
import { eventForm, habitForm, listForm, profileForm, taskForm, themeForm } from "../forms/forms.js";
import { mapForm } from "../forms/account.js";
import { SAVE } from "../forms/save.js";
import { themeCascade, themeCount } from "./theme-ops.js";
import { qa, voiceForm } from "../input/quickadd.js";

export function savePref(k,v){S.prefs=Object.assign({},S.prefs,{[k]:v});render();const d=Object.assign({},S.prefs);delete d.id;W(Store.set("prefs","main",d,true))}
export const A={
 nav(el){S.view=el.dataset.v;if(S.moreOpen===false&&navHid().indexOf(S.view)>=0)S.moreOpen=null;if(S.view==="themes")S.theme=null;$("#scroll").scrollTop=0;render()},
 toggleTask(el){const t=S.tasks.find(x=>x.id===el.dataset.id);if(!t)return;
  if(!t.done&&t.repeat&&t.due){const nd=nextDue(t.due,t.repeat);W(Store.upd("tasks",t.id,Object.assign({due:nd},t.items?{items:t.items.map(i=>({t:i.t,d:0}))}:{}),t.priv));toast("Prochaine échéance : "+dueLabel(nd).toLowerCase());return}
  W(Store.upd("tasks",t.id,Object.assign({done:!t.done,doneAt:t.done?0:Date.now(),doneBy:t.done?"":S.uid},(!t.done&&t.kind==="list"&&t.items)?{items:t.items.map(i=>({t:i.t,d:1}))}:{}),t.priv))},
 toggleItem(el){const t=S.tasks.find(x=>x.id===el.dataset.id);if(!t||!t.items)return;const i=Number(el.dataset.i);const items=t.items.map((it,j)=>j===i?{t:it.t,d:it.d?0:1}:it);const done=items.length>0&&items.every(it=>it.d);W(Store.upd("tasks",t.id,{items:items,done:done,doneAt:done?Date.now():0,doneBy:done?S.uid:""},t.priv))},
 itemAdd(){const c=document.getElementById("f-items");if(!c)return;c.insertAdjacentHTML("beforeend",itemRow({}));const r=c.querySelectorAll(".iin");r[r.length-1].focus()},
 itemChk(el){el.classList.toggle("on")},
 itemDel(el){const r=el.closest(".irow");if(r)r.remove()},
 newNote(el){taskForm({kind:"note",list:S.f.list!=="all"?S.f.list:""})},
 newChecklist(el){taskForm({kind:"list",due:el.dataset.d||"",list:S.f.list!=="all"?S.f.list:""})},
 openTask(el){const t=S.tasks.find(x=>x.id===el.dataset.id);if(t)taskForm(t)},
 newTask(el){if(el.dataset.kind==="event")taskForm({kind:"event",date:el.dataset.d||S.sel});else{const th=thm(el.dataset.theme);taskForm({due:el.dataset.d||"",list:S.f.list!=="all"?S.f.list:"",theme:th?th.id:"",vis:th&&th.priv?"priv":undefined})}},
 openEvent(el){const e=S.events.find(x=>x.id===el.dataset.id);if(e)eventForm(e)},
 newEvent(el){eventForm({date:el.dataset.d||S.sel})},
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
 scope(el){S.scope=el.dataset.v;if(S.scope!=="all")S.qv=S.scope;render()},
 qvis(){S.qv=S.qv==="priv"?"shared":"priv";render()},
 async install(){if(installState()!=="guide"){await askInstall();return}
  modal('<h3>Installer Planning</h3><p class="sub" style="margin:0">Sur iPhone et iPad, l\'installation se fait depuis Safari :</p><p class="sub" style="margin:0">1. Touchez le bouton Partager de Safari.<br>2. Choisissez « Sur l\'écran d\'accueil ».<br>3. Touchez « Ajouter ».</p><div class="acts"><button class="btn primary" type="button" data-act="closeModal">J\'ai compris</button></div>')},
 async remind(){try{const ok=await askNotif();$("#rem").hidden=ok;toast(ok?"Rappels activés.":"Rappels refusés.");render()}catch(e){toast("Impossible d'activer les rappels.")}},
 newTheme(el){themeForm({parent:(el&&el.dataset&&el.dataset.parent)||""})},
 openTheme(el){const t=thm(el.dataset.id);if(t)themeForm(t)},
 themesMenu(el){const r=el.getBoundingClientRect(),d=document.createElement("div");d.className="menu card";d.setAttribute("role","menu");d.style.cssText="left:"+Math.max(10,Math.min(r.left+r.width/2-120,innerWidth-250))+"px;bottom:"+(innerHeight-r.top+10)+"px;max-height:60vh;overflow:auto;min-width:230px";
  d.innerHTML='<button type="button" role="menuitem" data-act="nav" data-v="themes">'+I("tag")+'Tous les thèmes</button>'+thTree().map(o=>'<button type="button" role="menuitem" data-act="themeOpen" data-id="'+esc(o.t.id)+'" style="padding-left:'+(12+16*o.d)+'px"><span class="tdot" style="background:'+esc(o.t.color||"#6E7B8B")+'"></span>'+esc(o.t.name)+'</button>').join("");document.body.appendChild(d)},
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
 fList(el){S.f.list=el.dataset.v;render()},
 fWho(el){S.f.who=el.dataset.v;render()},
 fDone(){savePref("showDone",!pref("showDone"))},
 async deskAuto(){try{await setAuto(!Desk.auto)}catch(e){toast("Réglage impossible sur cet ordinateur.")}render()},
 async deskUpdate(){const p=installUpdate();render();try{await p}catch(e){toast("Mise à jour impossible. Vérifiez votre connexion Internet, puis réessayez.")}render()},
 dictate(){
  if(desktop){qa.focus();return toast(mac?"Cliquez dans la barre d'ajout, puis utilisez la dictée du Mac (Édition → Démarrer la dictée).":"Appuyez sur Windows + H pour dicter dans la barre d'ajout, puis sur Entrée.")}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR)return toast("La dictée n'est pas disponible ici. Utilisez le micro de votre clavier dans la barre d'ajout.");
  if(S.rec){S.rec.stop();return}
  const r=new SR();r.lang="fr-FR";r.interimResults=true;r.maxAlternatives=1;let fin="";
  r.onresult=e=>{let t="";for(let i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;fin=t;qa.value=t;qa.dispatchEvent(new Event("input"))};
  r.onerror=e=>toast(e.error==="not-allowed"||e.error==="service-not-allowed"?"Micro refusé : autorisez-le dans le navigateur ou l'application.":e.error==="no-speech"?"Je n'ai rien entendu.":e.error==="network"?"La dictée a besoin d'une connexion Internet.":"Dictée impossible ("+e.error+").");
  r.onend=()=>{S.rec=null;$("#mic").classList.remove("on");if(fin.trim()){const o=parseVoice(fin);qa.value="";$("#qprev").innerHTML="";if(o.title)voiceForm(o);else toast("Je n'ai pas compris, réessayez.")}};
  S.rec=r;$("#mic").classList.add("on");toast("Je vous écoute… dites par exemple : « rendez-vous dentiste demain à 14 h 30, priorité haute »");
  try{r.start()}catch(e){S.rec=null;$("#mic").classList.remove("on")}},
 search(){modal('<div class="srch"><input class="in" id="sq" placeholder="Rechercher une tâche, une note, un thème…" autocomplete="off" aria-label="Rechercher"><div id="sres" class="sres"></div></div>');const i=$("#sq");$("#sres").innerHTML=srHtml("");i.focus();i.addEventListener("input",()=>{$("#sres").innerHTML=srHtml(i.value)})},
 srOpen(el){const k=el.dataset.k,id=el.dataset.id;closeModal();
  if(k==="theme"){S.view="themes";S.theme=id;$("#scroll").scrollTop=0;render();return}
  if(k==="event"){const e=S.events.find(x=>x.id===id);if(e)eventForm(e);return}
  const t=S.tasks.find(x=>x.id===id);if(t)taskForm(t)},
 cmtAdd(){const i=$("#f-cmt");if(!i)return;const txt=i.value.trim();if(!txt)return;
  const col=i.dataset.src==="events"?"events":"tasks",it=S[col].find(x=>x.id===i.dataset.id);if(!it)return;
  const c={by:S.uid,t:txt,at:Date.now()},arr=(it.comments||[]).concat([c]);it.comments=arr;
  W(Store.append(col,it.id,"comments",c,it.priv));$("#cmts").insertAdjacentHTML("beforeend",cmtRow(c));i.value="";i.focus()},
 shop(){const t=S.tasks.find(x=>!x.priv&&x.kind==="list"&&norm(x.title).trim()==="liste de courses");
  if(t){taskForm(t);return}
  const l=S.lists.find(x=>norm(x.name)==="courses");taskForm({kind:"list",title:"Liste de courses",list:l?l.id:"",vis:"shared"})},
 famTasks(el){S.f.who=el.dataset.id;S.f.list="all";S.view="tasks";$("#scroll").scrollTop=0;render()},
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
 navVis(el){const k=el.dataset.v,h=navHid(),i=h.indexOf(k);if(i>=0)h.splice(i,1);else{if(NAV.length-h.length<=1)return toast("Gardez au moins un onglet affiché.");h.push(k)}savePref("navHidden",h)},
 navMove(el){const k=el.dataset.v,d=+el.dataset.d,o=navList().map(n=>n[0]),i=o.indexOf(k),j=i+d;if(i<0||j<0||j>=o.length)return;o.splice(i,1);o.splice(j,0,k);savePref("navOrder",o)},
 setPref(el){savePref(el.dataset.k,!pref(el.dataset.k))},
 calMove(el){const v=Number(el.dataset.v);if(S.calMode==="week"){S.wk=addD(S.wk||mondayOf(S.sel||TODAY()),7*v);S.sel=addD(S.sel||TODAY(),7*v);render();return}const d=pd(S.cal);d.setMonth(d.getMonth()+v);S.cal=ymd(d).slice(0,8)+"01";render()},
 calToday(){S.cal=TODAY().slice(0,8)+"01";S.sel=TODAY();S.wk=mondayOf(TODAY());render()},
 selDay(el){S.sel=el.dataset.d;render()},
 seedLists(){["Courses","Maison","École","Perso"].forEach((n,i)=>put("lists",rid(),{name:n,at:Date.now()+i},false))},
 editProfile(){profileForm(false)},
 theme(){const r=document.documentElement,c=r.dataset.theme||"auto",n=c==="auto"?"dark":c==="dark"?"light":"auto";if(n==="auto")delete r.dataset.theme;else r.dataset.theme=n;try{localStorage.setItem("foyer:theme",n)}catch(e){}toast("Thème : "+({auto:"automatique",dark:"sombre",light:"clair"})[n])},
 menu(el){menu(el)},
 closeModal(){closeModal()},
 scrim(el,e){if(e.target===el&&!el.dataset.locked)closeModal()},
 pick(el){if(el.dataset.m)el.setAttribute("aria-pressed",el.getAttribute("aria-pressed")!=="true");else{document.querySelectorAll('#layer [data-g="'+el.dataset.g+'"]').forEach(b=>b.setAttribute("aria-pressed","false"));el.setAttribute("aria-pressed","true")}},
 del(el){if(!el.dataset.armed){el.dataset.armed="1";el.textContent="Confirmer la suppression";return}
  if(el.dataset.k==="themes"){closeModal();themeCascade(el.dataset.id);return}
  {const kk=el.dataset.k;if(kk==="tasks"||kk==="events"||kk==="habits"){const o=S[kk].find(x=>x.id===el.dataset.id);if(o)toTrash(kk,o,null,true)}}
  W(Store.del(el.dataset.k,el.dataset.id,el.dataset.p==="1"));if(el.dataset.k==="lists"){S.tasks.filter(t=>t.list===el.dataset.id).forEach(t=>W(Store.upd("tasks",t.id,{list:""},t.priv)));if(S.f.list===el.dataset.id)S.f.list="all";if(S.cat===el.dataset.id)S.cat="all"}closeModal()}
};
Object.keys(SAVE).forEach(k=>{A[k]=el=>SAVE[k](el.dataset.id||"")});
A.openList=el=>{const l=S.lists.find(x=>x.id===el.dataset.id);if(l)listForm(l)};
