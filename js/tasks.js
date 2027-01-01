const CATS=['School','Personal','Home','Projects','Appointments','Creative','Other'];
const PRIOS=[['low','Low'],['medium','Medium'],['high','High'],['urgent','Urgent']];
const EST=[5,10,15,20,30,45,60,90,120,180];
const EN=[[1,'Very low'],[2,'Low'],[3,'Medium'],[4,'High']];
const LOCS=[['e','Either'],['i','Inside'],['o','Outside']];
let taskView={date:'',f:'all',q:'',search:false};   // date '' means today

const newTask = (o={}) => ({id:uid(),name:'',desc:'',date:'',time:'',est:15,priority:'medium',category:'Personal',energy:2,loc:'e',goalId:'',subtasks:[],remind:'',repeat:{type:'none'},
  order:Math.min(0,...S.tasks.map(t=>t.order))-1,doneAt:null,startedAt:null,progress:0,track:'time',spent:0,count:0,total:10,unit:'pages',created:Date.now(),activityId:'',...o});

function repeatFields(r={type:'none'}, allowNone=true) {
  return f.sel('rtype','Repeats',r.type,[...(allowNone?[['none','Does not repeat']]:[]),['daily','Daily'],['weekly','Weekly'],['monthly','Monthly'],['custom','Custom']])+
    `<div class="custom" hidden><div class="two">${f.text('every','Every',r.every||2,'type="number" min="1" max="365"')}${f.sel('unit','Unit',r.unit||'days',[['days','days'],['weeks','weeks'],['months','months'],['weekdays','chosen weekdays']])}</div><div class="wd">${f.days('rdays','Weekdays',r.days||[])}</div></div>`;
}
function wireRepeat(el) {
  const t=$('[name=rtype]',el), u=$('[name=unit]',el);
  const upd=()=>{ $('.custom',el).hidden=t.value!=='custom'; $('.wd',el).hidden=u.value!=='weekdays'; };
  t.onchange=u.onchange=upd; upd();
}
const readRepeat = d => d.rtype==='custom'?{type:'custom',every:Math.max(1,+d.every||1),unit:d.unit,days:d._all('rdays').map(Number)}:{type:d.rtype};

