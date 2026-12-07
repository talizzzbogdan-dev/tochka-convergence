(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:760px)');
  const blocked = new URLSearchParams(location.search).has('no-video');
  const connection = navigator.connection;
  const light = mobile.matches || connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '');
  const hero = $('#hero-video'), flight = $('#flight'), gate = $('#gate');
  const videos = [hero, flight, gate], positions = {};
  const clamp = x => Math.max(0, Math.min(1, x));
  let scheduled = false, owner = null, suspended = document.hidden, lastGatePoster = '';
  const seekTimers = new WeakMap(), lastSeek = new WeakMap();
  const saveData = !!connection?.saveData;
  const seekInterval = light ? 125 : 65;

  function prepare(v) {
    if (v.dataset.poster && !v.getAttribute('poster')) v.poster = v.dataset.poster;
    if (v === flight) $('.immersion-stage').style.setProperty('--scene-poster', 'url("assets/immersion-poster.webp")');
    if (v === gate && !lastGatePoster) $('.gate-environment').style.setProperty('--scene-poster', 'url("assets/beyond-first.webp")');
  }
  function load(v) {
    prepare(v);
    if (v.dataset.loaded || reduce.matches || blocked || saveData) return;
    v.dataset.loaded = 'true';
    v.src = `assets/${v.dataset.media}${light ? '-mobile' : ''}.mp4`;
    v.preload = v === owner ? 'auto' : 'metadata';
    v.load();
  }
  function choose(v) {
    if (owner === v) return;
    owner = v;
    videos.forEach(other => { if (other !== v) { other.pause(); other._target = null; clearTimeout(seekTimers.get(other)); seekTimers.delete(other); } });
  }
  function play(v) {
    if (reduce.matches || blocked || saveData || suspended || document.hidden || !v.paused || v._playPending || v.error || v.dataset.autoplay === 'blocked') return;
    load(v); v._playPending = true;
    Promise.resolve(v.play()).catch(() => { v.dataset.autoplay = 'blocked'; })
      .finally(() => { v._playPending = false; if (owner !== v || suspended || document.hidden) v.pause(); });
  }
  // At most one outstanding seek. A fast scroll replaces the pending destination.
  function seek(v, progress) {
    if (reduce.matches || blocked || saveData || suspended || document.hidden || v.error) return;
    load(v); v.pause(); v._target = clamp(progress);
    if (!Number.isFinite(v.duration) || v.readyState < 1 || v.seeking) return;
    const desired = Math.min(v.duration - .045, v._target * v.duration);
    if (Math.abs(v.currentTime - desired) < (light ? .12 : .065)) return;
    const wait = seekInterval - (performance.now() - (lastSeek.get(v) || 0));
    if (wait > 0) {
      if (!seekTimers.has(v)) seekTimers.set(v, setTimeout(() => { seekTimers.delete(v); if (owner === v && v._target != null) seek(v, v._target); }, wait));
      return;
    }
    lastSeek.set(v, performance.now());
    try { v.currentTime = Math.max(0, desired); } catch { v.dataset.seekError = 'true'; }
  }
  videos.forEach(v => {
    v.addEventListener('seeked', () => { if (owner === v && v._target != null) seek(v, v._target); });
    v.addEventListener('loadedmetadata', schedule);
    v.addEventListener('loadeddata', schedule);
    v.addEventListener('error', () => { v.classList.add('failed'); schedule(); });
  });
  function measure() {
    for (const id of ['home', 'immersion', 'ecosystem', 'about', 'contact']) {
      const rect = $('#' + id).getBoundingClientRect();
      positions[id] = { top: rect.top + scrollY, height: rect.height };
    }
    schedule();
  }
  function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(render); } }
  function render() {
    scheduled = false;
    const y = scrollY, h = innerHeight;
    const ip = positions.immersion, ep = positions.ecosystem, ap = positions.about, fp = positions.contact;
    if (!ip) return;
    const immersion = clamp((y - ip.top) / Math.max(1, ip.height - h));
    const ending = clamp((y - fp.top) / Math.max(1, fp.height - h));
    const flightVisible = y > ip.top - h * .25 && y < ip.top + ip.height;
    const finaleVisible = y > fp.top - h * .2 && y < fp.top + fp.height;
    const next = suspended || document.hidden || reduce.matches || saveData || blocked ? null : flightVisible ? flight : finaleVisible ? gate : y < h * .85 ? hero : null;
    choose(next);
    if (next === hero) play(hero);
    else if (next === flight) seek(flight, immersion);
    else if (next === gate) seek(gate, ending / .82);
    $('#ecosystem').style.setProperty('--arrival', String(reduce.matches ? 1 : clamp((y - ep.top + h * .78) / (h * .78))));
    $('.flight-shade').style.opacity = String(.18 + clamp((immersion - .65) / .35) * .82);
    $('.immersion-label').style.opacity = String(reduce.matches ? 1 : 1 - clamp((immersion - .55) / .3));
    $('#about').style.setProperty('--landscape-y', `${reduce.matches ? 0 : Math.max(-18, Math.min(18, (y - ap.top) / h * 22))}px`);
    const signature = reduce.matches ? 1 : clamp((ending - .66) / .16);
    $('#contact').style.setProperty('--signature', String(signature));
    const contact = reduce.matches ? 0 : 1 - clamp((ending - .15) / .3);
    $('.contact-copy').style.opacity = String(contact); $('.contact-copy').inert = contact < .1;
    $('.signature').inert = signature < .7;
    $('#contact').classList.toggle('signature-ready', signature > .95);
    $('#header').classList.toggle('is-hidden', !reduce.matches && ((flightVisible && immersion < .9) || (finaleVisible && signature < .95)));
    if (finaleVisible || reduce.matches) {
      const poster = reduce.matches || ending > .8 ? 'assets/beyond-last.webp' : 'assets/beyond-first.webp';
      if (poster !== lastGatePoster) {
        lastGatePoster = poster; gate.poster = poster;
        $('.gate-environment').style.setProperty('--scene-poster', `url("${poster}")`);
      }
    }
  }
  const preload = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const v = e.target.querySelector('video');
    if (v) prepare(v);
    preload.unobserve(e.target);
    if (e.target.id === 'about') {
      $('.about-art').style.setProperty('--landscape', 'url("assets/about-landscape.png")'); prepare(gate);
    }
  }), { rootMargin: '20% 0px', threshold: [0, .01] });
  ['home', 'immersion', 'about', 'contact'].forEach(id => preload.observe($('#' + id)));
  const visibility = new IntersectionObserver(entries => entries.forEach(e => e.target.classList.toggle('is-visible', e.isIntersecting)), { threshold: .12 });
  visibility.observe($('#about')); visibility.observe($('#ecosystem'));
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('tochka:layout', () => requestAnimationFrame(measure));
  window.addEventListener('tochka:modal', e => {
    suspended = e.detail.open || document.hidden; document.body.classList.toggle('background-paused', e.detail.open); schedule();
  });
  document.fonts?.ready.then(measure);
  document.addEventListener('visibilitychange', () => {
    suspended = document.hidden || !!document.querySelector('dialog[open]');
    document.body.classList.toggle('is-paused', document.hidden);
    if (suspended) choose(null); else schedule();
  });
  window.addEventListener('pagehide', () => choose(null));
  window.addEventListener('pageshow', measure);
  reduce.addEventListener('change', () => { choose(null); measure(); });
  measure();
})();
