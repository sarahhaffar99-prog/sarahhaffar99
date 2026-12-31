// Task overview (totals), Today's schedule (today only) and Upcoming (after today) each answer a different question.
const isOverdue = t => !t.doneAt && statusOf(t).key==='late';
const inProgress = t => !t.doneAt && !isOverdue(t) && (t.startedAt||pctOf(t)>0);
function overviewStats() {
  const active=S.tasks.filter(t=>!t.doneAt), done=S.tasks.length-active.length;
  return {active:active.length,done,going:S.tasks.filter(inProgress).length,late:S.tasks.filter(isOverdue).length,pct:S.tasks.length?Math.round(done/S.tasks.length*100):0};
}
function overviewWidget(L) {
  const s=overviewStats(), cell=(n,l,tab,st='')=>`<button data-a="ov" data-v="${tab}" data-id="${st}"><b>${n}</b><small>${l}</small></button>`;
  if (!S.tasks.length) return wcard('Task overview','<p class="muted">No tasks yet.</p>');
  return wcard('Task overview',(L?`<div class="ovgrid">${cell(s.active,'Active','all')}${cell(s.done,'Completed','done')}${cell(s.going,'In progress','all','going')}${cell(s.late,'Overdue','overdue')}</div>`
    :`<div class="ovgrid two-up">${cell(s.active,'Active','all')}${cell(s.late,'Overdue','overdue')}</div>`)+`${bar(s.pct)}<small class="muted">${s.pct}% of all tasks completed</small>`,'','#tasks');
}
// Everything with a clock time today, in order.
function todayItems() {
  const d=dkey(), out=[], at=(time)=>+parseKey(d,time);
  for (const e of eventsOn(d)) out.push(e.allDay?{s:0,e:0,title:e.title,kind:'All day',a:'ev-open',id:e.id}:{s:+evStart(e),e:+evEnd(e),title:e.title,kind:'Event',a:'ev-open',id:e.id});
  const plan=S.plan?.date===d?S.plan.blocks:[], planned=new Set(plan.map(b=>b.taskId).filter(Boolean));
  for (const b of plan) if (!b.fixed) out.push({s:at(b.start),e:at(b.end),title:b.title,kind:b.type==='break'?'Break':b.type==='free'?'Free time':'Planned',brk:b.type!=='task'&&b.type!=='habit',a:b.taskId?'task-progress':'go',id:b.taskId,v:'#planner'});
  for (const t of S.tasks) if (t.date===d && t.time && !planned.has(t.id)) out.push({s:at(t.time),e:at(t.time)+(t.est||15)*60000,title:t.name,kind:t.doneAt?'Done':'Task',done:!!t.doneAt,a:'task-progress',id:t.id});
  return out.sort((a,b)=>a.s-b.s);
}
const hhmm = ms => new Date(ms).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
function scheduleWidget(L) {
  const now=Date.now(), items=todayItems(), timed=items.filter(x=>x.s);
  const cur=timed.find(x=>x.s<=now&&x.e>now&&!x.done), next=timed.find(x=>x.s>now&&!x.done&&!x.brk);
  const untimed=S.tasks.filter(t=>!t.doneAt&&t.date===dkey()&&!t.time&&!(S.plan?.date===dkey()&&S.plan.blocks.some(b=>b.taskId===t.id))).length;
  const head=`<div class="nownext"><div><small>Now</small><b>${cur?esc(cur.title):'Nothing scheduled'}</b></div><div><small>Next</small><b>${next?esc(next.title)+' · '+hhmm(next.s):'Nothing else today'}</b></div></div>`;
  const row=x=>`<button class="wrow agenda ${x===cur?'cur':''} ${x.done||(x.e&&x.e<=now)?'past':''}" data-a="${x.a}" data-id="${esc(x.id||'')}" data-v="${x.v||''}"><small>${x.s?hhmm(x.s)+' – '+hhmm(x.e):'All day'} · ${x.kind}</small><span>${esc(x.title)}</span></button>`;
  const from=Math.max(0,items.findIndex(x=>!x.done&&(!x.e||x.e>now))), max=L?4:2, start=Math.min(from,Math.max(0,items.length-max));
  const list=items.slice(start,start+max);
  return wcard('Today’s schedule',head+list.map(row).join('')+
    (untimed?`<p class="muted">${untimed} ${untimed===1?'task':'tasks'} today without a time.</p>`:'')+`<button class="btn small wide" data-a="go" data-v="#today">Show all${items.length>list.length?' ('+items.length+')':''}</button><button class="btn small wide" data-a="go" data-v="#planner">Plan my day</button>`,'','#today');
}
function todayWidget(L) {
  const l=S.tasks.filter(t=>!t.doneAt&&t.date&&t.date<=dkey()).sort((a,b)=>a.order-b.order), show=l.slice(0,L?4:2);
  const rows=show.map(t=>`<li class="item"><button class="check-btn p-${t.priority}" data-a="task-toggle" data-id="${t.id}" aria-label="Mark done: ${esc(t.name)}"></button><button class="grow" data-a="task-progress" data-id="${t.id}"><b>${esc(t.name)}</b></button>${trackOf(t)==='check'?'':trackOf(t)==='time'?timerButton(t):`<button class="btn small" data-a="task-progress" data-id="${t.id}">Update</button>`}</li>`).join('');
  return wcard('Today',(rows?`<ul class="list">${rows}</ul>`:'<p class="muted">Nothing for today. Add one thing you want to do.</p>')+`<button class="btn small wide" data-a="go" data-v="#today">Show all${l.length>show.length?' ('+l.length+')':''}</button>`,'','#today');
}
// The whole day on one page: the timed schedule first, then every other task for today.
function viewToday() {
  const now=Date.now(), d=dkey(), items=todayItems(), shown=new Set(items.map(x=>x.id));
  const rest=S.tasks.filter(t=>!shown.has(t.id) && (t.doneAt ? dkey(new Date(t.doneAt))===d : t.date&&t.date<=d)).sort((a,b)=>(!!a.doneAt-!!b.doneAt)||a.order-b.order);
  const row=x=>`<button class="wrow agenda ${x.s&&x.s<=now&&x.e>now&&!x.done?'cur':''} ${x.done||(x.e&&x.e<=now)?'past':''}" data-a="${x.a}" data-id="${esc(x.id||'')}" data-v="${x.v||''}"><small>${x.s?hhmm(x.s)+' – '+hhmm(x.e):'All day'} · ${x.kind}</small><span>${esc(x.title)}</span></button>`;
  const task=t=>`<li class="item ${t.doneAt?'done':''}"><button class="check-btn p-${t.priority}" data-a="task-toggle" data-id="${t.id}" aria-label="${t.doneAt?'Mark not done':'Mark done'}: ${esc(t.name)}">${t.doneAt?'✓':''}</button><button class="grow" data-a="task-open" data-id="${t.id}"><b>${esc(t.name)}</b><small>${t.date&&t.date<d?'From '+esc(fmtDate(t.date)):esc(t.category)}</small></button></li>`;
  return `<p class="muted center">${new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</p>
  ${items.length?`<h3>Schedule</h3><div class="card">${items.map(row).join('')}</div>`:''}
  ${rest.length?`<h3>${items.length?'Any time':'Tasks'}</h3><ul class="list card">${rest.map(task).join('')}</ul>`:''}
  ${items.length||rest.length?'':empty('calendar','Nothing planned today.')}
  <button class="btn primary wide" data-a="task-new">${icon('plus')} New task</button><button class="btn wide" data-a="go" data-v="#planner">Plan my day</button>`;
}
// Strictly after today: tomorrow, the rest of this week, then later deadlines.
function upcomingGroups() {
  const today=dkey(), tom=dkey(addDays(parseKey(today),1)), end=dkey(addDays(weekStart(),6));
  const l=S.tasks.filter(t=>!t.doneAt&&t.date>today).sort((a,b)=>(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99')));
  return [['Tomorrow',l.filter(t=>t.date===tom)],['Later this week',l.filter(t=>t.date>tom&&t.date<=end)],['Upcoming deadlines',l.filter(t=>t.date>tom&&t.date>end)]].filter(g=>g[1].length);
}
function upcomingWidget(L) {
  let left=L?6:3;
  const body=upcomingGroups().map(([name,l])=>{ const show=l.slice(0,left); left-=show.length; return show.length?`<p class="group">${name}</p>${show.map(t=>`<button class="wrow" data-a="task-progress" data-id="${t.id}"><span>${esc(t.name)}</span><small class="muted">${esc([fmtDate(t.date),fmtTime(t.time)].filter(Boolean).join(' · '))}</small></button>`).join('')}`:''; }).join('');
  return wcard('Upcoming tasks',body||'<p class="muted">Nothing due after today.</p>','','#tasks');
}
