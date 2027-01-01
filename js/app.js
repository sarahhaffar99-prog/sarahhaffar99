const QUOTES=['Small starts beat perfect plans.','You don’t need more time, just the next five minutes.','Done gently is still done.','Curiosity is a better companion than a feed.','Make one thing exist today.','Rest counts when you choose it.','Progress likes to be quiet.','Begin badly, then improve.','Your attention is worth spending well.','One drawer, one page, one walk: it adds up.','Future you will notice.','The first minute is the hardest one.','Look up. Something is happening out there.','Trade one scroll for one story of your own.','Consistency forgives the odd missed day.','Try it before you judge your mood.','Little by little is a real strategy.','Boredom is an open door.','Finish something tiny and feel the click.','Be where your feet are.','You can restart at any hour.','Practice turns “can’t” into “not yet”.','Choose the thing you’ll be glad you did.','A good day can start this afternoon.'];
const ACCENTS=['orchid','rose','violet','blue','green','yellow'];

function applyTheme() {
  const t=S.settings.theme, dark=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
  const r=document.documentElement; r.dataset.theme=dark?'dark':'light';
  r.dataset.accent=ACCENTS.includes(S.settings.accent)?S.settings.accent:'orchid';
  const bar={rose:['#fff1f5','#1d0d27'],violet:['#f4f1fd','#1d0d27'],blue:['#eff7fd','#0b1730'],green:['#f0f9f3','#0a1f17'],yellow:['#fffaea','#191500']}[r.dataset.accent]||['#fbf0fa','#1d0d27'];
  $('meta[name=theme-color]').content=bar[dark?1:0];
}
function viewStats(range='week') {
  const days=range==='week'?7:30, start=addDays(parseKey(dkey()),-(days-1));
  const inR=ms=>ms>=+start;
  const tasks=S.tasks.filter(t=>t.doneAt&&inR(t.doneAt)), acts=S.history.filter(h=>inR(h.at));
  const habitDays=[]; S.habits.forEach(h=>Object.entries(h.log).forEach(([k,v])=>{if(v==='done'&&parseKey(k)>=start)habitDays.push(k);}));
  const goals=S.goals.filter(g=>tasks.some(t=>t.goalId===g.id)||acts.some(h=>h.goalId===g.id)||g.milestones.some(m=>m.done&&inR(m.doneAt||0))||S.habits.some(h=>h.goalId===g.id&&Object.entries(h.log).some(([k,v])=>v==='done'&&parseKey(k)>=start)));
  const n=range==='week'?7:5, labels=[], series=[];
  for (let i=0;i<n;i++) {
    const a=range==='week'?addDays(start,i):addDays(parseKey(dkey()),-(35-1)+i*7), len=range==='week'?1:7;
    const keys=new Set(Array.from({length:len},(_,j)=>dkey(addDays(a,j))));
    labels.push(range==='week'?a.toLocaleDateString(undefined,{weekday:'short'}):(a.getMonth()+1)+'/'+a.getDate());
    series.push({t:S.tasks.filter(t=>t.doneAt&&keys.has(dkey(new Date(t.doneAt)))).length, h:S.habits.reduce((s,h)=>s+[...keys].filter(k=>h.log[k]==='done').length,0), m:S.history.filter(h=>keys.has(dkey(new Date(h.at)))).reduce((s,h)=>s+h.minutes,0)});
  }
  const wd=[0,0,0,0,0,0,0]; tasks.forEach(t=>wd[(new Date(t.doneAt).getDay()+6)%7]++); habitDays.forEach(k=>wd[(parseKey(k).getDay()+6)%7]++);
  const cats={}; acts.forEach(h=>h.category&&(cats[h.category]=(cats[h.category]||0)+1));
  const top=Object.entries(cats).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const names=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], best=Math.max(...wd);
  return `<div class="tabs"><button class="chip ${range==='week'?'on':''}" data-a="go" data-v="#stats">Last 7 days</button><button class="chip ${range==='month'?'on':''}" data-a="go" data-v="#stats/month">Last 30 days</button></div>
  <div class="stats card"><div><b>${tasks.length}</b><small>tasks done</small></div><div><b>${habitDays.length}</b><small>habit check-ins</small></div><div><b>${goals.length}</b><small>goals progressed</small></div><div><b>${new Set(acts.map(h=>h.actId||h.name)).size}</b><small>activities tried</small></div><div><b>${acts.reduce((s,h)=>s+h.minutes,0)}</b><small>activity minutes</small></div></div>
  <div class="card"><h3>Productivity score</h3>${range==='week'?barChart([...Array(7)].map((_,i)=>dayScore(S,dkey(addDays(start,i))).score||0),labels,'%',100):barChart([...Array(5)].map((_,i)=>{const v=[...Array(7)].map((_,j)=>dayScore(S,dkey(addDays(parseKey(dkey()),-34+i*7+j))).score).filter(x=>x!==null);return v.length?Math.round(v.reduce((a,b)=>a+b)/v.length):0;}),labels,'%',100)+'<small class="muted">Weekly average</small>'}</div>
  <div class="card"><h3>Tasks completed</h3>${barChart(series.map(s=>s.t),labels)}</div><div class="card"><h3>Habit check-ins</h3>${barChart(series.map(s=>s.h),labels)}</div><div class="card"><h3>Activity minutes</h3>${barChart(series.map(s=>s.m),labels)}</div>
  <div class="card"><h3>Most productive days</h3>${best?`<p>${names.filter((_,i)=>wd[i]===best).join(', ')}</p>${barChart(wd,names)}`:'<p class="muted">Complete some tasks or habits to see this.</p>'}</div>
  <div class="card"><h3>Favorite activity categories</h3>${top.length?top.map(([c,v])=>`<div class="row between"><span>${emojiFor(c)} ${esc(c)}</span><b>${v}</b></div>${bar(Math.round(v/top[0][1]*100))}`).join(''):'<p class="muted">Complete an activity to see this.</p>'}</div>
  <div class="card"><h3>Goal progress now</h3>${S.goals.map(g=>`<div class="row between"><span>${esc(g.name)}</span><b>${goalProgress(S,g)}%</b></div>${bar(goalProgress(S,g))}`).join('')||'<p class="muted">No goals yet.</p>'}</div>`;
}
function viewHistory() {
  return S.history.length?`<ul class="list card">${S.history.map(h=>`<li class="item"><span class="emoji-sm">${icon(h.rating>0?'heart':'clock')}</span><span class="grow"><b>${esc(h.name)}</b><small>${fmtWhen(h.at)} · ${h.minutes} min</small></span>${h.actId?`<button class="btn small" data-a="act-open" data-id="${h.actId}">Again</button>`:''}<button class="icon-btn" data-a="hist-del" data-id="${h.id}" aria-label="Delete entry">${icon('x')}</button></li>`).join('')}</ul>`:empty('clock','Activities you finish appear here.');
}
function viewFavorites() { return '<h3>Favorites</h3>'+actList(byIds(S.fav),'Tap the heart on any activity.')+'<h3>Saved for later</h3>'+actList(byIds(S.saved),'Nothing saved yet.'); }

