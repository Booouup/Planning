/* Vue Réglages, sauvegarde et corbeille. */
import { I, TYPE_COLORS, TYPE_PALETTE, ago, esc } from "../core/utils.js";
import { S, SETTINGS, pref } from "../core/state.js";
import { Cloud } from "../platform/cloud.js";
import { Desk, desktop } from "../platform/desktop.js";
import { installState, notifState } from "../platform/web.js";
import { listBox, section } from "./parts.js";
import { navHid, navList } from "./nav.js";

function setRow(it){
 const v=pref(it.key);
 if(it.type==="select")return'<div class="row" style="cursor:default"><div class="t"><b>'+esc(it.label)+'</b>'+(it.desc?'<small>'+esc(it.desc)+'</small>':"")+'</div><select class="in" style="width:auto;min-width:150px" data-pref="'+esc(it.key)+'" aria-label="'+esc(it.label)+'">'+it.options.slice().sort((p,q)=>(String(q[0])===String(it.def))-(String(p[0])===String(it.def))).map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(v)?" selected":"")+'>'+esc(o[1])+'</option>').join("")+'</select></div>';
 return'<div class="row" role="button" tabindex="0" data-act="setPref" data-k="'+esc(it.key)+'"><div class="t"><b>'+esc(it.label)+'</b>'+(it.desc?'<small style="display:block">'+esc(it.desc)+'</small>':"")+'</div><span class="sw2" role="switch" aria-checked="'+!!v+'" aria-label="'+esc(it.label)+'"></span></div>'}
function vAccount(){if(!Cloud.on)return"";
 const r=(b,d,btn)=>'<div class="row" style="cursor:default"><div class="t"><b>'+b+'</b><small style="display:block">'+d+'</small></div>'+btn+'</div>';
 return'<div id="accsec">'+section("Compte et synchronisation",null,listBox(Cloud.ready?r(esc(Cloud.user.email),"Connecté. Vos éléments sont synchronisés sur tous vos appareils.",'<button class="btn" type="button" data-act="signOut">Se déconnecter</button>')+
  r("Foyer « "+esc(Cloud.name)+" »",Cloud.isOwner?"Vous avez créé ce foyer. Invitez vos proches depuis l'onglet Famille.":"Vous partagez les éléments « Famille » avec ce foyer.",Cloud.isOwner||!Cloud.owner?"":'<button class="btn" type="button" data-act="homeLeave">Quitter</button>')
  :r("Mode local","Vos données restent sur cet appareil. Connectez-vous pour les retrouver partout et les partager en famille.",'<button class="btn" type="button" data-act="account">Se connecter</button>')))+'</div>'}
function vApp(){
 const i=installState(),n=notifState(),r=(b,d,btn)=>'<div class="row" style="cursor:default"><div class="t"><b>'+b+'</b><small style="display:block">'+d+'</small></div>'+(btn||"")+'</div>';
 if(desktop)return'<div id="appsec">'+section("Cet appareil",null,listBox(
  '<div class="row" role="button" tabindex="0" data-act="deskAuto"><div class="t"><b>Démarrer avec l\'ordinateur</b><small style="display:block">Planning s\'ouvre discrètement, près de l\'horloge, pour ne manquer aucun rappel.</small></div><span class="sw2" role="switch" aria-checked="'+Desk.auto+'" aria-label="Démarrer avec l\'ordinateur"></span></div>'+
  r("Rappels activés","Ils s'affichent même fenêtre fermée, tant que Planning est actif près de l'horloge.")+
  (Desk.next?r("Mise à jour disponible","Version "+esc(Desk.next)+". Planning se ferme puis se relance, vos données sont conservées.",'<button class="btn" type="button" data-act="deskUpdate"'+(Desk.busy?" disabled":"")+'>'+I("dl")+(Desk.busy?"Installation…":"Mettre à jour")+'</button>'):"")))+'</div>';
 const a=(i==="prompt"||i==="guide"?r("Installer l'application","Planning s'ouvre alors comme une application, avec son icône, même sans connexion.",'<button class="btn" type="button" data-act="install">'+I("dl")+'Installer</button>'):"")+
 (n==="prompt"?r("Activer les rappels","Affiche les rappels en notifications quand Planning est ouvert.",'<button class="btn" type="button" data-act="remind">'+I("bell")+'Activer</button>'):n==="granted"?r("Rappels activés","Les notifications s'affichent quand Planning est ouvert, même en arrière-plan."):n==="denied"?r("Rappels bloqués","Les rappels s'affichent dans Planning. Pour les notifications, autorisez-les dans les réglages du navigateur ou de l'appareil."):"");
 return a?'<div id="appsec">'+section("Cet appareil",null,listBox(a))+'</div>':""}
