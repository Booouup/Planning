/* Applique le thème clair/sombre choisi avant le premier affichage, pour éviter un flash. */
try{var th=localStorage.getItem("foyer:theme");if(th&&th!=="auto")document.documentElement.dataset.theme=th}catch(e){}
