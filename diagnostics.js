/* Optional laboratory instrumentation; no analytics or network transmission. */
(() => {
 if(!new URLSearchParams(location.search).has('qa'))return;
 const metrics={lcp:null,cls:0,longTasks:0,maxEventDuration:null,frames:0,version:'V3',conditions:{userAgent:navigator.userAgent,viewport:[innerWidth,innerHeight],reducedMotion:matchMedia('(prefers-reduced-motion:reduce)').matches}};
 const output=document.createElement('pre');output.id='qa-metrics';output.hidden=true;document.body.append(output);
 function update(){metrics.resources=performance.getEntriesByType('resource').map(e=>({name:e.name,transferSize:e.transferSize,decodedBodySize:e.decodedBodySize,duration:e.duration}));metrics.videos=[...document.querySelectorAll('video')].map(v=>({media:v.dataset.media,loaded:v.dataset.loaded==='true',paused:v.paused,time:v.currentTime,quality:v.getVideoPlaybackQuality?.().droppedVideoFrames||0,error:v.error?.message||null}));output.textContent=JSON.stringify(metrics);window.TOCHKA_METRICS=metrics;}
 const observe=(type,fn)=>{try{new PerformanceObserver(list=>{list.getEntries().forEach(fn);update();}).observe({type,buffered:true,durationThreshold:16});}catch{}};
 observe('largest-contentful-paint',e=>metrics.lcp=e.startTime);
 observe('layout-shift',e=>{if(!e.hadRecentInput)metrics.cls+=e.value;});
 observe('longtask',()=>metrics.longTasks++);
 observe('event',e=>metrics.maxEventDuration=Math.max(metrics.maxEventDuration||0,e.duration));
 document.addEventListener('visibilitychange',update);window.addEventListener('load',update);window.addEventListener('scroll',()=>{clearTimeout(window._qaTimer);window._qaTimer=setTimeout(update,250);},{passive:true});update();
})();
