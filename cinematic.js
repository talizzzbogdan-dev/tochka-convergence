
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
if(disabled)return;
const section=$('#contact'),stage=$('.finale-stage'),canvas=$('#gate-canvas'),ctx=canvas.getContext('2d',{alpha:false});
const contact=$('.contact-copy'),signature=$('#signature'),quick=$('.finale-quick');
const clamp=x=>Math.max(0,Math.min(1,x));
function overlays(p){const a=1-clamp((p-.08)/.23),b=clamp((p-.79)/.17);stage.style.setProperty('--contact-alpha',a);stage.style.setProperty('--sig-alpha',b);stage.style.setProperty('--shade-alpha',Math.max(.18,a,b*.4));contact.inert=a<.15;signature.inert=b<.75;quick.inert=b<.75;}
if(!ctx)return;
overlays(0);
document.documentElement.classList.add('gate-enabled');
const ready=new Map(),pending=new Map(),failed=new Set();let wanted=0,shown=-1,active=false,scheduled=false,modal=false,lastSheet=-1;
function draw(){
  if(!active||document.hidden||modal)return;
  const sheet=Math.floor(wanted/8),img=ready.get(sheet);
  if(!img||wanted===shown)return;
  const slot=wanted%8;
  ctx.drawImage(img,(slot%4)*540,Math.floor(slot/4)*960,540,960,0,0,540,960);
  canvas.classList.add('drawn');shown=wanted;
}
function load(i){
  if(i<0||i>9||ready.has(i)||pending.has(i)||failed.has(i)||pending.size>=3)return;
  const img=new Image();pending.set(i,img);img.decoding='async';
  img.onload=()=>{pending.delete(i);if(active&&!document.hidden&&!modal&&Math.abs(i-Math.floor(wanted/8))<=1)ready.set(i,img);if(active&&!document.hidden&&!modal){draw();request()}};
  img.onerror=()=>{pending.delete(i);failed.add(i);if(active&&!document.hidden&&!modal)request()};
  img.src='assets/gate/sheet-'+String(i+1).padStart(2,'0')+'.webp';
}
function request(){if(!active||document.hidden||modal)return;const i=Math.floor(wanted/8);for(const k of ready.keys())if(Math.abs(k-i)>1)ready.delete(k);load(i);load(i+1);load(i-1)}
function tick(){scheduled=false;if(!active||document.hidden||modal)return;const rect=section.getBoundingClientRect(),range=Math.max(1,section.offsetHeight-section.firstElementChild.offsetHeight);const p=clamp(-rect.top/range);wanted=Math.round(clamp((p-.08)/.78)*79);overlays(p);const i=Math.floor(wanted/8);if(i!==lastSheet){lastSheet=i;request()}draw()}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(tick)}}
const observer=new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active)schedule();else{ready.clear();lastSheet=-1}}, {rootMargin:'250px'});
observer.observe(section);
window.addEventListener('pagehide',()=>{ready.clear();lastSheet=-1});window.addEventListener('pageshow',()=>{if(active)schedule()});window.addEventListener('scroll',()=>{if(active)schedule()},{passive:true});window.addEventListener('resize',schedule,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){ready.clear();lastSheet=-1}else if(active)schedule()});
window.addEventListener('tochka:modal',e=>{modal=e.detail.open;if(modal){ready.clear();lastSheet=-1}else if(active)schedule()});
})();
