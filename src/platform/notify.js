/* Rappels et badge. */
import { $, I, TODAY } from "../core/utils.js";
import { S } from "../core/state.js";
import { whoOf } from "../core/model.js";
import { installState, notifState, notify, setBadge, startWeb } from "./web.js";
import { desktop, sendReminders, startDesktop } from "./desktop.js";
import { toast } from "../ui/toast.js";
import { render } from "../views/render.js";

S.ntf={};
const mm=s=>{const a=String(s).split(":");return Number(a[0])*60+Number(a[1])};
export function tick(){const now=Date.now(),later=[];
 const fire=(k,body)=>{if(S.ntf[k])return;S.ntf[k]=1;if(notifState()==="granted")notify(body,k).catch(()=>toast("🔔 "+body));else toast("🔔 "+body)};
 const chk=(x,date,time,ev,label)=>{const r=x.remind;if(r==="none"||!date||!time)return;
  const tg=new Date(date+"T"+time+":00").getTime();if(isNaN(tg))return;const df=(tg-now)/6e4,lead=(r===""||r==null||r===undefined)?(ev?10:0):Number(r);
  if(desktop){if(df>-3)later.push({key:"r"+x.id+date+time+r,at:Math.round(tg-lead*6e4),target:tg,body:(ev?"":"À faire : ")+x.title});return}
  if(df<=lead&&df>-3){const w=df>=90?" dans "+Math.round(df/60)+" h":df>1?" dans "+Math.round(df)+" min":" maintenant";fire("r"+x.id+date+time+r,(ev?"":"À faire : ")+x.title+(ev||df>1?w:" maintenant"))}};
 S.tasks.forEach(x=>{if(x.done||x.kind==="note"||!x.due||!x.time||(whoOf(x).length&&whoOf(x).indexOf(S.uid)<0))return;chk(x,x.due,x.time,false)});
 S.events.forEach(e=>{if(!e.time||(e.who&&e.who.length&&e.who.indexOf(S.uid)<0))return;chk(e,e.date,e.time,true)});
 if(desktop)sendReminders(later.sort((a,b)=>a.at-b.at).slice(0,500))}
window.__after=()=>{if(desktop)tick();const t=TODAY();const n=S.tasks.filter(x=>!x.done&&x.due&&x.due<=t&&(!whoOf(x).length||whoOf(x).indexOf(S.uid)>=0)).length;if(n!==S.badge){S.badge=n;setBadge(n).catch(()=>{})}};
/* Boutons du menu de gauche ; les mêmes actions sont dans Réglages, pour le téléphone */
export function startPlatform(){
 if(desktop)startDesktop(()=>{if(S.view==="settings")render()},v=>toast("Planning "+v+" est disponible : Réglages → Cet appareil."));
 startWeb(()=>{
 const b=$("#inst"),s=installState();b.hidden=s!=="prompt"&&s!=="guide";b.innerHTML=I("dl")+"Installer l'application";
 $("#rem").hidden=notifState()!=="prompt";
 if(S.view==="settings")render()})}
