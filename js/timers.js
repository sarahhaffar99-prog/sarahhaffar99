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
let timerMore=false;

function viewTimer() {
  const t=S.timer; if(!t) return empty('clock','No timer is running.','<div class="row"><button class="btn primary" data-a="go" data-v="#focus">Focus timer</button><button class="btn" data-a="go" data-v="#discover">Find an activity</button></div>');
  const ready=!t.running&&!elapsed(t), focus=t.kind==='focus';
  const canNotify=S.settings.notif&&self.Notification?.permission==='granted';
  if (focus) return `<div class="grow-page">${plantSVG(Math.min(1,elapsed(t)/t.total))}
  <b id="clock">${clock(t.total-elapsed(t))}</b><p class="muted">${t.running?'Your plant is growing':ready?'Ready when you are':'Paused'}</p>
  <button class="btn primary wide big" data-a="t-toggle">${t.running?'Pause':ready?'Start':'Resume'}</button>
  <button class="btn wide" data-a="t-stop">End session</button>
  <button class="link" data-a="t-more" aria-expanded="${timerMore}">More options ${timerMore?'▾':'›'}</button>
  ${timerMore?`<div class="card"><div class="grid2"><button class="btn" data-a="t-extend">+5 minutes</button><button class="btn" data-a="t-duration">Change time</button><button class="btn" data-a="t-reset-timer">Reset</button><button class="btn" data-a="t-cancel">Discard</button></div>
  <label class="inline"><input type="checkbox" id="wake" ${S.settings.wake?'checked':''}> Keep the screen on</label>
  ${canNotify?'':'<button class="btn wide" data-a="notif-on">Allow notifications</button>'}
  <p class="muted">The time stays correct if you lock your phone. The alert may not sound in the background, so set your phone’s alarm if it matters.</p></div>`:''}</div>`;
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
  sheet('Session complete',`<div class="done-pop">${plantSVG(1)}<h2>${spoken(m)} focused</h2><p class="muted">Total focus time: ${spoken(focusTotal())}</p></div>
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
  if ($('#clock')) { $('#clock').textContent=clock(Math.abs(left)); if ($('#dial')) { $('#clocksub').textContent=left>0?'remaining':'over time';
      $('#elapsed').textContent=clock(elapsed(t))+' elapsed of '+clock(t.total); $('#dial').style.setProperty('--p',Math.min(100,elapsed(t)/t.total*100)); }
    else growPlant(Math.min(1,elapsed(t)/t.total)); }
  if (left<=0 && t.running && !t.rang) { t.rang=true; save();
    if (t.kind==='focus') return void setTimeout(()=>{ if(S.timer===t) finishFocus(t); });
    notify({id:'timer',title:'Time’s up: '+t.name},'Mark it complete or add more time.'); toast('Time’s up');
    if (t.taskId && !$('#sheet')) setTimeout(()=>{ if(S.timer===t) endTimer(); }); }
  if (left<=0 && t.kind==='focus' && t.rang && S.timer===t) finishFocus(t);
}

// ---------- focus page ----------
const focusLog = () => S.history.filter(isFocus);
const focusTotal = () => focusLog().reduce((a,h)=>a+h.minutes,0);
let focusMore=false;
const DIAL_C=2*Math.PI*120;
// one turn of the ring is an hour; keep turning for more
const dialPos = m => { const part=m%60||60, a=part/60*2*Math.PI; return {cx:150+120*Math.sin(a),cy:150-120*Math.cos(a),dash:part/60*DIAL_C+' '+DIAL_C}; };
const dialNum = m => m<60?String(m):Math.floor(m/60)+':'+pad(m%60);
const dialUnit = m => m<60?(m===1?'minute':'minutes'):m===60?'hour':'hours';
const QUICK_FOCUS=[15,25,45,60,90,120,180,240];
function viewFocus() {
  const log=focusLog(), d=dkey(), week=+addDays(parseKey(d),-6);
  const sum=l=>l.reduce((a,h)=>a+h.minutes,0);
  const favs=focusFavs(), p=dialPos(focusDraft);
  return `${S.timer?`<button class="btn primary wide" data-a="go" data-v="#timer">Open the running timer</button>`:''}
  <div class="fdial">
    <svg id="fdial" viewBox="0 0 300 300" role="slider" tabindex="0" aria-label="Minutes to focus" aria-valuemin="1" aria-valuemax="720" aria-valuetext="${spoken(focusDraft)}" aria-valuenow="${focusDraft}">
      <circle class="track" cx="150" cy="150" r="120"/><circle class="fill" cx="150" cy="150" r="120" stroke-dasharray="${p.dash}" transform="rotate(-90 150 150)"/>
      <circle class="knob" cx="${p.cx}" cy="${p.cy}" r="21"/>
      <text class="num" x="150" y="165">${dialNum(focusDraft)}</text><text class="unit" x="150" y="200">${dialUnit(focusDraft)}</text></svg>
    <div class="fstep"><button class="round" data-a="dial-step" data-v="-1" aria-label="One minute less">−</button><span>Go round again<br>for over 1 hour</span><button class="round" data-a="dial-step" data-v="1" aria-label="One minute more">+</button></div>
    <div class="qfocus" role="group" aria-label="Quick times">${QUICK_FOCUS.map(m=>`<button class="chip ${focusDraft===m?'on':''}" data-a="dial-set" data-v="${m}">${spoken(m)}</button>`).join('')}</div>
    <button class="link" data-a="focus-long">Type an exact time</button>
    <button class="btn primary wide fstart" data-a="focus" data-v="${focusDraft}">Start</button>
    <h3>Choose your plant</h3>${plantPicker()}
  </div>
  <button class="link center fmore" data-a="focus-more" aria-expanded="${focusMore}">Favorites and history ${focusMore?'▾':'›'}</button>
  ${focusMore?`<div class="card"><h3>Favorites</h3><div class="chips">${favs.map(m=>`<span class="favchip"><button class="chip" data-a="focus" data-v="${m}">★ ${spoken(m)}</button><button class="chip x" data-a="fav-time-del" data-v="${m}" aria-label="Remove favorite ${spoken(m)}">✕</button></span>`).join('')}</div>
    <button class="btn wide" data-a="fav-time-add">Save ${spoken(focusDraft)} as favorite</button></div>
  <div class="stats card"><div><b>${spoken(sum(log.filter(h=>dkey(new Date(h.at))===d)))}</b><small>today</small></div><div><b>${spoken(sum(log.filter(h=>h.at>=week)))}</b><small>last 7 days</small></div><div><b>${spoken(sum(log))}</b><small>total</small></div></div>
  ${log.length?`<ul class="list card">${log.slice(0,30).map(h=>`<li class="item"><span class="emoji-sm">${icon('clock')}</span><span class="grow"><b>${spoken(h.minutes)}</b><small>${fmtWhen(h.at)}</small></span><button class="icon-btn" data-a="hist-del" data-id="${h.id}" aria-label="Delete session">${icon('x')}</button></li>`).join('')}</ul>`:'<p class="muted center">Your finished sessions will show here.</p>'}`:''}`;
}
// Changes the number and ring in place, so dragging stays smooth.
function setDial(m) {
  focusDraft=Math.min(720,Math.max(1,Math.round(m)));
  const svg=$('#fdial'); if(!svg) return;
  const p=dialPos(focusDraft), knob=$('.knob',svg);
  $('.fill',svg).setAttribute('stroke-dasharray',p.dash); knob.setAttribute('cx',p.cx); knob.setAttribute('cy',p.cy);
  $('.num',svg).textContent=dialNum(focusDraft); $('.unit',svg).textContent=dialUnit(focusDraft);
  svg.setAttribute('aria-valuetext',spoken(focusDraft)); $$('[data-a=dial-set]').forEach(b=>b.classList.toggle('on',+b.dataset.v===focusDraft));
  svg.setAttribute('aria-valuenow',focusDraft);
  $('.fstart').dataset.v=focusDraft;
  const fav=$('[data-a=fav-time-add]'); if(fav) fav.textContent='Save '+spoken(focusDraft)+' as favorite';
}
function wireFocus() {
  const svg=$('#fdial'); if(!svg) return;
  let last=null, total=0;
  const angle=e=>{ const r=svg.getBoundingClientRect(), a=Math.atan2(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY); return a<0?a+2*Math.PI:a; };
  const show=()=>setDial(Math.max(5,Math.round(total/5)*5));
  const turn=e=>{ const a=angle(e); let d=a-last; if(d>Math.PI) d-=2*Math.PI; if(d<-Math.PI) d+=2*Math.PI; last=a;
    total=Math.max(0,Math.min(720,total+d/(2*Math.PI)*60)); show(); };
  svg.onpointerdown=e=>{ e.preventDefault(); svg.setPointerCapture(e.pointerId); last=angle(e);
    // a tap picks that spot within the hour you are already on
    total=Math.floor(Math.max(0,focusDraft-1)/60)*60+(last/(2*Math.PI))*60; show(); svg.onpointermove=turn; };
  svg.onpointerup=svg.onpointercancel=()=>{ svg.onpointermove=null; };
  svg.onkeydown=e=>{ const step={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key]; if(step) { e.preventDefault(); setDial(focusDraft+step); } };
}
function longFocusSheet() {
  sheet('Longer time',`${hm(focusDraft)}<button class="btn primary wide" id="lset">Set time</button>`,el=>$('#lset',el).onclick=()=>{
    const m=readHM(el); if(!m) return toast('Enter at least 1 minute'); closeSheet(()=>setDial(m)); });
}

// ---------- the plant that grows during a focus session ----------
const PLANTS={daisy:'Daisy',sunflower:'Sunflower',tulip:'Tulip',cactus:'Cactus',tree:'Tree'};
const myPlant = () => PLANTS[S.settings.plant]?S.settings.plant:'daisy';
const STEM='<g class="stem"><path d="M150 220V90" stroke="#2f8a5b" stroke-width="9" stroke-linecap="round" fill="none"/></g>';
const LEAVES='<path class="leaf l1" d="M150 185c-55 5-75-30-72-48 40-4 70 12 72 48z" fill="#4fb57f"/><path class="leaf l2" d="M150 165c55 5 75-30 72-48-40-4-70 12-72 48z" fill="#4fb57f"/>';
const round_=(cx,cy,r,fill)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
// Every plant uses the same growing parts: a stem, then three pieces (l1 l2 l3), then the finish (bloom).
const PLANT_ART={
  daisy:STEM+LEAVES+'<path class="leaf l3" d="M150 135c-42 4-57-23-55-37 31-3 53 9 55 37z" fill="#63c690"/><g class="bloom">'+[[150,62],[176,81],[166,112],[134,112],[124,81]].map(p=>round_(...p,20,'#ff8fc4')).join('')+round_(150,90,17,'#ffd95c')+'</g>',
  sunflower:STEM+LEAVES+'<path class="leaf l3" d="M150 140c42 4 57-23 55-37-31-3-53 9-55 37z" fill="#63c690"/><g class="bloom">'+Array.from({length:12},(_,i)=>`<ellipse cx="150" cy="50" rx="13" ry="28" fill="#ffc93c" transform="rotate(${i*30} 150 90)"/>`).join('')+round_(150,90,29,'#7a4a24')+'</g>',
  tulip:STEM+'<path class="leaf l1" d="M150 220C100 205 85 160 92 120c35 18 55 55 58 100z" fill="#4fb57f"/><path class="leaf l2" d="M150 220c50-15 65-60 58-100-35 18-55 55-58 100z" fill="#63c690"/><path class="leaf l3" d="M150 180c-30-8-40-35-36-60 22 10 34 32 36 60z" fill="#3fa46f"/><g class="bloom"><path d="M112 55l20 20 18-30 18 30 20-20c10 45-8 72-38 72s-48-27-38-72z" fill="#e5489a"/></g>',
  cactus:'<g class="stem"><rect x="128" y="75" width="44" height="150" rx="22" fill="#3f9d6b"/><path d="M150 90v125" stroke="#2f8a5b" stroke-width="3"/></g><path class="leaf l1" d="M135 180h-25a22 22 0 0 1-22-22v-28" stroke="#3f9d6b" stroke-width="24" stroke-linecap="round" fill="none"/><path class="leaf l2" d="M165 160h22a22 22 0 0 0 22-22v-24" stroke="#4fb57f" stroke-width="24" stroke-linecap="round" fill="none"/><path class="leaf l3" d="M134 125h-14a14 14 0 0 1-14-14V96" stroke="#4fb57f" stroke-width="15" stroke-linecap="round" fill="none"/><g class="bloom">'+[[150,62],[166,76],[134,76]].map(p=>round_(...p,13,'#ff8fc4')).join('')+round_(150,77,9,'#ffd95c')+'</g>',
  tree:'<g class="stem"><path d="M150 222V105" stroke="#8a5a33" stroke-width="18" stroke-linecap="round" fill="none"/></g><g class="leaf l1">'+round_(108,140,34,'#4fb57f')+'</g><g class="leaf l2">'+round_(192,135,36,'#3fa46f')+'</g><g class="leaf l3">'+round_(150,115,44,'#63c690')+'</g><g class="bloom">'+round_(150,75,42,'#4fb57f')+[[112,135],[190,128],[150,70],[140,122],[175,95]].map(p=>round_(...p,10,'#e5484d')).join('')+'</g>'};
const plantSVG = (p,kind=myPlant(),live=true) => `<svg class="plant" ${live?'id="plant"':''} viewBox="0 0 300 320" data-stage="${plantStage(p)}" style="--g:${p}" aria-hidden="true">
  <ellipse cx="150" cy="300" rx="110" ry="12" fill="#000" opacity=".08"/>${PLANT_ART[kind]}
  <path d="M97 232h106l-14 66h-78z" fill="#c9468f"/><rect x="86" y="216" width="128" height="24" rx="8" fill="#9b45c4"/></svg>`;
const plantPicker = () => `<div class="plants" role="group" aria-label="Choose your plant">${Object.entries(PLANTS).map(([k,n])=>`<button class="${myPlant()===k?'on':''}" aria-pressed="${myPlant()===k}" data-a="plant" data-v="${k}">${plantSVG(1,k,false)}<span>${n}</span></button>`).join('')}</div>`;
const plantStage = p => p>=.9?4:p>=.6?3:p>=.35?2:p>=.12?1:0;
const growPlant = p => { const el=$('#plant'); if(!el) return; el.style.setProperty('--g',p); el.dataset.stage=plantStage(p); };

let focusDraft=25;
document.addEventListener('change',e=>{ if(e.target.id==='wake'){ S.settings.wake=e.target.checked; save(); keepAwake(); } });
