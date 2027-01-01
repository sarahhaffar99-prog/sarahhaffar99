// Pure logic: dates, activity parsing, scoring, habits, goals, reminders.
const TYPES = {p:'productive',f:'fun',r:'relaxing',c:'creative',e:'educational',o:'outdoors',s:'social'};
const MOODS = {B:'bored',T:'tired',C:'creative',M:'motivated',S:'stressed',R:'relaxed',Q:'curious',X:'restless'};
const ENERGY = ['','Very low','Low','Medium','High'];
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,7);

const LIBRARY = (() => { let cat=''; const out=[];
  for (const line of RAW.split('\n')) { if(!line) continue;
    if (line[0]==='#') { cat=line.slice(1); continue; }
    const [name,mins,energy,loc,types,moods,mat,desc,steps] = line.split('|');
    out.push({id:slug(name),name,mins:+mins,energy:+energy,loc,category:cat,
      types:[...types].map(k=>TYPES[k]).filter(Boolean),moods:[...moods].map(k=>MOODS[k]).filter(Boolean),
      materials:mat.replace(/^\$/,''),free:mat[0]!=='$',desc,steps:steps.split(';')});
  } return out; })();

const PHYSICAL=/walk|stretch|swim|bike|bicycle|tennis|basketball|football|gymnast|jog|jump|push-up|squat|plank|stair|strength|balance|warm-up|catch|frisbee/i;
const isGroup = a => a.types.includes('social') || /\b(partner|person|friends?|family|relative|child|someone)\b/i.test(a.materials+' '+(a.category==='Social'?a.name:''));
const isPhysical = a => PHYSICAL.test(a.name) || (a.energy>=3 && ['Health & fitness','Outdoors','Home'].includes(a.category));

// ---------- dates (all local time, keys are YYYY-MM-DD) ----------
const pad = n => String(n).padStart(2,'0');
const dkey = (d=new Date()) => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseKey = (k,t='00:00') => { const [y,m,d]=k.split('-').map(Number), [h,mi]=(t||'00:00').split(':').map(Number); return new Date(y,m-1,d,h,mi); };
const addDays = (d,n) => { const x=new Date(d); x.setDate(x.getDate()+n); return x; };
const addMonths = (d,n) => { const x=new Date(d); const day=x.getDate(); x.setDate(1); x.setMonth(x.getMonth()+n);
  x.setDate(Math.min(day,new Date(x.getFullYear(),x.getMonth()+1,0).getDate())); return x; };
const weekStart = (d=new Date()) => { const x=addDays(d,-((d.getDay()+6)%7)); x.setHours(0,0,0,0); return x; };

// first occurrence strictly after `after`, counted from the anchor so month-end days don't drift
function nextOccurrence(anchor, rep, after) {
  if (!rep || rep.type==='none') return anchor > after ? anchor : null;
  const every = Math.max(1, +rep.every||1);
  if (rep.type==='custom' && rep.unit==='weekdays') {
    if (!rep.days || !rep.days.length) return null;
    let d = new Date(Math.max(anchor, after)); d.setHours(anchor.getHours(),anchor.getMinutes(),0,0);
    for (let i=0;i<9;i++,d=addDays(d,1)) if (d>after && d>=anchor && rep.days.includes(d.getDay())) return d;
    return null;
  }
  const unit = rep.type==='daily'?'days':rep.type==='weekly'?'weeks':rep.type==='monthly'?'months':rep.unit||'days';
  const n = rep.type==='custom'?every:1;
  const at = k => unit==='months'?addMonths(anchor,k*n):addDays(anchor,k*n*(unit==='weeks'?7:1));
  const approx = {days:864e5,weeks:6048e5,months:26784e5}[unit]*n;
  let k = Math.max(0, Math.floor((after-anchor)/approx)-2);
  while (at(k) <= after) k++;
  return at(k);
}

