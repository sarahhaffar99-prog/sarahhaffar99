// Reminders while NextMark is closed. Only used when the person turns it on for this device.
// The reminder names and times are sent to the reminder service, which pushes them back when due.
const PUSH_KEY='nm-push';
const pushSupported = () => !!(PUSH_URL && 'serviceWorker' in navigator && 'PushManager' in self && 'Notification' in self);
let pushState=(()=>{ try { return JSON.parse(localStorage.getItem(PUSH_KEY))||{}; } catch { return {}; } })();
const savePush = () => { try { localStorage.setItem(PUSH_KEY,JSON.stringify(pushState)); } catch {} };
const pushOn = () => !!pushState.on && self.Notification?.permission==='granted';

// The next 60 times anything should ring, at most two months ahead.
function pushItems() {
  const now=Date.now(), end=now+60*864e5, out=[];
  for (const r of S.reminders) {
    if (!r.enabled) continue;
    const add=at=>out.push({id:r.id,at,title:r.title});
    if (r.snoozeUntil>now) add(r.snoozeUntil);
    let t=r.next, n=0;
    while (t && t<=end && n<30) {
      if (t>now && !(dkey(new Date(t))===dkey() && handled(r))) { add(t); n++; }
      if (r.repeat.type==='none') break;
      const nx=nextOccurrence(parseKey(r.date,r.time),r.repeat,new Date(t)); t=nx?+nx:null;
    }
  }
  return out.sort((a,b)=>a.at-b.at).slice(0,60);
}
async function pushCall(path, body) {
  const res=await fetch(PUSH_URL+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true}:{cache:'no-store'});
  if (!res.ok) throw new Error('Reminder service error '+res.status);
  return res.json();
}
const keyBytes = s => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function subscription(create) {
  const reg=await navigator.serviceWorker.ready;
  let sub=await reg.pushManager.getSubscription();
  if (!sub && create) sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes((await pushCall('/key')).key)});
  return sub;
}
let pushT, pushing=Promise.resolve();
function pushSoon(delay=3000) { if (!pushState.on) return; clearTimeout(pushT); pushT=setTimeout(pushNow,delay); }
function pushNow() {
  clearTimeout(pushT);
  return pushing=pushing.then(async()=>{
    if (!pushSupported() || !pushOn()) return;
    const sub=await subscription(true); if (!sub) return;
    const items=pushItems(), sig=sub.endpoint+JSON.stringify(items);
    // send only when something changed, and once a day so the device is not treated as abandoned
    if (sig===pushState.sig && Date.now()-pushState.at<864e5) return;
    await pushCall('/sync',{subscription:sub.toJSON(),items});
    pushState.sig=sig; pushState.at=Date.now(); savePush();
  }).catch(e=>console.warn(e));
}
async function pushTurnOn() {
  if (!pushSupported()) return toast('This browser cannot do this. On iPhone, add NextMark to the Home Screen first.');
  await askNotifications(true);
  if (Notification.permission!=='granted') return;
  try {
    if (!await subscription(true)) throw new Error('No subscription');
    pushState={on:true}; savePush(); await pushNow();
    if (!pushState.sig) throw new Error('Not saved');
    render(); toast('Reminders will arrive even when NextMark is closed.');
  } catch(e) { console.warn(e); pushState={}; savePush(); render(); toast('Could not turn this on. Check your internet and try again.'); }
}
async function pushTurnOff(quiet) {
  clearTimeout(pushT); const was=pushState.on; pushState={}; savePush();
  if (!was || !pushSupported()) return;
  try { const sub=await subscription(false); if (sub) { await pushCall('/remove',{subscription:sub.toJSON()}); await sub.unsubscribe(); } } catch(e) { console.warn(e); }
  if (!quiet) { render(); toast('Closed-app reminders are off.'); }
}
function pushCard() {
  if (!PUSH_URL) return '';
  return pushOn()
    ? `<div class="card note"><b>Reminders arrive even when NextMark is closed</b><p>They can be up to a minute late, and need internet. Open NextMark now and then so it can plan the next ones.</p><button class="btn" data-a="push-off">Turn off on this device</button></div>`
    : `<div class="card note"><b>Reminders ring while NextMark is open</b><p>Want them when it is closed too? Your reminder names and times are then stored by our reminder service until they are sent. <a href="privacy.html">Privacy</a></p><button class="btn primary" data-a="push-on">Turn on for this device</button></div>`;
}
addEventListener('online',()=>pushSoon(500));
document.addEventListener('visibilitychange',()=>{ if (document.hidden && pushState.on) pushNow(); });
