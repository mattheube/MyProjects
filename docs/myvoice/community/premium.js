export async function showPremium({root,shell,esc,session,rpc,api,toast}){
 root.innerHTML=shell('MyVoice Premium',`<p>Une formule. Trois durées.</p><div class="grid">${[['Mensuel','3,99 €','par mois'],['Annuel','29,99 €','par an'],['À vie','79,99 €','un seul paiement']].map(([label,price,period])=>`<article class="card"><span class="eyebrow">${label}</span><h2>${price}</h2><p>${period}</p></article>`).join('')}</div><p class="note">Les ventes réelles ne sont pas encore ouvertes. Aucun achat n’est proposé au public pour le moment.</p><article class="card"><h2>Votre formule</h2><p id="premium-state">${session?'Vérification de vos droits…':'Connectez-vous pour consulter votre formule.'}</p>${session?'':'<a class="button secondary" href="#account">Mon compte</a>'}</article><div id="billing-tests"></div><p><a href="../#premium">Comparer Gratuit et Premium →</a></p>`);
 const status=root.querySelector('#premium-state'),panel=root.querySelector('#billing-tests');if(!session)return;
 try{
  const [access,capabilities]=await Promise.all([rpc('myvoice_access'),rpc('account_capabilities')]);
  if(!status.isConnected)return;status.textContent=access?.plan==='Premium'?'Premium actif sur votre compte.':'Formule gratuite active.';
  if(!capabilities?.admin||capabilities?.suspended)return;
  panel.innerHTML=`<article class="card"><span class="eyebrow">ADMINISTRATION</span><h2>Essais Stripe</h2><p>Les paiements de test ne débitent pas d’argent et ne changent pas votre formule réelle.</p><p id="billing-state" role="status">Vous pouvez vérifier le paiement après votre retour de Stripe.</p><div class="actions">${[['status','Vérifier le test'],['month','Tester le mois'],['year','Tester l’année'],['lifetime','Tester à vie'],['portal','Gérer le test'],['cancel_checkout','Annuler le paiement en attente']].map(([action,label])=>`<button class="secondary" data-billing="${action}">${label}</button>`).join('')}</div></article>`;
  let busy=false;panel.onclick=async event=>{
   const action=event.target.closest('[data-billing]')?.dataset.billing;if(!action||busy)return;busy=true;
   const buttons=[...panel.querySelectorAll('button')],message=panel.querySelector('#billing-state');buttons.forEach(b=>b.disabled=true);message.textContent='Vérification auprès du serveur…';
   try{const checkout=['month','year','lifetime'].includes(action),result=await api('/functions/v1/myvoice-billing','POST',{action:checkout?'checkout':action,...(checkout?{plan:action}:{})});
    if(result?.testMode!==true)throw Error('Les ventes réelles sont fermées.');
    if(result.url){const url=new URL(result.url);if(url.protocol!=='https:'||url.port||url.username||url.password||!['checkout.stripe.com','billing.stripe.com'].includes(url.hostname))throw Error('Adresse de paiement refusée.');location.assign(url.href);}
    else message.textContent=result.previewPremium?'Paiement de test confirmé par le serveur.':action==='cancel_checkout'?'Paiement en attente annulé.':'Aucun paiement de test confirmé pour le moment.';
   }catch(error){message.textContent=error.message;}finally{busy=false;buttons.forEach(b=>b.disabled=false);}
  };
 }catch(error){if(status.isConnected)status.textContent=error.message;}
}