// ---------- habits ----------
function habitScheduled(h, d) { return h.freq!=='days' || h.days.includes(d.getDay()); }
function habitStats(h, now=new Date()) {
  const today=dkey(now), start=parseKey(h.start);
  let done=0; for (const v of Object.values(h.log)) if (v==='done') done++;
  let cur=0, best=0, sched30=0, done30=0;
  if (h.freq==='weekly') {
    const target=h.target||3;
    let first=start; for (const k in h.log) if (parseKey(k)<first) first=parseKey(k);
    for (let w=weekStart(first); w<=now; w=addDays(w,7)) {
      let c=0, rest=0; for (let i=0;i<7;i++){ const v=h.log[dkey(addDays(w,i))]; if(v==='done')c++; if(v==='rest')rest++; }
      const need=Math.max(0,Math.min(target,7-rest)), current=dkey(w)===dkey(weekStart(now));
      if (need && c>=need) { cur++; best=Math.max(best,cur); } else if (!current && need) cur=0;
      if (w > addDays(now,-30)) { sched30+= current?Math.min(need,Math.max(c,0)):need; done30+=Math.min(c,need); }
    }
  } else {
    let first=start; for (const k in h.log) if (parseKey(k)<first) first=parseKey(k);
    for (let d=new Date(first); dkey(d)<=today; d=addDays(d,1)) {
      const k=dkey(d), v=h.log[k];
      if (v==='done') { cur++; best=Math.max(best,cur); }
      else if (v!=='rest' && habitScheduled(h,d) && k!==today && d>=start) cur=0;
      if (d > addDays(now,-30) && v!=='rest') {
        if (v==='done') { sched30++; done30++; } else if (habitScheduled(h,d) && k!==today && d>=start) sched30++;
      }
    }
  }
  return {streak:cur,best,total:done,pct:sched30?Math.round(done30/sched30*100):0,unit:h.freq==='weekly'?'wk':'day'};
}

// ---------- goals ----------
// Days counted for a goal: your own check-ins, plus days a linked habit was done since the goal began.
function goalDays(S, g) {
  const from=dkey(new Date(g.created||0)), out=new Set(g.days||[]);
  for (const h of S.habits||[]) if (h.goalId===g.id) for (const [k,v] of Object.entries(h.log||{})) if (v==='done'&&k>=from) out.add(k);
  return out.size;
}
function goalProgress(S, g) {
  if (g.measure==='number') return Math.min(100,Math.floor((g.count||0)/(g.target||1)*100));
  if (g.measure==='days') return Math.min(100,Math.floor(goalDays(S,g)/(g.target||1)*100));
  if (g.measure==='slider') return g.manual||0;
  // steps: a big step counts three times as much as a small one
  const items=[...g.milestones.map(m=>[m.done?1:0,m.big?3:1]),
    ...S.tasks.filter(t=>t.goalId===g.id).map(t=>[t.doneAt?1:pctOf(t)*0.009,1])];
  const all=items.reduce((a,[,w])=>a+w,0);
  return all ? Math.round(items.reduce((a,[v,w])=>a+v*w,0)/all*100) : (g.manual||0);
}
const STOP = new Set('the and for with learn learning goal more better get new become want my your of to in on a an be at is it this that some start make improve practice skill skills week month year daily every day'.split(' '));
const GOAL_CATS = {'Faith':['Faith'],'Learning':['Learning','School'],'School':['School','Learning'],'Creative':['Creativity','Arts & crafts','Photography'],
  'Health & fitness':['Health & fitness','Outdoors'],'Career & projects':['Skills for life','Technology'],'Home':['Home','Organization','Cooking & baking'],
  'Social':['Social'],'Personal growth':['Personal growth','Faith'],'Other':[]};
const words = s => (s.toLowerCase().match(/[a-z]{3,}/g)||[]).filter(w=>!STOP.has(w)).map(w=>w.replace(/(ing|er|s)$/,'')).filter(w=>w.length>2);
function goalMatch(S, a) {
  const hay=(a.name+' '+a.desc+' '+a.category).toLowerCase();
  const tok = new Set(words(a.name+' '+a.desc+' '+a.category));
  let best=null, bs=0;
  for (const g of S.goals) {
    if (goalProgress(S,g)>=100) continue;
    let s=0;
    if (a.goalId===g.id) s=3;
    else {
      const kw=words(g.name+' '+(g.desc||''));
      const hits=new Set(kw.filter(w=>tok.has(w)||(w.length>4&&hay.includes(w)))).size;
      s=hits?1.2+hits*0.6:(GOAL_CATS[g.category]||[]).includes(a.category)?0.6:0;
    }
    if (s>bs) { bs=s; best=g; }
  }
  return best?{goal:best,score:Math.min(bs,3),direct:bs>=1}:null;
}

// ---------- recommendation ----------
const allActivities = S => [...S.custom, ...LIBRARY];
const findActivity = (S,id) => allActivities(S).find(a=>a.id===id);
const fitsLoc = (want, loc) => want==='either' || !loc || loc==='e' || loc===want;