function viewSettings() {
  const s=S.settings;
  return `<div class="card"><h3>You</h3><div class="profile"><span class="bigav">${avatarHTML()}</span><div><label class="btn small">${s.avatar?'Change photo':'Add a profile picture'}<input type="file" id="avatar-file" accept="image/*" hidden></label>${s.avatar?'<button class="btn small" id="avatar-del">Remove photo</button>':''}</div></div>${f.text('uname','Your first name',s.name,'maxlength="20" autocomplete="given-name"')}${f.text('greeting','Your own greeting (optional)',s.greeting,'maxlength="30" placeholder="Good morning"')}${f.text('focuspref','Preferred focus length (minutes)',s.focusPref,'type="number" inputmode="numeric" min="1" max="720"')}</div>
  <div class="card"><h3>Sync between devices</h3><button class="btn wide" data-a="go" data-v="#sync">${syncInfo?.on?'Sync is on':'Set up sync'}</button></div>
  <div class="card"><h3>Calendar</h3><button class="btn wide" data-a="go" data-v="#calendar">${S.cal.connected?'Google Calendar connected':'Connect Google Calendar'}</button></div>
  <div class="card"><h3>Appearance</h3>${f.sel('theme','Theme',s.theme,[['auto','Match phone'],['light','Light'],['dark','Dark']])}
  <p>Accent color</p><div class="chips">${ACCENTS.map(k=>`<button class="chip ${s.accent===k?'on':''}" data-a="accent" data-v="${k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div></div>
  <div class="card"><h3>Notifications</h3><label class="inline"><input type="checkbox" id="notif" ${s.notif&&self.Notification?.permission==='granted'?'checked':''}> Show notifications</label><label class="inline"><input type="checkbox" id="sound" ${s.sound?'checked':''}> Sound and vibration</label><button class="btn wide" data-a="test-notif">Send a test</button></div>
  <div class="card"><h3>Default activity choices</h3>${f.sel('dtime','Time',s.defaults.time,TIMES.map(t=>[t,t+' min']))}${f.sel('denergy','Energy',s.defaults.energy,EN)}${f.sel('dloc','Location',s.defaults.loc,[['either','Either'],['i','Inside'],['o','Outside']])}</div>
  <div class="card"><h3>Home screen</h3><button class="btn wide" data-a="widgets">Widgets and XP</button><label class="inline"><input type="checkbox" id="faithxp" ${s.faithXP?'checked':''}> Also give XP for prayers, Quran and dhikr</label></div>
  <div class="card"><h3>Your data</h3><p class="muted">Saved on this device automatically${syncInfo?.on?', and online when synced':''}. Clearing browser or site data erases the device copy, so back up now and then.</p><p class="muted">Last backup file: ${S.meta.backupAt?fmtWhen(S.meta.backupAt):'never'}</p>
  <button class="btn wide" data-a="backup">Back up everything (JSON)</button><label class="btn wide">Restore from backup<input type="file" id="restore" accept=".json,application/json" hidden></label>
  <button class="btn wide" data-a="csv">Export tasks as spreadsheet (CSV)</button><button class="btn wide" data-a="snap">Download the automatic safety copy</button><p id="persist" class="muted"></p><button class="btn danger wide" data-a="reset">Reset all data</button></div>
  <p class="muted center">NextMark version 53</p>
  <div class="card"><h3>App</h3>${installEvt?'<button class="btn primary wide" data-a="install">Install NextMark</button>':'<p class="muted">To install: open your browser menu and choose “Install app” or “Add to Home screen”.</p>'}<p class="muted">Offline: ${navigator.serviceWorker?.controller?'ready':'available after the first online visit over HTTPS'}</p></div>`;
}
// Accept only the expected shapes from a backup file.
function cleanState(d) {
  if (!d || typeof d!=='object' || d.v!==1) throw new Error('Not a NextMark backup');
  const base=DEFAULTS(), out={...base};
  for (const k in base) if (k in d) {
    if (Array.isArray(base[k])) { if(!Array.isArray(d[k])) throw new Error('Bad '+k); out[k]=d[k]; }
    else if (k==='settings') out[k]={...base.settings,...d[k],defaults:{...base.settings.defaults,...d[k]?.defaults}};
    else out[k]=d[k];
  }
  // ids go into HTML attributes; refuse anything unusual
  const walk=(v,k)=>{ if(v&&typeof v==='object') for(const i in v) walk(v[i],i);
    else if (typeof v==='string' && /^(id|.*Id|color|key|auto|type|priority|loc|icon|time|date|start|reminder)$/.test(k) && /[<>"'&]/.test(v)) throw new Error('Unsafe value in backup'); };
  walk(out,'');
  for (const k of ['fav','saved','hidden']) if (out[k].some(x=>typeof x!=='string'||/[<>"'&]/.test(x))) throw new Error('Bad '+k);
  out.tasks.forEach(t=>{ if(!t.id||!Array.isArray(t.subtasks)||!t.repeat) throw new Error('Bad task'); });
  out.habits.forEach(h=>{ h.color=OLD_COLORS[h.color]||(/^#[0-9a-f]{6}$/i.test(h.color)?h.color:COLORS[0]); });
  out.habits.forEach(h=>{ if(!h.id||!h.log||!Array.isArray(h.days)) throw new Error('Bad habit'); });
  out.goals.forEach(g=>{ if(!g.id||!Array.isArray(g.milestones)) throw new Error('Bad goal'); });
  out.goals.forEach(g=>{ if(!['steps','number','days','slider'].includes(g.measure)) delete g.measure;
    g.target=Math.max(1,+g.target||1); g.count=Math.max(0,+g.count||0); g.unit=String(g.unit||'').slice(0,20); g.days=(Array.isArray(g.days)?g.days:[]).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)); });
  out.cal={...base.cal,...out.cal}; if(!Array.isArray(out.cal.events)) out.cal.events=[];
  const text=(v,n)=>String(v??'').slice(0,n), safeId=v=>/^[\w@.:-]{1,220}$/.test(v);
  out.cal.imported=(Array.isArray(out.cal.imported)?out.cal.imported:[]).filter(e=>e&&Number.isFinite(+e.start)).slice(-2000).map(e=>({uid:text(e.uid,230).replace(/[<>"'&]/g,'_'),base:text(e.base,230),rid:+e.rid||0,title:text(e.title,200),where:text(e.where,200),start:+e.start,len:Math.max(0,+e.len||0),allDay:!!e.allDay,rrule:text(e.rrule,300),ex:Array.isArray(e.ex)?e.ex.map(Number):[],busy:e.busy!==false}));
  out.notes=out.notes.filter(n=>n&&safeId(n.id)).map(n=>({id:n.id,title:text(n.title,120),body:text(n.body,20000),items:(Array.isArray(n.items)?n.items:[]).filter(i=>i&&safeId(i.id)).slice(0,500).map(i=>({id:i.id,text:text(i.text,300),done:!!i.done})),color:['pink','lav','cream','blue'].includes(n.color)?n.color:'',...(typeof n.html==='string'?{html:cleanHTML(n.html),images:cleanImages(n.images)}:{}),cat:NOTE_CATS.includes(n.cat)?n.cat:'Other',pinned:!!n.pinned,fav:!!n.fav,created:+n.created||Date.now(),edited:+n.edited||+n.created||Date.now()}));
  for (const k of ['taste','ach','xpDays']) if (!out[k]||typeof out[k]!=='object'||Array.isArray(out[k])) out[k]={};
  for (const k in out.taste) if (!safeId(k)||![1,-1].includes(out.taste[k])) delete out.taste[k];
  for (const k in out.ach) { if (!achById(k)||!(+out.ach[k]>0)) delete out.ach[k]; else out.ach[k]=+out.ach[k]; }
  for (const k in out.xpDays) { if (!/^\d{4}-\d\d-\d\d$/.test(k)) delete out.xpDays[k]; else out.xpDays[k]=+out.xpDays[k]||0; }
  const P=out.plan, hm=/^\d\d:\d\d$/;
  out.plan=P&&/^\d{4}-\d\d-\d\d$/.test(P.date)&&Array.isArray(P.blocks)?{date:P.date,remind:!!P.remind,blocks:P.blocks.filter(b=>b&&safeId(b.id)&&hm.test(b.start)&&hm.test(b.end)).map(b=>({id:b.id,start:b.start,end:b.end,title:text(b.title,200),type:['task','break','free','habit','fixed'].includes(b.type)?b.type:'task',taskId:safeId(b.taskId)?b.taskId:'',habitId:safeId(b.habitId)?b.habitId:'',fixed:!!b.fixed,moved:!!b.moved}))}:null;
  const t_=out.settings;
  t_.avatar=typeof t_.avatar==='string'&&t_.avatar.length<4e5&&IMG_DATA.test(t_.avatar)?t_.avatar:'';
  t_.plant=Object.hasOwn(PLANTS,t_.plant)?t_.plant:'daisy';
  t_.greeting=text(t_.greeting,30); t_.gardenBg=GARDEN_BGS.some(b=>b[0]===t_.gardenBg)?t_.gardenBg:'day';
  t_.gardenFx=GARDEN_FX.some(b=>b[0]===t_.gardenFx)?t_.gardenFx:'none';
  t_.likedCats=(Array.isArray(t_.likedCats)?t_.likedCats:[]).filter(x=>typeof x==='string'&&!/[<>"']/.test(x)).slice(0,30);
  t_.favWidgets=(Array.isArray(t_.favWidgets)?t_.favWidgets:[]).filter(x=>WIDGETS[x]);
  t_.focusPref=Math.min(720,Math.max(1,Math.round(+t_.focusPref)||25)); t_.snooze=Math.min(1440,Math.max(1,Math.round(+t_.snooze)||10));
  for (const k of ['questRemind','focusRemind']) t_[k]=hm.test(t_[k])?t_[k]:'';
  t_.defRemind=['0','10','60','1440'].includes(t_.defRemind)?t_.defRemind:'';
  t_.plan=t_.plan&&typeof t_.plan==='object'?{from:hm.test(t_.plan.from)?t_.plan.from:'09:00',to:hm.test(t_.plan.to)?t_.plan.to:'21:00',brk:[0,5,10,15,30].includes(+t_.plan.brk)?+t_.plan.brk:10,remind:!!t_.plan.remind}:{};
  // the old single quick note becomes the first note on the Notes page
  const oldNote=String(d.note||'').trim();
  if (oldNote) { out.notes.unshift({id:'quick-note',title:'Quick note',body:oldNote.slice(0,20000),cat:'Ideas',pinned:false,fav:false,created:Date.now(),edited:Date.now()}); out.note=''; }
  if (d.settings?.dash && !d.settings.dash.some(x=>x.key==='score')) out.settings.accent='orchid';
  const def=base.settings.widgets, saved=(out.settings.widgets||[]).filter(w=>def.some(x=>x.key===w.key)).map(w=>({key:w.key,size:SIZES.includes(w.size)?w.size:'large',on:w.on!==false,...(+w.h>=80&&+w.h<=700?{h:Math.round(+w.h)}:{})}));
  // Today's schedule was merged into the Daily planner: whoever had it on keeps a planner on Home
  if ((out.settings.widgets||[]).some(w=>w.key==='schedule'&&w.on!==false)) { const p=saved.find(w=>w.key==='planner'); if(p) p.on=true; else saved.push({key:'planner',size:'large',on:true}); }
  def.forEach((x,i)=>{ if(!saved.some(w=>w.key===x.key)) saved.splice(Math.min(i,saved.length),0,{...x}); }); out.settings.widgets=saved; delete out.settings.dash;
  if (!Array.isArray(out.unlocked)) out.unlocked=[];
  const meta=out.meta&&typeof out.meta==='object'?out.meta:{}; out.meta={setup:!!meta.setup,extras:!!meta.extras};
  for (const k of ['firstUse','backupAt','backupSnooze','reviewAt','reviewSnooze','changedAt','xpFrom']) out.meta[k]=+meta[k]||0;
  out.meta.v2=!!meta.v2;
  out.meta.timerDefault=+meta.timerDefault||0; out.meta.dayDone=String(meta.dayDone||'').slice(0,10);
  out.reviews=out.reviews.slice(0,60).map(r=>({at:+r?.at||0,change:String(r?.change||'').slice(0,200)}));
  for (const k of ['prayers','quran','dhikr','water','reading','sleep']) if (!out[k]||typeof out[k]!=='object') out[k]={};
  for (const k of ['quran','dhikr','water','reading','sleep']) for (const d in out[k]) out[k][d]=Math.max(0,Math.min(999,Math.round(+out[k][d])||0));
  out.note='';
  if (!out.countdown?.title || !/^\d{4}-\d\d-\d\d$/.test(out.countdown.date)) out.countdown=null;
  const marks={}; for (const d of Object.keys(out.quest&&typeof out.quest==='object'?out.quest:{}).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)).sort().slice(-14)) { marks[d]={}; for (const k of ['task','habit','active','challenge']) if (['done','off'].includes(out.quest[d]?.[k])) marks[d][k]=out.quest[d][k]; } out.quest=marks;
  out.settings.focusFav=(Array.isArray(out.settings.focusFav)?out.settings.focusFav.map(Number).filter(m=>m>0&&m<=720):[25]);
  out.settings.faithActs=out.settings.faithActs===true; out.settings.wake=out.settings.wake===true;
  if (out.timer && !(+out.timer.total>0)) out.timer=null;
  for (const k of ['xp','moods']) if (!out[k]||typeof out[k]!=='object') out[k]={};
  for (const k in out.xp) out.xp[k]=+out.xp[k]||0;
  for (const k in out.moods) out.moods[k]=Math.min(5,Math.max(1,Math.round(+out.moods[k]))||3);
  if (!out.meta.timerDefault) { out.tasks.forEach(t=>{ if(!t.doneAt&&!(+t.progress)&&!t.subtasks.length&&(!t.track||t.track==='manual')) t.track='time'; }); out.meta.timerDefault=1; }
  out.tasks.forEach(t=>{ t.progress=Math.min(100,Math.max(0,+t.progress||0)); t.startedAt=+t.startedAt||null;
    if(!['manual','time','steps','count','check'].includes(t.track)) t.track=t.subtasks.length?'steps':'manual';
    t.spent=Math.max(0,+t.spent||0); t.total=Math.max(1,Math.round(+t.total)||10); t.count=Math.max(0,Math.min(t.total,Math.round(+t.count)||0)); t.unit=String(t.unit||'pages').slice(0,20); });
  return out;
}
function wireSettings() {
  const s=S.settings;
  const sel=(n,fn)=>$(`[name=${n}]`).onchange=e=>{fn(e.target.value);save();applyTheme();toast('Saved');};
  $('[name=uname]').onchange=e=>{s.name=e.target.value.trim();save();toast('Saved');};
  sel('theme',v=>s.theme=v); sel('dtime',v=>{s.defaults.time=+v;Q=null;}); sel('denergy',v=>{s.defaults.energy=+v;Q=null;}); sel('dloc',v=>{s.defaults.loc=v;Q=null;});
  $('[name=greeting]').onchange=e=>{s.greeting=e.target.value.trim();save();toast('Saved');};
  $('[name=focuspref]').onchange=e=>{s.focusPref=Math.min(720,Math.max(1,Math.round(+e.target.value)||25));focusDraft=s.focusPref;save();toast('Saved');};
  $('#notif').onchange=e=>{ if(e.target.checked) askNotifications(true); else {s.notif=false;pushTurnOff(true);save();toast('Notifications off');} };
  $('#avatar-file').onchange=e=>{ const file=e.target.files[0]; if(file) setAvatar(file); };
  if ($('#avatar-del')) $('#avatar-del').onclick=()=>{ s.avatar=''; commit('Photo removed'); };
  $('#faithxp').onchange=e=>{s.faithXP=e.target.checked;commit('Saved');};
  $('#sound').onchange=e=>{s.sound=e.target.checked;save();};
  $('#restore').onchange=async e=>{ const file=e.target.files[0]; if(!file) return;
    try { if(file.size>2e7) throw new Error('File is too large'); const raw=JSON.parse(await file.text()), data=cleanState(raw);
      const when=raw.exportedAt?new Date(raw.exportedAt).toLocaleString():'an unknown date';
      confirmSheet('Restore backup?',`Backup from ${when}: ${data.tasks.length} tasks, ${data.notes.length} notes, ${data.habits.length} habits, ${data.goals.length} goals. This replaces everything on this device. A safety copy of what you have now is kept.`,'Restore',async()=>{
        await DB.set(JSON.parse(JSON.stringify(S)),'snapshot'); await forgetSyncBase(); S=data; S.meta.v2=true; applyTheme();Q=REC=null;commit('Backup restored');});
    } catch(err) { toast('Could not restore: '+err.message); } e.target.value=''; };
  navigator.storage?.persisted?.().then(p=>{ if($('#persist')) $('#persist').textContent=p?'Storage is protected from automatic cleanup.':'The browser may clear storage if the device runs very low. Keep a backup.'; });
}
const csv = () => [['Name','Due date','Due time','Minutes','Priority','Category','Done'],...S.tasks.map(t=>[t.name,t.date,t.time,t.est,t.priority,t.category,t.doneAt?'yes':'no'])]
  .map(r=>r.map(c=>{let v=String(c); if(/^[=+\-@]/.test(v)) v="'"+v; return '"'+v.replace(/"/g,'""')+'"';}).join(',')).join('\r\n');

const MENU=[['#planner','Daily planner'],['#calendar','Calendar'],['#reminders','Reminders'],['#notes','Notes'],['#focus','Focus timer'],['#progress','My progress'],['#settings','Settings']];
const PROGRESS=[['#week','Weekly insights'],['#stats','Statistics'],['#achievements','Achievements'],['#garden','My garden'],['#history','History']];
const menuButtons = l => l.map(([h,n])=>`<button class="btn wide" data-a="go" data-v="${h}">${n}</button>`).join('');
const moreSheet = () => sheet('More',`<div class="menu">${menuButtons(MENU)}</div><div class="menu grid2"><button class="btn small" data-a="tour" data-v="0">How it works</button><a class="btn small" href="privacy.html">Privacy</a></div>`);
const viewProgress = () => `<div class="menu">${menuButtons(PROGRESS)}</div>${recapButton()}`;
const TITLES={home:'NextMark',progress:'My progress',discover:'Discover',tasks:'Tasks',habits:'Habits',goals:'Goals',reminders:'Reminders',stats:'Statistics',settings:'Settings',history:'Activity history',focus:'Focus timer',ideas:'I’m Bored',favorites:'Favorites',pause:'Before you scroll',week:'Weekly insights',notes:'Quick notes',note:'Note',planner:'Daily planner',achievements:'Achievements',garden:'My garden',sync:'Sync',library:'Activity library',bored:'Activity lists',calendar:'Calendar',today:'Today',result:'For you',timer:'Timer',habit:'Habit',goal:'Goal'};
let lastRoute='';
function render() {
  const [page,arg]=(location.hash.slice(1)||'home').split('/'); const p=TITLES[page]?page:'home';
  const views={home:viewHome,progress:viewProgress,discover:viewDiscover,tasks:viewTasks,habits:viewHabits,goals:viewGoals,reminders:viewReminders,stats:()=>viewStats(arg==='month'?'month':'week'),settings:viewSettings,history:viewHistory,focus:viewFocus,ideas:viewIdeas,favorites:viewFavorites,pause:viewPause,week:viewWeek,library:viewLibrary,bored:viewBored,calendar:viewCalendar,today:viewToday,result:viewResult,timer:viewTimer,habit:()=>viewHabit(arg),goal:()=>viewGoal(arg),notes:viewNotes,note:()=>viewNote(arg),planner:viewPlanner,achievements:viewAchievements,garden:viewGarden,sync:viewSync};
  flushNotes(); dropEmptyNotes(p==='note'?arg:'');
  if (p==='note' && lastRoute===location.hash && keepEditor(arg)) { drawDue(); tick(); return; }
  if (p!=='today') dayOpen=null;
  const y=scrollY, same=lastRoute===location.hash;
  // hold the page height while redrawing, so the scroll position cannot collapse to the top
  $('#view').style.minHeight=same?$('#view').offsetHeight+'px':'';
  $('#title').textContent=TITLES[p]; document.body.dataset.page=p; if(p!=='home') arranging=false;
  $('#back').hidden=['home','discover','tasks','habits','goals'].includes(p);
  $('#view').innerHTML=views[p](); $('#view').classList.toggle('enter',!same);
  $$('nav button').forEach(b=>{ const on=b.dataset.v==='#'+(p==='today'?'home':p==='habit'?'habits':p==='goal'?'goals':['result','ideas','bored','library','pause','focus','timer'].includes(p)?'discover':p); b.classList.toggle('on',on); on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'); });
  ({home:wireHome,tasks:wireTasks,library:wireLibrary,settings:wireSettings,notes:wireNotes,note:()=>wireNote(arg),planner:wirePlanner,focus:wireFocus,calendar:wireCalendar,reminders:wireReminders})[p]?.();
  scrollTo(0,same?y:0); $('#view').style.minHeight=''; if(same&&scrollY!==y) scrollTo(0,y); lastRoute=location.hash; drawDue(); tick();
}

const byId=(l,id)=>l.find(x=>x.id===id);
const ACTIONS={
  close:()=>closeSheet(), go:(id,v)=>go(v), more:moreSheet, back:()=>history.length>1?history.back():go('#home'),
  score:scoreSheet, 'home-day':(id,v)=>{homeDay=v;render();}, 'day-part':(id,v)=>{dayOpen=v;render();},
  'task-progress':id=>progressSheet(id), ov:(id,v)=>{taskView={date:'',f:v==='done'?'done':v==='overdue'?'overdue':id==='going'?'prog':'every',q:'',search:false};go('#tasks');},
  pray:(id,v)=>{const p=S.prayers[dkey()]||={}; p[v]=!p[v]; commit();},
  quran:(id,v)=>bump(S.quran,+v), water:(id,v)=>bump(S.water,+v),
  reading:(id,v)=>bump(S.reading,+v), sleep:(id,v)=>bump(S.sleep,+v),
  quick:(id,v)=>{ seen=new Set(); generate({...defaultQ(),time:+v}); },
  dhikr:()=>{const d=dkey(), n=S.dhikr[d]=Math.min(999,(S.dhikr[d]||0)+1); navigator.vibrate?.(n%33===0?[60,40,60]:15); if(n===33) return commit(); $('#dhikrn').textContent=n; save();},
  'dhikr-reset':()=>{S.dhikr[dkey()]=0;commit();},
  countdown:countdownForm, 'countdown-del':()=>closeSheet(()=>{S.countdown=null;commit('Removed');}),
  't-begin':id=>closeSheet(()=>{begin(byId(S.tasks,id));commit('Started. You’ve got this.');}),
  't-reset':id=>closeSheet(()=>{const t=byId(S.tasks,id); t.startedAt=null; t.progress=0; t.spent=0; t.count=0; t.subtasks.forEach(s=>s.done=false); commit('Reset');}),
  't-count':(id,v)=>{const t=byId(S.tasks,id); setCount(id,(t.count||0)+(+v)); if(+v>0&&rawPct(t)===100) askFinished(id);},
  't-done':id=>closeSheet(()=>{if(!byId(S.tasks,id).doneAt) toggleTask(id);}),
  widgets:()=>{ if(!extrasOn()){S.meta.extras=true;save();render();} widgetSheet(); }, arrange:()=>{arranging=!arranging;render();},
  'w-move':(id,v)=>{moveWidget(id,+v);save();render();}, 'w-size':(id,v)=>{wslot(id).size=v; save(); render();}, 'w-all':addAllWidgets, 'w-reset':resetLayout, 'w-preset':(id,v)=>applyPreset(v), 'w-fav':id=>{const l=S.settings.favWidgets; S.settings.favWidgets=l.includes(id)?l.filter(k=>k!==id):[...l,id]; save(); widgetSheet();},
  'w-preview':id=>{wlib.open=wlib.open===id?'':id; $('#wlist').innerHTML=wlistHTML();}, 'w-cat':(id,v)=>{wlib.cat=v; wlib.q=''; widgetSheet();}, 'w-next':()=>{wlib.next=!wlib.next; widgetSheet();},
  'w-toggle':id=>{setWidget(id,!wslot(id).on); save(); render(); if($('#sheet')) widgetSheet();},
  mood:(id,v)=>{S.moods[dkey()]=+v; commit('Mood saved');},
  focus:(id,v)=>closeSheet(()=>startFocus(+v)),
  'quest-toggle':id=>toggleQuest(id), 'quest-open':id=>questSheet(id), 'quest-sheet-toggle':id=>closeSheet(()=>toggleQuest(id)),
  'faith-acts':()=>{S.settings.faithActs=!S.settings.faithActs; REC=null; boredCache={}; commit(S.settings.faithActs?'Muslim activities turned on':'Muslim activities hidden');},
  'plant':(id,v)=>{ S.settings.plant=v; save(); render(); }, 'dial-set':(id,v)=>setDial(+v), 'dial-step':(id,v)=>setDial(focusDraft+ +v), 'focus-more':()=>{ focusMore=!focusMore; render(); }, 'focus-long':longFocusSheet, 't-more':()=>{ timerMore=!timerMore; render(); },
  'fav-time-add':()=>{const m=focusDraft; const l=focusFavs(); if(!l.includes(m)) l.push(m); S.settings.focusFav=l.sort((a,b)=>a-b).slice(-8); commit('Saved as favorite');},
  'fav-time-del':(id,v)=>{S.settings.focusFav=focusFavs().filter(m=>m!==+v); commit('Removed');},
  't-reset-timer':()=>{const t=S.timer; t.elapsed=0; t.running=false; t.rang=false; commit('Timer reset');},
  't-duration':durationSheet, 't-stop':stopTimer,
  'ics-export':exportAllICS, 'ics-clear':()=>confirmSheet('Remove imported events?','Your calendar files and other calendars are not changed.','Remove',()=>{S.cal.imported=[];commit('Removed');}),
  'ev-new':()=>eventForm(),
  'cal-day':(id,v)=>{ calSel=v===dkey()?'':v; calShown=''; render(); $('.calhead').scrollIntoView({behavior:calm()?'auto':'smooth',block:'nearest'}); $('.cagenda').scrollIntoView({behavior:calm()?'auto':'smooth',block:'nearest'}); }, 'cal-month':(id,v)=>{ const d=parseKey((calShown||calDay().slice(0,7))+'-01'); d.setMonth(d.getMonth()+(+v)); calShown=dkey(d).slice(0,7); calSel=calShown===dkey().slice(0,7)?'':calShown+'-01'; render(); },
  'cal-add':calAdd, 'cal-options':calOptions, 'cal-newtask':()=>closeSheet(()=>taskForm(null,{date:calDay()})), 'cal-newevent':()=>closeSheet(()=>eventForm({date:calDay()})), 'ev-open':id=>eventSheet(id), 'ev-task':id=>{const e=byId(allEvents(),id); taskForm(null,{name:e.title,date:dkey(evStart(e)),time:e.allDay?'':pad(evStart(e).getHours())+':'+pad(evStart(e).getMinutes())});},
  'task-cal':id=>{const t=byId(S.tasks,id); eventForm({title:t.name,date:t.date||dkey(),time:t.time,mins:t.est});},
  'cal-save':()=>{const v=$('[name=cid]').value.trim(); if(v && !/^[\w-]+\.apps\.googleusercontent\.com$/.test(v)) return toast('A client ID ends in .apps.googleusercontent.com'); S.cal.clientId=v; if(v) loadGis().catch(()=>{}); commit(v?'Saved. Now tap Connect.':'Cleared');},
  'cal-connect':()=>connectCalendar(), 'cal-refresh':()=>token()?syncCalendar(true):connectCalendar(), 'cal-off':()=>confirmSheet('Disconnect calendar?','Saved events are removed from NextMark. Your Google Calendar is not changed.','Disconnect',disconnectCalendar),
  'task-new':()=>taskForm(null,{date:location.hash==='#tasks'?viewDay():dkey()}), 'task-edit':id=>taskForm(id), 'task-toggle':id=>toggleTask(id),
  'task-day':(id,v)=>{ taskView.date=v===dkey()?'':v; if(['overdue','repeat','every'].includes(taskView.f)) taskView.f='all'; render(); }, 'task-filter':(id,v)=>{taskView.f=v;render();},
  'task-search':()=>{ taskView.search=!taskView.search; if(!taskView.search) taskView.q=''; render(); if(taskView.search) $('#tsearch').focus(); },
  'task-open':id=>taskSheet(id), 'task-sheet-toggle':id=>closeSheet(()=>toggleTask(id)),
  'task-del':id=>removeItem('tasks',id), 'task-swipe-del':id=>removeItem('tasks',id), recap:()=>recapSheet(),
  'rem-new':()=>reminderForm(), 'rem-edit':id=>reminderForm(id), 'rem-act':(id,v)=>remAction(id,v), 'rem-cal':id=>calendarSheet(id), 'notif-on':()=>askNotifications(true), 'push-on':()=>pushTurnOn(), 'push-off':()=>pushTurnOff(),
  'rem-power':id=>{const r=byId(S.reminders,id); r.enabled=!r.enabled; if(r.enabled){ schedule(r); if(!r.next){r.enabled=false; return reminderForm(id);} } commit(r.enabled?'Reminder on':'Reminder off');},
  'rem-del':id=>removeItem('reminders',id),
  'rem-clear':()=>confirmSheet('Clear reminder history?','Your reminders stay.','Clear',()=>{S.remLog=[];commit('History cleared');}),
  'ics-all':()=>download('nextmark-reminders.ics',icsFor(S.reminders.filter(r=>r.enabled&&dueAt(r))),'text/calendar'),
  q:(id,v,el)=>{const k=el.dataset.k; if(k==='time'){ if(v==='custom') Q.custom=true; else {Q.time=+v;Q.custom=false;} } else if(k==='energy') Q.energy=+v; else if(k==='mood') Q.mood=Q.mood===v?'':v; else Q[k]=v; render();},
  gen:()=>{ const c=$('#ctime'); if(c) Q.time=Math.max(1,Math.min(600,Math.round(+c.value)||15)); seen=new Set(); generate(Q); },
  another:()=>{ REC=pick(Q)||{none:true}; render(); scrollTo(0,0); },
  extend:()=>{ Q={...Q,time:Q.time+15,custom:true}; const n=pick(Q,{filter:a=>a.mins>Q.time-15}); REC=n||{none:true}; render(); scrollTo(0,0); },
  free:()=>{ const m=Math.min(600,freeTime().mins||Q.time); Q.time=m; Q.custom=!TIMES.includes(m); render(); },
  bored:()=>{ newIdeas(); go('#ideas'); }, 'more-ideas':()=>{ newIdeas(); render(); scrollTo(0,0); },
  'not-me':id=>{ S.hidden.push(id); commit('Got it. You won’t see that again.'); },
  save:id=>{ if(!S.saved.includes(id)) S.saved.unshift(id); else S.saved=S.saved.filter(x=>x!==id); commit(S.saved.includes(id)?'Saved for later':'Removed from saved'); },
  taste:(id,v)=>{ if(S.taste[id]===+v) delete S.taste[id]; else S.taste[id]=+v; const off=S.taste[id]===-1; commit(off?'Noted. You’ll see less like this.':S.taste[id]?'Noted. More like this.':'Cleared'); if(off){ seen.add(id); REC=pick(Q||defaultQ())||{none:true}; render(); scrollTo(0,0); } },
  likes:()=>likesSheet(),
  interest:(id,v)=>{ const l=S.settings.likedCats; S.settings.likedCats=l.includes(v)?l.filter(x=>x!==v):[...l,v]; save(); render(); },
  fav:id=>{ S.fav=S.fav.includes(id)?S.fav.filter(x=>x!==id):[id,...S.fav]; commit(); },
  hide:id=>{ S.hidden.push(id); S.saved=S.saved.filter(x=>x!==id); seen.add(id); REC=pick(Q)||{none:true}; commit('Got it. You won’t see that again.'); scrollTo(0,0); },
  unhide:id=>{ S.hidden=S.hidden.filter(x=>x!==id); commit('Restored'); },
  'to-task':id=>{ const a=findActivity(S,id); if(S.tasks.some(t=>t.activityId===id&&!t.doneAt)) return toast('Already in your tasks'); S.tasks.push(newTask({name:a.name,desc:a.desc,est:a.mins,energy:a.energy,loc:a.loc,date:dkey(),activityId:id,category:a.category==='School'?'School':a.category==='Home'?'Home':'Personal',goalId:goalMatch(S,a)?.direct?goalMatch(S,a).goal.id:'',subtasks:a.steps.map(s=>({id:uid(),text:s,done:false}))})); commit('Added to today’s tasks'); },
  start:id=>{ const a=findActivity(S,id); startTimer({actId:id,name:a.name,category:a.category,mins:a.mins}); },
  'quick-timer':id=>{ const t=S.timer; if(t?.taskId!==id) return ACTIONS['start-task'](id);
    if(t.running){t.elapsed=elapsed(t);t.running=false;} else {t.startedAt=Date.now();t.running=true;} commit(); },
  'start-task':id=>closeSheet(()=>{ const t=byId(S.tasks,id); if(S.timer?.taskId===id) return go('#timer'); begin(t); save(); startTimer({taskId:id,actId:t.activityId,name:t.name,category:findActivity(S,t.activityId)?.category||'',mins:trackOf(t)==='time'?minutesLeft(t):t.est}); }),
  complete:id=>{ const a=findActivity(S,id); const running=S.timer?.actId===id; finishSheet({actId:id,name:a.name,category:a.category,mins:running?Math.round(elapsed(S.timer)/60000):a.mins,fromTimer:running}); },
  'act-open':id=>openActivity(id), 'act-new':()=>activityForm(), 'act-edit':id=>activityForm(id),
  'act-del':id=>confirmSheet('Delete activity?','Your history keeps its record.','Delete',()=>{S.custom=S.custom.filter(a=>a.id!==id);for(const k of ['fav','saved','hidden'])S[k]=S[k].filter(x=>x!==id);REC=null;commit('Deleted');go('#library');}),
  btab:(id,v)=>{boredTab=v;delete boredCache[v];render();}, 'more-lib':()=>{lib.n+=60;$('#libbox').innerHTML=libHTML();},
  't-toggle':()=>{const t=S.timer; if(t.running){t.elapsed=elapsed(t);t.running=false;} else {t.startedAt=Date.now();t.running=true;} commit();},
  't-extend':()=>{const t=S.timer; t.total=Math.max(t.total,elapsed(t))+3e5; t.rang=false; commit('Added 5 minutes');},
  't-cancel':()=>confirmSheet('Discard this timer?','Nothing will be recorded.','Discard',()=>{S.timer=null;commit();go('#home');}),
  'habit-new':()=>habitForm(), 'habit-edit':id=>habitForm(id),
  'habit-check':id=>{const h=byId(S.habits,id); setDay(h,dkey(),h.log[dkey()]==='done'?null:'done'); commit(h.log[dkey()]?'Checked in!':'Check-in removed');},
  'habit-day':(id,v)=>{setDay(byId(S.habits,id),v); commit();},
  cal:(id,v)=>{calMonth[id]=Math.min(0,(calMonth[id]||0)+(+v));render();},
  'habit-del':id=>removeItem('habits',id,()=>go('#habits')),
  'goal-add':(id,v)=>{ const g=byId(S.goals,id), n=+$('#gamt').value; if(!(n>0)) return toast('Type an amount first.'); g.count=Math.max(0,Math.round(((g.count||0)+n*v)*100)/100); commit(); },
  'goal-day':id=>{ const g=byId(S.goals,id), k=dkey(); g.days=(g.days||[]).includes(k)?g.days.filter(x=>x!==k):[...(g.days||[]),k]; commit(); },
  'ms-big':(id,v)=>{ const m=byId(byId(S.goals,id).milestones,v); m.big=!m.big; commit(); },
  organize:organizeHome,
  'goal-new':()=>goalForm(), 'goal-edit':id=>goalForm(id), gterm:(id,v)=>{goalTerm=v;render();},
  'goal-del':id=>removeItem('goals',id,()=>go('#goals')),
  ms:(id,v)=>{const m=byId(byId(S.goals,id).milestones,v); m.done=!m.done; m.doneAt=m.done?Date.now():null; commit();},
  'ms-task':(id,v)=>taskForm(null,{name:byId(byId(S.goals,id).milestones,v).text,goalId:id,date:dkey()}),
  'goal-task':id=>taskForm(null,{goalId:id}), 'goal-rem':id=>reminderForm(null,{title:'Work on: '+byId(S.goals,id).name,link:{type:'goal',id},repeat:{type:'weekly'}}),
  'hist-del':id=>confirmSheet('Delete this entry?','It will leave your statistics.','Delete',()=>{S.history=S.history.filter(h=>h.id!==id);delete S.xp['a:'+id];commit('Deleted');}),
  accent:(id,v)=>{S.settings.accent=v;applyTheme();commit();},
  'test-notif':async()=>{ if(self.Notification?.permission!=='granted') await askNotifications(true); else {S.settings.notif=true;save();} notify({id:'test',title:'NextMark test'},'Notifications are working while the app runs.'); toast('Test sent'); },
  'pause-next':()=>{pausePick();render();scrollTo(0,0);},
  'week-save':()=>{const change=$('#change').value.trim(); S.reviews.unshift({at:Date.now(),change:change||'Keep going'}); S.meta.reviewAt=Date.now(); commit('Check-in saved'); go('#home');},
  'nudge-later':(id,v)=>{S.meta[v+'Snooze']=Date.now()+(v==='backup'?3:1)*DAY_MS; save(); render();},
  backup:()=>{S.meta.backupAt=Date.now(); save(); setTimeout(render);download('nextmark-backup-'+dkey()+'.json',JSON.stringify({...S,exportedAt:Date.now(),cal:{...S.cal,connected:false,events:[],synced:0}},null,1),'application/json');toast('Backup downloaded');},
  snap:async()=>{ const c=await DB.get('snapshot')||await DB.get('preupdate'); if(!c) return toast('No safety copy yet. One is made before an update or a restore.'); download('nextmark-safety-copy.json',JSON.stringify(c),'application/json'); toast('Safety copy downloaded'); },
  tour:(id,v)=>{ if(+v<0) return closeSheet(); tour(+v); }, 'garden-bg':(id,v)=>{ S.settings.gardenBg=v; commit(); }, 'garden-fx':(id,v)=>{ S.settings.gardenFx=v; commit(); },
  'badge-open':id=>badgeSheet(id), ...NOTE_ACTIONS, ...PLAN_ACTIONS, ...SYNC_ACTIONS,
  csv:()=>download('nextmark-tasks.csv','\ufeff'+csv(),'text/csv'),
  reset:()=>confirmSheet('Reset everything?','Everything on this device will be permanently erased and you will be signed out of sync. A synced copy online is not deleted (use Delete my cloud data on the Sync screen first). Back up first if unsure.','Erase everything',async()=>{await pushTurnOff(true);await signOutSync();S=DEFAULTS();S.meta.v2=true;S.meta.setup=true;store.set(null);await DB.set(null,'snapshot');await DB.set(null,'preupdate');Q=REC=null;applyTheme();commit('All data erased on this device');go('#home');}),
  install:async()=>{installEvt.prompt();await installEvt.userChoice;installEvt=null;render();}
};
async function forgetSyncBase(off) { syncInfo.base=null; syncInfo.ver=''; if(off) syncInfo.on=false; await saveSyncInfo(); }
let installEvt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;if(location.hash==='#settings')render();});
document.addEventListener('click',e=>{ const el=e.target.closest('[data-a]'); if(!el||el.disabled) return; ACTIONS[el.dataset.a]?.(el.dataset.id,el.dataset.v,el); });
document.addEventListener('input',e=>{ if(e.target.id==='qnote'){ S.note=e.target.value; save(); } });
document.addEventListener('change',e=>{
  if (e.target.id==='manual') { byId(S.goals,e.target.dataset.id).manual=+e.target.value; commit(); }
  if (e.target.id==='ctime' && Q) Q.time=Math.max(1,Math.min(600,Math.round(+e.target.value)||15));
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeSheet(); });
addEventListener('hashchange',()=>render());
if (channel) channel.onmessage=async()=>{ const d=await DB.get(); if(!d || $('#sheet')) return;
  if (editingNote()) { if(noteTimer) return; const changed=swapState(d); applyTheme(); if(changed) render(); }
  else if (!document.activeElement?.matches('input,textarea')) { S=d; applyTheme(); render(); } };
navigator.serviceWorker?.addEventListener('message',e=>{ if(e.data?.rem) { if(S.reminders.some(r=>r.id===e.data.rem)) remAction(e.data.rem,e.data.action==='done'?'done':String(snoozeMins())); } else if(/^#(timer|reminders)$/.test(e.data?.go)) go(e.data.go); });
document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ checkReminders(); tick(); autoSync(); syncNow(false); if(!editingNote() && !$('#sheet') && !document.activeElement?.matches('input,textarea,select')) render(); } });

(async function init() {
  try { await loadSyncInfo(); const d=await DB.get();
    // keep an untouched copy of the data from before this version
    if (d && !d.meta?.v2 && !await DB.get('preupdate')) await DB.set(d,'preupdate');
    if(d) S=cleanState(d);
    if (!S.meta.v2) { S.meta.v2=true;
      if (d) { const w=S.settings.widgets.find(x=>x.key==='note'); if(w&&!w.on) { w.on=true; w.size='small'; } } }
    if (!S.meta.xpFrom) S.meta.xpFrom=Date.now();
    focusDraft=S.settings.focusPref;
    // one-time move to the new look; trackers and their data are kept, only hidden
    if (S.settings.look!==3) {
      if (d) { const w=S.settings.widgets; w.forEach(x=>{ x.on=HOME_DEFAULT.includes(x.key); if(x.key==='streak'||x.key==='score') x.size='large'; });
        const rank=x=>{ const i=HOME_DEFAULT.indexOf(x.key); return i<0?99:i; }; w.sort((a,b)=>rank(a)-rank(b)); S.settings.theme='light'; }
      S.settings.look=3; save(); } }
  catch(e) { // never overwrite data we could not read
    $('#view').innerHTML=empty('bell','Your saved data could not be opened: '+esc(e.message)+'. Nothing has been changed. Close and reopen the app.'); $('#splash')?.remove(); return; }
  if (history.state?.sheet) history.replaceState(null,'');
  applyTheme(); syncAutoReminders(); wakeExtras(); if(checkUnlocks().length) save(); render(); booted=true; checkReminders(); firstRun();
  setInterval(checkReminders,15000); setInterval(tick,500); setInterval(showCelebration,600);
  if (googleId()) loadGis().catch(()=>{}); autoSync(); syncNow(false); save();
  if (retro) setTimeout(()=>toast(`You already earned ${retro} ${retro===1?'badge':'badges'}. See Achievements.`),900);
  setTimeout(()=>$('#splash')?.classList.add('gone'),500); setTimeout(()=>$('#splash')?.remove(),1000);
  navigator.storage?.persist?.().catch(()=>{});
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(e=>console.warn(e));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
})();
