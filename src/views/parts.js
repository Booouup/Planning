/* Morceaux communs aux vues : lignes, sections, filtres. */
import { ETI, I, REP, TODAY, dueLabel, esc, etype, ymd } from "../core/utils.js";
import { S, doneOk, pref } from "../core/state.js";
import { av, avs, checked, dkey, listName, nextDue, streak, thDesc, thPill, thTreeV, thm, whoOf, prioTag } from "../core/model.js";

/* Vues */
const vis=x=>S.scope==="all"||(S.scope==="priv"?!!x.priv:!x.priv);
export function tabsT(){const m=S.view==="today"||S.view==="tasks"?"today":S.calMode==="week"?"week":"month";return'<div class="seg tmode" role="group" aria-label="Affichage des tâches" style="height:40px;margin-bottom:14px">'+[["today","Le récap"],["week","Semaine"],["month","Mois"]].map(x=>'<button type="button" data-act="tMode" data-v="'+x[0]+'" aria-pressed="'+(m===x[0])+'">'+x[1]+'</button>').join("")+'</div>'}
/* Filtre commun (étiquette et personne) : deux boutons qui déroulent leur rangée, valable pour Aujourd'hui, Semaine, Mois, Toutes, Priorités et Thèmes */
/* Filtre par type d'élément */
export const TYPES=[["task","Tâches"],["list","Listes à cocher"],["note","Notes"],["rdv","Rendez-vous"],["anniv","Anniversaires"],["sortie","Sorties"]];
/* Filtre par thème : le thème choisi et tous ses sous-thèmes */
/* Filtres à choix multiples : fl(k) = liste des choix cochés ([] = tout). Les anciennes valeurs texte restent comprises. */
export const fl=k=>{const v=S.f[k];return Array.isArray(v)?v:(v&&v!=="all"?[v]:[])};
const fnm=(k,all,nm)=>{const a=fl(k);return !a.length?all:a.length===1?nm(a[0]):a.length+" choix"};
export const okL=x=>{const a=fl("list");return !a.length||a.indexOf(x.list)>=0};
export const okW=x=>{const a=fl("who"),w=whoOf(x);return !a.length||!w.length||w.some(i=>a.indexOf(i)>=0)};
export const okTh=x=>{const a=fl("theme");return !a.length||a.some(t=>!!thDesc(t)[x.theme])};
export const okT=x=>{const a=fl("type");return !a.length||a.indexOf(typeCls(x))>=0};
export const CCN={type:"Types",prio:"Priorités",theme:"Thèmes"};
export function filterBar(){const f=S.f;let h="";
 const lname=fnm("list","Toutes",i=>(S.lists.find(l=>l.id===i)||{}).name||"?"),wname=fnm("who","Tout le monde",i=>(S.members.find(m=>m.id===i)||{}).name||"?"),chev=I("chev").replace('class="ic"','class="ic" style="width:14px;height:14px"'),tname=fnm("type","Tous",i=>(TYPES.find(o=>o[0]===i)||[0,"?"])[1]),thname=fnm("theme","Tous",i=>thm(i)?thm(i).name:"?"),sl=fl("list"),sth=fl("theme"),sty=fl("type"),swh=fl("who");
 const lstRow='<div class="tabs" role="group" aria-label="Étiquettes (plusieurs choix possibles)"><button class="chip" aria-pressed="'+!sl.length+'" data-act="fTog" data-k="list" data-v="all" type="button">Toutes</button>'+S.lists.map(l=>sl.length===1&&sl[0]===l.id?'<button class="chip" aria-pressed="true" aria-haspopup="menu" data-act="listMenu" data-id="'+esc(l.id)+'" type="button">'+esc(l.name)+I("chev").replace('class="ic"','class="ic" style="width:14px;height:14px"')+'</button>':'<button class="chip" aria-pressed="'+(sl.indexOf(l.id)>=0)+'" data-act="fTog" data-k="list" data-v="'+esc(l.id)+'" type="button">'+esc(l.name)+'</button>').join("")+'<button class="chip" data-act="newList" type="button">'+I("plus")+'Étiquette</button></div>';
 h+='<div class="tabs toolbar fbar"><div class="tabs" style="margin:0"><button class="chip" aria-pressed="'+(S.fo==="type")+'" aria-expanded="'+(S.fo==="type")+'" data-act="fOpen" data-v="type" type="button">'+I("tag")+'<span class="fl">Type : '+esc(tname)+'</span>'+chev+'</button><button class="chip" aria-pressed="'+(S.fo==="who")+'" aria-expanded="'+(S.fo==="who")+'" data-act="fOpen" data-v="who" type="button">'+I("users")+'<span class="fl">Pour : '+esc(wname)+'</span>'+chev+'</button><button class="chip" aria-pressed="'+(S.fo==="theme")+'" aria-expanded="'+(S.fo==="theme")+'" data-act="fOpen" data-v="theme" type="button">'+I("layers")+'<span class="fl">Thème : '+esc(thname)+'</span>'+chev+'</button><button class="chip" aria-pressed="'+(S.fo==="list")+'" aria-expanded="'+(S.fo==="list")+'" data-act="fOpen" data-v="list" type="button">'+I("listi")+'<span class="fl">Étiquette : '+esc(lname)+'</span>'+chev+'</button></div><span class="fgrp"><button class="chip" data-act="ccMenu" type="button" aria-haspopup="menu">'+I("palette")+'<span class="fl">Couleurs : '+esc(CCN[pref("colorCode")]||CCN.type)+'</span></button><button class="chip" aria-pressed="'+!!pref("showDone")+'" data-act="fDone" type="button" title="Toucher pour '+(pref("showDone")?"masquer":"afficher")+' les terminées"><span class="fl">Terminées : '+(pref("showDone")?"affichées":"masquées")+'</span></button></span></div>';
 if(S.fo==="list")h+=lstRow;
 if(S.fo==="theme")h+='<div class="tabs" role="group" aria-label="Thèmes et sous-thèmes (plusieurs choix possibles)"><button class="chip" aria-pressed="'+!sth.length+'" data-act="fTog" data-k="theme" data-v="all" type="button">Tous</button>'+thTreeV().map(o=>'<button class="chip'+(o.d?" subth":"")+'" aria-pressed="'+(sth.indexOf(o.t.id)>=0)+'" data-act="fTog" data-k="theme" data-v="'+esc(o.t.id)+'" type="button" style="'+(o.d?"margin-left:"+Math.min(o.d,3)*10+"px;":"")+'--c:'+esc(o.t.color||"#6E7B8B")+'">'+(o.d?"↳ ":"")+esc(o.t.name)+'</button>').join("")+'</div>';
 if(S.fo==="type")h+='<div class="tabs" role="group" aria-label="Types d\'éléments (plusieurs choix possibles)"><button class="chip" aria-pressed="'+!sty.length+'" data-act="fTog" data-k="type" data-v="all" type="button">Tous</button>'+TYPES.map(o=>'<button class="chip k-'+o[0]+'" aria-pressed="'+(sty.indexOf(o[0])>=0)+'" data-act="fTog" data-k="type" data-v="'+o[0]+'" type="button">'+o[1]+'</button>').join("")+'</div>';
 if(S.fo==="who")h+='<div class="tabs" role="group" aria-label="Personnes (plusieurs choix possibles)"><button class="chip" aria-pressed="'+!swh.length+'" data-act="fTog" data-k="who" data-v="all" type="button">Tout le monde</button>'+S.members.map(m=>'<button class="chip" aria-pressed="'+(swh.indexOf(m.id)>=0)+'" data-act="fTog" data-k="who" data-v="'+esc(m.id)+'" type="button">'+av(m.id,18)+esc(m.name)+'</button>').join("")+'</div>';
 return '<div class="fwrap">'+h+'</div>'}
