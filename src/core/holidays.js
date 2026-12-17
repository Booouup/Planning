/* Jours fériés : calculés d'après la date de Pâques, sans connexion. Régions : France métropolitaine, La Réunion (ajoute le 20 décembre). */
import { pref } from "./state.js";
import { addD, ymd } from "./utils.js";

const cache={};
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return y+"-"+String(mo).padStart(2,"0")+"-"+String(da).padStart(2,"0")}
function table(y,region){
 const k=y+region;if(cache[k])return cache[k];
 const p=easter(y),f=(m,d)=>y+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0"),t={};
 t[f(1,1)]="Jour de l'an";t[addD(p,1)]="Lundi de Pâques";t[f(5,1)]="Fête du travail";t[f(5,8)]="Victoire 1945";t[addD(p,39)]="Ascension";t[addD(p,50)]="Lundi de Pentecôte";t[f(7,14)]="Fête nationale";t[f(8,15)]="Assomption";t[f(11,1)]="Toussaint";t[f(11,11)]="Armistice 1918";t[f(12,25)]="Noël";
 if(region==="re")t[f(12,20)]="Abolition de l'esclavage";
 return cache[k]=t}
/* Nom du jour férié de cette date (AAAA-MM-JJ), ou "" */
export function holiday(d){const r=pref("holidays")||"fr";if(r==="none"||!d)return"";return table(+d.slice(0,4),r)[d]||""}
