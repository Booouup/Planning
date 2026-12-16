/* Actions du compte et du foyer. */
import { $ } from "../core/utils.js";
import { S } from "../core/state.js";
import { memb } from "../core/model.js";
import { applyImport, archiveLocal, localBackup } from "../core/importer.js";
import { Cloud, cloudError, later } from "../platform/cloud.js";
import { Store } from "../store/store.js";
import { put } from "../store/mutations.js";
import { toast } from "../ui/toast.js";
import { closeModal, val } from "../forms/fields.js";
import { profileForm } from "../forms/forms.js";
import { authForm, confirmForm, homeForm, inviteForm, invText, moveForm } from "../forms/account.js";
import { A, savePref } from "./actions.js";

/* Désactive le bouton pendant l'opération, pour éviter un double envoi */
async function busy(el,f){if(el.disabled)return;el.disabled=true;try{await f()}catch(e){toast(cloudError(e))}finally{el.disabled=false}}
const code4=c=>c.replace(/(.{4})(?=.)/g,"$1-");

Object.assign(A,{
 account(){authForm("in")},
 authMode(el){authForm(el.dataset.v,val("a-mail"))},
 authCancel(){closeModal();if(!memb(S.uid))profileForm(true)},
 authGo(el){const m=val("a-mail").trim(),p=val("a-pass"),up=el.dataset.v==="up";
  if(!m){$("#a-mail").focus();return toast("Saisissez votre e-mail.")}
  if(!p||(up&&p.length<8)){$("#a-pass").focus();return toast(up?"Choisissez un mot de passe d'au moins 8 caractères.":"Saisissez votre mot de passe.")}
  return busy(el,()=>Cloud.run(api=>up?api.signUp(m,p):api.signIn(m,p)))},
 authReset(el){const m=val("a-mail").trim();if(!m){$("#a-mail").focus();return toast("Saisissez d'abord votre e-mail.")}
  // Même réponse que le compte existe ou non, pour ne pas révéler qui est inscrit
  return busy(el,async()=>{try{await Cloud.api.reset(m)}catch(e){if(!/user-not-found/.test(e.code))throw e}toast("Si un compte existe avec cet e-mail, un lien vient d'être envoyé.")})},
 signOut(el){if(Store.pending&&!el.dataset.ok)return confirmForm("Se déconnecter ?",Store.pending+" modification(s) n'ont pas encore été envoyées et seront perdues. Reconnectez-vous à Internet avant de vous déconnecter pour les garder.","signOut","Se déconnecter quand même");
  return busy(el,()=>Cloud.run(async api=>{Cloud.forget();await api.signOut()}))},

 homeMode(el){homeForm(el.dataset.v)},
 homeGo(el){const join=el.dataset.v==="join",v=val(join?"h-code":"h-name").trim();if(!v){$(join?"#h-code":"#h-name").focus();return toast(join?"Saisissez le code d'invitation.":"Donnez un nom au foyer.")}
  return busy(el,()=>Cloud.run(async api=>{Cloud.enter(await(join?api.joinHome(v):api.createHome(v)))}))},
 invite(el){return busy(el,async()=>{inviteForm(code4(await Cloud.api.invite(Cloud.hid)))})},
 async inviteCopy(el){try{await navigator.clipboard.writeText(invText(el.dataset.v));toast("Invitation copiée. Collez-la dans un message.")}catch(e){toast("Copie impossible : notez le code affiché.")}},
 memberDel(el){const m=memb(el.dataset.id);if(!m)return;
  if(!el.dataset.ok)return confirmForm("Retirer "+m.name+" du foyer ?",m.name+" ne verra plus les éléments partagés. Ses éléments personnels sont conservés dans son compte, et les éléments partagés restent dans le foyer.","memberDel","Retirer",' data-id="'+m.id+'"');
  return busy(el,async()=>{await Cloud.api.removeMember(Cloud.hid,m.id);closeModal();toast(m.name+" ne fait plus partie du foyer.")})},
 homeLeave(el){if(!el.dataset.ok)return confirmForm("Quitter le foyer ?","Vous ne verrez plus les éléments partagés. Vos éléments personnels sont conservés.","homeLeave","Quitter le foyer");
  return busy(el,()=>Cloud.run(async api=>{await api.removeMember(Cloud.hid,S.uid);Cloud.forget();later("Vous avez quitté le foyer.")}))},

 moveNo(){try{localStorage.setItem("foyer:repris","non")}catch(e){}closeModal()},
 moveGo(){const j=localBackup();if(!j)return closeModal();
  const n=applyImport(j,{local:S.uid});
  if(j.prefs&&!Object.keys(S.prefs).length)Object.keys(j.prefs).filter(k=>k!=="id").forEach(k=>savePref(k,j.prefs[k]));
  j.trash.forEach(x=>{const d=Object.assign({},x);delete d.id;put("trash",x.id,d,true)});
  archiveLocal();closeModal();toast(n+" élément(s) repris.")}
});

/* Après la première connexion : propose une seule fois de reprendre les données de l'appareil */
let asked=false;
export function offerMove(){
 if(asked||Store.local||!memb(S.uid)||$("#layer .scrim")||["tasks","events","themes","lists","habits","checks"].some(c=>!S.fresh[c]))return;
 asked=true;if(localStorage.getItem("foyer:repris"))return;const j=localBackup();if(j)moveForm(j.n)}
