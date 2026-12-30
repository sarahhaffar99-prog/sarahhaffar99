// Notes and checklists: grid of notes, a paper-like editor, search, categories, pins, favorites and autosave.
const NOTE_CATS=['Ideas','School','Personal','Lists','Faith','Other'];
let noteView={q:'',cat:'',sort:'edited',search:false}, noteTimer=null, noteDoneOpen=true;
const NOTE_COLORS=[['','White'],['pink','Pink'],['lav','Lavender'],['cream','Cream'],['blue','Blue']];
const noteDay = ms => { const k=dkey(new Date(ms)); return k===dkey()?'Today':k===dkey(addDays(new Date(),-1))?'Yesterday':shortDate(ms); };
const noteItems = n => n.items||[];
const filled = n => noteItems(n).filter(i=>i.text.trim());
const noteTitle = n => n.title.trim() || n.body.trim().split('\n')[0].slice(0,50) || (filled(n)[0]?'Checklist':'Untitled note');
const notePreview = n => { const lines=n.body.trim().split('\n'); const rest=(n.title.trim()?lines:lines.slice(1)).join('\n').trim(); return rest.length>110?rest.slice(0,110)+'…':rest; };
const shortDate = ms => new Date(ms).toLocaleDateString(undefined,{month:'short',day:'numeric',...(new Date(ms).getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})});
const newItem = (text='') => ({id:uid(),text,done:false});
function newNote(body='',list=false) { const n={id:uid(),title:'',body,items:list?[newItem()]:[],cat:noteView.cat&&NOTE_CATS.includes(noteView.cat)?noteView.cat:(list?'Lists':'Ideas'),pinned:false,fav:false,created:Date.now(),edited:Date.now()}; S.notes.unshift(n); save(); return n; }
function saveNotesSoon() { clearTimeout(noteTimer); noteTimer=setTimeout(flushNotes,400); }
function flushNotes() { if(!noteTimer) return; clearTimeout(noteTimer); noteTimer=null; save(); const s=$('#nsaved'); if(s) s.textContent='Saved'; }
addEventListener('pagehide',flushNotes); document.addEventListener('visibilitychange',()=>{ if(document.hidden) flushNotes(); });

