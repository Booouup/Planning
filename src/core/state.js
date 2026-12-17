/* État de l'application et définition des réglages. */
import { TODAY, ymd } from "./utils.js";

export const S={uid:"local",trash:[],calMode:"month",wk:"",members:[],tasks:[],lists:[],themes:[],theme:null,moreOpen:null,events:[],habits:[],checks:[],prefs:{},view:"today",scope:"all",qv:"shared",sh:{},pv:{},cal:ymd(new Date()).slice(0,8)+"01",sel:TODAY(),f:{list:"all",who:"all",done:false},fresh:{},welcomed:false};
/* Réglages : ajouter une ligne ici suffit pour qu'elle apparaisse dans l'écran Réglages.
   type "toggle" (vrai/faux) ou "select" (options:[[valeur,libellé],...]). */
export const SETTINGS=[
 {group:"Affichage",items:[
  {key:"dayView",type:"select",def:"popup",label:"Détail d'un jour du mois sur téléphone",desc:"Dans le mois : la liste du jour s'affiche en fenêtre quand on appuie sur le jour, ou en bas de l'écran (la semaine l'affiche toujours en bas).",options:[["popup","En fenêtre"],["below","En bas"]]},
  {key:"colorCode",type:"select",def:"type",label:"Code couleurs des bulles",desc:"Colore les bulles selon leur type (tâche, note, liste, événement), leur priorité (matrice) ou leur thème. Se change aussi avec le bouton palette.",options:[["type","Types d'éléments"],["prio","Priorités"],["theme","Thèmes"]]},
  {key:"holidays",type:"select",def:"fr",label:"Jours fériés",desc:"Les jours fériés s'affichent dans le calendrier et dans Aujourd'hui.",options:[["fr","France"],["re","La Réunion"],["none","Aucun"]]},
  {key:"annivDays",type:"select",def:"30",label:"Anniversaires dans « Plus tard »",desc:"Dans Le récap, la carte « Plus tard » n'affiche que le prochain anniversaire de chacun, s'il tombe dans cette durée. Tous les anniversaires restent dans l'onglet Anniversaires et dans le calendrier.",options:[["14","14 jours"],["30","30 jours"],["60","60 jours"]]},
  {key:"colorInt",type:"select",def:"d",label:"Intensité des couleurs",desc:"Rend les couleurs des bulles plus ou moins marquées (douce = pastel très léger, forte = couleur bien visible) ; les textes et petits éléments des bulles deviennent plus foncés quand le fond est plus marqué.",options:[["d","Douce"],["m","Moyenne"],["f","Forte"]]},
  {key:"size",type:"select",def:"m",label:"Taille d'affichage",desc:"Agrandit ou réduit tout le contenu de l'application.",options:[["s","Petit"],["m","Moyen"],["l","Grand"]]},
  {key:"showDone",type:"toggle",def:false,label:"Afficher les tâches terminées",desc:"Garde les tâches complétées visibles, barrées, dans les tâches, l'agenda du jour et le calendrier."},
  {key:"doneRange",type:"select",def:"7d",label:"Période des tâches terminées",desc:"N'affiche que les tâches terminées depuis cette durée.",when:()=>!!pref("showDone"),options:[["24h","Moins de 24 heures"],["7d","Moins d'une semaine"],["30d","Moins d'un mois"],["all","Toutes"]]}
 ]}
];
export const pref=k=>{if(S.prefs&&S.prefs[k]!==undefined)return S.prefs[k];for(const g of SETTINGS)for(const i of g.items)if(i.key===k)return i.def;return undefined};
export const doneOk=x=>{const r=pref("doneRange"),ms={"24h":864e5,"7d":6048e5,"30d":2592e6}[r];return !ms||(!!x.doneAt&&Date.now()-x.doneAt<=ms)};
