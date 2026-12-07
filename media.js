(() => {
  'use strict';
  // Fluid edition: native playback, no scroll-driven seeking or per-frame scroll work.
  const $ = s => document.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  const portrait = matchMedia('(orientation: portrait) and (max-width: 1024px)');
  const postersOnly = new URLSearchParams(location.search).has('no-video') || connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '');
  const scenes = ['#home','#immersion','#contact'].map(s => $(s));
  const videos = scenes.map(s => s.querySelector('video'));
  const targets = scenes;
  const videoByTarget = new Map(targets.map((s,i)=>[s,videos[i]]));
  const visibility = new Map();
  let owner = null, modal = false;
  function refresh() {
    const next = document.hidden || modal || reduced.matches || postersOnly ? null :
      targets.filter(s => (visibility.get(s)||0) >= .35).sort((a,b)=>visibility.get(b)-visibility.get(a))[0] || null;
    const video = videoByTarget.get(next) || null;
    if (video === owner) return;
    owner = video;
    for (const v of videos) if (v !== video) v.pause();
    if (!video || video.dataset.failed || (video.id==='gate' && video.ended)) return;
    if (!video.src) {
      video.src = 'assets/'+video.dataset.media+(portrait.matches ? '-mobile' : '')+'.mp4';
      video.preload = 'auto';
    }
    video.play().catch(error=>{if(error?.name==='AbortError'||owner!==video||document.hidden||modal)return;video.dataset.failed='true';video.classList.add('failed');if(video.id==='gate')window.dispatchEvent(new Event('tochka:gate-failed'));});
  }
  for (const v of videos) {
    if(v.dataset.poster) v.poster=v.dataset.poster;
    v.addEventListener('error',()=>{v.classList.add('failed');v.dataset.failed='true';});
    v.addEventListener('playing',()=>{if(owner!==v || document.hidden || modal)v.pause();});
  }
  const observer = new IntersectionObserver(entries=>{
    for(const e of entries) visibility.set(e.target,e.intersectionRatio);
    refresh();
  },{threshold:[0,.35,.6,1]});
  targets.forEach(s=>observer.observe(s));
  const about = new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting){
      $('.about-art').style.setProperty('--landscape','url("assets/about-landscape.png")');
      about.disconnect();
    }
  },{rootMargin:'150px'});
  about.observe($('#about'));
  $('.immersion-stage').style.setProperty('--scene-poster','url("assets/immersion-poster.webp")');
  $('.gate-environment').style.setProperty('--scene-poster','url("assets/beyond-first.webp")');
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('tochka:modal',e=>{modal=e.detail.open;refresh();});
  window.addEventListener('pagehide',()=>{owner=null;videos.forEach(v=>v.pause());});
  window.addEventListener('pageshow',refresh);
  reduced.addEventListener('change',refresh);
})();
