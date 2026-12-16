/* Morceaux communs aux vues : lignes, sections, filtres. */
import { I, REP, TODAY, dueLabel, esc } from "../core/utils.js";
import { S, doneOk, pref } from "../core/state.js";
import { av, avs, checked, dkey, listName, streak, thPill } from "../core/model.js";

/* Vues */
const vis=x=>S.scope==="all"||(S.scope==="priv"?!!x.priv:!x.priv);
export const T=()=>S.tasks.filter(vis),E=()=>S.events.filter(vis),H=()=>S.habits.filter(vis);
export const lk=()=>'<span class="pill">'+I("lock")+'Perso</span>';
export const typeCls=x=>{const k=x.kind||"task";return k==="event"?"event":k==="list"?"list":k==="note"?"note":"task"};
const tIcon=k=>I(k==="list"?"listi":k==="note"?"note":"tasks");
const grip=()=>'<span class="grip" title="Glisser pour déplacer">'+I("grip")+'</span>';
export function dayItems(d,raw){
 const ev=(raw?S.events:E()).filter(e=>e.date===d);
 const tk=(raw?S.tasks:T()).filter(x=>x.due===d&&(!x.done||(pref("showDone")&&doneOk(x))));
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
 if(k==="list")body=its.length?'<ul class="its">'+its.map((it,i)=>'<li class="'+(it.d?"on":"")+'"><button type="button" class="chk sm'+(it.d?" on":"")+'" data-act="toggleItem" data-id="'+id+'" data-i="'+i+'" aria-label="'+esc(it.t)+'">'+I("check")+'</button><span>'+esc(it.t)+'</span></li>').join("")+'</ul>':'<p class="np">Aucun élément. Touchez pour en ajouter.</p>';
 if(k==="list")body+='<input class="liadd" data-liadd="'+id+'" placeholder="+ Ajouter un élément" autocomplete="off" aria-label="Ajouter un élément">';
 return'<div class="row it k-'+typeCls(t)+(t.done?" done":"")+'" role="button" tabindex="0" data-act="openTask" data-id="'+id+'"'+(t.done?"":' data-drag="task"')+' style="align-items:flex-start">'+(t.done?"":grip())+'<span class="time">'+(t.time?esc(t.time):'<span class="ti">'+tIcon(k)+'</span>')+'</span><span class="bar2"></span>'+lead+'<div class="t"><b>'+esc(t.title)+'</b>'+(m.length?'<small>'+m.join("")+'</small>':"")+body+'</div>'+(t.who?av(t.who,26):"")+rdel("tasks",t)+'</div>'}
export function eventRow(e,hid){
 const sm=(e.priv?lk():"")+(e.theme&&e.theme!==hid?thPill(e.theme):"")+(e.end?'<span>'+esc(e.time)+" – "+esc(e.end)+'</span>':"")+(e.place?'<span>'+esc(e.place)+'</span>':"")+(e.comments&&e.comments.length?'<span class="pill">'+I("msg")+e.comments.length+'</span>':"");
 return'<div class="row it k-event" role="button" tabindex="0" data-act="openEvent" data-drag="event" data-id="'+esc(e.id)+'" style="align-items:flex-start">'+grip()+'<span class="time">'+(e.time?esc(e.time):"Jour")+'</span><span class="bar2"></span><span class="sp22"></span><div class="t"><b>'+esc(e.title)+'</b>'+(sm?'<small>'+sm+'</small>':"")+'</div>'+(e.priv?"":avs(e.who,24))+rdel("events",e)+'</div>'}
export const rowFor=x=>x.kind==="event"?eventRow(x):taskRow(x,{hideDue:true});
export function habitToggle(h,d){
 const on=checked(h.id,d,S.uid);
 return'<div class="row'+(on?" done":"")+'" role="button" tabindex="0" data-act="toggleHabit" data-id="'+esc(h.id)+'" data-d="'+d+'"><span class="chk'+(on?" on":"")+'">'+I("check")+'</span><div class="t"><b>'+esc(h.name)+'</b><small>'+I("flame").replace('class="ic"','class="ic" style="width:13px;height:13px"')+' '+streak(h,S.uid)+' j de suite</small></div>'+(h.priv?lk():avs(h.who,22))+'</div>'}
export const section=(title,count,body,extra)=>'<section class="sec"><h2>'+esc(title)+(count!=null?' <span class="c">'+count+'</span>':"")+'<span class="sp"></span>'+(extra||"")+'</h2>'+body+'</section>';
export const listBox=a=>'<div class="card list">'+a+'</div>';
