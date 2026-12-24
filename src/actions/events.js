/* Clics et raccourcis clavier. */
import { $ } from "../core/utils.js";
import { S } from "../core/state.js";
import { Store } from "../store/store.js";
import { W } from "../store/mutations.js";
import { applyVis, closeModal } from "../forms/fields.js";
import { applyKind } from "../forms/forms.js";
import { A } from "./actions.js";

/* Un résultat de recherche reste encadré jusqu'au prochain clic ailleurs que sur lui */
document.addEventListener("click",e=>{if(!S.found)return;if(e.target.closest&&e.target.closest("#layer"))return;const f=e.target.closest&&e.target.closest("#view .found");if(!f){S.found="";document.querySelectorAll(".found").forEach(x=>x.classList.remove("found"))}},true);
document.addEventListener("click",e=>{
 if(e.target.closest&&e.target.closest(".liadd"))return;
 if(e.target.closest&&e.target.closest("[data-g=vis],[data-g=kind]"))setTimeout(()=>{applyVis();applyKind()},0);
 const old=document.querySelector(".menu"),el=e.target.closest("[data-act]");
 if(old&&!(el&&el.closest(".menu")))old.remove();
 if(!el)return;if((el.dataset.act==="menu"||el.dataset.act==="listMenu"||el.dataset.act==="themesMenu"||el.dataset.act==="themesTab"||el.dataset.act==="ccMenu"||el.dataset.act==="lateMenu"||el.dataset.act==="filterMenu"||el.dataset.act==="moreMenu")&&old)return;
 if(old&&el.dataset.act==="thAdd"&&old.dataset.th===el.dataset.theme)return;
 if(A[el.dataset.act])A[el.dataset.act](el,e);
 if(el.closest(".menu")&&document.querySelector(".menu"))document.querySelector(".menu").remove()});
document.addEventListener("beforeinput",e=>{const tg=e.target;if(tg.classList&&tg.classList.contains("iin")&&(e.inputType==="insertLineBreak"||e.inputType==="insertParagraph")){e.preventDefault();A.itemAdd()}});
document.addEventListener("keydown",e=>{
 const tg=e.target;
 if((e.key==="Enter"||e.key===" ")&&tg.getAttribute&&tg.getAttribute("role")==="button"&&tg.dataset.act){e.preventDefault();tg.click();return}
 if(e.key==="Enter"&&tg.classList&&tg.classList.contains("iin")){e.preventDefault();A.itemAdd();return}
 if(e.key==="Escape"){const s=$(".scrim");if(s&&!s.dataset.locked)closeModal();const m=$(".menu");if(m)m.remove()}
 if(e.key==="Enter"&&tg.id==="f-newcat"){e.preventDefault();A.catAdd();return}
 if(e.key==="Enter"&&tg.classList&&tg.classList.contains("vicin")){e.preventDefault();A.itemCmtAdd(tg);return}
 if(e.key==="Enter"&&tg.classList&&tg.classList.contains("vadd")){e.preventDefault();A.viewAdd(tg);return}
 if(e.key==="Enter"&&tg.id==="f-cmt"){e.preventDefault();A.cmtAdd();return}
 if(e.key==="Enter"&&tg.classList&&tg.classList.contains("liadd")){e.preventDefault();const t=S.tasks.find(x=>x.id===tg.dataset.liadd),v=tg.value.trim();if(t&&v){S.rf=t.id;setTimeout(()=>{S.rf=""},5000);W(Store.upd("tasks",t.id,{items:(t.items||[]).concat([{t:v,d:0}]),done:false,doneAt:0,doneBy:""},t.priv));tg.value=""}return}
 if(e.key==="Enter"&&tg.closest&&tg.closest("#layer")&&tg.tagName==="INPUT"){const b=$("#layer .btn.primary");if(b)b.click()}
 if(((e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(tg.tagName)&&!$(".scrim"))||((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==="k"))){e.preventDefault();A.search();return}
 if(e.key==="n"&&!/INPUT|TEXTAREA|SELECT/.test(tg.tagName)&&!$(".scrim")){e.preventDefault();$("#qwrite").click()}});
