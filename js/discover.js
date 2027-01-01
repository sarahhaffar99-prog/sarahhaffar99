const TIMES=[5,10,15,20,30,45,60,120];
const WANTS=[['productive','Something productive'],['fun','Something fun'],['relaxing','Something relaxing'],['creative','Something creative'],['educational','Something educational'],['outdoors','Something outdoors'],['social','Something social'],['surprise','Anything']];
let Q=null, REC=null, seen=new Set();
const defaultQ = () => ({...S.settings.defaults,mood:'',want:'surprise',custom:false});
const emojiFor = c => icon(({"Faith": "mosque", "Health & fitness": "run", "Skills for life": "tool", "Creativity": "palette", "Entertainment": "film", "Learning": "book", "Outdoors": "leaf", "Relaxation": "moon", "Personal growth": "sun", "Organization": "folder", "Cooking & baking": "cup", "Photography": "camera", "Arts & crafts": "scissors", "Technology": "laptop", "Games & challenges": "dice", "Social": "chat", "Home": "home", "School": "cap"})[c]||'sparkle');

function pick(q, opts={}) {
  let {list,relaxed}=recommend(S,q,seen), wrapped=false;
  if (!list.length && seen.size) { seen=new Set(); wrapped=true; ({list,relaxed}=recommend(S,q,seen)); }
  if (opts.filter) { const x=list.filter(r=>opts.filter(r.a)); if (x.length) list=x; }
  if (!list.length) return null;
  // choose among the best few so it does not feel fixed
  const top=list.slice(0,4), c=top[Math.floor(Math.random()*top.length)];
  seen.add(c.a.id); S.shown.unshift({id:c.a.id,at:Date.now()}); S.shown.length=Math.min(S.shown.length,120); save();
  return {...c,relaxed,wrapped};
}
function generate(q, opts) { Q=q; REC=pick(q,opts)||{none:true}; go('#result'); }
const surprise = () => { seen=new Set(); const h=new Date().getHours(); generate({time:capFree(S.settings.defaults.time),energy:h>=21||h<7?1:S.settings.defaults.energy,loc:h>=21||h<6?'i':S.settings.defaults.loc,mood:'bored',want:'surprise'}); };

