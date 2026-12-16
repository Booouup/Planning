/* Écritures courantes et mise à la corbeille. */
import { rid } from "../core/utils.js";
import { Store } from "./store.js";
import { toast } from "../ui/toast.js";

export const W=p=>Promise.resolve(p).catch(()=>toast("Modification refusée : cet élément a été supprimé, ou vous n'y avez plus accès."));
export const put=(col,id,data,priv)=>W(Store.set(col,id,data,!!priv));
export const stripD=(x,col)=>{const d=Object.assign({},x);delete d.id;delete d.priv;if(col==="events")delete d.kind;return d};
export function toTrash(col,x,grp,main){const id=rid();put("trash",id,{col:col,oid:x.id,priv:!!x.priv,data:stripD(x,col),title:x.title||x.name||"",at:Date.now(),grp:grp||id,main:!!main},true);return id}
