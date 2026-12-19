/* Écritures courantes et mise à la corbeille. */
import { rid } from "../core/utils.js";
import { Store } from "./store.js";
import { toast, toastUndo } from "../ui/toast.js";

export const W=p=>Promise.resolve(p).catch(()=>toast("Modification refusée : cet élément a été supprimé, ou vous n'y avez plus accès."));
export const put=(col,id,data,priv)=>W(Store.set(col,id,data,!!priv));
export const stripD=(x,col)=>{const d=Object.assign({},x);delete d.id;delete d.priv;if(col==="events")delete d.kind;return d};
export function toTrash(col,x,grp,main){const id=rid();put("trash",id,{col:col,oid:x.id,priv:!!x.priv,data:stripD(x,col),title:x.title||x.name||"",at:Date.now(),grp:grp||id,main:!!main},true);return id}

/* Modification annulable : un bouton « Annuler » s'affiche 3 secondes ; une nouvelle action remplace l'ancienne, on n'annule donc que la dernière.
   changes = liste de [collection, élément, modifications] ; l'annulation remet les anciennes valeurs. */
const VIDE={done:false,doneAt:0,doneBy:"",prio:0,ord:0};
export function updUndo(changes,msg){
 const back=changes.map(c=>{const o={};Object.keys(c[2]).forEach(k=>{o[k]=c[1][k]===undefined?(k in VIDE?VIDE[k]:""):c[1][k]});return[c[0],c[1].id,o,c[1].priv]});
 changes.forEach(c=>W(Store.upd(c[0],c[1].id,c[2],c[1].priv)));
 toastUndo(msg,()=>back.forEach(b=>W(Store.upd(b[0],b[1],b[2],b[3]))))}
