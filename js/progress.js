// Four ways to track a task: by hand, by time, by steps, or by amount.
const TRACKS=[['time','Timer (the usual way)'],['manual','I set the percentage'],['steps','Checking off steps'],['count','Amount done (pages, questions…)']];
const trackOf = t => t.track || (t.subtasks.length?'steps':'manual');
const timerMs = t => S.timer?.taskId===t.id ? Math.min(elapsed(S.timer),S.timer.total) : 0;
const spentMs = t => (t.spent||0)+timerMs(t);
function rawPct(t) {
  const k=trackOf(t);
  if (k==='time') return Math.min(100,Math.floor(spentMs(t)/((t.est||15)*60000)*100));
  if (k==='steps') return t.subtasks.length?Math.round(t.subtasks.filter(s=>s.done).length/t.subtasks.length*100):0;
  if (k==='count') return Math.min(100,Math.floor((t.count||0)/Math.max(1,t.total||1)*100));
  return t.progress||0;
}
const pctOf = t => t.doneAt?100:rawPct(t);
const progressText = t => { const k=trackOf(t);
  if (k==='time') return `${Math.floor(spentMs(t)/60000)} of ${t.est} min`;
  if (k==='count') return `${t.count||0} of ${t.total||1} ${t.unit||''}`.trim();
  if (k==='steps') return `${t.subtasks.filter(s=>s.done).length} of ${t.subtasks.length} steps`;
  return pctOf(t)+'%';
};
const minutesLeft = t => Math.max(5,Math.ceil((t.est||15)*(100-pctOf(t))/100));
// Called whenever a timer ends or is replaced, so time already spent is never lost.
function addSpent(timer, ms) {
  const t=timer?.taskId&&S.tasks.find(x=>x.id===timer.taskId); if(!t) return;
  t.spent=(t.spent||0)+Math.max(0,Math.min(ms??elapsed(timer),timer.total)); if(t.spent>1000) begin(t);
}
function setCount(id,n) {
  const t=S.tasks.find(x=>x.id===id); if(!t) return;
  t.count=Math.max(0,Math.min(t.total||1,Math.round(n)||0)); if(t.count) begin(t); commit();
  // update in place: rebuilding the panel here would swallow the next tap
  const c=$('#cnt'); if(c) { c.value=t.count; const i=$('#sheet .bar i'); if(i) i.style.width=pctOf(t)+'%'; }
}
// Time or amount reached 100%: that is not the same as finished, so ask.
function askFinished(id) {
  const t=S.tasks.find(x=>x.id===id); if(!t||t.doneAt) return;
  sheet('Did you finish it?',`<p><b>${esc(t.name)}</b></p><p class="muted">${trackOf(t)==='time'?'The planned time is complete.':'You reached the target.'} That doesn’t always mean the task itself is done.</p>
    <button class="btn primary wide" data-a="t-done" data-id="${t.id}">Yes, mark it complete</button><button class="btn wide" data-a="close">Not yet</button>`);
}
function progressSheet(id) {
  const t=S.tasks.find(x=>x.id===id); if(!t) return;
  const k=trackOf(t), p=pctOf(t), begun=t.startedAt||p>0, unit=esc(t.unit||'done');
  let body='';
  if (k==='steps') body=t.subtasks.length?`<p class="muted">Tick each step as you finish it.</p>${t.subtasks.map(s=>`<label class="inline"><input type="checkbox" data-sub="${s.id}" ${s.done?'checked':''}> ${esc(s.text)}</label>`).join('')}`:'<p class="muted">No steps yet. Add them with “Edit task”.</p>';
  else if (k==='time') body=`${bar(p)}<p><b data-spent="${t.id}">${progressText(t)}</b> · ${p}% of the planned time</p><p class="muted">This shows time completed, not whether the task is finished.</p>`;
  else if (k==='count') body=`${bar(p)}<label>${unit} so far (target ${t.total||1})<input type="number" id="cnt" inputmode="numeric" min="0" max="${t.total||1}" value="${t.count||0}"></label>
    <div class="grid2"><button class="btn" data-a="t-count" data-id="${t.id}" data-v="-1">−1</button><button class="btn" data-a="t-count" data-id="${t.id}" data-v="1">+1</button></div>`;
  else body=`<label>How far are you? <b id="pv">${p}%</b><input type="range" id="prog" min="0" max="100" step="5" value="${p}"></label>`;
  sheet(t.name,`<p>${badge(t)}</p>${body}
    ${t.doneAt?'':`<button class="btn wide ${k==='time'?'primary big':''}" data-a="start-task" data-id="${t.id}">${k==='time'?(S.timer?.taskId===t.id?'Open the timer':'▶ Start '+minutesLeft(t)+'-minute timer'):'Work on it with a timer'}</button>
    <button class="btn ${k==='time'?'':'primary'} wide" data-a="t-done" data-id="${t.id}">Finished</button>
    ${begun?`<button class="btn wide" data-a="t-reset" data-id="${t.id}">Reset to not started</button>`:`<button class="btn wide" data-a="t-begin" data-id="${t.id}">I started it</button>`}`}
    <button class="link" data-a="task-edit" data-id="${t.id}">Edit task</button>`, el=>{
    const r=$('#prog',el); if(r){ r.oninput=()=>$('#pv',el).textContent=r.value+'%'; r.onchange=()=>{ t.progress=+r.value; if(t.progress) begin(t); commit(); if(t.progress===100) askFinished(id); }; }
    const c=$('#cnt',el); if(c) c.onchange=()=>{ setCount(id,+c.value); if(rawPct(t)===100) askFinished(id); };
    $$('[data-sub]',el).forEach(x=>x.onchange=()=>{ t.subtasks.find(s=>s.id===x.dataset.sub).done=x.checked; begin(t); commit(); progressSheet(id); });
  });
}
