// Faith trackers, daily quests and the newer widgets.
const PRAYERS=['Fajr','Dhuhr','Asr','Maghrib','Isha'];
const doneToday = () => S.tasks.filter(t=>t.doneAt&&dkey(new Date(t.doneAt))===dkey()).length;
const minutesToday = () => S.history.filter(h=>dkey(new Date(h.at))===dkey()).reduce((a,h)=>a+h.minutes,0);
function dailyChallenge() {
  const pool=LIBRARY.filter(a=>['Faith','Skills for life','Games & challenges','Home','Social','Health & fitness'].includes(a.category)&&a.mins<=30&&a.free&&!S.hidden.includes(a.id)&&shownFor(S,a));
  return pool.length?pool[Math.floor(+parseKey(dkey())/864e5)%pool.length]:null;
}
// A quest ticks itself when you do it. Tapping overrides that for today; XP is one entry per quest per day.
const QUESTS=[
  {k:'task',name:'Finish a task',xp:10,info:'Ticks when you finish any task today.',go:'#tasks',goLabel:'Open tasks'},
  {k:'habit',name:'Check in a habit',xp:10,info:'Ticks when you check in any habit today.',go:'#habits',goLabel:'Open habits'},
  {k:'active',name:'Do 10 minutes of activities',xp:15,info:'Ticks when your recorded activity and focus time today reaches 10 minutes.',go:'#discover',goLabel:'Find an activity'},
  {k:'challenge',name:'Today’s challenge',xp:25,info:'Ticks when you record today’s challenge activity.'}
];
function quests() {
  const c=dailyChallenge(), marks=S.quest[dkey()]||{};
  const auto={task:doneToday()>0, habit:S.habits.some(h=>h.log[dkey()]==='done'), active:minutesToday()>=10,
    challenge:!!c&&S.history.some(h=>h.actId===c.id&&dkey(new Date(h.at))===dkey())};
  return QUESTS.map(q=>({...q,auto:auto[q.k],done:marks[q.k]?marks[q.k]==='done':auto[q.k]}));
}
function toggleQuest(k) {
  const q=quests().find(x=>x.k===k); if(!q) return;
  const marks=S.quest[dkey()]||={};
  if (!q.done===q.auto) delete marks[k]; else marks[k]=q.done?'off':'done';
  navigator.vibrate?.(20);
  commit(q.done?'Quest undone':'Quest complete: +'+q.xp+' XP');
}
function questSheet(k) {
  const q=quests().find(x=>x.k===k), c=dailyChallenge(); if(!q) return;
  const ch=k==='challenge'&&c;
  sheet(q.name,`<p>${esc(q.info)}</p>${ch?`<div class="card"><b>${esc(c.name)}</b><p>${esc(c.desc)}</p><small class="muted">${c.mins} min</small></div>`:''}
    ${k==='active'?`<p>${Math.min(minutesToday(),10)} of 10 minutes so far.</p>${bar(Math.min(100,minutesToday()*10))}`:''}
    <p class="muted">Worth ${q.xp} XP, once a day. Status: <b>${q.done?'done':'not done yet'}</b>.</p>
    <button class="btn primary wide" data-a="quest-sheet-toggle" data-id="${k}">${q.done?'Undo':'Mark complete'}</button>
    ${ch?`<button class="btn wide" data-a="act-open" data-id="${c.id}">Open this activity</button>`:q.go?`<button class="btn wide" data-a="go" data-v="${q.go}">${q.goLabel}</button>`:''}`);
}
function questWidget(L) {
  const q=quests(), n=q.filter(x=>x.done).length, c=dailyChallenge(), left=q.length-n;
  return wcard(`Daily quests · ${n}/${q.length}`,`${bar(Math.round(n/q.length*100))}<small class="muted">${left?left+(left===1?' quest':' quests')+' left today':'All done for today'}</small>`+
    q.map(x=>`<div class="quest ${x.done?'ok':''}"><button class="qtick" data-a="quest-toggle" data-id="${x.k}" aria-pressed="${x.done}" aria-label="${x.done?'Undo':'Complete'}: ${esc(x.name)}"><i class="qd">${x.done?'✓':''}</i></button>
      <button class="qname" data-a="quest-open" data-id="${x.k}"><span>${x.k==='challenge'?(L&&c?'Challenge: '+esc(c.name):'Challenge'):x.name}</span></button><em>+${x.xp}</em></div>`).join(''));
}
// Bonus XP for today only. Earlier days keep what they earned.
function syncBonusXP() {
  const d=dkey(), set=(k,v,on)=>{ if(on) S.xp[k]=v; else delete S.xp[k]; };
  quests().forEach(q=>set('q:'+d+':'+q.k,q.xp,q.done));
  const hs=todaysHabits().filter(h=>h.log[d]!=='rest');
  set('p:'+d,20,hs.length>1&&hs.every(h=>h.log[d]==='done'));
  const on=S.settings.faithXP;
  PRAYERS.forEach(p=>set('f:'+d+':'+p,3,on&&S.prayers[d]?.[p]));
  set('f:'+d+':quran',10,on&&S.quran[d]>0); set('f:'+d+':dhikr',5,on&&S.dhikr[d]>=33);
}
const level = () => Math.floor(totalXP()/100)+1;

