export async function showPremium({root,shell,esc,session,rpc,api,toast}){
 const offers=[['Mensuel','3,99 €','par mois','month'],['Annuel','29,99 €','par an','year'],['À vie','79,99 €','un seul paiement','lifetime']];
 root.innerHTML=shell('MyVoice Premium',`<p>Une formule. Trois durées. Les mêmes avantages Premium.</p><div class="grid">${offers.map(([label,price,period,plan])=>`<article class="card"><span class="eyebrow">${label}</span><h2>${price}</h2><p>${period}</p>${session?`<button data-billing="${plan}" disabled>Vérification…</button>`:'<a class="button secondary" href="#account">Se connecter</a>'}</article>`).join('')}</div><article class="card" id="premium-current"><h2>Votre formule</h2><p id="premium-state" aria-live="polite">${session?'Vérification de vos droits…':'Connectez-vous pour consulter votre formule.'}</p><small>Votre formule est actualisée automatiquement après confirmation du paiement.</small><div class="actions" id="premium-management"></div><p id="billing-state" role="status"></p></article><p><a href="../#premium">Comparer Gratuit et Premium →</a></p>`);
 if(!session)return;
 const panel=root.querySelector('#premium-current'),status=root.querySelector('#premium-state'),message=root.querySelector('#billing-state'),management=root.querySelector('#premium-management');
 let busy=false,checking=false,lastCheck=0,stopped=false,timer;
 const events=new AbortController();const stop=()=>{stopped=true;clearTimeout(timer);events.abort();};
 async function refresh(){
  if(stopped||!panel.isConnected){stop();return;}if(checking||busy||document.hidden||Date.now()-lastCheck<3000)return;
  checking=true;lastCheck=Date.now();
  try{
   const billing=await api('/functions/v1/myvoice-payments','POST',{action:'status'});
   if(billing.testMode!==false)throw Error('Paiement indisponible.');
   const access=await rpc('myvoice_access');if(!panel.isConnected){stop();return;}
   const premium=['Premium','Ultimate'].includes(access?.plan);
   status.textContent=premium?'Premium actif sur votre compte.':'Formule gratuite active.';
   root.querySelectorAll('[data-billing="month"],[data-billing="year"],[data-billing="lifetime"]').forEach(button=>{button.disabled=premium||!billing.paymentsReady;button.textContent=premium?'Déjà inclus':billing.paymentsReady?'Choisir cette formule':'Bientôt disponible';});
   management.innerHTML=billing.hasCustomer?'<button class="secondary" data-billing="portal">Gérer mon abonnement</button>':'';
   if(premium)message.textContent='';
  }catch(error){if(panel.isConnected)message.textContent=error.message;}finally{checking=false;}
 }
 async function poll(){await refresh();if(!stopped)timer=setTimeout(poll,15000);}
 root.addEventListener('click',async event=>{
  if(!panel.isConnected){stop();return;}
  const action=event.target.closest('[data-billing]')?.dataset.billing;if(!action||busy)return;
  busy=true;root.querySelectorAll('[data-billing]').forEach(b=>b.disabled=true);message.textContent='Connexion sécurisée à Stripe…';
  try{
   const checkout=['month','year','lifetime'].includes(action),result=await api('/functions/v1/myvoice-payments','POST',{action:checkout?'checkout':action,...(checkout?{plan:action}:{})});
   if(result?.testMode!==false)throw Error('Paiement indisponible.');
   if(result.url){const url=new URL(result.url);if(url.protocol!=='https:'||url.port||url.username||url.password||!['checkout.stripe.com','billing.stripe.com'].includes(url.hostname))throw Error('Adresse de paiement refusée.');location.assign(url.href);}
  }catch(error){if(panel.isConnected)message.textContent=error.message;}finally{busy=false;lastCheck=0;void refresh();}
 },{signal:events.signal});
 window.addEventListener('focus',refresh,{signal:events.signal});document.addEventListener('visibilitychange',refresh,{signal:events.signal});
 await poll();
}
