import {activeSite} from './site.js';
const retry=document.querySelector('button'),status=document.querySelector('p');
async function open(){retry.hidden=true;status.textContent='Connexion à MyChat…';try{location.replace(await activeSite()+'/#/discover');}catch{status.textContent='MyChat est momentanément injoignable. Vérifie ta connexion puis réessaie.';retry.hidden=false;}}
retry.addEventListener('click',open);void open();
