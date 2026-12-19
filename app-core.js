
/* صفحة سياسة الخصوصية: نفس الملف، بدون أي حاجة زيادة. تفتح بالرابط ?privacy=1
   ومحتاجاها لمزامنة Google (Google بتطلب رابط سياسة خصوصية عام). */
function showPrivacyPage(){
 var h='<div style="max-width:760px;margin:0 auto;padding:28px 18px;font-family:system-ui,\'Segoe UI\',Tahoma,sans-serif;line-height:1.9;color:#14201f;direction:rtl">'+
 '<h1 style="font-size:22px;margin:0 0 6px">سياسة الخصوصية — برنامج حسابات الصيدلية</h1>'+
 '<p style="color:#5b6b69;font-size:13px;margin:0 0 18px">آخر تحديث: ديسمبر 2026</p>'+
 '<p>البرنامج ده تطبيق لحسابات الموردين بيعمل على الكمبيوتر والموبايل. الصفحة دي بتقول بالظبط البرنامج بيعمل إيه ببيانات Google.</p>'+
 '<h2 style="font-size:16px;color:#0b7a6c;margin:22px 0 6px">البرنامج بيقرا إيه</h2>'+
 '<p>صلاحية واحدة بس: <code style="direction:ltr;display:inline-block">drive.file</code>. معناها إن البرنامج بيقدر يشوف ويعدّل الملفات اللي هو نفسه عملها في Google Drive، ومش بيشوف غيرها. عمليًا ده ملف بيانات واحد اسمه pharmacy-data.json جوه مجلد اسمه «حسابات الصيدلية»، وملفات نسخ احتياطية من نفس النوع البرنامج بيعملها لو حصل تعارض بين جهازين.</p>'+
 '<h2 style="font-size:16px;color:#0b7a6c;margin:22px 0 6px">البرنامج مابيعملهوش</h2>'+
 '<p>مابيشوفش أي ملف تاني في Drive، ومابيقراش البريد ولا جهات الاتصال ولا التقويم، ومابيبعتش البيانات لأي سيرفر تابع للبرنامج، ومفيش إعلانات ولا تتبع.</p>'+
 '<h2 style="font-size:16px;color:#0b7a6c;margin:22px 0 6px">البيانات بتتحفظ فين</h2>'+
 '<p>على جهاز المستخدم، وفي حساب Google بتاعه جوه Google Drive. مفيش مكان تالت.</p>'+
 '<h2 style="font-size:16px;color:#0b7a6c;margin:22px 0 6px">تسجيل الدخول</h2>'+
 '<p>بيتم عند Google مباشرةً. البرنامج مابياخدش ولا بيحتفظ بكلمة سر حساب Google.</p>'+
 '<h2 style="font-size:16px;color:#0b7a6c;margin:22px 0 6px">إلغاء الوصول</h2>'+
 '<p>من صفحة أذونات حسابك على Google: <a href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a> تقدر تشيل وصول البرنامج في أي وقت، وبعدها البرنامج مابيقدرش يوصل لحاجة في Drive.</p>'+
 '</div>';
 document.body.className='';document.body.innerHTML=h;
}
(function(){
if(/[?&]privacy/.test(location.search)){showPrivacyPage();return}
var KEY='pharmacy-accounts-v1',db={accounts:[],sel:null};
var FS=window.pharmacyDB,_src='main',_corrupt='',_mirror=false,_stored=null,_tabHeld=!!FS,_localProblem='';
try{var _l=FS&&FS.load();
 if(_l&&typeof _l==='object'){_src=String(_l.source||'main');_corrupt=String(_l.corrupt||'');_l=typeof _l.data==='string'?_l.data:''}
 else _l=typeof _l==='string'?_l:'';
 if(!_l){try{_stored=localStorage.getItem(KEY);_l=_stored||'';if(_l)_mirror=true}catch(e){}}
 if(_l)db=JSON.parse(_l);
}catch(e){}
db=cleanDb(db);
setTimeout(cutWarnShow,600);
db.sel=null;
if(typeof db.grace!=='number')db.grace=7;
function mig(){db.accounts.forEach(function(a){(a.tx||[]).forEach(function(t){if(t.type==='open'&&t.note==='رصيد من البرنامج السابق')t.note=''})})}
mig();db.trash=(db.trash||[]).filter(function(x){return Date.now()-x.ts<2592e6});
var _svT,_dirty=false,_dbV=0,_svTry=0,_svTmr=null,_svWarn=0;
/* الحذف بيتسجل في الملف نفسه، فالجهاز التاني ينفذه من غير ما يسأل */
function delMark(id){var s=id==null?'':String(id);if(!s)return;db.del=Array.isArray(db.del)?db.del:[];if(db.del.indexOf(s)<0)db.del.push(s);if(db.del.length>500)db.del=db.del.slice(-500)}
function delUnmark(id){var s=id==null?'':String(id);if(db.del&&db.del.length)db.del=db.del.filter(function(x){return x!==s})}
function save(){_dbV++;_dirty=true;return flushSave()}
function localWrite(j){
 if(!FS){
  if(!_tabHeld){localIssue('البرنامج مفتوح في تبويب تاني أو المتصفح مش بيسمح بقفل الكتابة. الحفظ متوقف هنا.');return false}
  try{if(localStorage.getItem(KEY)!==_stored){localIssue('البيانات اتحفظت من تبويب تاني. ما كتبناش فوقها. نزّل نسختك قبل ما تعمل تحديث.');return false}}
  catch(e){localIssue('المتصفح مش سامح للوصول للتخزين. الحفظ متوقف.');return false}
 }
 try{localStorage.setItem(KEY,j);_stored=j}catch(e){if(!FS){localIssue('ما اتحفظتش التغييرات. مساحة المتصفح خلصت أو التخزين غير متاح. نزّل نسخة قبل ما تقفل.');return false}}
 try{if(FS&&FS.save(j)===false)return false}catch(e){return false}
 localIssue('');return true;
}
function localIssue(text){
 _localProblem=text;
 var b=document.getElementById('localSaveWarning');if(!text){if(b)b.remove();return}
 if(!b){b=document.createElement('section');b.id='localSaveWarning';b.className='np';b.setAttribute('role','alert');b.style.cssText='position:sticky;top:0;z-index:101;background:var(--al);color:var(--am);padding:8px;text-align:center;';
 var t=document.createElement('span');b.appendChild(t);var x=document.createElement('button');x.type='button';x.textContent='تنزيل نسخة البيانات';x.className='sec';x.style.marginInlineStart='8px';x.onclick=function(){if(document.body.classList.contains('locked')||!can('acc'))return;dl(JSON.stringify(db),'application/json','pharmacy-recovery-'+today()+'.json')};b.appendChild(x);document.body.prepend(b)}
 b.firstChild.textContent=text;
}
if(!FS){
 if(navigator.locks)navigator.locks.request('pharmacy-ledger-writer-v1',{mode:'exclusive',ifAvailable:true},function(lock){
  if(!lock){localIssue('البرنامج مفتوح في تبويب تاني. التبويب ده للعرض فقط. اقفل التبويب التاني واعمل تحديث لو عايز تكتب هنا.');return}
  _tabHeld=true;
  try{if(localStorage.getItem(KEY)!==_stored){_tabHeld=false;localIssue('البيانات اتغيرت. اعمل تحديث قبل الكتابة.');return}}
  catch(e){_tabHeld=false;localIssue('التخزين غير متاح. الحفظ متوقف.');return}
  if(_dirty)flushSave();else{localIssue('');try{syncStartQuiet()}catch(e){}if(db.accounts.some(function(a){return a.tx.some(function(t){return t.dateReview})})&&_stored&&_stored!==JSON.stringify(db))save()}
  return new Promise(function(){});
 }).catch(function(){localIssue('ما قدرناش نأمّن الحفظ. اعمل تحديث أو افتح في Chrome.');});
 else localIssue('المتصفح لا يدعم الحفظ الآمن. افتح البرنامج في Chrome حديث.');
 window.addEventListener('storage',function(e){if(e.key===KEY||e.key===null){if(e.newValue!==_stored)localIssue('فيه بيانات أحدث في تبويب تاني. ما تقفلش لو عندك تغييرات لسه؛ نزّل نسخة أو اعمل تحديث للعرض.')}});
}
window.addEventListener('beforeunload',function(e){if(!flushSave()){e.preventDefault();e.returnValue=''}});window.addEventListener('pagehide',function(){flushSave()});
/* A failed write keeps the data marked unsaved: it is retried a few times, and again on the next save. */
function flushSave(){
 if(!_dirty)return true;
 clearTimeout(_svT);clearTimeout(_svTmr);
 var j=JSON.stringify(db),ok=localWrite(j);
 if(ok){_dirty=false;_svTry=0;try{syncTouch()}catch(e){}}
 else{
  _dirty=true;
  if(_svTry<5){_svTry++;var w=_svTry*2000;_svTmr=setTimeout(function(){flushSave()},w)}
  var now=Date.now();
  if(FS&&(!_svWarn||now-_svWarn>15000)){_svWarn=now;localIssue('تعذر حفظ البيانات على القرص. نزّل نسخة قبل ما تقفل.')}
 }
 if(ok)schedBackup();return ok;
}
if(window.__PHARMACY_TEST__)window.__pharmTest={setEngine:function(e){syncEngine=e},opsUI:function(){return {conflict:opsConflictDialog,log:opsLogDialog}},save:save,flush:flushSave,dirty:function(){return _dirty},tries:function(){return _svTry},src:function(){return _src},corrupt:function(){return _corrupt},mirror:function(){return _mirror},data:function(){return db},setData:function(d){db=cleanDb(d);render();save()},elev:function(){return ELEV},elevLeft:function(){return ELEV_UNTIL-Date.now()},elevTo:function(ms){ELEV_UNTIL=Date.now()+ms},restore:function(txt){restoreTxt(txt)},bkSaveNow:function(j,k){return bkSaveNow(j,k)},syncConnected:function(){syncAccount={email:'t@example.com',name:'t'};syRender()},syncConflict:function(name,unique,missing){syncStatus={phase:name?'conflict':'ok',lastResult:name?'conflict':'none',conflict:name?{name:String(name),unique:unique!==false,missing:missing||[]}:null};syRender()},conflictShown:function(){return syncConflictShown()},conflictHidden:function(){return syncHiddenConflict()},conflictFields:function(name,fields){syncStatus={phase:'conflict',lastResult:'conflict',conflict:{name:String(name),unique:true,missing:[],clash:{years:[],rows:[],fields:fields||[]}}};syRender()}};
function calcVal(v){
 var s=String(v==null?'':v).trim().replace(/[٠-٩۰-۹]/g,function(c){var n=c.charCodeAt(0);return n-(n<1776?1632:1776)}).replace(/[×xX]/g,'*').replace(/÷/g,'/');
 if(!s||s.length>160||/\d\s+\d/.test(s))return NaN;
 s=s.replace(/\s+/g,'');var i=0;
 function ex(){var r=te();while(s[i]==='+'||s[i]==='-'){var o=s[i++],t=te();r=[r[0]*t[1]+(o==='+'?1n:-1n)*t[0]*r[1],r[1]*t[1]]}return r}
 function te(){var r=fa();while(s[i]==='*'||s[i]==='/'){var o=s[i++],t=fa();r=o==='*'?[r[0]*t[0],r[1]*t[1]]:[r[0]*t[1],r[1]*t[0]]}return r}
 function fa(){if(s[i]==='-'||s[i]==='+'){var neg=s[i++]==='-',t=fa();return [neg?-t[0]:t[0],t[1]]}if(s[i]==='('){i++;var r=ex();if(s[i++]!==')')throw 0;return r}
  var m=/^[\d.,٬٫،]+/.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;var a=m[0];
  if(a.includes('٬')){if(!/^\d{1,3}(٬\d{3})+(?:[٫.]\d+)?$/.test(a))throw 0;a=a.replace(/٬/g,'')}
  if(a.includes(',')){if(/^\d{1,3}(,\d{3})+\.\d+$/.test(a)||/^\d{1,3}(,\d{3}){2,}$/.test(a))a=a.replace(/,/g,'');
   else if(/^\d+,[0-9]{1,2}$/.test(a))a=a.replace(',','.');else throw 0}
  a=a.replace(/[٫،]/g,'.');if(!/^(?:\d+\.?\d*|\.\d+)$/.test(a))throw 0;
  var d=a.split('.'),n=d[1]||'';return [BigInt(d[0]+n),10n**BigInt(n.length)];}
 try{var r=ex();if(i!==s.length||!r[1])return NaN;
  var neg=(r[0]<0n)!==(r[1]<0n),a=(r[0]<0n?-r[0]:r[0])*100n,b=r[1]<0n?-r[1]:r[1],c=a/b;
  if(a%b*2n>=b)c++;if(c>9007199254740991n)return NaN;return (neg?-1:1)*Number(c)/100;
 }catch(e){return NaN}}
function isExpr(v){v=dig(v);return /[+*/×÷xX()]/.test(v)||/[\d.]\s*-/.test(v)}
function dig(v){return String(v==null?'':v).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-1632}).replace(/[\u06F0-\u06F9]/g,function(c){return c.charCodeAt(0)-1776}).replace(/[\u066B\u060C]/g,'.').replace(/\u066C/g,'').replace(/,/g,'').trim()}
function okDate(v){if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;var p=v.split('-'),y=+p[0],m=+p[1],d=+p[2],t=new Date(y,m-1,d);return t.getFullYear()===y&&t.getMonth()===m-1&&t.getDate()===d}
function r2(x){x=Number(x);if(!isFinite(x))return x;var a=Math.abs(x),t=String(a),r=t.indexOf('e')>-1?Math.round(a*100)/100:+(Math.round(t+'e2')+'e-2');return x<0?-r:r}
function cleanTx(t,ids){
 if(!t||typeof t!=='object'||!({inv:1,ret:1,pay:1,open:1})[t.type])return null;
 var am=parseFloat(t.amount);if(!isFinite(am))return null;
 var id=String(t.id==null?'':t.id);if(!/^[A-Za-z0-9_-]{1,40}$/.test(id)||ids[id])id=uid();ids[id]=1;
 var dt=okDate(t.date)?t.date:(/^\d{4}-\d{2}-\d{2}$/.test(String(t.date))?ymdL(pd(t.date)):today());
 var o={id:id,ts:isFinite(+t.ts)?+t.ts:Date.now(),type:t.type,no:String(t.no==null?'':t.no),date:dt,amount:r2(am),note:String(t.note==null?'':t.note)};if(t.dateReview===true||dt>today())o.dateReview=true;var pm=t.type==='pay'&&(t.pm==='chq'||t.pm==='trf')?t.pm:'';if(pm){o.pm=pm;if(pm==='chq'&&okDate(t.chq))o.chq=t.chq}if(isFinite(+t.up)&&+t.up>0)o.up=+t.up;return o}
/* القيمة الطويلة ما بتتقصّش في السكوت: بتتحفظ زي ما هي وبتتنبّه. الحدود نفسها
   بتتفرض عند الإدخال والاستيراد، مش بتشيل حاجة من بياناته من وراه. */
var _cutWarn=[];
function cutWarn(what,v,max){var s=String(v==null?'':v);if(s.length<=max)return;_cutWarn=_cutWarn||[];_cutWarn.push(what+' ('+s.length+' حرف، المسموح '+max+')')}
function cutWarnShow(){if(!_cutWarn||!_cutWarn.length)return;var l=_cutWarn.slice(0,3);_cutWarn=[];notify('فيه قيمة أطول من المسموح، ومحتفظ بيها زي ما هي: '+l.join(' · '))}
function cleanAcc(a,ids){
 if(!a||typeof a!=='object')return null;
 var id=String(a.id==null?'':a.id);if(!/^[A-Za-z0-9_-]{1,40}$/.test(id)||ids['a'+id])id=uid();ids['a'+id]=1;
 var o={id:id,name:(String(a.name==null?'':a.name)||'بدون اسم'),tx:[]};if(a.kind==='oth')o.kind='oth';cutWarn('اسم الحساب',o.name,200);
 ['phone','rep','memo'].forEach(function(k){if(a[k]!=null&&String(a[k]).trim()){o[k]=String(a[k]);cutWarn(k==='memo'?'الملاحظة الثابتة':(k==='phone'?'التليفون':'المندوب'),o[k],k==='memo'?500:100)}});var tm=parseInt(a.term,10);if(a.tu==='d'){o.tu='d';o.term=(tm>=1&&tm<=365)?tm:1}else if(tm>1&&tm<=52)o.term=tm;if(a.invToday===true)o.invToday=true;
 (Array.isArray(a.tx)?a.tx:[]).forEach(function(t){var c=cleanTx(t,ids);if(c)o.tx.push(c)});return o}
/* صف موجود في الحساب ما ينفعش يفضل في السلة ولا عليه علامة حذف: لو فضل، بيترجع تاني
   والمبلغ بيتضاعف. القاعدة بتقرا الصف نفسه، مش أي وقت. */
function tidyMarks(d){
 var live={},accs=Array.isArray(d.accounts)?d.accounts:[];
 accs.forEach(function(a){if(!a)return;if(a.id!=null)live['a'+a.id]=1;(Array.isArray(a.tx)?a.tx:[]).forEach(function(t){if(t&&t.id!=null)live['t'+t.id]=1})});
 if(Array.isArray(d.trash)){var seen={},keep=[];
  for(var i=d.trash.length-1;i>=0;i--){var x=d.trash[i],k=x&&x.k==='acc'?('a'+(x.acc&&x.acc.id)):(x&&x.k==='tx'?('t'+(x.tx&&x.tx.id)):null);
   if(!k||live[k]||seen[k])continue;seen[k]=1;keep.push(x)}
  d.trash=keep.reverse()}
 if(Array.isArray(d.del))d.del=d.del.filter(function(id){return !live['t'+id]&&!live['a'+id]});
 return d}
function cleanDb(d){
 if(!d||typeof d!=='object'||!Array.isArray(d.accounts))return{accounts:[],sel:null};
 delete d._ops;
 var ids={},accs=[];d.accounts.forEach(function(a){var c=cleanAcc(a,ids);if(c)accs.push(c)});d.accounts=accs;
 d.trash=(Array.isArray(d.trash)?d.trash:[]).map(function(x){
  if(!x||typeof x!=='object'||typeof x.ts!=='number')return null;
  if(x.k==='acc'){var a=cleanAcc(x.acc,ids);return a?{k:'acc',ts:x.ts,acc:a}:null}
  if(x.k==='tx'){var t=cleanTx(x.tx,{});return t?{k:'tx',ts:x.ts,aid:String(x.aid==null?'':x.aid),an:String(x.an==null?'':x.an),tx:t}:null}
  return null}).filter(Boolean);
 d.log=(Array.isArray(d.log)?d.log:[]).filter(function(x){return x&&typeof x==='object'});
 d.del=(Array.isArray(d.del)?d.del:[]).filter(function(x){return typeof x==='string'&&x}).slice(-500);
 if(!d.snooze||typeof d.snooze!=='object'||Array.isArray(d.snooze))d.snooze={};
 if(typeof d.grace!=='number'||!isFinite(d.grace)||d.grace<0)d.grace=7;
 if(d.pname!=null&&typeof d.pname!=='string')d.pname=String(d.pname);
 if(typeof d.logo!=='string'||d.logo.indexOf('data:image/')!==0)delete d.logo;else cutWarn('اللوجو',d.logo,800000);
 d.archive=(Array.isArray(d.archive)?d.archive:[]).filter(function(r){return r&&typeof r==='object'&&Array.isArray(r.accs)}).map(function(r){return{id:String(r.id||('arch-'+(+r.year||0))),year:+r.year||0,end:String(r.end||''),ts:+r.ts||0,accs:r.accs.filter(function(x){return x&&typeof x==='object'}).map(function(x){return{id:String(x.id||''),name:String(x.name||''),kind:x.kind==='oth'?'oth':'',carried:+x.carried||0,tx:(Array.isArray(x.tx)?x.tx:[]).map(function(t){return cleanTx(t,{})}).filter(Boolean)}})}});
 d.sel=null;tidyMarks(d);return d}
var DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function dayName(s){return okDate(s)?DAYS[pd(s).getDay()]:''}
function D(s){var n=dayName(s);return (n?'<small>'+n+'</small> ':'')+'<span class="num">'+esc(s)+'</span>'}
function mk(y,m,d){var t=new Date(y,m-1,d);return(t.getFullYear()===y&&t.getMonth()===m-1&&t.getDate()===d)?ymdL(t):''}
function parseDate(v){v=dig(v);if(!v)return '';var p=v.split(/\D+/).filter(Boolean),n=new Date(),y=n.getFullYear(),m=n.getMonth()+1,d;
 if(p.length===1&&p[0].length>2){var q=p[0],C={3:[[1,2,0],[2,1,0]],4:[[2,2,0]],5:[[1,2,2],[2,1,2]],6:[[2,2,2]],8:[[2,2,4],[4,2,2,1]]}[q.length]||[];
  for(var i=0;i<C.length;i++){var c=C[i],r;
   if(c[3])r=mk(+q.slice(0,4),+q.slice(4,6),+q.slice(6));
   else{var ys=q.slice(c[0]+c[1]);r=mk(!c[2]?y:(c[2]===2?2000+ +ys:+ys),+q.slice(c[0],c[0]+c[1]),+q.slice(0,c[0]))}
   if(r)return r}
  return v}
 if(p.length===1&&p[0].length<=2)d=+p[0];
 else if(p.length===2&&p[0].length<=2&&p[1].length<=2){d=+p[0];m=+p[1]}
 else if(p.length===3&&p[0].length===4){y=+p[0];m=+p[1];d=+p[2]}
 else if(p.length===3&&p[0].length<=2&&p[1].length<=2&&(p[2].length===4||p[2].length===2)){d=+p[0];m=+p[1];y=+p[2];if(y<100)y+=2000}
 else return v;
 var t=new Date(y,m-1,d);return(t.getFullYear()===y&&t.getMonth()===m-1&&t.getDate()===d)?ymdL(t):v}
function wdUpd(el){var w=el.parentNode.querySelector('.wd');if(w)w.textContent=dayName(parseDate(el.value))}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
/* التاريخ الأساسي عند تسجيل حركة جديدة: الدفع النهارده، والفواتير والمرتجعات امبارح، لأن معظم الطلبيات بتتجهز من آخر اليوم اللي قبله بالليل */
function yday(){var d=new Date();d.setDate(d.getDate()-1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function entryDate(t,a){return (t==='pay'||(t==='inv'&&a&&a.invToday))?today():yday()}
var FUTURE_DATE='التاريخ ده في المستقبل. اختار تاريخ النهارده أو يوم قبله.';
function pastDate(d){return okDate(d)&&d<=today()}
function posted(a,cutoff){cutoff=cutoff||today();return a.tx.filter(function(t){return !t.dateReview&&t.date<=cutoff})}
function fmt(n){var v=Math.round(Number(n||0)*100)/100;if(!isFinite(v))v=0;if(v===0)v=0;return '<span class="num">'+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:true})+'</span>'}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function acc(){return db.accounts.find(function(a){return a.id===db.sel})}
var NAME={inv:'فاتورة',ret:'مرتجع',pay:'دفع',open:'رصيد سابق'};
function sign(t){return (t.type==='inv'||t.type==='open')?t.amount:-t.amount}
function totals(a){var o={inv:0,ret:0,pay:0,op:0};posted(a).forEach(function(t){if(t.type==='open'){o.op+=t.amount;if(t.amount>=0)o.inv+=t.amount;else o.pay-=t.amount}else o[t.type]+=t.amount});o.inv=r2(o.inv);o.ret=r2(o.ret);o.pay=r2(o.pay);o.op=r2(o.op);o.b=r2(o.inv-o.ret-o.pay);return o}
var from='',to='',tab='st',listKind='inv',statementKind='all',arrearsOpen=false,editId=null,pgAll=false,PGN=100,hfl='';

var coOpen=false,otOpen=false,hq='';
function isO(a){return a.kind==='oth'}
function sups(){return db.accounts.filter(function(a){return !isO(a)})}
function oths(){return db.accounts.filter(isO)}
function selAcc(id){db.sel=id;pgAll=false;listKind='inv';statementKind='all';arrearsOpen=false;var a=acc();if(a){if(isO(a))otOpen=true;else coOpen=true}}
function accItem(a,withAr){
 var t=totals(a),sub='';
 return '<div class="acc'+(a.id===db.sel?' on':'')+'" data-id="'+a.id+'"><div>'+esc(a.name)+sub+'</div><span class="bal '+(t.b>0?'bd':'ok')+'">'+fmt(t.b)+'</span></div>';
}
function renderAccs(){
 var q=hq.trim().toLowerCase(),fl=function(l){return q?l.filter(function(a){return a.name.toLowerCase().indexOf(q)>-1}):l};
 var S0=sups(),O0=oths(),S=fl(S0),O=fl(O0),co=coOpen||!!q,ot=otOpen||!!q;
 var h='';
 h+='<div class="acc" data-co="1"><div><b>الموردين</b><small>'+S0.length+' مورد</small></div><svg class="chev'+(co?' open':'')+'" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></div>';
 if(co){h+='<div class="sub">';
  if(!S.length)h+='<div class="empty" style="padding:10px">'+(q?'لا توجد نتائج':'لا يوجد موردين بعد')+'</div>';
  S.forEach(function(a){h+=accItem(a,true)});
  h+='</div>'}
 h+='<div class="acc" data-ot="1"><div><b>حسابات أخرى</b><small>'+O0.length+' حساب - تصريف / مستحضرات / مستلزمات</small></div><svg class="chev'+(ot?' open':'')+'" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></div>';
 if(ot){h+='<div class="sub">';
  if(!O.length)h+='<div class="empty" style="padding:10px">'+(q?'لا توجد نتائج':'لا توجد حسابات بعد')+'</div>';
  O.forEach(function(a){h+=accItem(a,false)});
  h+='</div>'}
 document.getElementById('accs').innerHTML=h;
}

function sorted(a){return posted(a).sort(function(x,y){return x.date<y.date?-1:x.date>y.date?1:(x.type==='open'?0:1)-(y.type==='open'?0:1)||x.ts-y.ts})}
function inRange(t){return !(from&&t.date<from)&&t.date<=(to||today())}
function statementRows(a){var open=0,run=0,list=[],sum={inv:0,ret:0,pay:0};sorted(a).forEach(function(t){var d=sign(t);if(t.date>(to||today()))return;run=r2(run+d);if(from&&t.date<from){open=run;return}list.push({t:t,run:run});var k=t.type==='open'?(t.amount>=0?'inv':'pay'):t.type;sum[k]=r2(sum[k]+Math.abs(t.amount))});return {open:open,last:run,list:list,sum:sum}}

function form(p,title,btn,noLabel,type){
 return '<div class="card"><h2>'+title+'</h2><div class="row"><div class="f"><label>'+noLabel+'</label><input id="'+p+'No"></div><div class="f"><label>التاريخ</label><input class="en" inputmode="numeric" placeholder="YYYY-MM-DD" maxlength="10" id="'+p+'Date" value="'+entryDate(p)+'"></div></div><div class="row"><div class="f"><label>المبلغ</label><input class="en" inputmode="decimal" placeholder="0.00" id="'+p+'Amt"></div><div class="f"><label>ملاحظة</label><input id="'+p+'Note"></div></div></div>';
}

function statement(a){
 var v=statementRows(a),open=v.open,list=v.list,s=v.sum,last=v.last;
 var h='<div class="tw mobileRowsWrap"><table class="statementTable mobileRows"><thead><tr><th>التاريخ</th><th>البيان</th><th>الرقم</th><th>فواتير</th><th>مرتجعات</th><th>دفع</th><th>الرصيد</th><th class="np"></th></tr></thead>';
 var openRow=from?'<tr><td>'+D(from)+'</td><td>رصيد سابق</td><td></td><td></td><td></td><td></td><td data-label="الرصيد"><b>'+fmt(open)+'</b></td><td class="np"></td></tr>':'';
 var hideN=(!pgAll&&list.length>PGN+20)?list.length-PGN:0;
 var rowH=function(x,btn){var q=x.t,ck=q.type==='open'?(q.amount>=0?'inv':'pay'):q.type,av=Math.abs(q.amount);
  return '<tr><td>'+D(q.date)+'</td><td>'+NAME[q.type]+pmTxt(q)+(q.note?' - '+esc(q.note):'')+'</td><td>'+esc(q.no)+'</td>'+
  ['inv','ret','pay'].map(function(k){return '<td class="c-'+k+'" data-label="'+NAME[k]+'">'+(ck===k?fmt(av):'')+'</td>'}).join('')+
  '<td data-label="الرصيد"><b>'+fmt(x.run)+'</b></td><td class="np rowActions">'+(btn?'<button class="del ed" data-edit="'+q.id+'">تعديل</button>'+(q.type==='open'?'':'<button class="del ed" data-move="'+q.id+'">نقل</button>')+'<button class="del" data-del="'+q.id+'">حذف</button>':'')+'</td></tr>'};
 if(!list.length&&!from)h+='<tbody><tr><td colspan="8" class="empty">'+emp('لا توجد حركات بعد','سجّل أول فاتورة أو دفعة من الخانة اللي فوق')+'</td></tr></tbody>';
 else{
  /* على الشاشة: الأحدث فوق | في الطباعة والـPDF: الأقدم فوق (ترتيب طبيعي) */
  var scr='',prn='',k;
  for(k=list.length-1;k>=hideN;k--)scr+=rowH(list[k],1);
  for(k=0;k<list.length;k++)prn+=rowH(list[k],0);
  h+='<tbody class="scr">'+scr+openRow+'</tbody><tbody class="prn">'+openRow+prn+'</tbody>';
 }
 h+='<tfoot><tr><th colspan="3">الإجمالي في الفترة</th><th data-label="فواتير">'+fmt(s.inv)+'</th><th data-label="مرتجعات">'+fmt(s.ret)+'</th><th data-label="دفع">'+fmt(s.pay)+'</th><th data-label="الرصيد">'+fmt(last)+'</th><th class="np"></th></tr></tfoot></table></div>'+(hideN?'<div class="np" style="text-align:center;margin:8px"><button class="sec" data-pg="1">عرض الأقدم ('+hideN+' حركة)</button></div>':'');
 return h;
}

function listMatch(t,type){return t.type===type||(t.type==='open'&&((type==='inv'&&t.amount>0)||(type==='pay'&&t.amount<0)))}
function listOf(a,type){
 var l=sorted(a).filter(function(t){return listMatch(t,type)&&inRange(t)}),sum=0,LB={inv:'رقم الفاتورة',ret:'رقم المرتجع',pay:'رقم الدفع'};
 var h='<div class="tw mobileRowsWrap"><table class="mobileRows"><thead><tr><th>التاريخ</th><th>المبلغ</th><th>'+LB[type]+'</th><th>ملاحظة</th><th class="np"></th></tr></thead>';
 var hN=(!pgAll&&l.length>PGN+20)?l.length-PGN:0;
 l.forEach(function(q){sum+=Math.abs(q.amount)});
 var rowH=function(q,btn){var av=Math.abs(q.amount);return '<tr><td>'+D(q.date)+'</td><td class="c-'+type+'" data-label="المبلغ">'+fmt(av)+'</td><td>'+(q.type==='open'?'رصيد سابق':esc(q.no))+'</td><td>'+esc(q.note)+'</td><td class="np rowActions">'+(btn?'<button class="del ed" data-edit="'+q.id+'">تعديل</button>'+(q.type==='open'?'':'<button class="del ed" data-move="'+q.id+'">نقل</button>')+'<button class="del" data-del="'+q.id+'">حذف</button>':'')+'</td></tr>'};
 if(!l.length)h+='<tbody><tr><td colspan="5" class="empty">'+emp('لا توجد بيانات','')+'</td></tr></tbody>';
 else{
  var scr='',prn='',k;
  for(k=l.length-1;k>=hN;k--)scr+=rowH(l[k],1);
  for(k=0;k<l.length;k++)prn+=rowH(l[k],0);
  h+='<tbody class="scr">'+scr+'</tbody><tbody class="prn">'+prn+'</tbody>';
 }
 return h+'<tfoot><tr><th>الإجمالي</th><th>'+fmt(sum)+'</th><th colspan="3"></th></tr></tfoot></table></div>'+(hN?'<div class="np" style="text-align:center;margin:8px"><button class="sec" data-pg="1">عرض الأقدم ('+hN+' سطر)</button></div>':'');
}

function renderMain(){
 var a=acc(),m=document.getElementById('main');
 document.getElementById('sideSearch').appendChild(document.getElementById('accountSearch'));
 document.getElementById('sideSearch').hidden=false;
 if(!a){renderHome(m);return}
 var o=isO(a),t=totals(a),ag0=o?{arrears:0}:aging(a);
 var h='<div class="page"><div class="card np" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="sec" data-home="1">القائمة الرئيسية</button><h1 style="margin:0">'+esc(a.name)+'</h1>'+accInfoH(a)+'</div><div style="display:flex;gap:8px"><button class="sec" id="editAccBtn">بيانات الحساب</button><button class="del" id="delAcc">حذف الحساب</button></div></div>';
 var lp=lastOf(a,'pay'),detail='<button type="button" class="sec np arToggle" data-ar-toggle="1" aria-expanded="'+arrearsOpen+'" aria-controls="arrearsDetails">'+(arrearsOpen?'إخفاء تفاصيل المتأخرات':'تفاصيل المتأخرات')+'</button>';
 if(fullMode)h+='<div class="stats np" id="aStats"><div class="stat main">الرصيد الحالي'+(t.b<0?' (لصالحك)':'')+'<b>'+fmt(Math.abs(t.b))+'</b></div>'+(o?'':'<div class="stat r">المتأخرات'+'<b>'+fmt(ag0.arrears)+'</b>'+detail+'</div>')+'<div class="stat">إجمالي الفواتير<b>'+fmt(t.inv)+'</b>'+(t.op?'<small>شامل رصيد سابق '+fmt(t.op)+'</small>':'')+'</div><div class="stat">إجمالي المرتجعات<b>'+fmt(t.ret)+'</b></div><div class="stat">إجمالي الدفع<b>'+fmt(t.pay)+'</b></div></div>';
 else h+='<div class="stats np" id="aStats"><div class="stat main">الرصيد الحالي'+(t.b<0?' (لصالحك)':'')+'<b>'+fmt(Math.abs(t.b))+'</b><small>'+(t.b<0?'رصيد ليك عند الحساب':'اللي عليك للحساب دلوقتي')+'</small></div>'+(o?'':'<div class="stat r">المتأخرات'+'<b>'+fmt(ag0.arrears)+'</b><small>'+(ag0.arrears>0?'عدّى ميعاد دفعها':'مفيش متأخرات')+'</small>'+detail+'</div>')+'<div class="stat">آخر دفع<b>'+(lp?fmt(lp.sum):'—')+'</b><small>'+(lp?D(lp.date):'لسه مفيش دفع')+'</small></div></div>';
 if(!o)h+='<section class="card arDetails" id="arrearsDetails" '+(arrearsOpen?'':'hidden')+'>'+(arrearsOpen?'<h2>تفاصيل المتأخرات</h2>'+arrears(a):'')+'</section>';
 h+='<div class="card np" id="entry"><div class="erow">'+
 '<div class="f" style="flex:1 1 140px"><label>النوع</label><select id="fType"><option value="inv">فاتورة</option><option value="ret">مرتجع</option><option value="pay">دفع</option><option value="open">رصيد سابق</option></select></div>'+
 '<div class="f" style="flex:1 1 165px"><label>التاريخ<small class="wd">'+dayName(entryDate(ftype,a))+'</small></label><input class="en dt" inputmode="numeric" placeholder="24 أو 24/11 أو 24/11/2026" maxlength="10" id="fDate" value="'+entryDate(ftype,a)+'"></div>'+
 '<div class="f" style="flex:1 1 140px"><label>المبلغ</label><input class="en" inputmode="decimal" placeholder="0.00" id="fAmt"></div>'+
 '<div class="f" style="flex:1 1 140px"><label id="fNoL">رقم الفاتورة</label><input id="fNo"></div>'+
 '<div class="f" id="fPmW" style="flex:1 1 120px;display:none"><label>طريقة الدفع</label><select id="fPm"><option value="">كاش</option><option value="trf">تحويل</option></select></div>'+
 '<div class="f" style="flex:2 1 190px"><label>ملاحظة</label><input id="fNote"></div>'+
 '</div><div class="eact"><button class="sec" id="qOpen">إدخال سريع (عدة فواتير)</button><button id="saveAll">حفظ</button></div></div><div id="qslot"></div>';
 var tabs=[['st','كشف الحساب'],['docs','الفواتير والمرتجعات'],['mo','التقرير الشهري']];
 h+='<div class="card"><div class="tabs np" id="aTabs">'+tabs.map(function(x){return '<button data-tab="'+x[0]+'" class="'+(tab===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>';
 var viewFilter=tab==='mo'?'':'<label class="f">عرض<select id="aFilter">'+(tab==='st'?[['all','كل الحركات'],['pay','الدفع فقط']]:[['inv','الفواتير'],['ret','المرتجعات']]).map(function(x){return '<option value="'+x[0]+'"'+((tab==='st'?statementKind:listKind)===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select></label>';
 var dates=tab==='mo'?'':'<div class="f"><label for="from">من تاريخ<small class="wd">'+dayName(from)+'</small></label><input class="en dt" inputmode="numeric" placeholder="YYYY-MM-DD" maxlength="10" id="from" value="'+from+'"></div><div class="f"><label for="to">إلى تاريخ<small class="wd">'+dayName(to)+'</small></label><input class="en dt" inputmode="numeric" placeholder="YYYY-MM-DD" maxlength="10" id="to" value="'+to+'"></div><button class="sec" id="clr">كل الفترة</button>';
 h+='<div class="np accountTools">'+viewFilter+dates+printMenu('aTools','xlsx','wa',true)+'</div>';
 var aTitle=tab==='mo'?'التقرير الشهري':tab==='docs'?(listKind==='inv'?'الفواتير':'المرتجعات'):(statementKind==='pay'?'الدفع':'كشف حساب');
 h+='<div class="pr"><h1 class="accountPrintTitle">'+aTitle+': <span class="accountPrintName">'+esc(a.name)+'</span></h1>'+(tab==='mo'?'':'<div>الفترة: '+(from||'البداية')+' إلى '+(to||today())+'</div>')+'<div>تاريخ الطباعة: '+today()+'</div><div>الرصيد الحالي: <b>'+fmt(Math.abs(t.b))+'</b>'+(t.b<0?' (لصالحك)':'')+(o?'':' | المتأخرات: '+fmt(ag0.arrears))+'</div><br></div>';
 h+=tab==='mo'?monthlyHtml(a):tab==='docs'?listOf(a,listKind):statementKind==='pay'?listOf(a,'pay'):statement(a);
 m.innerHTML=h+'</div></div>';
 setType(ftype);fillEdit();
}

function fillEdit(){
 if(!editId)return;
 var a=acc(),t=a&&a.tx.find(function(x){return x.id===editId});
 if(!t){editId=null;return}
 var g=function(k){return document.getElementById('f'+k)};
 setType(t.type);g('No').value=t.no;g('Date').value=t.date;g('Amt').value=t.amount;g('Note').value=t.note||'';if(g('Pm')){if(t.pm==='chq'&&!g('Pm').querySelector('[value=chq]'))g('Pm').insertAdjacentHTML('beforeend','<option value="chq">شيك (قديم)</option>');g('Pm').value=t.pm||'';pmSync()}
 var b=document.getElementById('saveAll'),c=document.getElementById('entry');
 b.textContent='حفظ التعديل';c.style.borderColor='var(--g)';c.classList.add('editing');
 var x=document.createElement('button');x.className='sec';x.dataset.cancel='1';x.textContent='إلغاء التعديل';b.after(x);if(t.dateReview||t.date>today()){var y=document.createElement('button');y.className='sec';y.dataset.del=t.id;y.textContent='حذف الحركة';x.after(y)}
 c.scrollIntoView({block:'center'});g('Amt').focus();
}
function pd(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function ymdL(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
var _adC={};function addDays(s,n){var q=s+'|'+n,r=_adC[q];if(r!==undefined)return r;var d=pd(s);d.setDate(d.getDate()+n);return(_adC[q]=ymdL(d))}
var INV=5;/* الجمعة = بداية أسبوع الفواتير. السداد من السبت لحد الجمعة اللي بعدها */
var _wsC={};function wst(s){var r=_wsC[s];if(r!==undefined)return r;var d=pd(s),k=(d.getDay()-INV+7)%7;d.setDate(d.getDate()-k);return(_wsC[s]=ymdL(d))}
var _agC=new WeakMap();
function aging(a){var td=today(),c=_agC.get(a);if(c&&c.v===_dbV&&c.d===td&&c.n===a.tx.length)return c.r;var r=agingRaw(a);_agC.set(a,{v:_dbV,d:td,n:a.tx.length,r:r});return r}
function agingRaw(a){
 var td=today(),inv=[],cr=[],C=0;
 posted(a).forEach(function(t){if(t.type==='inv'||(t.type==='open'&&t.amount>0))inv.push(t);else if(t.type==='ret'||t.type==='pay')cr.push({d:t.date,v:t.amount});else if(t.type==='open'&&t.amount<0)cr.push({d:'0',v:-t.amount})});
 inv.sort(function(x,y){var ox=x.type==='open'?0:1,oy=y.type==='open'?0:1;if(ox!==oy)return ox-oy;return x.date<y.date?-1:x.date>y.date?1:x.ts-y.ts});
 cr.forEach(function(c){C+=c.v});C=r2(C);
 cr.sort(function(x,y){return x.d<y.d?-1:x.d>y.d?1:0});
 var cum=[0];cr.forEach(function(c,i){cum.push(cum[i]+c.v)});
 var upTo=function(d){var lo=0,hi=cr.length;while(lo<hi){var m=(lo+hi)>>1;if(cr[m].d<=d)lo=m+1;else hi=m}return cum[lo]};
 var byDay=termU(a)==='d',W={},keys=[],credit=C,left=function(x,c){return Math.max(x-c,0)};
 inv.forEach(function(t){var cov=Math.min(t.amount,Math.max(credit,0));credit=r2(credit-cov);
  var isOp=t.type==='open',k=isOp?'0open':(byDay?t.date:wst(t.date)),w=W[k];
  if(!w){w=W[k]={start:isOp?'':k,due:isOp?'':(byDay?addDays(k,termN(a)):addDays(k,7*termN(a))),open:isOp,unit:byDay?'d':'w',rows:[],tot:0};keys.push(k)}
  w.rows.push({t:t,cov:cov,rem:Math.round((t.amount-cov)*100)/100});w.tot+=t.amount});
 keys.sort();
 var ci=0,ar=0,cur=0,tdN=pd(td);
 var weeks=keys.map(function(k){var w=W[k],pv=ci;w.tot=r2(w.tot);ci=r2(ci+w.tot);
  w.rem=Math.round((left(ci,C)-left(pv,C))*100)/100;
  var late=w.open||w.due<td,Cs=C;
  if(!w.open&&late)Cs=upTo(w.due);
  w.close=(w.open||!late)?null:Math.round((left(ci,Cs)-left(pv,Cs))*100)/100;
  w.pay=0;if(!w.open)w.pay=r2(upTo(w.due)-upTo(w.start));
  w.st=w.rem<=0?'paid':(late?'late':'cur');
  w.days=(w.st==='late'&&!w.open)?Math.floor((tdN-pd(w.due))/86400000):0;
  if(w.st==='late')ar+=w.rem;else if(w.st==='cur')cur+=w.rem;
  return w});
 return{weeks:weeks,arrears:r2(ar),current:r2(cur),advance:r2(Math.max(credit,0))};
}
function arrears(a){
 var ag=aging(a),ST={paid:['مسدد','ok'],late:['متأخر','due'],cur:['لم يحن موعده','c-ret']};
 var h='<div class="tw ar mobileRowsWrap"><table class="mobileRows"><thead><tr><th>'+(termU(a)==='d'?'تاريخ الفاتورة':'الأسبوع (جمعة - خميس)')+'</th><th>آخر يوم سداد</th><th>الفواتير</th><th>المسدد</th><th>المتأخر</th><th>الحالة</th></tr></thead><tbody>';
 if(!ag.weeks.length)h+='<tr><td colspan="6" class="empty">'+emp('لا توجد فواتير','')+'</td></tr>';
 ag.weeks.forEach(function(w){var s=ST[w.st];
  h+='<tr><td>'+(w.open?'رصيد سابق':(w.unit==='d'?D(w.start):D(w.start)+' إلى '+D(addDays(w.start,6))))+'</td><td data-label="آخر يوم سداد">'+(w.open?'-':D(w.due))+'</td><td data-label="الفواتير">'+fmt(w.tot)+'</td><td data-label="المسدد" class="c-pay">'+fmt(w.tot-w.rem)+'</td><td data-label="المتبقي"><b class="'+s[1]+'">'+fmt(w.rem)+'</b></td><td data-label="الحالة" class="'+s[1]+'">'+s[0]+'</td></tr>'});
 h+='</tbody><tfoot><tr><th colspan="4">إجمالي المتأخرات</th><th class="due" style="font-size:16px">'+fmt(ag.arrears)+'</th><th></th></tr>';
 if(ag.current>0)h+='<tr><th colspan="4">مستحق لم يحن موعده</th><th>'+fmt(ag.current)+'</th><th></th></tr>';
 return h+'</tfoot></table></div>';
}
function createAcc(n,op,kind,tr){var a={id:uid(),name:n,tx:[]};if(kind==='oth')a.kind='oth';else if(tr)setTerm(a,tr.n,tr.u);op=r2(op);if(op)a.tx.push({id:uid(),ts:Date.now(),type:'open',no:'',date:today(),amount:op,note:''});db.accounts.push(a);lg('إضافة حساب',n,op?'رصيد سابق '+op:'');htab=kind==='oth'?'ot':'co';selAcc(a.id);from=to='';tab='st';editId=null;save();render()}
function goHome(){var ca=acc();if(ca)htab=isO(ca)?'ot':'co';else if((htab!=='co'&&htab!=='ot'))htab='co';db.sel=null;editId=null;from=to='';tab='st';render()}
var ftype='inv',NOL={inv:'رقم الفاتورة',ret:'رقم المرتجع',pay:'رقم الدفع',open:'مرجع (اختياري)'};
function setType(t){ftype=t;var x=document.getElementById('fType');if(x)x.value=t;var l=document.getElementById('fNoL');if(l)l.textContent=NOL[t];var am=document.getElementById('fAmt');if(am)am.placeholder=t==='open'?'5000 (عليك) أو -500 (لك)':'0.00';pmSync()}
function lastOf(a,type){var d='',l=[];posted(a).forEach(function(t){if(t.type!==type)return;if(t.date>d){d=t.date;l=[t]}else if(t.date===d)l.push(t)});
 if(!d)return null;var sm=0;l.forEach(function(t){sm+=t.amount});return{date:d,sum:r2(sm),n:l.length,l:l}}
function lastCell(a,type){var x=lastOf(a,type);if(!x)return '<td class="lc none" data-label="'+(type==='inv'?'آخر فواتير':'آخر دفع')+'">—</td>';
 return '<td class="lc" data-label="'+(type==='inv'?'آخر فواتير':'آخر دفع')+'" data-last="'+type+'" data-id="'+a.id+'" title="اضغط لعرض التفاصيل"><b class="c-'+type+'">'+fmt(x.sum)+'</b><div class="ld">'+D(x.date)+(x.n>1?' · <span class="num">'+x.n+'</span> '+(type==='inv'?'فواتير':'دفعات'):'')+'</div></td>'}
function showLast(id,type){var a=db.accounts.find(function(z){return z.id===id}),x=a&&lastOf(a,type);if(!x)return;
 var tt=type==='inv'?'فواتير':'دفعات',rows=x.l.slice().sort(function(p,q){return (p.ts||0)-(q.ts||0)}).map(function(t){return '<tr><td>'+esc(t.no||'')+'</td><td class="c-'+type+'">'+fmt(t.amount)+'</td><td>'+esc(t.note||'')+'</td></tr>'}).join('');
 dlg('آخر '+tt+' — '+esc(a.name),'<div style="margin-bottom:8px">'+D(x.date)+' — عدد: <span class="num">'+x.n+'</span></div><div class="tw" style="max-height:50vh"><table><thead><tr><th>'+(type==='inv'?'رقم الفاتورة':'رقم الدفع')+'</th><th>المبلغ</th><th>ملاحظة</th></tr></thead><tbody>'+rows+'</tbody><tfoot><tr><th>الإجمالي</th><th>'+fmt(x.sum)+'</th><th></th></tr></tfoot></table></div>',[['إغلاق'],['فتح الحساب','',function(){selAcc(id);from=to='';tab='st';editId=null;render()}]],1)}
var FMK='pharmacy-mode-v1',CK='pharmacy-chart-v1',fullMode=false,chartMode='debt';
try{fullMode=localStorage.getItem(FMK)==='f';if(localStorage.getItem(CK)==='months')chartMode='months'}catch(e){}
var TIP_AR='فواتير كل أسبوع (من الجمعة للخميس) ميعاد دفعها لحد الجمعة اللي بعدها. اللي عدّى ميعاده ولسه ما اتدفعش هو المتأخرات.',
 TIP_B='اللي عليك للحساب دلوقتي: الفواتير والرصيد السابق ناقص المرتجعات والدفع. لو الرقم بالسالب يبقى ليك عنده.';
function hintH(t){return '<button type="button" class="hint np" aria-label="شرح" data-tip="'+t+'"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16.5v-5M12 8h.01"/></svg></button>'}
function visibleAccounts(q,o){
 q=(q||'').trim().toLowerCase();
 return (o?oths():sups()).filter(function(a){return a.name.toLowerCase().indexOf(q)>-1}).map(function(a){var g=o?null:aging(a);return{a:a,t:totals(a),ar:g?g.arrears:0}}).filter(function(x){return hfl==='late'?x.ar>0:hfl==='bal'?x.t.b>0:hfl==='cr'?x.t.b<0:true}).sort(function(x,y){return sortFn(o,x,y)});
}
function homeRows(q,o){
 var src=o?oths():sups(),X=fullMode,nc=(o?2:5)+(X?4:0),l=visibleAccounts(q,o);
 var S={inv:0,ret:0,pay:0,b:0,ar:0},h='';
 if(!l.length)h='<tr><td colspan="'+nc+'" class="empty">'+(src.length?emp('لا توجد نتائج','جرّب تغيير البحث أو الفلتر'):emp(o?'لا توجد حسابات أخرى بعد':'لا يوجد موردين بعد','اضغط زرار «'+(o?'+ حساب جديد':'+ مورد جديد')+'» اللي فوق'))+'</td></tr>';
 l.forEach(function(x){var t=x.t,ar=x.ar;S.ar+=ar;S.inv+=t.inv;S.ret+=t.ret;S.pay+=t.pay;S.b+=t.b;
  h+='<tr data-id="'+x.a.id+'" style="cursor:pointer" title="اضغط لفتح الحساب"><td><span class="nameCell">'+avHtml(x.a.name)+'<b>'+esc(x.a.name)+'</b></span></td>'+(X?'<td data-label="الحركات"><span class="num">'+x.a.tx.length+'</span></td><td class="c-inv" data-label="الفواتير">'+fmt(t.inv)+'</td><td class="c-ret" data-label="المرتجعات">'+fmt(t.ret)+'</td><td class="c-pay" data-label="الدفع">'+fmt(t.pay)+'</td>':'')+(o?'':lastCell(x.a,'inv')+lastCell(x.a,'pay')+'<td data-label="المتأخرات"><b class="'+(ar>0?'due':'ok')+'">'+fmt(ar)+'</b></td>')+'<td class="bcol" data-label="الرصيد الحالي"><b class="'+(t.b>0?'bd':'ok')+'">'+fmt(t.b)+'</b></td></tr>'});
 var f='<tr><th>الإجمالي (<span class="num">'+l.length+'</span> '+(o?'حساب':'مورد')+')</th>'+(X?'<th></th><th>'+fmt(S.inv)+'</th><th>'+fmt(S.ret)+'</th><th>'+fmt(S.pay)+'</th>':'')+(o?'':'<th></th><th></th><th>'+fmt(S.ar)+'</th>')+'<th style="font-size:16px">'+fmt(S.b)+'</th></tr>';
 return [h,f];
}
var htab='co',hday=today(),hdt='',hs='';
function dayTx(day){var l=[],O={inv:0,ret:1,pay:2};
 db.accounts.forEach(function(a){posted(a,day).forEach(function(t){if(t.type!=='open'&&t.date===day)l.push({a:a,t:t})})});
 l.sort(function(x,y){return O[x.t.type]-O[y.t.type]||x.a.name.localeCompare(y.a.name,'ar')||x.t.ts-y.t.ts});return l}
function dayHtml(){
 var all=dayTx(hday),S={inv:0,ret:0,pay:0},N={inv:0,ret:0,pay:0};
 all.forEach(function(x){S[x.t.type]+=x.t.amount;N[x.t.type]++});
 var net=Math.round((S.inv-S.ret-S.pay)*100)/100;
 var h='<div class="stats"><div class="stat main">صافي اليوم'+(net<0?' (لصالحك)':'')+'<b>'+fmt(Math.abs(net))+'</b><small>فواتير - مرتجعات - دفع</small></div>'+
  '<div class="stat">فواتير اليوم<b>'+fmt(S.inv)+'</b><small>عدد: <span class="num">'+N.inv+'</span></small></div>'+
  '<div class="stat">مرتجعات اليوم<b>'+fmt(S.ret)+'</b><small>عدد: <span class="num">'+N.ret+'</span></small></div>'+
  '<div class="stat">دفع اليوم<b>'+fmt(S.pay)+'</b><small>عدد: <span class="num">'+N.pay+'</span></small></div></div>';
  '<div class="stat a">مرتجعات اليوم<b>'+fmt(S.ret)+'</b><small>عدد: <span class="num">'+N.ret+'</span></small></div>'+
  '<div class="stat">دفع اليوم<b>'+fmt(S.pay)+'</b><small>عدد: <span class="num">'+N.pay+'</span></small></div>'+
  '<div class="stat main">صافي اليوم'+(net<0?' (لصالحك)':'')+'<b>'+fmt(Math.abs(net))+'</b><small>فواتير - مرتجعات - دفع</small></div></div>';
 var l=all.filter(function(x){return !hdt||x.t.type===hdt}),sum=0;
 h+='<div class="tw mobileRowsWrap"><table class="mobileRows"><thead><tr><th>النوع</th><th>الحساب</th><th>الرقم</th><th>المبلغ</th><th>ملاحظة</th></tr></thead><tbody>';
 if(!l.length)h+='<tr><td colspan="5" class="empty">'+(all.length?'لا توجد حركات من النوع ده في اليوم ده':'لا توجد حركات في اليوم ده')+'</td></tr>';
 l.forEach(function(x){var k=x.t.type;sum+=x.t.amount;
  h+='<tr data-id="'+x.a.id+'" style="cursor:pointer" title="اضغط لفتح الحساب"><td class="c-'+k+'"><b>'+NAME[k]+'</b> — <b>'+esc(x.a.name)+'</b>'+(isO(x.a)?' <small>(أخرى)</small>':'')+'</td><td data-label="الرقم">'+esc(x.t.no)+'</td><td class="c-'+k+'" data-label="المبلغ">'+fmt(x.t.amount)+'</td><td data-label="ملاحظة">'+esc(x.t.note)+'</td></tr>'});
 h+='</tbody>'+(hdt&&l.length?'<tfoot><tr><th colspan="3">إجمالي '+({inv:'الفواتير',ret:'المرتجعات',pay:'الدفع'})[hdt]+'</th><th>'+fmt(sum)+'</th><th></th></tr></tfoot>':'')+'</table></div>';
 return h}
function dayCard(){
 var TS=[['','الكل'],['inv','فواتير'],['ret','مرتجعات'],['pay','دفع']];
 return '<div class="pr"><div>حركة يوم: '+dayName(hday)+' '+hday+'</div><div>تاريخ الطباعة: '+today()+'</div><br></div>'+
  '<div class="np dayTools" style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;margin-bottom:12px">'+
  '<div class="f" style="flex:0 1 200px"><label>اليوم<small class="wd">'+dayName(hday)+'</small></label><input class="en dt" inputmode="numeric" placeholder="24 أو 24/11 أو 24/11/2026" maxlength="10" id="dDate" value="'+hday+'"></div>'+
  '<div class="f" style="flex:0 1 150px"><label>النوع</label><select id="dType">'+TS.map(function(o){return '<option value="'+o[0]+'"'+(hdt===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></div>'+
  '<button class="sec" data-dd="-1">اليوم السابق</button><button class="sec" data-dd="t">اليوم</button><button class="sec" data-dd="1">اليوم التالي</button>'+printMenu('pagePrint')+'</div>'+
  '<div id="dRes">'+dayHtml()+'</div>'}
function dayUpd(){var el=document.getElementById('dDate');if(!el)return;var v=parseDate(el.value);
 if(!okDate(v)||!pastDate(v)){el.value=hday;wdUpd(el);notify(okDate(v)?FUTURE_DATE:'اكتب التاريخ بالشكل ده: 2026-11-23');return}
 hday=v;el.value=v;wdUpd(el);var r=document.getElementById('dRes');if(r)r.innerHTML=dayHtml()}
function debtGroups(){
 var G={sup:{n:0,inv:0,ret:0,pay:0,b:0,ar:0},oth:{n:0,inv:0,ret:0,pay:0,b:0,ar:0}};
 db.accounts.forEach(function(a){var g=G[isO(a)?'oth':'sup'],t=totals(a);g.n++;g.inv+=t.inv;g.ret+=t.ret;g.pay+=t.pay;g.b+=t.b;});
 return G;
}
function sumHtml(){
 var G=debtGroups(),T={n:G.sup.n+G.oth.n,inv:G.sup.inv+G.oth.inv,ret:G.sup.ret+G.oth.ret,pay:G.sup.pay+G.oth.pay,b:G.sup.b+G.oth.b};
 var h='<div class="stats">'+
  '<div class="stat main">الإجمالي الكلي<b>'+fmt(T.b)+'</b><small>الموردين + حسابات أخرى</small></div>'+
  '<div class="stat">إجمالي الموردين<b>'+fmt(G.sup.b)+'</b><small><span class="num">'+G.sup.n+'</span> مورد</small></div>'+
  '<div class="stat">إجمالي حسابات أخرى<b>'+fmt(G.oth.b)+'</b><small><span class="num">'+G.oth.n+'</span> حساب</small></div>'+
  '</div>';
  '<div class="stat main">الإجمالي الكلي<b>'+fmt(T.b)+'</b><small>الموردين + حسابات أخرى</small></div>'+
  '<div class="stat">إجمالي الموردين<b>'+fmt(G.sup.b)+'</b><small><span class="num">'+G.sup.n+'</span> مورد</small></div>'+
  '<div class="stat a">إجمالي حسابات أخرى<b>'+fmt(G.oth.b)+'</b><small><span class="num">'+G.oth.n+'</span> حساب</small></div>'+
  '</div>';
 function row(nm,g){return '<tr><td><b>'+nm+'</b></td><td data-label="عدد الحسابات"><span class="num">'+g.n+'</span></td><td class="c-inv" data-label="الفواتير">'+fmt(g.inv)+'</td><td class="c-ret" data-label="المرتجعات">'+fmt(g.ret)+'</td><td class="c-pay" data-label="الدفع">'+fmt(g.pay)+'</td><td data-label="الإجمالي"><b class="'+(g.b>0?'bd':'ok')+'" style="font-size:16px">'+fmt(g.b)+'</b></td></tr>'}
 h+='<div class="tw mobileRowsWrap"><table class="mobileRows"><thead><tr><th>القسم</th><th>عدد الحسابات</th><th>الفواتير</th><th>المرتجعات</th><th>الدفع</th><th>الإجمالي</th></tr></thead><tbody>'+
  row('الموردين',G.sup)+row('حسابات أخرى',G.oth)+
  '</tbody><tfoot><tr><th>الإجمالي الكلي</th><th><span class="num">'+T.n+'</span></th><th>'+fmt(T.inv)+'</th><th>'+fmt(T.ret)+'</th><th>'+fmt(T.pay)+'</th><th style="font-size:16px">'+fmt(T.b)+'</th></tr></tfoot></table></div>';
 var c=sups().length?chartHtml()+monthChart():'';
 if(sups().length)h+='<h2 class="np supSummaryHead">ملخص الموردين</h2>'+kpiHtml()+(c?'<div class="ins supCharts np">'+c+'</div>':'');
 h+=monthAllHtml();return h;
}
function welcomeHtml(){return '<div class="card welcome"><h1>أهلاً بيك في حسابات الصيدلية</h1><p>البرنامج بيحسب اللي عليك لكل مورد، وبينبّهك لما يكون فيه دفع متأخر أو ميعاده قرّب. ابدأ بالخطوات دي:</p><ol class="wsteps"><li><b>أضف أول مورد</b><span>اكتب اسمه، ولو عليك له فلوس من قبل اكتبها كرصيد سابق.</span></li><li><b>سجّل الفواتير</b><span>كل فاتورة بتستلمها: تاريخها ومبلغها ورقمها.</span></li><li><b>سجّل الدفع</b><span>كل مبلغ بتدفعه للمورد، والبرنامج يحسب الباقي والمتأخر لوحده.</span></li></ol><div class="row np"><button id="wAdd" data-addacc="sup">+ أضف أول مورد</button></div></div>'}

/* ---- لوحة المعاينة (عرض فقط، قراءة من البيانات الموجودة، ما بتكتبش أي بيانات) ---- */
var AVC=['#0e7c66','#2563eb','#d97706','#7c3aed','#db2777','#0891b2','#65a30d','#dc2626'];
function avHtml(name){var n=(name||'').trim(),c=AVC[(n.charCodeAt(0)||0)%AVC.length];
 return '<span class="av" style="background:'+c+'" aria-hidden="true"></span>'}
function dashParts(kp){
 var td=today(),yd=yday(),mk=td.slice(0,7),ti=0,tiN=0,tp=0,tpN=0,mr=0,mrN=0,late=[],moves=[];
 sups().forEach(function(a){var ar=aging(a).arrears;
  if(ar>0)late.push({a:a,ar:ar,b:totals(a).b});
  posted(a).forEach(function(t){
   if((t.date===td||t.date===yd)&&t.type==='inv'){ti+=t.amount;tiN++}
   if(t.date===td&&t.type==='pay'){tp+=t.amount;tpN++}
   if((t.date===td||t.date===yd)&&t.type==='ret'){mr+=t.amount;mrN++}
   if(t.type!=='open')moves.push({a:a,t:t})})});
 late.sort(function(x,y){return y.ar-x.ar});
 moves.sort(function(x,y){return x.t.date<y.t.date?1:x.t.date>y.t.date?-1:(y.t.ts||0)-(x.t.ts||0)});
 var ico=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
 var card=function(cls,ic,label,val,sub){return '<div class="dstat '+cls+'"><span class="dic">'+ico(ic)+'</span><div class="dtxt"><small>'+label+'</small><b>'+fmt(val)+'</b><small class="dsub">'+sub+'</small></div></div>'};
 var cards='<section class="dash np" aria-label="ملخص اليوم"><div class="dstats">'
  +card('c-inv','<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6"/>','فواتير اليوم',ti,'<span class="num">'+tiN+'</span> فاتورة')
  +card('c-pay','<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>','دفعات اليوم',tp,'<span class="num">'+tpN+'</span> دفعة')
  +card('c-ret','<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>','مرتجعات اليوم',mr,'<span class="num">'+mrN+'</span> مرتجع')
  +'</div></section>';
 var extra='',chart=monthChart(true);
 if(chart)extra+='<div class="card dcard"><div class="dhead"><h2>شهور</h2><small>فواتير ومرتجعات ودفع آخر 6 شهور</small></div>'+chart+'</div>';
 if(late.length)extra+='<div class="card dcard"><div class="dhead"><h2>متأخرات محتاجة متابعة</h2></div>'
  +late.slice(0,5).map(function(x){return '<div class="drow" data-id="'+x.a.id+'" role="button" tabindex="0" title="اضغط لفتح الحساب">'+avHtml(x.a.name)+'<div class="dmain"><b>'+esc(x.a.name)+'</b><small>إجمالي المستحق '+fmt(x.b)+'</small></div><b class="due">'+fmt(x.ar)+'</b></div>'}).join('')+'</div>';
 if(moves.length)extra+='<div class="card dcard"><div class="dhead"><h2>أحدث الحركات</h2></div>'
  +moves.slice(0,6).map(function(x){var t=x.t,sg=t.type==='inv'?'+':'−';
   return '<div class="drow" data-id="'+x.a.id+'" role="button" tabindex="0" title="اضغط لفتح الحساب">'+avHtml(x.a.name)+'<div class="dmain"><b>'+esc(x.a.name)+'</b><small><span class="dchip t-'+t.type+'">'+NAME[t.type]+(t.no?' <span class="num">'+esc(t.no)+'</span>':'')+'</span> '+D(t.date)+'</small></div><b class="'+(t.type==='inv'?'bd':'ok')+'"><span class="num">'+sg+'</span>'+fmt(t.amount)+'</b></div>'}).join('')+'</div>';
 return {cards:cards,extra:extra?'<section class="dash dashExtra np" aria-label="تفاصيل إضافية">'+extra+'</section>':''}}

function renderHome(m){
 var o=htab==='ot';
 if(htab==='sum'){m.innerHTML='<div class="page"><div class="card"><div class="pr"><div>إجمالي المديونية كاملة - تاريخ الطباعة: '+today()+'</div><br></div><div class="np" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px"><h1 style="margin:0">إجمالي المديونية كاملة</h1><button class="sec" data-go="pr">تقرير فترة (مدفوعات / فواتير)</button>'+printMenu('pagePrint')+'</div>'+sumHtml()+'</div></div>';return}
 if(htab==='day'){m.innerHTML='<div class="page"><div class="card"><h1>حركة يوم</h1>'+dayCard()+'</div></div>';return}
 if(htab==='pr'){m.innerHTML=prCard();return}
 if(htab==='guide'){m.innerHTML=guideHtml();return}
 if(!db.accounts.length){m.innerHTML=welcomeHtml();return}
 var r=homeRows(hq,o),G=debtGroups(),T=o?G.oth:G.sup,X=fullMode,kp=o?null:kpiVals();
 var BL=o?'إجمالي المديونية (حسابات أخرى)':'إجمالي المديونية',SH='<div class="stats np" id="hStats"><div class="stat main"><span class="shead"><span class="sic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg></span>'+BL+'</span><b>'+fmt(T.b)+'</b><small>'+(o?'اللي عليك للحسابات الأخرى':'اللي عليك لكل الموردين')+'</small></div>';
 if(!o){
  SH+='<div class="stat r"><span class="shead"><span class="sic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>المتأخرات</span><b>'+fmt(kp.ar)+'</b><small>'+(kp.lateN?'<span class="num">'+kp.lateN+'</span> مورد متأخر':'مفيش موردين متأخرين')+'</small></div>';
  if(fullMode)SH+='<div class="stat">فواتير الشهر<b>'+fmt(kp.mi)+'</b></div><div class="stat">مدفوع الشهر<b>'+fmt(kp.mp)+'</b></div>';
 }
 SH+='</div>'+(o?'':'<div class="otherNote np"><span class="sic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg></span>حسابات أخرى: <b>'+fmt(G.oth.b)+'</b></div>');
 var head='<div class="hhead np"><h1 style="margin:0">القائمة الرئيسية</h1></div><div class="pr"><div>القائمة الرئيسية: '+(o?'حسابات أخرى':'كل الموردين')+' - تاريخ الطباعة: '+today()+'</div><br></div>';
 var bar='<div class="hbar np"><div class="tabs" style="margin:0"><button data-htab="co" class="'+(htab==='co'?'on':'')+'">الموردين<span class="cnt num">'+sups().length+'</span></button><button data-htab="ot" class="'+(htab==='ot'?'on':'')+'">حسابات أخرى<span class="cnt num">'+oths().length+'</span></button></div><div class="qacts" id="qaBar"><button data-qt="inv">+ فاتورة</button><button data-qt="pay" class="sec">+ دفع</button><button class="sec" data-addacc="'+(o?'oth':'sup')+'">'+(o?'+ حساب جديد':'+ مورد جديد')+'</button></div></div>';
 var SO=[['',o?'ترتيب: الأعلى رصيد':'ترتيب: الأكثر متأخرات'],['bal','ترتيب: الأعلى مديونية'],['name','ترتيب: الاسم (أ-ي)'],['last','ترتيب: الأحدث حركة']];
 var mode='<div class="seg mseg" id="modeSeg" role="group" aria-label="تفاصيل القائمة"><button data-mode="s" aria-pressed="'+!fullMode+'" class="'+(fullMode?'':'on')+'">مختصر</button><button data-mode="f" aria-pressed="'+fullMode+'" class="'+(fullMode?'on':'')+'">كل التفاصيل</button></div>';
 var tool='<div class="np htool"><div class="searchSlot" id="homeSearch"></div><select id="hs" title="ترتيب" aria-label="ترتيب القائمة">'+SO.map(function(q){return '<option value="'+q[0]+'"'+(hs===q[0]?' selected':'')+'>'+q[1]+'</option>'}).join('')+'</select>'+mode+printMenu('expDD','expAllBtn','waHome',true)+'</div>'+chipsHtml(o);
 var tbl='<div class="tw mobileRowsWrap" id="hTable"><table class="mobileRows"><thead><tr><th>'+(o?'الحساب':'المورد')+'</th>'+(X?'<th>الحركات</th><th>الفواتير</th><th>المرتجعات</th><th>الدفع</th>':'')+(o?'':'<th>آخر فواتير</th><th>آخر دفع</th><th>المتأخرات'+'</th>')+'<th>الرصيد الحالي'+'</th></tr></thead><tbody id="hb">'+r[0]+'</tbody><tfoot id="hf">'+r[1]+'</tfoot></table></div>';
 var dp=o?{cards:'',extra:''}:dashParts(kp);
 m.innerHTML='<div class="page">'+head+bar+SH+dp.cards+'<div class="card supCard"><div class="supHead np"><h2>'+(o?'تفاصيل الحسابات الأخرى':'تفاصيل الموردين')+'</h2></div>'+tool+tbl+'</div>'+(fullMode&&!o?dp.extra:'')+'</div>';
 document.getElementById('homeSearch').appendChild(document.getElementById('accountSearch'));
 document.getElementById('sideSearch').hidden=true;
}

function renderBar(){
 var sm=!db.sel&&(htab==='sum'||htab==='pr'),dy=!db.sel&&htab==='day',gd=!db.sel&&htab==='guide';
 var a=document.getElementById('nbHome'),b=document.getElementById('nbSum'),c=document.getElementById('nbDay');
 if(a)a.classList.toggle('on',!sm&&!dy&&!gd);if(b)b.classList.toggle('on',sm);if(c)c.classList.toggle('on',dy);
 var cur=sm?'sum':dy?'day':gd?'help':'home';
 document.querySelectorAll('[data-appnav]').forEach(function(x){
  if(x.dataset.appnav==='set'||x.dataset.appnav==='al')return;
  x.classList.toggle('on',x.dataset.appnav===cur)});
 var pt=document.getElementById('pageTitle'),ac=acc();
 if(pt)pt.textContent=ac?ac.name:htab==='day'?'حركة يوم':htab==='sum'?'إجمالي المديونية':htab==='pr'?'تقرير فترة':htab==='guide'?'دليل الاستخدام':'القائمة الرئيسية';
 paintRail()}
var _alT;function schedAlerts(){clearTimeout(_alT);_alT=setTimeout(renderAlerts,60)}
function render(){renderAccs();renderMain();renderBar();schedAlerts();dateReviewBanner()}
function dateReviewBanner(){
 var list=[];db.accounts.forEach(function(a){a.tx.forEach(function(t){if(t.dateReview||t.date>today())list.push([a,t])})});
 var old=document.getElementById('dateReviewBanner');if(!list.length||document.body.classList.contains('locked')){if(old)old.remove();return}
 if(!old){old=document.createElement('section');old.id='dateReviewBanner';old.className='np';old.setAttribute('role','alert');document.body.prepend(old)}
 old.textContent='فيه '+list.length+' حركة بتاريخ مستقبلي من نسخة قديمة. مش محسوبة؛ راجع تاريخها أو احذفها. ';
 var b=document.createElement('button');b.type='button';b.className='sec';b.textContent='راجع الحركات';b.onclick=function(){
   if(document.body.classList.contains('locked'))return;
   dlg('حركات محتاجة مراجعة التاريخ','<div style="max-height:55vh;overflow:auto">'+list.map(function(pair,i){return '<div class="acc"><span>'+esc(pair[0].name)+' · '+esc(fmtTx(pair[1]))+'</span><button class="sec" data-date-review="'+i+'">فتح</button></div>'}).join('')+'</div>',[['إغلاق']],true);
   dlgEl.querySelector('.dbody').onclick=function(e){var k=e.target.closest('[data-date-review]');if(!k)return;var pair=list[Number(k.dataset.dateReview)];if(!pair)return;
    if(!can('edit')){deny();return}dclose();selAcc(pair[0].id);from=to='';tab='st';editId=pair[1].id;render()};
 };old.appendChild(b);
}

function showEntryType(type){
 if(tab==='st'){if(type!=='pay')statementKind='all';return}
 if(type==='inv'||type==='ret'){tab='docs';listKind=type}else{tab='st';statementKind=type==='pay'?'pay':'all'}
}
function saveAll(){
 var a=acc();if(!a)return;if(editId?!can('edit'):!can('tx')){deny();return}
 var g=function(k){return document.getElementById('f'+k)};
 var type=g('Type').value,amt=r2(calcVal(g('Amt').value)),no=g('No').value.trim(),note=g('Note').value.trim();
 var et0=editId&&a.tx.find(function(x){return x.id===editId});
 var date=parseDate(g('Date').value)||(et0?et0.date:'');
 if(!date){notify('اكتب التاريخ');return}
 if(type==='open'?(isNaN(amt)||amt===0):!(amt>0)){notify(type==='open'?'اكتب مبلغ الرصيد (موجب = عليك، سالب = لك)':'اكتب مبلغًا أكبر من صفر');return}
 if(!okDate(date)){notify('اكتب التاريخ بالشكل ده: 2026-11-23');return}
 if(date>today()){notify(FUTURE_DATE);return}
 if(type==='inv'&&!no){notify('اكتب رقم الفاتورة');return}
 var et=editId&&a.tx.find(function(x){return x.id===editId});
 var pm=type==='pay'&&g('Pm')?g('Pm').value:'',chq=(pm==='chq'&&et&&et.chq)?et.chq:'';
 var W=type==='open'?[]:entryWarns(a,type,amt,date,no,et?et.id:null);
 var go=function(){
  if(et){var old=JSON.parse(JSON.stringify(et));lg('تعديل حركة',a.name,fmtTx(et)+'  ←  '+fmtTx({type:type,no:no,amount:amt,date:date}));et.type=type;et.no=no;et.date=date;delete et.dateReview;et.amount=amt;et.note=note;et.up=Date.now();if(pm)et.pm=pm;else delete et.pm;if(chq)et.chq=chq;else delete et.chq;editId=null;ftype=type;save();render();toastUndo('تم حفظ التعديل',function(){undoTx(a.id,old)});return}
  lg('إضافة',a.name,fmtTx({type:type,no:no,amount:amt,date:date}));
  var nt={id:uid(),ts:Date.now(),type:type,no:no,date:date,amount:amt,note:note};if(pm)nt.pm=pm;if(chq)nt.chq=chq;a.tx.push(nt);
  showEntryType(type);
  save();render();
  var nf=document.getElementById('fAmt');if(nf)nf.focus();toast('تم الحفظ');};
 if(W.length)askW(W,go);else go();
}
document.getElementById('accs').onclick=function(e){
 if(e.target.closest('[data-home]')){goHome();return}
 if(e.target.closest('[data-co]')){coOpen=!coOpen;renderAccs();return}
 if(e.target.closest('[data-ot]')){otOpen=!otOpen;renderAccs();return}
 var el=e.target.closest('[data-id]');if(!el)return;selAcc(el.dataset.id);from=to='';tab='st';editId=null;render()};
document.getElementById('main').onclick=function(e){
 var d=e.target.dataset,id=e.target.id,cl=function(q){return e.target.closest?e.target.closest(q):null},x;
 if(cl('[data-del]')&&!can('del')||cl('[data-edit]')&&!can('edit')||cl('[data-move]')&&(!can('edit')||!can('del'))||id==='delAcc'&&!can('delacc')||(id==='editAccBtn'||cl('[data-addacc]'))&&!can('acc')||(id==='qOpen'||cl('[data-qt]'))&&!can('tx')){deny();return}
 if((x=cl('[data-ddt]'))){menuSet(x.parentNode,!x.parentNode.classList.contains('open'));return}
 if((x=cl('.dd'))&&cl('.ddm')){menuSet(x,false);x.querySelector('[data-ddt]').focus({preventScroll:true})}
 if((x=cl('[data-ar-toggle]'))){
  arrearsOpen=!arrearsOpen;x.setAttribute('aria-expanded',String(arrearsOpen));x.textContent=arrearsOpen?'إخفاء تفاصيل المتأخرات':'تفاصيل المتأخرات';
  var arBox=document.getElementById('arrearsDetails');arBox.hidden=!arrearsOpen;
  arBox.innerHTML=arrearsOpen?'<h2>تفاصيل المتأخرات</h2>'+arrears(acc()):'';return
 }
 if((x=cl('[data-addacc]'))){openAddAcc(x.dataset.addacc);return}
 if((x=cl('[data-qt]'))){openQuickTx(x.dataset.qt);return}
 if((x=cl('[data-mode]'))){fullMode=x.dataset.mode==='f';try{localStorage.setItem(FMK,fullMode?'f':'s')}catch(_){}renderMain();document.querySelector('[data-mode="'+(fullMode?'f':'s')+'"]').focus({preventScroll:true});return}
 if((x=cl('[data-chart]'))){chartMode=x.dataset.chart;try{localStorage.setItem(CK,chartMode)}catch(_){}renderMain();var bc=document.querySelector('[data-chart="'+chartMode+'"]');if(bc)bc.focus({preventScroll:true});return}
 if((x=cl('.hint'))){e.stopPropagation();dlg('شرح',esc(x.dataset.tip),[['فهمت','']]);return}
 if(d.go){htab=d.go;db.sel=null;renderMain();renderBar();window.scrollTo(0,0);return}
 if(d.prk){prK=d.prk;renderMain();return}
 if(d.home){goHome();return}
 if(d.htab){htab=d.htab;hfl='';renderMain();return}
  if(d.hfl!==undefined){hfl=d.hfl;renderMain();return}
  if(d.pg){pgAll=true;renderMain();return}
  if(d.act){var AC=d.act;
   if(AC==='pdf'){savePdf();return}
   if(AC==='print'){prepPrint();window.print();return}
   if(AC==='wa'||AC==='waHome'){showWaText(AC==='waHome');return}
   if(AC==='expAllXlsx'){expAllXlsx();return}
   if(AC==='expAllCsv'){expAll();return}
   if(AC==='xlsx'){expXlsx();return}
   if(AC==='csv'){expCsv();return}
  }
 var lc=e.target.closest&&e.target.closest('[data-last]');if(lc&&!db.sel){showLast(lc.dataset.id,lc.dataset.last);return}
 if(d.dd){var bd=okDate(hday)?hday:today(),nd=d.dd==='t'?today():addDays(bd,+d.dd);if(nd>today()){notify(FUTURE_DATE);return}hday=nd;renderMain();return}
 var row=e.target.closest('[data-id]');
 if(row&&!db.sel){selAcc(row.dataset.id);from=to='';tab='st';editId=null;render();return}
 if(id==='saveAll'){saveAll();return}
 if(id==='csv'){expCsv();return}
 if(id==='qOpen'){openQuick();return}
 if(id==='qAdd'){qAddRow();return}
 if(id==='qClose'){closeQuick();return}
 if(id==='qSave'){qSave();return}
 else if(d.tab){tab=d.tab;pgAll=false;renderMain()}
 else if(d.edit){editId=d.edit;renderMain()}
 else if(d.cancel){editId=null;renderMain()}
 else if(id==='clr'){from=to='';renderMain()}
 else if(id==='delAcc'){delAccount()}
 else if(id==='editAccBtn'){editAcc()}
 else if(d.move){moveTx(d.move)}
 else if(d.del){delTx(d.del)}};
document.getElementById('main').oninput=function(e){
 if(e.target.classList&&e.target.classList.contains('dt')){wdUpd(e.target);return}
 if(e.target.closest&&e.target.closest('#quick')){qSum();return}};
document.getElementById('main').onkeydown=function(e){
 var tg=e.target;if((e.key==='ArrowUp'||e.key==='ArrowDown')&&tg.classList&&tg.classList.contains('dt')&&tg.id!=='from'&&tg.id!=='to'){var cd=parseDate(tg.value);if(okDate(cd)){e.preventDefault();var nd=addDays(cd,e.key==='ArrowUp'?1:-1);if(nd>today()){notify(FUTURE_DATE);return}tg.value=nd;wdUpd(tg);if(tg.id==='dDate')dayUpd()}return}
 if(e.key!=='Enter')return;if(e.target.closest&&e.target.closest('#quick')){qEnter(e);return}if(e.target.id==='dDate'){dayUpd();return}if(e.target.tagName==='INPUT'&&e.target.closest&&e.target.closest('#entry')){var nx2={fDate:'fAmt',fAmt:'fNo'}[e.target.id];if(nx2&&!e.ctrlKey){e.preventDefault();document.getElementById(nx2).focus()}else saveAll()}};
document.getElementById('main').onchange=function(e){
 if(e.target.id==='aFilter'){if(tab==='st')statementKind=e.target.value;else listKind=e.target.value;pgAll=false;renderMain();document.getElementById('aFilter').focus({preventScroll:true});return}
 if(e.target.id==='hs'){hs=e.target.value;renderMain();return}
 if(e.target.id==='fPm'){pmSync();return}
 if(e.target.id==='dDate'){dayUpd();return}
 if(e.target.id==='dType'){hdt=e.target.value;var dr=document.getElementById('dRes');if(dr)dr.innerHTML=dayHtml();return}
 if(e.target.classList&&e.target.classList.contains('dt')&&e.target.id!=='from'&&e.target.id!=='to'){e.target.value=parseDate(e.target.value);wdUpd(e.target);return}
 if(e.target.id==='qType'){document.getElementById('qNoL').textContent=NOL[e.target.value];return}
 if(e.target.id==='fType'){setType(e.target.value);if(!editId){var fd=document.getElementById('fDate');if(fd){fd.value=entryDate(ftype,acc());wdUpd(fd)}}return}
 if(e.target.id==='grace'){var gv=parseInt(dig(e.target.value),10);db.grace=isNaN(gv)||gv<0?0:gv;save();renderMain();return}
 if(e.target.id==='from'||e.target.id==='to'){var f=e.target.id==='from',v=parseDate(e.target.value),msg='';
  if(v&&!okDate(v))msg='اكتب التاريخ بالشكل ده: 2026-11-23';else if(v>today())msg=FUTURE_DATE;
  else if(v&&(f?v>(to||today()):from&&from>v))msg='تاريخ البداية لازم يكون قبل تاريخ النهاية أو في نفس اليوم.';
  if(msg){e.target.value=f?from:to;wdUpd(e.target);notify(msg);return}
  if(f)from=v;else to=v;renderMain()}};

function toast(m){if(_localProblem&&_dirty)return;var t=document.createElement('div');t.textContent=m;t.className='np toast';document.body.appendChild(t);setTimeout(function(){t.remove()},2600)}

/* ===== quick weekly entry ===== */
function qRowHtml(i){return '<tr><td><span class="num">'+i+'</span></td><td><input class="en qa" inputmode="decimal" placeholder="0.00"></td><td><input class="qn"></td><td><input class="qo"></td></tr>'}
function qAddRow(n){var b=document.getElementById('qb');if(!b)return;for(var k=0;k<(n||1);k++)b.insertAdjacentHTML('beforeend',qRowHtml(b.rows.length+1))}
function closeQuick(){var s=document.getElementById('qslot');if(s)s.innerHTML=''}
function openQuick(){
 if(!can('tx')){deny();return}
 var slot=document.getElementById('qslot');if(!slot)return;
 if(document.getElementById('quick')){closeQuick();return}
 slot.innerHTML='<div class="card np" id="quick" style="border-color:var(--g);margin-bottom:12px"><h2>إدخال سريع: عدة حركات مرة واحدة</h2>'+
 '<div class="row" style="flex-wrap:wrap;align-items:flex-end"><div class="f" style="flex:1 1 170px"><label>التاريخ (لكل السطور)<small class="wd">'+dayName(entryDate(ftype,acc()))+'</small></label><input class="en dt" inputmode="numeric" placeholder="24 أو 24/11 أو 24/11/2026" maxlength="10" id="qDate" value="'+entryDate(ftype,acc())+'"></div>'+
 '<div class="f" style="flex:1 1 150px"><label>النوع</label><select id="qType"><option value="inv">فاتورة</option><option value="ret">مرتجع</option><option value="pay">دفع</option></select></div></div>'+
 '<div class="tw"><table class="qtable"><thead><tr><th>#</th><th>المبلغ</th><th id="qNoL">'+NOL[ftype]+'</th><th>ملاحظة</th></tr></thead><tbody id="qb"></tbody></table></div>'+
 '<div class="row" style="margin-top:8px;align-items:center;flex-wrap:wrap"><button class="sec" id="qAdd">+ سطر</button><span>عدد السطور: <b id="qCnt">0</b></span><span>الإجمالي: <b id="qSum">0.00</b></span><button id="qSave">حفظ الكل</button><button class="sec" id="qClose">إغلاق</button></div>'+
 '<div style="color:var(--mute);font-size:13px">اكتب المبلغ ثم رقم الفاتورة واضغط Enter للسطر اللي بعده. تقدر تلصق (Paste) أسطر منسوخة من Excel: رقم ثم مبلغ.</div></div>';
 document.getElementById('qType').value=ftype;
 qAddRow(8);
 var f=document.querySelector('#qb .qa');if(f)f.focus();
 document.getElementById('quick').scrollIntoView({block:'nearest'});
}
function qSum(){
 var rows=document.querySelectorAll('#qb tr'),s=0,c=0;
 rows.forEach(function(r){var v=calcVal(r.querySelector('.qa').value);if(v>0){s+=v;c++}});
 var a=document.getElementById('qSum'),b=document.getElementById('qCnt');
 if(a)a.innerHTML=fmt(s);if(b)b.textContent=c;
}
function qEnter(e){
 var t=e.target;if(t.tagName!=='INPUT')return;
 var tr=t.closest('tr');if(!tr)return;
 e.preventDefault();
 if(t.classList.contains('qa')){tr.querySelector('.qn').focus();return}
 var nx=tr.nextElementSibling;if(!nx){qAddRow();nx=tr.nextElementSibling}
 nx.querySelector('.qa').focus();
}
function qSave(){
 var a=acc();if(!a)return;if(!can('tx')){deny();return}
 var type=document.getElementById('qType').value,date=parseDate(document.getElementById('qDate').value);
 if(!date){notify('اكتب التاريخ');return}
 if(!okDate(date)){notify('اكتب التاريخ بالشكل ده: 2026-11-23');return}
 if(date>today()){notify(FUTURE_DATE);return}
 var items=[],rows=document.getElementById('qb').rows;
 for(var i=0;i<rows.length;i++){
  var r=rows[i],no=r.querySelector('.qn').value.trim(),raw=r.querySelector('.qa').value.trim(),note=r.querySelector('.qo').value.trim();
  if(raw===''&&!no&&!note)continue;
  var amt=r2(calcVal(raw));
  if(!(amt>0)){notify('سطر '+(i+1)+': اكتب مبلغًا أكبر من صفر');return}
  if(type==='inv'&&!no){notify('سطر '+(i+1)+': اكتب رقم الفاتورة');return}
  items.push({no:no,amt:amt,note:note});
 }
 if(!items.length){notify('مفيش سطور فيها مبالغ');return}
  var W=[];
  if(type==='inv'){
   var seen={},dups=[];
   a.tx.forEach(function(t){if(t.type==='inv')seen[t.no]=1});
   items.forEach(function(x){if(seen[x.no])dups.push(x.no);seen[x.no]=1});
   if(dups.length)W.push('أرقام فواتير مكررة أو موجودة من قبل: '+dups.join(', '));
  }
  var qt=r2(items.reduce(function(r,x){return r+x.amt},0));
  if(type==='pay'||type==='ret'){var cb=Math.max(totals(a).b,0);if(qt>cb+0.005)W.push('إجمالي ال'+NAME[type]+' ('+n2(qt)+') أكبر من المديونية الحالية ('+n2(cb)+').')}
  var dw=dateWarn(date);if(dw)W.push(dw);
  var go=function(){var now=Date.now();lg('إدخال سريع',a.name,items.length+' '+NAME[type]);
 items.forEach(function(x,n){a.tx.push({id:uid(),ts:now+n,type:type,no:x.no,date:date,amount:x.amt,note:x.note})});
 ftype=type;showEntryType(type);
 save();render();toast('تم حفظ '+items.length+' ('+NAME[type]+')');};if(W.length)askW(W,go);else go();
}
document.getElementById('main').addEventListener('focusin',function(e){var t=e.target;if(t.tagName==='INPUT'&&t.classList.contains('dt'))t.select()});
document.getElementById('main').onpaste=function(e){
 var t=e.target;if(!t.closest||!t.closest('#quick')||!t.closest('#qb'))return;
 var txt=(e.clipboardData||window.clipboardData).getData('text');
 var lines=txt.split(/\r?\n/).filter(function(l){return l.trim()!==''});
 if(lines.length<2)return;
 e.preventDefault();
 var b=document.getElementById('qb'),idx=t.closest('tr').rowIndex-1;
 lines.forEach(function(l,k){
  var parts=l.split('\t');
  if(parts.length<2){var m=l.trim().match(/^(.*?)[\s,;]+([\d.,\u0660-\u0669\u066B]+)$/);parts=m?[m[1],m[2]]:[l,'']}
  while(b.rows.length<=idx+k)qAddRow();
  var r=b.rows[idx+k];
  r.querySelector('.qn').value=parts[0].trim();r.querySelector('.qa').value=parts[1]||'';
  if(parts[2])r.querySelector('.qo').value=parts[2].trim();
 });
 qSum();
};

/* ===== automatic backup ===== */
var bk={mode:'none',dir:null,handle:null,perm:''},bt=null;
/* backup file names: pharmacy-backup-YYYY-MM-DD-HHMMSS.json (a "-1" suffix only if that second is already taken).
   Old day-only names are still recognised so previously written backups stay listed and get pruned. */
var BKRE=/^pharmacy-backup-(?:before-restore-|daily-)?\d{4}-\d{2}-\d{2}(?:-\d{6}(?:-\d+)?)?\.json$/,
 BK_RECENT_RE=/^pharmacy-backup-\d{4}-\d{2}-\d{2}-\d{6}(?:-\d+)?\.json$/,
 BK_DAILY_RE=/^pharmacy-backup-(?:daily-)?\d{4}-\d{2}-\d{2}\.json$/,
 BK_RESTORE_RE=/^pharmacy-backup-before-restore-\d{4}-\d{2}-\d{2}-\d{6}(?:-\d+)?\.json$/,
 KEEP_RECENT=10,KEEP_DAILY=30,KEEP_RESTORE=5;
function bkStamp(){var d=new Date(),p=function(x){return String(x).padStart(2,'0')};return ymdL(d)+'-'+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds())}
function bkName(){return 'pharmacy-backup-'+bkStamp()+'.json'}
function bkParts(n){var m=/^pharmacy-backup-(\d{4}-\d{2}-\d{2})(?:-(\d{2})(\d{2})(\d{2}))?(?:-\d+)?\.json$/.exec(String(n||''));return m?{date:m[1],time:m[2]?m[2]+':'+m[3]+':'+m[4]:''}:null}
function bkLabel(n){var p=bkParts(n);if(!p)return esc(String(n||''));return D(p.date)+(p.time?' <span class="num" style="color:var(--mute)">'+p.time+'</span>':'')}
function bkFreeName(){var base=bkName();function step(k){var nm=k?base.replace(/\.json$/,'-'+k+'.json'):base;return bk.handle.getFileHandle(nm).then(function(){return step(k+1)}).catch(function(){return nm})}return step(0)}
function idb(){return new Promise(function(res,rej){var r=indexedDB.open('pharmacy-bk',1);r.onupgradeneeded=function(){r.result.createObjectStore('kv')};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
function idbGet(k){return idb().then(function(d){return new Promise(function(res,rej){var q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}})})}
function idbSet(k,v){return idb().then(function(d){return new Promise(function(res,rej){var tx=d.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=function(){res()};tx.onerror=function(){rej(tx.error)}})})}
function bkActive(){return bk.mode==='electron'||(bk.mode==='fsa'&&!!bk.handle&&bk.perm==='granted')}
function bkMark(){try{localStorage.setItem('pharmacy-lastbackup',String(Date.now()))}catch(e){}bkShow();try{renderAlerts()}catch(e){}}
function bkShow(){
 var st=document.getElementById('bkStat'),bn=document.getElementById('bkSet');if(!st||!bn)return;
 var ts=0;try{ts=parseInt(localStorage.getItem('pharmacy-lastbackup'),10)||0}catch(e){}
 var days=ts?Math.floor((Date.now()-ts)/86400000):null,txt='',btn='';
 if(bk.mode==='electron'){txt='نسخ تلقائي كل يوم في: '+(bk.dir||'');btn='تغيير فولدر النسخ'}
 else if(bk.mode==='fsa'){
  if(!bk.handle){txt='النسخ التلقائي غير مفعل.';btn='تفعيل النسخ التلقائي (اختيار فولدر)'}
  else if(bk.perm!=='granted'){txt='النسخ التلقائي محتاج إذن عشان يكمل.';btn='السماح بالنسخ التلقائي'}
  else{txt='نسخ تلقائي مفعل في فولدر: '+bk.handle.name;btn='تغيير فولدر النسخ'}
 }else{
  /* على الموبايل مفيش فولدر على الجهاز: النسخة هي ملف Google Drive اللي المزامنة بتحدّثه مع كل حفظ. */
  var sl=(syncStatus&&syncStatus.lastAt)||0,sd=sl?Math.floor((Date.now()-sl)/86400000):null;
  st.textContent='النسخة على Google Drive بتتحدّث مع كل حفظ.'+(sl?(' | آخر تحديث: '+(sd===0?'النهارده':'من '+sd+' يوم')):(syncAccount?' | لسه مفيش تحديث.':' | المزامنة مش متصلة.'));
  st.style.color=sl?'var(--mute)':'var(--red)';
  bn.style.display='none';return;
 }
 txt+=ts?' | آخر نسخة: '+(days===0?'النهارده':'من '+days+' يوم'):' | لسه مفيش نسخة.';
 st.textContent=txt;
 st.style.color=(!ts||days>=3)?'var(--red)':'var(--mute)';
 bn.style.display=btn?'block':'none';bn.textContent=btn;
}
function bkKey(n){var m=/^pharmacy-backup-(?:before-restore-|daily-)?(\d{4}-\d{2}-\d{2})(?:-(\d{6}))?(?:-(\d+))?\.json$/.exec(String(n||''));return m?(m[1]+'-'+(m[2]||'000000')+'-'+('0000'+(m[3]||0)).slice(-4)):String(n||'')}
async function bkPrune(){
 try{var names=[];
  for await(var e of bk.handle.values()){if(e.kind==='file'&&BKRE.test(e.name))names.push(e.name)}
  names.sort(function(a,b){var x=bkKey(a),y=bkKey(b);return x<y?-1:x>y?1:0});
  var keep=function(re,n){var l=names.filter(function(f){return re.test(f)});return l.slice(0,Math.max(0,l.length-n))};
  var del=keep(BK_RECENT_RE,KEEP_RECENT).concat(keep(BK_DAILY_RE,KEEP_DAILY)).concat(keep(BK_RESTORE_RE,KEEP_RESTORE));
  var newest=names.length?names[names.length-1]:'';
  for(var i=0;i<del.length;i++){if(del[i]===newest)continue;await bk.handle.removeEntry(del[i])}
 }catch(e){}
}
/* النسخة اليومية: ملف واحد لكل يوم بيتحدث، عشان يوم مزحوم ما يمسحش تاريخ الشهر كله */
function bkDailyName(){var d=new Date();return 'pharmacy-backup-daily-'+d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)+'.json'}
function bkWriteDaily(json){
 if(!(bk.mode==='fsa'&&bk.handle&&bk.perm==='granted'))return Promise.resolve(false);
 return bk.handle.getFileHandle(bkDailyName(),{create:true}).then(function(f){return f.createWritable()})
  .then(function(w){return w.write(json).then(function(){return w.close()})}).then(function(){return true}).catch(function(){return false});
}
/* نسخة إجبارية قبل أي استرجاع أو استيراد. بترجع true لو فيه نسخة اتحفظت فعلاً. */
function bkSaveNow(json,kind){
 if(window.pharmacyBackup&&window.pharmacyBackup.save){
  return window.pharmacyBackup.save(json,kind).then(function(r){return !!(r&&r.ok)}).catch(function(){return false});
 }
 if(bk.mode==='fsa'&&bk.handle&&bk.perm==='granted'){
  var d=new Date(),st=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)+'-'+('0'+d.getHours()).slice(-2)+('0'+d.getMinutes()).slice(-2)+('0'+d.getSeconds()).slice(-2);
  var nm=kind==='restore'?('pharmacy-backup-before-restore-'+st+'.json'):('pharmacy-backup-'+st+'.json');
  return bk.handle.getFileHandle(nm,{create:true}).then(function(f){return f.createWritable()})
   .then(function(w){return w.write(json).then(function(){return w.close()})}).then(function(){return bkPrune().then(function(){return true})}).catch(function(){return false});
 }
 return idbSet('pharmacy-before-'+kind,json).then(function(){return true}).catch(function(){return false});
}
function autoBackup(){
 if(!db.accounts.length)return;
 var json=JSON.stringify(db);
 if(bk.mode==='electron'){
  window.pharmacyBackup.save(json).then(function(r){if(r&&r.ok)bkMark();else toast('تعذر النسخ التلقائي')}).catch(function(){});
 }else if(bk.mode==='fsa'&&bk.handle&&bk.perm==='granted'){
  bkFreeName().then(function(name){return bk.handle.getFileHandle(name,{create:true})}).then(function(f){return f.createWritable()})
  .then(function(w){return w.write(json).then(function(){return w.close()})})
  .then(function(){return bkWriteDaily(json)}).then(function(){bkMark();bkPrune()})
  .catch(function(){bk.perm='prompt';bkShow()});
 }
}
function schedBackup(){clearTimeout(bt);bt=setTimeout(autoBackup,4000)}
function bkInit(){
 if(window.pharmacyBackup){
  bk.mode='electron';
  window.pharmacyBackup.info().then(function(i){bk.dir=i.dir;bkShow();setTimeout(autoBackup,1500)}).catch(function(){bkShow()});
  return;
 }
 /* على الموبايل (نسخة الويب) مفيش نسخة على فولدر في الجهاز: النسخة الاحتياطية هي المزامنة على Drive.
    كده مفيش نافذة إذن من المتصفح ولا سؤال كل مرة. النسخة على فولدر فضلت في نسخة الكمبيوتر بس. */
 bkShow();
}
document.getElementById('bkSet').onclick=function(){
 if(ROLE==='emp')return;
 if(bk.mode==='electron'){
  window.pharmacyBackup.choose().then(function(d){if(d){bk.dir=d;bkShow();autoBackup()}});
 }else if(bk.mode==='fsa'){
  if(bk.handle&&bk.perm!=='granted'){
   bk.handle.requestPermission({mode:'readwrite'}).then(function(p){bk.perm=p;bkShow();if(p==='granted')autoBackup()}).catch(function(){});
  }else{
   window.showDirectoryPicker({mode:'readwrite'}).then(function(h){bk.handle=h;bk.perm='granted';idbSet('dir',h).catch(function(){});bkShow();autoBackup()}).catch(function(){});
  }
 }
};

/* ===== login ===== */
var AK='pharmacy-auth-v1',auth=null,tries=0,lockUntil=0,lockN=0,lockEl=document.getElementById('lock'),LKK='pharmacy-lock-v1';
try{var lq=JSON.parse(localStorage.getItem(LKK));if(lq){lockUntil=lq.until||0;lockN=lq.n||0}}catch(e){}
function lkSave(){try{localStorage.setItem(LKK,JSON.stringify({n:lockN,until:lockUntil}))}catch(e){}}
function badTry(){if(++tries>=5){tries=0;lockN++;lockUntil=Date.now()+Math.min(30000*Math.pow(2,lockN-1),600000);lkSave()}}
function waitTxt(w){return w>=60000?Math.ceil(w/60000)+' دقيقة':Math.ceil(w/1000)+' ثانية'}
try{auth=JSON.parse(localStorage.getItem(AK))}catch(e){}
if(!auth||!auth.hash)auth=null;
if(auth&&auth.emp&&!Array.isArray(auth.emps)){var oe=auth.emp;auth.emps=[{id:rnd(4),user:oe.user,name:oe.user,salt:oe.salt,hash:oe.hash,perms:{}}];delete auth.emp;try{localStorage.setItem(AK,JSON.stringify(auth))}catch(e){}}
if(auth&&!Array.isArray(auth.emps))auth.emps=[];
if(auth&&!auth.mname)auth.mname='مدير الحسابات';
if(auth&&!auth.rev)auth.rev=Date.now();
function hex(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2)}).join('')}
function rnd(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return hex(a)}
function hashPw(pw,salt){var e=new TextEncoder();return crypto.subtle.importKey('raw',e.encode(pw),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode(salt),iterations:100000,hash:'SHA-256'},k,256)}).then(hex)}
var ROLE='own',EMP=null,SK='pharmacy-session-v1',UK='pharmacy-lastuser-v1';
/* ---- an eye on every password field: shows what was typed, without moving the text ---- */
function eyeSvg(open){
 return open
  ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/></svg>'
  : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><path d="M4 4l16 16"/></svg>';
}
function addEyes(root){
 if(!root||!root.querySelectorAll)return;
 Array.prototype.forEach.call(root.querySelectorAll('input[type="password"]'),function(inp){
  if(inp.parentNode&&inp.parentNode.classList&&inp.parentNode.classList.contains('pwrap'))return;
  var w=document.createElement('span');w.className='pwrap';
  inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
  var b=document.createElement('button');b.type='button';b.className='peye';b.setAttribute('aria-label','إظهار كلمة السر');
  b.innerHTML=eyeSvg(false);
  b.onmousedown=function(ev){ev.preventDefault()};
  b.onclick=function(){var open=inp.type==='password';inp.type=open?'text':'password';b.innerHTML=eyeSvg(open);b.setAttribute('aria-label',open?'إخفاء كلمة السر':'إظهار كلمة السر');try{inp.focus();var n=inp.value.length;inp.setSelectionRange(n,n)}catch(e){}};
  w.appendChild(b);
 });
}
/* ---- «حفظ تسجيل الدخول»: keep the session on this device, or end it when the app closes ---- */
var KEEP_KEY='pharmacy-keep-v1';
function keepOn(){try{return localStorage.getItem(KEEP_KEY)!=='0'}catch(e){return true}}
function setKeep(v){try{localStorage.setItem(KEEP_KEY,v?'1':'0')}catch(e){}}
function setSess(){try{var H=ROLE==='emp'&&EMP?EMP:auth;var j=JSON.stringify({u:H.user,h:H.hash});
  if(keepOn()){localStorage.setItem(SK,j);try{sessionStorage.removeItem(SK)}catch(e){}}
  else{try{sessionStorage.setItem(SK,j)}catch(e){};localStorage.removeItem(SK)}
  localStorage.setItem(UK,H.user)}catch(e){}}
function clrSess(){try{localStorage.removeItem(SK);sessionStorage.removeItem(SK)}catch(e){}}
function sessOk(){try{var q=JSON.parse(localStorage.getItem(SK)||'null');if(!q)try{q=JSON.parse(sessionStorage.getItem(SK)||'null')}catch(e){q=null}
 if(!auth||!q)return false;if(q.u===auth.user&&q.h===auth.hash){ROLE='own';EMP=null;return true}var em=(auth.emps||[]).find(function(x){return x.user===q.u&&x.hash===q.h});if(em){ROLE='emp';EMP=em;return true}return false}catch(e){return false}}
function lastUser(){try{return localStorage.getItem(UK)||''}catch(e){return ''}}
function saveAuth(){try{
  auth.rev=Date.now();
  if(!auth.gemail){var ga=(syncAccount&&syncAccount.email)||'';if(ga)auth.gemail=String(ga).toLowerCase()}
  localStorage.setItem(AK,JSON.stringify(auth))
 }catch(e){}setSess();try{usersPush(true)}catch(e){}}
/* ---- users ride in the data file, so every device shows the same people ---- */
function usersSnap(){
 var a=auth||{};
 /* the manager's own password never leaves the device: a synced copy would let the other
    device's record silently replace it, which is exactly how a login gets locked out */
 return {rev:+a.rev||0,mname:a.mname||'مدير الحسابات',
  pwRev:+a.pwRev||0,
  emps:((a.emps)||[]).map(function(e){return {id:e.id,user:e.user,name:e.name||e.user,salt:e.salt,hash:e.hash,role:'emp',perms:e.perms||{}}})};
}
function usersPush(force){
 if(!auth)return;
 var s=usersSnap();
 if(!force&&db&&db.users&&JSON.stringify(db.users)===JSON.stringify(s))return;
 try{db.users=s;save()}catch(e){}
}
function usersAdopt(){
 if(!db||!db.users)return false;
 var r=+db.users.rev||0;
 if(auth&&r<=(+auth.rev||0))return false;
 /* only the people and the display name travel; the manager keeps this device's password */
 if(!auth)return false;
 auth.rev=r;
 /* another device set a new password: say so on this screen, never adopt it */
 if((+db.users.pwRev||0)>(+auth.pwRev||0))auth.pwOtherRev=+db.users.pwRev;
 if(db.users.mname)auth.mname=db.users.mname;
 auth.emps=(db.users.emps||[]).map(function(e){return {id:e.id,user:e.user,name:e.name||e.user,salt:e.salt,hash:e.hash,perms:e.perms||{}}});
 try{localStorage.setItem(AK,JSON.stringify(auth))}catch(e){}
 /* an employee removed on another device must not keep working here */
 try{if(ROLE==='emp'&&EMP&&!(auth.emps||[]).some(function(x){return x.id===EMP.id})){EMP=null;ROLE='own';clrSess();showLock('login')}}catch(e){}
 return true;
}
/* ---- manager credentials this device has known, so an older password keeps working ---- */
function credKey(c){return String((c&&c.salt)||'')+'|'+String((c&&c.hash)||'')}
function credAdd(c){
 if(!c||!c.salt||!c.hash||!auth)return false;
 if(credKey(c)===credKey(auth))return false;
 var L=auth.alts=auth.alts||[];
 if(L.some(function(x){return credKey(x)===credKey(c)}))return false;
 L.push({user:String(c.user||''),salt:String(c.salt),hash:String(c.hash)});
 while(L.length>8)L.shift();
 return true;
}
function credList(){
 var L=[{user:auth.user,salt:auth.salt,hash:auth.hash}];
 (auth.alts||[]).forEach(function(c){if(credKey(c)!==credKey(auth))L.push(c)});
 return L;
}
function credTry(pw,list){
 return list.reduce(function(p,c){
  return p.then(function(hit){ if(hit)return hit;
   if(!c.salt||!c.hash)return null;
   return hashPw(pw,c.salt).then(function(h){return h===c.hash?c:null}).catch(function(){return null})});
 },Promise.resolve(null));
}
function credPromote(c){
 if(!c||credKey(c)===credKey(auth))return;
 var old={user:auth.user,salt:auth.salt,hash:auth.hash};
 auth.user=c.user||auth.user;auth.salt=c.salt;auth.hash=c.hash;
 credAdd(old);
 try{localStorage.setItem(AK,JSON.stringify(auth))}catch(e){}
 try{lg('استعادة كلمة السر','مدير الحسابات','')}catch(e){}
}
var PERMS=[['tx','تسجيل فواتير ودفع ومرتجعات (وإدخال سريع)'],['edit','تعديل الحركات'],['del','حذف الحركات'],['acc','إضافة موردين وتعديل بيانات الحسابات'],['delacc','حذف الحسابات']],PSHORT={tx:'تسجيل حركات',edit:'تعديل',del:'حذف حركات',acc:'إضافة/تعديل حسابات',delacc:'حذف حسابات'};
function can(k){return ROLE!=='emp'||ELEV||!!(EMP&&EMP.perms&&EMP.perms[k])}
function deny(){notify('مفيش عندك صلاحية للعملية دي. اطلب من مدير الحسابات يديك الصلاحية.')}
function empName(){return EMP?(EMP.name||EMP.user):''}
/* ---- temporary manager override: the employee stays the employee, only the rights change ---- */
var ELEV=false,ELEV_UNTIL=0,ELEV_TMR=null,ELEV_TRY=0,ELEV_LOCK=0;
function elevMin(){try{var v=parseInt(localStorage.getItem('pharmacy-elev-min'),10);if(v>=2&&v<=30)return v}catch(e){}return 5}
function elevLeft(){var t=Math.max(0,ELEV_UNTIL-Date.now()),s=Math.ceil(t/1000);return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}
function elevPaint(){var l=document.getElementById('elevLeft');if(l)l.textContent=elevLeft()}
function elevEnd(auto){
 if(!ELEV)return;
 ELEV=false;ELEV_UNTIL=0;if(ELEV_TMR){clearInterval(ELEV_TMR);ELEV_TMR=null}
 /* nothing half-done: an open dialog is closed rather than left for someone without the rights */
 try{if(dlgEl&&dlgEl.style.display==='flex')dclose()}catch(e){}
 try{sp.style.display='none'}catch(e){}
 try{alp.style.display='none'}catch(e){}
 applyPerms();
 try{lg('انتهاء دخول المدير',empName(),auto?'انتهت المدة':'إنهاء يدوي')}catch(e){}
 try{toast(auto?'انتهت مدة دخول المدير - رجعت لصلاحياتك':'تم إنهاء دخول المدير')}catch(e){}
}
function elevStart(){
 ELEV=true;ELEV_UNTIL=Date.now()+elevMin()*60000;
 if(ELEV_TMR)clearInterval(ELEV_TMR);
 ELEV_TMR=setInterval(function(){if(!ELEV)return;elevPaint();if(Date.now()>=ELEV_UNTIL)elevEnd(true)},1000);
 applyPerms();elevPaint();
 try{lg('دخول مدير مؤقت',empName(),elevMin()+' دقيقة')}catch(e){}
 toast('دخلت كمدير لمدة '+elevMin()+' دقايق');
}
function elevAsk(){
 if(ROLE!=='emp'||ELEV)return;
 if(Date.now()<ELEV_LOCK){notify('محاولات غلط كتير. استنى '+Math.ceil((ELEV_LOCK-Date.now())/1000)+' ثانية');return}
 sp.style.display='none';
 dlg('دخول المدير بكلمة السر',
  '<p style="line-height:1.9;margin:0 0 10px">اكتب كلمة سر مدير الحسابات. هتاخد صلاحياته لمدة <b class="num">'+elevMin()+'</b> دقيقة، والاسم فوق هيفضل اسمك، وبعد المدة ترجع لصلاحياتك لوحدك.</p>'+
  '<label>كلمة سر المدير</label><input id="elvP" type="password" autocomplete="current-password"><div id="elvErr" style="color:var(--red);font-size:13px;min-height:20px"></div>',
  [['إلغاء'],['دخول','',function(){
    var p=document.getElementById('elvP').value,er=document.getElementById('elvErr');
    if(!p){er.textContent='اكتب كلمة السر';return false}
    hashPw(p,auth.salt).then(function(h){
      if(h===auth.hash){ELEV_TRY=0;dclose();elevStart()}
      else{ELEV_TRY++;if(ELEV_TRY>=5){ELEV_TRY=0;ELEV_LOCK=Date.now()+30000}er.textContent='كلمة السر غلط'}
    }).catch(function(){er.textContent='تعذر التحقق'});
    return false;
  }]]);
 var f=document.getElementById('elvP');if(f)f.focus();
}
function permTxt(e){var P=(e&&e.perms)||{},l=PERMS.filter(function(x){return P[x[0]]}).map(function(x){return PSHORT[x[0]]});return l.length?'رؤية + '+l.join('، '):'رؤية فقط (من غير تعديل)'}
function applyPerms(){var b=document.body;['tx','edit','del','acc','delacc'].forEach(function(k){b.classList.toggle('p-no'+k,!can(k))});
 b.classList.toggle('isemp',ROLE==='emp'&&!ELEV);b.classList.toggle('elev',!!ELEV);
 var c=document.getElementById('usrChip');if(!c)return;if(!auth){c.style.display='none';return}c.style.display='';
 c.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg><span>'+(ROLE==='emp'?esc(empName()):esc(auth&&auth.mname?auth.mname:'مدير الحسابات'))+'</span>';
 c.title=ROLE==='emp'?'الموظف: '+empName()+' — '+permTxt(EMP):'مدير الحسابات: '+auth.user}
function unlock(){lockEl.style.display='none';document.body.classList.remove('locked');ELEV=false;ELEV_UNTIL=0;if(ELEV_TMR){clearInterval(ELEV_TMR);ELEV_TMR=null};document.body.classList.toggle('isemp',ROLE==='emp');applyPerms();try{if(!localStorage.getItem('pharmacy-tour-v1'))setTimeout(tourStart,700)}catch(e){}if(ROLE==='emp'){var vb=sp.querySelector('[data-st="v"]');if(vb)vb.click();setTimeout(function(){toast('أهلًا '+empName()+' — '+permTxt(EMP))},300)}render();idleReset();setTimeout(newCheck,900);try{syncStartQuiet()}catch(e){}}
var PK=null;
function ini2(s){var w=String(s||'').trim().split(/\s+/)[0]||'';return w.slice(0,2)}
function userList(){
 var L=[];
 if(auth)L.push({k:'own',name:auth.mname||'مدير الحسابات',role:'مدير الحسابات',user:auth.user,ini:ini2(auth.mname||'مدير'),mgr:1});
 ((auth&&auth.emps)||[]).forEach(function(e){var nm=String(e.name||e.user||'؟').trim();L.push({k:e.id,name:nm,role:'موظف',user:e.user,ini:ini2(nm),mgr:0})});
 return L;
}
function renderPick(){
 var last=lastUser(),L=userList();
 var h='<div class="card box upick"><span class="ulogo"><svg viewBox="0 0 24 24"><path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M12 19v2M8 21h8"/><path d="M15.5 3.5l-4.6 5.2a1.8 1.8 0 0 0 2.5 2.5l4.6-5.2a1.8 1.8 0 0 0-2.5-2.5z"/></svg></span><h1>حسابات الصيدلية</h1><p class="usub">اختار مين داخل على البرنامج</p><div class="ulist">';
 L.forEach(function(u){
  var sub=esc(u.mgr?(String(u.name||'')===String(u.role||'')?'الحساب الأساسي':'مدير الحسابات'):'موظف');
  h+='<button class="urow'+(u.user===last?' last':'')+'" data-pick="'+esc(u.k)+'"><span class="uava" style="background:'+AVC[((u.name||'').charCodeAt(0)||0)%AVC.length]+'" aria-hidden="true"></span><span class="utx"><b>'+esc(u.name)+'</b><small>'+sub+'</small></span><span class="uch">‹</span></button>'});
 h+='</div><div class="err" id="lerr"></div></div>';
 lockEl.innerHTML=h;lockEl.dataset.mode='pick';lockEl.style.display='flex';document.body.classList.add('locked');addEyes(lockEl);
}
function renderPw(){
 var u=userList().filter(function(x){return x.k===PK})[0];if(!u){PK=null;return renderPick()}
 lockEl.innerHTML='<div class="card box"><span class="ulogo"><svg viewBox="0 0 24 24"><path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M12 19v2M8 21h8"/><path d="M15.5 3.5l-4.6 5.2a1.8 1.8 0 0 0 2.5 2.5l4.6-5.2a1.8 1.8 0 0 0-2.5-2.5z"/></svg></span><h1>حسابات الصيدلية</h1><div class="pwho"><span class="utx"><b>'+esc(u.name)+'</b><small>'+esc((u.mgr&&String(u.name)===String(u.role))?'الحساب الأساسي':u.role)+'</small></span></div><label>كلمة السر</label><input id="lp" type="password" autocomplete="current-password"><label class="keep"><input type="checkbox" id="lkeep"'+(keepOn()?' checked':'')+'>حفظ تسجيل الدخول على الجهاز ده</label><div class="err" id="lerr"></div><div class="row"><button id="lgo" style="flex:1">دخول</button><button class="sec" id="lbk" style="flex:0 0 auto">رجوع</button></div>'+((u.mgr&&auth&&(+auth.pwOtherRev>+auth.pwRev))?'<div style="color:var(--mute);font-size:12.5px;margin:-4px 0 10px;line-height:1.7">كلمة السر اتغيرت على جهاز تاني. لو مش فاكراها، اضغط الزرار اللي تحت.</div>':'')+(u.mgr&&auth?'<button class="sec ulink" id="lrec">نسيت كلمة السر؟</button>':'')+'</div>';
 lockEl.dataset.mode='pw';lockEl.style.display='flex';document.body.classList.add('locked');addEyes(lockEl);
 var f=document.getElementById('lp');if(f)f.focus();
}
/* ---- put back a manager password that a synced copy replaced ---- */
function credRecordsFrom(text){
 var out=[],d;
 try{d=JSON.parse(text)}catch(e){return out}
 if(!d||typeof d!=='object')return out;
 var u=d.users;
 if(u&&u.manager&&u.manager.salt&&u.manager.hash)out.push({user:u.manager.user,salt:u.manager.salt,hash:u.manager.hash});
 if(u&&u.salt&&u.hash)out.push({user:u.user,salt:u.salt,hash:u.hash});
 return out;
}
function credRepair(){
 var found=[],touched=false;
 function take(text){
  credRecordsFrom(text).forEach(function(c){if(credAdd(c)){found.push(c);touched=true}});
  /* the people and their permissions come back too, so nobody has to be added again */
  var d=null;try{d=JSON.parse(text)}catch(e){return}
  var u=d&&d.users;
  if(!u||!Array.isArray(u.emps)||!auth)return;
  auth.emps=auth.emps||[];
  u.emps.forEach(function(e){
   if(!e||!e.user||!e.salt||!e.hash)return;
   var dup=auth.emps.some(function(x){return (e.id&&x.id===e.id)||x.user===e.user});
   if(dup)return;
   auth.emps.push({id:e.id||rnd(4),user:e.user,name:e.name||e.user,salt:e.salt,hash:e.hash,perms:e.perms||{}});
   touched=true;
  });
 }
 try{
  var all=(window.pharmacyDB&&window.pharmacyDB.loadAll)?window.pharmacyDB.loadAll():[];
  (all||[]).forEach(function(x){if(x&&x.data)take(x.data)});
 }catch(e){}
 var bk=(window.pharmacyBackup&&window.pharmacyBackup.list)?window.pharmacyBackup.list():Promise.resolve([]);
 return Promise.resolve(bk).then(function(list){
  var names=(list||[]).map(function(f){return f&&f.name}).filter(Boolean).slice(0,20);
  return names.reduce(function(p,n){return p.then(function(){return window.pharmacyBackup.read(n)}).then(function(t){if(t)take(t)})},Promise.resolve());
 }).catch(function(){}).then(function(){
  if(touched&&auth){try{localStorage.setItem(AK,JSON.stringify(auth))}catch(e){}}
  return found.length;
 });
}
/* ---- recovery through the Google account the sync is authorised with ----
   The sign-in forces the Google password (prompt=login), so a machine that is already
   signed in is not enough. The account that comes back must be the recorded one. */
function googleRecover(){
 var br=window.pharmacySync;
 if(!br||!br.reauth){notify('الاستعادة بحساب جوجل متاحة في نسخة الكمبيوتر.');return}
 dlg('استعادة بحساب جوجل',
  '<p style="line-height:1.9;margin:0 0 10px">هيفتح المتصفح وتسجّل دخول بحساب جوجل اللي المزامنة شغالة عليه، وتكتب كلمة سر جوجل نفسها. بعدها تحدد كلمة سر جديدة للبرنامج.</p>',
  [['إلغاء'],['افتح جوجل','',function(){
    dclose();
    br.reauth().then(function(r){
      if(!r||!r.ok){notify('تعذر تسجيل الدخول بجوجل');return}
      var email=String((r.account&&r.account.email)||'').toLowerCase();
      if(!email){notify('مش قادر أقرأ حساب جوجل');return}
      var want=String((auth&&auth.gemail)||'').toLowerCase();
      if(!want){var cur=String((syncAccount&&syncAccount.email)||'').toLowerCase();want=cur}
      if(want&&email!==want){notify('الحساب اللي دخلت بيه مش حساب الاستعادة.');return}
      auth=auth||{};
      auth.gemail=email;
      try{localStorage.setItem(AK,JSON.stringify(auth))}catch(e){}
      try{lg('استعادة بكلمة سر جوجل','',email)}catch(e){}
      credReset(true);
    }).catch(function(){notify('تعذر تسجيل الدخول بجوجل')});
    return false;
  }]]);
}
function credReset(viaGoogle){
 dlg('كلمة سر جديدة لمدير الحسابات',
  '<p style="line-height:1.9;margin:0 0 10px">اكتب كلمة سر جديدة. حساباتك وفواتيرك ومخزونك مش هتتلمس - الحكاية كلها في قفل البرنامج.</p>'+
  '<label>كلمة السر الجديدة</label><input id="rsP" type="password" autocomplete="new-password"><label>تأكيد كلمة السر</label><input id="rsP2" type="password" autocomplete="new-password"><div id="rsErr" style="color:var(--red);font-size:13px;min-height:20px"></div>',
  [['إلغاء'],['حفظ','',function(){
    var p=document.getElementById('rsP').value,p2=document.getElementById('rsP2').value,er=document.getElementById('rsErr');
    if(p.length<4){er.textContent='كلمة السر 4 حروف على الأقل';return false}
    if(p!==p2){er.textContent='كلمة السر غير متطابقة';return false}
    auth=auth||{};
    var salt=rnd(16),prev={user:auth.user,salt:auth.salt,hash:auth.hash};
    hashPw(p,salt).then(function(h){
      auth.salt=salt;auth.hash=h;if(!auth.user)auth.user='sherif';
      auth.rev=Date.now();auth.pwRev=Date.now();delete auth.pwOtherRev;
      credAdd(prev);
      /* never keep a record that the login check would refuse */
      return credTry(p,credList()).then(function(hit){
        if(!hit||credKey(hit)!==credKey(auth))throw new Error('selfcheck');
      });
    }).then(function(){
      ROLE='own';EMP=null;tries=0;lockN=0;lockUntil=0;lkSave();
      saveAuth();
      try{lg('كلمة سر جديدة للمدير','','')}catch(e){}
      dclose();
      unlock();
      toast('تم تغيير كلمة السر');
    }).catch(function(){er.textContent='تعذر الحفظ. جرّب تاني'});
    return false;
  }]]);
 var f=document.getElementById('rsP');if(f)f.focus();
}
function showLock(mode){
 try{syncStop()}catch(e){}
 try{if(ELEV)elevEnd(false)}catch(e){}
 if(mode==='login'){PK=null;renderPick();return}
 if(mode==='pw'){renderPw();return}
 var F={setup:['p','p2'],change:['o','p','p2']},
 T={setup:'إنشاء كلمة السر (أول مرة)',change:'تغيير كلمة السر'},
 nw=mode==='change',
 L={p:nw?'كلمة السر الجديدة':'كلمة السر',p2:'تأكيد كلمة السر',o:'كلمة السر الحالية'};
 var h='<div class="card box"><span class="ulogo"><svg viewBox="0 0 24 24"><path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M12 19v2M8 21h8"/><path d="M15.5 3.5l-4.6 5.2a1.8 1.8 0 0 0 2.5 2.5l4.6-5.2a1.8 1.8 0 0 0-2.5-2.5z"/></svg></span><h1>حسابات الصيدلية</h1><h2>'+T[mode]+'</h2>';
 F[mode].forEach(function(k){var pw=k==='p'||k==='p2'||k==='o';
  var AC={u:'username',p:mode==='login'?'current-password':'new-password',p2:'new-password',o:'current-password',c:'off'},
   NM=k==='u'?'username':(k==='p'||k==='o')?'password':'f_'+k,
   val=k==='u'?((auth&&auth.user)||lastUser()):'';
  h+='<label>'+L[k]+'</label><input id="l'+k+'" name="'+NM+'"'+(k==='c'?' class="en"':'')+' type="'+(pw?'password':'text')+'" autocomplete="'+AC[k]+'" value="'+esc(val)+'">'});
 h+='<div class="err" id="lerr"></div><div class="row"><button id="lgo" style="flex:1">حفظ</button>';
 if(mode==='change')h+='<button class="sec" id="lcan">إلغاء</button>';
 lockEl.innerHTML=h+'</div></div>';lockEl.dataset.mode=mode;lockEl.style.display='flex';document.body.classList.add('locked');addEyes(lockEl);
 var f=lockEl.querySelector('input');if(f)f.focus();
}
function submitLock(){
 var mode=lockEl.dataset.mode,v=function(k){var e=document.getElementById('l'+k);return e?e.value:''},err=function(m){document.getElementById('lerr').textContent=m};
 if(!(window.crypto&&crypto.subtle)){err('البرنامج مش قادر يستخدم التشفير هنا');return}
 if(mode==='pw'){
  var w0=lockUntil-Date.now();if(w0>0){err('محاولات غلط كتير. استنى '+waitTxt(w0));return}
  var p0=v('p');if(!p0){err('اكتب كلمة السر');return}
  var okP=function(r){ROLE=r;if(r==='own')EMP=null;tries=0;lockN=0;lockUntil=0;lkSave();setSess();unlock()},badP=function(){badTry();err('كلمة السر غلط')};
  var em0=PK==='own'?null:((auth.emps||[]).filter(function(x){return x.id===PK})[0]),tgt0=PK==='own'?auth:em0;
  if(!tgt0||!tgt0.hash){err('الحساب ده مش موجود. ارجع واختار تاني');return}
  if(PK==='own'){
   /* try every password this device has known; before saying "wrong", look in the copies on
      the computer, because an older build could have replaced this device's record */
   credTry(p0,credList()).then(function(hit){
     if(hit){credPromote(hit);okP('own');return true}
     return credRepair().then(function(n){
       if(!n)return false;
       return credTry(p0,credList()).then(function(h2){if(h2){credPromote(h2);okP('own');return true}return false});
     });
   }).then(function(done){
     if(done)return;
     badP();
     try{var lr=document.getElementById('lrep');if(lr)lr.style.display=''}catch(e){}
   }).catch(function(){err('تعذر التحقق')});
   return;
  }
  hashPw(p0,tgt0.salt).then(function(h0){if(h0===tgt0.hash){EMP=em0;okP('emp')}else badP()}).catch(function(){err('تعذر التحقق')});return}
 var p=v('p');
 if(mode==='change'&&lockUntil-Date.now()>0){err('محاولات غلط كتير. استنى '+waitTxt(lockUntil-Date.now()));return}
 if(p.length<4){err('كلمة السر 4 حروف على الأقل');return}
 if(p!==v('p2')){err('كلمة السر غير متطابقة');return}
 var pre=Promise.resolve();
 if(mode==='change')pre=hashPw(v('o'),auth.salt).then(function(h){if(h!==auth.hash)throw 'old'});
 pre.then(function(){var salt=rnd(16);return hashPw(p,salt).then(function(h){
   auth=auth||{};auth.salt=salt;auth.hash=h;auth.pwRev=Date.now();if(!auth.user)auth.user='manager';
   ROLE='own';EMP=null;tries=0;lockN=0;lockUntil=0;lkSave();saveAuth()})})
 .then(function(){unlock()})
 .catch(function(x){if(x==='old')badTry();err(x==='old'?'كلمة السر الحالية غلط':'تعذر الحفظ')});
}
lockEl.onchange=function(e){
 if(e.target&&e.target.id==='lkeep')setKeep(!!e.target.checked)};
lockEl.onclick=function(e){
 var pk=e.target.closest?e.target.closest('[data-pick]'):null;
 if(pk){PK=pk.getAttribute('data-pick');renderPw();return}
 var i=e.target.id;
 if(i==='lgo')submitLock();
 else if(i==='lrec'){tries=0;lockUntil=0;lockN=0;lkSave();googleRecover()}
 else if(i==='lbk'){PK=null;renderPick()}
 else if(i==='lcan'||i==='lok')unlock()};
lockEl.onkeydown=function(e){
 if(e.key==='Enter'){var b=document.getElementById('lgo')||document.getElementById('lok');if(b){e.preventDefault();b.click()}}
 else if(e.key==='Escape'&&lockEl.dataset.mode==='pw'){PK=null;renderPick()}};
document.getElementById('chgAuth').onclick=function(){if(ROLE==='emp')return;document.getElementById('setPanel').style.display='none';showLock('change')};
document.getElementById('mgrNameBtn').onclick=function(){if(ROLE==='emp')return;
 sp.style.display='none';
 dlg('اسم مدير الحسابات','<label>الاسم اللي يظهر في شاشة الدخول</label><input id="mnN" value="'+esc(auth.mname||'مدير الحسابات')+'"><div style="color:var(--mute);font-size:12.5px;margin-top:6px">لو سيبته «مدير الحسابات» هيظهر كده في قايمة الدخول. لو كتبت اسمك، الاسم يظهر وتحته «مدير الحسابات».</div>',
  [['إلغاء'],['حفظ','',function(){var n=document.getElementById('mnN').value.trim()||'مدير الحسابات';auth.mname=n;saveAuth();applyPerms();lg('اسم مدير الحسابات','',n);toast('تم الحفظ')}]]);
 document.getElementById('mnN').focus()};
var SDK='pharmacy-noside-v2',sideOff=true;
try{var sv=localStorage.getItem(SDK);if(sv!==null)sideOff=sv==='1'}catch(e){}
function applySide(){document.body.classList.toggle('noside',sideOff);var b=document.getElementById('sideBtn');if(b)b.classList.toggle('on',!sideOff)}
document.getElementById('sideBtn').onclick=function(){sideOff=!sideOff;try{localStorage.setItem(SDK,sideOff?'1':'0')}catch(e){}applySide()};
applySide();
document.getElementById('hq').oninput=function(e){
 hq=e.target.value;renderAccs();
 var b=document.getElementById('hb');if(b){var r=homeRows(hq,htab==='ot');b.innerHTML=r[0];document.getElementById('hf').innerHTML=r[1]}
};
document.getElementById('topbar').onclick=function(e){var n=e.target.closest('[data-nav]');if(!n)return;
 if(n.dataset.nav==='sum'||n.dataset.nav==='day'){db.sel=null;editId=null;from=to='';tab='st';htab=n.dataset.nav;if(htab==='day')hday=today();render()}
 else{if((htab!=='co'&&htab!=='ot'))htab='co';goHome()}};
var sp=document.getElementById('setPanel'),sb=document.getElementById('setBtn');
sb.onclick=function(e){e.stopPropagation();sp.style.display=sp.style.display==='block'?'none':'block'};
document.addEventListener('click',function(e){if(sp.style.display==='block'&&!sp.contains(e.target)&&e.target!==sb&&!e.target.closest('[data-appnav]'))sp.style.display='none'});
document.addEventListener('keydown',function(e){if(e.key==='Escape')sp.style.display='none'});
var alp=document.getElementById('alPanel'),alb=document.getElementById('alBtn');
alb.onclick=function(e){e.stopPropagation();sp.style.display='none';alp.style.display=alp.style.display==='block'?'none':'block'};
alp.onclick=function(e){
 var sn=e.target.closest('[data-sn]');
 if(sn){e.stopPropagation();var q=(db.snooze=db.snooze||{});q[sn.dataset.sn]={amt:parseFloat(sn.dataset.amt)||0};lg('إلغاء تنبيه',sn.dataset.nm||'','');save();renderAlerts();return}
 if(e.target.closest('[data-snclr]')){e.stopPropagation();db.snooze={};save();renderAlerts();return}
 if(e.target.closest('[data-alb]')){e.stopPropagation();alp.style.display='none';if(ROLE==='emp')return;sp.style.display='block';var bt=sp.querySelector('[data-st="b"]');if(bt)bt.click();return}
 var r=e.target.closest('[data-al]');if(!r)return;alp.style.display='none';selAcc(r.dataset.al);from=to='';tab='st';editId=null;render()};
document.addEventListener('click',function(e){if(alp.style.display==='block'&&!alp.contains(e.target)&&!alb.contains(e.target)&&!e.target.closest('[data-appnav]'))alp.style.display='none'});
document.addEventListener('keydown',function(e){if(e.key==='Escape')alp.style.display='none'});
sb.addEventListener('click',function(){alp.style.display='none'});
document.getElementById('logout').onclick=function(){sp.style.display='none';askExit(function(){clrSess();showLock('login')})};

var zoom=100,zoomAuto=true,ZK='pharmacy-zoom-v3',PZ=window.pharmacyZoom;
function autoZoom(){if(window.innerWidth<=1100)return 100;var z=Math.min(window.innerWidth/1440,window.innerHeight/820);z=Math.max(.75,Math.min(1,z));return Math.round(z*20)*5}
function showZoom(){var v=document.getElementById('zv');if(v)v.textContent=zoom+'%'}
if(PZ){PZ.get().then(function(r){if(r){zoom=Math.round(r.factor*100);zoomAuto=r.auto;showZoom()}});PZ.onChange(function(d){zoom=Math.round(d.factor*100);zoomAuto=d.auto;showZoom()})}
else{try{var zs=parseInt(localStorage.getItem(ZK),10);if(zs>=50&&zs<=250){zoom=zs;zoomAuto=false}}catch(e){}
if(zoomAuto)zoom=autoZoom()}
function applyZoom(){if(PZ){PZ.set(zoomAuto?null:zoom/100).then(function(r){if(r){zoom=Math.round(r.factor*100);showZoom()}});return}
 document.body.style.zoom=zoom/100;showZoom();try{if(zoomAuto)localStorage.removeItem(ZK);else localStorage.setItem(ZK,String(zoom))}catch(e){}}
function stepZoom(d){zoomAuto=false;zoom=Math.min(250,Math.max(50,zoom+d));applyZoom()}
function resetZoom(){zoomAuto=true;if(!PZ)zoom=autoZoom();applyZoom()}
document.getElementById('zOut').onclick=function(){stepZoom(-5)};
document.getElementById('zIn').onclick=function(){stepZoom(5)};
document.getElementById('zReset').onclick=resetZoom;
var _zT;window.addEventListener('resize',function(){if(PZ||!zoomAuto)return;clearTimeout(_zT);_zT=setTimeout(function(){var z=autoZoom();if(z!==zoom){zoom=z;applyZoom()}},120)});
window.addEventListener('keydown',function(e){
 if(!(e.ctrlKey||e.metaKey))return;
 if(e.key==='+'||e.key==='='){e.preventDefault();stepZoom(5)}
 else if(e.key==='-'||e.key==='_'){e.preventDefault();stepZoom(-5)}
 else if(e.key==='0'){e.preventDefault();resetZoom()}});
window.addEventListener('wheel',function(e){if(e.ctrlKey){e.preventDefault();stepZoom(e.deltaY<0?5:-5)}},{passive:false});

/* ===== dialogs / audit / trash / search / export / encryption ===== */
var dlgEl=document.createElement('div');dlgEl.id='dlg';document.body.appendChild(dlgEl);
function dclose(){var f=dlgEl._onClose;dlgEl._onClose=null;dlgEl.style.display='none';dlgEl.innerHTML='';dlgEl._b=null;if(f)f()}
function dlg(title,body,btns,wide){if(dlgEl._onClose)dclose();var h='<div class="dbox'+(wide?' wide':'')+'"><h2>'+title+'</h2><div class="dbody">'+body+'</div><div class="dbtn">';
 btns.forEach(function(b,i){h+='<button class="'+(b[1]||(i===btns.length-1?'pri':'sec'))+'" data-b="'+i+'">'+b[0]+'</button>'});
 dlgEl.innerHTML=h+'</div></div>';dlgEl._b=btns;dlgEl.style.display='flex';addEyes(dlgEl);var f=dlgEl.querySelector('input');if(f)f.focus()}
function notify(m){dlg('تنبيه',esc(m),[['حسنًا','']])}
function ask(m,yes,lbl,cls){dlg('تأكيد',esc(m),[['إلغاء'],[lbl||'تأكيد',cls||'',yes]])}
dlgEl.onclick=function(e){var b=e.target.closest('[data-b]'),r=e.target.closest('[data-r]'),g=e.target.closest('[data-g]');
 if(b){var bs=dlgEl._b,f=bs[+b.dataset.b][2],x=f?f():0;if(x!==false&&dlgEl._b===bs)dclose()}
 else if(r){restoreT(+r.dataset.r);showTrash()}
 else if(g){dclose();selAcc(g.dataset.g);from=to='';tab='st';editId=null;render()}
 else if(e.target===dlgEl)dclose()};
dlgEl.onkeydown=function(e){if(e.key==='Enter'&&e.target.tagName==='INPUT'&&dlgEl._b){var q=dlgEl.querySelectorAll('[data-b]');q[q.length-1].click()}};
dlgEl.addEventListener('focusin',function(e){var t=e.target;if(t.tagName==='INPUT'&&t.classList.contains('dt'))t.select()});
dlgEl.addEventListener('input',function(e){var t=e.target;if(t.classList&&t.classList.contains('dt'))wdUpd(t)});
dlgEl.addEventListener('change',function(e){var t=e.target;if(t.classList&&t.classList.contains('dt')){t.value=parseDate(t.value);wdUpd(t)}});
dlgEl.addEventListener('keydown',function(e){var tg=e.target;if((e.key==='ArrowUp'||e.key==='ArrowDown')&&tg.classList&&tg.classList.contains('dt')){var cd=parseDate(tg.value);if(okDate(cd)){e.preventDefault();tg.value=addDays(cd,e.key==='ArrowUp'?1:-1);wdUpd(tg)}}});
function fmtTx(t){return NAME[t.type]+' '+(t.no||'')+' | '+t.amount+' | '+t.date}
function tsFmt(ts){var d=new Date(ts),p=function(n){return String(n).padStart(2,'0')};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())}
function curU(){return auth?(ROLE==='emp'&&EMP?(EMP.name||EMP.user):auth.user):''}
function lg(act,ac,txt){(db.log=db.log||[]).push({ts:Date.now(),act:act,acc:ac,txt:txt,u:curU()});if(db.log.length>3000)db.log.splice(0,db.log.length-3000)}
function utoast(m){if(_localProblem&&_dirty)return;var t=document.createElement('div');t.className='np toast';t.innerHTML=esc(m)+'<button class="sec" style="padding:4px 12px">تراجع</button>';t.querySelector('button').onclick=function(){restoreT(db.trash.length-1);t.remove()};document.body.appendChild(t);setTimeout(function(){t.remove()},7000)}
function delInfo(rows,foot){return '<div class="tw" style="margin:4px 0 10px"><table><tbody>'+rows.map(function(r){return '<tr><th style="width:38%">'+r[0]+'</th><td>'+r[1]+'</td></tr>'}).join('')+'</tbody></table></div><div style="color:var(--mute);font-size:13px">'+foot+'</div>'}

/* نقل حركة لحساب تاني لو اتسجلت على مورد غلط: نفس التاريخ والمبلغ والرقم والملاحظة.
   الحركة بتاخد معرّف جديد في الحساب الصح والقديمة بتتعلم حذف، عشان المزامنة
   تنقلها للجهاز التاني من غير ما ترجع تتكرر في الحساب الغلط. */
function moveTx(id){var a=acc();if(!a)return;var t=a.tx.find(function(x){return x.id===id});if(!t||t.type==='open')return;if(!can('edit')||!can('del')){deny();return}
 var others=db.accounts.filter(function(x){return x.id!==a.id});
 if(!others.length){notify('مفيش حساب تاني تنقل له الحركة.');return}
 var opt=function(l){return l.slice().sort(function(x,y){return x.name.localeCompare(y.name,'ar')}).map(function(x){return '<option value="'+x.id+'">'+esc(x.name)+'</option>'}).join('')};
 var S=others.filter(function(x){return !isO(x)}),O=others.filter(isO);
 dlg('نقل حركة',delInfo([['من حساب','<b>'+esc(a.name)+'</b>'],['النوع','<b class="c-'+t.type+'">'+NAME[t.type]+'</b>'],['الرقم',esc(t.no||'—')],['التاريخ',D(t.date)],['المبلغ','<b>'+fmt(t.amount)+'</b>']].concat(t.note?[['ملاحظة',esc(t.note)]]:[]),'الحركة هتتنقل بنفس التاريخ والمبلغ والرقم والملاحظة، ورصيد الحسابين هيتغير على طول.')+
  '<label style="margin-top:10px">انقلها لحساب</label><select id="mvAcc"><option value="">اختار الحساب الصح...</option>'+(S.length?'<optgroup label="الموردين">'+opt(S)+'</optgroup>':'')+(O.length?'<optgroup label="حسابات أخرى">'+opt(O)+'</optgroup>':'')+'</select>'+
  '<div id="mvErr" style="color:var(--red);font-size:13px;min-height:20px;margin-top:6px"></div>',
  [['إلغاء'],['نقل الحركة','',function(){
   var sel=document.getElementById('mvAcc'),dest=db.accounts.find(function(x){return x.id===sel.value});
   if(!dest){document.getElementById('mvErr').textContent='اختار الحساب الصح الأول';sel.focus();return false}
   var go=function(){var old=JSON.parse(JSON.stringify(t)),nt=JSON.parse(JSON.stringify(t));nt.id=uid();nt.up=Date.now();
    a.tx=a.tx.filter(function(x){return x.id!==id});delMark(id);dest.tx.push(nt);
    lg('نقل حركة',a.name,fmtTx(t)+' ← '+dest.name);if(editId===id)editId=null;save();render();
    toastUndo('اتنقلت لـ '+dest.name,function(){undoMove(a.id,dest.id,old,nt.id)})};
   if(t.no&&dest.tx.some(function(x){return x.type===t.type&&x.no===t.no})){askW(['فيه '+NAME[t.type]+' بنفس الرقم ('+t.no+') موجودة أصلاً في حساب '+dest.name+'.'],go);return}
   go()}]]);
 var ms=document.getElementById('mvAcc');if(ms)ms.focus()}
function undoMove(fromId,toId,old,newId){if(!can('edit')||!can('del'))return;
 var from=db.accounts.find(function(x){return x.id===fromId}),to=db.accounts.find(function(x){return x.id===toId});
 if(!from||!to){notify('الحساب مش موجود');return}
 to.tx=to.tx.filter(function(x){return x.id!==newId});delMark(newId);
 if(!from.tx.some(function(x){return x.id===old.id}))from.tx.push(old);
 delUnmark(old.id);lg('تراجع عن نقل',to.name,fmtTx(old)+' ← '+from.name);save();render();toast('رجعت الحركة زي ما كانت')}
function delTx(id){var a=acc(),t=a.tx.find(function(x){return x.id===id});if(!t)return;if(!can('del')){deny();return}
 dlg('تأكيد حذف حركة',delInfo([['الحساب','<b>'+esc(a.name)+'</b>'],['النوع','<b class="c-'+(t.type==='open'?'inv':t.type)+'">'+NAME[t.type]+'</b>'],['الرقم',esc(t.no||'—')],['التاريخ',D(t.date)],['المبلغ','<b>'+fmt(t.amount)+'</b>']].concat(t.note?[['ملاحظة',esc(t.note)]]:[]),'الحركة دي هتتشال من الحساب والرصيد هيتغير. تقدر ترجعها من سلة المحذوفات خلال 30 يوم.'),[['إلغاء'],['حذف الحركة','dng',function(){a.tx=a.tx.filter(function(x){return x.id!==id});delMark(id);(db.trash=db.trash||[]).push({k:'tx',ts:Date.now(),aid:a.id,an:a.name,tx:t});lg('حذف حركة',a.name,fmtTx(t));if(editId===id)editId=null;save();render();utoast('تم الحذف')}]])}
function delAccount(){var a=acc();if(!a)return;if(!can('delacc')){deny();return}var t=totals(a);
 dlg('تأكيد حذف حساب',delInfo([['الحساب','<b>'+esc(a.name)+'</b>'],['النوع',isO(a)?'حساب أخرى':'مورد'],['عدد الحركات','<span class="num">'+a.tx.length+'</span>'],['الرصيد الحالي','<b class="'+(t.b>0?'bd':'ok')+'">'+fmt(t.b)+'</b>']],'هيتحذف الحساب وكل حركاته. تقدر ترجعه من سلة المحذوفات خلال 30 يوم.')+'<label style="margin-top:10px">للتأكيد اكتب كلمة: حذف</label><input id="delOk">',[['إلغاء'],['حذف الحساب','dng',function(){var c=document.getElementById('delOk');if(c.value.trim()!=='حذف'){c.focus();c.style.borderColor='var(--red)';return false}db.accounts=db.accounts.filter(function(x){return x.id!==a.id});delMark(a.id);(db.trash=db.trash||[]).push({k:'acc',ts:Date.now(),acc:a});lg('حذف حساب',a.name,a.tx.length+' حركة');db.sel=null;editId=null;save();render();utoast('تم حذف الحساب')}]])}
function restoreT(i){var x=db.trash[i];if(!x)return;if(x.k==='acc'?!can('delacc'):!can('del'))return;
 if(x.k==='acc'){
  /* الحساب موجود؟ ما بيتضافش تاني — الاسترجاع بيحصل مرة واحدة بس */
  if(!db.accounts.some(function(a){return a.id===x.acc.id})){db.accounts.push(x.acc);lg('استرجاع حساب',x.acc.name,'')}
  delUnmark(x.acc.id)}
 else{var a=db.accounts.find(function(a){return a.id===x.aid});if(!a){a={id:x.aid,name:x.an,tx:[]};db.accounts.push(a)}
  /* الحركة موجودة في الحساب؟ ما بتتضافش تاني، عشان المبلغ ما يتضاعفش */
  if(!a.tx.some(function(t){return t.id===x.tx.id})){a.tx.push(x.tx);lg('استرجاع حركة',a.name,fmtTx(x.tx))}
  delUnmark(x.tx.id)}
 db.trash.splice(i,1);save();render()}
function trashBack(x){if(!x)return false;if(x.k==='acc')return db.accounts.some(function(a){return a.id===(x.acc&&x.acc.id)});
 var a=db.accounts.find(function(a){return a.id===x.aid});return !!(a&&a.tx.some(function(t){return t.id===(x.tx&&x.tx.id)}))}
function showTrash(){var l=db.trash||[],rows=[];l.forEach(function(x,i){if(!trashBack(x))rows.push({x:x,i:i})});
 dlg('سلة المحذوفات','<div style="max-height:55vh;overflow:auto">'+(rows.length?rows.map(function(r){var x=r.x;return '<div class="acc" style="cursor:default"><div>'+(x.k==='acc'?'حساب: <b>'+esc(x.acc.name)+'</b><small>'+x.acc.tx.length+' حركة</small>':esc(x.an)+' — '+esc(fmtTx(x.tx)))+'<small>'+tsFmt(x.ts).slice(0,10)+'</small></div><button class="sec" data-r="'+r.i+'">استرجاع</button></div>'}).join(''):'<div class="empty">السلة فاضية</div>')+'</div>',[['إغلاق']],1)}
function showLog(){var L=(db.log||[]).slice().reverse(),acs={},acts={};L.forEach(function(x){if(x.acc)acs[x.acc]=1;if(x.act)acts[x.act]=1});
 var opt=function(o,all){return '<option value="">'+all+'</option>'+Object.keys(o).sort().map(function(k){return '<option>'+esc(k)+'</option>'}).join('')};
 dlg('سجل التعديلات','<div class="logf"><input id="lgq" placeholder="بحث في السجل..."><select id="lga">'+opt(acs,'كل الحسابات')+'</select><select id="lgo">'+opt(acts,'كل العمليات')+'</select><input class="en" id="lgf" placeholder="من تاريخ (YYYY-MM-DD)"><input class="en" id="lgt" placeholder="إلى تاريخ (YYYY-MM-DD)"></div><div id="lgr"></div>',[['إغلاق']],1);
 var g=function(i){return document.getElementById(i)};
 var draw=function(){var q=g('lgq').value.trim().toLowerCase(),ac=g('lga').value,op=g('lgo').value,f=parseDate(g('lgf').value),t=parseDate(g('lgt').value);if(f&&!okDate(f))f='';if(t&&!okDate(t))t='';
  var R=L.filter(function(x){if(ac&&x.acc!==ac)return false;if(op&&x.act!==op)return false;var d=ymdL(new Date(x.ts));if(f&&d<f)return false;if(t&&d>t)return false;if(q&&(x.act+' '+x.acc+' '+x.txt).toLowerCase().indexOf(q)<0)return false;return true}),sh=R.slice(0,500);
  g('lgr').innerHTML='<div style="color:var(--mute);font-size:13px;margin-bottom:6px">عرض '+sh.length+' من '+R.length+' عملية</div><div class="tw" style="max-height:52vh"><table><thead><tr><th>الوقت</th><th>العملية</th><th>الحساب</th><th>التفاصيل</th></tr></thead><tbody>'+(sh.length?sh.map(function(x){var p=String(x.txt||'').split('  ←  '),det=p.length===2?'<div class="bf">قبل: '+esc(p[0])+'</div><div class="af">بعد: '+esc(p[1])+'</div>':esc(x.txt);return '<tr><td><span class="num">'+tsFmt(x.ts)+'</span></td><td>'+esc(x.act)+(x.u?'<br><small style="color:var(--mute)">'+esc(x.u)+'</small>':'')+'</td><td>'+esc(x.acc)+'</td><td style="white-space:normal">'+det+'</td></tr>'}).join(''):'<tr><td colspan="4" class="empty">'+emp('لا توجد عمليات','غيّر الفلتر أو البحث')+'</td></tr>')+'</tbody></table></div>'};
 ['lgq','lga','lgo','lgf','lgt'].forEach(function(i){var el=g(i);el.oninput=el.onchange=draw;el.onkeydown=function(e){if(e.key==='Enter')e.stopPropagation()}});draw()}

function gRow(id,l,sub){return '<div class="acc" data-g="'+id+'"><div>'+l+'</div><small>'+sub+'</small></div>'}
function gSearch(){dlg('بحث عام','<input id="gq" placeholder="اسم مورد أو رقم فاتورة أو ملاحظة...">'+'<div id="gr" style="margin-top:10px;max-height:50vh;overflow:auto"></div>',[['إغلاق']],1);
 var i=document.getElementById('gq');i.oninput=function(){var q=i.value.trim().toLowerCase(),h='',n=0;
  if(q)db.accounts.forEach(function(a){if(n>40)return;if(a.name.toLowerCase().indexOf(q)>-1){h+=gRow(a.id,'<b>'+esc(a.name)+'</b>',isO(a)?'أخرى':'مورد');n++}
   a.tx.forEach(function(t){if(n>40||t.type==='open')return;if(((t.no||'')+' '+(t.note||'')).toLowerCase().indexOf(q)>-1){h+=gRow(a.id,esc(a.name)+' — '+NAME[t.type]+' '+esc(t.no||''),'<span class="num">'+t.date+' | '+t.amount+'</span>');n++}})});
  document.getElementById('gr').innerHTML=h||'<div class="empty">'+(q?'لا توجد نتائج':'اكتب للبحث')+'</div>'}}
function sortFn(o,x,y){var m=function(a){return a.tx.reduce(function(r,t){return Math.max(r,t.ts||0)},0)};
 if(hs==='name')return x.a.name.localeCompare(y.a.name,'ar');if(hs==='bal')return y.t.b-x.t.b;if(hs==='last')return m(y.a)-m(x.a);
 return o?y.t.b-x.t.b:(y.ar-x.ar||y.t.b-x.t.b)}
function chartHtml(bodyOnly){var l=sups().map(function(a){return{n:a.name,b:totals(a).b}}).filter(function(x){return x.b>0}).sort(function(x,y){return y.b-x.b}).slice(0,5);if(!l.length)return '';
 return (bodyOnly?'':'<div class="card np"><h2>أكبر 5 مديونيات</h2>')+l.map(function(x){return '<div class="bar"><span>'+esc(x.n)+'</span><div><i style="width:'+Math.max(3,x.b/l[0].b*100)+'%"></i></div><b>'+fmt(x.b)+'</b></div>'}).join('')+(bodyOnly?'':'</div>')}
function n2(x){return (Math.round(Number(x||0)*100)/100).toFixed(2)}
function emp(t,h){return '<div class="emp"><svg viewBox="0 0 24 24"><path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/></svg><b>'+t+'</b>'+(h?'<span>'+h+'</span>':'')+'</div>'}
function cs(c){var t=String(c);if(/^[=+\-@\t\r]/.test(t)&&!/^-?\d+(\.\d+)?$/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'}
function toCsv(r){return r.map(function(x){return x.map(cs).join(',')}).join('\r\n')}
/* ---- warnings before save ---- */
function dateWarn(date){if(!okDate(date))return '';var diff=Math.round((pd(date)-pd(today()))/864e5);return Math.abs(diff)>60?'التاريخ '+date+' '+(diff>0?'بعد':'قبل')+' النهارده بـ '+Math.abs(diff)+' يوم. اتأكد من السنة والشهر.':''}
function entryWarns(a,type,amt,date,no,exId){var W=[],cur=totals(a).b,ex=exId&&a.tx.find(function(x){return x.id===exId});if(ex)cur-=sign(ex);
 if(type==='inv'&&no&&a.tx.some(function(t){return t.type==='inv'&&t.no===no&&t.id!==exId}))W.push('رقم الفاتورة '+no+' موجود من قبل لنفس المورد.');
 if(type==='pay'||type==='ret'){var c=Math.max(cur,0);if(amt>c+0.005)W.push(c<=0.005?'مفيش مديونية حالية على الحساب، فال'+NAME[type]+' هيخلي الرصيد لصالحك.':'مبلغ ال'+NAME[type]+' ('+n2(amt)+') أكبر من المديونية الحالية ('+n2(c)+')، فالرصيد هيبقى لصالحك بفرق '+n2(amt-c)+'.')}
 var dw=dateWarn(date);if(dw)W.push(dw);return W}
function askW(W,yes){dlg('تنبيه قبل الحفظ','<ul style="margin:0;padding-inline-start:20px">'+W.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><div style="margin-top:8px">تريد الحفظ رغم كده؟</div>',[['رجوع'],['حفظ رغم ذلك','',yes]])}
/* ---- months / reports ---- */
var MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function mlabel(k){return MN[+k.slice(5)-1]+' '+k.slice(0,4)}
function lastMonths(n){var d=new Date(),r=[];for(var i=n-1;i>=0;i--){var x=new Date(d.getFullYear(),d.getMonth()-i,1);r.push(x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0'))}return r}
function monthSums(list,keys){var M={};keys.forEach(function(k){M[k]={inv:0,ret:0,pay:0}});list.forEach(function(a){posted(a).forEach(function(t){if(t.type==='open')return;var m=M[t.date.slice(0,7)];if(m)m[t.type]+=t.amount})});return M}
function monthRows(a){var first='',last='',tx=posted(a);tx.forEach(function(t){if(!first||t.date<first)first=t.date;if(!last||t.date>last)last=t.date});if(!first)return [];
 var cur=today().slice(0,7),end=last.slice(0,7)>cur?last.slice(0,7):cur,y=+first.slice(0,4),m=+first.slice(5,7),ks=[];
 for(var g=0;g<1200;g++){var k=y+'-'+String(m).padStart(2,'0');ks.push(k);if(k>=end)break;m++;if(m>12){m=1;y++}}
 return ks.map(function(k){var st=k+'-01',op=0,adj=0,inv=0,ret=0,pay=0;tx.forEach(function(t){if(t.date<st)op+=sign(t);else if(t.date.slice(0,7)===k){if(t.type==='open')adj+=t.amount;else if(t.type==='inv')inv+=t.amount;else if(t.type==='ret')ret+=t.amount;else if(t.type==='pay')pay+=t.amount}});return{k:k,op:r2(op),inv:r2(inv),ret:r2(ret),pay:r2(pay),adjustment:r2(adj),cl:r2(op+adj+inv-ret-pay)}}).reverse()}
function monthlyHtml(a){var R=monthRows(a);
 var h='<div class="tw mobileRowsWrap"><table class="mobileRows"><thead><tr><th>الشهر</th><th>رصيد أول الشهر</th><th>تعديل الرصيد</th><th>فواتير</th><th>مرتجعات</th><th>دفع</th><th>رصيد آخر الشهر</th></tr></thead><tbody>';
 if(!R.length)h+='<tr><td colspan="7" class="empty">'+emp('لا توجد حركات بعد','التقرير الشهري بيظهر بعد أول حركة')+'</td></tr>';
 var s={inv:0,ret:0,pay:0};
 R.forEach(function(r){s.inv+=r.inv;s.ret+=r.ret;s.pay+=r.pay;h+='<tr><td><b>'+mlabel(r.k)+'</b></td><td data-label="رصيد أول الشهر">'+fmt(r.op)+'</td><td data-label="تعديل الرصيد">'+fmt(r.adjustment)+'</td><td class="c-inv" data-label="فواتير">'+fmt(r.inv)+'</td><td class="c-ret" data-label="مرتجعات">'+fmt(r.ret)+'</td><td class="c-pay" data-label="دفع">'+fmt(r.pay)+'</td><td data-label="رصيد آخر الشهر"><b class="'+(r.cl>0?'bd':'ok')+'">'+fmt(r.cl)+'</b></td></tr>'});
 return h+'</tbody><tfoot><tr><th colspan="3">الإجمالي</th><th>'+fmt(s.inv)+'</th><th>'+fmt(s.ret)+'</th><th>'+fmt(s.pay)+'</th><th></th></tr></tfoot></table></div>'}
function expMonthCsv(a){var r=[['الشهر','رصيد أول الشهر','تعديل الرصيد','فواتير','مرتجعات','دفع','رصيد آخر الشهر']];monthRows(a).forEach(function(x){r.push([x.k,n2(x.op),n2(x.adjustment),n2(x.inv),n2(x.ret),n2(x.pay),n2(x.cl)])});dl('\ufeff'+toCsv(r),'text/csv','تقرير-شهري-'+a.name+'-'+today()+'.csv');lg('تصدير Excel',a.name,'تقرير شهري')}
function monthAllHtml(){var ks=lastMonths(12).reverse(),M=monthSums(db.accounts,ks);
 var h='<h2 style="margin:16px 0 8px">الحركة الشهرية (آخر 12 شهر - كل الحسابات)</h2><div class="tw mobileRowsWrap"><table class="mobileRows"><thead><tr><th>الشهر</th><th>الفواتير</th><th>المرتجعات</th><th>الدفع</th><th>الصافي</th></tr></thead><tbody>';
 ks.forEach(function(k){var m=M[k],n=Math.round((m.inv-m.ret-m.pay)*100)/100;h+='<tr><td><b>'+mlabel(k)+'</b></td><td class="c-inv" data-label="الفواتير">'+fmt(m.inv)+'</td><td class="c-ret" data-label="المرتجعات">'+fmt(m.ret)+'</td><td class="c-pay" data-label="الدفع">'+fmt(m.pay)+'</td><td data-label="الصافي"><b class="'+(n>0?'bd':'ok')+'">'+fmt(n)+'</b></td></tr>'});
 return h+'</tbody></table></div>'}
function expAll(){var r=[['الحساب','النوع','عدد الحركات','فواتير','مرتجعات','دفع','المتأخرات','الرصيد']];
 db.accounts.slice().sort(function(x,y){return x.name.localeCompare(y.name,'ar')}).forEach(function(a){var t=totals(a);r.push([a.name,isO(a)?'أخرى':'مورد',a.tx.length,n2(t.inv),n2(t.ret),n2(t.pay),isO(a)?'':n2(aging(a).arrears),n2(t.b)])});
 dl('\ufeff'+toCsv(r),'text/csv','كل-الحسابات-'+today()+'.csv');lg('تصدير Excel','كل الحسابات','ملخص')}
function expLedger(){var r=[['الحساب','النوع','التاريخ','البيان','الرقم','المبلغ','ملاحظة']];
 db.accounts.slice().sort(function(x,y){return x.name.localeCompare(y.name,'ar')}).forEach(function(a){sorted(a).forEach(function(t){r.push([a.name,isO(a)?'أخرى':'مورد',t.date,NAME[t.type],t.no||'',n2(t.amount),t.note||''])})});
 dl('\ufeff'+toCsv(r),'text/csv','كل-الحركات-'+today()+'.csv');lg('تصدير Excel','كل الحسابات','كل الحركات')}
/* ---- dashboard ---- */
function kpiVals(){var mk=today().slice(0,7),lateN=0,mi=0,mp=0,ar=0;
 sups().forEach(function(a){var overdue=aging(a).arrears;ar+=overdue;if(overdue>0)lateN++;posted(a).forEach(function(t){if(t.date.slice(0,7)===mk){if(t.type==='inv')mi+=t.amount;else if(t.type==='pay')mp+=t.amount}})});
 return {lateN:lateN,mi:mi,mp:mp,ar:ar}}
function kpiHtml(){var k=kpiVals(),lateN=k.lateN,mi=k.mi,mp=k.mp;
 return '<div class="stats quiet supSummary np"><div class="stat r">موردين لهم متأخرات<b><span class="num">'+lateN+'</span></b></div><div class="stat">فواتير هذا الشهر<b>'+fmt(mi)+'</b></div><div class="stat">مدفوع هذا الشهر<b>'+fmt(mp)+'</b></div></div>'}
function monthChart(bodyOnly){var ks=lastMonths(6),M=monthSums(sups(),ks),mx=0;ks.forEach(function(k){mx=Math.max(mx,M[k].inv,M[k].ret,M[k].pay)});if(!mx)return '';
 return (bodyOnly?'':'<div class="card np"><h2>حركة آخر 6 شهور</h2>')+'<div class="mc">'+ks.map(function(k){var m=M[k];return '<div class="col"><div class="bars">'+['inv','ret','pay'].map(function(t,i){return '<i class="i'+(i+1)+'" style="height:'+Math.max(2,m[t]/mx*100)+'%" title="'+NAME[t]+': '+n2(m[t])+'"></i>'}).join('')+'</div><small>'+MN[+k.slice(5)-1]+'</small></div>'}).join('')+'</div><div class="lg"><span><i class="i1"></i>فواتير</span><span><i class="i2"></i>مرتجعات</span><span><i class="i3"></i>مدفوع</span></div>'+(bodyOnly?'':'</div>')}
function homeChart(){var L=[['debt','أكبر 5 مديونيات'],['months','حركة آخر 6 شهور']],months=chartMode==='months';
 var content=(months?monthChart(true):chartHtml(true))||'<p class="chartEmpty">'+(months?'مفيش حركات في آخر 6 شهور':'مفيش مديونيات على الموردين')+'</p>';
 return '<section class="card homeChart np" aria-label="رسوم الموردين"><div class="seg" role="group" aria-label="الرسم المعروض">'+L.map(function(x){return '<button data-chart="'+x[0]+'" aria-pressed="'+(chartMode===x[0])+'" class="'+(chartMode===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>'+content+'</section>'}
function chipsHtml(o){var FL=o?[['','الكل'],['bal','عليه رصيد'],['cr','رصيد لصالحي']]:[['','الكل'],['late','متأخر'],['bal','عليه رصيد'],['cr','رصيد لصالحي']];
 return '<div class="fchips np" style="margin-bottom:10px">'+FL.map(function(f){return '<button data-hfl="'+f[0]+'" class="'+(hfl===f[0]?'on':'')+'">'+f[1]+'</button>'}).join('')+'</div>'}
/* ---- alerts ---- */
function bkAlert(){if(!db.accounts.length)return null;var ts=0;try{ts=parseInt(localStorage.getItem('pharmacy-lastbackup'),10)||0}catch(e){}var days=ts?Math.floor((Date.now()-ts)/864e5):null;
 if(days===null)return 'لسه ما اتعملتش نسخة احتياطية.';if(days>=3)return 'آخر نسخة احتياطية من '+days+' يوم.';return null}
function alertData(){var td=today(),lt=[],sn=[],S=db.snooze||{},hid=0;
 sups().forEach(function(a){var g=aging(a),soon=0,mn=99;
  if(g.arrears>0)lt.push({k:'L'+a.id,id:a.id,name:a.name,amt:g.arrears});
  g.weeks.forEach(function(w){if(!w.open&&w.st==='cur'&&w.rem>0){var dd=Math.round((pd(w.due)-pd(td))/864e5);if(dd<=2){soon+=w.rem;mn=Math.min(mn,dd)}}});
  if(soon>0)sn.push({k:'S'+a.id,id:a.id,name:a.name,amt:soon,days:mn})});
 /* a cancelled alert stays away until the money it was pinned at grows; old 3-day snoozes expire as before */
 Object.keys(S).forEach(function(k){if(S[k]&&S[k].until&&S[k].until<td)delete S[k]});
 var vis=function(x){var q=S[x.k];if(q&&x.amt<=q.amt+0.005){hid++;return false}return true};
 lt=lt.filter(vis);sn=sn.filter(vis);
 lt.sort(function(x,y){return y.amt-x.amt});sn.sort(function(x,y){return x.days-y.days||y.amt-x.amt});
 var sum=function(l){return l.reduce(function(r,x){return r+x.amt},0)};
 return{lt:lt,sn:sn,a1:sum(lt),a2:sum(sn),hid:hid,bk:ROLE==='emp'?null:bkAlert()}}
function alLbl(d){return d<=0?'اليوم':d===1?'غدًا':'بعد يومين'}
function alRows(l,soon){return l.map(function(x){return '<div class="alRow" data-al="'+x.id+'"><span>'+esc(x.name)+(soon?' <small>('+alLbl(x.days)+')</small>':'')+'</span><span style="display:flex;gap:8px;align-items:center"><b>'+fmt(x.amt)+'</b>'+(ROLE==='emp'?'':'<button class="sn" data-sn="'+x.k+'" data-amt="'+x.amt+'" data-nm="'+esc(x.name)+'" title="إلغاء التنبيه: مش هيرجع تاني لوحده، إلا لو المتأخرات زادت عن الرقم اللي عليه">إلغاء التنبيه</button>')+'</span></div>'}).join('')}
function renderAlerts(){var b=document.getElementById('alBtn'),bd=document.getElementById('alBadge'),pn=document.getElementById('alPanel');if(!b||!pn)return;
 var d=alertData(),n=d.lt.length+d.sn.length+(d.bk?1:0);
 bd.textContent=n;bd.style.display=n?'block':'none';b.classList.toggle('has',n>0);
 var rb=document.getElementById('railAlBadge');if(rb){rb.textContent=n;rb.classList.toggle('has',n>0)}
 pn.innerHTML='<h2>التنبيهات</h2>'+(d.lt.length?'<div class="alSec r"><div class="alT"><span>متأخرات للموردين: '+d.lt.length+' مورد</span><span>'+fmt(d.a1)+'</span></div>'+alRows(d.lt,false)+'</div>':'')
  +(d.sn.length?'<div class="alSec a"><div class="alT"><span>مستحق للموردين قريبًا</span><span>'+fmt(d.a2)+'</span></div>'+alRows(d.sn,true)+'</div>':'')
  +(d.bk?'<div class="alSec a" data-alb="1" style="cursor:pointer"><div class="alT"><span>نسخة احتياطية</span></div><div style="font-size:13px;margin-top:2px">'+esc(d.bk)+' اضغط لفتح إعدادات النسخ.</div></div>':'')
  +(!n?'<div class="alSec g"><div class="alT">لا توجد متأخرات للموردين ولا مواعيد قريبة ✓</div></div>':'')
  +(d.hid?'<div class="alFoot"><span>'+d.hid+' تنبيه ملغي</span>'+(ROLE==='emp'?'':'<button data-snclr="1">رجّعها</button>')+'</div>':'')}
/* ---- print / pdf / whatsapp / paper ---- */
var PK='pharmacy-paper-v1',paper='A4';try{paper=localStorage.getItem(PK)||'A4'}catch(e){}
/* printed report tables: the page box is the limit, so the table never gets wider than the paper and long
   text wraps inside its column instead of pushing the leftmost column (آخر فواتير / الرصيد الحالي) off the edge */
var PRFIT='html,body{width:100%!important;max-width:100%!important;overflow:visible!important}'
 +'.app,.card,#main,.tw,.pr{width:100%!important;max-width:100%!important;min-width:0!important;overflow:visible!important}'
 +'table{width:100%!important;max-width:100%!important;table-layout:auto!important;border-collapse:collapse}'
 +'td,th{white-space:normal!important;overflow-wrap:break-word!important;word-break:normal!important;vertical-align:top}'
 +'td:first-child,th:first-child{overflow-wrap:anywhere!important;min-width:90px}'
 +'thead{display:table-header-group}tr{break-inside:avoid}'
 +'td .num,th .num{white-space:nowrap}';
var PAPERS={A4:['@page{size:A4;margin:12mm}',PRFIT+'table{font-size:11.5px!important}td,th{padding:6px 6px!important;font-size:11.5px!important}'],A5:['@page{size:A5 landscape;margin:8mm}',PRFIT+'body{font-size:12px}table{font-size:11px!important}td,th{padding:4px 5px!important;font-size:11px!important}h1{font-size:17px}'],T80:['@page{size:80mm 297mm;margin:3mm}',PRFIT+'body{font-size:8px}h1{font-size:12px;overflow-wrap:anywhere}.accountPrintTitle{line-height:1.4;margin:0 0 3px}.accountPrintName{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.4;max-width:100%}table{table-layout:fixed!important;font-size:7px!important}td,th{padding:2px 1px!important;font-size:7px!important;overflow-wrap:anywhere!important;min-width:0!important}td .num,th .num{white-space:normal!important;overflow-wrap:anywhere!important}td:first-child,th:first-child{min-width:0!important}.statementTable th:nth-child(1){width:15%}.statementTable th:nth-child(2){width:15%}.statementTable th:nth-child(3){width:9%}.statementTable th:nth-child(4),.statementTable th:nth-child(5),.statementTable th:nth-child(6){width:14%}.statementTable th:nth-child(7){width:19%}.statementTable td:nth-child(n+4) .num,.statementTable tfoot .num{display:inline;white-space:nowrap!important;font-size:6.7px;letter-spacing:-.15px}']};
function applyPaper(){var P=PAPERS[paper]||PAPERS.A4,st=document.getElementById('pgStyle');if(!st){st=document.createElement('style');st.id='pgStyle';document.head.appendChild(st)}st.textContent=P[0]+'@media print{'+P[1]+'}';var e=document.getElementById('paper');if(e)e.value=paper}
function pdfName(){var a=acc();if(a)return (tab==='mo'?'تقرير-شهري-':tab==='docs'?(listKind==='inv'?'فواتير-':'مرتجعات-'):(statementKind==='pay'?'كشف-مدفوعات-':'كشف-حساب-'))+a.name+'-'+today();if(htab==='day')return 'حركة-يوم-'+hday;if(htab==='sum')return 'إجمالي-المديونية-'+today();if(htab==='pr')return 'تقرير-فترة-'+prF+'-'+prT;if(htab==='guide')return 'دليل-الاستخدام';return (htab==='ot'?'حسابات-أخرى-':'قائمة-الموردين-')+today()}
function printMenu(id,exp,wa,quiet){
 var ax=exp==='expAllBtn'?'expAllXlsx':'xlsx',ac=exp==='expAllBtn'?'expAllCsv':'csv';
 return '<div class="dd printActions'+(quiet?' quiet':'')+'" id="'+id+'"><button type="button" class="primary pdfBtn" data-act="pdf">حفظ PDF</button><button type="button" class="sec printMore" data-ddt="1" data-act="more" aria-label="المزيد" title="المزيد" aria-expanded="false" aria-controls="'+id+'Opts"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="ddm" id="'+id+'Opts"><button class="sec" data-act="print">طباعة</button>'+(exp?'<button class="sec" data-act="'+ax+'">تصدير Excel</button><button class="sec" data-act="'+ac+'">تصدير CSV</button>':'')+(wa?'<button class="sec" data-act="'+wa+'">نص واتساب</button>':'')+'</div></div>'}
function menuSet(d,open){d.classList.toggle('open',open);d.querySelector('[data-ddt]').setAttribute('aria-expanded',String(open));
 var m=d.querySelector('.ddm');if(!m)return;m.style.transform='';
 if(open){var r=m.getBoundingClientRect(),dx=0;
  if(r.right>window.innerWidth-8)dx=window.innerWidth-8-r.right;
  if(r.left+dx<8)dx=8-r.left;
  if(dx)m.style.transform='translateX('+dx+'px)'}}
var _pgTmp=false;
function prepPrint(){if(db.sel&&!pgAll&&document.querySelector('[data-pg]')){pgAll=true;_pgTmp=true;renderMain()}}
function donePrint(){if(_pgTmp){_pgTmp=false;pgAll=false;renderMain()}}
window.addEventListener('beforeprint',prepPrint);window.addEventListener('afterprint',donePrint);
function savePdf(){prepPrint();var n=pdfName().replace(/[\\\/:*?"<>|]/g,'-');
 if(window.pharmacyPDF){window.pharmacyPDF.save(n).then(function(r){donePrint();if(r&&r.ok)toast('تم حفظ ملف PDF');else if(!r||!r.canceled)notify('تعذر حفظ PDF')}).catch(function(){donePrint();notify('تعذر حفظ PDF')})}
 else{window.print()}}
function copyText(t){var ok=function(){toast('تم النسخ. الصقه في واتساب')};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok).catch(function(){fbCopy(t);ok()})}else{fbCopy(t);ok()}}
function fbCopy(t){var x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();try{document.execCommand('copy')}catch(e){}x.remove()}
function waText(a){var t=totals(a),ag=isO(a)?null:aging(a),L=['*كشف حساب - '+a.name+'*'];if(db.pname)L.push(db.pname);L.push('التاريخ: '+today(),'');
 L.push('إجمالي الفواتير: '+n2(t.inv),'المرتجعات: '+n2(t.ret),'المدفوع: '+n2(t.pay));if(ag&&ag.arrears>0)L.push('المتأخرات: '+n2(ag.arrears));
 L.push('*'+(t.b<0?'رصيد لصالحنا: ':'الرصيد المستحق: ')+n2(Math.abs(t.b))+'*');
 var last=sorted(a).filter(function(x){return x.type!=='open'}).slice(-8);if(last.length){L.push('','آخر الحركات:');last.forEach(function(x){L.push(x.date+' | '+NAME[x.type]+(x.no?' '+x.no:'')+' | '+n2(x.amount))})}
 return L.join('\n')}
function showWaText(home){
 var a=acc(),text;if(home){var other=htab==='ot',rows=visibleAccounts(hq,other),balance=0;
  var lines=[other?'*قائمة الحسابات الأخرى*':'*قائمة الموردين*','التاريخ: '+today(),''];
  rows.forEach(function(x){balance+=x.t.b;lines.push(x.a.name+': '+n2(x.t.b)+(!other&&x.ar>0?' | المتأخرات: '+n2(x.ar):''))});
  if(!rows.length)lines.push('لا توجد نتائج');else lines.push('','الإجمالي: '+n2(balance));text=lines.join('\n');
 }else if(a)text=waText(a);else return;
 var buttons=[['إغلاق'],['نسخ النص','',function(){copyText(text)}]];
 if(!home&&a.phone)buttons.push(['إرسال للمورد','sec',waSend]);
 dlg('نص واتساب','<textarea class="waPreview" readonly aria-label="نص واتساب" rows="11">'+esc(text)+'</textarea>',buttons,1);
}

function dl(c,mime,name){var b=new Blob([c],{type:mime+';charset=utf-8'}),u=URL.createObjectURL(b),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(u)},1000)}
/* Minimal OOXML workbook writer. Strings are always inline strings, never formulas. */
function xEsc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;')}
function xCol(n){var s='';while(n){var r=(n-1)%26;s=String.fromCharCode(65+r)+s;n=Math.floor((n-1)/26)}return s}
function xDate(v){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||''));if(!m)return null;var d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));if(d.getUTCFullYear()!==+m[1]||d.getUTCMonth()!==+m[2]-1||d.getUTCDate()!==+m[3])return null;return Math.round((d.getTime()-Date.UTC(1899,11,30))/86400000)}
function xCRC32(b){var c=-1;for(var i=0;i<b.length;i++){c^=b[i];for(var k=0;k<8;k++)c=(c>>>1)^((c&1)?0xEDB88320:0)}return(c^-1)>>>0}
function xZip(files){var enc=new TextEncoder(),parts=[],central=[],off=0,d=new Date(),dt=((d.getHours()<<11)|(d.getMinutes()<<5)|Math.floor(d.getSeconds()/2)),dd=(((Math.max(1980,d.getFullYear())-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate());
 function u16(v){return [v&255,(v>>>8)&255]}function u32(v){return [v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255]}
 files.forEach(function(f){var n=enc.encode(f[0]),data=enc.encode(f[1]),crc=xCRC32(data),lh=new Uint8Array([0x50,0x4b,3,4].concat(u16(20),u16(0x800),u16(0),u16(dt),u16(dd),u32(crc),u32(data.length),u32(data.length),u16(n.length),u16(0),Array.from(n)));parts.push(lh,data);var ch=new Uint8Array([0x50,0x4b,1,2].concat(u16(20),u16(20),u16(0x800),u16(0),u16(dt),u16(dd),u32(crc),u32(data.length),u32(data.length),u16(n.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(off),Array.from(n)));central.push(ch);off+=lh.length+data.length});
 var cs=central.reduce(function(a,b){return a+b.length},0),end=new Uint8Array([0x50,0x4b,5,6].concat(u16(0),u16(0),u16(files.length),u16(files.length),u32(cs),u32(off),u16(0)));parts=parts.concat(central,[end]);return new Blob(parts,{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
function xlsx(rows,filename,opts){opts=opts||{};var enc=new TextEncoder(),widths=opts.widths||[],money=opts.money||[],dates=opts.dates||[],monthDates=opts.monthDates||[],lastCol=xCol(rows[0].length),xml=[];
 xml.push('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView workbookViewId="0" rightToLeft="1"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>');
 for(var c=0;c<rows[0].length;c++)xml.push('<col min="'+(c+1)+'" max="'+(c+1)+'" width="'+(widths[c]||18)+'" customWidth="1"/>');
 xml.push('</cols><sheetData>');
 rows.forEach(function(row,ri){xml.push('<row r="'+(ri+1)+'">');row.forEach(function(v,ci){var ref=xCol(ci+1)+(ri+1),sty=ri===0?1:money.indexOf(ci)>=0?2:dates.indexOf(ci)>=0?3:0;
  if(v===null||v===undefined||v==='')return;
  if(ri>0&&dates.indexOf(ci)>=0){var serial=xDate(v);if(serial!==null){var ds=monthDates.indexOf(ci)>=0?4:3;xml.push('<c r="'+ref+'" s="'+ds+'"><v>'+serial+'</v></c>');return}}
  if(ri>0&&money.indexOf(ci)>=0&&typeof v==='number'&&isFinite(v)){xml.push('<c r="'+ref+'" s="2"><v>'+String(Math.round(v*100)/100)+'</v></c>');return}
  if(ri>0&&typeof v==='number'&&isFinite(v)){xml.push('<c r="'+ref+'"><v>'+String(v)+'</v></c>');return}
  xml.push('<c r="'+ref+'"'+(sty?' s="'+sty+'"':'')+' t="inlineStr"><is><t xml:space="preserve">'+xEsc(v)+'</t></is></c>')});xml.push('</row>')});
 xml.push('</sheetData><autoFilter ref="A1:'+lastCol+rows.length+'"/><pageMargins left="0.25" right="0.25" top="0.5" bottom="0.5" header="0.2" footer="0.2"/></worksheet>');
 var sheet=xml.join(''),styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.00"/><numFmt numFmtId="165" formatCode="yyyy-mm-dd"/><numFmt numFmtId="166" formatCode="yyyy-mm"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="166" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
 var files=[['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="'+xEsc(opts.sheet||'تقرير')+'" sheetId="1" r:id="rId1"/></sheets></workbook>'],['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],['xl/styles.xml',styles],['xl/worksheets/sheet1.xml',sheet]];
 var blob=xZip(files),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},1000)}
function xlsxMonth(a){var r=[['الشهر','رصيد أول الشهر','تعديل الرصيد','فواتير','مرتجعات','دفع','رصيد آخر الشهر']];monthRows(a).forEach(function(x){r.push([x.k+'-01',x.op,x.adjustment,x.inv,x.ret,x.pay,x.cl])});xlsx(r,'تقرير-شهري-'+a.name+'-'+today()+'.xlsx',{sheet:'تقرير شهري',dates:[0],monthDates:[0],money:[1,2,3,4,5,6],widths:[18,20,16,16,16,16,20]});lg('تصدير Excel',a.name,'تقرير شهري')}
function statementExport(a,formatted){
 var n=formatted?n2:function(x){return x};
 var type=tab==='docs'?listKind:(statementKind==='pay'?'pay':'');
 if(type){var total=0,rows=[['التاريخ','المبلغ','الرقم','ملاحظة']];sorted(a).forEach(function(t){if(!inRange(t)||!listMatch(t,type))return;var amt=Math.abs(t.amount);total=r2(total+amt);rows.push([t.date,n(amt),t.type==='open'?'رصيد سابق':t.no||'',t.note||''])});rows.push(['الإجمالي',n(total),'','']);return {rows:rows,money:[1],widths:[16,17,20,32]}}
 var v=statementRows(a),rows=[['التاريخ','النوع','الرقم','فواتير','مرتجعات','دفع','الرصيد','ملاحظة']];
 if(from)rows.push([from,'رصيد سابق','','','','',n(v.open),'']);
 v.list.forEach(function(x){var t=x.t,k=t.type==='open'?(t.amount>=0?'inv':'pay'):t.type,v=Math.abs(t.amount);rows.push([t.date,NAME[t.type],t.no||'',k==='inv'?n(v):'',k==='ret'?n(v):'',k==='pay'?n(v):'',n(x.run),t.note||''])});
 rows.push(['الإجمالي في الفترة','','',n(v.sum.inv),n(v.sum.ret),n(v.sum.pay),n(v.last),'']);return {rows:rows,money:[3,4,5,6],widths:[16,16,18,15,15,15,17,32]};
}
function expXlsx(){var a=acc();if(!a)return;if(tab==='mo'){xlsxMonth(a);return}var v=statementExport(a,false);xlsx(v.rows,'كشف-'+a.name+'-'+today()+'.xlsx',{sheet:'كشف الحساب',dates:[0],money:v.money,widths:v.widths});lg('تصدير Excel',a.name,'')}
function expAllXlsx(){var r=[['الحساب','النوع','عدد الحركات','فواتير','مرتجعات','دفع','المتأخرات','الرصيد']];db.accounts.slice().sort(function(x,y){return x.name.localeCompare(y.name,'ar')}).forEach(function(a){var t=totals(a);r.push([a.name,isO(a)?'أخرى':'مورد',a.tx.length,t.inv,t.ret,t.pay,isO(a)?'':aging(a).arrears,t.b])});xlsx(r,'كل-الحسابات-'+today()+'.xlsx',{sheet:'كل الحسابات',money:[3,4,5,6,7],widths:[28,15,14,16,16,16,17,17]});lg('تصدير Excel','كل الحسابات','ملخص')}
function expLedgerXlsx(){var r=[['الحساب','النوع','التاريخ','البيان','الرقم','المبلغ','ملاحظة']];db.accounts.slice().sort(function(x,y){return x.name.localeCompare(y.name,'ar')}).forEach(function(a){sorted(a).forEach(function(t){r.push([a.name,isO(a)?'أخرى':'مورد',t.date,NAME[t.type],t.no||'',t.amount,t.note||''])})});xlsx(r,'كل-الحركات-'+today()+'.xlsx',{sheet:'كل الحركات',dates:[2],money:[5],widths:[28,15,16,16,18,17,32]});lg('تصدير Excel','كل الحسابات','كل الحركات')}
function expCsv(){var a=acc();if(!a)return;if(tab==='mo'){expMonthCsv(a);return}var v=statementExport(a,true);dl('\ufeff'+toCsv(v.rows),'text/csv','كشف-'+a.name+'-'+today()+'.csv');lg('تصدير CSV',a.name,'')}
function kdf(pw,salt){var e=new TextEncoder();return crypto.subtle.importKey('raw',e.encode(pw),'PBKDF2',false,['deriveKey']).then(function(k){return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:200000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])})}
function b64(u){var s='';u.forEach(function(c){s+=String.fromCharCode(c)});return btoa(s)}
function ub(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
function enc(j,pw){var sa=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));return kdf(pw,sa).then(function(k){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,new TextEncoder().encode(j))}).then(function(c){return JSON.stringify({enc:1,s:b64(sa),i:b64(iv),d:b64(new Uint8Array(c))})})}
function dec(o,pw){return kdf(pw,ub(o.s)).then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:ub(o.i)},k,ub(o.d))}).then(function(b){return new TextDecoder().decode(b)})}
document.getElementById('exp').onclick=function(){dlg('حفظ نسخة','<label>كلمة سر لتشفير النسخة (اختياري - سيبها فاضية لو مش عايز تشفير)</label><input id="ep" type="password" autocomplete="new-password">',[['إلغاء'],['حفظ','',function(){var p=document.getElementById('ep').value,j=JSON.stringify(db);(p?enc(j,p):Promise.resolve(j)).then(function(x){dl(x,'application/json','pharmacy-backup-'+today()+'.json');bkMark();lg('حفظ نسخة','',p?'مشفرة':'')})}]])};
document.getElementById('imp').onclick=function(){if(ROLE==='emp')return;document.getElementById('impFile').click()};
document.getElementById('impFile').onchange=function(e){if(ROLE==='emp')return;var f=e.target.files[0];if(!f)return;var r=new FileReader();
 r.onload=function(){var o;try{o=JSON.parse(r.result)}catch(x){notify('الملف غير صالح');return}
  var fin=function(d){if(!d||!Array.isArray(d.accounts)){notify('الملف غير صالح');return}ask('سيتم استبدال البيانات الحالية بالنسخة المحفوظة. متأكد؟',function(){db=cleanDb(d);mig();lg('استرجاع نسخة','','');from=to='';save();render()},'استرجاع','dng')};
  if(o&&o.enc)dlg('نسخة مشفرة','<label>كلمة السر</label><input id="dp" type="password">',[['إلغاء'],['فتح','',function(){dec(o,document.getElementById('dp').value).then(function(t){fin(JSON.parse(t))}).catch(function(){notify('كلمة السر غلط')})}]]);else fin(o)};
 r.readAsText(f);e.target.value=''};
function brandUpd(){var n=db.pname||'حسابات الصيدلية';var bn=document.querySelector('.topbar .bname');if(bn)bn.textContent=n;var b2=document.querySelector('.railbrand .bname2');if(b2)b2.textContent=n;document.getElementById('prHead').innerHTML=(db.logo?'<img src="'+db.logo+'" alt="" style="max-height:64px;max-width:240px;display:block;margin:0 auto 4px">':'')+esc(db.pname||'');document.title=n;var lp=document.getElementById('logoPrev');if(lp){lp.style.display=db.logo?'block':'none';if(db.logo)lp.src=db.logo}}
var pn=document.getElementById('pname');pn.value=db.pname||'';pn.oninput=function(){if(ROLE==='emp')return;db.pname=pn.value.trim();save();brandUpd()};brandUpd();
document.getElementById('bLog').onclick=function(){if(ROLE==='emp')return;sp.style.display='none';showLog()};
document.getElementById('bTrash').onclick=function(){if(ROLE==='emp')return;sp.style.display='none';showTrash()};
window.addEventListener('keydown',function(e){if(document.body.classList.contains('locked'))return;var c=e.ctrlKey||e.metaKey,k=(e.key||'').toLowerCase();
 if(e.key==='Escape'&&dlgEl.style.display==='flex')dclose();
 else if(c&&k==='k'){e.preventDefault();gSearch()}
 else if(c&&k==='s'){e.preventDefault();if(document.getElementById('fAmt'))saveAll()}
 else if(e.altKey&&'123'.indexOf(e.key)>-1&&e.key){var n=document.querySelector('[data-nav="'+({1:'home',2:'day',3:'sum'})[e.key]+'"]');if(n)n.click()}});
function curTheme(){var t=document.documentElement.getAttribute('data-theme');return t==='dark'||t==='light'?t:(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
function setTheme(m){var r=document.documentElement;if(m==='auto'){r.removeAttribute('data-theme');try{localStorage.removeItem('pharmacy-theme')}catch(e){}}else{r.setAttribute('data-theme',m);try{localStorage.setItem('pharmacy-theme',m)}catch(e){}}thSync()}
function thSync(){var sv=null;try{sv=localStorage.getItem('pharmacy-theme')}catch(e){}var cur=(sv==='light'||sv==='dark')?sv:'auto';document.querySelectorAll('#themeSeg button').forEach(function(b){b.classList.toggle('on',b.dataset.th===cur)})}
document.getElementById('themeSeg').onclick=function(e){var b=e.target.closest('[data-th]');if(b)setTheme(b.dataset.th)};
/* ===== v3 wiring: paper, exports, idle lock ===== */
var IK='pharmacy-idle-v1',idleMin=10,idleT=null,idleLast=0;
try{var iv0=localStorage.getItem(IK);if(iv0!==null)idleMin=parseInt(iv0,10)||0}catch(e){}
function idleReset(){clearTimeout(idleT);if(!idleMin||!auth||document.body.classList.contains('locked'))return;
 idleT=setTimeout(function(){if(document.body.classList.contains('locked'))return;clrSess();sp.style.display='none';alp.style.display='none';dclose();showLock('login')},idleMin*60000)}
function idleBump(){var n=Date.now();if(n-idleLast<1000)return;idleLast=n;idleReset()}
['mousemove','keydown','click','touchstart','wheel'].forEach(function(ev){document.addEventListener(ev,idleBump,{passive:true,capture:true})});
document.getElementById('elevBtn').onclick=function(e){e.stopPropagation();elevAsk()};
document.getElementById('elevOff').onclick=function(e){e.stopPropagation();elevEnd(false)};
var elv=document.getElementById('elevSel');
if(elv){elv.value=String(elevMin());if(elv.value!==String(elevMin()))elv.value='5';
 elv.onchange=function(){var v=parseInt(elv.value,10);if(v>=2&&v<=30){try{localStorage.setItem('pharmacy-elev-min',String(v))}catch(e){}toast('مدة دخول المدير: '+v+' دقايق')}}}
var idl=document.getElementById('idleSel');idl.value=String(idleMin);if(idl.value!==String(idleMin))idl.value='10';
idl.onchange=function(){idleMin=parseInt(idl.value,10)||0;try{localStorage.setItem(IK,String(idleMin))}catch(e){}idleReset()};
var ppr=document.getElementById('paper');ppr.onchange=function(){paper=ppr.value;try{localStorage.setItem(PK,paper)}catch(e){}applyPaper()};applyPaper();
document.getElementById('expLedger').onclick=function(){sp.style.display='none';expLedgerXlsx()};
document.getElementById('expLedgerCsv').onclick=function(){sp.style.display='none';expLedger()};

var PALS=[['teal','تيل طبي','#0a7c6e','#12a08e'],['blue','أزرق مؤسسي','#1d5fb8','#2f7de0'],['violet','بنفسجي','#6d3fc4','#8a5ae0'],['green','أخضر طبيعي','#2f7d32','#43a047'],['slate','رمادي فحمي','#3b4a5e','#566a85'],
 ['berry','توتي','#9c1f7a','#c02a97'],['amber','كهرماني','#8a5206','#b06d0d'],['olive','زيتوني','#4f6120','#6a8029']];
function curPal(){var p='teal';try{p=localStorage.getItem('pharmacy-pal-v1')||'teal'}catch(e){}return PALS.some(function(x){return x[0]===p})?p:'teal'}
function palSync(){var c=curPal();document.querySelectorAll('#palG button').forEach(function(b){b.classList.toggle('on',b.dataset.pal===c)})}
function setPal(k){var r=document.documentElement;if(k==='teal')r.removeAttribute('data-pal');else r.setAttribute('data-pal',k);try{localStorage.setItem('pharmacy-pal-v1',k)}catch(e){}palSync()}
document.getElementById('palG').innerHTML=PALS.map(function(x){return '<button data-pal="'+x[0]+'"><i style="background:linear-gradient(135deg,'+x[2]+','+x[3]+')"></i>'+x[1]+'</button>'}).join('');
document.getElementById('palG').onclick=function(e){var b=e.target.closest('[data-pal]');if(b){e.stopPropagation();setPal(b.dataset.pal)}};
palSync();
thSync();
/* ===== v32: calculator in amount fields ===== */
var AMT='#fAmt,#qtAmt,#naAmt,.qa',calcTip=document.createElement('div');calcTip.id='calcTip';calcTip.className='np';document.documentElement.appendChild(calcTip);
function calcShow(el){if(!el||!isExpr(el.value)){calcTip.style.display='none';return}var r=calcVal(el.value),b=el.getBoundingClientRect();
 calcTip.className='np'+(isNaN(r)?' bad':'');calcTip.innerHTML=isNaN(r)?'العملية لسه مش كاملة':'= <b>'+fmt(r)+'</b>';calcTip.style.display='block';
 calcTip.style.top=(b.bottom+4)+'px';calcTip.style.left=Math.max(8,Math.min(innerWidth-calcTip.offsetWidth-8,b.left))+'px'}
document.addEventListener('input',function(e){if(e.target.matches&&e.target.matches(AMT))calcShow(e.target)},true);
document.addEventListener('focusin',function(e){if(e.target.matches&&e.target.matches(AMT))calcShow(e.target)},true);
document.addEventListener('focusout',function(e){var el=e.target;if(!(el.matches&&el.matches(AMT)))return;calcTip.style.display='none';
 if(isExpr(el.value)){var r=calcVal(el.value);if(!isNaN(r)){el.value=String(r);el.dataset.expr='1';if(el.classList.contains('qa'))qSum()}}},true);
window.addEventListener('scroll',function(){calcTip.style.display='none'},true);

/* ===== v32: edit account name / type ===== */
/* ===== v30: add account dialog / quick entry / settings tabs / exit backup ===== */
function openAddAcc(kind){if(!can('acc')){deny();return}kind=kind==='oth'?'oth':'sup';var dir=1;
 dlg('إضافة حساب جديد','<label>نوع الحساب</label><div class="seg" id="naKind"><button data-k="sup">مورد</button><button data-k="oth">حساب أخرى (تحت التصريف / مستلزمات)</button></div>'+
  '<label>الاسم</label><input id="naName" placeholder="اسم المورد أو الحساب">'+
  '<label>رصيد سابق (اختياري)</label><input class="en" id="naAmt" inputmode="decimal" placeholder="سيبه فاضي لو مفيش حساب قديم">'+
  '<div class="seg" id="naDir"><button data-d="1">عليّا له (فلوس هدفعها)</button><button data-d="-1">ليّا عنده (رصيد لصالحي)</button></div>'+
  '<div id="naTermW"><label>مدة السداد (الفواتير تتدفع بعد)</label>'+termFields('naTerm',1,'w')+'</div>'+
  '<div id="naErr" style="color:var(--red);font-size:13px;min-height:20px;margin-top:6px"></div>',
  [['إلغاء'],['إضافة','',function(){var ne=document.getElementById('naName'),n=ne.value.trim(),er=document.getElementById('naErr');
   if(!n){er.textContent='اكتب الاسم الأول';ne.focus();return false}
   if(n.length>200){er.textContent='اسم الحساب لازم يكون 200 حرف أو أقل';ne.focus();return false}
   if(db.accounts.some(function(a){return a.name.trim()===n})){er.textContent='الاسم ده موجود قبل كده';ne.focus();return false}
   var av=document.getElementById('naAmt'),v=av.value.trim()?calcVal(av.value):0;if(isNaN(v)){er.textContent='اكتب مبلغ رصيد واضح (مثلاً 12.50) أو سيبه فاضي';av.focus();return false}v=Math.abs(v)*dir;
   var tr=kind==='sup'?termRead('naTerm'):null;if(kind==='sup'&&!tr){er.textContent='اكتب مدة السداد: رقم من 1 لـ 365 يوم، أو من 1 لـ 52 أسبوع';document.getElementById('naTermN').focus();return false}
   dclose();createAcc(n,v,kind,tr);toast('تمت الإضافة، سجّل أول فاتورة من الخانة اللي تحت')}]]);
 var sync=function(){dlgEl.querySelectorAll('#naKind [data-k]').forEach(function(b){b.classList.toggle('on',b.dataset.k===kind)});dlgEl.querySelectorAll('#naDir [data-d]').forEach(function(b){b.classList.toggle('on',+b.dataset.d===dir)});document.getElementById('naTermW').style.display=kind==='sup'?'':'none'};
 dlgEl.querySelector('#naKind').onclick=function(e){var b=e.target.closest('[data-k]');if(b){kind=b.dataset.k;sync()}};
 dlgEl.querySelector('#naDir').onclick=function(e){var b=e.target.closest('[data-d]');if(b){dir=+b.dataset.d;sync()}};
 document.getElementById('naTermU').onchange=function(){termHint('naTerm')};termHint('naTerm');sync()}
function openQuickTx(type){
 if(!can('tx')){deny();return}
 if(!db.accounts.length){openAddAcc('sup');return}
 var cur=acc(),pre=cur?cur.id:'',inv=type==='inv';
 var opt=function(l){return l.slice().sort(function(x,y){return x.name.localeCompare(y.name,'ar')}).map(function(a){return '<option value="'+a.id+'"'+(a.id===pre?' selected':'')+'>'+esc(a.name)+'</option>'}).join('')};
 var S=sups(),O=oths(),td=entryDate(type,cur);
 dlg(inv?'تسجيل فاتورة جديدة':'تسجيل دفع جديد','<label>الحساب</label><select id="qtAcc"><option value="">اختار المورد...</option>'+(S.length?'<optgroup label="الموردين">'+opt(S)+'</optgroup>':'')+(O.length?'<optgroup label="حسابات أخرى">'+opt(O)+'</optgroup>':'')+'</select>'+
  '<div class="qtg"><div><label>التاريخ <small class="wd">'+dayName(td)+'</small></label><input class="en dt" id="qtDate" inputmode="numeric" maxlength="10" value="'+td+'"></div>'+
  '<div><label>المبلغ</label><input class="en" id="qtAmt" inputmode="decimal" placeholder="0.00"></div>'+
  '<div><label>'+(inv?'رقم الفاتورة':'رقم الدفع (اختياري)')+'</label><input id="qtNo"></div></div>'+
  (inv?'':'<div class="qtg" style="grid-template-columns:1fr 1fr"><div><label>طريقة الدفع</label><select id="qtPm"><option value="">كاش</option><option value="trf">تحويل</option></select></div></div>')+
  '<label>ملاحظة (اختياري)</label><input id="qtNote">'+
  '<div id="qtErr" style="color:var(--red);font-size:13px;min-height:20px;margin-top:6px"></div>',
  [['إلغاء'],['حفظ','',function(){
   var g=function(k){return document.getElementById('qt'+k)},er=function(m,f){g('Err').textContent=m;if(f)f.focus();return false};
   var a=db.accounts.find(function(x){return x.id===g('Acc').value}),amt=r2(calcVal(g('Amt').value)),date=parseDate(g('Date').value),no=g('No').value.trim(),note=g('Note').value.trim();
   if(!a)return er('اختار الحساب الأول',g('Acc'));
   if(!(amt>0))return er('اكتب مبلغ أكبر من صفر',g('Amt'));
   if(!date)return er('اكتب التاريخ',g('Date'));
   if(!okDate(date))return er('اكتب التاريخ بالشكل ده: 2026-11-23',g('Date'));if(date>today())return er(FUTURE_DATE,g('Date'));
   if(inv&&!no)return er('اكتب رقم الفاتورة',g('No'));
   var pm=!inv&&g('Pm')?g('Pm').value:'',chq='';
   var go=function(){lg('إضافة',a.name,fmtTx({type:type,no:no,amount:amt,date:date}));var nt={id:uid(),ts:Date.now(),type:type,no:no,date:date,amount:amt,note:note};if(pm)nt.pm=pm;if(chq)nt.chq=chq;a.tx.push(nt);save();render();toast('تم حفظ '+(inv?'الفاتورة':'الدفع')+' في حساب '+a.name)};
   var W=entryWarns(a,type,amt,date,no,null);if(W.length){askW(W,go);return}go()}]]);
 var aE=document.getElementById('qtAcc');if(aE)aE.onchange=function(){var a2=db.accounts.find(function(x){return x.id===aE.value}),d2=document.getElementById('qtDate');if(d2){d2.value=entryDate(type,a2);wdUpd(d2)}};
 var dE=document.getElementById('qtDate');
 dE.oninput=function(){wdUpd(dE)};dE.onblur=function(){var v=parseDate(dE.value);if(okDate(v)){dE.value=v;wdUpd(dE)}};
 ['qtDate','qtAmt'].forEach(function(k,i){document.getElementById(k).addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.ctrlKey){e.preventDefault();e.stopPropagation();document.getElementById(i?'qtNo':'qtAmt').focus()}})});
 document.getElementById(pre?'qtAmt':'qtAcc').focus()}

document.getElementById('helpBtn').onclick=function(e){e.stopPropagation();showHelp()};

document.addEventListener('click',function(e){document.querySelectorAll('.dd.open').forEach(function(d){if(!d.contains(e.target))menuSet(d,false)})});
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;document.querySelectorAll('.dd.open').forEach(function(d){menuSet(d,false);d.querySelector('[data-ddt]').focus({preventScroll:true})})});
sp.addEventListener('click',function(e){var b=e.target.closest('[data-st]');if(!b)return;sp.querySelectorAll('[data-st]').forEach(function(x){x.classList.toggle('on',x===b)});sp.querySelectorAll('.spg').forEach(function(q){q.classList.toggle('on',q.dataset.sp===b.dataset.st)})});

function bkDays(){var ts=0;try{ts=parseInt(localStorage.getItem('pharmacy-lastbackup'),10)||0}catch(e){}return ts?Math.floor((Date.now()-ts)/864e5):-1}
function needBk(){var d=bkDays();return db.accounts.length>0&&(d<0||d>=3)}
function bkNow(done){var json=JSON.stringify(db),fin=function(){bkMark();lg('حفظ نسخة','','قبل الخروج');save();flushSave();done()};
 if(window.pharmacyBackup){window.pharmacyBackup.save(json).then(function(r){if(r&&r.ok)fin();else notify('تعذر حفظ النسخة. جرّب من الإعدادات ← النسخ الاحتياطي')}).catch(function(){notify('تعذر حفظ النسخة. جرّب من الإعدادات ← النسخ الاحتياطي')})}
 else{dl(json,'application/json','pharmacy-backup-'+today()+'.json');setTimeout(fin,400)}}
function askExit(go){
 if(!window.pharmacyBackup){ask('تسجيل الخروج من البرنامج؟',go,'خروج','sec');return}
 if(!needBk()){go();return}var d=bkDays();
 dlg('نسخة احتياطية قبل الخروج',(d<0?'لسه ما اتعملتش أي نسخة احتياطية لبياناتك.':'آخر نسخة احتياطية اتعملت من <span class="num">'+d+'</span> يوم.')+'<br>تحب تحفظ نسخة دلوقتي قبل ما تخرج؟',
  [['إلغاء'],['خروج بدون حفظ','sec',go],['حفظ نسخة والخروج','',function(){bkNow(go)}]])}
var exitOk=false;
window.addEventListener('beforeunload',function(e){if(exitOk||!window.pharmacyDB||document.body.classList.contains('locked')||!needBk())return;
 e.preventDefault();e.returnValue=false;setTimeout(function(){askExit(function(){exitOk=true;flushSave();window.close()})},0)});

/* ===== v33 ===== */
function termU(a){return a&&a.tu==='d'?'d':'w'}
function termN(a){var n=parseInt(a&&a.term,10);return n>=1?n:1}
function plr(n,one,two,few,many){return n===1?one:n===2?two:(n>=3&&n<=10)?n+' '+few:n+' '+many}
function termTxt(a){var n=termN(a);return termU(a)==='d'?plr(n,'يوم','يومين','أيام','يومًا'):plr(n,'أسبوع','أسبوعين','أسابيع','أسبوعًا')}
function setTerm(a,n,u){delete a.term;delete a.tu;n=parseInt(n,10);if(!(n>=1))n=1;if(u==='d'){a.tu='d';a.term=Math.min(n,365)}else if(n>1)a.term=Math.min(n,52)}
function termFields(id,n,u){return '<div class="row" style="margin:0"><input class="en" id="'+id+'N" inputmode="numeric" maxlength="3" value="'+n+'" style="flex:1"><select id="'+id+'U" style="flex:1"><option value="d"'+(u==='d'?' selected':'')+'>يوم</option><option value="w"'+(u==='w'?' selected':'')+'>أسبوع</option></select></div><div class="ainfo" id="'+id+'H"></div>'}
function termHint(id){var u=document.getElementById(id+'U'),h=document.getElementById(id+'H');if(u&&h)h.textContent=u.value==='d'?'ميعاد دفع كل فاتورة = تاريخها + عدد الأيام ده.':'الفواتير بتتجمّع كل أسبوع (من الجمعة للخميس)، وميعاد دفعها بعد عدد الأسابيع ده.'}
function termRead(id){var n=parseInt(dig(document.getElementById(id+'N').value),10),u=document.getElementById(id+'U').value,mx=u==='d'?365:52;return(n>=1&&n<=mx)?{n:n,u:u}:null}
var APPV='6.0.1',PMN={chq:'شيك (قديم)',trf:'تحويل'};
function pmSync(){var p=document.getElementById('fPmW');if(!p)return;p.style.display=ftype==='pay'?'':'none'}
function pmTxt(q){return q.pm?' <small>('+PMN[q.pm]+(q.chq?' بتاريخ '+esc(q.chq):'')+')</small>':''}
function accInfoH(a){var p=[];if(a.phone)p.push('تليفون: <span class="num">'+esc(a.phone)+'</span>');if(a.rep)p.push('المندوب: '+esc(a.rep));if(!isO(a)&&(a.tu==='d'||a.term>1))p.push('السداد بعد '+termTxt(a));
 return (p.length||a.memo)?'<div class="ainfo">'+p.join(' · ')+(a.memo?'<div class="amemo">'+esc(a.memo)+'</div>':'')+'</div>':''}
function waNum(p){var n=dig(p).replace(/\D/g,'');if(/^0\d{10}$/.test(n))n='2'+n;return n}
function waSend(){var a=acc();if(!a||!a.phone)return;var n=waNum(a.phone);if(n.length<10){notify('رقم التليفون مش مكتمل. عدّله من «بيانات الحساب»');return}window.open('https://wa.me/'+n+'?text='+encodeURIComponent(waText(a)),'_blank');lg('إرسال واتساب',a.name,'كشف حساب')}
function toastUndo(m,fn){if(_localProblem&&_dirty)return;var t=document.createElement('div');t.className='np toast';t.innerHTML=esc(m)+'<button class="sec" style="padding:4px 12px">تراجع</button>';t.querySelector('button').onclick=function(){t.remove();fn()};document.body.appendChild(t);setTimeout(function(){t.remove()},7000)}
function undoTx(aid,old){if(!can('edit'))return;var a=db.accounts.find(function(x){return x.id===aid}),t=a&&a.tx.find(function(x){return x.id===old.id});if(!t){notify('الحركة مش موجودة');return}
 lg('تراجع عن تعديل',a.name,fmtTx(t)+'  ←  '+fmtTx(old));Object.keys(t).forEach(function(k){delete t[k]});Object.assign(t,old);editId=null;save();render();toast('رجعت الحركة زي ما كانت')}
function editAcc(){var a=acc();if(!a)return;if(!can('acc')){deny();return}var kind=isO(a)?'oth':'sup',k0=kind,old={name:a.name,kind:a.kind,phone:a.phone,rep:a.rep,memo:a.memo,term:a.term,tu:a.tu,invToday:a.invToday};
 dlg('بيانات الحساب','<label>الاسم</label><input id="eaName" value="'+esc(a.name)+'">'+
  '<label>نوع الحساب</label><div class="seg" id="eaKind"><button data-k="sup">مورد</button><button data-k="oth">حساب أخرى (تحت التصريف / مستلزمات)</button></div><div id="eaNote" style="color:var(--mute);font-size:13px;line-height:1.7"></div>'+
  '<div class="qtg" style="grid-template-columns:1fr 1fr"><div><label>رقم التليفون / واتساب</label><input class="en" id="eaPhone" inputmode="tel" value="'+esc(a.phone||'')+'" placeholder="01xxxxxxxxx"></div><div><label>اسم المندوب</label><input id="eaRep" value="'+esc(a.rep||'')+'"></div></div>'+
  '<div id="eaTermW"><label>مدة السداد (الفواتير تتدفع بعد)</label>'+termFields('eaTerm',termN(a),termU(a))+'<label class="chk" style="margin-top:10px"><input type="checkbox" id="eaInvToday"'+(a.invToday?' checked':'')+'> فواتيرها بتاريخ اليوم</label></div>'+
  '<label>ملاحظة ثابتة</label><input id="eaMemo" value="'+esc(a.memo||'')+'" placeholder="مثلاً: بيقبل تحويل بس">'+
  '<div id="eaErr" style="color:var(--red);font-size:13px;min-height:20px;margin-top:4px"></div>',
  [['إلغاء'],['حفظ','',function(){var g=function(k){return document.getElementById('ea'+k)},n=g('Name').value.trim(),er=g('Err');
   if(!n){er.textContent='اكتب الاسم';g('Name').focus();return false}
   if(n.length>200){er.textContent='اسم الحساب لازم يكون 200 حرف أو أقل';g('Name').focus();return false}
   if(db.accounts.some(function(x){return x.id!==a.id&&x.name.trim()===n})){er.textContent='فيه حساب تاني بالاسم ده';g('Name').focus();return false}
   var ph=g('Phone').value.trim(),rp=g('Rep').value.trim(),mm=g('Memo').value.trim(),tr=kind==='sup'?termRead('eaTerm'):{n:1,u:'w'};
   if(ph.length>100){er.textContent='التليفون لازم يكون 100 حرف أو أقل';g('Phone').focus();return false}
   if(rp.length>100){er.textContent='اسم المندوب لازم يكون 100 حرف أو أقل';g('Rep').focus();return false}
   if(mm.length>500){er.textContent='الملاحظة الثابتة لازم تكون 500 حرف أو أقل';g('Memo').focus();return false}
   if(!tr){er.textContent='اكتب مدة السداد: رقم من 1 لـ 365 يوم، أو من 1 لـ 52 أسبوع';g('TermN').focus();return false}
   var iv=!!(document.getElementById('eaInvToday')||{}).checked;if(kind!=='sup')iv=false;
   var ch=[];if(n!==a.name)ch.push('الاسم: '+a.name+' ← '+n);if(kind!==k0)ch.push('النوع: '+(kind==='oth'?'حساب أخرى':'مورد'));if(ph!==(a.phone||''))ch.push('التليفون: '+(ph||'—'));if(rp!==(a.rep||''))ch.push('المندوب: '+(rp||'—'));if(kind==='sup'&&(tr.n!==termN(a)||tr.u!==termU(a)))ch.push('مدة السداد: '+termTxt({term:tr.n,tu:tr.u}));if(mm!==(a.memo||''))ch.push('الملاحظة');
   if(iv!==!!a.invToday)ch.push('فواتيرها بتاريخ اليوم: '+(iv?'آه':'لأ'));
   if(!ch.length)return;lg('تعديل حساب',a.name,ch.join(' / '));
   a.name=n;if(kind==='oth')a.kind='oth';else delete a.kind;['phone','rep','memo'].forEach(function(k){var v={phone:ph,rep:rp,memo:mm}[k];if(v)a[k]=v;else delete a[k]});if(kind==='sup')setTerm(a,tr.n,tr.u);else{delete a.term;delete a.tu}if(iv)a.invToday=true;else delete a.invToday;
   if(kind!==k0){htab=kind==='oth'?'ot':'co';if(kind==='oth')otOpen=true;else coOpen=true;arrearsOpen=false}
   save();render();toastUndo('تم حفظ بيانات الحساب',function(){var b=db.accounts.find(function(x){return x.id===a.id});if(!b)return;lg('تراجع عن تعديل حساب',b.name,'');Object.keys(old).forEach(function(k){if(old[k]==null)delete b[k];else b[k]=old[k]});save();render();toast('رجعت البيانات زي ما كانت')})}]]);
 var sync=function(){dlgEl.querySelectorAll('#eaKind [data-k]').forEach(function(b){b.classList.toggle('on',b.dataset.k===kind)});document.getElementById('eaTermW').style.display=kind==='sup'?'':'none';
  document.getElementById('eaNote').textContent=kind===k0?'':(kind==='oth'?'الحساب هيتنقل لـ «حسابات أخرى»، ومش هيتحسب له متأخرات.':'الحساب هيتنقل لـ «الموردين»، والمتأخرات هتتحسب له.')};
 dlgEl.querySelector('#eaKind').onclick=function(e){var b=e.target.closest('[data-k]');if(b){kind=b.dataset.k;sync()}};sync();document.getElementById('eaTermU').onchange=function(){termHint('eaTerm')};termHint('eaTerm');document.getElementById('eaName').select()}

var tourI=0,tourL=[],tourEl=document.createElement('div');tourEl.id='tour';tourEl.className='np';document.documentElement.appendChild(tourEl);
function tourStart(){if(document.body.classList.contains('locked'))return;dclose();sp.style.display='none';alp.style.display='none';
 if(db.sel||(htab!=='co'&&htab!=='ot')){db.sel=null;editId=null;htab='co'}render();tourGo(TOUR,'pharmacy-tour-v1')}
var tourKey='pharmacy-tour-v1';function tourElFor(sel){var es=document.querySelectorAll(sel);for(var i=0;i<es.length;i++){var r=es[i].getBoundingClientRect();if(r.height>0&&r.width>0)return es[i]}return es[0]||null}
function tourGo(L,k){tourKey=k;tourL=L.filter(function(t){if(t[3])return true;var e=tourElFor(t[0]);return e&&e.getClientRects().length});tourI=0;if(tourL.length)tourShow()}
function tourEnd(){tourEl.style.display='none';tourEl.innerHTML='';try{localStorage.setItem(tourKey,'1')}catch(e){}}
function tourShow(){var t=tourL[tourI];if(!t){tourEnd();return}if(t[3]){try{t[3]()}catch(e){}}var el=tourElFor(t[0]);if(!el){tourI++;tourShow();return}
 el.scrollIntoView({block:'center'});var r=el.getBoundingClientRect(),p=6,last=tourI===tourL.length-1;var sTop=Math.max(2,r.top-p),sH=Math.min(r.height+2*p,innerHeight-sTop-2);
 tourEl.innerHTML='<div class="tspot" style="top:'+(r.top-p)+'px;left:'+(r.left-p)+'px;width:'+(r.width+2*p)+'px;height:'+(r.height+2*p)+'px"></div><div class="tbox" role="dialog"><h3>'+t[1]+'</h3><p>'+t[2]+'</p><div class="tnav"><span><span class="num">'+(tourI+1)+'</span> من <span class="num">'+tourL.length+'</span></span>'+(last?'':'<button class="sec" data-t="x">تخطي</button>')+(tourI?'<button class="sec" data-t="p">السابق</button>':'')+'<button data-t="n">'+(last?'إنهاء':'التالي')+'</button></div></div>';
 tourEl.style.display='block';var b=tourEl.querySelector('.tbox'),bh=b.offsetHeight,bw=b.offsetWidth,W=innerWidth,H=innerHeight;
 var top=r.bottom+p+10;if(top+bh>H-8)top=r.top-p-10-bh;top=Math.max(8,Math.min(H-bh-8,top));
 b.style.top=top+'px';b.style.left=Math.max(8,Math.min(W-bw-8,r.left+r.width/2-bw/2))+'px';
 var nb=tourEl.querySelector('[data-t="n"]');if(nb)nb.focus()}
tourEl.onclick=function(e){var b=e.target.closest('[data-t]');if(!b)return;var k=b.dataset.t;if(k==='n'){tourI++;tourShow()}else if(k==='p'){tourI--;tourShow()}else tourEnd()};
document.addEventListener('keydown',function(e){if(tourEl.style.display!=='block')return;e.stopPropagation();if(e.key==='Escape')tourEnd();else if(e.key==='ArrowLeft'||e.key==='Enter'){e.preventDefault();tourI++;tourShow()}else if(e.key==='ArrowRight'&&tourI>0){tourI--;tourShow()}},true);
window.addEventListener('resize',function(){if(tourEl.style.display==='block')tourShow()});
/* ===== الشرح: جولة واحدة على البرنامج كله، 14 خطوة، بتمشي مرة لوحدها وأي وقت من المساعدة ===== */
function tourHome(){dclose();sp.style.display='none';alp.style.display='none';db.sel=null;editId=null;htab='co';tab='st';render();window.scrollTo(0,0)}
function tourAcc(t){return function(){dclose();sp.style.display='none';alp.style.display='none';htab='co';db.sel=null;render();var a=sups()[0]||db.accounts[0];if(a){selAcc(a.id);tab=t||'st';render()}window.scrollTo(0,0)}}
function tourDay(){dclose();sp.style.display='none';alp.style.display='none';db.sel=null;htab='co';render();var b=document.querySelector('[data-nav="day"]');if(b)b.click();window.scrollTo(0,0)}
function tourSet(t){return function(){dclose();alp.style.display='none';sp.style.display='block';var b=sp.querySelector('[data-st="'+t+'"]');if(b)b.click();
  /* الضغط على «التالي» بيقفل الإعدادات (قفلة الضغط بره)، فبنفتحها تاني بعد ما الضغطة تخلص */
  setTimeout(function(){if(tourEl.style.display==='block')sp.style.display='block'},0)}}
var TOUR=[
 ['#topbar','التنقل والإعدادات','التنقل بين القائمة الرئيسية وحركة يوم وإجمالي المديونية من الشريط اللي تحت على الموبايل أو القائمة الجانبية على الكمبيوتر، ومن فوق البحث العام والتنبيهات والمساعدة والإعدادات والخروج.',tourHome],
 ['#hStats','إجمالي المديونية والمتأخرات','الكارت الأخضر الكبير إجمالي اللي عليك للموردين، وحسابات أخرى سطر لوحده تحته، والمتأخرات مرة واحدة بس: اللي عدّى ميعاده ولسه ما اتدفعش.',tourHome],
 ['.dstats','كروت اليوم','فواتير اليوم ومرتجعات اليوم بيجمعوا اللي بتاريخ امبارح واللي بتاريخ النهاردة مع بعض، عشان الفواتير والمرتجعات بتتسجل بتاريخ امبارح والشركة المستثناة بتاريخ النهاردة. ودفعات اليوم دفع النهاردة بس، عشان الدفع بيتسجل في نفس اليوم. ورسم الشهور ومتأخرات محتاجة متابعة وأحدث الحركات بقوا في «كل التفاصيل» تحت تفاصيل الموردين.',tourHome],
 ['#hTable','قائمة الموردين','كل مورد في سطر: اللي عليه، المتأخرات، آخر فواتير، والرصيد الحالي. تدوس على أي سطر تفتح صفحة الحساب.',tourHome],
 ['#qaBar, #fabAdd','التسجيل السريع','على الكمبيوتر أزرار «+ فاتورة» و«+ دفع» و«+ مورد جديد» فوق القائمة، وعلى الموبايل زرار + اللي تحت بيفتح نفس الاختيارات. تختار الحساب وتكتب التاريخ والمبلغ.',tourHome],
 ['#homeSearch','البحث والفلتر والترتيب','اكتب اسم الحساب تبحث، وترتب بالقائمة، وتفلتر بالشرائح (الكل، متأخر، عليه رصيد، رصيد لصالحي)، وتختار مختصر أو كل التفاصيل، وجنبهم حفظ PDF.',tourHome],
 ['#aStats','صفحة الحساب: الرصيد والمتأخرات','أول ما تفتح حساب بتشوف الرصيد الحالي والمتأخرات ومواعيد السداد، والكارت بيفتحلك التفاصيل.',tourAcc('st')],
 ['#entry','تسجيل فاتورة أو دفع أو مرتجع','اختار النوع، والتاريخ بيفتح جاهز: الفاتورة والمرتجع على امبارح (والشركة المستثناة فواتيرها على النهاردة) والدفع على النهاردة. وتقدر تكتب 24 يعني يوم 24 من الشهر ده، والمبلغ تقدر تكتب 1200+350، وبعدها حفظ.',tourAcc('st')],
 ['#qOpen','الإدخال السريع','فواتير كتير مرة واحدة: الإدخال السريع، وتقدر تلصقها من Excel.',tourAcc('st')],
 ['#aTabs','كشف الحساب والفواتير والمرتجعات','تلات تبويبات: كشف الحساب فيه كل الحركات، والفواتير والمرتجعات قايمة بفلتر، والتقرير الشهري للشهر اللي انت فيه.',tourAcc('docs')],
 ['#aTools','حفظ PDF والطباعة والتصدير','حفظ PDF بيحفظ الصفحة زي ما هي. من السهم جنبه: طباعة، Excel، CSV، أو نص واتساب.',tourAcc('st')],
 ['#dRes','حركة يوم والتقارير','حركة يوم بتوريك كل اللي اتسجل في يوم واحد. وتقرير فترة من إجمالي المديونية بيجمع المدفوعات أو الفواتير أو المرتجعات بين تاريخين.',tourDay],
 ['#setPanel','المزامنة والنسخ الاحتياطي','من الإعدادات ← المزامنة والنسخ: توصل حساب Google، وتشغّل المزامنة التلقائية، وتحفظ نسخة احتياطية أو ترجّع نسخة قديمة.',tourSet('b')],
 ['#empBtn','الموظفين والصلاحيات','تضيف موظف بكلمة سر، وتحدد له: تسجيل حركات، تعديل، حذف، إضافة موردين. اللي مش مسموح له الزرار بيختفي.',tourSet('s')],
 ['#chgAuth','الأمان وكلمة السر','من هنا تغيّر كلمة سر المدير واسمه، وتحدد القفل التلقائي بعد عدم الاستخدام، ومدة دخول المدير المؤقت للموظف.',tourSet('s')]
];
function showHelp(){dlg('المساعدة','<div class="hlist"><button class="sec" data-h="t">شرح البرنامج</button><button class="sec" data-h="k">اختصارات الكيبورد</button><button class="sec" data-h="n">إيه الجديد (الإصدار '+APPV+')</button><button class="sec" data-h="a">عن البرنامج</button></div>',[['إغلاق']]);
 dlgEl.querySelector('.hlist').onclick=function(e){var b=e.target.closest('[data-h]');if(!b)return;var h=b.dataset.h;dclose();
  if(h==='t')tourStart();else if(h==='k')showKeys();else if(h==='a')showAbout();else showNew()}}

/* عن البرنامج: صفوف قصيرة بس — الإصدار، نظام التشغيل، معلومات قانونية، ودليل الاستخدام */
function osGuess(){
 var u=navigator.userAgent||'';
 if(/Android/i.test(u))return 'Android';
 if(/iPhone|iPad|iPod/i.test(u))return 'iOS';
 if(/Windows/i.test(u))return 'Windows';
 if(/Mac OS X|Macintosh/i.test(u))return 'macOS';
 if(/Linux/i.test(u))return 'Linux';
 return '—'}
function showAbout(){
 var yr=(new Date()).getFullYear();
 var h='<div class="ablist">'+
  '<div class="abrow2"><span>الإصدار</span><b class="num" id="abVer">'+esc(APPV)+'</b></div>'+
  '<div class="abrow2"><span>نظام التشغيل</span><b class="num" id="abOs">'+esc(osGuess())+'</b></div>'+
  '<div class="abrow2"><span>معلومات قانونية</span><b class="abcr">© '+yr+' حسابات الصيدلية. كل الحقوق محفوظة.</b></div>'+
  '<button class="abrow2 ablink" id="abGuide"><span>دليل الاستخدام</span><svg class="chev2" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>'+
  '</div>';
 dlg('عن البرنامج',h,[['تمام','']]);
 /* القيم من البناء الحقيقي: نسخة الكمبيوتر من package.json ونظام التشغيل من الجهاز، ونسخة الويب من متغير البناء */
 var put=function(v,os){var e=document.getElementById('abVer');if(e&&v)e.textContent=String(v);var o=document.getElementById('abOs');if(o&&os)o.textContent=String(os)};
 try{
  if(window.pharmacyApp&&window.pharmacyApp.info){window.pharmacyApp.info().then(function(r){put(r&&r.version,r&&r.os)}).catch(function(){})}
  else if(window.PHARMACY_BUILD_VERSION){put(window.PHARMACY_BUILD_VERSION)}
 }catch(e){}
 var gb=document.getElementById('abGuide');
 if(gb)gb.onclick=function(){dclose();db.sel=null;htab='guide';render();window.scrollTo(0,0)}}
function showKeys(){var K=[['Ctrl + K','بحث عام في كل الحسابات والفواتير'],['Ctrl + S','حفظ الحركة اللي بتكتبها'],['Enter','ينقلك للخانة اللي بعدها، وفي آخر خانة بيحفظ'],['Alt + 1','القائمة الرئيسية'],['Alt + 2','حركة يوم'],['Alt + 3','إجمالي المديونية'],['Esc','يقفل أي نافذة مفتوحة'],['24','في خانة التاريخ: يوم 24 من الشهر الحالي'],['24/11','في خانة التاريخ: 24 نوفمبر من السنة الحالية'],['1200+350','في خانة المبلغ: البرنامج يحسبها لوحده']];
 dlg('اختصارات الكيبورد','<div class="tw"><table><tbody>'+K.map(function(k){return '<tr><th style="width:34%"><span class="kbd">'+k[0]+'</span></th><td>'+k[1]+'</td></tr>'}).join('')+'</tbody></table></div>',[['تمام','']])}
var VERS=[
 {v:'6.0.1',date:'19 ديسمبر 2026',summary:'تظبيطات صغيرة على الشكل وترتيب الصفحات، من غير تغيير الأدوات أو الحسابات أو المزامنة أو البيانات.',
  minor:[
  'القائمة الجانبية على الكمبيوتر بقت تتكبر وتتصغر بزرار واضح؛ وهي مصغرة الأيقونات بس اللي ظاهرة واسم الصيدلية فوق يفضل باين.',
  'في القائمة الرئيسية، رسم الشهور ومتأخرات محتاجة متابعة وأحدث الحركات بقوا في «كل التفاصيل» تحت تفاصيل الموردين، والموردين يفضلوا هم الأساس والأولى.',
  'كروت ملخص الموردين في إجمالي المديونية كاملة اتظبطت أحجامها ومسافاتها، واتعمل نفس التظبيط ومراجعة للشكل على نسخة الموبايل.']},
 {v:'6.0.0',date:'19 ديسمبر 2026',summary:'إصدار كبير لإصلاح المزامنة نهائيًا وحماية البيانات عند تبديل الأجهزة أو مسح التخزين، من غير تغيير الأدوات أو الحسابات أو البيانات.',
  major:[
  'الجهاز الجديد أو الفاضي أو اللي تخزينه اتمسح بيبدأ من البيانات الموجودة على Drive، وممنوع الفراغ أو نسخة أصغر تكتب فوق بيانات موجودة وتمسحها.',
  'المزامنة بالعمليات بقت محمية من أولها لآخرها: ترتيب سببي للعمليات، تعارضات معلنة وحلّها بيوصل للجهازين، عمليات معلقة ما تضيعش، وسجل العمليات ما يتمسحش بعد اللقطة.',
  'لو البيانات اختلفت رغم وصول كل العمليات، البرنامج بيصالحها بإعادة العمليات من أساس ثابت، وقبل أي كتابة أصغر بتتحفظ نسخة احتياطية على Drive.'],
  minor:[
  'لو ذاكرة المزامنة اتمسحت، ترقيم العمليات بيكمل من سجل الجهاز بدل إعادة أرقام قديمة، وتعارض الترقيم بيتصلح بدل ما العملية تضيع.',
  'مرآة بيانات فاضية أو تالفة أو قديمة ما تبعثش المحذوف ولا تمسح الموجود، وشكل «المستخدمين» القديم بيتقرأ عادي.',
  'تبويب تاني مفتوح ما يزامنش فوق التبويب الأول، ودورة مزامنة قديمة بعد إيقاف أو إعادة تشغيل ما تكتبش بعد ما اتوقفت.',
  'فجوة في سجل العمليات ما تتغطاش كأنها وصلت، والفرق الرقمي اللي بعد تعارض ما يتضاعفش عند الحل.',
  'علامة المزامنة الداخلية ما تلوثش بيانات البرنامج ولا النسخ الاحتياطية ولا التصدير.']},
 {v:'5.1.1',items:[
  'إعادة تنسيق كاملة على الشكل الجديد: القوائم بقت من أدوات البرنامج الحقيقية — على الموبايل شريط تحت (القائمة الرئيسية، حركة يوم، +، إجمالي المديونية، الإعدادات) وزر + بيفتح ورقة بالأفعال السريعة، وعلى الكمبيوتر قائمة جانبية فيها الشاشات والأدوات كلها وحالة المزامنة والمستخدم تحت.',
  'اتصلح فتح الإعدادات من القوائم، والحالة النشطة بقت صح في كل شاشة، والمزامنة رجعت ظاهرة على الكمبيوتر بحالتها الحقيقية.',
  'على الموبايل الحجم بقى طبيعي 100% من غير تصغير تلقائي، والجداول بقت كروت مقروءة من غير ما أعمدة تتقص، وأزرار تعديل ونقل وحذف أوضح والحذف أحمر.',
  'كل الشاشات والنوافذ اتنسقت من جديد بنفس الهوية: كروت منفصلة، إحصائيات متوازنة، زر أساسي أخضر واضح في النوافذ، وشاشة دخول بشعار الصيدلية.',
  'نفس الأدوات والفكرة والحسابات والمزامنة والبيانات زي ما هي، من غير أي تغيير في الحساب أو ترحيل بيانات.']},
 {v:'5.1.0',items:[
  'شكل جديد للبرنامج: على الموبايل شريط تنقل تحت وزر إضافة عائم وبطاقات أوضح، وعلى الكمبيوتر قائمة جانبية خضراء وشريط علوي وجداول أوسع، بنفس ألوان وشعار الصيدلية.',
  'الشكل بس اللي اتغيّر: الحسابات والمزامنة والبيانات زي ما هي بالحرف، وكل الشاشات والأزرار شغالة زي قبل كده.']},
 {v:'5.0.1',items:[
  'إصلاح: المزامنة كانت بتقف على الأجهزة اللي فيها بيانات قديمة (شكل «المستخدمين» في الملف)، وكانت بتقول «آخر محاولة فشلت». اتظبطت وبقت تقرأ الشكل القديم والجديد.']},
 {v:'5.0.0',items:[
  'المزامنة بقت بالعمليات: كل جهاز بيكتب سجله هو لوحده على Drive، فمفيش كتابة فوق بعض ولا نسخ مكررة، والتغيير بيظهر على الجهاز التاني في حدود ثانيتين.',
  'لو حصل تعارض (زيادة ونقصان على نفس المبلغ، أو قيمة مختلفة لنفس الحقل، أو حذف ضد تعديل) البرنامج مش بيختار من نفسه: بيسجّله «معلّق» وبيوريك شاشة «حل التعارض» فيها القيمة الأصلية وقيمة كل جهاز بوقتها، وتختار قيمة الجهاز ده أو التاني أو تكتب قيمة بنفسك، أو تدمج الحسابين لو اتعملوا بنفس الاسم. القرار بيوصل للجهازين فورًا وباقي البيانات بتفضل تتزامن.',
  'الزيادتين في نفس الاتجاه بيتجمعوا لوحدهم، والحذف بيتسجل كعملية حذف، والأرقام بتتزامن كفرق.',
  'سجل المزامنة: من الإعدادات تشوف آخر العمليات وقرارات التعارض (اختار إيه وإمتى).',
  'قبل أول تشغيل للنظام الجديد البرنامج بيحفظ نسخة احتياطية من ملف بياناتك على Drive، وملف البيانات القديم بيفضل موجود زي ما هو.',
  'كود البرنامج نفسه اتقسم لملفات (التنسيقات، محرك المزامنة، محرك العمليات، قلب البرنامج) وملف بناء بيرجعهم ملف واحد قبل النشر — نفس الملف بالحرف، فمفيش أي تغيير في الشكل ولا في الحسابات، بس التعديل بقى على جزء صغير بدل الملف الكبير كله.']},
 {v:'4.1.0',items:[
  'المزامنة بقت بالعمليات: كل جهاز بيكتب سجله هو لوحده على Drive، ومحدش بيكتب فوق ملف التاني — فمفيش تعارض كتابة ولا نسخ مكررة.',
  'التغيير بيظهر على الجهاز التاني في ثانيتين تقريبًا، ولو النت قطع التغييرات بتستنى في طابور وتطلع أول ما يرجع، من غير ما تتكرر.',
  'الحذف بيتسجل كعملية حذف، والأرقام (المبالغ والأرصدة) بتتزامن كفرق مش كرقم نهائي، فلو الجهازين زوّدوا في نفس الوقت الاتنين بيتجمعوا.',
  'قبل أول تشغيل للنظام الجديد البرنامج بيحفظ نسخة احتياطية من ملف بياناتك على Drive، وملف البيانات القديم بيفضل موجود زي ما هو.']},
 {v:'4.0.5',items:[
  'تاريخ الدفع الجديد بيفتح على النهارده، والفواتير والمرتجعات بيفتحوا على امبارح زي ما هما. كل نوع بتاريخه، ومش بيتأثر بآخر تاريخ سجلته.',
  'لو مسحت خانة التاريخ وحفظت، البرنامج مش بيحط تاريخ من عنده: بيوقف ويقولك «اكتب التاريخ». ولو بتعدّل حركة قديمة ومسحت تاريخها، بترجع لتاريخها الأصلي مش النهارده.',
  'استثناء لكل شركة لوحدها: في «بيانات الحساب» بقى فيه اختيار «فواتيرها بتاريخ اليوم». لو شغّلته، فواتير الشركة دي بس بتبدأ بتاريخ النهارده بدل امبارح، ومرتجعاتها ودفعها زي ما هما.']},
 {v:'4.0.4',items:[
  'زرار «نقل» جديد جنب تعديل وحذف: لو سجلت فاتورة أو دفع أو مرتجع على مورد غلط، انقلها للمورد الصح بنفس التاريخ والمبلغ والرقم من غير ما تمسحها وتكتبها من أول وجديد.',
  'التاريخ عند تسجيل حركة جديدة بقى جاهز على امبارح بدل النهارده، لأن معظم الطلبيات بتتجهز من آخر اليوم اللي قبله بالليل. تقدر تغيّره عادي لو الحركة بتاريخ تاني.']},
 {v:'4.0.2',items:[
  'المزامنة ما بقتش تقف لما تمسح مدة السداد أو التليفون أو المندوب أو الملاحظة من حساب: الحقل اللي بيتفضّى بيتحسب قرار منك، والتعديل بيتدمج بدل ما يوقف المزامنة.',
  'لو المزامنة محتاجة قرارك، البانل بيقولك اسم الحقل اللي مختلف في أنهي حساب جنب اسم النسخة المحفوظة، وتختار القيمة اللي هنا ولا اللي في النسخة التانية بضغطة — والمزامنة بتفضل شغالة.',
  'على الموبايل: طلب تسجيل دخول Google بقى بيحصل بس لما تدوس «مزامنة الآن» أو ⟳، مش لوحده مع كل محاولة، والحالة بتقول «محتاج تسجيل دخول تاني» بدل «جاهز».']},
 {v:'4.0.1',items:[
  'المزامنة على الموبايل بقت متفعّلة فعلاً: الصفحة بقى فيها إعدادات Google Drive اللي كانت ناقصة، ومفيش «المزامنة مش متاحة» تاني.',
  'لوحة المزامنة كلها عن Google Drive: العنوان والملاحظة وحالة الاتصال.',
  'سطر النسخة الاحتياطية على الموبايل بقى يقول الحقيقة: النسخة هي ملف Google Drive وبتتحدّث مع كل حفظ، وبيعرض آخر تحديث بدل «لسه مفيش نسخة».',
  'البحث الدوري في الخلفية بيقف تمامًا، وأول ما ترجع الصفحة بتبص مرة واحدة على طول.',
  'لو الإعدادات ناقصة في أي نسخة، الرسالة بتقول كده بصراحة بدل ما تدّعي إن المزامنة مش موجودة في البرنامج.']},
 {v:'4.0.0',items:[
  'المزامنة بتقف تمامًا لما البرنامج في الخلفية (مفيش أي طلب على Drive) وبتبص أول ما ترجع، والبحث الدوري بقى طلب واحد بدل طلبين.',
  'إقفال السنة بقى صف واحد لكل سنة مهما اتقفل على كذا جهاز؛ ولو المبلغين مختلفين البرنامج بيوقف ويوريك المبلغين وتختار واحد بضغطة.',
  'حذف حركة ضد تعديلها: مفيش حذف في السكوت — بيوقف ويسأل، والنسخة المعدّلة بتتحفظ في السلة، والقرار من البانل بضغطة.',
  'تعديل نفس الحركة على الجهازين: مفيش جهاز بياخد القرار بسبب ساعته، والبانل بيوريك القيمتين وتختار واحدة.',
  'استرجاع من السلة مرة واحدة بس، والاستيراد والاسترجاع بيتفحصوا كله الأول، ومفيش قيمة بتتقصّ في السكوت — لو أطول من المسموح بيقولك.']},
 {v:'3.0.5',items:[
  'المزامنة بقت أسرع: البرنامج بيبص على الملف كل ثانية، والتغيير بيتنزل على الجهاز التاني في حوالي ثانية.',
  'الحفظ بيطلع على Drive في أقل من ربع ثانية، ولو سجلت كذا حركة ورا بعض بيطلعوا مرة واحدة.',
  'مؤشر الحالة بقى هادي: بيفضل «متزامن» وبيقول «بيتم التزامن» بس لما فيه حاجة بتترفع أو بتنزل فعلاً.',
  'زرار تحديث صغير جنب المؤشر: بيزامن فورًا وبيقوم أي وقفة، وبيقول تم أو مفيش جديد أو السبب.',
  'البحث بيتوقف لما البرنامج في الخلفية، وبيزامن فورًا أول ما ترجع له.']},
 {v:'3.0.4',items:[
  'التغيير بيوصل للجهاز التاني في ثواني: البرنامج بيبص على ملف Drive كل 5 ثواني طول ما البرنامج مفتوح.',
  'بعد كل حفظ التغيير بيترفع في ثانية تقريبًا، والبرنامج بيبص على الملف تاني على طول بعده.',
  'البحث بيتوقف لما البرنامج يكون في الخلفية، وبيزامن فورًا أول ما ترجع له.',
  'مؤشر صغير في الشريط العلوي بيقول حالة المزامنة بدل رسالة «تم التزامن» اللي كانت بتمنع الشغل.',
  'نفس السلوك في نسخة الكمبيوتر والموقع، وقواعد الدمج زي ما هي.']},
 {v:'3.0.3',items:[
  'المزامنة بقت تكمل لما كلمة سر المدير تتغير على جهاز تاني، بدل ما تقف وتطلب منك تراجع النسختين.',
  'قاعدة دمج لكل حقل في الملف: عدادات الأحدث، إعدادات الطرف اللي غيّرها، وسجل الحركات بيتجمع كله.',
  'لو الجهازين سجلوا حركات في نفس الوقت، البرنامج بيدمج الحركتين مع بعض بدل ما يوقف المزامنة.',
  'إصلاح: تعديلات الموبايل وتعديلات الكمبيوتر بقوا يوصلوا لملف واحد على Drive.',
  'نفس السلوك في نسخة الكمبيوتر والموقع، من غير أي خطوة إضافية منك.']},
 {v:'3.0.2',items:[
  'لو Drive رفض البحث أو رجّع نتيجة ملتبسة، المزامنة بتقف من غير ما تعمل ملف حسابات تاني.',
  'على ويندوز، لو ملف الحسابات الأساسي تالف، البرنامج بيفتح نسخة سليمة منه لو موجودة.',
  'قفل نافذة أول مزامنة بيأجل الاختيار لحد ما تضغط «مزامنة الآن».',
  'كشف الحساب والمتأخرات أوضح على الموبايل، من غير سحب يمين وشمال.',
  'الفترة المقلوبة بتترفض، وأسماء الحسابات الطويلة بتترفض قبل الحفظ بدل قصّها.']},
 {v:'3.0.1',items:[
  'المزامنة بتحفظ نسخة آمنة قبل الرفع وبتوقف الكتابة لو النسختين مختلفتين ومش ممكن دمجهم.',
  'حماية الحفظ من كتابة تبويب تاني، وتنبيه واضح لو التخزين فشل.',
  'الأرقام بتتقرب لأقرب قرش، والمدخلات الملتبسة بتترفض بدل ما تغيّر الرقم.',
  'إصلاح إشارة الرصيد السابق في Excel وعرض أعمدة الطباعة على ورق 80 مم.',
  'الموقع يفتح بدون نت بعد أول زيارة، والتواريخ المستقبلية مرفوضة وكشوف الفترات متطابقة.']},
 {v:'3.0.0',items:[
  '«شرح البرنامج» جولة واحدة على البرنامج كله: 14 خطوة بالترتيب، بتشتغل لوحدها أول مرة وتعيدها وقت ما تحب.',
  '«عن البرنامج»: الإصدار ونظام التشغيل، ومنه تفتح دليل الاستخدام.',
  'قائمة المساعدة بقت أربع اختيارات قصيرة بدل قايمة طويلة.',
  'دخول بكلمة السر بس من غير اسم مستخدم، وكلمة سر المدير بتفضل على الجهاز مش في الملف المتزامن.',
  'إصلاح: البرنامج على الموبايل بقى يستجيب للمس، والنسخة الاحتياطية على الموبايل بقت على Drive.']}
];
function showNew(){
 var h='<div style="color:var(--mute);font-size:13px">الإصدار الحالي: <b class="num">'+esc(APPV)+'</b></div>';
 VERS.forEach(function(x){
  h+='<h3 class="vh">الإصدار <span class="num">'+x.v+'</span>'+(x.date?' — '+esc(x.date):'')+(x.v===APPV?' <span class="vcur">الحالي</span>':'')+'</h3>';
  if(x.summary)h+='<p class="vsum">'+esc(x.summary)+'</p>';
  if(x.major&&x.major.length)h+='<h4 class="vsec">التغييرات والإصلاحات الكبيرة</h4><ul class="newl">'+x.major.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ul>';
  if(x.minor&&x.minor.length)h+='<h4 class="vsec">إصلاحات صغيرة</h4><ul class="newl">'+x.minor.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ul>';
  if(x.items&&x.items.length)h+='<ul class="newl">'+x.items.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ul>';
 });
 dlg('قائمة إيه الجديد',h,[['تمام','']]);}
function newCheck(){try{var k='pharmacy-seen-ver';if(localStorage.getItem(k)===APPV)return;localStorage.setItem(k,APPV);if(!localStorage.getItem('pharmacy-tour-v1'))return;if(dlgEl.style.display!=='flex')showNew()}catch(e){}}

function guideHtml(){var G=[
 ['البداية','من القائمة الرئيسية اضغط «+ مورد جديد»، واكتب اسم المورد. لو عليك له فلوس من قبل، اكتبها كرصيد سابق واختار «عليّا له». حسابات تحت التصريف والمستلزمات ضيفها كـ «حساب أخرى».'],
 ['تسجيل فاتورة أو دفع','أسرع طريقة: على الكمبيوتر زرار «+ فاتورة» أو «+ دفع» من القائمة الرئيسية، وعلى الموبايل زرار + اللي تحت. تختار المورد وتكتب التاريخ والمبلغ والرقم، أو افتح حساب المورد وسجّل من الخانة اللي فوق. التاريخ بيفتح جاهز: الفاتورة والمرتجع على امبارح (والشركة اللي مفعّل لها «فواتيرها بتاريخ اليوم» من بيانات الحساب فواتيرها على النهاردة) والدفع على النهاردة. في خانة التاريخ تقدر تكتب 24 بس ليوم 24 من الشهر ده، وفي خانة المبلغ تقدر تكتب عملية زي 1200+350.'],
 ['كروت الرئيسية','كارت إجمالي المديونية الأخضر بيجمع اللي عليك للموردين، وحسابات أخرى سطر لوحده تحته، والمتأخرات مرة واحدة بس. وكروت اليوم تحتها: فواتير اليوم ومرتجعات اليوم بيجمعوا اللي بتاريخ امبارح واللي بتاريخ النهاردة، ودفعات اليوم دفع النهاردة بس. وتفاصيل الموردين هي الأساس والأولى في الرئيسية؛ ورسم فواتير ومرتجعات ودفع آخر 6 شهور ومتأخرات محتاجة متابعة وأحدث الحركات بيظهروا في «كل التفاصيل» تحت الموردين، وتدوس على أي سطر فيهم يفتح الحساب.'],
 ['الإدخال السريع','جوه حساب المورد اضغط «إدخال سريع» عشان تسجل فواتير كتير مرة واحدة، أو تلصقها من Excel.'],
 ['المتأخرات ومدة السداد','مدة السداد بتتحدد لكل مورد من «بيانات الحساب» ← مدة السداد، بالأيام أو بالأسابيع. بالأيام: ميعاد دفع كل فاتورة هو تاريخها + عدد الأيام. بالأسابيع: فواتير كل أسبوع (من الجمعة للخميس) ميعاد دفعها بعد عدد الأسابيع. اللي عدّى ميعاده ولسه ما اتدفعش بيظهر في المتأخرات باللون الأحمر.'],
 ['الرصيد الحالي'+hintH(TIP_B),'لو الرصيد بالسالب، يبقى ليك فلوس عند الحساب بدل ما يكون عليك.'],
 ['المتأخرات'+hintH(TIP_AR),'من كارت «المتأخرات» في صفحة المورد تقدر تفتح تفاصيل مواعيد السداد.'],
 ['إجمالي المديونية','من الشريط اللي تحت على الموبايل أو القائمة الجانبية على الكمبيوتر (أو Alt + 3) تفتح الإجمالي الكلي للموردين والحسابات الأخرى، ومنها «تقرير فترة» للمدفوعات أو الفواتير أو المرتجعات بين تاريخين.'],
 ['التنبيهات','الجرس فوق بيوريك الموردين المتأخرين، واللي ميعاد دفعهم قرّب.'],
 ['الدفع','الدفع بيتسجل كاش أو تحويل. من الخانة اللي فوق اختار النوع «دفع» وبعدها طريقة الدفع.'],
 ['الطباعة والواتساب','اضغط «حفظ PDF» في القائمة أو الحساب لحفظ الصفحة مباشرةً. من السهم جنبه اختار «طباعة» على طابعة، أو استخدم خيارات التصدير الموجودة. جوه حساب المورد تقدر تنسخ الكشف أو تبعته واتساب لو رقم التليفون متسجل.'],
 ['النسخ الاحتياطي','من الإعدادات ← المزامنة والنسخ تقدر تحفظ نسخة احتياطية بإيدك، أو ترجّع نسخة قديمة، وتشوف حالة المزامنة وسجلها.'],
 ['الموظفين والصلاحيات','من الإعدادات ← الأمان ← الموظفين والصلاحيات تضيف أكتر من موظف، لكل واحد اسم وكلمة سر. الموظف الأساسي بيشوف بس من غير أي تعديل، وتقدر تدّي كل واحد صلاحيات معينة (تسجيل حركات، تعديل، حذف، إضافة موردين، حذف حسابات). اسم الموظف بيظهر فوق في الشاشة.'],
 ['البيانات وصلاحية Google','البيانات بتتخزن على الجهاز، وبتتزامن على Google Drive بتاعك في مجلد «حسابات الصيدلية» بسجل عمليات لكل جهاز وملف بيانات مرآة ونسخ احتياطية — مفيش سيرفر تاني للبرنامج. وعلى نسخة الكمبيوتر فيه نسخ احتياطية على الجهاز نفسه في مجلد PharmacyBackups جوه Documents. كلمة سر المدير بتفضل على الجهاز اللي غيرتها عليه ومش بتترفع على Drive. البرنامج بيستخدم صلاحية واحدة بس: drive.file — بيشوف ويعدّل الملفات اللي هو نفسه عملها بس، ومابيشوفش أي ملف تاني في Drive، ومابيقراش البريد ولا جهات الاتصال ولا التقويم، ومابيبعتش بياناتك لأي حد، ومفيش إعلانات ولا تتبع.'],
 ['إقفال السنة','في أول السنة، من الإعدادات ← البيانات ← إقفال سنة. البرنامج بيرحّل رصيد كل حساب، وبينقل حركات السنة القديمة للأرشيف، وتقدر تشوفها في أي وقت من «أرشيف السنين».']];
 return '<div class="page guide"><div class="card"><div class="np" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px"><h1 style="margin:0">دليل استخدام البرنامج</h1><div style="display:flex;gap:8px"><button class="sec" data-home="1">رجوع</button>'+printMenu('pagePrint')+'</div></div><h1 class="pr">دليل استخدام برنامج حسابات الصيدلية</h1>'+G.map(function(g,i){return '<section><h2><span class="num">'+(i+1)+'</span>. '+g[0]+'</h2><p>'+g[1]+'</p></section>'}).join('')+'</div>'}

var prF='',prT='',prK='pay';
function prCard(){var td=today();if(!prF)prF=td.slice(0,8)+'01';if(!prT)prT=td;
 var NM={pay:'المدفوعات',inv:'الفواتير',ret:'المرتجعات'},rows=[],S=0,N=0,PM={'':0,chq:0,trf:0};
 db.accounts.forEach(function(a){var x=0,n=0;posted(a).forEach(function(t){if(t.type===prK&&t.date>=prF&&t.date<=prT){x+=t.amount;n++;if(prK==='pay')PM[t.pm||'']+=t.amount}});if(n){rows.push({a:a,s:r2(x),n:n});S+=x;N+=n}});
 rows.sort(function(x,y){return y.s-x.s});
 var h='<div class="page"><div class="card"><div class="pr"><div>'+(db.pname?esc(db.pname)+' - ':'')+'تقرير '+NM[prK]+' من '+prF+' إلى '+prT+' - تاريخ الطباعة: '+td+'</div><br></div>'+
  '<div class="np" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px"><h1 style="margin:0">تقرير '+NM[prK]+' خلال فترة</h1><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="sec" data-go="sum">رجوع لإجمالي المديونية</button>'+printMenu('pagePrint')+'</div></div>'+
  '<div class="np prTools" style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:12px"><div class="seg">'+['pay','inv','ret'].map(function(k){return '<button data-prk="'+k+'" class="'+(prK===k?'on':'')+'">'+NM[k]+'</button>'}).join('')+'</div><div class="f"><label>من تاريخ<small class="wd">'+dayName(prF)+'</small></label><input class="en dt" id="prFrom" maxlength="10" value="'+prF+'"></div><div class="f"><label>إلى تاريخ<small class="wd">'+dayName(prT)+'</small></label><input class="en dt" id="prTo" maxlength="10" value="'+prT+'"></div></div>'+
  '<div class="stats np"><div class="stat main">إجمالي '+NM[prK]+'<b>'+fmt(S)+'</b><small><span class="num">'+N+'</span> حركة</small></div><div class="stat">عدد الحسابات<b><span class="num">'+rows.length+'</span></b></div>'+(prK==='pay'?'<div class="stat">طريقة الدفع<b style="font-size:15px">كاش '+fmt(PM[''])+'</b><small>تحويل '+fmt(PM.trf)+(PM.chq?' · شيكات (قديمة) '+fmt(PM.chq):'')+'</small></div>':'')+'</div>'+
  '<div class="tw mobileRowsWrap"><table class="mobileRows"><thead><tr><th>م</th><th>الحساب</th><th>النوع</th><th>عدد الحركات</th><th>الإجمالي</th></tr></thead><tbody>';
 if(!rows.length)h+='<tr><td colspan="5" class="empty">'+emp('مفيش حركات في الفترة دي','جرّب تغيّر التاريخ')+'</td></tr>';
 rows.forEach(function(x,i){h+='<tr data-id="'+x.a.id+'" style="cursor:pointer" title="اضغط لفتح الحساب"><td><b>'+esc(x.a.name)+'</b></td><td data-label="النوع">'+(isO(x.a)?'حساب أخرى':'مورد')+'</td><td data-label="عدد الحركات"><span class="num">'+x.n+'</span></td><td data-label="الإجمالي"><b>'+fmt(x.s)+'</b></td></tr>'});
 return h+'</tbody><tfoot><tr><th colspan="3">الإجمالي</th><th><span class="num">'+N+'</span></th><th style="font-size:16px">'+fmt(S)+'</th></tr></tfoot></table></div></div></div>'}
document.addEventListener('change',function(e){var i=e.target.id;if(i!=='prFrom'&&i!=='prTo')return;var f=i==='prFrom',v=parseDate(e.target.value),msg='';if(!okDate(v))msg='اكتب التاريخ بالشكل ده: 2026-11-23';else if(v>today())msg=FUTURE_DATE;else if(f?v>prT:prF>v)msg='تاريخ البداية لازم يكون قبل تاريخ النهاية أو في نفس اليوم.';if(msg){e.target.value=f?prF:prT;wdUpd(e.target);notify(msg);return}if(f)prF=v;else prT=v;renderMain()});

/* employees */
function empSync(){var st=document.getElementById('empStat'),n=auth&&auth.emps?auth.emps.length:0;if(st)st.textContent=n?'عدد الموظفين: '+n:'مفيش موظفين. الموظف بيشوف بس من غير أي تعديل لحد ما تديله صلاحيات.'}
function empList(){if(!Array.isArray(auth.emps))auth.emps=[];var L=auth.emps;
 dlg('الموظفين والصلاحيات','<p style="margin:0 0 8px;color:var(--mute);line-height:1.8">الموظف الجديد بيشوف بس من غير أي تعديل. تقدر تدّي كل موظف الصلاحيات اللي محتاجها.</p>'+
  (L.length?'<div class="tw"><table><thead><tr><th>الموظف</th><th>الصلاحيات</th><th></th></tr></thead><tbody>'+L.map(function(e){return '<tr><td><b>'+esc(e.name||e.user)+'</b></td><td style="white-space:normal">'+esc(permTxt(e))+'</td><td><button class="sec" data-ee="'+e.id+'">تعديل</button> <button class="del" data-ed="'+e.id+'">حذف</button></td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">لسه مفيش موظفين</div>'),
  [['إغلاق'],['+ إضافة موظف','',function(){empEdit();return false}]],1);
 dlgEl.querySelector('.dbody').onclick=function(e){var b=e.target.closest('[data-ee]'),d=e.target.closest('[data-ed]');if(b)empEdit(b.dataset.ee);else if(d)empDel(d.dataset.ed)}}
function empDel(id){var e=auth.emps.find(function(x){return x.id===id});if(!e)return;
 ask('حذف الموظف «'+(e.name||e.user)+'»؟ مش هيقدر يدخل البرنامج تاني.',function(){auth.emps=auth.emps.filter(function(x){return x.id!==id});delMark(id);saveAuth();lg('حذف موظف','',e.name||e.user);save();empSync();empList();toast('اتحذف الموظف')},'حذف','dng')}
function empEdit(id){if(!Array.isArray(auth.emps))auth.emps=[];var ex=id?auth.emps.find(function(x){return x.id===id}):null,P=(ex&&ex.perms)||{};
 var chk=PERMS.map(function(x){return '<label class="chk"><input type="checkbox" id="emc_'+x[0]+'"'+(P[x[0]]?' checked':'')+'>'+x[1]+'</label>'}).join('');
 dlg(ex?'تعديل الموظف':'إضافة موظف','<label>اسم الموظف</label><input id="emN" value="'+esc(ex?(ex.name||ex.user):'')+'"><label>كلمة السر'+(ex?' (سيبها فاضية لو مش عايز تغيّرها)':'')+'</label><input id="emP" type="password" autocomplete="new-password"><label>تأكيد كلمة السر</label><input id="emP2" type="password" autocomplete="new-password"><label style="margin-top:10px">الصلاحيات</label><div style="color:var(--mute);font-size:12.5px;margin-bottom:2px">من غير أي اختيار: الموظف يشوف بس من غير أي تعديل.</div>'+chk+'<div id="emErr" style="color:var(--red);font-size:13px;min-height:20px;margin-top:6px"></div>',
 [['رجوع','',function(){empList();return false}],['حفظ','',function(){
  var g=function(k){return document.getElementById('em'+k).value},er=document.getElementById('emErr'),nm=g('N').trim(),pw=g('P');
  if(nm.length<2){er.textContent='اكتب اسم الموظف';return false}
  if(auth.emps.some(function(x){return String(x.name||x.user||'').trim()===nm&&(!ex||x.id!==ex.id)})){er.textContent='الاسم ده موجود لموظف تاني';return false}
  var u=(ex&&ex.user)||('emp-'+rnd(4));
  if(!ex||pw){if(pw.length<4){er.textContent='كلمة السر 4 حروف على الأقل';return false}if(pw!==g('P2')){er.textContent='كلمة السر غير متطابقة';return false}}
  var perms={};PERMS.forEach(function(x){if(document.getElementById('emc_'+x[0]).checked)perms[x[0]]=1});
  var fin=function(salt,hash){var o=ex||{id:rnd(4)};o.user=u;o.name=nm;o.salt=salt;o.hash=hash;o.perms=perms;if(!ex)auth.emps.push(o);saveAuth();lg(ex?'تعديل موظف':'إضافة موظف','',nm+' — '+permTxt(o));save();empSync();empList();toast('تم حفظ الموظف')};
  if(pw){var salt=rnd(16);hashPw(pw,salt).then(function(h){fin(salt,h)}).catch(function(){er.textContent='تعذر الحفظ'})}else fin(ex.salt,ex.hash);
  return false}]]);
 document.getElementById('emN').focus()}
document.getElementById('empBtn').onclick=function(){if(ROLE==='emp')return;sp.style.display='none';empList()};
empSync();

/* restore from automatic backups */
/* فحص كامل قبل أي استرجاع: مفيش تصليح صامت لمبلغ أو تاريخ، ومفيش صف بيتشال في السكوت. */
function moneyStrict(v){if(typeof v==='number')return isFinite(v);var s=dig(v);return /^-?\d+(\.\d{1,2})?$/.test(s)&&isFinite(Number(s))}
function docProblems(d){
 if(!d||typeof d!=='object')return ['الملف مش ملف بيانات'];
 var out=[],accs=Array.isArray(d.accounts)?d.accounts:[],ids={};
 if(!Array.isArray(d.accounts))return ['الملف مفيهوش قائمة حسابات'];
 accs.forEach(function(a,ai){
  var w='حساب '+(ai+1)+(a&&a.name?(' ('+String(a.name).slice(0,40)+')'):'');
  if(!a||typeof a!=='object'){out.push(w+': مش صالح');return}
  if(a.id!=null){if(ids['a'+a.id])out.push(w+': معرّف مكرر');ids['a'+a.id]=1}
  if(a.tx!=null&&!Array.isArray(a.tx))out.push(w+': الحركات مش قائمة');
  (Array.isArray(a.tx)?a.tx:[]).forEach(function(t,ti){
   var q=w+' حركة '+(ti+1);
   if(!t||typeof t!=='object'){out.push(q+': مش صالحة');return}
   if(!({inv:1,ret:1,pay:1,open:1})[t.type])out.push(q+': نوع الحركة غير معروف');
   if(!moneyStrict(t.amount))out.push(q+': المبلغ "'+String(t.amount).slice(0,20)+'" مش رقم واضح');
   if(!okDate(t.date))out.push(q+': التاريخ "'+String(t.date).slice(0,20)+'" مش تاريخ صحيح');
   if(t.id!=null){if(ids['t'+t.id])out.push(q+': معرّف مكرر');ids['t'+t.id]=1}
  })
 });
 return out.slice(0,20)}
function restoreTxt(txt){var o;try{o=JSON.parse(txt)}catch(x){notify('الملف غير صالح');return}
 var fin=function(d){if(!d||!Array.isArray(d.accounts)){notify('الملف غير صالح');return}
  /* الملف بيتفحص كله الأول: أي سطر مش مفهوم بيوقف الاسترجاع كله، بدل ما يتطبق نصه */
  var bad=docProblems(d);if(bad.length){dlg('الملف فيه مشكلة — الاسترجاع اتلغى','<p style="margin:0 0 8px;line-height:1.8">الملف فيه <b class="num">'+bad.length+'</b> مشكلة، فمفيش أي حاجة اتغيرت:</p><ul class="newl">'+bad.slice(0,6).map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul>',[['تمام']]);return}
  ask('سيتم استبدال البيانات الحالية بالنسخة دي. متأكد؟',function(){
  var go=function(){db=cleanDb(d);mig();lg('استرجاع نسخة','','');from=to='';save();brandUpd();render()};
  /* نسخة إجبارية قبل أي استرجاع: لو الاسترجاع طلع غلط، دي اللي ترجّعك */
  bkSaveNow(JSON.stringify(db),'restore').then(function(ok){if(ok)go();else notify('ماعرفتش أحفظ نسخة قبل الاسترجاع، فالاسترجاع اتلغى')})
 },'استرجاع','dng')};
 if(o&&o.enc)dlg('نسخة مشفرة','<label>كلمة السر</label><input id="dp" type="password">',[['إلغاء'],['فتح','',function(){dec(o,document.getElementById('dp').value).then(function(t){fin(JSON.parse(t))}).catch(function(){notify('كلمة السر غلط')})}]]);else fin(o)}
var bkL=document.getElementById('bkList');
if(window.pharmacyBackup&&window.pharmacyBackup.list){bkL.style.display='';bkL.onclick=function(){sp.style.display='none';window.pharmacyBackup.list().then(function(L){
 if(!L||!L.length){notify('مفيش نسخ تلقائية لسه في فولدر النسخ');return}
 dlg('استرجاع من النسخ التلقائية','<p style="margin:0 0 8px;color:var(--mute)">اختار النسخة اللي عايز ترجعلها. البيانات الحالية هتتستبدل بيها.</p><div class="tw"><table><thead><tr><th>تاريخ النسخة</th><th>الحجم</th><th></th></tr></thead><tbody>'+L.map(function(f){return '<tr><td>'+bkLabel(f.name)+'</td><td><span class="num">'+Math.max(1,Math.round(f.size/1024))+'</span> ك.ب</td><td><button class="sec" data-bkf="'+esc(f.name)+'">استرجاع</button></td></tr>'}).join('')+'</tbody></table></div>',[['إغلاق']],true);
 dlgEl.querySelector('.tw').onclick=function(e){var b=e.target.closest('[data-bkf]');if(!b)return;window.pharmacyBackup.read(b.dataset.bkf).then(function(t){if(!t){notify('تعذر قراءة النسخة');return}restoreTxt(t)})}})}}

/* import suppliers */
function impParse(txt){var out=[],bad=0,dup=0,seen={},badLines=[];db.accounts.forEach(function(a){seen[a.name.trim()]=1});
 String(txt||'').split(/\r?\n/).forEach(function(l,i){if(!l.trim())return;var c=l.indexOf('\t')>-1?l.split('\t'):l.indexOf(';')>-1?l.split(';'):l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map(function(x){return x.replace(/,$/,'')});
  c=c.map(function(x){return String(x||'').trim().replace(/^"|"$/g,'').replace(/""/g,'"').trim()});var n=c[0],v=c.length>1&&c[1]!==''?calcVal(c[1]):0;
  if(!n||n.length>200){bad++;badLines.push(i+1);return}if(isNaN(v)){if(i===0&&!out.length)return;bad++;badLines.push(i+1);return}if(seen[n]){dup++;return}seen[n]=1;out.push({n:n,v:r2(v)})});return{l:out,bad:bad,dup:dup,badLines:badLines}}
document.getElementById('impSup').onclick=function(){if(ROLE==='emp')return;sp.style.display='none';
 dlg('استيراد موردين من Excel','<p style="margin:0 0 8px;color:var(--mute);line-height:1.8">في Excel خلّي اسم المورد في عمود، والرصيد السابق في العمود اللي جنبه. ظلّل الخانات وانسخها (Ctrl+C)، والصقها هنا (Ctrl+V). أو اختار ملف CSV.</p><textarea id="isTxt" rows="8" placeholder="شركة المتحدة&#9;5000&#10;ابن سينا&#9;0"></textarea><div class="row" style="margin-top:8px"><select id="isKind"><option value="sup">موردين</option><option value="oth">حسابات أخرى</option></select><button class="sec" id="isFileB">اختيار ملف CSV</button></div><input type="file" id="isFile" accept=".csv,.txt" style="display:none"><div id="isPrev" style="font-size:13px;margin-top:8px;color:var(--mute);line-height:1.8"></div>',
 [['إلغاء'],['استيراد','',function(){var r=impParse(document.getElementById('isTxt').value),k=document.getElementById('isKind').value;
  /* سطر مش مفهوم = مفيش استيراد خالص، مش استيراد نصه */
  if(r.badLines.length){document.getElementById('isPrev').textContent='مفيش حاجة اتضافت: سطر '+r.badLines.slice(0,6).join('، ')+' فيه بيانات مش مفهومة (الاسم أو الرصيد)';return false}
  if(!r.l.length){document.getElementById('isPrev').textContent='مفيش أسماء جديدة تتضاف';return false}
   var doImp=function(){r.l.forEach(function(x){var a={id:uid(),name:x.n,tx:[]};if(k==='oth')a.kind='oth';if(x.v)a.tx.push({id:uid(),ts:Date.now(),type:'open',no:'',date:today(),amount:x.v,note:''});db.accounts.push(a)});
    lg('استيراد موردين','',r.l.length+' حساب');htab=k==='oth'?'ot':'co';db.sel=null;save();render();toast('اتضاف '+r.l.length+' حساب')};
   /* نسخة إجبارية قبل أي استيراد، زي الاسترجاع */
   bkSaveNow(JSON.stringify(db),'restore').then(function(ok){if(ok)doImp();else notify('ماعرفتش أحفظ نسخة قبل الاستيراد، فالاستيراد اتلغى')})}]],true);
 var ta=document.getElementById('isTxt'),pv=document.getElementById('isPrev'),up=function(){var r=impParse(ta.value);pv.innerHTML=r.l.length||r.dup||r.bad?'هيتضاف: <b class="num">'+r.l.length+'</b> حساب'+(r.dup?' · موجود قبل كده (هيتساب): <span class="num">'+r.dup+'</span>':'')+(r.bad?' · سطور مش مفهومة: <span class="num">'+r.bad+'</span>':'')+(r.l.length?'<br>'+r.l.slice(0,5).map(function(x){return esc(x.n)+' ('+fmt(x.v)+')'}).join('، ')+(r.l.length>5?'، ...':''):''):''};
 ta.oninput=up;document.getElementById('isFileB').onclick=function(){document.getElementById('isFile').click()};
 document.getElementById('isFile').onchange=function(e){var f=e.target.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){ta.value=String(rd.result).replace(/^\ufeff/,'');up()};rd.readAsText(f,'utf-8')}};

/* logo */
document.getElementById('logoB').onclick=function(){document.getElementById('logoF').click()};
document.getElementById('logoX').onclick=function(){delete db.logo;save();brandUpd()};
document.getElementById('logoF').onchange=function(e){var f=e.target.files[0];e.target.value='';if(!f)return;var rd=new FileReader();rd.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,360/im.width,140/im.height),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);db.logo=c.toDataURL('image/png');save();brandUpd();toast('اتحفظ اللوجو')};im.onerror=function(){notify('الصورة دي مش مدعومة')};im.src=rd.result};rd.readAsDataURL(f)};

/* year closing + archive */
function bkSnap(cb){var json=JSON.stringify(db);if(window.pharmacyBackup){window.pharmacyBackup.save(json).then(function(r){if(r&&r.ok){bkMark();cb()}else notify('تعذر حفظ نسخة احتياطية، الإقفال اتلغى')}).catch(function(){notify('تعذر حفظ نسخة احتياطية، الإقفال اتلغى')})}else{dl(json,'application/json','pharmacy-backup-before-close-'+today()+'.json');bkMark();setTimeout(cb,400)}}
function closeYear(y,dry){var D0=y+'-12-31',rec={id:'arch-'+y,year:y,end:D0,ts:Date.UTC(y+1,0,1),accs:[]},cnt=0;
 db.accounts.forEach(function(a){var keep={};if(!isO(a))aging(a).weeks.forEach(function(w){if(!w.open&&w.due>D0&&w.start<=D0)w.rows.forEach(function(r){if(r.t.date<=D0)keep[r.t.id]=1})});
  var arch=[],rest=[],B=0;a.tx.forEach(function(t){if(!t.dateReview&&t.date<=D0&&!keep[t.id]){arch.push(t);B+=sign(t)}else rest.push(t)});if(!arch.length)return;cnt+=arch.length;if(dry)return;B=r2(B);
  if(B)rest.unshift({id:'carry-'+y+'-'+a.id,ts:Date.UTC(y+1,0,1),type:'open',no:'',date:addDays(D0,1),amount:B,note:'رصيد مرحّل من سنة '+y});
  arch.forEach(function(t){delMark(t.id)});
  a.tx=rest;rec.accs.push({id:a.id,name:a.name,kind:a.kind||'',carried:B,tx:arch})});
 if(dry)return cnt;(db.archive=db.archive||[]).push(rec);lg('إقفال سنة','',y+' ('+rec.accs.length+' حساب)');return rec}
document.getElementById('yrClose').onclick=function(){if(ROLE==='emp')return;sp.style.display='none';var y=+today().slice(0,4)-1,D0=y+'-12-31',n=closeYear(y,true);
 if(!n){notify('مفيش حركات لحد آخر سنة '+y+' محتاجة إقفال');return}
 dlg('إقفال سنة '+y,'<p style="line-height:1.9;margin:0 0 8px">البرنامج هيعمل الآتي:</p><ul class="newl"><li>يحفظ نسخة احتياطية الأول.</li><li>ينقل <b class="num">'+n+'</b> حركة لحد '+D0+' للأرشيف.</li><li>يكتب رصيد كل حساب كـ «رصيد مرحّل» في أول السنة الجديدة.</li><li>فواتير آخر أسبوع في السنة اللي لسه ميعاد دفعها ما جاش هتفضل في الحساب زي ما هي.</li></ul><p style="color:var(--mute);font-size:13px">الأرصدة والمتأخرات مش هتتغير، وحركات السنة القديمة هتفضل موجودة في «أرشيف السنين».</p><label>للتأكيد اكتب كلمة: إقفال</label><input id="ycOk">',
 [['إلغاء'],['إقفال السنة','dng',function(){var c=document.getElementById('ycOk');if(c.value.trim()!=='إقفال'){c.focus();c.style.borderColor='var(--red)';return false}
   bkSnap(function(){var r=closeYear(y);db.sel=null;htab='co';save();render();dlg('تم إقفال سنة '+y,'اتنقلت حركات <b class="num">'+r.accs.length+'</b> حساب للأرشيف، والأرصدة اترحّلت للسنة الجديدة.',[['تمام','']])})}]])};
function archView(i,aid){var A=db.archive||[];if(!A.length){notify('مفيش سنين في الأرشيف لسه');return}if(i==null)i=A.length-1;var r=A[i];
 var sel=A.length>1?'<select id="arY">'+A.map(function(x,k){return '<option value="'+k+'"'+(k===i?' selected':'')+'>سنة '+x.year+'</option>'}).join('')+'</select>':'';
 var body;if(aid!=null){var x=r.accs.find(function(z){return z.id===aid});var run=0;
  body='<button class="sec" data-arb="1" style="margin-bottom:8px">رجوع للقائمة</button><h2 style="margin:4px 0 8px">'+esc(x.name)+'</h2><div class="tw" style="max-height:55vh"><table><thead><tr><th>التاريخ</th><th>البيان</th><th>الرقم</th><th>المبلغ</th><th>الرصيد</th></tr></thead><tbody>'+x.tx.slice().sort(function(p,q){return p.date<q.date?-1:p.date>q.date?1:0}).map(function(t){run+=sign(t);return '<tr><td>'+D(t.date)+'</td><td>'+NAME[t.type]+pmTxt(t)+(t.note?' - '+esc(t.note):'')+'</td><td>'+esc(t.no)+'</td><td class="c-'+(t.type==='open'?'inv':t.type)+'">'+fmt(t.amount)+'</td><td><b>'+fmt(r2(run))+'</b></td></tr>'}).join('')+'</tbody></table></div>'}
 else body=sel+'<div class="tw" style="max-height:55vh;margin-top:8px"><table><thead><tr><th>الحساب</th><th>عدد الحركات</th><th>الرصيد المرحّل</th></tr></thead><tbody>'+r.accs.map(function(x){return '<tr data-ara="'+x.id+'" style="cursor:pointer"><td><b>'+esc(x.name)+'</b></td><td><span class="num">'+x.tx.length+'</span></td><td>'+fmt(x.carried)+'</td></tr>'}).join('')+'</tbody></table></div>';
 dlg('أرشيف سنة '+r.year,body,[['إغلاق'],['تصدير Excel','sec',function(){var rows=[['الحساب','التاريخ','البيان','الرقم','المبلغ','ملاحظة']];r.accs.forEach(function(x){x.tx.forEach(function(t){rows.push([x.name,t.date,NAME[t.type],t.no||'',t.amount,t.note||''])})});xlsx(rows,'أرشيف-'+r.year+'.xlsx',{sheet:'أرشيف '+r.year,dates:[1],money:[4],widths:[28,16,16,18,17,32]});return false}],['تصدير CSV','sec',function(){var rows=[['الحساب','التاريخ','البيان','الرقم','المبلغ','ملاحظة']];r.accs.forEach(function(x){x.tx.forEach(function(t){rows.push([x.name,t.date,NAME[t.type],t.no||'',n2(t.amount),t.note||''])})});dl('\ufeff'+toCsv(rows),'text/csv','أرشيف-'+r.year+'.csv');return false}]],true);
 var ay=document.getElementById('arY');if(ay)ay.onchange=function(){archView(+ay.value)};
 dlgEl.querySelector('.dbody').onclick=function(e){var t=e.target.closest('[data-ara]');if(t){archView(i,t.dataset.ara);return}if(e.target.closest('[data-arb]'))archView(i)}}
document.getElementById('archB').onclick=function(){sp.style.display='none';archView()};
if(!PZ)applyZoom();
/* warn when the data was opened from an older copy (tmp / bak / browser mirror) */
function showLoadBanner(){
 var msg='';
 if(_src==='tmp')msg='البيانات اتفتحت من النسخة المؤقتة <span class="fn">pharmacy-data.json.tmp</span> لأن ملف البيانات الأساسي كان مش موجود أو مش مقروء. راجع الأرقام قبل ما تدخل أي حاجة.';
 else if(_src==='bak')msg='البيانات اتفتحت من النسخة الاحتياطية القديمة <span class="fn">pharmacy-data.json.bak</span> لأن ملف البيانات الأساسي كان مش موجود أو مش مقروء. راجع الأرقام قبل ما تدخل أي حاجة.';
 else if(_src==='empty'&&_mirror)msg='مفيش ملف بيانات على الجهاز، فالبرنامج فتح نسخة المتصفح القديمة. راجع الأرقام قبل ما تدخل أي حاجة.';
 if(_corrupt)msg+=(msg?' ':'')+'الملف القديم كان تالف واتحفظ باسم <span class="fn">'+esc(_corrupt)+'</span> عشان تراجعه.';
 if(!msg)return;
 var b=document.createElement('div');b.id='loadBanner';
 b.innerHTML='<span>'+msg+'</span><button class="bx" id="loadBannerX" title="إخفاء" aria-label="إخفاء">✕</button>';
 document.body.appendChild(b);
 var fit=function(){document.body.style.setProperty('--bkH',b.offsetHeight+'px')};
 fit();document.body.classList.add('has-banner');
 window.addEventListener('resize',function(){if(b.parentNode)fit()});
 var x=document.getElementById('loadBannerX');
 if(x)x.onclick=function(){if(b.parentNode)b.parentNode.removeChild(b);document.body.classList.remove('has-banner');document.body.style.removeProperty('--bkH')};
}
/* ===== مزامنة Google Drive (v6) =====
   المحرك نفسه في sync.js (نفس الملف بيشتغل على الكمبيوتر وعلى الموبايل).
   على الكمبيوتر: تسجيل الدخول وملفات التوكن وطلبات Graph كلها في main.js، والصفحة مابتشوفش أي توكن.
   على الويب: PKCE من الصفحة نفسها والتوكن في المتصفح.
   المزامنة اختيارية: لو مفيش اتصال أو الزرار مقفول، البرنامج بيشتغل زي ما هو بالظبط. */
var SYNC_ON_KEY='pharmacy-sync-on',SYNC_STATE_KEY='pharmacy-sync-state',SYNC_DEV_KEY='pharmacy-sync-dev';
var syncCfg=(window.PHARMACY_SYNC_CONFIG||{}),syncBridge=window.pharmacySync||null;
var syncGoogle=(syncCfg.provider==='google'),syncLabel='Google Drive';
var syncEngine=null,syncAuth=null,syncStatus={phase:'off'},syncAccount=null,syncAnnounced='';

function syncTouch(){if(syncEngine)try{syncEngine.touch()}catch(e){}}
function syncSerialize(){var o={};Object.keys(db).forEach(function(k){if(k!=='sel')o[k]=db[k]});return JSON.stringify(o)}
function syncGetState(){try{return JSON.parse(localStorage.getItem(SYNC_STATE_KEY)||'null')}catch(e){return null}}
function syncSetState(s){try{localStorage.setItem(SYNC_STATE_KEY,JSON.stringify(s))}catch(e){}}
function syncIsOn(){try{return localStorage.getItem(SYNC_ON_KEY)==='1'}catch(e){return false}}
function syncSetOn(v){try{if(v)localStorage.setItem(SYNC_ON_KEY,'1');else localStorage.removeItem(SYNC_ON_KEY)}catch(e){}}
function syncDeviceId(){
 var d='';try{d=localStorage.getItem(SYNC_DEV_KEY)||''}catch(e){}
 if(!d){d=(window.pharmacyDB?'pc':'phone')+'-'+Math.random().toString(36).slice(2,6);try{localStorage.setItem(SYNC_DEV_KEY,d)}catch(e){}}
 return d}
/* مابنستبدلش البيانات تحت إيد المستخدم: لو فيه نافذة مفتوحة، السحب بيستنى. */
function syncCanApply(){
 var f=document.getElementById('fAmt'),no=document.getElementById('fNo'),note=document.getElementById('fNote');
 return !_dirty&&_tabHeld&&!_localProblem&&!editId&&!document.getElementById('quick')&&!(f&&f.value||no&&no.value||note&&note.value)&&!(dlgEl&&dlgEl.style.display==='flex')&&!document.body.classList.contains('locked');
}
function syncApplyRemote(text,expected){
 if(!syncCanApply() || (expected!==undefined&&syncSerialize()!==expected))return null;
 var d;try{d=JSON.parse(text)}catch(e){return null}
 if(!d||!Array.isArray(d.accounts))return null;
 var sel=db.sel;d=cleanDb(d);d.sel=(sel&&d.accounts.some(function(a){return a.id===sel}))?sel:null;
 if(!localWrite(JSON.stringify(d)))return null;
 db=d;mig();try{usersAdopt()}catch(e){}
 _dirty=false;_dbV++;
 try{render()}catch(e){}
 return syncSerialize()}
/* نفس مسار syncApplyRemote: مابنستبدلش البيانات تحت إيد المستخدم، وبنحفظ محليًا الأول */
function opsApplyDoc(doc){
 if(!syncCanApply())return false;
 var sel=db.sel;doc=cleanDb(doc);doc.sel=(sel&&doc.accounts.some(function(a){return a.id===sel}))?sel:null;
 if(!localWrite(JSON.stringify(doc)))return false;
 db=doc;mig();try{usersAdopt()}catch(e){}
 _dirty=false;_dbV++;
 try{render()}catch(e){}
 return true;
}
function syncConfirmFirst(remoteText,localText){
 return new Promise(function(res){
  var n=0,m=0;
  try{n=(JSON.parse(remoteText).accounts||[]).length}catch(e){}
  try{m=(JSON.parse(localText).accounts||[]).length}catch(e){}
  dlg('فيه ملف بيانات على '+syncLabel,
   '<p style="line-height:1.9;margin:0 0 10px">على '+syncLabel+' فيه ملف بيانات فيه <b class="num">'+n+'</b> حساب، وعلى الجهاز ده <b class="num">'+m+'</b> حساب.</p>'+
   '<p style="line-height:1.9;margin:0">تبدأ بأنهي نسخة؟ النسخة التانية هتتحفظ في ملف منفصل جنب ملف البيانات، فمفيش حاجة بتضيع.</p>',
   [['إلغاء','sec',function(){res(null)}],['نسخة '+syncLabel,'sec',function(){res('remote')}],['نسخة الجهاز ده','',function(){res('local')}]],true);
  dlgEl._onClose=function(){res(null)};
 });
}
function syncIsConfigured(){return !!(window.PharmacySync&&syncCfg&&syncCfg.clientId&&!/^PENDING/.test(syncCfg.clientId))}
function syncMakeAuth(){
 if(syncAuth)return syncAuth;
 var S=window.PharmacySync;
 var st={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},
   set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}},
   del:function(k){try{localStorage.removeItem(k)}catch(e){}}};
 /* Google في المتصفح: Google Identity Services (مفيش سر في الصفحة). غير كده: كود + PKCE. */
 syncAuth=syncGoogle?new S.GisAuth({clientId:syncCfg.clientId,scopes:syncCfg.scopes},st)
  :new S.Auth({provider:syncCfg.provider||'microsoft',clientId:syncCfg.clientId,tenant:syncCfg.tenant,scopes:syncCfg.scopes,redirectUri:syncCfg.webRedirect},st);
 return syncAuth}
function syncBuild(){
 if(syncEngine)return syncEngine;
 if(!syncIsConfigured())return null;
 var S=window.PharmacySync,request;
 if(syncBridge&&syncBridge.graph)request=S.bridgeRequest(syncBridge);
 else request=S.browserRequest(syncMakeAuth());
 var drv=(syncCfg.provider==='google')
  ?new S.GoogleDrive({request:request,folderName:syncCfg.folderName||'حسابات الصيدلية'})
  :new S.Drive({request:request});
 /* المرحلة 1: مزامنة بالعمليات — كل جهاز بيكتب سجله هو بس. غير كده المحرك القديم. */
 if(window.PharmacyOps&&syncCfg.provider==='google'){
  var st={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},
   set:function(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}};
  syncEngine=window.PharmacyOps.create({
   drive:drv,
   deviceId:syncDeviceId(),
   dataName:syncCfg.dataFile||'pharmacy-data.json',
   pollMs:2500,
   pushDelay:800,
   getDoc:function(){return db},
   applyDoc:function(doc){return opsApplyDoc(doc)},
   canApply:function(){return syncCanApply()},
   mergeDoc:function(b,a,c){return S.mergeDoc(b,a,c)},
   serialize:function(){return syncSerialize()},
   online:function(){return navigator.onLine!==false},
   storeGet:st.get,
   storeSet:st.set,
   onStatus:function(x){syncStatus=x;if(x.phase==='auth'){try{syncArmGesture()}catch(e){}}syncAnnounce(x);syRender();syncChip()}
  });
  return syncEngine;
 }
 syncEngine=new S.Engine({
  drive:drv,
  name:syncCfg.dataFile||'pharmacy-data.json',
  pollMs:5000,
  pushFollowMs:300,
  touchDelay:800,
  deviceId:syncDeviceId(),
  getText:function(){if(!_tabHeld||_dirty||_localProblem)throw window.PharmacySync.SyncError('local','local changes are not saved');return syncSerialize()},
  applyText:syncApplyRemote,
  canApply:syncCanApply,
  confirmFirst:syncConfirmFirst,
  getState:syncGetState,
  setState:syncSetState,
  lastConflict:syncLastConflict(),
  onStatus:function(st){syncStatus=st;if(st.conflict&&st.conflict.name)syncRememberConflict(st.conflict);syncAnnounce(st);syRender();syncChip();if(st.phase==='auth'){try{syncArmGesture()}catch(e){}}}
 });
 return syncEngine}
function syncLastConflict(){try{return JSON.parse(localStorage.getItem('pharmacy-sync-conflict')||'null')}catch(e){return null}}
/* سطر آخر تعارض بيتخفي بزرار، ومخزون باسم ملف التعارض نفسه: تعارض جديد بيظهر من تاني */
var SYNC_HIDE_KEY='pharmacy-conflict-hidden';
function syncHiddenConflict(){try{return localStorage.getItem(SYNC_HIDE_KEY)||''}catch(e){return ''}}
function syncHideConflict(n){try{localStorage.setItem(SYNC_HIDE_KEY,String(n||''))}catch(e){}}
function syncConflictShown(){var c=syncStatus&&syncStatus.conflict;return !!(c&&c.name&&c.unique===true&&syncHiddenConflict()!==c.name)}
/* الحاجة الوحيدة اللي محتاجة قرار: صف اتحذف من جهاز واتعدل في التاني */
function syncRowFind(segs){var cur=db;for(var i=0;i<(segs||[]).length;i++){var arr=cur&&cur[segs[i].k];if(!Array.isArray(arr))return null;var hit=null;for(var j=0;j<arr.length;j++)if(String(arr[j].id)===String(segs[i].id))hit=arr[j];if(!hit)return null;cur=hit}return cur}
function syncRowParent(segs){if(!segs||!segs.length)return null;var up=segs.slice(0,-1),last=segs[segs.length-1],cur=db;for(var i=0;i<up.length;i++){var arr=cur&&cur[up[i].k];if(!Array.isArray(arr))return null;var hit=null;for(var j=0;j<arr.length;j++)if(String(arr[j].id)===String(up[i].id))hit=arr[j];if(!hit)return null;cur=hit}return Array.isArray(cur&&cur[last.k])?{arr:cur[last.k],k:last.k}:null}
function syncRowLabel(m){var r=m.row||{},segs=m.segs||[],last=segs[segs.length-1]||{};try{
 if(last.k==='tx'){var acc=syncRowFind(segs.slice(0,-1));return (acc&&acc.name?esc(acc.name)+' — ':'')+esc(fmtTx(r))}
 if(last.k==='emps')return 'الموظف '+esc(r.name||r.user||'');
 if(last.k==='accounts')return 'الحساب '+esc(r.name||'');
}catch(e){}return esc(r.note||r.name||last.id||'')}
/* القرار بيتنفذ على البيانات نفسها، وبعدها سطر التعارض بيتخفي */
function syncSettle(m,keep){var c=syncStatus&&syncStatus.conflict,segs=m&&m.segs;if(!segs)return;
 var has=!!syncRowFind(segs),p=syncRowParent(segs);
 var rid=segs[segs.length-1].id;
 if(keep){delUnmark(rid);if(!has&&p&&m.row){p.arr.push(m.row);if(p.k==='tx')p.arr.sort(function(x,y){return (x.ts||0)-(y.ts||0)})}}
 if(!keep){delMark(rid);if(has&&p){for(var i=p.arr.length-1;i>=0;i--)if(String(p.arr[i].id)===String(rid)){
   /* النسخة المعدّلة بتتحفظ في السلة، ووقت القرار هو اللي بيحسم الحذف على الجهاز التاني */
   if(p.k==='tx'){var ac=syncRowFind(segs.slice(0,-1));(db.trash=db.trash||[]).push({k:'tx',ts:Date.now(),aid:(ac&&ac.id)||'',an:(ac&&ac.name)||'',tx:p.arr[i]})}
   p.arr.splice(i,1);break}}}
 if(c&&c.name)syncHideConflict(c.name);save();render();syRender()}
/* اسم الحقل اللي مختلف، بلغة المستخدم، جنب اسم النسخة */
var SYNC_FIELD_NAMES={name:'الاسم',phone:'التليفون',rep:'المندوب',memo:'الملاحظة',term:'مدة السداد',tu:'وحدة المدة',kind:'النوع',pname:'اسم البرنامج',logo:'الشعار',grace:'مدة السماح',amount:'المبلغ',date:'التاريخ',type:'نوع الحركة',note:'ملاحظة الحركة',no:'رقم الحركة',pm:'طريقة الدفع',chq:'تاريخ الشيك',carried:'الرصيد المرحّل',users:'المستخدمين',archive:'الأرشيف'};
function syncFieldLabel(f){
 var p=(f&&f.path)||[],key=String(p[p.length-1]||''),nm=SYNC_FIELD_NAMES[key]||key,row='';
 try{
  if(p[0]==='accounts'&&p[1]&&String(p[1]).charAt(0)==='#'){var id=String(p[1]).slice(1),a=db.accounts.filter(function(x){return String(x.id)===id})[0];if(a)row=' في حساب '+a.name}
 }catch(e){}
 return '«'+nm+'»'+row;
}
function syncFieldVal(v){if(v===null||v===undefined||v==='')return 'فاضي';if(typeof v==='object')return 'قيمة مختلفة';return String(v)}
/* الحل بضغطة: القيمة المختارة بتتكتب هنا، والدمج بعدها بيلاقي النسختين متفقين فبيكمّل */
function syncPickFields(which){
 var c=syncStatus&&syncStatus.conflict,fs=c&&c.clash&&c.clash.fields;if(!fs||!fs.length)return;
 fs.forEach(function(f){
  var p=(f.path||[]).slice(),key=p[p.length-1];if(!key)return;
  var v=(which==='there')?f.there:f.here;
  if(p[0]==='accounts'&&p[1]&&String(p[1]).charAt(0)==='#'){
   var id=String(p[1]).slice(1),acc=db.accounts.filter(function(x){return String(x.id)===id})[0];
   if(!acc||(v&&typeof v==='object'))return;
   if(v===null||v===undefined)delete acc[key];else acc[key]=v;
  } else if(p.length===1&&!(v&&typeof v==='object')){
   if(v===null||v===undefined)delete db[key];else db[key]=v;
  }
 });
 if(c.name)syncHideConflict(c.name);
 save();render();syRender();
 setTimeout(function(){try{syncNow()}catch(e){}},60);
}
/* قرار بيتاخد بضغطة: القيمة المختارة بتتكتب في الصف هنا، وبتتسجل في «picks» بالوقت،
   والدمج بيكتبها في النسختين قبل ما يقارن — فالسؤال ما بيرجعش تاني. */
function syncPickClash(which){
 var c=syncStatus&&syncStatus.conflict,cl=c&&c.clash;if(!cl)return;
 var at=Date.now();db.picks=db.picks||{};
 var y=cl.years&&cl.years[0],r=cl.rows&&cl.rows[0];
 if(y){
  var val=which==='there'?y.there:y.here,acc=db.accounts.find(function(a){return String(a.id)===String(y.acc)});
  if(acc&&Array.isArray(acc.tx))acc.tx.forEach(function(t){
   if(t.type==='open'&&String(t.note||'').trim()==='رصيد مرحّل من سنة '+y.year){t.amount=val;t.up=at;db.picks[String(t.id)]={at:at,row:JSON.parse(JSON.stringify(t))}}
  });
  (db.archive||[]).forEach(function(rec){
   if(+rec.year!==+y.year)return;
   rec.id=rec.id||('arch-'+y.year);
   (rec.accs||[]).forEach(function(x){if(String(x.id)===String(y.acc))x.carried=val});
   db.picks[String(rec.id)]={at:at,row:JSON.parse(JSON.stringify(rec))};
  });
 } else if(r){
  var v=which==='there'?r.there:r.here;
  db.accounts.forEach(function(a){(a.tx||[]).forEach(function(t){
   if(String(t.id)!==String(r.id))return;
   t.type=v.type;t.amount=v.amount;t.date=v.date;t.note=v.note;t.up=at;
   db.picks[String(t.id)]={at:at,row:JSON.parse(JSON.stringify(t))};
  })});
 } else return;
 if(c.name)syncHideConflict(c.name);
 save();render();syRender();setTimeout(function(){try{syncNow()}catch(e){}},60);
}
function syncRememberConflict(c){try{localStorage.setItem('pharmacy-sync-conflict',JSON.stringify(c))}catch(e){}}
function syncAccountNow(){
 if(syncBridge&&syncBridge.status)return syncBridge.status().then(function(r){return (r&&r.connected&&r.account)||null}).catch(function(){return null});
 if(!syncIsConfigured())return Promise.resolve(null);
 return Promise.resolve(syncMakeAuth().account());
}
/* على الموبايل مفيش نافذة من غير لمسة: لو التوكن منتهي، بنفضل متصلين وبنستنى أول لمسة،
   وبعدها التجديد بيحصل صامت. لو التوكن لسه صالح، بنزامن على طول زي الكمبيوتر. */
function syncTokenFresh(){
 try{var t=JSON.parse(localStorage.getItem('pharmacy-sync-tokens')||'null');return !!(t&&t.expires_at&&t.expires_at>Date.now())}catch(e){return false}
}
/* مفيش طلب توكن من غير لمسة صريحة: الزرار اللي بيجدد الدخول هو «مزامنة الآن» أو ⟳. */
function syncArmGesture(){return false}
function syncGesture(){
 try{
  if(!syncAuth)return;
  syncAuth._gesture=true;
  if(syncGesture._t)clearTimeout(syncGesture._t);
  syncGesture._t=setTimeout(function(){try{syncAuth._gesture=false}catch(e){}},20000);
 }catch(e){}
}
function syncGestureOff(){try{if(syncAuth){syncAuth._gesture=false;if(syncGesture._t)clearTimeout(syncGesture._t)}}catch(e){}}
/* تجديد صامت للتوكن من غير لمسة: نفس الطلب اللي جوجل بترجّعه صامت طول ما الجلسة شغالة. */
function syncTrySilent(){
 return new Promise(function(res){
  var a=null;try{a=syncMakeAuth()}catch(x){}
  if(!a||!a.silent)return res(false);
  try{a.silent().then(function(t){res(!!t)}).catch(function(){res(false)})}catch(e){res(false)}
 });
}
function syncStartQuiet(){
 if(!syncIsConfigured()||!syncIsOn()){syRender();return Promise.resolve(false)}
 return syncAccountNow().then(function(acc){
  if(!acc){syRender();return false}
  syncAccount=acc;
  if(!syncStatus||syncStatus.phase==='off')syncStatus={phase:'idle'};
  /* الكمبيوتر (bridge) مالوش نوافذ، وكذلك مزامنة مايكروسوفت: بيبدأوا على طول. */
  if(syncBridge||!syncGoogle||syncTokenFresh())return syncStart();
  /* على الموبايل التوكن بيموت كل ساعة، ومفيش تجديد من غير لمسة: بنقول «محتاج دخول»
     وبنستنى «مزامنة الآن» بدل ما نفتح نافذة دخول جوجل لوحدنا مع كل محاولة. */
  syncStatus={phase:'auth',code:'auth',error:'',lastResult:'none',pending:false};
  var e=syncBuild();if(!e)return false;
  e.enabled=true;syRender();syncChip();
  return true;
 });
}
function syncStart(){
 if(!_tabHeld&&!FS){try{localIssue('البرنامج مفتوح في تبويب تاني. المزامنة متوقفة هنا عشان ما تكتبش فوق بيانات التبويب الأول.')}catch(e){}return Promise.resolve(false)}
 if(!syncIsConfigured()||!syncIsOn()){syRender();return Promise.resolve(false)}
 return syncAccountNow().then(function(acc){
  if(!acc){syRender();return false}
  syncAccount=acc;var e=syncBuild();
  if(!e)return false;
  e.setEnabled(true);syRender();return true;
 });
}
function syncStop(){if(syncEngine)syncEngine.setEnabled(false);syRender()}
function syncConnect(){
 if(!syncIsConfigured()){notify('إعدادات مزامنة Google Drive مش موجودة في النسخة دي');return}
 syncGesture();
 if(syncBridge&&syncBridge.connect){
  var b=document.getElementById('syConnect');
  if(b){b.disabled=true;b.textContent='جاري فتح صفحة الدخول…'}
  syncBridge.connect().then(function(r){
   if(b)b.disabled=false;
   if(!r||!r.ok){syRender();notify('تعذر الاتصال بحساب '+(syncGoogle?'Google':'Microsoft')+(r&&r.error?' — '+r.error:''));return}
   syncAccount=r.account||null;syncSetOn(true);
   syncStart().then(function(){syRender();toast('تم الاتصال بـ '+syncLabel)});
  }).catch(function(e){if(b)b.disabled=false;syRender();notify('تعذر الاتصال: '+((e&&e.message)||e))});
  return;
 }
 syncSetOn(true);
 var b2=document.getElementById('syConnect');if(b2){b2.disabled=true;b2.textContent='جاري تسجيل الدخول…'}
 syncMakeAuth().begin().then(function(acc){
  if(b2)b2.disabled=false;
  if(acc){syncAccount=acc;syncStart().then(function(){syRender();toast('تم الاتصال بـ '+syncLabel)})}
  else{syncSetOn(false);syRender()}
 }).catch(function(e){
  if(b2)b2.disabled=false;syncSetOn(false);syRender();
  notify('تعذر تسجيل الدخول: '+((e&&e.message)||e));
 });
}
function syncDisconnect(){
 ask('هيتم فصل المزامنة عن '+syncLabel+'. البيانات اللي على الجهاز مش هتتغير، والملف اللي على '+syncLabel+' هيفضل زي ما هو.',function(){
  syncSetOn(false);
  var done=function(){if(syncEngine)syncEngine.setEnabled(false);syncEngine=null;syncAccount=null;syncStatus={phase:'off'};syRender();toast('تم قطع الاتصال')};
  if(syncBridge&&syncBridge.disconnect)syncBridge.disconnect().then(done).catch(done);
  else{if(syncAuth)syncAuth.disconnect();done()}
 },'قطع الاتصال','dng');
}
function syncNow(){
 if(!syncIsConfigured()||!syncIsOn()){notify('المزامنة مش متصلة');return}
 syncGesture();
 syncAccountNow().then(function(acc){
  if(acc)syncAccount=acc;
  var e=syncBuild();if(!e)return null;
  if(e.enabled){e._blocked=false;return e.runNow();}e.setEnabled(true);return null;
 }).then(function(r){
  if(r&&r.result==='conflict'){var cc=syncStatus&&syncStatus.conflict;if(!cc||cc.unique===true)toast('حصل تعارض واتحفظت النسختين');}
  else if(r&&r.result==='error')toast(syncStatus&&syncStatus.code==='verify'?'تعذر تأكيد نسخة آمنة على Drive. المزامنة ما خلصتش':'المزامنة ماخلصتش: '+((r.error&&r.error.message)||''));
  syncChip();
  syRender();
 }).catch(function(e){notify('تعذر التزامن: '+((e&&e.message)||e))});
}
function syncAnnounce(st){
 if(!st)return;
 var old=document.getElementById('syncSaveWarning');
 if(st.phase==='error'&&(st.code==='race'||st.code==='diverged'||st.code==='dup')){
  if(!old){old=document.createElement('div');old.id='syncSaveWarning';old.className='np';old.setAttribute('role','alert');old.style.cssText='background:#8a2511;color:white;padding:8px;text-align:center;';document.body.prepend(old)}
  old.textContent=st.code==='dup'?'المزامنة وقفت: على Drive ملفات أو مجلدات بأسماء متكررة أو نتيجة غير مؤكدة. سجلات الحسابات ما اتغيرتش.':'المزامنة وقفت لتفادي ضياع البيانات. شوف اسم نسخة الاسترجاع في الإعدادات ← المزامنة والنسخ.';
 }else if(old&&(st.phase==='ok'||st.phase==='off'))old.remove();
 if(st.conflict&&st.conflict.name&&st.conflict.unique===true&&syncAnnounced!=='c:'+st.conflict.name){
  syncAnnounced='c:'+st.conflict.name;
  try{toast((st.conflict.kept==='remote'?'نسخة الجهاز ده اتحفظت في ملف ':'نسخة الجهاز التاني اتحفظت في ملف ')+st.conflict.name)}catch(e){}
  return;
 }
 syncChip();
}
function syTime(ts){if(!ts)return '';var d=new Date(ts);return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
/* مؤشر صغير في الشريط العلوي بدل رسالة «تم المزامنة»: نقطة واسم الحالة، مش بيمنع أي شغل. */
function syncChip(){
 paintRail();
 var el=document.getElementById('syncChip');if(!el)return;
 if(!syncIsConfigured()||!syncIsOn()||!syncAccount){el.style.display='none';return}
 var p=(syncStatus&&syncStatus.phase)||'off',txt='',col='var(--mute)';
 if(p==='syncing'){if(syncStatus&&syncStatus.busy){txt='بيتم التزامن';col='var(--mute)'}else{txt='متزامن';col='#2e7d32'}}
 else if(p==='ok'){txt='متزامن';col='#2e7d32'}
 else if(p==='offline'){txt='مفيش نت';col='#b26a00'}
 else if(p==='auth'){txt='محتاج دخول';col='#b26a00'}
 else if(p==='choice'){txt='محتاج اختيارك';col='#b26a00'}
 else if(p==='conflict'){txt='فيه تعارض';col='#b26a00'}
 else if(p==='error'){txt='المزامنة واقفة';col='var(--red)'}
 else if(p==='idle'){txt='جاهز';col='var(--mute)'}
 else {el.style.display='none';return}
 el.style.display='inline-flex';
 el.innerHTML='<i style="width:7px;height:7px;border-radius:50%;background:'+col+';display:inline-block;margin-inline-end:5px"></i>'+esc(txt);
 var rb=document.getElementById('syncRefresh');
 if(rb){rb.style.display='inline-flex';rb.style.color=(p==='error'||p==='auth'||p==='offline')?'#b26a00':'var(--mute)'}
}
/* زرار التحديث: بيزامن فورًا، بيفك الوقفة زي «مزامنة الآن»، وبيقول النتيجة بالظبط. */
function syncRefreshNow(){
 if(!syncIsConfigured()||!syncIsOn()){notify('المزامنة مش متصلة');return}
 syncGesture();
 var rb=document.getElementById('syncRefresh');if(rb)rb.classList.add('busy');
 Promise.resolve().then(function(){
  return syncAccountNow().then(function(acc){
   if(acc)syncAccount=acc;
   var e=syncBuild();if(!e)return null;
   if(!e.enabled)e.enabled=true;
   e._blocked=false;e._fails=0;
   return e.runNow();
  });
 }).then(function(r){
  if(rb)rb.classList.remove('busy');
  syRender();syncChip();
  if(!r)return;
  if(r.result==='push')toast('تم رفع التغييرات');
  else if(r.result==='pull')toast('وصل تحديث من '+syncLabel);
  else if(r.result==='none')toast('مفيش جديد — كله متزامن');
  else if(r.result==='offline')toast('مفيش اتصال بالنت');
  else if(r.result==='error')notify('المزامنة ماخلصتش: '+((r.error&&r.error.message)||''));
 }).catch(function(e){if(rb)rb.classList.remove('busy');notify('تعذر التزامن: '+((e&&e.message)||e))});
}
function syncPhaseText(){
 var p=(syncStatus&&syncStatus.phase)||'off';
 if(p==='syncing')return 'بيتم التزامن…';
 if(p==='ok')return 'البيانات متزامنة';
 if(p==='conflict')return syncConflictShown()?'فيه حاجة محتاجة قرارك تحت':'البيانات متزامنة';
 if(p==='offline')return 'مفيش اتصال — هيتم الرفع أول ما النت يرجع';
 if(p==='idle')return 'جاهز للتزامن';
 if(p==='choice')return 'تم تأجيل الاختيار. اضغط «مزامنة الآن» لما تبقى جاهز تختار النسخة.';
 if(p==='auth')return 'محتاج تسجيل دخول تاني — دوس «مزامنة الآن»';
 if(p==='error'){if(syncStatus.code==='race'||syncStatus.code==='diverged'||syncStatus.code==='dup')return 'المزامنة وقفت لتفادي ضياع البيانات. راجع النسختين قبل ما تكمل.';if(syncStatus.code==='local')return 'المزامنة مستنية حفظ البيانات على الجهاز.';return 'آخر محاولة فشلت — البرنامج بيحاول تاني لوحده'}
 return 'المزامنة متوقفة';
}
function syRender(){
 var box=document.getElementById('syStat');if(!box)return;
 var cfgd=syncIsConfigured(),conn=!!syncAccount,h='';
 if(!cfgd){
  h='<div style="color:var(--mute);line-height:1.8">إعدادات مزامنة Google Drive مش موجودة في النسخة دي — حدّث الصفحة أو استخدم نسخة الكمبيوتر.</div>';
 }else if(!conn){
  h='<div style="line-height:1.85">المزامنة مقفولة. لما توصل حساب '+(syncGoogle?'Google':'Microsoft')+'، بياناتك بتتحفظ في ملف واحد جوه '+syncLabel+'، وأي حركة تتسجل على جهاز بتظهر على التاني.</div>';
 }else{
  h='<div style="line-height:1.9">متصل: <b>'+esc((syncAccount&&(syncAccount.email||syncAccount.name))||'')+'</b><br>'+esc(syncPhaseText());
  if(syncStatus&&syncStatus.lastAt)h+=' <small>('+syTime(syncStatus.lastAt)+')</small>';
  if(syncStatus&&syncStatus.pending)h+='<br><small>فيه تغييرات لسه بتترفع</small>';
   if(syncStatus&&syncStatus.backupWarning)h+='<br><small>تعذر ترتيب النسخ الاحتياطية التلقائية. سجل الحسابات ما اتغيرش بسبب ده.</small>';
  /* لو المحاولة فشلت، من غير السطر ده الشاشة بتقول "فشلت" وخلاص ومحدش يعرف السبب. */
  if(syncStatus&&syncStatus.phase==='error'&&syncStatus.error){
   if(syncStatus.code==='race'||syncStatus.code==='diverged')h+='<div role="alert">بيانات الجهاز محفوظة في نسخة منفصلة على Drive: <b class="fn">'+esc(syncStatus.error)+'</b></div>';
   else if(syncStatus.code==='verify')h+='<div style="margin-top:6px;font-size:12px;line-height:1.7;color:var(--red)">تعذر تأكيد نسخة آمنة على '+syncLabel+'. البيانات على الجهاز لسه موجودة. جرّب «مزامنة الآن» تاني.</div>';
   else h+='<div style="margin-top:6px;font-size:11.5px;line-height:1.6;direction:ltr;text-align:left;color:var(--mute);word-break:break-word">'+esc(String(syncStatus.error).slice(0,180))+'</div>';
  }
  h+='</div>';
  /* المرحلة 2: تعارضات العمليات — بتتزامن للجهازين وباقي البيانات بتكمل عادي */
  var oc=(syncEngine&&syncEngine.conflicts)?syncEngine.conflicts():[];
  if(oc.length){
   h+='<div style="margin-top:8px;line-height:1.9;font-size:12.5px;border-top:1px solid var(--line);padding-top:8px"><b>فيه '+oc.length+' تعارض مستني قرارك.</b> باقي البيانات بتتزامن عادي.'
    +'<div style="margin-top:7px"><button class="sec" id="opsResolve" style="width:auto;display:inline-block;padding:4px 12px;font-size:12px">حل التعارض</button></div></div>';
  }
  h+='<div style="margin-top:8px"><button class="sec" id="opsLogBtn" style="width:auto;display:inline-block;padding:4px 12px;font-size:12px">سجل المزامنة</button></div>';
  if(syncConflictShown()){
   var cf=syncStatus.conflict,m=(cf.missing&&cf.missing.length)?cf.missing[0]:null,cl=cf.clash;
   if(cl&&((cl.years&&cl.years.length)||(cl.rows&&cl.rows.length))){
    var y0=cl.years&&cl.years[0],r0=cl.rows&&cl.rows[0];
    h+='<div style="margin-top:8px;line-height:1.9;font-size:12.5px;border-top:1px solid var(--line);padding-top:8px"><b>محتاج قرارك:</b> '
      +(y0?('إقفال سنة '+y0.year+(y0.name?' لحساب '+esc(y0.name):'')+' اتعمل على الجهازين بمبلغين مختلفين — هنا <b class="num">'+fmt(y0.here)+'</b> وفي النسخة التانية <b class="num">'+fmt(y0.there)+'</b>')
           :('حركة اتعدلت على الجهازين بشكل مختلف — هنا '+fmt(r0.here.amount)+' ('+esc(String(r0.here.date))+'، '+esc(NAME[r0.here.type]||'')+') وفي النسخة التانية '+fmt(r0.there.amount)+' ('+esc(String(r0.there.date))+'، '+esc(NAME[r0.there.type]||'')+')'))
      +'<div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">'
      +'<button class="sec" data-cyh="1" style="width:auto;display:inline-block;padding:4px 12px;font-size:12px">استخدم القيمة هنا'+(y0?' ('+fmt(y0.here)+')':(r0?' ('+fmt(r0.here.amount)+')':''))+'</button>'
      +'<button class="sec" data-cyt="1" style="width:auto;display:inline-block;padding:4px 12px;font-size:12px">استخدم القيمة في النسخة التانية'+(y0?' ('+fmt(y0.there)+')':(r0?' ('+fmt(r0.there.amount)+')':''))+'</button>'
      +'<button class="sec" data-cbh="1" style="width:auto;display:inline-block;font-size:11.5px;padding:2px 9px">إخفاء</button></div>'
      +'<div style="margin-top:6px;font-size:11px;color:var(--mute)">مفيش حاجة اتغيرت ولا اتشالت. النسخة التانية محفوظة في ملف '+esc(cf.name)+'</div></div>';
   } else if(cl&&cl.fields&&cl.fields.length){
    var f0=cl.fields[0];
    h+='<div style="margin-top:8px;line-height:1.9;font-size:12.5px;border-top:1px solid var(--line);padding-top:8px"><b>محتاج قرارك:</b> '+esc(syncFieldLabel(f0))+' مختلف — هنا <b class="num">'+esc(syncFieldVal(f0.here))+'</b> وفي النسخة التانية <b class="num">'+esc(syncFieldVal(f0.there))+'</b>'
      +(cl.fields.length>1?' <small style="color:var(--mute)">(وفي '+(cl.fields.length-1)+' غيرها)</small>':'')
      +'<div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">'
      +'<button class="sec" data-cfh="1" style="width:auto;display:inline-block;padding:4px 12px;font-size:12px">استخدم اللي هنا</button>'
      +'<button class="sec" data-cft="1" style="width:auto;display:inline-block;padding:4px 12px;font-size:12px">استخدم اللي في النسخة التانية</button>'
      +'<button class="sec" data-cbh="1" style="width:auto;display:inline-block;padding:2px 9px;font-size:11.5px">إخفاء</button></div>'
      +'<div style="margin-top:6px;font-size:11px;color:var(--mute)">مفيش حاجة اتغيرت ولا اتشالت، والمزامنة شغالة. النسخة التانية محفوظة في ملف '+esc(cf.name)+'</div></div>';
   } else if(m){
    var here=(m.gone==='here');
    h+='<div style="margin-top:8px;line-height:1.9;font-size:12.5px;border-top:1px solid var(--line);padding-top:8px">'
      +'<b>محتاج قرارك:</b> '+(here?'حاجة اتحذفت من الجهاز ده واتعدلت في الجهاز التاني':'حاجة اتحذفت من الجهاز التاني واتعدلت هنا')+' — '+syncRowLabel(m)
      +(cf.missing.length>1?' <small style="color:var(--mute)">(وفي '+(cf.missing.length-1)+' غيرها)</small>':'')
      +'<div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">'
      +'<button class="sec" data-cbr="1" style="width:auto;display:inline-block;padding:4px 12px;font-size:12px">'+(here?'رجّعها':'سيبها زي ما هي')+'</button>'
      +'<button class="sec" data-cbd="1" style="width:auto;display:inline-block;padding:4px 12px;font-size:12px">'+(here?'سيبها متمسوحة':'امسحها')+'</button>'
      +'<button class="sec" data-cbh="1" style="width:auto;display:inline-block;font-size:11.5px;padding:2px 9px">إخفاء</button></div>'
      +'<div style="margin-top:6px;font-size:11px;color:var(--mute)">النسخة التانية محفوظة في ملف '+esc(cf.name)+'</div></div>';
   }else{
    h+='<div style="margin-top:8px;line-height:1.8;font-size:12px;border-top:1px solid var(--line);padding-top:8px">آخر تعارض: النسخة التانية محفوظة في ملف <span class="fn">'+esc(cf.name)+'</span>. <button class="sec" data-cbh="1" style="font-size:11.5px;padding:2px 9px;margin-inline-start:6px">إخفاء</button></div>';
   }
  }
 }
 box.innerHTML=h;
 var cyh=box.querySelector('[data-cyh]');
 if(cyh)cyh.onclick=function(){syncPickClash('here')};
 var cyt=box.querySelector('[data-cyt]');
 if(cyt)cyt.onclick=function(){syncPickClash('there')};
 var cfh=box.querySelector('[data-cfh]');
 if(cfh)cfh.onclick=function(){syncPickFields('here')};
 var cft=box.querySelector('[data-cft]');
 if(cft)cft.onclick=function(){syncPickFields('there')};
 var cbtn=box.querySelector('[data-cbh]');
 if(cbtn)cbtn.onclick=function(){var c=syncStatus&&syncStatus.conflict;if(c&&c.name)syncHideConflict(c.name);syRender()};
 var cbr=box.querySelector('[data-cbr]');
 if(cbr)cbr.onclick=function(){var c=syncStatus&&syncStatus.conflict;if(c&&c.missing&&c.missing[0])syncSettle(c.missing[0],true)};
 var cbd=box.querySelector('[data-cbd]');
 if(cbd)cbd.onclick=function(){var c=syncStatus&&syncStatus.conflict;if(c&&c.missing&&c.missing[0])syncSettle(c.missing[0],false)};
 var b=document.getElementById('syConnect');if(b)b.style.display=(cfgd&&!conn)?'':'none';
 var t=document.getElementById('syOn');if(t){t.checked=conn&&syncIsOn();t.disabled=!conn}
 var n=document.getElementById('syNow');if(n)n.style.display=conn?'':'none';
 var o=document.getElementById('syOff');if(o)o.style.display=conn?'':'none';
}

/* ===== شاشة حل التعارض وسجل المزامنة (المرحلتين 2 و3) ===== */
function opsFieldName(c){
 if(c.kind==='dup-name')return 'حسابين جداد بنفس الاسم';
 var M={amount:'المبلغ',term:'مدة السداد',name:'الاسم',phone:'التليفون',rep:'المندوب',memo:'الملاحظة',date:'التاريخ',no:'الرقم',note:'ملاحظة الحركة',grace:'مدة السماح',pm:'طريقة الدفع',tu:'وحدة المدة'};
 return (M[c.field]||c.field||'الحقل')+(c.kind==='del-edit'?' — حذف ضد تعديل':'');
}
function opsValText(v){
 if(v===null||v===undefined)return 'محذوف';
 if(typeof v==='object')return 'سجل كامل';
 return String(v);
}
function opsNumericField(f){return f==='amount'||f==='term'||f==='grace'}
function opsConflictDialog(){
 var list=(syncEngine&&syncEngine.conflicts)?syncEngine.conflicts():[];
 if(!list.length){notify('مفيش تعارض مستني قرار');return}
 var h='<div style="color:var(--mute);font-size:12.5px;line-height:1.8;margin-bottom:8px">التعارضات دي حصلت لأن الجهازين عدّلوا نفس الحاجة قبل ما يشوفوا بعض. مفيش حاجة اتغيرت من نفسها — اختار القيمة الصح، والقرار هيوصل للجهاز التاني فورًا.</div>';
 list.forEach(function(c,i){
  h+='<div class="card np" style="margin-bottom:10px;padding:10px">'
   +'<div style="font-weight:600">'+esc(c.accName||'—')+(c.rowName?' — '+esc(c.rowName):'')+'</div>'
   +'<div style="font-size:12.5px;color:var(--mute)">'+esc(opsFieldName(c))+'</div>'
   +'<div style="font-size:12.5px;margin-top:6px">الأصلي: <b class="num">'+esc(opsValText(c.original))+'</b></div>'
   +'<div style="font-size:12.5px">'+esc(c.devA)+': <b class="num">'+esc(opsValText(c.valA))+'</b> <small style="color:var(--mute)">'+esc(syTime(c.tsA))+'</small></div>'
   +'<div style="font-size:12.5px">'+esc(c.devB)+': <b class="num">'+esc(opsValText(c.valB))+'</b> <small style="color:var(--mute)">'+esc(syTime(c.tsB))+'</small></div>'
   +'<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">'
   +'<button class="sec" data-oa="'+i+'" style="width:auto;padding:4px 10px;font-size:12px">قيمة '+esc(c.devA)+'</button>'
   +'<button class="sec" data-ob="'+i+'" style="width:auto;padding:4px 10px;font-size:12px">قيمة '+esc(c.devB)+'</button>';
  if(c.kind==='dup-name')h+='<button class="sec" data-om="'+i+'" style="width:auto;padding:4px 10px;font-size:12px">ادمج الحسابين</button><button class="sec" data-ok="'+i+'" style="width:auto;padding:4px 10px;font-size:12px">سيبهم الاتنين</button>';
  else h+='<input id="opsc'+i+'" placeholder="أو اكتب القيمة" style="width:120px;display:inline-block"><button class="sec" data-oc="'+i+'" style="width:auto;padding:4px 10px;font-size:12px">استخدمها</button>';
  h+='</div></div>';
 });
 dlg('حل التعارض',h,[['تمام','']],true);
}
function opsLogDialog(){
 var lines=(syncEngine&&syncEngine.log)?syncEngine.log():[];
 var res=(syncEngine&&syncEngine.resolutions)?syncEngine.resolutions():[];
 var h='<div style="font-size:12.5px;line-height:1.9"><b>آخر عمليات المزامنة</b><div style="max-height:34vh;overflow:auto">'
  +(lines.length?lines.slice(-60).reverse().map(function(x){return '<div>'+esc(syTime(x.ts))+' — '+esc(x.text)+'</div>'}).join(''):'<div style="color:var(--mute)">لسه مفيش عمليات</div>')
  +'</div>';
 h+='<div style="margin-top:10px"><b>قرارات التعارض</b><div style="max-height:26vh;overflow:auto">'
  +(res.length?res.slice(-30).reverse().map(function(r){
     var ch=r.choice==='merge'?'دمج الحسابين':r.choice==='keep'?'إبقاء الاتنين':r.choice==='a'?'قيمة '+esc(r.by||''):r.choice==='b'?'قيمة الجهاز التاني':(r.value!=null?'قيمة يدوية: '+esc(String(r.value)):'قرار');
     return '<div>'+esc(syTime(r.t))+' — '+esc(r.acc||'')+(r.row?' / '+esc(r.row):'')+' — '+esc(opsFieldName(r))+' — '+ch+'</div>';
    }).join(''):'<div style="color:var(--mute)">مفيش قرارات لسه</div>')
  +'</div></div>';
 dlg('سجل المزامنة',h,[['تمام','']],true);
}
document.addEventListener('click',function(e){
 var t=e.target;
 if(!t)return;
 if(t.id==='opsResolve'){e.preventDefault();opsConflictDialog();return}
 if(t.id==='opsLogBtn'){e.preventDefault();opsLogDialog();return}
 var k=t.closest&&t.closest('[data-oa],[data-ob],[data-oc],[data-om],[data-ok]');
 if(!k)return;
 var list=(syncEngine&&syncEngine.conflicts)?syncEngine.conflicts():[];
 var idx=k.hasAttribute('data-oa')?+k.getAttribute('data-oa'):k.hasAttribute('data-ob')?+k.getAttribute('data-ob'):k.hasAttribute('data-oc')?+k.getAttribute('data-oc'):k.hasAttribute('data-om')?+k.getAttribute('data-om'):+k.getAttribute('data-ok');
 var c=list[idx];if(!c||!syncEngine||!syncEngine.resolve)return;
 e.preventDefault();
 if(k.hasAttribute('data-oa')){syncEngine.resolve(c.id,'a');toast('اتحل التعارض')}
 else if(k.hasAttribute('data-ob')){syncEngine.resolve(c.id,'b');toast('اتحل التعارض')}
 else if(k.hasAttribute('data-oc')){
  var el=document.getElementById('opsc'+idx),v=el?String(el.value).trim():'';
  if(v===''){notify('اكتب القيمة الأول');return}
  syncEngine.resolve(c.id,'custom',opsNumericField(c.field)?Number(v):v);toast('اتحل التعارض');
 }
 else if(k.hasAttribute('data-om')){syncEngine.resolve(c.id,'merge');toast('اتدمج الحسابين')}
 else {syncEngine.resolve(c.id,'keep');toast('سابتهم الاتنين')}
 dclose();syRender();
 setTimeout(function(){var l=(syncEngine&&syncEngine.conflicts)?syncEngine.conflicts():[];if(l.length)opsConflictDialog()},300);
});

function syncBoot(){
 var ttl=document.getElementById('syTitle'),c=document.getElementById('syConnect'),nt=document.getElementById('syNote');
 if(ttl)ttl.textContent='مزامنة Google Drive';
 if(c){c.onclick=syncConnect;c.textContent='الاتصال بحساب '+(syncGoogle?'Google':'Microsoft')}
 if(nt)nt.textContent='الملف بيتحفظ جوه Google Drive في مجلد «حسابات الصيدلية». البرنامج بيشوف بس الملفات اللي عملها بنفسه.';
 var s=document.getElementById('syOn');if(s)s.onchange=function(){
  if(s.checked){syncSetOn(true);syncGesture();syncStart().then(function(ok){if(!ok)syRender()})}
  else{syncSetOn(false);if(syncEngine)syncEngine.setEnabled(false);syRender()}
 };
 var n=document.getElementById('syNow');if(n)n.onclick=syncNow;
 var rf=document.getElementById('syncRefresh');if(rf)rf.onclick=syncRefreshNow;
 var o=document.getElementById('syOff');if(o)o.onclick=syncDisconnect;
 syRender();
 if(!syncBridge&&window.PharmacySync&&syncIsConfigured()){
  if(syncGoogle)return;
  syncMakeAuth().complete().then(function(acc){
   if(!acc)return;
   syncAccount=acc;syncSetOn(true);
   if(!document.body.classList.contains('locked'))syncStart().then(function(){syRender()});
  }).catch(function(e){notify('تعذر إكمال تسجيل الدخول: '+((e&&e.message)||e))});
 }
 window.addEventListener('online',function(){if(syncEngine&&syncEngine.enabled)try{syncEngine.resume()}catch(e){}});
 document.addEventListener('visibilitychange',function(){
  if(!syncEngine||!syncEngine.enabled)return;
  try{if(document.hidden)syncEngine.pause();else syncEngine.resume()}catch(e){}
 });
}

showLoadBanner();
if(!window.pharmacyDB&&location.protocol!=='file:'&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(function(){console.warn('Offline cache is not ready')});
}
bkInit();
try{syncBoot()}catch(e){}
render();
try{usersAdopt();if(auth)usersPush()}catch(e){}
if(auth&&sessOk())unlock();else showLock(auth?'login':'setup');
/* ===== hint bubble: anchored to its trigger, flipped to stay on screen, never drawn over the data ===== */
(function(){
 var box=null,cur=null,GAP=7,PAD=8;
 function layer(){if(box&&box.isConnected)return box;box=document.createElement('div');box.id='tipBox';box.setAttribute('role','tooltip');document.body.appendChild(box);return box}
 function find(el){
  if(!el||!el.closest)return null;
  var h=el.closest('[data-tip]'),t=h?h.getAttribute('data-tip'):'';
  return t?{el:h,text:t}:null}
 function hide(){
  cur=null;if(box){box.classList.remove('on');box.textContent=''}}
 function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
 function place(el,b){
  var vw=window.innerWidth||document.documentElement.clientWidth,vh=window.innerHeight||document.documentElement.clientHeight;
  var r=el.getBoundingClientRect();
  /* the trigger's own block (its stat card or its table cell) is what the bubble must not cover */
  var blk=el.closest('.stat')||el.closest('th')||el.closest('td')||el;
  var br=blk.getBoundingClientRect(),bw=b.offsetWidth,bh=b.offsetHeight;
  var cx=r.left+r.width/2-bw/2,cy=r.top+r.height/2-bh/2;
  var above={left:cx,top:br.top-GAP-bh,room:br.top-GAP-PAD};
  var below={left:cx,top:br.bottom+GAP,room:vh-PAD-br.bottom-GAP};
  var left={left:br.left-GAP-bw,top:cy,room:br.left-GAP-PAD};
  var right={left:br.right+GAP,top:cy,room:vw-PAD-br.right-GAP};
  var pick=null;
  if(above.room>=0)pick=above;                       /* above the block: never touches the numbers */
  else if(below.room>=0)pick=below;
  else if(left.room>=0&&bw<=vw-2*PAD)pick=left;
  else if(right.room>=0&&bw<=vw-2*PAD)pick=right;
  else{pick=[above,below,left,right].sort(function(a,c){return c.room-a.room})[0]}
  b.style.left=Math.round(clamp(pick.left,PAD,Math.max(PAD,vw-PAD-bw)))+'px';
  b.style.top=Math.round(clamp(pick.top,PAD,Math.max(PAD,vh-PAD-bh)))+'px'}
 function show(h){
  if(!h||!h.text)return;
  if(cur&&cur.el===h.el&&box&&box.classList.contains('on'))return;
  hide();
  var el=h.el;
  var b=layer();b.textContent=h.text;b.classList.add('on');cur=h;place(el,b)}
 document.addEventListener('pointerover',function(e){var h=find(e.target);if(h)show(h);else if(cur&&!cur.el.contains(e.target))hide()},true);
 document.addEventListener('pointerout',function(e){if(cur&&cur.el.contains(e.target)&&!(e.relatedTarget&&cur.el.contains(e.relatedTarget)))hide()},true);
 document.addEventListener('focusin',function(e){var h=find(e.target);if(h)show(h)},true);
 document.addEventListener('focusout',function(e){if(cur&&cur.el.contains(e.target))hide()},true);
 document.addEventListener('click',function(){hide()},true);
 document.addEventListener('keydown',function(e){if(e.key==='Escape')hide()},true);
 window.addEventListener('scroll',function(){hide()},{capture:true,passive:true});
 window.addEventListener('resize',function(){hide()});
 window.addEventListener('beforeprint',function(){hide()});
})();

/* 5.1.1: تنقّل حقيقي واحد — قائمة جانبية (كمبيوتر) وشريط سفلي + ورقة أفعال (موبايل) */
function paintRail(){
 var u=document.getElementById('railUser'),uc=document.getElementById('usrChip');
 if(u&&uc&&uc.textContent.trim())u.textContent=uc.textContent.trim();
 var dot=document.getElementById('railSyncDot'),tx=document.getElementById('railSyncTxt'),btn=document.getElementById('railSyncBtn');
 if(!tx)return;
 var on=false;try{on=typeof syncIsConfigured==='function'&&syncIsConfigured()&&syncIsOn()&&!!syncAccount}catch(e){}
 if(!on){tx.textContent='المزامنة مش متصلة';if(dot)dot.style.background='#8aa79d';if(btn)btn.style.display='none';return}
 if(btn)btn.style.display='';
 var p=(typeof syncStatus!=='undefined'&&syncStatus&&syncStatus.phase)||'idle';
 var M={syncing:['بيتم التزامن','#f2b25c'],ok:['متزامن','#34d399'],offline:['مفيش نت','#f2b25c'],
        auth:['محتاج تسجيل دخول','#f2b25c'],choice:['محتاج اختيارك','#f2b25c'],
        conflict:['فيه تعارض مستني قرارك','#f2b25c'],error:['المزامنة واقفة','#ff8a7a'],idle:['جاهز للمزامنة','#a9d8c8']};
 var m=M[p]||M.idle;tx.textContent=m[0];if(dot)dot.style.background=m[1]}
function panelSync(){
 var open=sp.style.display==='block'||alp.style.display==='block';
 document.body.classList.toggle('panel-open',open);
 document.querySelectorAll('[data-appnav="set"]').forEach(function(x){x.classList.toggle('on',sp.style.display==='block')});
 document.querySelectorAll('[data-appnav="al"]').forEach(function(x){x.classList.toggle('on',alp.style.display==='block')})}
document.body.appendChild(sp);document.body.appendChild(alp);
new MutationObserver(panelSync).observe(sp,{attributes:true,attributeFilter:['style']});
new MutationObserver(panelSync).observe(alp,{attributes:true,attributeFilter:['style']});
var _scrim=document.getElementById('panelScrim');
if(_scrim)_scrim.onclick=function(){sp.style.display='none';alp.style.display='none'};
function appNav(k,e){
 if(e)e.stopPropagation();
 closeSheet();
 if(k==='set'){sb.click();panelSync();return}
 if(k==='al'){alb.click();panelSync();return}
 if(k==='help'){document.getElementById('helpBtn').click();return}
 if(k==='search'){gSearch();return}
 if(k==='out'){document.getElementById('logout').click();return}
 if(k==='accs'){document.getElementById('sideBtn').click();return}
 sp.style.display='none';alp.style.display='none';
 if(k==='sum'||k==='day'){db.sel=null;editId=null;from=to='';tab='st';htab=k;if(k==='day')hday=today();render();window.scrollTo(0,0);return}
 if(db.sel||(htab!=='co'&&htab!=='ot')){htab='co';goHome()}else render();
 window.scrollTo(0,0)}
document.querySelectorAll('[data-appnav]').forEach(function(b){b.onclick=function(e){appNav(b.dataset.appnav,e)}});
var _sb2=document.getElementById('searchBtn');if(_sb2)_sb2.onclick=function(e){e.stopPropagation();gSearch()};
var _rsb=document.getElementById('railSyncBtn');
if(_rsb)_rsb.onclick=function(e){e.stopPropagation();var r=document.getElementById('syncRefresh');if(r)r.click();else notify('المزامنة مش متصلة')};
/* ورقة الأفعال السريعة: نفس أفعال البرنامج الحقيقية حسب السياق */
var ACTIC={
 inv:'<svg viewBox="0 0 24 24"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 7h8M8 11h8M8 15h5"/></svg>',
 pay:'<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>',
 ret:'<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
 sup:'<svg viewBox="0 0 24 24"><path d="M2 21a8 8 0 0 1 13.3-6"/><circle cx="10" cy="8" r="5"/><path d="M19 16v6M22 19h-6"/></svg>',
 oth:'<svg viewBox="0 0 24 24"><path d="M20 20a2 2 0 0 0 2-2V8l-7-6H6a2 2 0 0 0-2 2v3"/><path d="M14 2v5h5M3 13h6M6 10v6"/><path d="M2 17a2 2 0 0 0 2 2h16"/></svg>',
 quick:'<svg viewBox="0 0 24 24"><path d="M13 2 3 14h7l-1 8 10-12h-7z"/></svg>'};
function closeSheet(){var s=document.getElementById('actSheet');if(s)s.classList.remove('open')}
function openSheet(){
 var s=document.getElementById('actSheet'),box=document.getElementById('actActs'),ttl=document.getElementById('actTitle');
 if(!s||!box)return;
 var a=acc(),acts=[];
 if(a){
  ttl.textContent='تسجيل في حساب '+a.name;
  acts=[['inv','+ فاتورة','فاتورة جديدة للحساب ده'],['pay','+ دفع','دفعة جديدة للحساب ده'],
        ['ret','+ مرتجع','مرتجع جديد للحساب ده'],['quick','إدخال سريع','عدة فواتير مرة واحدة']];
 }else{
  ttl.textContent='إضافة سريعة';
  acts=[['inv','+ فاتورة','تختار الحساب وتسجل'],['pay','+ دفع','تختار الحساب وتسجل'],
        ['sup','+ مورد جديد','حساب مورد جديد'],['oth','+ حساب جديد','حساب أخرى جديد']];
 }
 box.innerHTML=acts.map(function(x){
  return '<button type="button" class="act" data-act2="'+x[0]+'"><span class="ic">'+ACTIC[x[0]]+'</span>'+x[1]+'<small>'+x[2]+'</small></button>'}).join('');
 box.querySelectorAll('[data-act2]').forEach(function(b){b.onclick=function(){
  var k=b.dataset.act2;closeSheet();
  if(k==='sup'||k==='oth'){openAddAcc(k);return}
  if(k==='quick'){openQuick();return}
  if(acc()){setType(k);var amt=document.getElementById('fAmt'),en=document.getElementById('entry');
   if(en)en.scrollIntoView({block:'center'});if(amt)setTimeout(function(){amt.focus()},250);return}
  openQuickTx(k)}});
 s.classList.add('open')}
var _fab=document.getElementById('fabAdd');
if(_fab)_fab.onclick=function(e){e.stopPropagation();openSheet()};
var _sheet=document.getElementById('actSheet');
if(_sheet)_sheet.onclick=function(e){if(e.target===_sheet)closeSheet()};
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeSheet()});
/* 6.0.1: تصغير/تكبير القائمة الجانبية على الكمبيوتر، والاسم فوق يفضل ظاهر */
var _railT=document.getElementById('railToggle');
function applyRailMini(mini){
 document.body.classList.toggle('railmini',!!mini);
 if(_railT){_railT.setAttribute('aria-expanded',mini?'false':'true');
  _railT.title=mini?'تكبير القائمة الجانبية':'تصغير القائمة الجانبية';
  var lb=_railT.querySelector('span');if(lb)lb.textContent=mini?'تكبير القائمة':'تصغير القائمة'}
 document.querySelectorAll('.railbtn[data-appnav]').forEach(function(b){
  var t=b.querySelector('span:not(.rbadge)');if(t&&t.textContent.trim())b.title=t.textContent.trim()})}
var _railMini=false;try{_railMini=localStorage.getItem('pharmacy-rail-mini')==='1'}catch(e){}
applyRailMini(_railMini);
if(_railT)_railT.onclick=function(e){e.stopPropagation();_railMini=!_railMini;
 try{localStorage.setItem('pharmacy-rail-mini',_railMini?'1':'0')}catch(err){}
 applyRailMini(_railMini)};
paintRail();
})();
