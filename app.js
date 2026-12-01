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
  const orb = i => 'assets/' + (i % 3 === 0 ? 'sphere.png' : i % 3 === 1 ? 'sphere-quiet.png' : 'sphere-silver.png');
  let active = 0, mode = 'experience', returnFocus = null;
  const gallery = $('.gallery'), panels = $('#panels'), division = $('#division'), menu = $('#menu');
  departments.forEach((d, i) => {
    const b = document.createElement('button');
    b.className = 'panel' + (i === 0 ? ' active' : '');
    b.dataset.department = d.id;
    b.setAttribute('aria-label', `Открыть ТОЧКА.${d.name} — ${short[i]}`);
    b.innerHTML = `<span class="panel-num">${d.num} / 13</span><img class="panel-orb" src="${orb(i)}" alt="" draggable="false"><span class="panel-content"><span class="panel-name">ТОЧКА.${d.name}</span><span class="panel-summary">${short[i]}</span><span class="panel-open" aria-hidden="true">Открыть направление ⟶</span></span>`;
    b.addEventListener('click', () => { if (!drag.moved) openDivision(i, b); });
    b.addEventListener('focus', () => setActive(i, false));
    panels.append(b);
    const entry = document.createElement('button');
    entry.className = 'index-item'; entry.dataset.department = d.id;
    entry.innerHTML = `<img src="${orb(i)}" alt="" loading="lazy"><span><strong>ТОЧКА.${d.name}</strong><small>${labels[i]}</small></span><span class="item-arrow" aria-hidden="true">⟶</span>`;
    entry.setAttribute('aria-label', `${d.num} — ТОЧКА.${d.name}. ${short[i]}. Открыть`);
    entry.addEventListener('click', () => openDivision(i, entry));
    $('#index-grid').append(entry);
    const item = document.createElement('button');
    item.innerHTML = `<small>${d.num}</small>ТОЧКА.${d.name}`;
    item.addEventListener('click', () => { closeMenu(); openDivision(i, $('.menu-toggle')); });
    $('#menu-divisions').append(item);
  });
  const panelEls = $$('.panel');
  function setActive(i, scroll = true) {
    active = Math.max(0, Math.min(12, i));
    panelEls.forEach((p, j) => { p.classList.toggle('active', j === active); p.setAttribute('aria-current', j === active ? 'true' : 'false'); });
    $('#gallery-position').textContent = `${String(active + 1).padStart(2, '0')} / 13`;
    $('.gallery-progress i').style.transform = `translateX(${active / 12 * (innerWidth <= 760 ? 78 : 135)}px)`;
    $('#gallery-prev').disabled = active === 0; $('#gallery-next').disabled = active === 12;
    if (scroll) gallery.scrollTo({left: panelEls[active].offsetLeft - parseFloat(getComputedStyle(gallery).paddingLeft), behavior: reduce.matches ? 'instant' : 'smooth'});
  }
  function setMode(next) {
    mode = next;
    const isIndex = mode === 'index';
    $('#experience').hidden = isIndex; $('#index').hidden = !isIndex;
    $('#ecosystem').classList.toggle('is-index', isIndex);
    $('#ecosystem-title').textContent = isIndex ? 'Все направления' : 'Экосистема ТОЧКИ';
    $('#catalog-description').textContent = isIndex ? 'Полный список подразделений экосистемы' : '13 направлений, которые усиливают друг друга';
    $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false'));
    if (!isIndex) requestAnimationFrame(() => setActive(active));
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
    const left = gallery.scrollLeft + parseFloat(getComputedStyle(gallery).paddingLeft);
    const nearest = panelEls.reduce((best,p,i) => Math.abs(p.offsetLeft-left) < Math.abs(panelEls[best].offsetLeft-left) ? i : best, 0);
    if (nearest !== active) setActive(nearest, false);
  });}, {passive:true});
  const drag = {down:false,moved:false,x:0,left:0};
  gallery.addEventListener('pointerdown', e => {if(e.pointerType!=='mouse'||e.button!==0)return;drag.down=true;drag.moved=false;drag.x=e.clientX;drag.left=gallery.scrollLeft;});
  window.addEventListener('pointermove', e => {if(!drag.down)return;const delta=e.clientX-drag.x;if(Math.abs(delta)>6){drag.moved=true;gallery.classList.add('is-dragging');}if(drag.moved)gallery.scrollLeft=drag.left-delta;});
  window.addEventListener('pointerup', () => {if(!drag.down)return;drag.down=false;gallery.classList.remove('is-dragging');if(drag.moved){setActive(active);setTimeout(()=>drag.moved=false,0);}});
  gallery.addEventListener('wheel', e => {
    // At the gallery, an ordinary wheel browses the horizontal chapters;
    // at either end the page continues naturally to the neighbouring scene.
    if (Math.abs(e.deltaY)>Math.abs(e.deltaX) && ((e.deltaY>0 && active<12)||(e.deltaY<0 && gallery.scrollLeft>5))) {
      e.preventDefault();gallery.scrollLeft+=e.deltaY;
    }
  },{passive:false});
  function populateDivision(i) {
    active=i;const d=departments[i];
    $('#division-name').textContent=`ТОЧКА.${d.name}`;
    $('#division-title').textContent=headlines[i];
    $('#division-description').textContent=i===11?'Собственные медиасети, продакшн и развитие личных брендов.':d.desc;
    $('.division-number').textContent=`[ ${d.num} / 13 ]`;
    $('.division-art').className='division-art '+(i===11?'media-art':'neutral-art');
    // Only the three previously published, established destinations are linked.
    $('#division-actions').replaceChildren();
    const a=document.createElement('a');a.className='outline-button';
    if(i<3){a.href=d.url;a.target='_blank';a.rel='noopener';a.innerHTML=`Перейти в ТОЧКА.${d.name} <span aria-hidden="true">⟶</span>`;}
    else {a.href='#contact';a.innerHTML='Обсудить задачу <span aria-hidden="true">⟶</span>';a.onclick=()=>{division.close();openContact(`ТОЧКА.${d.name}`);};}
    $('#division-actions').append(a);
    $('#division-prev').disabled=i===0;$('#division-next').disabled=i===12;
    setActive(i,false);
  }
  function openDivision(i, source) {
    returnFocus=source||document.activeElement;populateDivision(i);
    const rect=source?.getBoundingClientRect();
    document.body.classList.add('modal-open');division.showModal();
    if(rect && !reduce.matches && innerWidth>760){
      $('.division-scene').animate([
        {clipPath:`polygon(${rect.left}px ${rect.top}px,${rect.right}px ${rect.top}px,${rect.right}px ${rect.bottom}px,${rect.left}px ${rect.bottom}px)`,opacity:.45},
        {clipPath:'polygon(0px 0px,100% 0px,100% 100%,0px 100%)',opacity:1}
      ],{duration:650,easing:'cubic-bezier(.22,.7,.2,1)'});
    }
    $('#division-back').focus({preventScroll:true});
  }
  $('#division-back').onclick=()=>division.close();
  $('#division-prev').onclick=()=>populateDivision(Math.max(0,active-1));
  $('#division-next').onclick=()=>populateDivision(Math.min(12,active+1));
  division.addEventListener('keydown',e=>{if(e.key==='ArrowRight')populateDivision(Math.min(12,active+1));if(e.key==='ArrowLeft')populateDivision(Math.max(0,active-1));});
  division.addEventListener('close',()=>{document.body.classList.remove('modal-open');setActive(active);const target=returnFocus?.matches('.panel,.index-item')?(mode==='index'?$$('.index-item')[active]:panelEls[active]):returnFocus;target?.focus({preventScroll:true});});
  function openMenu(){document.body.classList.add('modal-open');menu.showModal();$('.menu-toggle').setAttribute('aria-expanded','true');$('.menu-close').focus();}
  function closeMenu(){menu.close();}
  $('.menu-toggle').onclick=openMenu;$('.menu-close').onclick=closeMenu;
  menu.addEventListener('close',()=>{document.body.classList.remove('modal-open');$('.menu-toggle').setAttribute('aria-expanded','false');$('.menu-toggle').focus({preventScroll:true});});
  menu.addEventListener('click',e=>{const a=e.target.closest('a');if(a){if(a.hasAttribute('data-index-link'))setMode('index');closeMenu();}});
  $('#contact-open').onclick=()=>{const open=$('#contact-options').hidden;$('#contact-options').hidden=!open;$('#contact-open').setAttribute('aria-expanded',String(open));if(open)$('#telegram-link').focus({preventScroll:true});};
  function setTopic(topic){$$('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===topic)));$('#email-link').href='mailto:talizzzbogdan@gmail.com?subject='+encodeURIComponent(topic);$('#telegram-link').href='https://t.me/pluuuto?text='+encodeURIComponent('Здравствуйте! '+topic+'.');}
  $$('[data-topic]').forEach(b=>b.onclick=()=>setTopic(b.dataset.topic));
  function openContact(topic){location.hash='contact';$('#contact-options').hidden=false;$('#contact-open').setAttribute('aria-expanded','true');setTopic(topic);}

  // Two copies crossfade across the real clip's seam; no reverse playback.
  const heroVideos=$$('.hero-video');let front=0,heroVisible=true,fading=false;
  const playSafe=v=>{if(reduce.matches)return;const promise=v.play();promise?.catch(()=>{});};
  heroVideos.forEach((v,i)=>{v.addEventListener('timeupdate',()=>{
    if(i!==front||fading||!heroVisible||!Number.isFinite(v.duration))return;
    if(v.currentTime>=v.duration-.95){fading=true;const other=heroVideos[1-i];other.currentTime=0;playSafe(other);other.classList.add('is-front');v.classList.remove('is-front');front=1-i;setTimeout(()=>{v.pause();v.currentTime=0;fading=false;},950);}
  });v.addEventListener('ended',()=>{if(i===front&&heroVisible){v.currentTime=0;playSafe(v);}});});
  const flight=$('#flight');let flightVisible=false;
  const observe=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.target.id==='home'){heroVisible=entry.isIntersecting;if(heroVisible&&!document.hidden)playSafe(heroVideos[front]);else heroVideos.forEach(v=>v.pause());}
    if(entry.target.id==='immersion'){flightVisible=entry.isIntersecting;if(flightVisible&&!document.hidden){if(flight.readyState===0)flight.load();playSafe(flight);}else flight.pause();}
  }),{threshold:.08});observe.observe($('#home'));observe.observe($('#immersion'));
  flight.addEventListener('ended',()=>flight.pause());
  document.addEventListener('visibilitychange',()=>{if(document.hidden){heroVideos.forEach(v=>v.pause());flight.pause();}else{if(heroVisible)playSafe(heroVideos[front]);if(flightVisible)playSafe(flight);}});
  reduce.addEventListener('change',()=>{if(reduce.matches){heroVideos.forEach(v=>v.pause());flight.pause();}else if(heroVisible)playSafe(heroVideos[front]);});
  if(reduce.matches)heroVideos.forEach(v=>v.pause());
  let ticking=false;
  function scrollEffects(){ticking=false;const r=$('#immersion').getBoundingClientRect(),h=innerHeight;const inFlight=r.top<h*.5&&r.bottom>h*.55;$('#header').classList.toggle('is-hidden',inFlight);if(!reduce.matches){const progress=Math.max(0,Math.min(1,-r.top/(r.height-h||h)));$('.flight-shade').style.opacity=String(.4+Math.max(0,(progress-.65)/.35)*.6);$('.immersion-label').style.opacity=String(1-Math.max(0,(progress-.6)/.4));}}
  window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(scrollEffects);}},{passive:true});
  window.addEventListener('resize',()=>{setActive(active,false);scrollEffects();});
  setActive(0,false);scrollEffects();
  // Explicit local review states, also useful for repeatable browser checks.
  const params=new URLSearchParams(location.search);
  if(params.get('mode')==='index')setMode('index');
  if(params.has('division')){const i=departments.findIndex(d=>d.id===params.get('division'));if(i>=0)openDivision(i);}
  window.TOCHKA={departments,get active(){return active;},get mode(){return mode;},setMode,select:setActive,openDivision,openContact};
})();
