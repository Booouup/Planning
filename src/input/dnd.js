/* Glisser-déposer. */
import { $, TODAY, addD, etype, fmt, mondayOf, ymd } from "../core/utils.js";
import { S, pref } from "../core/state.js";
import { cmpTask, nk, thCmp, thDesc, thKids, thPath, thm, PRIO_NAMES } from "../core/model.js";
import { Store } from "../store/store.js";
import { W, updUndo } from "../store/mutations.js";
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
 updUndo([[colOf(d.it),d.it,d.it.kind==="event"?{date:date}:{due:date}]],"Déplacé au "+fmt(date,{day:"numeric",month:"long"}))}
function dropRow(d,t){
 const tgt=(t.col==="events"?S.events:S.tasks).find(x=>x.id===t.id);if(!tgt||!canDrop(d.it,tgt))return;
 const date=dateOf(tgt);
 let peers=date?dayItems(date,true):S.tasks.filter(x=>!x.done&&!x.due&&(x.kind==="note")===(d.it.kind==="note")).sort((a,b)=>a.kind==="note"?nk(a)-nk(b):cmpTask(a,b));
 peers=peers.filter(x=>x.id!==d.it.id);
 let i=peers.findIndex(x=>x.id===tgt.id);if(i<0)i=peers.length;i+=t.after?1:0;peers.splice(i,0,d.it);
 const ch=[];
 peers.forEach((x,n)=>{const ord=n*1000+1,patch={};if(x.ord!==ord)patch.ord=ord;
  if(x.id===d.it.id&&dateOf(x)!==date)patch[x.kind==="event"?"date":"due"]=date;
  if(Object.keys(patch).length)ch.push([colOf(x),x,patch])});
 if(ch.length)updUndo(ch,dateOf(d.it)!==date?(date?"Déplacé au "+fmt(date,{day:"numeric",month:"long"}):"Déplacé dans « Sans date »"):"Ordre modifié")}
/* Le récap : groupes En retard, Aujourd'hui, Plus tard, Sans date. Déplacements permis d'un groupe à l'autre, jamais vers « En retard ». */
const gOf=x=>{const d=dateOf(x),t=TODAY();return!d?"none":d<t?"late":d===t?"today":"later"};
const GOK={late:["today","later"],today:["later"],later:["today","none"],none:["today","later"]};
function dropGrp(d,g){
 const it=d.it,t=TODAY(),date=g==="today"?t:g==="later"?addD(t,1):"";
 updUndo([[colOf(it),it,it.kind==="event"?{date:date}:{due:date}]],g==="none"?"Date retirée : « Sans date »":"Déplacé dans « "+(g==="today"?"Aujourd'hui":"Plus tard")+" » : "+fmt(date,{day:"numeric",month:"long"}))}
/* « Plus tard » : déposer dans un autre segment change la date. Semaine : même jour de la semaine ; mois : même jour du mois. Toujours après aujourd'hui et dans la période affichée. */
function segDate(it,k,n){
 const old=dateOf(it),jour=s=>new Date(s+"T12:00");let date=k;
 if(n===30)date=addD(k,old?(jour(old).getDay()+6)%7:0);
 else if(n!==7){const p=k.split("-"),fin=new Date(+p[0],+p[1],0).getDate();date=ymd(new Date(+p[0],+p[1]-1,Math.min(old?jour(old).getDate():1,fin),12))}
 const t=S.tDay||TODAY();if(date<=t)date=addD(t,1);if(n&&date>addD(t,n))date=addD(t,n);return date}
/* Segment sous le pointeur : le dernier intertitre au-dessus */
function segAt(sc,it,y){
 let h=null;for(const e of sc.querySelectorAll(".lsep")){if(!h||e.getBoundingClientRect().top<=y)h=e}
 if(!h)return null;const k=h.dataset.seg,n=+h.dataset.n,old=dateOf(it);
 if(old&&old>(S.tDay||TODAY())&&(n===7?old:n===30?mondayOf(old):old.slice(0,7))===k)return null;
 return{el:h,date:segDate(it,k,n)}}
function dropQuad(d,n){
 const it=d.it;const pr=[3,2,1,0][n-1];
 if((it.prio||0)!==pr)updUndo([[colOf(it),it,{prio:pr}]],"Priorité : "+PRIO_NAMES[pr])}
