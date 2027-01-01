// Unlockable home widgets, XP, mood tracker, focus timer and task status.

// ---------- XP: one entry per real action, so ticking and unticking cannot farm it ----------
function syncXP() {
  const x=S.xp, set=(k,v,on)=>{ if(on) x[k]=v; else delete x[k]; };
  const pr={low:0,medium:2,high:4,urgent:6};
  S.tasks.forEach(t=>set('t:'+t.id,10+(pr[t.priority]||0),t.doneAt));
  S.habits.forEach(h=>{ Object.keys(x).filter(k=>k.startsWith('h:'+h.id+':')).forEach(k=>delete x[k]); Object.entries(h.log).forEach(([d,v])=>{ if(v==='done') x['h:'+h.id+':'+d]=5; }); });
  S.history.forEach(h=>{ x['a:'+h.id]=Math.min(60,Math.max(h.focus?1:5,h.minutes)); });
  Object.entries(S.moods).forEach(([d])=>x['m:'+d]=3);
  syncBonusXP();
  S.goals.forEach(g=>g.milestones.forEach(m=>set('g:'+m.id,20,m.done)));
}
const totalXP = () => Object.values(S.xp).reduce((a,b)=>a+b,0);
const WIDGETS={
  generator:{name:'Activity generator',xp:0,icon:'sparkle'}, today:{name:'Today',xp:0,icon:'tasks'}, score:{name:'Productivity score',xp:0,icon:'chart'}, upcoming:{name:'Upcoming tasks',xp:0,icon:'tasks'},
  overview:{name:'Task overview',xp:0,icon:'folder'}, calendar:{name:'Weekly calendar',xp:0,icon:'calendar'}, streak:{name:'Habit streak',xp:0,icon:'habits'},
  goals:{name:'Goal progress',xp:0,icon:'goals'}, reminders:{name:'Reminders',xp:0,icon:'bell'}, quote:{name:'Daily motivation',xp:0,icon:'chat'},
  prayer:{name:'Prayer tracker',xp:0,icon:'mosque'}, quran:{name:'Quran pages',xp:0,icon:'book'}, dhikr:{name:'Dhikr counter',xp:0,icon:'beads'}, quests:{name:'Daily quests',xp:0,icon:'star'},
  ring:{name:'Daily progress ring',xp:40,icon:'goals'}, mood:{name:'Mood tracker',xp:100,icon:'sun'}, priorities:{name:'Top 3 priorities',xp:175,icon:'trophy'},
  countdown:{name:'Countdown',xp:275,icon:'calendar'}, note:{name:'Quick notes',xp:0,icon:'note'}, focus:{name:'Focus timer',xp:550,icon:'clock'},
  chart:{name:'Weekly chart',xp:750,icon:'chart'}, water:{name:'Water tracker',xp:1000,icon:'drop'},
  garden:{name:'My garden',xp:0,icon:'leaf'}, quick:{name:'Quick pick',xp:0,icon:'sparkle'}, dayact:{name:'Activity of the day',xp:60,icon:'star'}, badges:{name:'Badges',xp:130,icon:'trophy'},
  planner:{name:'Daily planner',xp:0,icon:'clock'}, insights:{name:'Weekly insights',xp:0,icon:'chart'},
  saved:{name:'Saved for later',xp:220,icon:'heart'}, month:{name:'Month map',xp:330,icon:'calendar'}, reading:{name:'Reading tracker',xp:475,icon:'book'}, sleep:{name:'Sleep log',xp:650,icon:'moon'}
};
const unlocked = k => WIDGETS[k].xp===0 || S.unlocked.includes(k);
// New people see a calm Home. XP, quests, badges and garden appear after 3 finished tasks or check-ins.
const EXTRA_WIDGETS=['quests','garden','badges','ring'];
const extrasOn = () => !!S.meta.extras;
function wakeExtras() {
  if (extrasOn() || (doneCount()+checkins()<3 && !S.unlocked.length)) return false;
  S.meta.extras=true; return true;
}
// Unlocks are permanent, and a newly unlocked widget goes straight onto the home screen.
function checkUnlocks() {
  const had=totalXP(); syncXP(); const badges=awardAchievements(), xp=totalXP(); const woke=wakeExtras(), loud=booted&&extrasOn(); if(loud&&xp>had) floatXP(xp-had);
  // XP gained per day feeds the weekly insights. Undoing something takes it off again.
  if (booted && xp!==had) S.xpDays[dkey()]=(S.xpDays[dkey()]||0)+(xp-had);
  if (badges.length) { if(loud) celebrateQueue=[...celebrateQueue,...badges].sort((a,b)=>TIERS[b.tier].xp-TIERS[a.tier].xp).slice(0,3); else if(!booted) retro+=badges.length; }   // never a long chain of pop-ups
  const fresh=Object.keys(WIDGETS).filter(k=>!unlocked(k)&&xp>=WIDGETS[k].xp);
  for (const k of fresh) { S.unlocked.push(k); }
  if (fresh.length&&loud&&!badges.length) confetti();
  if (woke&&booted) banner('XP, quests and badges are now on Home','#progress');
  else if (fresh.length&&loud) banner('Unlocked: '+fresh.map(k=>WIDGETS[k].name).join(', ')+'. Add it from Widgets.');
  return !loud?[]:fresh.length?fresh:badges;
}

