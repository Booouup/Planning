/* Formulaires : tâche, habitude, étiquette, thème, profil. */
import { COLORS, I, TODAY, esc } from "../core/utils.js";
import { S } from "../core/state.js";
import { localMember } from "../core/importer.js";
import { Cloud } from "../platform/cloud.js";
import { memb, thDesc, thLabel, thTree, thm } from "../core/model.js";
import { acts, cmtBox, fld, itemRow, memOpts, modal, opts, pickv, sel, visF } from "./fields.js";

const keep=t=>{S.orig=t.id?JSON.parse(JSON.stringify(t)):null};
export function taskForm(t){keep(t);
 const k=t.kind||"task",its=t.items&&t.items.length?t.items:(k==="list"?[{t:"",d:0}]:[]),src=t.id&&k==="event"?"events":"tasks";
 modal('<h3 id="mh"'+(t.id?"":' data-n="1"')+'>'+(t.id?"Modifier":k==="note"?"Nouvelle note":k==="list"?"Nouvelle liste":k==="event"?"Nouvel événement":"Nouvelle tâche")+'</h3>'+
 fld("","Type",opts("kind",[["task","Tâche",I("tasks")],["list","Liste à cocher",I("check")],["note","Note",I("note")],["event","Événement",I("cal")]],k))+
 fld("f-title","Titre",'<input class="in" id="f-title" value="'+esc(t.title||"")+'" placeholder="Titre" autocomplete="off">')+visF(t)+
 fld("","Éléments à cocher",'<div id="f-items">'+its.map(itemRow).join("")+'</div><div><button type="button" class="btn sm" data-act="itemAdd">'+I("plus")+'Ajouter un élément</button></div>',"kl")+
 '<div class="two kd">'+fld("f-due","Date",'<input class="in" type="date" id="f-due" value="'+esc(t.due||t.date||(k==="event"?TODAY():""))+'">')+fld("f-time","Heure",'<input class="in" type="time" id="f-time" value="'+esc(t.time||"")+'">')+'</div>'+
 '<div class="two ke">'+fld("f-end","Fin",'<input class="in" type="time" id="f-end" value="'+esc(t.end||"")+'">')+fld("f-place","Lieu",'<input class="in" id="f-place" value="'+esc(t.place||"")+'" autocomplete="off">')+'</div>'+
 fld("","Qui participe ? (aucun choix = toute la famille)",opts("who",memOpts(),k==="event"&&Array.isArray(t.who)?t.who:[],true),"kep")+
 '<div class="two">'+fld("f-list","Étiquette",sel("f-list",[["","Aucune"]].concat(S.lists.map(l=>[l.id,l.name]),[["__new","+ Nouvelle étiquette…"]]),t.list)+'<div class="ncat" id="ncat" hidden><input class="in" id="f-newcat" placeholder="Nom de l\'étiquette" autocomplete="off"><button class="btn primary" type="button" data-act="catAdd">Ajouter</button><button class="btn" type="button" data-act="catCancel" aria-label="Annuler">✕</button></div>',"kp")+fld("f-theme","Thème",sel("f-theme",[["","Aucun"]].concat(thTree().map(o=>[o.t.id,thLabel(o)])),t.theme))+fld("f-who","Pour",sel("f-who",[["","Tout le monde"]].concat(S.members.map(m=>[m.id,m.name])),typeof t.who==="string"?t.who:""),"kpw")+'</div>'+
 fld("","Priorité",opts("prio",[["0","Aucune"],["1","Basse"],["2","Moyenne"],["3","Haute"]],t.prio||0),"kt")+
 fld("f-rep","Répétition",sel("f-rep",[["","Jamais"],["daily","Chaque jour"],["weekdays","Jours ouvrés (lun–ven)"],["weekly","Chaque semaine"],["biweekly","Toutes les 2 semaines"],["monthly","Chaque mois"],["yearly","Chaque année"]],t.repeat),"kt")+
 fld("f-rem","Rappel",sel("f-rem",[["","Par défaut"],["none","Aucun"],["0","À l\'heure"],["10","10 minutes avant"],["30","30 minutes avant"],["60","1 heure avant"],["1440","La veille"]],t.remind),"kr")+
 fld("f-notes","Notes",'<textarea class="in" id="f-notes">'+esc(t.notes||"")+'</textarea>')+cmtBox(t,src)+acts(src,t.id,"saveTask",t.priv))}
