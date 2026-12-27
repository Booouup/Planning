/* Saisie rapide en français. */
import { PRIO_NAMES } from "../core/model.js";
import { TODAY, WD, addD, cap, fmt, norm, pad } from "../core/utils.js";
import { S } from "../core/state.js";

/* Saisie rapide en français */
function qparse(raw){const m=/^\s*(note|liste)\s*:\s*/i.exec(raw);const o=parseQuick(m?raw.slice(m[0].length):raw);o.kind=m?(norm(m[1])==="note"?"note":"list"):"task";if(m)o.tags.unshift([o.kind==="note"?"Note":"Liste à cocher","k"]);return o}
export function parseQuick(txt){
 let t=" "+txt+" ";const o={title:"",due:"",time:"",who:"",list:"",prio:0,tags:[]};
 t=t.replace(/\s!([1-3])(?=\s)/,(m,p)=>{o.prio=4-Number(p);o.tags.push([PRIO_NAMES[o.prio],"p"]);return" "});
 t=t.replace(/\s@(\S+)(?=\s)/,(m,x)=>{const f=S.members.find(k=>norm(k.name).indexOf(norm(x))===0);if(f){o.who=f.id;o.tags.push([f.name,"w"]);return" "}return m});
 t=t.replace(/\s#(\S+)(?=\s)/,(m,x)=>{const f=S.lists.find(k=>norm(k.name).indexOf(norm(x))===0);if(f){o.list=f.id;o.tags.push([f.name,"l"]);return" "}return m});
 t=t.replace(/\s(?:pour\s)?(?:a\s|à\s)?(\d{1,2})\s?(?:h|:)\s?(\d{2})?(?=\s)/i,(m,h,mi)=>{if(+h>23)return m;o.time=pad(+h)+":"+(mi||"00");o.tags.push([o.time,"t"]);return" "});
 const today=TODAY();const n=norm(t);
 /* La date reconnue quitte le titre, avec les mots qui l'annoncent (« pour », « le », « ce »…), à chaque fois qu'elle est répétée */
 const oter=re=>{t=t.replace(new RegExp("(?:\\s(?:pour|d'ici|dès|à partir de))?(?:\\s(?:le|ce))?"+re.source,"gi")," ")};
 const set=(d,label,re)=>{o.due=d;o.tags.push([label,"d"]);oter(re)};
 let m;
 if(/\s(aujourd'?hui|auj)(?=\s)/i.test(t))set(today,"Aujourd'hui",/\s(aujourd'?hui|auj)(?=\s)/i);
 else if(/\s(apres|après)-?\s?demain(?=\s)/i.test(t))set(addD(today,2),"Après-demain",/\s(apres|après)-?\s?demain(?=\s)/i);
 else if(/\sdemain(?=\s)/i.test(t))set(addD(today,1),"Demain",/\sdemain(?=\s)/i);
 else if((m=/\sdans\s(\d{1,2})\sjours?(?=\s)/i.exec(t)))set(addD(today,+m[1]),"Dans "+m[1]+" j",/\sdans\s\d{1,2}\sjours?(?=\s)/i);
 else if((m=/\s(\d{1,2})\/(\d{1,2})(?=\s)/.exec(t))){const y=new Date().getFullYear();let d=y+"-"+pad(+m[2])+"-"+pad(+m[1]);if(d<today)d=(y+1)+"-"+pad(+m[2])+"-"+pad(+m[1]);set(d,fmt(d,{day:"numeric",month:"short"}),/\s\d{1,2}\/\d{1,2}(?=\s)/)}
 else{for(let i=0;i<7;i++){const re=new RegExp("\\s"+WD[i]+"(\\sprochain)?(?=\\s)","i");if(re.test(norm(t))){const cur=new Date().getDay();let diff=(i-cur+7)%7;if(diff===0)diff=7;const d=addD(today,diff);o.due=d;o.tags.push([cap(WD[i]),"d"]);oter(new RegExp("\\s"+WD[i]+"(\\sprochain)?(?=\\s)"));break}}}
 o.title=t.replace(/\s+/g," ").trim();return o}
