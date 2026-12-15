"use strict";
const m=document.getElementById("m"),L=["أ","ب","ج","د"];
const W={1:4,2:3,3:4,4:5,5:3,6:3,7:3,8:5,9:5,10:4,11:5,12:3,13:6,14:4,15:5,16:4,17:5,18:6,19:3,20:6,21:5,22:5,23:4};
let days=null,cache={},allDays=[];const avail=x=>(allDays=x);
const load=()=>{try{return JSON.parse(localStorage.getItem("gs"))||{}}catch(e){return {}}};
let mem=load();const save=()=>{try{localStorage.setItem("gs",JSON.stringify(mem))}catch(e){}};
function el(t,cls,text,parent=m){const e=document.createElement(t);if(cls)e.className=cls;if(text!=null)e.textContent=text;parent.appendChild(e);return e}
function link(href,text,cls="b",p=m){const a=el("a",cls,text,p);a.href=href;return a}
async function getDay(d){if(!cache[d.day]){const r=await fetch("data/"+d.file);if(!r.ok)throw Error();cache[d.day]=await r.json()}return cache[d.day]}
// رسالة تتغير يوميًّا الساعة 5 فجرًا بتوقيت السعودية (02:00 UTC)
const msgDay=()=>Math.floor((Date.now()-2*36e5)/864e5);
async function daily(box){try{const M=await(await fetch("data/messages.json")).json();const set=()=>{box.textContent="🌅 "+M[msgDay()%M.length];box.dataset.d=msgDay()};set();
const t=setInterval(()=>{if(!box.isConnected)clearInterval(t);else if(+box.dataset.d!==msgDay())set()},30000)}catch(e){box.remove()}}
function home(){const total=days.reduce((a,d)=>a+d.count,0),last=days[days.length-1],cur=days.find(d=>!mem["f"+d.day])||last;
if(!last){el("p","","الموقع قيد التجهيز. ستظهر المجموعة الأولى بعد اعتماد أسئلته.");link("#refs","المعايير والأوزان");return}
el("p","","منصة تدريبية مجانية للاستعداد لاختبار الرخصة المهنية في الجغرافيا. الأسئلة تدريبية وليست من أسئلة هيئة تقويم التعليم والتدريب.");
el("p","s","تنبيه: راجع الأسئلة مراجع آلي واحد، ولم تمر على لجنة مختصين مستقلة. إن لاحظت خطأ فتحقق من مرجعك.");
el("p","s","إجمالي الأسئلة المنشورة: "+total+" · تُحفظ نتائجك على هذا الجهاز فقط.");
link("#day/"+cur.day,(mem["f"+cur.day]?"راجع المجموعة ":"ابدأ المجموعة ")+cur.day,"b p");if(four())link("#exam","المهمة التالية: اختبار 88 سؤالًا","b p");el("h3","","جميع المجموعات");
[...days].reverse().forEach(d=>{const s=mem["s"+d.day]||{},a=mem["d"+d.day]||{},k=mem["f"+d.day]?d.count:Object.keys(s).length;link("#day/"+d.day,"المجموعة "+d.day+(mem["f"+d.day]?" ✅":"")+" · حللت "+k+" من "+d.count);if(!mem["f"+d.day])el("button","p","اعتماد المجموعة "+d.day+" كمكتملة").onclick=()=>{mem["f"+d.day]=1;save();route()}});
link("#exam","الاختبار");link("#refs","المعايير والأوزان")}
// لا انتقال قبل اختيار الإجابة الصحيحة؛ first = أول اختيار
function card(q,first,solved,onPick){const c=el("div","c");el("div","s",q.d+" · معيار 6.12."+q.st+" · "+q.lv+" · "+q.source,c);el("p","",q.q,c);
const bs=q.o.map((o,i)=>el("button","",L[i]+") "+o,c)),msg=el("p","",null,c);
const wrong=k=>{bs[k].className="no";bs[k].disabled=true;msg.textContent="❌ خطأ، حاول مرة أخرى."};
const right=()=>{bs.forEach(b=>b.disabled=true);bs[q.a].className="ok";msg.textContent="✅ صحيح: "+L[q.a]+". "+q.e;if(q.k&&!c.querySelector(".key"))el("p","key","🔑 للحفظ: "+q.k,c)};
if(first!=null&&first!==q.a)wrong(first);if(solved)right();
else bs.forEach((b,i)=>b.onclick=()=>{const ok=i===q.a;if(ok)right();else wrong(i);onPick(i,ok)});return c}
async function day(n){const d=days.find(x=>x.day===n);if(!d)return home();const Q=await getDay(d),key="d"+n,ans=mem[key]||(mem[key]={}),sol=mem["s"+n]||(mem["s"+n]={});
const ok=q=>sol[q.id]||ans[q.id]===q.a;
if(mem["f"+n]){m.textContent="";el("h2","","ملزمة المجموعة "+n);sheet(Q);
if(days.some(x=>x.day===n+1))link("#day/"+(n+1),"المجموعة "+(n+1),"b p");link("#booklet","الملزمة كاملة");return}
let i=Q.findIndex(q=>!ok(q));if(i<0)i=0;
const draw=()=>{m.textContent="";el("h2","","المجموعة "+n);const done=Q.filter(ok).length;
const pr=el("progress");pr.max=Q.length;pr.value=done;el("div","s","السؤال "+(i+1)+" من "+Q.length+" · حللت "+done);
const q=Q[i];let nx;card(q,ans[q.id],ok(q),(k,right)=>{if(ans[q.id]==null)ans[q.id]=k;if(right){sol[q.id]=1;if(nx)nx.disabled=false;pr.value=Q.filter(ok).length}save()});
if(i<Q.length-1){nx=el("button","p","التالي");nx.disabled=!ok(q);nx.onclick=()=>{i++;draw()}}
if(i>0)el("button","","السابق").onclick=()=>{i--;draw()};
if(i===Q.length-1)el("button","p","تم إكمال المهمة").onclick=()=>{const j=Q.findIndex(q=>!ok(q));if(j<0)return result(n,Q,ans);alert("بقي "+Q.filter(q=>!ok(q)).length+" سؤالًا بلا حل صحيح. سننتقل إلى أولها.");i=j;draw()};
el("button","","إنهاء وعرض النتيجة").onclick=()=>result(n,Q,ans);
el("button","","إعادة هذه المجموعة").onclick=()=>{[ans,sol].forEach(o=>Object.keys(o).forEach(k=>delete o[k]));save();i=0;draw()}};draw()}
function sheet(Q){const book=el("div","book");Q.forEach((q,i)=>{const c=el("section","bq",null,book),h=el("div","bh",null,c);el("span","num","السؤال "+(i+1),h);el("p","",q.q,h);
q.o.forEach((o,k)=>{const r=el("div",k===q.a?"o ok":"o",null,c);el("b","",L[k]+") ",r);el("span","",o,r);if(k===q.a)el("i",""," ✔",r)});if(q.k)el("p","key","🔑 للحفظ: "+q.k,c);if(i<Q.length-1)el("div","orn","❖",book).setAttribute("aria-hidden","true")})}
async function booklet(){const all=await Promise.all(days.map(getDay));if(!/^#(booklet|final)$/.test(location.hash))return;m.textContent="";const cv=el("div","cover");el("div","","راصد الجغرافيا",cv);el("h2","","ملزمة الرخصة المهنية في الجغرافيا",cv);el("div","",days.reduce((a,d)=>a+d.count,0)+" سؤالًا تدريبيًّا مع الإجابة الصحيحة",cv);
if(!days.length)return void el("p","","لا توجد أسئلة منشورة بعد.");
el("button","p","طباعة أو حفظ PDF").onclick=()=>print();days.forEach((d,j)=>{const h=el("h3","chap","");h.tabIndex=0;h.setAttribute("role","button");const n0=m.children.length;sheet(all[j]);const parts=[...m.children].slice(n0);const open=j===days.length-1;const set=o=>{h.textContent=(o?"▼ ":"◀ ")+"المجموعة "+d.day+(o?"":" (اضغط للفتح)");h.setAttribute("aria-expanded",o);parts.forEach(x=>x.classList.toggle("hid",!o))};let o=open;set(o);h.onclick=()=>{o=!o;set(o)};h.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();h.click()}}})}
// الاختبار: 88 سؤالًا من المجموعات الأربع الأولى، بتوزيع الدليل
const DOM=[["نظريات الجغرافيا",1,1,4,4],["الطبيعية",2,7,21,18],["البشرية",8,12,22,19],["الخرائط ونظم المعلومات",13,14,10,9],["الإقليمية",15,18,20,18],["المهارات وطرق التدريس",19,23,23,20]];
const domOf=q=>DOM.findIndex(x=>q.st>=x[1]&&q.st<=x[2]);
const four=()=>[1,2,3,4].every(n=>mem["f"+n]&&days.some(d=>d.day===n));
function mix(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
async function exam(){const done=four(),Q=done?(await Promise.all(days.filter(d=>d.day<=4).map(getDay))).flat():[];
if(location.hash!=="#exam")return;m.textContent="";el("h2","","الاختبار");
if(!done){el("p","","يفتح الاختبار بعد إكمال المجموعات الأربع الأولى (200 سؤال). أكملت منها: "+[1,2,3,4].filter(n=>mem["f"+n]).length+" من 4.");return}
const byId=Object.fromEntries(Q.map(q=>[q.id,q]));
const start=()=>{const pick=DOM.flatMap((x,k)=>mix(Q.filter(q=>domOf(q)===k)).slice(0,x[4]));
mem.t={i:0,ans:[],items:mix(pick).map(q=>{let o;do o=mix([0,1,2,3]);while(o.indexOf(q.a)===q.a);return [q.id,o]})};save();draw()};
const draw=()=>{m.textContent="";scrollTo(0,0);const t=mem.t,N=t.items.length;
if(t.i>=N){el("h2","","نتيجة الاختبار");const r=DOM.map(()=>[0,0]);t.items.forEach(([id],j)=>{const q=byId[id],k=domOf(q);r[k][1]++;if(t.ans[j]===q.a)r[k][0]++});
const ok=r.reduce((s,x)=>s+x[0],0),score=DOM.reduce((s,x,k)=>s+(r[k][1]?x[3]*r[k][0]/r[k][1]:0),0);
el("h3","","درجتك حسب أوزان الدليل: "+score.toFixed(1)+" من 100");el("p","","الإجابات الصحيحة: "+ok+" من "+N);
const tb=el("table");[["المجال","الصحيح","الوزن"],...DOM.map((x,k)=>[x[0],r[k][0]+" / "+r[k][1],x[3]+"%"])].forEach(row=>{const tr=el("tr","",null,tb);row.forEach(v=>el("td","",v,tr))});
el("p","s","درجة تدريبية تقديرية، وليست الدرجة الرسمية لهيئة تقويم التعليم والتدريب.");
el("button","p","اختبار جديد").onclick=start;return}
const [id,order]=t.items[t.i],q=byId[id];el("h2","","الاختبار");const pr=el("progress");pr.max=N;pr.value=t.i;el("div","s","السؤال "+(t.i+1)+" من "+N);
const c=el("div","c");el("p","",q.q,c);let sel=null;
const bs=order.map((orig,k)=>el("button","",L[k]+") "+q.o[orig],c));
const nx=el("button","p",t.i===N-1?"إنهاء وعرض الدرجة":"التالي");nx.disabled=true;
bs.forEach((b,k)=>b.onclick=()=>{sel=order[k];bs.forEach(x=>x.className="");b.className="sel";nx.disabled=false});
nx.onclick=()=>{t.ans[t.i]=sel;t.i++;save();draw()}};
if(mem.t&&mem.t.items.every(([id])=>byId[id]))return draw();
el("p","","88 سؤالًا من الأسئلة المئتين، بأماكن إجابات مختلفة عن المراجعة. لا تظهر الإجابات أثناء الاختبار، ولا يمكن الرجوع للسؤال السابق.");
el("button","p","ابدأ الاختبار").onclick=start}
function result(n,Q,ans){m.textContent="";const done=Q.filter(q=>ans[q.id]!=null),ok=done.filter(q=>ans[q.id]===q.a);
const sol=mem["s"+n]||{},all=Q.every(q=>sol[q.id]||ans[q.id]===q.a);if(all){mem["f"+n]=1;save()}
el("h2","",all?"✅ تم إكمال المهمة · المجموعة "+n:"نتيجة المجموعة "+n);el("p","","الصحيح من أول محاولة "+ok.length+" من "+Q.length+" ("+Math.round(ok.length/Q.length*100)+"%) · الخطأ "+(done.length-ok.length)+" · لم تُجب "+(Q.length-done.length));
const t=el("table");const by={};Q.forEach(q=>{by[q.d]=by[q.d]||[0,0];by[q.d][1]++;if(ans[q.id]===q.a)by[q.d][0]++});
Object.entries(by).forEach(([k,v])=>{const r=el("tr","",null,t);el("td","",k,r);el("td","",v[0]+" / "+v[1],r)});
const weak=[...new Set(done.filter(q=>ans[q.id]!==q.a).map(q=>q.st))].sort((a,b)=>a-b);
if(weak.length)el("p","","معايير تحتاج مراجعة: "+weak.map(s=>"6.12."+s).join("، "));
if(all){const msg=el("p","s","");el("button","b p","حفظتها، أرغب بأسئلة جديدة").onclick=async()=>{
try{days=avail(await(await fetch("data/index.json",{cache:"no-store"})).json())}catch(e){}
if(days.some(d=>d.day===n+1))location.hash="day/"+(n+1);else msg.textContent="لا توجد مجموعة جديدة جاهزة الآن. أنت أنهيت كل الأسئلة المنشورة."};m.insertBefore(m.lastChild,msg)}
if(all&&four())link("#exam","المهمة التالية: اختبار 88 سؤالًا","b p");
link("#review","مراجعة الأخطاء");link("#home","الرئيسية")}
async function review(){const all=await Promise.all(days.map(getDay));if(location.hash!=="#review")return;m.textContent="";el("h2","","مراجعة أخطائك");let n=0;
for(const [j,d] of days.entries()){const a=mem["d"+d.day];if(!a)continue;for(const q of all[j])if(a[q.id]!=null&&a[q.id]!==q.a){n++;
const c=card(q,a[q.id],true);el("button","","أعد المحاولة",c).onclick=()=>{const x=card(q,null,false,()=>{});c.replaceWith(x)}}}
if(!n)el("p","","لا توجد أخطاء مسجلة على هذا الجهاز.")}
async function videos(){let V=[];try{V=await(await fetch("data/videos.json",{cache:"no-store"})).json()}catch(e){}
if(location.hash!=="#videos")return;m.textContent="";el("h2","","مقاطع يوتيوب");
if(!V.length)el("p","","لا توجد مقاطع بعد.");
V.forEach(v=>{const id=(v.url.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/)||[])[1];const list=(v.url.match(/[?&]list=([\w-]+)/)||[])[1];const c=el("div","c");el("h3","",v.title,c);
if(id||list){const f=el("iframe","v",null,c);f.src="https://www.youtube-nocookie.com/embed/"+(id||"videoseries?list="+list);f.title=v.title;f.loading="lazy";f.allowFullscreen=true;f.allow="encrypted-media; picture-in-picture; fullscreen";f.referrerPolicy="strict-origin-when-cross-origin"}
const a=link(v.url,"فتح في يوتيوب","s",c);a.target="_blank";a.rel="noopener"})}
async function shawahed(){let S=[];try{S=await(await fetch("data/shawahed.json",{cache:"no-store"})).json()}catch(e){}
if(location.hash!=="#shawahed")return;m.textContent="";el("h2","","الشواهد");
if(!S.length)el("p","","لا توجد ملفات بعد.");
S.forEach(v=>{const c=el("div","c");el("h3","",v.title,c);el("p","s",v.note||"",c);
const a=link(v.file,"فتح الملف","b p",c);a.target="_blank";a.rel="noopener";
const d=link(v.file,"تنزيل","b",c);d.setAttribute("download","")})}
async function theories(){let T=[];try{T=await(await fetch("data/theories.json",{cache:"no-store"})).json()}catch(e){}
if(location.hash!=="#theories")return;m.textContent="";el("h2","","النظريات الجغرافية ("+T.length+")");
el("p","s","مجموعة نظريات تخص الجغرافيا مرتبة بحسب الفرع. المعلومات مبسّطة للفهم والحفظ، وتحت كل نظرية سطر «للحفظ». تحقق من مرجعك المعتمد.");
const br=["الكل",...new Set(T.map(t=>t.branch))];const bar=el("div","chips"),list=el("div");
const show=b=>{list.textContent="";[...bar.children].forEach(x=>x.classList.toggle("sel",x.dataset.b===b));
T.filter(t=>b==="الكل"||t.branch===b).forEach(t=>{const c=el("div","c",null,list);el("div","s",t.branch+" · "+t.when,c);el("h3","",t.n+". "+t.name,c);el("p","","صاحبها: "+t.who,c);el("p","",t.idea,c);el("p","key","🔑 للحفظ: "+t.key,c)})};
br.forEach(b=>{const x=el("button","",b+(b==="الكل"?"":" ("+T.filter(t=>t.branch===b).length+")"),bar);x.dataset.b=b;x.onclick=()=>show(b)});m.appendChild(list);show("الكل")}
function refs(){el("h2","","المعايير والأوزان");el("p","","المرجع: دليل المتقدم لاختبار الرخصة المهنية لمعلمي الجغرافيا، 1441هـ/2020م (نسخة تجريبية)، ص6-7.");
const t=el("table");[["المجال","المعايير","الوزن"],["نظريات الجغرافيا","1","4%"],["الطبيعية","2-7","21%"],["البشرية","8-12","22%"],["الخرائط ونظم المعلومات","13-14","10%"],["الإقليمية","15-18","20%"],["المهارات وطرق التدريس","19-23","23%"]].forEach(x=>{const r=el("tr","",null,t);x.forEach(v=>el("td","",v,r))});
el("h3","","وزن كل معيار");el("p","",Object.entries(W).map(([k,v])=>"6.12."+k+": "+v+"%").join(" · "));
el("h3","","تصنيف الأسئلة");el("p","","تدريبي: سؤال جديد كُتب وفق المجالات، وليس سؤالًا رسميًّا.")}
async function route(){if(days===null)return;const h=location.hash.slice(1);m.textContent="";scrollTo(0,0);
const tab=/^(booklet|final)$/.test(h)?"booklet":h==="review"?"review":h==="videos"?"videos":h==="shawahed"?"shawahed":h==="theories"?"theories":"home";
document.querySelectorAll("nav a").forEach(a=>a.hash==="#"+tab?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
try{if(h.startsWith("day/"))await day(+h.slice(4));else if(h==="review")await review();else if(h==="theories")await theories();else if(h==="refs")refs();else if(h==="booklet"||h==="final")await booklet();else if(h==="exam")await exam();else if(h==="videos")await videos();else if(h==="shawahed")await shawahed();else home()}catch(e){m.textContent="تعذر تحميل البيانات. حدّث الصفحة."}}
addEventListener("hashchange",route);
daily(document.getElementById("msg"));
fetch("data/index.json",{cache:"no-store"}).then(r=>r.json()).then(x=>{days=avail(x);route()}).catch(()=>m.textContent="تعذر تحميل البيانات.");
