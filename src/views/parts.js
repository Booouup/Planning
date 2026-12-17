/* Morceaux communs aux vues : lignes, sections, filtres. */
import { I, REP, TODAY, addD, dueLabel, esc } from "../core/utils.js";
import { S, doneOk, pref } from "../core/state.js";
import { av, avs, checked, dkey, listName, streak, thPill, thm } from "../core/model.js";

/* Vues */
const vis=x=>S.scope==="all"||(S.scope==="priv"?!!x.priv:!x.priv);
export function tabsT(){const m=S.view==="today"?"today":S.view==="tasks"?"all":S.calMode==="week"?"week":"month";return'<div class="seg tmode" role="group" aria-label="Affichage des tâches" style="height:40px;margin-bottom:14px">'+[["today","Aujourd\'hui"],["week","Semaine"],["month","Mois"],["all","Toutes"]].map(x=>'<button type="button" data-act="tMode" data-v="'+x[0]+'" aria-pressed="'+(m===x[0])+'">'+x[1]+'</button>').join("")+'</div>'}
/* Filtre commun (étiquette et personne) : deux boutons qui déroulent leur rangée, valable pour Aujourd'hui, Semaine, Mois, Toutes, Priorités et Thèmes */
export const CCN={type:"Types",prio:"Priorités",theme:"Thèmes"};
export function filterBar(){const f=S.f;let h="";
 const lname=f.list==="all"?"Toutes":((S.lists.find(l=>l.id===f.list)||{}).name||"Toutes"),wname=f.who==="all"?"Tout le monde":((S.members.find(m=>m.id===f.who)||{}).name||"Tout le monde"),chev=I("chev").replace('class="ic"','class="ic" style="width:14px;height:14px"');
 const lstRow='<div class="tabs" role="group" aria-label="Étiquettes"><button class="chip" aria-pressed="'+(f.list==="all")+'" data-act="fList" data-v="all" type="button">Toutes</button>'+S.lists.map(l=>f.list===l.id?'<button class="chip" aria-pressed="true" aria-haspopup="menu" data-act="listMenu" data-id="'+esc(l.id)+'" type="button">'+esc(l.name)+I("chev").replace('class="ic"','class="ic" style="width:14px;height:14px"')+'</button>':'<button class="chip" aria-pressed="false" data-act="fList" data-v="'+esc(l.id)+'" type="button">'+esc(l.name)+'</button>').join("")+'<button class="chip" data-act="newList" type="button">'+I("plus")+'Étiquette</button>'+'</div>';
 h+='<div class="tabs toolbar fbar"><div class="tabs" style="margin:0"><button class="chip" aria-pressed="'+(S.fo==="list")+'" aria-expanded="'+(S.fo==="list")+'" data-act="fOpen" data-v="list" type="button">'+I("listi")+'<span class="fl">Étiquette : '+esc(lname)+'</span>'+chev+'</button><button class="chip" aria-pressed="'+(S.fo==="who")+'" aria-expanded="'+(S.fo==="who")+'" data-act="fOpen" data-v="who" type="button">'+I("users")+'<span class="fl">Pour : '+esc(wname)+'</span>'+chev+'</button></div><span class="fgrp"><button class="chip" data-act="ccMenu" type="button" aria-haspopup="menu">'+I("palette")+'<span class="fl">Couleurs : '+esc(CCN[pref("colorCode")]||CCN.type)+'</span></button><button class="chip" aria-pressed="'+!!pref("showDone")+'" data-act="fDone" type="button">Terminées</button></span></div>';
 if(S.fo==="list")h+=lstRow;
 if(S.fo==="who")h+='<div class="tabs" role="group" aria-label="Personnes"><button class="chip" aria-pressed="'+(f.who==="all")+'" data-act="fWho" data-v="all" type="button">Tout le monde</button>'+S.members.map(m=>'<button class="chip" aria-pressed="'+(f.who===m.id)+'" data-act="fWho" data-v="'+esc(m.id)+'" type="button">'+av(m.id,18)+esc(m.name)+'</button>').join("")+'</div>';
 return '<div class="fwrap">'+h+'</div>'}
const okF=x=>(S.f.list==="all"||x.list===S.f.list)&&(S.f.who==="all"||x.who===S.f.who);
export const FT=()=>T().filter(okF);
export const FE=()=>E().filter(e=>S.f.list==="all"&&(S.f.who==="all"||!e.who||!e.who.length||e.who.indexOf(S.f.who)>=0));
export const T=()=>S.tasks.filter(vis),E=()=>S.events.filter(vis),H=()=>S.habits.filter(vis);
export const lk=()=>'<span class="pill">'+I("lock")+'Privé</span>';
/* Code couleurs des bulles : chaque bulle porte sa couleur de priorité (--cq, cadrans de la matrice) et de thème (--ct) ; le CSS choisit laquelle utiliser selon le réglage « colorCode » */
export const ccVars=x=>{const imp=(x.prio||0)>=Number(pref("impMin")),d=x.kind==="event"?x.date:x.due,urg=!!d&&d<=addD(TODAY(),Number(pref("urgentDays"))),q=imp?(urg?"#D64545":"#F2D673"):(urg?"#F08A24":"#8A93A0"),th=thm(x.theme);return"--cq:"+q+";--ct:"+((th&&th.color)||"#8A93A0")+";"};
export const typeCls=x=>{const k=x.kind||"task";return k==="event"?"event":k==="list"?"list":k==="note"?"note":"task"};
const tIcon=k=>I(k==="list"?"listi":k==="note"?"note":"tasks");
const grip=()=>'<span class="grip" title="Glisser pour déplacer">'+I("grip")+'</span>';
export function dayItems(d,raw){
 const ev=(raw?S.events:FE()).filter(e=>e.date===d);
 const tk=(raw?S.tasks:FT()).filter(x=>x.due===d&&(!x.done||(pref("showDone")&&doneOk(x))));
 return ev.concat(tk).sort((a,b)=>dkey(a)-dkey(b)||(a.id<b.id?-1:1))}
