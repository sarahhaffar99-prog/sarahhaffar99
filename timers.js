// Activity timer and focus timer. Time comes from timestamps, so it stays right after
// switching apps, locking the phone or closing NextMark.
const elapsed = t => t.elapsed+(t.running?Date.now()-t.startedAt:0);
const clock = ms => { const s=Math.max(0,Math.round(ms/1000)); return (s>=3600?Math.floor(s/3600)+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60); };
const spoken = m => { const h=Math.floor(m/60), x=m%60; return [h?h+' hr':'', x||!h?x+' min':''].filter(Boolean).join(' '); };
const FOCUS_PRESETS=[5,10,15];
const focusFavs = () => (Array.isArray(S.settings.focusFav)?S.settings.focusFav:[25]).map(Number).filter(m=>m>0&&m<=720);
const isFocus = h => h.focus || h.name==='Focus session';

function startTimer(o) {
  const begin=()=>{ if(S.timer) addSpent(S.timer); S.timer={...o,total:o.mins*60000,elapsed:0,running:true,startedAt:Date.now(),rang:false}; save(); try{ac||=new AudioContext();}catch{} go('#timer'); };
  if (S.timer) confirmSheet('Replace current timer?',`“${S.timer.name}” is still running. It won’t be added to your history${S.timer.taskId?', but its time still counts for that task':''}.`,'Replace',begin); else begin();
}
const startFocus = mins => startTimer({kind:'focus',name:'Focus session',category:'Focus',mins});

function viewTimer() {
  const t=S.timer; if(!t) return empty('clock','No timer is running.','<div class="row"><button class="btn primary" data-a="go" data-v="#focus">Focus timer</button><button class="btn" data-a="go" data-v="#discover">Find an activity</button></div>');
  const ready=!t.running&&!elapsed(t), focus=t.kind==='focus';
  const canNotify=S.settings.notif&&self.Notification?.permission==='granted';
  return `<div class="card timer"><small class="eyebrow">${focus?'Focus session · ':''}${t.running?'In progress':ready?'Ready':'Paused'}</small><h2>${esc(t.name)}</h2>
  <div class="dial" id="dial"><div><b id="clock"></b><small id="clocksub"></small></div></div>
  <p class="muted" id="elapsed"></p>
  <button class="btn primary wide big" data-a="t-toggle">${t.running?'Pause':ready?'Start':'Resume'}</button>
  <div class="grid2"><button class="btn" data-a="t-reset-timer">Reset</button><button class="btn" data-a="t-stop">${focus?'End session':'Stop and save'}</button>
  <button class="btn" data-a="t-duration">Change time</button><button class="btn" data-a="t-extend">+5 minutes</button></div>
  <button class="link" data-a="t-cancel">Discard without saving</button>
  <label class="inline"><input type="checkbox" id="wake" ${S.settings.wake?'checked':''}> Keep the screen on while this page is open</label>
  ${canNotify?'':'<button class="btn wide" data-a="notif-on">Allow notifications</button>'}
  <p class="muted">You can leave this page or lock your phone and the time stays correct. The alert can only sound while NextMark is still running, and Android may pause it in the background. For a guaranteed alarm, also set your phone’s Clock timer.</p></div>`;
}

const hm = mins => `<div class="two"><label>Hours<input id="dh" type="number" inputmode="numeric" min="0" max="12" value="${Math.floor(mins/60)}"></label><label>Minutes<input id="dm" type="number" inputmode="numeric" min="0" max="59" value="${mins%60}"></label></div>`;
const readHM = el => Math.min(720,Math.max(0,Math.round(+$('#dh',el).value||0))*60+Math.max(0,Math.round(+$('#dm',el).value||0)));
function durationSheet() {
  const t=S.timer; if(!t) return;
  sheet('Change the time',`${hm(Math.round(t.total/60000))}<button class="btn primary wide" id="dset">Set time</button>`,el=>$('#dset',el).onclick=()=>{
    const m=readHM(el); if(!m) return toast('Enter at least 1 minute');
    if (!S.timer) return closeSheet();
    S.timer.total=m*60000; S.timer.mins=m; if (S.timer.total>elapsed(S.timer)) S.timer.rang=false;
    closeSheet(()=>commit('Time set to '+spoken(m)));
  });
}

function recordFocus(t, ms, at) {
  const minutes=Math.round(ms/60000); if (minutes<1) return 0;
  S.history.unshift({id:uid(),actId:'',taskId:t.taskId||'',name:'Focus session',category:'Focus',at,minutes,rating:0,goalId:'',focus:true});
  S.history.sort((a,b)=>b.at-a.at);
  return minutes;
}
function finishFocus(t) {
  const end=t.running?Math.min(Date.now(),t.startedAt+t.total-t.elapsed):Date.now();
  S.timer=null;
  const m=recordFocus(t,t.total,end);
  commit();
  notify({id:'timer',title:'Focus session complete'},spoken(m)+' focused. Nice work.');
  if ($('#sheet')) return toast('Focus session complete: '+spoken(m));
  if (location.hash==='#timer') { history.replaceState(history.state,'','#focus'); render(); }
  confetti();
  sheet('Session complete',`<div class="done-pop"><div class="done-ring">✓</div><h2>${spoken(m)} focused</h2><p class="muted">Total focus time: ${spoken(focusTotal())}</p></div>
    <button class="btn primary wide" data-a="focus" data-v="${m}">Go again</button><button class="btn wide" data-a="close">Done</button>`);
}
function stopTimer() {
  const t=S.timer; if(!t) return;
  if (t.kind!=='focus') return endTimer();
  const m=recordFocus(t,Math.min(elapsed(t),t.total),Date.now());
  S.timer=null; commit(m?'Saved '+spoken(m)+' of focus':'Under a minute, so nothing was saved'); go('#focus');
}
function endTimer() { const t=S.timer; if(t.running){t.elapsed=elapsed(t);t.running=false;save();render();}
  finishSheet({actId:t.actId,taskId:t.taskId,name:t.name,category:t.category,mins:Math.max(1,Math.round(t.elapsed/60000)),fromTimer:true}); }