// ---------- all notes ----------
function sortedNotes() {
  const {q,cat,sort}=noteView, s=q.toLowerCase();
  return S.notes.filter(n=>(!s||(n.title+' '+n.body+' '+noteItems(n).map(i=>i.text).join(' ')+' '+n.cat).toLowerCase().includes(s)) && (!cat||(cat==='fav'?n.fav:cat==='Lists'?n.cat==='Lists'||noteItems(n).length:n.cat===cat)))
    .sort((a,b)=>(b.pinned-a.pinned)||(sort==='title'?noteTitle(a).localeCompare(noteTitle(b)):sort==='created'?b.created-a.created:b.edited-a.edited));
}
function noteCard(n) {
  const list=filled(n), show=[...list.filter(i=>!i.done),...list.filter(i=>i.done)].slice(0,7), text=(n.title.trim()?n.body.trim():notePreview(n));
  return `<button class="ncard" data-a="go" data-v="#note/${n.id}">
    <span class="nthumb nc-${n.color||'white'}">${text?`<span class="ntext">${esc(text.slice(0,160))}</span>`:''}${show.map(i=>`<span class="nli ${i.done?'done':''}">${i.done?'☑':'☐'} ${esc(i.text)}</span>`).join('')}</span>
    <b>${n.pinned?`<span class="nmark" aria-label="Pinned">${icon('pin')}</span>`:''}${n.fav?`<span class="nmark" aria-label="Favorite">${icon('heart')}</span>`:''}${esc(noteTitle(n))}</b>
    <small>${noteDay(n.edited)}</small></button>`;
}
function noteListHTML() {
  const l=sortedNotes();
  return l.length?`<div class="ngrid">${l.map(noteCard).join('')}</div>`:empty('note',S.notes.length?'No notes match.':'No notes yet. Start a note, or a list for your shopping.');
}
function viewNotes() {
  const v=noteView, c=S.notes.length;
  return `<div class="ntop"><button class="round" data-a="back" aria-label="Back">${icon('back')}</button><h1>All notes</h1><small>${c} ${c===1?'note':'notes'}</small></div>
  <div class="nbtns"><button class="round" data-a="note-search" aria-label="Search notes" aria-expanded="${v.search}">${icon('search')}</button><button class="round" data-a="note-options" aria-label="Sort notes">${icon('more')}</button></div>
  <input type="search" id="nsearch" placeholder="Search notes" value="${esc(v.q)}" aria-label="Search notes" ${v.search?'':'hidden'}>
  <div class="ntabs">${[['','All'],['Lists','Lists'],['School','School'],['Personal','Personal'],['fav','Favorites'],['Ideas','Ideas'],['Faith','Faith'],['Other','Other']].map(([k,l])=>`<button class="${v.cat===k?'on':''}" aria-pressed="${v.cat===k}" data-a="note-cat" data-v="${k}">${l}</button>`).join('')}</div>
  <div id="notelist">${noteListHTML()}</div>
  <div class="nfabs"><button class="nlist" data-a="note-newlist">${icon('tasks')} New list</button><button class="nnew" data-a="note-new">${icon('pencil')} New note</button></div>`;
}
function wireNotes() {
  $('#nsearch').oninput=e=>{ noteView.q=e.target.value; $('#notelist').innerHTML=noteListHTML(); };
  const on=$('.ntabs .on'); if(on) on.parentElement.scrollLeft=Math.max(0,on.offsetLeft-80);
}
function noteOptions() {
  sheet('Sort notes',[['edited','Last edited'],['created','Date created'],['title','Title']].map(([k,l])=>`<button class="btn wide ${noteView.sort===k?'primary':''}" data-a="note-sort" data-v="${k}">${l}</button>`).join(''));
}

// ---------- one note ----------
const itemRow = i => `<li class="ci ${i.done?'done':''}" data-i="${i.id}">
  <button class="ccheck" role="checkbox" aria-checked="${i.done}" aria-label="Tick off ${esc(i.text||'item')}">${i.done?'✓':''}</button>
  <textarea rows="1" maxlength="300" enterkeyhint="next" placeholder="List item" aria-label="List item">${esc(i.text)}</textarea>
  <button class="cdel" aria-label="Remove item">${icon('x')}</button>${i.done?'':`<button class="chandle" aria-label="Move item: drag, or use arrow keys">${icon('menu')}</button>`}</li>`;
