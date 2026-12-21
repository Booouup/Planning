/* Affichage de l'écran courant. */
import { $, I, TODAY, TYPE_COLORS, TYPE_PALETTE, esc } from "../core/utils.js";
import { S, pref, thStyle } from "../core/state.js";
import { av, memb, thTreeV } from "../core/model.js";
import { Store } from "../store/store.js";
import { T, filterBar, tabsT } from "./parts.js";
import { vToday } from "./today.js";
import { vTasks } from "./tasks.js";
import { vCal } from "./calendar.js";
import { vHabits } from "./habits.js";
import { vAnnivs } from "./annivs.js";
import { vFam } from "./family.js";
import { eisen, vPrio } from "./priorities.js";
import { vCats } from "./tags.js";
import { vThemes } from "./themes.js";
import { vSettings } from "./settings.js";
import { moreIsOpen, navCur, navHid, navList, navShown } from "./nav.js";

const VIEWS={today:vToday,tasks:vTasks,cal:vCal,habits:vHabits,annivs:vAnnivs,fam:vFam,prio:vPrio,cats:vCats,themes:vThemes,settings:vSettings};
/* État de la synchronisation, seul, sans redessiner l'écran */
export function renderSync(){
 const sy=$("#sync"),pq=Store.pending,offl=navigator.onLine===false;sy.className="sync"+(Store.local||offl||pq?" off":"");sy.lastElementChild.textContent=Store.local?"Mode local, non partagé":offl?"Hors ligne"+(pq?" · "+pq+" en attente":""):pq?"Synchronisation… ("+pq+")":"Partagé en direct";}
