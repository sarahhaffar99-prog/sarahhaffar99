// Short optional introduction. Shown once to new users; anyone can replay it from More.
const TOUR=[['tasks','Create tasks','Tap “New task”. NextMark picks how to track progress from the name, and you can change it under More options. On a phone, swipe a task right to finish it, or left to show Delete.'],
  ['sparkle','Earn XP','Finishing tasks, habits, activities and focus time gives XP. 100 XP is one level.'],
  ['star','Daily quests','Four small goals each day. They tick by themselves, or tap the circle. They reset at midnight.'],
  ['lock','Unlock widgets','XP opens new widgets. In Widgets, “Show my next reward” tells you what you’re working toward.'],
  ['grip','Rearrange','Hold a widget and drag it. In arrange mode, resize with the corner handle or S, M, L.'],
  ['discover','Discover','Pick your time and energy and get one suggestion. Like or dislike to teach it.'],
  ['clock','Focus timer','Choose any length. It stays accurate if you switch apps, and a small pill shows it’s running.'],
  ['trophy','Badges and garden','Real progress earns badges, and they decorate your garden. Nothing is lost if you miss a day.']];
function tour(i=0) {
  const [ic,title,text]=TOUR[i], last=i===TOUR.length-1;
  sheet('How NextMark works',`<div class="done-pop" data-step="${i}"><div class="emoji">${icon(ic)}</div><h2>${title}</h2><p>${text}</p><p class="dots" aria-label="Step ${i+1} of ${TOUR.length}">${TOUR.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</p></div>
    <button class="btn primary wide" data-a="tour" data-v="${last?-1:i+1}">${last?'Start using NextMark':'Next'}</button>${last?'':'<button class="btn wide" data-a="close">Skip</button>'}`);
}
