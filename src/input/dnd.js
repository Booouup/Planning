/* Glisser-déposer. */
import { $, TODAY, addD, etype, fmt } from "../core/utils.js";
import { S, pref } from "../core/state.js";
import { cmpTask, nk, thCmp, thDesc, thKids, thPath, thm } from "../core/model.js";
import { Store } from "../store/store.js";
import { W } from "../store/mutations.js";
import { toast } from "../ui/toast.js";
import { dayItems } from "../views/parts.js";

/* Glisser-déposer : souris (glisser) ou doigt (appui long) */
export const DR={s:null,ghost:null,tm:null,tgt:null};let dragEnd=0;export const markDragEnd=()=>{dragEnd=Date.now()};
const noscroll=e=>e.preventDefault();
const dragOf=el=>{const k=el.dataset.drag,it=(k==="event"?S.events:k==="theme"?S.themes:S.tasks).find(x=>x.id===el.dataset.id);return it?{k:k,it:it}:null};
const clearMarks=()=>document.querySelectorAll(".drop,.ins-a,.ins-b").forEach(e=>e.classList.remove("drop","ins-a","ins-b"));
const dateOf=x=>x.kind==="event"?x.date:(x.due||"");
const colOf=x=>x.kind==="event"?"events":"tasks";
function canDrop(a,b){const db=dateOf(b);if(!db)return a.kind!=="event"&&(a.kind==="note")===(b.kind==="note");return true}
function dropDate(d,date){
 if(dateOf(d.it)===date)return;
 W(Store.upd(colOf(d.it),d.it.id,d.it.kind==="event"?{date:date}:{due:date},d.it.priv));
 toast("Déplacé au "+fmt(date,{day:"numeric",month:"long"}))}
function dropRow(d,t){
 const tgt=(t.col==="events"?S.events:S.tasks).find(x=>x.id===t.id);if(!tgt||!canDrop(d.it,tgt))return;
 const date=dateOf(tgt);
 let peers=date?dayItems(date,true):S.tasks.filter(x=>!x.done&&!x.due&&(x.kind==="note")===(d.it.kind==="note")).sort((a,b)=>a.kind==="note"?nk(a)-nk(b):cmpTask(a,b));
 peers=peers.filter(x=>x.id!==d.it.id);
 let i=peers.findIndex(x=>x.id===tgt.id);if(i<0)i=peers.length;i+=t.after?1:0;peers.splice(i,0,d.it);
 peers.forEach((x,n)=>{const ord=n*1000+1,patch={};if(x.ord!==ord)patch.ord=ord;
  if(x.id===d.it.id&&dateOf(x)!==date)patch[x.kind==="event"?"date":"due"]=date;
  if(Object.keys(patch).length)W(Store.upd(colOf(x),x.id,patch,x.priv))});
 if(dateOf(d.it)!==date)toast(date?"Déplacé au "+fmt(date,{day:"numeric",month:"long"}):"Déplacé dans « Sans date »")}
/* Le récap : groupes En retard, Aujourd'hui, Plus tard, Sans date. Déplacements permis d'un groupe à l'autre, jamais vers « En retard ». */
const gOf=x=>{const d=dateOf(x),t=TODAY();return!d?"none":d<t?"late":d===t?"today":"later"};
const GOK={late:["today","later"],today:["later"],later:["today","none"],none:["today","later"]};
function dropGrp(d,g){
 const it=d.it,t=TODAY(),date=g==="today"?t:g==="later"?addD(t,1):"";
 W(Store.upd(colOf(it),it.id,it.kind==="event"?{date:date}:{due:date},it.priv));
 toast(g==="none"?"Date retirée : « Sans date »":"Déplacé dans « "+(g==="today"?"Aujourd'hui":"Plus tard")+" » : "+fmt(date,{day:"numeric",month:"long"}))}
function dropQuad(d,n){
 const it=d.it;if(it.kind==="event")return;
 const pr=[3,2,1,0][n-1];
 if((it.prio||0)!==pr){W(Store.upd("tasks",it.id,{prio:pr},it.priv));toast("Priorité : "+["haute","moyenne","basse","aucune"][n-1])}}
