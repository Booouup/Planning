/* Démarrage. */
import "./actions/events.js";
import "./input/quickadd.js";
import "./input/dnd.js";
import "./input/gestures.js";
import "./input/navdrag.js";
import "./input/backbutton.js";
import "./input/longedit.js";
import { $ } from "./core/utils.js";
import { S } from "./core/state.js";
import { memb, thm } from "./core/model.js";
import { Cloud, takeLater } from "./platform/cloud.js";
import { startPlatform, tick } from "./platform/notify.js";
import { Store } from "./store/store.js";
import { W } from "./store/mutations.js";
import { render, renderSync } from "./views/render.js";
import { toast } from "./ui/toast.js";
import { profileForm, blocStyleForm } from "./forms/forms.js";
import { refreshCmts } from "./forms/fields.js";
import { homeForm } from "./forms/account.js";
import { savePref } from "./actions/actions.js";
import { offerMove } from "./actions/account.js";
import "./ui/fabdrag.js";
import "./input/tabdrag.js";
import { initWhatsNew, showWhatsNew } from "./ui/whatsnew.js";

/* Démarrage */
let q=0;const queue=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;render();refreshCmts();offerMove();offerBloc()})};
/* Première connexion après la version 0.3.17 : chaque utilisateur choisit le style des blocs, une seule fois (?bloc=1 force l'écran dans la maquette) */
const offerBloc=()=>{if(S.blocAsked||!S.prefs||S.prefs.thStyle!==undefined||!S.prefsFresh||!memb(S.uid)||$("#layer .scrim"))return;if((navigator.webdriver||(import.meta.env&&import.meta.env.MODE==="test"))&&!/bloc=1/.test(location.search))return;S.blocAsked=true;blocStyleForm()};
(async function(){
 initWhatsNew();
 try{const th=localStorage.getItem("foyer:theme");if(th&&th!=="auto")document.documentElement.dataset.theme=th}catch(e){}
 try{await Cloud.init()}catch(e){toast("Connexion au compte impossible. Vérifiez votre connexion Internet, puis rouvrez Planning.");render();return}
 const msg=takeLater();if(msg)toast(msg);
 if(Cloud.user&&!Cloud.hid){render();homeForm("new");return}
 S.uid=Cloud.ready?Cloud.user.uid:"local";
 if(Cloud.ready){Store.open(Cloud.api,Cloud.hid);Cloud.watch(queue)}
 Store.onq=renderSync;["online","offline"].forEach(e=>window.addEventListener(e,()=>Store._count()));setInterval(tick,30000);render();setTimeout(()=>showWhatsNew(0),2500);
 const merge=c=>{const kk=c==="events"?{kind:"event"}:{};S[c]=(S.sh[c]||[]).map(x=>Object.assign({},x,kk,{priv:false})).concat((S.pv[c]||[]).map(x=>Object.assign({},x,kk,{priv:true})))};
 ["members","tasks","lists","themes","events","habits","checks"].forEach(c=>Store.sub(c,(l,fresh)=>{
  S.sh[c]=l;merge(c);S.fresh[c]=fresh;
  if(c==="members"&&fresh&&!memb(S.uid)&&!S.welcomed){S.welcomed=true;profileForm(true)}
  queue()}));
 ["tasks","themes","events","habits","checks"].forEach(c=>Store.sub(c,l=>{S.pv[c]=l;merge(c);queue()},true));
 Store.sub("trash",l=>{S.trash=l;l.forEach(x=>{if(Date.now()-(x.at||0)>2592e6)W(Store.del("trash",x.id,true))});queue()},true);
 Store.sub("prefs",(l,f)=>{S.prefs=l.find(x=>x.id==="main")||{};if(f||!Cloud.ready)S.prefsFresh=true;queue()},true);
 document.addEventListener("change",e=>{if(e.target&&(e.target.id==="f-theme"||e.target.id==="f-parent")){const th=thm(e.target.value);if(th&&th.priv){const b=document.querySelector('#layer [data-g="vis"][data-v="priv"]');if(b&&b.getAttribute("aria-pressed")!=="true")b.click()}return}
  if(e.target&&e.target.id==="f-list"&&e.target.value==="__new"){e.target.hidden=true;$("#ncat").hidden=false;$("#f-newcat").focus();return}

  const k=e.target&&e.target.dataset&&e.target.dataset.pref;if(k)savePref(k,e.target.value)});
})();
startPlatform();
