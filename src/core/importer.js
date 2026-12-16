/* Import d'une sauvegarde ou des données locales, en reliant les anciens membres aux nouveaux comptes. */
import { S } from "./state.js";
import { put } from "../store/mutations.js";

const COLS=["lists","themes","tasks","events","habits","checks"];
const each=(j,f)=>COLS.forEach(c=>(Array.isArray(j.data[c])?j.data[c]:[]).forEach(x=>{if(x&&x.id)f(c,x)}));
const ids=(c,x)=>[].concat(x.who||[],x.doneBy||[],c==="checks"?x.uid||[]:[],(x.comments||[]).map(m=>m.by));

/* Membres cités dans la sauvegarde mais inconnus ici : [{id,name,n,ex,me}] */
export function unknownMembers(j){
 const out={},names={};(j.members||[]).forEach(m=>{names[m.id]=m.name});let mine=null;
 each(j,(c,x)=>{if(x.priv&&!mine)mine=x.by||x.uid||null;
  new Set(ids(c,x)).forEach(id=>{if(!id||S.members.some(m=>m.id===id))return;const o=out[id]=out[id]||{id:id,name:names[id]||"",n:0,ex:""};o.n++;if(!o.ex&&(x.title||x.name))o.ex=x.title||x.name})});
 // Les éléments personnels d'une sauvegarde appartiennent à la personne qui l'a faite
 return Object.values(out).map(o=>Object.assign(o,{me:o.id==="local"||o.id===mine}))}

/* Ajoute ce qui manque. map : ancien identifiant → nouveau, ou "" pour ne relier à personne */
export function applyImport(j,map){
 const has=id=>Object.prototype.hasOwnProperty.call(map,id),to=id=>has(id)?map[id]:id;let n=0;
 each(j,(c,x)=>{const d=Object.assign({},x),pv=!!x.priv;let id=x.id;delete d.id;delete d.priv;
  if(Array.isArray(d.who))d.who=d.who.map(to).filter(Boolean);else if(d.who)d.who=to(d.who);
  if(d.doneBy)d.doneBy=to(d.doneBy);if(d.by)d.by=to(d.by)||d.by;
  if(d.comments)d.comments=d.comments.map(m=>Object.assign({},m,{by:to(m.by)||m.by}));
  if(c==="checks"&&has(d.uid)){if(!map[d.uid])return;d.uid=map[d.uid];id=[d.habit,d.date,d.uid].join("_")}
  if(S[c].some(y=>y.id===id))return;put(c,id,d,pv);n++});
 return n}

/* Données saisies sur cet appareil avant la création du compte */
const get=k=>{try{return JSON.parse(localStorage.getItem("foyer:"+k)||"[]")}catch(e){return[]}};
export const localMember=()=>get("members").find(m=>m.id==="local")||null;
export function localBackup(){
 const j={app:"Planning",members:get("members"),data:{}};let n=0;
 COLS.forEach(c=>{j.data[c]=get(c).concat(get("p:"+c).map(x=>Object.assign({},x,{priv:true})));n+=j.data[c].length});
 return n?Object.assign(j,{n:n,prefs:get("p:prefs").find(x=>x.id==="main"),trash:get("p:trash")}):null}
/* Après le transfert, une copie reste sur l'appareil sous « foyer:copie: » */
export function archiveLocal(){["members"].concat(COLS,COLS.map(c=>"p:"+c),["p:prefs","p:trash"]).forEach(k=>{const v=localStorage.getItem("foyer:"+k);if(v===null)return;try{localStorage.setItem("foyer:copie:"+k,v);localStorage.removeItem("foyer:"+k)}catch(e){}})}
