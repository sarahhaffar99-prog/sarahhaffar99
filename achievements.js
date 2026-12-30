// Achievements are awarded once, keep their date, and are never taken back.
const TIERS={bronze:{name:'Bronze',xp:15,rarity:'Common'},silver:{name:'Silver',xp:30,rarity:'Uncommon'},gold:{name:'Gold',xp:60,rarity:'Rare'},platinum:{name:'Platinum',xp:100,rarity:'Epic'},legendary:{name:'Legendary',xp:200,rarity:'Legendary'}};
const bestStreak = () => Math.max(0,...S.habits.filter(h=>h.freq!=='weekly').map(h=>habitStats(h).best));
const questDays = () => Object.keys(S.xp).filter(k=>k.startsWith('q:')).length;
const actMinutes = () => S.history.reduce((a,h)=>a+h.minutes,0);
const triedCount = () => new Set(S.history.filter(h=>h.actId).map(h=>h.actId)).size;
const milestonesDone = () => S.goals.reduce((n,g)=>n+g.milestones.filter(m=>m.done).length,0);
// [id, tier, icon, title, requirement, target, current value]
const ACHIEVEMENTS=[
  ['first-task','bronze','bolt','First step','Finish 1 task',1,()=>doneCount()],
  ['task-10','silver','tasks','Getting things done','Finish 10 tasks',10,()=>doneCount()],
  ['task-50','gold','trophy','Reliable','Finish 50 tasks',50,()=>doneCount()],
  ['task-150','platinum','trophy','Task master','Finish 150 tasks',150,()=>doneCount()],
  ['task-500','legendary','crown','Unstoppable','Finish 500 tasks',500,()=>doneCount()],
  ['check-1','bronze','leaf','Planted','Check in a habit once',1,()=>checkins()],
  ['streak-7','silver','habits','One strong week','Reach a 7-day habit streak',7,bestStreak],
  ['streak-30','gold','habits','A month of showing up','Reach a 30-day habit streak',30,bestStreak],
  ['streak-100','legendary','habits','Deep roots','Reach a 100-day habit streak',100,bestStreak],
  ['focus-1','bronze','clock','In the zone','Finish a focus session',1,()=>focusLog().length],
  ['focus-300','silver','clock','Deep focus','Focus for 5 hours in total',300,()=>focusTotal()],
  ['focus-1500','platinum','clock','Laser','Focus for 25 hours in total',1500,()=>focusTotal()],
  ['act-5','bronze','sparkle','Curious','Do 5 activities',5,()=>S.history.filter(h=>h.actId).length],
  ['min-100','silver','run','Time well spent','Record 100 active minutes',100,actMinutes],
  ['try-25','gold','discover','Explorer','Try 25 different activities',25,triedCount],
  ['quest-10','bronze','star','Quester','Complete 10 daily quests',10,questDays],
  ['quest-100','gold','star','Quest keeper','Complete 100 daily quests',100,questDays],
  ['mile-1','bronze','goals','Milestone','Complete a goal milestone',1,milestonesDone],
  ['goal-1','gold','goals','Goal reached','Take a goal to 100%',1,()=>S.goals.filter(g=>goalProgress(S,g)>=100).length],
  ['level-5','silver','star','Level 5','Reach level 5',5,()=>level()],
  ['level-20','platinum','star','Level 20','Reach level 20',20,()=>level()]
].map(([id,tier,ic,title,req,target,now])=>({id,tier,icon:ic,title,req,target,now}));
const achById = id => ACHIEVEMENTS.find(a=>a.id===id);
const achValue = a => Math.min(a.target,a.now());
let celebrateQueue=[], retro=0;
// Returns the newly earned ones. XP for a badge can raise a level, so look twice.
function awardAchievements() {
  const fresh=[];
  for (let pass=0;pass<2;pass++) for (const a of ACHIEVEMENTS) if (!S.ach[a.id] && a.now()>=a.target) { S.ach[a.id]=Date.now(); S.xp['ach:'+a.id]=TIERS[a.tier].xp; fresh.push(a); }
  for (const a of ACHIEVEMENTS) if (S.ach[a.id]) S.xp['ach:'+a.id]=TIERS[a.tier].xp;
  return fresh;
}
// Badge artwork: the shape shows the tier, the enamel colour shows what it is for, and the dots count the rank.
const FAMILIES=[
  ['Tasks',['#ff8fc4','#c9246e'],['first-task','task-10','task-50','task-150','task-500']],
  ['Habits',['#6fe0c0','#14806f'],['check-1','streak-7','streak-30','streak-100']],
  ['Focus',['#8fc0ff','#3b4fc4'],['focus-1','focus-300','focus-1500']],
  ['Discovering',['#ffb27a','#d2452f'],['act-5','min-100','try-25']],
  ['Quests and goals',['#d79bff','#6a25b8'],['quest-10','quest-100','mile-1','goal-1']],
  ['Levels',['#f48ae0','#8a2390'],['level-5','level-20']]
];
// Flat medals: bronze is a circle, silver and gold are hexagons, the top tiers are shields.
const METAL={bronze:['#f7c9a4','#b0653a'],silver:['#dfe6f4','#7886b8'],gold:['#ffd76a','#e8991f'],platinum:['#c9efff','#4f93c4'],legendary:['#f0c6ff','#8a3fc4']};
const HEX='M50 4 90 27V73L50 96 10 73V27Z', SHIELD='M50 4 64 13 88 14V50C88 74 71 88 50 97 29 88 12 74 12 50V14L36 13Z';
const badgePath = t => t==='bronze'?'M50 4a46 46 0 1 1-.1 0Z':t==='silver'||t==='gold'?HEX:SHIELD;
const SOLID=new Set(['star','heart','bolt','crown','leaf','trophy','lock','sparkle']);
function badgeArt(a,got=true,ribbon=false) {
  const [rim,core]=METAL[a.tier], d=badgePath(a.tier), name=!got&&!achValue(a)&&a.tier!=='legendary'?'lock':a.icon, solid=SOLID.has(name);
  const ink=got?'#fff':'var(--lockink)';
  const sym=`<g transform="translate(50 50) scale(2) translate(-12 -12)" fill="${solid?ink:'none'}" stroke="${ink}" stroke-width="${solid?1.2:2}" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name]||ICON_PATHS.star}</g>`;
  const body=got?`<path d="${d}" fill="${rim}" stroke="${rim}" stroke-width="4" stroke-linejoin="round"/><path d="${d}" fill="${core}" transform="translate(50 50) scale(.76) translate(-50 -50)"/>`
    :`<path d="${d}" fill="var(--lockfill)" stroke="var(--lockink)" stroke-width="3.5" stroke-dasharray="7 5" stroke-linejoin="round"/>`;
  return `<svg class="bart ${got?'':'locked'}" viewBox="0 0 100 ${ribbon?124:100}" aria-hidden="true">${ribbon?'<path d="M28 74 14 118l17-5 11 11 10-44z" fill="#d6317f"/><path d="M72 74 86 118l-17-5-11 11-10-44z" fill="#8a3fc4"/>':''}${body}${sym}</svg>`;
}
const medal = (a,got=true) => `<span class="medal">${badgeArt(a,got)}</span>`;
// Shows one celebration at a time, and waits while another sheet is open.
function showCelebration() {
  if (!celebrateQueue.length || $('#sheet') || document.activeElement?.matches('input,textarea,select')) return;
  const a=celebrateQueue.shift(), t=TIERS[a.tier], big=['gold','platinum','legendary'].includes(a.tier);
  sheet('Achievement unlocked',`<div class="done-pop reveal t-${a.tier}"><div class="halo">${medal(a)}${calm()?'':Array.from({length:big?12:6},(_,i)=>`<i class="spark" style="--r:${i*(big?30:60)}deg;--d:${(i%4)*.12}s"></i>`).join('')}</div>
    <p class="eyebrow">${t.name} · ${t.rarity}</p><h2>${esc(a.title)}</h2><p>${esc(a.req)}</p><p class="muted">+${t.xp} XP · Unlocked ${new Date(S.ach[a.id]).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'})}</p></div>
    <button class="btn primary wide" data-a="close">${celebrateQueue.length?'Next':'Lovely'}</button><button class="btn wide" data-a="go" data-v="#achievements">See collection</button>`);
  if (big) confetti();
  if (S.settings.sound && navigator.userActivation?.hasBeenActive!==false) navigator.vibrate?.(a.tier==='legendary'?[60,50,60,50,160]:[40,60,90]);
}
const pctTo = a => Math.round(achValue(a)/a.target*100);
const toGo = a => { const n=a.target-achValue(a), unit=a.id.startsWith('streak')?'day':a.id.startsWith('focus-')&&a.target>1?'minute':a.id.startsWith('task')||a.id==='first-task'?'task':a.id.startsWith('level')?'level':'';
  return unit?`${n} ${unit}${n===1?'':'s'} to go`:`${n} to go`; };
