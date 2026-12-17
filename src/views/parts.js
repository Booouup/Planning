/* Morceaux communs aux vues : lignes, sections, filtres. */
import { ETI, I, REP, TODAY, dueLabel, esc, etype, ymd } from "../core/utils.js";
import { S, doneOk, pref } from "../core/state.js";
import { av, avs, checked, dkey, listName, nextDue, streak, thDesc, thPill, thTreeV, thm, whoOf } from "../core/model.js";

/* Vues */
const vis=x=>S.scope==="all"||(S.scope==="priv"?!!x.priv:!x.priv);
export function tabsT(){const m=S.view==="today"||S.view==="tasks"?"today":S.calMode==="week"?"week":"month";return'<div class="seg tmode" role="group" aria-label="Affichage des tâches" style="height:40px;margin-bottom:14px">'+[["today","Le récap"],["week","Semaine"],["month","Mois"]].map(x=>'<button type="button" data-act="tMode" data-v="'+x[0]+'" aria-pressed="'+(m===x[0])+'">'+x[1]+'</button>').join("")+'</div>'}
/* Filtre commun (étiquette et personne) : deux boutons qui déroulent leur rangée, valable pour Aujourd'hui, Semaine, Mois, Toutes, Priorités et Thèmes */
/* Filtre par type d'élément */
export const TYPES=[["task","Tâches"],["list","Listes à cocher"],["note","Notes"],["rdv","Rendez-vous"],["anniv","Anniversaires"],["sortie","Sorties"]];
/* Filtre par thème : le thème choisi et tous ses sous-thèmes */
export const okTh=x=>{const t=S.f.theme;if(!t||t==="all")return true;return !!thDesc(t)[x.theme]};
export const okT=x=>!S.f.type||S.f.type==="all"||typeCls(x)===S.f.type;
export const CCN={type:"Types",prio:"Priorités",theme:"Thèmes"};
export function filterBar(){const f=S.f;let h="";
 const lname=f.list==="all"?"Toutes":((S.lists.find(l=>l.id===f.list)||{}).name||"Toutes"),wname=f.who==="all"?"Tout le monde":((S.members.find(m=>m.id===f.who)||{}).name||"Tout le monde"),chev=I("chev").replace('class="ic"','class="ic" style="width:14px;height:14px"'),tname=(TYPES.find(o=>o[0]===f.type)||[0,"Tous"])[1],thc=f.theme&&f.theme!=="all"?thm(f.theme):null,thname=thc?thc.name:"Tous";
 const lstRow='<div class="tabs" role="group" aria-label="Étiquettes"><button class="chip" aria-pressed="'+(f.list==="all")+'" data-act="fList" data-v="all" type="button">Toutes</button>'+S.lists.map(l=>f.list===l.id?'<button class="chip" aria-pressed="true" aria-haspopup="menu" data-act="listMenu" data-id="'+esc(l.id)+'" type="button">'+esc(l.name)+I("chev").replace('class="ic"','class="ic" style="width:14px;height:14px"')+'</button>':'<button class="chip" aria-pressed="false" data-act="fList" data-v="'+esc(l.id)+'" type="button">'+esc(l.name)+'</button>').join("")+'<button class="chip" data-act="newList" type="button">'+I("plus")+'Étiquette</button>'+'</div>';
 h+='<div class="tabs toolbar fbar"><div class="tabs" style="margin:0"><button class="chip" aria-pressed="'+(S.fo==="type")+'" aria-expanded="'+(S.fo==="type")+'" data-act="fOpen" data-v="type" type="button">'+I("tag")+'<span class="fl">Type : '+esc(tname)+'</span>'+chev+'</button><button class="chip" aria-pressed="'+(S.fo==="who")+'" aria-expanded="'+(S.fo==="who")+'" data-act="fOpen" data-v="who" type="button">'+I("users")+'<span class="fl">Pour : '+esc(wname)+'</span>'+chev+'</button><button class="chip" aria-pressed="'+(S.fo==="theme")+'" aria-expanded="'+(S.fo==="theme")+'" data-act="fOpen" data-v="theme" type="button">'+I("layers")+'<span class="fl">Thème : '+esc(thname)+'</span>'+chev+'</button><button class="chip" aria-pressed="'+(S.fo==="list")+'" aria-expanded="'+(S.fo==="list")+'" data-act="fOpen" data-v="list" type="button">'+I("listi")+'<span class="fl">Étiquette : '+esc(lname)+'</span>'+chev+'</button></div><span class="fgrp"><button class="chip" data-act="ccMenu" type="button" aria-haspopup="menu">'+I("palette")+'<span class="fl">Couleurs : '+esc(CCN[pref("colorCode")]||CCN.type)+'</span></button><button class="chip" aria-pressed="'+!!pref("showDone")+'" data-act="fDone" type="button">Terminées</button></span></div>';
 if(S.fo==="list")h+=lstRow;
 if(S.fo==="theme")h+='<div class="tabs" role="group" aria-label="Thèmes et sous-thèmes"><button class="chip" aria-pressed="'+(!thc)+'" data-act="fTheme" data-v="all" type="button">Tous</button>'+thTreeV().map(o=>'<button class="chip'+(o.d?" subth":"")+'" aria-pressed="'+(f.theme===o.t.id)+'" data-act="fTheme" data-v="'+esc(o.t.id)+'" type="button" style="'+(o.d?"margin-left:"+Math.min(o.d,3)*10+"px;":"")+'--c:'+esc(o.t.color||"#6E7B8B")+'">'+(o.d?"↳ ":"")+esc(o.t.name)+'</button>').join("")+'</div>';
 if(S.fo==="type")h+='<div class="tabs" role="group" aria-label="Types d\'éléments"><button class="chip" aria-pressed="'+(!f.type||f.type==="all")+'" data-act="fType" data-v="all" type="button">Tous</button>'+TYPES.map(o=>'<button class="chip k-'+o[0]+'" aria-pressed="'+(f.type===o[0])+'" data-act="fType" data-v="'+o[0]+'" type="button">'+o[1]+'</button>').join("")+'</div>';
 if(S.fo==="who")h+='<div class="tabs" role="group" aria-label="Personnes"><button class="chip" aria-pressed="'+(f.who==="all")+'" data-act="fWho" data-v="all" type="button">Tout le monde</button>'+S.members.map(m=>'<button class="chip" aria-pressed="'+(f.who===m.id)+'" data-act="fWho" data-v="'+esc(m.id)+'" type="button">'+av(m.id,18)+esc(m.name)+'</button>').join("")+'</div>';
 return '<div class="fwrap">'+h+'</div>'}
