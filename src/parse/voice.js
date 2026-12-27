/* Compréhension des phrases dictées ou tapées. */
import { TODAY, fmt, norm, pad } from "../core/utils.js";
import { S } from "../core/state.js";
import { thPath, thTree, PRIO_NAMES } from "../core/model.js";
import { parseQuick } from "./quick.js";

const MOIS=["janvier","fevrier","mars","avril","mai","juin","juillet","aout","septembre","octobre","novembre","decembre"];
export function parseVoice(raw){
 const o={priv:false,title:"",kind:"task",due:"",time:"",who:"",list:"",theme:"",prio:0,tags:[]};
 let s=" "+String(raw||"").trim()+" ";
 s=s.replace(/[.,;?]+(?=\s)/g," ").replace(/\s{2,}/g," ");
 const cut=(re,fn)=>{const m=re.exec(s);if(!m)return false;s=s.slice(0,m.index)+" "+s.slice(m.index+m[0].length);if(fn)fn(m);return true};
 // genre
 const KM={evenement:"event",evenment:"event",rendezvous:"event",rdv:"event",reunion:"event",anniversaire:"event",sortie:"event",note:"note",liste:"list",tache:"task"};
 {const n=norm(s),m=/^\s*((?:(?:ajoute|ajouter|cree|creer|nouvelle?|nouveau)\s+)?(?:(?:un|une)\s+)?)(evenement|rendez-vous|rdv|reunion|anniversaire|sortie|note|liste(?:\s+a\s+cocher)?|tache)(?=\s|:)\s*(?::|de\s|d')?\s*/.exec(n);
  if(m){const w=m[2].replace(/\s.*/,"").replace("-","");o.kind=KM[w]||"task";const keep=w==="rendezvous"||w==="reunion"||w==="rdv"||w==="anniversaire"||w==="sortie";if(KM[w]==="event")o.etype=w==="anniversaire"?"anniv":w==="sortie"||w==="evenement"||w==="evenment"?"sortie":"rdv";s=" "+s.slice(keep?m[1].length:m[0].length)}}
 if(o.kind==="event"){}else{const n=norm(s);const m=/\s(evenement)(?=\s)/.exec(n);if(m){s=s.slice(0,m.index)+" "+s.slice(m.index+m[0].length);o.kind="event"}}
 if(o.kind==="note")o.tags.push(["Note","k"]);else if(o.kind==="list")o.tags.push(["Liste à cocher","k"]);else if(o.kind==="event")o.tags.push([{rdv:"Rendez-vous",anniv:"Anniversaire",sortie:"Sortie"}[o.etype]||"Sortie","k"]);
 // privé : « privé », « en privé », « perso », « personnel » (le mot est retiré du titre)
 {const n=norm(s),m=/\s(?:en\s)?(prive|privee|prives|privees|personnel|personnelle|perso)(?=\s)/.exec(n);if(m){o.priv=true;o.tags.push(["Privé","v"]);s=s.slice(0,m.index)+" "+s.slice(m.index+m[0].length)}}
 // heures dictées
 s=s.replace(/\s(?:a\s|à\s)?midi(?:\set\sdemi)?(?=\s)/gi,m=>/demi/i.test(m)?" 12h30 ":" 12h00 ");
 s=s.replace(/(\d{1,2})\s*(?:heures?|h|:)\s*(\d{2})?/gi,(m,h,mi)=>" "+h+"h"+(mi||"")+" ");
 s=s.replace(/\s(\d{1,2})h(\d{2})?\s+(?:du soir|de l'apr[eè]s-?midi)(?=\s)/gi,(m,h,mi)=>" "+(+h<12?+h+12:+h)+"h"+(mi||"")+" ");
 // priorité : reconnue seulement après le mot « priorité » (« un jour important » reste dans le titre)
 {const n=norm(s),U="(?:urgente?|urgence)",I="importante?",
   m=new RegExp("\\spriorite\\s+(ni\\s+"+U+"\\s+ni\\s+"+I+"|"+U+"(?:\\s+(?:et\\s+|mais\\s+)?(?:pas\\s+)?"+I+")?|"+I+"(?:\\s+(?:et\\s+|mais\\s+)?(?:pas\\s+)?"+U+")?|haute|elevee|maximale|moyenne|normale|basse|faible|un|deux|trois|1|2|3)(?=\\s)").exec(n);
  if(m){const w=m[1],u=/urgen/.test(w),imp=/important/.test(w),non=w.includes("pas ");
   /* 3 : urgent et important ; 2 : urgent seulement ; 1 : important seulement */
   if(w.startsWith("ni "))o.prio=0;
   else if(u||imp){const urg=u&&!(non&&/pas urgen/.test(w)),im=imp&&!(non&&/pas important/.test(w));o.prio=urg&&im?3:urg?2:im?1:0}
   else o.prio={haute:3,elevee:3,maximale:3,un:3,"1":3,moyenne:2,normale:2,deux:2,"2":2,basse:1,faible:1,trois:1,"3":1}[w];
   s=s.slice(0,m.index)+" "+s.slice(m.index+m[0].length)}}
 if(o.prio)o.tags.push([PRIO_NAMES[o.prio],"p"]);
 // thème / étiquette / personne : on repère le nom dans le texte normalisé
 const byName=(arr,words)=>{const n=norm(s);let best=null;arr.forEach(x=>{const nm=norm(x.name||x.n).trim();if(!nm)return;
   const re=new RegExp("\\s(?:(?:dans|sur|pour|du|de)\\s(?:le|la|l')?\\s?)?(?:"+words+")\\s+"+nm.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?=\\s)");
   const m=re.exec(n);if(m&&(!best||nm.length>best.len))best={x:x,i:m.index,l:m[0].length,len:nm.length}});
  if(best){s=s.slice(0,best.i)+" "+s.slice(best.i+best.l);return best.x}return null};
 {const cand=[];thTree().forEach(x=>{cand.push({t:x.t,name:thPath(x.t).replace(/ › /g," ")});if(x.t.parent)cand.push({t:x.t,name:x.t.name})});const th=byName(cand,"theme|sujet");if(th){o.theme=th.t.id;o.tags.push([thPath(th.t),"l"])}}
 {const l=byName(S.lists,"etiquette|categorie");if(l){o.list=l.id;o.tags.push([l.name,"l"])}}
 {const mb=byName(S.members.map(m=>({id:m.id,name:m.name})),"pour");if(mb){o.who=mb.id;o.tags.push([mb.name,"w"])}}
 // dates en toutes lettres
 {const n=norm(s),re=new RegExp("\\s(?:le\\s)?(\\d{1,2})(?:er)?\\s("+MOIS.join("|")+")(?:\\s(\\d{4}))?(?=\\s)"),m=re.exec(n);
  if(m){const y=m[3]?+m[3]:new Date().getFullYear();let d=y+"-"+pad(MOIS.indexOf(m[2])+1)+"-"+pad(+m[1]);if(!m[3]&&d<TODAY())d=(y+1)+d.slice(4);o.due=d;o.tags.push([fmt(d,{day:"numeric",month:"short"}),"d"]);s=s.slice(0,m.index)+" "+s.slice(m.index+m[0].length)}}
 let soir=false,matin=false;
 s=s.replace(/\sce soir(?=\s)/i,()=>{soir=true;if(!o.due){o.due=TODAY();o.tags.push(["Aujourd'hui","d"])}return" "});
 s=s.replace(/\s(demain|aujourd'?hui|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\s(matin|soir|apr[eè]s-?midi)(?=\s)/i,(m,d,p)=>{if(/matin/i.test(p))matin=true;else if(/soir/i.test(p))soir=true;else if(!o.time)o.time="14:00";return" "+d+" "});
 const q=parseQuick(s.replace(/\s{2,}/g," "));
 if(q.due){o.due=q.due}
 if(q.time)o.time=q.time;
 if(!o.time&&soir){o.time="19:00"}if(!o.time&&matin){o.time="09:00"}
 if(!q.prio&&q.prio!==undefined){}if(q.prio&&!o.prio)o.prio=q.prio;
 if(q.who&&!o.who)o.who=q.who;if(q.list&&!o.list)o.list=q.list;
 q.tags.forEach(t=>{if(t[1]==="d"||t[1]==="t"||(t[1]==="p"&&q.prio&&o.prio===q.prio&&!o.tags.some(x=>x[1]==="p"))||(t[1]==="w"&&o.who===q.who&&!o.tags.some(x=>x[1]==="w"))||(t[1]==="l"&&o.list===q.list&&!o.tags.some(x=>x[1]==="l")))o.tags.push(t)});
 if(o.time&&!o.tags.some(x=>x[1]==="t"))o.tags.push([o.time,"t"]);
 let t=q.title.replace(/\s+/g," ").trim();
 for(let i=0;i<4;i++)t=t.replace(/^(?:de|d'|du|le|la|les|l'|un|une|pour|et)\s+/i,"").replace(/\s+(?:a|à|le|la|les|pour|dans|et|de|du|au|sur|avec)$/i,"");
 o.title=t?t.charAt(0).toUpperCase()+t.slice(1):"";
 return o}
