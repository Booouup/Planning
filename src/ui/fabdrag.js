/* Téléphone : on maintient le bouton « + » puis on le glisse ; le filtre et le code couleurs le suivent en vague, avec un petit retard.
   La pile ne passe jamais sur la barre d'onglets du bas ni hors de l'écran. La position est gardée sur l'appareil. */
const KEY="planning:fabpos",HOLD=350,LEAD=".fab",FOL=[[".ffab",5,-54,.2],[".cfab",5,-108,.12]];
const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"null");return Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)?v:null}catch(e){return null}};
const save=p=>{try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){}};
const mobile=()=>innerWidth<=860;
const bar=()=>{const t=document.getElementById("tabbar");return t?t.getBoundingClientRect().top:innerHeight-70};
const lead=()=>document.querySelector(LEAD);
/* « Taille du texte » agrandit ou réduit la page (zoom) : les positions de l'écran sont converties avant d'être posées */
const Z=()=>parseFloat(getComputedStyle(document.documentElement).zoom)||1;
const ST={};const fols=()=>FOL.map(f=>{const o=ST[f[0]]||(ST[f[0]]={dx:f[1],dy:f[2],k:f[3]});o.el=document.querySelector(f[0]);return o}).filter(f=>f.el);
/* Le « + » peut aller jusqu'au bord de l'écran et jusqu'au début de la barre d'onglets ; près du haut, le filtre et les couleurs passent en dessous */
function clamp(x,y){const z=Z(),w=(lead().offsetWidth||54)*z,h=(lead().offsetHeight||54)*z;return[Math.max(0,Math.min(x,innerWidth-w)),Math.max(0,Math.min(y,bar()-h))]}
const below=y=>y<108*Z(),dyOf=(f,y)=>(below(y)?-f.dy+10:f.dy)*Z(),dxOf=f=>f.dx*Z();
const at=(b,x,y)=>{const z=Z();b.style.left=x/z+"px";b.style.top=y/z+"px";b.style.right="auto";b.style.bottom="auto"};
const free=()=>{[lead()].concat(fols().map(f=>f.el)).forEach(b=>{if(b)b.style.left=b.style.top=b.style.right=b.style.bottom=""})};
let cur=null,g=null,raf=0,dragEnd=0,tg=null;
function apply(p){const l=lead();if(!l)return;cur=clamp(p[0],p[1]);at(l,cur[0],cur[1]);fols().forEach(f=>{f.x=cur[0]+dxOf(f);f.y=cur[1]+dyOf(f,cur[1]);at(f.el,f.x,f.y)})}
function place(){if(!mobile()||!lead()){free();return}const s=load();if(!s)return free();if(g&&g.on)return;apply([s[0]*innerWidth,s[1]*innerHeight])}
/* Les boutons du haut rattrapent « + » l'un après l'autre : le filtre d'abord, puis le code couleurs, comme une vague */
let lt=0;
function loop(ts){raf=0;if(!tg)return;let moving=false;const dt=Math.min(100,lt?ts-lt:16.7);lt=ts;
 fols().forEach(f=>{const ty=tg[1]+dyOf(f,tg[1]);if(f.x==null){f.x=tg[0]+dxOf(f);f.y=ty}const ex=tg[0]+dxOf(f)-f.x,ey=ty-f.y;if(Math.abs(ex)>.4||Math.abs(ey)>.4){const kk=1-Math.pow(1-f.k,dt/16.7);f.x+=ex*kk;f.y+=ey*kk;moving=true}else{f.x=tg[0]+dxOf(f);f.y=ty}at(f.el,f.x,f.y)});
 if(moving||(g&&g.on))raf=requestAnimationFrame(loop);else{lt=0;const l=lead();if(l)save([tg[0]/innerWidth,tg[1]/innerHeight]);tg=null}}
const go=()=>{if(!raf)raf=requestAnimationFrame(loop)};
const noscroll=e=>{if(g&&g.on)e.preventDefault()};
document.addEventListener("pointerdown",e=>{if(!mobile()||e.button>0)return;const b=e.target.closest(LEAD);if(!b)return;
 try{b.setPointerCapture(e.pointerId)}catch(x){}
 const r=b.getBoundingClientRect();g={id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,on:false,tm:setTimeout(()=>{if(!g)return;g.on=true;b.classList.add("fabdrag");fols().forEach(f=>f.el.classList.add("fabdrag"));if(navigator.vibrate)navigator.vibrate(15);tg=[r.left,r.top];go()},HOLD)}});
document.addEventListener("pointermove",e=>{if(!g||e.pointerId!==g.id)return;
 if(!g.on){if(Math.hypot(e.clientX-g.x,e.clientY-g.y)>10){clearTimeout(g.tm);g=null}return}
 const p=clamp(e.clientX-g.dx,e.clientY-g.dy);tg=p;at(lead(),p[0],p[1]);cur=p;go()});
const end=()=>{if(!g)return;clearTimeout(g.tm);if(g.on){dragEnd=Date.now();lead().classList.remove("fabdrag");fols().forEach(f=>f.el.classList.remove("fabdrag"));g=null;go();return}g=null};
document.addEventListener("pointerup",end);document.addEventListener("pointercancel",end);
document.addEventListener("touchmove",noscroll,{passive:false});
document.addEventListener("click",e=>{if(Date.now()-dragEnd<400&&e.target.closest(LEAD+","+FOL.map(f=>f[0]).join(","))){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener("contextmenu",e=>{if(mobile()&&e.target.closest(LEAD))e.preventDefault()});
addEventListener("resize",place);
new MutationObserver(()=>{if(!(g&&g.on)&&!raf)place()}).observe(document.body,{subtree:true,attributes:true,attributeFilter:["hidden"]});
setTimeout(place,300);