export function applyKind(){const k=pickv("kind")||"task",pr=pickv("vis")==="priv",ev=k==="event",hide=(s,f)=>document.querySelectorAll("#layer "+s).forEach(e=>{e.hidden=f});
 hide(".kt",k==="note"||ev);hide(".kr",k==="note");hide(".kd",false);hide(".kl",k!=="list");hide(".ke",!ev);hide(".kp",ev);hide(".kpw",ev||pr);hide(".kep",!ev||pr);hide(".so",pr);
 const mh=document.getElementById("mh");if(mh&&mh.dataset.n)mh.textContent={task:"Nouvelle tâche",list:"Nouvelle liste",note:"Nouvelle note",event:"Nouvel événement"}[k];
 const fi=document.getElementById("f-items");if(k==="list"&&fi&&!fi.children.length)fi.insertAdjacentHTML("beforeend",itemRow({}));
 const dd=document.getElementById("f-due");if(ev&&dd&&!dd.value)dd.value=TODAY();
 const lb=document.querySelector('#layer label[for="f-time"]');if(lb)lb.textContent=ev?"Début":"Heure";
 const n=document.getElementById("f-notes");if(n)n.style.height=k==="note"?"190px":""}
export function eventForm(e){taskForm(Object.assign({},e,{kind:"event"}))}
export function habitForm(h){keep(h);
 const days=h.days&&h.days.length?h.days.map(String):["1","2","3","4","5","6","0"];
 modal('<h3>'+(h.id?"Modifier l'habitude":"Nouvelle habitude")+'</h3>'+fld("f-title","Nom",'<input class="in" id="f-title" value="'+esc(h.name||"")+'" placeholder="Lire 15 minutes" autocomplete="off">')+visF(h)+
 fld("","Jours",opts("days",[["1","Lun"],["2","Mar"],["3","Mer"],["4","Jeu"],["5","Ven"],["6","Sam"],["0","Dim"]],days,true))+
 fld("","Qui participe ? (aucun choix = toute la famille)",opts("who",memOpts(),h.who||[],true),"so")+acts("habits",h.id,"saveHabit",h.priv))}
export function listForm(l){modal('<h3>'+(l.id?"Renommer l'étiquette":"Nouvelle étiquette")+'</h3>'+fld("f-title","Nom",'<input class="in" id="f-title" value="'+esc(l.name||"")+'" placeholder="Courses" autocomplete="off">')+acts("lists",l.id,"saveList"))}
export function themeForm(t){keep(t);
 const pt=thm(t.parent),col=t.color||(pt&&pt.color)||COLORS[S.themes.length%COLORS.length],ex=t.id?thDesc(t.id):{};
 modal('<h3>'+(t.id?"Modifier le thème":"Nouveau thème")+'</h3>'+fld("f-title","Nom",'<input class="in" id="f-title" value="'+esc(t.name||"")+'" placeholder="Pharmacie" autocomplete="off">')+
 fld("f-parent","Placé dans",sel("f-parent",[["","Aucun (thème principal)"]].concat(thTree().filter(o=>!ex[o.t.id]).map(o=>[o.t.id,thLabel(o)])),t.parent||""))+
 fld("","Couleur",'<div class="opts">'+COLORS.map(c=>'<button type="button" class="sw" style="--c:'+c+'" data-act="pick" data-g="tcol" data-v="'+c+'" aria-label="Couleur" aria-pressed="'+(col===c)+'"></button>').join("")+'</div>')+
 fld("f-tdue","Échéance (facultatif)",'<input class="in" type="date" id="f-tdue" value="'+esc(t.due||"")+'">')+
 fld("","Visibilité",opts("vis",[["shared","Famille",I("users")],["priv","Personnel",I("lock")]],t.id?(t.priv?"priv":"shared"):(pt?(pt.priv?"priv":"shared"):"priv")))+
 '<p class="sub" style="margin:-4px 0 0">Un thème personnel n\'est visible que par vous, ainsi que les éléments qui lui sont rattachés.</p>'+acts("themes",t.id,"saveTheme",t.priv))}
export function profileForm(first){
 const m=memb(S.uid)||(Cloud.ready&&localMember())||{};
 modal('<h3>'+(first?"Bienvenue chez vous":"Mon profil")+'</h3>'+(first?'<p class="sub" style="margin:-6px 0 4px">Choisissez le prénom et la couleur qui vous représenteront dans la famille.</p>':"")+fld("f-title","Prénom",'<input class="in" id="f-title" value="'+esc(m.name||"")+'" autocomplete="off">')+
 fld("","Couleur",'<div class="opts">'+COLORS.map(c=>'<button type="button" class="sw" style="--c:'+c+'" data-act="pick" data-g="col" data-v="'+c+'" aria-label="Couleur" aria-pressed="'+((m.color||COLORS[S.members.length%COLORS.length])===c)+'"></button>').join("")+'</div>')+
 (first&&Cloud.on&&!Cloud.user?'<button class="pill" type="button" data-act="account" style="align-self:flex-start">J\'ai un compte ou un code d\'invitation</button>':"")+
 '<div class="acts">'+(first?"":'<button class="btn" type="button" data-act="closeModal">Annuler</button>')+'<button class="btn primary" type="button" data-act="saveProfile">Enregistrer</button></div>',first)}
