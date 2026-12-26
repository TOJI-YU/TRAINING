// ===== My Plan: long-press to reorder, and circuit exercises grouped together =====
(()=>{
const cards=document.getElementById('cards');if(!cards)return;
el('style',document.head,'#cards li[data-id]{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab}'+
  '#cards li.drag{background:var(--surface-2);outline:2px solid var(--gold);border-radius:8px}.cg h3{color:var(--gold);font-size:15px;margin:12px 0 0}');
let dragging=false;

function row(u,x,text,done,withRest){
  const li=el('li',u);li.dataset.id=x.id;el('span',li,text);
  if(withRest)restBtn(li,x);
  const k=el('button',li,'Delete');k.className='x';k.disabled=!ready;
  k.onclick=()=>{S.ex=S.ex.filter(e=>e.id!==x.id);change()};
  li.oncontextmenu=e=>e.preventDefault();
  li.addEventListener('touchmove',e=>{if(dragging)e.preventDefault()},{passive:false});
  li.onpointerdown=e=>{
    if(!ready||e.button||e.target.closest('button'))return;
    const x0=e.clientX,y0=e.clientY;let on=false;
    const timer=setTimeout(()=>{on=dragging=true;li.classList.add('drag');navigator.vibrate?.(30)},400);
    const move=ev=>{
      if(!on){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)>8)end();return}
      // move only among rows of the same list and the same session
      const rows=[...u.children].filter(r=>r!==li&&r.dataset.group===li.dataset.group);
      for(const r of rows){
        const b=r.getBoundingClientRect();
        if(ev.clientY>b.top&&ev.clientY<b.bottom){u.insertBefore(li,ev.clientY<b.top+b.height/2?r:r.nextSibling);break}
      }
    };
    function end(){
      clearTimeout(timer);removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);
      if(!on)return;on=dragging=false;li.classList.remove('drag');
      done([...u.children].map(r=>r.dataset.id));
    }
    addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end);
  };
  return li;
}
// put the ids in their new order, keeping the places they already occupy
function reorder(arr,ids,idOf){
  const moved=ids.map(id=>arr.find(a=>idOf(a)===id));let i=0;
  return arr.map(a=>ids.includes(idOf(a))?moved[i++]:a);
}

function paint(){
  if(dragging)return;
  cards.querySelectorAll('.cg').forEach(n=>n.remove());
  const uls=cards.querySelectorAll(':scope>ul');
  ORD.filter(training).forEach((d,i)=>{
    const u=uls[i];if(!u)return;u.textContent='';
    const all=forDay(d),circuits=dayCircuits(d),members=new Set(circuits.flatMap(c=>c.ids));
    const two=all.some(x=>sessOf(x)==='pm');
    all.filter(x=>!members.has(x.id)).forEach(x=>{
      const li=row(u,x,(two?(sessOf(x)==='pm'?'🌙 ':'☀️ '):'')+x.n+(x.s?' ('+x.s+')':'')+(x.d==null?' - Every day':''),
        ids=>{S.ex=reorder(S.ex,ids,a=>a.id);save();render()},true);
      li.dataset.group=sessOf(x);
    });
    let after=u;
    circuits.forEach(c=>{
      const xs=c.ids.map(id=>all.find(x=>x.id===id)).filter(Boolean);if(!xs.length)return;
      const box=document.createElement('div');box.className='cg';after.after(box);after=box;
      el('h3',box,/^circuit/i.test(c.name)?c.name:'Circuit: '+c.name);
      const cu=el('ul',box);
      xs.forEach(x=>row(cu,x,x.n,ids=>{
        S.circuits=S.circuits.map(k=>k.id===c.id?{...k,ids:reorder(k.ids,ids,a=>a)}:k);save();render();
      }));
    });
  });
}
const baseRender=render;
render=function(){if(dragging)return;baseRender();paint()};
const baseSave=save;
save=function(){const r=baseSave();setTimeout(paint);return r};
paint();
})();
