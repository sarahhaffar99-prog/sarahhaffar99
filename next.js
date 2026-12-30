// First-time setup, "Before you scroll", weekly check-in and backup reminder.
const DAY_MS=864e5;
const hasData = () => !!(S.tasks.length||S.habits.length||S.goals.length||S.history.length);

// ---------- first-time setup ----------
function firstRun() {
  const m=S.meta; if(!m.firstUse) { m.firstUse=Date.now(); save(); }
  if (m.setup) return;
  m.setup=true; save();
  if (hasData() || !['','#home'].includes(location.hash)) return;
  const cats=['Creativity','Arts & crafts','Cooking & baking','Health & fitness','Learning','School','Games & challenges','Outdoors','Home','Relaxation'];
  sheet('Welcome to NextMark',`<p class="muted">Bored or scrolling? Get something worth doing. Tap what you like, or skip.</p><form id="setup">
    <div class="chips">${cats.map(c=>`<button type="button" class="chip" aria-pressed="false" data-pick="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <label class="inline"><input type="checkbox" name="faith"> Include Muslim activities</label>
    ${f.text('name','Your first name (optional)',S.settings.name,'maxlength="20" autocomplete="given-name"')}
    <button class="btn primary wide" type="submit">Get started</button></form><button class="btn wide" data-a="close">Skip</button>`, el=>{
    $$('[data-pick]',el).forEach(c=>c.onclick=()=>{ const on=c.classList.toggle('on'); c.setAttribute('aria-pressed',on); });
    $('#setup',el).onsubmit=e=>{ e.preventDefault(); const d=Object.fromEntries(new FormData(e.target));
      S.settings.name=d.name.trim(); S.settings.faithActs=d.faith==='on';
      S.settings.likedCats=$$('[data-pick].on',el).map(c=>c.dataset.pick);
      closeSheet(()=>commit('You’re all set')); };
  });
}

// ---------- add a task to the phone's calendar ----------
function taskToCalendar(t) {
  const date=t.date||dkey(), mins=t.est||30, s=parseKey(date,t.time||'00:00'), e=t.time?new Date(+s+mins*60000):addDays(s,1);
  if (!navigator.onLine) { download('nextmark-task.ics',eventICS({title:t.name,date,time:t.time,mins}),'text/calendar'); return 'file'; }
  const fmt=x=>t.time?stamp(x):stamp(x).slice(0,8), q={action:'TEMPLATE',text:t.name,dates:fmt(s)+'/'+fmt(e),details:t.desc||''}, rr=rrule(t);
  if (rr) q.recur='RRULE:'+rr;
  open('https://calendar.google.com/calendar/render?'+new URLSearchParams(q),'_blank','noopener');
  return 'web';
}

// ---------- before you scroll ----------
let pauseAct=null, pauseSeen=new Set();
function pausePick() {
  const h=new Date().getHours(), q={time:5,energy:2,loc:h>=21||h<6?'i':'either',mood:'bored',want:'surprise'};
  // faith activities join in only once one of those trackers has been unhidden
  const faith=S.settings.faithActs;
  const get=()=>recommend(S,q,pauseSeen).list.filter(r=>faith||r.a.category!=='Faith');
  let list=get();
  if (!list.length) { pauseSeen=new Set(); list=get(); }
  const c=list[Math.floor(Math.random()*Math.min(4,list.length))];
  pauseAct=c?c.a.id:null; if(pauseAct) pauseSeen.add(pauseAct);
}
function viewPause() {
  if (!pauseAct || !findActivity(S,pauseAct) || S.hidden.includes(pauseAct)) pausePick();
  const a=pauseAct&&findActivity(S,pauseAct);
  if (!a) return empty('sparkle','No short activity is available.','<button class="btn primary" data-a="go" data-v="#discover">Open Discover</button>');
  return `<div class="card center pausecard"><small class="eyebrow">Try this first</small><h2>${esc(a.name)}</h2><p>${esc(a.desc)}</p>
    <p class="muted">${a.mins} min · You need: ${esc(a.materials||'nothing')}</p>
    <ol class="steps">${a.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
    <button class="btn primary wide big" data-a="start" data-id="${a.id}">Start ${a.mins} minutes</button>
    <button class="btn wide" data-a="pause-next">Something else</button></div>
    <button class="btn wide" data-a="go" data-v="#home">Not now</button>`;
}

// ---------- weekly check-in ----------
function weekReport() {
  const today=dkey(), keys=[0,1,2,3,4,5,6].map(i=>dkey(addDays(parseKey(today),-i))), from=+parseKey(keys[6]);
  const tasks=S.tasks.filter(t=>t.doneAt>=from), checks=S.habits.reduce((n,h)=>n+keys.filter(k=>h.log[k]==='done').length,0);
  const mins=S.history.filter(h=>h.at>=from).reduce((n,h)=>n+h.minutes,0);
  const overdue=S.tasks.filter(t=>!t.doneAt&&t.date&&t.date<today);
  const missed=S.habits.map(h=>{
    const past=keys.slice(1).filter(k=>k>=h.start);
    const n=h.freq==='weekly' ? (h.start<=keys[6]?Math.max(0,(h.target||3)-keys.filter(k=>h.log[k]==='done').length):0)
      : past.filter(k=>habitScheduled(h,parseKey(k))&&!h.log[k]).length;
    return {h,n}; }).filter(x=>x.n).sort((a,b)=>b.n-a.n);
  let idea='Your plan is working. Keep it the same for another week.';
  if (!S.habits.length && !S.tasks.length) idea='Add one small habit or task so next week has something to build on.';
  else if (missed[0]?.n>=3) idea=`Make “${missed[0].h.name}” smaller, or choose fewer days for it.`;
  else if (overdue.length>=3) idea='Clear out old tasks: pick three to do and move or delete the rest.';
  else if (mins<30) idea='Try one 5-minute activity a day.';
  return {tasks,checks,mins,overdue,missed,idea};
}
function viewWeek() {
  const r=weekReport(), last=S.reviews[0];
  return `${insightsHTML()}
  ${r.missed.length||r.overdue.length?`<div class="card"><h3>What slipped</h3><ul class="list">${r.missed.map(x=>`<li class="item"><span class="grow"><b>${esc(x.h.name)}</b><small>missed ${x.n} ${x.n===1?'time':'times'}</small></span></li>`).join('')}${r.overdue.slice(0,5).map(t=>`<li class="item"><button class="grow" data-a="task-edit" data-id="${t.id}"><b>${esc(t.name)}</b><small>overdue since ${fmtDate(t.date)}</small></button></li>`).join('')}</ul>${r.overdue.length>5?`<p class="muted">and ${r.overdue.length-5} more overdue</p>`:''}</div>`:''}
  <div class="card"><h3>One thing to change</h3><p>${esc(r.idea)}</p>${last?`<p class="muted">Last time you wrote: “${esc(last.change)}”</p>`:''}
    <label>My change for next week<textarea id="change" rows="2" maxlength="200"></textarea></label><button class="btn primary wide" data-a="week-save">Save check-in</button></div>`;
}

// ---------- one gentle reminder at a time, on Home only ----------
function nudge() {
  const m=S.meta, now=Date.now();
  if (!m.firstUse || !hasData()) return '';
  const backupDue=now-(m.backupAt||m.firstUse) > (m.backupAt?7:3)*DAY_MS && now>(m.backupSnooze||0);
  if (backupDue) return `<div class="card due"><b>Back up your data</b><small>${m.backupAt?'Your last backup was over a week ago.':'You haven’t made a backup yet.'}</small><div class="row"><button class="btn primary" data-a="backup">Back up now</button><button class="btn" data-a="nudge-later" data-v="backup">Later</button></div></div>`;
  if (now-(m.reviewAt||m.firstUse) > 7*DAY_MS && now>(m.reviewSnooze||0)) return `<div class="card due"><b>Your weekly check-in is ready</b><div class="row"><button class="btn primary" data-a="go" data-v="#week">Open</button><button class="btn" data-a="nudge-later" data-v="review">Later</button></div></div>`;
  return '';
}
