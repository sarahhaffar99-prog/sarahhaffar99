// Sync between your devices through Firebase: sign in once with Google and changes follow you.
// Everything is merged on the device: local first, so it works offline.
// Cloud layout: users/{uid}/data/main = {at,ver,lineage,n}; users/{uid}/data/c0..c(n-1) = the data as text.
const CHUNK=200000;   // characters per document, safely under Firestore's 1 MiB limit
let syncState={busy:false,error:''}, syncInfo=null, syncTimer=null;   // syncInfo: {on,backend,uid,at,base,ver,conflicts}
let fb=null, fbLoading=null, fbUser=null, fbWatch=null, remoteVer=null, syncAgain=false;
const freshSync = () => ({on:false,backend:'fb',uid:'',at:0,base:null,ver:'',conflicts:[]});
const loadSyncInfo = async () => { const x=await DB.get('sync'); syncInfo=x&&x.backend==='fb'?x:freshSync(); };
const saveSyncInfo = () => DB.set(syncInfo,'sync');

// The library ships with the app and is only loaded when sync is used.
function loadFirebase() {
  if (fb) return Promise.resolve(fb);
  const add=n=>new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=`js/vendor/firebase-${n}-compat.js`; s.onload=res; s.onerror=()=>{s.remove(); rej(new Error('load'));}; document.head.append(s); });
  return fbLoading ||= add('app').then(()=>add('auth')).then(()=>add('firestore')).then(async()=>{
    const app=firebase.apps.length?firebase.app():firebase.initializeApp(FIREBASE_CONFIG);
    const auth=app.auth(), db=app.firestore();
    await new Promise(res=>{ const stop=auth.onAuthStateChanged(u=>{ fbUser=u; stop(); res(); }); });
    auth.onAuthStateChanged(u=>{ fbUser=u; if(!u) stopWatch(); refreshSync(); });
    return fb={auth,db};
  }).catch(e=>{ fbLoading=null; throw e; });
}
const dataCol = () => fb.db.collection('users').doc(fbUser.uid).collection('data');
function stopWatch() { fbWatch?.(); fbWatch=null; remoteVer=null; }
// Hear about changes from your other devices as they happen.
function watchCloud() {
  if (fbWatch || !fbUser || !syncInfo?.on) return;
  fbWatch=dataCol().doc('main').onSnapshot(s=>{ if(s.metadata.fromCache) return; remoteVer=s.data()?.ver||''; if(remoteVer!==syncInfo.ver) syncNow(false); }, ()=>{ fbWatch=null; });
}