const okF=x=>okL(x)&&okW(x);
export const FT=()=>T().filter(okF).filter(okT).filter(okTh);
/* Tâche terminée à garder visible dans sa carte (réglage « Afficher les tâches terminées » + période) ; elle passe à la fin de la carte */
export const dnk=x=>!!(x.done&&x.kind!=="note"&&pref("showDone")&&doneOk(x));
export const dnRecent=(a,b)=>(b.doneAt||0)-(a.doneAt||0);
export const FE=()=>E().filter(okT).filter(okTh).filter(e=>okL(e)&&okW(e));
/* Anniversaires : ils reviennent chaque année à la même date (copies pour l'année passée, l'année en cours et les deux suivantes) */
const repOf=e=>e.repeat===undefined?(etype(e)==="anniv"?"yearly":""):e.repeat;
const rec=e=>{const rp=repOf(e);if(!rp||!e.date)return[e];
 if(rp!=="yearly"){const t0=new Date(),a=ymd(new Date(t0.getFullYear(),t0.getMonth()-3,1)),b=ymd(new Date(t0.getFullYear()+1,t0.getMonth()+6,1)),out=[e];let d=e.date;for(let i=0;i<3000;i++){const n=nextDue(d,rp);if(!n||n<=d||n>b)break;d=n;if(d>=a)out.push(Object.assign({},e,{date:d,occ:1}))}return out}
 const y0=+e.date.slice(0,4),md=e.date.slice(4),y=new Date().getFullYear(),out=[e];for(let k=Math.max(y-1,y0+1);k<=y+2;k++){let d=k+md;if(md==="-02-29"&&new Date(k,1,29).getMonth()!==1)d=k+"-02-28";out.push(Object.assign({},e,{date:d,occ:1}))}return out};
