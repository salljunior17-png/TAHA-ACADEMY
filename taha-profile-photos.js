(function(){
 'use strict';
 const $=(sel,root=document)=>root.querySelector(sel);
 let modal=null,activeTarget=null,activeImage=null,zoom=1,offsetX=0,offsetY=0,drag=null,cropResolve=null,cropReject=null;
 const context=()=>window.tahaProfilePhotoContext?.()||null;
 const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function ensureModal(){
  if(modal)return modal;
  modal=document.createElement('div');modal.className='taha-photo-crop-modal';modal.hidden=true;modal.innerHTML='<div class="taha-photo-crop-dialog" role="dialog" aria-modal="true" aria-labelledby="tahaPhotoCropTitle"><div class="taha-photo-crop-head"><div><span class="eyebrow">PHOTO DE PROFIL</span><h3 id="tahaPhotoCropTitle">Ajuster votre photo</h3><p>Faites glisser la photo pour cadrer, puis ajustez le zoom.</p></div><button type="button" class="taha-photo-crop-close" aria-label="Fermer">×</button></div><div class="taha-photo-crop-stage"><canvas width="420" height="420" aria-label="Aperçu du cadrage carré"></canvas></div><label class="taha-photo-zoom">Zoom <input type="range" min="1" max="3" step=".01" value="1"></label><div class="taha-photo-crop-actions"><button type="button" class="secondary-btn" data-photo-cancel>Annuler</button><button type="button" class="primary-btn" data-photo-save>Enregistrer la photo</button></div><p class="taha-photo-crop-status" role="status" aria-live="polite"></p></div>';
  document.body.appendChild(modal);
  $('.taha-photo-crop-close',modal).addEventListener('click',closeModal);
  $('[data-photo-cancel]',modal).addEventListener('click',closeModal);
  $('.taha-photo-zoom',modal).querySelector('input').addEventListener('input',e=>{zoom=Number(e.target.value);draw()});
  const canvas=$('canvas',modal);
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,ox:offsetX,oy:offsetY};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!drag||!activeImage)return;const rect=canvas.getBoundingClientRect();offsetX=drag.ox+(e.clientX-drag.x)*420/rect.width;offsetY=drag.oy+(e.clientY-drag.y)*420/rect.height;draw()});
  canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);
  $('[data-photo-save]',modal).addEventListener('click',savePhoto);
  return modal;
 }
 function draw(){
  if(!activeImage||!modal)return;
  const canvas=$('canvas',modal),ctx=canvas.getContext('2d'),size=canvas.width;
  const base=Math.max(size/activeImage.width,size/activeImage.height)*zoom;
  const w=activeImage.width*base,h=activeImage.height*base;
  const maxX=Math.max(0,(w-size)/2),maxY=Math.max(0,(h-size)/2);
  offsetX=Math.max(-maxX,Math.min(maxX,offsetX));offsetY=Math.max(-maxY,Math.min(maxY,offsetY));
  ctx.clearRect(0,0,size,size);ctx.fillStyle='#e9eee8';ctx.fillRect(0,0,size,size);
  ctx.drawImage(activeImage,(size-w)/2+offsetX,(size-h)/2+offsetY,w,h);
 }
 function closeModal(){if(modal)modal.hidden=true;if(cropResolve){const resolveCrop=cropResolve;cropResolve=null;cropReject=null;resolveCrop(null)}activeTarget=null;activeImage=null;drag=null}
 function openCrop(file,target){
  if(!file||!file.type.startsWith('image/'))return;
  if(file.size>15*1024*1024){alert('Choisissez une image de 15 Mo maximum.');return}
  const m=ensureModal();activeTarget=target;zoom=1;offsetX=0;offsetY=0;
  const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{activeImage=img;draw();$('.taha-photo-zoom input',m).value='1';$('.taha-photo-crop-status',m).textContent='Déplacez la photo dans le carré pour choisir le cadrage.';m.hidden=false;URL.revokeObjectURL(url)};
  img.onerror=()=>{URL.revokeObjectURL(url);if(cropResolve){const rejectCrop=cropReject;cropResolve=null;rejectCrop?.(new Error('Impossible de lire cette image. Essayez un autre fichier.'))}alert('Impossible de lire cette image. Essayez un autre fichier.')};
  img.src=url;
 }
 async function savePhoto(){
  const ctx=context(),m=modal,button=$('[data-photo-save]',m),status=$('.taha-photo-crop-status',m);
  if(!activeImage||!activeTarget)return;
  if(activeTarget.kind==='create-student'&&cropResolve){button.disabled=true;status.textContent='Préparation du cadrage…';try{const blob=await new Promise(resolve=>$('canvas',m).toBlob(resolve,'image/jpeg',.92));if(!blob)throw new Error('Le recadrage n’a pas pu être préparé.');const resolveCrop=cropResolve;cropResolve=null;closeModal();resolveCrop(blob)}catch(err){status.textContent=err.message;button.disabled=false}return;}
  if(!ctx?.client||!ctx.user||!ctx.profile)return;
  button.disabled=true;status.textContent='Préparation de la photo…';
  try{
   const canvas=$('canvas',m),blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.9));
   if(!blob)throw new Error('Le recadrage n’a pas pu être préparé.');
   const isAdmin=['admin','director'].includes(ctx.profile.role);
   const editingStudent=isAdmin&&activeTarget.kind==='student';
   const studentId=String(editingStudent?activeTarget.studentId:(ctx.profile.student_id||''));
   if((editingStudent||!isAdmin)&&!studentId)throw new Error('La boîte élève correspondante est introuvable.');
   const path=isAdmin&&!editingStudent?'profiles/'+ctx.user.id+'/'+Date.now()+'.jpg':studentId+'/'+Date.now()+'.jpg';
   status.textContent='Enregistrement sécurisé…';
   const {error:uploadError}=await ctx.client.storage.from('student-photos').upload(path,blob,{contentType:'image/jpeg',upsert:false,cacheControl:'3600'});
   if(uploadError)throw uploadError;
   const rpc=editingStudent
    ?await ctx.client.rpc('update_taha_profile_photo',{p_student_id:studentId,p_photo_path:path})
    :await ctx.client.rpc('update_taha_profile_photo',{p_photo_path:path});
   if(rpc.error){await ctx.client.storage.from('student-photos').remove([path]).catch(()=>{});throw rpc.error}
   const {data:signed,error:signedError}=await ctx.client.storage.from('student-photos').createSignedUrl(path,3600);
   if(signedError)throw signedError;
   if(isAdmin&&!editingStudent){
    ctx.profile.photo_path=path;
    document.querySelectorAll('[data-taha-admin-profile-photo]').forEach(img=>{img.src=signed.signedUrl;img.hidden=false});
   }else{
    document.querySelectorAll('[data-student-photo="'+CSS.escape(studentId)+'"]').forEach(img=>{img.src=signed.signedUrl;img.hidden=false;const fallback=img.parentElement?.querySelector('.student-avatar-fallback');if(fallback)fallback.hidden=true});
    document.querySelectorAll('.folder-student-photo').forEach(el=>{if(el.closest('#studentFolder')){el.innerHTML='<img src="'+escapeHtml(signed.signedUrl)+'" alt="Photo de profil de l’élève">';}});
    const card=document.querySelector('[data-student-card="'+CSS.escape(studentId)+'"]');if(card){const img=card.querySelector('[data-student-photo]');if(img){img.src=signed.signedUrl;img.hidden=false;const fallback=img.parentElement?.querySelector('.student-avatar-fallback');if(fallback)fallback.hidden=true;}}
   }
   status.textContent='Photo de profil enregistrée.';
   setTimeout(closeModal,450);
  }catch(error){status.textContent='Enregistrement impossible : '+(error?.message||'erreur inconnue');}
  finally{button.disabled=false}
 }
 function addPicker(target){
  const input=document.createElement('input');input.type='file';input.accept='image/*';input.hidden=true;
  input.addEventListener('change',()=>{const file=input.files?.[0];if(file)openCrop(file,target);input.remove()});
  document.body.appendChild(input);input.click();
 }
 function makeClickable(el,target,label){
  if(!el||el.dataset.tahaPhotoBound)return;
  el.dataset.tahaPhotoBound='yes';el.classList.add('taha-photo-editable');el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-label',label);
  const activate=e=>{e.preventDefault();e.stopPropagation();addPicker(target)};
  el.addEventListener('click',activate);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){activate(e)}});
 }
 function refresh(){
  const ctx=context();if(!ctx?.profile)return;
  const isAdmin=['admin','director'].includes(ctx.profile.role),isStudent=['student','parent'].includes(ctx.profile.role);
  if(isAdmin){
   const top=$('.dashboard-top');
   if(top&&!$('[data-taha-admin-photo-control]',top)){
    const control=document.createElement('button');control.type='button';control.className='taha-admin-profile-control';control.dataset.tahaAdminPhotoControl='1';control.innerHTML='<img data-taha-admin-profile-photo alt="Votre photo de profil" hidden><span class="taha-admin-profile-fallback">م</span><span><b>Mon profil</b><small>Changer ma photo</small></span>';
    top.insertBefore(control,top.querySelector('#logoutBtn')||null);control.addEventListener('click',()=>addPicker({kind:'admin'}));
    if(ctx.profile.photo_path)ctx.client.storage.from('student-photos').createSignedUrl(ctx.profile.photo_path,3600).then(({data,error})=>{if(!error&&data?.signedUrl){const img=$('[data-taha-admin-profile-photo]',control);img.src=data.signedUrl;img.hidden=false;$('.taha-admin-profile-fallback',control).hidden=true}});
   }
   document.querySelectorAll('.student-card-photo').forEach(el=>{const card=el.closest('[data-student-card]');if(card)makeClickable(el,{kind:'student',studentId:card.dataset.studentCard},'Changer la photo de '+(card.querySelector('h4')?.textContent||'cet élève'))});
  }
  if(isStudent||isAdmin){
   const folderPhoto=$('#studentFolder .folder-student-photo');
   if(folderPhoto){
    const studentId=String(ctx.profile.student_id||window.tahaCurrentStudentId||'');
    if(isAdmin){const heading=$('#studentFolder .folder-header h3')?.textContent||'élève';const card=[...document.querySelectorAll('[data-student-card]')].find(c=>c.querySelector('h4')?.textContent===heading);makeClickable(folderPhoto,{kind:'student',studentId:card?.dataset.studentCard||studentId},'Changer la photo de '+heading)}
    else makeClickable(folderPhoto,{kind:'student',studentId},'Changer ma photo de profil');
   }
  }
 }
 const observer=new MutationObserver(()=>refresh());
 observer.observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener('DOMContentLoaded',refresh);
 window.tahaProfilePhotos={refresh,cropFile(file){return new Promise((resolve,reject)=>{if(!file||!file.type.startsWith('image/')){reject(new Error('Choisissez une image valide.'));return}cropResolve=resolve;cropReject=reject;openCrop(file,{kind:'create-student'});if(!activeImage){cropResolve=null;reject(new Error('Impossible d’ouvrir cette image.'))}})}};
 setTimeout(refresh,0);
})();