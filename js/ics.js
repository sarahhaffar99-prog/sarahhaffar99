// Calendar files (.ics): import from Samsung, Google or Outlook, and export everything with a date.
const icsText = v => String(v||'').replace(/\\n/gi,'\n').replace(/\\([,;\\])/g,'$1').trim();
// Wall-clock time in a named zone, turned into a real moment. Unknown zones are read as local time.
function zoned(y,mo,d,h,mi,zone) {
  if (!zone) return new Date(y,mo,d,h,mi);
  try { const want=Date.UTC(y,mo,d,h,mi), fmt=new Intl.DateTimeFormat('en-US',{timeZone:zone,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'});
    const seen=t=>{ const p=Object.fromEntries(fmt.formatToParts(t).map(x=>[x.type,+x.value])); return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute); };
    let t=want-(seen(want)-want); t-=seen(t)-want; return new Date(t); } catch { return new Date(y,mo,d,h,mi); }
}
function icsDate(value, params) {
  const m=/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/.exec(value.trim()); if(!m) return null;
  const [,y,mo,d,h,mi,,z]=m;
  if (h===undefined) return {allDay:true,at:new Date(+y,mo-1,+d)};
  return {allDay:false,at:z?new Date(Date.UTC(+y,mo-1,+d,+h,+mi)):zoned(+y,mo-1,+d,+h,+mi,/TZID="?([^";:]+)/.exec(params)?.[1])};
}
const icsDuration = v => { const m=/P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/.exec(v||''); return m?((+m[1]||0)*10080+(+m[2]||0)*1440+(+m[3]||0)*60+(+m[4]||0))*60000:0; };
function parseICS(text) {
  const lines=text.replace(/\r\n?/g,'\n').replace(/\n[ \t]/g,'').split('\n'), out=[]; let e=null, depth=0;
  for (const line of lines) {
    if (line==='BEGIN:VEVENT') { e={ex:[]}; depth=0; continue; }
    if (!e) continue;
    if (line.startsWith('BEGIN:')) { depth++; continue; }
    if (line.startsWith('END:') && line!=='END:VEVENT') { depth--; continue; }
    if (line==='END:VEVENT') {
      if (e.start) { const len=e.end?e.end.at-e.start.at:e.dur||(e.start.allDay?864e5:36e5);
        out.push({uid:(e.uid||'x'+uid()).replace(/[<>"'&]/g,'_').slice(0,200)+(e.rid?'@'+e.rid:''),base:e.uid||'',rid:e.rid||0,title:(e.title||'(No title)').slice(0,200),where:(e.where||'').slice(0,200),
          start:+e.start.at,len:Math.max(0,len),allDay:e.start.allDay,rrule:e.rrule||'',ex:e.ex,busy:e.transp!=='TRANSPARENT',cancelled:e.status==='CANCELLED'}); }
      e=null; continue;
    }
    if (depth) continue;   // alarms inside an event
    const i=line.search(/:(?=(?:[^"]*"[^"]*")*[^"]*$)/); if(i<0) continue;
    const [name,...ps]=line.slice(0,i).split(';'), v=line.slice(i+1), p=ps.join(';');
    if (name==='UID') e.uid=v.trim(); else if (name==='SUMMARY') e.title=icsText(v); else if (name==='LOCATION') e.where=icsText(v);
    else if (name==='DTSTART') e.start=icsDate(v,p); else if (name==='DTEND') e.end=icsDate(v,p); else if (name==='DURATION') e.dur=icsDuration(v);
    else if (name==='RRULE') e.rrule=v.trim(); else if (name==='EXDATE') v.split(',').forEach(x=>{const d=icsDate(x,p); if(d) e.ex.push(+d.at);});
    else if (name==='RECURRENCE-ID') e.rid=+icsDate(v,p)?.at||0; else if (name==='TRANSP') e.transp=v.trim(); else if (name==='STATUS') e.status=v.trim();
  }
  // a single changed or cancelled occurrence replaces that date in its series
  for (const o of out) if (o.rid) for (const s of out) if (s.rrule && s.base===o.base) s.ex.push(o.rid);
  return out.filter(x=>!x.cancelled);
}
// Start times of one imported event between two moments.
function occurrences(ev, from, to) {
  if (!ev.rrule) return ev.start<to && ev.start+Math.max(ev.len,1)>from ? [ev.start] : [];
  const r=Object.fromEntries(ev.rrule.split(';').map(x=>x.split('='))), every=+r.INTERVAL||1, first=new Date(ev.start), out=[];
  const until=r.UNTIL?+icsDate(r.UNTIL,'')?.at+(r.UNTIL.length===8?864e5-1:0):Infinity, max=+r.COUNT||Infinity, days=r.BYDAY?.split(',');
  const DOW=['SU','MO','TU','WE','TH','FR','SA'], at=d=>{ const x=new Date(d); x.setHours(first.getHours(),first.getMinutes(),0,0); return x; };
  let count=0; const push=d=>{ const t=+d; if(t<ev.start) return true; count++; if(t>until||count>max||t>=to) return false; if(t+Math.max(ev.len,1)>from && !ev.ex.includes(t)) out.push(t); return true; };
  for (let i=0;i<4000;i++) {
    if (r.FREQ==='DAILY') { if(!push(at(addDays(first,i*every)))) break; }
    else if (r.FREQ==='WEEKLY') { const wk=addDays(weekStart(first),i*7*every); let go=true;
      for (let j=0;j<7&&go;j++) { const d=addDays(wk,j); if ((days||[DOW[first.getDay()]]).includes(DOW[d.getDay()])) go=push(at(d)); } if(!go) break; }
    else if (r.FREQ==='MONTHLY') { const m=new Date(first.getFullYear(),first.getMonth()+i*every,1), last=new Date(m.getFullYear(),m.getMonth()+1,0).getDate();
      let day=null; const byday=/^(-?\d)?([A-Z]{2})$/.exec(days?.[0]||'');
      if (byday?.[1]) { const n=+byday[1], all=[]; for(let k=1;k<=last;k++) if(DOW[new Date(m.getFullYear(),m.getMonth(),k).getDay()]===byday[2]) all.push(k); day=n>0?all[n-1]:all[all.length+n]; }
      else { day=+r.BYMONTHDAY||first.getDate(); if(day<0) day=last+1+day; if(day>last) day=null; }
      if (day && !push(at(new Date(m.getFullYear(),m.getMonth(),day)))) break; if(+m>=to) break; }
    else if (r.FREQ==='YEARLY') { if(!push(at(new Date(first.getFullYear()+i*every,first.getMonth(),first.getDate())))) break; }
    else return ev.start<to&&ev.start+ev.len>from?[ev.start]:[];
  }
  return out;
}
function importedEvents(from, to) {
  const out=[];
  for (const ev of S.cal.imported) for (const s of occurrences(ev,from,to)) {
    const startD=new Date(s), endD=ev.allDay?addDays(startD,Math.max(1,Math.round(ev.len/864e5))):new Date(s+ev.len);
    out.push({id:'imp:'+ev.uid+':'+s,uid:ev.uid,title:ev.title,start:ev.allDay?dkey(startD):startD.toISOString(),end:ev.allDay?dkey(endD):endD.toISOString(),allDay:ev.allDay,where:ev.where,link:'',busy:ev.busy,cal:'Imported file',imported:true});
  }
  return out;
}
// Google events plus imported ones. An event present in both is shown once.
function allEvents() {
  const lo=+addDays(parseKey(dkey()),-35), hi=+addDays(parseKey(dkey()),120);
  const seenKey=e=>e.title+'|'+Number(evStart(e)), have=new Set(S.cal.events.map(seenKey));
  return [...S.cal.events,...importedEvents(lo,hi).filter(e=>!have.has(seenKey(e)))].sort((a,b)=>evStart(a)-evStart(b));
}
function importICSFile(file) {
  if (file.size>3e6) return toast('That file is too large (over 3 MB).');
  file.text().then(text=>{
    if (!text.includes('BEGIN:VCALENDAR')) return toast('That is not a calendar (.ics) file.');
    const found=parseICS(text); if (!found.length) return toast('No events found in that file.');
    const map=new Map(S.cal.imported.map(e=>[e.uid,e])); let fresh=0;
    for (const e of found) { if(!map.has(e.uid)) fresh++; map.set(e.uid,e); }
    S.cal.imported=[...map.values()].slice(-2000);
    commit(`Imported ${found.length} events (${fresh} new)`);
  }).catch(()=>toast('Could not read that file.'));
}
function exportAllICS() {
  const esc=v=>String(v).replace(/\\/g,'\\\\').replace(/[,;]/g,m=>'\\'+m).replace(/\r?\n/g,'\\n');
  const utc=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  // times are written as local wall-clock time, so repeats stay at the same hour through clock changes
  const ev=(id,title,start,end,allDay,extra=[])=>['BEGIN:VEVENT','UID:'+id+'@donext','DTSTAMP:'+utc(Date.now()),allDay?'DTSTART;VALUE=DATE:'+stamp(new Date(start)).slice(0,8):'DTSTART:'+stamp(new Date(start)),allDay?'DTEND;VALUE=DATE:'+stamp(new Date(end)).slice(0,8):'DTEND:'+stamp(new Date(end)),'SUMMARY:'+esc(title),...extra,'END:VEVENT'];
  const items=[];
  for (const t of S.tasks) if (!t.doneAt && t.date) { const s=parseKey(t.date,t.time||'00:00'); items.push(ev(t.id,t.name,s,t.time?+s+(t.est||30)*60000:addDays(s,1),!t.time,rrule(t)?['RRULE:'+rrule(t)]:[])); }
  for (const e of allEvents().filter(e=>evEnd(e)>addDays(new Date(),-1))) items.push(ev(slug(e.id).slice(0,80),e.title,evStart(e),evEnd(e),e.allDay,e.where?['LOCATION:'+esc(e.where)]:[]));
  for (const r of S.reminders) if (r.enabled && !r.auto && dueAt(r)) items.push(ev(r.id,r.title,calStart(r),+calStart(r)+6e5,false,[...(rrule(r)?['RRULE:'+rrule(r)]:[]),'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:'+esc(r.title),'END:VALARM']));
  if (!items.length) return toast('Nothing with a date to export yet.');
  download('nextmark-calendar.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NextMark//EN',...items.flat(),'END:VCALENDAR'].join('\r\n'),'text/calendar');
  toast(items.length+' items exported. Open the file and choose your calendar.');
}
function calendarFilesCard() {
  const n=S.cal.imported.length;
  return `<div class="card"><h3>Samsung Calendar and other files</h3><p class="muted">Files are a one-time copy, not live sync. Changes made later on either side don’t carry over until you import or export again.</p>
    <label class="btn wide">Import a calendar file (.ics)<input type="file" id="icsin" accept=".ics,text/calendar" hidden></label>
    <button class="btn wide" data-a="ics-export">Export tasks and events (.ics)</button>
    ${n?`<p class="muted">${n} imported ${n===1?'entry':'entries'}.</p><button class="link" data-a="ics-clear">Remove imported events</button>`:''}
    <details><summary>How to use it on your Galaxy</summary><ol class="steps"><li><b>Samsung Calendar to NextMark:</b> if your version offers it, export events to an .ics file (Calendar settings, then Manage calendars or Import/Export). If it doesn’t, share a single event as a file, or use Google Calendar.</li><li><b>NextMark to Samsung Calendar:</b> tap Export, open the downloaded file and choose Samsung Calendar.</li><li><b>Live two-way:</b> save events to your Google account in Samsung Calendar and connect Google Calendar above.</li></ol></details></div>`;
}
