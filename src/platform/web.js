/* Navigateur et application installée (PWA) : installation, notifications, badge, hors ligne. */
import { toast } from "../ui/toast.js";
import { desktop, deskBadge } from "./desktop.js";

let ask=null,changed=()=>{};
addEventListener("beforeinstallprompt",e=>{e.preventDefault();ask=e;changed()});
addEventListener("appinstalled",()=>{ask=null;changed();toast("Planning est installé sur cet appareil.")});

const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);

/* installed : déjà installée ; prompt : le navigateur propose ; guide : à faire à la main (iPhone) ; none : impossible ici */
export const installState=()=>desktop||standalone()?"installed":ask?"prompt":ios?"guide":"none";
export async function askInstall(){if(!ask)return;const e=ask;ask=null;try{await e.prompt()}finally{changed()}}

/* granted, prompt, denied, ou none si l'appareil ne connaît pas les notifications */
export const notifState=()=>desktop?"granted":!("Notification" in window)?"none":Notification.permission==="default"?"prompt":Notification.permission;
export const askNotif=async()=>(await Notification.requestPermission())==="granted";
export async function notify(body,tag){
 const o={body:body,tag:tag,icon:"icons/icon-192.png"},r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
 if(r&&r.active)await r.showNotification("Planning",o);else{const n=new Notification("Planning",o);n.onclick=()=>{window.focus();n.close()}}}
export async function setBadge(n){if(desktop)return deskBadge(n);if(!navigator.setAppBadge)return;if(n)await navigator.setAppBadge(n);else await navigator.clearAppBadge()}

/* La barre du système prend la couleur de fond de l'application, en clair comme en sombre */
function themeColor(){const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue("--bg").trim()}

async function startOffline(){
 if(desktop||!import.meta.env.PROD||!("serviceWorker" in navigator))return;
 const had=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had)toast("Planning a été mis à jour. La nouvelle version s'affichera à la prochaine ouverture.")});
 const r=await navigator.serviceWorker.register("./sw.js");
 setInterval(()=>{if(navigator.onLine)r.update().catch(()=>{})},36e5)}

export function startWeb(onChange){
 changed=onChange;changed();themeColor();
 new MutationObserver(themeColor).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
 matchMedia("(prefers-color-scheme: dark)").addEventListener("change",themeColor);
 // Demande au navigateur de ne pas effacer les données pour faire de la place
 if(standalone()&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
 startOffline().catch(()=>{})}
