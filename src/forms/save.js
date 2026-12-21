/* Enregistrement des formulaires. */
import { $, COLORS, ETY, rid } from "../core/utils.js";
import { S } from "../core/state.js";
import { memb, thKids, thm } from "../core/model.js";
import { Store } from "../store/store.js";
import { W, put } from "../store/mutations.js";
import { toast } from "../ui/toast.js";
import { closeModal, pickWho, pickm, pickv, val } from "./fields.js";

const need=()=>{const t=val("f-title").trim();if(!t){const e=$("#f-title");if(e)e.focus();toast("Ajoutez d'abord un titre.")}return t};
/* Compare sans tenir compte de l'ordre des champs */
const flat=v=>Array.isArray(v)?v.map(flat):v&&typeof v==="object"?Object.keys(v).sort().map(k=>[k,flat(v[k])]):v;
const same=(a,b)=>JSON.stringify(flat(a))===JSON.stringify(flat(b));
/* N'envoie que les champs changés dans le formulaire : deux personnes peuvent modifier des champs différents du même élément */
const changes=(id,d)=>{const o=S.orig&&S.orig.id===id?S.orig:{},p={};Object.keys(d).forEach(k=>{if(!same(d[k],o[k]))p[k]=d[k]});return p};
function commit(col,id,d,base){
 const old=id?S[col].find(x=>x.id===id):null,priv=pickv("vis")==="priv";
 if(id&&!old){toast("Cet élément vient d'être supprimé.");return}
 if(old){d=changes(id,d);if(!!old.priv===priv)return Object.keys(d).length?W(Store.upd(col,id,d,priv)):undefined}
 const full=Object.assign({},old||base,d);delete full.id;delete full.priv;
 if(old)W(Store.del(col,id,!!old.priv));
 return put(col,old?id:rid(),full,priv)}
export const SAVE={
 saveTask(id){const title=need();if(!title)return;const pv=pickv("vis")==="priv",kv=pickv("kind")||"task",k=ETY[kv]?"event":kv;{const th=thm(val("f-theme"));if(th&&th.priv&&!pv)return toast("Ce thème est privé : choisissez la visibilité « Privé ».")}
  const sb=document.querySelector('#layer [data-act="saveTask"]'),src=(sb&&sb.dataset.src)||"tasks",dst=k==="event"?"events":"tasks";let d,base;
  if(k==="event"){if(!val("f-due"))return toast("Choisissez une date.");
   d={title,kind:"event",etype:ETY[kv]?kv:"sortie",date:val("f-due"),time:val("f-time"),end:val("f-end"),place:val("f-place").trim(),notes:val("f-notes").trim(),theme:val("f-theme"),remind:val("f-rem"),prio:+pickv("prio")||0,list:val("f-list"),repeat:val("f-rep"),who:pv?[]:pickWho()};base={by:S.uid,at:Date.now()};
   if(d.date.slice(0,7)===S.cal.slice(0,7))S.sel=d.date}
  else{
   const items=k==="list"?Array.prototype.map.call(document.querySelectorAll("#f-items .irow"),r=>{const o={t:r.querySelector("input").value.trim(),d:r.querySelector(".chk").classList.contains("on")?1:0};try{const c=r.dataset.c?JSON.parse(r.dataset.c):null;if(c&&c.length)o.c=c}catch(e){}return o}).filter(i=>i.t):[];
   d={title,kind:k,items,notes:val("f-notes").trim(),due:val("f-due"),time:val("f-time"),end:val("f-end"),place:val("f-place").trim(),list:val("f-list"),theme:val("f-theme"),who:pv?[]:pickWho(),prio:+pickv("prio")||0,repeat:k==="note"?"":val("f-rep"),remind:k==="note"?"":val("f-rem")};
   if(k==="note"){d.done=false;d.doneAt=0}
   if(k==="list"){const all=items.length>0&&items.every(i=>i.d),old=id&&src==="tasks"?S.tasks.find(x=>x.id===id):null;d.done=all;d.doneAt=all?((old&&old.done&&old.doneAt)||Date.now()):0;d.doneBy=all?((old&&old.doneBy)||S.uid):""}
   base={done:false,doneAt:0,by:S.uid,at:Date.now()}}
  if(id&&src!==dst){const old=S[src].find(x=>x.id===id);if(old)W(Store.del(src,id,!!old.priv));put(dst,rid(),Object.assign({},base,d),pv)}
  else commit(dst,id,d,base);
  closeModal()},
 saveTheme(id){const name=need();if(!name)return;const pv=pickv("vis")==="priv",par=val("f-parent"),pt=thm(par);
  if(pt&&pt.priv&&!pv)return toast("Le thème parent est privé : choisissez la visibilité « Privé ».");
  if(!pv&&id&&thKids(id).some(k=>k.priv))return toast("Ce thème contient des sous-thèmes privés : gardez-le privé.");
  commit("themes",id,{name:name,color:pickv("tcol")||COLORS[0],parent:par,due:val("f-tdue")},{at:Date.now()});closeModal()},
 saveEvent(id){const title=need();if(!title)return;if(!val("f-date"))return toast("Choisissez une date.");const pv=pickv("vis")==="priv";const d={title,date:val("f-date"),time:val("f-time"),end:val("f-end"),place:val("f-place").trim(),notes:val("f-notes").trim(),who:pv?[]:pickm("who")};
  commit("events",id,d,{by:S.uid,at:Date.now()});if(d.date.slice(0,7)===S.cal.slice(0,7))S.sel=d.date;closeModal()},
 saveHabit(id){const name=need();if(!name)return;const pv=pickv("vis")==="priv";const d={name,days:pickm("days").map(Number),who:pv?[]:pickm("who")};
  if(!d.days.length)return toast("Choisissez au moins un jour.");
  commit("habits",id,d,{by:S.uid,at:Date.now()});closeModal()},
 saveList(id){const name=need();if(!name)return;W(id?Store.upd("lists",id,{name}):Store.set("lists",rid(),{name,at:Date.now()}));closeModal()},
 saveProfile(){const name=need();if(!name)return;const color=pickv("col")||COLORS[0];const m=memb(S.uid);
  W(m?Store.upd("members",S.uid,{name,color}):Store.set("members",S.uid,{name,color,at:Date.now()}));closeModal()}
};
