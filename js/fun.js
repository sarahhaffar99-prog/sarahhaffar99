// The colourful header, XP rewards, celebrations and the newest widgets.
const nextGift = () => Object.entries(WIDGETS).filter(([k])=>!unlocked(k)).sort((a,b)=>a[1].xp-b[1].xp)[0];
const skyOf = h => h<5||h>=20?'night':h<11?'morning':h<17?'day':'evening';
// Your photo if you chose one, otherwise your initial.
const avatarHTML = () => S.settings.avatar?`<img class="avimg" src="${esc(S.settings.avatar)}" alt="">`:S.settings.name?esc([...S.settings.name][0].toUpperCase()):icon('user');
// Cut to a centred square and shrunk, so it stays small to save and sync.
async function setAvatar(file) {
  try {
    const bmp=await createImageBitmap(file), side=Math.min(bmp.width,bmp.height), c=document.createElement('canvas');
    c.width=c.height=320;
    const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,320,320); g.drawImage(bmp,(bmp.width-side)/2,(bmp.height-side)/2,side,side,0,0,320,320);
    S.settings.avatar=c.toDataURL('image/jpeg',.82); commit('Profile picture saved');
  } catch { toast('That picture could not be added.'); }
}
function heroHTML() {
  const h=new Date().getHours(), g=S.settings.greeting?esc(S.settings.greeting):h<5?'Up late':h<12?'Good morning':h<18?'Good afternoon':'Good evening', n=S.settings.name, sky=skyOf(h);
  const xp=totalXP(), pct=xp%100;
  return `<div class="hero-top ${sky}">
  <div class="greet"><div><p>${new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</p><h1>${g}${n?',<br>'+esc(n):''}</h1></div>
  <div class="hbtns"><button class="round" data-a="go" data-v="#settings" aria-label="Your profile and settings">${avatarHTML()}</button><button class="round" data-a="more" aria-label="More">${icon('more')}</button></div></div>
  ${extrasOn()?`<button class="xp" data-a="widgets" aria-label="Level ${level()}, ${pct} of 100 XP to the next level. Open widgets"><b>Level ${level()}</b><span class="xpbar"><i style="width:${pct}%"></i></span><small>${pct}/100 XP</small></button>`:''}</div><div class="shortcuts">${[['#calendar','calendar','Calendar'],['#notes','note','Notes'],['#planner','tasks','Planner'],['#focus','clock','Focus']].map(([h,i,n])=>`<button data-a="go" data-v="${h}">${icon(i)}<span>${n}</span></button>`).join('')}</div>`;
}
// The road of gifts, shown at the top of the Widgets sheet.
function giftRoad() {
  const xp=totalXP();
  return `<div class="road">${Object.entries(WIDGETS).filter(([,w])=>w.xp).sort((a,b)=>a[1].xp-b[1].xp).map(([k,w])=>`<div class="stop ${unlocked(k)?'got':''}"><span>${icon(unlocked(k)?w.icon:'lock')}</span><b>${w.xp}</b><small>${unlocked(k)?'Opened':Math.max(0,w.xp-xp)+' to go'}</small></div>`).join('')}</div>`;
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function floatXP(n) {
  const el=document.createElement('div'); el.className='floatxp'; el.textContent='+'+n+' XP'; document.body.append(el); setTimeout(()=>el.remove(),1500);
}
function confetti() {
  if (calm()) return;
  const colors=['#8b3fd6','#e5489a','#c9a2ff','#ff9ecb','#f5d6ff'];
  for (let i=0;i<46;i++) {
    const p=document.createElement('i'); p.className='confetti'; p.style.left=Math.random()*100+'vw'; p.style.background=colors[i%colors.length]; document.body.append(p);
    p.animate([{transform:'translateY(0) rotate(0)',opacity:1},{transform:`translate(${(Math.random()-.5)*160}px,${innerHeight*.8}px) rotate(${Math.random()*720}deg)`,opacity:0}],{duration:1100+Math.random()*900,easing:'cubic-bezier(.2,.6,.4,1)'}).onfinish=()=>p.remove();
  }
}

// ---------- newest widgets ----------
function plant(lv) {
  const stage=lv<2?0:lv<4?1:lv<7?2:lv<11?3:4;
  const leaf=(x,y,r,c='#4fbf8b')=>`<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`;
  const art=[`<ellipse cx="60" cy="86" rx="7" ry="5" fill="#8a5a3b"/>`,
    `<path d="M60 88V68" stroke="#3f9e70" stroke-width="4"/>${leaf(51,68,30)}${leaf(69,66,-30)}`,
    `<path d="M60 88V44" stroke="#3f9e70" stroke-width="5"/>${leaf(50,72,30)}${leaf(70,62,-30)}${leaf(49,52,35)}${leaf(68,44,-40)}`,
    `<path d="M60 88V46" stroke="#8a5a3b" stroke-width="8"/><g fill="#4fbf8b"><circle cx="60" cy="34" r="22"/><circle cx="41" cy="46" r="15"/><circle cx="79" cy="46" r="15"/></g>`,
    `<path d="M60 88V44" stroke="#8a5a3b" stroke-width="9"/><g fill="#45b07f"><circle cx="60" cy="30" r="26"/><circle cx="36" cy="45" r="18"/><circle cx="84" cy="45" r="18"/></g><g fill="#ff9fb2"><circle cx="48" cy="24" r="4"/><circle cx="72" cy="34" r="4"/><circle cx="35" cy="46" r="4"/><circle cx="86" cy="48" r="4"/><circle cx="60" cy="44" r="4"/></g>`][stage];
  return {svg:`<svg class="plant" viewBox="0 0 120 104" role="img" aria-label="Your plant, stage ${stage+1} of 5">${art}<path d="M38 87h44l-5 15H43z" fill="#e58f6a"/></svg>`,
    name:['Seed','Sprout','Sapling','Young tree','Blossoming tree'][stage], next:[2,4,7,11,0][stage]};
}
const doneCount = () => S.tasks.filter(t=>t.doneAt).length;
const checkins = () => S.habits.reduce((a,h)=>a+Object.values(h.log).filter(v=>v==='done').length,0);
function funWidget(key,size) {
  const L=size==='large', d=dkey();
  if (key==='garden') { const p=plant(level()); return wcard('My garden',`<button class="garden ${L?'wide':''} gbtn" data-a="go" data-v="#garden">${L?gardenScene():p.svg}<span><b>${p.name}</b><small>${p.next?'Grows at level '+p.next:'Fully grown'}</small></span></button>`,'mint'); }
  if (key==='quick') return wcard('I have…',`<div class="quick">${[5,15,30,60].map(m=>`<button data-a="quick" data-v="${m}"><b>${m}</b><small>min</small></button>`).join('')}</div>`,'sun');
  if (key==='dayact') { const pool=LIBRARY.filter(x=>shownFor(S,x)), a=pool[(Math.floor(+parseKey(d)/864e5)*37)%pool.length];
    return `<button class="card w center peach" data-a="act-open" data-id="${a.id}"><span class="round">${emojiFor(a.category)}</span><small>Activity of the day</small><b>${esc(a.name)}</b><small>${a.mins} min</small></button>`; }
  if (key==='badges') return badgesWidget(L);
  if (key==='saved') { const l=byIds(S.saved).slice(0,L?5:2);
    return wcard('Saved for later',l.length?l.map(a=>`<button class="wrow" data-a="act-open" data-id="${a.id}"><span>${esc(a.name)}</span></button>`).join(''):'<p class="muted">Tap “Save for later” on an activity.</p>'); }
  if (key==='month') return wcard('Last 5 weeks',`<div class="heat">${Array.from({length:35},(_,i)=>{const day=addDays(parseKey(d),i-34),s=dayScore(S,dkey(day)).score||0;return `<i style="--a:${s?Math.max(.25,s/100):0}" title="${dkey(day)}: ${s}%"></i>`}).join('')}</div><small class="muted">Darker means a higher score</small>`);
  if (key==='reading') { const n=S.reading[d]||0; return wcard('Reading',`<strong class="huge">${n}</strong><small>pages today</small><div class="row"><button class="btn small" data-a="reading" data-v="-1" aria-label="Remove a page">−</button><button class="btn small" data-a="reading" data-v="5">+5</button></div>`,'center'); }
  if (key==='sleep') { const n=S.sleep[d]||0; return wcard('Sleep',`<strong class="huge">${n}</strong><small>hours last night</small><div class="row"><button class="btn small" data-a="sleep" data-v="-1" aria-label="One hour less">−</button><button class="btn small" data-a="sleep" data-v="1" aria-label="One hour more">+</button></div>`,'center night'); }
  return null;
}
