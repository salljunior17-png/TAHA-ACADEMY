/* TAHA ACADEMY — working Arabic handwriting canvas */
(()=>{'use strict';
 document.addEventListener('DOMContentLoaded',()=>{
  const canvas=document.getElementById('alphabetWritingCanvas');
  if(!canvas||canvas.dataset.ready==='1')return;
  canvas.dataset.ready='1';
  const ctx=canvas.getContext('2d');
  const status=document.getElementById('alphabetWritingStatus');
  const clear=document.getElementById('alphabetWritingClear');
  const save=document.getElementById('alphabetWritingSave');
  let drawing=false,last=null;
  function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
  function start(e){e.preventDefault();drawing=true;last=point(e);canvas.setPointerCapture?.(e.pointerId)}
  function move(e){if(!drawing)return;e.preventDefault();const p=point(e);ctx.strokeStyle='#0c604c';ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p}
  function stop(){drawing=false;last=null}
  canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);canvas.addEventListener('lostpointercapture',stop);
  clear?.addEventListener('click',()=>{ctx.clearRect(0,0,canvas.width,canvas.height);if(status)status.textContent='Zone effacée. Vous pouvez recommencer.'});
  save?.addEventListener('click',()=>{try{localStorage.setItem('taha-alphabet-writing-v1',canvas.toDataURL('image/png'));if(status)status.textContent='Votre tracé est enregistré sur cet appareil.'}catch(e){if(status)status.textContent='Enregistrement impossible sur cet appareil. Vous pouvez continuer à écrire.'}});
  try{const saved=localStorage.getItem('taha-alphabet-writing-v1');if(saved){const img=new Image();img.onload=()=>ctx.drawImage(img,0,0,canvas.width,canvas.height);img.src=saved}}catch(e){}
 });
})();