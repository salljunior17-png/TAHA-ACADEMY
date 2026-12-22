(()=> {
'use strict';
const $=id=>document.getElementById(id);
const BUCKET='taha-student-documents';
let client=null,user=null,profile=null,students=[],selectedFile=null,finalBlob=null,mediaStream=null,recorder=null,chunks=[],renderFrame=0,audioContext=null,audioSource=null,videoAudioSource=null,audioDestination=null,videoCapture=null,overlayPhoto=null,overlayPhotoUrl=null;
let sourceKind='none',sourceObjectUrl=null,audioTrackUrl=null,cameraRecorder=null,cameraChunks=[],cameraRecordingBlob=null,torchEnabled=false,micAudioSource=null,audioGainNode=null,recordedAt=null,recordedDownloadUrl=null,editConfirmed=false,trimStopHandler=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const status=(message,bad=false)=>{const el=$('tahaStudioStatus');if(el){el.textContent=message;el.dataset.error=bad?'true':'false'}};
const isAdmin=()=>['admin','director'].includes(profile?.role);
function invalidateFinalEdit(){editConfirmed=false;finalBlob=null;['tahaStudioReviewPicture','tahaStudioReviewSound','tahaStudioReviewCuts'].forEach(id=>{const check=$(id);if(check)check.checked=false});const save=$('tahaStudioSave');if(save)save.disabled=true;const confirm=$('tahaStudioConfirmEdit');if(confirm)confirm.disabled=true;setVisible('tahaStudioConfirmEdit',false);const out=$('tahaStudioFinalPreview');if(out){out.pause();out.removeAttribute('src');out.load()}setVisible('tahaStudioFinalPreviewWrap',false)}
const setVisible=(id,on)=>{const aliases={tahaStudioPreviewVideo:'tahaStudioSourceVideo',tahaStudioPreviewAudio:'tahaStudioSourceAudio'};const el=$(aliases[id]||id);if(el)el.hidden=!on};
function stopRender(){if(renderFrame)cancelAnimationFrame(renderFrame);renderFrame=0}
function drawFrame(){
 const canvas=$('tahaStudioCanvas'),ctx=canvas?.getContext('2d');if(!ctx)return;
 const video=$('tahaStudioSourceVideo'),title=$('tahaStudioOverlayTitle')?.value.trim()||'',subtitle=$('tahaStudioOverlaySubtitle')?.value.trim()||'';
 const w=canvas.width,h=canvas.height,photoW=overlayPhoto?Math.round(w*.36):0,mainW=w-photoW;
 const brightness=Number($('tahaStudioBrightness')?.value||100),contrast=Number($('tahaStudioContrast')?.value||100),saturation=Number($('tahaStudioSaturation')?.value||100);
 ctx.filter=`brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
 ctx.fillStyle='#0a3028';ctx.fillRect(0,0,w,h);
 if(video&&video.readyState>=2&&video.videoWidth){
  if(($('tahaStudioAspect')?.value||'landscape')==='original')drawFit(ctx,video,0,0,mainW,h);else drawCover(ctx,video,0,0,mainW,h);
 }else{
  const grad=ctx.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#0b3f33');grad.addColorStop(1,'#143e34');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='rgba(221,195,132,.28)';ctx.beginPath();ctx.arc(w*.82,h*.2,180,0,Math.PI*2);ctx.fill();
  ctx.textAlign='center';ctx.fillStyle='#e4cf9b';ctx.font='bold 64px serif';ctx.fillText('۞',w/2,h*.36);
  ctx.fillStyle='#fff9e9';ctx.font='bold 38px sans-serif';ctx.fillText('TAHA ACADEMY',w/2,h*.49);
  ctx.fillStyle='#e4cf9b';ctx.font='28px serif';ctx.fillText('دروس ومحاضرات علمية',mainW/2,h*.58);
 }
 if(overlayPhoto){
  ctx.fillStyle='#f0d7a1';ctx.fillRect(mainW,0,photoW,h);
  ctx.save();ctx.beginPath();ctx.rect(mainW+5,5,photoW-10,h-10);ctx.clip();drawCover(ctx,overlayPhoto,mainW+8,8,photoW-16,h-16);ctx.restore();
 }
 ctx.filter='none';
 drawIslamicBranding(ctx,w,h,$('tahaStudioTheme')?.value||'emerald');
 if(title||subtitle){
  const bandH=subtitle?190:125,y=h-bandH;
  ctx.fillStyle='rgba(5,28,23,.78)';ctx.fillRect(0,y,w,bandH);
  ctx.textAlign='center';ctx.direction='rtl';ctx.fillStyle='#f3dca9';
  ctx.font='bold 44px "Noto Naskh Arabic",serif';
  wrapText(ctx,title,w/2,y+65,w-100,56);
  ctx.fillStyle='#fff';ctx.font='30px sans-serif';wrapText(ctx,subtitle,w/2,y+125,w-100,42);
 }
 ctx.textAlign='left';ctx.direction='ltr';ctx.fillStyle='rgba(255,255,255,.88)';ctx.font='bold 18px sans-serif';ctx.fillText('TAHA ACADEMY',32,42);
 renderFrame=requestAnimationFrame(drawFrame);
}
function drawIslamicBranding(ctx,w,h,theme){
 const palettes={emerald:{edge:'#d9b86e',dark:'#073d32',light:'#f5e7c4'},ivory:{edge:'#b58b43',dark:'#fff9e9',light:'#6b4b22'},night:{edge:'#e4c47c',dark:'#052d25',light:'#f4e4bd'}};
 const p=palettes[theme]||palettes.emerald;
 ctx.save();
 ctx.strokeStyle=p.edge;ctx.lineWidth=8;ctx.strokeRect(15,15,w-30,h-30);
 ctx.lineWidth=2;ctx.strokeRect(29,29,w-58,h-58);
 // Motifs géométriques discrets sur les côtés et dans les angles.
 for(let y=72;y<h-50;y+=92){
  for(const x of [48,w-48]){
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.strokeStyle=p.edge;ctx.globalAlpha=.78;ctx.lineWidth=3;ctx.strokeRect(-13,-13,26,26);ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(20,0);ctx.moveTo(0,-20);ctx.lineTo(0,20);ctx.stroke();ctx.restore();
  }
 }
 // Logo rond original TAHA ACADEMY, dessiné dans la vidéo (pas de fichier externe requis).
 const cx=w-112,cy=112,r=66;
 ctx.globalAlpha=1;ctx.fillStyle=p.dark;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle=p.edge;ctx.lineWidth=5;ctx.stroke();
 ctx.beginPath();ctx.arc(cx,cy,r-10,0,Math.PI*2);ctx.lineWidth=2;ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=p.light;
 ctx.font='bold 47px serif';ctx.fillText('ط',cx,cy-8);
 ctx.font='bold 12px sans-serif';ctx.fillText('TAHA ACADEMY',cx,cy+34);
 ctx.fillStyle=p.edge;ctx.font='19px serif';ctx.fillText('✦',cx,cy-43);
 ctx.restore();
}
function drawCover(ctx,img,x,y,w,h){const iw=img.videoWidth||img.naturalWidth||img.width,ih=img.videoHeight||img.naturalHeight||img.height;if(!iw||!ih)return;const scale=Math.max(w/iw,h/ih),dw=iw*scale,dh=ih*scale;ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}
function drawFit(ctx,img,x,y,w,h){const iw=img.videoWidth||img.naturalWidth||img.width,ih=img.videoHeight||img.naturalHeight||img.height;if(!iw||!ih)return;const scale=Math.min(w/iw,h/ih),dw=iw*scale,dh=ih*scale;ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}
function applyStudioAspect(){const canvas=$('tahaStudioCanvas');if(!canvas)return;const mode=$('tahaStudioAspect')?.value||'landscape';const sizes={original:[1280,720],landscape:[1280,720],square:[1080,1080],portrait:[720,1280]};const [w,h]=sizes[mode]||sizes.landscape;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;startRender()}}
function wrapText(ctx,text,x,y,maxWidth,lineHeight){
 const words=String(text).split(/\s+/);let line='',yy=y;
 for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){ctx.fillText(line,x,yy);line=word;yy+=lineHeight}else line=test}
 if(line)ctx.fillText(line,x,yy);
}
function startRender(){stopRender();drawFrame()}
function revokeSource(){if(sourceObjectUrl){URL.revokeObjectURL(sourceObjectUrl);sourceObjectUrl=null}if(audioTrackUrl){URL.revokeObjectURL(audioTrackUrl);audioTrackUrl=null}}
function loadOverlayPhoto(file){if(!file)return;invalidateFinalEdit();if(!file.type.startsWith('image/')){status('Choisissez une photo (JPG, PNG ou WebP).',true);return}if(overlayPhotoUrl)URL.revokeObjectURL(overlayPhotoUrl);overlayPhotoUrl=URL.createObjectURL(file);const img=new Image();img.onload=()=>{overlayPhoto=img;status('Photo ajoutée à côté de la vidéo. Elle apparaîtra dans le montage final.');startRender()};img.onerror=()=>status('Cette photo ne peut pas être ouverte.',true);img.src=overlayPhotoUrl;}
function resetAudioMix(){
 if(audioContext){try{audioContext.close()}catch{}}
 audioContext=null;audioSource=null;videoAudioSource=null;audioDestination=null;micAudioSource=null;audioGainNode=null;
}
async function getAudioTracks(){
 const tracks=[];
 const video=$('tahaStudioSourceVideo');
 const audio=$('tahaStudioSourceAudio');
 const micTracks=mediaStream?.getAudioTracks()||[];
 const videoHasAudio=sourceKind==='video'&&video?.src&&!video.muted;
 if(videoHasAudio&&videoAudioSource&&audioGainNode)audioGainNode.gain.value=Number($('tahaStudioVolume')?.value||100)/100;
 if(videoHasAudio||micTracks.length||audio?.src){
  try{
   if(!audioContext){
    audioContext=new (window.AudioContext||window.webkitAudioContext)();
    audioDestination=audioContext.createMediaStreamDestination();
    audioGainNode=audioContext.createGain();
    audioGainNode.gain.value=Number($('tahaStudioVolume')?.value||100)/100;
    audioGainNode.connect(audioDestination);
    audioGainNode.connect(audioContext.destination);
   }
   if(audioContext.state==='suspended')await audioContext.resume();
   // Sur iPhone/Safari, HTMLMediaElement.captureStream() est souvent absent.
   // Le routage WebAudio conserve alors la piste son de la vidéo dans le rendu final.
   if(videoHasAudio&&!videoAudioSource){
    videoAudioSource=audioContext.createMediaElementSource(video);
    videoAudioSource.connect(audioGainNode);
   }
   if(micTracks.length&&!micAudioSource){
    micAudioSource=audioContext.createMediaStreamSource(new MediaStream(micTracks));
    micAudioSource.connect(audioGainNode);
   }
   if(audio?.src&&!audioSource){
    audioSource=audioContext.createMediaElementSource(audio);
    audioSource.connect(audioGainNode);
   }
   tracks.push(...audioDestination.stream.getAudioTracks());
  }catch(e){console.warn('Mixage audio vidéo indisponible',e);status('Attention : le navigateur n’a pas autorisé le mixage audio. Vérifiez la lecture et le son avant de confirmer.',true)}
 }
 // Compatibilité pour les navigateurs qui exposent captureStream mais pas WebAudio.
 if(!tracks.length&&video?.captureStream){
  try{tracks.push(...video.captureStream().getAudioTracks())}catch(e){console.warn('Capture audio de la vidéo indisponible',e)}
 }
 return [...new Map(tracks.map(t=>[t.id,t])).values()];
}
async function startCamera(){
 try{
  const audio=$('tahaStudioSourceAudio');audio.pause();audio.removeAttribute('src');audio.load();if(audioTrackUrl){URL.revokeObjectURL(audioTrackUrl);audioTrackUrl=null}resetAudioMix();
  if(!navigator.mediaDevices?.getUserMedia)throw new Error('Caméra non disponible sur ce navigateur.');
  stopCamera();
  mediaStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:$('tahaStudioFacing').value},width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}},audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  torchEnabled=false;setVisible('tahaStudioTorch',true);const torch=$('tahaStudioTorch');if(torch)torch.textContent='⚡ Activer le flash';
  const video=$('tahaStudioSourceVideo');video.srcObject=mediaStream;video.muted=true;await video.play();
  sourceKind='camera';setVisible('tahaStudioPreviewVideo',true);setVisible('tahaStudioPreviewAudio',false);
  status('Caméra activée. Vérifiez le cadrage, la lumière et le son, puis démarrez l’enregistrement.');
  const rec=$('tahaStudioRecordStart');if(rec){rec.disabled=false;rec.textContent='🔴 Démarrer l’enregistrement';}
  const stop=$('tahaStudioStopCamera');if(stop)stop.hidden=true;
  startRender();
 }catch(e){status('Caméra impossible : '+(e.message||e),true)}
}
async function toggleTorch(){
 const track=mediaStream?.getVideoTracks?.()[0];
 if(!track){status('Ouvrez d’abord la caméra arrière pour utiliser le flash.',true);return}
 const caps=track.getCapabilities?.();
 if(!caps||!('torch' in caps)){status('Le flash continu n’est pas disponible avec cette caméra ou ce navigateur. Essayez la caméra arrière sur le téléphone.',true);return}
 try{
  torchEnabled=!torchEnabled;
  await track.applyConstraints({advanced:[{torch:torchEnabled}]});
  const btn=$('tahaStudioTorch');if(btn)btn.textContent=torchEnabled?'⚡ Éteindre le flash':'⚡ Activer le flash';
  status(torchEnabled?'Flash activé.':'Flash éteint.');
 }catch(e){torchEnabled=false;status('Impossible d’activer le flash : '+(e.message||e),true)}
}
async function beginCameraRecording(){
 if(!mediaStream){status('Ouvrez d’abord la caméra avant de commencer.',true);return}
 if(!window.MediaRecorder){status('Cet appareil ne prend pas en charge l’enregistrement vidéo dans le navigateur.',true);return}
 try{
  cameraChunks=[];cameraRecordingBlob=null;
  const mime=chooseMime();cameraRecorder=new MediaRecorder(mediaStream,mime?{mimeType:mime,videoBitsPerSecond:5000000}:undefined);
  cameraRecorder.ondataavailable=e=>{if(e.data?.size)cameraChunks.push(e.data)};
  cameraRecorder.onerror=e=>status('Erreur caméra : '+(e.error?.message||'enregistrement impossible'),true);
  cameraRecorder.onstop=async()=>{
   cameraRecordingBlob=new Blob(cameraChunks,{type:cameraRecorder.mimeType||'video/webm'});
   recordedAt=new Date();
   const file=new File([cameraRecordingBlob],'taha-academy-'+recordedAt.toISOString().replace(/[:.]/g,'-')+'.'+(cameraRecordingBlob.type.includes('mp4')?'mp4':'webm'),{type:cameraRecordingBlob.type});
   if(recordedDownloadUrl)URL.revokeObjectURL(recordedDownloadUrl);recordedDownloadUrl=URL.createObjectURL(file);
   const stamp=recordedAt.toLocaleString('fr-FR',{dateStyle:'full',timeStyle:'short'});
   const stampEl=$('tahaStudioRecordedAt');if(stampEl)stampEl.textContent='Enregistrée le '+stamp;
   const download=$('tahaStudioDownload');if(download){download.hidden=false;download.textContent='⬇ Télécharger la prise originale';}
   if(!$('tahaStudioMediaTitle').value.trim())$('tahaStudioMediaTitle').value='Vidéo TAHA · '+recordedAt.toLocaleDateString('fr-FR');
   selectedFile=file;finalBlob=null;
   const url=URL.createObjectURL(file);
   const video=$('tahaStudioSourceVideo');video.pause();video.srcObject=null;video.src=url;video.load();
   stopCamera();video.muted=false;video.controls=true;
   sourceObjectUrl=url;sourceKind='video';
   await new Promise(resolve=>{if(video.readyState>=1){resolve();return}const done=()=>{video.removeEventListener('loadedmetadata',done);resolve()};video.addEventListener('loadedmetadata',done,{once:true});setTimeout(resolve,2500)});
   if(video.readyState>=1){try{video.currentTime=0}catch{}}
   await video.play().catch(()=>{status('La prise est prête dans l’éditeur. Appuyez sur Lecture dans l’aperçu si la vidéo ne démarre pas automatiquement.')});
   setVisible('tahaStudioPreviewVideo',true);setVisible('tahaStudioPreviewAudio',false);
   $('tahaStudioFileName').textContent='Prise caméra terminée · '+(file.size/1048576).toFixed(1)+' Mo';
   setVisible('tahaStudioRecordPause',false);setVisible('tahaStudioRecordResume',false);
   const start=$('tahaStudioRecordStart');if(start){start.disabled=false;start.textContent='🔴 Refaire une prise';}
   const stop=$('tahaStudioStopCamera');if(stop)stop.hidden=true;
   const facing=$('tahaStudioFacing');if(facing)facing.disabled=false;
   // Enregistrer immédiatement la prise originale dans la bibliothèque TAHA.
   // L'édition reste possible ensuite; l'original n'est jamais écrasé.
   finalBlob=cameraRecordingBlob;editConfirmed=true;
   const save=$('tahaStudioSave');if(save){save.disabled=false;save.textContent='Enregistrer la version montée dans Mes vidéos';}
   setVisible('tahaStudioConfirmEdit',false);
   status('Prise terminée. Enregistrement automatique de la vidéo originale dans Mes vidéos…');
   startRender();
   try{await uploadCurrent();status('Vidéo enregistrée dans Mes vidéos. Vous pouvez maintenant la rogner, effacer un passage, la remplacer ou régler son image et son son.');}
   catch(error){status('La prise est prête, mais son enregistrement automatique a échoué : '+(error?.message||error)+'. Utilisez le bouton Enregistrer dans Mes vidéos.',true);}
   $('tahaStudioDecorationPanel')?.scrollIntoView({behavior:'smooth',block:'start'});
  };
  cameraRecorder.start(1000);
  setVisible('tahaStudioRecordPause',true);setVisible('tahaStudioRecordResume',false);
  const start=$('tahaStudioRecordStart');if(start){start.disabled=true;start.textContent='● Enregistrement en cours…';}
  const stop=$('tahaStudioStopCamera');if(stop)stop.hidden=false;
  const facing=$('tahaStudioFacing');if(facing)facing.disabled=true;
  status('Enregistrement démarré. Appuyez sur « Terminer la prise » pour arrêter et passer au montage.');
 }catch(e){status('Démarrage de l’enregistrement impossible : '+(e.message||e),true)}
}
function pauseCameraRecording(){
 if(cameraRecorder?.state==='recording'){cameraRecorder.pause();setVisible('tahaStudioRecordPause',false);setVisible('tahaStudioRecordResume',true);status('Enregistrement en pause.')}
}
function resumeCameraRecording(){
 if(cameraRecorder?.state==='paused'){cameraRecorder.resume();setVisible('tahaStudioRecordPause',true);setVisible('tahaStudioRecordResume',false);status('Enregistrement repris.')}
}
function stopCamera(){ 
 if(mediaStream){mediaStream.getTracks().forEach(t=>t.stop());mediaStream=null}
 const v=$('tahaStudioSourceVideo');if(v?.srcObject)v.srcObject=null;
}
async function loadFile(file){
 if(!file)return;invalidateFinalEdit();
 const isVideo=file.type.startsWith('video/'),isAudio=file.type.startsWith('audio/');
 if(!isVideo&&!isAudio){status('Choisissez un fichier vidéo ou audio.',true);return}
 stopCamera();revokeSource();resetAudioMix();selectedFile=file;finalBlob=null;
 sourceObjectUrl=URL.createObjectURL(file);
 const video=$('tahaStudioSourceVideo'),audio=$('tahaStudioSourceAudio');
 video.pause();video.srcObject=null;audio.pause();audio.removeAttribute('src');audio.load();
 if(isVideo){
  video.src=sourceObjectUrl;video.muted=false;video.controls=true;await video.play().catch(()=>{});
  sourceKind='video';setVisible('tahaStudioPreviewVideo',true);setVisible('tahaStudioPreviewAudio',false);
 }else{
  video.removeAttribute('src');video.load();audio.src=sourceObjectUrl;audio.controls=true;
  sourceKind='audio';setVisible('tahaStudioPreviewVideo',false);setVisible('tahaStudioPreviewAudio',true);
 }
 $('tahaStudioFileName').textContent=file.name+' · '+(file.size/1048576).toFixed(1)+' Mo';
 $('tahaStudioMediaTitle').value=file.name.replace(/\.[^.]+$/,'').slice(0,180);
 status('Fichier prêt. Ajoutez vos titres et préparez le montage.');
 startRender();
}
async function loadAudioTrack(file){
 if(!file||!file.type.startsWith('audio/')){status('Choisissez un fichier audio.',true);return}
 const audio=$('tahaStudioSourceAudio');audio.pause();if(audioTrackUrl)URL.revokeObjectURL(audioTrackUrl);resetAudioMix();audioTrackUrl=URL.createObjectURL(file);audio.src=audioTrackUrl;if(sourceKind==='none')sourceKind='audio';audio.controls=true;setVisible('tahaStudioPreviewAudio',true);$('tahaStudioFileName').textContent='Piste audio ajoutée : '+file.name+' · '+(file.size/1048576).toFixed(1)+' Mo';status('Piste audio prête. Elle sera mixée avec la vidéo lors de la création du montage.');startRender();
}
function chooseMime(){
 return ['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>window.MediaRecorder?.isTypeSupported?.(t))||'';
}
async function makeFinalVideo(){
 const video=$('tahaStudioSourceVideo'),canvas=$('tahaStudioCanvas');
 if(sourceKind==='video'){
  const start=Math.max(0,Number($('tahaStudioTrimStart')?.value||0));
  const endInput=Number($('tahaStudioTrimEnd')?.value||0);
  const end=endInput>0?Math.min(endInput,Number.isFinite(video.duration)?video.duration:endInput):(Number.isFinite(video.duration)?video.duration:0);
  let cutStart=Number($('tahaStudioCutStart')?.value||0),cutEnd=Number($('tahaStudioCutEnd')?.value||0);
  if(end>0&&end-start<0.25){status('La fin doit être au moins 0,25 seconde après le début.',true);return}
  // Une coupe intermédiaire incomplète ou hors des limites ne doit jamais bloquer la création entière.
  if((cutStart>0||cutEnd>0)&&(!(cutEnd>cutStart)||cutStart<start||cutEnd>end)){
   cutStart=0;cutEnd=0;
   const cutA=$('tahaStudioCutStart'),cutB=$('tahaStudioCutEnd');
   if(cutA)cutA.value='0';if(cutB)cutB.value='0';
   status('Repères de coupe intermédiaire invalides : ils ont été réinitialisés. La vidéo complète sera créée sans supprimer ce passage.');
  }
 }
 editConfirmed=false;finalBlob=null;['tahaStudioReviewPicture','tahaStudioReviewSound','tahaStudioReviewCuts'].forEach(id=>{const check=$(id);if(check)check.checked=false});const confirmButton=$('tahaStudioConfirmEdit');if(confirmButton)confirmButton.disabled=true;const saveBefore=$('tahaStudioSave');if(saveBefore)saveBefore.disabled=true;setVisible('tahaStudioConfirmEdit',false);
 if(sourceKind==='none'){status('Enregistrez une vidéo ou importez un fichier avant le montage.',true);return}
 if(sourceKind==='audio'){status('Pour transformer cet audio en vidéo, lancez la lecture audio puis cliquez sur « Créer la vidéo finale ».');}
 if(sourceKind==='video'&&video.paused){try{await video.play()}catch{status('Appuyez sur Lecture dans l’aperçu vidéo puis réessayez.',true);return}}
 const mime=chooseMime();if(!window.MediaRecorder||!canvas.captureStream){status('Le montage vidéo n’est pas pris en charge par ce navigateur. Utilisez Chrome récent ou un ordinateur.',true);return}
 try{
  const canvasStream=canvas.captureStream(30),audioTracks=await getAudioTracks();
  const mixed=new MediaStream([...canvasStream.getVideoTracks(),...audioTracks]);
  chunks=[];recorder=new MediaRecorder(mixed,mime?{mimeType:mime,videoBitsPerSecond:4500000}:undefined);
  recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
  recorder.onerror=e=>status('Erreur pendant le montage : '+(e.error?.message||'enregistrement impossible'),true);
  recorder.onstop=()=>{
   if(trimStopHandler){video.removeEventListener('timeupdate',trimStopHandler);trimStopHandler=null;}
   finalBlob=new Blob(chunks,{type:recorder.mimeType||'video/webm'});
   const url=URL.createObjectURL(finalBlob);const out=$('tahaStudioFinalPreview');out.src=url;out.load();setVisible('tahaStudioFinalPreviewWrap',true);const deviceDownload=$('tahaStudioDownload');if(deviceDownload){deviceDownload.hidden=false;deviceDownload.textContent='⬇ Télécharger la VIDÉO FINALE sur mon téléphone';}
   $('tahaStudioExportInfo').textContent='Vidéo finale prête · '+(finalBlob.size/1048576).toFixed(1)+' Mo. Vous pouvez maintenant l’enregistrer et l’envoyer.';
   status('Montage terminé. Regardez la vidéo finale, puis confirmez avant tout enregistrement ou partage.');
   setVisible('tahaStudioConfirmEdit',true);
   const save=$('tahaStudioSave');if(save)save.disabled=true;
   const next=$('tahaStudioNewVideo');if(next)next.hidden=false;
   mixed.getTracks().forEach(t=>t.stop());
  };
  recorder.start(1000);setVisible('tahaStudioStopExport',true);setVisible('tahaStudioMakeExport',false);
  if(sourceKind==='video'){
   const start=Math.max(0,Number($('tahaStudioTrimStart')?.value||0));
   const endInput=Number($('tahaStudioTrimEnd')?.value||0);
   const end=endInput>0?Math.min(endInput,Number.isFinite(video.duration)?video.duration:endInput):(Number.isFinite(video.duration)?video.duration:0);
   const cutStart=Number($('tahaStudioCutStart')?.value||0),cutEnd=Number($('tahaStudioCutEnd')?.value||0);
   let skippedCut=false,cutSeeking=false;
   trimStopHandler=()=>{
    if(end>0&&video.currentTime>=end&&recorder?.state!=='inactive'){
     if(recorder?.state==='paused')recorder.resume();
     if(recorder?.state==='recording')recorder.stop();
     return;
    }
    if(!skippedCut&&cutEnd>cutStart&&video.currentTime>=cutStart&&video.currentTime<cutEnd&&!cutSeeking){
     skippedCut=true;cutSeeking=true;
     // Suspendre l'encodage pendant le déplacement de la tête de lecture :
     // le segment retiré ne produit donc ni image figée ni silence ajouté.
     if(recorder?.state==='recording')recorder.pause();
     const resumeAfterSeek=()=>{
      video.removeEventListener('seeked',resumeAfterSeek);
      cutSeeking=false;
      if(recorder?.state==='paused')recorder.resume();
      if(end>0&&video.currentTime>=end&&recorder?.state==='recording')recorder.stop();
     };
     video.addEventListener('seeked',resumeAfterSeek,{once:true});
     video.currentTime=cutEnd;
    }
   };
   video.addEventListener('timeupdate',trimStopHandler);
   if(Math.abs(video.currentTime-start)>0.05)video.currentTime=start;
   if(video.paused)await video.play();
  }
  if(sourceKind==='audio'){
   const a=$('tahaStudioSourceAudio');if(a.paused)await a.play();
   a.onended=()=>{if(recorder?.state==='recording')recorder.stop()};
  }
  status('Montage en cours sans minuterie : la durée n’est pas limitée par TAHA STUDIO. Cliquez sur « Terminer le montage » quand vous le souhaitez. Gardez la page ouverte.');
 }catch(e){status('Montage impossible : '+(e.message||e),true)}
}
function stopExport(){if(recorder&&recorder.state!=='inactive')recorder.stop();setVisible('tahaStudioStopExport',false);setVisible('tahaStudioMakeExport',true)}
function stopCameraRecording(){if(cameraRecorder&&cameraRecorder.state!=='inactive'){cameraRecorder.stop();status('Arrêt de la prise… Préparation de l’éditeur vidéo.');return}if(recorder&&recorder.state!=='inactive'){stopExport();return}status('Aucun enregistrement caméra n’est en cours.',true)}
function prepareAnotherVideo(){
 if(cameraRecorder&&cameraRecorder.state!=='inactive')cameraRecorder.stop();
 if(recorder&&recorder.state!=='inactive')recorder.stop();
 stopCamera();stopRender();revokeSource();resetAudioMix();
 const video=$('tahaStudioSourceVideo'),audio=$('tahaStudioSourceAudio'),out=$('tahaStudioFinalPreview');
 [video,audio,out].forEach(el=>{if(!el)return;el.pause();el.removeAttribute('src');if(el.srcObject)el.srcObject=null;el.load()});
 selectedFile=null;finalBlob=null;editConfirmed=false;cameraRecordingBlob=null;cameraChunks=[];chunks=[];sourceKind='none';if(recordedDownloadUrl){URL.revokeObjectURL(recordedDownloadUrl);recordedDownloadUrl=null}const recordedLabel=$('tahaStudioRecordedAt');if(recordedLabel)recordedLabel.textContent='';const downloadButton=$('tahaStudioDownload');if(downloadButton)downloadButton.hidden=true;overlayPhoto=null;
 if(overlayPhotoUrl){URL.revokeObjectURL(overlayPhotoUrl);overlayPhotoUrl=null}
 ['tahaStudioFile','tahaStudioAudioTrackFile','tahaStudioPhotoFile'].forEach(id=>{const el=$(id);if(el)el.value=''});
 $('tahaStudioFileName').textContent='Aucun fichier sélectionné. Vous pouvez enregistrer directement avec votre caméra.';
 $('tahaStudioMediaTitle').value='';$('tahaStudioDescription').value='';$('tahaStudioOverlayTitle').value='';$('tahaStudioOverlaySubtitle').value='';
 ['tahaStudioBrightness','tahaStudioContrast','tahaStudioSaturation','tahaStudioVolume'].forEach(id=>{const el=$(id);if(el)el.value=100});
 setVisible('tahaStudioPreviewVideo',false);setVisible('tahaStudioPreviewAudio',false);setVisible('tahaStudioFinalPreviewWrap',false);setVisible('tahaStudioConfirmEdit',false);
 setVisible('tahaStudioRecordPause',false);setVisible('tahaStudioRecordResume',false);setVisible('tahaStudioStopExport',false);setVisible('tahaStudioStopCamera',false);setVisible('tahaStudioTorch',false);setVisible('tahaStudioNewVideo',false);
 const start=$('tahaStudioRecordStart');if(start){start.disabled=true;start.textContent='🔴 Démarrer l’enregistrement'}
 const make=$('tahaStudioMakeExport');if(make){make.disabled=false;make.textContent='Créer la vidéo décorée'}
 const save=$('tahaStudioSave');if(save)save.disabled=true;editConfirmed=false;
 const canvas=$('tahaStudioCanvas');if(canvas){const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height)}
 status('Prêt pour une nouvelle vidéo. Vos vidéos déjà enregistrées restent dans Mes vidéos.');
}

function downloadFinalToDevice(){
 const blob=finalBlob||cameraRecordingBlob;
 if(!blob){status('Créez d’abord la vidéo finale avant de la télécharger.',true);return}
 const title=($('tahaStudioMediaTitle')?.value||'taha-academy-video').trim().replace(/[^\w\- ]/g,'_')||'taha-academy-video';
 const ext=(blob.type||'').includes('mp4')?'mp4':'webm';
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=title+'.'+ext;a.style.display='none';
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
 status('Téléchargement de la VIDÉO FINALE lancé. Sur iPhone : ouvrez le fichier MP4, touchez Partager puis Enregistrer la vidéo pour l’ajouter à Photos. Sur Android : choisissez Télécharger ou Enregistrer dans Galerie/Fichiers.');
}
async function uploadCurrent(){
 if(!editConfirmed||!finalBlob){status('La vidéo doit être montée, visionnée puis confirmée avant son enregistrement ou sa publication.',true);return}
 const title=$('tahaStudioMediaTitle').value.trim(),userDescription=$('tahaStudioDescription').value.trim();
 const stamp=recordedAt?recordedAt.toLocaleString('fr-FR',{dateStyle:'full',timeStyle:'short'}):new Date().toLocaleString('fr-FR',{dateStyle:'full',timeStyle:'short'});
 const description=[userDescription,recordedAt?'Enregistrée le '+stamp:''].filter(Boolean).join('\n\n');
 if(!title){status('Donnez un titre à votre vidéo ou audio.',true);return}
 const file=finalBlob?new File([finalBlob],title.replace(/[^\w\- ]/g,'_')+'.webm',{type:finalBlob.type}):selectedFile;
 if(!file){status('Enregistrez ou importez d’abord un fichier.',true);return}
 if(sourceKind==='video'&&!finalBlob&&!selectedFile){status('La vidéo enregistrée est introuvable. Recommencez la prise.',true);return}
 const studentId=$('tahaStudioStudent').value||null;
 if(studentId&&!window.confirm('Confirmer la publication de cette vidéo dans la boîte pédagogique de l’élève sélectionné ?'))return;
 // Le même clic sauvegarde aussi le fichier final sur le téléphone, après validation de la destination.
 downloadFinalToDevice();
 const base=(studentId?studentId:'studio-library')+'/studio/'+user.id+'/'+crypto.randomUUID();
 status('Enregistrement sécurisé du média en cours…');
 let sourcePath=null;
 if(finalBlob&&selectedFile){
  sourcePath=base+'-original-'+selectedFile.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-80);
  const sourceUp=await client.storage.from(BUCKET).upload(sourcePath,selectedFile,{contentType:selectedFile.type||'application/octet-stream',upsert:false});
  if(sourceUp.error){status('Conservation de la vidéo originale impossible : '+sourceUp.error.message,true);return}
 }
 const path=base+'-final-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-80);
 const up=await client.storage.from(BUCKET).upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});
 if(up.error){status('Envoi impossible : '+up.error.message,true);return}
 const kind=file.type.startsWith('audio/')?'audio':'video';
 const {error}=await client.from('taha_studio_media').insert({
  title,description,media_type:kind,storage_path:path,mime_type:file.type||'application/octet-stream',
  file_size_bytes:file.size,duration_seconds:Math.round((kind==='video'?$('tahaStudioSourceVideo').duration:$('tahaStudioSourceAudio').duration)||0)||null,
  overlay_title:$('tahaStudioOverlayTitle').value.trim(),overlay_subtitle:$('tahaStudioOverlaySubtitle').value.trim(),
  source_storage_path:sourcePath,theme:$('tahaStudioTheme')?.value||'emerald',
  student_id:studentId,is_published:!!studentId,created_by:user.id
 });
 if(error){status('Fichier transféré, mais fiche non enregistrée : '+error.message,true);return}
 status('Vidéo finale enregistrée dans Mes vidéos du Studio'+(studentId?' et publiée dans la boîte de l’élève':' privée')+'. Le téléchargement sur votre téléphone a également été lancé.');
 await loadLibrary();if(studentId)await loadStudentLibrary();
 const next=$('tahaStudioNewVideo');if(next)next.hidden=false;
 const save=$('tahaStudioSave');if(save)save.disabled=true;
}
async function signedMedia(row){
 const {data,error}=await client.storage.from(BUCKET).createSignedUrl(row.storage_path,3600);
 if(error)throw error;return data.signedUrl;
}
async function loadLibrary(){
 const list=$('tahaStudioLibrary');if(!list||!isAdmin())return;
 const {data,error}=await client.from('taha_studio_media').select('id,title,description,media_type,storage_path,mime_type,file_size_bytes,created_at,student_id,is_published,subject,source_storage_path').order('created_at',{ascending:false}).limit(100);
 if(error){list.textContent='Bibliothèque inaccessible : '+error.message;return}
 const items=await Promise.all((data||[]).map(async row=>{
  let url='';try{url=await signedMedia(row)}catch{}
  const student=students.find(s=>s.id===row.student_id);
  const player=row.media_type==='video'?'<video controls playsinline preload="metadata" src="'+url+'"></video>':'<audio controls preload="metadata" src="'+url+'"></audio>';
  const recipients=students.map(s=>'<label class="taha-studio-share-student"><input type="checkbox" data-share-student="'+esc(s.id)+'"><span>'+esc(s.full_name||[s.first_name,s.last_name].filter(Boolean).join(' '))+'</span></label>').join('');
  return '<article class="taha-studio-media-card" data-studio-media-card="'+esc(row.id)+'"><div class="taha-studio-media-player">'+player+'</div><div class="taha-studio-media-copy"><b>'+esc(row.title)+'</b><p>'+esc(row.description||'')+'</p><small>'+new Date(row.created_at).toLocaleString('fr-FR')+' · '+(Number(row.file_size_bytes||0)/1048576).toFixed(1)+' Mo · '+(student?'Boîte de '+esc(student.full_name):'Bibliothèque privée')+' · '+esc(row.subject||'Non classé')+'</small><button type="button" class="primary-btn taha-studio-share-open" data-share-open="'+esc(row.id)+'">↗ Partager dans des boîtes élèves</button><button type="button" class="secondary-btn taha-studio-delete" data-delete-media="'+esc(row.id)+'">🗑 Supprimer</button><div class="taha-studio-share-panel" data-share-panel="'+esc(row.id)+'" hidden><b>Choisir les boîtes pédagogiques</b><p>Sélectionne un ou plusieurs élèves, puis la matière de destination.</p><div class="taha-studio-share-students">'+recipients+'</div><label class="taha-studio-share-subject">Matière de destination<select data-share-subject="'+esc(row.id)+'"><option value="Coran">Coran</option><option value="Fiqh / Akhdari">Fiqh / Akhdari</option><option value="Laayanté biir">Laayanté biir (spiritualité)</option></select></label><div class="taha-studio-share-actions"><button type="button" class="primary-btn" data-share-submit="'+esc(row.id)+'">Partager la vidéo</button><button type="button" class="secondary-btn" data-share-cancel="'+esc(row.id)+'">Annuler</button></div><p class="taha-studio-share-status" data-share-status="'+esc(row.id)+'" role="status"></p></div></div></article>';
 }));
 list.innerHTML=items.join('')||'<p>Aucune vidéo ni aucun audio enregistré pour le moment.</p>';
 list.querySelectorAll('[data-share-open]').forEach(btn=>btn.addEventListener('click',()=>{const panel=list.querySelector('[data-share-panel="'+btn.dataset.shareOpen+'"]');if(panel)panel.hidden=!panel.hidden;}));
 list.querySelectorAll('[data-share-cancel]').forEach(btn=>btn.addEventListener('click',()=>{const panel=list.querySelector('[data-share-panel="'+btn.dataset.shareCancel+'"]');if(panel)panel.hidden=true;}));
 list.querySelectorAll('[data-delete-media]').forEach(btn=>btn.addEventListener('click',async()=>{const rowId=btn.dataset.deleteMedia;const row=(data||[]).find(item=>item.id===rowId);if(!row)return;if(!window.confirm('Supprimer définitivement cette vidéo de cette bibliothèque ? Les copies déjà envoyées dans les boîtes des élèves ne seront pas supprimées.'))return;btn.disabled=true;btn.textContent='Suppression…';try{const {error:rowError}=await client.from('taha_studio_media').delete().eq('id',rowId);if(rowError)throw rowError;const {error:fileError}=await client.storage.from(BUCKET).remove([row.storage_path]);btn.closest('[data-studio-media-card]')?.remove();if(fileError)status('La vidéo a été retirée de la bibliothèque, mais son fichier nécessite un nettoyage : '+fileError.message,true);else status('Vidéo supprimée de la bibliothèque. Les copies partagées aux élèves sont conservées.');if(!list.querySelector('[data-studio-media-card]'))list.innerHTML='<p>Aucune vidéo ni aucun audio enregistré pour le moment.</p>';}catch(error){btn.disabled=false;btn.textContent='🗑 Supprimer';status('Suppression impossible : '+(error.message||error)+'. Vérifiez les droits de suppression.',true)}}));
 list.querySelectorAll('[data-share-submit]').forEach(btn=>btn.addEventListener('click',async()=>{
  const row=(data||[]).find(x=>x.id===btn.dataset.shareSubmit);if(!row)return;
  const card=btn.closest('[data-studio-media-card]'),statusEl=card?.querySelector('[data-share-status]'),subject=card?.querySelector('[data-share-subject]')?.value||'Coran';
  const ids=Array.from(card?.querySelectorAll('[data-share-student]:checked')||[]).map(x=>x.dataset.shareStudent);
  if(!ids.length){if(statusEl)statusEl.textContent='Choisis au moins une boîte élève.';return}
  btn.disabled=true;if(statusEl)statusEl.textContent='Partage sécurisé en cours…';
  let sent=0,already=0,failed=[];
  for(const studentId of ids){
   const student=students.find(x=>x.id===studentId);
   try{
    const {data:existing,error:lookupError}=await client.from('taha_studio_media').select('id').eq('student_id',studentId).eq('source_storage_path',row.storage_path).eq('subject',subject).limit(1);
    if(lookupError)throw lookupError;
    if(existing?.length){already++;continue}
    const filename=(row.storage_path.split('/').pop()||'video').replace(/[^a-zA-Z0-9._-]/g,'_');
    const destination=studentId+'/studio-videos/'+row.id+'/'+subject.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'/'+filename;
    const {error:copyError}=await client.storage.from(BUCKET).copy(row.storage_path,destination);
    if(copyError)throw copyError;
    const {error:insertError}=await client.from('taha_studio_media').insert({
     title:row.title,description:row.description||'',media_type:row.media_type,storage_path:destination,
     mime_type:row.mime_type||'video/webm',file_size_bytes:row.file_size_bytes||0,duration_seconds:row.duration_seconds||null,
     overlay_title:row.overlay_title||'TAHA ACADEMY',overlay_subtitle:row.overlay_subtitle||'',
     source_storage_path:row.storage_path,theme:row.theme||'emerald',subject,student_id:studentId,is_published:true,created_by:user.id
    });
    if(insertError){await client.storage.from(BUCKET).remove([destination]);throw insertError}
    sent++;
   }catch(e){failed.push((student?.full_name||'Élève')+' : '+(e.message||'erreur'))}
  }
  if(statusEl)statusEl.textContent=sent+' partage(s) effectué(s) · '+already+' déjà présent(s).'+(failed.length?' Échecs : '+failed.join(' | '):'');
  btn.disabled=false;
  if(sent)await loadStudentLibrary();
 }));
}
async function loadStudentLibrary(){
 const target=$('tahaStudioStudentMedia');if(!target||!user)return;
 const {data,error}=await client.from('taha_studio_media').select('id,title,description,media_type,storage_path,mime_type,created_at,subject').eq('is_published',true).order('created_at',{ascending:false}).limit(100);
 if(error){target.textContent='Impossible de charger les vidéos : '+error.message;return}
 const items=await Promise.all((data||[]).map(async row=>{
  let url='';try{url=await signedMedia(row)}catch{}
  return {subject:row.subject||'Non classé',html:'<article class="taha-studio-student-card"><h4>'+esc(row.title)+'</h4>'+(row.description?'<p>'+esc(row.description)+'</p>':'')+(row.media_type==='video'?'<video controls playsinline preload="metadata" src="'+url+'"></video>':'<audio controls preload="metadata" src="'+url+'"></audio>')+'<small>TAHA ACADEMY · '+new Date(row.created_at).toLocaleDateString('fr-FR')+'</small></article>'};
 }));
 const groups={};items.forEach(item=>(groups[item.subject]??=[]).push(item.html));
 target.innerHTML=Object.entries(groups).map(([subject,cards])=>'<section class="taha-studio-subject-group"><h4>'+esc(subject)+'</h4><div class="taha-studio-subject-media">'+cards.join('')+'</div></section>').join('')||'<p>Votre professeur n’a pas encore partagé de vidéo ou d’audio.</p>';
}
async function loadStudents(){
 const {data,error}=await client.from('students').select('id,full_name,first_name,last_name').is('archived_at',null).order('full_name');
 if(error){status('Liste des élèves inaccessible : '+error.message,true);return}
 students=data||[];const select=$('tahaStudioStudent');
 select.innerHTML='<option value="">Ma bibliothèque privée (non envoyée)</option>'+students.map(s=>'<option value="'+s.id+'">'+esc(s.full_name||[s.first_name,s.last_name].filter(Boolean).join(' '))+'</option>').join('');
}
async function init(){
 if(!window.tahaClient){console.warn('TAHA STUDIO: client Supabase pas encore prêt');return;}
 client=window.tahaClient;
 const {data:{user:u}}=await client.auth.getUser();if(!u)return;user=u;
 const {data:p,error}=await client.from('profiles').select('user_id,role,email,student_id').eq('user_id',u.id).maybeSingle();
 if(error||!p){console.warn('TAHA STUDIO: profil non chargé',error);setVisible('tahaStudioLaunchCard',false);return;}profile=p;
 if(isAdmin()){
  setVisible('tahaStudioLaunchCard',true);setVisible('tahaStudioStudentLibrarySection',false);
  await loadStudents();
 }else if(['student','parent'].includes(profile.role)){
  setVisible('tahaStudioLaunchCard',false);setVisible('tahaStudioStudentLibrarySection',true);
  await loadStudentLibrary();
 }else{
  setVisible('tahaStudioLaunchCard',false);setVisible('tahaStudioStudentLibrarySection',false);
 }
}
function bind(){
 const launchStudio=async event=>{
  event?.preventDefault();event?.stopPropagation();
  const workspace=$('tahaStudioWorkspace');
  if(!workspace){console.error('TAHA STUDIO: zone de travail introuvable');return}
  // Sortir le Studio du panneau du tableau de bord évite qu'une grille ou un parent masqué le cache.
  if(workspace.parentElement!==document.body)document.body.appendChild(workspace);
  document.body.classList.add('taha-studio-open');
  workspace.hidden=false;
  window.scrollTo({top:0,behavior:'instant'});
  status('Ouverture de TAHA STUDIO…');
  try{await loadLibrary();status('TAHA STUDIO est ouvert. Choisissez Nouvelle vidéo ou Mes vidéos enregistrées.')}
  catch(error){console.error('TAHA STUDIO ouverture:',error);status('Le studio est ouvert, mais la bibliothèque rencontre une erreur : '+(error?.message||'erreur inconnue'),true)}
 };
 const launchCard=$('tahaStudioLaunchCard');
 launchCard?.addEventListener('click',launchStudio,true);
 $('tahaStudioClose')?.addEventListener('click',()=>{
  const workspace=$('tahaStudioWorkspace');
  if(workspace){workspace.hidden=true;const dashboard=$('dashboardPanel'),books=$('openTahaBooks');if(dashboard&&books)dashboard.insertBefore(workspace,books);}
  document.body.classList.remove('taha-studio-open');
 });
 $('tahaStudioGoRecord')?.addEventListener('click',()=>$('tahaStudioCapturePanel')?.scrollIntoView({behavior:'smooth',block:'start'}));
 $('tahaStudioGoLibrary')?.addEventListener('click',()=>$('tahaStudioLibraryPanel')?.scrollIntoView({behavior:'smooth',block:'start'}));
 $('tahaStudioNewVideo')?.addEventListener('click',prepareAnotherVideo);
 $('tahaStudioFile')?.addEventListener('change',e=>loadFile(e.target.files?.[0]));
 $('tahaStudioAudioTrackFile')?.addEventListener('change',e=>loadAudioTrack(e.target.files?.[0]));
 $('tahaStudioPhotoFile')?.addEventListener('change',e=>loadOverlayPhoto(e.target.files?.[0]));
 $('tahaStudioFacing')?.addEventListener('change',()=>{if(sourceKind==='camera'&&cameraRecorder?.state!=='recording')startCamera()});
 $('tahaStudioStartCamera')?.addEventListener('click',startCamera);
 $('tahaStudioTorch')?.addEventListener('click',toggleTorch);
 $('tahaStudioRecordStart')?.addEventListener('click',async()=>{if(!mediaStream)await startCamera();if(mediaStream)await beginCameraRecording()});
 $('tahaStudioDownload')?.addEventListener('click',downloadFinalToDevice);
 $('tahaStudioRecordPause')?.addEventListener('click',pauseCameraRecording);
 $('tahaStudioRecordResume')?.addEventListener('click',resumeCameraRecording);
 $('tahaStudioTheme')?.addEventListener('change',()=>{invalidateFinalEdit();startRender()});
 $('tahaStudioAspect')?.addEventListener('change',()=>{invalidateFinalEdit();applyStudioAspect()});
 ['tahaStudioBrightness','tahaStudioContrast','tahaStudioSaturation'].forEach(id=>$(id)?.addEventListener('input',()=>{invalidateFinalEdit();startRender()}));
 $('tahaStudioVolume')?.addEventListener('input',()=>{invalidateFinalEdit();const value=Number($('tahaStudioVolume').value)/100;if(audioGainNode)audioGainNode.gain.value=value;$('tahaStudioSourceVideo').volume=value;$('tahaStudioSourceAudio').volume=value;});
 $('tahaStudioStopCamera')?.addEventListener('click',stopCameraRecording);
 $('tahaStudioClearCut')?.addEventListener('click',()=>{const a=$('tahaStudioCutStart'),b=$('tahaStudioCutEnd');if(a)a.value='0';if(b)b.value='0';invalidateFinalEdit();status('La coupe au milieu est effacée. Toute cette partie de la vidéo sera conservée.');});
 $('tahaStudioMakeExport')?.addEventListener('click',makeFinalVideo);
 $('tahaStudioStopExport')?.addEventListener('click',stopExport);
 $('tahaStudioConfirmEdit')?.addEventListener('click',()=>{if(!finalBlob){status('Terminez d’abord le montage.',true);return}if(!['tahaStudioReviewPicture','tahaStudioReviewSound','tahaStudioReviewCuts'].every(id=>$(id)?.checked)){status('Vérifiez l’image, le son et les coupes avant de confirmer.',true);return}editConfirmed=true;const save=$('tahaStudioSave');if(save)save.disabled=false;status('Montage confirmé. Vous pouvez maintenant enregistrer dans votre bibliothèque privée ou publier dans la boîte de l’élève choisi.');});
 $('tahaStudioMakeExport')?.addEventListener('click',()=>{editConfirmed=false;const save=$('tahaStudioSave');if(save)save.disabled=true;});
 $('tahaStudioSave')?.addEventListener('click',uploadCurrent);
 if($('tahaStudioSave'))$('tahaStudioSave').disabled=true;
 if($('tahaStudioDownload'))$('tahaStudioDownload').hidden=true;
 $('tahaStudioRefreshLibrary')?.addEventListener('click',loadLibrary);
 ['tahaStudioOverlayTitle','tahaStudioOverlaySubtitle','tahaStudioMediaTitle','tahaStudioDescription'].forEach(id=>$(id)?.addEventListener('input',()=>{invalidateFinalEdit();if(!renderFrame)startRender()}));
 $('tahaStudioSourceVideo')?.addEventListener('loadedmetadata',()=>{const v=$('tahaStudioSourceVideo'),duration=Number.isFinite(v.duration)?v.duration:0,start=$('tahaStudioTrimStart'),end=$('tahaStudioTrimEnd'),cs=$('tahaStudioCutStart'),ce=$('tahaStudioCutEnd');[start,end,cs,ce].forEach(el=>{if(el){el.max=String(duration);el.step='0.1'}});if(start)start.value='0';if(end)end.value=String(duration);if(cs)cs.value='0';if(ce)ce.value='0';startRender()});
 $('tahaStudioSourceVideo')?.addEventListener('play',startRender);
 ['tahaStudioTrimStart','tahaStudioTrimEnd','tahaStudioCutStart','tahaStudioCutEnd'].forEach(id=>$(id)?.addEventListener('input',invalidateFinalEdit));
 ['tahaStudioReviewPicture','tahaStudioReviewSound','tahaStudioReviewCuts'].forEach(id=>$(id)?.addEventListener('change',()=>{const checks=['tahaStudioReviewPicture','tahaStudioReviewSound','tahaStudioReviewCuts'].every(key=>$(key)?.checked);const confirm=$('tahaStudioConfirmEdit');if(confirm)confirm.disabled=!checks}));
 $('tahaStudioSourceAudio')?.addEventListener('play',async()=>{if(audioContext?.state==='suspended')await audioContext.resume()});
 $('tahaStudioSourceAudio')?.addEventListener('ended',()=>{if(recorder?.state==='recording')stopExport()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&recorder?.state==='recording')status('Enregistrement en cours. Gardez TAHA ouvert pendant la création de la vidéo.')});
}
let authBoundClient=null;
function bindAuthEvents(){
 const activeClient=window.tahaClient;
 if(!activeClient)return false;
 client=activeClient;
 if(authBoundClient!==activeClient){
  authBoundClient=activeClient;
  activeClient.auth.onAuthStateChange((_event,session)=>{
   if(session){setTimeout(()=>init().catch(e=>{console.error('TAHA STUDIO init:',e);status('Initialisation impossible : '+(e.message||'erreur inconnue'),true)}),0)}
   else{setVisible('tahaStudioLaunchCard',false);setVisible('tahaStudioStudentLibrarySection',false);setVisible('tahaStudioWorkspace',false);profile=null;user=null;students=[];}
  });
 }
 return true;
}
async function bootStudio(){
 if(!bindAuthEvents())return;
 try{await init()}catch(e){console.error('TAHA STUDIO boot:',e);status('Impossible de charger TAHA STUDIO : '+(e.message||'erreur inconnue'),true)}
}
document.addEventListener('DOMContentLoaded',()=>{
 bind();
 bootStudio();
 // app.js peut terminer la création du client Supabase après le chargement de ce module.
 [300,900,1800,3500].forEach(delay=>setTimeout(bootStudio,delay));
 window.addEventListener('load',bootStudio,{once:true});
});
})();
