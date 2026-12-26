const ghosts={};
const $=id=>document.getElementById(id)||ghosts[id]||(ghosts[id]=(()=>{const e=document.createElement(/^day(I|M|C|S|F|Sel)?$/.test(id)?'select':'div');if(id==='bar')e.appendChild(document.createElement('div'));return e})());
document.body.insertAdjacentHTML('beforeend',`<div id="dayBox" hidden><section style="direction:ltr" role="dialog" aria-modal="true" aria-labelledby="dayT">
<h2 id="dayT"></h2><div id="sessPick"><button type="button" class="dayb" id="goAm">☀️ Morning Training</button><button type="button" class="dayb" id="goPm">🌙 Evening Training</button></div>\n<div id="sessBox"><button type="button" class="x" id="sessBack">Back</button><label>Alarm time <input type="time" id="alTime"></label> <button type="button" class="x" id="alCal">Add to phone calendar</button><p class="hint">This alarm works while the site is open. When it is closed, use the calendar.</p><ul id="dayList"></ul>
<select id="daySel" aria-label="Add an exercise"></select>
<button id="dayCustom" type="button">+ Add Custom Exercise</button></div> <button id="dayClose" type="button" class="x">Close</button>
</section></div>
<div id="sys" hidden><div class="win" role="dialog" aria-modal="true" aria-labelledby="sysT">
<h2 id="sysT">! SYSTEM</h2><p id="sysQ"></p>
<label id="nameRow">Exercise <input id="customName" maxlength="70"></label>
<label>Session <select id="customSess"><option value="am">Morning</option><option value="pm">Evening</option></select></label>\n<label id="distRow" hidden>Distance (m) <input id="customDist" type="number" min="1" max="10000" inputmode="decimal"></label>\n<label>Sets <input id="customSets" type="number" min="1" max="20" inputmode="numeric"></label>
<label>Type <select id="customUnit"><option value="reps">Reps</option><option value="time">Time</option></select></label>
<label id="wRow">Uses weight <input id="customW" type="checkbox"></label>
<p id="customMsg" class="hint" aria-live="polite"></p>
<button id="ok" type="button">Accept</button><button id="no" type="button" class="x">Cancel</button>
</div></div>`);
// r = نسبة اللي خلص: ١ أخضر كامل، وكل ما تقل يقرب من الأسود
const shade=r=>'rgb('+[[6,46],[22,164],[11,79]].map(([a,b])=>Math.round(a+(b-a)*r)).join(',')+')';
const ratio=r=>r&&r.total?Math.min(1,r.done.length/r.total):0;
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
let S={ex:[],log:{}},ref=null,ready=false;
const level=r=>r&&r.total&&r.done.length?Math.min(9,Math.ceil(r.done.length/r.total*9)):0;
const el=(t,p,txt)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;p.appendChild(e);return e};
const N=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],ORD=[6,0,1,2,3,4,5];
let back=0;
const training=d=>!S.days||S.days.includes(d);
const sessOf=x=>x.p==='pm'?'pm':'am';
const forDay=d=>training(d)?S.ex.filter(x=>x.d==null||x.d===d).sort((a,b)=>sessOf(a).localeCompare(sessOf(b))):[];
const todays=()=>forDay(new Date().getDay());
function rec(){return S.log[key(new Date())]||{done:[],total:todays().length}}
function commit(done,data=rec().data||{}){
  const ids=todays().map(e=>e.id),k=key(new Date());
  if(ids.length||Object.keys(data).length)S.log[k]={done:done.filter(i=>ids.includes(i)),total:ids.length,data};else delete S.log[k];
  save();render();
}
function change(){commit(rec().done)}
// تمارين السيركل بتتشال من قايمة اليوم وتظهر جوه السيركل
const dayCircuits=d=>(S.circuits||[]).filter(c=>c.day==null||c.day===d);
const inCircuit=(x,d)=>dayCircuits(d).some(c=>c.ids.includes(x.id));
let chain=Promise.resolve();
function save(){
  const copy=JSON.parse(JSON.stringify(S));
  if(ref)chain=chain.then(()=>ref.set(copy)).then(()=>$('msg').textContent='').catch(()=>$('msg').textContent='Could not save. Check your connection and try again.');
  else try{localStorage.setItem('tamreen',JSON.stringify(copy))}catch(e){$('msg').textContent='Browser storage is unavailable.'}
}
function render(){
  const r=rec(),now=new Date(),list=todays(),rest=!training(now.getDay());
  $('ttl').textContent=S.name||'Workout';
  $('date').textContent=now.toLocaleDateString('en-US',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+((S.titles||{})[now.getDay()]?' : '+S.titles[now.getDay()]:'');
  $('checks').textContent='';
  const solo=list.filter(x=>!inCircuit(x,now.getDay()));
  solo.forEach(x=>{
    const l=el('label',el('li',$('checks'))),c=el('input',l);c.type='checkbox';c.checked=r.done.includes(x.id);c.disabled=!ready;el('span',l,(sessOf(x)==='pm'?'🌙 ':'☀️ ')+x.n);
    c.onchange=()=>{
      if(c.checked){c.checked=false;sel=x.id;render();$('now').scrollIntoView({block:'nearest'});return}
      const data={...r.data};delete data[x.id];commit(r.done.filter(i=>i!==x.id),data);
    };
  });
  dayCircuits(now.getDay()).forEach(c=>{
    const xs=list.filter(x=>c.ids.includes(x.id));
    if(xs.length)el('li',$('checks'),'🔁 '+c.name+' ('+xs.filter(x=>r.done.includes(x.id)).length+'/'+xs.length+')');
  });
  if(!list.length)el('li',$('checks'),rest?'Rest Day':'Add exercises from the Calisthenics page.');
  const open=solo.filter(x=>!r.done.includes(x.id)),next=open.find(x=>x.id===sel)||open[0];
  $('cur').textContent=next?next.n:list.some(x=>!r.done.includes(x.id))?'Now do your circuit':list.length?'You completed today’s workout':rest?'Rest Day':'No exercises added yet';
  $('sets').textContent=next?next.s:'';
  $('done').hidden=!next;$('done').disabled=!ready;entry(next);
  $('done').onclick=()=>finish(next);
  const f=$('bar').firstChild;
  f.style.width=(list.length?r.done.length/list.length*100:0)+'%';f.style.background=level(r)?shade(ratio(r)):'none';
  const half=now.getFullYear()*2+(now.getMonth()>5?1:0)-back,y=Math.floor(half/2),m0=half%2*6;
  const a=new Date(y,m0,1,12),b=new Date(y,m0+6,1),m=$('map');m.textContent='';
  $('yl').textContent=(m0?'Jul – Dec ':'Jan – Jun ')+y;
  $('next').disabled=!back;
  const days=[0,1,2,3,4,5,6].filter(training);m.style.gridTemplateRows='repeat('+(days.length||1)+',12px)';
  for(let i=days.filter(d=>d<a.getDay()).length;i>0;i--)el('i',m).style.visibility='hidden';
  let act=0,full=0;
  for(let d=new Date(a);d<b;d.setDate(d.getDate()+1)){
    const k=key(d),g=S.log[k],v=level(g),c=training(d.getDay())?el('i',m):document.createElement('i');
    c.title=k+(g?' · '+g.done.length+' of '+g.total:'');
    if(v){c.style.background=shade(ratio(g));act++}if(v===9)full++;if(k===key(now))c.className='t';
  }
  $('act').textContent=act;$('full').textContent=full;
  let n=0,d=new Date();d.setHours(12);
  if(!level(S.log[key(d)]))d.setDate(d.getDate()-1);
  for(let i=0;i<1000;i++,d.setDate(d.getDate()-1)){
    if(level(S.log[key(d)]))n++;else if(training(d.getDay()))break;
  }
  $('streak').textContent=n;
  plan();cali();progress();dayPanel();settingsUI();
}
const LIB={
'Weighted Calisthenics':['Weighted Pull-Up','Weighted Chin-Up','Weighted Dips','Weighted Push-Up','Weighted Muscle-Up','Weighted Australian Row','Weighted Pike Push-Up','Weighted Squat','Weighted Pistol Squat','Weighted Bulgarian Split Squat','Weighted Lunge','Weighted Step-Up','Weighted Hanging Leg Raise',['Weighted Plank','seconds'],['Weighted L-Sit','seconds'],['Weighted Dead Hang','seconds']].map(x=>Array.isArray(x)?x:[x,'reps']),
'Push Strength':[['Push-Up','3 sets × 8–15 reps'],['Wide Push-Up','3 sets × 8–12 reps'],['Close-Grip Push-Up','3 sets × 8–12 reps'],['Diamond Push-Up','3 sets × 6–10 reps'],['Incline Push-Up','3 sets × 10–15 reps'],['Decline Push-Up','3 sets × 6–12 reps'],['Archer Push-Up','3 sets × 4–8 each side'],['Pseudo Planche Push-Up','3 sets × 5–8 reps'],['Pike Push-Up','3 sets × 6–10 reps'],['Handstand Push-Up','3 sets × 3–6 reps'],['Dips','3 sets × 6–12 reps'],['Bench Dips','3 sets × 8–12 reps'],['Korean Dips','3 sets × 5–8 reps'],['Tiger Bend Push-Up','3 sets × 4–8 reps'],['Hindu Push-Up','3 sets × 8–12 reps'],['Wall Push-Up','reps'],['Knee Push-Up','reps'],['Deficit Push-Up','reps'],['Sphinx Push-Up','reps'],['Spiderman Push-Up','reps'],['T Push-Up','reps'],['Typewriter Push-Up','reps'],['Ring Push-Up','reps'],['Ring Dips','reps'],['Straight Bar Dips','reps'],['Elevated Pike Push-Up','reps'],['Wall Handstand Push-Up','reps'],['90 Degree Push-Up','reps'],['Planche Push-Up','reps'],['Maltese Push-Up','reps']],
'Pull Strength':[['Pull-Up','3 sets × 4–8 reps'],['Chin-Up','3 sets × 5–8 reps'],['Wide-Grip Pull-Up','3 sets × 4–8 reps'],['Close-Grip Pull-Up','3 sets × 5–8 reps'],['Neutral-Grip Pull-Up','3 sets × 5–8 reps'],['Archer Pull-Up','3 sets × 3–5 each side'],['Commando Pull-Up','3 sets × 4–6 reps'],['Australian Pull-Up','3 sets × 8–12 reps'],['Inverted Row','3 sets × 8–12 reps'],['Bodyweight Row','3 sets × 8–12 reps'],['Scapular Pull-Up','3 sets × 10–15 reps'],['Negative Pull-Up','3 sets × 3–5 reps'],['Towel Pull-Up','3 sets × 3–6 reps'],['Dead Hang','3 sets × 20–40 seconds'],['Assisted Pull-Up','reps'],['Archer Row','reps'],['Typewriter Pull-Up','reps'],['L-Sit Pull-Up','reps'],['Ring Row','reps'],['Ring Pull-Up','reps'],['Behind-the-Neck Pull-Up','reps'],['Mixed-Grip Pull-Up','reps'],['Front Lever Row','reps'],['Front Lever Raise','reps'],['Ice Cream Maker','reps'],['Flex Hang','seconds'],['Pelican Curl','reps']],
'Lower Body':[['Squat','3 sets × 12–20 reps'],['Jump Squat','3 sets × 8–12 reps'],['Pistol Squat','3 sets × 3–6 each leg'],['Assisted Pistol Squat','3 sets × 5–8 each leg'],['Bulgarian Split Squat','3 sets × 8–12 each leg'],['Reverse Lunge','3 sets × 10 each leg'],['Walking Lunge','3 sets × 10 each leg'],['Step-Up','3 sets × 10 each leg'],['Shrimp Squat','3 sets × 4–8 each leg'],['Glute Bridge','3 sets × 12–20 reps'],['Single-Leg Glute Bridge','3 sets × 8–12 each leg'],['Hip Thrust','3 sets × 12–15 reps'],['Calf Raises','3 sets × 15–25 reps'],['Single-Leg Calf Raise','3 sets × 12–15 each leg'],['Wall Sit','3 sets × 30–60 seconds'],['Cossack Squat','reps'],['Sissy Squat','reps'],['Nordic Curl','reps'],['Reverse Nordic Curl','reps'],['Curtsy Lunge','reps'],['Side Lunge','reps'],['Forward Lunge','reps'],['Sumo Squat','reps'],['Split Squat','reps'],['Donkey Kick','reps'],['Fire Hydrant','reps'],['Frog Pump','reps'],['Hamstring Walkout','reps'],['Tibialis Raise','reps']],
'Core & Static Holds':[['Plank','3 sets × 30–60 seconds'],['Side Plank','3 sets × 20–45 seconds each side'],['Hollow Body Hold','3 sets × 20–40 seconds'],['Arch Hold','3 sets × 20–40 seconds'],['L-Sit','4 sets × 10–20 seconds'],['Tuck L-Sit','3 sets × 10–20 seconds'],['V-Sit Hold','3 sets × 8–15 seconds'],['Handstand Hold','4 sets × 15–30 seconds'],['Wall Handstand Hold','3 sets × 20–40 seconds'],['Frog Stand','3 sets × 10–20 seconds'],['Tuck Planche Hold','4 sets × 5–12 seconds'],['Planche Lean','3 sets × 15–25 seconds'],['Front Lever Tuck Hold','4 sets × 5–12 seconds'],['Back Lever Tuck Hold','3 sets × 5–12 seconds'],['Reverse Plank','seconds'],['Hollow Rock','reps'],['Superman Hold','seconds'],['Manna','seconds'],['Straddle L-Sit','seconds'],['Elbow Lever','seconds'],['Straddle Planche','seconds'],['Full Planche','seconds'],['Straddle Front Lever','seconds'],['Full Front Lever','seconds'],['Back Lever','seconds'],['Human Flag','seconds'],['Handstand Press','reps'],['Copenhagen Plank','seconds']],
'Dynamic Core':[['Tuck-Up','reps'],['Single-Leg V-Up','reps'],['Alternating V-Up','reps'],['Straddle V-Up','reps'],['Side V-Up','reps'],['Half V-Up','reps'],['Hollow to V-Up','reps'],['Banana Roll to V-Up','reps'],['Jackknife Crunch','reps'],['Seated In-and-Out','reps'],['Candlestick Raise','reps'],['Hanging V-Raise','reps'],['Ring V-Up','reps'],['Medicine Ball V-Up','reps'],['Hanging Knee Raise','reps'],['Hanging Leg Raise','reps'],['Toes-to-Bar','reps'],['Reverse Crunch','reps'],['Mountain Climbers','reps'],['Crunch','reps'],['Sit-Up','reps'],['Bicycle Crunch','reps'],['V-Up','reps'],['Russian Twist','reps'],['Lying Leg Raise','reps'],['Flutter Kicks','reps'],['Scissor Kicks','reps'],['Dead Bug','reps'],['Bird Dog','reps'],['Heel Touches','reps'],['Toe Touches','reps'],['Ab Wheel Rollout','reps'],['Plank Up-Down','reps'],['Plank Shoulder Tap','reps'],['Side Plank Hip Dip','reps'],['Windshield Wipers','reps'],['Dragon Flag','reps'],['Inchworm','reps']],
'One-Arm':[['Wall One-Arm Push-Up','reps'],['Incline One-Arm Push-Up','reps'],['Knee One-Arm Push-Up','reps'],['Assisted One-Arm Push-Up','reps'],['One-Arm Push-Up Negative','reps'],['One-Arm Push-Up','reps'],['Elevated One-Arm Push-Up','reps'],['One-Arm One-Leg Push-Up','reps'],['One-Arm Dive Bomber Push-Up','reps'],['One-Arm Handstand Push-Up Negative','reps'],['Hand-on-Wrist Pull-Up','reps'],['Assisted One-Arm Pull-Up','reps'],['One-Arm Pull-Up Negative','reps'],['One-Arm Pull-Up','reps'],['One-Arm Chin-Up','reps'],['One-Arm Scapular Pull-Up','reps'],['One-Arm Australian Row','reps'],['One-Arm Dead Hang','seconds'],['One-Arm Flex Hang','seconds'],['One-Arm Plank','seconds'],['One-Arm One-Leg Plank','seconds'],['One-Arm Elbow Lever','seconds'],['One-Arm Handstand','seconds'],['One-Arm Front Lever Tuck','seconds'],['One-Arm Back Lever Tuck','seconds'],['One-Arm Hanging Knee Raise','reps'],['One-Arm Dip Progression','reps'],['One-Arm Bench Dip','reps']],
'Explosive Push':[['Clapping Push-Up','4 sets × 4–6 reps'],['Explosive Push-Up','4 sets × 5–8 reps'],['Superman Push-Up','3 sets × 3–5 reps'],['Plyometric Push-Up','4 sets × 4–6 reps'],['Archer Explosive Push-Up','3 sets × 3–5 each side'],['Explosive Dips','3 sets × 4–6 reps']],
'Explosive Pull':[['Explosive Pull-Up','4 sets × 3–5 reps'],['Chest-to-Bar Pull-Up','4 sets × 3–6 reps'],['High Pull-Up','4 sets × 3–5 reps'],['Muscle-Up','4 sets × 1–3 reps'],['Kipping Pull-Up','reps'],['Muscle-Up Negative','reps'],['Ring Muscle-Up','reps'],['Clapping Pull-Up','reps']],
'Explosive Lower Body':[['Broad Jump','4 sets × 4–6 reps'],['Box Jump','4 sets × 4–6 reps'],['Tuck Jump','3 sets × 6–8 reps'],['Jump Lunge','3 sets × 6–8 each leg'],['Skater Jump','3 sets × 8 each side'],['Pogo Jumps','3 sets × 15–20 reps'],['Single-Leg Broad Jump','3 sets × 3–5 each leg'],['Squat Thrust','reps'],['Star Jump','reps'],['Depth Jump','reps'],['Split Jump','reps'],['Lateral Bound','reps']],
'Skills & Progressions':[['Crow Pose','3 sets × 15–30 seconds'],['Wall Walk','3 sets × 3–5 reps'],['Handstand Shoulder Tap','3 sets × 4–8 each side'],['Advanced Tuck Planche','4 sets × 5–10 seconds'],['Advanced Tuck Front Lever','4 sets × 5–10 seconds'],['Skin the Cat','3 sets × 3–5 reps'],['Human Flag Progression','3 sets × 5–10 seconds each side']]};
function cali(){fill(LIB,'day','lib');fill(IRON,'dayI','libI');fill(MARTIAL,'dayM','libM');fill(CARDIO,'dayC','libC');fill(FLEX,'dayF','libF');filterLib()}
function fill(LIB,sid,box){
  const sel=$(sid),old=sel.value;sel.textContent='';
  ORD.filter(training).forEach(d=>el('option',sel,N[d]).value=d);
  if([...sel.options].some(o=>o.value===old))sel.value=old;
  const d=sel.value===''?null:+sel.value;
  $(box).textContent='';
  for(const g in LIB){
    const sec=el('section',$(box));el('h2',sec,g);const u=el('ul',sec);
    LIB[g].forEach(([n,s])=>{
      const li=el('li',u);el('span',li,n);
      const has=d!==null&&forDay(d).some(x=>x.n===n),b=el('button',li,has?'Added':'Add');
      b.disabled=!ready||d===null||has;
      b.onclick=()=>ask(n,s,d);
    });
  }
}
$('day').onchange=$('dayI').onchange=$('dayM').onchange=$('dayC').onchange=$('dayS').onchange=$('dayF').onchange=cali;
for(const k of ['M','C','S','F'])$('add'+k).onclick=()=>{if(ready)ask('',k==='M'||k==='F'?'seconds':'',$('day'+k).value===''?null:+$('day'+k).value,false,null,k==='M')};
const IRON={
Chest:'Barbell Bench Press,Incline Barbell Press,Decline Barbell Press,Dumbbell Bench Press,Incline Dumbbell Press,Dumbbell Fly,Cable Crossover,Pec Deck,Machine Chest Press,Smith Machine Press,Dumbbell Pullover,Incline Dumbbell Fly,Decline Dumbbell Press,Decline Dumbbell Fly,Floor Press,Board Press,Wide-Grip Bench Press,Low-to-High Cable Fly,High-to-Low Cable Fly,Seated Cable Fly,Svend Press,Incline Machine Press,Assisted Dip Machine,One-Arm Dumbbell Bench Press,One-Arm Cable Fly',
Back:'Deadlift,Barbell Row,Dumbbell Row,T-Bar Row,Seated Cable Row,Lat Pulldown,Close-Grip Pulldown,Straight-Arm Pulldown,Machine Row,Rack Pull,Back Extension,One-Arm Dumbbell Row,One-Arm Cable Row,One-Arm Lat Pulldown,Wide-Grip Seated Row,Underhand Pulldown,Pendlay Row,Meadows Row,Chest-Supported Row,Seal Row,Smith Machine Row,Assisted Pull-Up Machine,Deficit Deadlift,Snatch-Grip Deadlift',
Shoulders:'Overhead Barbell Press,Dumbbell Shoulder Press,Arnold Press,Machine Shoulder Press,Lateral Raise,Cable Lateral Raise,Front Raise,Rear Delt Fly,Face Pull,Upright Row,Barbell Shrug,Dumbbell Shrug,Seated Barbell Press,Behind-the-Neck Press,Smith Machine Shoulder Press,Landmine Press,One-Arm Dumbbell Press,Machine Lateral Raise,Plate Front Raise,Reverse Pec Deck,Cable Rear Delt Row,Barbell Rear Delt Row,Dumbbell Upright Row,Z Press',
Biceps:'Barbell Curl,EZ-Bar Curl,Dumbbell Curl,Hammer Curl,Incline Curl,Preacher Curl,Concentration Curl,Cable Curl,Machine Curl,Spider Curl,Zottman Curl,Drag Curl,Bayesian Cable Curl,Rope Hammer Curl,One-Arm Cable Curl,Overhead Cable Curl,Cross-Body Hammer Curl',
Triceps:'Close-Grip Bench Press,Skull Crusher,Triceps Pushdown,Rope Pushdown,Overhead Triceps Extension,Dumbbell Kickback,Machine Dip,JM Press,Tate Press,Lying Dumbbell Extension,One-Arm Overhead Extension,One-Arm Pushdown,V-Bar Pushdown,Cable Overhead Extension',
Forearms:'Wrist Curl,Reverse Wrist Curl,Reverse Curl,Farmer Carry,Behind-the-Back Wrist Curl,Wrist Roller,Plate Pinch Hold',
Legs:'Back Squat,Front Squat,Hack Squat,Leg Press,Goblet Squat,Smith Machine Squat,Leg Extension,Dumbbell Lunge,Barbell Split Squat,Zercher Squat,Box Squat,Pause Squat,Overhead Squat,Pendulum Squat,Belt Squat,Single-Leg Press,Single-Leg Extension,Barbell Lunge,Dumbbell Step-Up,Dumbbell Bulgarian Split Squat',
'Hamstrings & Glutes':'Romanian Deadlift,Sumo Deadlift,Lying Leg Curl,Seated Leg Curl,Barbell Hip Thrust,Good Morning,Cable Kickback,Hip Abduction,Hip Adduction,Stiff-Leg Deadlift,Dumbbell Romanian Deadlift,Single-Leg Romanian Deadlift,Glute-Ham Raise,Cable Pull-Through,Machine Hip Thrust,Glute Kickback Machine,Reverse Hyperextension',
Calves:'Standing Calf Raise,Seated Calf Raise,Leg Press Calf Raise,Smith Machine Calf Raise,Donkey Calf Raise,Single-Leg Dumbbell Calf Raise',
Core:'Cable Crunch,Machine Crunch,Weighted Russian Twist,Cable Woodchopper,Weighted Decline Sit-Up,Weighted Crunch,Weighted V-Up,Cable Reverse Crunch,Cable Side Crunch,Low-to-High Cable Woodchop,Dumbbell Side Bend,Landmine Rotation,Torso Rotation Machine,Medicine Ball Slam,Dumbbell Dead Bug,Kettlebell Windmill,Barbell Rollout,Barbell Side Bend,Ab Crunch Machine,Decline Cable Crunch,Plate Sit-Up,Suitcase Carry,Pallof Press',
'Power & Olympic':'Power Clean,Clean and Jerk,Snatch,Push Press,Kettlebell Swing,Trap Bar Deadlift,Hang Clean,Hang Snatch,Push Jerk,Split Jerk,Thruster,Turkish Get-Up,One-Arm Kettlebell Swing,Kettlebell Clean,Kettlebell Snatch,Sled Push'};
for(const g in IRON)IRON[g]=IRON[g].split(',').map(n=>[n,/Farmer Carry|Suitcase Carry|Pinch Hold|Sled Push/.test(n)?'seconds':'reps']);
const MARTIAL={
'Boxing Basics':'Boxing Stance,Footwork,Jab,Cross,Hook,Uppercut,Fast Jab,Fast Hook,Fast Uppercut,Jab-Cross Combo,Slips and Rolls,Shadow Boxing,Boxer Skip',
'Bag Work':'Heavy Bag Rounds,Bag Jab-Cross,Bag Fast Hooks,Bag Fast Straights,Bag Uppercuts,Bag Power Punches,Bag Low Kicks,Bag Roundhouse Kicks,Bag Knees,Speed Bag,Double-End Bag',
'Kickboxing & Muay Thai':'Muay Thai Stance,Teep Kick,Low Kick,Roundhouse Kick,Knee Strike,Elbow Strikes,Clinch Work',
Karate:'Front Kick,Basic Punches,Basic Blocks,Horse Stance,Kata Practice',
Taekwondo:'Side Kick,Back Kick,Axe Kick,Fast Kicks,Poomsae Practice',
Judo:'Ukemi Breakfalls,Uchikomi,Grip Fighting,Randori',
'Brazilian Jiu-Jitsu':'Shrimping,Bridging,Technical Stand-Up,Positional Rolling',
Wrestling:'Wrestling Stance and Motion,Sprawl,Penetration Step,Hand Fighting',
MMA:'Ground and Pound,Wall Work,Light Sparring'};
const CARDIO={
Running:'Walking:m,Jogging:m,Running:m,Treadmill:m,Stair Climbing:m',
Machines:'Stationary Bike:m,Elliptical:m,Rowing Machine:m,Air Bike:m,Stair Machine:m',
'Jump Rope':'Basic Jump Rope:m,Alternate Foot Step:m,Running Step:m,High Knee Skips:s,Side Swing:m,Criss-Cross,Double Unders,Triple Unders,Single-Leg Hops,Skier Hops:m,Bell Hops:m,Scissor Jumps:m,Jumping Jack Skips:m,Backward Skipping:m,Heel Taps:m,Toe Taps:m,Twister Jumps:m,Crossover Double Unders',
HIIT:'Jumping Jacks,Burpees,High Knees:s,Butt Kicks:s,Battle Ropes:s',
Outdoor:'Cycling:m,Swimming:m,Hiking:m'};
for(const g in MARTIAL)MARTIAL[g]=MARTIAL[g].split(',').map(n=>[n,/Shadow|Skip|Bag|Kata|Poomsae|Footwork|Sparring|Randori|Rolling/.test(n)?'minutes':'seconds']);
const TIMED=new Set(Object.values(MARTIAL).flat().map(x=>x[0]));
for(const L of [CARDIO])for(const g in L)L[g]=L[g].split(',').map(v=>{const [n,u]=v.split(':');return [n,u==='m'?'minutes':u==='s'?'seconds':'reps']});
// الرشاقة والسبرنت / المرونة  (s = ثواني، من غير حرف = عدات)
const SPEED={
'Sprints':'Sprints:s,Standing Start Sprint:s,Crouch Start Sprint:s,Three-Point Start Sprint:s,Block Start Sprint:s,Acceleration Sprint:s,Flying Sprint:s,Build-Up Sprint:s,In-and-Out Sprint:s,Tempo Sprint:s,Interval Sprint:s,Repeated Sprint:s,Hill Sprints:s,Downhill Sprint:s,Stair Sprint:s,Sand Sprint:s,Curve Sprint:s,Backward Sprint:s,Treadmill Sprint:s,Resisted Sprint:s,Sled Sprint:s,Parachute Sprint:s,Assisted Sprint:s,Shuttle Run:s',
'Agility Ladder':'Ladder Two Feet In,Ladder Icky Shuffle,Ladder In and Out,Ladder Lateral Run,Ladder Carioca',
'Cone Drills':'T-Drill,Pro Agility 5-10-5,Illinois Agility Run,L-Drill,Zig-Zag Cuts,Box Drill',
'Reaction & Footwork':'Lateral Shuffle:s,Carioca:s,Quick Feet:s,Dot Drill:s,Reaction Sprint,Skater Jumps,Lateral Hurdle Hops'};
const FLEX={
'Warm-up Mobility':'Arm Circles:s,Leg Swings,Hip Circles,Cat-Cow,World’s Greatest Stretch,Inchworm,Thoracic Rotation',
'Lower Body':'Hamstring Stretch:s,Quad Stretch:s,Hip Flexor Stretch:s,Pigeon Pose:s,Butterfly Stretch:s,Calf Stretch:s,Deep Squat Hold:s,Figure-Four Stretch:s',
'Upper Body':'Doorway Chest Stretch:s,Cross-Body Shoulder Stretch:s,Overhead Triceps Stretch:s,Lat Stretch:s,Wrist Stretch:s,Child’s Pose:s',
'Splits & Back':'Front Splits:s,Middle Splits:s,Cobra Stretch:s,Bridge Hold:s,Pancake Stretch:s'};
for(const L of [SPEED,FLEX])for(const g in L)L[g]=L[g].split(',').map(v=>{const [n,u]=v.split(':');return [n,u==='s'?'seconds':'reps']});
Object.assign(CARDIO,SPEED);
// تمارين إضافية لكل قسم (:s ثواني، :m دقايق، من غير حرف = عدات) والمكرر بيتساب
for(const [L,more] of [[LIB,{
'Weighted Calisthenics':'Weighted Chin-Up,Weighted Muscle-Up,Weighted Pistol Squat',
'Push Strength':'Diamond Push-Up,Decline Push-Up,Hindu Push-Up,Pseudo Planche Push-Up,Ring Push-Up,Korean Dips',
'Pull Strength':'Chin-Up,Wide-Grip Pull-Up,Commando Pull-Up,Ring Row,L-Sit Pull-Up',
'Lower Body':'Cossack Squat,Sissy Squat,Nordic Curl,Shrimp Squat,Wall Sit:s,Curtsy Lunge',
'Core & Static Holds':'Side Plank:s,Reverse Plank:s,Arch Hold:s,L-Sit:s',
'Dynamic Core':'Toes-to-Bar,Hanging Knee Raise,Bicycle Crunch,Windshield Wiper',
'Skills & Progressions':'Handstand Hold:s,Tuck Front Lever:s,Tuck Back Lever:s,Tuck Planche:s,Elbow Lever:s'}],
[IRON,{
Chest:'Svend Press,Single-Arm Cable Press',Back:'Kroc Row,Cable Pullover',Shoulders:'Z Press,Cuban Press,Plate Front Raise',
Biceps:'Waiter Curl',Triceps:'Weighted Bench Dip',Forearms:'Suitcase Carry:s',Legs:'Trap Bar Squat,Walking Dumbbell Lunge',
'Hamstrings & Glutes':'B-Stance Hip Thrust,Deficit Deadlift',Core:'Pallof Press,Cable Dead Bug','Power & Olympic':'Kettlebell High Pull,Dumbbell Snatch'}],
[MARTIAL,{
'Boxing Basics':'Body Jab,Overhand,Bob and Weave:s,Pivot Drill:s','Bag Work':'Bag Body Shots:m,Bag Elbows:m',
'Kickboxing & Muay Thai':'Switch Kick,Flying Knee',Karate:'Knife Hand Strike',Taekwondo:'Spinning Hook Kick',
Judo:'Nage-Komi','Brazilian Jiu-Jitsu':'Hip Escape Drill,Guard Retention Drill,Armbar Drill',
Wrestling:'Snap Down Drill,Stand-Up Drill',MMA:'Cage Drills,MMA Shadow Sparring:m'}],
[CARDIO,{
Sprints:'Falling Start Sprint:s,Rolling Start Sprint:s,Kneeling Start Sprint:s,Lying Start Sprint:s,Push-Up Start Sprint:s,Turn and Sprint:s,Backpedal to Sprint:s,Shuffle to Sprint:s,Zig-Zag Sprint:s,Change of Direction Sprint:s,Wicket Sprint:s,Overspeed Sprint:s,Speed Endurance Sprint:s,Pyramid Sprint:s,Ladder Sprint:s,Court Sprint:s,Uphill Stair Sprint:s,Grass Sprint:s,Bike Sprint:s,Rowing Sprint:s,Swimming Sprint:s',
  Running:'Interval Running:m,Tempo Run:m,Long Slow Run:m',Machines:'Ski Erg:m,Curved Treadmill:m',
HIIT:'Mountain Climbers:s,Squat Thrusts,Star Jumps,Sprawls,Bear Crawl:s',Outdoor:'Rucking:m,Brisk Walking:m',
'Agility Ladder':'Ladder Single Foot Run,Ladder Hopscotch','Cone Drills':'5-10-15 Shuttle Drill,W-Drill'}],
[FLEX,{
'Warm-up Mobility':'Ankle Circles:s,Shoulder Dislocates,90/90 Hip Switches,Scapular Circles:s',
'Lower Body':'Seated Forward Fold:s,Frog Stretch:s,Couch Stretch:s','Upper Body':'Neck Stretch:s,Thread the Needle:s',
'Splits & Back':'Downward Dog:s,Supine Spinal Twist:s'}]]){
  const have=new Set(Object.values(L).flat().map(x=>x[0]));
  for(const g in more)for(const v of more[g].split(',')){
    const [n,u]=v.split(':');if(!L[g]||have.has(n))continue;
    have.add(n);L[g].push([n,u==='s'?'seconds':u==='m'?'minutes':'reps']);
  }
}
// دريلات وتمارين زيادة
for(const [L,more] of [[MARTIAL,{
'Boxing Drills':'Fast Cross,Fast Jab-Cross,Fast Uppercuts,Fast Hooks,Fast 1-2-3,Corkscrew Punch,Double Jab,Triple Jab,Jab-Cross-Hook,Jab-Cross-Hook-Cross,Uppercut-Hook-Cross,Punch Outs,30-Second Burnout,Slip Rope Drill,Slip and Counter,Catch and Return,Parry Drill,Roll Under Drill,Pendulum Step,Angle Step Drill,Feint Drill,Mitt Work,Reflex Ball,Tennis Ball Reaction,Shadow Boxing with Weights,Defense Only Rounds',
'Kick Drills':'Fast Teeps,Fast Low Kicks,Fast Roundhouse Kicks,Switch Knees,Skip Knees,Check Drill,Kick-Catch Counter,Punch-Kick Combo',
'Grappling Drills':'Sprawl to Shot,Pummeling,Level Change Drill,Sit-Out Drill,Granby Roll,Forward Roll,Backward Roll,Triangle Drill,Guard Pass Drill,Sweep Drill'}],
[LIB,{'Push Strength':'Clap Dips,Typewriter Push-Up,Sphinx Push-Up,Tiger Bend Push-Up','Pull Strength':'Towel Pull-Up,Typewriter Pull-Up,Skin the Cat','Lower Body':'Skater Squat,Reverse Nordic Curl,Frog Jump','Dynamic Core':'Flutter Kicks,Scissor Kicks,Heel Touches,Sit-Up'}],
[IRON,{Chest:'Hex Press',Back:'Helms Row',Shoulders:'Bus Driver',Biceps:'21s Curl',Triceps:'Rolling Dumbbell Extension',Legs:'Cyclist Squat,Spanish Squat','Power & Olympic':'Kettlebell Thruster,Barbell Jump Squat'}],
[CARDIO,{Machines:'Arm Bike:m,VersaClimber:m',HIIT:'Plank Jacks:s,Skater Hops:s,Shadow Sprawls:s,Box Step-Overs'}],
[FLEX,{'Warm-up Mobility':'Wrist Circles:s,Neck Circles:s,Torso Twists:s','Lower Body':'Side Lunge Stretch:s,Lizard Stretch:s,Ankle Stretch:s'}]]){
  const have=new Set(Object.values(L).flat().map(x=>x[0]));
  for(const g in more)for(const v of more[g].split(',')){
    const [n,u]=v.split(':');if(have.has(n))continue;
    have.add(n);
    (L[g]||=[]).push([n,L===MARTIAL?(/Burnout|Fast/.test(n)?'seconds':/Rounds|Mitt|Shadow/.test(n)?'minutes':'seconds'):u==='s'?'seconds':u==='m'?'minutes':'reps']);
  }
}
for(const x of Object.values(MARTIAL).flat())TIMED.add(x[0]);
const HEAVY=new Set([...Object.values(IRON).flat(),...LIB['Weighted Calisthenics']].map(x=>x[0]));
const isW=x=>x.w??HEAVY.has(x.n);
let sel=null,shown='';const draft={};
const nSets=x=>Number(((x.s||'').match(/(\d+) sets/)||[])[1])||3;
const unitOf=x=>/seconds|minutes|time/.test(x.s)?'seconds':'reps';
const fmt=(r,u)=>u==='seconds'?Math.floor(r/60)+':'+String(Math.floor(r%60)).padStart(2,'0')+(r%1?'.'+Math.round(r*10)%10:''):r+' '+u;
const isSprint=x=>/sprint|shuttle/i.test(x.n)&&unitOf(x)==='seconds';
const dist=s=>s.m?s.m+' m in ':'';
const doneSets=x=>((S.part||{}).day===key(new Date())&&S.part.sets[x.id])||[];
let cur=null,T=null,audio=null;
const box=document.createElement('div');$('need').after(box);
const clock=el('p',box,''),go=el('button',box,'Start Timer'),stop=el('button',box,'Stop'),restL=el('label',box,'Rest (seconds) '),rest=el('input',restL);
clock.className='big';stop.className='x';rest.type='number';rest.min=0;rest.max=600;rest.style.width='84px';
try{rest.value=localStorage.getItem('rest')??60}catch(e){rest.value=60}
rest.onchange=()=>{try{localStorage.setItem('rest',rest.value)}catch(e){}};
function paint(){
  const n=T?(T.rest?Math.max(0,Math.ceil((T.end-Date.now())/1000)):(T.x&&isSprint(T.x)?Math.floor((Date.now()-T.start)/100)/10:Math.floor((Date.now()-T.start)/1000))):0;
  const timed=!!cur&&unitOf(cur)==='seconds';
  box.hidden=!cur&&!T;clock.hidden=!T;stop.hidden=!T||!T.rest;
  go.hidden=!timed;go.textContent=T&&!T.rest?'Stop & Save':'Start Timer';
  $('done').style.display=timed?'none':'';
  if(T)clock.textContent=(T.rest?'Rest ':'')+fmt(n,'seconds');
}
function beep(){
  if(!audio||!soundOn())return;const o=audio.createOscillator();o.connect(audio.destination);o.frequency.value=880;o.start();o.stop(audio.currentTime+.6);
}
function sound(){try{audio||=new AudioContext();audio.resume()}catch(e){}}
function run(sec,isRest,x){T={start:Date.now(),end:Date.now()+sec*1000,rest:isRest,x};paint()}
go.onclick=()=>{
  if(!ready||!cur)return;sound();
  if(T&&!T.rest){
    const v=draft[cur.id]||=['',''];const t=(Date.now()-T.start)/1000;v[0]=String(isSprint(cur)?Math.max(.1,Math.round(t*10)/10):Math.max(1,Math.round(t)));T=null;finish(cur);paint();return;
  }
  if(isW(cur)&&!(Number((draft[cur.id]||[])[1])>0)){$('need').textContent='Enter the weight before you start.';return}
  if(isSprint(cur)){const m=Number((draft[cur.id]||[])[2]);if(!(m>0&&m<=10000)){$('need').textContent='Enter the distance in meters before you start.';return}}
  $('need').textContent='';run(0,false,cur);
};
stop.onclick=()=>{T=null;paint()};
setInterval(()=>{
  if(!T)return;
  if(T.rest&&Date.now()>=T.end){T=null;beep()}
  paint();
},250);
function entry(x){
  cur=x||null;if(T&&!T.rest&&(!x||x.id!==T.x.id))T=null;queueMicrotask(paint);
  const sig=x?[x.id,nSets(x),isW(x),x.dist,ready,key(new Date()),JSON.stringify(doneSets(x))].join():'';
  if(sig===shown)return;shown=sig;$('entry').textContent='';$('need').textContent='';
  if(!x)return;
  const u=unitOf(x),past=doneSets(x),v=draft[x.id]||=['',''];
  if(isSprint(x)&&!v[2]&&x.dist)v[2]=String(x.dist);
  const today=key(new Date()),prev=Object.keys(S.log).filter(d=>d<today).sort().reverse()
    .map(d=>[d,Object.values(S.log[d].data||{}).find(e=>e.n===x.n)]).find(p=>p[1]);
  if(prev)el('p',$('entry'),'Last time ('+prev[0]+'): '+prev[1].sets.map(s=>dist(s)+fmt(s.r,prev[1].u||'reps')+(prev[1].w?' × '+s.kg+' kg':'')).join(', ')).className='hint';
  past.forEach((s,i)=>el('p',$('entry'),'✓ Set '+(i+1)+': '+dist(s)+fmt(s.r,u)+(isW(x)?' × '+s.kg+' kg':'')));
  const l=el('label',$('entry'),'Set '+(past.length+1)+' of '+nSets(x));
  [['Reps',0],['kg',1],['Distance (m)',2]].filter(([,j])=>j===2?isSprint(x):j?isW(x):u==='reps').forEach(([p,j])=>{
    const c=el('input',l);c.type='number';c.min=0;c.step='any';c.inputMode='decimal';c.placeholder=p;c.setAttribute('aria-label',p);
    c.value=v[j]??'';c.disabled=!ready;c.oninput=()=>v[j]=c.value;
  });
}
function finish(x){
  const w=isW(x),v=draft[x.id]||['',''],ok=s=>Number(s)>0&&Number(s)<=1000;
  if(!ok(v[0])||(w&&!ok(v[1]))){$('need').textContent='Enter your '+(unitOf(x)==='reps'?'reps':'time')+(w?' and weight':'')+' for this set.';return}
  const sets=[...doneSets(x),{r:+v[0],kg:w?+v[1]:0,...(isSprint(x)?{m:+v[2]}:{})}],k=key(new Date());
  if((S.part||{}).day!==k)S.part={day:k,sets:{}};
  delete draft[x.id];sel=x.id;T=null;sound();const wait=x.rest??Number(rest.value);if(wait>0)run(Math.min(600,wait),true,x);
  if(sets.length<nSets(x)){S.part.sets[x.id]=sets;save();render();return}
  delete S.part.sets[x.id];sel=null;
  const r=rec();commit([...r.done,x.id],{...r.data,[x.id]:{n:x.n,w,u:unitOf(x),sets}});
}
function progress(){
  const box=$('prog'),all=new Map();box.textContent='';
  Object.keys(S.log).sort().forEach(d=>Object.values(S.log[d].data||{}).forEach(e=>{
    const sp=e.sets.some(s=>s.m),u=sp?'m/s':e.u||'reps',val=s=>sp?(s.m?+(s.m/s.r).toFixed(2):0):e.w?s.kg:s.r;
    const best=e.sets.reduce((a,b)=>val(b)>val(a)||(val(b)===val(a)&&b.r>a.r)?b:a),id=[e.n,e.w,u].join('|');
    if(!all.has(id))all.set(id,{n:e.n,w:e.w,u,days:new Map()});
    const days=all.get(id).days,old=days.get(d);if(!old||val(best)>val(old))days.set(d,best);
  }));
  el('h2',el('section',box),'Exercise Progress');
  if(!all.size)el('p',box.firstChild,'Finish an exercise to see your progress here.');
  for(const {n,w,u,days} of all.values()){
    const p=[...days],nums=p.map(x=>u==='m/s'?+(x[1].m/x[1].r).toFixed(2):w?x[1].kg:x[1].r),sec=el('section',box),unit=w?'kg':u;
    const show=v=>w||u!=='seconds'?v:fmt(v,u),diff=+(nums.at(-1)-nums[0]).toFixed(2),max=Math.max(...nums),min=Math.min(...nums);
    el('h2',sec,n);
    el('p',sec,'Start: '+show(nums[0])+' | Latest: '+show(nums.at(-1))+' | Best: '+show(max)+' | Change: '+(diff>0?'+':'')+diff+' ('+unit+')');
    if(p.length>1){
      const q=nums.map((k,i)=>(5+i*290/(nums.length-1))+','+(max===min?45:80-(k-min)/(max-min)*70)).join(' ');
      sec.insertAdjacentHTML('beforeend','<svg viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="#FFD700" stroke-width="2" points="'+q+'"/></svg>');
    }
    const list=el('ul',sec);p.slice(-8).reverse().forEach(([d,s])=>el('li',list,d+': '+(w?s.kg+' kg × ':'')+(u==='m/s'?dist(s)+fmt(s.r,'seconds'):fmt(s.r,u))));
  }
}
let open_=null,sess=null;
const openDay=d=>{open_=d;sess=null;dayPanel()};
// منبه للصباحي ومنبه للمسائي
$('alTime').onchange=()=>{S.alarms={...S.alarms,[sess]:$('alTime').value};save();sound()};
$('alCal').onclick=()=>{const t=(S.alarms||{})[sess];if(t)calendarFile(t,sess);else toast('Set the time first','error')};
addEventListener('click',sound,{once:true});
setInterval(()=>{
  if(!ready)return;const now=new Date(),mins=now.getHours()*60+now.getMinutes();
  if(!training(now.getDay()))return;
  for(const p of ['am','pm']){
    const t=(S.alarms||{})[p];if(!t)continue;
    const [h,m]=t.split(':').map(Number),late=mins-h*60-m,id='alarm-'+p,stamp=key(now)+t;
    if(late<0||late>10||localStorage.getItem(id)===stamp)continue;
    localStorage.setItem(id,stamp);
    const msg=(p==='am'?'Morning':'Evening')+' training time';
    sysMsg(msg,[t]);[0,900,1800].forEach(d=>setTimeout(beep,d));
    if('Notification' in window&&Notification.permission==='granted')navigator.serviceWorker?.getRegistration().then(r=>r&&r.showNotification(msg));
  }
},15000);
$('goAm').onclick=()=>{sess='am';dayPanel()};
$('goPm').onclick=()=>{sess='pm';dayPanel()};
$('sessBack').onclick=()=>{sess=null;dayPanel()};
// زرار Rest: وقت راحة خاص بكل تمرين بين المجاميع
function restBtn(li,x){
  const b=el('button',li,x.rest==null?'Rest':'Rest '+x.rest+'s');b.className='x';b.disabled=!ready;
  b.onclick=()=>{
    const v=prompt('Rest between sets in seconds (0 = no rest, empty = default)',x.rest??rest.value);
    if(v===null)return;
    const n=v.trim()===''?null:Number(v);
    if(n!==null&&!(Number.isInteger(n)&&n>=0&&n<=600)){toast('Enter a number from 0 to 600.','error');return}
    S.ex=S.ex.map(i=>{if(i.id!==x.id)return i;const c={...i};if(n===null)delete c.rest;else c.rest=n;return c});
    save();render();dayPanel();
  };
}
function dayPanel(){
  $('dayBox').hidden=open_===null;if(open_===null)return;
  const d=open_,u=$('dayList'),s=$('daySel');u.textContent=s.textContent='';
  $('dayT').textContent=N[d]+(sess?sess==='am'?' : Morning':' : Evening':'');
  $('sessPick').hidden=!!sess;$('sessBox').hidden=!sess;if(!sess)return;$('alTime').value=(S.alarms||{})[sess]||'';
  forDay(d).filter(x=>sessOf(x)===sess&&!inCircuit(x,d)).forEach(x=>{
    const li=el('li',u);el('span',li,x.n+(x.s?' ('+x.s+')':'')+(x.d==null?' - Every day':''));
    restBtn(li,x);
    const e=el('button',li,'Edit');e.className='x';e.onclick=()=>ask(x.n,x.s||'',d,isW(x),x);
    const k=el('button',li,'Delete');k.className='x';k.onclick=()=>{S.ex=S.ex.filter(i=>i.id!==x.id);change()};
  });
  dayCircuits(d).forEach(c=>{
    const xs=forDay(d).filter(x=>c.ids.includes(x.id)&&sessOf(x)===sess);
    if(xs.length)el('li',u,'🔁 '+c.name+': '+xs.map(x=>x.n).join(', '));
  });
  if(!u.firstChild)el('li',u,'No exercises for this day yet.');
  el('option',s,'+ Add an exercise…').value='';
  for(const [g,items] of [...Object.entries(IRON),...Object.entries(LIB),...Object.entries(MARTIAL),...Object.entries(CARDIO),...Object.entries(FLEX)]){
    const o=el('optgroup',s);o.label=g;
    items.forEach(([n,t])=>el('option',o,n).value=JSON.stringify([n,t]));
  }
}
$('daySel').onchange=()=>{const v=$('daySel').value;$('daySel').value='';if(v){const [n,t]=JSON.parse(v);ask(n,t,open_)}};
$('dayCustom').onclick=()=>ask('','',open_);
$('dayClose').onclick=()=>{open_=null;dayPanel()};
let pick=null;
// خانة المسافة بتظهر لأي نوع سبرنت
function distToggle(){$('distRow').hidden=!(/sprint|shuttle/i.test(pick?.name||$('customName').value)&&$('customUnit').value==='time')}
$('customName').oninput=()=>{if(/sprint|shuttle/i.test($('customName').value))$('customUnit').value='time';distToggle()};
$('customUnit').onchange=distToggle;
function ask(name,s,d,w=false,old=null,timeOnly=false){
  const time=timeOnly||TIMED.has(name)||!!old?.t;
  if(d===null){$('msg').textContent='Choose a training day first.';return}
  pick={name,d,w,old,time,side:(s.match(/each (side|leg)/)||[''])[0]};
  $('sysQ').textContent=name?name+': choose your sets.':'Name your exercise, then choose sets.';
  $('nameRow').hidden=$('wRow').hidden=!!name;$('customW').checked=w;
  $('customName').value=$('customSets').value=$('customMsg').textContent='';
  $('customUnit').value=/seconds|minutes|time/.test(s)?'time':'reps';
  if(old)$('customSets').value=nSets(old);
  const reps=$('customUnit').options[0];reps.hidden=reps.disabled=time;
  if(time&&$('customUnit').value==='reps')$('customUnit').value='time';
  $('customSets').parentNode.firstChild.textContent=time?'Rounds ':'Sets ';
    if(time){$('wRow').hidden=true;$('customW').checked=false;$('sysQ').textContent=(name?name+': ':'Name your exercise. ')+'choose your rounds.'}
  $('customSess').value=old?sessOf(old):(open_!==null&&sess)||'am';
  $('customDist').value=old?.dist??'';distToggle();
  $('sys').hidden=false;$(name?'customSets':'customName').focus();
}
const shut=()=>$('sys').hidden=true;
$('no').onclick=shut;
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('sys').hidden)shut();else{open_=null;dayPanel()}});
addEventListener('hashchange',()=>{shut();open_=null});
$('ok').onclick=()=>{
  const n=pick.name||$('customName').value.trim(),sets=Number($('customSets').value);
  const good=(v,m)=>Number.isInteger(v)&&v>=1&&v<=m;
  if(!n||!good(sets,20)){$('customMsg').textContent=!n?'Enter an exercise name.':'Enter sets (1–20).';return}
  const s=sets+' sets, '+$('customUnit').value+(pick.side?' '+pick.side:'');
  let dist;if(!$('distRow').hidden&&$('customDist').value!==''){
    dist=Number($('customDist').value);
    if(!(dist>0&&dist<=10000)){$('customMsg').textContent='Enter a distance from 1 to 10000 meters.';return}
  }
  if(pick.old)S.ex=S.ex.map(x=>x.id===pick.old.id?{...x,s,p:$('customSess').value,dist}:x);
  else{
    if(S.days&&!S.days.includes(pick.d))S.days=[...S.days,pick.d];
    S.ex.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),n,s,d:pick.d,p:$('customSess').value,t:pick.time,w:pick.name?HEAVY.has(n):$('customW').checked,...(dist?{dist}:{})});
  }
  shut();change();
};
$('addCustom').onclick=()=>{if(ready)ask('','',$('day').value===''?null:+$('day').value)};
$('addIron').onclick=()=>{if(ready)ask('','',$('dayI').value===''?null:+$('dayI').value,true)};
function plan(){
  $('week').textContent='';
  const busy=document.activeElement.closest('#cards,#who');
  if(!busy){$('who').value=S.name||'';$('cards').textContent=''}
  $('who').disabled=!ready;
  $('pick').textContent='';
  ORD.forEach(d=>{
    const t0=(S.titles||{})[d],b=el('button',$('week'),N[d]+(t0?' : '+t0:'')+(training(d)?'':' (Rest)'));b.className='dayb';b.disabled=!ready;b.onclick=()=>openDay(d);
  });
  ORD.forEach(d=>{
    const l=el('label',$('pick')),c=el('input',l);c.type='checkbox';c.checked=training(d);c.disabled=!ready;el('span',l,' '+N[d]);
    c.onchange=()=>{const all=ORD.filter(training);S.days=c.checked?[...all,d]:all.filter(i=>i!==d);change()};
    if(!training(d))return;
    const t=(S.titles||{})[d]||'';
    if(busy)return;
    const h=el('h2',$('cards'),N[d]);h.style.cursor='pointer';h.tabIndex=0;h.onclick=()=>openDay(d);h.onkeydown=e=>{if(e.key==='Enter')openDay(d)};const inp=el('input',$('cards'));inp.value=t;inp.maxLength=30;inp.disabled=!ready;
    inp.placeholder='Workout name, e.g. Chest & Triceps';inp.style.width='100%';
    inp.onchange=()=>{S.titles={...S.titles,[d]:inp.value.trim()};save()};
    const u=el('ul',$('cards'));
    forDay(d).forEach(x=>{
      const li=el('li',u);el('span',li,x.n+(x.s?' ('+x.s+')':'')+(x.d==null?' - Every day':''));
      const k=el('button',li,'Delete');k.className='x';k.disabled=!ready;k.onclick=()=>{S.ex=S.ex.filter(e=>e.id!==x.id);k.blur();change()};
    });
  });
  $('count').textContent='Training days: '+ORD.filter(training).length+' per week';
}
$('who').onchange=()=>{S.name=$('who').value.trim();save();$('ttl').textContent=S.name||'Workout'};
$('prev').onclick=()=>{back++;render()};$('next').onclick=()=>{back--;render()};
function route(){render()}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
[.1,.3,.5,.75,1].forEach(r=>el('i',$('key')).style.background=shade(r));
const take=v=>{S={...v,ex:v.ex.map(x=>({...x})),log:{...v.log}}};
const start=()=>{ready=true;$('msg').textContent=''};
function local(){
  try{const v=localStorage.getItem('tamreen');if(v)take(JSON.parse(v))}catch(e){}
  start();$('msg').textContent='Your data is saved on this device only.';render();
}
(async()=>{
  route();
  if(!window.claude||!claude.use)return local();
  const db=await claude.use('db'),user=await claude.use('user'),id=user&&await user.id();
  if(!db||!id)return local();
  const r=db.doc('data/users/'+id+'/state');
  r.onSnapshot(s=>{
    if(!s.exists&&s.metadata&&s.metadata.fromCache)return;
    if(s.exists)take(s.data());
    ref=r;start();render();
  },()=>{ready=false;$('msg').textContent='Could not load your data. Refresh the page.';render()});
})();
setInterval(()=>{if(ready&&!document.activeElement.matches('input:not([type=checkbox])'))render()},60000);


