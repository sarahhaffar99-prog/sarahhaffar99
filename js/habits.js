const COLORS=['#ff8fb8','#ff8a80','#ffad5c','#ffd447','#7fd67f','#4fd1c5','#74b4ff','#b99aff'];
// habits saved with the earlier colours move to the nearest new one
const OLD_COLORS={'#9a4de0':'#b99aff','#d6317f':'#ff8fb8','#7b5be6':'#74b4ff','#c43fb4':'#ff8a80','#e5679f':'#ffad5c','#6a3fc0':'#4fd1c5','#b0487a':'#7fd67f'};
const ICONS=['book','pencil','leaf','goals','folder','tool','phoneoff','run','drop','sparkle','palette','mosque','beads','moon','cup','chat'];
let calMonth={}, goalTerm='all';
function habitForm(id) {
  const old=S.habits.find(h=>h.id===id), h=old||{name:'',icon:'book',color:COLORS[0],freq:'daily',days:[1,2,3,4,5],target:3,reminder:'',start:dkey(),log:{}};
  formSheet(old?'Edit habit':'New habit',
    f.text('name','Name',h.name,'required maxlength="60" list="hx"')+'<datalist id="hx">'+['Reading Quran','Praying on time','Adhkar','Reading','Studying','Going outside','Learning a skill','Cleaning my room','Working on a project','Less scrolling'].map(x=>`<option value="${x}">`).join('')+'</datalist>'+
    `<fieldset><legend>Icon</legend><div class="chips">${ICONS.map(i=>`<label class="chip check"><input type="radio" name="icon" value="${i}" ${(OLD_ICONS[h.icon]||h.icon)===i?'checked':''} aria-label="${i}"><span>${icon(i)}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>Color</legend><div class="chips">${COLORS.map((c,i)=>`<label class="swatch"><input type="radio" name="color" value="${c}" ${h.color===c?'checked':''} aria-label="Color ${i+1}"><span style="background:${c}"></span></label>`).join('')}</div></fieldset>`+
    f.sel('freq','Frequency',h.freq,[['daily','Every day'],['days','Preferred days'],['weekly','A number of times per week']])+
    `<div id="fd">${f.days('days','Preferred days',h.days)}</div><div id="fw">${f.text('target','Times per week',h.target,'type="number" min="1" max="7"')}</div>
    <div class="two">${f.text('reminder','Reminder time (optional)',h.reminder,'type="time"')}${f.text('start','Start date',h.start,'type="date" required')}</div>`,
    d=>{ const days=d._all('days').map(Number); if(d.freq==='days'&&!days.length){toast('Choose at least one day.');return false;}
      const x=old||{id:uid(),log:{}}; Object.assign(x,{name:d.name||'Habit',icon:d.icon,color:d.color,freq:d.freq,days,target:Math.max(1,Math.min(7,+d.target||3)),reminder:d.reminder,start:d.start||dkey()});
      if(!old) S.habits.push(x); if(d.reminder) askNotifications(); },
    el=>{ const s=$('[name=freq]',el), u=()=>{$('#fd',el).hidden=s.value!=='days';$('#fw',el).hidden=s.value!=='weekly';}; s.onchange=u; u(); },
    old?`<button type="button" class="btn danger wide" data-a="habit-del" data-id="${old.id}">Delete habit</button>`:'');
}
// tap cycle: empty → done → rest → empty
function setDay(h,k,v) { if (v===undefined) v={undefined:'done',done:'rest',rest:undefined}[h.log[k]]; if(v) h.log[k]=v; else delete h.log[k]; }
function weekDots(h) {
  const w=weekStart();
  return `<div class="week">${[0,1,2,3,4,5,6].map(i=>{const d=addDays(w,i),k=dkey(d),v=h.log[k],future=k>dkey();
    return `<button class="day ${v||''} ${habitScheduled(h,d)?'':'off'}" ${future?'disabled':''} data-a="habit-day" data-id="${h.id}" data-v="${k}" aria-label="${esc(h.name)} ${k}: ${v||'not done'}"><small>${'MTWTFSS'[i]}</small><span>${v==='done'?'✓':v==='rest'?'z':d.getDate()}</span></button>`}).join('')}</div>`;
}
function habitRow(h) { const done=h.log[dkey()]==='done', s=habitStats(h);
  return `<li class="item" style="--hc:${h.color}"><button class="check-btn habit ${done?'on':''}" data-a="habit-check" data-id="${h.id}" aria-label="Check in ${esc(h.name)}">${done?'✓':habitIcon(h.icon)}</button><button class="grow" data-a="go" data-v="#habit/${h.id}"><b>${esc(h.name)}</b><small>${s.streak} ${s.unit} streak · ${s.pct}%${h.log[dkey()]==='rest'?' · rest day':''}</small></button></li>`; }
function viewHabits() {
  return `<button class="btn primary wide" data-a="habit-new">${icon('plus')} New habit</button>`+
  (S.habits.length?S.habits.map(h=>`<div class="card" style="--hc:${h.color}"><ul class="list">${habitRow(h)}</ul>${weekDots(h)}</div>`).join('')+'<p class="muted">Tap a day: done → rest → clear. Rest days don’t break streaks.</p>':empty('leaf','Small habits add up. Create your first.'));
}
function barChart(data, labels, unit='', max) {
  const m=max||Math.max(1,...data), w=320, bw=w/data.length;
  return `<svg class="chart" viewBox="0 0 ${w} 150" role="img" aria-label="${esc(labels.map((l,i)=>l+': '+data[i]+unit).join(', '))}">${data.map((v,i)=>{const hh=v/m*100;return `<rect x="${i*bw+bw*.18}" y="${118-hh}" width="${bw*.64}" height="${Math.max(hh,2)}" rx="6"/><text x="${i*bw+bw/2}" y="${112-hh}">${v||''}</text><text x="${i*bw+bw/2}" y="138">${esc(labels[i])}</text>`}).join('')}</svg>`;
}
function viewHabit(id) {
  const h=S.habits.find(x=>x.id===id); if(!h) return empty('leaf','Habit not found.');
  const s=habitStats(h), m=calMonth[id]||0, first=addMonths(new Date(new Date().getFullYear(),new Date().getMonth(),1),m);
  const n=new Date(first.getFullYear(),first.getMonth()+1,0).getDate(), lead=(first.getDay()+6)%7;
  const weeks=[5,4,3,2,1,0].map(i=>{const w=addDays(weekStart(),-7*i);let c=0;for(let d=0;d<7;d++)if(h.log[dkey(addDays(w,d))]==='done')c++;return [c,(w.getMonth()+1)+'/'+w.getDate()];});
  return `<div style="--hc:${h.color}"><div class="card center"><div class="emoji">${habitIcon(h.icon)}</div><h2>${esc(h.name)}</h2><p class="muted">Since ${esc(h.start)}${h.reminder?' · reminds '+fmtTime(h.reminder):''}</p>
  <div class="stats"><div><b>${s.streak}</b><small>${s.unit} streak</small></div><div><b>${s.best}</b><small>best</small></div><div><b>${s.pct}%</b><small>30 days</small></div><div><b>${s.total}</b><small>check-ins</small></div></div></div>
  <div class="card"><h3>This week</h3>${weekDots(h)}</div>
  <div class="card"><div class="row between"><button class="icon-btn" data-a="cal" data-id="${id}" data-v="-1" aria-label="Previous month">‹</button><h3>${first.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h3><button class="icon-btn" data-a="cal" data-id="${id}" data-v="1" aria-label="Next month" ${m>=0?'disabled':''}>›</button></div>
  <div class="month">${[...'MTWTFSS'].map(d=>`<small>${d}</small>`).join('')}${'<i></i>'.repeat(lead)}${Array.from({length:n},(_,i)=>{const d=new Date(first.getFullYear(),first.getMonth(),i+1),k=dkey(d),v=h.log[k];return `<button class="day ${v||''} ${habitScheduled(h,d)?'':'off'}" ${k>dkey()?'disabled':''} data-a="habit-day" data-id="${id}" data-v="${k}" aria-label="${k}: ${v||'not done'}">${i+1}</button>`}).join('')}</div></div>
  <div class="card"><h3>Check-ins per week</h3>${barChart(weeks.map(w=>w[0]),weeks.map(w=>w[1]),'',7)}</div>
  <button class="btn wide" data-a="habit-edit" data-id="${id}">Edit habit</button></div>`;
}

// ---------- goals ----------
const GCATS=Object.keys(GOAL_CATS);
const MEASURES=[['steps','Steps I tick off'],['number','A number, like save $200'],['days','Days, like practice 30 days'],['slider','I’ll set the percent myself']];
const measureOf = g => g.measure||(g.milestones.length||S.tasks.some(t=>t.goalId===g.id)?'steps':g.manual?'slider':'steps');
const num = n => Number(n||0).toLocaleString(undefined,{maximumFractionDigits:2});
// Compares how far you are with how much of the time has gone.
function goalPace(g) {
  const p=goalProgress(S,g); if (p>=100) return {key:'done',label:'Finished'};
  if (!g.date) return null;
  const start=+parseKey(dkey(new Date(g.created||Date.now()))), end=+addDays(parseKey(g.date),1), now=Date.now();
  if (now>=end) return {key:'late',label:'Past the date'};
  const expected=(now-start)/Math.max(1,end-start)*100, left=Math.max(1,Math.ceil((end-now)/864e5));
  const need=g.measure==='number'?`${num(Math.ceil((g.target-(g.count||0))/left*100)/100)} ${g.unit||''} a day`:g.measure==='days'?`${Math.max(0,g.target-goalDays(S,g))} more days in ${left}`:`${left} ${left===1?'day':'days'} left`;
  return p+10>=expected?{key:'track',label:'On track',need}:{key:'behind',label:'A bit behind',need};
}
const paceHTML = g => { const x=goalPace(g); return x?`<span class="pace ${x.key}">${x.label}</span>${x.need?`<small class="muted"> ${esc(x.need)}</small>`:''}`:''; };
function goalForm(id) {
  const old=S.goals.find(g=>g.id===id), g=old||{name:'',desc:'',date:'',category:'Learning',term:'short',milestones:[],manual:0};
  const linkT=S.tasks.filter(t=>!t.doneAt||t.goalId===id);
  const checks=(n,l,items,sel)=>items.length?`<fieldset><legend>${l}</legend><div class="chips">${items.map(x=>`<label class="chip check"><input type="checkbox" name="${n}" value="${x.id}" ${sel.includes(x.id)?'checked':''}><span>${esc(x.name)}</span></label>`).join('')}</div></fieldset>`:'';
  formSheet(old?'Edit goal':'New goal',
    f.text('name','Goal',g.name,'required maxlength="80" placeholder="Learn graphic design"')+f.area('desc','Description',g.desc)+
    `<div class="two">${f.text('date','Target date',g.date,'type="date"')}${f.sel('term','Term',g.term,[['short','Short-term'],['long','Long-term']])}</div>`+
    f.sel('category','Category',g.category,GCATS)+f.sel('measure','How do you want to measure this?',measureOf(g),MEASURES)+
    `<div id="m-number"><div class="two">${f.text('ntarget','Goal amount',g.measure==='number'?g.target:'','type="number" inputmode="decimal" min="1" step="any" placeholder="200"')}${f.text('unit','Counting what?',g.unit||'','maxlength="20" placeholder="dollars, books"')}</div></div>
     <div id="m-days">${f.text('dtarget','How many days?',g.measure==='days'?g.target:30,'type="number" inputmode="numeric" min="1" max="1000"')}</div>`+
    f.area('ms','Steps (one per line, optional)',g.milestones.map(m=>m.text).join('\n'))+
    checks('tasks','Related tasks',linkT,S.tasks.filter(t=>id&&t.goalId===id).map(t=>t.id))+checks('habits','Related habits',S.habits,S.habits.filter(h=>id&&h.goalId===id).map(h=>h.id)),
    d=>{ const x=old||{id:uid(),manual:0,milestones:[],created:Date.now()};
      const pool=[...x.milestones];
      x.milestones=d.ms.split('\n').map(s=>s.trim()).filter(Boolean).map(text=>{const i=pool.findIndex(m=>m.text===text);return i>=0?pool.splice(i,1)[0]:{id:uid(),text,done:false};});
      Object.assign(x,{name:d.name||'Goal',desc:d.desc,date:d.date,term:d.term,category:d.category,measure:d.measure});
      if (d.measure==='number') Object.assign(x,{target:Math.max(1,+d.ntarget||100),unit:d.unit.trim(),count:x.count||0});
      if (d.measure==='days') Object.assign(x,{target:Math.max(1,Math.round(+d.dtarget)||30),days:x.days||[]}); if(!old) S.goals.push(x);
      const ts=d._all('tasks'), hs=d._all('habits');
      S.tasks.forEach(t=>{ if(ts.includes(t.id)) t.goalId=x.id; else if(t.goalId===x.id) t.goalId=''; });
      S.habits.forEach(h=>{ if(hs.includes(h.id)) h.goalId=x.id; else if(h.goalId===x.id) h.goalId=''; });
    }, el=>{ const m=$('[name=measure]',el), show=()=>{ $('#m-number',el).hidden=m.value!=='number'; $('#m-days',el).hidden=m.value!=='days'; }; m.onchange=show; show(); },
    old?`<button type="button" class="btn danger wide" data-a="goal-del" data-id="${old.id}">Delete goal</button>`:'');
}
const goalCard = g => { const p=goalProgress(S,g); return `<button class="card goal" data-a="go" data-v="#goal/${g.id}"><div class="row between"><b>${esc(g.name)}</b><b>${p}%</b></div>${bar(p)}<small>${g.term==='long'?'Long':'Short'}-term · ${esc(g.category)}${g.date?' · by '+fmtDate(g.date):''}</small>${goalPace(g)?`<span>${paceHTML(g)}</span>`:''}</button>`; };
function viewGoals() {
  const l=S.goals.filter(g=>goalTerm==='all'||g.term===goalTerm);
  return `<button class="btn primary wide" data-a="goal-new">${icon('plus')} New goal</button><div class="tabs">${[['all','All'],['short','Short-term'],['long','Long-term']].map(([k,v])=>`<button class="chip ${goalTerm===k?'on':''}" data-a="gterm" data-v="${k}">${v}</button>`).join('')}</div>${l.length?l.map(goalCard).join(''):empty('goals','What are you working towards?')}`;
}
function suggestions(g) {
  const out=[];
  const m=g.milestones.find(m=>!m.done); if(m) out.push(`<li class="item"><span class="grow"><b>Next milestone</b><small>${esc(m.text)}</small></span><button class="btn small" data-a="ms-task" data-id="${g.id}" data-v="${m.id}">Make task</button></li>`);
  const pr={urgent:3,high:2,medium:1,low:0};
  const t=S.tasks.filter(t=>t.goalId===g.id&&!t.doneAt).sort((a,b)=>pr[b.priority]-pr[a.priority])[0]; if(t) out.push(taskRow(t));
  const h=S.habits.find(h=>h.goalId===g.id&&!h.log[dkey()]&&habitScheduled(h,new Date())); if(h) out.push(habitRow(h));
  const acts=allActivities(S).filter(a=>!S.hidden.includes(a.id)).map(a=>({a,m:goalMatch({...S,goals:[g]},a)})).filter(x=>x.m&&goalProgress(S,g)<100).sort((x,y)=>y.m.score-x.m.score||x.a.mins-y.a.mins).slice(0,4);
  acts.forEach(x=>out.push(actRow(x.a)));
  return out.length?`<ul class="list card">${out.join('')}</ul>`:'<p class="muted">Add a milestone or link a task to get suggestions.</p>';
}
function viewGoal(id) {
  const g=S.goals.find(x=>x.id===id); if(!g) return empty('goals','Goal not found.');
  const p=goalProgress(S,g), ts=S.tasks.filter(t=>t.goalId===id), hs=S.habits.filter(h=>h.goalId===id);
  const kind=measureOf(g), today=dkey(), did=(g.days||[]).includes(today);
  const measure = kind==='number' ? `<p class="gbig"><b>${num(g.count)}</b> of ${num(g.target)} ${esc(g.unit||'')}</p>
      <div class="row gadd"><input id="gamt" type="number" inputmode="decimal" step="any" value="1" aria-label="Amount"><button class="btn primary" data-a="goal-add" data-id="${id}" data-v="1">＋ Add</button><button class="btn" data-a="goal-add" data-id="${id}" data-v="-1">− Take away</button></div>`
    : kind==='days' ? `<p class="gbig"><b>${goalDays(S,g)}</b> of ${g.target} days</p><button class="btn ${did?'':'primary'} wide" data-a="goal-day" data-id="${id}">${did?'✓ Counted today (tap to undo)':'I did it today'}</button>`
    : kind==='slider'||(!g.milestones.length&&!ts.length) ? `<label>Set progress<input type="range" id="manual" min="0" max="100" step="5" value="${g.manual||0}" data-id="${id}"></label>`
    : '<small class="muted">Counted from your steps and linked tasks.</small>';
  return `<div class="card"><h2>${esc(g.name)}</h2><p>${esc(g.desc)}</p><div class="row between"><small>${esc(g.category)}${g.date?' · target '+fmtDate(g.date):''}</small><b>${p}%</b></div>${bar(p)}
  ${goalPace(g)?`<p>${paceHTML(g)}</p>`:'<p class="muted">Add a target date with Edit goal to see if you are on track.</p>'}${measure}</div>
  <h3>Steps</h3>${g.milestones.length?`<ul class="list card">${g.milestones.map(m=>`<li class="item ${m.done?'done':''}"><button class="check-btn" data-a="ms" data-id="${id}" data-v="${m.id}" aria-label="Toggle ${esc(m.text)}">${m.done?'✓':''}</button><span class="grow"><b>${esc(m.text)}</b></span>${kind==='steps'?`<button class="chip msize ${m.big?'on':''}" aria-pressed="${!!m.big}" data-a="ms-big" data-id="${id}" data-v="${m.id}">${m.big?'Big':'Small'}</button>`:''}</li>`).join('')}</ul>${kind==='steps'?'<p class="muted">Tap Small to mark a hard step as Big. Big steps count 3 times as much.</p>':''}`:'<p class="muted">None yet. Add them with Edit goal.</p>'}
  <h3>Suggested next steps</h3>${suggestions(g)}
  <h3>Related tasks</h3>${ts.length?`<ul class="list card">${ts.map(t=>taskRow(t)).join('')}</ul>`:'<p class="muted">None linked.</p>'}<button class="btn wide" data-a="goal-task" data-id="${id}">${icon('plus')} Task for this goal</button>
  <h3>Related habits</h3>${hs.length?`<ul class="list card">${hs.map(habitRow).join('')}</ul>`:'<p class="muted">None linked.</p>'}
  <button class="btn wide" data-a="goal-rem" data-id="${id}">Set a reminder for this goal</button><button class="btn wide" data-a="goal-edit" data-id="${id}">Edit goal</button>`;
}
