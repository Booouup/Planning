/* Stockage : base du foyer si un compte est connecté, sinon localStorage.
   Hors ligne, Firestore garde les modifications sur l'appareil et les envoie au retour du réseau. */
import { S } from "../core/state.js";
import { toast } from "../ui/toast.js";

export const Store={db:null,hid:"",mem:{},cbs:{},subs:[],sending:0,offline:false,onq:null,
 get local(){return !this.db},
 open(db,hid){this.db=db;this.hid=hid},
 path(col,priv){return priv?"users/"+S.uid+"/"+col:"households/"+this.hid+"/"+col},
 key(col,priv){return "foyer:"+(priv?"p:":"")+col},
 /* Nombre de modifications pas encore reçues par le serveur */
 get pending(){return Math.max(this.sending,this.subs.reduce((n,s)=>n+s.pending,0))},
 _count(){const p=this.pending;if(p&&navigator.onLine===false)this.offline=true;if(!p&&this.offline&&navigator.onLine!==false){this.offline=false;toast("Modifications synchronisées.")}if(this.onq)this.onq()},
 async _w(p){this.sending++;this._count();try{await p}finally{this.sending--;this._count()}},
 sub(col,cb,priv){
  if(this.db){const sb={pending:0,last:null,fresh:false};this.subs.push(sb);
   return this.db.listen(this.path(col,priv),(list,m)=>{sb.pending=m.pending;const j=JSON.stringify(list);
    // Un simple accusé de réception du serveur ne redessine pas l'écran
    if(j!==sb.last||m.fresh&&!sb.fresh){sb.last=j;sb.fresh=sb.fresh||m.fresh;cb(list,m.fresh)}this._count()})}
  const k=this.key(col,priv);
  if(!this.mem[k]){try{this.mem[k]=JSON.parse(localStorage.getItem(k)||"[]")}catch(e){this.mem[k]=[]}}
  (this.cbs[k]=this.cbs[k]||[]).push(cb);cb(this.mem[k].slice(),true)
 },
 _emit(k){try{localStorage.setItem(k,JSON.stringify(this.mem[k]))}catch(e){}(this.cbs[k]||[]).forEach(f=>f(this.mem[k].slice(),true))},
 async set(col,id,data,priv){
  if(this.db)return this._w(this.db.set(this.path(col,priv),id,data));
  const k=this.key(col,priv),a=this.mem[k]||(this.mem[k]=[]);const i=a.findIndex(x=>x.id===id);const o=Object.assign({id:id},data);if(i>=0)a[i]=o;else a.push(o);this._emit(k)},
 async upd(col,id,patch,priv){
  if(this.db)return this._w(this.db.update(this.path(col,priv),id,patch));
  const k=this.key(col,priv),a=this.mem[k]||[];const i=a.findIndex(x=>x.id===id);if(i>=0){Object.assign(a[i],patch);this._emit(k)}},
 /* Ajoute à une liste sans écraser les ajouts faits au même moment par quelqu'un d'autre */
 async append(col,id,field,value,priv){
  if(this.db)return this._w(this.db.append(this.path(col,priv),id,field,value));
  const x=(this.mem[this.key(col,priv)]||[]).find(y=>y.id===id);if(x)return this.upd(col,id,{[field]:(x[field]||[]).concat([value])},priv)},
 async del(col,id,priv){
  if(this.db)return this._w(this.db.remove(this.path(col,priv),id));
  const k=this.key(col,priv);this.mem[k]=(this.mem[k]||[]).filter(x=>x.id!==id);this._emit(k)}
};