// The part of the state that travels. Device-only things (timer, permissions, Google events) stay put.
function syncPart(s) {
  const p=JSON.parse(JSON.stringify(s)); delete p.timer; delete p.meta; delete p.shown;
  p.cal={imported:p.cal.imported,clientId:p.cal.clientId}; delete p.settings.notif; delete p.settings.wake;
  return p;
}
const same = (a,b) => a===b || (a!==undefined && b!==undefined && JSON.stringify(a)===JSON.stringify(b));
const idOf = x => x && typeof x==='object' ? (x.id??x.uid??x.key??(x.at!==undefined?x.at+'|'+(x.title||x.change||''):undefined)) : undefined;
// Three-way merge: base = what both sides last agreed on. 'mine' is this device, 'theirs' is the cloud copy.
function merge(base,mine,theirs,ctx,path='') {
  if (same(mine,theirs)) return mine;
  if (same(mine,base)) return theirs;
  if (same(theirs,base)) return mine;
  if (mine===undefined) return theirs;          // deleted here but changed there: keep the changed one
  if (theirs===undefined) return mine;
  if (Array.isArray(mine)&&Array.isArray(theirs)) return mergeList(Array.isArray(base)?base:[],mine,theirs,ctx,path);
  if (mine&&theirs&&typeof mine==='object'&&typeof theirs==='object') {
    const out={}, b=base&&typeof base==='object'?base:{};
    for (const k of new Set([...Object.keys(theirs),...Object.keys(mine)])) { const v=merge(b[k],mine[k],theirs[k],ctx,path?path+'.'+k:k); if(v!==undefined) out[k]=v; }
    return out;
  }
  if (/^(water|quran|dhikr|reading|sleep|unlocked)\./.test(path) && typeof mine==='number') return Math.max(mine,theirs);
  if (/^ach\./.test(path)) return Math.min(mine,theirs);
  if (/\.(edited)$/.test(path)) return Math.max(mine,theirs);
  ctx.conflicts.add(path.split('.').slice(0,2).join('.'));
  return ctx.preferMine?mine:theirs;
}
function mergeList(base,mine,theirs,ctx,path) {
  const all=[...base,...mine,...theirs];
  if (!all.every(x=>idOf(x)!==undefined)) {   // plain lists (favorites, unlocked…): treat as sets
    const k=x=>JSON.stringify(x), B=new Set(base.map(k)), M=new Set(mine.map(k)), T=new Set(theirs.map(k)), seen=new Set();
    return [...mine,...theirs].filter(x=>{ const key=k(x); if(seen.has(key)) return false; seen.add(key); return B.has(key)?M.has(key)&&T.has(key):true; });
  }
  const map=l=>new Map(l.map(x=>[idOf(x),x])), B=map(base), M=map(mine), T=map(theirs);
  // keep this device's order unless only the other side reordered
  const order=l=>l.map(idOf).filter(i=>B.has(i)).join(), baseOrder=order(base);
  const [first,second]=order(mine)===baseOrder&&order(theirs)!==baseOrder?[theirs,mine]:[mine,theirs];
  const ids=[...new Set([...first.map(idOf),...second.map(idOf)])], out=[];
  for (const id of ids) {
    const b=B.get(id), m=M.get(id), t=T.get(id);
    // two different versions of one note's text: keep both rather than lose writing
    const words=x=>(x?.html??'')+'|'+(x?.body??'');
    if (path==='notes' && m && t && words(m)!==words(t) && words(m)!==words(b) && words(t)!==words(b))
      out.push({...(ctx.preferMine?t:m),id:String(id).slice(0,40)+'-copy',title:((ctx.preferMine?t:m).title||'Note')+' (other device)'});
    const v=merge(b,m,t,ctx,path+'.'+id);
    if (v!==undefined) out.push(v);
  }
  return [...new Map(out.map(x=>[idOf(x),x])).values()];
}