function vData(){
 const tr=S.trash.filter(x=>x.main).sort((a,b)=>b.at-a.at),TY={tasks:"Tâche",events:"Événement",habits:"Habitude",themes:"Thème"};
 let h=section("Sauvegarde",null,listBox('<div class="row" style="cursor:default;flex-wrap:wrap"><div class="t"><b>Exporter mes données</b><small style="display:block">Tâches, notes, listes, événements, habitudes et thèmes auxquels vous avez accès, dans un fichier à garder.</small></div><button class="btn" type="button" data-act="exportData">'+I("dl")+'Télécharger</button><button class="btn" type="button" data-act="exportCopy">'+I("copy")+'Copier</button></div><div class="row" style="cursor:default"><div class="t"><b>Restaurer une sauvegarde</b><small style="display:block">Ajoute ce qui manque, sans modifier l\'existant.</small></div><button class="btn" type="button" data-act="importData">Importer…</button></div>'));
 h+=section("Corbeille",tr.length,listBox(tr.length?tr.map(x=>{const n=S.trash.filter(y=>y.grp===x.grp).length;return'<div class="row" style="cursor:default"><div class="t"><b>'+esc(x.title||"(sans titre)")+'</b><small style="display:block">'+esc(TY[x.col]||"")+' · supprimé '+esc(ago(x.at))+(n>1?" · avec "+(n-1)+" autre"+(n>2?"s":""):"")+'</small></div><button class="btn" type="button" data-act="trashRestore" data-id="'+esc(x.id)+'">Restaurer</button><button class="btn" type="button" data-act="trashDel" data-id="'+esc(x.id)+'" aria-label="Supprimer définitivement">'+I("trash")+'</button></div>'}).join(""):'<div class="empty" style="padding:20px">La corbeille est vide. Les éléments supprimés y restent 30 jours.</div>'),tr.length?'<button class="btn sm" data-act="trashEmpty" type="button">Vider</button>':"");
 return h}
/* Les réglages sont rangés en rubriques. Une entrée = un réglage ou un bloc ; k = mots cherchés par le champ de recherche. */
const ITEMS=SETTINGS.flatMap(g=>g.items);
const rowE=k=>{const it=ITEMS.find(i=>i.key===k);return it&&(!it.when||it.when())?{k:(it.label+" "+(it.desc||"")).toLowerCase(),h:setRow(it),row:true,key:k}:null};
function tabsBlock(){const nl=navList(),nh=navHid();
 return{k:"onglets du menu ordre afficher masquer autre",h:section("Onglets du menu",null,listBox(nl.map((n,i)=>'<div class="row" style="cursor:default"><span style="color:var(--ink3);display:flex">'+I(n[2])+'</span><div class="t"><b>'+esc(n[1])+'</b><small style="display:block">'+(nh.indexOf(n[0])>=0?"Dans « Autre »":"Affiché dans le menu")+'</small></div><span class="sw2" role="switch" tabindex="0" data-act="navVis" data-v="'+n[0]+'" aria-checked="'+(nh.indexOf(n[0])<0)+'" aria-label="Afficher '+esc(n[1])+'" style="margin-right:10px"></span><button class="btn" type="button" data-act="navMove" data-v="'+n[0]+'" data-d="-1" aria-label="Monter"'+(i?"":" disabled")+'>↑</button><button class="btn" type="button" data-act="navMove" data-v="'+n[0]+'" data-d="1" aria-label="Descendre"'+(i<nl.length-1?"":" disabled")+'>↓</button></div>').join("")))+'<p class="sub" style="margin:-4px 0 0">Les onglets désactivés sont regroupés dans « Autre ». Sur téléphone, maintenez un onglet de la barre du bas puis glissez-le ; sur ordinateur, glissez les onglets dans le menu de gauche.</p>'}}
function colorsBlock(){const o=pref("typeColors")||{};
 return{k:"couleurs des types tâche liste note rendez-vous anniversaire sortie",h:section("Couleurs des types d'éléments",null,listBox(TYPE_COLORS.map(t=>{const cur=TYPE_PALETTE.indexOf(o[t[0]])>=0?o[t[0]]:t[2];return'<div class="row" style="cursor:default;flex-wrap:wrap"><div class="t"><b>'+esc(t[1])+'</b></div><div class="opts">'+TYPE_PALETTE.map(c=>'<button type="button" class="sw" style="--c:'+c+'" data-act="typeColor" data-t="'+t[0]+'" data-v="'+c+'" aria-label="'+esc(t[1])+' : couleur '+c+'" aria-pressed="'+(cur===c)+'"></button>').join("")+'</div></div>'}).join("")+'<div class="row" style="cursor:default"><div class="t"><small style="display:block">Ces couleurs servent aux bulles, à la légende et aux pastilles, quand le code couleurs est « Types ». Elles ont été choisies pour que le texte reste lisible.</small></div><button class="btn" type="button" data-act="typeColorsReset">Couleurs d\'origine</button></div>'))}}
