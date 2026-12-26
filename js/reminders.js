const repLabel = r => !r||r.type==='none'?'Once':r.type!=='custom'?r.type[0].toUpperCase()+r.type.slice(1):
  r.unit==='weekdays'?'On '+(r.days||[]).map(d=>'Sun Mon Tue Wed Thu Fri Sat'.split(' ')[d]).join(', '):'Every '+r.every+' '+r.unit;

// Start a reminder's schedule. One-time reminders in the past are refused by the form.
function schedule(r, after=new Date(Date.now()-60000)) {
  const n=nextOccurrence(parseKey(r.date,r.time),r.repeat,after); r.next=n?+n:null; r.pending=null; r.snoozeUntil=null;
}
// Task and habit forms create "auto" reminders; keep them in step with their source.
function syncAutoReminders() {
  const want=new Map();
  for (const t of S.tasks) if (!t.doneAt && t.remind!=='' && t.date) {
    const at=new Date(+parseKey(t.date,t.time||'09:00')-(+t.remind)*60000);
    want.set('task:'+t.id,{title:t.name,date:dkey(at),time:pad(at.getHours())+':'+pad(at.getMinutes()),repeat:{type:'none'},link:{type:'task',id:t.id}});
  }
  for (const h of S.habits) if (h.reminder) want.set('habit:'+h.id,{title:h.icon+' '+h.name,date:h.start,time:h.reminder,
    repeat:h.freq==='days'?{type:'custom',unit:'weekdays',days:h.days}:{type:'daily'},link:{type:'habit',id:h.id}});
  const daily=(key,title,time,link)=>{ if(time) want.set(key,{title,date:dkey(),time,repeat:{type:'daily'},link}); };
  daily('quests','Daily quests are waiting',S.settings.questRemind,null);
  daily('focus','Time for a focus session',S.settings.focusRemind,null);
  if (S.plan?.remind && S.plan.date>=dkey()) for (const b of S.plan.blocks) if (!b.fixed && b.type!=='free' && +parseKey(S.plan.date,b.start)>Date.now()-60000)
    want.set('plan:'+b.id,{title:b.type==='break'?'Time for a break':b.title,date:S.plan.date,time:b.start,repeat:{type:'none'},link:b.taskId?{type:'task',id:b.taskId}:null});
  S.reminders=S.reminders.filter(r=>!r.auto||want.has(r.auto)||(r.auto.startsWith('plan:')&&r.pending));
  for (const [key,w] of want) {
    // a daily setting keeps its first date, otherwise it would be rescheduled every morning
    const sig=JSON.stringify([w.repeat.type==='daily'&&!key.startsWith('habit:')?'':w.date,w.time,w.repeat]);
    let r=S.reminders.find(x=>x.auto===key);
    if (!r) { r={id:uid(),auto:key,enabled:true}; S.reminders.push(r); }
    if (r.sig!==sig) { Object.assign(r,w,{sig}); schedule(r, r.repeat.type==='none'?new Date(Date.now()-864e5):new Date(Date.now()-60000)); }
    else Object.assign(r,{title:w.title});
  }
  const alive={task:S.tasks,habit:S.habits,goal:S.goals};
  S.reminders.forEach(r=>{ if (r.link && !alive[r.link.type]?.some(x=>x.id===r.link.id)) r.link=null; });
}
const dueAt = r => r.enabled ? (r.snoozeUntil ?? r.pending ?? r.next) : null;

