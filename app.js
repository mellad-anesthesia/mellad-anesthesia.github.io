(function(){
"use strict";
var PASS=60, PER=50, NAME="Mellad Anesthesia";
var TRACKS={technician:{ar:"فني تخدير",en:"Anaesthesia Technician"},technologist:{ar:"تقني / أخصائي تخدير",en:"Anaesthesia Technologist"}};
var ORD={easy:0,medium:1,hard:2};
var KEY="melladAnesthesiaV1";
var mem=null;
function load(){
  try{var r=(window.__store?window.__store.get():localStorage.getItem(KEY));if(r){var p=JSON.parse(r);if(p&&typeof p==="object")return p;}}catch(e){}
  return {};
}
var S=load(); if(!S.best)S.best={}; 
function save(){try{var s=JSON.stringify(S);if(window.__store)window.__store.set(s);else localStorage.setItem(KEY,s);}catch(e){}}
var Q=window.QUESTIONS||[];
function levels(track){
  var qs=Q.filter(function(q){return q.track===track}).sort(function(a,b){return (ORD[a.difficulty]-ORD[b.difficulty])||(a.id<b.id?-1:1)});
  var out=[];for(var i=0;i<qs.length;i+=PER)out.push(qs.slice(i,i+PER));return out;
}
function best(t,l){return (S.best[t]||{})[l];}
function unlocked(t,l){return l===0||(best(t,l-1)!==undefined&&best(t,l-1)>=PASS);}
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function toast(m){var t=$("toast");t.textContent=m;t.classList.add("show");setTimeout(function(){t.classList.remove("show")},2200);}
function show(v){
  document.querySelectorAll(".view").forEach(function(e){e.classList.remove("active")});
  $("view-"+v).classList.add("active"); window.scrollTo(0,0);
}
var track=S.track||"technician", EX=null;
function home(){
  $("tbName").textContent=NAME;
  var L=levels(track), h="";
  var tabs='<div class="trackgrid">';
  Object.keys(TRACKS).forEach(function(k){
    tabs+='<button class="trackcard'+(k===track?(k==="technician"?" sel1":" sel2"):"")+'" data-t="'+k+'"><div class="t">'+TRACKS[k].ar+'</div><div class="small muted en" dir="ltr">'+TRACKS[k].en+'</div></button>';
  });
  tabs+='</div>';
  var done=0;L.forEach(function(_,i){var b=best(track,i);if(b!==undefined&&b>=PASS)done++;});
  h+=tabs+'<div class="card"><b>تقدمك: '+done+' من '+L.length+' مستويات</b><div class="progressbar"><i style="width:'+(done/L.length*100)+'%"></i></div><div class="small muted">درجة النجاح '+PASS+'% — انجح بالمستوى حتى ينفتح اللي بعده</div></div>';
  L.forEach(function(qs,i){
    var u=unlocked(track,i),b=best(track,i),ok=b!==undefined&&b>=PASS;
    h+='<div class="card roundcard'+(u?"":" locked")+'"><div class="roundnum">'+(u?(i+1):"🔒")+'</div><div class="grow"><b>المستوى '+(i+1)+'</b><div class="small muted">'+qs.length+' سؤال'+(b!==undefined?' — أفضل نتيجة: '+b+'%'+(ok?' ✅':''):'')+'</div></div>'
      +'<button class="btn '+(u?"":"ghost")+'" data-l="'+i+'"'+(u?"":" disabled")+'>'+(u?(b!==undefined?"إعادة":"ابدأ"):"مقفل")+'</button></div>';
  });
  $("homeBody").innerHTML=h;
  document.querySelectorAll("#homeBody [data-t]").forEach(function(b){b.onclick=function(){track=b.getAttribute("data-t");S.track=track;save();home();};});
  document.querySelectorAll("#homeBody [data-l]").forEach(function(b){b.onclick=function(){start(parseInt(b.getAttribute("data-l"),10));};});
  show("home");
}
function start(l){
  var qs=levels(track)[l].slice();
  EX={l:l,qs:qs,ans:{},idx:0};
  renderQ();show("quiz");
}
function renderQ(){
  var q=EX.qs[EX.idx],letters=["A","B","C","D"],a=EX.ans[q.id];
  $("qCount").textContent="المستوى "+(EX.l+1)+" — سؤال "+(EX.idx+1)+" من "+EX.qs.length;
  $("qProg").style.width=(EX.idx/EX.qs.length*100)+"%";
  $("qText").textContent=q.q;$("qAr").textContent=q.ar;
  var h="";
  q.options.forEach(function(op,i){
    h+='<button class="opt'+(a===i?" sel":"")+'" data-i="'+i+'"><span class="letter en">'+letters[i]+'</span><span><span class="en" dir="ltr">'+esc(op)+'</span><span class="oar">'+esc(q.optionsAr[i]||"")+'</span></span></button>';
  });
  $("qOpts").innerHTML=h;
  document.querySelectorAll("#qOpts .opt").forEach(function(b){b.onclick=function(){EX.ans[q.id]=parseInt(b.getAttribute("data-i"),10);renderQ();};});
  var last=EX.idx===EX.qs.length-1;
  $("prevQ").disabled=EX.idx===0;
  $("nextQ").textContent=last?"إنهاء وتسليم ✓":"التالي";
  var d="";EX.qs.forEach(function(x,i){d+='<button class="dot'+(EX.ans[x.id]!==undefined?" done":"")+(i===EX.idx?" cur":"")+'" data-d="'+i+'" aria-label="'+(i+1)+'"></button>';});
  $("qDots").innerHTML=d;
  document.querySelectorAll("#qDots .dot").forEach(function(b){b.onclick=function(){EX.idx=parseInt(b.getAttribute("data-d"),10);renderQ();};});
}
function finish(){
  var n=EX.qs.length,c=0;EX.qs.forEach(function(q){if(EX.ans[q.id]===q.answer)c++;});
  var pct=Math.round(c/n*100),un=EX.qs.filter(function(q){return EX.ans[q.id]===undefined}).length;
  if(!S.best[track])S.best[track]={};
  var old=S.best[track][EX.l];
  if(old===undefined||pct>old)S.best[track][EX.l]=pct;
  save();
  var pass=pct>=PASS,total=levels(track).length,h="";
  h+='<div class="card" style="text-align:center"><div style="font-size:54px">'+(pass?"🎉":"💪")+'</div><div style="font-size:34px;font-weight:900">'+pct+'%</div><div>'+c+' صحيح من '+n+(un?' ('+un+' بلا إجابة)':'')+'</div><b style="display:block;margin-top:8px;color:'+(pass?"var(--leaf)":"var(--coral)")+'">'+(pass?"ناجح ✅":"لم تنجح — تحتاج "+PASS+"%")+'</b>'
    +'<div class="small muted" style="margin-top:6px">'+(pass?(EX.l+1<total?"انفتح المستوى "+(EX.l+2)+" 🔓":"خلّصت كل المستويات 🏆"):"أعد المستوى حتى ينفتح اللي بعده")+'</div></div>';
  h+='<h3 style="margin:14px 0 8px">مراجعة الأسئلة</h3>';
  var L=["A","B","C","D"];
  EX.qs.forEach(function(q,i){
    var a=EX.ans[q.id],ok=a===q.answer;
    h+='<div class="card"><div class="small muted">سؤال '+(i+1)+' '+(ok?"✅":"❌")+'</div><div class="qtext en" dir="ltr" style="text-align:left">'+esc(q.q)+'</div><div class="qar">'+esc(q.ar)+'</div>'
      +'<div class="small">إجابتك: <b class="en">'+(a===undefined?"—":L[a]+") "+esc(q.options[a]))+'</b></div>'
      +(ok?'':'<div class="small">الصحيح: <b class="en">'+L[q.answer]+') '+esc(q.options[q.answer])+'</b></div>')
      +'<div class="rationale'+(ok?"":" bad")+'"><div class="ren en" dir="ltr" style="text-align:left">'+esc(q.rationaleEn)+'</div><div class="rar">'+esc(q.rationaleAr)+'</div></div></div>';
  });
  $("resultBody").innerHTML=h;show("result");
}
$("prevQ").onclick=function(){if(EX&&EX.idx>0){EX.idx--;renderQ();}};
$("nextQ").onclick=function(){
  if(!EX)return;
  if(EX.idx<EX.qs.length-1){EX.idx++;renderQ();return;}
  var un=EX.qs.filter(function(q){return EX.ans[q.id]===undefined}).length;
  if(un&&!window.__confirmed){window.__confirmed=true;toast("باقي "+un+" أسئلة بلا إجابة — اضغط مرة ثانية للتسليم");setTimeout(function(){window.__confirmed=false},4000);return;}
  window.__confirmed=false;finish();
};
$("quitQuiz").onclick=function(){EX=null;home();};
$("backHome").onclick=function(){EX=null;home();};
home();
/* install prompt */
var dp=null;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();dp=e;if(!localStorage.getItem("melladNoInstall"))$("installBar").classList.remove("hidden");});
if($("installYes"))$("installYes").onclick=function(){if(dp){dp.prompt();dp=null;}$("installBar").classList.add("hidden");};
if($("installNo"))$("installNo").onclick=function(){try{localStorage.setItem("melladNoInstall","1")}catch(e){}$("installBar").classList.add("hidden");};
})();
