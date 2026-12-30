// Google Calendar, straight from the browser. No server and no secret: the person supplies their own OAuth client ID.
const GSCOPES='https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.calendarlist.readonly';
const GAPI='https://www.googleapis.com/calendar/v3';
let tokenClient=null, gisLoading=null, syncing=false, pendingAfterAuth=null;
const store = { get(){ try{return JSON.parse(localStorage.getItem('donext-gtoken'));}catch{return null;} }, set(v){ try{ v?localStorage.setItem('donext-gtoken',JSON.stringify(v)):localStorage.removeItem('donext-gtoken'); }catch{} } };
const token = () => { const x=store.get(); return x && x.exp>Date.now()+30000 ? x.t : null; };

function loadGis() {
  if (self.google?.accounts?.oauth2) return Promise.resolve();
  return gisLoading ||= new Promise((res,rej)=>{ const s=document.createElement('script'); s.src='https://accounts.google.com/gsi/client'; s.async=true;
    s.onload=res; s.onerror=()=>{gisLoading=null; s.remove(); rej(new Error('offline'));}; document.head.append(s); });
}
// Must be called directly from a tap, or the sign-in popup is blocked.
function connectCalendar(then) {
  if (!googleId()) return toast('Paste your Google client ID first.');
  if (!self.google?.accounts?.oauth2) { loadGis().then(()=>toast('Ready. Tap once more.')).catch(()=>toast('Google sign-in needs internet.')); return; }
  pendingAfterAuth=then||null;
  tokenClient = google.accounts.oauth2.initTokenClient({ client_id:googleId(), scope:GSCOPES,
    callback: r => {
      if (r.error) return toast('Google sign-in failed: '+r.error);
      store.set({t:r.access_token, exp:Date.now()+(+r.expires_in||3600)*1000});
      S.cal.connected=true; save(); const f=pendingAfterAuth; pendingAfterAuth=null; f?f():syncCalendar(true);
    },
    error_callback: e => toast(e.type==='popup_failed_to_open'?'Your browser blocked the sign-in window.':'Sign-in was not completed.') });
  tokenClient.requestAccessToken();
}
async function gfetch(path, opts={}) {
  const r=await fetch(GAPI+path,{...opts,headers:{Authorization:'Bearer '+token(),...(opts.body?{'Content-Type':'application/json'}:{})}});
  if (r.status===401) { store.set(null); throw new Error('Sign-in expired. Tap Refresh.'); }
  const j=await r.json().catch(()=>({}));
  if (!r.ok) throw new Error(j.error?.message||'Google Calendar error '+r.status);
  return j;
}
const mapEvent = (e,cal) => ({ id:e.id, title:e.summary||'(No title)', start:e.start.dateTime||e.start.date, end:e.end.dateTime||e.end.date, allDay:!e.start.dateTime,
  where:e.location||'', link:/^https:\/\//.test(e.htmlLink||'')?e.htmlLink:'', busy:e.transparency!=='transparent', cal });
async function syncCalendar(announce) {
  if (syncing || !token()) return; syncing=true;
  try {
    const range=new URLSearchParams({singleEvents:'true',orderBy:'startTime',maxResults:'250',timeMin:addDays(parseKey(dkey()),-7).toISOString(),timeMax:addDays(parseKey(dkey()),60).toISOString()});
    let cals=(await gfetch('/users/me/calendarList')).items?.filter(c=>c.selected||c.primary)||[];
    if (!cals.length) cals=[{id:'primary'}];
    const all=[];
    for (const c of cals) {
      let page='';
      do { const j=await gfetch('/calendars/'+encodeURIComponent(c.id)+'/events?'+range+(page?'&pageToken='+encodeURIComponent(page):''));
        for (const e of j.items||[]) if (e.status!=='cancelled') all.push(mapEvent(e,c.summary||'')); page=j.nextPageToken||''; } while(page);
    }
    S.cal.events=all.sort((a,b)=>new Date(evStart(a))-new Date(evStart(b))); S.cal.synced=Date.now(); save();
    if (!$('#sheet') && !document.activeElement?.matches('input,textarea,select')) render();
    if (announce) toast('Calendar updated: '+all.length+' events');
  } catch(e) { if (announce) toast(e.message==='Failed to fetch'?'You are offline. Showing saved events.':e.message); }
  finally { syncing=false; }
}
function autoSync() { if (S.cal.connected && token() && Date.now()-(S.cal.synced||0)>3e5) syncCalendar(false); }
async function disconnectCalendar() {
  const t=token(); if (t && self.google?.accounts?.oauth2) google.accounts.oauth2.revoke(t,()=>{});
  store.set(null); S.cal={...S.cal,connected:false,events:[],synced:0}; commit('Calendar disconnected');
}

// ---------- reading events ----------
const evStart = e => e.allDay ? parseKey(e.start) : new Date(e.start);
const evEnd = e => e.allDay ? parseKey(e.end) : new Date(e.end);
const eventsOn = k => allEvents().filter(e=>evStart(e)<addDays(parseKey(k),1) && evEnd(e)>parseKey(k));
const evTime = e => e.allDay?'All day':new Date(e.start).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})+' – '+new Date(e.end).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
// Minutes until the next busy, timed event in the coming 8 hours.
function freeTime(now=new Date()) {
  const timed=allEvents().filter(e=>!e.allDay&&e.busy);
  const cur=timed.find(e=>new Date(e.start)<=now&&new Date(e.end)>now); if (cur) return {busy:cur};
  const next=timed.find(e=>new Date(e.start)>now && new Date(e.start)-now<288e5);
  return next?{mins:Math.floor((new Date(next.start)-now)/60000),next}:{};
}