function reminderForm(id, preset={}) {
  const old=S.reminders.find(r=>r.id===id);
  const soon=new Date(Date.now()+36e5);
  const r=old||{title:'',date:dkey(soon),time:pad(soon.getHours())+':00',repeat:{type:'none'},link:null,...preset};
  const links=[['','Nothing'],...S.tasks.filter(t=>!t.doneAt).map(t=>['task:'+t.id,'Task: '+t.name]),...S.habits.map(h=>['habit:'+h.id,'Habit: '+h.name]),...S.goals.map(g=>['goal:'+g.id,'Goal: '+g.name])];
  formSheet(old?'Edit reminder':'New reminder',
    f.text('title','Remind me to',r.title,'required maxlength="120"')+`<div class="two">${f.text('date','Date',r.date,'type="date" required')}${f.text('time','Time',r.time,'type="time" required')}</div>`+
    repeatFields(r.repeat)+f.sel('link','Linked to',r.link?r.link.type+':'+r.link.id:'',links),
    d=>{
      const n={title:d.title||'Reminder',date:d.date,time:d.time,repeat:readRepeat(d),link:d.link?{type:d.link.split(':')[0],id:d.link.split(':')[1]}:null};
      if (n.repeat.type==='none' && parseKey(n.date,n.time)<new Date(Date.now()-60000)) { toast('That time has already passed.'); return false; }
      if (n.repeat.unit==='weekdays' && !n.repeat.days.length) { toast('Choose at least one weekday.'); return false; }
      const x=old||{id:uid()}; Object.assign(x,n,{enabled:true}); delete x.auto; delete x.sig; schedule(x); if(!old) S.reminders.push(x);
      if (old?.auto) detachAuto(old.auto);
      askNotifications();
    }, wireRepeat,
    old?`<button type="button" class="btn danger wide" data-a="rem-del" data-id="${old.id}">Delete reminder</button>`:'');
}
// Editing or deleting an automatic reminder also clears the setting that made it.
function detachAuto(key) { const [t,id]=key.split(':'); if(t==='task'){const x=S.tasks.find(v=>v.id===id); if(x)x.remind='';} else {const x=S.habits.find(v=>v.id===id); if(x)x.reminder='';} }

// no nagging for a habit that is already checked in today
const handled = r => (r.auto?.startsWith('habit:') && ['done','rest'].includes(S.habits.find(h=>'habit:'+h.id===r.auto)?.log[dkey()]))
  || (r.auto==='quests' && quests().every(q=>q.done)) || (r.auto==='focus' && focusLog().some(h=>dkey(new Date(h.at))===dkey()))
  || (r.auto?.startsWith('plan:') && r.link?.type==='task' && !!S.tasks.find(t=>t.id===r.link.id)?.doneAt);
function logRem(r, action) { S.remLog.unshift({at:Date.now(),title:r.title,action}); S.remLog.length=Math.min(S.remLog.length,200); }
function checkReminders() {
  const now=Date.now(); let changed=false;
  for (const r of S.reminders) {
    if (!r.enabled) continue;
    if (r.snoozeUntil && r.snoozeUntil<=now) { r.snoozeUntil=null; r.pending=now; logRem(r,'Rang again after snooze'); notify(r); changed=true; }
    else if (r.next && r.next<=now) {
      r.pending=handled(r)?null:r.next; r.snoozeUntil=null;
      const n=r.repeat.type==='none'?null:nextOccurrence(parseKey(r.date,r.time),r.repeat,new Date(now)); r.next=n?+n:null;
      if (r.pending) { logRem(r, now-r.pending>12e4?'Missed while app was closed':'Rang'); notify(r); }
      changed=true;
    }
  }
  if (changed) { save(); if (!$('#sheet') && !document.activeElement?.matches('input,textarea,select')) render(); else drawDue(); }
  else drawDue();
}
function remAction(id, act) {
  const r=S.reminders.find(x=>x.id===id); if(!r) return;
  if (act==='done'||act==='dismiss') { r.pending=r.snoozeUntil=null; logRem(r,act==='done'?'Done':'Dismissed'); if(!r.next) r.enabled=false; }
  // "Mark complete" also completes the linked task or checks in the linked habit
  if (act==='done' && r.link?.type==='task') { const t=S.tasks.find(x=>x.id===r.link.id); if(t&&!t.doneAt) toggleTask(t.id); }
  if (act==='done' && r.link?.type==='habit') { const h=S.habits.find(x=>x.id===r.link.id); if(h) setDay(h,dkey(),'done'); }
  if (act==='done'||act==='dismiss') {}
  else { const until=act==='tomorrow'?+addDays(new Date(),1):Date.now()+(+act)*60000; r.snoozeUntil=until; r.pending=null; logRem(r,'Snoozed to '+fmtWhen(until)); }
  commit(act==='done'?'Done':act==='dismiss'?'Dismissed':'Snoozed');
}
const snoozeMins = () => Math.max(1,Math.min(1440,+S.settings.snooze||10));
const dueCard = r => `<div class="card due"><b>${esc(r.title)}</b><small>${fmtWhen(r.pending)}</small><div class="row wrap">
  <button class="btn primary" data-a="rem-act" data-v="done" data-id="${r.id}">${r.link?.type==='task'?'Complete task':r.link?.type==='habit'?'Check in':'Done'}</button><button class="btn" data-a="rem-act" data-v="${snoozeMins()}" data-id="${r.id}">Snooze ${spoken(snoozeMins())}</button>
  <button class="btn" data-a="rem-act" data-v="60" data-id="${r.id}">1 hour</button><button class="btn" data-a="rem-act" data-v="tomorrow" data-id="${r.id}">Tomorrow</button><button class="btn" data-a="rem-act" data-v="dismiss" data-id="${r.id}">Dismiss</button></div></div>`;
