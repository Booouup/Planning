/* Appui long dans une liste à cocher ouverte : sur un élément, on corrige son texte ; sur le titre, on modifie la liste. */
import { S } from "../core/state.js";
import { Store } from "../store/store.js";
import { W } from "../store/mutations.js";
import { itemPanel, itemSync } from "../forms/view.js";
import { A } from "../actions/actions.js";

let LP=null,done=0;
const stop=()=>{if(!LP)return;clearTimeout(LP.tm);LP.el.classList.remove("held");LP=null};
const listId=el=>{const a=el.closest(".vw")&&el.closest(".vw").querySelector(".vadd");return a?a.dataset.vadd:""};

function editRow(el){
 const id=el.dataset.id,n=Number(el.dataset.i),t=S.tasks.find(x=>x.id===id),w=el.closest(".vitw");if(!t||!w||!t.items[n])return;
 const open=!!(w.nextElementSibling&&w.nextElementSibling.classList.contains("vicm"));
 /* La case reste en place : seul son texte devient modifiable */
 const box=document.createElement("div");box.className=el.className+" editing";box.innerHTML=el.innerHTML;
 const i=document.createElement("textarea");i.className="vinline";i.rows=1;i.enterKeyHint="done";i.value=t.items[n].t;i.autocomplete="off";i.setAttribute("aria-label","Modifier l'élément");
 let over=false;
 const end=save=>{if(over)return;over=true;const u=S.tasks.find(x=>x.id===id),v=i.value.trim();if(!u||!u.items[n]||!i.isConnected)return;
  const items=u.items.slice(),changed=save&&v&&v!==items[n].t;
  if(changed){items[n]=Object.assign({},items[n],{t:v});W(Store.upd("tasks",id,{items},u.priv))}
  box.replaceWith(el);itemSync(Object.assign({},u,{items}),n,open)};
 i.addEventListener("blur",()=>end(true));
 i.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!=="Escape")return;e.preventDefault();e.stopPropagation();end(e.key==="Enter")});
 const fit=()=>{i.style.height="auto";i.style.height=i.scrollHeight+"px"};i.addEventListener("input",fit);
 box.querySelector(".vtx").replaceWith(i);box.addEventListener("pointerdown",e=>{if(e.target!==i)e.preventDefault()});
 el.replaceWith(box);fit();i.focus();i.setSelectionRange(i.value.length,i.value.length)}

function fire(p){done=Date.now();if(p.el.classList.contains("vit"))editRow(p.el);else{const id=listId(p.el);if(id)A.editItem({dataset:{k:"task",id:id}})}}

document.addEventListener("pointerdown",e=>{stop();if(e.button>0||!e.target.closest)return;
 const el=e.target.closest("#layer .vw .vit, #layer .vw .vh");if(!el||!listId(el)||el.classList.contains("editing"))return;
 LP={el:el,x:e.clientX,y:e.clientY,id:e.pointerId,ready:false};
 LP.tm=setTimeout(()=>{if(!LP)return;LP.ready=true;LP.el.classList.add("held");if(navigator.vibrate)navigator.vibrate(12)},450)});
document.addEventListener("pointermove",e=>{if(LP&&e.pointerId===LP.id&&Math.hypot(e.clientX-LP.x,e.clientY-LP.y)>10)stop()});
/* Le champ s'ouvre au relâchement : le téléphone n'affiche le clavier que sur un geste direct */
document.addEventListener("pointerup",e=>{if(!LP||e.pointerId!==LP.id)return;const p=LP;stop();if(p.ready){e.preventDefault();fire(p)}});
document.addEventListener("pointercancel",stop);
document.addEventListener("click",e=>{if(Date.now()-done<400){done=0;e.stopPropagation();e.preventDefault()}},true);
document.addEventListener("contextmenu",e=>{if(e.target.closest&&e.target.closest("#layer .vw .vit, #layer .vw .vh"))e.preventDefault()});
