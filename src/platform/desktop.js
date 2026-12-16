/* Application de bureau (Tauri) : lien avec src-tauri/src/lib.rs. Sans effet dans un navigateur. */
export const desktop=!!window.__TAURI__;
const call=(n,a)=>window.__TAURI__.core.invoke(n,a);
export const mac=/Mac/.test(navigator.platform);

/* auto : démarre avec l'ordinateur ; next : nouvelle version disponible */
export const Desk={auto:false,next:"",busy:false};
export const saveBackup=(name,content)=>call("save_backup",{name:name,content:content});
export const deskBadge=n=>call("set_badge",{count:n});
export async function setAuto(on){Desk.auto=await call("autostart",{on:on})}
export async function installUpdate(){Desk.busy=true;try{await call("update_install")}finally{Desk.busy=false}}

/* Les rappels à venir sont confiés à l'application, qui les affiche même fenêtre fermée */
let last="";
export function sendReminders(list){const j=JSON.stringify(list);if(j===last)return;last=j;call("schedule",{list:list}).catch(()=>{last=""})}

export function startDesktop(changed,found){
 call("autostart",{on:null}).then(v=>{Desk.auto=v;changed()}).catch(()=>{});
 const look=()=>call("update_check").then(v=>{if(!v||v===Desk.next)return;Desk.next=v;changed();found(v)}).catch(()=>{});
 look();setInterval(look,6*36e5)}
