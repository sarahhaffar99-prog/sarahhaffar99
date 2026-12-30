// Delete with Undo, swipe on tasks, the "Day complete" moment and the weekly recap picture.

// ---------- Undo ----------
let undoT;
function undoToast(message, undo) {
  clearTimeout(undoT);
  undoT=setTimeout(()=>{   // after any other message, so this one stays on screen
    const t=$('#toast'); clearTimeout(toastT);
    t.textContent=message+' '; const b=document.createElement('button'); b.type='button'; b.textContent='Undo'; t.append(b);
    t.classList.add('show','undo');
    const hide=()=>t.classList.remove('show','undo');
    b.onclick=()=>{ clearTimeout(toastT); hide(); undo(); };
    toastT=setTimeout(hide,7000);
  },90);
}
// Takes something out of a list and returns a function that puts it back where it was.
function takeOut(list, id) {
  const i=S[list].findIndex(x=>x.id===id); if (i<0) return null;
  const [item]=S[list].splice(i,1);
  return () => { if (!S[list].some(x=>x.id===id)) S[list].splice(Math.min(i,S[list].length),0,item); };
}
const KINDS={tasks:'Task',reminders:'Reminder',notes:'Note',habits:'Habit',goals:'Goal'};
function removeItem(list, id, after) {
  closeSheet(()=>{
    const extra=[];
    if (list==='reminders') { const r=byId(S.reminders,id); if (r?.auto) {
      const [kind,ref]=r.auto.split(':'), key=kind==='task'?'remind':'reminder', from=kind==='task'?'tasks':'habits', was=byId(S[from],ref)?.[key];
      detachAuto(r.auto); extra.push(()=>{ const x=byId(S[from],ref); if(x) x[key]=was; }); } }
    if (list==='goals') for (const l of ['tasks','habits']) S[l].filter(x=>x.goalId===id).forEach(x=>{ x.goalId=''; extra.push(()=>{ const y=byId(S[l],x.id); if(y) y.goalId=id; }); });
    const back=takeOut(list,id); if (!back) return;
    commit(); after?.();
    undoToast(KINDS[list]+' deleted.',()=>{ back(); extra.forEach(f=>f()); commit('Restored'); });
  });
}

// ---------- Swipe on tasks (touch only; the mouse keeps using buttons) ----------
let swipedAt=0;
function closeAsk() { $$('#tasklist li.askdel').forEach(li=>{ li.classList.remove('askdel'); $('.swipedel',li)?.remove(); }); }
// Swiping left only shows the button. Nothing is deleted until it is tapped.
function askDelete(li) {
  closeAsk(); li.classList.add('askdel');
  const b=document.createElement('button'); b.type='button'; b.className='btn small danger swipedel'; b.dataset.a='task-swipe-del'; b.dataset.id=li.dataset.id; b.textContent='Delete';
  li.append(b);
}
function finishBySwipe(id) {
  if (byId(S.tasks,id)?.doneAt!==null) return;
  toggleTask(id);
  undoToast('Task done.',()=>{ if(byId(S.tasks,id)?.doneAt) { if($('#sheet')) closeSheet(()=>toggleTask(id)); else toggleTask(id); } });
}
function wireSwipe() {
  const list=$('#tasklist'); if (!list) return;
  $$('li',list).forEach(li=>{
    let start=null, locked=false, dx=0;
    const reset=()=>{ start=null; locked=false; li.style.transform=''; li.classList.remove('swiping','will-done','will-ask'); };
    li.onpointerdown=e=>{ if(e.pointerType==='mouse' || e.target.closest('.grip,.swipedel')) return; start={x:e.clientX,y:e.clientY,id:e.pointerId}; locked=false; dx=0; };
    li.onpointermove=e=>{
      if (!start || e.pointerId!==start.id) return;
      dx=e.clientX-start.x; const dy=e.clientY-start.y;
      if (!locked) {
        if (Math.abs(dy)>12) return reset();                         // scrolling, not swiping
        if (Math.abs(dx)<18 || Math.abs(dx)<Math.abs(dy)*2) return;
        locked=true; li.setPointerCapture(e.pointerId); li.classList.add('swiping');
      }
      const done=li.classList.contains('done'), move=Math.max(-120,Math.min(done?0:li.offsetWidth*.7,dx));
      li.style.transform=`translateX(${move}px)`;
      li.classList.toggle('will-done',!done&&dx>li.offsetWidth*.45); li.classList.toggle('will-ask',dx<-90);
    };
    li.onpointerup=()=>{
      if (!locked) return reset();
      swipedAt=Date.now();
      const done=li.classList.contains('will-done'), ask=li.classList.contains('will-ask'), id=li.dataset.id;
      reset();
      if (done) finishBySwipe(id); else if (ask) askDelete(li); else if (dx>40) closeAsk();
    };
    li.onpointercancel=reset;
  });
}
// A swipe must never count as a tap, and tapping anywhere else puts the Delete button away.
document.addEventListener('click',e=>{
  if (Date.now()-swipedAt<350) { e.stopPropagation(); e.preventDefault(); return; }
  if ($('#tasklist li.askdel') && !e.target.closest('.swipedel')) { e.stopPropagation(); e.preventDefault(); closeAsk(); }
},true);

