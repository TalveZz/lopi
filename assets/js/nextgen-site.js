/* Shared navigation enhancement, left-side app drawer, bottom tab bar, and optional Google Sign-In. */
(function(){'use strict';
 const USER_KEY='ng-google-user-v1';
 const DISMISS_KEY='ng-google-prompt-dismissed-v1';
 const GOOGLE_G='<svg class="ng-g-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3a7.17 7.17 0 0 1-10.67-3.77H1.39v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.39 14.33A7.21 7.21 0 0 1 5.01 12c0-.81.14-1.6.38-2.33v-3.1H1.39a12 12 0 0 0 0 10.86l4-3.1z"/><path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.39 6.57l4 3.1A7.16 7.16 0 0 1 12 4.75z"/></svg>';

 function getUser(){
  try{
   const raw=JSON.parse(localStorage.getItem(USER_KEY)||'null');
   if(raw&&typeof raw.email==='string'&&raw.email.includes('@'))return raw;
  }catch(ignore){}
  return null;
 }
 function saveUser(user){
  try{if(user)localStorage.setItem(USER_KEY,JSON.stringify(user));else localStorage.removeItem(USER_KEY);}catch(ignore){}
 }
 function isDismissed(){
  try{return sessionStorage.getItem(DISMISS_KEY)==='1';}catch(ignore){return false;}
 }
 function setDismissed(){
  try{sessionStorage.setItem(DISMISS_KEY,'1');}catch(ignore){}
 }
 function esc(str){
  return String(str||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 }

 function init(){
  try{
   if(location.protocol!=='file:'&&!/\.test$/i.test(location.hostname)&&/\.html$/i.test(location.pathname)){
    const clean=location.pathname.replace(/\/index\.html$/i,'/').replace(/\.html$/i,'');
    history.replaceState(null,'',clean+location.search+location.hash);
   }
  }catch(ignore){}

  const norm=p=>p.replace(/\/index\.html$/i,'/').replace(/\.html$/i,'').replace(/\/+$/,'')||'/';
  const current=norm(location.pathname);

  document.querySelectorAll('.site-account').forEach(menu=>{
   const summary=menu.querySelector('summary');
   menu.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.open){menu.open=false;summary.focus();event.preventDefault();}});
   document.addEventListener('click',event=>{if(menu.open&&!menu.contains(event.target))menu.open=false;});
  });

  // 1. Left-side slide-in App Drawer (replaces inline dropdown on mobile)
  const mobileMenu=document.querySelector('header.site-header .site-mobile-menu');
  let openDrawer=null;
  let closeDrawer=null;
  let drawerAccountSlot=null;
  let moreBtn=null;

  if(mobileMenu&&!document.querySelector('.site-drawer')){
   const linksSource=mobileMenu.querySelector('.site-mobile-links');
   const summary=mobileMenu.querySelector('summary');
   const brand=document.querySelector('header.site-header a.site-brand');
   const brandHref=brand?brand.getAttribute('href'):'./';

   const backdrop=document.createElement('div');
   backdrop.className='site-drawer-backdrop';
   backdrop.hidden=true;

   const drawer=document.createElement('aside');
   drawer.className='site-drawer';
   drawer.setAttribute('aria-label','Menu de navegação');
   drawer.setAttribute('aria-hidden','true');

   const head=document.createElement('div');
   head.className='site-drawer-head';
   head.innerHTML=`<a class="site-brand" href="${esc(brandHref)}" aria-label="NextGen — início">Next<span class="site-gen">Gen</span><span class="site-brand-dot" aria-hidden="true">.</span></a><button type="button" class="site-drawer-close" aria-label="Fechar menu">✕</button>`;

   drawerAccountSlot=document.createElement('div');
   drawerAccountSlot.className='site-drawer-account';

   const nav=document.createElement('nav');
   nav.className='site-drawer-nav';
   nav.setAttribute('aria-label','Links do aplicativo');
   if(linksSource){
    Array.from(linksSource.children).forEach(node=>{
     const clone=node.cloneNode(true);
     if(clone.tagName==='A'){
      try{if(norm(new URL(clone.getAttribute('href'),location.href).pathname)===current)clone.setAttribute('aria-current','page');}catch(ignore){}
      clone.addEventListener('click',()=>{if(closeDrawer)closeDrawer();});
     }else if(clone.tagName==='BUTTON'){
      clone.addEventListener('click',()=>{if(closeDrawer)closeDrawer();});
     }
     nav.appendChild(clone);
    });
   }

   drawer.append(head,drawerAccountSlot,nav);
   document.body.append(backdrop,drawer);

   let openerEl=null;
   openDrawer=function(opener){
    openerEl=opener||null;
    backdrop.hidden=false;
    requestAnimationFrame(()=>{
     backdrop.classList.add('is-open');
     drawer.classList.add('is-open');
    });
    drawer.setAttribute('aria-hidden','false');
    document.body.classList.add('site-drawer-open');
    if(moreBtn)moreBtn.setAttribute('aria-expanded','true');
    const closeBtn=drawer.querySelector('.site-drawer-close');
    if(closeBtn)closeBtn.focus();
   };
   closeDrawer=function(){
    backdrop.classList.remove('is-open');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden','true');
    document.body.classList.remove('site-drawer-open');
    if(moreBtn)moreBtn.setAttribute('aria-expanded','false');
    setTimeout(()=>{if(!drawer.classList.contains('is-open'))backdrop.hidden=true;},240);
    if(openerEl&&openerEl.isConnected)openerEl.focus();
   };

   if(summary){
    summary.addEventListener('click',e=>{
     e.preventDefault();
     mobileMenu.open=false;
     if(drawer.classList.contains('is-open'))closeDrawer();else openDrawer(summary);
    });
   }
   drawer.querySelector('.site-drawer-close').addEventListener('click',closeDrawer);
   backdrop.addEventListener('click',closeDrawer);
   document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&drawer.classList.contains('is-open')){e.preventDefault();closeDrawer();}
   });
  }

  // 2. App-style Bottom Tab Bar on mobile screens
  if(!document.querySelector('.site-app-bar')){
   const brand=document.querySelector('header.site-header a.site-brand');
   const baseHref=brand?brand.getAttribute('href'):'./';
   const prefix=baseHref.startsWith('../')?baseHref.replace(/[^/]*$/,''):'';
   const isJobs=current.includes('vagas-de-emprego');
   const isCourses=current.endsWith('/cursos')||current.endsWith('/avaliacao');
   const isJourney=current.endsWith('/jornada')||current.endsWith('/cadastro-inicial');
   const isHome=current==='/'||current.endsWith('/lopi');
   const tabs=[
    {label:'Início',href:prefix||'./',active:isHome,icon:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h4.5v-6h4v6h4.5V9.5"/>'},
    {label:'Vagas',href:prefix+'vagas-de-emprego',active:isJobs,icon:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2"/><path d="M3 12.5h18"/>'},
    {label:'Jornada',href:prefix+'jornada',active:isJourney,featured:true,icon:'<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/>'},
    {label:'Cursos',href:prefix+'cursos',active:isCourses,icon:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>'}
   ];
   const bar=document.createElement('nav');
   bar.className='site-app-bar';
   bar.setAttribute('aria-label','Navegação rápida estilo aplicativo');
   bar.innerHTML=tabs.map(t=>`<a class="site-app-tab${t.featured?' site-app-tab--featured':''}" href="${t.href}"${t.active?' aria-current="page"':''}><span class="site-app-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${t.icon}</svg></span><span>${t.label}</span></a>`).join('')
    +`<button type="button" class="site-app-tab" data-app-more aria-expanded="false" aria-label="Abrir menu lateral"><span class="site-app-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg></span><span>Menu</span></button>`;
   document.body.appendChild(bar);
   moreBtn=bar.querySelector('[data-app-more]');
   if(moreBtn&&openDrawer){
    moreBtn.addEventListener('click',e=>{
     e.stopPropagation();
     const drawer=document.querySelector('.site-drawer');
     if(drawer&&drawer.classList.contains('is-open'))closeDrawer();else openDrawer(moreBtn);
    });
   }
  }

  // 3. Optional Google Sign-In (non-mandatory One-Tap prompt + modal + account state)
  const googleDialog=document.createElement('dialog');
  googleDialog.className='ng-google-dialog';
  googleDialog.setAttribute('aria-labelledby','ng-google-title');
  googleDialog.innerHTML=`
   <div class="ng-google-head">
    ${GOOGLE_G}
    <div>
     <h2 id="ng-google-title">Entrar com o Google</h2>
     <p>Continue na NextGen com sua conta Google</p>
    </div>
    <button type="button" class="ng-google-close" aria-label="Fechar">✕</button>
   </div>
   <p class="ng-google-note">Opcional: salve seu currículo, vagas favoritas e progresso nos cursos. Você também pode navegar livremente sem entrar.</p>
   <form class="ng-google-form" novalidate>
    <label for="ng-g-name">Seu nome</label>
    <input id="ng-g-name" name="name" type="text" placeholder="Ex.: Maria Silva" autocomplete="name" required>
    <label for="ng-g-email">E-mail do Google</label>
    <input id="ng-g-email" name="email" type="email" placeholder="seunome@gmail.com" autocomplete="email" required>
    <p class="ng-google-err" role="alert" hidden></p>
    <button type="submit" class="ng-google-submit">${GOOGLE_G}<span>Continuar com Google</span></button>
    <button type="button" class="ng-google-skip">Continuar sem login</button>
   </form>`;
  document.body.appendChild(googleDialog);

  function openGoogleModal(){
   if(closeDrawer){
    const d=document.querySelector('.site-drawer');
    if(d&&d.classList.contains('is-open'))closeDrawer();
   }
   if(!googleDialog.open)googleDialog.showModal();
   const emailInput=googleDialog.querySelector('#ng-g-email');
   if(emailInput)emailInput.focus();
  }

  googleDialog.querySelector('.ng-google-close').addEventListener('click',()=>googleDialog.close());
  googleDialog.querySelector('.ng-google-skip').addEventListener('click',()=>{setDismissed();googleDialog.close();hidePrompt();});
  googleDialog.addEventListener('click',e=>{if(e.target===googleDialog)googleDialog.close();});

  googleDialog.querySelector('.ng-google-form').addEventListener('submit',e=>{
   e.preventDefault();
   const name=googleDialog.querySelector('#ng-g-name').value.trim();
   const email=googleDialog.querySelector('#ng-g-email').value.trim();
   const err=googleDialog.querySelector('.ng-google-err');
   if(name.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
    err.textContent='Informe seu nome e um e-mail Google válido.';
    err.hidden=false;
    return;
   }
   err.hidden=true;
   saveUser({name,email,provider:'google',signedInAt:Date.now()});
   googleDialog.close();
   hidePrompt();
   syncAccountUI();
  });

  // Floating non-mandatory One-Tap prompt
  let promptEl=null;
  function hidePrompt(){
   if(promptEl){promptEl.classList.remove('is-visible');setTimeout(()=>{if(promptEl)promptEl.hidden=true;},220);}
  }
  function showPromptIfNeeded(){
   if(getUser()||isDismissed())return;
   if(!promptEl){
    promptEl=document.createElement('aside');
    promptEl.className='ng-google-prompt';
    promptEl.setAttribute('aria-label','Sugestão opcional de login com Google');
    promptEl.innerHTML=`
     <div class="ng-gp-top">
      <div class="ng-gp-brand">${GOOGLE_G}<strong>Entrar com o Google</strong></div>
      <button type="button" class="ng-gp-x" aria-label="Fechar sugestão de login">✕</button>
     </div>
     <p class="ng-gp-desc">Salve seu currículo, vagas favoritas e cursos na NextGen. <span>Não é obrigatório.</span></p>
     <div class="ng-gp-actions">
      <button type="button" class="ng-gp-btn" data-ng-google-signin>${GOOGLE_G}<span>Continuar com Google</span></button>
      <button type="button" class="ng-gp-later">Agora não</button>
     </div>`;
    document.body.appendChild(promptEl);
    promptEl.querySelector('[data-ng-google-signin]').addEventListener('click',openGoogleModal);
    const dismiss=()=>{setDismissed();hidePrompt();};
    promptEl.querySelector('.ng-gp-x').addEventListener('click',dismiss);
    promptEl.querySelector('.ng-gp-later').addEventListener('click',dismiss);
   }
   promptEl.hidden=false;
   requestAnimationFrame(()=>promptEl.classList.add('is-visible'));
  }

  function syncAccountUI(){
   const user=getUser();
   // Update left drawer account card
   if(drawerAccountSlot){
    if(user){
     const initial=(user.name||user.email||'U').charAt(0).toUpperCase();
     drawerAccountSlot.innerHTML=`<div class="site-drawer-user"><span class="site-drawer-avatar" aria-hidden="true">${esc(initial)}</span><div class="site-drawer-userinfo"><strong>${esc(user.name)}</strong><span>${esc(user.email)}</span></div><button type="button" class="site-drawer-signout">Sair</button></div>`;
     drawerAccountSlot.querySelector('.site-drawer-signout').addEventListener('click',()=>{saveUser(null);syncAccountUI();});
    }else{
     drawerAccountSlot.innerHTML=`<button type="button" class="site-drawer-google" data-ng-google-signin>${GOOGLE_G}<span><strong>Continuar com Google</strong><small>Opcional · salve seu progresso</small></span></button>`;
     drawerAccountSlot.querySelector('[data-ng-google-signin]').addEventListener('click',openGoogleModal);
    }
   }
   // Update desktop account dropdown
   const desktopSummary=document.querySelector('.site-account>summary');
   const desktopMenu=document.querySelector('.site-account-menu');
   if(desktopSummary&&desktopMenu){
    const existingG=desktopMenu.querySelector('[data-ng-google-item]');
    if(existingG)existingG.remove();
    if(user){
     desktopSummary.textContent=user.name.split(' ')[0];
     const outBtn=document.createElement('button');
     outBtn.type='button';
     outBtn.className='site-account-google-btn';
     outBtn.dataset.ngGoogleItem='1';
     outBtn.textContent='Sair ('+user.email+')';
     outBtn.addEventListener('click',()=>{saveUser(null);syncAccountUI();});
     desktopMenu.appendChild(outBtn);
    }else{
     desktopSummary.textContent='Entrar';
     const gBtn=document.createElement('button');
     gBtn.type='button';
     gBtn.className='site-account-google-btn';
     gBtn.dataset.ngGoogleItem='1';
     gBtn.innerHTML=GOOGLE_G+'<span>Continuar com Google</span>';
     gBtn.addEventListener('click',openGoogleModal);
     desktopMenu.prepend(gBtn);
    }
   }
   // Pre-fill resume builder if signed in
   if(user){
    const fullName=document.getElementById('full-name');
    const contact=document.getElementById('contact');
    if(fullName&&!fullName.value)fullName.value=user.name;
    if(contact&&!contact.value)contact.value=user.email;
   }
  }

  // Bind any static [data-ng-google-signin] buttons on login pages
  document.addEventListener('click',e=>{
   const trigger=e.target&&e.target.closest&&e.target.closest('[data-ng-google-trigger]');
   if(trigger){e.preventDefault();openGoogleModal();}
  });

  syncAccountUI();
  setTimeout(showPromptIfNeeded,1200);
 }

 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
