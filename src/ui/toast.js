/* Messages temporaires. */
import { pref } from "../core/state.js";
const undoMs=()=>Math.max(1,Math.min(5,Number(pref("undoSecs"))||3))*1000;

export function toast(msg){document.querySelectorAll(".toast:not(.undo)").forEach(x=>x.remove());const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),3200)}
export function toastUndo(msg,fn){document.querySelectorAll(".toast.undo").forEach(x=>x.remove());const t=document.createElement("div");t.className="toast undo";t.setAttribute("role","status");const s=document.createElement("span");s.textContent=msg;const b=document.createElement("button");b.type="button";b.className="tb";b.textContent="Annuler";t.appendChild(s);t.appendChild(b);document.body.appendChild(t);
 const tm=setTimeout(()=>t.remove(),undoMs());b.addEventListener("click",()=>{clearTimeout(tm);t.remove();fn()})}
