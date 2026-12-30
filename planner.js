// Smart daily planner. Plain rules on the device: no AI service, nothing leaves the phone.
let draft=null;
const toMin = t => { const [h,m]=String(t).split(':').map(Number); return h*60+m; };
const toHM = m => pad(Math.floor(m/60))+':'+pad(m%60);
const blockEnd = (b,d) => +parseKey(d,b.end);
const planPrefs = () => ({from:'09:00',to:'21:00',brk:10,remind:false,...S.settings.plan});
const nowMin = () => { const d=new Date(); return Math.ceil((d.getHours()*60+d.getMinutes())/5)*5; };
// Things that must not move: calendar events and tasks that already have a time.
function fixedBlocks(day) {
  const out=[], lo=+parseKey(day), hi=+addDays(parseKey(day),1);
  for (const e of eventsOn(day)) if (!e.allDay && e.busy) out.push({start:Math.max(0,Math.round((evStart(e)-lo)/60000)),end:Math.min(1439,Math.round((Math.min(+evEnd(e),hi)-lo)/60000)),title:e.title,type:'fixed',fixed:true});
  for (const t of S.tasks) if (!t.doneAt && t.date===day && t.time) { const s=toMin(t.time); out.push({start:s,end:Math.min(1439,s+minutesLeft(t)),title:t.name,taskId:t.id,type:'task',fixed:true}); }
  return out.sort((a,b)=>a.start-b.start);
}
function gaps(from,to,busy) {
  const out=[]; let c=from;
  for (const b of [...busy].sort((a,b)=>a.start-b.start)) { if (b.end<=c) continue; if (b.start>c) out.push([c,Math.min(b.start,to)]); c=Math.max(c,b.end); if(c>=to) break; }
  if (c<to) out.push([c,to]);
  return out.filter(g=>g[1]-g[0]>=5);
}
function candidates(day,energy) {
  const pr={urgent:40,high:28,medium:15,low:5};
  const list=S.tasks.filter(t=>!t.doneAt && !t.time && (!t.date||t.date<=dkey(addDays(parseKey(day),2))))
    .map(t=>{ let s=pr[t.priority]||0; if(t.date) s+= t.date<day?50:t.date===day?35:10; else s+=2; if((t.energy||2)>energy) s-=30; if(t.goalId) s+=4;
      return {taskId:t.id,title:t.name,mins:minutesLeft(t),energy:t.energy||2,type:'task',score:s}; }).sort((a,b)=>b.score-a.score);
  for (const h of S.habits) if (habitScheduled(h,parseKey(day)) && h.start<=day && !h.log[day]) list.push({habitId:h.id,title:h.name,mins:10,energy:1,type:'habit',score:12});
  return list.sort((a,b)=>b.score-a.score);
}
function makePlan(day,from,to,energy,brk) {
  const fixed=fixedBlocks(day), blocks=fixed.map(b=>({...b})), left=candidates(day,energy), skipped=[];
  if (day===dkey()) from=Math.max(from,nowMin());
  let worked=0;
  for (const [a,b] of gaps(from,to,fixed)) {
    let c=a;
    while (left.length) {
      const i=left.findIndex(x=>x.mins<=b-c && x.energy<=energy+1);
      if (i<0) break;
      const x=left.splice(i,1)[0];
      blocks.push({start:c,end:c+x.mins,title:x.title,type:x.type,taskId:x.taskId||'',habitId:x.habitId||''}); c+=x.mins; worked+=x.mins;
      // a break after a long stretch, or after anything of half an hour or more
      if (brk && left.length && (worked>=45||x.mins>=30) && c+brk<b) { blocks.push({start:c,end:c+brk,title:'Break',type:'break'}); c+=brk; worked=0; }
    }
    if (b-c>=15) blocks.push({start:c,end:b,title:'Free time',type:'free'});
    worked=0;
  }
  for (const x of left) if (x.type==='task') skipped.push(x.title);
  return {date:day,skipped,from:Math.min(from,to),to,blocks:blocks.sort((a,b)=>a.start-b.start).map(b=>({id:uid(),...b,start:toHM(b.start),end:toHM(Math.min(1439,b.end))}))};
}
// Next opening that is long enough, today first and then tomorrow.
function nextSlot(taskId) {
  const t=S.tasks.find(x=>x.id===taskId); if(!t) return null;
  const p=planPrefs(), need=minutesLeft(t);
  for (let i=0;i<7;i++) {
    const day=dkey(addDays(parseKey(dkey()),i)), busy=fixedBlocks(day);
    if (S.plan?.date===day) for (const b of S.plan.blocks) if (b.type==='task'||b.type==='habit') busy.push({start:toMin(b.start),end:toMin(b.end)});
    const from=i?toMin(p.from):Math.max(toMin(p.from),nowMin());
    const g=gaps(from,toMin(p.to),busy).find(g=>g[1]-g[0]>=need);
    if (g) return {day,start:toHM(g[0]),end:toHM(g[0]+need)};
  }
  return null;
}
const missedBlocks = () => S.plan?.date ? S.plan.blocks.filter(b=>b.type==='task'&&b.taskId&&!b.moved&&blockEnd(b,S.plan.date)<Date.now()&&S.tasks.some(t=>t.id===b.taskId&&!t.doneAt)) : [];
function planRow(b,i,edit) {
  const t=b.taskId&&S.tasks.find(x=>x.id===b.taskId), done=t?.doneAt, when=fmtTime(b.start)+' – '+fmtTime(b.end);
  if (edit && !b.fixed && b.type!=='free') return `<li class="item planrow edit"><input value="${esc(b.title)}" data-ptitle="${i}" maxlength="120" aria-label="Name of item">
    <div class="row"><label>Starts<input type="time" value="${b.start}" data-pstart="${i}"></label><label>Minutes<input type="number" inputmode="numeric" min="5" max="600" value="${toMin(b.end)-toMin(b.start)}" data-plen="${i}"></label><button class="icon-btn" data-a="plan-remove" data-v="${i}" aria-label="Remove ${esc(b.title)}">${icon('x')}</button></div></li>`;
  if (edit) return `<li class="item planrow"><span class="grow"><b>${esc(b.title)}</b><small>${when}${b.fixed?' · fixed':''}</small></span></li>`;
  return `<li class="item planrow ${done?'done':''}"><span class="grow"><b>${esc(b.title)}</b><small>${when}${b.fixed?' · fixed':''}</small></span>${t&&!done?`<button class="btn small" data-a="task-progress" data-id="${t.id}">Open</button>`:''}</li>`;
}
function viewPlanner() {
  const p=planPrefs(), saved=S.plan?.date>=dkey()?S.plan:null, missed=missedBlocks();
  if (draft) return `<div class="card"><h3>Suggested plan · ${fmtDate(draft.date)}</h3><p class="muted">Rename, retime, change the length, remove or add your own. Then accept.</p>
    ${draft.blocks.length?`<ul class="list">${draft.blocks.map((b,i)=>planRow(b,i,true)).join('')}</ul>`:'<p class="muted">There is no room left in those hours.</p>'}
    <button class="btn wide" data-a="plan-add">${icon('plus')} Add my own item</button>
    ${draft.skipped.length?`<p class="muted">Didn’t fit: ${esc(draft.skipped.slice(0,6).join(', '))}${draft.skipped.length>6?'…':''}</p>`:''}</div>
    <button class="btn primary wide" data-a="plan-accept">Accept plan</button><div class="grid2"><button class="btn" data-a="plan-make">Suggest again</button><button class="btn" data-a="plan-reject">Reject</button></div>`;
  return `${missed.length?`<div class="card due"><b>Not finished yet</b>${missed.map(b=>`<div class="row between"><span class="grow">${esc(b.title)}</span><button class="btn small" data-a="plan-move" data-id="${b.id}">Find another time</button></div>`).join('')}</div>`:''}
  ${saved?`<div class="card"><h3>Your plan · ${fmtDate(saved.date)}</h3><ul class="list">${saved.blocks.map((b,i)=>planRow(b,i,false)).join('')||'<li class="muted">Empty.</li>'}</ul><div class="grid2"><button class="btn" data-a="plan-edit">Edit plan</button><button class="btn" data-a="plan-clear">Clear this plan</button></div></div>`:''}
  <div class="card"><h3>${saved?'Plan again':'Plan my day'}</h3>
    ${f.sel('pday','Day','0',[['0','Today'],['1','Tomorrow']])}
    <div class="two">${f.text('pfrom','From',p.from,'type="time"')}${f.text('pto','Until',p.to,'type="time"')}</div>
    <div class="two">${f.sel('penergy','Energy',S.settings.defaults.energy,EN)}${f.sel('pbrk','Breaks',p.brk,[[0,'None'],[5,'5 min'],[10,'10 min'],[15,'15 min'],[30,'30 min']])}</div>
    <label class="inline"><input type="checkbox" id="premind" ${p.remind?'checked':''}> Remind me when each item starts</label>
    <button class="btn primary wide" data-a="plan-make">Suggest a plan</button>
    <p class="muted">Calendar events and timed tasks stay where they are. Accepting a plan does not change your tasks or calendar.</p></div>`;
}
let planInput=null;
const sortBlocks = l => l.sort((x,y)=>toMin(x.start)-toMin(y.start));
// Free time is whatever is left over, so it is recalculated after every edit.
function refillFree() {
  const busy=draft.blocks.filter(b=>b.type!=='free');
  const free=gaps(draft.from,draft.to,busy.map(b=>({start:toMin(b.start),end:toMin(b.end)}))).filter(g=>g[1]-g[0]>=15)
    .map(([a,b])=>({id:uid(),start:toHM(a),end:toHM(b),title:'Free time',type:'free'}));
  draft.blocks=sortBlocks([...busy,...free]);
}
const planClash = (s,e,self) => draft.blocks.find(o=>o!==self&&o.type!=='free'&&s<toMin(o.end)&&e>toMin(o.start));
function placeBlock(b,start,len) {
  const e=start+len;
  if (!(len>=5) || e>1439) { toast('Choose at least 5 minutes, ending before midnight.'); return false; }
  const hit=planClash(start,e,b); if (hit) { toast(`That overlaps “${hit.title}” (${fmtTime(hit.start)} – ${fmtTime(hit.end)}).`); return false; }
  b.start=toHM(start); b.end=toHM(e); draft.from=Math.min(draft.from,start); draft.to=Math.max(draft.to,e); return true;
}
function wirePlanner() {
  if (!draft) return;
  const retime=(i,start,len)=>{ const b=draft.blocks[i];
    if (placeBlock(b,start,len)) refillFree();
    render(); };
  $$('[data-ptitle]').forEach(el=>el.onchange=()=>{ const b=draft.blocks[+el.dataset.ptitle], v=el.value.trim();
    if (!v) return void (el.value=b.title); b.title=v; });
  $$('[data-pstart]').forEach(el=>el.onchange=()=>{ const i=+el.dataset.pstart, b=draft.blocks[i]; if(el.value) retime(i,toMin(el.value),toMin(b.end)-toMin(b.start)); });
  $$('[data-plen]').forEach(el=>el.onchange=()=>{ const i=+el.dataset.plen, b=draft.blocks[i]; retime(i,toMin(b.start),Math.round(+el.value)); });
}
function addPlanItem() {
  const free=draft.blocks.find(b=>b.type==='free'), start=free?toMin(free.start):Math.min(1380,Math.max(draft.from,...draft.blocks.map(b=>toMin(b.end))));
  sheet('Add to plan',`<label>What is it?<input id="pname" maxlength="120" placeholder="Lunch, call a friend"></label>
    <div class="two"><label>Starts<input id="pat" type="time" value="${toHM(start)}"></label><label>Minutes<input id="pmins" type="number" inputmode="numeric" min="5" max="600" value="30"></label></div>
    <label class="inline"><input type="checkbox" id="pbreak"> This is a break</label><button class="btn primary wide" id="padd">Add</button>`,el=>$('#padd',el).onclick=()=>{
    const name=$('#pname',el).value.trim(), brk=$('#pbreak',el).checked, at=$('#pat',el).value;
    if (!name&&!brk) return toast('Give it a name.'); if (!at) return toast('Choose a start time.');
    const b={id:uid(),title:name||'Break',type:brk?'break':'task'};
    if (!placeBlock(b,toMin(at),Math.round(+$('#pmins',el).value))) return;
    draft.blocks.push(b); refillFree(); closeSheet(render); });
}
function plannerWidget(L) {
  const s=S.plan?.date===dkey()?S.plan:null, now=Date.now();
  const l=s?s.blocks.filter(b=>blockEnd(b,s.date)>now).slice(0,L?3:1):[], miss=missedBlocks().length;
  return wcard('Daily planner',(l.length?l.map(b=>`<button class="wrow" data-a="go" data-v="#planner"><span>${esc(b.title)}</span><small class="muted">${fmtTime(b.start)} – ${fmtTime(b.end)}</small></button>`).join(''):`<p class="muted">${s?'Nothing left in today’s plan.':'No plan for today yet.'}</p>`)+(miss?`<p class="muted">${miss} unfinished</p>`:'')+`<button class="btn small" data-a="go" data-v="#planner">${s?'Open plan':'Plan my day'}</button>`);
}
const PLAN_ACTIONS={
  'plan-make':()=>{ const form=$('[name=pfrom]');
    if (form) { planInput={day:+$('[name=pday]').value,from:$('[name=pfrom]').value||'09:00',to:$('[name=pto]').value||'21:00',energy:+$('[name=penergy]').value,brk:+$('[name=pbrk]').value};
      S.settings.plan={from:planInput.from,to:planInput.to,brk:planInput.brk,remind:$('#premind').checked}; save(); }
    const i=planInput; if(!i) return;
    if (toMin(i.to)<=toMin(i.from)) return toast('“Until” must be later than “From”.');
    draft=makePlan(dkey(addDays(parseKey(dkey()),i.day)),toMin(i.from),toMin(i.to),i.energy,i.brk); render(); scrollTo(0,0); },
  'plan-accept':()=>{ S.plan={date:draft.date,blocks:draft.blocks,remind:planPrefs().remind}; draft=null; if(S.plan.remind) askNotifications(); commit('Plan saved'); scrollTo(0,0); },
  'plan-reject':()=>{ draft=null; render(); scrollTo(0,0); toast('Suggestion discarded'); },
  'plan-remove':(id,v)=>{ draft.blocks.splice(+v,1); refillFree(); render(); },
  'plan-add':addPlanItem,
  'plan-edit':()=>{ const b=S.plan.blocks; const p=planPrefs();
    draft={date:S.plan.date,skipped:[],blocks:b.map(x=>({...x})),from:b.length?Math.min(...b.map(x=>toMin(x.start))):toMin(p.from),to:b.length?Math.max(...b.map(x=>toMin(x.end))):toMin(p.to)}; render(); scrollTo(0,0); },
  'plan-clear':()=>confirmSheet('Clear this plan?','Your tasks and calendar are not affected.','Clear',()=>{ S.plan=null; commit('Plan cleared'); }),
  'plan-move':id=>{ const b=S.plan?.blocks.find(x=>x.id===id); if(!b) return; const slot=nextSlot(b.taskId);
    if (!slot) return toast('No opening long enough in the next 7 days.');
    confirmSheet('Move to this time?',`${b.title}: ${fmtDate(slot.day)}, ${fmtTime(slot.start)} – ${fmtTime(slot.end)}`,'Move it',()=>{
      b.moved=true;
      if (slot.day===S.plan.date) S.plan.blocks=[...S.plan.blocks,{id:uid(),start:slot.start,end:slot.end,title:b.title,type:'task',taskId:b.taskId}].sort((x,y)=>toMin(x.start)-toMin(y.start));
      else { const t=S.tasks.find(x=>x.id===b.taskId); t.date=slot.day; t.time=slot.start; }
      commit('Moved to '+fmtDate(slot.day)+' '+fmtTime(slot.start)); }); }
};