function okTheme(d,id){if(d.k==="theme"){const o=d.it;return id!==o.id&&!thDesc(o.id)[id]}return true}
function dropTheme(d,id,pos){
 const it=d.it;
 if(d.k==="theme"&&(pos==="b"||pos==="a")){const tg=thm(id);if(!tg)return;const np=tg.parent||"",npt=thm(np);
  if(npt&&npt.priv&&!it.priv)return toast("Le thème parent est privé : ce thème doit l'être aussi.");
  const sib=(np?thKids(np):S.themes.filter(t=>!t.parent||!thm(t.parent)).sort(thCmp)).filter(t=>t.id!==it.id);
  let i=sib.findIndex(t=>t.id===id);if(i<0)return;if(pos==="a")i++;sib.splice(i,0,it);
  sib.forEach((t,k)=>{const o=(k+1)*1000;if(t.id===it.id)W(Store.upd("themes",t.id,{parent:np,ord:o},t.priv));else if(t.ord!==o)W(Store.upd("themes",t.id,{ord:o},t.priv))});
  toast("Ordre modifié");return}
 const pt=thm(id);
 if(d.k==="theme"){if((it.parent||"")===id)return;
  if(pt&&pt.priv&&!it.priv)return toast("Le thème de destination est privé : ce thème doit l'être aussi.");
  W(Store.upd("themes",it.id,{parent:id,ord:Date.now()},it.priv));toast(pt?"Déplacé dans « "+thPath(pt)+" »":"Déplacé à la racine des thèmes");return}
 if((it.theme||"")===id)return;
 if(pt&&pt.priv&&!it.priv)return toast("Ce thème est privé : passez d'abord l'élément en « Privé ».");
 W(Store.upd(colOf(it),it.id,{theme:id},it.priv));toast(pt?"Déplacé dans « "+thPath(pt)+" »":"Retiré de son thème")}
function place(x,y){
 const g=DR.ghost;if(!g||!DR.s)return;g.style.transform="translate("+Math.max(8,Math.min(x+14,innerWidth-280))+"px,"+(y+14)+"px) rotate(2deg) scale(1.04)";
 clearMarks();DR.tgt=null;const el=document.elementFromPoint(x,y),td=el&&el.closest("[data-tdrop]");
 if(td&&okTheme(DR.s.d,td.dataset.tdrop)){const id=td.dataset.tdrop;let pos="i";
  if(DR.s.d.k==="theme"&&id&&(td.classList.contains("subth")||td.classList.contains("tc"))){const r=td.getBoundingClientRect(),f=td.classList.contains("subth")?(y-r.top)/r.height:(x-r.left)/r.width;pos=f<.28?"b":f>.72?"a":"i"}
  td.classList.add(pos==="b"?"ins-b":pos==="a"?"ins-a":"drop");DR.tgt={type:"theme",id:id,pos:pos}}
 else if(DR.s.d.k==="theme"){}
 else if(el&&S.view==="today"){const it=DR.s.d.it,sc=el.closest(".sec[data-g]"),ev=it.kind==="event";
  if(sc&&!(ev&&(etype(it)==="anniv"||sc.dataset.g==="none"))){const src=gOf(it),dst=sc.dataset.g;
   if(dst!==src){if((GOK[src]||[]).indexOf(dst)>=0){sc.classList.add("drop");DR.tgt={type:"grp",g:dst}}}
   else if(dst==="today"||dst==="none"){const r=el.closest(".row[data-drag]");if(r&&r.dataset.id!==it.id){const col=r.dataset.drag==="event"?"events":"tasks",tg=(col==="events"?S.events:S.tasks).find(z=>z.id===r.dataset.id);
    if(tg&&canDrop(it,tg)&&dateOf(tg)===dateOf(it)){const b=r.getBoundingClientRect(),after=y>b.top+b.height/2;r.classList.add(after?"ins-a":"ins-b");DR.tgt={type:"row",id:r.dataset.id,col:col,after:after}}}}}}
 else if(el&&S.view==="prio"){const qd=el.closest(".q[data-q]");if(qd){qd.classList.add("drop");DR.tgt={type:"quad",n:+qd.dataset.q}}}
 else if(el&&S.view!=="cats"&&S.view!=="themes"&&S.view!=="more"){const c=el.closest(".cell[data-d],.wkd[data-d]");
  if(c){c.classList.add("drop");DR.tgt={type:"cell",date:c.dataset.d}}
  else{const r=el.closest(".row[data-drag]");if(r&&r.dataset.id!==DR.s.d.it.id){const col=r.dataset.drag==="event"?"events":"tasks",tg=(col==="events"?S.events:S.tasks).find(z=>z.id===r.dataset.id);
   if(tg&&canDrop(DR.s.d.it,tg)){const b=r.getBoundingClientRect(),after=y>b.top+b.height/2;r.classList.add(after?"ins-a":"ins-b");DR.tgt={type:"row",id:r.dataset.id,col:col,after:after}}}}}
 const sc=$("#scroll"),b=sc.getBoundingClientRect();if(y<b.top+56)sc.scrollTop-=14;else if(y>b.bottom-56)sc.scrollTop+=14}
