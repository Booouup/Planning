/* Vue Habitudes. */
import { DOW, I, TODAY, addD, esc, fmt, pd } from "../core/utils.js";
import { S } from "../core/state.js";
import { av, checked, inHabit, memb, sched, streak } from "../core/model.js";
import { H, lk } from "./parts.js";

export function vHabits(){
 const t=TODAY(),days=[];for(let i=6;i>=0;i--)days.push(addD(t,-i));
 let h='<div class="head"><div><div class="eyebrow">Régularité</div><h1 class="h1">Habitudes</h1></div><button class="btn accent" data-act="newHabit" type="button">'+I("plus")+'Nouvelle habitude</button></div>';
 h+='<div class="tabs" style="margin-bottom:14px"><button class="btn sm" data-act="newHabit" type="button">'+I("plus")+'Ajouter une habitude</button></div>';
 if(!H().length)return h+'<div class="card empty">Créez une première habitude : boire de l\'eau, lire 15 minutes, sortir le chien. Chacun coche la sienne.</div>';
 h+='<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr))">'+H().map(hb=>{
  const mine=inHabit(hb,S.uid),who=(hb.priv?[S.uid]:(hb.who&&hb.who.length?hb.who:S.members.map(m=>m.id))).map(memb).filter(Boolean);
  const sch=hb.days&&hb.days.length&&hb.days.length<7?[1,2,3,4,5,6,0].filter(i=>hb.days.indexOf(i)>=0).map(i=>DOW[i]).join(" "):"Tous les jours";
  return'<article class="card hab"><header><b>'+esc(hb.name)+'</b>'+(mine?'<span class="streak">'+I("flame")+streak(hb,S.uid)+' j</span>':"")+'<button class="pill" data-act="openHabit" data-id="'+esc(hb.id)+'" type="button">Modifier</button></header>'+
  (mine?'<div class="week">'+days.map(d=>{const ok=sched(hb,d),on=checked(hb.id,d,S.uid);return'<div class="wd'+(d===t?" today":"")+'"><span>'+DOW[pd(d).getDay()]+'</span><button type="button" class="'+(on?"on ":"")+(ok?"":"off ")+(d===t?"now":"")+'" '+(ok?'data-act="toggleHabit" data-id="'+esc(hb.id)+'" data-d="'+d+'"':"disabled")+' aria-label="'+esc(fmt(d,{weekday:"long",day:"numeric"}))+'">'+I("check")+'</button></div>'}).join("")+'</div>':'<div class="sub" style="margin:0">Vous ne participez pas à cette habitude.</div>')+
  '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><span class="pill">'+esc(sch)+'</span>'+(hb.priv?lk():'')+'<span class="avs">'+who.map(m=>'<span style="opacity:'+(checked(hb.id,t,m.id)?1:.3)+'">'+av(m.id,26)+'</span>').join("")+'</span></div></article>'}).join("")+'</div>';
 return h}
