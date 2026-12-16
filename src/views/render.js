/* Affichage de l'écran courant. */
import { $, I, TODAY, esc } from "../core/utils.js";
import { S } from "../core/state.js";
import { av, memb, thTree } from "../core/model.js";
import { Store } from "../store/store.js";
import { T } from "./parts.js";
import { vToday } from "./today.js";
import { vTasks } from "./tasks.js";
import { vCal } from "./calendar.js";
import { vHabits } from "./habits.js";
import { vFam } from "./family.js";
import { eisen, vPrio } from "./priorities.js";
import { vCats } from "./tags.js";
import { vThemes } from "./themes.js";
import { vSettings } from "./settings.js";
import { moreIsOpen, navCur, navHid, navList, navShown } from "./nav.js";

const VIEWS={today:vToday,tasks:vTasks,cal:vCal,habits:vHabits,fam:vFam,prio:vPrio,cats:vCats,themes:vThemes,settings:vSettings};
/* État de la synchronisation, seul, sans redessiner l'écran */
export function renderSync(){
 const sy=$("#sync"),pq=Store.pending,offl=navigator.onLine===false;sy.className="sync"+(Store.local||offl||pq?" off":"");sy.lastElementChild.textContent=Store.local?"Mode local, non partagé":offl?"Hors ligne"+(pq?" · "+pq+" en attente":""):pq?"Synchronisation… ("+pq+")":"Partagé en direct";}
export function render(){
 const hi=eisen()[1].length;
 const cnt=T().filter(x=>!x.done&&x.due&&x.due<=TODAY()).length;
 $("#nav").innerHTML=navShown().map(n=>'<button type="button" data-act="'+(n[0]==="more"?"moreToggle":"nav")+'" data-v="'+n[0]+'"'+(n[0]==="themes"?' data-tdrop=""':"")+(navCur(n[0])&&!(n[0]==="themes"&&S.theme)?' aria-current="page"':"")+'>'+I(n[2])+n[1]+(n[0]==="tasks"&&cnt?'<span class="n">'+cnt+'</span>':"")+(n[0]==="prio"&&hi?'<span class="n">'+hi+'</span>':"")+'</button>'+(n[0]==="more"&&moreIsOpen()?navList().filter(x=>navHid().indexOf(x[0])>=0).map(x=>'<button type="button" class="subth" style="padding-left:40px" data-act="nav" data-v="'+x[0]+'"'+(S.view===x[0]?' aria-current="page"':"")+'>'+esc(x[1])+'</button>').join(""):"")+(n[0]==="themes"?thTree().map(o=>'<button type="button" class="subth" style="padding-left:'+(40+14*o.d)+'px" data-tdrop="'+esc(o.t.id)+'" data-drag="theme" data-id="'+esc(o.t.id)+'" data-act="themeOpen" data-id="'+esc(o.t.id)+'"'+(S.view==="themes"&&S.theme===o.t.id?' aria-current="page"':"")+'><span class="tdot" style="background:'+esc(o.t.color||"#6E7B8B")+'"></span>'+esc(o.t.name)+'</button>').join(""):"")).join("");
 $("#tabbar").innerHTML=navShown().map(n=>'<button type="button" data-act="'+(n[0]==="more"?"moreMenu":n[0]==="themes"&&S.themes.length?"themesMenu":"nav")+'" data-v="'+n[0]+'"'+(navCur(n[0])?' aria-current="page"':"")+'>'+I(n[2])+n[1].replace("Aujourd'hui","Jour").replace("Calendrier","Agenda").replace("Étiquettes","Étiq.")+'</button>').join("");
 const me=memb(S.uid);
 $("#meBtn").innerHTML=me?av(me.id,34)+'<span><b style="font-weight:600">'+esc(me.name)+'</b><small>Mon profil</small></span>':'<span><b style="font-weight:600">Choisir mon profil</b></span>';
 renderSync();
 const sb=$("#setBtn");sb.innerHTML=I("gear")+"Réglages";if(S.view==="settings")sb.setAttribute("aria-current","page");else sb.removeAttribute("aria-current");
 $("#seg").innerHTML=[["all","Tout"],["priv","Perso"],["shared","Famille"]].map(s=>'<button type="button" data-act="scope" data-v="'+s[0]+'" aria-pressed="'+(S.scope===s[0])+'">'+(s[0]==="priv"?I("lock"):"")+s[1]+'</button>').join("");
 $("#qv").innerHTML=S.qv==="priv"?I("lock")+"Perso":I("users")+"Famille";
 // Une modification venue d'un autre appareil ne doit pas effacer ce qui est en train d'être tapé
 const ed=document.activeElement&&document.activeElement.dataset.liadd?document.activeElement:null,ks=ed&&[ed.dataset.liadd,ed.value,ed.selectionStart];
 $("#view").innerHTML=VIEWS[S.view]();
 if(ks){const n=Array.prototype.find.call(document.querySelectorAll(".liadd"),x=>x.dataset.liadd===ks[0]);if(n){n.value=ks[1];n.focus();n.setSelectionRange(ks[2],ks[2])}}
 if(S.rf){const n=document.querySelector('.liadd[data-liadd="'+S.rf+'"]');if(n){n.focus();S.rf=""}}
 if(window.__after)window.__after()}
