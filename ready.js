// ===== تمارين جاهزة للمبتدئين =====
(()=>{
const root=document.getElementById('ready');if(!root)return;
const L=t=>t.split(',');
// لكل هدف: دفع، سحب، رجل، بطن | الجولات، العدات، الثواني، الراحة
const BW={
'General':[L('Incline Push-Up,Knee Push-Up,Bench Dips'),L('Australian Pull-Up,Scapular Pull-Up,Dead Hang'),L('Squat,Reverse Lunge,Glute Bridge'),L('Plank,Dead Bug'),3,'8–12','20–30',60],
'Endurance':[L('Push-Up,Incline Push-Up,Bench Dips'),L('Australian Pull-Up,Scapular Pull-Up,Dead Hang'),L('Squat,Walking Lunge,Calf Raises'),L('Mountain Climbers,Plank'),3,'15–20','30–45',45],
'Strength':[L('Push-Up,Dips,Pike Push-Up'),L('Negative Pull-Up,Australian Pull-Up,Dead Hang'),L('Bulgarian Split Squat,Squat,Single-Leg Glute Bridge'),L('Hollow Body Hold,Lying Leg Raise'),4,'4–6','15–30',120],
'Skill':[L('Wall Handstand Hold,Pike Push-Up,Frog Stand'),L('Scapular Pull-Up,Australian Pull-Up,Dead Hang'),L('Squat,Cossack Squat,Split Squat'),L('Tuck L-Sit,Hollow Body Hold'),4,'5–8','10–20',90]};
const IR={'Beginner Weights':[L('Machine Chest Press,Dumbbell Shoulder Press,Triceps Pushdown'),L('Lat Pulldown,Seated Cable Row,Dumbbell Curl'),L('Leg Press,Goblet Squat,Seated Leg Curl'),L('Cable Crunch,Pallof Press'),3,'8–12','20–30',90]};
const HOLD=/Hang|Plank|Hold|Frog Stand|L-Sit/;
function build([push,pull,legs,core,sets,reps,secs,rest],n){
  const mk=list=>list.map(x=>[x,sets+' sets, '+(HOLD.test(x)?'time '+secs+' seconds':'reps '+reps)]);
  const full=i=>['Full body',mk([push[i],pull[i],legs[i],core[i%2]])];
  const up=['Upper body',mk([...push.slice(0,2),...pull.slice(0,2)])],low=['Legs and core',mk([...legs,core[0]])];
  const P=['Push',mk(push)],Q=['Pull',mk(pull)];
  return {rest,days:{2:[full(0),full(1)],3:[full(0),full(1),full(2)],4:[up,low,up,low],
    5:[up,low,['Light core',mk(core)],up,low],6:[P,Q,low,P,Q,low]}[n]};
}
const note=el('section',root);el('h2',note,'Note');
el('p',note,'This is not a main training program. It is only a starting point for beginners and may not suit you.');
const plans=root.dataset.kind==='bw'?BW:IR;
for(const n of [2,3,4,5,6]){
  const sec=el('section',root);el('h2',sec,n+' Days per Week');
  if(n>4)el('p',sec,'This is a lot for a beginner: keep these days light.').className='hint';
  for(const [name,def] of Object.entries(plans)){
    const p=build(def,n),d=el('details',sec);d.style.margin='10px 0';
    el('summary',d,name+' · Rest '+p.rest+' seconds').style.cursor='pointer';
    p.days.forEach(([t,xs],i)=>{el('h3',d,'Day '+(i+1)+': '+t);const u=el('ul',d);xs.forEach(([x,s])=>el('li',u,x+' ('+s+')'))});
    const start=el('button',d,'Use this plan'),box=el('div',d);box.hidden=true;
    el('p',box,'Choose '+n+' days:');const row=el('div',box);row.className='days';
    const checks=ORD.map(i=>{const l=el('label',row),c=el('input',l);c.type='checkbox';c.value=i;el('span',l,' '+N[i]);return c});
    const make=el('button',box,'Create plan'),msg=el('p',box,'');msg.className='hint';
    let sure=false;
    start.onclick=()=>{box.hidden=false;start.hidden=true};
    row.onchange=()=>{sure=false;msg.textContent=''};
    make.onclick=()=>{
      const days=checks.filter(c=>c.checked).map(c=>+c.value);
      if(!ready)return;
      if(days.length!==n){msg.textContent='Choose exactly '+n+' days.';return}
      if(S.ex.length&&!sure){sure=true;msg.textContent='This replaces your current exercises (your history stays). Click again to confirm.';return}
      S.days=days;S.titles={};S.ex=[];
      days.forEach((day,i)=>{const [t,xs]=p.days[i];S.titles[day]=t;
        xs.forEach(([x,s],j)=>S.ex.push({id:'r'+Date.now().toString(36)+i+'-'+j,n:x,s,d:day,p:'am',w:HEAVY.has(x)}))});
      rest.value=p.rest;rest.onchange();save();render();sure=false;
      msg.textContent='Plan created. You will find it in My Plan.';
    };
  }
}
})();
