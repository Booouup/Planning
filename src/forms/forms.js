/* Formulaires : tâche, habitude, étiquette, thème, profil. */
import { COLORS, ETY, I, TODAY, esc, etype } from "../core/utils.js";
import { S } from "../core/state.js";
import { localMember } from "../core/importer.js";
import { Cloud } from "../platform/cloud.js";
import { memb, thDesc, thLabel, thTree, thm, PRIO_NAMES } from "../core/model.js";
import { acts, cmtBox, fld, itemRow, memOpts, modal, opts, pickv, sel, visF, whoOpts } from "./fields.js";
import { whoOf } from "../core/model.js";

const keep=t=>{S.orig=t.id?JSON.parse(JSON.stringify(t)):null};
export function taskForm(t){keep(t);
 const k=t.kind||"task",its=t.items&&t.items.length?t.items:(k==="list"?[{t:"",d:0}]:[]),src=t.id&&k==="event"?"events":"tasks";
 modal('<h3 id="mh"'+(t.id?"":' data-n="1"')+'>'+(t.id?"Modifier":k==="note"?"Nouvelle note":k==="list"?"Nouvelle liste":k==="event"?{rdv:"Nouveau rendez-vous",anniv:"Nouvel anniversaire",sortie:"Nouvelle sortie"}[etype(t)]:"Nouvelle tâche")+'</h3>'+
 fld("","Type",opts("kind",[["task","Tâche",I("tasks")],["list","Liste à cocher",I("check")],["note","Note",I("note")],["rdv","Rendez-vous",I("rdv")],["anniv","Anniversaire",I("gift")],["sortie","Sortie",I("pin")]],k==="event"?etype(t):k))+
 fld("f-title","Titre",'<input class="in" id="f-title" value="'+esc(t.title||"")+'" placeholder="Titre" autocomplete="off">')+visF(t)+
 fld("","Éléments à cocher",'<div id="f-items">'+its.map(itemRow).join("")+'</div><div><button type="button" class="btn sm" data-act="itemAdd">'+I("plus")+'Ajouter un élément</button></div>',"kl")+
 '<div class="three kd">'+fld("f-due","Date",'<input class="in" type="date" id="f-due" value="'+esc(t.due||t.date||"")+'">')+fld("f-time","Heure de début",'<input class="in" type="time" id="f-time" value="'+esc(t.time||"")+'">')+fld("f-end","Heure de fin",'<input class="in" type="time" id="f-end" value="'+esc(t.end||"")+'">')+'</div>'+
 fld("f-place","Lieu",'<input class="in" id="f-place" value="'+esc(t.place||"")+'" autocomplete="off">',"ke")+
 fld("","Qui participe ? (par défaut toute la famille)",whoOpts(whoOf(t)),"kep")+
 '<div class="two">'+fld("f-list","Étiquette",sel("f-list",[["","Aucune"]].concat(S.lists.map(l=>[l.id,l.name]),[["__new","+ Nouvelle étiquette…"]]),t.list)+'<div class="ncat" id="ncat" hidden><input class="in" id="f-newcat" placeholder="Nom de l\'étiquette" autocomplete="off"><button class="btn primary" type="button" data-act="catAdd">Ajouter</button><button class="btn" type="button" data-act="catCancel" aria-label="Annuler">✕</button></div>')+fld("f-theme","Thème",sel("f-theme",[["","Aucun"]].concat(thTree().map(o=>[o.t.id,thLabel(o)])),t.theme))+'</div>'+
 fld("","Priorité",opts("prio",[3,2,1,0].map(n=>[String(n),PRIO_NAMES[n]]),t.prio||0))+
 fld("f-rep","Répétition",sel("f-rep",[["","Jamais"],["daily","Chaque jour"],["weekdays","Jours ouvrés (lun–ven)"],["weekly","Chaque semaine"],["biweekly","Toutes les 2 semaines"],["monthly","Chaque mois"],["yearly","Chaque année"]],t.repeat===undefined&&k==="event"&&etype(t)==="anniv"?"yearly":t.repeat),"kt")+
 fld("f-rem","Rappel",sel("f-rem",[["","Par défaut"],["none","Aucun"],["0","À l\'heure"],["10","10 minutes avant"],["30","30 minutes avant"],["60","1 heure avant"],["1440","La veille"]],t.remind),"kr")+
 fld("f-notes","Notes",'<textarea class="in" id="f-notes">'+esc(t.notes||"")+'</textarea>')+cmtBox(t,src)+acts(src,t.id,"saveTask",t.priv))}
