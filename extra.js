// ===== New record, monthly summary, daily reminder, offline app =====
function sysMsg(title,lines){
  document.querySelector('.ov')?.remove();
  const o=el('div',document.body);o.className='ov';
  const w=el('div',o);w.className='win';w.setAttribute('role','alertdialog');
  el('h2',w,title);lines.forEach(t=>el('p',w,t));
  const b=el('button',w,'OK');b.onclick=()=>o.remove();b.focus();
}

// New record: compare the set just saved with every earlier set of the same exercise
const baseFinish=finish;
finish=function(x){
  const val=s=>isW(x)?s.kg:s.r;
  const before=doneSets(x).slice();
  const old=Object.values(S.log).flatMap(r=>Object.values(r.data||{}))
    .filter(e=>e.n===x.n&&!!e.w===isW(x)&&(e.u||'reps')===unitOf(x)).flatMap(e=>e.sets);
  const best=Math.max(0,...old.concat(before).map(val));
  baseFinish(x);
  const after=doneSets(x).length?doneSets(x):(rec().data||{})[x.id]?.sets||[];
  if(after.length>before.length&&best>0&&val(after.at(-1))>best)
    sysMsg('NEW RECORD',[x.n,isW(x)?val(after.at(-1))+' kg':fmt(val(after.at(-1)),unitOf(x)),'Previous best: '+(isW(x)?best+' kg':fmt(best,unitOf(x)))]);
};

// Monthly summary on the Exercise Progress page
function monthStats(offset){
  const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-offset);
  const m=key(d).slice(0,7);let days=0,sets=0;
  for(const [k,r] of Object.entries(S.log)){
    if(!k.startsWith(m))continue;
    if(r.done.length)days++;
    sets+=Object.values(r.data||{}).reduce((n,e)=>n+e.sets.length,0);
  }
  return {days,sets};
}
const baseProgress=progress;
progress=function(){
  baseProgress();
  const box=document.getElementById('prog');if(!box)return;
  const now=monthStats(0),last=monthStats(1),sec=document.createElement('section');box.prepend(sec);
  const diff=n=>(n>0?'+':'')+n;
  el('h2',sec,'Monthly Summary');
  el('p',sec,'Training days: '+now.days+' (last month '+last.days+', '+diff(now.days-last.days)+')');
  el('p',sec,'Sets: '+now.sets+' (last month '+last.sets+', '+diff(now.sets-last.sets)+')');
};

// Daily message: once a day, on first open
function todayLines(){
  const d=new Date().getDay(),title=(S.titles||{})[d];
  if(!training(d))return ['Today is '+N[d]+'.','Rest day.'];
  return ['Today is '+N[d]+', a training day'+(title?': '+title:'')+'.',
    forDay(d).map(x=>x.n).join(', ')||'No exercises added yet.'];
}
// the service worker cannot read the app data, so keep a small copy it can use
async function share(){
  if(!ready||!window.caches)return;
  const data={days:S.days||null,titles:S.titles||{}};
  try{await (await caches.open('workout-data')).put('plan.json',new Response(JSON.stringify(data)))}catch(e){}
}
async function background(){
  if(!('Notification' in window)||Notification.permission!=='granted')return;
  try{
    const sw=await navigator.serviceWorker.ready;
    await sw.periodicSync.register('training-day',{minInterval:6*60*60*1000});
  }catch(e){} // not supported or not installed: the site works as usual
}
const baseSave=save;
save=function(){const r=baseSave();share();return r};
async function notify(){
  if(!('Notification' in window)||Notification.permission!=='granted')return;
  const t=todayLines().map(window.tr),opt={body:t.join('\n'),icon:'icon-192.png'};
  try{
    const sw=await navigator.serviceWorker?.getRegistration();
    if(sw)await sw.showNotification('Workout',opt);else new Notification('Workout',opt);
  }catch(e){}
}
const wait=setInterval(()=>{
  if(!ready)return;clearInterval(wait);
  const k=key(new Date());
  try{if(localStorage.getItem('reminded')===k)return;localStorage.setItem('reminded',k)}catch(e){}
  sysMsg('SYSTEM',todayLines());notify();
  if('Notification' in window&&Notification.permission==='default')
    document.querySelector('.ov button').addEventListener('click',async()=>{await Notification.requestPermission();background()});
},200);

// Calendar file: reminds even when the app is closed
function calendarFile(time,tag=''){
  const codes=['SU','MO','TU','WE','TH','FR','SA'],days=S.days||[0,1,2,3,4,5,6];
  if(!days.length){toast('Choose training days first.','error');return}
  const d=new Date();while(!days.includes(d.getDay()))d.setDate(d.getDate()+1);
  const start=key(d).replace(/-/g,'')+'T'+time.replace(':','')+'00';
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Workout//EN','BEGIN:VEVENT','UID:workout-reminder'+tag,
    'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+start,'DURATION:PT1H',
    'RRULE:FREQ=WEEKLY;BYDAY='+days.map(i=>codes[i]).join(','),'SUMMARY:Training day',
    'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Time to train','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=el('a',document.body);a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));
  a.download='training-days.ics';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
const settings=document.getElementById('settings');
if(settings){
  const sec=el('section',settings);el('h2',sec,'Reminders');
  const row=(label,hint)=>{const r=el('div',sec);r.className='setting-row';const t=el('div',r);el('label',t,label);el('p',t,hint).className='hint';return r};
  const n=el('button',row('Notifications','Shows today’s training when you first open the app each day.'),'Enable');n.className='x';
  n.onclick=async()=>{
    if(!('Notification' in window)){toast('This browser does not support notifications.','error');return}
    if(await Notification.requestPermission()==='granted'){toast('Notifications enabled');notify();background()}
    else toast('Notifications are blocked.','error');
  };
  const r=row('Calendar reminder','Adds your training days to the phone calendar. Download again if you change them.');
  const time=el('input',r);time.type='time';time.value='18:00';
  const c=el('button',r,'Add to calendar');c.className='x';c.onclick=()=>{if(ready&&time.value)calendarFile(time.value)};
}

if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
const sync=setInterval(()=>{if(!ready)return;clearInterval(sync);share();background()},200);
