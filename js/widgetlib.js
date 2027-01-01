// Widget library, sizes, drag and drop, and layout reset.
const SIZES=['small','medium','large'];
const WCAT={'Tasks and productivity':['today','upcoming','overview','priorities','reminders'],'Calendar and scheduling':['calendar','planner','countdown'],
  'Focus and timers':['focus'],'Goals and habits':['goals','streak','prayer','quran','dhikr','water','reading','sleep'],'Daily quests':['quests'],
  'Achievements and XP':['badges','garden'],'Discover activities':['generator','quick','dayact','saved'],'Notes':['note'],
  'Progress and statistics':['score','ring','chart','month','insights'],'Personalization':['mood','quote']};
const WDESC={today:'Today’s tasks with one-tap timers.',generator:'One tap to a suggestion.',score:'How today is going.',upcoming:'What is due after today.',overview:'Totals: active, done, in progress, overdue.',calendar:'This week at a glance.',
  streak:'Your habit streaks.',goals:'Progress on your goals.',planner:'A suggested plan for your day.',insights:'Your last seven days.',reminders:'Your next reminders.',quote:'A new line each day.',
  prayer:'Tick off the five prayers.',quran:'Count pages read.',dhikr:'Tap to count.',quests:'Four small wins a day.',ring:'A ring that fills as you finish things.',
  mood:'Note how you feel.',priorities:'The three tasks that matter most.',countdown:'Days until something.',note:'Your latest notes.',focus:'Start a focus session.',
  chart:'Your week as bars.',water:'Count glasses.',garden:'A plant that grows with your level.',quick:'Pick by the time you have.',dayact:'One idea each day.',
  badges:'Badges you have earned.',saved:'Activities saved for later.',month:'The last five weeks.',reading:'Count pages.',sleep:'Log hours slept.'};
const wslot = key => S.settings.widgets.find(w=>w.key===key);
function setWidget(key,on) {
  const w=wslot(key); if(!w||!unlocked(key)) return;
  w.on=on; if(on) (S.settings.added||={})[key]=Date.now();
}
function resizeWidget(key,dir) {
  const w=wslot(key), i=SIZES.indexOf(w.size), n=dir===0?(i+1)%SIZES.length:Math.max(0,Math.min(SIZES.length-1,i+dir));
  if (n===i) return; w.size=SIZES[n]; navigator.vibrate?.(15); save(); render();
}
function resetLayout() {
  confirmSheet('Reset layout?','Your home screen goes back to the starting widgets, order and sizes. Nothing you have recorded or unlocked is lost.','Reset layout',()=>{
    S.settings.widgets=DEFAULTS().settings.widgets; save(); render(); toast('Layout reset'); });
}
const PRESETS={'Tasks':[['upcoming','large'],['overview','large'],['priorities','large'],['planner','large'],['quests','large']],
  'Focus':[['focus','small'],['ring','small'],['planner','large'],['note','small']],
  'Calm':[['quote','large'],['garden','large'],['mood','small'],['note','small'],['streak','large']],
  'Favorites':null};
function applyPreset(name) {
  const list=(name==='Favorites'?S.settings.favWidgets.map(k=>[k,wslot(k)?.size||'large']):PRESETS[name]).filter(([k])=>unlocked(k));
  if (!list.length) return toast(name==='Favorites'?'Mark some favorite widgets first.':'None of these are unlocked yet.');
  confirmSheet(`Use the ${name} layout?`,'Your home screen will show these widgets. Nothing is lost, and Reset layout brings back the default.','Use layout',()=>{
    const all=S.settings.widgets; all.forEach(w=>w.on=false);
    const top=list.map(([k,size])=>Object.assign(all.find(w=>w.key===k),{on:true,size}));
    S.settings.widgets=[...top,...all.filter(w=>!top.includes(w))]; commit('Layout changed'); });
}
function addAllWidgets() {
  const locked=Object.keys(WIDGETS).filter(k=>!unlocked(k)).length;
  Object.keys(WIDGETS).forEach(k=>{ if(unlocked(k)&&!wslot(k)?.on) setWidget(k,true); });
  save(); render(); if($('#sheet')) widgetSheet(); toast(locked?'Added every unlocked widget. '+locked+' still to unlock.':'All widgets added');
}