function okTheme(d,id){if(d.k==="theme"){const o=d.it;return id!==o.id&&!thDesc(o.id)[id]}return true}
function dropTheme(d,id,pos){
 const it=d.it;
 if(d.k==="theme"&&(pos==="b"||pos==="a")){const tg=thm(id);if(!tg)return;const np=tg.parent||"",npt=thm(np);
  if(npt&&npt.priv&&!it.priv)return toast("Le thème parent est privé : ce thème doit l'être aussi.");
  const sib=(np?thKids(np):S.themes.filter(t=>!t.parent||!thm(t.parent)).sort(thCmp)).filter(t=>t.id!==it.id);
  let i=sib.findIndex(t=>t.id===id);if(i<0)return;if(pos==="a")i++;sib.splice(i,0,it);
  {const ch=[];sib.forEach((t,k)=>{const o=(k+1)*1000;if(t.id===it.id)ch.push(["themes",t,{parent:np,ord:o}]);else if(t.ord!==o)ch.push(["themes",t,{ord:o}])});updUndo(ch,"Ordre modifié")}return}
 const pt=thm(id);
 if(d.k==="theme"){if((it.parent||"")===id)return;
  if(pt&&pt.priv&&!it.priv)return toast("Le thème de destination est privé : ce thème doit l'être aussi.");
  updUndo([["themes",it,{parent:id,ord:Date.now()}]],pt?"Déplacé dans « "+thPath(pt)+" »":"Déplacé à la racine des thèmes");return}
 if((it.theme||"")===id)return;
 if(pt&&pt.priv&&!it.priv)return toast("Ce thème est privé : passez d'abord l'élément en « Privé ».");
 updUndo([[colOf(it),it,{theme:id}]],pt?"Déplacé dans « "+thPath(pt)+" »":"Retiré de son thème")}
function place(x,y){
 const g=DR.ghost;if(!g||!DR.s)return;/* Au doigt, l'étiquette se place au-dessus pour rester visible */
 g.style.transform="translate("+Math.max(8,Math.min(x+14,innerWidth-280))+"px,"+(DR.s.type==="mouse"?y+14:Math.max(8,y-g.offsetHeight-28))+"px) rotate(2deg) scale(1.04)";
 clearMarks();DR.tgt=null;const el=document.elementFromPoint(x,y),td=el&&el.closest("[data-tdrop]");
 if(td&&okTheme(DR.s.d,td.dataset.tdrop)){const id=td.dataset.tdrop;let pos="i";
  if(DR.s.d.k==="theme"&&id&&(td.classList.contains("subth")||td.classList.contains("tc"))){const r=td.getBoundingClientRect(),f=td.classList.contains("subth")?(y-r.top)/r.height:(x-r.left)/r.width;pos=f<.28?"b":f>.72?"a":"i"}
  td.classList.add(pos==="b"?"ins-b":pos==="a"?"ins-a":"drop");DR.tgt={type:"theme",id:id,pos:pos}}
 else if(DR.s.d.k==="theme"){}
 else if(el&&S.view==="today"){const it=DR.s.d.it,sc=el.closest(".sec[data-g]"),ev=it.kind==="event";
  if(sc&&!(ev&&(etype(it)==="anniv"||sc.dataset.g==="none"))){const src=gOf(it),dst=sc.dataset.g,seg=dst==="later"&&(src==="later"||(GOK[src]||[]).indexOf(dst)>=0)?segAt(sc,it,y):null;
   if(seg){seg.el.classList.add("drop");DR.tgt={type:"cell",date:seg.date}}
   else if(dst!==src){if((GOK[src]||[]).indexOf(dst)>=0){sc.classList.add("drop");DR.tgt={type:"grp",g:dst}}}
   else if(dst==="today"||dst==="none"){const r=el.closest(".row[data-drag]");if(r&&r.dataset.id!==it.id){const col=r.dataset.drag==="event"?"events":"tasks",tg=(col==="events"?S.events:S.tasks).find(z=>z.id===r.dataset.id);
    if(tg&&canDrop(it,tg)&&dateOf(tg)===dateOf(it)){const b=r.getBoundingClientRect(),after=y>b.top+b.height/2;r.classList.add(after?"ins-a":"ins-b");DR.tgt={type:"row",id:r.dataset.id,col:col,after:after}}}}}}
 else if(el&&S.view==="prio"){const qd=el.closest(".q[data-q]");if(qd){qd.classList.add("drop");DR.tgt={type:"quad",n:+qd.dataset.q}}}
 else if(el&&S.view!=="cats"&&S.view!=="themes"&&S.view!=="more"){const c=el.closest(".cell[data-d],.wkd[data-d]");
  if(c){c.classList.add("drop");DR.tgt={type:"cell",date:c.dataset.d}}
  else{const r=el.closest(".row[data-drag]");if(r&&r.dataset.id!==DR.s.d.it.id){const col=r.dataset.drag==="event"?"events":"tasks",tg=(col==="events"?S.events:S.tasks).find(z=>z.id===r.dataset.id);
   if(tg&&canDrop(DR.s.d.it,tg)){const b=r.getBoundingClientRect(),after=y>b.top+b.height/2;r.classList.add(after?"ins-a":"ins-b");DR.tgt={type:"row",id:r.dataset.id,col:col,after:after}}}}}
 /* Près du haut ou du bas : vitesse de défilement, d'autant plus rapide qu'on est près du bord */
 const b=$("#scroll").getBoundingClientRect(),m=72,f=y<b.top+m?-(b.top+m-y):y>b.bottom-m?y-(b.bottom-m):0;DR.vy=f?Math.sign(f)*Math.ceil(Math.min(1,Math.abs(f)/m)*16):0}