// light / dark
const mode=document.createElement('button');mode.className='x';mode.id='mode';document.body.prepend(mode);
function theme(t){document.documentElement.dataset.theme=t;mode.textContent=t==='light'?'🌙 Dark':'☀️ Light';document.querySelectorAll('#themeSwitch button').forEach(b=>{b.classList.toggle('on',b.dataset.themeVal===t);b.setAttribute('aria-pressed',b.dataset.themeVal===t)});try{localStorage.setItem('theme',t)}catch(e){}}
let saved='dark';try{saved=localStorage.getItem('theme')||'dark'}catch(e){}
theme(saved);
mode.onclick=()=>theme(document.documentElement.dataset.theme==='light'?'dark':'light');

// ===== Search and filter =====
function filterLib(){
  const q=document.getElementById('q');if(!q)return;
  const box=['lib','libI','libM','libC','libS','libF'].map(i=>document.getElementById(i)).find(Boolean);
  const cat=document.getElementById('cat'),stat=document.getElementById('stat');
  const norm=t=>t.toLowerCase().replace(/[^\p{L}\p{N} ]/gu,'');
  if(cat.options.length<2)box.querySelectorAll('h2').forEach(h=>el('option',cat,h.textContent).value=h.textContent);
  const words=norm(q.value).split(' ').filter(Boolean);
  let total=0;
  box.querySelectorAll('section').forEach(sec=>{
    const group=sec.querySelector('h2').textContent;let shown=0;
    sec.querySelectorAll('li').forEach(li=>{
      const text=norm(li.querySelector('span').textContent+' '+group).replace(/ /g,'');
      const added=li.querySelector('button').textContent==='Added';
      const ok=words.every(w=>text.includes(w))&&(!stat.value||(stat.value==='added')===added);
      li.hidden=!ok;if(ok)shown++;
    });
    sec.hidden=!shown||(!!cat.value&&cat.value!==group);
    if(!sec.hidden)total+=shown;
  });
  document.getElementById('none').hidden=!!total;
}
for(const id of ['q','cat','stat'])document.getElementById(id)?.addEventListener('input',filterLib);

