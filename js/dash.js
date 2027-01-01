// Task overview (totals) and Upcoming (after today) each answer a different question.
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
function todayWidget(L) {
  const l=S.tasks.filter(t=>!t.doneAt&&t.date&&t.date<=dkey()).sort((a,b)=>a.order-b.order), show=l.slice(0,L?4:2);
  const rows=show.map(t=>`<li class="item"><button class="check-btn p-${t.priority}" data-a="task-toggle" data-id="${t.id}" aria-label="Mark done: ${esc(t.name)}"></button><button class="grow" data-a="task-progress" data-id="${t.id}"><b>${esc(t.name)}</b></button>${trackOf(t)==='check'?'':trackOf(t)==='time'?timerButton(t):`<button class="btn small" data-a="task-progress" data-id="${t.id}">Update</button>`}</li>`).join('');
  return wcard('Today',(rows?`<ul class="list">${rows}</ul>`:'<p class="muted">Nothing for today. Add one thing you want to do.</p>')+`<button class="btn small wide" data-a="go" data-v="#today">Show all${l.length>show.length?' ('+l.length+')':''}</button>`,'','#today');
}
// The whole day in coloured blocks, with only one open so it never becomes a wall of words.
let dayOpen=null;   // null = choose by the time of day
const DAY_PARTS=[['morning','sunrise','Morning'],['noon','sun','Afternoon'],['evening','moon','Evening'],['any','clock','Any time']];
const partOf = ms => { if(!ms) return 'any'; const h=new Date(ms).getHours(); return h<12?'morning':h<17?'noon':'evening'; };
function todayBlocks() {
  const d=dkey(), out=[], timed=todayItems().filter(x=>!x.brk), shown=new Set(timed.map(x=>x.id));
  for (const x of timed) { const t=x.id&&x.a==='task-progress'&&S.tasks.find(v=>v.id===x.id);
    out.push({part:partOf(x.s),title:x.title,when:x.s?hhmm(x.s):'All day',task:t||null,done:t?!!t.doneAt:!!(x.e&&x.e<=Date.now()),a:x.a,id:x.id,v:x.v}); }
  S.tasks.filter(t=>!shown.has(t.id) && (t.doneAt ? dkey(new Date(t.doneAt))===d : t.date&&t.date<=d)).sort((a,b)=>a.order-b.order)
    .forEach(t=>out.push({part:'any',title:t.name,when:t.date&&t.date<d?'From '+fmtDate(t.date):'',task:t,done:!!t.doneAt}));
  return out;
}
function viewToday() {
  const all=todayBlocks(), left=k=>all.filter(x=>x.part===k&&!x.done).length;
  const now=partOf(Date.now()), order=['morning','noon','evening'];
  const open=dayOpen??([now,...order.slice(order.indexOf(now)+1),'any',...order].find(left)||'');
  const row=x=>{ const t=x.task, a=t?(t.doneAt?'task-open':'task-progress'):x.a, id=t?t.id:x.id;
    const info=t?[x.done?'Done':'To do',x.when.startsWith('From')?x.when:'',t.priority&&t.priority[0].toUpperCase()+t.priority.slice(1),t.category,String(t.desc||'').slice(0,60)].filter(Boolean).join(' · '):x.done?'Finished':'';
    const time=x.when&&!x.when.startsWith('From')?x.when:'';
    return `<li class="drow ${x.done?'done':''}"><button class="dmain" data-a="${a}" data-id="${esc(id||'')}" data-v="${x.v||''}">${time?`<small>${esc(time)}</small>`:''}<b>${esc(x.title)}</b>${info?`<small>${esc(info)}</small>`:''}</button>
    <div class="dside">${t?`<button class="check-btn" data-a="task-toggle" data-id="${t.id}" aria-label="${t.doneAt?'Mark not done':'Mark done'}: ${esc(t.name)}">${t.doneAt?'✓':''}</button><button class="dedit" data-a="task-edit" data-id="${t.id}" aria-label="Edit ${esc(t.name)}">Edit</button>`:x.a==='ev-open'?`<button class="dedit" data-a="ev-open" data-id="${esc(x.id)}" aria-label="Edit ${esc(x.title)}">Edit</button>`:''}</div></li>`; };
  const block=([k,pic,name])=>{ const l=all.filter(x=>x.part===k).sort((a,b)=>a.done-b.done), n=left(k); if(k==='any'&&!l.length) return '';
    const isOpen=open===k&&l.length>0;
    return `<section class="dpart ${k} ${isOpen?'open':''}"><button class="dhead" data-a="day-part" data-v="${isOpen?'':k}" aria-expanded="${isOpen}" ${l.length?'':'disabled'}>${icon(pic)}<b>${name}</b><small>${!l.length?'Nothing':n?n+' to do':'All done'}</small>${l.length?`<i>${isOpen?'▾':'›'}</i>`:'<i></i>'}</button>
    ${isOpen?`<ul>${l.map(row).join('')}</ul>`:''}</section>`; };
  return `<div class="dtop"><h2>${new Date().toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}</h2><button class="btn primary" data-a="task-new">+ Task</button><button class="btn" data-a="ev-new">+ Event</button></div>
  ${DAY_PARTS.map(block).join('')}
  <button class="btn wide" data-a="go" data-v="#planner">Plan my day</button>`;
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
