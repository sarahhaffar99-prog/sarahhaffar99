// Four ways to track a task: by hand, by time, by steps, or by amount.
const TRACKS=[['time','Timer'],['check','Just tick it off'],['manual','I set the percentage'],['steps','Checking off steps'],['count','Amount done (pages, questions…)']];
// Pick the tracking method from what the task is called, for any kind of task.
const UNITS=/^(page|question|problem|chapter|word|exercise|lap|rep|push ?up|push-up|sit ?up|sit-up|pull ?up|pull-up|squat|glass|glasse|cup|email|message|video|lesson|flashcard|card|drawer|item|serve|mile|km|step|verse|ayah|jack|photo|picture|assignment|worksheet|time)s?$/;
const NOT_UNITS=/^(am|pm|mins?|minutes?|hours?|hrs?|days?|weeks?|months?|years?|secs?|seconds?|st|nd|rd|th|is|its|this|yes|dollars|bucks|bus|class|pass|press|dress|gas)$/;
const NUMBER_WORDS={two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,fifteen:15,twenty:20,thirty:30,forty:40,fifty:50};
const DURATIONS=[[/\b(homework|study|essay|project|revise|revision|workout|exercise|practice|gym|run|jog)\b/,30],[/\b(clean|organi[sz]e|tidy|laundry|cook|bake|read|journal|walk)\b/,20],[/\b(shower|brush|skin ?care|stretch|water)\b/,10]];
const ONE_OFF=/^(call|text|email|message|reply|send|pay|buy|order|submit|turn in|hand in|return|book|schedule|sign|print|cancel|renew|ask|tell|pick up|drop off|take out|feed|charge|rsvp|register|download|upload|pray|take (my )?(meds|medicine|vitamins))\b/;
const cap = s => s.charAt(0).toUpperCase()+s.slice(1);
function listSteps(name) {
  const colon=name.match(/^[^:\d]{2,40}:\s*(.+)$/), shop=name.match(/^(?:pack|buy|get|bring|grab|shop for|pick up)\s+(.+)$/i);
  const body=colon?.[1]||shop?.[1]; if(!body) return null;
  const items=body.split(/\s*(?:,|\band\b|&|\+)\s*/i).map(x=>x.trim()).filter(Boolean);
  if (items.length<2 || items.some(x=>x.length>30)) return null;
  // without commas, "a gift for mum and dad" is one thing, not two
  if (!colon && !body.includes(',') && (/\b(for|to|with|from)\b/i.test(body) || items.some(x=>x.split(/\s+/).length>2))) return null;
  return items.slice(0,20).map(cap);
}
function findCount(n) {
  const r=n.match(/\b(pages?|questions?|problems?|chapters?|exercises?|lessons?|verses?)\s*#?(\d+)\s*(?:-|–|to|through)\s*(\d+)/);
  if (r && +r[3]>+r[2]) return {total:+r[3]-+r[2]+1,unit:r[1].replace(/s?$/,'s')};
  const re=/(^|[^\d.:\/$#-])(\d{1,5})(?![\d.:\/])\s*(?:x\s+)?((?:(?:more|new|old|math|science|english|history|practice|tennis|jumping)\s+)?)([a-z]+(?:[- ]ups?)?)/g;
  for (let m; (m=re.exec(n)); ) {
    const before=n.slice(0,m.index+m[1].length), total=+m[2], word=m[4];
    if (/\b(chapter|page|room|grade|unit|lesson|period|level|section|part|number|no\.?|question)\s*$/.test(before)) continue;
    const known=UNITS.test(word), plural=total>1 && /[^s]s$/.test(word);
    if (total<1 || NOT_UNITS.test(word) || !(known||plural)) continue;
    let unit=m[3]+word; if (total>1 && !/s$|^km$/.test(unit)) unit+='s';
    return {total,unit:unit.slice(0,20)};
  }
  return null;
}
function detectTrack(name) {
  const raw=String(name||'').trim();
  const n=raw.toLowerCase().replace(/(\d),(?=\d{3})/g,'$1').replace(/\ba dozen\b/g,'12')
    .replace(new RegExp('\\b('+Object.keys(NUMBER_WORDS).join('|')+')\\b','g'),w=>NUMBER_WORDS[w]);
  const usual=DURATIONS.find(([re])=>re.test(n))?.[1]||15;
  const c=findCount(n);
  if (c) return {track:'count',est:usual,...c};
  const m=n.match(/(\d+(?:\.\d+)?)\s*-?\s*(hours?|hrs?|minutes?|mins?)(?![a-z])/);
  if (m && +m[1]>0) return {track:'time',est:Math.max(1,Math.min(600,Math.round(+m[1]*(m[2][0]==='h'?60:1))))};
  const steps=listSteps(raw);
  if (steps) return {track:'steps',steps,est:usual};
  if (ONE_OFF.test(n)) return {track:'check',est:usual};
  return {track:'time',est:usual};
}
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
  return k==='check'?'':pctOf(t)+'%';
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
  else if (k==='check') body='<p class="muted">Tap Finished when it is done.</p>';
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
