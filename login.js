/* TAHA ACADEMY — isolated, reliable sign-in handler */
(()=>{'use strict';
 const form=document.getElementById('loginForm');
 if(!form||form.dataset.tahaLoginBound==='1')return;
 form.dataset.tahaLoginBound='1';
 const field=document.getElementById('loginEmail');
 const passwordField=document.getElementById('loginPassword');
 const status=document.getElementById('authMessage');
 const button=form.querySelector('button[type="submit"]');
 const say=message=>{if(status){status.textContent=message;status.setAttribute('aria-live','polite')}};
 const SUPABASE_URL='https://wtxuzsycptlhzezfdulr.supabase.co';
 const SUPABASE_KEY='sb_publishable__H6smlWB3TYFqg1pAAxUMg_zUmTOYY0';
 let clientPromise;
 function getClient(){
  if(!clientPromise)clientPromise=(async()=>{
   if(window.tahaSupabaseReady)await Promise.race([window.tahaSupabaseReady,new Promise((_,reject)=>setTimeout(()=>reject(new Error('Le chargement sécurisé prend trop de temps. Rechargez la page puis réessayez.')),25000))]);
   if(!window.supabase?.createClient)throw new Error('Le service de connexion sécurisé ne se charge pas. Vérifiez Internet puis rechargez la page.');
   return window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  })();
  return clientPromise;
 }
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(button){button.disabled=true;button.textContent='Connexion…'}
  say('Vérification sécurisée de vos identifiants…');
  try{
   const identity=String(field?.value||'').trim();
   const password=String(passwordField?.value||'');
   if(!identity||!password)throw new Error('Saisissez votre adresse e-mail ou votre code élève, puis votre mot de passe.');
   const client=await getClient();
   let result;
   if(/^TAHA-[A-Z0-9]{8}$/i.test(identity)){
    const response=await client.functions.invoke('student-code-login',{body:{student_code:identity.toUpperCase(),password}});
    if(response.error)throw response.error;
    if(!response.data?.session?.access_token||!response.data?.session?.refresh_token)throw new Error(response.data?.error||'Code élève ou mot de passe incorrect.');
    result=await client.auth.setSession({access_token:response.data.session.access_token,refresh_token:response.data.session.refresh_token});
   }else{
    result=await client.auth.signInWithPassword({email:identity.toLowerCase(),password});
   }
   if(result.error)throw result.error;
   say('Connexion réussie. Ouverture de votre espace…');
   window.location.replace(window.location.pathname+window.location.search+'#espace-eleves');
   window.setTimeout(()=>window.location.reload(),350);
  }catch(error){
   console.error('TAHA login error:',error);
   say('Connexion impossible : '+(error?.message||'vérifiez vos identifiants et votre connexion Internet.'));
   if(button){button.disabled=false;button.textContent='Connexion'}
  }
 });
})();