const earnedLine = a => a.req.replace(/^Finish /,'You finished ').replace(/^Reach /,'You reached ').replace(/^Do /,'You did ').replace(/^Complete /,'You completed ').replace(/^Record /,'You recorded ').replace(/^Try /,'You tried ').replace(/^Focus /,'You focused ').replace(/^Check in /,'You checked in ').replace(/^Take /,'You took ');
const achTile = a => { const got=S.ach[a.id], v=achValue(a);
  return `<button class="btile ${got?'got':''}" data-a="badge-open" data-id="${a.id}" aria-label="${esc(a.title)}, ${got?'earned':'locked, '+v+' of '+a.target}">${badgeArt(a,!!got)}<span>${esc(a.title)}${!got&&v&&a.target>1?` ${v}/${a.target}`:''}</span></button>`; };
function badgeSheet(id) {
  const a=achById(id); if(!a) return; const got=S.ach[a.id], t=TIERS[a.tier];
  sheet(a.title,`<div class="done-pop"><div class="bstage">${badgeArt(a,!!got,!!got)}</div><p class="eyebrow">${t.name} · ${t.rarity}</p><h3>${esc(a.req)}</h3>
    ${got?`<p class="muted">Earned ${new Date(got).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'})} · +${t.xp} XP</p>`:`${bar(pctTo(a))}<p class="muted">${achValue(a)} of ${a.target}. ${toGo(a)} for +${t.xp} XP.</p>`}</div>`);
}
function viewAchievements() {
  const rank=a=>Object.keys(TIERS).indexOf(a.tier);
  const got=ACHIEVEMENTS.filter(a=>S.ach[a.id]).sort((a,b)=>S.ach[b.id]-S.ach[a.id]||rank(b)-rank(a));
  const locked=ACHIEVEMENTS.filter(a=>!S.ach[a.id]).sort((a,b)=>pctTo(b)-pctTo(a)||rank(a)-rank(b));
  const top=got[0], next=locked[0];
  return `<div class="bhead"><button class="round sm" data-a="back" aria-label="Back">${icon('back')}</button><h1>My badges</h1><small>${got.length} of ${ACHIEVEMENTS.length}</small></div>
  ${top?`<button class="bfeat" data-a="badge-open" data-id="${top.id}">${badgeArt(top,true,true)}<span><em class="t-${top.tier}">Newest · ${TIERS[top.tier].name}</em><b>${esc(top.title)}</b><small>${esc(earnedLine(top))}</small><strong>+${TIERS[top.tier].xp} XP</strong></span></button>`:''}
  ${next?`<button class="bnext" data-a="badge-open" data-id="${next.id}"><span class="row between"><b>Next: ${esc(next.title)}</b><em>${toGo(next)}</em></span>${bar(pctTo(next))}</button>`:''}
  <h3>Collection</h3><div class="bshelf">${[...got,...locked].map(achTile).join('')}</div>`;
}
function badgesWidget(L) {
  const got=ACHIEVEMENTS.filter(a=>S.ach[a.id]).sort((a,b)=>S.ach[b.id]-S.ach[a.id]);
  const show=[...got,...ACHIEVEMENTS.filter(a=>!S.ach[a.id])].slice(0,L?8:4);
  return wcard(`Badges · ${got.length}/${ACHIEVEMENTS.length}`,`<button class="badgebtn" data-a="go" data-v="#achievements" aria-label="Open the achievement collection"><span class="badges">${show.map(a=>`<span>${medal(a,!!S.ach[a.id])}${L?`<small>${esc(a.title)}</small>`:''}</span>`).join('')}</span></button>`,'','#achievements');
}

// ---------- garden: flowers for finished tasks, decorations for badges ----------
const earned = tier => ACHIEVEMENTS.filter(a=>S.ach[a.id]&&(!tier||a.tier===tier)).length;
const GARDEN_BGS=[['day','Day',0,'#cfeeff','#e9f8e4'],['sunset','Sunset',3,'#ffc9a8','#d9b8ee'],['night','Starry night',6,'#2b2458','#5b3f7e'],['bloom','Blossom sky',10,'#ffd6ec','#f3e2ff']];
const DECOR=[['Butterfly','silver'],['Lantern','gold'],['Fountain','platinum'],['Rainbow','legendary']];
const FLOWER=['#e5489a','#8b3fd6','#f2a93b','#ff8fc4','#5aa9e6','#ef6f6c'];
// Moving effects, chosen by the person. Each needs a number of badges.
const GARDEN_FX=[['none','None',0],['petals','Falling petals',2],['fireflies','Fireflies',5],['sparkles','Sparkles',8],['stars','Shooting stars',12]];
function gardenFx() { const k=S.settings.gardenFx; return GARDEN_FX.some(x=>x[0]===k&&earned()>=x[2])?k:'none'; }
function fxSVG() {
  const k=gardenFx(); if (k==='none') return '';
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,(i*47+23)%300+10,(i*31+17)%110+12,(i*0.7%4).toFixed(1))).join('');
  if (k==='petals') return many(12,(i,x,y,d)=>`<ellipse class="fx fall" style="animation-delay:-${d}s" cx="${x}" cy="${y%50+8}" rx="4" ry="2.6" fill="${i%2?'#ff8fc4':'#ffd1e6'}"/>`);
  if (k==='fireflies') return many(11,(i,x,y,d)=>`<g class="fx drift" style="animation-delay:-${d}s"><circle cx="${x}" cy="${y+20}" r="6" fill="#ffe27a" opacity=".35"/><circle cx="${x}" cy="${y+20}" r="2.2" fill="#fff6b0"/></g>`);
  if (k==='sparkles') return many(14,(i,x,y,d)=>`<path class="fx twinkle" style="animation-delay:-${d}s" d="M${x} ${y-6}l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="#fff" stroke="#b264ee" stroke-width=".7"/>`);
  return many(3,(i)=>`<g class="fx shoot" style="animation-delay:${i*1.3}s"><path d="M${60+i*90} ${18+i*9}l-28-12" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="${60+i*90}" cy="${18+i*9}" r="2.6" fill="#fff" stroke="#b264ee"/></g>`);
}
const hasDecor = i => ACHIEVEMENTS.some(a=>S.ach[a.id]&&['bronze','silver','gold','platinum','legendary'].indexOf(a.tier)>=['bronze','silver','gold','platinum','legendary'].indexOf(DECOR[i][1]));
const flowerCount = () => Math.min(14,Math.floor((doneCount()+checkins())/3));
function gardenBg() { const k=S.settings.gardenBg, b=GARDEN_BGS.find(x=>x[0]===k&&earned()>=x[2]); return b||GARDEN_BGS[0]; }
function gardenScene() {
  const p=plant(level()), bg=gardenBg(), n=flowerCount();
  const flowers=Array.from({length:n},(_,i)=>{ const x=i%2?214+(i>>1)*15:106-(i>>1)*15, y=138-(i%3)*6;
    return `<path d="M${x} 158V${y}" stroke="#3f9e70" stroke-width="2.5"/><g fill="${FLOWER[i%FLOWER.length]}">${[0,72,144,216,288].map(r=>`<circle cx="${x}" cy="${y-5}" r="3.6" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="2.6" fill="#ffe27a"/>`; }).join('');
  const d=[`<g transform="translate(70 55)" fill="#ff8fc4"><ellipse cx="-7" cy="0" rx="7" ry="9"/><ellipse cx="7" cy="0" rx="7" ry="9"/><rect x="-1.5" y="-9" width="3" height="18" rx="1.5" fill="#5b2a72"/></g>`,
    `<g transform="translate(268 70)"><path d="M0-20V-8" stroke="#8a5a3b" stroke-width="2"/><path d="M-9-8h18l-3 22h-12z" fill="#ffd166" stroke="#8a5a3b" stroke-width="2"/></g>`,
    `<g transform="translate(34 146)" fill="#9bd4f5"><path d="M-24 0h48l-7 14h-34z" fill="#b9a7c9"/><path d="M0 0q-14-30-18-6M0 0q14-30 18-6M0 0v-26" stroke="#5aa9e6" stroke-width="3" fill="none"/></g>`,
    ['#ef6f6c','#f2a93b','#6cc58a','#5aa9e6','#8b3fd6'].map((c,i)=>`<path d="M${40+i*5} 110A${120-i*5} ${90-i*5} 0 0 1 ${280-i*5} 110" fill="none" stroke="${c}" stroke-width="4" opacity=".75"/>`).join('')];
  const stars=bg[0]==='night'?[[30,30],[80,18],[250,25],[290,45],[190,14],[120,36]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join(''):'';
  return `<svg class="scene" viewBox="0 0 320 170" role="img" aria-label="Your garden with ${n} flowers"><defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[3]}"/><stop offset="1" stop-color="${bg[4]}"/></linearGradient></defs>
    <rect width="320" height="170" rx="22" fill="url(#gsky)"/>${stars}${hasDecor(3)?d[3]:''}<path d="M0 148q80-14 160 0t160 0v22H0z" fill="#8fcf8a"/>
    <g transform="translate(100 56)">${p.svg.replace('<svg class="plant"','<svg width="120" height="104"')}</g>${flowers}${[0,1,2].map(i=>hasDecor(i)?d[i]:'').join('')}${fxSVG()}</svg>`;
}
function viewGarden() {
  const p=plant(level()), e=earned();
  return `<div class="card center">${gardenScene()}<h3>${p.name}</h3><p class="muted">${p.next?'Your plant grows at level '+p.next+'.':'Your plant is fully grown.'} ${flowerCount()<14?'A new flower appears for every 3 tasks and check-ins.':'Your flower bed is full.'}</p></div>
  <div class="card"><h3>Backgrounds</h3><div class="chips">${GARDEN_BGS.map(([k,l,need])=>`<button class="chip ${gardenBg()[0]===k?'on':''}" ${e<need?'disabled':''} data-a="garden-bg" data-v="${k}">${l}${e<need?' · '+need+' badges':''}</button>`).join('')}</div></div>
  <div class="card"><h3>Special effects</h3><div class="chips">${GARDEN_FX.map(([k,l,need])=>`<button class="chip ${gardenFx()===k?'on':''}" aria-pressed="${gardenFx()===k}" ${e<need?'disabled':''} data-a="garden-fx" data-v="${k}">${l}${e<need?' · '+need+' badges':''}</button>`).join('')}</div></div>
  <div class="card"><h3>Decorations</h3><ul class="list">${DECOR.map(([n,tier],i)=>`<li class="item"><span class="round sm">${icon(hasDecor(i)?'sparkle':'lock')}</span><span class="grow"><b>${n}</b><small>${hasDecor(i)?'In your garden':'Earn a '+TIERS[tier].name+' badge or higher'}</small></span></li>`).join('')}</ul></div>
  <p class="muted">Nothing here wilts or disappears if you miss a day.</p>`;
}
