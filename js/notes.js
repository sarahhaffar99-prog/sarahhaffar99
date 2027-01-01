// Notes and checklists: grid of notes, a paper-like editor, search, categories, pins, favorites and autosave.
const NOTE_CATS=['Ideas','School','Personal','Lists','Faith','Other'];
let noteView={q:'',cat:'',sort:'edited',search:false}, noteTimer=null, noteDoneOpen=true;
const NOTE_COLORS=[['','White'],['pink','Pink'],['lav','Lavender'],['cream','Cream'],['blue','Blue']];
const noteDay = ms => { const k=dkey(new Date(ms)); return k===dkey()?'Today':k===dkey(addDays(new Date(),-1))?'Yesterday':shortDate(ms); };
const noteItems = n => n.items||[];
const hasPic = n => /<img /.test(n.html||'');
const IMG_DATA=/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/, IMG_ID=/^[\w-]{1,60}$/, IMG_LIMIT=6e6;
// Rich text is rebuilt from an allow-list, so nothing pasted or restored can carry scripts or styles.
const TAGS={DIV:'div',P:'div',BR:'br',B:'b',STRONG:'b',I:'i',EM:'i',U:'u',H1:'h2',H2:'h2',H3:'h3',UL:'ul',OL:'ol',LI:'li',IMG:'img'};
function cleanHTML(html) {
  const src=new DOMParser().parseFromString(String(html||'').replace(/ src="data:[^"]*"/g,'').slice(0,200000),'text/html').body, out=document.createElement('div');
  const walk=(from,to)=>from.childNodes.forEach(c=>{
    if (c.nodeType===3) return to.append(c.textContent);
    if (c.nodeType!==1 || /^(SCRIPT|STYLE|TEMPLATE|IFRAME|OBJECT|SVG|MATH)$/i.test(c.tagName)) return;
    const tag=TAGS[c.tagName]; if(!tag) return walk(c,to);
    if (tag==='img') { const id=c.getAttribute('data-img'); if(!id||!IMG_ID.test(id)) return; const el=document.createElement('img');
      el.setAttribute('data-img',id); el.setAttribute('data-w',Math.max(20,Math.min(100,+c.getAttribute('data-w')||100))); el.setAttribute('alt','Picture in note'); return to.append(el); }
    const el=document.createElement(tag); walk(c,el); to.append(el); });
  walk(src,out); return out.innerHTML;
}
const cleanImages = o => Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).filter(([k,v])=>IMG_ID.test(k)&&typeof v==='string'&&IMG_DATA.test(v)));
const textToHTML = t => t?t.split('\n').map(l=>`<div>${esc(l)||'<br>'}</div>`).join(''):'';
const plainText = el => { let out=''; const walk=n=>n.childNodes.forEach(c=>{ if(c.nodeType===3) out+=c.textContent; else if(c.tagName==='BR') { if(c.nextSibling) out+='\n'; } else { const block=/^(DIV|H2|H3|LI|UL|OL)$/.test(c.tagName); if(block&&out&&!out.endsWith('\n')) out+='\n'; walk(c); if(block&&!out.endsWith('\n')) out+='\n'; } }); walk(el); return out.replace(/\n+$/,''); };
const filled = n => noteItems(n).filter(i=>i.text.trim());
const noteTitle = n => n.title.trim() || n.body.trim().split('\n')[0].slice(0,50) || (filled(n)[0]?'Checklist':hasPic(n)?'Picture note':'Untitled note');
const notePreview = n => { const lines=n.body.trim().split('\n'); const rest=(n.title.trim()?lines:lines.slice(1)).join('\n').trim(); return rest.length>110?rest.slice(0,110)+'…':rest; };
const shortDate = ms => new Date(ms).toLocaleDateString(undefined,{month:'short',day:'numeric',...(new Date(ms).getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})});
const newItem = (text='') => ({id:uid(),text,done:false});
function newNote(body='',list=false) { const n={id:uid(),title:'',body,items:list?[newItem()]:[],cat:noteView.cat&&NOTE_CATS.includes(noteView.cat)?noteView.cat:(list?'Lists':'Ideas'),pinned:false,fav:false,created:Date.now(),edited:Date.now()}; S.notes.unshift(n); save(); return n; }
function saveNotesSoon() { clearTimeout(noteTimer); noteTimer=setTimeout(flushNotes,400); }
function flushNotes() { if(!noteTimer) return; clearTimeout(noteTimer); noteTimer=null; save(); const s=$('#nsaved'); if(s) s.textContent='Saved'; }
addEventListener('pagehide',flushNotes); document.addEventListener('visibilitychange',()=>{ if(document.hidden) flushNotes(); });

