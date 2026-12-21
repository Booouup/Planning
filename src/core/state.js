/* État de l'application et définition des réglages. */
import { TODAY, ymd } from "./utils.js";

export const S={uid:"local",trash:[],calMode:"month",wk:"",members:[],tasks:[],lists:[],themes:[],theme:null,moreOpen:null,events:[],habits:[],checks:[],prefs:{},view:"today",scope:"all",qv:"shared",sh:{},pv:{},cal:ymd(new Date()).slice(0,8)+"01",sel:TODAY(),f:{list:"all",who:"all",done:false},fresh:{},welcomed:false};
/* Réglages : ajouter une ligne ici suffit pour qu'elle apparaisse dans l'écran Réglages.
   type "toggle" (vrai/faux) ou "select" (options:[[valeur,libellé],...]). */
export const SETTINGS=[
 {group:"Affichage",items:[
  {key:"dayView",type:"select",def:"popup",label:"Détail d'un jour du mois sur téléphone",desc:"Dans le mois : la liste du jour s'affiche en fenêtre quand on appuie sur le jour, ou en bas de l'écran (la semaine l'affiche toujours en bas).",options:[["popup","En fenêtre"],["below","En bas"]]},
  {key:"colorCode",type:"select",def:"type",label:"Code couleurs des bulles",desc:"Colore les bulles selon leur type (tâche, note, liste, événement), leur priorité (matrice) ou leur thème. Se change aussi avec le bouton palette.",options:[["type","Types d'éléments"],["prio","Priorités"],["theme","Thèmes"]]},
  {key:"holidays",type:"select",def:"re",label:"Jours fériés",desc:"Les jours fériés s'affichent dans le calendrier et dans Aujourd'hui.",options:[["fr","France"],["re","La Réunion"],["none","Aucun"]]},
  {key:"annivDays",type:"select",def:"30",label:"Anniversaires dans « Plus tard »",desc:"Dans Le récap, la carte « Plus tard » n'affiche que le prochain anniversaire de chacun, s'il tombe dans cette durée. Tous les anniversaires restent dans l'onglet Anniversaires et dans le calendrier.",options:[["14","14 jours"],["30","30 jours"],["60","60 jours"]]},
  {key:"thStyle",type:"select",def:"band",label:"Style des blocs",desc:"Valable pour tous les blocs (thèmes, priorités, tâches). En-tête plein de couleur : le titre est sur un bandeau de couleur. Bloc blanc avec liseré : sobre, fin trait de couleur en haut. Titre sur le fond : le plus discret. Tout en couleur : toute la carte de thème prend sa couleur.",options:[["band","En-tête plein de couleur"],["plain","Bloc blanc avec liseré"],["bare","Titre sur le fond de la page"],["full","Tout en couleur (thèmes)"]]},
  {key:"thCard",type:"select",def:"b",label:"Sous-thèmes dans les cartes de thèmes",desc:"Comment une carte de thème présente ses sous-thèmes. Tout afficher : les éléments des sous-thèmes sont visibles. Une ligne par sous-thème : seulement leur nom et le nombre d'éléments. Repliés : à déplier d'un clic. Les éléments du thème lui-même sont toujours affichés en premier.",options:[["b","Tout afficher"],["a","Une ligne par sous-thème"],["c","Sous-thèmes repliés"]]},
  {key:"undoSecs",type:"select",def:"3",label:"Durée du bouton Annuler",desc:"Après avoir terminé, supprimé ou déplacé un élément, le bouton « Annuler » reste affiché ce temps (5 secondes au maximum). Seule la dernière action peut être annulée.",options:[["1","1 seconde"],["2","2 secondes"],["3","3 secondes"],["4","4 secondes"],["5","5 secondes"]]},
  {key:"colorInt",type:"select",def:"f",label:"Intensité des couleurs",desc:"Rend les couleurs des bulles plus ou moins marquées (douce = pastel très léger, forte = couleur bien visible) ; les textes et petits éléments des bulles deviennent plus foncés quand le fond est plus marqué.",options:[["d","Douce"],["m","Moyenne"],["f","Forte"]]},
  {key:"size",type:"select",def:"s",label:"Taille d'affichage",desc:"Agrandit ou réduit tout le contenu de l'application.",options:[["s","Petit"],["m","Moyen"],["l","Grand"]]},
  {key:"longTitles",type:"select",def:"all",label:"Titres longs dans les bulles",desc:"Tout afficher : le titre passe sur plusieurs lignes si besoin (les personnes, le commentaire et l'éclair peuvent alors passer sous le titre). Raccourcir : un titre trop long est coupé par « … » pour rester sur une seule ligne, avec tout ce qui est à droite.",options:[["all","Tout afficher"],["cut","Raccourcir avec « … »"]]},
  {key:"showDone",type:"toggle",def:true,label:"Afficher les tâches terminées",desc:"Une tâche terminée reste dans sa carte, barrée, à la fin. Désactivé : elle disparaît dès qu'elle est terminée."},
  {key:"doneRange",type:"select",def:"24h",label:"Période des tâches terminées",desc:"Combien de temps une tâche terminée reste affichée. « Le jour même » : jusqu'à minuit, puis elle disparaît (une tâche prévue mardi n'est plus affichée dès mercredi).",when:()=>!!pref("showDone"),options:[["24h","Le jour même"],["7d","Moins d'une semaine"],["30d","Moins d'un mois"],["all","Toutes"]]}
 ]}
];
export const pref=k=>{if(S.prefs&&S.prefs[k]!==undefined)return S.prefs[k];for(const g of SETTINGS)for(const i of g.items)if(i.key===k)return i.def;return undefined};
/* Période d'affichage d'une tâche terminée. « Le jour même » : elle reste tant qu'on est le jour de son échéance, ou le jour où elle a été terminée ; le lendemain elle n'est plus affichée. */
export const doneOk=x=>{const r=pref("doneRange");
 if(r==="24h"){const t=TODAY();return x.due===t||(!!x.doneAt&&ymd(new Date(x.doneAt))===t)}
 const ms={"7d":6048e5,"30d":2592e6}[r];return !ms||(!!x.doneAt&&Date.now()-x.doneAt<=ms)};

/* Style des cartes de thèmes ; l'adresse peut le forcer (?ths=band, plain ou full) pour comparer les styles dans plusieurs onglets */
export const thStyle=()=>{let q="";try{q=new URLSearchParams(location.search).get("ths")||""}catch(e){}const v=["band","plain","bare","full"].includes(q)?q:pref("thStyle");return v==="plain"||v==="bare"||v==="full"?v:"band"};