const capFree = t => { const m=freeTime().mins; return m>=5?Math.min(t,m):t; };
const chips=(name,opts,val)=>`<div class="chips">${opts.map(([k,l])=>`<button type="button" class="chip ${String(val)===String(k)?'on':''}" aria-pressed="${String(val)===String(k)}" data-a="q" data-k="${name}" data-v="${k}">${l}</button>`).join('')}</div>`;
const faithSwitch = () => `<button class="card fswitch" role="switch" aria-checked="${!!S.settings.faithActs}" data-a="faith-acts"><span class="round sm">${icon('mosque')}</span><span class="grow"><b>Muslim activities</b><small>${S.settings.faithActs?'Included in suggestions':'Hidden. Tap to include them'}</small></span><i class="switch"></i></button>`;
function likesSheet() {
  const cats=[...new Set(LIBRARY.filter(a=>shownFor(S,a)).map(a=>a.category))];
  sheet('What do you like?',`<p class="muted">Tap everything you enjoy. These are suggested more often.</p><div class="chips">${cats.map(c=>`<button class="chip ${S.settings.likedCats.includes(c)?'on':''}" aria-pressed="${S.settings.likedCats.includes(c)}" data-like="${esc(c)}">${esc(c)}</button>`).join('')}</div><button class="btn primary wide" data-a="close">Done</button>`,el=>
    $$('[data-like]',el).forEach(b=>b.onclick=()=>{ const v=b.dataset.like, l=S.settings.likedCats, on=!l.includes(v);
      S.settings.likedCats=on?[...l,v]:l.filter(x=>x!==v); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); save(); }));
}
function viewDiscover() {
  Q ||= defaultQ();
  return `<button class="btn primary wide big" data-a="bored">I’m Bored</button>
  <div class="grid2">${[['#library','All activities'],['#favorites','Favorites'],['#bored','Challenges & saved'],['#pause','Before you scroll']].map(([h,n])=>`<button class="btn" data-a="go" data-v="${h}">${n}</button>`).join('')}</div>
  <button class="btn wide" data-a="likes">♥ ${S.settings.likedCats.length?'My interests ('+S.settings.likedCats.length+')':'Choose what I like'}</button>
  ${freeTime().mins>=5?`<button class="btn wide" data-a="free">Use my free time: ${freeTime().mins} min</button>`:''}<div class="card"><h3>Time available</h3>${chips('time',[...TIMES.map(t=>[t,t<60?t+' min':t/60+' hr']),['custom','Custom']],Q.custom?'custom':Q.time)}
  ${Q.custom?`<label>Minutes<input id="ctime" type="number" min="1" max="600" value="${Q.time}"></label>`:''}
  <h3>Energy</h3>${chips('energy',EN,Q.energy)}<h3>Where</h3>${chips('loc',[['i','Inside'],['o','Outside'],['either','Either']],Q.loc)}
  <h3>Mood</h3>${chips('mood',Object.values(MOODS).map(m=>[m,m[0].toUpperCase()+m.slice(1)]),Q.mood)}
  <h3>I feel like</h3>${chips('want',WANTS,Q.want)}<button class="btn primary wide big" data-a="gen">Find my activity</button></div>
  <button class="btn wide" data-a="act-new">${icon('plus')} Create my own activity</button>${faithSwitch()}`;
}
function viewResult() {
  if (!REC) return empty('discover','Choose your time first.','<button class="btn primary" data-a="go" data-v="#discover">Open Discover</button>');
  const task=matchTasks(S,Q)[0];
  const extend=`<button class="btn wide" data-a="extend">I can spare 15 more minutes (${Q.time+15} min)</button>`;
  const taskCard=task?`<div class="card"><small class="eyebrow">A task that fits right now</small><h3>${esc(task.name)}</h3><p class="muted">${task.est} min · ${esc(task.category)}</p><div class="row"><button class="btn primary" data-a="start-task" data-id="${task.id}">Start task</button><button class="btn" data-a="task-toggle" data-id="${task.id}">Mark done</button></div></div>`:'';
  if (REC.none) return empty('discover',`Nothing fits ${Q.time} minutes with these choices.`,extend+'<button class="btn wide" data-a="go" data-v="#discover">Change choices</button>')+taskCard;
  const a=REC.a, gm=goalMatch(S,a);
  return `${REC.relaxed?`<p class="note card">No ${esc(Q.want)} activity fits, so here is the closest match.</p>`:''}${REC.wrapped?'<p class="note card">You’ve seen every match, so we’re starting over.</p>':''}
  <article class="card rec"><div class="emoji">${emojiFor(a.category)}</div><small class="eyebrow">${esc(a.category)}</small><h2>${esc(a.name)}</h2><p>${esc(a.desc)}</p>
  <div class="facts"><span>${a.mins} min</span><span>${ENERGY[a.energy]} energy</span><span>${{i:'Inside',o:'Outside',e:'In or out'}[a.loc]}</span></div>
  <p><b>You need:</b> ${esc(a.materials||'Nothing')}${a.free?'':' (ingredients may cost money)'}</p>
  <ol>${a.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
  <p class="goalline">${gm?.direct?'Helps your goal: <b>'+esc(gm.goal.name)+'</b>':gm?'May support: <b>'+esc(gm.goal.name)+'</b>':'No direct link to your goals.'}</p>
  ${REC.why?.length?`<small class="muted">Why this: ${esc(REC.why.slice(0,4).join(', '))}.</small>`:''}
  <button class="btn primary wide big" data-a="start" data-id="${a.id}">Start activity</button>
  <div class="grid2"><button class="btn" data-a="another">Try another</button><button class="btn" data-a="save" data-id="${a.id}">${S.saved.includes(a.id)?'✓ Saved':'Save for later'}</button>
  <button class="btn" data-a="to-task" data-id="${a.id}">Add to tasks</button><button class="btn" data-a="hide" data-id="${a.id}">Hide forever</button>
  <button class="btn" data-a="complete" data-id="${a.id}">Complete</button><button class="btn" data-a="fav" data-id="${a.id}">${S.fav.includes(a.id)?'Favorited':'Favorite'}</button>
  <button class="btn ${S.taste[a.id]===1?'primary':''}" aria-pressed="${S.taste[a.id]===1}" data-a="taste" data-id="${a.id}" data-v="1">${S.taste[a.id]===1?'✓ Liked':'Like'}</button><button class="btn ${S.taste[a.id]===-1?'primary':''}" aria-pressed="${S.taste[a.id]===-1}" data-a="taste" data-id="${a.id}" data-v="-1">${S.taste[a.id]===-1?'✓ Disliked':'Dislike'}</button></div></article>
  ${taskCard}${extend}`;
}
function actRow(a, extra='') { return `<li class="item"><span class="emoji-sm">${emojiFor(a.category)}</span><button class="grow" data-a="act-open" data-id="${a.id}"><b>${esc(a.name)}</b><small>${a.mins} min · ${ENERGY[a.energy]} · ${esc(a.category)}</small></button>${extra}<button class="icon-btn fav ${S.fav.includes(a.id)?'on':''}" data-a="fav" data-id="${a.id}" aria-label="${S.fav.includes(a.id)?'Unfavorite':'Favorite'} ${esc(a.name)}">${S.fav.includes(a.id)?icon('heart'):icon('heart')}</button></li>`; }
const actList = (l,msg) => l.length?`<ul class="list card">${l.map(a=>actRow(a)).join('')}</ul>`:empty('sparkle',msg);
const byIds = ids => ids.map(id=>findActivity(S,id)).filter(Boolean);
let boredTab='quick', boredCache={};
const sticky = (k,fn) => byIds(boredCache[k] ||= fn().map(a=>a.id));
function viewBored() {
  const done=new Set(S.history.map(h=>h.actId));
  const lists={quick:()=>sticky('quick',()=>shuffle(allActivities(S).filter(a=>a.mins<=10&&!S.hidden.includes(a.id)&&shownFor(S,a))).slice(0,8)),
    challenges:()=>sticky('challenges',()=>shuffle(LIBRARY.filter(a=>a.category==='Games & challenges'&&!S.hidden.includes(a.id))).slice(0,8)),
    saved:()=>byIds(S.saved), recent:()=>byIds([...new Set(S.history.map(h=>h.actId).filter(Boolean))]).slice(0,15),
    favorites:()=>byIds(S.fav), untried:()=>sticky('untried',()=>shuffle(allActivities(S).filter(a=>!done.has(a.id)&&!S.hidden.includes(a.id)&&shownFor(S,a))).slice(0,10))};
  return `<div class="card hero"><h2>Pick one. Then put the phone down.</h2><button class="btn primary wide big" data-a="bored">I’m Bored</button></div>
  <div class="tabs">${[['quick','Quick'],['challenges','Challenges'],['saved','Saved'],['recent','Recent'],['favorites','Favorites'],['untried','Not tried']].map(([k,l])=>`<button class="chip ${boredTab===k?'on':''}" data-a="btab" data-v="${k}">${l}</button>`).join('')}</div>${actList(lists[boredTab](),'Nothing here yet.')}`;
}
const shuffle = a => { for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
function openActivity(id) { const a=findActivity(S,id); if(!a) return;
  Q ||= defaultQ();
  REC={a,why:[]}; go('#result'); if (S.custom.some(c=>c.id===id)) setTimeout(()=>{ $('.rec')?.insertAdjacentHTML('beforeend',`<div class="row"><button class="btn" data-a="act-edit" data-id="${a.id}">Edit</button><button class="btn danger" data-a="act-del" data-id="${a.id}">Delete</button></div>`); },60);
}
let lib={q:'',cat:'',n:40,f:{}};
const LIBF=[['energy','Energy',[['1','Very low'],['2','Low'],['3','Medium'],['4','High']],(a,v)=>a.energy===+v],
  ['time','Time available',[['10','10 min or less'],['20','20 min or less'],['30','30 min or less'],['60','1 hour or less']],(a,v)=>a.mins<=+v],
  ['loc','Where',[['i','Indoors'],['o','Outdoors']],(a,v)=>a.loc===v||a.loc==='e'],
  ['cost','Cost',[['free','Free'],['paid','May cost money']],(a,v)=>v==='free'?a.free:!a.free],
  ['gear','Equipment',[['none','Nothing needed'],['some','Needs something']],(a,v)=>v==='none'?!a.materials:!!a.materials],
  ['who','Solo or group',[['solo','On my own'],['group','With others']],(a,v)=>isGroup(a)===(v==='group')],
  ['kind','Kind',[['productive','Productive'],['creative','Creative'],['relaxing','Relaxing'],['physical','Physical'],['educational','Learning'],['fun','Fun']],(a,v)=>v==='physical'?isPhysical(a):a.types.includes(v)]];
function libHTML() {
  let l=allActivities(S).filter(a=>shownFor(S,a));
  if (lib.cat==='Free') l=l.filter(a=>a.free); else if (lib.cat==='No materials') l=l.filter(a=>!a.materials);
  else if (lib.cat==='My activities') l=S.custom; else if (lib.cat==='Not interested') l=byIds(S.hidden); else if (lib.cat) l=l.filter(a=>a.category===lib.cat);
  for (const [k,,,test] of LIBF) if (lib.f[k]) l=l.filter(a=>test(a,lib.f[k]));
  if (lib.q) l=l.filter(a=>(a.name+' '+a.desc).toLowerCase().includes(lib.q.toLowerCase()));
  const restore = lib.cat==='Not interested';
  return `<p class="muted">${l.length} activities</p>`+(l.length?`<ul class="list card">${l.slice(0,lib.n).map(a=>actRow(a,restore?`<button class="btn small" data-a="unhide" data-id="${a.id}">Restore</button>`:'')).join('')}</ul>`:empty('discover','No matches.'))+(l.length>lib.n?'<button class="btn wide" data-a="more-lib">Show more</button>':'');
}
function viewLibrary() {
  const cats=['My activities',...new Set(LIBRARY.filter(a=>shownFor(S,a)).map(a=>a.category)),'Free','No materials','Not interested'];
  return `<input type="search" id="lsearch" placeholder="Search activities" value="${esc(lib.q)}" aria-label="Search activities">
  <select id="lcat" aria-label="Category"><option value="">All categories</option>${cats.map(c=>`<option ${lib.cat===c?'selected':''}>${esc(c)}</option>`).join('')}</select>
  <details id="libf" ${Object.values(lib.f).some(Boolean)?'open':''}><summary>Filters</summary><div class="two">${LIBF.map(([k,l,opts])=>f.sel('lf_'+k,l,lib.f[k]||'',[['','Any'],...opts])).join('')}</div>
    <p>My interests (suggested more often)</p><div class="chips">${[...new Set(LIBRARY.filter(a=>shownFor(S,a)).map(a=>a.category))].map(c=>`<button class="chip ${S.settings.likedCats.includes(c)?'on':''}" aria-pressed="${S.settings.likedCats.includes(c)}" data-a="interest" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div></details>
  <button class="btn wide" data-a="act-new">${icon('plus')} Create my own activity</button><div id="libbox">${libHTML()}</div>`;
}
function wireLibrary() { LIBF.forEach(([k])=>$('[name=lf_'+k+']').onchange=e=>{lib.f[k]=e.target.value;lib.n=40;$('#libbox').innerHTML=libHTML();}); $('#lsearch').oninput=e=>{lib.q=e.target.value;lib.n=40;$('#libbox').innerHTML=libHTML();}; $('#lcat').onchange=e=>{lib.cat=e.target.value;lib.n=40;$('#libbox').innerHTML=libHTML();}; }
function activityForm(id) {
  const old=S.custom.find(a=>a.id===id), a=old||{name:'',desc:'',mins:15,energy:2,loc:'e',category:'Creativity',materials:'',steps:[],types:['fun'],moods:['bored'],goalId:''};
  formSheet(old?'Edit activity':'New activity',
    f.text('name','Name',a.name,'required maxlength="80"')+f.area('desc','Description',a.desc)+
    `<div class="two">${f.text('mins','Minutes',a.mins,'type="number" min="1" max="600" required')}${f.sel('energy','Energy',a.energy,EN)}</div>
    <div class="two">${f.sel('loc','Where',a.loc,LOCS)}${f.sel('category','Category',a.category,[...new Set(LIBRARY.map(x=>x.category))])}</div>`+
    f.sel('type','Kind',a.types[0],Object.values(TYPES))+f.sel('mood','Good when I feel',a.moods[0],Object.values(MOODS))+f.text('materials','Materials',a.materials)+
    f.area('steps','Instructions (one per line)',a.steps.join('\n'))+f.sel('goalId','Helps goal',a.goalId,[['','None'],...S.goals.map(g=>[g.id,g.name])]),
    d=>{ const x=old||{id:'my-'+uid()}; Object.assign(x,{name:d.name||'My activity',desc:d.desc,mins:Math.max(1,+d.mins||15),energy:+d.energy,loc:d.loc,category:d.category,types:[d.type],moods:[d.mood],materials:d.materials,free:true,steps:d.steps.split('\n').map(s=>s.trim()).filter(Boolean),goalId:d.goalId});
      if(!old) S.custom.unshift(x); if (REC?.a?.id===x.id) REC.a=x; });
}

// Ask how it went, then record. Minutes are editable so statistics stay truthful.
function finishSheet({actId,name,category,mins,taskId,fromTimer}) {
  sheet('How was it?',`<p><b>${esc(name)}</b></p><label>Minutes you actually spent<input id="mins" type="number" min="0" max="1440" value="${mins}"></label>
  <p>Did you enjoy it?</p><div class="rate"><button class="btn" data-r="1">Loved it</button><button class="btn" data-r="0">It was OK</button><button class="btn" data-r="-1">Not really</button></div>
  ${taskId?'<p><b>Did you finish the task?</b></p><label class="inline"><input type="checkbox" id="tdone"> Yes, mark it complete</label><p class="muted">Leave this empty to keep it open. Your time is still counted.</p>':''}`, el=>{
    $$('[data-r]',el).forEach(b=>b.onclick=()=>{
      const rating=+b.dataset.r, minutes=Math.max(0,Math.min(1440,Math.round(+$('#mins',el).value||0)));
      const markTask=taskId && $('#tdone',el).checked;
      S.history.unshift({id:uid(),actId:actId||'',taskId:taskId||'',name,category:category||'',at:Date.now(),minutes,rating,goalId:actId?goalMatch(S,findActivity(S,actId)||{name:'',desc:'',category:''})?.goal.id||'':''});
      if (actId) { S.ratings[actId]=Math.max(-3,Math.min(3,(S.ratings[actId]||0)+rating)); S.saved=S.saved.filter(i=>i!==actId); }
      if (fromTimer) { if(S.timer) addSpent(S.timer); S.timer=null; }
      closeSheet(()=>{ if (markTask && !S.tasks.find(t=>t.id===taskId)?.doneAt) toggleTask(taskId); location.hash='#home'; commit('Saved. Enjoy the rest of your day!'); });
    });
  });
}

// ---------- I'm Bored: three everyday things to choose from ----------
let ideas=[]; const ideaSeen=new Set();
const IDEA_ICONS=[[/tennis|walk|bike|stretch|dance/i,'run'],[/homework|sci oly|deca|test|flashcards/i,'cap'],[/read|book nook/i,'book'],[/lunch|snack|bake/i,'cup'],[/clean|clear|bed|laundry|backpack/i,'folder'],[/routine/i,'sun'],[/outfit|hairstyle|bracelet/i,'scissors'],[/draw|paint/i,'palette'],[/photos/i,'camera'],[/journal/i,'pencil'],[/call/i,'chat']];
const ideaIcon = a => (IDEA_ICONS.find(([re])=>re.test(a.name))||[0,'sparkle'])[1];
const ideaPool = () => { const late=new Date().getHours()>=20||new Date().getHours()<7;
  return LIBRARY.filter(a=>a.category==='Everyday'&&!S.hidden.includes(a.id)&&!(late&&a.loc==='o')); };
// three different kinds of thing, and nothing repeats until you have seen the rest
function newIdeas(keep=[]) {
  const pool=ideaPool(), out=[...keep];
  if (pool.filter(a=>!ideaSeen.has(a.id)).length<3-out.length) ideaSeen.clear();
  const rest=shuffle(pool.filter(a=>!out.some(x=>x.id===a.id)));
  for (const a of [...rest.filter(a=>!ideaSeen.has(a.id)),...rest]) { if(out.length>=3) break;
    if (!out.some(x=>x.id===a.id||ideaIcon(x)===ideaIcon(a))) out.push(a); }
  out.forEach(a=>ideaSeen.add(a.id)); ideas=out;
}
function viewIdeas() {
  ideas=ideas.filter(a=>!S.hidden.includes(a.id)); if (ideas.length<3) newIdeas(ideas);
  return `<h2 class="center">Pick one</h2>${ideas.map(a=>`<div class="card idea"><button class="ideamain" data-a="act-open" data-id="${a.id}"><span class="round">${icon(ideaIcon(a))}</span><span><b>${esc(a.name)}</b><small>${a.mins} min</small></span></button>
    <div class="grid2"><button class="btn primary" data-a="start" data-id="${a.id}">Start</button><button class="btn" data-a="not-me" data-id="${a.id}">Not for me</button></div></div>`).join('')||'<p class="card muted">You have hidden every idea. Restore some under All activities, “Not interested”.</p>'}
  <button class="btn wide" data-a="more-ideas">Show 3 others</button>`;
}
