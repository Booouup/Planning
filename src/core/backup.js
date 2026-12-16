/* Contenu de la sauvegarde JSON. */
import { S } from "./state.js";

export function exportJson(){const o={app:"Planning",v:1,at:new Date().toISOString(),members:S.members.map(m=>({id:m.id,name:m.name,color:m.color})),data:{}};["lists","themes","tasks","events","habits","checks"].forEach(c=>{o.data[c]=S[c].map(x=>Object.assign({},x))});return JSON.stringify(o)}
