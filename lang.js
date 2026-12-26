// ===== Arabic / English switch. Exercise names and your own text stay as typed =====
(()=>{
let lang='en';try{lang=localStorage.getItem('lang')||'en'}catch(e){}
const D={};`Progress=التقدم|My Plan=خطتي|Calisthenics=وزن الجسم|Weights=الحديد|Martial Arts=الفنون القتالية|Cardio=كارديو|Exercise Progress=تقدم التمارين|Ready Plans: Bodyweight=خطط جاهزة: وزن الجسم|Ready Plans: Weights=خطط جاهزة: الحديد|Settings=الإعدادات|Account=الحساب|Workout=التمرين|Loading your data…=جاري تحميل بياناتك…
6-Month Progress=تقدم ٦ شهور|Completed Days=أيام مكتملة|Active Days=أيام نشطة|Day Streak=أيام متتالية|Previous=السابق|Next=التالي|Exercises=التمارين|Today=النهارده|Current Exercise=التمرين الحالي|Finish Set=خلصت المجموعة|Start Timer=ابدأ المؤقت|Stop=إيقاف|Stop & Save=إيقاف وحفظ|Rest (seconds)=الراحة (ثانية)|Reps=العدات|Weight (kg)=الوزن (كجم)|Rest Day=يوم راحة|Rest day.=يوم راحة.|You completed today’s workout=خلصت تمرين النهارده|Now do your circuit=دلوقتي اعمل السيركل|No exercises added yet=لسه مفيش تمارين
Saturday=السبت|Sunday=الأحد|Monday=الاثنين|Tuesday=الثلاثاء|Wednesday=الأربعاء|Thursday=الخميس|Friday=الجمعة|Every day=كل يوم|Full body=جسم كامل|Upper body=علوي|Legs and core=رجل وبطن|Light core=بطن خفيف|Push=دفع|Pull=سحب|Rest=راحة
Morning Training=تمرين صباحي|Evening Training=تمرين مسائي|Morning=صباحي|Evening=مسائي|Back=رجوع|Alarm time=ميعاد المنبه|Add to phone calendar=أضف لتقويم الموبايل|This alarm works while the site is open. When it is closed, use the calendar.=المنبه بيشتغل والموقع مفتوح. وهو مقفول استخدم التقويم.|Edit=تعديل|Delete=مسح|Delete?=تمسح؟|Close=إغلاق|Save=حفظ|Cancel=إلغاء|OK=تمام|+ Add an exercise…=+ ضيف تمرين…|+ Add Custom Exercise=+ ضيف تمرين خاص|No exercises for this day yet.=مفيش تمارين لليوم ده.|Sets=المجاميع|Session=الوقت|Name=الاسم
Circuits=السيركل|Start=ابدأ|+ New circuit=+ سيركل جديد|New circuit=سيركل جديد|Edit circuit=تعديل السيركل|Day=اليوم|Order=الترتيب|Rounds=الجولات|Count by=العد بـ|Each exercise as it is=كل تمرين بنوعه|Time=الوقت|Target reps (for Reps)=العدات المطلوبة|Work time for timed exercises (sec)=مدة تمرين الوقت (ثانية)|Rest between exercises (sec)=الراحة بين التمارين (ثانية)|Rest between rounds (sec)=الراحة بين الجولات (ثانية)|Done=تم|Skip=تخطي|Skip rest=تخطي الراحة|End circuit=إنهاء السيركل|Get ready=استعد|Nothing chosen yet.=لسه مختارتش حاجة.
Plan Name=اسم الخطة|Enter plan name=اكتب اسم الخطة|Training Days=أيام التمرين|Note=ملاحظة|This is not a main training program. It is only a starting point for beginners and may not suit you.=دي مش خطة أساسية، دي مجرد بداية للمبتدئين ومش شرط تناسبك.|This is a lot for a beginner: keep these days light.=ده كتير على مبتدئ: خد الأيام دي خفيفة.|Use this plan=استخدم الخطة|Create plan=أنشئ الخطة|General=عام|Endurance=تحمل|Strength=قوة|Skill=مهارة|Beginner Weights=مبتدئ حديد
Appearance=المظهر|Theme=الثيم|Choose dark or light mode.=اختار الداكن أو المنور.|Dark=داكن|Light=منور|Data=البيانات|Storage=التخزين|Export backup=تصدير نسخة|Export=تصدير|Import backup=استيراد نسخة|Import=استيراد|Danger zone=منطقة الخطر|Reset all data=مسح كل البيانات|This cannot be undone.=مينفعش ترجع فيه.|Reminders=التذكيرات|Notifications=الإشعارات|Enable=تفعيل|Calendar reminder=تذكير التقويم|Add to calendar=أضف للتقويم|Sound on timer end=صوت آخر المؤقت
Email=الإيميل|Password (6+ characters)=كلمة السر (٦ على الأقل)|Sign in=تسجيل الدخول|Create account=إنشاء حساب|My Profile=ملفي|Height (cm)=الطول (سم)|Sign out=تسجيل الخروج
Search exercises=ابحث عن تمرين|All categories=كل الأقسام|All exercises=كل التمارين|Added to this day=مضاف لليوم|Not added yet=لسه مش مضاف|Add to day:=ضيف ليوم:|Calisthenics Exercises=تمارين وزن الجسم|Weight Training=تمارين الحديد|Monthly Summary=ملخص الشهر|SYSTEM=تنبيه
Enter a distance from 1 to 10000 meters.=اكتب مسافة من ١ لـ ١٠٠٠٠ متر.
Distance (m)=المسافة (متر)
Start Timer=ابدأ المؤقت
Enter the distance in meters before you start.=اكتب المسافة بالمتر قبل ما تبدأ.
Agility & Sprint=رشاقة وسبرنت
Flexibility=المرونة
Warm up well before sprinting. Choose an exercise, then set your sets and reps or time.=سخّن كويس قبل السبرنت. اختار تمرين وحدد المجاميع والعدات أو الوقت.
Stretch gently, never into pain. Choose an exercise, then set your sets and time or reps.=اعمل الإطالة بهدوء ومن غير ألم. اختار تمرين وحدد المجاميع والوقت أو العدات.
Your data is saved on this device only.=بياناتك محفوظة على الجهاز ده بس.
Add exercises from the Calisthenics page.=ضيف تمارين من صفحة وزن الجسم.
Pick some of your exercises and do them back to back.=اختار كام تمرين واعملهم ورا بعض.
Add exercises first, then you can build a circuit.=ضيف تمارين الأول وبعدين اعمل سيركل.
Beep when the rest timer finishes.=صوت لما مؤقت الراحة يخلص.
Time between sets. 0 disables the timer.=الوقت بين المجاميع. صفر بيقفل المؤقت.
Rest timer (seconds)=مؤقت الراحة (ثانية)
Saved in this browser on this device only.=محفوظة في المتصفح على الجهاز ده بس.
Download all your data as a JSON file.=نزّل كل بياناتك في ملف JSON.
Restore data from a previously exported file.=رجّع البيانات من ملف صدّرته قبل كده.
Shows today’s training when you first open the app each day.=بيعرض تمرين النهارده أول ما تفتح الموقع كل يوم.
Adds your training days to the phone calendar. Download again if you change them.=بيضيف أيام تمرينك لتقويم الموبايل. نزّله تاني لو غيرتها.
No connection. Your data is still saved on this device.=مفيش نت. بياناتك لسه محفوظة على الجهاز.
To create an account you need a valid email address and a password of at least 6 characters. You may have to confirm your email before signing in.=عشان تعمل حساب محتاج إيميل صحيح وكلمة سر ٦ حروف على الأقل. ممكن تحتاج تأكد الإيميل قبل الدخول.
To create an account you need a valid email address and a password of at least 6 characters.=عشان تعمل حساب محتاج إيميل صحيح وكلمة سر ٦ حروف على الأقل.`.split(/[|\n]/).forEach(p=>{const i=p.indexOf('=');D[p.slice(0,i)]=p.slice(i+1)});
const R=[[/^Day (\d+): (.+)/,(m,n,t)=>'اليوم '+n+': '+tr(t)],[/^(\d+) Days per Week$/,'$1 أيام في الأسبوع'],[/^Rest (\d+)s$/,'راحة $1ث'],[/^(.+) · Rest (\d+) seconds$/,(m,a,n)=>tr(a)+' · راحة '+n+' ثانية'],[/^Choose (\d+) days:$/,'اختار $1 أيام:'],
  [/\b(\d+) sets\b/g,'$1 مجاميع'],[/\breps\b/g,'عدات'],[/\bseconds\b/g,'ثانية'],[/\btime\b/g,'وقت'],[/\brounds\b/g,'جولات']];
function tr(s){
  const t=s.trim();if(!t)return s;
  if(D[t])return s.replace(t,D[t]);
  const m=t.match(/^(.*?)( : |: |, )(.+)$/);
  if(m&&D[m[1]])return D[m[1]]+m[2]+tr(m[3]);
  if(/^(☀️|🌙) /.test(t))return t.replace(/ (.+)/,(a,b)=>' '+tr(b));
  if(/^Day \d|Days per|^Rest \d|· Rest|^Choose \d|\d sets|\(\d+ rounds\)/.test(t))return R.reduce((v,[a,b])=>v.replace(a,b),s);
  return s;
}
const seen=new WeakMap();
function one(o,k,get,set){
  let m=seen.get(o)||{};const now=get();if(now==null)return;
  if(!m[k]||now!==m[k].out)m[k]={en:now};
  const out=lang==='ar'?tr(m[k].en):m[k].en;m[k].out=out;seen.set(o,m);
  if(out!==now)set(out);
}
let obs;
function apply(){
  obs?.disconnect();
  document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){
    const p=n.parentElement;if(/SCRIPT|STYLE/.test(p.tagName))continue;
    if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',p.textContent);
    one(n,'t',()=>n.nodeValue,v=>n.nodeValue=v);
  }
  document.querySelectorAll('[placeholder]').forEach(i=>one(i,'p',()=>i.placeholder,v=>i.placeholder=v));
  obs?.observe(document.body,{subtree:true,childList:true,characterData:true});
}
const st=document.createElement('style');
st.textContent='.lang{display:flex;width:max-content;margin:6px auto 10px}[dir=rtl] main,[dir=rtl] section{direction:rtl}';
document.head.append(st);
const box=document.createElement('div');box.className='theme-switch lang';box.dir='ltr';
for(const [v,t] of [['ar','ع'],['en','EN']]){
  const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.lang=v;b.className=v===lang?'on':'';
  b.onclick=()=>{lang=v;try{localStorage.setItem('lang',v)}catch(e){}box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.lang===v));apply()};
  box.append(b);
}
document.getElementById('ttl').after(box);
obs=new MutationObserver(apply);apply();
})();