// ---------- task status ----------
function statusOf(t, now=Date.now()) {
  if (t.doneAt) return {key:'done',label:'Finished'};
  const due=t.date?+parseKey(t.date,t.time||'23:59'):null, p=pctOf(t), begun=t.startedAt||p>0;
  if (due!==null && now>due) return {key:'late',label:'Overdue'};
  const left=(t.est||15)*(100-p)/100*60000;
  if (!begun) return due!==null && due-now<left ? {key:'behind',label:'Start now'} : {key:'new',label:'Not started'};
  if (due===null) return {key:'going',label:'In progress'};
  // expected progress is the share of time used between starting and the deadline
  const from=t.startedAt||t.created, expected=(now-from)/Math.max(1,due-from)*100;
  return due-now<left || p+25<expected ? {key:'behind',label:'Behind'} : {key:'track',label:'On track'};
}
const badge = t => { const s=statusOf(t); return `<span class="st st-${s.key}">${s.label}</span>`; };
const statusLine = t => { const p=pctOf(t), s=statusOf(t); if(s.key==='new') return ''; return `<span class="stline">${badge(t)}${p&&s.key!=='done'?`<span class="mbar"><i style="width:${p}%"></i></span><em>${p}%</em>`:''}</span>`; };
const begin = t => { if(t && !t.doneAt) t.startedAt||=Date.now(); };
// ---------- widgets ----------
const MOODFACES=[["<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9.5h.01M15 9.5h.01M8 17q4-4 8 0\"/></svg>", "Very low"], ["<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9.5h.01M15 9.5h.01M8.5 16q3.5-2 7 0\"/></svg>", "Low"], ["<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9.5h.01M15 9.5h.01M8.5 15h7\"/></svg>", "Okay"], ["<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9.5h.01M15 9.5h.01M8.5 14.5q3.5 2.5 7 0\"/></svg>", "Good"], ["<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9.5h.01M15 9.5h.01M7.5 13.5q4.5 6 9 0z\"/></svg>", "Great"]];
const wcard=(title,body,cls='',href='')=>`<div class="card w ${cls}"><div class="row between wh"><b>${title}</b>${href?`<button class="link" data-a="go" data-v="${href}">All</button>`:''}</div>${body}</div>`;
const ringSVG=(p,big)=>`<div class="ring ${big?'big':''}" style="--p:${p}" role="img" aria-label="${p}% of today done"><span>${p}%</span></div>`;
function widgetHTML(key,size) {
  const L=size==='large', today=dkey(); if(!L) size='small';
  if (key==='generator') { if (L) return dashSection('next'); return `<button class="card w gen" data-a="go" data-v="#discover"><span class="round">${icon('sparkle')}</span><b>What Should I Do Next?</b></button>`; }
  if (key==='upcoming') return upcomingWidget(L);
  if (key==='today') return todayWidget(L);
  if (key==='calendar') { if (L) return dashSection('week'); const n=eventsOn(today).length+S.tasks.filter(t=>!t.doneAt&&t.date===today).length;
    return `<button class="card w center" data-a="go" data-v="#calendar"><small>${new Date().toLocaleDateString(undefined,{weekday:'long'})}</small><strong class="huge">${new Date().getDate()}</strong><small>${n} ${n===1?'item':'items'} today</small></button>`; }
  if (key==='streak') { const l=S.habits.map(h=>({h,s:habitStats(h)})).sort((a,b)=>b.s.streak-a.s.streak);
    if (!l.length) return wcard('Habit streak','<button class="btn small" data-a="habit-new">Add a habit</button>');
    if (!L) return `<button class="card w center" data-a="go" data-v="#habit/${l[0].h.id}"><strong class="huge">${l[0].s.streak}</strong><small>${l[0].s.unit} streak</small><b>${esc(l[0].h.name)}</b></button>`;
    return wcard('Habit streaks',`<ul class="list">${todaysHabits().map(habitRow).join('')||'<li class="muted">No habits today.</li>'}</ul>`,'','#habits'); }
  if (key==='mood') { const cur=S.moods[today];
    const faces=`<div class="faces">${MOODFACES.map(([e,l],i)=>`<button class="${cur===i+1?'on':''}" aria-pressed="${cur===i+1}" aria-label="${l}" data-a="mood" data-v="${i+1}">${e}</button>`).join('')}</div>`;
    const week=L?`<div class="moodweek">${[6,5,4,3,2,1,0].map(i=>{const d=addDays(new Date(),-i),m=S.moods[dkey(d)];return `<span><em>${m?MOODFACES[m-1][0]:'·'}</em><small>${d.toLocaleDateString(undefined,{weekday:'narrow'})}</small></span>`}).join('')}</div>`:'';
    return wcard(L?'How are you today?':'Mood',faces+week); }
  if (key==='goals') { if (!S.goals.length) return wcard('Goal progress','<button class="btn small" data-a="goal-new">Add a goal</button>');
    return wcard('Goal progress',S.goals.slice(0,L?3:1).map(g=>{const p=goalProgress(S,g);return `<button class="wrow" data-a="go" data-v="#goal/${g.id}"><span>${esc(g.name)} · ${p}%</span>${bar(p)}</button>`}).join(''),'lav','#goals'); }
  if (key==='ring') { const tasks=S.tasks.filter(t=>(t.doneAt&&dkey(new Date(t.doneAt))===today)||(!t.doneAt&&t.date&&t.date<=today)), hs=todaysHabits().filter(h=>h.log[today]!=='rest');
    const done=tasks.filter(t=>t.doneAt).length+hs.filter(h=>h.log[today]==='done').length, all=tasks.length+hs.length, p=all?Math.round(done/all*100):0;
    return wcard('Today',`<div class="ringwrap">${ringSVG(p,L)}<small>${done} of ${all} tasks and habits</small></div>`,'center'); }
  if (key==='focus') return wcard('Focus timer',S.timer?'<button class="btn primary small" data-a="go" data-v="#timer">Open timer</button>':`<div class="focus">${[...new Set([S.settings.focusPref,...FOCUS_PRESETS,...(L?focusFavs():[])])].map(m=>`<button class="btn small" data-a="focus" data-v="${m}">${spoken(m)}</button>`).join('')}<button class="btn small" data-a="go" data-v="#focus">Custom</button></div>`);
  return extraWidget(key,size) ?? funWidget(key,size) ?? dashSection(key);
}
let arranging=false, booted=false;
const quickAdd = () => `<div class="row create"><button class="btn primary pillbtn" data-a="task-new">${icon('plus')} New task</button><button class="round" data-a="rem-new" aria-label="New reminder">${icon('bell')}</button></div>`;
function widgetGrid() {
  const shown=S.settings.widgets.filter(w=>w.on&&WIDGETS[w.key]&&unlocked(w.key)&&(extrasOn()||!EXTRA_WIDGETS.includes(w.key)));
  return `${shown.some(w=>w.key==='generator'&&w.size!=='small')&&!arranging?'':quickAdd()}<div class="wgrid ${arranging?'arranging':''}" id="wgrid">${shown.map(w=>`<div class="wslot ${w.size}" data-key="${w.key}" ${w.h?`style="--wh:${w.h}px"`:''}>${arranging?toolsHTML(w):''}
    <div class="wbody" ${arranging?'inert':''}>${widgetHTML(w.key,w.size)}${w.key==='generator'&&w.size!=='small'&&!arranging?quickAdd():''}</div>${arranging?handleHTML(w):''}</div>`).join('')}</div>
    ${arranging?'<p class="muted">Drag “Move” to move a widget. Pull the corner ⤡ down for taller, or sideways for half or full width.</p><div class="row"><button class="btn" data-a="w-all">Add all</button><button class="btn" data-a="w-reset">Reset layout</button></div>':''}
    <button class="btn primary wide" data-a="organize">✨ Organize my Home</button>
    <div class="row wrap"><button class="btn" data-a="arrange">${arranging?'✓ Done':'Arrange and resize'}</button><button class="btn" data-a="widgets">${icon('plus')} Widgets</button></div>`;
}
function moveWidget(key,dir) {
  const a=S.settings.widgets, vis=a.filter(w=>w.on&&unlocked(w.key)), i=vis.findIndex(w=>w.key===key), other=vis[i+dir]; if(!other) return;
  const x=a.indexOf(vis[i]), y=a.indexOf(other); [a[x],a[y]]=[a[y],a[x]];
}
