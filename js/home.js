let homeDay=null;
const todaysHabits = () => S.habits.filter(h=>h.start<=dkey()&&habitScheduled(h,new Date()));
const sect=(title,href,body)=>`<section><div class="row between head"><h3>${title}</h3><button class="link" data-a="go" data-v="${href}">See all</button></div>${body}</section>`;

function scoreCard(full) {
  const s=dayScore(S,dkey());
  const seg=s.parts.map((p,i)=>`<i class="s${i}" style="flex:${p.weight}"><u style="width:${Math.round(p.value*100)}%"></u></i>`).join('');
  if (!full&&!s.score) return `<button class="card score" data-a="score"><div class="row between"><b>Productivity score</b><small>Today</small></div><p class="muted">Finish one thing and your score appears here.</p></button>`;
  return `<${full?'div':'button'} class="card score" ${full?'':'data-a="score"'}><div class="row between"><b>Productivity score</b><small>Today</small></div>
    <div class="scoreline"><strong>${s.score===null?'–':s.score+'%'}</strong><div class="segs">${seg||'<i class="s0" style="flex:1"></i>'}</div></div>
    <div class="legend">${s.parts.map((p,i)=>`<span><em class="s${i}"></em>${p.label} ${p.text}</span>`).join('')||'<span>Plan a task or habit to get a score.</span>'}</div></${full?'div':'button'}>`;
}
const scoreSheet = () => { const days=[6,5,4,3,2,1,0].map(i=>addDays(parseKey(dkey()),-i));
  sheet('Your productivity score',`${scoreCard(true)}<div class="card"><b>Last 7 days</b>${barChart(days.map(d=>dayScore(S,dkey(d)).score||0),days.map(d=>d.toLocaleDateString(undefined,{weekday:'short'})),'%',100)}</div>
  <p class="muted">Tasks due count for 50 points, habits for 30 and 30 minutes of activities for 20. If you have no tasks or no habits that day, the others are scaled up. Days you recorded nothing show 0.</p>`); };

function dashSection(key) {
  const sel=homeDay||dkey();
  if (key==='next') { const ft=freeTime();
    return `<div class="next"><button class="nextmain" data-a="go" data-v="#discover"><span><b>What Should I Do Next?</b><small>${ft.busy?'Now: '+esc(ft.busy.title):ft.mins!==undefined?'Free for '+ft.mins+' min, then '+esc(ft.next.title):'Tell me your time and mood'}</small></span><span class="round">${icon('sparkle')}</span></button>
    <div class="row"><button class="btn small" data-a="bored">I’m Bored</button><button class="btn small" data-a="surprise">Surprise me</button></div></div>`; }
  if (key==='score') return scoreCard();
  if (key==='week') { const ws=weekStart(), sun=addDays(ws,0);
    const done=S.tasks.filter(t=>t.doneAt&&dkey(new Date(t.doneAt))===sel).length, pend=S.tasks.filter(t=>!t.doneAt&&t.date&&(sel===dkey()?t.date<=sel:t.date===sel)).length;
    return `<div class="card weekcard"><div class="strip">${[0,1,2,3,4,5,6].map(i=>{const d=addDays(sun,i),k=dkey(d);return `<button class="${k===sel?'on':''} ${k===dkey()?'today':''}" aria-pressed="${k===sel}" data-a="home-day" data-v="${k}"><small>${d.toLocaleDateString(undefined,{weekday:'narrow'})}</small><b>${d.getDate()}</b><i class="${eventsOn(k).length||S.tasks.some(t=>!t.doneAt&&t.date===k)?'dot':''}"></i></button>`}).join('')}</div>
    <div class="two"><div class="mini"><span class="round sm">✓</span><b>Completed</b><p><strong>${done}</strong> ${done===1?'task':'tasks'}</p></div><div class="mini"><span class="round sm">${icon('clock')}</span><b>Pending</b><p><strong>${pend}</strong> ${pend===1?'task':'tasks'}</p></div></div>${sel!==dkey()?`<p class="group">${fmtDate(sel)}</p>`+([...eventsOn(sel).map(e=>`<button class="wrow" data-a="ev-open" data-id="${esc(e.id)}"><span>${esc(e.title)}</span><small class="muted">${evTime(e)}</small></button>`),...S.tasks.filter(t=>!t.doneAt&&t.date===sel).map(t=>`<button class="wrow" data-a="task-progress" data-id="${t.id}"><span>${esc(t.name)}</span><small class="muted">${fmtTime(t.time)||t.est+' min'}</small></button>`)].join('')||'<p class="muted">Nothing planned.</p>'):''}</div>`; }
  if (key==='reminders') { const l=S.reminders.filter(r=>r.enabled&&dueAt(r)).sort((a,b)=>dueAt(a)-dueAt(b)).slice(0,3);
    return sect('Upcoming reminders','#reminders',l.length?`<ul class="list card">${l.map(r=>`<li class="item"><span class="round sm">${icon('bell')}</span><button class="grow" data-a="rem-edit" data-id="${r.id}"><b>${esc(r.title)}</b><small>${fmtWhen(dueAt(r))}</small></button></li>`).join('')}</ul>`:'<p class="card muted">No upcoming reminders.</p>'); }
  if (key==='quote') return `<blockquote class="card">${QUOTES[Math.floor(parseKey(dkey())/864e5)%QUOTES.length]}</blockquote>`;
  return '';
}
function viewHome() {
  return `${heroHTML()}
  ${widgetGrid()}`;
}
