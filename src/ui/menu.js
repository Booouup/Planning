/* Menu du bouton « Nouveau ». */
import { I, esc } from "../core/utils.js";

export function menu(el){
 const r=el.getBoundingClientRect(),mob=innerWidth<=860;
 const d=document.createElement("div");d.className="menu card";d.style.cssText=mob?"right:18px;bottom:"+(innerHeight-r.top+10)+"px":"right:"+(innerWidth-r.right)+"px;top:"+(r.bottom+8)+"px";
 d.innerHTML=[["newTask","Tâche, note, rendez-vous ou sortie","tasks"],["newHabit","Habitude","habit"],["newTheme","Thème","theme"],["newList","Étiquette","plus"]].map(i=>'<button type="button" data-act="'+i[0]+'">'+I(i[2])+i[1]+'</button>').join("");
 document.body.appendChild(d)}

/* Menu du bouton + d'une carte de thème : ajouter un sous-thème ou un élément. */
export function addMenu(el){
 const r=el.getBoundingClientRect(),id=esc(el.dataset.theme),d=document.createElement("div");
 d.className="menu card";d.dataset.th=el.dataset.theme;
 d.innerHTML='<button type="button" data-act="newTheme" data-parent="'+id+'">'+I("subtheme")+'Sous-thème</button><button type="button" data-act="newTask" data-theme="'+id+'">'+I("tasks")+'Élément</button>';
 document.body.appendChild(d);
 const w=d.offsetWidth,h=d.offsetHeight,bas=innerWidth<=860?84:8;
 d.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+"px";d.style.right="auto";
 d.style.top=(r.bottom+6+h>innerHeight-bas?Math.max(8,r.top-h-6):r.bottom+6)+"px"}