function reminderSettings() {
  const s=S.settings;
  return `<div class="card"><h3>Reminder times</h3><p class="muted">Leave a time empty to turn it off. Habit times are set on each habit, and task deadlines on each task.</p>
    <div class="two">${f.text('questRemind','Daily quests',s.questRemind,'type="time"')}${f.text('focusRemind','Focus session',s.focusRemind,'type="time"')}</div>
    <div class="two">${f.sel('snooze','Snooze length',snoozeMins(),[[5,'5 min'],[10,'10 min'],[15,'15 min'],[30,'30 min']])}${f.sel('defRemind','New task reminder',s.defRemind,[['','None'],['0','At due time'],['10','10 min before'],['60','1 hour before'],['1440','1 day before']])}</div></div>`;
}
function wireReminders() {
  for (const k of ['questRemind','focusRemind','snooze','defRemind']) $('[name='+k+']').onchange=e=>{ S.settings[k]=k==='snooze'?+e.target.value:e.target.value; if(e.target.value&&k.endsWith('Remind')&&k!=='defRemind') askNotifications(); commit('Saved'); };
}
function drawDue() { const el=$('#due'); if (el) el.innerHTML=S.reminders.filter(r=>r.enabled&&r.pending).map(dueCard).join('')+(document.body.dataset.page==='home'?nudge():'');
  const n=S.reminders.filter(r=>r.enabled&&r.pending).length, b=$('#badge'); if(b){b.hidden=!n;b.textContent=n;} }

async function notify(r, body='Tap to open NextMark') {
  if (S.settings.sound) beep();
  if (!S.settings.notif || !('Notification' in self) || Notification.permission!=='granted') return;
  try { const reg=await navigator.serviceWorker?.getRegistration(); const o={body,tag:r.id,icon:'icons/icon-192.png',badge:'icons/icon-192.png',vibrate:[150,80,150]};
    // action buttons only work through the service worker
    if (reg) await reg.showNotification(r.title,{...o,data:{rem:r.id},...(S.reminders.some(x=>x.id===r.id)?{actions:[{action:'done',title:'Mark complete'},{action:'snooze',title:'Snooze'}]}:{})});
    else new Notification(r.title,o); } catch(e) { console.warn(e); }
}
let ac;
function beep() { try { ac ||= new AudioContext(); ac.resume(); [0,.25].forEach(d=>{ const o=ac.createOscillator(), g=ac.createGain(); o.frequency.value=660+d*600; g.gain.setValueAtTime(.12,ac.currentTime+d); g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d+.22); o.connect(g).connect(ac.destination); o.start(ac.currentTime+d); o.stop(ac.currentTime+d+.23); }); if(navigator.userActivation?.hasBeenActive!==false) navigator.vibrate?.([150,80,150]); } catch {} }
async function askNotifications(force) {
  if (!('Notification' in self)) { if(force) toast('This browser does not support notifications.'); return; }
  let p=Notification.permission; if (p==='default') p=await Notification.requestPermission();
  if (force || p==='granted') { S.settings.notif=p==='granted'; save(); }
  if (force) { render(); toast(p==='granted'?'Notifications on':'Blocked. Allow notifications for this site in your browser or app settings.'); }
}

