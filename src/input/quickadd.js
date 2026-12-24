/* Barre d'ajout rapide. */
import { $, I, TODAY, esc, rid } from "../core/utils.js";
import { S } from "../core/state.js";
import { curList, thm } from "../core/model.js";
import { put } from "../store/mutations.js";
import { toast } from "../ui/toast.js";
import { parseVoice } from "../parse/voice.js";
import { taskForm } from "../forms/forms.js";

/* Ajout rapide */
export const qa=$("#qa");
$("#qwrite").innerHTML=I("keyboard");$("#mic").innerHTML=I("mic");$("#srch").innerHTML=I("search");
/* Le champ de saisie est replié : une icône à côté de la loupe et du micro l'ouvre, il se referme quand il est vide */
const qbar=qa.closest(".qa");
export const qaOpen=()=>{qbar.classList.add("open");qa.focus()};
const qaClose=()=>{if(qa.value.trim())return;qbar.classList.remove("open");$("#qprev").innerHTML=""};
$("#qwrite").addEventListener("click",qaOpen);
qa.addEventListener("blur",()=>setTimeout(()=>{if(!qbar.contains(document.activeElement))qaClose()},150));
qa.addEventListener("keydown",e=>{if(e.key==="Escape"){qa.value="";qa.blur();qaClose()}});
/* Quand un thème est ouvert, ce qu'on ajoute y est rangé automatiquement */
const inTheme=o=>{if(!o.list)o.list=curList();if(!o.theme&&S.view==="themes"&&S.theme&&thm(S.theme))o.theme=S.theme;return o};
export function voiceForm(o){inTheme(o);const th=thm(o.theme),vis=(th&&th.priv)||o.priv?"priv":undefined;
 if(o.kind==="event")taskForm({kind:"event",etype:o.etype,title:o.title,date:o.due||TODAY(),time:o.time,list:o.list,theme:o.theme,vis:vis});
 else taskForm({kind:o.kind,title:o.title,due:o.due,time:o.time,list:o.list,theme:o.theme,prio:o.prio,who:o.who,vis:vis})}
qa.addEventListener("input",()=>{const o=parseVoice(qa.value);$("#qprev").innerHTML=qa.value.trim()?o.tags.map(t=>'<span class="pill acc">'+esc(t[0])+'</span>').join(""):""});
qa.addEventListener("keydown",e=>{if(e.key!=="Enter")return;const o=inTheme(parseVoice(qa.value));if(!o.title)return;
 if(o.kind==="event"){qa.value="";$("#qprev").innerHTML="";voiceForm(o);qa.blur();qaClose();return}
 const th=thm(o.theme),pv=S.qv==="priv"||!!o.priv||!!(th&&th.priv);
 put("tasks",rid(),{title:o.title,kind:o.kind,items:[],notes:"",theme:o.theme,due:o.due,time:o.time,list:o.list,who:pv?"":o.who,prio:o.prio,repeat:"",done:false,doneAt:0,by:S.uid,at:Date.now()},pv);
 qa.value="";$("#qprev").innerHTML="";toast((pv?"Ajoutée en privé : ":"Ajoutée pour la famille : ")+o.title);qa.blur();qaClose()});
