// State, saving, shared UI helpers.
const HOME_DEFAULT=['generator','today','quests'];
const DEFAULTS = () => ({v:1,tasks:[],reminders:[],remLog:[],habits:[],goals:[],custom:[],fav:[],saved:[],hidden:[],ratings:{},history:[],shown:[],reviews:[],meta:{timerDefault:1},timer:null,prayers:{},reading:{},sleep:{},quran:{},dhikr:{},water:{},note:'',countdown:null,xp:{},unlocked:[],moods:{},quest:{},cal:{clientId:'',connected:false,events:[],synced:0,imported:[]},
  notes:[],taste:{},ach:{},xpDays:{},plan:null,
  settings:{theme:'light',accent:'orchid',name:'',greeting:'',gardenBg:'day',gardenFx:'none',likedCats:[],favWidgets:[],focusPref:25,questRemind:'',focusRemind:'',snooze:10,defRemind:'',plan:{},faithXP:false,notif:false,sound:true,defaults:{time:15,energy:2,loc:'either'},
  widgets:[['generator','large'],['today','large'],['score','large'],['prayer','large'],['upcoming','large'],['streak','large'],['ring','small'],['goals','large'],['quick','large'],['garden','large'],['dayact','small'],['quests','large'],['calendar','large'],['mood','small'],['focus','small'],['reminders','large'],['quote','large'],['overview','large'],['quran','small'],['dhikr','small'],['priorities','large'],['countdown','small'],['note','large'],['chart','large'],['water','small'],['badges','large'],['saved','large'],['month','small'],['reading','small'],['sleep','small'],['planner','large'],['insights','small']].map(([key,size])=>({key,size,on:HOME_DEFAULT.includes(key)}))}});
let S = DEFAULTS();
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const channel = 'BroadcastChannel' in self ? new BroadcastChannel('donext') : null;
let saving = Promise.resolve(), lastUsed=0;
for (const type of ['pointerdown','keydown','input']) addEventListener(type,()=>lastUsed=Date.now(),{capture:true,passive:true});
function save() {
  // only real use of this device counts as a change, not just opening it
  if (lastUsed) S.meta.changedAt=Math.max(S.meta.changedAt||0,lastUsed);
  if (booted) { noteChange(); pushSoon(); }
  const snap = JSON.parse(JSON.stringify(S));
  saving = saving.then(()=>DB.set(snap)).then(()=>channel?.postMessage('saved'))
    .catch(e=>toast('Could not save: '+(e?.message||e)+'. Export a backup in Settings.'));
  return saving;
}
function commit(msg) { syncAutoReminders(); const fresh=checkUnlocks(); save(); render(); if (msg && !fresh.length) toast(msg); }