// ===== Settings =====
function soundOn(){try{return localStorage.getItem('sound')!=='0'}catch(e){return true}}
function settingsUI(){
  if(!document.getElementById('settings'))return;
  document.getElementById('storageInfo').textContent=!ready?'Loading…':ref?'Saved to your account.':'Saved in this browser on this device only.';
  for(const id of ['exportBtn','importBtn','resetBtn'])document.getElementById(id).disabled=!ready;
}
function toast(text,type='ok'){
  const t=el('div',document.body,text);t.className='toast '+type;t.setAttribute('role','status');
  setTimeout(()=>t.remove(),3000);
}
// destructive buttons need a second click within 4 seconds
function twice(btn,warning,action){
  const label=btn.textContent;let timer=null;
  const undo=()=>{clearTimeout(timer);timer=null;btn.textContent=label};
  btn.onclick=()=>{
    if(!ready)return;
    if(timer){undo();action();return}
    btn.textContent=warning;timer=setTimeout(undo,4000);
  };
}
function validData(v){
  const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
  return obj(v)&&Array.isArray(v.ex)&&v.ex.every(x=>obj(x)&&typeof x.id==='string'&&typeof x.n==='string')
    &&obj(v.log)&&Object.values(v.log).every(r=>obj(r)&&Array.isArray(r.done)&&Object.values(r.data||{}).every(e=>obj(e)&&Array.isArray(e.sets)&&e.sets.length))
    &&(v.days==null||Array.isArray(v.days));
}
if(document.getElementById('settings')){
  const get=id=>document.getElementById(id);
  document.querySelectorAll('#themeSwitch button').forEach(b=>b.onclick=()=>theme(b.dataset.themeVal));
  mode.addEventListener('click',()=>theme(document.documentElement.dataset.theme));
  theme(document.documentElement.dataset.theme);

  get('setRest').value=rest.value;
  get('setRest').onchange=()=>{
    const v=Math.min(600,Math.max(0,Math.round(Number(get('setRest').value)||0)));
    get('setRest').value=rest.value=v;rest.onchange();toast('Rest timer saved');
  };
  get('setSound').checked=soundOn();
  get('setSound').onchange=()=>{
    try{localStorage.setItem('sound',get('setSound').checked?'1':'0');toast('Sound setting saved')}
    catch(e){toast('Browser storage is unavailable.','error')}
  };
  get('exportBtn').onclick=()=>{
    if(!ready)return;
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));
    a.download='workout-backup-'+key(new Date())+'.json';
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  twice(get('importBtn'),'Replaces your data. Click again',()=>get('importFile').click());
  get('importFile').onchange=async()=>{
    const file=get('importFile').files[0];if(!file)return;
    try{
      const v=JSON.parse(await file.text());
      if(!validData(v))throw new Error('bad file');
      take(v);save();render();toast('Backup imported');
    }catch(e){toast('This file is not a valid backup.','error')}
    get('importFile').value='';
  };
  twice(get('resetBtn'),'Click again to delete everything',()=>{
    S={ex:[],log:{}};save();render();toast('All data deleted');
  });
  settingsUI();
}