function extraWidget(key,size) {
  const L=size==='large', d=dkey();
  if (key==='overview') return overviewWidget(L);
  if (key==='prayer') { const p=S.prayers[d]||{}, n=PRAYERS.filter(x=>p[x]).length;
    return wcard(`Prayers · ${n}/5`,`<div class="prayers">${PRAYERS.map(x=>`<button class="${p[x]?'on':''}" aria-pressed="${!!p[x]}" data-a="pray" data-v="${x}"><i>${p[x]?'✓':''}</i>${x}</button>`).join('')}</div>`); }
  if (key==='quran') { const n=S.quran[d]||0, week=[0,1,2,3,4,5,6].reduce((a,i)=>a+(S.quran[dkey(addDays(new Date(),-i))]||0),0);
    return wcard('Quran',`<div class="count"><strong class="huge">${n}</strong><small>${n===1?'page':'pages'} today · ${week} in 7 days</small></div><div class="row"><button class="btn small" data-a="quran" data-v="-1" aria-label="Remove a page">−</button><button class="btn small" data-a="quran" data-v="1" aria-label="Add a page">+ page</button></div>`,'center'); }
  if (key==='dhikr') return wcard('Dhikr counter',`<button class="tap" data-a="dhikr" aria-label="Count one"><strong id="dhikrn">${S.dhikr[d]||0}</strong><small>tap to count</small></button><button class="link" data-a="dhikr-reset">Reset</button>`,'center');
  if (key==='quests') return questWidget(L);
  if (key==='priorities') { const pr={urgent:0,high:1,medium:2,low:3};
    const l=S.tasks.filter(t=>!t.doneAt).sort((a,b)=>pr[a.priority]-pr[b.priority]||(a.date||'9').localeCompare(b.date||'9')).slice(0,3);
    return wcard('Top 3',l.length?l.map((t,i)=>`<button class="wrow" data-a="task-progress" data-id="${t.id}"><span>${i+1}. ${esc(t.name)}</span>${L?statusLine(t):''}</button>`).join(''):'<p class="muted">Nothing open.</p>'); }
  if (key==='countdown') { const c=S.countdown;
    if (!c) return wcard('Countdown','<button class="btn small" data-a="countdown">Set a date</button>','center');
    const n=Math.round((parseKey(c.date)-parseKey(d))/864e5);
    return `<button class="card w center lav" data-a="countdown"><strong class="huge">${Math.abs(n)}</strong><small>${Math.abs(n)===1?'day':'days'} ${n<0?'since':'until'}</small><b>${esc(c.title)}</b></button>`; }
  if (key==='note') return notesWidget(L);
  if (key==='planner') return plannerWidget(L);
  if (key==='insights') return insightsWidget(L);
  if (key==='chart') { const days=[6,5,4,3,2,1,0].map(i=>addDays(parseKey(d),-i));
    return wcard('My week',barChart(days.map(x=>dayScore(S,dkey(x)).score||0),days.map(x=>x.toLocaleDateString(undefined,{weekday:'narrow'})),'',100),'','#stats'); }
  if (key==='water') { const n=S.water[d]||0;
    return wcard('Water',`<strong class="huge">${n}</strong><small>glasses today</small><div class="row"><button class="btn small" data-a="water" data-v="-1" aria-label="Remove a glass">−</button><button class="btn small" data-a="water" data-v="1" aria-label="Add a glass">+</button></div>`,'center'); }
  return null;
}
function countdownForm() {
  const c=S.countdown||{title:'',date:''};
  formSheet('Countdown',f.text('title','Counting down to',c.title,'required maxlength="50" placeholder="Ramadan, an exam, a trip"')+f.text('date','Date',c.date,'type="date" required'),
    v=>{ S.countdown={title:v.title,date:v.date}; }, null, S.countdown?'<button type="button" class="btn danger wide" data-a="countdown-del">Remove</button>':'');
}
const bump = (map,by) => { map[dkey()]=Math.max(0,Math.min(999,(map[dkey()]||0)+by)); commit(); };
