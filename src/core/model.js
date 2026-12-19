/* Membres, thèmes, étiquettes, tris, habitudes, répétitions. */
import { TODAY, addD, esc, okc, pd, ymd } from "./utils.js";
import { S } from "./state.js";

export const memb=id=>S.members.find(m=>m.id===id);
const mcol=id=>{const m=memb(id);return m?okc(m.color):"#6E7B8B"};
const ini=n=>(String(n||"?").trim().charAt(0)||"?").toUpperCase();
export const av=(id,s)=>{const m=memb(id);if(!m)return"";return'<span class="av" style="--c:'+okc(m.color)+';--s:'+(s||28)+'px" title="'+esc(m.name)+'">'+esc(ini(m.name))+'</span>'};
export const avs=(ids,s)=>{const a=(ids&&ids.length?ids:S.members.map(m=>m.id)).filter(memb);return a.length?'<span class="avs">'+a.slice(0,5).map(i=>av(i,s)).join("")+'</span>':""};
export const thm=id=>id?S.themes.find(t=>t.id===id):null;
export const thPath=t=>{const a=[];let c=t,n=0;while(c&&n++<6){a.unshift(c.name);c=thm(c.parent)}return a.join(" › ")};
const thKey=t=>t.ord!=null?t.ord:(t.at||0);
export const thCmp=(a,b)=>thKey(a)-thKey(b);
export const thKids=id=>S.themes.filter(t=>t.parent===id&&t.id!==id).sort(thCmp);
export const thTree=()=>{const out=[],seen={};const walk=(t,d)=>{if(seen[t.id]||d>5)return;seen[t.id]=1;out.push({t:t,d:d});thKids(t.id).forEach(k=>walk(k,d+1))};S.themes.filter(t=>!t.parent||!thm(t.parent)).sort(thCmp).forEach(t=>walk(t,0));return out};
export const thDesc=id=>{const s={};s[id]=1;const walk=i=>thKids(i).forEach(k=>{if(!s[k.id]){s[k.id]=1;walk(k.id)}});walk(id);return s};
export const thLabel=o=>(o.d?"— ".repeat(o.d):"")+(o.t.priv?"🔒 ":"")+o.t.name;
export const thPill=id=>{const t=thm(id);return t?'<span class="pill"><span class="tdot" style="background:'+esc(t.color||"#6E7B8B")+'"></span>'+esc(thPath(t))+'</span>':""};
export const listName=id=>(S.lists.find(l=>l.id===id)||{}).name||"";
/* Noms des priorités, les mêmes partout : 3 = la plus haute, 0 = aucun choix (valeur par défaut) */
export const PRIO_NAMES=["Ni urgent ni important","Important mais pas urgent","Urgent mais pas important","Urgent et important"];
/* Repère de priorité des bulles : un éclair, rouge (urgent et important), orange (urgent) ou jaune (important) */
const BOLT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>';
export const prioTag=x=>x.prio?'<span class="pmk p'+x.prio+'" role="img" aria-label="'+PRIO_NAMES[x.prio]+'" title="'+PRIO_NAMES[x.prio]+'">'+BOLT+'</span>':"";
export const byTime=(a,b)=>(a.time||"99").localeCompare(b.time||"99");
const okey=x=>x.ord!=null?x.ord:(x.at||0)-(x.prio||0)*1e11;
const tmin=s=>{const a=String(s||"").split(":");return a.length>1?Number(a[0])*60+Number(a[1]):-1};
export const dkey=x=>x.ord!=null?x.ord:((x.kind==="event"||x.time)?-1e15+tmin(x.time)+(x.kind==="event"?0:.5):(x.at||0)-(x.prio||0)*1e11);
export const nk=x=>x.ord!=null?x.ord:-(x.at||0);
export const cmpTask=(a,b)=>(a.due||"9").localeCompare(b.due||"9")||((a.ord==null&&b.ord==null&&a.time&&b.time)?a.time.localeCompare(b.time):0)||(okey(a)-okey(b));
export const checked=(h,d,u)=>S.checks.some(c=>c.habit===h&&c.date===d&&c.uid===u);
export const inHabit=(h,u)=>h.priv?u===S.uid:(!h.who||!h.who.length||h.who.indexOf(u)>=0);
export const sched=(h,d)=>!h.days||!h.days.length||h.days.indexOf(pd(d).getDay())>=0;
export function streak(h,u){let d=TODAY(),n=0;if(sched(h,d)&&!checked(h.id,d,u))d=addD(d,-1);for(let i=0;i<400;i++){if(sched(h,d)){if(checked(h.id,d,u))n++;else break}d=addD(d,-1)}return n}
export function nextDue(d,rep){let n=d;for(let i=0;i<800;i++){const x=pd(n);
 if(rep==="daily")x.setDate(x.getDate()+1);else if(rep==="weekly")x.setDate(x.getDate()+7);else if(rep==="biweekly")x.setDate(x.getDate()+14);
 else if(rep==="weekdays"){do{x.setDate(x.getDate()+1)}while(x.getDay()===0||x.getDay()===6)}
 else if(rep==="yearly")x.setFullYear(x.getFullYear()+1);else x.setMonth(x.getMonth()+1);
 n=ymd(x);if(n>TODAY())break}return n}

/* Personnes concernées par un élément : tableau (vide = toute la famille) ; les anciennes tâches gardent un seul prénom en texte */
export const whoOf=x=>Array.isArray(x&&x.who)?x.who:(x&&x.who?[x.who]:[]);

/* Thèmes visibles selon le choix Tout / Privé / Famille : un thème qui n'est pas dans le choix n'est pas affiché, ni ses sous-thèmes de l'autre visibilité */
export const thVis=t=>S.scope==="all"||(S.scope==="priv"?!!t.priv:!t.priv);
export const thKidsV=id=>S.themes.filter(t=>t.parent===id&&t.id!==id&&thVis(t)).sort(thCmp);
export const thRootsV=()=>S.themes.filter(t=>thVis(t)&&(!t.parent||!thm(t.parent)||!thVis(thm(t.parent)))).sort(thCmp);
export const thTreeV=()=>{const out=[],seen={};const walk=(t,d)=>{if(seen[t.id]||d>5)return;seen[t.id]=1;out.push({t:t,d:d});thKidsV(t.id).forEach(k=>walk(k,d+1))};thRootsV().forEach(t=>walk(t,0));return out};

/* Étiquette à donner à ce qu'on crée : celle qui est ouverte dans l'onglet Étiquettes, sinon celle du filtre */
export const curList=()=>{if(S.view==="cats"&&S.cat&&S.lists.some(l=>l.id===S.cat))return S.cat;const a=Array.isArray(S.f.list)?S.f.list:(S.f.list&&S.f.list!=="all"?[S.f.list]:[]);return a.length===1?a[0]:""};