export function applyTypeColors(){const o=pref("typeColors")||{},s=document.documentElement.style;TYPE_COLORS.forEach(t=>{const v=TYPE_PALETTE.indexOf(o[t[0]])>=0?o[t[0]]:"";if(v)s.setProperty("--k-"+t[0],v);else s.removeProperty("--k-"+t[0])});if(o.rdv)s.setProperty("--k-event",o.rdv);else s.removeProperty("--k-event")}
export function render(){applyTypeColors();if(S.view==="tasks")S.view="today";document.documentElement.dataset.size=pref("size")||"m";document.documentElement.dataset.lt=pref("longTitles")||"all";document.documentElement.dataset.ci=pref("colorInt")||"d";document.documentElement.dataset.cc=pref("colorCode")||"type";document.documentElement.dataset.ths=thStyle();document.documentElement.dataset.dayview=pref("dayView")||"popup";
 const hi=eisen()[1].length;
 const cnt=T().filter(x=>!x.done&&x.due&&x.due<=TODAY()).length;
 $("#nav").innerHTML=navShown().map(n=>'<button type="button" data-act="'+(n[0]==="more"?"moreToggle":"nav")+'" data-v="'+n[0]+'"'+(n[0]==="themes"?' data-tdrop=""':"")+(navCur(n[0])&&!(n[0]==="themes"&&S.theme)?' aria-current="page"':"")+'>'+I(n[2])+n[1]+(n[0]==="tasks"&&cnt?'<span class="n">'+cnt+'</span>':"")+(n[0]==="prio"&&hi?'<span class="n">'+hi+'</span>':"")+'</button>'+(n[0]==="more"&&moreIsOpen()?navList().filter(x=>navHid().indexOf(x[0])>=0).map(x=>'<button type="button" class="subth" style="padding-left:40px" data-act="nav" data-v="'+x[0]+'"'+(S.view===x[0]?' aria-current="page"':"")+'>'+esc(x[1])+'</button>').join(""):"")+(n[0]==="themes"?thTreeV().map(o=>'<button type="button" class="subth" style="padding-left:'+(40+14*o.d)+'px" data-tdrop="'+esc(o.t.id)+'" data-drag="theme" data-id="'+esc(o.t.id)+'" data-act="themeOpen" data-id="'+esc(o.t.id)+'"'+(S.view==="themes"&&S.theme===o.t.id?' aria-current="page"':"")+'><span class="tdot" style="background:'+esc(o.t.color||"#6E7B8B")+'"></span>'+esc(o.t.name)+'</button>').join(""):"")).join("");
 $("#tabbar").innerHTML=navShown().map(n=>'<button type="button" data-act="'+(n[0]==="more"?"moreMenu":n[0]==="themes"&&S.themes.length?"themesTab":"nav")+'" data-v="'+n[0]+'"'+(navCur(n[0])?' aria-current="page"':"")+'>'+I(n[2])+n[1].replace("Étiquettes","Étiq.")+'</button>').join("")+'<button type="button" data-act="nav" data-v="settings"'+(S.view==="settings"?' aria-current="page"':"")+'>'+I("gear")+"Réglages</button>";
 const me=memb(S.uid);
 $("#meBtn").innerHTML=me?av(me.id,34)+'<span><b style="font-weight:600">'+esc(me.name)+'</b><small>Mon profil</small></span>':'<span><b style="font-weight:600">Choisir mon profil</b></span>';
 renderSync();
 const sb=$("#setBtn");sb.innerHTML=I("gear")+"Réglages";if(S.view==="settings")sb.setAttribute("aria-current","page");else sb.removeAttribute("aria-current");
 $("#seg").innerHTML=[["all","Tout"],["priv","Privé"],["shared","Famille"]].map(s=>'<button type="button" data-act="scope" data-v="'+s[0]+'" aria-pressed="'+(S.scope===s[0])+'">'+(s[0]==="priv"?I("lock"):"")+s[1]+'</button>').join("");
 $("#qv").innerHTML=S.qv==="priv"?I("lock")+"Privé":I("users")+"Famille";
 // Une modification venue d'un autre appareil ne doit pas effacer ce qui est en train d'être tapé
 const ed=document.activeElement&&document.activeElement.dataset.liadd?document.activeElement:null,ks=ed&&[ed.dataset.liadd,ed.value,ed.selectionStart];
 $("#view").innerHTML=(["today","tasks","cal"].includes(S.view)?tabsT():"")+(["today","tasks","cal","prio","themes"].includes(S.view)?filterBar():"")+VIEWS[S.view]();
 if(ks){const n=Array.prototype.find.call(document.querySelectorAll(".liadd"),x=>x.dataset.liadd===ks[0]);if(n){n.value=ks[1];n.focus();n.setSelectionRange(ks[2],ks[2])}}
 if(S.rf){const n=document.querySelector('.liadd[data-liadd="'+S.rf+'"]');if(n){n.focus();S.rf=""}}
 if(S.found)document.querySelectorAll('#view [data-id="'+S.found+'"]').forEach(x=>(x.closest(".row,.e,.tct,li")||x).classList.add("found"));
 /* Téléphone, Aujourd'hui en colonnes : chaque colonne fait la largeur de l'écran, on arrive centré sur « Aujourd'hui » */
 {const tc=document.querySelector("#view .tcols");
  if(!tc)window.__tcOn=false;
  else if(getComputedStyle(tc).display==="flex"){const td=tc.querySelector("[data-today]");
   if(window.__tcOn&&window.__tcl!=null)tc.scrollLeft=window.__tcl;
   else if(td){tc.scrollLeft+=td.getBoundingClientRect().left-tc.getBoundingClientRect().left-16;window.__tcOn=true;window.__tcl=tc.scrollLeft}
   tc.addEventListener("scroll",()=>{window.__tcl=tc.scrollLeft},{passive:true})}}
 {const cb=document.querySelector(".cfab");if(cb)cb.hidden=!["today","tasks","cal","prio","themes"].includes(S.view);const fb=document.querySelector(".ffab");if(fb){fb.hidden=!["today","tasks","cal","prio","themes"].includes(S.view);fb.setAttribute("aria-pressed",String(S.f.list!=="all"||S.f.who!=="all"))}}
 document.dispatchEvent(new Event("planning:rendered"));
 if(window.__after)window.__after()}
