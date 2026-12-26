// ===== Circuits: chain your own exercises and run them round after round =====
(()=>{
const home=document.getElementById('home'),planBox=document.getElementById('plan');
if(!home&&!planBox)return;
const sec=el('section',home||planBox);sec.id='circ';
const list=()=>S.circuits||[];
const byId=id=>S.ex.find(x=>x.id===id);
const items=c=>c.ids.map(byId).filter(Boolean);

function draw(){
  sec.textContent='';el('h2',sec,'Circuits');
  if(!list().length)el('p',sec,'Pick some of your exercises and do them back to back.').className='hint';
  const u=el('ul',sec);
  list().forEach(c=>{
    const xs=items(c),li=el('li',u),t=el('span',li);
    el('b',t,c.name);
    el('div',t,(c.day==null?'':N[c.day]+': ')+(xs.length?xs.map(x=>x.n).join(' → ')+' ('+c.rounds+' rounds)':'Its exercises were deleted.')).className='hint';
    const go=el('button',li,'Start');go.disabled=!ready||!xs.length;go.onclick=()=>run(c);
    const e=el('button',li,'Edit');e.className='x';e.disabled=!ready;e.onclick=()=>build(c);
    const d=el('button',li,'Delete');d.className='x';
    twice(d,'Delete?',()=>{S.circuits=list().filter(i=>i.id!==c.id);save();render()});
  });
  const add=el('button',sec,'+ New circuit');add.className='x';add.disabled=!ready||!S.ex.length;add.onclick=()=>build();
  if(!S.ex.length)el('p',sec,'Add exercises first, then you can build a circuit.').className='hint';
}

function screen(title){
  document.querySelector('.circ-ov')?.remove();
  const o=el('div',document.body);o.className='circ-ov';
  const w=el('div',o);w.className='win';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  el('h2',w,title);return [o,w];
}

// ---- build / edit ----
function build(old){
  const [o,w]=screen(old?'Edit circuit':'New circuit');
  const field=(label,type,val,min,max)=>{
    const i=el('input',el('label',w,label));i.type=type;i.value=val;
    if(type==='number'){i.min=min;i.max=max;i.inputMode='numeric'}else i.maxLength=40;
    return i;
  };
  const name=field('Name','text',old?old.name:'Circuit '+(list().length+1));
  const days=ORD.filter(training),today=new Date().getDay();
  const daySel=el('select',el('label',w,'Day'));
  days.forEach(d=>{el('option',daySel,N[d]).value=d});
  const first=old&&items(old)[0];
  daySel.value=old?.day??first?.d??(days.includes(today)?today:days[0]);
  // تمارين اليوم المختار بس، من غير اللي داخلة في سيركل تانية
  const avail=()=>{const d=Number(daySel.value),taken=new Set(list().filter(c=>c.id!==old?.id&&(c.day==null||c.day===d)).flatMap(c=>c.ids));
    return forDay(d).filter(x=>!taken.has(x.id))};
  let chosen=old?old.ids.filter(id=>avail().some(x=>x.id===id)):[];
  el('p',w,'Tap exercises in the order you want. They move from the day into the circuit.').className='hint';
  const pickBox=el('div',w);pickBox.className='circ-scroll';
  el('p',w,'Order').className='hint';
  const order=el('ul',w);
  function showPick(){
    pickBox.textContent='';
    if(!avail().length)el('p',pickBox,'No exercises on this day.').className='hint';
    avail().forEach(x=>{
      const l=el('label',pickBox),c=el('input',l);c.type='checkbox';c.checked=chosen.includes(x.id);el('span',l,x.n);
      c.onchange=()=>{chosen=c.checked?[...chosen,x.id]:chosen.filter(i=>i!==x.id);showOrder()};
    });
  }
  daySel.onchange=()=>{chosen=[];showPick();showOrder()};
  showPick();
  function showOrder(){
    order.textContent='';
    if(!chosen.length)el('li',order,'Nothing chosen yet.');
    chosen.forEach((id,i)=>{
      const x=byId(id),li=el('li',order);el('span',li,(i+1)+'. '+x.n+'');
      const move=(txt,to,label)=>{const b=el('button',li,txt);b.type='button';b.className='x';b.setAttribute('aria-label',label+' '+x.n);
        b.disabled=to<0||to>=chosen.length;b.onclick=()=>{[chosen[i],chosen[to]]=[chosen[to],chosen[i]];showOrder()}};
      move('↑',i-1,'Move up');move('↓',i+1,'Move down');
    });
  }
  showOrder();
  const rounds=field('Rounds','number',old?.rounds??3,1,20);
  const mode=el('select',el('label',w,'Count by'));
  [['auto','Each exercise as it is'],['reps','Reps'],['time','Time']].forEach(([v,t])=>{el('option',mode,t).value=v});
  mode.value=old?.mode||'auto';
  const target=field('Target reps (for Reps)','number',old?.reps??10,1,100);
  const work=field('Work time for timed exercises (sec)','number',old?.work??30,5,3600);
  const restEx=field('Rest between exercises (sec)','number',old?.restEx??15,0,600);
  const restR=field('Rest between rounds (sec)','number',old?.restRound??90,0,600);
  const msg=el('p',w,'');msg.className='hint';
  const ok=el('button',w,'Save'),no=el('button',w,'Cancel');no.className='x';
  no.onclick=()=>o.remove();
  ok.onclick=()=>{
    const num=(i,min,max)=>Math.min(max,Math.max(min,Math.round(Number(i.value)||0)));
    if(chosen.length<2){msg.textContent='Choose at least 2 exercises.';return}
    const c={id:old?.id||'c'+Date.now().toString(36),day:Number(daySel.value),name:name.value.trim()||'Circuit',ids:chosen,
      rounds:num(rounds,1,20),work:num(work,5,3600),restEx:num(restEx,0,600),restRound:num(restR,0,600),mode:mode.value,reps:num(target,1,100)};
    S.circuits=old?list().map(i=>i.id===old.id?c:i):[...list(),c];
    o.remove();save();render();
  };
  name.focus();
}

// ---- run ----
function run(c){
  const xs=items(c),steps=[],done={},last={};
  for(let r=1;r<=c.rounds;r++)xs.forEach((x,i)=>steps.push({x,r,i}));
  let at=0,timer=null,lock=null;
  navigator.wakeLock?.request('screen').then(l=>lock=l).catch(()=>{});
  sound();T=null;paint();
  const [o,w]=screen(c.name);
  const body=el('div',w);
  const quit=el('button',w,'End circuit');quit.className='x';
  twice(quit,'Click again to end',finishUp);
  const stopClock=()=>{clearInterval(timer);timer=null};
  function countdown(sec,out,end){
    stopClock();const until=Date.now()+sec*1000;
    const tick=()=>{const n=Math.max(0,Math.ceil((until-Date.now())/1000));out.textContent=fmt(n,'seconds');if(!n){stopClock();beep();end()}};
    timer=setInterval(tick,250);tick();
  }
  function restScreen(sec,title){
    if(!sec)return step();
    body.textContent='';
    el('p',body,title).className='hint';
    const clock=el('p',body,'');clock.className='big';
    const s=steps[at];el('p',body,'Next: '+s.x.n+' (round '+s.r+' of '+c.rounds+')');
    el('button',body,'Skip rest').onclick=()=>{stopClock();step()};
    countdown(sec,clock,step);
  }
  function previousKg(x){
    for(const d of Object.keys(S.log).sort().reverse()){
      const e=Object.values(S.log[d].data||{}).find(e=>e.n===x.n&&e.w);
      if(e)return e.sets.at(-1).kg;
    }
    return '';
  }
  const unitFor=x=>c.mode==='reps'?'reps':c.mode==='time'?'seconds':unitOf(x);
  function step(){
    stopClock();body.textContent='';
    const {x,r,i}=steps[at],u=unitFor(x),wt=isW(x),prev=last[x.id];
    el('p',body,'Round '+r+' of '+c.rounds+', exercise '+(i+1)+' of '+xs.length).className='hint';
    el('p',body,x.n).className='big';
    const num=label=>{const n=el('input',el('label',body,label));n.type='number';n.min=0;n.step='any';n.inputMode='decimal';return n};
    const reps=u==='reps'?num('Reps'):null,kg=wt?num('Weight (kg)'):null;
    if(reps)reps.value=prev?.r??(c.mode==='reps'?c.reps:'');
    if(reps&&c.mode==='reps')el('p',body,'Target: '+c.reps+' reps').className='hint';
    if(kg)kg.value=prev?.kg??previousKg(x);
    const clock=reps?null:el('p',body,'');
    const msg=el('p',body,'');msg.className='hint';msg.setAttribute('aria-live','polite');
    const ok=s=>Number(s)>0&&Number(s)<=1000,started=Date.now();
    const complete=secs=>{
      if(reps&&!ok(reps.value)){msg.textContent='Enter your reps.';return}
      if(kg&&!ok(kg.value)){msg.textContent='Enter the weight, then tap Done.';return}
      stopClock();sound();
      const set={r:reps?+reps.value:secs,kg:kg?+kg.value:0};
      last[x.id]=set;(done[x.id]||=[]).push(set);next();
    };
    const elapsed=()=>Math.min(c.work,Math.max(1,Math.round((Date.now()-started)/1000)));
    el('button',body,'Done').onclick=()=>complete(reps?0:elapsed());
    const skip=el('button',body,'Skip');skip.className='x';skip.onclick=()=>{stopClock();next()};
    if(clock){clock.className='big';countdown(c.work,clock,()=>complete(c.work))}
  }
  function next(){
    const round=steps[at].r;at++;
    if(at>=steps.length)return finishUp();
    const newRound=steps[at].r!==round;
    restScreen(newRound?c.restRound:c.restEx,newRound?'Round '+round+' done. Rest':'Rest');
  }
  function finishUp(){
    stopClock();lock?.release().catch(()=>{});
    const r=rec(),data={...r.data},marked=[...r.done];
    let sets=0;
    for(const x of xs){
      const mine=done[x.id];if(!mine)continue;
      sets+=mine.length;
      data[x.id]={n:x.n,w:isW(x),u:unitFor(x),sets:[...(data[x.id]?.sets||[]),...mine]};
      // ticked for today only when every round was completed
      if(mine.length>=c.rounds&&!marked.includes(x.id))marked.push(x.id);
    }
    if(sets)commit(marked,data);
    o.remove();
    sysMsg(at>=steps.length?'CIRCUIT COMPLETE':'CIRCUIT ENDED',[c.name,sets?sets+' sets saved.':'No sets to save.']);
  }
  restScreen(5,'Get ready');
}

const baseRender=render;
render=function(){baseRender();draw()};
draw();
})();