// ---------- library ----------
let wlib={q:'',cat:'All',open:'',next:false};
const catOf = k => Object.keys(WCAT).find(c=>WCAT[c].includes(k))||'Personalization';
const preview = k => `<div class="wpreview" inert>${widgetHTML(k,'small')}</div>`;
function wrowHTML(k) {
  const w=WIDGETS[k], on=wslot(k)?.on, open=unlocked(k), shown=wlib.open===k;
  const fav=S.settings.favWidgets.includes(k);
  return `<li class="wcardrow"><div class="item"><span class="round sm">${icon(open?w.icon:'lock')}</span><span class="grow"><b>${w.name}</b><small>${WDESC[k]||''}</small>
    <small class="${on&&open?'ontag':''}">${!open?w.xp+' XP to unlock · '+Math.max(0,w.xp-totalXP())+' to go':on?'✓ On your home screen':'Not on your home screen'}</small></span><button class="icon-btn fav ${fav?'on':''}" aria-pressed="${fav}" aria-label="Favorite ${w.name}" data-a="w-fav" data-id="${k}">${icon('heart')}</button></div>
    <div class="row"><button class="btn small" data-a="w-preview" data-id="${k}" aria-expanded="${shown}">${shown?'Close preview':'Preview'}</button>
    ${open?`<button class="btn small ${on?'':'primary'}" data-a="w-toggle" data-id="${k}">${on?'Remove':'Add'}</button>`:''}</div>${shown?preview(k):''}</li>`;
}
function wlistHTML() {
  const q=wlib.q.toLowerCase(), keys=Object.keys(WIDGETS);
  const match=k=>!q||(WIDGETS[k].name+' '+(WDESC[k]||'')+' '+catOf(k)).toLowerCase().includes(q);
  const group=(title,l)=>l.length?`<h3>${title}</h3><ul class="list">${l.map(wrowHTML).join('')}</ul>`:'';
  if (q) return group('Results',keys.filter(match))||'<p class="muted">No widget matches.</p>';
  if (wlib.cat==='Favorites') return group('Favorite widgets',keys.filter(k=>S.settings.favWidgets.includes(k)))||'<p class="muted">Tap the heart on a widget to keep it here.</p>';
  if (wlib.cat==='On home') return group('On your home screen',keys.filter(k=>wslot(k)?.on&&unlocked(k)))||'<p class="muted">Nothing yet.</p>';
  if (wlib.cat==='Suggested') {
    const want=[S.tasks.length&&'priorities',S.habits.length&&'streak',S.goals.length&&'goals',focusLog().length&&'focus','quests','upcoming','quick','ring','planner','calendar'].filter(Boolean);
    return group('Recommended for you',[...new Set(want)].filter(k=>unlocked(k)&&!wslot(k)?.on).slice(0,5))||'<p class="muted">You already have the suggested ones.</p>'; }
  if (wlib.cat==='Recent') { const a=S.settings.added||{};
    return group('Recently added',Object.keys(a).filter(k=>WIDGETS[k]&&wslot(k)?.on).sort((x,y)=>a[y]-a[x]).slice(0,6))||'<p class="muted">Widgets you add will show here.</p>'; }
  const cats=wlib.cat==='All'?Object.keys(WCAT):[wlib.cat];
  return cats.map(c=>group(c,WCAT[c])).join('');
}
function nextGiftHTML() {
  const g=nextGift(); if(!g) return '<div class="card"><b>You have unlocked every widget.</b></div>';
  const [k,w]=g, xp=totalXP();
  return `<div class="card nextgift"><small class="eyebrow">Your next reward</small><h3>${w.name}</h3><p class="muted">${WDESC[k]}</p>${bar(Math.min(100,Math.round(xp/w.xp*100)))}<small>${xp} of ${w.xp} XP · ${Math.max(0,w.xp-xp)} to go</small>${preview(k)}</div>`;
}
function widgetSheet() {
  const chips=['All','On home','Favorites','Suggested','Recent',...Object.keys(WCAT)];
  sheet('Widgets',`<p class="bigxp">${totalXP()} XP</p>
    <button class="btn wide" data-a="w-next" aria-expanded="${wlib.next}">${wlib.next?'Hide my next reward':'Show my next reward'}</button>${wlib.next?nextGiftHTML():''}
    <details id="road" ${wlib.road?'open':''}><summary>All rewards and how to earn XP</summary>${giftRoad()}<p class="muted">Finish tasks (10+), check in habits (5), do activities (1 a minute, up to 60), complete milestones (20) and log your mood (3). Daily quests add 10 to 25 each, and every habit of the day (two or more) adds 20. A level is 100 XP.</p></details>
    <div class="grid2"><button class="btn" data-a="w-all">Add all</button><button class="btn" data-a="w-reset">Reset layout</button></div>
    <details><summary>Layout presets</summary><div class="grid2">${Object.keys(PRESETS).map(n=>`<button class="btn" data-a="w-preset" data-v="${n}">${n}</button>`).join('')}</div></details>
    <input type="search" id="wsearch" placeholder="Search widgets" value="${esc(wlib.q)}" aria-label="Search widgets">
    <div class="wcats">${chips.map(c=>`<button class="chip ${wlib.cat===c?'on':''}" aria-pressed="${wlib.cat===c}" data-a="w-cat" data-v="${c}">${c}</button>`).join('')}</div>
    <div id="wlist">${wlistHTML()}</div>`, el=>{
    $('#wsearch',el).oninput=e=>{ wlib.q=e.target.value; $('#wlist',el).innerHTML=wlistHTML(); };
    $('#road',el).ontoggle=e=>wlib.road=e.target.open;
  });
}

