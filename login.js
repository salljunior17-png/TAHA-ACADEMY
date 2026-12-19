/* TAHA ACADEMY — sign-in uses the same Supabase client as the dashboard */
(()=>{'use strict';
 const form=document.getElementById('loginForm');
 if(!form||form.dataset.tahaLoginBound==='1')return;
 form.dataset.tahaLoginBound='1';
 const field=document.getElementById('loginEmail');
 const passwordField=document.getElementById('loginPassword');
 const status=document.getElementById('authMessage');
 const button=form.querySelector('button[type="submit"]');
 const say=message=>{if(status){status.textContent=message;status.setAttribute('aria-live','polite')}};
 const IDENTITY_KEY='tahaLoginIdentity';
 try{const remembered=localStorage.getItem(IDENTITY_KEY);if(field&&!field.value&&remembered)field.value=remembered}catch(_){}
 async function getClient(){
  const readyPromise=window.tahaSupabaseReady||Promise.resolve(!!window.supabase?.createClient);
  const ready=await Promise.race([readyPromise,new Promise((_,reject)=>setTimeout(()=>reject(new Error('Le service sécurisé met trop de temps à répondre. Rechargez l’application puis réessayez.')),20000))]);
  if(!ready||!window.supabase?.createClient)throw new Error('Le service de connexion sécurisé ne se charge pas. Vérifiez Internet puis rechargez l’application.');
  if(window.tahaClientReady)await window.tahaClientReady;
  const client=window.tahaClient;
  if(!client)throw new Error('La connexion sécurisée n’est pas prête. Rechargez le site puis réessayez.');
  return client;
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
   try{localStorage.setItem(IDENTITY_KEY,identity)}catch(_){}
   say('Connexion réussie. Ouverture de votre tableau de bord…');
   if(typeof window.tahaLoadSession!=='function')throw new Error('Votre espace est en cours de préparation. Rechargez la page puis réessayez.');
   await window.tahaLoadSession();
   const dashboard=document.getElementById('dashboardPanel');
   if(dashboard&&!dashboard.hidden){
    if(passwordField)passwordField.value='';
    say('Vous êtes connecté. Bienvenue dans votre espace TAHA ACADEMY.');
    document.getElementById('dashboardPanel').scrollIntoView({behavior:'smooth',block:'start'});
   }else{
    if(button){button.disabled=false;button.textContent='Connexion'}
   }
  }catch(error){
   console.error('TAHA login error:',error);
   say('Connexion impossible : '+(error?.message||'vérifiez vos identifiants et votre connexion Internet.'));
   if(button){button.disabled=false;button.textContent='Connexion'}
  }
 });
})();