const blk=(k,h)=>h?{k:k,h:h}:null;
function rubrics(){
 const used={},R=(keys)=>keys.map(k=>{used[k]=1;return rowE(k)});
 const R1=[blk("compte synchronisation foyer connexion déconnecter quitter famille",vAccount())];
 const R2=R(["size","longTitles","colorInt","colorCode"]).concat([colorsBlock()]);
 const R3=R(["thStyle","thCard"]).concat([tabsBlock()]);
 const R4=R(["dayView","holidays","annivDays","showDone","doneRange"]);
 const R5=R(["undoSecs"]);
 const rest=ITEMS.filter(i=>!used[i.key]).map(i=>rowE(i.key));
 const app=vApp();
 const R6=[blk("rappels notifications installer application cet appareil démarrer ordinateur mise à jour",app)];
 const d=vData();
 const R7=[{k:"sauvegarde exporter importer restaurer corbeille supprimés restaurer vider",h:d}];
 const L=[["acct","Compte et famille","users",R1],["look","Apparence","palette",R2],["themes","Thèmes et menu","theme",R3],["tasks","Tâches et calendrier","cal",R4],["behav","Notifications et comportement","bell",R5.concat(rest,R6)],["data","Données","dl",R7]];
 return L.map(r=>({id:r[0],title:r[1],ic:r[2],en:r[3].filter(Boolean)})).filter(r=>r.en.length)}
function body(en){let h="",g="";const fl=()=>{if(g){h+=listBox(g);g=""}};en.forEach(e=>{if(e.row)g+=e.h;else{fl();h+=e.h}});fl();return h}
export function setResults(){
 const q=(S.setQ||"").trim().toLowerCase(),all=rubrics();
 if(q){const out=all.map(r=>({id:r.id,title:r.title,en:r.en.filter(e=>e.k.indexOf(q)>=0||r.title.toLowerCase().indexOf(q)>=0)})).filter(r=>r.en.length);
  if(!out.length)return'<div class="card empty" style="padding:26px">Aucun réglage ne correspond à « '+esc(S.setQ.trim())+' ».</div>';
  return out.map(r=>'<section class="setr on" data-r="'+r.id+'"><h2 class="setq">'+esc(r.title)+'</h2><div class="setrb">'+body(r.en)+'</div></section>').join("")}
 const sel=S.setR===null?null:(all.some(r=>r.id===S.setR)?S.setR:all[0].id);
 return'<div class="setw"><nav class="setnav" aria-label="Rubriques des réglages">'+all.map(r=>'<button type="button" data-act="setR" data-id="'+r.id+'" aria-current="'+(sel===r.id)+'">'+I(r.ic)+'<span>'+esc(r.title)+'</span></button>').join("")+'</nav><div class="setc">'+all.map(r=>'<section class="setr'+(sel===r.id?" on":"")+'" data-r="'+r.id+'"><button type="button" class="setrh" data-act="setR" data-id="'+r.id+'" data-toggle="1" aria-expanded="'+(sel===r.id)+'">'+I(r.ic)+'<span>'+esc(r.title)+'</span>'+I("chev")+'</button><div class="setrb">'+body(r.en)+'</div></section>').join("")+'</div></div>'}
export function vSettings(){
 return'<div class="head"><div><div class="eyebrow">Préférences personnelles</div><h1 class="h1">Réglages</h1></div></div>'+
  '<div class="setsearch"><span class="ic0">'+I("search")+'</span><input class="in" id="setq" type="search" placeholder="Rechercher un réglage" autocomplete="off" aria-label="Rechercher un réglage" value="'+esc(S.setQ||"")+'"></div>'+
  '<div id="setres">'+setResults()+'</div>'+
  '<p class="sub" style="margin-top:18px">Ces réglages sont à vous seul et vous suivent sur tous vos appareils.</p><p class="sub" style="margin-top:6px">Planning, version '+esc(typeof __APP_VERSION__==="string"?__APP_VERSION__:"?")+'</p><p style="margin-top:8px"><button class="btn sm" type="button" data-act="whatsNew">Voir les nouveautés</button></p>'}
/* Recherche : on remplace seulement la liste des résultats, pour garder le curseur dans le champ */
document.addEventListener("input",e=>{const t=e.target;if(!t||t.id!=="setq")return;S.setQ=t.value;const r=document.getElementById("setres");if(r)r.innerHTML=setResults()});