// ---------- adding events ----------
function eventForm(preset={}) {
  const soon=new Date(Date.now()+36e5);
  const p={title:'',date:dkey(soon),time:pad(soon.getHours())+':00',mins:60,where:'',...preset};
  sheet('New calendar event',`<form>${f.text('title','Title',p.title,'required maxlength="200"')}
    <div class="two">${f.text('date','Date',p.date,'type="date" required')}${f.text('time','Start (empty = all day)',p.time,'type="time"')}</div>
    ${f.sel('mins','Length',p.mins,[...new Set([15,30,45,60,90,120,180,+p.mins])].sort((a,b)=>a-b).map(m=>[m,m+' min']))}${f.text('where','Location',p.where)}
    <button class="btn primary wide" type="submit">${S.cal.connected?'Add to Google Calendar':'Open in Google Calendar'}</button></form>
    ${S.cal.connected?'':'<p class="muted">Connect your calendar in the Calendar screen to add events without leaving NextMark.</p>'}`, el=>{
    $('form',el).onsubmit=ev=>{ ev.preventDefault(); const d=Object.fromEntries(new FormData(ev.target));
      const s=parseKey(d.date,d.time||'00:00'), e=d.time?new Date(+s+d.mins*60000):addDays(s,1);
      if (!S.cal.connected) {
        const fmt=x=>d.time?stamp(x):stamp(x).slice(0,8);
        open('https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:d.title,dates:fmt(s)+'/'+fmt(e),location:d.where}),'_blank','noopener');
        return closeSheet();
      }
      const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
      const body={summary:d.title,location:d.where, start:d.time?{dateTime:s.toISOString(),timeZone:zone}:{date:dkey(s)}, end:d.time?{dateTime:e.toISOString(),timeZone:zone}:{date:dkey(e)}};
      const send=async()=>{ try { const j=await gfetch('/calendars/primary/events',{method:'POST',body:JSON.stringify(body)});
          S.cal.events.push(mapEvent(j,'')); S.cal.events.sort((a,b)=>evStart(a)-evStart(b)); closeSheet(()=>commit('Added to your calendar')); }
        catch(err) { toast('Not added: '+(err.message==='Failed to fetch'?'you are offline.':err.message)); } };
      token()?send():connectCalendar(send);
    };
  });
}
function eventICS(d) {
  const s=parseKey(d.date,d.time||'00:00'), e=d.time?new Date(+s+d.mins*60000):addDays(s,1), t=v=>String(v).replace(/\\/g,'\\\\').replace(/[,;]/g,m=>'\\'+m).replace(/\r?\n/g,'\\n');
  const when=(k,x)=>d.time?k+':'+stamp(x):k+';VALUE=DATE:'+stamp(x).slice(0,8);
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NextMark//EN','BEGIN:VEVENT','UID:'+uid()+'@donext','DTSTAMP:'+stamp(new Date()),when('DTSTART',s),when('DTEND',e),'SUMMARY:'+t(d.title),...(d.where?['LOCATION:'+t(d.where)]:[]),'END:VEVENT','END:VCALENDAR'].join('\r\n');
}
const eventRow = e => `<div class="tl"><div class="when"><b>${evStart(e).getDate()}</b><small>${evStart(e).toLocaleDateString(undefined,{month:'short'})}</small></div>
  <button class="tile" data-a="ev-open" data-id="${esc(e.id)}"><b>${esc(e.title)}</b><small>${evTime(e)}${e.where?' · '+esc(e.where):''}</small></button></div>`;
function eventSheet(id) {
  const e=allEvents().find(x=>x.id===id); if(!e) return;
  sheet(e.title,`<p>${fmtDate(dkey(evStart(e)))} · ${evTime(e)}</p>${e.where?`<p>${esc(e.where)}</p>`:''}${e.cal?`<p class="muted">${esc(e.cal)}</p>`:''}
    ${e.link?`<a class="btn wide" href="${esc(e.link)}" target="_blank" rel="noopener">Open or edit in Google Calendar</a>`:''}
    <button class="btn primary wide" data-a="ev-task" data-id="${esc(e.id)}">Make a task from this</button>`);
}
let calSel='', calShown='';   // chosen day and shown month; '' means today
const calDay = () => calSel||dkey();
function dayEntries(k) {
  const out=[];
  for (const e of eventsOn(k)) out.push({kind:'ev',id:e.id,a:'ev-open',title:e.title,time:e.allDay?'':dkey(evStart(e))===k?fmtTime(pad(evStart(e).getHours())+':'+pad(evStart(e).getMinutes())):'',sort:e.allDay?'00:00':pad(evStart(e).getHours())+':'+pad(evStart(e).getMinutes())});
  for (const t of S.tasks) if (t.date===k) out.push({kind:'task',id:t.id,a:'task-open',title:t.name,time:fmtTime(t.time),sort:t.time||'99:99',done:!!t.doneAt});
  for (const r of S.reminders) { const at=!r.auto&&dueAt(r); if (at&&dkey(new Date(at))===k) { const d=new Date(at), hm=pad(d.getHours())+':'+pad(d.getMinutes()); out.push({kind:'rem',id:r.id,a:'rem-edit',title:r.title,time:fmtTime(hm),sort:hm}); } }
  return out.sort((a,b)=>a.sort.localeCompare(b.sort));
}
function viewCalendar() {
  if (googleId()) loadGis().catch(()=>{});
  const sel=calDay(), month=calShown||sel.slice(0,7), first=parseKey(month+'-01'), lead=(first.getDay()+6)%7;
  const count=new Date(first.getFullYear(),first.getMonth()+1,0).getDate(), cells=Math.ceil((lead+count)/7)*7;
  const grid=Array.from({length:cells},(_,i)=>{ const day=addDays(first,i-lead), k=dkey(day), l=dayEntries(k);
    return `<button class="cday ${k.slice(0,7)===month?'':'out'} ${k===sel?'sel':''} ${k===dkey()?'today':''}" data-a="cal-day" data-v="${k}" aria-pressed="${k===sel}" aria-label="${esc(day.toLocaleDateString(undefined,{month:'long',day:'numeric'}))}, ${l.length} planned"><b>${day.getDate()}</b>${l.slice(0,l.length>2?1:2).map(x=>`<span class="k-${x.kind}">${esc(x.title.split(/\s+/)[0])}</span>`).join('')}${l.length>2?`<em>+${l.length-1}</em>`:''}</button>`; }).join('');
  const list=dayEntries(sel);
  return `<div class="calpage">
  <div class="phead left"><h1>${esc(first.toLocaleDateString(undefined,{month:'long',year:'numeric'}))}</h1><button class="round" data-a="cal-month" data-v="-1" aria-label="Previous month">${icon('back')}</button><button class="round flip" data-a="cal-month" data-v="1" aria-label="Next month">${icon('back')}</button></div>
  <div class="cgrid"><div class="cwd">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<small>${d}</small>`).join('')}</div><div class="cdays">${grid}</div></div>
  <div class="row between calhead"><h3>${esc(parseKey(sel).toLocaleDateString(undefined,{month:'long',day:'numeric'}))}</h3><button class="link" data-a="cal-options">${S.cal.connected?'Calendar settings':'Sync calendar'}</button></div>
  <div class="cagenda">${list.map(x=>`<button class="ag k-${x.kind} ${x.done?'done':''}" data-a="${x.a}" data-id="${esc(x.id)}"><span>${esc(x.title)}</span><small>${esc(x.time||(x.kind==='ev'?'All day':''))}</small></button>`).join('')||'<p class="muted">Nothing planned. Tap + to add something.</p>'}</div>
  <button class="pfab" data-a="cal-add" aria-label="Add to this day">${icon('plus')}</button></div>`;
}
function wireCalendar() {}
function calAdd() {
  sheet('Add to '+fmtDate(calDay()),`<button class="btn primary wide" data-a="cal-newtask">New task</button><button class="btn wide" data-a="cal-newevent">New calendar event</button>`);
}
function calOptions() {
  const c=S.cal;
  const setup=APP_GOOGLE_CLIENT_ID?`<p class="muted">See your Google Calendar events here and add new ones.</p><button class="btn primary wide" data-a="cal-connect">Sign in with Google</button>`:`<p class="muted">NextMark works fully without Google Calendar.</p><details ${c.clientId?'open':''}><summary>Advanced setup, about 10 minutes on a computer</summary>
    <ol class="steps"><li>Open <a href="https://console.cloud.google.com/" target="_blank" rel="noopener">console.cloud.google.com</a> and create a project.</li>
    <li>Search for <b>Google Calendar API</b> and tap <b>Enable</b>.</li>
    <li>In <b>Google Auth Platform</b>, fill in Branding, choose <b>External</b>, then under Audience add your Gmail as a test user.</li>
    <li>Under <b>Clients</b>, create a <b>Web application</b> client.</li>
    <li>In <b>Authorized JavaScript origins</b> add exactly: <code>${esc(location.origin)}</code></li>
    <li>Copy the client ID and paste it below.</li></ol>
    ${f.text('cid','Client ID',c.clientId,'placeholder="….apps.googleusercontent.com" autocomplete="off" spellcheck="false"')}<button class="btn wide" data-a="cal-save">Save client ID</button>
    ${c.clientId?'<button class="btn primary wide" data-a="cal-connect">Connect my calendar</button><p class="muted">Google may warn that the app is unverified. It is your own project.</p>':''}</details>`;
  sheet('Google Calendar',(c.connected?`<p class="muted">${c.synced?'Updated '+fmtWhen(c.synced):'Not updated yet'}</p><button class="btn primary wide" data-a="cal-refresh">Refresh</button><button class="btn wide" data-a="cal-off">Disconnect</button>`:setup)+calendarFilesCard());
}