// Muslim activities stay out of every suggestion and list until the person turns them on.
const shownFor = (S,a) => S.settings?.faithActs || a.category!=='Faith';
// Hard rules: never longer than q.time, never above q.energy, right place, not "not interested".
function eligible(S, a, q) {
  return a.mins<=q.time && a.energy<=q.energy && fitsLoc(q.loc,a.loc) && !S.hidden.includes(a.id) && shownFor(S,a);
}
function scoreActivity(S, a, q, ctx) {
  let s=0; const why=[];
  if (q.want && q.want!=='surprise' && a.types.includes(q.want)) { s+=30; why.push('it’s '+q.want); }
  if (q.mood && a.moods.includes(q.mood)) { s+=18; why.push('suits feeling '+q.mood); }
  const fill=a.mins/q.time; s+=12*Math.min(1,fill); if (fill>=0.6) why.push('uses your '+q.time+' min well');
  s-=(q.energy-a.energy)*16;   // an activity at your energy level beats a calmer one if (a.energy===q.energy) why.push('matches your energy');
  const gm=goalMatch(S,a); if (gm) { s+=gm.score*9; if (gm.direct) why.push('supports “'+gm.goal.name+'”'); }
  const cat=ctx.cats[a.category]||0; s+=Math.max(-12,Math.min(12,cat*3)); if (cat>1) why.push('you tend to like '+a.category);
  const r=S.ratings[a.id]; if (r!==undefined) s+=r*8;
  const taste=S.taste?.[a.id]; if (taste===1) { s+=14; why.push('you liked it'); } else if (taste===-1) s-=80;
  if (S.settings?.likedCats?.includes(a.category)) { s+=10; why.push('one of your interests'); }
  if (S.fav.includes(a.id)) { s+=8; why.push('a favorite'); }
  if (S.saved.includes(a.id)) { s+=7; why.push('you saved it'); }
  const lastDone=ctx.done[a.id];
  if (lastDone!==undefined) s-= lastDone<1?60: lastDone<7?35: lastDone<30?12:0;
  else { s+=5; why.push('new to you'); }
  const seen=ctx.shown[a.id]; if (seen!==undefined) s-= seen<1?25:seen<3?10:0;
  return {score:s,why};
}
function context(S) {
  const now=Date.now(), cats={}, done={}, shown={};
  for (const h of S.history) {
    const days=(now-h.at)/864e5;
    if (h.actId && !(done[h.actId]<=days)) done[h.actId]=days;
    if (h.category) cats[h.category]=(cats[h.category]||0)+(h.rating===1?1:h.rating===-1?-1.5:0.25);
  }
  for (const id of S.hidden) { const a=findActivity(S,id); if(a) cats[a.category]=(cats[a.category]||0)-0.5; }
  for (const [id,v] of Object.entries(S.taste||{})) { const a=findActivity(S,id); if(a) cats[a.category]=(cats[a.category]||0)+(v>0?1:-1); }
  for (const x of S.shown) { const d=(now-x.at)/864e5; if (!(shown[x.id]<=d)) shown[x.id]=d; }
  return {cats,done,shown};
}
// Returns ranked list. relaxed=true when nothing of the wanted type fits.
function recommend(S, q, exclude=new Set(), rand=Math.random) {
  const ctx=context(S);
  let pool=allActivities(S).filter(a=>eligible(S,a,q)&&!exclude.has(a.id)), relaxed=false;
  if (q.want && q.want!=='surprise') { const typed=pool.filter(a=>a.types.includes(q.want)); if (typed.length) pool=typed; else relaxed=pool.length>0; }
  const list=pool.map(a=>{ const r=scoreActivity(S,a,q,ctx); return {a,score:r.score+rand()*14,why:r.why}; }).sort((x,y)=>y.score-x.score);
  return {list,relaxed};
}
function matchTasks(S, q) {
  const today=dkey(), pr={low:0,medium:5,high:12,urgent:22};
  return S.tasks.filter(t=>!t.doneAt && t.est && t.est<=q.time && (t.energy||2)<=q.energy && fitsLoc(q.loc,t.loc))
    .map(t=>{ let s=pr[t.priority]||0; if (t.date) s+= t.date<today?25: t.date===today?18:3; if (t.goalId) s+=6; return {t,score:s}; })
    .sort((a,b)=>b.score-a.score).map(x=>x.t);
}

// ---------- productivity score ----------
function dayScore(S, k) {
  const from=+parseKey(k), to=+addDays(parseKey(k),1), parts=[];
  const done=S.tasks.filter(t=>t.doneAt>=from&&t.doneAt<to).length;
  const left=S.tasks.filter(t=>t.created<to && t.date && t.date<=k && (!t.doneAt||t.doneAt>=to)).length;
  if (done+left) parts.push({label:'Tasks',weight:50,value:done/(done+left),text:done+'/'+(done+left)});
  const hs=S.habits.filter(h=>h.log[k]==='done' || (h.start<=k && h.log[k]!=='rest' && habitScheduled(h,parseKey(k))));
  const hd=hs.filter(h=>h.log[k]==='done').length;
  if (hs.length) parts.push({label:'Habits',weight:30,value:hd/hs.length,text:hd+'/'+hs.length});
  const w=parts.reduce((a,p)=>a+p.weight,0);
  return {score:w?Math.round(parts.reduce((a,p)=>a+p.weight*p.value,0)/w*100):null,parts};
}
