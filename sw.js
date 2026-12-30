// Bump VERSION whenever any app file changes, so installed copies update.
const VERSION='donext-v27';
const FILES=['./','index.html','styles.css','fonts/dmsans.woff','manifest.webmanifest','privacy.html','about.html','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','js/vendor/firebase-app-compat.js','js/vendor/firebase-auth-compat.js','js/vendor/firebase-firestore-compat.js',
  ...['config','activities','engine','db','core','tasks','reminders','discover','timers','habits','calendar','home','widgets','extras','fun','next','widgetlib','progress','dash','notes','planner','achievements','insights','ics','sync','polish','push','tour','shell','app'].map(n=>'js/'+n+'.js')];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('donext-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if (e.request.method!=='GET' || new URL(e.request.url).origin!==location.origin) return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('index.html'):Response.error())));
});
// A reminder sent while the app may be closed.
self.addEventListener('push',e=>{
  let d={}; try { d=e.data.json(); } catch {}
  // same tag as the in-app notification, so a reminder never shows twice side by side
  e.waitUntil(self.registration.showNotification(d.title||'Reminder',{body:'Tap to open NextMark',tag:d.id||'reminder',icon:'icons/icon-192.png',badge:'icons/icon-192.png',vibrate:[150,80,150],data:{rem:d.id},actions:[{action:'done',title:'Mark complete'},{action:'snooze',title:'Snooze'}]}));
});
self.addEventListener('notificationclick',e=>{ e.notification.close();
  const hash=e.notification.tag==='timer'?'#timer':'#reminders', rem=e.notification.data?.rem, action=e.action;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async l=>{
    // Mark complete / Snooze: tell the running app. If it is closed, open it on the reminders screen instead.
    if (l[0] && action && rem) { l[0].postMessage({rem,action}); return; }
    if (l[0]) { await l[0].focus(); l[0].postMessage({go:hash}); return; }
    return self.clients.openWindow('./'+hash); }));
});