function taskForm(id, preset={}) {
  const old=S.tasks.find(t=>t.id===id), t=old||newTask({remind:S.settings.defRemind||'',...preset});
  let subs=t.subtasks.map(s=>({...s})), toCal=false;
  formSheet(old?'Edit task':'New task',
    f.text('name','Task name',t.name,'required maxlength="120" placeholder="Read 30 pages"')+
    `<p class="muted trackline"><span id="tracksum"></span> <button type="button" class="link" id="trackchange">Change</button></p>
     <div class="two">${f.text('date','Due date',t.date,'type="date"')}${f.text('time','Due time',t.time,'type="time"')}</div>
     <details id="moreopts"><summary>More options</summary>`+
    f.area('desc','Description',t.desc)+
    `${f.sel('track','Track progress by',trackOf(t),TRACKS)}<p class="muted" id="trackhelp"></p>
     <div class="two" id="countbox">${f.text('total','Target amount',t.total||10,'type="number" inputmode="numeric" min="1" max="100000"')}${f.text('cunit','Unit',t.unit||'pages','maxlength="20" placeholder="pages, questions, drawers"')}</div>
     <div class="two">${f.sel('est','Takes about',t.est,[...new Set([...EST,t.est])].sort((a,b)=>a-b).map(m=>[m,m+' min']))}${f.sel('priority','Priority',t.priority,PRIOS)}</div>
     <div class="two">${f.sel('category','Category',t.category,CATS)}${f.sel('energy','Energy needed',t.energy,EN)}</div>
     <div class="two">${f.sel('loc','Where',t.loc,LOCS)}${f.sel('goalId','Related goal',t.goalId,[['','None'],...S.goals.map(g=>[g.id,g.name])])}</div>
     <fieldset><legend>Steps (checkpoints)</legend><div id="subs"></div><div class="row"><input id="newsub" placeholder="Add a step" aria-label="New subtask"><button type="button" class="btn" id="addsub">Add</button></div></fieldset>
     ${f.sel('remind','Reminder (needs a due date)',t.remind,[['','None'],['0','At due time (9 AM if no time)'],['10','10 minutes before'],['60','1 hour before'],['1440','1 day before']])}`+
    repeatFields(t.repeat)+'</details>',
    d=>{
      const rep=readRepeat(d);
      if ((rep.type!=='none'||d.remind!=='') && !d.date) d.date=dkey();
      const pending=$('#newsub').value.trim(); if (pending) subs.push({id:uid(),text:pending,done:false});
      Object.assign(t,{name:d.name||'Untitled task',desc:d.desc,date:d.date,time:d.time,est:+d.est,priority:d.priority,category:d.category,energy:+d.energy,loc:d.loc,goalId:d.goalId,subtasks:subs.filter(s=>s.text.trim()),remind:d.remind,repeat:rep,track:d.track,total:Math.max(1,Math.round(+d.total)||1),unit:d.cunit||'pages'});
      t.count=Math.min(t.count||0,t.total);
      if (!old) S.tasks.push(t);
      if (toCal) { if(!t.date) t.date=dkey(); if(taskToCalendar(t)==='file') setTimeout(()=>toast('Saved. Open the downloaded file to add it to your calendar.'),100); }
    },
    el=>{
      wireRepeat(el);
      const tr=$('[name=track]',el), total=$('[name=total]',el), unit=$('[name=cunit]',el), est=$('[name=est]',el), name=$('[name=name]',el);
      let byHand=!!old, estByHand=!!preset.est, autoSubs=false, draw;   // once you choose yourself, the name no longer changes it
      const tu=()=>{ $('#countbox',el).hidden=tr.value!=='count'; $('#trackhelp',el).textContent={check:'No timer or counting. Tick the circle when it is done.',manual:'You move a slider yourself.',time:'“Takes about” is the planned time. Progress rises while the task timer runs.',steps:'Add the steps below. Each tick moves progress.',count:'Count what you have done toward a target.'}[tr.value];
        $('#tracksum',el).textContent='Progress: '+({check:'just tick it off',manual:'you set the percentage',steps:`ticking off ${subs.length} steps`,count:`counting ${total.value} ${unit.value}`.trim(),time:`timer, ${est.value} min`}[tr.value])+(byHand?'.':' (automatic).'); };
      const auto=()=>{ if(!byHand) { const g=detectTrack(name.value);
          if(autoSubs){ subs=[]; autoSubs=false; draw(); }
          if(g.steps&&!subs.length){ subs=g.steps.map(text=>({id:uid(),text,done:false})); autoSubs=true; draw(); }
          tr.value=subs.length&&g.track!=='count'?'steps':g.track;
          if(g.track==='count'){ total.value=g.total; unit.value=g.unit; }
          if(!estByHand) { const mins=g.est||t.est; if(![...est.options].some(o=>+o.value===mins)) est.add(new Option(mins+' min',mins)); est.value=mins; } }
        tu(); };
      name.addEventListener('input',auto);
      tr.onchange=()=>{byHand=true;tu();}; total.oninput=()=>{byHand=true;tu();};
      $('#countbox',el).addEventListener('input',e=>{ if(e.target===unit){byHand=true;tu();} });
      est.onchange=()=>{estByHand=true;tu();};
      $('#trackchange',el).onclick=()=>{ $('#moreopts',el).open=true; tr.focus(); tr.scrollIntoView({block:'center'}); };
      const save1=$('button[type=submit]',el); save1.insertAdjacentHTML('afterend','<button type="submit" class="btn wide" id="savecal">Save and add to calendar</button>');
      save1.onclick=()=>{toCal=false;}; $('#savecal',el).onclick=()=>{toCal=true;};
      draw=()=>{ $('#subs',el).innerHTML=subs.map((s,i)=>`<div class="row sub"><input type="checkbox" data-i="${i}" ${s.done?'checked':''} aria-label="Done"><input data-t="${i}" value="${esc(s.text)}" aria-label="Subtask"><button type="button" class="icon-btn" data-x="${i}" aria-label="Remove subtask">${icon('x')}</button></div>`).join('');
        $$('[data-i]',el).forEach(c=>c.onchange=()=>subs[c.dataset.i].done=c.checked);
        $$('[data-t]',el).forEach(c=>c.oninput=()=>{subs[c.dataset.t].text=c.value;autoSubs=false;});
        $$('[data-x]',el).forEach(c=>c.onclick=()=>{subs.splice(c.dataset.x,1);autoSubs=false;draw();auto();}); };
      const add=()=>{ const i=$('#newsub',el); if(i.value.trim()){subs.push({id:uid(),text:i.value.trim(),done:false}); i.value=''; autoSubs=false; draw(); auto();} i.focus(); };
      $('#addsub',el).onclick=add; $('#newsub',el).onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add();}}; draw(); auto();
    },
    old?`<button type="button" class="btn danger wide" data-a="task-del" data-id="${t.id}">Delete task</button>`:'');
}

