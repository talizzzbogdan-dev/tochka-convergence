
(() => {
'use strict';
const $=s=>document.querySelector(s), reduce=matchMedia('(prefers-reduced-motion:reduce)'), conn=navigator.connection;
const disabled=reduce.matches||conn?.saveData||/(^|-)2g$/.test(conn?.effectiveType||'')||new URLSearchParams(location.search).has('no-video');
const intro=$('#point-intro');
let seen=false;try{seen=sessionStorage.getItem('tochka-point-v4')==='1'}catch{}
if(!seen&&!reduce.matches&&!location.hash){
  intro.hidden=false;intro.removeAttribute('aria-hidden');
  const start=performance.now();let done=0,closed=false,timer;
  const finish=()=>{if(closed)return;closed=true;clearTimeout(timer);intro.classList.add('leaving');try{sessionStorage.setItem('tochka-point-v4','1')}catch{}setTimeout(()=>{intro.hidden=true;intro.setAttribute('aria-hidden','true')},470)};
  const update=()=>{if(closed)return;const progress=done/2;intro.style.setProperty('--point',progress);$('#point-progress').textContent=String(Math.round(progress*100)).padStart(3,'0')+'%';if(done===2){intro.classList.add('ready');setTimeout(finish,Math.max(450,1700-(performance.now()-start)))}};
  const settled=()=>{done++;update()};
  const poster=new Image();poster.onload=poster.onerror=settled;poster.src='assets/hero-poster.webp';
  Promise.resolve(document.fonts?.ready).then(settled,settled);
  timer=setTimeout(finish,3000);$('#point-skip').addEventListener('click',finish,{once:true});
}

// Native final video; no scroll listener, canvas, frame cache or seek.
if(disabled)return;
const section=$('#contact'),stage=$('.finale-stage'),video=$('#gate');
const contact=$('.contact-copy'),signature=$('#signature'),quick=$('.finale-quick'),options=$('#contact-options');
let complete=false;
function reveal(){
  if(complete||!options.hidden)return;
  complete=true;stage.classList.add('signature-visible');
  contact.inert=true;signature.inert=false;quick.inert=false;
}
document.documentElement.classList.add('gate-native');
signature.inert=true;quick.inert=true;
video.loop=false;
video.addEventListener('timeupdate',()=>{if(video.currentTime>=Math.min(7,video.duration*.72))reveal()});
video.addEventListener('ended',reveal);
video.addEventListener('error',()=>{if(options.hidden)reveal()});
window.addEventListener('tochka:gate-failed',reveal);
new MutationObserver(()=>{if(!options.hidden&&complete){complete=false;stage.classList.remove('signature-visible');contact.inert=false;signature.inert=true;quick.inert=true}else if(options.hidden&&(video.ended||video.currentTime>=7||video.dataset.failed))reveal()}).observe(options,{attributes:true,attributeFilter:['hidden']});
})();