let wakeLock=null, wakeBusy=false;
function keepAwake() {
  const want=!!(S.settings.wake && S.timer?.running && location.hash==='#timer' && !document.hidden);
  if (want && !wakeLock && !wakeBusy && navigator.wakeLock) { wakeBusy=true;
    navigator.wakeLock.request('screen').then(l=>{ wakeLock=l; l.onrelease=()=>wakeLock=null; }).catch(()=>{}).finally(()=>wakeBusy=false); }
  if (!want && wakeLock) { wakeLock.release().catch(()=>{}); wakeLock=null; }
}

let today=dkey();
function tick() {
  if (dkey()!==today) { today=dkey(); if(booted && !$('#sheet')) commit(); }   // new day: quests and totals start fresh
  keepAwake();
  $$('[data-spent]').forEach(e=>{ const x=S.tasks.find(v=>v.id===e.dataset.spent); if(x) e.textContent=progressText(x); });
  $$('[data-tl]').forEach(e=>{ const x=S.tasks.find(v=>v.id===e.dataset.tl); if(x) e.textContent=timerLabel(x); });
  const t=S.timer, pill=$('#pill');
  if (pill) { pill.hidden=!t||location.hash==='#timer';
    if(t) pill.innerHTML=`<span class="pdot ${t.running?'':'off'}"></span><b>${clock(t.total-elapsed(t))}</b><span class="pname">${t.running?'':'Paused · '}${esc(t.name)}</span>`; }
  document.body.classList.toggle('timing',!!t);
  if (!t) return;
  const left=t.total-elapsed(t);
  if ($('#clock')) { $('#clock').textContent=clock(Math.abs(left)); $('#clocksub').textContent=left>0?'remaining':'over time';
    $('#elapsed').textContent=clock(elapsed(t))+' elapsed of '+clock(t.total); $('#dial').style.setProperty('--p',Math.min(100,elapsed(t)/t.total*100)); }
  if (left<=0 && t.running && !t.rang) { t.rang=true; save();
    if (t.kind==='focus') return void setTimeout(()=>{ if(S.timer===t) finishFocus(t); });
    notify({id:'timer',title:'Time’s up: '+t.name},'Mark it complete or add more time.'); toast('Time’s up');
    if (t.taskId && !$('#sheet')) setTimeout(()=>{ if(S.timer===t) endTimer(); }); }
  if (left<=0 && t.kind==='focus' && t.rang && S.timer===t) finishFocus(t);
}

// ---------- focus page ----------
const focusLog = () => S.history.filter(isFocus);
const focusTotal = () => focusLog().reduce((a,h)=>a+h.minutes,0);
function viewFocus() {
  const log=focusLog(), d=dkey(), week=+addDays(parseKey(d),-6);
  const sum=l=>l.reduce((a,h)=>a+h.minutes,0);
  const favs=focusFavs();
  return `${S.timer?`<button class="btn primary wide" data-a="go" data-v="#timer">Open the running timer</button>`:''}
  <div class="card"><h3>Start a session</h3><div class="chips">${FOCUS_PRESETS.includes(S.settings.focusPref)?'':`<button class="chip on" data-a="focus" data-v="${S.settings.focusPref}">${spoken(S.settings.focusPref)} · preferred</button>`}${FOCUS_PRESETS.map(m=>`<button class="chip" data-a="focus" data-v="${m}">${m} min</button>`).join('')}</div>
    ${favs.length?`<p class="muted">Favorites</p><div class="chips">${favs.map(m=>`<span class="favchip"><button class="chip" data-a="focus" data-v="${m}">★ ${spoken(m)}</button><button class="chip x" data-a="fav-time-del" data-v="${m}" aria-label="Remove favorite ${spoken(m)}">✕</button></span>`).join('')}</div>`:''}
    <h3>Custom time</h3>${hm(focusDraft)}<div class="grid2"><button class="btn primary" data-a="focus-custom">Start</button><button class="btn" data-a="fav-time-add">Save as favorite</button></div></div>
  <div class="stats card"><div><b>${spoken(sum(log.filter(h=>dkey(new Date(h.at))===d)))}</b><small>today</small></div><div><b>${spoken(sum(log.filter(h=>h.at>=week)))}</b><small>last 7 days</small></div><div><b>${spoken(sum(log))}</b><small>total</small></div></div>
  <h3>History</h3>${log.length?`<ul class="list card">${log.slice(0,30).map(h=>`<li class="item"><span class="emoji-sm">${icon('clock')}</span><span class="grow"><b>${spoken(h.minutes)}</b><small>${fmtWhen(h.at)}</small></span><button class="icon-btn" data-a="hist-del" data-id="${h.id}" aria-label="Delete session">${icon('x')}</button></li>`).join('')}</ul>`:empty('clock','Your finished sessions will show here.')}`;
}
let focusDraft=25;
function focusFromInputs() { const m=readHM(document); if(!m) { toast('Enter at least 1 minute'); return 0; } focusDraft=m; return m; }
document.addEventListener('input',e=>{ if((e.target.id==='dh'||e.target.id==='dm') && !e.target.closest('#sheet')) focusDraft=readHM(document); });
document.addEventListener('change',e=>{ if(e.target.id==='wake'){ S.settings.wake=e.target.checked; save(); keepAwake(); } });
