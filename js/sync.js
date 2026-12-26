// Sync between your devices through your own Google Drive (a hidden app folder). No NextMark server.
// Everything is merged on the device: local first, so it works offline.
const DSCOPE='https://www.googleapis.com/auth/drive.appdata', DFILE='donext-sync.json';
const dstore={ get(){ try{return JSON.parse(localStorage.getItem('donext-dtoken'));}catch{return null;} }, set(v){ try{ v?localStorage.setItem('donext-dtoken',JSON.stringify(v)):localStorage.removeItem('donext-dtoken'); }catch{} } };
const dtoken = () => { const x=dstore.get(); return x&&x.exp>Date.now()+30000?x.t:null; };
let syncState={busy:false,error:''}, syncInfo=null, syncTimer=null;   // syncInfo: {on,at,base,ver,conflicts,dirty}
const loadSyncInfo = async () => { syncInfo=await DB.get('sync') || {on:false,at:0,base:null,ver:'',conflicts:[],dirty:false}; };
const saveSyncInfo = () => DB.set(syncInfo,'sync');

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
    if (path==='notes' && m && t && m.body!==t.body && m.body!==b?.body && t.body!==b?.body)
      out.push({...(ctx.preferMine?t:m),id:String(id).slice(0,40)+'-copy',title:((ctx.preferMine?t:m).title||'Note')+' (other device)'});
    const v=merge(b,m,t,ctx,path+'.'+id);
    if (v!==undefined) out.push(v);
  }
  return [...new Map(out.map(x=>[idOf(x),x])).values()];
}

