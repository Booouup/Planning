/* Résultats de la recherche globale. */
import { dueLabel, esc, norm, ETY, etype } from "../core/utils.js";
import { S } from "../core/state.js";
import { listName, thPath, thm } from "../core/model.js";

export function srHtml(q){const n=norm(q).trim();if(!n)return'<p class="sub" style="padding:14px 4px;margin:0">Tapez pour chercher dans vos tâches, notes, listes, événements et thèmes.</p>';
 const hit=(...a)=>a.some(s=>norm(s).indexOf(n)>=0),out=[];
 S.tasks.forEach(x=>{const th=thm(x.theme);if(hit(x.title,x.notes,(x.items||[]).map(i=>i.t).join(" "),listName(x.list),th?thPath(th):""))out.push({k:"task",x:x,s:(x.done?"Terminée · ":"")+({task:"Tâche",list:"Liste",note:"Note"}[x.kind||"task"]||"Tâche")+(x.due?" · "+dueLabel(x.due):"")+(th?" · "+thPath(th):"")})});
 S.events.forEach(x=>{const th=thm(x.theme);if(hit(x.title,x.notes,x.place,th?thPath(th):""))out.push({k:"event",x:x,s:ETY[etype(x)]+" · "+dueLabel(x.date)+(x.time?" "+x.time:"")+(th?" · "+thPath(th):"")})});
 S.themes.forEach(x=>{if(hit(x.name))out.push({k:"theme",x:x,s:"Thème"+(x.parent&&thm(x.parent)?" · dans "+thPath(thm(x.parent)):"")})});
 return out.slice(0,40).map(o=>'<button type="button" class="srr" data-act="srOpen" data-k="'+o.k+'" data-id="'+esc(o.x.id)+'"><b>'+esc(o.x.title||o.x.name)+'</b><small>'+esc(o.s)+'</small></button>').join("")||'<p class="sub" style="padding:14px 4px;margin:0">Aucun résultat.</p>'}