const rdel=(col,x)=>'<button type="button" class="rdel" data-act="rowDel" data-k="'+col+'" data-p="'+(x.priv?1:0)+'" data-id="'+esc(x.id)+'" aria-label="Supprimer">'+I("trash")+'</button>';
export function taskRow(t,o){
 o=o||{};const k=t.kind||"task",its=t.items||[],late=k!=="note"&&!t.done&&t.due&&t.due<TODAY();const m=[];
 if(t.priv)m.push(lk());
 if(t.theme&&o.hideTheme!==t.theme)m.push(thPill(t.theme));
 if(k==="list")m.push('<span class="pill acc">'+its.filter(i=>i.d).length+"/"+its.length+'</span>');
 if(t.due&&!o.hideDue)m.push('<span class="pill'+(late?" late":"")+'">'+esc(dueLabel(t.due))+'</span>');
 const ln=listName(t.list);if(ln&&!o.hideList)m.push('<span class="pill">'+esc(ln)+'</span>');
 if(t.repeat)m.push('<span class="pill acc">'+esc(REP[t.repeat]||"")+'</span>');
 if(t.comments&&t.comments.length)m.push('<span class="pill">'+I("msg")+t.comments.length+'</span>');
 const id=esc(t.id);
 const lead=k==="note"?'<span class="sp22"></span>':'<div style="padding-top:1px"><button type="button" class="chk p'+(t.prio||0)+'" data-act="toggleTask" data-id="'+id+'" aria-label="'+(t.done?"Rouvrir":"Terminer")+'">'+I("check")+'</button></div>';
 let body="";
 if(k==="note"&&t.notes)body='<p class="np">'+esc(t.notes)+'</p>';
 return'<div class="row it k-'+typeCls(t)+(t.done?" done":"")+'" role="button" tabindex="0" data-act="openTask" data-id="'+id+'"'+(t.done?"":' data-drag="task"')+' style="align-items:flex-start;'+ccVars(t)+'">'+(t.done?"":grip())+'<span class="time"><span class="ti">'+tIcon(k)+'</span></span>'+'</span><span class="bar2"></span>'+lead+'<div class="t"><b>'+esc(t.title)+(t.time?'<span class="ttm">'+esc(t.time)+'</span>':"")+'</b>'+(m.length?'<small>'+m.join("")+'</small>':"")+body+'</div>'+(t.who?av(t.who,26):"")+rdel("tasks",t)+'</div>'}
export function eventRow(e,hid,showDate){
 const sm=(e.priv?lk():"")+(showDate&&e.date?'<span class="pill">'+esc(dueLabel(e.date))+'</span>':"")+(e.theme&&e.theme!==hid?thPill(e.theme):"")+(e.end?'<span>'+esc(e.time)+" – "+esc(e.end)+'</span>':"")+(e.place?'<span>'+esc(e.place)+'</span>':"")+(e.comments&&e.comments.length?'<span class="pill">'+I("msg")+e.comments.length+'</span>':"");
 return'<div class="row it k-event" role="button" tabindex="0" data-act="openEvent" data-drag="event" data-id="'+esc(e.id)+'" style="align-items:flex-start;'+ccVars(e)+'">'+grip()+'<span class="time"><span class="ti">'+I("cal")+'</span></span><span class="bar2"></span><span class="sp22"></span><div class="t"><b>'+esc(e.title)+(e.time?'<span class="ttm">'+esc(e.time)+'</span>':"")+'</b>'+(sm?'<small>'+sm+'</small>':"")+'</div>'+(e.priv?"":avs(e.who,24))+rdel("events",e)+'</div>'}
export const rowFor=x=>x.kind==="event"?eventRow(x):taskRow(x,{hideDue:true});
export function habitToggle(h,d){
 const on=checked(h.id,d,S.uid);
 return'<div class="row'+(on?" done":"")+'" role="button" tabindex="0" data-act="toggleHabit" data-id="'+esc(h.id)+'" data-d="'+d+'"><span class="chk'+(on?" on":"")+'">'+I("check")+'</span><div class="t"><b>'+esc(h.name)+'</b><small>'+I("flame").replace('class="ic"','class="ic" style="width:13px;height:13px"')+' '+streak(h,S.uid)+' j de suite</small></div>'+(h.priv?lk():avs(h.who,22))+'</div>'}
export const section=(title,count,body,extra)=>'<section class="sec"><h2>'+esc(title)+(count!=null?' <span class="c">'+count+'</span>':"")+'<span class="sp"></span>'+(extra||"")+'</h2>'+body+'</section>';
export const listBox=a=>'<div class="card list">'+a+'</div>';