const okF=x=>(S.f.list==="all"||x.list===S.f.list)&&(S.f.who==="all"||!whoOf(x).length||whoOf(x).indexOf(S.f.who)>=0);
export const FT=()=>T().filter(okF).filter(okT).filter(okTh);
export const FE=()=>E().filter(okT).filter(okTh).filter(e=>(S.f.list==="all"||e.list===S.f.list)&&(S.f.who==="all"||!whoOf(e).length||whoOf(e).indexOf(S.f.who)>=0));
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
export function dayItems(d,raw){
 const ev=(raw?S.events:FE()).filter(e=>e.date===d);
 const tk=(raw?S.tasks:FT()).filter(x=>x.due===d&&(!x.done||(pref("showDone")&&doneOk(x))));
 return ev.concat(tk).sort((a,b)=>dkey(a)-dkey(b)||(a.id<b.id?-1:1))}
const rdel=(col,x)=>'<button type="button" class="rdel" data-act="rowDel" data-k="'+col+'" data-p="'+(x.priv?1:0)+'" data-id="'+esc(x.id)+'" aria-label="Supprimer">'+I("trash")+'</button>';
export function taskRow(t,o){
 o=o||{};const k=t.kind||"task",its=t.items||[],late=k!=="note"&&!t.done&&t.due&&t.due<TODAY();const m=[];
  if(t.theme&&o.hideTheme!==t.theme)m.push(thPill(t.theme));
 if(k==="list")m.push('<span class="pill acc">'+its.filter(i=>i.d).length+"/"+its.length+'</span>');
 if(t.due&&!o.hideDue)m.push('<span class="pill'+(late?" late":"")+'">'+esc(dueLabel(t.due))+'</span>');
 const ln=listName(t.list);if(ln&&!o.hideList)m.push('<span class="pill">'+esc(ln)+'</span>');
 if(t.repeat)m.push('<span class="pill acc">'+esc(REP[t.repeat]||"")+'</span>');
 if(t.comments&&t.comments.length)m.push('<span class="pill">'+I("msg")+t.comments.length+'</span>');
 const id=esc(t.id);
 const lead=k==="note"?'<span class="sp22"></span>':'<div class="lead"><button type="button" class="chk p'+(t.prio||0)+'" data-act="toggleTask" data-id="'+id+'" aria-label="'+(t.done?"Rouvrir":"Terminer")+'"></button></div>';
 let body="";
 if(k==="note"&&t.notes)body='<p class="np">'+esc(t.notes)+'</p>';
 return'<div class="row it k-'+typeCls(t)+(t.done?" done":"")+'" role="button" tabindex="0" data-act="openTask" data-id="'+id+'"'+(t.done?"":' data-drag="task"')+' style="align-items:flex-start;'+ccVars(t)+'">'+(t.done?"":grip())+'<span class="time"><span class="ti">'+tIcon(k)+'</span></span>'+'</span><span class="bar2"></span>'+lead+'<div class="t"><b>'+esc(t.title)+(t.time?'<span class="ttm">'+esc(t.time)+'</span>':"")+'</b>'+(m.length?'<small>'+m.join("")+'</small>':"")+body+'</div>'+(t.priv?lk():avs(whoOf(t),26))+rdel("tasks",t)+'</div>'}
export function eventRow(e,hid,showDate){
 const sm=(showDate&&e.date?'<span class="pill">'+esc(dueLabel(e.date))+'</span>':"")+(e.theme&&e.theme!==hid?thPill(e.theme):"")+(e.end?'<span>'+esc(e.time)+" – "+esc(e.end)+'</span>':"")+(e.place?'<span>'+esc(e.place)+'</span>':"")+(e.comments&&e.comments.length?'<span class="pill">'+I("msg")+e.comments.length+'</span>':"");
 return'<div class="row it k-'+typeCls(e)+'" role="button" tabindex="0" data-act="openEvent"'+(e.occ?"":' data-drag="event"')+' data-id="'+esc(e.id)+'" style="align-items:flex-start;'+ccVars(e)+'">'+grip()+'<span class="time"><span class="ti">'+I(ETI[etype(e)])+'</span></span><span class="bar2"></span><span class="sp22"></span><div class="t"><b>'+esc(e.title)+(e.time?'<span class="ttm">'+esc(e.time)+'</span>':"")+'</b>'+(sm?'<small>'+sm+'</small>':"")+'</div>'+(e.priv?lk():avs(e.who,24))+rdel("events",e)+'</div>'}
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