export const T=()=>S.tasks.filter(vis),E=()=>S.events.filter(vis).flatMap(rec),H=()=>S.habits.filter(vis);
export const lk=()=>'<span class="pill">'+I("lock")+'Privé</span>';
/* Code couleurs des bulles : chaque bulle porte la couleur de sa priorité (--cq : haute rouge, moyenne orange, basse jaune clair, aucune gris, comme dans le formulaire) et de son thème (--ct) ; le CSS choisit laquelle utiliser selon le réglage « colorCode » */
const PRC={3:"#D64545",2:"#F08A24",1:"#F2D673",0:"#8A93A0"};
export const ccVars=x=>{const th=thm(x.theme);return"--cq:"+(PRC[x.prio||0]||PRC[0])+";--ct:"+((th&&th.color)||"#8A93A0")+";"};
export const typeCls=x=>{const k=x.kind||"task";return k==="event"?etype(x):k==="list"?"list":k==="note"?"note":"task"};
const tIcon=k=>I(k==="list"?"listi":k==="note"?"note":"tasks");
const grip=()=>'<span class="grip" title="Glisser pour déplacer">'+I("grip")+'</span>';
/* all = vues semaine/mois : les tâches terminées sont toujours affichées (sans tenir compte de la période) */
/* Carte résumé : nombre de tâches à faire, rendez-vous, sorties, anniversaires parmi une liste d'éléments (jour, semaine ou mois) */
export function summaryCard(items){
 const ne=k=>items.filter(x=>x.kind==="event"&&etype(x)===k).length,todo=items.filter(x=>x.kind!=="event"&&x.kind!=="note"&&!x.done).length;
 const pl=(n,u,v)=>'<div><b>'+n+'</b><span>'+(n>1?v:u)+'</span></div>';
 return'<div class="card tsum">'+pl(todo,"tâche à faire","tâches à faire")+pl(ne("rdv"),"rendez-vous","rendez-vous")+pl(ne("sortie"),"sortie","sorties")+pl(ne("anniv"),"anniversaire","anniversaires")+'</div>'}
export function dayItems(d,raw,all){
 const ev=(raw?S.events:FE()).filter(e=>e.date===d);
 const tk=(raw?S.tasks:FT()).filter(x=>x.due===d&&(!x.done||all||(pref("showDone")&&doneOk(x))));
 return ev.concat(tk).sort((a,b)=>(!!a.done-!!b.done)||dkey(a)-dkey(b)||(a.id<b.id?-1:1))}