// ---------- arranging ----------
// Packs Home: no forced heights, half widgets sit in pairs, and a widget with no partner goes full width.
const COMPACT=['ring','countdown','mood','dayact','quran','dhikr','water','reading','sleep'];
function organizeHome() {
  const all=S.settings.widgets, before=JSON.stringify(all);
  const on=w=>w.on&&WIDGETS[w.key]&&unlocked(w.key)&&(extrasOn()||!EXTRA_WIDGETS.includes(w.key));
  const queue=all.filter(on), out=[], half=w=>w.key!=='generator'&&(w.size==='small'||COMPACT.includes(w.key));   // the main card stays big
  queue.forEach(w=>delete w.h);
  while (queue.length) {
    const w=queue.shift();
    if (!half(w)) { w.size='large'; out.push(w); continue; }
    const i=queue.findIndex(half);
    if (i<0) { w.size='large'; out.push(w); continue; }
    const mate=queue.splice(i,1)[0]; w.size=mate.size='small'; out.push(w,mate);
  }
  let n=0; S.settings.widgets=all.map(w=>on(w)?out[n++]:w); arranging=false;
  if (JSON.stringify(S.settings.widgets)===before) { render(); return toast('Your Home screen is already neat.'); }
  save(); render(); scrollTo(0,0);
  undoToast('Home organized.',()=>{ S.settings.widgets=JSON.parse(before); commit('Restored'); });
}
function toolsHTML(w) {
  const n=WIDGETS[w.key].name, full=w.size!=='small';
  return `<div class="wtools"><button class="grip" data-wgrip="${w.key}" aria-label="Drag ${n}">${icon('grip')} Move</button>
    <button data-a="w-size" data-id="${w.key}" data-v="${full?'small':'large'}" aria-label="${n}: make ${full?'half':'full'} width">${full?'Half':'Full'}</button>
    <button data-a="w-toggle" data-id="${w.key}" aria-label="Hide ${n}">✕</button></div>`;
}
const handleHTML = w => `<button class="rsz" data-rsz="${w.key}" aria-label="Resize ${WIDGETS[w.key].name}: drag down for taller, sideways for wider">⤡</button>`;
// Turn on arrange mode without redrawing, so a finger that is already down can keep dragging.
function enterArrange(grid) {
  arranging=true; grid.classList.add('arranging');
  $$('.wslot',grid).forEach(slot=>{ const w=wslot(slot.dataset.key), body=$('.wbody',slot);
    body.setAttribute('inert',''); $('.create',body)?.remove(); slot.insertAdjacentHTML('afterbegin',toolsHTML(w)); slot.insertAdjacentHTML('beforeend',handleHTML(w)); });
  const b=$('[data-a=arrange]'); if(b) b.textContent='✓ Done';
  navigator.vibrate?.(25);
}
let lastTouch=0, swallowClick=false;
addEventListener('click',e=>{ if(swallowClick){ swallowClick=false; e.stopPropagation(); e.preventDefault(); } },true);
function wireHome() {
  const grid=$('#wgrid'); if(!grid) return;
  let g=null;   // the gesture in progress
  const start=(x,y,target,touch)=>{
    const slot=target.closest('.wslot'); if(!slot || target.closest('input,textarea,select')) return;
    const rsz=target.closest('[data-rsz]');
    if (!rsz && arranging && target.closest('.wtools button:not(.grip)')) return;
    g={slot,x,y,x0:x,y0:y,touch,drag:false,rsz:rsz?.dataset.rsz};
    if (g.rsz) { g.body=$('.wbody',slot); g.h0=g.body.offsetHeight; return; }
    if (target.closest('.grip')) return lift();
    // Small tick and counter buttons must stay plain buttons, even when pressed slowly.
    if (!arranging && target.closest('.qtick,.qname,.item .grow,.tile .round,.prayers button,.faces button,.quick button,.tap,.strip button,.check-btn,.btn,.link')) return;
    g.timer=setTimeout(()=>{ if(!arranging) enterArrange(grid); lift(); },450);
  };
  const lift=()=>{ if(!g) return; const r=g.slot.getBoundingClientRect(); g.ox=g.x-r.left; g.oy=g.y-r.top; g.drag=true; g.slot.classList.add('dragging'); navigator.vibrate?.(20); };
  // the widget you are holding stays under your finger
  const follow=()=>{ g.slot.style.translate=''; const r=g.slot.getBoundingClientRect(); g.slot.style.translate=`${g.x-g.ox-r.left}px ${g.y-g.oy-r.top}px`; };
  const move=(x,y,e)=>{
    if (!g) return;
    g.x=x; g.y=y;
    if (g.rsz) { e.preventDefault(); const dx=x-g.x0, dy=y-g.y0; if(!g.resized&&Math.hypot(dx,dy)<8) return; g.resized=true;
      const w=wslot(g.slot.dataset.key), size=dx>50?'large':dx<-50?'small':w.size;
      g.size=size; g.slot.classList.remove('small','medium','large'); g.slot.classList.add(size);
      g.h=Math.max(80,Math.min(700,Math.round((g.h0+dy)/10)*10)); g.slot.style.setProperty('--wh',g.h+'px'); return; }
    if (!g.drag) {
      if (Math.hypot(x-g.x0,y-g.y0)<=10) return;
      clearTimeout(g.timer);
      if (!g.touch && arranging) lift(); else g=null;    // a finger moving early means scrolling
      return;
    }
    e.preventDefault();
    g.slot.style.visibility='hidden'; const over=document.elementFromPoint(x,y)?.closest('.wslot'); g.slot.style.visibility='';
    if (over!==g.over) g.over=null;
    if (over&&over!==g.slot&&over!==g.over&&grid.contains(over)) { g.over=over; const all=[...grid.children]; grid.insertBefore(g.slot, all.indexOf(g.slot)<all.indexOf(over)?over.nextSibling:over); }
    if (y<90) scrollBy(0,-12); else if (y>innerHeight-130) scrollBy(0,12);
    follow();
  };
  const end=cancel=>{
    if (!g) return; const d=g; g=null; clearTimeout(d.timer);
    if (d.rsz) { const w=wslot(d.rsz); swallowClick=true; setTimeout(()=>swallowClick=false,60);
      if (cancel) return render();
      if (d.resized) { w.size=d.size; w.h=d.h; } else w.size=w.size==='small'?'large':'small';
      save(); return render(); }
    if (!d.drag) return;
    d.slot.classList.remove('dragging'); d.slot.style.translate=''; swallowClick=true; setTimeout(()=>swallowClick=false,350);
    const order=[...grid.children].map(c=>c.dataset.key), a=S.settings.widgets, moved=order.map(k=>a.find(w=>w.key===k)); let n=0;
    S.settings.widgets=a.map(w=>order.includes(w.key)?moved[n++]:w); save(); render();
  };
  // two fingers on a widget: pinch to resize
  let pinch=null;
  const span=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  grid.addEventListener('touchstart',e=>{
    lastTouch=Date.now();
    if (e.touches.length===2 && arranging) { clearTimeout(g?.timer); g?.slot.classList.remove('dragging'); g=null;
      const slot=e.target.closest('.wslot'); if(slot) pinch={key:slot.dataset.key,from:span(e.touches),to:span(e.touches)}; return; }
    if (e.touches.length===1) start(e.touches[0].clientX,e.touches[0].clientY,e.target,true);
  },{passive:true});
  grid.addEventListener('touchmove',e=>{
    if (pinch && e.touches.length===2) { e.preventDefault(); pinch.to=span(e.touches); return; }
    if (g) move(e.touches[0].clientX,e.touches[0].clientY,e);
  },{passive:false});
  const up=cancel=>e=>{ lastTouch=Date.now();
    if (pinch) { const p=pinch; if(e.touches.length) return; pinch=null; const r=p.to/p.from; if(r>1.2) resizeWidget(p.key,1); else if(r<.83) resizeWidget(p.key,-1); return; }
    if (g?.drag || g?.rsz) e.preventDefault();
    end(cancel); };
  grid.addEventListener('touchend',up(false)); grid.addEventListener('touchcancel',up(true));
  grid.addEventListener('contextmenu',e=>{ if(g||arranging) e.preventDefault(); });
  grid.onmousedown=e=>{
    if (e.button!==0 || Date.now()-lastTouch<800) return;
    if (arranging) e.preventDefault();
    start(e.clientX,e.clientY,e.target,false);
    const mm=ev=>move(ev.clientX,ev.clientY,ev), mu=()=>{ removeEventListener('mousemove',mm); removeEventListener('mouseup',mu); end(false); };
    addEventListener('mousemove',mm); addEventListener('mouseup',mu);
  };
}
