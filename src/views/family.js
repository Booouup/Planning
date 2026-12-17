/* Vue Famille. */
import { TODAY, addD, esc, okc, ymd } from "../core/utils.js";
import { S } from "../core/state.js";
import { av, checked, inHabit, sched, whoOf } from "../core/model.js";
import { Cloud } from "../platform/cloud.js";
import { section } from "./parts.js";

export function vFam(){
 const t=TODAY(),w=addD(t,-6);
 let h='<div class="head"><div><div class="eyebrow">Cette semaine</div><h1 class="h1">Famille</h1></div></div><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr))">';
 h+=S.members.map(m=>{
  const dn=S.tasks.filter(x=>!x.priv&&x.done&&x.doneBy===m.id&&x.doneAt&&ymd(new Date(x.doneAt))>=w).length;
  const op=S.tasks.filter(x=>!x.priv&&!x.done&&x.kind!=="note"&&(!whoOf(x).length||whoOf(x).indexOf(m.id)>=0)).length;
  let s=0,c=0;S.habits.filter(x=>!x.priv&&inHabit(x,m.id)).forEach(x=>{for(let i=0;i<7;i++){const d=addD(t,-i);if(sched(x,d)){s++;if(checked(x.id,d,m.id))c++}}});
  const p=s?Math.round(c/s*100):0;
  return'<article class="card mem"><header>'+av(m.id,44)+'<div><h3>'+esc(m.name)+'</h3>'+(m.id===S.uid?'<button class="pill" data-act="editProfile" type="button">Modifier mon profil</button>':"")+'</div></header><div class="nums"><div><b>'+dn+'</b>terminées</div><div><b>'+op+'</b>à faire</div><div><b>'+p+'%</b>habitudes</div></div><div class="bar" style="margin:0"><i style="width:'+p+'%;background:'+okc(m.color)+'"></i></div><button class="btn sm" data-act="famTasks" data-id="'+esc(m.id)+'" type="button" style="align-self:flex-start">Voir ses tâches</button>'+(Cloud.ready&&Cloud.isOwner&&m.id!==S.uid?'<button class="btn sm danger" data-act="memberDel" data-id="'+esc(m.id)+'" type="button" style="align-self:flex-start">Retirer du foyer</button>':"")+'</article>'}).join("")+'</div>';
 const priv="Ce que vous marquez Privé reste visible par vous seul.";
 h+='<div id="famsec">'+section("Inviter un proche",null,'<div class="card empty" style="text-align:left;color:var(--ink2)">'+(Cloud.ready?'Créez un code et envoyez-le à la personne : elle crée son compte, choisit son prénom et sa couleur, puis apparaît ici. '+priv+'<div style="margin-top:14px"><button class="btn accent" type="button" data-act="invite">Créer un code d\'invitation</button></div>'
  :Cloud.on?'Pour partager votre planning, connectez-vous et créez votre foyer. '+priv+'<div style="margin-top:14px"><button class="btn accent" type="button" data-act="account">Se connecter</button></div>'
  :'Le partage avec la famille sera possible quand la synchronisation sera activée. '+priv)+'</div>')+'</div>';
 return h}
