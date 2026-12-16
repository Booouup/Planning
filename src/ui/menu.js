/* Menu du bouton « Nouveau ». */
import { I } from "../core/utils.js";

export function menu(el){
 const r=el.getBoundingClientRect(),mob=innerWidth<=860;
 const d=document.createElement("div");d.className="menu card";d.style.cssText=mob?"right:18px;bottom:"+(innerHeight-r.top+10)+"px":"right:"+(innerWidth-r.right)+"px;top:"+(r.bottom+8)+"px";
 d.innerHTML=[["newTask","Tâche, note ou événement","tasks"],["newHabit","Habitude","habit"],["newList","Étiquette","plus"]].map(i=>'<button type="button" data-act="'+i[0]+'">'+I(i[2])+i[1]+'</button>').join("");
 document.body.appendChild(d)}
