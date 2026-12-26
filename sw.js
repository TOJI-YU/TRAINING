const C='workout-v21',FILES=["account.html","ready.js","ready-body.html","ready-weights.html","circuit.js","flexibility.html","lang.js","planorder.js","config.js","cloud.js","app.js", "calisthenics.html", "cardio.html", "exercise-progress.html", "extra.js", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.json", "martial-arts.html", "plan.html", "settings.html", "style.css", "weights.html"];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
addEventListener('activate',e=>e.waitUntil(clients.claim()));
// network first so updates show up; saved copy when offline
addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(location.origin))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('index.html'))});

// training day notification; the browser runs this only when online
async function check(){
  const c=await caches.open('workout-data'),res=await c.match('plan.json');if(!res)return;
  const p=await res.json(),now=new Date(),day=now.getDay(),today=now.toDateString();
  if(p.days&&!p.days.includes(day))return;
  const last=await c.match('last');if(last&&await last.text()===today)return;
  const title=p.titles[day];
  await registration.showNotification('Workout',{body:'Today is a training day'+(title?': '+title:'')+'.',icon:'icon-192.png',tag:'training-day'});
  await c.put('last',new Response(today));
}
addEventListener('periodicsync',e=>{if(e.tag==='training-day')e.waitUntil(check())});
