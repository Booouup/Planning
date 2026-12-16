/* Fenêtres du compte : connexion, foyer, invitation, transfert des données, membres d'une sauvegarde. */
import { I, esc } from "../core/utils.js";
import { S } from "../core/state.js";
import { firebaseConfig } from "../config/firebase.js";
import { desktop } from "../platform/desktop.js";
import { Cloud } from "../platform/cloud.js";
import { fld, modal, opts, sel } from "./fields.js";

const P=t=>'<p class="sub" style="margin:0">'+t+'</p>';
const link=(act,label,d)=>'<button class="pill" type="button" data-act="'+act+'"'+(d||"")+' style="align-self:flex-start">'+label+'</button>';

export function authForm(mode,mail){const up=mode==="up";
 modal('<h3>'+(up?"Créer un compte":"Se connecter")+'</h3>'+P(up?"Chaque membre de la famille crée son propre compte, avec son e-mail.":"Retrouvez votre planning et celui de votre foyer.")+
 fld("a-mail","E-mail",'<input class="in" id="a-mail" type="email" autocomplete="email" value="'+esc(mail||"")+'">')+
 fld("a-pass",up?"Mot de passe (8 caractères au moins)":"Mot de passe",'<input class="in" id="a-pass" type="password" autocomplete="'+(up?"new-password":"current-password")+'">')+
 '<div class="opts">'+link("authMode",up?"J'ai déjà un compte":"Créer un compte",' data-v="'+(up?"in":"up")+'"')+(up?"":link("authReset","Mot de passe oublié ?"))+'</div>'+
 '<div class="acts"><button class="btn" type="button" data-act="authCancel">Annuler</button><button class="btn primary" type="button" data-act="authGo" data-v="'+mode+'">'+(up?"Créer le compte":"Se connecter")+'</button></div>',true)}

export function homeForm(mode){const join=mode==="join";
 modal('<h3>Votre foyer</h3>'+P("Un foyer réunit les personnes qui partagent le planning. Vos éléments personnels restent visibles par vous seul.")+
 '<div class="opts">'+[["new","Créer un foyer"],["join","J'ai un code d'invitation"]].map(o=>'<button type="button" data-act="homeMode" data-v="'+o[0]+'" aria-pressed="'+((join?"join":"new")===o[0])+'">'+o[1]+'</button>').join("")+'</div>'+
 (join?fld("h-code","Code d'invitation",'<input class="in" id="h-code" autocomplete="off" autocapitalize="characters" placeholder="ABCD-EFGH-JKMN">'):fld("h-name","Nom du foyer",'<input class="in" id="h-name" autocomplete="off" value="Maison">'))+
 '<div class="acts"><button class="btn" type="button" data-act="signOut">Se déconnecter</button><span class="sp"></span><button class="btn primary" type="button" data-act="homeGo" data-v="'+(join?"join":"new")+'">'+(join?"Rejoindre":"Créer")+'</button></div>',true)}

/* Dans l'application installée, l'adresse à donner est celle du site */
const site=()=>desktop?(firebaseConfig?"https://"+firebaseConfig.projectId+".web.app/":""):location.protocol==="https:"?location.origin+location.pathname:"";
export const invText=code=>"Rejoins notre foyer « "+Cloud.name+" » sur Planning.\n"+(site()?"1. Ouvre "+site()+"\n2. Crée ton compte, puis choisis « J'ai un code d'invitation ».\n3. Saisis ce code : ":"Code d'invitation : ")+code+"\nLe code sert une seule fois et expire dans 7 jours.";
export function inviteForm(code){
 modal('<h3>Inviter un proche</h3>'+P("Donnez ce code à une seule personne. Elle crée son compte, puis choisit « J'ai un code d'invitation ».")+
 '<p id="invcode" style="font:500 26px/1.3 var(--body);letter-spacing:.06em;text-align:center;padding:12px 0;user-select:all">'+esc(code)+'</p>'+P("Il sert une seule fois et expire dans 7 jours.")+
 '<div class="acts"><button class="btn" type="button" data-act="closeModal">Fermer</button><button class="btn primary" type="button" data-act="inviteCopy" data-v="'+esc(code)+'">'+I("copy")+'Copier l\'invitation</button></div>')}

export function moveForm(n){
 modal('<h3>Reprendre vos données ?</h3>'+P(n+" élément"+(n>1?"s ont été saisis":" a été saisi")+" sur cet appareil avant la connexion.")+P("Les éléments « Famille » seront visibles par votre foyer, les éléments « Perso » par vous seul.")+
 '<div class="acts"><button class="btn" type="button" data-act="moveNo">Ne pas les reprendre</button><button class="btn primary" type="button" data-act="moveGo">Reprendre</button></div>',true)}

export function confirmForm(title,text,act,label,d){
 modal('<h3>'+esc(title)+'</h3>'+P(esc(text))+'<div class="acts"><button class="btn" type="button" data-act="closeModal">Annuler</button><button class="btn danger" type="button" data-act="'+act+'" data-ok="1"'+(d||"")+'>'+esc(label)+'</button></div>')}

/* Relier les membres d'une sauvegarde à ceux du foyer */
export function mapForm(list){const me=S.uid,low=s=>String(s).trim().toLowerCase();
 modal('<h3>Qui est qui ?</h3>'+P("Cette sauvegarde cite des membres inconnus ici. Indiquez à qui ils correspondent.")+
 list.map((m,i)=>{const same=m.name&&S.members.find(x=>low(x.name)===low(m.name));
  return fld("m-"+i,esc(m.name||"Membre "+(i+1))+' · '+m.n+' élément'+(m.n>1?"s":"")+(m.ex?', par exemple « '+esc(m.ex)+' »':""),sel("m-"+i,S.members.map(x=>[x.id,x.name]).concat([["","Personne de la liste"]]),same?same.id:m.me?me:"").replace("<select",'<select data-map="'+esc(m.id)+'"'))}).join("")+
 P("Si la personne n'a pas encore de compte, invitez-la d'abord : ses éléments lui seront alors attribués.")+
 '<div class="acts"><button class="btn" type="button" data-act="closeModal">Annuler</button><button class="btn primary" type="button" data-act="importMap">Importer</button></div>')}
