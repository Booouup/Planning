/* Fiche en lecture seule : un clic sur un élément affiche son contenu, sans formulaire. */
import { I, REP, TODAY, esc, fmt, cap, ago, etype } from "../core/utils.js";
import { S } from "../core/state.js";
import { av, memb, whoOf, PRIO_NAMES } from "../core/model.js";
import { modal } from "./fields.js";

const KIND={task:["Tâche","tasks"],list:["Liste à cocher","check"],note:["Note","note"],event:["Sortie","pin"],rdv:["Rendez-vous","rdv"],anniv:["Anniversaire","gift"],sortie:["Sortie","pin"]};
const sec=(h,b)=>b?'<div class="vs"><h4>'+esc(h)+'</h4>'+b+'</div>':"";
export function viewItem(t,ev){
 const k=ev?"event":(t.kind||"task"),who=t.priv?[]:(whoOf(t).length?whoOf(t):S.members.map(m=>m.id));
 const d=ev?t.date:t.due,li=S.lists.find(l=>l.id===t.list),th=S.themes.find(x=>x.id===t.theme);
 const late=d&&!t.done&&k!=="event"&&k!=="note"&&d<TODAY(),pr=t.prio||0;
 const when=d?'<div class="vd k-'+k+(late?" late":"")+'">'+I("cal")+'<div><b>'+esc(cap(fmt(d,{weekday:"long",day:"numeric",month:"long"})))+(late?" · en retard":"")+'</b><small>'+(t.time?esc(t.time)+(ev&&t.end?" – "+esc(t.end):""):"Toute la journée")+(t.repeat&&REP[t.repeat]?" · "+esc(REP[t.repeat]):"")+'</small></div></div>':"";
 const its=(t.items||[]).filter(i=>i.t);
 const cm=(t.comments||[]).map(c=>'<p><b>'+esc((memb(c.by)||{}).name||"Quelqu'un")+'</b> <small style="color:var(--ink3)">'+esc(ago(c.at))+'</small><br>'+esc(c.t)+'</p>').join("");
 const meta=(who.length?'<span>'+(ev?"Avec":"Pour")+'</span><div>'+who.map(i=>av(i,22)+" "+esc((memb(i)||{}).name||"")).join(" &nbsp; ")+'</div>':"")+
  (li?'<span>Étiquette</span><div>'+esc(li.name)+'</div>':"")+(th?'<span>Thème</span><div>'+esc(th.name)+'</div>':"")+(t.place?'<span>Lieu</span><div>'+esc(t.place)+'</div>':"");
 modal('<div class="vw"><div class="vb"><span class="vt k-'+(k==="event"?etype(t):k)+'">'+I(KIND[k==="event"?etype(t):k][1])+KIND[k==="event"?etype(t):k][0]+'</span>'+(pr?'<span class="vt p'+pr+'">'+I("flag")+PRIO_NAMES[pr]+'</span>':"")+(t.done?'<span class="vt gr">'+I("check")+'Terminée</span>':"")+(t.priv?'<span class="vt gr">'+I("lock")+'Privé</span>':"")+'</div>'+
  '<h3 class="vh'+(t.done?" dn":"")+'" id="mh">'+esc(t.title||"")+'</h3>'+when+(meta?'<div class="vm">'+meta+'</div>':"")+
  (k==="list"?sec("À cocher · "+its.filter(i=>i.d).length+" sur "+its.length,'<div class="vi">'+(t.items||[]).map((i,n)=>i.t?'<button type="button" class="vit'+(i.d?" on":"")+'" data-act="viewItemTog" data-id="'+esc(t.id)+'" data-i="'+n+'" aria-pressed="'+!!i.d+'"><span class="chk'+(i.d?" on":"")+'">'+I("check")+'</span><span class="vtx">'+esc(i.t)+'</span></button>':"").join("")+'</div><input class="in vadd" data-vadd="'+esc(t.id)+'" placeholder="+ Ajouter un élément" autocomplete="off" aria-label="Ajouter un élément">'):"")+
  sec("Notes",t.notes?'<div class="vn">'+esc(t.notes)+'</div>':"")+sec("Commentaires",cm?'<div class="vc">'+cm+'</div>':"")+
  '<div class="acts"><button class="btn bkb" type="button" data-act="closeModal">'+I("l")+'Retour</button><span class="sp"></span>'+(!ev&&(k==="task"||k==="list")?'<button class="btn'+(t.done?"":" accent")+'" type="button" data-act="viewDone" data-id="'+esc(t.id)+'">'+(t.done?"Rouvrir":I("check")+"Terminer")+'</button>':"")+'</div>'+'<button class="vedit" type="button" data-act="editItem" data-k="'+(ev?"event":"task")+'" data-id="'+esc(t.id)+'" aria-label="Modifier" title="Modifier">'+I("edit")+'</button></div>');const sc=[...document.querySelectorAll('#layer .scrim')].pop();if(sc)sc.classList.add('vscrim')}
