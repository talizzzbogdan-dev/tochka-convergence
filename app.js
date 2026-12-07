(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const departments = window.TOCHKA_DEPARTMENTS;
  // Content and the three existing public destinations come from the V2 source.
  const short = ['Маркетинг и рост бизнеса','Бренды и позиционирование','Продажи и выручка','Данные и аналитика','Цифровые продукты','Запуск бизнесов','Капитал и активы','Люди и команды','Операции и процессы','Инфраструктура','Лиды и привлечение','Контент и медиа','Сообщество'];
  const labels = ['Маркетинг','Брендинг','Продажи','Аналитика','Продукты','Запуски','Капитал','Люди','Операции','Инфраструктура','Лиды','Медиа','Сообщество'];
  const headlines = ['Сайты, маркетинг\nи AI для роста\nвашего бизнеса.','Бренды, которые\nузнают\nи выбирают.','Продажи,\nкоторые становятся\nсистемой.','Данные\nдля решений\nи новых возможностей.','Цифровые продукты.\nСамостоятельные\nактивы.','От идеи\nдо работающего\nбизнеса.','Капитал, активы\nи ресурсы\nэкосистемы.','Люди,\nс которыми\nрастёт бизнес.','Процессы,\nна которые\nможно опереться.','Единая система\nдля работы\nвсей экосистемы.','От интереса\nк заявке\nи клиенту.','Контент,\nкоторый создаёт\nвлияние.','Связи, из которых\nрождаются\nсовместные проекты.'];
  const artifact = i => window.TOCHKA_ARTIFACTS?.available ? window.TOCHKA_ARTIFACTS.items[i] : null;
  const orb = i => artifact(i)?.src || 'assets/' + (i % 3 === 0 ? 'sphere.png' : i % 3 === 1 ? 'sphere-quiet.png' : 'sphere-silver.png');
  let active = 0, mode = 'experience', returnFocus = null;
  let closing = false, transition = null, transferAnimation = null, transferTarget = null, hdTimer = 0, originScroll = null, historyOwned = false, pendingAfterClose = null, requestedIndex = null, scrollIdle = 0, suppressFocus = false, restoreHistoryScroll = false;
  const motion = () => ({duration: reduce.matches ? 0 : 650, easing: 'cubic-bezier(.22,.7,.2,1)'});
  const modalState = () => { const open = !!document.querySelector('dialog[open]'); document.body.classList.toggle('modal-open', open); window.dispatchEvent(new CustomEvent('tochka:modal', {detail:{open}})); };
  const cancelTransition = () => { transition?.cancel(); transition = null; transferAnimation?.cancel();transferAnimation=null;if(transferTarget)transferTarget.style.visibility='';transferTarget=null;document.querySelectorAll('.artifact-transfer').forEach(el => el.remove()); };
  const gallery = $('.gallery'), panels = $('#panels'), division = $('#division'), menu = $('#menu');
  departments.forEach((d, i) => {
    const b = document.createElement('button');
    b.className = 'panel' + (i === 0 ? ' active' : '');
    b.dataset.department = d.id;
    b.setAttribute('aria-label', `Открыть ТОЧКА.${d.name} — ${short[i]}`);
    b.innerHTML = `<span class="panel-num">${d.num} / 13</span><img class="panel-orb${artifact(i)?' is-artifact':''}" data-src="${orb(i)}" alt="" width="512" height="512" decoding="async" draggable="false"><span class="panel-content"><span class="panel-name">ТОЧКА.${d.name}</span><span class="panel-summary">${short[i]}</span><span class="panel-open" aria-hidden="true">Открыть направление ⟶</span></span>`;
    b.addEventListener('click', () => { if (!drag.moved) openDivision(i, b); });
    b.addEventListener('focus', () => {if(!suppressFocus&&!division.open&&!closing)setActive(i,false);});
    if(!artifact(i))b.querySelector('img')?.remove();
    panels.append(b);
    const entry = document.createElement('button');
    entry.className = 'index-item'; entry.dataset.department = d.id;
    entry.innerHTML = `<img class="${artifact(i)?'is-artifact':''}" data-index-src="${orb(i)}" alt="" width="40" height="40" loading="lazy" decoding="async"><span><strong>ТОЧКА.${d.name}</strong><small>${labels[i]}</small></span><span class="item-arrow" aria-hidden="true">⟶</span>`;
    entry.setAttribute('aria-label', `${d.num} — ТОЧКА.${d.name}. ${short[i]}. Открыть`);
    entry.addEventListener('click', () => openDivision(i, entry));
    if(!artifact(i))entry.querySelector('img')?.remove();
    $('#index-grid').append(entry);
    const item = document.createElement('button');
    item.innerHTML = `<small>${d.num}</small>ТОЧКА.${d.name}`;
    item.addEventListener('click', () => { closeMenu(); openDivision(i, $('.menu-toggle')); });
    $('#menu-divisions').append(item);
  });
  const panelEls = $$('.panel');
  const indexImages = new IntersectionObserver(entries => entries.forEach(e => { if (!e.isIntersecting) return; const img=e.target; img.src=img.dataset.indexSrc; delete img.dataset.indexSrc; indexImages.unobserve(img); }), {rootMargin:'160px'});
  const nearby = new IntersectionObserver(entries => entries.forEach(e => { if (!e.isIntersecting) return; const img = $('img[data-src]',e.target); if(img){img.src=img.dataset.src;delete img.dataset.src;} nearby.unobserve(e.target); }), {root:gallery,rootMargin:'0px 60%'});
  const catalogApproach=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){panelEls.forEach(p=>nearby.observe(p));catalogApproach.disconnect();}},{rootMargin:'60% 0px'});
  catalogApproach.observe($('#ecosystem'));
  function setActive(i, scroll = true) {
    active = Math.max(0, Math.min(12, i));
    panelEls.forEach((p, j) => { p.classList.toggle('active', j === active); p.setAttribute('aria-current', j === active ? 'true' : 'false'); });
    $('#gallery-position').textContent = `${String(active + 1).padStart(2, '0')} / 13`;
    $('.gallery-progress i').style.transform = `translateX(${active / 12 * 450}%)`;
    $('#gallery-prev').disabled = active === 0; $('#gallery-next').disabled = active === 12;
    if (scroll) {requestedIndex=active;gallery.scrollTo({left: panelEls[active].offsetLeft, behavior: reduce.matches || division.open ? 'instant' : 'smooth'});}
  }
  function setMode(next) {
    mode = next;
    const isIndex = mode === 'index';
    $('#experience').hidden = isIndex; $('#index').hidden = !isIndex;
    if(isIndex)$$('img[data-index-src]',$('#index')).forEach(img=>indexImages.observe(img));
    $('#ecosystem').classList.toggle('is-index', isIndex);
    $('#ecosystem-title').textContent = isIndex ? 'Все направления' : 'Экосистема ТОЧКИ';
    $('#catalog-description').textContent = isIndex ? 'Полный список подразделений экосистемы' : '13 направлений, которые усиливают друг друга';
    $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false'));
    if (!isIndex) requestAnimationFrame(() => setActive(active));
    window.dispatchEvent(new Event('tochka:layout'));
  }
  $$('[data-mode]').forEach((b, i, all) => {
    b.addEventListener('click', () => setMode(b.dataset.mode));
    b.addEventListener('keydown', e => { if (['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) { e.preventDefault(); const target = e.key === 'Home' ? all[0] : e.key === 'End' ? all[1] : all[1-i]; setMode(target.dataset.mode); target.focus(); } });
  });
  $('#gallery-prev').onclick = () => setActive(active - 1);
  $('#gallery-next').onclick = () => setActive(active + 1);
  gallery.addEventListener('keydown', e => {
    if (['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) {e.preventDefault();setActive(e.key === 'Home' ? 0 : e.key === 'End' ? 12 : active + (e.key === 'ArrowRight' ? 1 : -1));}
    else if (e.key === 'Enter' && e.target === gallery) openDivision(active, gallery);
  });
  let scrollFrame;
  gallery.addEventListener('scroll', () => {cancelAnimationFrame(scrollFrame);scrollFrame=requestAnimationFrame(() => {
    if(division.open||closing)return;
    if(requestedIndex!==null){clearTimeout(scrollIdle);scrollIdle=setTimeout(()=>{requestedIndex=null;},120);return;}
    const left = gallery.scrollLeft;
    const nearest = panelEls.reduce((best,p,i) => Math.abs(p.offsetLeft-left) < Math.abs(panelEls[best].offsetLeft-left) ? i : best, 0);
    if (nearest !== active) setActive(nearest, false);
  });}, {passive:true});
  gallery.addEventListener('scrollend',()=>{requestedIndex=null;});
  gallery.addEventListener('wheel',()=>{requestedIndex=null;},{passive:true});
  const drag = {down:false,moved:false,x:0,left:0};
  gallery.addEventListener('pointerdown', e => {if(e.pointerType!=='mouse'||e.button!==0)return;requestedIndex=null;drag.down=true;drag.moved=false;drag.x=e.clientX;drag.left=gallery.scrollLeft;});
  window.addEventListener('pointermove', e => {if(!drag.down)return;const delta=e.clientX-drag.x;if(Math.abs(delta)>6){drag.moved=true;gallery.classList.add('is-dragging');}if(drag.moved)gallery.scrollLeft=drag.left-delta;});
  window.addEventListener('pointercancel', () => {drag.down=false;drag.moved=false;gallery.classList.remove('is-dragging');});
  window.addEventListener('pointerup', () => {if(!drag.down)return;drag.down=false;gallery.classList.remove('is-dragging');if(drag.moved){setActive(active);setTimeout(()=>drag.moved=false,0);}});
  // Vertical wheels remain native; horizontal gestures use the gallery's overflow.
  function populateDivision(i) {
    if(closing)return;
    cancelTransition();
    active=Math.max(0,Math.min(12,i));i=active;const d=departments[i];
    if(historyOwned) history.replaceState({...history.state,tochkaDivision:i},'');
    $('#division-name').textContent=`ТОЧКА.${d.name}`;
    $('#division-title').textContent=headlines[i];
    $('#division-description').textContent=i===11?'Собственные медиасети, продакшн и развитие личных брендов.':d.desc;
    $('.division-number').textContent=`[ ${d.num} / 13 ]`;
    const artEl=$('.division-art');artEl.getAnimations({subtree:true}).forEach(a=>a.cancel());
    artEl.replaceChildren();artEl.className='division-art '+(artifact(i)?'artifact-scene':i===11?'media-art':'neutral-art');
    const scene=artifact(i)?.scene;
    artEl.style.setProperty('--artifact-turn',`${scene?.turn||0}deg`);
    artEl.style.setProperty('--artifact-scale',String(scene?.scale||1));
    artEl.style.setProperty('--scene-x',`${scene?.x||72}%`);artEl.style.setProperty('--scene-y',`${scene?.y||54}%`);
    artEl.style.setProperty('--artifact-offset',`${((scene?.y||54)-54)*3}px`);
    $('.division-scene').dataset.department=d.id;
    clearTimeout(hdTimer);
    if(artifact(i)){const img=new Image();img.decoding='async';img.src=artifact(i).src;img.alt='';img.className='division-artifact';img.width=1024;img.height=1024;artEl.append(img);
      hdTimer=setTimeout(()=>{if(active!==i||!division.open||closing||navigator.connection?.saveData)return;const hd=new Image();hd.decoding='async';hd.src=artifact(i).hd;hd.decode().then(()=>{if(active===i&&division.open&&img.isConnected)img.src=hd.src;}).catch(()=>{});},180);}
    $('.division-copy').getAnimations({subtree:true}).forEach(a=>a.cancel());
    if(!reduce.matches)$('.division-copy').animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:500,easing:'cubic-bezier(.22,.7,.2,1)'});
    // Only the three previously published, established destinations are linked.
    $('#division-actions').replaceChildren();
    const a=document.createElement('a');a.className='outline-button';
    if(i<3){a.href=d.url;a.target='_blank';a.rel='noopener';a.innerHTML=`Перейти в ТОЧКА.${d.name} <span aria-hidden="true">⟶</span>`;}
    else {a.href='#contact';a.innerHTML='Обсудить задачу <span aria-hidden="true">⟶</span>';a.onclick=e=>{e.preventDefault();closeDivision(false,()=>openContact(`ТОЧКА.${d.name}`));};}
    $('#division-actions').append(a);
    $('#division-prev').disabled=i===0;$('#division-next').disabled=i===12;
    setActive(i,false);
  }
  // The dialog keeps native focus trapping; only the visual artifact crosses space.
  function flyArtifact(source, target, reverse=false) {
    if(reduce.matches || matchMedia('(max-width:760px)').matches || !source || !target || !source.complete || !target.complete || !source.naturalWidth || !target.naturalWidth) return;
    const contentRect=img=>{const b=img.getBoundingClientRect(),ratio=img.naturalWidth/img.naturalHeight||1,w=Math.min(b.width,b.height*ratio),h=w/ratio;return {left:b.left+(b.width-w)/2,top:b.top+(b.height-h)/2,width:w,height:h,bottom:b.top+(b.height+h)/2};};
    const from=contentRect(source),to=contentRect(target);
    if(from.width<1||to.width<1||from.bottom<0||from.top>innerHeight)return;
    const clone=source.cloneNode();clone.className='artifact-transfer';clone.alt='';
    Object.assign(clone.style,{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px'});
    division.append(clone);
    const delta=`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width},${from.height/to.height})`;
    target.style.visibility='hidden';transferTarget=target;
    const animation=clone.animate(reverse?[{transform:'none',opacity:1},{transform:delta,opacity:.2}]:[{transform:delta,opacity:.9},{transform:'none',opacity:1}],{...motion(),duration:reverse?420:650});
    transferAnimation=animation;
    animation.finished.catch(()=>{}).finally(()=>{clone.remove();target.style.visibility='';});
  }
  function openDivision(i, source) {
    if(division.open){populateDivision(i);return;}
    returnFocus=source||document.activeElement;closing=false;
    gallery.scrollTo({left:gallery.scrollLeft,behavior:'instant'});requestedIndex=null;
    originScroll={y:scrollY,x:gallery.scrollLeft,index:active};
    populateDivision(i);
    division.showModal();modalState();
    if(!history.state?.tochkaDivision && history.state?.tochkaDivision!==0){
      history.pushState({...history.state,tochkaDivision:i},'');historyOwned=true;
    }
    const scene=$('.division-scene');
    if(!reduce.matches){
      transition=scene.animate([{opacity:0,transform:'scale(.985)'},{opacity:1,transform:'none'}],motion());
      const targetArtifact=$('.division-artifact'),sourceArtifact=source?.querySelector('img');
      if(targetArtifact)targetArtifact.decode().then(()=>{if(division.open&&active===i&&!closing)flyArtifact(sourceArtifact,targetArtifact);}).catch(()=>{});
      $$('.division-copy> *').forEach((el,j)=>el.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{...motion(),delay:90+j*70,fill:'backwards'}));
    }
    $('#division-back').focus({preventScroll:true});
  }
  async function closeDivision(fromHistory=false,after) {
    if(closing||!division.open)return;
    closing=true;clearTimeout(hdTimer);cancelTransition();
    const target=mode==='index'?$$('.index-item')[active]:panelEls[active];
    // Align only when the user switched divisions. Otherwise preserve the exact catalog offset.
    if(originScroll&&active!==originScroll.index&&mode==='experience'){requestedIndex=active;gallery.scrollLeft=panelEls[active].offsetLeft;}
    const destination=target?.querySelector('img'),source=$('.division-artifact');
    if(!reduce.matches){
      flyArtifact(destination,source,true);
      transition=$('.division-scene').animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.985)'}],{...motion(),duration:420});
      await transition.finished.catch(()=>{});
    }
    suppressFocus=true;division.close();closing=false;cancelTransition();
    if(historyOwned&&!fromHistory){historyOwned=false;pendingAfterClose=after||null;restoreHistoryScroll=true;history.back();}
    else {historyOwned=false;after?.();}
  }
  $('#division-back').onclick=()=>closeDivision();
  division.addEventListener('cancel',e=>{e.preventDefault();closeDivision();});
  $('#division-prev').onclick=()=>populateDivision(active-1);
  $('#division-next').onclick=()=>populateDivision(active+1);
  division.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();populateDivision(active+(e.key==='ArrowRight'?1:-1));}
  });
  window.addEventListener('popstate',e=>{
    if(restoreHistoryScroll&&originScroll){restoreHistoryScroll=false;window.scrollTo({top:originScroll.y,behavior:'instant'});}
    if(pendingAfterClose){const callback=pendingAfterClose;pendingAfterClose=null;callback();return;}
    if(division.open){if(Number.isInteger(e.state?.tochkaDivision))populateDivision(e.state.tochkaDivision);else closeDivision(true);}
    else if(Number.isInteger(e.state?.tochkaDivision)){historyOwned=true;openDivision(e.state.tochkaDivision);}
  });
  division.addEventListener('close',()=>{
    modalState();
    if(originScroll)window.scrollTo({top:originScroll.y,behavior:'instant'});
    if(originScroll&&active===originScroll.index)gallery.scrollLeft=originScroll.x;
    const target=returnFocus?.matches('.panel,.index-item')?(mode==='index'?$$('.index-item')[active]:panelEls[active]):returnFocus;
    target?.focus({preventScroll:true});
    requestAnimationFrame(()=>{suppressFocus=false;});
  });
  function openMenu(){menu.showModal();modalState();$('.menu-toggle').setAttribute('aria-expanded','true');$('.menu-close').focus();}
  function closeMenu(){menu.close();}
  $('.menu-toggle').onclick=openMenu;$('.menu-close').onclick=closeMenu;
  menu.addEventListener('close',()=>{modalState();$('.menu-toggle').setAttribute('aria-expanded','false');$('.menu-toggle').focus({preventScroll:true});});
  menu.addEventListener('click',e=>{const a=e.target.closest('a');if(a){if(a.hasAttribute('data-index-link'))setMode('index');closeMenu();}});
  $('#contact-open').onclick=()=>{const open=$('#contact-options').hidden;$('#contact-options').hidden=!open;$('#contact-open').setAttribute('aria-expanded',String(open));if(open)$('#telegram-link').focus({preventScroll:true});};
  function setTopic(topic){$$('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===topic)));$('#email-link').href='mailto:talizzzbogdan@gmail.com?subject='+encodeURIComponent(topic);$('#telegram-link').href='https://t.me/pluuuto?text='+encodeURIComponent('Здравствуйте! '+topic+'.');}
  $$('[data-topic]').forEach(b=>b.onclick=()=>setTopic(b.dataset.topic));
  function openContact(topic){location.hash='contact';$('#contact-options').hidden=false;$('#contact-open').setAttribute('aria-expanded','true');setTopic(topic);}

  setActive(0,false);
  // Explicit local review states, also useful for repeatable browser checks.
  const params=new URLSearchParams(location.search);
  if(params.get('mode')==='index')setMode('index');
  if(params.has('division')){const i=departments.findIndex(d=>d.id===params.get('division'));if(i>=0)openDivision(i);}
  let resizeTimer; window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>setActive(active,false),120);},{passive:true});
  window.TOCHKA={departments,get active(){return active;},get mode(){return mode;},setMode,select:setActive,openDivision,openContact};
})();
