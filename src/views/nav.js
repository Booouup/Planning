/* Onglets du menu : ordre et masquage. */
import { S, pref } from "../core/state.js";

/* Ordre par défaut : Tâches, Priorités, Thèmes, Anniversaires, Habitudes, Étiquettes, Famille ; Réglages est toujours à la fin */
export const NAV=[["tasks","Tâches","tasks"],["prio","Priorités","flag"],["themes","Thèmes","theme"],["annivs","Anniversaires","gift"],["habits","Habitudes","habit"],["cats","Étiquettes","listi"],["fam","Famille","users"]];
export function navList(){const o=pref("navOrder2");if(!Array.isArray(o))return NAV;const r=[];o.forEach(k=>{const n=NAV.find(x=>x[0]===k);if(n&&r.indexOf(n)<0)r.push(n)});NAV.forEach(n=>{if(r.indexOf(n)<0)r.push(n)});return r}
const MORE=["more","Autre","dots"];
export function navHid(){const h=pref("navHidden2");return Array.isArray(h)?h.filter(k=>NAV.some(n=>n[0]===k)):[]}
export function navShown(){const h=navHid(),l=navList().filter(n=>h.indexOf(n[0])<0);if(h.length)l.push(MORE);return l}
export const moreIsOpen=()=>S.moreOpen===null?navHid().indexOf(S.view)>=0:S.moreOpen;
export const navCur=k=>k==="more"?navHid().indexOf(S.view)>=0:k==="tasks"?["today","tasks","cal"].includes(S.view):S.view===k;
