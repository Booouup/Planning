/* Suppression d'un thème avec son contenu. */
import { rid } from "../core/utils.js";
import { S } from "../core/state.js";
import { thDesc, thm } from "../core/model.js";
import { Store } from "../store/store.js";
import { W, toTrash } from "../store/mutations.js";
import { toast, toastUndo } from "../ui/toast.js";
import { render } from "../views/render.js";

export function themeCount(id){const ids=thDesc(id);return S.themes.filter(x=>ids[x.id]&&x.id!==id).length+S.tasks.concat(S.events).filter(x=>ids[x.theme]).length}
export function themeCascade(id){
 const t=thm(id);if(!t)return;const ids=thDesc(id),pp=t.parent||"";
 const strip=(x,ev)=>{const d=Object.assign({},x);delete d.id;delete d.priv;if(ev)delete d.kind;return d};
 const ths=S.themes.filter(x=>ids[x.id]).map(x=>({id:x.id,priv:!!x.priv,data:strip(x)}));
 const its=S.tasks.concat(S.events).filter(x=>ids[x.theme]).map(x=>{const ev=x.kind==="event";return{col:ev?"events":"tasks",id:x.id,priv:!!x.priv,data:strip(x,ev)}});
 const grp=rid(),tids=[];S.themes.filter(x=>ids[x.id]).forEach(x=>tids.push(toTrash("themes",x,grp,x.id===id)));S.tasks.concat(S.events).filter(x=>ids[x.theme]).forEach(x=>tids.push(toTrash(x.kind==="event"?"events":"tasks",x,grp,false)));
 its.forEach(i=>W(Store.del(i.col,i.id,i.priv)));ths.forEach(x=>W(Store.del("themes",x.id,x.priv)));
 if(S.theme&&ids[S.theme]){S.theme=pp||null;render()}
 toastUndo("Thème supprimé"+(its.length||ths.length>1?" avec son contenu":""),()=>{tids.forEach(i=>W(Store.del("trash",i,true)));ths.forEach(x=>W(Store.set("themes",x.id,x.data,x.priv)));its.forEach(i=>W(Store.set(i.col,i.id,i.data,i.priv)));toast("Suppression annulée")})}
