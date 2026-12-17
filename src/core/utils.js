/* Petits outils : texte, dates, icônes, couleurs. */

export const $=s=>document.querySelector(s);
export const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
export const rid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
export const COLORS=["#0C8F74","#5B6CE0","#D99A2B","#D4577A","#2E9BD6","#9B5DE0","#E0703A","#6E7B8B"];
export const okc=c=>COLORS.indexOf(c)>=0?c:"#6E7B8B";
const ICONS={rdv:'<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9 15l2.2 2.2L15.5 13"/>',gift:'<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M12 9v11M3.5 9h17M12 9C11 5.5 7 5.5 7.5 8c.4 1.7 3.4 1 4.5 1zm0 0c1-3.5 5-3.5 4.5-1-.4 1.7-3.4 1-4.5 1z"/>',pin:'<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 10-13 0C5.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',palette:'<path d="M12 3.5a8.5 8.5 0 100 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1-1.5-1-2.6 0-.9.7-1.5 1.6-1.5H17a3.5 3.5 0 003.5-3.5C20.5 6.7 16.8 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1"/><circle cx="10.5" cy="7.3" r="1"/><circle cx="15" cy="7.8" r="1"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',msg:'<path d="M4.5 5.5h15a1 1 0 011 1V15a1 1 0 01-1 1H10l-4.5 3.5V16h-1a1 1 0 01-1-1V6.5a1 1 0 011-1z"/>',copy:'<rect x="8" y="8" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A1.5 1.5 0 016.5 5H15"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',dots:'<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>',trash:'<path d="M4.5 7h15M9.5 7V4.8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L17.5 7M10 11v5.5M14 11v5.5"/>',tag:'<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7a1 1 0 0 1 .7.3l7.6 7.6a1 1 0 0 1 0 1.4l-7.7 7.7a1 1 0 0 1-1.4 0l-7.6-7.6a1 1 0 0 1-.3-.7z"/><circle cx="8.5" cy="8.5" r="1.3"/>',today:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',tasks:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',cal:'<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',habit:'<path d="M4 12a8 8 0 0114-5.3M20 12a8 8 0 01-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',users:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.2a3 3 0 010 5.6M18 14.8c1.8.7 3 2.4 3 5.2"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',l:'<path d="M14.5 6l-6 6 6 6"/>',r:'<path d="M9.5 6l6 6-6 6"/>',flame:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2-.5-3 0-5 1-8z"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',note:'<path d="M6.5 3.5h8l4 4V19a1.5 1.5 0 01-1.5 1.5H6.5A1.5 1.5 0 015 19V5a1.5 1.5 0 011.5-1.5z"/><path d="M14 3.5V8h4.5M8.5 12.5h7M8.5 16h5"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',chev:'<path d="M6.5 9.5l5.5 5.5 5.5-5.5"/>',grip:'<g fill="currentColor" stroke="none"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></g>',listi:'<path d="M9 6.5h11M9 12h11M9 17.5h11"/><g fill="currentColor" stroke="none"><circle cx="4.8" cy="6.5" r="1.3"/><circle cx="4.8" cy="12" r="1.3"/><circle cx="4.8" cy="17.5" r="1.3"/></g>',flag:'<path d="M6 21V4M6 5h11l-2 4 2 4H6"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/>',dl:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>',bell:'<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20a2 2 0 004 0"/>'};
export const I=n=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+ICONS[n]+'</svg>';
export const pad=n=>String(n).padStart(2,"0");
export const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
export const pd=s=>{const a=String(s).split("-").map(Number);return new Date(a[0],a[1]-1,a[2])};
export const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
export const TODAY=()=>ymd(new Date());
export const fmt=(s,o)=>pd(s).toLocaleDateString("fr-FR",o);
export const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
export const dueLabel=s=>{const t=TODAY();if(s===t)return"Aujourd'hui";if(s===addD(t,1))return"Demain";if(s===addD(t,-1))return"Hier";return fmt(s,{weekday:"short",day:"numeric",month:"short"})};
export const DOW=["D","L","M","M","J","V","S"];
export const REP={daily:"Chaque jour",weekdays:"Jours ouvrés",weekly:"Chaque semaine",biweekly:"Toutes les 2 semaines",monthly:"Chaque mois",yearly:"Chaque année"};
export const mondayOf=s=>addD(s,-((pd(s).getDay()+6)%7));
export const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?"à l'instant":m<60?"il y a "+m+" min":m<1440?"il y a "+Math.round(m/60)+" h":"il y a "+Math.round(m/1440)+" j"};
export const WD=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];

/* Types d'événement : rendez-vous, anniversaire, sortie. Un événement sans type est une sortie. */
export const ETY={rdv:"Rendez-vous",anniv:"Anniversaire",sortie:"Sortie"};
export const etype=e=>(e&&ETY[e.etype]?e.etype:"sortie");
export const ETI={rdv:"rdv",anniv:"gift",sortie:"pin"};