export function applyKind(){const kv=pickv("kind")||"task",k=ETY[kv]?"event":kv,pr=pickv("vis")==="priv",ev=k==="event",hide=(s,f)=>document.querySelectorAll("#layer "+s).forEach(e=>{e.hidden=f});
 hide(".kt",k==="note");hide(".kr",k==="note");hide(".kd",false);hide(".kl",k!=="list");hide(".ke",!ev);hide(".kep",pr);hide(".so",pr);
 {const rp=document.getElementById("f-rep");if(rp&&!rp.dataset.t){rp.dataset.t="1"}if(rp&&kv==="anniv"&&!rp.dataset.u&&!rp.value)rp.value="yearly";if(rp&&kv!=="anniv"&&rp.dataset.au==="1"&&rp.value==="yearly")rp.value="";if(rp)rp.dataset.au=kv==="anniv"?"1":"0"}
 const mh=document.getElementById("mh");if(mh&&mh.dataset.n)mh.textContent={task:"Nouvelle tâche",list:"Nouvelle liste",note:"Nouvelle note",rdv:"Nouveau rendez-vous",anniv:"Nouvel anniversaire",sortie:"Nouvelle sortie"}[kv];
 const fi=document.getElementById("f-items");if(k==="list"&&fi&&!fi.children.length)fi.insertAdjacentHTML("beforeend",itemRow({}));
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
 fld("","Visibilité",opts("vis",[["shared","Famille",I("users")],["priv","Privé",I("lock")]],t.id?(t.priv?"priv":"shared"):(pt&&pt.priv?"priv":S.qv)))+
 '<p class="sub" style="margin:-4px 0 0">Un thème privé n\'est visible que par vous, ainsi que les éléments qui lui sont rattachés.</p>'+acts("themes",t.id,"saveTheme",t.priv))}
export function blocStyleForm(){
 S.blocPick="band";
 const o=(s,l,d,m)=>'<button type="button" class="bso'+(s==="band"?" on":"")+'" data-act="blocPick" data-v="'+s+'" data-d="'+d+'" aria-pressed="'+(s==="band")+'"><div class="bsm bsm-'+s+'">'+m+'</div><b>'+l+'</b></button>';
 const blk=(t,c,n,rows)=>'<div class="bsb" style="--bc:'+c+'"><div class="bsh"><span>'+t+'</span><span>'+n+'</span></div><div class="bsc">'+rows+'</div></div>';
 modal('<h3>Choisissez l\'apparence de vos blocs</h3><p class="sub" style="margin:-6px 0 4px">Thèmes, priorités, tâches : tous les blocs suivront ce style. Vous pourrez le changer à tout moment dans Réglages.</p>'+
 '<div class="bsg">'+o("band","En-tête de couleur","Le titre est sur un bandeau de couleur : le plus visible, et chaque thème garde sa couleur.",'<i></i><u></u>')+o("plain","Bloc blanc, liseré","Un bloc blanc avec un fin liseré de couleur en haut : sobre et léger sur la page.",'<i></i><u></u>')+o("bare","Titre sur le fond","Pas de bloc : le titre est posé sur le fond de la page, le plus discret.",'<i></i><u></u>')+'</div>'+
 '<p class="sub" id="bsd" style="margin:0">Le titre est sur un bandeau de couleur : le plus visible, et chaque thème garde sa couleur.</p>'+
 '<div class="bsp" id="bsp" data-s="band">'+blk("Aujourd\'hui","#0F6E56",3,'<div class="bst">Appeler le plombier</div><div class="bst m">Dîner chez Mamie</div><div class="bst v">Courses de la semaine</div>')+blk("En retard","#C2410C",2,'<div class="bst">Renouveler l\'assurance</div><div class="bst">Payer la cantine</div>')+'</div>'+
 '<div class="acts"><span class="sp"></span><button class="btn primary" type="button" data-act="blocOk">Continuer</button></div>',true)}
export function profileForm(first){
 const m=memb(S.uid)||(Cloud.ready&&localMember())||{};
 modal('<h3>'+(first?"Bienvenue chez vous":"Mon profil")+'</h3>'+(first?'<p class="sub" style="margin:-6px 0 4px">Choisissez le prénom et la couleur qui vous représenteront dans la famille.</p>':"")+fld("f-title","Prénom",'<input class="in" id="f-title" value="'+esc(m.name||"")+'" autocomplete="off">')+
 fld("","Couleur",'<div class="opts">'+COLORS.map(c=>'<button type="button" class="sw" style="--c:'+c+'" data-act="pick" data-g="col" data-v="'+c+'" aria-label="Couleur" aria-pressed="'+((m.color||COLORS[S.members.length%COLORS.length])===c)+'"></button>').join("")+'</div>')+
 (first&&Cloud.on&&!Cloud.user?'<button class="pill" type="button" data-act="account" style="align-self:flex-start">J\'ai un compte ou un code d\'invitation</button>':"")+
 '<div class="acts">'+(first?"":'<button class="btn" type="button" data-act="closeModal">Annuler</button>')+'<button class="btn primary" type="button" data-act="saveProfile">Enregistrer</button></div>',first)}