function beginDrag(){
 const s=DR.s;if(!s||s.active)return;s.active=true;s.el.classList.add("dragging");document.body.classList.add("dnd");
 const g=document.createElement("div");g.className="ghost";g.textContent=s.d.it.title||s.d.it.name;document.body.appendChild(g);DR.ghost=g;
 document.addEventListener("touchmove",noscroll,{passive:false});place(s.lx,s.ly)}
function endDrag(drop){
 clearTimeout(DR.tm);const s=DR.s;if(s&&s.active&&drop&&DR.raf){cancelAnimationFrame(DR.raf);DR.raf=0;place(s.lx,s.ly)} /* dernier survol pris en compte avant de lâcher */
 DR.s=null;document.removeEventListener("touchmove",noscroll);if(!s)return;
 if(DR.ghost){DR.ghost.remove();DR.ghost=null}
 document.body.classList.remove("dnd");s.el.classList.remove("dragging");clearMarks();
 if(s.active){dragEnd=Date.now();const t=DR.tgt;DR.tgt=null;if(drop&&t){if(t.type==="cell")dropDate(s.d,t.date);else if(t.type==="row")dropRow(s.d,t);else if(t.type==="quad")dropQuad(s.d,t.n);else if(t.type==="grp")dropGrp(s.d,t.g);else if(t.type==="theme")dropTheme(s.d,t.id,t.pos)}}}
document.addEventListener("click",e=>{if(Date.now()-dragEnd<400){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener("pointerdown",e=>{
 if(e.button>0||document.querySelector(".scrim"))return;
 const el=e.target.closest("[data-drag]");if(!el||e.target.closest(".chk,input,select,textarea,.rdel"))return;
 const d=dragOf(el);if(!d)return;
 DR.s={el:el,d:d,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,type:e.pointerType,id:e.pointerId,active:false};
 if(e.pointerType!=="mouse")DR.tm=setTimeout(beginDrag,380)});
document.addEventListener("pointermove",e=>{
 const s=DR.s;if(!s||e.pointerId!==s.id)return;s.lx=e.clientX;s.ly=e.clientY;
 if(s.active){if(!DR.raf)DR.raf=requestAnimationFrame(()=>{DR.raf=0;if(DR.s&&DR.s.active)place(DR.s.lx,DR.s.ly)});return}
 if(Math.hypot(e.clientX-s.x,e.clientY-s.y)>(s.type==="mouse"?6:10)){if(s.type==="mouse")beginDrag();else endDrag(false)}});
document.addEventListener("pointerup",e=>{if(DR.s&&e.pointerId===DR.s.id)endDrag(true)});
document.addEventListener("pointercancel",e=>{if(DR.s&&e.pointerId===DR.s.id)endDrag(false)});
document.addEventListener("contextmenu",e=>{if(DR.s&&DR.s.type!=="mouse")e.preventDefault()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&DR.s&&DR.s.active)endDrag(false)});
