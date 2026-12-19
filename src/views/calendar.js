/* Vue Calendrier, mois et semaine. */
import { prioTag } from "../core/model.js";
import { I, TODAY, addD, cap, esc, fmt, mondayOf, pd } from "../core/utils.js";
import { S, pref } from "../core/state.js";
import { holiday } from "../core/holidays.js";
import { ccVars, dayItems, listBox, rowFor, section, summaryCard, typeCls } from "./parts.js";

function chip(x){const ev=x.kind==="event";return'<span class="e k-'+typeCls(x)+(x.done?" dn":"")+'" style="'+ccVars(x)+'"'+(x.done?"":' data-drag="'+(ev?"event":"task")+'" data-id="'+esc(x.id)+'"')+'>'+prioTag(x)+esc((x.time?x.time+" ":"")+(x.done?"✓ ":"")+x.title)+'</span>'}
function chipW(x){const ev=x.kind==="event";return'<span class="e k-'+typeCls(x)+(x.done?" dn":"")+'" style="'+ccVars(x)+'" data-act="'+(ev?"openEvent":"openTask")+'" role="button" tabindex="0"'+(x.done?"":' data-drag="'+(ev?"event":"task")+'"')+' data-id="'+esc(x.id)+'">'+prioTag(x)+esc((x.time?x.time+" ":"")+(x.done?"✓ ":"")+x.title)+'</span>'}
function calHead(eb,title,prev,next){const wk=S.calMode==="week";
 const mode='<div class="seg" role="group" aria-label="Affichage" style="height:40px"><button type="button" data-act="calMode" data-v="month" aria-pressed="'+!wk+'">Mois</button><button type="button" data-act="calMode" data-v="week" aria-pressed="'+wk+'">Semaine</button></div>';
 return'<div class="head chead cm'+(wk?" cw":"")+'"><div><div class="eyebrow">'+eb+'</div><h1 class="h1">'+title+'</h1></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="iconbtn card" data-act="calMove" data-v="-1" type="button" aria-label="'+prev+'">'+I("l")+'</button><button class="btn" data-act="calToday" type="button">Aujourd\'hui</button><button class="iconbtn card" data-act="calMove" data-v="1" type="button" aria-label="'+next+'">'+I("r")+'</button></div></div>'}
function vWeek(){
 const t=TODAY();if(!S.wk)S.wk=mondayOf(S.sel||t);const w0=S.wk,w6=addD(w0,6);
 let h=calHead("Agenda commun",esc(fmt(w0,{day:"numeric",month:"short"}))+" – <em>"+esc(fmt(w6,{day:"numeric",month:"short",year:"numeric"}))+"</em>","Semaine précédente","Semaine suivante");
 {let wi=[];for(let i=0;i<7;i++)wi=wi.concat(dayItems(addD(w0,i),false,true));h+=summaryCard(wi)}
 let c="";for(let i=0;i<7;i++){const d=addD(w0,i),all=dayItems(d,false,true);
  c+='<section class="card wkd'+(d===t?" today":"")+(d===S.sel?" sel":"")+(holiday(d)?" fer":"")+'" data-d="'+d+'"><button type="button" class="wh" data-act="selDay" data-d="'+d+'" aria-label="'+esc(fmt(d,{weekday:"long",day:"numeric",month:"long"}))+'"><span>'+esc(cap(fmt(d,{weekday:"short"})))+'</span><b>'+pd(d).getDate()+'</b><i class="wn">'+(all.length||"")+'</i></button>'+(holiday(d)?'<span class="hol">'+esc(holiday(d))+'</span>':"")+all.map(chipW).join("")+'<button type="button" class="wadd" data-act="newTask" data-d="'+d+'" aria-label="Ajouter">'+I("plus")+'</button></section>'}
 h+='<div class="wk">'+c+'</div>';
 const items=dayItems(S.sel,false,true);
 h+=section(cap(fmt(S.sel,{weekday:"long",day:"numeric",month:"long"}))+"",items.length,holLine(S.sel)+(items.length?listBox(items.map(rowFor).join("")):'<div class="card empty">Journée libre.</div>'),'<button class="btn sm" data-act="newTask" data-d="'+S.sel+'" type="button">'+I("plus")+'Ajouter à cette date</button>');
 return h}
/* Nom du jour férié, en rouge, avant les éléments du jour */
export const holLine=d=>holiday(d)?'<div class="hol holl">'+esc(holiday(d))+'</div>':"";
export function vCal(){
 if(S.calMode==="week")return vWeek();
 const first=pd(S.cal),t=TODAY();const off=(first.getDay()+6)%7;let d=addD(S.cal,-off);
 let h=calHead("Agenda commun",esc(cap(first.toLocaleDateString("fr-FR",{month:"long"})))+' <em>'+first.getFullYear()+'</em>',"Mois précédent","Mois suivant");
 {let mi=[],m=S.cal.slice(0,7);for(let x=S.cal;x.slice(0,7)===m;x=addD(x,1))mi=mi.concat(dayItems(x,false,true));h+=summaryCard(mi)}
 let cells="";for(let i=0;i<7;i++)cells+='<div class="dh">'+["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"][i]+'</div>';
 for(let i=0;i<42;i++){
  const all=dayItems(d,false,true),out=d.slice(0,7)!==S.cal.slice(0,7);
  cells+='<button type="button" class="cell'+(out?" out":"")+(d===t?" today":"")+(d===S.sel?" sel":"")+(holiday(d)?" fer":"")+'" data-act="selDay" data-d="'+d+'" aria-label="'+esc(fmt(d,{weekday:"long",day:"numeric",month:"long"}))+'"><span class="dr"><span class="d">'+pd(d).getDate()+'</span>'+(holiday(d)?'<span class="hol">'+esc(holiday(d))+'</span>':"")+'</span>'+all.slice(0,3).map(chip).join("")+(all.length>3?'<span class="more">+'+(all.length-3)+'</span>':"")+'<span class="mini">'+all.slice(0,4).map(x=>'<i class="k-'+typeCls(x)+'"></i>').join("")+'</span><i class="cn">'+(all.length||"")+'</i></button>';
  d=addD(d,1)}
 const items=dayItems(S.sel,false,true);
 h+='<div class="split"><div><div class="card" style="overflow:hidden"><div class="cal">'+cells+'</div></div>'+'</div><div><div class="eyebrow">'+esc(cap(fmt(S.sel,{weekday:"long",day:"numeric",month:"long"})))+'</div>'+holLine(S.sel)+'<div style="display:flex;gap:8px;margin:10px 0 12px"><button class="btn sm" data-act="newTask" data-d="'+S.sel+'" type="button">'+I("plus")+'Ajouter à cette date</button></div>'+(items.length?listBox(items.map(rowFor).join("")):'<div class="card empty">Journée libre.</div>')+'<p class="sub" style="font-size:12.5px;margin-top:12px">Glissez un élément par sa poignée pour changer son ordre, quel que soit son type, ou sur un jour du calendrier pour le déplacer.</p></div></div>';
 return h}
