/* Vue Réglages, sauvegarde et corbeille. */
import { I, ago, esc } from "../core/utils.js";
import { S, SETTINGS, pref } from "../core/state.js";
import { Cloud } from "../platform/cloud.js";
import { Desk, desktop } from "../platform/desktop.js";
import { installState, notifState } from "../platform/web.js";
import { listBox, section } from "./parts.js";
import { navHid, navList } from "./nav.js";

function setRow(it){
 const v=pref(it.key);
 if(it.type==="select")return'<div class="row" style="cursor:default"><div class="t"><b>'+esc(it.label)+'</b>'+(it.desc?'<small>'+esc(it.desc)+'</small>':"")+'</div><select class="in" style="width:auto;min-width:150px" data-pref="'+esc(it.key)+'" aria-label="'+esc(it.label)+'">'+it.options.map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(v)?" selected":"")+'>'+esc(o[1])+'</option>').join("")+'</select></div>';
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
export function vSettings(){
 let h='<div class="head"><div><div class="eyebrow">Préférences personnelles</div><h1 class="h1">Réglages</h1></div></div>';
 SETTINGS.forEach(g=>{h+=section(g.group,null,listBox(g.items.filter(i=>!i.when||i.when()).map(setRow).join("")))});
 const nl=navList();
 const nh=navHid();h+=section("Onglets du menu",null,listBox(nl.map((n,i)=>'<div class="row" style="cursor:default"><span style="color:var(--ink3);display:flex">'+I(n[2])+'</span><div class="t"><b>'+esc(n[1])+'</b><small style="display:block">'+(nh.indexOf(n[0])>=0?"Dans « Autre »":"Affiché dans le menu")+'</small></div><span class="sw2" role="switch" tabindex="0" data-act="navVis" data-v="'+n[0]+'" aria-checked="'+(nh.indexOf(n[0])<0)+'" aria-label="Afficher '+esc(n[1])+'" style="margin-right:10px"></span><button class="btn" type="button" data-act="navMove" data-v="'+n[0]+'" data-d="-1" aria-label="Monter"'+(i?"":" disabled")+'>↑</button><button class="btn" type="button" data-act="navMove" data-v="'+n[0]+'" data-d="1" aria-label="Descendre"'+(i<nl.length-1?"":" disabled")+'>↓</button></div>').join("")))+'<p class="sub" style="margin:-4px 0 0">Les onglets désactivés sont regroupés dans « Autre ». Sur ordinateur, vous pouvez aussi glisser les onglets dans le menu de gauche.</p>';
 h+=vAccount()+vApp()+vData();
 return h+'<p class="sub" style="margin-top:18px">Ces réglages sont à vous seul et vous suivent sur tous vos appareils.</p><p class="sub" style="margin-top:6px">Planning, version '+esc(typeof __APP_VERSION__==="string"?__APP_VERSION__:"?")+'</p>'}