const ICON_PATHS={"home": "<path d=\"M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15V15H9v5.5H5.5A1.5 1.5 0 0 1 4 19z\"/>", "discover": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m15.5 8.5-2 5-5 2 2-5z\"/>", "tasks": "<path d=\"M10 6h10M10 12h10M10 18h10M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17\"/>", "habits": "<path d=\"M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 3 2 3 4 1-2 2-5 1-9z\"/>", "goals": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>", "bell": "<path d=\"M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4\"/>", "more": "<circle cx=\"5\" cy=\"12\" r=\"1.5\"/><circle cx=\"12\" cy=\"12\" r=\"1.5\"/><circle cx=\"19\" cy=\"12\" r=\"1.5\"/>", "plus": "<path d=\"M12 5v14M5 12h14\"/>", "back": "<path d=\"m15 5-7 7 7 7\"/>", "x": "<path d=\"M6 6l12 12M18 6 6 18\"/>", "grip": "<path d=\"M5 9h14M5 15h14\"/>", "sparkle": "<path d=\"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z\"/><path d=\"M19 16v4M17 18h4\"/>", "heart": "<path d=\"M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z\"/>", "calendar": "<rect x=\"4\" y=\"5\" width=\"16\" height=\"15\" rx=\"3\"/><path d=\"M4 10h16M8 3v4M16 3v4\"/>", "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>", "chart": "<path d=\"M4 20h16M7 17v-5M12 17V7M17 17v-8\"/>", "book": "<path d=\"M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13\"/>", "library": "<path d=\"M5 4v16M9 4v16M13.5 5l5 14.5\"/>", "gear": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1\"/>", "moon": "<path d=\"M19 14.5A8 8 0 0 1 9.5 5a8 8 0 1 0 9.5 9.5z\"/>", "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19\"/>", "leaf": "<path d=\"M5 19c0-9 5-14 15-14 0 10-5 14-12 14zM5 19l8-8\"/>", "pencil": "<path d=\"M4 20l1-4L16 5l3 3L8 19zM14 7l3 3\"/>", "palette": "<path d=\"M12 3a9 9 0 1 0 0 18c2 0 2-1.5 1.5-2.5S13.5 16 15.5 16H18c2 0 3-1.5 3-4a9 9 0 0 0-9-9z\"/><path d=\"M7.5 11.5h.01M10 7.5h.01M15 7.5h.01\"/>", "film": "<rect x=\"4\" y=\"5\" width=\"16\" height=\"14\" rx=\"3\"/><path d=\"m10 9 5 3-5 3z\"/>", "tool": "<path d=\"M14.5 6a4 4 0 0 0 5 5L11 19.5A2.1 2.1 0 0 1 8 16.5L16.5 8\"/><path d=\"M14.5 6a4 4 0 0 1 4-2.5\"/>", "folder": "<path d=\"M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z\"/>", "cup": "<path d=\"M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3\"/>", "camera": "<path d=\"M4 8h3l2-3h6l2 3h3v11H4z\"/><circle cx=\"12\" cy=\"13\" r=\"3.5\"/>", "scissors": "<circle cx=\"6\" cy=\"7\" r=\"2.5\"/><circle cx=\"6\" cy=\"17\" r=\"2.5\"/><path d=\"M8 8.5 20 18M8 15.5 20 6\"/>", "laptop": "<path d=\"M6 6h12v10H6zM3 19h18\"/>", "dice": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"4\"/><path d=\"M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01\"/>", "chat": "<path d=\"M4 5h16v11H10l-5 4v-4H4z\"/>", "cap": "<path d=\"m2 9 10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5\"/>", "run": "<circle cx=\"14\" cy=\"4.5\" r=\"1.8\"/><path d=\"m7 11 4-3 3 2 2 3h3M13 10l-2 5 4 3v4M11 15l-3 4H4\"/>", "drop": "<path d=\"M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z\"/>", "phoneoff": "<rect x=\"7\" y=\"3\" width=\"10\" height=\"18\" rx=\"3\"/><path d=\"M4 4l16 16\"/>", "star": "<path d=\"m12 4 2.4 5 5.6.7-4 3.8 1 5.5-5-2.7-5 2.7 1-5.5-4-3.8 5.6-.7z\"/>", "mosque": "<path d=\"M6 20v-6c0-4 6-5 6-9 0 4 6 5 6 9v6M3 20h18M10 20v-3a2 2 0 0 1 4 0v3\"/>", "beads": "<circle cx=\"12\" cy=\"5\" r=\"2\"/><circle cx=\"18\" cy=\"9\" r=\"2\"/><circle cx=\"18\" cy=\"15\" r=\"2\"/><circle cx=\"12\" cy=\"18\" r=\"2\"/><circle cx=\"6\" cy=\"15\" r=\"2\"/><circle cx=\"6\" cy=\"9\" r=\"2\"/>", "lock": "<rect x=\"5\" y=\"11\" width=\"14\" height=\"9\" rx=\"3\"/><path d=\"M8 11V8a4 4 0 0 1 8 0v3\"/>", "trophy": "<path d=\"M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 14v4M8 20h8\"/>", "sunrise": "<path d=\"M12 3v5M9 6l3-3 3 3M4 14l2 1M20 14l-2 1M7 18a5 5 0 0 1 10 0M3 18h18M8 21h8\"/>", "user": "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1-5 4-7 8-7s7 2 8 7\"/>", "search": "<circle cx=\"11\" cy=\"11\" r=\"6.5\"/><path d=\"m16 16 4.5 4.5\"/>", "menu": "<path d=\"M6 8h12M6 12h12M6 16h12\"/>", "bolt": "<path d=\"M13 3 5 13.5h6L10 21l9-11.5h-6z\"/>", "crown": "<path d=\"M4 18 3 7l5 4 4-6 4 6 5-4-1 11z\"/>", "pin": "<path d=\"M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v5\"/>", "trash": "<path d=\"M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13\"/>", "note": "<path d=\"M6 3h9l4 4v14H6zM9 12h6M9 16h6\"/>"};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[n]||ICON_PATHS.sparkle}</svg>`;
// Habits saved by earlier versions stored an emoji; show the matching line icon.
const OLD_ICONS={'📖':'book','✏️':'pencil','🌳':'leaf','🎯':'goals','🧹':'folder','🛠️':'tool','📵':'phoneoff','🏃':'run','💧':'drop','🧘':'sparkle','🎨':'palette','🕌':'mosque','🤲':'beads','😴':'moon','🥗':'cup','💬':'chat','🌱':'leaf'};
const habitIcon = v => icon(OLD_ICONS[v]||v);
let toastT;
function toast(m) { const t=$('#toast'); t.textContent=m; t.classList.remove('undo'); t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),3200); }

// Small banner at the top. It never blocks the screen; messages take turns.
const bannerQueue=[]; let bannerBusy=false;
function banner(text,hash) { bannerQueue.push([text,hash]); if(!bannerBusy) nextBanner(); }
function nextBanner() {
  const item=bannerQueue.shift(); bannerBusy=!!item; if(!item) return;
  const [text,hash]=item, el=document.createElement(hash?'button':'div');
  el.id='banner'; el.setAttribute('role','status'); el.textContent=text+(hash?' ›':'');
  let t; const done=()=>{ clearTimeout(t); el.remove(); setTimeout(nextBanner,250); };
  if (hash) el.onclick=()=>{ done(); go(hash); };
  document.body.append(el); t=setTimeout(done,3500);
}

// Bottom sheet. Android's back button closes it.
function sheet(title, body, onMount) {
  document.activeElement?.closest?.('#sheet')&&document.activeElement.blur();   // let a pending change save first
  const had=$('#sheet');
  const keep=had&&$('.panel',had).getAttribute('aria-label')===title?[$('.panel',had),$('.body',had),$('.wcats',had)].map(e=>e&&[e.scrollTop,e.scrollLeft]):null;
  if (had) had.remove(); else history.pushState({sheet:1},'');
  const el=document.createElement('div'); el.id='sheet';
  el.innerHTML=`<div class="scrim" data-a="close"></div><div class="panel" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><button class="icon-btn" data-a="close" aria-label="Close">${icon('x')}</button></header><div class="body">${body}</div></div>`;
  document.body.append(el); onMount?.(el);
  if (keep) { el.classList.add('still'); [$('.panel',el),$('.body',el),$('.wcats',el)].forEach((e,i)=>{ if(e&&keep[i]) [e.scrollTop,e.scrollLeft]=keep[i]; }); }
}
let afterClose=null;
function closeSheet(then) {
  document.activeElement?.closest?.('#sheet')&&document.activeElement.blur();
  const el=$('#sheet'); if (!el) return then?.();
  el.remove();
  if (history.state?.sheet) { afterClose=then||null; history.back(); } else then?.();
}
addEventListener('popstate',()=>{ $('#sheet')?.remove(); const f=afterClose; afterClose=null; f?.(); });
const go = h => closeSheet(()=>{ if (location.hash===h) render(); else location.hash=h; });
function confirmSheet(title, text, label, fn) {
  sheet(title, `<p>${esc(text)}</p><div class="row"><button class="btn ghost" data-a="close">Cancel</button><button class="btn danger" id="yes">${esc(label)}</button></div>`,
    el=>$('#yes',el).onclick=()=>closeSheet(fn));
}

// Form field builders
const f = {
  text:(n,l,v='',x='')=>`<label>${l}<input name="${n}" value="${esc(v)}" ${x}></label>`,
  area:(n,l,v='')=>`<label>${l}<textarea name="${n}" rows="2">${esc(v)}</textarea></label>`,
  sel:(n,l,v,opts)=>`<label>${l}<select name="${n}">${opts.map(o=>{const [k,t]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(t)}</option>`}).join('')}</select></label>`,
  days:(n,l,v=[])=>`<fieldset><legend>${l}</legend><div class="chips">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>`<label class="chip check"><input type="checkbox" name="${n}" value="${i}" ${v.includes(i)?'checked':''}><span>${d}</span></label>`).join('')}</div></fieldset>`
};
function formSheet(title, html, submit, onMount, extra='') {
  sheet(title, `<form>${html}<button class="btn primary wide" type="submit">Save</button>${extra}</form>`, el=>{
    $('form',el).onsubmit=e=>{ e.preventDefault(); const fd=new FormData(e.target), d=Object.fromEntries(fd);
      for (const k in d) if (typeof d[k]==='string') d[k]=d[k].trim();
      d._all=k=>fd.getAll(k); if (submit(d)!==false) closeSheet(()=>commit('Saved')); };
    onMount?.(el);
  });
}
const fmtDate = k => k ? (k===dkey()?'Today':k===dkey(addDays(new Date(),1))?'Tomorrow':parseKey(k).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',...(k.slice(0,4)!==dkey().slice(0,4)&&{year:'numeric'})})) : '';
const fmtTime = t => t ? parseKey(dkey(),t).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}) : '';
const fmtWhen = ms => fmtDate(dkey(new Date(ms)))+', '+new Date(ms).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
const empty = (name,text,btn='') => `<div class="empty"><div>${icon(name)}</div><p>${text}</p>${btn}</div>`;
const bar = p => `<div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`;
