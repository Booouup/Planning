/* Vue Étiquettes. */
import { I, esc } from "../core/utils.js";
import { S } from "../core/state.js";
import { cmpTask } from "../core/model.js";
import { T, dnk, dnRecent, listBox, section, lateRow } from "./parts.js";

export function vCats(){
 const open=T().filter(x=>!x.done).sort(cmpTask),cur=S.cat||"all";
 const dn=T().filter(dnk).sort(dnRecent),groups=S.lists.map(l=>({id:l.id,name:l.name,items:open.filter(x=>x.list===l.id),dn:dn.filter(x=>x.list===l.id)}));
 const none=open.filter(x=>!x.list||!S.lists.some(l=>l.id===x.list));
 const ch=(id,label,n)=>{const real=id!=="all"&&id!=="none"&&cur===id;return'<button class="chip" type="button" '+(real?'data-act="listMenu" data-id="'+esc(id)+'" aria-haspopup="menu"':'data-act="catSel" data-v="'+esc(id)+'"')+' aria-pressed="'+(cur===id)+'">'+esc(label)+' <span class="c" style="opacity:.6">'+n+'</span>'+(real?I("chev").replace('class="ic"','class="ic" style="width:14px;height:14px"'):"")+'</button>'};
 let h='<div class="head"><div><div class="eyebrow">Vue d\'ensemble</div><h1 class="h1">Étiquettes</h1></div><button class="btn accent" data-act="newTask" type="button">'+I("plus")+'Nouvelle tâche</button></div>';
 h+='<div class="tabs" role="group" aria-label="Étiquettes">'+ch("all","Toutes",open.length-none.length)+groups.map(g=>ch(g.id,g.name,g.items.length)).join("")+'<button class="chip" type="button" data-act="newList" aria-label="Nouvelle étiquette">'+I("plus").replace('class="ic"','class="ic" style="width:14px;height:14px;margin-right:4px;vertical-align:-2px"')+'Étiquette</button></div>';
 if(!S.lists.length)h+='<div class="card empty" style="margin-bottom:14px">Vous n\'avez pas encore d\'étiquette. <button class="btn sm" data-act="seedLists" type="button" style="margin-left:8px">Ajouter Courses, Maison, École, Privé</button></div>';
 const show=cur==="all"?groups.filter(g=>g.items.length):cur==="none"?[]:groups.filter(g=>g.id===cur);
 const ins=g=>section(g.name,g.items.length,(g.items.length||g.dn.length)?listBox(g.items.concat(g.dn).map(x=>lateRow(x,{hideList:true})).join("")):'<div class="card empty" style="padding:22px">Rien dans cette étiquette.</div>','<button class="btn sm" data-act="newTask" data-list="'+esc(g.id)+'" type="button">'+I("plus")+'Ajouter à cette étiquette</button>');
 h+=show.map(ins).join("");
 if(cur==="none")h+=section("Sans étiquette",none.length,none.length?listBox(none.map(x=>lateRow(x)).join("")):'<div class="card empty" style="padding:22px">Tout est étiqueté.</div>');
 if(cur==="all"&&!show.length)h+='<div class="card empty" style="padding:28px">Aucun élément étiqueté pour le moment. Choisissez une étiquette en créant ou modifiant une tâche.</div>';
 return h}