// ---------- Day complete ----------
// Days in a row with at least one finished task, ending today.
function taskStreak() {
  const days=new Set(S.tasks.filter(t=>t.doneAt).map(t=>dkey(new Date(t.doneAt))));
  let n=0; for (let d=parseKey(dkey(),'12:00'); days.has(dkey(d)); d=addDays(d,-1)) n++;
  return n;
}
function maybeDayDone(task) {
  const today=dkey();
  if (!task.doneAt || !task.date || task.date>today || S.meta.dayDone===today) return;
  if (S.tasks.some(t=>!t.doneAt&&t.date&&t.date<=today)) return;
  let tries=0;
  setTimeout(function show() {
    if (S.meta.dayDone===today || S.tasks.some(t=>!t.doneAt&&t.date&&t.date<=today)) return;   // already shown, or undone
    if ($('#sheet')) { if (++tries<60) setTimeout(show,1000); return; }   // wait for an achievement or other sheet to be closed
    const first=!S.meta.dayDone; S.meta.dayDone=today; save();
    const n=S.tasks.filter(t=>t.doneAt&&dkey(new Date(t.doneAt))===today).length, streak=taskStreak();
    // The big moment is for milestones: the first day ever, 3 and 7 days in a row, then every 7 after that.
    if (!first && streak!==3 && !(streak && streak%7===0)) {
      const t=$('#toast'); if (t.classList.contains('undo')) t.firstChild.textContent='Day complete ✓ '; else toast('Day complete ✓');   // keep Undo if it is showing
      return;
    }
    confetti();
    sheet('Day complete',`<div class="daydone"><div class="daytick">✓</div><h3>You finished everything for today</h3>
      <p>${n} ${n===1?'task':'tasks'} done${streak>1?` · ${streak} days in a row`:''}</p></div>
      <button class="btn primary wide" data-a="close">Lovely</button><button class="btn wide" data-a="go" data-v="#week">See my week</button>`);
  },900);
}

// ---------- Weekly recap picture (numbers only: no task names, no personal details) ----------
function recapCanvas() {
  const w=weekStats(), c=document.createElement('canvas'); c.width=1080; c.height=1350; const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,1080,1350); g.addColorStop(0,'#8b3fd6'); g.addColorStop(1,'#e5489a'); x.fillStyle=g; x.fillRect(0,0,1080,1350);
  x.fillStyle='rgba(255,255,255,.10)'; for (const [a,b,r] of [[940,140,230],[120,1180,280],[860,1000,90]]) { x.beginPath(); x.arc(a,b,r,0,7); x.fill(); }
  const font=(s,wt=700)=>x.font=`${wt} ${s}px "DM Sans", system-ui, sans-serif`;
  x.textAlign='center'; x.fillStyle='#fff'; font(84); x.fillText('My week',540,190);
  font(38,500); x.fillText(`${shortDate(+parseKey(w.byDay[0].k))} – ${shortDate(+parseKey(w.byDay[6].k))}`,540,255);
  const boxes=[[w.tasks,w.tasks===1?'task done':'tasks done'],[w.habits,w.habits===1?'habit check-in':'habit check-ins'],[w.mins,'active minutes'],[taskStreak(),'day streak']];
  boxes.forEach(([v,l],i)=>{ const bx=90+(i%2)*465, by=330+Math.floor(i/2)*350;
    x.fillStyle='rgba(255,255,255,.94)'; x.beginPath(); x.roundRect?x.roundRect(bx,by,435,320,56):x.rect(bx,by,435,320); x.fill();
    x.fillStyle='#4a1259'; font(130); x.fillText(String(v),bx+217,by+180); font(38,500); x.fillText(l,bx+217,by+255); });
  x.fillStyle='#fff'; font(52); x.fillText('NextMark',540,1180); font(34,500); x.fillText('Stop scrolling. Find something worth doing.',540,1240);
  return c;
}
let recapFile=null;
async function recapSheet() {
  await document.fonts?.ready;
  const c=recapCanvas(), url=c.toDataURL('image/png');
  recapFile=null; c.toBlob(b=>{ if(b) recapFile=new File([b],'nextmark-week.png',{type:'image/png'}); });
  sheet('My week',`<img class="recap" src="${url}" alt="Weekly recap picture"><button class="btn primary wide" id="rshare">Share</button><a class="btn wide" download="nextmark-week.png" href="${url}">Save picture</a><p class="muted">Only numbers are in the picture, no task names.</p>`,el=>{
    $('#rshare',el).onclick=()=>{
      if (recapFile && navigator.canShare?.({files:[recapFile]})) navigator.share({files:[recapFile]}).catch(()=>{});
      else toast('Sharing is not available here. Use Save picture.');
    };
  });
}
const recapButton = () => '<button class="btn primary wide" data-a="recap">Share my week</button>';