function toggleTask(id) {
  const t=S.tasks.find(x=>x.id===id); if (!t) return;
  if (t.doneAt) {
    t.doneAt=null;
    const n=S.tasks.find(x=>x.id===t.spawned); if (n&&!n.doneAt) S.tasks=S.tasks.filter(x=>x!==n); delete t.spawned;
  } else {
    t.doneAt=Date.now(); confetti();
    if (t.repeat.type!=='none' && t.date) {
      const anchor=parseKey(t.anchor||t.date,'12:00');
      const after=new Date(Math.max(parseKey(t.date,'12:00'), addDays(parseKey(dkey(),'12:00'),-1)));
      const nx=nextOccurrence(anchor,t.repeat,after);
      if (nx) { const c={...t,id:uid(),anchor:t.anchor||t.date,date:dkey(nx),doneAt:null,startedAt:null,progress:0,spent:0,count:0,created:Date.now(),subtasks:t.subtasks.map(s=>({...s,done:false}))}; delete c.spawned; S.tasks.push(c); t.spawned=c.id; }
    }
  }
  commit(t.doneAt?'Nice work! Task done.':'Task reopened');
  maybeDayDone(t);
}

function timerLabel(t) {
  if (S.timer?.taskId!==t.id) return `▶ ${minutesLeft(t)} min`;
  return `${S.timer.running?'❚❚':'▶'} ${clock(Math.max(0,S.timer.total-elapsed(S.timer)))}`;
}
const timerButton = t => { const on=S.timer?.taskId===t.id; return `<button class="btn small prog tbtn ${on?'on':''}" data-a="quick-timer" data-id="${t.id}" data-tl="${t.id}" aria-label="${on?(S.timer.running?'Pause':'Resume'):'Start'} timer for ${esc(t.name)}">${timerLabel(t)}</button>`; };