async function dfetch(url, opts={}) {
  const r=await fetch(url,{...opts,headers:{Authorization:'Bearer '+dtoken(),...opts.headers}});
  if (r.status===401) { dstore.set(null); throw new Error('signin'); }
  if (!r.ok) { const j=await r.json().catch(()=>({})); throw new Error(j.error?.message||'Google Drive error '+r.status); }
  return r;
}
const driveList = async () => (await (await dfetch('https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&orderBy=createdTime&fields=files(id,version)&q='+encodeURIComponent(`name='${DFILE}'`))).json()).files||[];
const driveRead = async id => (await dfetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`)).json();
async function driveWrite(id, doc) {
  if (id) return dfetch(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=media`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(doc)});
  const b='donext'+uid(), body=`--${b}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify({name:DFILE,parents:['appDataFolder']})}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(doc)}\r\n--${b}--`;
  return dfetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body});
}
const emptyDevice = () => !S.tasks.length&&!S.habits.length&&!S.goals.length&&!S.notes.length&&!S.history.length;
async function syncNow(announce) {
  if (syncState.busy || !syncInfo?.on) return;
  if (!navigator.onLine) { if(announce) toast('You are offline. Changes will sync later.'); return refreshSync(); }
  if (!dtoken()) { if(announce) signInSync(); return refreshSync(); }
  syncState={busy:true,error:''}; refreshSync(); flushNotes();
  try {
    const files=await driveList(), docs=[];
    for (const file of files) docs.push({...await driveRead(file.id),_id:file.id});
    if (docs.some(d=>d.app!=='donext'||!d.state)) throw new Error('The sync file in Drive is not readable.');
    // Merge synchronously from here so nothing typed during the download is lost.
    const conflicts=new Set(); let mine=syncPart(S), merged=mine;
    docs.forEach((d,i)=>{
      // Only trust our base if this cloud copy descends from it. Otherwise combine both and delete nothing.
      const trusted=i===0&&syncInfo.base&&d.lineage?.includes(syncInfo.ver);
      // With no shared history, compare against factory defaults: an untouched setting never beats a chosen one.
      const base=trusted?syncInfo.base:syncPart(DEFAULTS());
      const theirs=syncPart(cleanState(d.state));
      merged=merge(base,merged,theirs,{conflicts,preferMine:(trusted||!emptyDevice())&&(S.meta.changedAt||0)>(d.at||0)});
    });
    const next=cleanState({...S,...merged,settings:{...S.settings,...merged.settings},cal:{...S.cal,...merged.cal}});
    next.meta=S.meta; next.timer=S.timer; next.shown=S.shown;
    const changedHere=!same(syncPart(next),mine); S=next;
    // through the save queue, so an older pending save cannot overwrite the merge
    if (changedHere) { const snap=JSON.parse(JSON.stringify(S)); await (saving=saving.then(()=>DB.set(snap))); channel?.postMessage('saved'); }
    const upload=syncPart(S), main=docs[0];
    if (!main || docs.length>1 || !same(upload,syncPart(cleanState(main.state)))) {
      const ver=uid(), doc={app:'donext',at:Date.now(),ver,lineage:[...(main?.lineage||[]).slice(-100),ver],state:upload};
      await driveWrite(main?._id,doc);
      for (const extra of docs.slice(1)) await dfetch('https://www.googleapis.com/drive/v3/files/'+extra._id,{method:'DELETE'});
      syncInfo.ver=ver;
    } else syncInfo.ver=main.ver;
    syncInfo.base=upload; syncInfo.at=Date.now();
    if (conflicts.size) syncInfo.conflicts=[{at:Date.now(),items:[...conflicts].slice(0,20)},...syncInfo.conflicts].slice(0,5);
    await saveSyncInfo();
    if (changedHere) { applyTheme(); syncAutoReminders(); if (!$('#sheet') && !document.activeElement?.matches('input,textarea,select')) render(); }
    if (announce) toast('Synced');
  } catch(e) { syncState.error=e.message==='signin'?'':e.message==='Failed to fetch'?'Could not reach Google.':e.message; if(announce) toast(syncState.error||'Tap Sync now to sign in again.'); }
  finally { syncState.busy=false; refreshSync(); }
}
// Must run directly from a tap, or the Google pop-up is blocked.
function signInSync() {
  if (!googleId()) return toast('Paste your Google client ID first.');
  if (!self.google?.accounts?.oauth2) { loadGis().then(()=>toast('Ready. Tap once more.')).catch(()=>toast('Google sign-in needs internet.')); return; }
  google.accounts.oauth2.initTokenClient({client_id:googleId(),scope:DSCOPE,
    callback:async r=>{ if(r.error) return toast('Google sign-in failed: '+r.error);
      if (!google.accounts.oauth2.hasGrantedAllScopes(r,DSCOPE)) return toast('Drive access was not allowed, so nothing can sync.');
      dstore.set({t:r.access_token,exp:Date.now()+(+r.expires_in||3600)*1000}); syncInfo.on=true; await saveSyncInfo(); syncNow(true); },
    error_callback:e=>toast(e.type==='popup_failed_to_open'?'Your browser blocked the sign-in window.':'Sign-in was not completed.')}).requestAccessToken();
}
// Called after every save: upload a little later, if signed in.
function noteChange() {
  if (!syncInfo?.on) return;
  clearTimeout(syncTimer); syncTimer=setTimeout(()=>syncNow(false),20000);
}
function syncStatus() {
  if (!syncInfo?.on) return 'Off. Your data is only on this device.';
  if (syncState.busy) return 'Syncing…';
  if (!navigator.onLine) return 'Offline. Changes are saved here and will sync later.';
  if (!dtoken()) return 'Signed out (Google sign-in lasts about an hour). Tap Sync now.';
  if (syncState.error) return 'Problem: '+syncState.error;
  return !syncInfo.base||!same(syncPart(S),syncInfo.base)?'Changes waiting to upload.':'Up to date.';
}
function refreshSync() { const a=$('#syncstat'), b=$('#synclast'); if(a) a.textContent=syncStatus(); if(b) b.textContent=syncInfo?.at?'Last synced: '+fmtWhen(syncInfo.at):'Never synced'; }
function viewSync() {
  if (googleId()) loadGis().catch(()=>{});
  const on=syncInfo?.on, c=syncInfo?.conflicts?.[0];
  return `<div class="card"><h3>Sync status</h3><p id="syncstat">${esc(syncStatus())}</p><p class="muted" id="synclast">${syncInfo?.at?'Last synced: '+fmtWhen(syncInfo.at):'Never synced'}</p>
    ${googleId()?`<button class="btn primary wide" data-a="sync-now">${on?'Sync now':APP_GOOGLE_CLIENT_ID?'Sign in with Google to sync':'Turn on sync'}</button>`:''}
    ${on?'<button class="btn wide" data-a="sync-off">Turn off on this device</button>':''}
    ${c?`<p class="muted">Both devices changed the same thing on ${fmtWhen(c.at)} (${esc(c.items.join(', '))}). The most recent device was kept. Notes keep both versions.</p>`:''}</div>
  ${APP_GOOGLE_CLIENT_ID?'':`<div class="card"><h3>Set up (optional)</h3><p class="muted">NextMark works fully without sync.</p><details ${S.cal.clientId?'open':''}><summary>Advanced setup, on a computer</summary><ol class="steps"><li>Open <a href="https://console.cloud.google.com/" target="_blank" rel="noopener">console.cloud.google.com</a> and create a project (or use your calendar one).</li>
    <li>Search for <b>Google Drive API</b> and tap <b>Enable</b>.</li><li>In <b>Google Auth Platform</b>, fill in Branding, choose <b>External</b>, and add your Gmail as a test user.</li>
    <li>Under <b>Clients</b>, create a <b>Web application</b> client. Under <b>Authorized JavaScript origins</b> add exactly: <code>${esc(location.origin)}</code></li>
    <li>Paste the client ID below on <b>each</b> device, then tap Turn on sync and use the same Google account.</li></ol>
    ${f.text('cid','Client ID',S.cal.clientId,'placeholder="….apps.googleusercontent.com" autocomplete="off" spellcheck="false"')}<button class="btn wide" data-a="cal-save">Save client ID</button>
    <p class="muted">Never paste a client secret. NextMark only gets its own hidden folder in your Drive, not your other files. Turn sync on first on the device that already has your data.</p></details></div>`}`;
}
const SYNC_ACTIONS={
  'sync-now':()=>{ if(!syncInfo.on||!dtoken()) return signInSync(); syncNow(true); },
  'sync-off':()=>confirmSheet('Turn off sync here?','Data stays on this device and in your Drive.','Turn off',async()=>{ dstore.set(null); syncInfo={on:false,at:0,base:null,ver:'',conflicts:[],dirty:false}; await saveSyncInfo(); render(); })
};
addEventListener('online',()=>syncNow(false)); addEventListener('offline',refreshSync);
