// Weekly insights use only what was recorded. No guesses.
function weekStats(back=0) {
  const end=addDays(parseKey(dkey()),1-back*7), start=addDays(end,-7), lo=+start, hi=+end;
  const keys=[0,1,2,3,4,5,6].map(i=>dkey(addDays(start,i))), inR=ms=>ms>=lo&&ms<hi;
  const tasks=S.tasks.filter(t=>t.doneAt&&inR(t.doneAt)), acts=S.history.filter(h=>inR(h.at));
  const byDay=keys.map(k=>({k,tasks:tasks.filter(t=>dkey(new Date(t.doneAt))===k).length,habits:S.habits.filter(h=>h.log[k]==='done').length,
    mins:acts.filter(h=>dkey(new Date(h.at))===k).reduce((a,h)=>a+h.minutes,0),xp:Math.max(0,S.xpDays[k]||0)}));
  const sum=f=>byDay.reduce((a,d)=>a+d[f],0);
  const goals=S.goals.map(g=>{ const n=tasks.filter(t=>t.goalId===g.id).length+acts.filter(h=>h.goalId===g.id).length+g.milestones.filter(m=>m.done&&inR(m.doneAt||0)).length+S.habits.filter(h=>h.goalId===g.id).reduce((a,h)=>a+keys.filter(k=>h.log[k]==='done').length,0); return {g,n}; }).filter(x=>x.n);
  const score=d=>d.tasks*2+d.habits+d.mins/20, best=byDay.reduce((a,d)=>score(d)>score(a)?d:a,byDay[0]);
  return {byDay,tasks:sum('tasks'),habits:sum('habits'),mins:sum('mins'),xp:sum('xp'),focus:acts.filter(isFocus).reduce((a,h)=>a+h.minutes,0),
    ach:ACHIEVEMENTS.filter(a=>S.ach[a.id]&&inR(S.ach[a.id])),goals,best:score(best)>0?best:null,
    carried:S.tasks.filter(t=>!t.doneAt&&t.date&&t.date<dkey())};
}
const dayName = k => parseKey(k).toLocaleDateString(undefined,{weekday:'long'});
function insightsHTML() {
  const w=weekStats(), prev=weekStats(1), active=w.tasks+w.habits+w.mins+w.xp+w.ach.length;
  if (!active) return `<div class="card">${empty('chart','Not enough recorded yet. Finish a task, check in a habit or run a timer, and your week will appear here.')}</div>`;
  const labels=w.byDay.map(d=>parseKey(d.k).toLocaleDateString(undefined,{weekday:'short'}));
  const delta=(a,b)=>b?`<small>${a===b?'same as':a>b?'up from '+b:'down from '+b}${a===b?' last week':''}</small>`:'';
  const chart=(title,key,unit='')=>w.byDay.some(d=>d[key])?`<div class="card"><h3>${title}</h3>${barChart(w.byDay.map(d=>d[key]),labels,unit)}</div>`:'';
  return `<p class="muted">The last 7 days, including today.</p>${recapButton()}
  <div class="stats card"><div><b>${w.tasks}</b><small>tasks done</small>${delta(w.tasks,prev.tasks)}</div><div><b>${spoken(w.focus)}</b><small>focus time</small></div><div><b>${w.habits}</b><small>habit check-ins</small>${delta(w.habits,prev.habits)}</div><div><b>${w.xp}</b><small>XP earned</small></div><div><b>${w.ach.length}</b><small>badges</small></div><div><b>${w.carried.length}</b><small>carried forward</small></div></div>
  ${w.best?`<div class="card"><h3>Most productive day</h3><p><b>${dayName(w.best.k)}</b> · ${w.best.tasks} ${w.best.tasks===1?'task':'tasks'}, ${w.best.habits} ${w.best.habits===1?'check-in':'check-ins'}, ${w.best.mins} active minutes</p></div>`:''}
  ${chart('Tasks completed','tasks')}${chart('Active and focus minutes','mins')}${chart('Habits completed','habits')}${chart('XP earned','xp')}
  ${w.ach.length?`<div class="card"><h3>Badges this week</h3>${w.ach.map(a=>`<div class="row">${medal(a)}<span>${esc(a.title)}</span></div>`).join('')}</div>`:''}
  <div class="card"><h3>Goals you moved forward</h3>${w.goals.length?w.goals.map(({g,n})=>`<div class="row between"><span>${esc(g.name)} · ${n} ${n===1?'step':'steps'}</span><b>${goalProgress(S,g)}%</b></div>${bar(goalProgress(S,g))}`).join(''):'<p class="muted">No goal had linked work this week.</p>'}</div>
  ${S.meta.xpFrom>Date.now()-7*DAY_MS?`<p class="muted">Daily XP has been recorded since ${shortDate(S.meta.xpFrom)}, so earlier days show none.</p>`:''}`;
}
function insightsWidget(L) {
  const w=weekStats();
  if (!(w.tasks+w.habits+w.mins)) return wcard('This week','<p class="muted">Nothing recorded yet.</p>','','#week');
  return wcard('This week',`<div class="stats"><div><b>${w.tasks}</b><small>tasks</small></div>${L?`<div><b>${w.habits}</b><small>check-ins</small></div>`:''}<div><b>${w.mins}</b><small>min</small></div></div>${L&&w.best?`<small class="muted">Best day: ${dayName(w.best.k)}</small>`:''}`,'','#week');
}