// Phone-calendar handoff: rings even when NextMark is closed.
const stamp = d => d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'T'+pad(d.getHours())+pad(d.getMinutes())+'00';
function rrule(r) {
  const p=r.repeat; if(!p||p.type==='none') return '';
  if (p.type!=='custom') return 'FREQ='+p.type.toUpperCase();
  if (p.unit==='weekdays') return 'FREQ=WEEKLY;BYDAY='+p.days.map(d=>['SU','MO','TU','WE','TH','FR','SA'][d]).join(',');
  return 'FREQ='+{days:'DAILY',weeks:'WEEKLY',months:'MONTHLY'}[p.unit]+';INTERVAL='+p.every;
}
function calStart(r) { if (r.repeat.type==='none') return new Date(r.snoozeUntil||r.pending||r.next||parseKey(r.date,r.time)); return r.next?new Date(r.next):parseKey(r.date,r.time); }
function icsFor(list) {
  const t=s=>s.replace(/\\/g,'\\\\').replace(/[,;]/g,m=>'\\'+m).replace(/\r?\n/g,'\\n');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NextMark//EN',...list.flatMap(r=>{const s=calStart(r), rr=rrule(r); return ['BEGIN:VEVENT','UID:'+r.id+'@donext','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(s),'DURATION:PT10M','SUMMARY:'+t(r.title),...(rr?['RRULE:'+rr]:[]),'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:'+t(r.title),'END:VALARM','END:VEVENT'];}),'END:VCALENDAR'].join('\r\n');
}
function download(name, text, type) { const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); }
function calendarSheet(id) {
  const r=S.reminders.find(x=>x.id===id), s=calStart(r), e=new Date(+s+6e5), rr=rrule(r);
  const url='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:r.title,dates:stamp(s)+'/'+stamp(e),...(rr?{recur:'RRULE:'+rr}:{})});
  sheet('Add to phone calendar',`<p>Your calendar app can ring even when NextMark is closed. Check the event and its notification there before saving. Changes made later in NextMark do not update it.</p>
    <a class="btn primary wide" href="${esc(url)}" target="_blank" rel="noopener">Google Calendar (needs internet)</a><button class="btn wide" id="ics">Download calendar file (.ics)</button>`,
    el=>$('#ics',el).onclick=()=>download('nextmark-reminder.ics',icsFor([r]),'text/calendar'));
}
function viewReminders() {
  const list=[...S.reminders].sort((a,b)=>(dueAt(a)||9e15)-(dueAt(b)||9e15));
  const perm='Notification' in self?Notification.permission:'unsupported';
  return `<div class="card note"><b>Reminders ring while NextMark is open</b><p>For something important, also tap “Calendar” on the reminder.</p><details><summary>Why?</summary><p>A web app that is closed or asleep cannot be relied on to notify you. Anything missed shows up when you next open NextMark.</p></details>
  ${perm==='granted'&&S.settings.notif?'<small>Notifications are on.</small>':perm==='unsupported'?'<small>This browser has no notifications.</small>':'<button class="btn" data-a="notif-on">Allow notifications</button>'}</div>
  <button class="btn primary wide" data-a="rem-new">${icon('plus')} New reminder</button>
  ${reminderSettings()}
  ${list.length?`<ul class="list card">${list.map(r=>`<li class="item ${r.enabled?'':'done'}"><button class="grow" data-a="rem-edit" data-id="${r.id}"><b>${esc(r.title)}</b><small>${dueAt(r)?(r.snoozeUntil?'Snoozed: ':r.pending?'Due: ':'')+fmtWhen(dueAt(r)):r.enabled?'Finished':'Off'} · ${esc(repLabel(r.repeat))}${r.link?' · '+r.link.type:''}</small></button>
   <button class="btn small" data-a="rem-cal" data-id="${r.id}">Calendar</button><button class="btn small" data-a="rem-power" data-id="${r.id}">${r.enabled?'On':'Off'}</button></li>`).join('')}</ul>`:empty('bell','No reminders yet.')}
  ${list.some(r=>r.enabled&&dueAt(r))?'<button class="btn wide" data-a="ics-all">Export all active reminders (.ics)</button>':''}
  <h3>History</h3>${S.remLog.length?`<ul class="list card">${S.remLog.slice(0,50).map(l=>`<li class="item"><span class="grow"><b>${esc(l.title)}</b><small>${esc(l.action)} · ${fmtWhen(l.at)}</small></span></li>`).join('')}</ul><button class="btn wide" data-a="rem-clear">Clear history</button>`:'<p class="muted">Nothing yet.</p>'}`;
}