function taskRow(t, drag=false) {
  const today=dkey(), over=!t.doneAt&&t.date&&(t.date<today||(t.date===today&&t.time&&parseKey(t.date,t.time)<new Date()));
  const k=trackOf(t), sub=(k==='count'||(k==='steps'&&t.subtasks.length)||(k==='time'&&spentMs(t)>=60000))?progressText(t):'';
  return `<li class="item ${t.doneAt?'done':''}" data-id="${t.id}">
    <button class="check-btn p-${t.priority}" data-a="task-toggle" data-id="${t.id}" aria-label="${t.doneAt?'Mark not done':'Mark done'}: ${esc(t.name)}">${t.doneAt?'✓':''}</button>
    <button class="grow" data-a="task-edit" data-id="${t.id}"><b>${esc(t.name)}</b><small class="${over?'over':''}">${[fmtDate(t.date),fmtTime(t.time),k==='time'||k==='check'?'':t.est+' min',t.category==='Personal'?'':t.category,sub,t.repeat.type!=='none'?'↻':'',t.priority==='urgent'?'Urgent':''].filter(Boolean).map(esc).join(' · ')}</small>${statusLine(t)}</button>
    ${t.doneAt||trackOf(t)==='check'?'':trackOf(t)==='time'?timerButton(t):`<button class="btn small prog" data-a="${t.startedAt||pctOf(t)?'task-progress':'t-begin'}" data-id="${t.id}">${t.startedAt||pctOf(t)?'Update':'Start'}</button>`}
    ${drag?`<button class="grip icon-btn" data-grip="${t.id}" aria-label="Reorder ${esc(t.name)}: drag, or use arrow keys">${icon('grip')}</button>`:''}</li>`;
}
const TASK_FILTERS=[['all','All'],['todo','To do'],['prog','In progress'],['done','Done'],['overdue','Overdue'],['repeat','Repeating'],['every','All dates']];
const viewDay = () => taskView.date||dkey();
const byDue = (a,b) => (!!a.doneAt-!!b.doneAt) || (a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99')) || a.order-b.order;
function filteredTasks() {
  const {q,f}=taskView, d=viewDay(), today=dkey();
  if (q) return S.tasks.filter(t=>(t.name+' '+t.desc+' '+t.category+' '+t.subtasks.map(s=>s.text).join(' ')).toLowerCase().includes(q.toLowerCase())).sort(byDue);
  if (f==='overdue') return S.tasks.filter(isOverdue).sort(byDue);
  if (f==='repeat') return S.tasks.filter(t=>!t.doneAt&&t.repeat.type!=='none').sort(byDue);
  if (f==='every') return S.tasks.filter(t=>!t.doneAt).sort(byDue);
  // one day: today also carries anything overdue, without a date, or finished today
  const onDay=S.tasks.filter(t=>t.date===d || (t.doneAt&&dkey(new Date(t.doneAt))===d) || (d===today&&!t.doneAt&&(!t.date||t.date<d)));
  return onDay.filter(t=>f==='done'?t.doneAt:f==='todo'?!t.doneAt&&!inProgress(t):f==='prog'?inProgress(t):true).sort(byDue);
}
const taskPill = t => t.doneAt?['done','Done']:isOverdue(t)?['late','Overdue']:inProgress(t)?['prog','In progress']:['todo','To do'];
function taskCard(t) {
  const [k,label]=taskPill(t), running=S.timer?.taskId===t.id;
  const when=[t.date&&t.date!==viewDay()?fmtDate(t.date):'', t.time?fmtTime(t.time):'', !t.time&&trackOf(t)==='time'?t.est+' min':'', t.repeat.type!=='none'?'↻':'', t.priority==='urgent'?'Urgent':t.priority==='high'?'High':''].filter(Boolean).join(' · ');
  return `<li class="tcard ${t.doneAt?'done':''}" data-id="${t.id}">
    <button class="ttick" data-a="task-toggle" data-id="${t.id}" aria-label="${t.doneAt?'Mark not done':'Mark done'}: ${esc(t.name)}">${t.doneAt?'✓':''}</button>
    <button class="tmain" data-a="task-open" data-id="${t.id}"><small>${esc(t.category)}</small><b>${esc(t.name)}</b><span class="twhen">${icon('clock')} ${esc(when||'Any time')}</span></button>
    <div class="tside">${running?`<button class="trun" data-a="quick-timer" data-id="${t.id}" data-tl="${t.id}">${timerLabel(t)}</button>`:''}<button class="tpill p-${k}" data-a="task-toggle" data-id="${t.id}" aria-label="${label}. ${t.doneAt?'Mark not done':'Mark done'}: ${esc(t.name)}">${label}</button></div></li>`;
}
function progressCards() {
  const l=S.tasks.filter(inProgress).sort(byDue);
  if (!l.length || taskView.q) return '';
  return `<div class="row between phsub"><h3>In progress</h3>${l.length>1?'<small>Swipe ›</small>':''}</div>
  <div class="pcards">${l.map((t,i)=>`<button class="pcard c${i%3}" data-a="task-open" data-id="${t.id}"><small>${esc(t.category)}</small><b>${esc(t.name)}</b><span class="pbar"><i style="width:${pctOf(t)}%"></i></span><small>${esc((trackOf(t)==='check'?'':progressText(t))||pctOf(t)+'% done')}</small></button>`).join('')}</div>`;
}
function dateStrip() {
  const d=viewDay();
  return `<div class="dstrip">${Array.from({length:38},(_,i)=>{ const day=addDays(parseKey(dkey()),i-7), k=dkey(day);
    return `<button class="${k===d?'on':''}" aria-pressed="${k===d}" data-a="task-day" data-v="${k}"><small>${day.toLocaleDateString(undefined,{month:'short'})}</small><b>${day.getDate()}</b><small>${day.toLocaleDateString(undefined,{weekday:'short'})}</small></button>`; }).join('')}</div>`;
}
function taskListHTML() {
  const l=filteredTasks();
  return l.length?`<ul class="list" id="tasklist">${l.map(taskCard).join('')}</ul>`:empty('tasks',taskView.q?'No tasks match.':'Nothing here yet.');
}
function viewTasks() {
  const v=taskView, d=viewDay();
  return `<div class="phead"><button class="round" data-a="back" aria-label="Back">${icon('back')}</button><h1>${d===dkey()?"Today’s tasks":esc(parseKey(d).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}))}</h1><button class="round" data-a="task-search" aria-label="Search tasks" aria-expanded="${v.search}">${icon('search')}</button></div>
  <input type="search" id="tsearch" placeholder="Search all tasks" value="${esc(v.q)}" aria-label="Search tasks" ${v.search?'':'hidden'}>
  ${dateStrip()}<div id="progbox">${progressCards()}</div>
  <div class="tabs tchips">${TASK_FILTERS.map(([k,l])=>`<button class="chip ${v.f===k?'on':''}" aria-pressed="${v.f===k}" data-a="task-filter" data-v="${k}">${l}</button>`).join('')}</div>
  <div id="taskbox">${taskListHTML()}</div>
  <button class="pfab" data-a="task-new" aria-label="New task">${icon('plus')}</button>`;
}
let stripAt=null;
function wireTasks() {
  const strip=$('.dstrip'), on=$('.on',strip);
  if (stripAt===null || stripAt.date!==viewDay()) strip.scrollLeft=on?on.offsetLeft-strip.offsetLeft-(strip.clientWidth-on.offsetWidth)/2:0;
  else strip.scrollLeft=stripAt.left;
  stripAt={date:viewDay(),left:strip.scrollLeft};
  strip.onscroll=()=>stripAt.left=strip.scrollLeft;
  const chip=$('.tchips .on'); if(chip) chip.parentElement.scrollLeft=Math.max(0,chip.offsetLeft-60);
  $('#tsearch').oninput=e=>{ taskView.q=e.target.value; $('#progbox').innerHTML=progressCards(); $('#taskbox').innerHTML=taskListHTML(); wireSwipe(); };
  wireSwipe();
}
// Everything you can do with one task.
function taskSheet(id) {
  const t=S.tasks.find(x=>x.id===id); if(!t) return;
  const k=trackOf(t), p=pctOf(t);
  sheet(t.name,`<p class="muted">${esc([t.category,fmtDate(t.date),fmtTime(t.time)].filter(Boolean).join(' · '))}</p>${t.desc?`<p>${esc(t.desc)}</p>`:''}${k==='check'?'':bar(p)+`<p class="muted">${esc(progressText(t))}</p>`}
    <button class="btn primary wide" data-a="task-sheet-toggle" data-id="${t.id}">${t.doneAt?'Mark not done':'Mark done'}</button>
    ${t.doneAt||k==='check'?'':k==='time'?`<button class="btn wide" data-a="quick-timer" data-id="${t.id}">${S.timer?.taskId===id?(S.timer.running?'Pause timer':'Resume timer'):'Start timer · '+minutesLeft(t)+' min'}</button>`
      :`<button class="btn wide" data-a="${t.startedAt||p?'task-progress':'t-begin'}" data-id="${t.id}">${t.startedAt||p?'Update progress':'Start'}</button>`}
    <button class="btn wide" data-a="task-edit" data-id="${t.id}">Edit task</button>`);
}
