// ===== تمارين جاهزة للمبتدئين =====
(()=>{
const root=document.getElementById('ready');if(!root)return;
const L=t=>t.split(',');
// لكل هدف: دفع، سحب، رجل، بطن | الجولات، العدات، الثواني، الراحة
const BW={
'عام':[L('Incline Push-Up,Knee Push-Up,Bench Dips'),L('Australian Pull-Up,Scapular Pull-Up,Dead Hang'),L('Squat,Reverse Lunge,Glute Bridge'),L('Plank,Dead Bug'),3,'8–12','20–30',60],
'تحمل':[L('Push-Up,Incline Push-Up,Bench Dips'),L('Australian Pull-Up,Scapular Pull-Up,Dead Hang'),L('Squat,Walking Lunge,Calf Raises'),L('Mountain Climbers,Plank'),3,'15–20','30–45',45],
'قوة':[L('Push-Up,Dips,Pike Push-Up'),L('Negative Pull-Up,Australian Pull-Up,Dead Hang'),L('Bulgarian Split Squat,Squat,Single-Leg Glute Bridge'),L('Hollow Body Hold,Lying Leg Raise'),4,'4–6','15–30',120],
'مهارة':[L('Wall Handstand Hold,Pike Push-Up,Frog Stand'),L('Scapular Pull-Up,Australian Pull-Up,Dead Hang'),L('Squat,Cossack Squat,Split Squat'),L('Tuck L-Sit,Hollow Body Hold'),4,'5–8','10–20',90]};
const IR={'مبتدئ حديد':[L('Machine Chest Press,Dumbbell Shoulder Press,Triceps Pushdown'),L('Lat Pulldown,Seated Cable Row,Dumbbell Curl'),L('Leg Press,Goblet Squat,Seated Leg Curl'),L('Cable Crunch,Pallof Press'),3,'8–12','20–30',90]};
const HOLD=/Hang|Plank|Hold|Frog Stand|L-Sit/;
function build([push,pull,legs,core,sets,reps,secs,rest],n){
  const mk=list=>list.map(x=>[x,sets+' sets, '+(HOLD.test(x)?'time '+secs+' seconds':'reps '+reps)]);
  const full=i=>['جسم كامل',mk([push[i],pull[i],legs[i],core[i%2]])];
  const up=['علوي',mk([...push.slice(0,2),...pull.slice(0,2)])],low=['رجل وبطن',mk([...legs,core[0]])];
  const P=['دفع',mk(push)],Q=['سحب',mk(pull)];
  return {rest,days:{2:[full(0),full(1)],3:[full(0),full(1),full(2)],4:[up,low,up,low],
    5:[up,low,['بطن خفيف',mk(core)],up,low],6:[P,Q,low,P,Q,low]}[n]};
}
const note=el('section',root);el('h2',note,'ملاحظة');
el('p',note,'دي مش خطة تمرين أساسية، دي مجرد بداية للمبتدئين، ومش شرط تكون مناسبة ليك أنت.');
const plans=root.dataset.kind==='bw'?BW:IR;
for(const n of [2,3,4,5,6]){
  const sec=el('section',root);el('h2',sec,'تمرين '+n+(n===2?' (يومين)':' أيام'));
  if(n>4)el('p',sec,'عدد كبير على مبتدئ: خد الأيام دي خفيفة.').className='hint';
  for(const [name,def] of Object.entries(plans)){
    const p=build(def,n),d=el('details',sec);d.style.margin='10px 0';
    el('summary',d,name+' · راحة '+p.rest+' ثانية').style.cursor='pointer';
    p.days.forEach(([t,xs],i)=>{el('h3',d,'اليوم '+(i+1)+': '+t);const u=el('ul',d);u.dir='ltr';xs.forEach(([x,s])=>el('li',u,x+' ('+s+')'))});
    const start=el('button',d,'استخدم الخطة'),box=el('div',d);box.hidden=true;
    el('p',box,'اختار '+n+' أيام:');const row=el('div',box);row.className='days';
    const checks=ORD.map(i=>{const l=el('label',row),c=el('input',l);c.type='checkbox';c.value=i;el('span',l,' '+N[i]);return c});
    const make=el('button',box,'أنشئ الخطة'),msg=el('p',box,'');msg.className='hint';
    let sure=false;
    start.onclick=()=>{box.hidden=false;start.hidden=true};
    row.onchange=()=>{sure=false;msg.textContent=''};
    make.onclick=()=>{
      const days=checks.filter(c=>c.checked).map(c=>+c.value);
      if(!ready)return;
      if(days.length!==n){msg.textContent='لازم تختار '+n+' أيام بالظبط.';return}
      if(S.ex.length&&!sure){sure=true;msg.textContent='ده هيمسح تمارينك الحالية (السجل القديم هيفضل). دوس تاني للتأكيد.';return}
      S.days=days;S.titles={};S.ex=[];
      days.forEach((day,i)=>{const [t,xs]=p.days[i];S.titles[day]=t;
        xs.forEach(([x,s],j)=>S.ex.push({id:'r'+Date.now().toString(36)+i+'-'+j,n:x,s,d:day,p:'am',w:HEAVY.has(x)}))});
      rest.value=p.rest;rest.onchange();save();render();sure=false;
      msg.textContent='الخطة اتعملت. هتلاقيها في My Plan.';
    };
  }
}
})();
