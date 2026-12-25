// ===== Circuits: chain your own exercises and run them round after round =====
(()=>{
const home=document.getElementById('home'),planBox=document.getElementById('plan');
if(!home&&!planBox)return;
const sec=el('section',home||planBox);sec.id='circ';
const list=()=>S.circuits||[];
const byId=id=>S.ex.find(x=>x.id===id);
const items=c=>c.ids.map(byId).filter(Boolean);
const dayName=x=>x.d==null?'Every day':N[x.d];

function draw(){
  sec.textContent='';el('h2',sec,'Circuits');
  if(!list().length)el('p',sec,'Pick some of your exercises and do them back to back.').className='hint';
  const u=el('ul',sec);
  list().forEach(c=>{
    const xs=items(c),li=el('li',u),t=el('span',li);
    el('b',t,c.name);
    el('div',t,xs.length?xs.map(x=>x.n+' '+goal(modeOf(c,x))).join(window.LANG==='ar'?' ← ':' → ')+' ('+c.rounds+' rounds)':'Its exercises were deleted.').className='hint';
    const go=el('button',li,'Start');go.disabled=!ready||!xs.length;go.onclick=()=>run(c);
    const e=el('button',li,'Edit');e.className='x';e.disabled=!ready;e.onclick=()=>build(c);
    const d=el('button',li,'Delete');d.className='x';
    twice(d,'Delete?',()=>{S.circuits=list().filter(i=>i.id!==c.id);save();draw()});
  });
  const add=el('button',sec,'+ New circuit');add.className='x';add.disabled=!ready||!S.ex.length;add.onclick=()=>build();
  if(!S.ex.length)el('p',sec,'Add exercises first, then you can build a circuit.').className='hint';
}

// each exercise in a circuit is done either for reps or for time
const modeOf=(c,x)=>c?.modes?.[x.id]||(unitOf(x)==='seconds'?{u:'seconds',v:c?.work??30}:{u:'reps',v:10});
const goal=m=>m.u==='reps'?m.v+' reps':m.v+' sec';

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
  let chosen=old?items(old).map(x=>x.id):[];
  const modes={};
  el('p',w,'Tap exercises in the order you want to do them.').className='hint';
  const pickBox=el('div',w);pickBox.className='circ-scroll';
  el('p',w,'Order, and reps or time for each exercise').className='hint';
  const order=el('ul',w);order.className='circ-order';
  const checks={};
  [...ORD,null].forEach(d=>{
    const xs=S.ex.filter(x=>(x.d??null)===d);if(!xs.length)return;
    el('p',pickBox,d===null?'Every day':N[d]).className='circ-day';
    xs.forEach(x=>{
      const l=el('label',pickBox),c=el('input',l);c.type='checkbox';c.checked=chosen.includes(x.id);el('span',l,x.n);checks[x.id]=c;
      c.onchange=()=>{chosen=c.checked?[...chosen,x.id]:chosen.filter(i=>i!==x.id);showOrder()};
    });
  });
  function showOrder(){
    order.textContent='';
    if(!chosen.length)el('li',order,'Nothing chosen yet.');
    chosen.forEach((id,i)=>{
      const x=byId(id),li=el('li',order);el('span',li,(i+1)+'. '+x.n+' ('+dayName(x)+')');
      const move=(txt,to,label)=>{const b=el('button',li,txt);b.type='button';b.className='x';b.setAttribute('aria-label',label+' '+x.n);
        b.disabled=to<0||to>=chosen.length;b.onclick=()=>{[chosen[i],chosen[to]]=[chosen[to],chosen[i]];showOrder()}};
      move('↑',i-1,'Move up');move('↓',i+1,'Move down');
      const m=modes[id]||={...modeOf(old,x)},line=el('div',li);line.className='circ-mode';
      const sel=el('select',line);sel.setAttribute('aria-label','Reps or time: '+x.n);
      el('option',sel,'Reps').value='reps';el('option',sel,'Time (sec)').value='seconds';sel.value=m.u;
      const v=el('input',line);v.type='number';v.min=1;v.max=m.u==='reps'?1000:3600;v.inputMode='numeric';v.value=m.v;v.setAttribute('aria-label','Target: '+x.n);
      v.oninput=()=>m.v=v.value;
      sel.onchange=()=>{m.u=sel.value;m.v=m.u==='reps'?10:30;showOrder()};
    });
  }
  showOrder();
  const rounds=field('Rounds','number',old?.rounds??3,1,20);
  const restEx=field('Rest between exercises (sec)','number',old?.restEx??0,0,600);
  el('p',w,'0 means superset: go straight to the next exercise.').className='hint';
  const restR=field('Rest between rounds (sec)','number',old?.restRound??90,0,600);
  const msg=el('p',w,'');msg.className='hint';
  const ok=el('button',w,'Save'),no=el('button',w,'Cancel');no.className='x';
  no.onclick=()=>o.remove();
  ok.onclick=()=>{
    const num=(i,min,max)=>Math.min(max,Math.max(min,Math.round(Number(i.value)||0)));
    if(chosen.length<2){msg.textContent='Choose at least 2 exercises.';return}
    const picked={};
    for(const id of chosen){
      const m=modes[id],v=Math.round(Number(m.v));
      if(!(v>=1&&v<=(m.u==='reps'?1000:3600))){msg.textContent='Enter reps or time for every exercise.';return}
      picked[id]={u:m.u,v};
    }
    const c={modes:picked,id:old?.id||'c'+Date.now().toString(36),name:name.value.trim()||'Circuit',ids:chosen,
      rounds:num(rounds,1,20),restEx:num(restEx,0,600),restRound:num(restR,0,600)};
    S.circuits=old?list().map(i=>i.id===old.id?c:i):[...list(),c];
    o.remove();save();draw();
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
  function step(){
    stopClock();body.textContent='';
    const {x,r,i}=steps[at],m=modeOf(c,x),u=m.u,wt=isW(x),prev=last[x.id];
    el('p',body,'Round '+r+' of '+c.rounds+', exercise '+(i+1)+' of '+xs.length).className='hint';
    el('p',body,x.n).className='big';
    const num=label=>{const n=el('input',el('label',body,label));n.type='number';n.min=0;n.step='any';n.inputMode='decimal';return n};
    el('p',body,'Target: '+goal(m)).className='hint';
    let reps=null;
    if(u==='reps'){
      // rep counter: starts at the target, adjust if you did more or fewer
      const line=el('div',body);line.className='circ-count';
      const minus=el('button',line,'−');reps=el('input',line);const plus=el('button',line,'+');
      reps.type='number';reps.min=0;reps.inputMode='numeric';reps.value=prev?.r??m.v;reps.setAttribute('aria-label','Reps');
      minus.className=plus.className='x';minus.setAttribute('aria-label','One rep less');plus.setAttribute('aria-label','One rep more');
      minus.onclick=()=>reps.value=Math.max(0,Number(reps.value)-1);plus.onclick=()=>reps.value=Number(reps.value)+1;
    }
    const kg=wt?num('Weight (kg)'):null;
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
    const elapsed=()=>Math.min(m.v,Math.max(1,Math.round((Date.now()-started)/1000)));
    el('button',body,'Done').onclick=()=>complete(reps?0:elapsed());
    const skip=el('button',body,'Skip');skip.className='x';skip.onclick=()=>{stopClock();next()};
    if(clock){clock.className='big';countdown(m.v,clock,()=>complete(m.v))}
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
      // reps and seconds are kept in separate entries so progress never mixes them
      const u=modeOf(c,x).u,k=data[x.id]&&(data[x.id].u||'reps')!==u?x.id+':'+u:x.id;
      data[k]={n:x.n,w:isW(x),u,sets:[...(data[k]?.sets||[]),...mine]};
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