// ---------- keeping the open note safe ----------
const editingNote = () => location.hash.startsWith('#note/');
const noteContent = n => JSON.stringify([n.title,n.body,n.html||'',n.color||'',(n.items||[]).map(i=>[i.id,i.text,i.done]),Object.keys(n.images||{}).sort()]);
// Replaces the app data (sync, or another open window) without cutting the editor off from its note.
// Returns true when the open note really changed and has to be drawn again.
function swapState(next) {
  const id=editingNote()&&location.hash.split('/')[1], old=id&&S.notes.find(n=>n.id===id);
  S=next;
  const i=old?S.notes.findIndex(n=>n.id===id):-1;
  if (i<0) return !!old;
  const changed=noteContent(old)!==noteContent(S.notes[i]);
  Object.assign(old,S.notes[i]); S.notes[i]=old;
  return changed;
}

// The open editor is left alone when something else redraws the app (a reminder, calendar, sync), so
// a photo being chosen or words being typed cannot be thrown away. It is rebuilt only if the note differs.
let drawn=null, liveEditor=null;
const noteSig = n => JSON.stringify([noteContent(n),n.pinned,n.fav,n.cat]);
const keepEditor = id => !!$('#nbody') && drawn?.n.id===id && drawn.n===S.notes.find(n=>n.id===id) && drawn.sig===noteSig(drawn.n);

