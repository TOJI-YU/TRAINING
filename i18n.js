// ===== Arabic interface. The code and saved data stay in English; only what is shown changes. =====
(()=>{
let lang='en';try{lang=localStorage.getItem('lang')==='ar'?'ar':'en'}catch(e){}
window.LANG=lang;window.tr=t=>t;
// language buttons on the settings page
document.querySelectorAll('#langSwitch button').forEach(b=>{
  b.classList.toggle('on',b.dataset.lang===lang);b.setAttribute('aria-pressed',b.dataset.lang===lang);
  b.onclick=()=>{try{localStorage.setItem('lang',b.dataset.lang)}catch(e){return}location.reload()};
});
if(lang!=='ar')return;
document.documentElement.lang='ar';document.documentElement.dir='rtl';

const D={
// menu and titles
'Progress':'التقدم','My Plan':'خطتي','Calisthenics':'كاليسثنكس','Weights':'الحديد','Martial Arts':'فنون القتال','Cardio':'كارديو','Exercise Progress':'تقدم التمارين','Ready Plans: Bodyweight':'خطط جاهزة: وزن الجسم','Ready Plans: Weights':'خطط جاهزة: الحديد','Settings':'الإعدادات','Account':'الحساب','Workout':'تمرين',
'Loading your data…':'جاري تحميل بياناتك…','Loading…':'جاري التحميل…','Your data is saved on this device only.':'بياناتك محفوظة على الجهاز ده بس.','Could not save. Check your connection and try again.':'معرفناش نحفظ. راجع النت وحاول تاني.','Browser storage is unavailable.':'التخزين في المتصفح مش متاح.','Could not load your data. Refresh the page.':'معرفناش نحمل بياناتك. حدّث الصفحة.',
'☀️ Light':'☀️ فاتح','🌙 Dark':'🌙 غامق',
// home
'6-Month Progress':'تقدم ٦ شهور','Completed Days':'أيام مكتملة','Active Days':'أيام نشطة','Day Streak':'أيام ورا بعض','Previous':'السابق','Next':'التالي','Exercises':'التمارين','Today':'النهارده','Current Exercise':'التمرين الحالي','Finish Set':'خلصت الجولة','Start Timer':'شغل العداد','Stop & Save':'وقف واحفظ','Stop':'وقف','Rest (seconds)':'الراحة (ثانية)','Rest':'راحة','Rest Day':'يوم راحة','Rest day.':'يوم راحة.','You completed today’s workout':'خلصت تمرين النهارده','No exercises added yet':'لسه مضفتش تمارين','No exercises added yet.':'لسه مضفتش تمارين.','Add exercises from the Calisthenics page.':'ضيف تمارين من صفحة كاليسثنكس.',
// days
'Sunday':'الأحد','Monday':'الاثنين','Tuesday':'الثلاثاء','Wednesday':'الأربعاء','Thursday':'الخميس','Friday':'الجمعة','Saturday':'السبت','Every day':'كل يوم',
// plan and day window
'Plan Name':'اسم الخطة','Enter plan name':'اكتب اسم الخطة','Training Days':'أيام التمرين','Workout name, e.g. Chest & Triceps':'اسم التمرينة، مثلاً صدر وتراي','Delete':'امسح','Edit':'عدّل','Close':'اقفل','Back':'رجوع','☀️ Morning Training':'☀️ تمرين الصبح','🌙 Evening Training':'🌙 تمرين بالليل','Morning':'الصبح','Evening':'بالليل','Morning training time':'ميعاد تمرين الصبح','Evening training time':'ميعاد تمرين بالليل','Alarm time':'ميعاد المنبه','Add to phone calendar':'ضيف لتقويم الموبايل','This alarm works while the site is open. When it is closed, use the calendar.':'المنبه بيشتغل والموقع مفتوح. لو مقفول استخدم التقويم.','+ Add an exercise…':'+ ضيف تمرين…','No exercises for this day yet.':'مفيش تمارين لليوم ده لسه.','Set the time first':'حدد الوقت الأول',
'+ Add Custom Exercise':'+ ضيف تمرين من عندك','! SYSTEM':'! النظام','SYSTEM':'النظام','Exercise':'التمرين','Session':'الفترة','Sets':'الجولات','Rounds':'اللفات','Type':'النوع','Reps':'العدات','Time':'وقت','Uses weight':'بأوزان','Accept':'موافق','Cancel':'إلغاء','OK':'تمام','Enter an exercise name.':'اكتب اسم التمرين.','Enter sets (1–20).':'اكتب عدد الجولات (١–٢٠).','Choose a training day first.':'اختار يوم تمرين الأول.','Name your exercise, then choose sets.':'سمّي التمرين وبعدين اختار الجولات.','Name your exercise. choose your rounds.':'سمّي التمرين واختار اللفات.','kg':'كجم',
// library pages
'Calisthenics Exercises':'تمارين الكاليسثنكس','Weight Training':'تمارين الحديد','Add to day:':'ضيف ليوم:','Choose an exercise, then set your sets and reps.':'اختار تمرين وحدد الجولات والعدات.','Choose an exercise, then set your rounds or sets and time or reps.':'اختار تمرين وحدد الجولات والوقت أو العدات.','Search exercises':'دور على تمرين','All categories':'كل الأقسام','All exercises':'كل التمارين','Added to this day':'مضاف لليوم ده','Not added yet':'لسه متضافش','No exercises match. Try another word or filter.':'مفيش تمرين مطابق. جرب كلمة أو فلتر تاني.','Add':'ضيف','Added':'اتضاف',
// categories
'Weighted Calisthenics':'كاليسثنكس بأوزان','Push Strength':'قوة الدفع','Pull Strength':'قوة السحب','Lower Body':'الجزء السفلي','Core & Static Holds':'البطن والثبات','Dynamic Core':'بطن حركي','One-Arm':'بإيد واحدة','Explosive Push':'دفع انفجاري','Explosive Pull':'سحب انفجاري','Explosive Lower Body':'رجل انفجاري','Skills & Progressions':'مهارات وتدرجات','Chest':'صدر','Back ':'ضهر','Shoulders':'كتف','Biceps':'باي','Triceps':'تراي','Forearms':'سواعد','Legs':'رجل','Hamstrings & Glutes':'خلفية ومؤخرة','Calves':'سمانة','Core':'بطن','Power & Olympic':'قدرة وأولمبي','Boxing Basics':'أساسيات الملاكمة','Bag Work':'تمارين الكيس','Kickboxing & Muay Thai':'كيك بوكسينج ومواي تاي','Karate':'كاراتيه','Taekwondo':'تايكوندو','Judo':'جودو','Brazilian Jiu-Jitsu':'جوجيتسو برازيلي','Wrestling':'مصارعة','MMA':'فنون قتالية مختلطة','Running':'الجري','Machines':'الأجهزة','Jump Rope':'نط الحبل','Outdoor':'خارج البيت',
// progress page
'Finish an exercise to see your progress here.':'خلص تمرين عشان تشوف تقدمك هنا.','Monthly Summary':'ملخص الشهر',
// ready plans
'Note':'ملاحظة','This is not a main training program. It is only a starting point for beginners and may not suit you.':'ده مش برنامج تدريب أساسي. ده مجرد بداية للمبتدئين وممكن ميناسبكش.','This is a lot for a beginner: keep these days light.':'ده كتير على المبتدئ: خلي الأيام دي خفيفة.','Use this plan':'استخدم الخطة دي','Create plan':'اعمل الخطة','This replaces your current exercises (your history stays). Click again to confirm.':'ده هيستبدل تمارينك الحالية (سجلك هيفضل). دوس تاني للتأكيد.','Plan created. You will find it in My Plan.':'الخطة اتعملت. هتلاقيها في خطتي.',
'General':'عام','Endurance':'تحمل','Strength':'قوة','Skill':'مهارة','Beginner Weights':'حديد للمبتدئين','Full body':'الجسم كله','Full body A':'الجسم كله أ','Full body B':'الجسم كله ب','Full body C':'الجسم كله ج','Upper body':'الجزء العلوي','Upper body A':'علوي أ','Upper body B':'علوي ب','Legs and core':'رجل وبطن','Legs and core A':'رجل وبطن أ','Legs and core B':'رجل وبطن ب','Light core':'بطن خفيف','Light arms and core':'دراع وبطن خفيف','Push':'دفع','Pull':'سحب','Push A':'دفع أ','Push B':'دفع ب','Pull A':'سحب أ','Pull B':'سحب ب',
// settings
'Appearance':'المظهر','Theme':'الثيم','Choose dark or light mode.':'اختار الوضع الغامق أو الفاتح.','Dark':'غامق','Light':'فاتح','Language':'اللغة','Site language':'لغة الموقع','Exercise names stay in English.':'أسامي التمارين بتفضل بالإنجليزي.','Rest timer (seconds)':'عداد الراحة (ثانية)','Time between sets. 0 disables the timer.':'الوقت بين الجولات. ٠ بيقفل العداد.','Sound on timer end':'صوت لما العداد يخلص','Beep when the rest timer finishes.':'صفارة لما الراحة تخلص.','Data':'البيانات','Storage':'التخزين','Saved to your account.':'محفوظة في حسابك.','Saved in this browser on this device only.':'محفوظة في المتصفح على الجهاز ده بس.','Export backup':'تصدير نسخة احتياطية','Download all your data as a JSON file.':'نزّل كل بياناتك في ملف JSON.','Export':'تصدير','Import backup':'استرجاع نسخة احتياطية','Restore data from a previously exported file.':'استرجع البيانات من ملف صدرته قبل كده.','Import':'استيراد','Danger zone':'منطقة الخطر','Reset all data':'امسح كل البيانات','This cannot be undone.':'مينفعش ترجع فيها.','Replaces your data. Click again':'هيستبدل بياناتك. دوس تاني','Click again to delete everything':'دوس تاني عشان تمسح كل حاجة','Backup imported':'النسخة اترجعت','This file is not a valid backup.':'الملف ده مش نسخة احتياطية سليمة.','All data deleted':'كل البيانات اتمسحت','Rest timer saved':'عداد الراحة اتحفظ','Sound setting saved':'إعداد الصوت اتحفظ',
'Reminders':'التذكيرات','Notifications':'الإشعارات','Shows today’s training when you first open the app each day.':'بيعرض تمرين النهارده أول ما تفتح كل يوم.','Enable':'شغّل','Calendar reminder':'تذكير في التقويم','Adds your training days to the phone calendar. Download again if you change them.':'بيضيف أيام التمرين لتقويم الموبايل. نزّله تاني لو غيرتها.','Add to calendar':'ضيف للتقويم','This browser does not support notifications.':'المتصفح ده مش بيدعم الإشعارات.','Notifications enabled':'الإشعارات اشتغلت','Notifications are blocked.':'الإشعارات محظورة.','Choose training days first.':'اختار أيام التمرين الأول.','NEW RECORD':'رقم قياسي جديد',
// account
'Email':'الإيميل','Password (6+ characters)':'الباسورد (٦ حروف على الأقل)','Sign in':'دخول','Create account':'اعمل حساب','My Profile':'ملفي','Name':'الاسم','Weight (kg)':'الوزن (كجم)','Height (cm)':'الطول (سم)','Save':'احفظ','Sign out':'خروج','Profile saved.':'اتحفظ.','Synced.':'تمت المزامنة.','Check your email to confirm, then sign in.':'أكد من الإيميل وبعدين سجل دخول.','Connect to the internet before signing out.':'اتصل بالنت قبل ما تخرج.','No connection. Your data is still saved on this device.':'مفيش نت. بياناتك محفوظة على الجهاز.',
// circuits
'Circuits':'السيركت','Pick some of your exercises and do them back to back.':'اختار كام تمرين من تمارينك والعبهم ورا بعض.','Start':'ابدأ','Delete?':'تمسح؟','Its exercises were deleted.':'تمارينه اتمسحت.','+ New circuit':'+ سيركت جديد','Add exercises first, then you can build a circuit.':'ضيف تمارين الأول وبعدين اعمل سيركت.','New circuit':'سيركت جديد','Edit circuit':'تعديل السيركت','Tap exercises in the order you want to do them.':'دوس على التمارين بالترتيب اللي عاوزه.','Order, and reps or time for each exercise':'الترتيب، وعدات أو وقت لكل تمرين','Nothing chosen yet.':'لسه مخترتش حاجة.','Time (sec)':'وقت (ثانية)','Rest between exercises (sec)':'الراحة بين التمارين (ثانية)','0 means superset: go straight to the next exercise.':'٠ يعني سوبر سيت: تدخل على التمرين اللي بعده على طول.','Rest between rounds (sec)':'الراحة بين اللفات (ثانية)','Choose at least 2 exercises.':'اختار تمرينين على الأقل.','Enter reps or time for every exercise.':'اكتب العدات أو الوقت لكل تمرين.','End circuit':'إنهاء السيركت','Click again to end':'دوس تاني للإنهاء','Get ready':'استعد','Skip rest':'عدّي الراحة','Done':'خلصت','Skip':'عدّي','Enter your reps.':'اكتب العدات.','Enter the weight, then tap Done.':'اكتب الوزن ودوس خلصت.','Enter the weight before you start.':'اكتب الوزن قبل ما تبدأ.','CIRCUIT COMPLETE':'السيركت خلص','CIRCUIT ENDED':'السيركت اتقفل','No sets to save.':'مفيش جولات تتحفظ.'};
D['Back']='رجوع';

const word=k=>D[k]??(k==='Back'?'ضهر':k);
const units=t=>t.replace(/(\d[\d–]*) sets\b/g,'$1 جولات').replace(/(\d[\d–]*) rounds\b/g,'$1 لفات').replace(/(\d[\d–]*) reps\b/g,'$1 عدة')
  .replace(/(\d[\d–]*) (?:seconds|sec)\b/g,'$1 ثانية').replace(/\breps\b/g,'عدات').replace(/\btime\b/g,'وقت').replace(/\bseconds\b/g,'ثانية')
  .replace(/\beach side\b/g,'كل ناحية').replace(/\beach leg\b/g,'كل رجل').replace(/ kg\b/g,' كجم').replace(/ - Every day/g,' - كل يوم');
const P=[
  [/^Set (\d+) of (\d+)$/,'الجولة $1 من $2'],[/^✓ Set (\d+): (.*)$/,(m,a,b)=>'✓ الجولة '+a+': '+units(b)],
  [/^Last time \((.*?)\): (.*)$/,(m,a,b)=>'آخر مرة ('+a+'): '+units(b)],
  [/^Round (\d+) of (\d+), exercise (\d+) of (\d+)$/,'اللفة $1 من $2، التمرين $3 من $4'],[/^Round (\d+) done\. Rest$/,'اللفة $1 خلصت. ارتاح'],
  [/^Next: (.*) \(round (\d+) of (\d+)\)$/,'اللي بعده: $1 (اللفة $2 من $3)'],[/^Target: (.*)$/,(m,a)=>'المطلوب: '+units(a)],
  [/^(\d+) sets saved\.$/,'اتحفظ $1 جولات.'],[/^Rest (\d+:\d+)$/,'راحة $1'],
  [/^Jan – Jun (\d+)$/,'يناير – يونيو $1'],[/^Jul – Dec (\d+)$/,'يوليو – ديسمبر $1'],
  [/^Training days: (\d+) per week$/,'أيام التمرين: $1 في الأسبوع'],
  [/^Training days: (\d+) \(last month (\d+), (.*)\)$/,'أيام التمرين: $1 (الشهر اللي فات $2، $3)'],
  [/^Sets: (\d+) \(last month (\d+), (.*)\)$/,'الجولات: $1 (الشهر اللي فات $2، $3)'],
  [/^Start: (.*) \| Latest: (.*) \| Best: (.*) \| Change: (.*)$/,(m,a,b,c,d)=>'البداية: '+a+' | الأخير: '+b+' | الأفضل: '+c+' | التغير: '+units(d).replace('(kg)','(كجم)')],
  [/^Previous best: (.*)$/,(m,a)=>'أفضل رقم قبل كده: '+units(a)],
  [/^(\d+) Days per Week$/,'$1 أيام في الأسبوع'],[/^Choose (\d+) days:$/,'اختار $1 أيام:'],[/^Choose exactly (\d+) days\.$/,'اختار $1 أيام بالظبط.'],
  [/^Day (\d+): (.*)$/,(m,a,b)=>'اليوم '+a+': '+word(b)],[/^(.*) · Rest (\d+) seconds$/,(m,a,b)=>word(a)+' · راحة '+b+' ثانية'],
  [/^Today is (\w+), a training day(?:: (.*))?\.$/,(m,d,t)=>'النهارده '+word(d)+'، يوم تمرين'+(t?': '+word(t):'')+'.'],[/^Today is (\w+)\.$/,(m,d)=>'النهارده '+word(d)+'.'],
  [/^(.*): choose your (?:sets|rounds)\.$/,'$1: اختار الجولات.'],
  [/^(\w+) : (.*)$/,(m,a,b)=>word(a)+' : '+word(b)],[/^(.*) \(Rest\)$/,(m,a)=>units(word(a.split(' : ')[0]))+' (راحة)'],
  [/^([☀🌙]️? )?(.*) : (.*)$/,(m,i,a,b)=>(i||'')+a+' : '+word(b)],
  [/^(\d+)\. (.*) \((\w[\w ]*)\)$/,(m,a,b,d)=>a+'. '+b+' ('+word(d)+')'],
  [/^(\d+)\. (.*) \(([\w ]+)\)$/,(m,a,b,d)=>a+'. '+b+' ('+word(d)+')'],
  [/^Could not sync: (.*)$/,'معرفناش نزامن: $1']];
window.tr=text=>{
  const t=text.trim();if(!t)return text;
  let out=D[t];
  if(out===undefined){
    const p=P.find(([re])=>re.test(t));
    out=p?t.replace(p[0],p[1]):units(t);
  }
  return out===t?text:text.replace(t,()=>out);
};
const ATTR=['placeholder','aria-label'];
function walk(n){
  if(n.nodeType===3){
    if(n.parentNode&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName))return;
    // "Back" is both a button and a muscle group
    const v=n.nodeValue==='Back'&&n.parentNode.nodeName!=='BUTTON'?'ضهر':tr(n.nodeValue);
    if(v!==n.nodeValue)n.nodeValue=v;return;
  }
  if(n.nodeType!==1||n.closest('#langSwitch'))return;
  for(const a of ATTR){const v=n.getAttribute(a);if(v){const t=tr(v);if(t!==v)n.setAttribute(a,t)}}
  n.childNodes.forEach(walk);
}
new MutationObserver(list=>{
  for(const m of list){
    if(m.type==='childList')m.addedNodes.forEach(walk);else walk(m.target);
  }
}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
walk(document.body);
const title=document.querySelector('title');if(title)title.textContent=title.textContent.split(' | ').map(tr).join(' | ');
})();
