/* Vue Anniversaires : la liste de tous les anniversaires, triée par date (le prochain d'abord) ou par ordre alphabétique. */
import { side } from "./parts.js";
import { I, TODAY, addD, cap, esc, etype, fmt, pd } from "../core/utils.js";
import { S, pref } from "../core/state.js";
import { av, whoOf } from "../core/model.js";
import { E, lk } from "./parts.js";

/* Prochaine date de l'anniversaire à partir d'aujourd'hui (le 29 février devient le 28 les années non bissextiles) */
export function nextAnniv(e,t){
 const md=e.date.slice(5),y=+t.slice(0,4),rep=e.repeat===undefined?"yearly":e.repeat;
 if(rep!=="yearly")return e.date>=t?e.date:"";
 const at=k=>md==="02-29"&&new Date(k,1,29).getMonth()!==1?k+"-02-28":k+"-"+md;
 let d=at(y);if(d<t)d=at(y+1);return d}
export const annivList=()=>{const t=TODAY();
 return E().filter(e=>!e.occ&&etype(e)==="anniv"&&e.date).map(e=>{const nx=nextAnniv(e,t),y0=+e.date.slice(0,4),age=nx?+nx.slice(0,4)-y0:0;return{e,nx,age}})};
export function vAnnivs(){
 const t=TODAY(),so=pref("annivSort")==="alpha"?"alpha":"date";
 const l=annivList();
 l.sort((a,b)=>so==="alpha"?a.e.title.localeCompare(b.e.title,"fr",{sensitivity:"base"}):(a.nx||"9999").localeCompare(b.nx||"9999")||a.e.title.localeCompare(b.e.title,"fr",{sensitivity:"base"}));
 let h='<div class="head"><div><div class="eyebrow">Dates à retenir</div><h1 class="h1">Anniversaires</h1></div><button class="btn accent" data-act="newAnniv" type="button">'+I("plus")+'Nouvel anniversaire</button></div>';
 h+='<div class="seg tmode" role="group" aria-label="Tri" style="height:40px;margin-bottom:14px"><button type="button" data-act="annivSort" data-v="date" aria-pressed="'+(so==="date")+'">Par date</button><button type="button" data-act="annivSort" data-v="alpha" aria-pressed="'+(so==="alpha")+'">De A à Z</button></div>';
 if(!l.length)return h+'<div class="card empty">Aucun anniversaire pour l\'instant. Ajoutez-en un avec « Nouvel anniversaire » : il reviendra chaque année.</div>';
 let pm="";return h+'<div class="card list alist">'+l.map(o=>{const e=o.e,d=o.nx,n=d?Math.round((pd(d)-pd(t))/864e5):-1,
  when=!d?"Passé":n===0?"Aujourd'hui":n===1?"Demain":"dans "+n+" jours",
  ag=d&&o.age>0&&o.age<130?o.age+" an"+(o.age>1?"s":""):"";
  const lt=(e.title||"").trim().normalize("NFD").replace(/[\u0300-\u036f]/g,"").charAt(0).toUpperCase(),lt2=/[A-Z]/.test(lt)?lt:"#",mk=so==="date"?(d?d.slice(0,7):"passe"):lt2,hd=mk!==pm?(pm=mk,'<div class="amh">'+esc(so==="date"?(d?cap(fmt(d,{month:"long"}))+" "+d.slice(0,4):"Passés"):lt2)+'</div>'):"";
  return hd+'<div class="row it k-anniv" role="button" tabindex="0" data-act="openEvent" data-id="'+esc(e.id)+'" style="align-items:center"><span class="time"><span class="ti">'+I("gift")+'</span></span><div class="t"><b>'+esc(e.title)+'</b><small><span class="pill">'+esc(d?fmt(d,{day:"numeric",month:"long"}):fmt(e.date,{day:"numeric",month:"long",year:"numeric"}))+'</span>'+(ag?'<span class="pill">'+esc(ag)+'</span>':"")+'<span class="pill'+(n>=0&&n<=7?" acc":"")+'">'+esc(when)+'</span>'+'</small></div>'+side(e.priv?lk():'<span class="avs">'+whoOf(e).slice(0,3).map(i=>av(i,24)).join("")+'</span>',"",e)+'</div>'}).join("")+'</div>'}