/* Icône commentaire de la bulle : ouvre les commentaires de l'élément (et permet d'en ajouter) ; pas pour les éléments privés */
const cmtBtn=(col,x)=>x.priv?"":'<button type="button" class="cmb'+(x.comments&&x.comments.length?" has":"")+'" data-act="cmtOpen" data-k="'+col+'" data-id="'+esc(x.id)+'" aria-label="Commentaires'+(x.comments&&x.comments.length?" ("+x.comments.length+")":"")+'" title="Commentaires">'+I("msg")+(x.comments&&x.comments.length?'<b>'+x.comments.length+'</b>':"")+'</button>';
/* Droite de la bulle : personnes, commentaire, éclair, toujours dans les mêmes colonnes */
/* (sans icône commentaire — éléments privés, anniversaires — on ne réserve pas les colonnes, pour laisser la place au texte) */
export const side=(who,cmt,x)=>{const p=prioTag(x);return'<span class="bside">'+who+(cmt?'<span class="sc">'+cmt+'</span><span class="sp">'+p+'</span>':p)+'</span>'};
const rdel=(col,x)=>'<button type="button" class="rdel" data-act="rowDel" data-k="'+col+'" data-p="'+(x.priv?1:0)+'" data-id="'+esc(x.id)+'" aria-label="Supprimer">'+I("trash")+'</button>';
export function taskRow(t,o){
 o=o||{};const k=t.kind||"task",its=t.items||[],late=k!=="note"&&!t.done&&t.due&&t.due<TODAY();const m=[];
  if(t.theme&&o.hideTheme!==t.theme)m.push(thPill(t.theme));
 if(k==="list")m.push('<span class="pill acc">'+its.filter(i=>i.d).length+"/"+its.length+'</span>');
 if(t.due&&!o.hideDue)m.push('<span class="pill'+(late?" late":"")+'">'+esc(dueLabel(t.due))+'</span>');
 const ln=listName(t.list);if(ln&&!o.hideList)m.push('<span class="pill">'+esc(ln)+'</span>');
 if(t.repeat)m.push('<span class="pill acc">'+esc(REP[t.repeat]||"")+'</span>');
  const id=esc(t.id);
 const lead=k==="note"?'<span class="sp22"></span>':'<div class="lead"><button type="button" class="chk p'+(t.prio||0)+'" data-act="toggleTask" data-id="'+id+'" aria-label="'+(t.done?"Rouvrir":"Terminer")+'"></button></div>';
 let body="";
 if(k==="note"&&t.notes)body='<p class="np">'+esc(t.notes)+'</p>';
 return'<div class="row it k-'+typeCls(t)+(t.done?" done":"")+'" role="button" tabindex="0" data-act="openTask" data-id="'+id+'"'+(t.done?"":' data-drag="task"')+' style="align-items:flex-start;'+ccVars(t)+'">'+(t.done?"":grip())+'<span class="time"><span class="ti">'+tIcon(k)+'</span></span>'+'</span><span class="bar2"></span>'+lead+'<div class="t"><b>'+esc(t.title)+(t.time?'<span class="ttm">'+esc(t.time)+'</span>':"")+'</b>'+(m.length?'<small>'+m.join("")+'</small>':"")+body+'</div>'+side(t.priv?lk():avs(whoOf(t),26),cmtBtn("tasks",t),t)+rdel("tasks",t)+'</div>'}
export function eventRow(e,hid,showDate){
 const sm=(showDate&&e.date?'<span class="pill">'+esc(dueLabel(e.date))+'</span>':"")+(e.theme&&e.theme!==hid?thPill(e.theme):"")+(e.end?'<span>'+esc(e.time)+" – "+esc(e.end)+'</span>':"")+(e.place?'<span>'+esc(e.place)+'</span>':"")+(e.comments&&e.comments.length?'<span class="pill">'+I("msg")+e.comments.length+'</span>':"");
 return'<div class="row it k-'+typeCls(e)+'" role="button" tabindex="0" data-act="openEvent"'+(e.occ?"":' data-drag="event"')+' data-id="'+esc(e.id)+'" style="align-items:flex-start;'+ccVars(e)+'">'+grip()+'<span class="time"><span class="ti">'+I(ETI[etype(e)])+'</span></span><span class="bar2"></span><span class="sp22"></span><div class="t"><b>'+esc(e.title)+(e.time?'<span class="ttm">'+esc(e.time)+'</span>':"")+'</b>'+(sm?'<small>'+sm+'</small>':"")+'</div>'+side(e.priv?lk():avs(e.who,24),cmtBtn("events",e),e)+rdel("events",e)+'</div>'}
export const rowFor=x=>x.kind==="event"?eventRow(x):taskRow(x,{hideDue:true});
export function habitToggle(h,d){
 const on=checked(h.id,d,S.uid);
 return'<div class="row'+(on?" done":"")+'" role="button" tabindex="0" data-act="toggleHabit" data-id="'+esc(h.id)+'" data-d="'+d+'"><span class="chk'+(on?" on":"")+'">'+I("check")+'</span><div class="t"><b>'+esc(h.name)+'</b><small>'+I("flame").replace('class="ic"','class="ic" style="width:13px;height:13px"')+' '+streak(h,S.uid)+' j de suite</small></div>'+(h.priv?lk():avs(h.who,22))+'</div>'}
/* Carte « En retard » : types d'éléments affichés (par défaut tâches et listes à cocher) */
export const LATE_T=[["task","Tâches"],["list","Listes à cocher"],["note","Notes"]];
export const lateTypes=()=>{const v=pref("lateTypes");return Array.isArray(v)?v:["task","list"]};
export const lateOk=x=>lateTypes().indexOf(typeCls(x))>=0;
export const lateBtn=()=>'<button class="btn sm" data-act="lateMenu" type="button" aria-haspopup="menu">'+I("listi")+'Types</button>';
export const section=(title,count,body,extra)=>'<section class="sec"><h2>'+esc(title)+(count!=null?' <span class="c">'+count+'</span>':"")+'<span class="sp"></span>'+(extra||"")+'</h2>'+body+'</section>';
export const listBox=a=>'<div class="card list">'+a+'</div>';
