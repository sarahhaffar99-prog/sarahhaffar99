// Quick Notes: its own page, with search, categories, pins, favorites and autosave.
const NOTE_CATS=['Ideas','School','Personal','Lists','Faith','Other'];
let noteView={q:'',cat:'',sort:'edited'}, noteTimer=null;
const noteTitle = n => n.title.trim() || n.body.trim().split('\n')[0].slice(0,50) || 'Untitled note';
const notePreview = n => { const lines=n.body.trim().split('\n'); const rest=(n.title.trim()?lines:lines.slice(1)).join(' ').trim(); return rest.length>90?rest.slice(0,90)+'…':rest; };
const shortDate = ms => new Date(ms).toLocaleDateString(undefined,{month:'short',day:'numeric',...(new Date(ms).getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})});
function newNote(body='') { const n={id:uid(),title:'',body,cat:noteView.cat&&NOTE_CATS.includes(noteView.cat)?noteView.cat:'Ideas',pinned:false,fav:false,created:Date.now(),edited:Date.now()}; S.notes.unshift(n); save(); return n; }
function saveNotesSoon() { clearTimeout(noteTimer); noteTimer=setTimeout(flushNotes,400); }
function flushNotes() { if(!noteTimer) return; clearTimeout(noteTimer); noteTimer=null; save(); const s=$('#nsaved'); if(s) s.textContent='Saved'; }
addEventListener('pagehide',flushNotes); document.addEventListener('visibilitychange',()=>{ if(document.hidden) flushNotes(); });
function sortedNotes() {
  const {q,cat,sort}=noteView, s=q.toLowerCase();
  return S.notes.filter(n=>(!s||(n.title+' '+n.body+' '+n.cat).toLowerCase().includes(s)) && (!cat||(cat==='fav'?n.fav:n.cat===cat)))
    .sort((a,b)=>(b.pinned-a.pinned)||(sort==='title'?noteTitle(a).localeCompare(noteTitle(b)):sort==='created'?b.created-a.created:b.edited-a.edited));
}
const noteCard = n => `<div class="card notecard"><button class="nbody" data-a="go" data-v="#note/${n.id}"><b>${n.pinned?'<span class="pinmark">Pinned</span> ':''}${esc(noteTitle(n))}</b>${notePreview(n)?`<p>${esc(notePreview(n))}</p>`:''}<small>${esc(n.cat)} · Created ${shortDate(n.created)} · Edited ${shortDate(n.edited)}</small></button>
  <div class="row nacts"><button class="chip ${n.pinned?'on':''}" aria-pressed="${n.pinned}" data-a="note-pin" data-id="${n.id}">${n.pinned?'Unpin':'Pin'}</button><button class="icon-btn fav ${n.fav?'on':''}" aria-pressed="${n.fav}" aria-label="Favorite ${esc(noteTitle(n))}" data-a="note-fav" data-id="${n.id}">${icon('heart')}</button><button class="icon-btn" aria-label="Delete ${esc(noteTitle(n))}" data-a="note-del" data-id="${n.id}">${icon('x')}</button></div></div>`;
const noteListHTML = () => { const l=sortedNotes(); return l.length?l.map(noteCard).join(''):empty('note',S.notes.length?'No notes match.':'No notes yet.'); };
function viewNotes() {
  return `<button class="btn primary wide" data-a="note-new">${icon('plus')} New note</button>
  <input type="search" id="nsearch" placeholder="Search notes" value="${esc(noteView.q)}" aria-label="Search notes">
  <div class="tabs">${[['','All'],['fav','Favorites'],...NOTE_CATS.map(c=>[c,c])].map(([k,l])=>`<button class="chip ${noteView.cat===k?'on':''}" aria-pressed="${noteView.cat===k}" data-a="note-cat" data-v="${k}">${l}</button>`).join('')}</div>
  ${f.sel('nsort','Sort by',noteView.sort,[['edited','Last edited'],['created','Date created'],['title','Title']])}<div id="notelist">${noteListHTML()}</div>`;
}
function wireNotes() {
  $('#nsearch').oninput=e=>{ noteView.q=e.target.value; $('#notelist').innerHTML=noteListHTML(); };
  $('[name=nsort]').onchange=e=>{ noteView.sort=e.target.value; $('#notelist').innerHTML=noteListHTML(); };
}
function viewNote(id) {
  const n=S.notes.find(x=>x.id===id); if(!n) return empty('note','Note not found.','<button class="btn primary" data-a="go" data-v="#notes">All notes</button>');
  return `<div class="card editor"><label>Title<input id="ntitle" maxlength="120" value="${esc(n.title)}" placeholder="Title"></label>
    <label>Note<textarea id="nbody" rows="12" maxlength="20000" placeholder="Write here. It saves by itself.">${esc(n.body)}</textarea></label>
    ${f.sel('ncat','Category',n.cat,NOTE_CATS)}<p class="muted">Created ${fmtWhen(n.created)}<br>Last edited <span id="nedit">${fmtWhen(n.edited)}</span> · <span id="nsaved">Saved</span></p></div>
  <div class="grid2"><button class="btn" data-a="note-pin" data-id="${n.id}">${n.pinned?'Unpin':'Pin'}</button><button class="btn" data-a="note-fav" data-id="${n.id}">${n.fav?'Unfavorite':'Favorite'}</button></div>
  <button class="btn danger wide" data-a="note-del" data-id="${n.id}">Delete note</button>`;
}
function wireNote(id) {
  const n=S.notes.find(x=>x.id===id); if(!n) return;
  const changed=()=>{ n.edited=Date.now(); saveNotesSoon(); flushNotes(); };
  $('#ntitle').oninput=e=>{ n.title=e.target.value; changed(); };
  $('#nbody').oninput=e=>{ n.body=e.target.value; changed(); };
  $('[name=ncat]').onchange=e=>{ n.cat=e.target.value; changed(); flushNotes(); };
}
// A note that was never written in is removed when you leave it.
function dropEmptyNotes(keep) { const before=S.notes.length; S.notes=S.notes.filter(n=>n.id===keep||n.title.trim()||n.body.trim()); if(S.notes.length!==before) save(); }
function notesWidget(L) {
  const l=[...S.notes].sort((a,b)=>(b.pinned-a.pinned)||b.edited-a.edited).slice(0,L?3:1);
  return wcard('Quick notes',(l.length?l.map(n=>`<button class="wrow" data-a="go" data-v="#note/${n.id}"><span class="clip">${esc(noteTitle(n))}</span></button>`).join(''):'<p class="muted">No notes yet.</p>')+`<button class="btn small" data-a="note-new">${icon('plus')} New note</button>`,'','#notes');
}
const NOTE_ACTIONS={
  'note-new':()=>{ const n=newNote(); go('#note/'+n.id); setTimeout(()=>$('#nbody')?.focus(),80); },
  'note-cat':(id,v)=>{ noteView.cat=v; render(); },
  'note-pin':id=>{ const n=S.notes.find(x=>x.id===id); n.pinned=!n.pinned; flushNotes(); commit(n.pinned?'Pinned':'Unpinned'); },
  'note-fav':id=>{ const n=S.notes.find(x=>x.id===id); n.fav=!n.fav; flushNotes(); commit(); },
  'note-del':id=>confirmSheet('Delete note?','This cannot be undone.','Delete',()=>{ S.notes=S.notes.filter(x=>x.id!==id); commit('Note deleted'); if(location.hash.startsWith('#note/')) go('#notes'); })
};