const countText = n => { const all=noteItems(n).filter(i=>i.text.trim()||i.done); return all.length?`${all.filter(i=>i.done).length} of ${all.length} checked`:''; };
function checklistHTML(n) {
  const items=noteItems(n); if (!items.length) return '';
  const open=items.filter(i=>!i.done), done=items.filter(i=>i.done);
  return `<ul class="clist open">${open.map(itemRow).join('')}</ul>
    <button class="cadd" data-c="add">${icon('plus')} Add item</button>
    ${done.length?`<button class="cgroup" data-c="fold" aria-expanded="${noteDoneOpen}">Checked (${done.length}) ${noteDoneOpen?'▾':'▸'}</button>
    <div ${noteDoneOpen?'':'hidden'}><ul class="clist">${done.map(itemRow).join('')}</ul><div class="cbulk"><button class="link" data-c="clear">Remove checked</button></div></div>`:''}`;
}
function viewNote(id) {
  const n=S.notes.find(x=>x.id===id); if(!n) return empty('note','Note not found.','<button class="btn primary" data-a="go" data-v="#notes">All notes</button>');
  const list=noteItems(n).length;
  return `<div class="ehead"><button class="round" data-a="back" aria-label="Back">${icon('back')}</button><span></span><button class="epill ${n.pinned?'on':''}" aria-pressed="${n.pinned}" data-a="note-pin" data-id="${n.id}">${n.pinned?'Pinned':'Pin'}</button><button class="epill" data-a="note-share" data-id="${n.id}">Share</button></div>
  <div class="paper nc-${n.color||'white'}">
    <input id="ntitle" maxlength="120" value="${esc(n.title)}" placeholder="Title" aria-label="Title">
    <p class="nmeta"><span id="ncount">${countText(n)}</span></p>
    <textarea id="nbody" rows="${list?1:10}" maxlength="20000" placeholder="Start writing…" aria-label="Note" ${list&&!n.body?'hidden':''}>${esc(n.body)}</textarea>
    <div id="nlist">${checklistHTML(n)}</div>
    <div class="nfoot"><small>Edited ${fmtWhen(n.edited)} · <span id="nsaved">Saved</span></small>
      <div><label>Category <select name="ncat">${NOTE_CATS.map(c=>`<option ${n.cat===c?'selected':''}>${c}</option>`).join('')}</select></label>
      <button class="link" data-a="note-fav" data-id="${n.id}" aria-pressed="${n.fav}">${n.fav?'★ Favorite':'☆ Favorite'}</button><button class="link" data-a="note-del" data-id="${n.id}">Delete</button></div></div>
  </div>
  <div class="ntools" role="toolbar" aria-label="Note tools">
    <button id="ntool-list">${icon('tasks')} Checklist</button><button id="ntool-text">Aa Text</button><button id="ntool-color"><i class="cdot nc-${n.color||'white'}"></i> Color</button><button id="ntool-uncheck">↺ Uncheck all</button>
  </div>`;
}
function colorSheet(id) {
  const n=S.notes.find(x=>x.id===id);
  sheet('Note color',`<div class="swatches">${NOTE_COLORS.map(([k,l])=>`<button class="${(n.color||'')===k?'on':''}" data-a="note-color" data-id="${id}" data-v="${k}" aria-pressed="${(n.color||'')===k}"><i class="nc-${k||'white'}"></i>${l}</button>`).join('')}</div>`);
}
function shareNote(id) {
  const n=S.notes.find(x=>x.id===id); if(!n) return;
  const text=[n.title.trim(),n.body.trim(),filled(n).map(i=>(i.done?'☑ ':'☐ ')+i.text).join('\n')].filter(Boolean).join('\n\n');
  if (!text) return toast('Write something first.');
  if (navigator.share) navigator.share({title:noteTitle(n),text}).catch(()=>{});
  else navigator.clipboard?.writeText(text).then(()=>toast('Copied. Paste it into a message.'),()=>toast('Could not copy.'))??toast('Sharing is not available in this browser.');
}
const fit = t => { if(!t) return; t.style.height='auto'; t.style.height=t.scrollHeight+'px'; };
function wireNote(id) {
  const n=S.notes.find(x=>x.id===id); if(!n) return;
  n.items||=[];
  const changed=()=>{ n.edited=Date.now(); saveNotesSoon(); $('#nsaved').textContent='Saving…'; $('#ncount').textContent=countText(n); };
  const box=$('#nlist'), find=el=>{ const i=el.closest('[data-i]')?.dataset.i; return n.items.find(x=>x.id===i); };
  const focusItem=(iid,pos)=>{ const t=$(`[data-i="${iid}"] textarea`,box); if(!t) return; t.focus(); const p=pos??t.value.length; t.setSelectionRange(p,p); };
  const draw=()=>{ box.innerHTML=checklistHTML(n); $$('textarea',box).forEach(fit); $('#ncount').textContent=countText(n); wireHandles(); };
  // put the open items in the order they now have on screen; ticked ones keep their place after them
  const reorder=ids=>{ n.items=[...ids.map(i=>n.items.find(x=>x.id===i)),...n.items.filter(x=>x.done)]; changed(); flushNotes(); };
  function wireHandles() {
    const ul=$('.clist.open',box); if(!ul) return;
    $$('.chandle',ul).forEach(h=>{ const li=h.closest('li');
      h.onpointerdown=e=>{ e.preventDefault(); li.classList.add('dragging'); h.setPointerCapture(e.pointerId);
        h.onpointermove=ev=>{ const before=$$('li',ul).filter(x=>x!==li).find(x=>{const r=x.getBoundingClientRect(); return ev.clientY<r.top+r.height/2;});
          if (before) { if(li.nextElementSibling!==before) ul.insertBefore(li,before); } else if(ul.lastElementChild!==li) ul.append(li);
          h.setPointerCapture(ev.pointerId); if(ev.clientY<90) scrollBy(0,-12); else if(ev.clientY>innerHeight-110) scrollBy(0,12); };
        h.onpointerup=h.onpointercancel=()=>{ h.onpointermove=h.onpointerup=h.onpointercancel=null; li.classList.remove('dragging'); reorder($$('li',ul).map(x=>x.dataset.i)); }; };
      h.onkeydown=e=>{ if(!['ArrowUp','ArrowDown'].includes(e.key)) return; e.preventDefault();
        const ids=$$('li',ul).map(x=>x.dataset.i), i=ids.indexOf(li.dataset.i), j=i+(e.key==='ArrowUp'?-1:1); if(j<0||j>=ids.length) return;
        [ids[i],ids[j]]=[ids[j],ids[i]]; reorder(ids); draw(); $(`[data-i="${li.dataset.i}"] .chandle`,box)?.focus(); }; });
  }
  const addAfter=prev=>{ let it=n.items.find(x=>!x.done&&!x.text.trim()&&!prev);   // "Add item" reuses an empty line
    if(!it) { it=newItem(); const at=prev?n.items.indexOf(prev)+1:n.items.length; n.items.splice(at,0,it); changed(); draw(); }
    focusItem(it.id); };
  const grow=()=>{ const b=$('#nbody'); if(b.hidden) return; b.style.height='auto'; b.style.height=Math.max(b.scrollHeight,n.items.length?44:260)+'px'; };
  $('#ntitle').oninput=e=>{ n.title=e.target.value; changed(); };
  $('#nbody').oninput=e=>{ n.body=e.target.value; grow(); changed(); };
  $('[name=ncat]').onchange=e=>{ n.cat=e.target.value; changed(); flushNotes(); };
  $('#ntool-list').onclick=()=>addAfter();
  $('#ntool-text').onclick=()=>{ const b=$('#nbody'); b.hidden=false; grow(); b.focus(); };
  $('#ntool-color').onclick=()=>colorSheet(id);
  $('#ntool-uncheck').onclick=()=>{ if(!n.items.some(x=>x.done)) return toast('Nothing is checked.'); n.items.forEach(x=>x.done=false); changed(); flushNotes(); draw(); };
  box.oninput=e=>{ const it=find(e.target); if(!it) return;
    // Enter (or pasting a list) makes one item per line
    if (e.target.value.includes('\n')) {
      const [first,...more]=e.target.value.split('\n'); it.text=first;
      const made=more.map(s=>newItem(s.replace(/^\s*[-*•]\s*/,'').slice(0,300)));
      n.items.splice(n.items.indexOf(it)+1,0,...made.slice(0,Math.max(0,500-n.items.length)));
      changed(); draw(); if(made.length) focusItem(made[made.length-1].id); return;
    }
    it.text=e.target.value; fit(e.target); changed(); };
  box.onkeydown=e=>{ const it=find(e.target); if(!it||e.target.tagName!=='TEXTAREA') return;
    if (e.key==='Backspace' && !e.target.value) { e.preventDefault(); const rows=$$('[data-i]',box), i=rows.findIndex(r=>r.dataset.i===it.id), prev=rows[i-1]?.dataset.i;
      n.items.splice(n.items.indexOf(it),1); changed(); draw(); if(prev) focusItem(prev); } };
  box.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const it=find(b);
    if (b.classList.contains('ccheck')) { it.done=!it.done; navigator.vibrate?.(15); }
    else if (b.classList.contains('cdel')) n.items.splice(n.items.indexOf(it),1);
    else if (b.dataset.c==='add') return addAfter();
    else if (b.dataset.c==='fold') { noteDoneOpen=!noteDoneOpen; return draw(); }
    else if (b.dataset.c==='clear') { const was=n.items; n.items=n.items.filter(x=>!x.done); changed(); draw(); flushNotes();
      return undoToast('Checked items removed.',()=>{ const x=S.notes.find(z=>z.id===id); if(!x) return; x.items=[...x.items,...was.filter(o=>o.done&&!x.items.some(y=>y.id===o.id))]; x.edited=Date.now(); commit('Restored'); }); }
    else return;
    changed(); flushNotes(); draw(); };
  grow(); $$('textarea',box).forEach(fit); wireHandles();
}
// A note that was never written in is removed when you leave it, and so are blank list lines.
function dropEmptyNotes(keep) {
  let blank=false;
  S.notes.forEach(n=>{ if(n.id===keep||!n.items) return; const l=n.items.filter(i=>i.text.trim()); if(l.length!==n.items.length){ n.items=l; blank=true; } });
  const before=S.notes.length; S.notes=S.notes.filter(n=>n.id===keep||n.title.trim()||n.body.trim()||filled(n).length);
  if(blank||S.notes.length!==before) save();
}
function notesWidget(L) {
  const l=[...S.notes].sort((a,b)=>(b.pinned-a.pinned)||b.edited-a.edited).slice(0,L?3:1);
  return wcard('Quick notes',(l.length?l.map(n=>{ const c=filled(n); return `<button class="wrow" data-a="go" data-v="#note/${n.id}"><span class="clip">${esc(noteTitle(n))}</span>${c.length?`<small class="muted">${c.filter(i=>i.done).length} of ${c.length} done</small>`:''}</button>`; }).join(''):'<p class="muted">No notes yet.</p>')+`<div class="row"><button class="btn small" data-a="note-new">${icon('plus')} Note</button><button class="btn small" data-a="note-newlist">${icon('plus')} Checklist</button></div>`,'','#notes');
}
const openNew = list => { const n=newNote('',list); go('#note/'+n.id); setTimeout(()=>$(list?'.clist textarea':'#nbody')?.focus(),80); };
const NOTE_ACTIONS={
  'note-new':()=>openNew(false), 'note-newlist':()=>openNew(true),
  'note-search':()=>{ noteView.search=!noteView.search; if(!noteView.search) noteView.q=''; render(); if(noteView.search) $('#nsearch').focus(); },
  'note-options':noteOptions, 'note-sort':(id,v)=>closeSheet(()=>{ noteView.sort=v; render(); }), 'note-share':shareNote,
  'note-color':(id,v)=>closeSheet(()=>{ const n=S.notes.find(x=>x.id===id); n.color=v; n.edited=Date.now(); save(); render(); }),
  'note-cat':(id,v)=>{ noteView.cat=v; render(); },
  'note-pin':id=>{ const n=S.notes.find(x=>x.id===id); n.pinned=!n.pinned; flushNotes(); save(); render(); toast(n.pinned?'Pinned':'Unpinned'); },
  'note-fav':id=>{ const n=S.notes.find(x=>x.id===id); n.fav=!n.fav; flushNotes(); save(); render(); },
  'note-del':id=>removeItem('notes',id,()=>{ if(location.hash.startsWith('#note/')) go('#notes'); })
};
