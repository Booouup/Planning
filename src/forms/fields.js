/* Fenêtres de saisie : champs et éléments communs. */
import { $, I, esc } from "../core/utils.js";
import { S } from "../core/state.js";
import { av, memb } from "../core/model.js";
import { applyKind } from "./forms.js";

/* Fenêtres de saisie */
export const fld=(id,label,inner,cls)=>'<div class="fld'+(cls?" "+cls:"")+'">'+(id?'<label for="'+id+'">'+label+'</label>':'<span class="l">'+label+'</span>')+inner+'</div>';
export const sel=(id,items,cur)=>'<select class="in" id="'+id+'">'+items.map(i=>'<option value="'+esc(i[0])+'"'+(String(i[0])===String(cur||"")?" selected":"")+'>'+esc(i[1])+'</option>').join("")+'</select>';
export const opts=(g,items,cur,multi)=>'<div class="opts">'+items.map(i=>{const on=multi?cur.indexOf(String(i[0]))>=0:String(i[0])===String(cur);return'<button type="button" data-act="pick" data-g="'+g+'" data-v="'+esc(i[0])+'"'+(multi?" data-m=\"1\"":"")+' aria-pressed="'+on+'">'+(i[2]||"")+esc(i[1])+'</button>'}).join("")+'</div>';
export function modal(html,locked){const L=$("#layer"),h='<div class="scrim" data-act="scrim"'+(locked?' data-locked="1"':"")+'><div class="modal card" role="dialog" aria-modal="true">'+html+'</div></div>';if(L.dataset.stack){delete L.dataset.stack;L.insertAdjacentHTML("beforeend",h)}else L.innerHTML=h;const f=$("#layer input:not(.vadd)");if(f)f.focus()/* ouvrir une liste ne doit pas faire sortir le clavier */;applyVis();applyKind()}
export function applyVis(){applyKind()}
export const visF=(t)=>fld("","Visibilité",opts("vis",[["shared","Famille",I("users")],["priv","Privé",I("lock")]],t.id?(t.priv?"priv":"shared"):(t.vis||S.qv)));
/* Plusieurs fenêtres peuvent se superposer (fiche d'un élément au-dessus de la fenêtre d'un jour) : on ferme celle du dessus */
export const closeModal=()=>{const L=$("#layer"),s=L.querySelectorAll(".scrim");if(s.length>1){s[s.length-1].remove();return}L.innerHTML=""};
export const val=id=>{const e=document.getElementById(id);return e?e.value:""};
export const pickv=g=>{const b=document.querySelector('#layer [data-g="'+g+'"][aria-pressed="true"]');return b?b.dataset.v:""};
export const pickm=g=>Array.prototype.map.call(document.querySelectorAll('#layer [data-g="'+g+'"][aria-pressed="true"]'),b=>b.dataset.v);
export const acts=(kind,id,save,priv)=>'<div class="acts">'+(id?'<button class="btn danger" type="button" data-act="del" data-k="'+kind+'" data-p="'+(priv?1:0)+'" data-id="'+esc(id)+'">Supprimer</button><span class="sp"></span>':"")+'<button class="btn" type="button" data-act="closeModal">Annuler</button><button class="btn primary" type="button" data-act="'+save+'" data-id="'+esc(id||"")+'" data-src="'+esc(kind)+'">Enregistrer</button></div>';
export const memOpts=()=>S.members.map(m=>[m.id,m.name,av(m.id,18)]);

export const itemRow=it=>'<div class="irow"'+(it.c&&it.c.length?' data-c="'+esc(JSON.stringify(it.c))+'"':"")+'><button type="button" class="chk sm'+(it.d?" on":"")+'" data-act="itemChk" aria-label="Coché">'+I("check")+'</button><input class="in iin" enterkeyhint="next" value="'+esc(it.t||"")+'" placeholder="Élément" autocomplete="off"><button type="button" class="iconbtn" data-act="itemDel" aria-label="Retirer">×</button></div>';
export function cmtRow(c){const m=memb(c.by);return'<div class="cmt">'+av(c.by,24)+'<div><b>'+esc(m?m.name:"Quelqu\'un")+'</b> <small>'+esc(new Date(c.at).toLocaleString("fr-FR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))+'</small><p>'+esc(c.t)+'</p></div>'+(c.by===S.uid?'<button type="button" class="cdel" data-act="cmtDel" data-at="'+c.at+'" aria-label="Supprimer ce commentaire" title="Supprimer ce commentaire">'+I("trash")+'</button>':"")+'</div>'}
const cmtList=t=>(t.comments||[]).slice().sort((a,b)=>a.at-b.at).map(cmtRow).join("");
/* Une fiche ouverte affiche les commentaires reçus entre-temps, sans toucher à la saisie en cours */
export function refreshCmts(){const b=$("#cmts"),i=$("#f-cmt");if(!b||!i)return;const t=(S[i.dataset.src]||[]).find(x=>x.id===i.dataset.id);if(t)b.innerHTML=cmtList(t)}
export const cmtBox=(t,src)=>t.id&&!t.priv?fld("","Commentaires",'<div id="cmts">'+cmtList(t)+'</div><div class="cadd"><input class="in" id="f-cmt" placeholder="Écrire un commentaire…" autocomplete="off" data-src="'+src+'" data-id="'+esc(t.id)+'"><button type="button" class="btn" data-act="cmtAdd">Envoyer</button></div>'):"";

/* Qui participe : par défaut toute la famille est sélectionnée ; au premier appui sur une personne, les autres sont désélectionnées ; on peut ensuite en ajouter d'autres */
export const whoOpts=cur=>{const sel=Array.isArray(cur)?cur:(cur?[cur]:[]),all=!sel.length||sel.length>=S.members.length;return'<div class="opts" data-who="1" data-all="'+(all?1:0)+'">'+S.members.map(m=>'<button type="button" data-act="whoPick" data-g="who" data-v="'+esc(m.id)+'" aria-pressed="'+(all||sel.indexOf(m.id)>=0)+'">'+av(m.id,18)+esc(m.name)+'</button>').join("")+'</div>'};
export const pickWho=()=>{const c=document.querySelector('#layer [data-who]');if(!c||c.dataset.all==="1")return[];const p=pickm("who");return p.length>=S.members.length?[]:p};
/* Téléphone : quand le clavier s'ouvre, la fenêtre se réduit à la zone visible pour que les boutons restent accessibles */
if(window.visualViewport){const vv=window.visualViewport,fit=()=>{const r=document.documentElement.style;if(vv.height<innerHeight-60){r.setProperty("--vvh",vv.height+"px");r.setProperty("--vvt",vv.offsetTop+"px")}else{r.removeProperty("--vvh");r.removeProperty("--vvt")}const f=document.activeElement;if(f&&f.closest&&f.closest(".modal")&&vv.height<innerHeight-60)f.scrollIntoView({block:"center"})};vv.addEventListener("resize",fit);vv.addEventListener("scroll",fit)}