// ---------- all notes ----------
function sortedNotes() {
  const {q,cat,sort}=noteView, s=q.toLowerCase();
  return S.notes.filter(n=>(!s||(n.title+' '+n.body+' '+noteItems(n).map(i=>i.text).join(' ')+' '+n.cat).toLowerCase().includes(s)) && (!cat||(cat==='fav'?n.fav:cat==='Lists'?n.cat==='Lists'||noteItems(n).length:n.cat===cat)))
    .sort((a,b)=>(b.pinned-a.pinned)||(sort==='title'?noteTitle(a).localeCompare(noteTitle(b)):sort==='created'?b.created-a.created:b.edited-a.edited));
}
function noteCard(n) {
  const list=filled(n), show=[...list.filter(i=>!i.done),...list.filter(i=>i.done)].slice(0,7), text=(n.title.trim()?n.body.trim():notePreview(n));
  const pic=n.images?.[(n.html||'').match(/data-img="([\w-]+)"/)?.[1]];
  return `<div class="nwrap"><button class="ncard" data-a="go" data-v="#note/${n.id}">
    <span class="nthumb nc-${n.color||'white'}">${pic?`<img src="${esc(pic)}" alt="">`:''}${text?`<span class="ntext">${esc(text.slice(0,160))}</span>`:''}${show.map(i=>`<span class="nli ${i.done?'done':''}">${i.done?'☑':'☐'} ${esc(i.text)}</span>`).join('')}</span>
    <b>${n.pinned?`<span class="nmark" aria-label="Pinned">${icon('pin')}</span>`:''}${n.fav?`<span class="nmark" aria-label="Favorite">${icon('heart')}</span>`:''}${esc(noteTitle(n))}</b>
    <small>${noteDay(n.edited)}</small></button><button class="ndel" data-a="note-del" data-id="${n.id}" aria-label="Delete note ${esc(noteTitle(n))}">${icon('trash')}</button></div>`;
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
  return `<div class="ehead"><button class="round" data-a="back" aria-label="Back">${icon('back')}</button><span></span><button class="epill ${n.pinned?'on':''}" aria-pressed="${n.pinned}" data-a="note-pin" data-id="${n.id}">${n.pinned?'Pinned':'Pin'}</button><button class="epill" data-a="note-share" data-id="${n.id}">Share</button><button class="epill" data-a="note-del" data-id="${n.id}" aria-label="Delete this note">${icon('trash')}</button></div>
  <div class="paper nc-${n.color||'white'}">
    <input id="ntitle" maxlength="120" value="${esc(n.title)}" placeholder="Title" aria-label="Title">
    <p class="nmeta"><span id="ncount">${countText(n)}</span></p>
    <div id="nbody" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Note" data-ph="Start writing…" class="${list?'short':''}" ${list&&!n.body&&!hasPic(n)?'hidden':''}></div>
    <div id="nlist">${checklistHTML(n)}</div>
    <div class="nfoot"><small>Edited ${fmtWhen(n.edited)} · <span id="nsaved">Saved</span></small>
      <div><label>Category <select name="ncat">${NOTE_CATS.map(c=>`<option ${n.cat===c?'selected':''}>${c}</option>`).join('')}</select></label>
      <button class="link" data-a="note-fav" data-id="${n.id}" aria-pressed="${n.fav}">${n.fav?'★ Favorite':'☆ Favorite'}</button><button class="link" data-a="note-del" data-id="${n.id}">Delete</button></div></div>
  </div>
  <div class="nbar" id="fmtbar" role="toolbar" aria-label="Text style" hidden>
    <button data-f="h2">Title</button><button data-f="h3">Heading</button><button data-f="div">Body</button><button data-f="bold" aria-label="Bold"><b>B</b></button><button data-f="italic" aria-label="Italic"><i>I</i></button><button data-f="underline" aria-label="Underline"><u>U</u></button><button data-f="insertUnorderedList" aria-label="Bulleted list">• List</button></div>
  <div class="nbar" id="picbar" role="toolbar" aria-label="Add a picture" hidden><button id="pic-paste">Paste copied picture</button><label>Choose photo<input type="file" id="pic-file" accept="image/*" multiple hidden></label></div>
  <div class="nbar" id="imgbar" role="toolbar" aria-label="Picture" hidden><button data-m="small">− Smaller</button><button data-m="big">+ Bigger</button><button data-m="up">↑ Up</button><button data-m="down">↓ Down</button><button data-m="del">Remove</button><button data-m="beside">⇆ Side by side</button><label>＋ Add photo beside<input type="file" id="pic-beside" accept="image/*" hidden></label></div>
  <div class="ntools" role="toolbar" aria-label="Note tools">
    <button id="ntool-list">${icon('tasks')}<span>Checklist</span></button><button id="ntool-text" aria-expanded="false"><b>Aa</b><span>Text</span></button><button id="ntool-pic" aria-expanded="false">${icon('camera')}<span>Picture</span></button><button id="ntool-color"><i class="cdot nc-${n.color||'white'}"></i><span>Color</span></button><button id="ntool-uncheck"><b>↺</b><span>Uncheck all</span></button>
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
  const changed=()=>{ n.edited=Date.now(); drawn={n,sig:noteSig(n)}; saveNotesSoon(); $('#nsaved').textContent='Saving…'; $('#ncount').textContent=countText(n); };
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
  const ed=$('#nbody'); wireRich(n,ed,changed);
  $('#ntitle').oninput=e=>{ n.title=e.target.value; changed(); };
  $('[name=ncat]').onchange=e=>{ n.cat=e.target.value; changed(); flushNotes(); };
  $('#ntool-list').onclick=()=>addAfter();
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
  $$('textarea',box).forEach(fit); wireHandles(); drawn={n,sig:noteSig(n)};
}
// ---------- rich text and pictures ----------
function wireRich(n,ed,changed) {
  const fmt=$('#fmtbar'), picbar=$('#picbar'), imgbar=$('#imgbar'); let range=null, picked=null, frame=null;
  ed.innerHTML=cleanHTML(n.html??textToHTML(n.body));
  const dress=()=>$$('img',ed).forEach(i=>{ i.src=n.images?.[i.dataset.img]||''; i.style.width=i.dataset.w+'%'; i.style.flexGrow=i.dataset.w; i.draggable=false; });
  dress(); document.execCommand('styleWithCSS',false,false); document.execCommand('defaultParagraphSeparator',false,'div');
  const store=()=>{ const html=cleanHTML(ed.innerHTML); n.html=html; n.body=plainText(ed).slice(0,20000); changed(); };
  const keep=()=>{ const s=getSelection(); if(s.rangeCount&&ed.contains(s.anchorNode)) range=s.getRangeAt(0).cloneRange(); };
  const back=()=>{ ed.hidden=false; ed.focus({preventScroll:true}); const s=getSelection(); if(range&&ed.contains(range.startContainer)) { s.removeAllRanges(); s.addRange(range); } else { s.selectAllChildren(ed); s.collapseToEnd(); } };
  const bars=which=>{ for(const [b,btn] of [[fmt,'#ntool-text'],[picbar,'#ntool-pic']]) { b.hidden=b!==which; $(btn).setAttribute('aria-expanded',b===which); $(btn).classList.toggle('on',b===which); } };
  ed.oninput=()=>{ unpick(); store(); keep(); };
  ed.onkeyup=ed.onpointerup=ed.onblur=keep;
  $('#ntool-text').onclick=()=>{ const open=fmt.hidden; unpick(); bars(open?fmt:null); if(open) back(); };
  $('#ntool-pic').onclick=()=>{ const open=picbar.hidden; unpick(); bars(open?picbar:null); };
  fmt.onpointerdown=e=>e.preventDefault();   // keeps the selected words selected
  fmt.onclick=e=>{ const b=e.target.closest('[data-f]'); if(!b) return; back(); const k=b.dataset.f;
    ['h2','h3','div'].includes(k)?document.execCommand('formatBlock',false,k):document.execCommand(k); store(); keep(); };

  // every line and every picture is its own block, so pictures can move between lines
  const tidy=()=>{ let line=null; [...ed.childNodes].forEach(c=>{ const block=c.nodeType===1&&/^(DIV|H2|H3|UL|OL)$/.test(c.tagName);
      if(block) { line=null; return; } if(c.tagName==='IMG') { const d=document.createElement('div'); c.before(d); d.append(c); line=null; return; }
      if(!line) { line=document.createElement('div'); c.before(line); } line.append(c); });
    $$('img',ed).forEach(i=>{ let top=i; while(top.parentNode!==ed) top=top.parentNode; const row=top===i.parentNode&&[...top.childNodes].every(c=>c.tagName==='IMG');   // pictures side by side stay together
      if(!row&&(top.childNodes.length>1||top!==i.parentNode)) { const d=document.createElement('div'); top.after(d); d.append(i); if(!top.textContent.trim()&&!top.querySelector('img')) top.remove(); } }); };
  const total=()=>S.notes.reduce((a,x)=>a+Object.values(x.images||{}).reduce((b,v)=>b+v.length,0),0);
  async function addPicture(file,beside) {
    if (!ed.isConnected) return liveEditor?.id===n.id?liveEditor.add(file):undefined;   // the editor was redrawn meanwhile
    try {
      const bmp=await createImageBitmap(file), k=Math.min(1,1000/Math.max(bmp.width,bmp.height)), c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(bmp.width*k)); c.height=Math.max(1,Math.round(bmp.height*k));
      const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(bmp,0,0,c.width,c.height);
      const data=c.toDataURL('image/jpeg',.78);
      if (total()+data.length>IMG_LIMIT) return toast('Your notes are full of pictures. Remove one to add another.');
      const id=uid(); (n.images||={})[id]=data;
      ed.hidden=false; tidy();
      const d=document.createElement('div'); d.innerHTML=`<img data-img="${id}" data-w="100" alt="Picture in note">`;
      if(beside?.isConnected) {
        if(beside.parentNode.querySelectorAll('img').length<3) { beside.after(d.firstChild); dress(); store(); flushNotes(); unpick(); return; }
        toast('Three pictures fit in a row, so this one went underneath.'); beside.parentNode.after(d); dress(); store(); flushNotes(); unpick(); return;
      }
      // goes after the line the cursor was on
      let at=range&&ed.contains(range.startContainer)&&range.startContainer!==ed?range.startContainer:null; while(at&&at.parentNode!==ed) at=at.parentNode;
      at?at.after(d):ed.append(d);
      if(!d.nextSibling) { const next=document.createElement('div'); next.innerHTML='<br>'; d.after(next); }
      range=document.createRange(); range.setStart(d.nextSibling,0); range.collapse(true);
      if(document.activeElement===ed) { getSelection().removeAllRanges(); getSelection().addRange(range); }   // carry on typing under the picture
      dress(); store(); flushNotes(); bars(null);
    } catch { toast('That picture could not be added.'); }
  }
  liveEditor={id:n.id,add:addPicture};
  const pictures=list=>[...list||[]].filter(x=>x.type.startsWith('image/'));
  ed.onpaste=e=>{ e.preventDefault(); const pics=pictures(e.clipboardData.files);
    if (pics.length) { keep(); pics.reduce((p,f)=>p.then(()=>addPicture(f)),Promise.resolve()); }
    else document.execCommand('insertText',false,e.clipboardData.getData('text/plain')); };
  ed.ondrop=e=>e.preventDefault();
  $('#pic-file').onchange=async e=>{ for(const file of pictures(e.target.files)) await addPicture(file); e.target.value=''; };
  $('#pic-paste').onclick=async()=>{ try { let found=false;
      for (const item of await navigator.clipboard.read()) { const type=item.types.find(t=>t.startsWith('image/')); if(type) { found=true; await addPicture(await item.getType(type)); } }
      if(!found) toast('Copy a picture first, then tap this again.');
    } catch { toast('Your browser would not share the clipboard. Press and hold in the note and choose Paste.'); } };

  // ---------- picture selected: resize from the corner, drag up or down ----------
  function unpick() { frame?.remove(); frame=picked=null; imgbar.hidden=true; }
  const place=()=>{ if(!picked) return; const p=ed.parentElement.getBoundingClientRect(), r=picked.getBoundingClientRect();
    Object.assign(frame.style,{left:r.left-p.left-1+'px',top:r.top-p.top-1+'px',width:r.width+'px',height:r.height+'px'}); };
  const size=w=>{ w=Math.round(Math.max(20,Math.min(100,w))); picked.dataset.w=w; picked.style.width=w+'%'; picked.style.flexGrow=w; place(); };
  function move(before) { const block=picked.parentNode; if(before===block||before===block.nextSibling) return; ed.insertBefore(block,before); place(); }
  function pick(img) {
    unpick(); tidy(); bars(null); picked=img; ed.blur(); imgbar.hidden=false;
    frame=document.createElement('div'); frame.className='iframe'; frame.innerHTML='<button class="irsz" aria-label="Drag to resize">⤡</button>'; ed.parentElement.append(frame); place();
    frame.onpointerdown=e=>{ e.preventDefault(); frame.setPointerCapture(e.pointerId); const resize=!!e.target.closest('.irsz'), x=e.clientX, w=+picked.dataset.w, full=ed.clientWidth; let moved=false;
      frame.onpointermove=ev=>{ moved=true; if(resize) return size(w+(ev.clientX-x)/full*100);
        const block=picked.parentNode, before=[...ed.children].filter(c=>c!==block).find(c=>{const r=c.getBoundingClientRect(); return ev.clientY<r.top+r.height/2;});
        move(before||null); if(ev.clientY<80) scrollBy(0,-10); else if(ev.clientY>innerHeight-180) scrollBy(0,10); };
      frame.onpointerup=frame.onpointercancel=()=>{ frame.onpointermove=frame.onpointerup=frame.onpointercancel=null; if(moved) { store(); flushNotes(); place(); } }; };
  }
  const isRow=el=>!!el&&el.querySelector('img')&&[...el.childNodes].every(c=>c.tagName==='IMG');
  const blank=el=>el&&!el.textContent.trim()&&!el.querySelector('img');
  // joins the picture to the one above (or below); tapping again splits them
  function sideBySide() {
    const block=picked.parentNode, img=picked;
    if(block.querySelectorAll('img').length>1) { const d=document.createElement('div'); block.after(d); d.append(img); }
    else { const near=step=>{ let x=block[step]; while(blank(x)) x=x[step]; return isRow(x)&&x.querySelectorAll('img').length<3?x:null; };
      const up=near('previousElementSibling'), down=!up&&near('nextElementSibling');
      if(up) up.append(img); else if(down) down.prepend(img); else return toast('Tap “Add photo beside” to pick a second picture.');
      $$('img',img.parentNode).forEach(i=>{ i.dataset.w=100; i.style.width='100%'; i.style.flexGrow=100; });
      block.remove(); }
    store(); flushNotes(); pick(img);
  }
  $('#pic-beside').onchange=async e=>{ const target=picked, file=pictures(e.target.files)[0]; if(file) await addPicture(file,target); e.target.value=''; };
  ed.onclick=e=>{ if(e.target.tagName==='IMG') pick(e.target); else unpick(); };
  imgbar.onclick=e=>{ const b=e.target.closest('[data-m]'); if(!b||!picked) return; const m=b.dataset.m, block=picked.parentNode;
    if(m==='small') size(+picked.dataset.w-15); else if(m==='big') size(+picked.dataset.w+15);
    else if(m==='up') { if(block.previousElementSibling) move(block.previousElementSibling); }
    else if(m==='down') { if(block.nextElementSibling) move(block.nextElementSibling.nextSibling); }
    else if(m==='beside') return sideBySide();
    else { picked.remove(); if(blank(block)) block.remove(); unpick(); }
    store(); flushNotes(); if(picked) picked.scrollIntoView({block:'nearest'}), place(); };
}
// A note that was never written in is removed when you leave it, and so are blank list lines.
function dropEmptyNotes(keep) {
  let blank=false;
  S.notes.forEach(n=>{ if(n.id===keep) return;
    for(const k in n.images||{}) if(!(n.html||'').includes(`data-img="${k}"`)) { delete n.images[k]; blank=true; }
    if(!n.items) return; const l=n.items.filter(i=>i.text.trim()); if(l.length!==n.items.length){ n.items=l; blank=true; } });
  const before=S.notes.length; S.notes=S.notes.filter(n=>n.id===keep||n.title.trim()||n.body.trim()||filled(n).length||hasPic(n));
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