const readCloud = () => fb.db.runTransaction(async t=>{
  const meta=(await t.get(dataCol().doc('main'))).data(); if(!meta) return null;
  if (meta.deleted) return meta;
  let text='';
  for (let i=0;i<meta.n;i++) text+=(await t.get(dataCol().doc('c'+i))).data()?.text||'';
  return {...meta,state:JSON.parse(text)};
});
// Writes only if the cloud copy is still the one that was merged; otherwise the caller merges again.
function writeCloud(seen, ver, lineage, state) {
  const text=JSON.stringify(state), parts=[];
  for (let i=0;i<text.length;) { let end=Math.min(i+CHUNK,text.length); const c=text.charCodeAt(end-1); if(c>=0xD800&&c<=0xDBFF&&end<text.length) end--; parts.push(text.slice(i,end)); i=end; }
  return fb.db.runTransaction(async t=>{
    const now=(await t.get(dataCol().doc('main'))).data();
    if (now?.deleted || (now?.ver||'')!==seen) return false;
    parts.forEach((p,i)=>t.set(dataCol().doc('c'+i),{text:p}));
    for (let i=parts.length;i<(now?.n||0);i++) t.delete(dataCol().doc('c'+i));
    t.set(dataCol().doc('main'),{app:'donext',at:Date.now(),ver,lineage,n:parts.length});
    return true;
  });
}
const emptyDevice = () => !S.tasks.length&&!S.habits.length&&!S.goals.length&&!S.notes.length&&!S.history.length;
async function syncNow(announce) {
  if (!syncInfo?.on) return;
  if (syncState.busy) { syncAgain=true; return; }
  if (!navigator.onLine) { if(announce) toast('You are offline. Changes will sync later.'); return refreshSync(); }
  syncState={busy:true,error:''}; refreshSync();
  try {
    await loadFirebase();
    if (!fbUser || fbUser.uid!==syncInfo.uid) { if(announce) toast('Please sign in again.'); return; }
    watchCloud(); flushNotes();
    // Nothing new on either side: no need to download.
    if (!announce && remoteVer!==null && remoteVer===syncInfo.ver && syncInfo.base && same(syncPart(S),syncInfo.base)) return;
    let done=false;
    for (let attempt=0; attempt<3 && !done; attempt++) {
      const cloud=await readCloud();
      // Another device asked for the cloud copy to be erased: stop here, never upload it again.
      if (cloud?.deleted) { await signOutSync(); render(); toast('Sync is off: the cloud data was deleted.'); return; }
      // Merge synchronously from here so nothing typed during the download is lost.
      const conflicts=new Set(), mine=syncPart(S); let merged=mine;
      if (cloud) {
        // Only trust our base if this cloud copy descends from it. Otherwise combine both and delete nothing.
        const trusted=syncInfo.base&&cloud.lineage?.includes(syncInfo.ver);
        // With no shared history, compare against factory defaults: an untouched setting never beats a chosen one.
        const base=trusted?syncInfo.base:syncPart(DEFAULTS());
        merged=merge(base,mine,syncPart(cleanState(cloud.state)),{conflicts,preferMine:(trusted||!emptyDevice())&&(S.meta.changedAt||0)>(cloud.at||0)});
      }
      const next=cleanState({...S,...merged,settings:{...S.settings,...merged.settings},cal:{...S.cal,...merged.cal}});
      next.meta=S.meta; next.timer=S.timer; next.shown=S.shown;
      const changedHere=!same(syncPart(next),mine), noteChanged=swapState(next);
      // through the save queue, so an older pending save cannot overwrite the merge
      if (changedHere) { const snap=JSON.parse(JSON.stringify(S)); await (saving=saving.then(()=>DB.set(snap))); channel?.postMessage('saved'); applyTheme(); syncAutoReminders(); if (!$('#sheet') && (editingNote() ? noteChanged : !document.activeElement?.matches('input,textarea,select'))) render(); }
      const upload=syncPart(S); let ver=cloud?.ver||'';
      if (!cloud || !same(upload,syncPart(cleanState(cloud.state)))) {
        const fresh=uid();
        if (!await writeCloud(ver, fresh, [...(cloud?.lineage||[]).slice(-100),fresh], upload)) continue;
        ver=fresh;
      }
      syncInfo.ver=remoteVer=ver; syncInfo.base=upload; syncInfo.at=Date.now();
      if (conflicts.size) syncInfo.conflicts=[{at:Date.now(),items:[...conflicts].slice(0,20)},...syncInfo.conflicts].slice(0,5);
      await saveSyncInfo(); done=true;
    }
    if (!done) throw new Error('Your other device is saving at the same time. Try again in a moment.');
    if (announce) toast('Synced');
  } catch(e) { syncState.error=syncError(e); if(announce) toast(syncState.error); }
  finally { syncState.busy=false; refreshSync(); if(syncAgain){ syncAgain=false; noteChange(); } }
}
function syncError(e) {
  if (e.code==='permission-denied') return 'The database refused access. Its security rules need to be published.';
  if (e.code==='resource-exhausted') return 'The free daily limit is used up. Sync will work again tomorrow.';
  if (e.code==='unavailable' || e.message==='load') return 'Could not reach the sync service.';
  if (e.code==='not-found') return 'The sync database has not been created yet.';
  return e.message||'Sync failed.';
}
function popupError(e) {
  return e.code==='auth/popup-blocked'?'Your browser blocked the sign-in window.':
    e.code==='auth/popup-closed-by-user'||e.code==='auth/cancelled-popup-request'?'Sign-in was not completed.':
    e.code==='auth/unauthorized-domain'?'This web address is not allowed to sign in yet.':
    e.code==='auth/network-request-failed'?'Sign-in needs internet.':'Sign-in failed: '+(e.code||e.message);
}
const google_ = () => { const p=new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({prompt:'select_account'}); return p; };
// Must run directly from a tap, or the Google pop-up is blocked.
function signInSync() {
  if (!fb) { loadFirebase().then(()=>toast('Ready. Tap once more.')).catch(()=>toast('Sign-in needs internet.')); return; }
  fb.auth.signInWithPopup(google_()).then(async r=>{
    fbUser=r.user; stopWatch();
    if (syncInfo.uid!==r.user.uid) syncInfo={...freshSync(),uid:r.user.uid};
    syncInfo.on=true; await saveSyncInfo(); render(); syncNow(true);
  }).catch(e=>toast(popupError(e)));
}
// Removes the cloud copy and the sign-in account. What is on this device stays.
async function deleteCloud() {
  const meta=(await dataCol().doc('main').get({source:'server'})).data(), batch=fb.db.batch();
  for (let i=0;i<(meta?.n||0);i++) batch.delete(dataCol().doc('c'+i));
  batch.set(dataCol().doc('main'),{app:'donext',deleted:true,ver:uid(),at:Date.now()});   // empty marker so other devices stop
  await batch.commit();
  await fbUser.delete();
}
function askDeleteCloud() {
  sheet('Delete your cloud data?','<p>This erases your synced copy and your sign-in account. Data on this device stays. Google will ask you to sign in once more to confirm.</p><div class="row"><button class="btn ghost" data-a="close">Cancel</button><button class="btn danger" id="yes">Delete</button></div>',
    el=>$('#yes',el).onclick=()=>fbUser.reauthenticateWithPopup(google_()).then(async()=>{
      syncInfo.on=false; clearTimeout(syncTimer); stopWatch(); await deleteCloud();
      syncInfo=freshSync(); await saveSyncInfo(); closeSheet(()=>{ render(); toast('Cloud data deleted'); });
    }).catch(async e=>{ syncInfo.on=true; toast(e.code?.startsWith('auth/')?popupError(e):syncError(e)); }));
}
// Called after every save: upload a few seconds later.
function noteChange() {
  if (!syncInfo?.on) return;
  clearTimeout(syncTimer); syncTimer=setTimeout(()=>syncNow(false),5000);
}
const signedOut = () => fb && (!fbUser || fbUser.uid!==syncInfo.uid);
function syncStatus() {
  if (!syncInfo?.on) return 'Off. Your data is only on this device.';
  if (syncState.busy) return 'Syncing…';
  if (!navigator.onLine) return 'Offline. Changes are saved here and will sync later.';
  if (signedOut()) return 'Signed out. Sign in again to keep syncing.';
  if (syncState.error) return 'Problem: '+syncState.error;
  return !syncInfo.base||!same(syncPart(S),syncInfo.base)?'Changes waiting to upload.':'Up to date.';
}
function refreshSync() { const a=$('#syncstat'), b=$('#synclast'); if(a) a.textContent=syncStatus(); if(b) b.textContent=syncInfo?.at?'Last synced: '+fmtWhen(syncInfo.at):'Never synced'; }
function viewSync() {
  loadFirebase().then(refreshSync).catch(()=>{});
  const on=syncInfo?.on, c=syncInfo?.conflicts?.[0];
  return `<div class="card"><h3>Sync status</h3><p id="syncstat">${esc(syncStatus())}</p><p class="muted" id="synclast">${syncInfo?.at?'Last synced: '+fmtWhen(syncInfo.at):'Never synced'}</p>
    ${on&&!signedOut()?'<button class="btn primary wide" data-a="sync-now">Sync now</button>':'<button class="btn primary wide" data-a="sync-signin">Sign in with Google to sync</button>'}
    ${on?'<button class="btn wide" data-a="sync-off">Sign out on this device</button><button class="btn wide" data-a="sync-delete">Delete my cloud data</button>':''}
    ${c?`<p class="muted">Both devices changed the same thing on ${fmtWhen(c.at)} (${esc(c.items.join(', '))}). The most recent device was kept. Notes keep both versions.</p>`:''}</div>
  <div class="card"><h3>How it works</h3><p class="muted">Sign in with the same Google account on your phone and computer. Your tasks, habits, goals, notes and progress are then copied to NextMark's online database (Google Firebase), where only your account can read them.</p><p><a href="privacy.html">Privacy policy</a></p></div>`;
}
async function signOutSync() {
  clearTimeout(syncTimer); stopWatch(); syncInfo=freshSync(); await saveSyncInfo();
  try { await loadFirebase(); await fb.auth.signOut(); } catch {}
}
const SYNC_ACTIONS={
  'sync-signin':()=>signInSync(),
  'sync-now':()=>syncNow(true),
  'sync-off':()=>confirmSheet('Sign out here?','Data stays on this device and in the cloud.','Sign out',async()=>{ await signOutSync(); render(); }),
  'sync-delete':()=>{ if(!fb) return loadFirebase().then(()=>toast('Ready. Tap once more.')).catch(()=>toast('This needs internet.')); if(signedOut()) return toast('Sign in first.'); askDeleteCloud(); }
};
addEventListener('online',()=>syncNow(false)); addEventListener('offline',refreshSync);