/* Le défilement continue tant que le doigt reste près du bord, même immobile */
function autoScroll(){const s=DR.s;if(!s||!s.active)return;
 if(DR.vy){const sc=$("#scroll"),av=sc.scrollTop;sc.scrollTop+=DR.vy;if(sc.scrollTop!==av)place(s.lx,s.ly)}
 requestAnimationFrame(autoScroll)}
function beginDrag(){
 const s=DR.s;if(!s||s.active)return;s.active=true;s.el.classList.add("dragging");document.body.classList.add("dnd");
 const g=document.createElement("div");g.className="ghost";g.textContent=s.d.it.title||s.d.it.name;document.body.appendChild(g);DR.ghost=g;
 document.addEventListener("touchmove",noscroll,{passive:false});if(s.type!=="mouse"&&navigator.vibrate)navigator.vibrate(12);DR.vy=0;place(s.lx,s.ly);requestAnimationFrame(autoScroll)}
function endDrag(drop){
 clearTimeout(DR.tm);const s=DR.s;if(s&&s.active&&drop&&DR.raf){cancelAnimationFrame(DR.raf);DR.raf=0;place(s.lx,s.ly)} /* dernier survol pris en compte avant de lâcher */
 DR.s=null;document.removeEventListener("touchmove",noscroll);if(!s)return;
 /* L'étiquette s'efface en douceur : elle se pose si le dépôt est pris, sinon elle revient à sa place */
 if(DR.ghost){const g=DR.ghost;DR.ghost=null;
  if(!g.animate||window.matchMedia("(prefers-reduced-motion:reduce)").matches)g.remove();
  else{const r=s.el.getBoundingClientRect(),pose=drop&&DR.tgt;g.animate(pose?{opacity:[1,0],scale:[1,.85]}:{transform:[g.style.transform,"translate("+r.left+"px,"+r.top+"px)"],opacity:[1,0]},{duration:pose?140:220,easing:"ease-out",fill:"forwards"}).onfinish=()=>g.remove()}}
 document.body.classList.remove("dnd");s.el.classList.remove("dragging");clearMarks();
 if(s.active){dragEnd=Date.now();const t=DR.tgt;DR.tgt=null;if(drop&&t){if(t.type==="cell")dropDate(s.d,t.date);else if(t.type==="row")dropRow(s.d,t);else if(t.type==="quad")dropQuad(s.d,t.n);else if(t.type==="grp")dropGrp(s.d,t.g);else if(t.type==="theme")dropTheme(s.d,t.id,t.pos)}}}
document.addEventListener("click",e=>{if(Date.now()-dragEnd<400){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener("pointerdown",e=>{
 if(e.button>0||document.querySelector(".scrim"))return;
 const el=e.target.closest("[data-drag]");if(!el||e.target.closest(".chk,input,select,textarea,.rdel,.cmb"))return;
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
