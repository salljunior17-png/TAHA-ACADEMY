(()=>{'use strict';
const $=id=>document.getElementById(id);
function initSearch(){
 const input=$('siteSearchInput'),results=$('siteSearchResults'),clear=$('siteSearchClear');
 if(!input||!results)return;
 const sections=[...document.querySelectorAll('main section[id]')].map(section=>({section,title:section.querySelector('h1,h2,h3')?.textContent?.trim()||section.id,body:(section.innerText||'').replace(/\s+/g,' ').slice(0,5000)}));
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr');
 function search(){
  const q=norm(input.value.trim());results.innerHTML='';
  if(!q){results.hidden=true;return}
  const words=q.split(/\\s+/).filter(Boolean);
  const found=sections.map(x=>({...x,score:words.reduce((n,w)=>n+(norm(x.title).includes(w)?4:0)+(norm(x.body).includes(w)?1:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,8);
  if(!found.length){results.innerHTML='<div class="site-search-empty">Aucun résultat. Essayez un autre mot-clé.</div>'}
  else found.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='site-search-result';const title=document.createElement('b');title.textContent=x.title;const small=document.createElement('small');small.textContent=x.section.id.replace(/-/g,' ');b.append(title,small);b.addEventListener('click',()=>{x.section.scrollIntoView({behavior:'smooth',block:'start'});results.hidden=true;input.blur()});results.append(b)});
  results.hidden=false;
 }
 input.addEventListener('input',search);
 input.addEventListener('keydown',e=>{if(e.key==='Escape'){input.value='';search()}if(e.key==='Enter'&&!results.hidden){const first=results.querySelector('button');if(first)first.click()}});
 clear?.addEventListener('click',()=>{input.value='';search();input.focus()});
 document.addEventListener('click',e=>{if(!e.target.closest('.site-search-wrap'))results.hidden=true});
}
function initLoading(){
 const bar=$('pageLoadingBar');if(!bar)return;
 let finished=false;
 const done=()=>{
  if(finished)return;finished=true;
  clearTimeout(fallback);
  bar.classList.add('is-done');bar.setAttribute('aria-valuenow','100');
 };
 const fallback=setTimeout(done,8000);
 if(document.readyState==='complete')requestAnimationFrame(done);
 else window.addEventListener('load',done,{once:true});
}
document.addEventListener('DOMContentLoaded',()=>{initSearch();initLoading()});
})();