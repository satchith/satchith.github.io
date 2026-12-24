const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q));
const menu=$('#menu'),nav=$('#nav'),modal=$('dialog');
function navState(show){
 nav.classList.toggle('show',show);
 menu.setAttribute('aria-expanded',show);
 menu.setAttribute('aria-label',show?'Close menu':'Open menu');
 menu.querySelector('path').setAttribute('d',show?'M4 4l16 16M4 20 20 4':'M2 6h20M2 12h20M2 18h20');
}
menu.onclick=()=>navState(!nav.classList.contains('show'));
const links=all('nav a'),secs=links.map(a=>$(a.hash));
function active(){
 let id=0;
 secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<window.innerHeight*.3)id=i});
 links.forEach((a,i)=>i===id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',active,{passive:true});addEventListener('resize',active);active();
document.addEventListener('click',e=>{
 if(!menu.contains(e.target))navState(false);
 if(!e.target.closest('.info'))$('.info').open=false
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
   if(nav.classList.contains('show')){navState(false);menu.focus()}
   if($('.info').open){$('.info').open=false;$('.info summary').focus()}
 }
});
const projects=all('.cards article');
all('[data-filter]').forEach(btn=>btn.onclick=()=>{
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===btn));
 projects.forEach(c=>c.hidden=btn.dataset.filter!=='all'&&btn.dataset.filter!==c.dataset.kind);
 active()
});
if(typeof modal.showModal==='function'){
 projects.forEach(article=>{
  const title=article.querySelector('h3'), details=article.querySelector('details'), b=document.createElement('button');
  b.className='open';b.innerHTML='<svg aria-hidden="true"><use href="#plus"/></svg>Project details';b.setAttribute('aria-label','Project details for '+title.textContent);
  b.setAttribute('aria-haspopup','dialog');details.replaceWith(b);
  b.onclick=()=>{
    const text=document.createElement('div'),h=title.cloneNode(true);h.id='title';
    text.append(article.querySelector('.meta').cloneNode(true),h,details.querySelector('.body').cloneNode(true));
    $('.project').replaceChildren(article.querySelector('img').cloneNode(true),text);
    modal.showModal(); modal.scrollTop=0
  };
 });
 $('.close').onclick=()=>modal.close();
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
}
$('#copy').onclick=async function(){
 const mail=$('.email').textContent;
 try{await navigator.clipboard.writeText(mail);this.textContent='Email copied'}
 catch{const r=document.createRange();r.selectNodeContents($('.email'));const s=getSelection();s.removeAllRanges();s.addRange(r);this.textContent=document.execCommand('copy')?'Email copied':'Email selected'}
 setTimeout(()=>this.textContent='Copy email',2200)
};
$('#copy').setAttribute('aria-live','polite');
$('#year').textContent=new Date().getFullYear();
function anchors(){
 const id=location.hash.slice(1),aliases={focus:'research',work:'research',pubs:'presentations',education:'background'};
 const t=document.getElementById(aliases[id]||id);
 if(t&&t.tagName==='DETAILS')t.open=true;
 if(t&&(aliases[id]||t.tagName==='DETAILS'))t.scrollIntoView()
}
addEventListener('hashchange',anchors);anchors();
