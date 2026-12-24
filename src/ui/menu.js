/* Menu du bouton « Nouveau ». */
import { I, esc } from "../core/utils.js";

export function menu(el){
 const r=el.getBoundingClientRect(),mob=innerWidth<=860;
 const d=document.createElement("div");d.className="menu card";d.style.cssText=mob?"right:18px;bottom:"+(innerHeight-r.top+10)+"px":"right:"+(innerWidth-r.right)+"px;top:"+(r.bottom+8)+"px";
 d.innerHTML=[["newTask","Tâche, note, rendez-vous ou sortie","tasks"],["newHabit","Habitude","habit"],["newTheme","Thème","theme"],["newList","Étiquette","plus"]].map(i=>'<button type="button" data-act="'+i[0]+'">'+I(i[2])+i[1]+'</button>').join("");
 document.body.appendChild(d)}

/* Menu d'un élément de liste (fiche) : le transformer en tâche ou en liste. */
export function itemMenu(el){
 document.querySelectorAll(".menu").forEach(m=>m.remove());
 const r=el.getBoundingClientRect(),a=' data-id="'+esc(el.dataset.id)+'" data-i="'+esc(el.dataset.i)+'"',d=document.createElement("div");
 d.className="menu card";
 d.innerHTML=[["task","Tâche","tasks"],["list","Liste à cocher","check"],["note","Note","note"],["rdv","Rendez-vous","rdv"],["sortie","Sortie","pin"],["anniv","Anniversaire","gift"]].map(i=>'<button type="button" data-act="itemTo" data-k="'+i[0]+'"'+a+'>'+I(i[2])+'En '+i[1].toLowerCase()+'</button>').join("");
 document.body.appendChild(d);
 const z=parseFloat(getComputedStyle(document.documentElement).zoom)||1; /* la taille d'affichage s/l utilise zoom : mesures à l'écran, style en unités CSS */
 const w=d.offsetWidth*z,h=d.offsetHeight*z;
 d.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))/z+"px";d.style.right="auto";
 d.style.top=(r.bottom+6+h>innerHeight-8?Math.max(8,r.top-h-6):r.bottom+6)/z+"px"}

/* Menu du bouton + d'une carte de thème : ajouter un sous-thème ou un élément. */
export function addMenu(el){
 const r=el.getBoundingClientRect(),id=esc(el.dataset.theme),d=document.createElement("div");
 d.className="menu card";d.dataset.th=el.dataset.theme;
 d.innerHTML='<button type="button" data-act="newTheme" data-parent="'+id+'">'+I("subtheme")+'Sous-thème</button><button type="button" data-act="newTask" data-theme="'+id+'">'+I("tasks")+'Élément</button>';
 document.body.appendChild(d);
 const z=parseFloat(getComputedStyle(document.documentElement).zoom)||1; /* la taille d'affichage s/l utilise zoom : mesures à l'écran, style en unités CSS */
 const w=d.offsetWidth*z,h=d.offsetHeight*z,bas=innerWidth<=860?84:8;
 d.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))/z+"px";d.style.right="auto";
 d.style.top=(r.bottom+6+h>innerHeight-bas?Math.max(8,r.top-h-6):r.bottom+6)/z+"px"}
