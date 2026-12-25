/* ================= v4 апп: төлөв, 3 шаттай тест, алдааны дэвтэр, загвар шалгалт, тооцоо ================= */
const KEY="cfsp-7day-v2",VER=3,PASS=.8;
let S={view:"plan",day:1,tab:{},start:null,exam:null,done:{},prac:{},quiz:{},en:true};
let hadData=false;
try{const r=JSON.parse(localStorage.getItem(KEY)||"null");if(r&&typeof r==="object"){S=Object.assign(S,r);hadData=true;}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
const isObj=x=>x&&typeof x==="object"&&!Array.isArray(x);
(function init(){
  ["tab","done","prac","quiz","mb","ts","seen","rules","st","cs"].forEach(k=>{if(!isObj(S[k]))S[k]={};});
  if(!isObj(S.stg))S.stg={};if(!isObj(S.stg.best))S.stg.best={};
  if(!isObj(S.mock))S.mock={};if(!Array.isArray(S.mock.hist))S.mock.hist=[];
  if(typeof S.mastered!=="number")S.mastered=0;
  if(!(S.ver>=VER)){ /* v3 ба түүнээс өмнөх явцыг шилжүүлэх */
    DAYS.forEach(d=>{const q=S.quiz["d"+d.n];if(!d.mock&&q&&q.best!=null){S.st[d.n]=S.st[d.n]||{};S.st[d.n][1]={best:q.best,pass:q.best>=PASS,hist:(q.hist||[q.best]).slice(-12)};}});
    if(S.quiz.mock)(S.quiz.mock.hist||[]).forEach(s=>S.mock.hist.push({s,old:1}));
    S.quiz={};S.stg.cur=null;S.rv=null;S.note=hadData?1:0;S.ver=VER;
    if(!["plan","day","stages","review","topics"].includes(S.view))S.view="plan";
    save();
  }
  Object.keys(S.mb).forEach(id=>{if(!idOk(id))delete S.mb[id];});
  if(S.rv&&!S.rv.done&&(!Array.isArray(S.rv.q)||!S.rv.cur))S.rv=null;
  if(!(S.day>=1&&S.day<=DAYS.length)){S.view="plan";S.day=1;}
})();
function idOk(id){const p=id.split(":");return p[0]==="g"?!!GEN[p[1]]:!!(DAYS[p[1]-1]&&DAYS[p[1]-1].quiz[p[2]]);}

/* ---------- туслах ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const mn=x=>Array.isArray(x)?x[0]:x;
const bi=x=>Array.isArray(x)?(x[0]===x[1]?x[0]:`${x[0]}<div class="en" lang="en">${x[1]}</div>`):x;
const inl=x=>Array.isArray(x)?(x[0]===x[1]?x[0]:`${x[0]}<span class="ensub" lang="en">${x[1]}</span>`):x;
const tx=(x,lang)=>lang==="en"&&Array.isArray(x)?`<span lang="en">${x[1]}</span>`:inl(x);
const optTx=(o,lang)=>esc(!Array.isArray(o)?o:lang==="en"?o[1]:S.en?o[0]+" / "+o[1]:o[0]);
const hm=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return !h?`${r}м`:r?`${h}ц ${r}м`:`${h}ц`;};
const hdec=m=>(Math.round(m/6)/10).toString();
const pc=x=>Math.round(x*100)+"%";
/* 2.5e-3, 2.5×10^-3, 2.5·10⁻³, 10⁻³, 0,0025, кирилл е/х-г хүлээн авна. "10,000" хоёр янзаар уншигдаж болох тул хоёуланг шалгана */
function parseNums(v){
  if(v==null)return [];
  let s=String(v).trim().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>"^"+[...m].map(c=>SUPS.indexOf(c)).join("")).replace(/⁻\^?/g,"^-").replace(/[−–]/g,"-").replace(/[\s  ']/g,"").replace(/[еЕE]/g,"e").replace(/%$/,"");
  s=s.replace(/[×xXхХ*·]10\^?(?=[-+]?\d)/,"e").replace(/^([-+]?)10\^/,"$11e");
  if(s==="")return [];
  const c=[s.replace(",",".")];if(/^[1-9]\d{0,2}(,\d{3})+$/.test(s))c.unshift(s.replace(/,/g,""));
  return c.map(Number).filter(n=>isFinite(n));
}
const parseNum=v=>{const n=parseNums(v);return n.length?n[0]:NaN;};
const numOk=(a,tol,v)=>parseNums(v).some(n=>Math.abs(n-a)<=Math.abs(a)*tol+1e-15);
const val=n=>n>=.1&&n<1e5?String(+n.toFixed(n<10?3:n<1000?1:0)):n===0?"0":sci(n);
const fmt=val;
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const range=n=>Array.from({length:n},(_,i)=>i);
const getQ=(d,i)=>DAYS[d-1].quiz[i];
const partOk=(p,v)=>p.o?String(v)===String(p.a):numOk(p.a,p.tol,v);
const tday=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const dnum=s=>Math.floor(Date.parse(s+"T00:00:00Z")/864e5);
function todayIdx(){if(!S.start)return null;const d=tday()-dnum(S.start)+1;return d<1?0:d>7?8:d;}
const DISC=["Энд байгаа асуултууд <b>албан ёсны шалгалтын асуулт биш</b>. IEC 61508/61511-ийн сэдвээр сургалтын зорилгоор зохиосон. Энэ курс exida, CFSE-тэй холбоогүй бөгөөд гэрчилгээ олгохгүй. Нэг сангаар давтвал дүн бодит бэлтгэлээс өндөр гардаг тул албан ёсны жишиг материалаар давхар шалгаарай.","These are <b>not official exam questions</b>. They were written for training on IEC 61508/61511 topics. This course is not affiliated with exida or CFSE and gives no certificate. Repeating one bank inflates your score, so also check yourself with official practice material."];
const discHTML=()=>`<div class="disc">${inl(DISC)}</div>`;

/* ---------- хугацааг үгийн тооноос ---------- */
const RATE={mn:75,en:130,tbl:40};
const wc=h=>String(h).replace(/<[^>]+>/g," ").split(/\s+/).filter(Boolean).length;
function wordsOf(l,key){let m=0,e=0,t=0,ex=0;
  const slow=h=>{let n=0;const r=String(h).replace(/<div class=['"]formula['"]>[\s\S]*?<\/div>|<table[\s\S]*?<\/table>/g,x=>{n+=wc(x.replace(/<span class=['"]e['"]>[\s\S]*?<\/span>/g,""));return " ";});return [wc(r),n];};
  l.b.forEach(b=>{const a=Array.isArray(b)?b:[b,""];const [w,s]=slow(a[0]);m+=w;t+=s;if(a[1])e+=slow(a[1])[0];if(/[Пп]рактик жишээ|Жишээ/.test(a[0]))ex++;});
  const x=LX[key];if(x)x.slice(1).forEach(([q,a])=>{m+=wc(q[0])+wc(a[0]);e+=wc(q[1])+wc(a[1]);});
  return {m,e,t,ex,b:l.b.length,sc:x?x.length-1:0};}
DAYS.forEach(d=>d.lessons.forEach((l,i)=>{l.w=wordsOf(l,d.n+"-"+i);}));
const lmin=l=>{const w=l.w;return Math.max(5,Math.round((w.m/RATE.mn+(S.en?w.e/RATE.en:0)+w.t/RATE.tbl+w.b+w.ex*3+w.sc*1.5)/5)*5);};
const pmin=d=>d.practice.reduce((a,p)=>a+p.f.reduce((s,f)=>s+(f.k==="num"?4:f.k==="sel"?1.5:8),2),0);
const stMin=(d,k)=>{const n=stageSpec(d,k);return Math.round(n.m*(k===1?1.25:2)+n.g*6);};
function dayMin(d){const L=d.lessons.reduce((a,l)=>a+lmin(l),0),R=d.read.min,P=Math.round(pmin(d)/5)*5,Q=d.mock?MOCK.full.min:Math.round([1,2,3].reduce((a,k)=>a+stMin(d,k),0)/5)*5,V=d.mock?60:20;return {L,R,P,Q,V,T:L+R+P+Q+V};}

/* ---------- шат, явц ---------- */
const LV8=[0,1,4,9,11,13,17,18,20,21,24,25,26,27,31,32,37,38,39,40,43,46,47,48,49,50,51,52,53];
const STN=[["1-р шат · Мэдлэг","Stage 1 · Knowledge"],["2-р шат · Хэрэглээ","Stage 2 · Application"],["3-р шат · Шинжилгээ ба тооцоо","Stage 3 · Analysis and calculation"]];
const qLevel=(d,i)=>d===8?3:LV2[d].includes(i)?2:1;
function stagePool(d,k){const n=d.n;
  if(n===8)return range(54).filter(i=>LV8.includes(i)===(k===2)).map(i=>[8,i]);
  if(k===3)return range(DAYS[7].quiz.length).filter(i=>getQ(8,i).tp===n).map(i=>[8,i]);
  return range(d.quiz.length).filter(i=>(LV2[n].includes(i)?2:1)===k).map(i=>[n,i]);}
function stageSpec(d,k){if(k===1)return {m:12,g:0};if(k===2)return {m:10,g:0};if(d.n===8)return {m:0,g:8};return genOf(d.n).length?{m:7,g:3}:{m:10,g:0};}
const stRes=(n,k)=>(S.st[n]||{})[k];
const stPass=(n,k)=>!!(stRes(n,k)||{}).pass;
const mockBest=()=>S.mock.hist.reduce((a,h)=>h.ty==="short"?a:Math.max(a??0,h.s),null);
function dayProgress(d){let n=d.lessons.filter((l,i)=>S.done[`${d.n}-${i}`]).length;if(d.mock){if((mockBest()||0)>=PASS)n++;return {n,tot:d.lessons.length+1};}[1,2,3].forEach(k=>{if(stPass(d.n,k))n++;});return {n,tot:d.lessons.length+3};}
const allPool=()=>{const p=[];DAYS.forEach(d=>{if(!d.mock&&!d.adv)d.quiz.forEach((q,i)=>p.push([d.n,i]));});return p;};
const advPool=()=>DAYS[7].quiz.map((q,i)=>[8,i]);
/* цөөн гарсан асуултыг түрүүлж сонгоно */
const draw=(pool,n)=>shuffle(pool).map(x=>[S.seen["m:"+x.join(":")]||0,x]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);
const nBank=()=>DAYS.reduce((a,d)=>a+d.quiz.length,0);

/* ---------- алдааны дэвтэр: буруу → тэр дороо, дараа нь 1, 3, 7 хоног; 4 дараалан зөв = эзэмшсэн ---------- */
const STEP=[1,3,7];
const WHY=["Мэдээгүй","Буруу уншсан","Тооцооны алдаа","Нэр томьёо андуурсан","Таасан"];
const idTopic=id=>{const p=id.split(":");if(p[0]==="g")return GEN[p[1]].tp;const d=+p[1];return d<=6?d:(getQ(d,+p[2]).tp||1);};
const dueIds=()=>Object.keys(S.mb).filter(id=>S.mb[id].due<=tday());
function mbWrong(id){const e=S.mb[id];S.mb[id]={box:0,due:tday(),wrong:(e?e.wrong:0)+1};if(!e)addRelated(id);}
let asked=new Set(); /* яг энэ тестэд гарсан асуултыг "холбоотой"-д сонгохгүй */
function addRelated(id){ /* ижил сэдэв, ижил түвшний өөр асуултыг маргааш давтуулна */
  if(Object.values(S.mb).filter(e=>e.rel).length>=10)return;
  const p=id.split(":");let c;
  if(p[0]==="g")c=genOf(GEN[p[1]].tp).map(k=>"g:"+k);
  else{const d=+p[1],i=+p[2],lv=qLevel(d,i),tp=getQ(d,i).tp;c=range(DAYS[d-1].quiz.length).filter(x=>qLevel(d,x)===lv&&getQ(d,x).tp===tp).map(x=>`m:${d}:${x}`);}
  c=shuffle(c.filter(x=>x!==id&&!S.mb[x]&&!asked.has(x)));if(c.length)S.mb[c[0]]={box:0,due:tday()+1,wrong:0,rel:1};}
function mbRight(id){const e=S.mb[id];if(!e||e.due>tday())return;
  if(e.rel){delete S.mb[id];return;}
  e.box++;if(e.box>=4){delete S.mb[id];S.mastered++;}else e.due=tday()+STEP[e.box-1];}
function tstat(tp,ok){const t=S.ts[tp]=S.ts[tp]||{c:0,n:0};t.n++;if(ok)t.c++;}
const ruleHTML=id=>{const r=S.rules[id]||{};return `<div class="rule"><div class="field"><label for="why-${id}">Алдааны шалтгаан</label><select id="why-${id}" data-why="${id}"><option value="">— сонгох —</option>${WHY.map((w,i)=>`<option value="${i}" ${r.w===i?"selected":""}>${w}</option>`).join("")}</select></div><div class="field"><label for="rule-${id}">Миний дүрэм (дараа алдахгүйн тулд)</label><input type="text" id="rule-${id}" data-rule="${id}" maxlength="200" value="${esc(r.t)}"></div></div>`;};

/* ---------- оролдлого ---------- */
const mItem=([d,i])=>({k:"m",d,i,perm:shuffle(range(getQ(d,i).o.length))});
const gItem=key=>({k:"g",key,obj:GEN[key].make()});
const itId=it=>it.k==="m"?`m:${it.d}:${it.i}`:it.k==="g"?"g:"+it.key:null;
function buildAttempt(key){
  let items=[],title;
  const gk=n=>shuffle(Object.keys(GEN)).slice(0,n).map(gItem),ck=n=>shuffle(range(CASES.length)).slice(0,n).map(ci=>({k:"c",ci}));
  if(key[0]==="C"){const [n,k]=key.slice(1).split("-").map(Number),d=DAYS[n-1],sp=stageSpec(d,k);
    items=draw(stagePool(d,k),sp.m).map(mItem);
    if(sp.g)items=items.concat(shuffle(n===8?Object.keys(GEN).filter(g=>[3,4,5].includes(GEN[g].tp)):genOf(n)).slice(0,sp.g).map(gItem));
    title=[`${d.title[0]} · ${STN[k-1][0]}`,`${d.title[1]} · ${STN[k-1][1]}`];}
  else if(key[0]==="T"){const tp=+key.slice(1);const pool=DAYS[tp-1].quiz.map((q,i)=>[tp,i]).concat(advPool().filter(([d,i])=>getQ(d,i).tp===tp));
    const weak=Object.keys(S.mb).filter(id=>id[0]==="m"&&idTopic(id)===tp).map(id=>id.split(":").slice(1).map(Number));
    const seen=new Set(),out=[];shuffle(weak).concat(draw(pool,pool.length)).forEach(x=>{const s=x.join(":");if(!seen.has(s)&&out.length<10){seen.add(s);out.push(x);}});
    items=out.map(mItem).concat(shuffle(genOf(tp)).slice(0,2).map(gItem));
    title=[`Сэдвийн дасгал: ${DAYS[tp-1].title[0]}`,`Topic drill: ${DAYS[tp-1].title[1]}`];}
  else{const k=+key;title=STAGES[k-1].t;
    if(k===1)items=draw(allPool(),30).map(mItem);
    if(k===2)items=draw(advPool(),25).map(mItem);
    if(k===3)items=gk(8);
    if(k===4)items=ck(2);
    if(k===5)items=draw(allPool(),25).concat(draw(advPool(),25)).map(mItem).concat(gk(6),ck(1));}
  return {key,title,items,a:{},sub:false};
}
function unanswered(cur){return cur.items.filter((it,x)=>it.k==="m"?cur.a[x]==null:it.k==="g"?it.obj.parts.some((p,j)=>(cur.a[x+"-"+j]??"")===""):!(cur.a[x+"-t"]||"").trim()).length;}
function scoreAttempt(cur,record){
  asked=new Set(cur.items.map(itId));let mg=0,mx=0,sg=0,sx=0;const ch=cur.key[0]==="C";
  cur.items.forEach((it,idx)=>{
    if(it.k==="m"){const q=getQ(it.d,it.i),ok=cur.a[idx]===it.perm.indexOf(q.a),id=itId(it);mx++;if(ok)mg++;if(record){S.seen[id]=(S.seen[id]||0)+1;tstat(it.d<=6?it.d:(q.tp||1),ok);if(!ok)mbWrong(id);}}
    else if(it.k==="g"){const n=it.obj.parts.length,r=it.obj.parts.filter((p,j)=>partOk(p,cur.a[idx+"-"+j])).length;if(ch){sx++;sg+=r/n;}else{sx+=n;sg+=r;}if(record){tstat(GEN[it.key].tp,r===n);if(r<n)mbWrong("g:"+it.key);}}
    else{const c=CASES[it.ci],n=(cur.a[idx+"-k"]||[]).length;sx+=c.pts;sg+=Math.min(1,n/c.need)*c.pts;}
  });
  const tot=(mg+sg)/(mx+sx||1),mp=mx?mg/mx:1,sp=sx?sg/sx:1,k=+cur.key;let pass=null,rules=[];
  if(ch||k===1||k===2)rules=[["Нийт ≥ 80%",tot,.8]];
  else if(k===3||k===4)rules=[["Нийт ≥ 70%",tot,.7]];
  else if(k===5)rules=[["Сонгох асуулт ≥ 60%",mp,.6],["Тооцоо ба кейс ≥ 70%",sp,.7],["Нийт ≥ 80%",tot,.8]];
  if(rules.length)pass=rules.every(r=>r[1]>=r[2]-1e-9);
  cur.res={mg,mx,sg,sx,tot,mp,sp,pass,rules};
  if(ch&&record){const [n,s]=cur.key.slice(1).split("-");const R=S.st[n]=S.st[n]||{},b=R[s]||{best:0,pass:false,hist:[]};R[s]={best:Math.max(b.best,tot),pass:b.pass||pass,hist:b.hist.concat([tot]).slice(-12)};}
  else if(!ch&&pass!=null){const b=S.stg.best[k]||{tot:0,pass:false};S.stg.best[k]={tot:Math.max(b.tot,tot),pass:b.pass||pass};}
}

/* ---------- асуултын хэсгүүд ---------- */
function fieldsHTML(parts,A,pre,sub,attr,lang){
  return parts.map((p,j)=>{const v=A[pre+j],id=`${attr}-${pre}${j}`,ok=partOk(p,v),vd=sub?t=>`<span class="verdict ${ok?"ok":"no"}">${ok?"Зөв":"Буруу"} · ${t}</span>`:()=>"";
    if(p.o)return `<div class="field"><label for="${id}">${tx(p.l,lang)}</label><select id="${id}" data-${attr}="${pre}${j}" ${sub?"disabled":""}><option value="">— сонгох —</option>${p.o.map((o,k)=>`<option value="${k}" ${String(v)===String(k)?"selected":""}>${optTx(o,lang)}</option>`).join("")}</select>${vd(optTx(p.o[p.a],lang))}</div>`;
    return `<div class="field"><label for="${id}">${tx(p.l,lang)}</label><input type="text" inputmode="text" autocomplete="off" autocapitalize="off" id="${id}" data-${attr}="${pre}${j}" value="${esc(v)}" ${sub?"disabled":""}>${vd("≈ "+val(p.a))}</div>`;}).join("");
}
const lessonLink=(d,tp)=>{const t=d<=6?d:tp;return `<div class="hint" style="margin-top:8px">Давтах хичээл: <a href="#" data-go="${t}">${t}-р өдөр · ${esc(DAYS[t-1].title[0])}</a>${d===8?` · <a href="#" data-go="8">CFSE модуль</a>`:""}</div>`;};
const LVN=["","Мэдлэг","Хэрэглээ","Шинжилгээ"];
function mcqHTML(it,ch,sub,name,attr,num,lang,rule){
  const q=getQ(it.d,it.i),perm=it.perm,correct=perm.indexOf(q.a);let cls="q";if(sub)cls+=ch===correct?" right":" wrong";
  return `<div class="${cls}"><div class="qhead"><span class="qnum">${num}</span><span class="qtopic">${!sub&&name.startsWith("ma")?"1 оноо":`${LVN[qLevel(it.d,it.i)]} · ${it.d<=6?it.d:(q.tp||1)}-р домэйн`}</span></div><div class="qtext" id="${name}-q">${tx(q.q,lang)}</div><div class="opts" role="radiogroup" aria-labelledby="${name}-q">${perm.map((oi,j)=>{let oc="opt",mk="";if(sub){if(j===correct){oc+=" correct";mk="✓ ";}else if(ch===j){oc+=" chosen-wrong";mk="✗ ";}}
    return `<label class="${oc}"><input type="radio" id="${name}-${j}" name="${name}" data-${attr} value="${j}" ${ch===j?"checked":""} ${sub?"disabled":""}><span class="ol">${mk}${String.fromCharCode(65+j)}</span><span>${tx(q.o[oi],lang)}</span></label>`;}).join("")}</div>${sub?`<div class="exp"><b>${ch===correct?"Зөв.":ch==null?"Хариулаагүй.":"Буруу."}</b> ${bi(q.e)}${ch===correct?"":lessonLink(it.d,q.tp)}</div>${ch!==correct&&rule!==false?ruleHTML(`m:${it.d}:${it.i}`):""}`:""}</div>`;
}
const keysHTML=(keys,sel,idx,attr)=>`<div style="display:grid;gap:6px;margin-top:8px">${keys.map((k,x)=>`<label class="kchk"><input type="checkbox" id="${attr}-${idx}-${x}" data-${attr}="${idx}" data-kk="${x}" ${sel.includes(x)?"checked":""}><span>${inl(k)}</span></label>`).join("")}</div>`;
function gHTML(it,idx,A,sub,num,attr,lang,ptxt,rule){const o=it.obj,ok=sub&&o.parts.every((p,j)=>partOk(p,A[idx+"-"+j]));
  return `<div class="q${sub?(ok?" right":" wrong"):""}"><div class="qhead"><span class="qnum">${num}</span><span class="qtopic">${attr==="mf"&&!sub?"Тооцоо":esc(GEN[it.key].t[0])}${ptxt?" · "+ptxt:""}</span></div><div class="qtext">${tx(o.q,lang)}</div>${fieldsHTML(o.parts,A,idx+"-",sub,attr,lang)}${sub?`<div class="exp"><b>Бодолт.</b> ${bi(o.s)}${ok?"":lessonLink(GEN[it.key].tp)}</div>${ok||rule===false?"":ruleHTML("g:"+it.key)}`:""}</div>`;}
const NUMHINT="Тоог 8.76e-3, 8.76×10^-3 эсвэл 0.00876 хэлбэрээр бичиж болно.";
const dueBtn=()=>{const n=dueIds().length;return n?`<button class="btn" data-rstart="due">Алдаагаа одоо давтах (${n})</button>`:"";};
const dueBar=()=>{const n=dueIds().length;return n?`<div class="reading">Алдааны дэвтэрт хугацаа нь болсон <b>${n}</b> асуулт байна. Тэдгээрийг давтаж дуустал шинэ шалгалт нээгдэхгүй. <div class="row">${dueBtn()}</div></div>`:"";};
const resBox=(big,pass,body,btns)=>`<div class="res" id="result"><div class="big">${big}</div><div>${pass==null?"":`<span class="pill ${pass?"pass":"fail"}">${pass?"ТЭНЦСЭН":"ТЭНЦЭЭГҮЙ"}</span>`}${body}</div><span style="flex:1"></span>${btns}</div>`;

function attemptHTML(){
  const cur=S.stg.cur,sub=cur.sub,ch=cur.key[0]==="C";let h=`<div class="dayhead"><div class="eyebrow">${ch?"Бүлгийн тест":cur.key[0]==="T"?"Сэдвийн дасгал":"CFSE шатлал"}</div><h2>${esc(cur.title[0])}<span class="ensub" style="font-size:16px">${esc(cur.title[1])}</span></h2></div><div class="pane">`;
  if(sub){const r=cur.res;let nx="";if(ch&&r.pass){const [n,k]=cur.key.slice(1).split("-").map(Number);if(k<3&&!dueIds().length)nx=`<button class="btn" data-xstart="C${n}-${k+1}">Дараагийн шат</button>`;}
    h+=resBox(pc(r.tot),r.pass,`<div class="hint" style="margin-top:6px">${r.mx?`Сонгох ${r.mg}/${r.mx}`:""}${r.mx&&r.sx?" · ":""}${r.sx?`Тооцоо${ch?"":", кейс"} ${r.sg.toFixed(1)}/${r.sx}`:""}</div>${r.rules.map(x=>`<div class="verdict ${x[1]>=x[2]-1e-9?"ok":"no"}">${x[1]>=x[2]-1e-9?"✓":"✗"} ${x[0]}: ${pc(x[1])}</div>`).join("")}`,`${dueBtn()}${nx}<button class="btn ghost" data-xquit="1">Буцах</button>`);
    if(r.pass&&dueIds().length)h+=`<p class="hint" style="margin:0">Дараагийн шат нээгдэхийн тулд эхлээд алдаагаа давтана.</p>`;}
  else h+=`<p class="hint" style="margin:0">${cur.items.length} асуулт. Буруу хариулсан нь алдааны дэвтэрт орж, тэр дороо, дараа нь 1, 3, 7 хоногийн дараа давтагдана. ${cur.items.some(x=>x.k==="g")?NUMHINT:""}</p>`;
  cur.items.forEach((it,idx)=>{
    if(it.k==="m")h+=mcqHTML(it,cur.a[idx],sub,"xa"+idx,`xa="${idx}"`,String(idx+1));
    else if(it.k==="g")h+=gHTML(it,idx,cur.a,sub,String(idx+1),"xf",null,ch?"":it.obj.parts.length+" оноо");
    else{const c=CASES[it.ci],ks=cur.a[idx+"-k"]||[];
      h+=`<div class="q"><div class="qhead"><span class="qnum">${idx+1}</span><span class="qtopic">${esc(c.t[0])} · ${c.pts} оноо</span></div><div class="qtext">${inl(c.q)}</div><div class="field"><label for="xt-${idx}">Таны хариулт (англиар цэгчилж бичээд дадлага хий)</label><textarea id="xt-${idx}" data-xt="${idx}" style="min-height:180px" ${sub?"readonly":""}>${esc(cur.a[idx+"-t"])}</textarea></div>`;
      if(sub)h+=`<div class="exp"><b>Өөрийгөө үнэлэх.</b> Хариултад тань байгаа санааг чагтална уу. ${c.need} ба түүнээс олон санаа бол бүтэн ${c.pts} оноо.${keysHTML(c.keys,ks,idx,"xk")}${lessonLink(c.tp)}</div>`;
      h+=`</div>`;}
  });
  if(!sub)h+=`<div class="row"><button class="btn" data-xsubmit="1">Шалгуулах</button><button class="btn ghost" data-xpause="1">Түр гарах</button><button class="btn ghost" data-xquit="1">Орхих</button></div>`;
  return h+discHTML()+`</div>`;
}
const resumeBar=()=>{const c=S.stg.cur;return c&&!c.sub?`<div class="reading">Дуусгаагүй тест байна: <b>${esc(c.title[0])}</b><div class="row"><button class="btn" data-xresume="1">Үргэлжлүүлэх</button><button class="btn ghost" data-xquit="1">Орхих</button></div></div>`:"";};
function stageCard(t,d,b,open,why,start,extra){
  return `<div class="card stg"><div style="flex:1;min-width:220px"><h3 style="font-size:16px">${esc(t[0])}<span class="ensub">${esc(t[1])}</span></h3>${bi([`<p style="margin:6px 0 0">${d[0]}</p>`,d[1]])}${extra||""}</div><div class="stgr">${b?`<span class="pill ${b.pass?"pass":"fail"}">${b.pass?"ТЭНЦСЭН":"ТЭНЦЭЭГҮЙ"} · ${pc(b.best??b.tot)}</span>`:`<span class="hint">${open?"Өгөөгүй":"Түгжээтэй"}</span>`}${open?`<button class="btn" data-xstart="${start}">${b?"Дахин өгөх":"Эхлүүлэх"}</button>`:`<span class="hint">${why}</span>`}</div></div>`;}
function chapterTests(d){
  const due=dueIds().length;let h=resumeBar()+dueBar();
  h+=`<p class="hint" style="margin:0">Гурван шат дараалан нээгдэнэ. Шат бүрийн босго 80%. Оролдлого бүрд асуулт, хариултын дараалал, тоон утга шинэчлэгдэнэ.</p>`;
  [1,2,3].forEach(k=>{const sp=stageSpec(d,k),n=stagePool(d,k).length,b=stRes(d.n,k),prev=k===1||stPass(d.n,k-1);
    const de=sp.m&&sp.g?[`${n} асуултын сангаас ${sp.m}, мөн хувьсах тоотой ${sp.g} тооцоо. Ойролцоогоор ${stMin(d,k)} мин.`,`${sp.m} questions from a pool of ${n} plus ${sp.g} calculations with random numbers.`]:sp.g?[`Хувьсах тоотой ${sp.g} тооцоо. Ойролцоогоор ${stMin(d,k)} мин.`,`${sp.g} calculations with random numbers.`]:[`${n} асуултын сангаас ${sp.m}. Ойролцоогоор ${stMin(d,k)} мин.`,`${sp.m} questions drawn from a pool of ${n}.`];
    h+=stageCard(STN[k-1],de,b,prev&&!due,prev?"Алдаагаа давтсаны дараа нээгдэнэ":`${k-1}-р шатыг тэнцсэний дараа нээгдэнэ`,`C${d.n}-${k}`,b&&b.hist.length?`<div class="hist">${b.hist.map(s=>`<span class="${s>=PASS-1e-9?"p":""}">${pc(s)}</span>`).join("")}</div>`:"");});
  return h+discHTML();
}
function stagesHTML(){
  const due=dueIds().length;
  let h=`<div class="dayhead"><div class="eyebrow">CFSE</div><h2>CFSE шатлал<span class="ensub" style="font-size:16px">Multi-stage CFSE path</span></h2>${bi(["<p class='goal'>CFSP-ийн бүлгүүдээ дуусгасны дараах нэмэлт таван шат. Дараагийн шатыг эхлүүлэхийн тулд өмнөх шатыг тэнцсэн, алдааны дэвтэрт хугацаа нь болсон асуулт үлдээгүй байх ёстой.</p>","<p style='margin:0'>Five extra stages after the CFSP chapters. To start a stage you must have passed the previous one and have no due items in the mistake notebook.</p>"])}</div><div class="pane">${resumeBar()}${dueBar()}`;
  STAGES.forEach(s=>{const b=S.stg.best[s.k],prev=s.k===1||(S.stg.best[s.k-1]&&S.stg.best[s.k-1].pass);
    h+=stageCard(s.t,s.d,b,prev&&!due,prev?"Алдаагаа давтсаны дараа нээгдэнэ":`${s.k-1}-р шатыг тэнцсэний дараа нээгдэнэ`,s.k);});
  return h+discHTML()+`</div>`;
}

/* ---------- алдааны дэвтэр ---------- */
function idLabel(id){const p=id.split(":");if(p[0]==="g")return "Тооцоо: "+GEN[p[1]].t[0];return getQ(+p[1],+p[2]).q[0];}
function rvLoad(){const r=S.rv,id=r.q[r.i],p=id.split(":");r.a={};r.chk=false;r.ok=null;r.cur=Object.assign({id},p[0]==="g"?gItem(p[1]):mItem([+p[1],+p[2]]));}
function rvCheck(){const r=S.rv,it=r.cur,id=it.id;let ok;
  if(it.k==="g")ok=it.obj.parts.every((x,j)=>partOk(x,r.a["0-"+j]));
  else ok=r.a.m===it.perm.indexOf(getQ(it.d,it.i).a);
  tstat(idTopic(id),ok);r.chk=true;r.ok=ok;
  if(ok){r.was=S.mb[id]?{rel:S.mb[id].rel,early:S.mb[id].due>tday()}:{};mbRight(id);r.st.ok++;}
  else{mbWrong(id);r.q.push(id);r.st.bad++;}}
function reviewHTML(){
  const r=S.rv,ids=Object.keys(S.mb),due=dueIds();
  let h=`<div class="dayhead"><div class="eyebrow">Давтлага</div><h2>Алдааны дэвтэр<span class="ensub" style="font-size:16px">Mistake notebook</span></h2></div><div class="pane">`;
  if(r&&!r.done){const it=r.cur,e=S.mb[it.id];
    h+=`<div class="hint">Асуулт ${r.i+1} / ${r.q.length} · зөв ${r.st.ok} · буруу ${r.st.bad}</div>`;
    h+=it.k==="g"?gHTML(it,0,r.a,r.chk,"Тооцоо","rf",null,"шинэ тоон утга"):mcqHTML(it,r.a.m,r.chk,"ra","ra","Асуулт");
    if(r.chk){const w=r.was||{};h+=`<div class="card">${r.ok?(w.early?"Зөв. Хугацаанаас нь өмнөх дасгал тул явц өөрчлөгдөөгүй.":w.rel?"Зөв. Холбоотой асуултыг анхны удаадаа зөв хариулсан тул дэвтрээс хаслаа.":e?`Зөв. Явц ${e.box}/4. Дараагийн давтлага ${e.due-tday()} хоногийн дараа.`:"Зөв. Дөрвөн удаа дараалан зөв хариулсан тул эзэмшсэнд тооцлоо."):"Буруу. Тайлбарыг уншаад дүрмээ бичээрэй. Энэ асуулт давтлагын төгсгөлд дахин гарна."}<div class="row"><button class="btn" data-rnext="1">${r.i+1<r.q.length?"Дараагийнх":"Дуусгах"}</button><button class="btn ghost" data-rquit="1">Зогсоох</button></div></div>`;}
    else h+=`<div class="row"><button class="btn" data-rcheck="1">Шалгах</button><button class="btn ghost" data-rquit="1">Зогсоох</button></div>`;
    return h+`</div>`;}
  if(r&&r.done)h+=resBox(`${r.st.ok}/${r.st.ok+r.st.bad}`,null,`Давтлага дууслаа.<div class="hint">Буруу хариулсан ${r.st.bad} удаа. Дэвтэрт ${ids.length} асуулт үлдсэн.</div>`,`<button class="btn ghost" data-rquit="1">Хаах</button>`);
  h+=`<div class="plan-grid"><div class="stat"><div class="v">${due.length}</div><div class="k">Өнөөдөр давтах</div></div><div class="stat"><div class="v">${ids.length}</div><div class="k">Дэвтэрт байгаа</div></div><div class="stat"><div class="v">${S.mastered}</div><div class="k">Бүрэн эзэмшсэн</div></div></div>
  <div class="card">${bi(["<p style='margin:0'>Буруу хариулсан асуулт автоматаар энд орно. Тэр дороо зөв хариултал давтаад, дараа нь <b>1, 3, 7 хоногийн дараа</b> дахин хариулна. Дөрөв дараалан зөв бол эзэмшсэнд тооцно; дундуур нь алдвал явц тэглэгдэнэ. Алдаа бүрд ижил сэдвийн өөр нэг асуулт маргааш нэмэгдэнэ. Тооцооны бодлогын тоо давтах бүрд өөрчлөгдөнө.</p>","<p style='margin:0'>Wrong answers land here automatically. Repeat them at once until correct, then again <b>after 1, 3 and 7 days</b>. Four correct answers in a row count as mastered; one miss resets progress. Each mistake also adds a different question on the same topic for tomorrow. Calculation items get new numbers each time.</p>"])}
  <div class="row"><button class="btn" data-rstart="due" ${due.length?"":"disabled"}>Өнөөдрийнхийг давтах (${due.length})</button><button class="btn ghost" data-rstart="all" ${ids.length?"":"disabled"}>Бүгдийг дасгал болгон давтах (${ids.length})</button></div></div>`;
  if(ids.length)h+=`<div class="card" style="padding:0"><div class="tblwrap" style="margin:0"><table class="tbl"><tr><th>Асуулт</th><th>Домэйн</th><th>Явц</th><th>Алдсан</th><th>Дараагийн давтлага</th></tr>${ids.sort((a,b)=>S.mb[a].due-S.mb[b].due).map(id=>{const e=S.mb[id],dd=e.due-tday(),t=idTopic(id);return `<tr><td>${esc(idLabel(id).slice(0,110))}</td><td class="n"><a href="#" data-go="${t}">${t}</a></td><td class="n">${e.rel?"холбоотой":e.box+"/4"}</td><td class="n">${e.wrong}×</td><td class="n">${dd<=0?"өнөөдөр":dd+" хоногийн дараа"}</td></tr>`;}).join("")}</table></div></div>`;
  else h+=`<div class="card"><p style="margin:0">Дэвтэр хоосон байна. Тестэд буруу хариулсан асуултууд энд цугларна.</p></div>`;
  const R=Object.entries(S.rules).filter(([id,x])=>idOk(id)&&(x.t||x.w!=null));
  if(R.length){const c=WHY.map((w,i)=>[w,R.filter(x=>x[1].w===i).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
    h+=`<div class="card"><h3 style="font-size:16px;margin-bottom:6px">Миний дүрмүүд</h3>${c.length?`<p class="hint" style="margin:0 0 6px">Алдааны шалтгаан: ${c.map(x=>`${x[0]} ${x[1]}`).join(" · ")}</p>`:""}<ul class="keys">${R.filter(x=>x[1].t).map(([id,x])=>`<li>${esc(x.t)} <span class="hint">(${idTopic(id)}-р домэйн)</span></li>`).join("")}</ul></div>`;}
  return h+`</div>`;
}

/* ---------- загвар шалгалт ---------- */
const MOCK={full:{min:240,b:12,need:10,w:DOM.map(d=>d.w),g:[1,3,3,4,4,5,5,6],sa:4,t:["Бүтэн загвар","Full mock"]},short:{min:120,b:6,need:5,w:[3,3,4,4,4,2],g:[3,4,5,0],sa:2,t:["Богино загвар","Short mock"]}};
const nA=ty=>MOCK[ty].w.reduce((a,b)=>a+b,0);
function buildMock(ty,lang){const M=MOCK[ty];let A=[];
  M.w.forEach((w,i)=>{const n=i+1,k=Math.round(w*.25);A=A.concat(draw(stagePool(DAYS[i],3),k),draw(DAYS[i].quiz.map((q,x)=>[n,x]),w-k));});
  const used=new Set(),B=M.g.map(tp=>{const t=tp||pick([1,6]),c=shuffle(genOf(t).filter(k=>!used.has(k)))[0];used.add(c);return gItem(c);});
  const sd=[2].concat(shuffle([1,3,4,5,6]).slice(0,M.sa-1));sd.forEach(tp=>B.push({k:"s",i:pick(range(SA.length).filter(i=>SA[i].tp===tp))}));
  const now=Date.now();return {ty,lang,t0:now,end:now+M.min*6e4,items:shuffle(A).map(mItem).concat(shuffle(B)),n:A.length,a:{},sub:false};}
const itPts=it=>it.k==="s"?SA[it.i].need:Math.min(4,Math.max(2,it.obj.parts.length));
const itTp=it=>it.k==="m"?(it.d<=6?it.d:getQ(it.d,it.i).tp):it.k==="g"?GEN[it.key].tp:SA[it.i].tp;
const itAns=(c,x)=>{const it=c.items[x];return it.k==="m"?c.a[x]!=null:it.k==="s"?!!(c.a[x+"-t"]||"").trim():it.obj.parts.some((p,j)=>String(c.a[x+"-"+j]??"").trim()!=="");};
function mockCounted(c){const M=MOCK[c.ty],bi=range(c.items.length).slice(c.n),an=bi.filter(x=>itAns(c,x)).slice(0,M.need);return an.concat(bi.filter(x=>!itAns(c,x)).slice(0,M.need-an.length));}
function scoreMock(c){const dm={};range(6).forEach(i=>dm[i+1]={g:0,x:0});const cnt=new Set(mockCounted(c));let ag=0,bg=0,bx=0;
  c.items.forEach((it,x)=>{const D=dm[itTp(it)];
    if(it.k==="m"){const ok=c.a[x]===it.perm.indexOf(getQ(it.d,it.i).a);D.x++;if(ok){D.g++;ag++;}}
    else if(cnt.has(x)){const p=itPts(it),s=it.k==="g"?p*it.obj.parts.filter((q,j)=>partOk(q,c.a[x+"-"+j])).length/it.obj.parts.length:Math.min(p,(c.a[x+"-k"]||[]).length);D.x+=p;D.g+=s;bg+=s;bx+=p;}});
  const s=(ag+bg)/(c.n+bx);return {ag,bg,bx,dm,s,pass:s>=PASS-1e-9};}
function submitMock(auto){const c=S.mock.cur;if(!c||c.sub)return;c.sub=true;c.auto=!!auto;c.used=Math.min(Date.now(),c.end)-c.t0;asked=new Set(c.items.map(itId));
  c.items.forEach((it,x)=>{if(!itAns(c,x))return;const id=itId(it);if(!id)return;const ok=it.k==="m"?c.a[x]===it.perm.indexOf(getQ(it.d,it.i).a):it.obj.parts.every((p,j)=>partOk(p,c.a[x+"-"+j]));
    S.seen[id]=(S.seen[id]||0)+1;tstat(itTp(it),ok);if(!ok)mbWrong(id);});
  saveMock();}
function saveMock(){const c=S.mock.cur,r=c.res=scoreMock(c),H=S.mock.hist,e={id:c.t0,ty:c.ty,s:r.s,dm:r.dm,used:c.used},i=H.findIndex(h=>h.id===c.t0);if(i>=0)H[i]=e;else H.push(e);S.mock.hist=H.slice(-20);}
const BAND=[[.9,"Зорилтоос дээш","Above target","ok"],[.8,"Зорилтод хүрсэн","Target","ok"],[.6,"Зорилтоос доош","Below target","mid"],[0,"Сайжруулах шаардлагатай","Needs improvement","no"]];
const band=p=>BAND.find(b=>p>=b[0]-1e-9);
function domTable(dm){return `<div class="tblwrap" style="margin:0"><table class="tbl" id="domtbl"><tr><th>Домэйн</th><th>Оноо</th><th>Хувь</th><th>Түвшин</th></tr>${DOM.map(d=>{const r=dm[d.n];if(!r||!r.x)return "";const p=r.g/r.x,b=band(p);return `<tr><td><a href="#" data-go="${d.n}">${d.n}. ${esc(d.t[0])}</a><span class="e">${esc(d.t[1])}</span></td><td class="n">${+r.g.toFixed(1)}/${r.x}</td><td class="n">${pc(p)}</td><td><span class="verdict ${b[3]}">${b[1]}</span><span class="e">${b[2]}</span></td></tr>`;}).join("")}</table></div><p class="hint" style="margin:8px 0 0">Түвшний хил (90, 80, 60%) ба домэйны хуваарь нь энэ курсын өөрийнх. exida домэйны жин албан ёсоор нийтэлснийг олоогүй.</p>`;}
const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),p=n=>String(n).padStart(2,"0");return `${Math.floor(s/3600)}:${p(Math.floor(s/60)%60)}:${p(s%60)}`;};
function mockHTML(){
  const c=S.mock.cur,H=S.mock.hist;
  if(!c){const due=dueIds().length,left=[1,2,3,4,5,6].filter(n=>!stPass(n,3));
    let h=dueBar()+`<div class="card">${bi([`<p style="margin:0">CFSP-ийн форматыг дуурайсан: <b>A хэсэг</b> сонгох асуулт (тус бүр 1 оноо), <b>B хэсэг</b> тооцоо ба богино хариулт (2–4 оноо). B хэсэгт илүү асуулт өгөгдөх бөгөөд дарааллаараа <b>эхний хариулсан ${MOCK.full.need}</b> (богинод ${MOCK.short.need}) нь тооцогдоно. Нээлттэй ном, босго 80%. Цаг дуусахад автоматаар хураана; апп хаасан ч цаг явна.</p>`,`<p style="margin:0">Modelled on the CFSP format: <b>Part A</b> multiple choice (1 point each), <b>Part B</b> calculations and short answers (2–4 points). Part B offers more items than needed; the <b>first ${MOCK.full.need} you answer</b> count (${MOCK.short.need} in the short mock). Open book, pass mark 80%. The exam is submitted when time runs out, even if the app is closed.</p>`])}
      <label class="switch" style="margin-top:12px"><input type="checkbox" id="mocken" ${S.mock.enOnly===false?"":"checked"}>Асуултыг зөвхөн англиар харуулах (бодит шалгалтын адил)</label></div>`;
    ["full","short"].forEach(ty=>{const M=MOCK[ty],b=H.filter(x=>x.ty===ty&&!x.old).reduce((a,x)=>Math.max(a,x.s),-1);
      h+=`<div class="card stg"><div style="flex:1;min-width:220px"><h3 style="font-size:16px">${M.t[0]}<span class="ensub">${M.t[1]}</span></h3><p style="margin:6px 0 0">A: ${nA(ty)} асуулт · B: ${M.b}-оос ${M.need} · ${M.min} минут</p></div><div class="stgr">${b>=0?`<span class="pill ${b>=PASS-1e-9?"pass":"fail"}">Хамгийн сайн ${pc(b)}</span>`:`<span class="hint">Өгөөгүй</span>`}${due?`<span class="hint">Алдаагаа давтсаны дараа нээгдэнэ</span>`:`<button class="btn" data-mstart="${ty}">Эхлүүлэх</button>`}</div></div>`;});
    if(left.length)h+=`<p class="hint" style="margin:0">Зөвлөмж: бүтэн загварыг 1–6-р өдрийн гурван шатыг тэнцсэний дараа өгвөл дүн нь илүү бодитой. Дутуу өдөр: ${left.join(", ")}.</p>`;
    if(H.length){h+=`<div class="card"><h3 style="font-size:16px;margin-bottom:6px">Өмнөх дүн</h3><div class="hist">${H.map(x=>`<span class="${x.s>=PASS-1e-9?"p":""}">${pc(x.s)}${x.old?" · хуучин":x.ty==="short"?" · богино":""}</span>`).join("")}</div></div>`;
      const l=H.filter(x=>x.dm).slice(-1)[0];if(l)h+=`<div class="card"><h3 style="font-size:16px;margin-bottom:8px">Сүүлийн дүн, домэйнаар</h3>${domTable(l.dm)}</div>`;}
    return h+discHTML();}
  const sub=c.sub,M=MOCK[c.ty],lg=c.lang;let h="";
  if(sub){const r=c.res,sa=c.items.some((it,x)=>it.k==="s"&&itAns(c,x));
    h+=resBox(pc(r.s),r.pass,`<div class="hint" style="margin-top:6px">A: ${r.ag}/${c.n} · B: ${+r.bg.toFixed(1)}/${r.bx} · зарцуулсан ${hm(c.used/6e4)} / ${M.min}м${c.auto?" · цаг дууссан тул автоматаар хураав":""}</div>`,`${dueBtn()}<button class="btn ghost" data-mquit="1">Хаах</button>`);
    if(sa)h+=`<div class="reading">Бичсэн хариултаа B хэсэгт жишиг санаатай тулгаж <b>чагтлаарай</b>. Чагтлах хүртэл тэдгээр нь 0 оноотой тооцогдоно.</div>`;
    h+=`<div class="card"><h3 style="font-size:16px;margin-bottom:8px">Домэйн бүрийн дүн</h3>${domTable(r.dm)}</div>`;}
  else h+=`<div class="tbar"><span class="big2" data-clock role="timer">${clock(c.end-Date.now())}</span><span class="hint" id="mcount">${mockCount(c)}</span><span style="flex:1"></span><button class="btn ghost" data-mlang="1">${lg==="en"?"МН+EN":"Зөвхөн EN"}</button></div>`;
  const cnt=sub?new Set(mockCounted(c)):null;
  h+=`<h3 style="font-size:17px;margin-top:6px">A хэсэг · Сонгох асуулт <span class="ensub" style="display:inline">Part A · Multiple choice</span></h3>`;
  c.items.forEach((it,x)=>{
    if(x===c.n)h+=`<h3 style="font-size:17px;margin-top:6px">B хэсэг · ${M.b}-оос ${M.need}-д хариулна <span class="ensub" style="display:inline">Part B · answer ${M.need} of ${M.b}</span></h3>${sub?"":`<p class="hint" style="margin:0">${NUMHINT}</p>`}`;
    const no=x<c.n?"A"+(x+1):"B"+(x-c.n+1),out=sub&&x>=c.n&&!cnt.has(x),pt=itPt(it);
    if(it.k==="m")h+=mcqHTML(it,c.a[x],sub,"ma"+x,`ma="${x}"`,no,lg);
    else if(it.k==="g")h+=gHTML(it,x,c.a,sub,no,"mf",lg,pt+(out?" · тооцоогүй":""));
    else{const s=SA[it.i],ks=c.a[x+"-k"]||[];
      h+=`<div class="q"><div class="qhead"><span class="qnum">${no}</span><span class="qtopic">Богино хариулт · ${pt}${out?" · тооцоогүй":""}</span></div><div class="qtext">${tx(s.q,lg)}</div><div class="field"><label for="mt-${x}">Хариулт (англиар цэгчилж бич)</label><textarea id="mt-${x}" data-mt="${x}" style="min-height:130px" ${sub?"readonly":""}>${esc(c.a[x+"-t"])}</textarea></div>${sub?`<div class="exp"><b>${itAns(c,x)?"Өөрийгөө үнэлэх.":"Жишиг хариу."}</b> ${itAns(c,x)?`Хариултад тань байгаа санааг чагтална уу. Санаа бүр 1 оноо, дээд тал нь ${s.need}.${keysHTML(s.keys,ks,x,"mk")}`:`<ul class="keys">${s.keys.map(k=>`<li>${inl(k)}</li>`).join("")}</ul>`}${lessonLink(s.tp)}</div>`:""}</div>`;}
  });
  if(!sub)h+=`<div class="row"><button class="btn" data-msubmit="1">Шалгалтыг дуусгах</button><button class="btn ghost" data-mquit="1">Цуцлах</button></div>`;
  return h+discHTML();
}
const itPt=it=>it.k==="m"?"":itPts(it)+" оноо";
function mockCount(c){const a=range(c.n).filter(x=>itAns(c,x)).length,b=range(c.items.length).slice(c.n).filter(x=>itAns(c,x)).length;return `A ${a}/${c.n} · B ${b}/${MOCK[c.ty].need}`;}
const mockView=()=>`<div class="dayhead"><div class="eyebrow">Загвар шалгалт</div><h2>${S.mock.cur?MOCK[S.mock.cur.ty].t[0]:"Таймертай загвар шалгалт"}<span class="ensub" style="font-size:16px">Timed mock exam</span></h2></div><div class="pane">${mockHTML()}</div>`;
let warned=null;
function tick(){const c=S.mock.cur,mt=$("#mocktime");if(!c||c.sub){if(mt)mt.hidden=true;return;}const l=c.end-Date.now();
  if(l<=0){submitMock(true);S.view="mock";save();top0();render();return;}
  document.querySelectorAll("[data-clock]").forEach(e=>{e.textContent=clock(l);e.classList.toggle("late",l<9e5);});if(mt)mt.hidden=S.view==="mock"||S.view==="day"&&S.day===7&&S.tab[7]==="quiz";}

/* ---------- тооцооны дасгал ---------- */
function calcHTML(){
  const v=S.cv&&GEN[S.cv.key]?S.cv:null;
  let h=`<div class="dayhead"><div class="eyebrow">Дасгал</div><h2>Тооцооны дасгал<span class="ensub" style="font-size:16px">Calculation practice</span></h2>${bi([`<p class="goal">${Object.keys(GEN).length} төрлийн бодлого. Дарах бүрд шинэ тоо гарна. Буруу бодсон төрөл алдааны дэвтэрт орно.</p>`,`${Object.keys(GEN).length} problem types with new numbers every time. Types you get wrong go to the mistake notebook.`])}</div><div class="pane">`;
  if(v){h+=gHTML({k:"g",key:v.key,obj:v.obj},0,v.a,v.chk,"Бодлого","cf",null,`${GEN[v.key].tp}-р домэйн`)+`<div class="row">${v.chk?`<button class="btn" data-cnew="${v.key}">Ижил төрөл, шинэ тоо</button>`:`<button class="btn" data-ccheck="1">Шалгах</button><button class="btn ghost" data-cnew="${v.key}">Өөр тоо</button>`}<button class="btn ghost" data-cclose="1">Жагсаалт</button></div><p class="hint" style="margin:0">${NUMHINT} Хүлцэл ±5% орчим.</p>`;}
  GRP.forEach(([t,ks])=>{h+=`<div class="card"><h3 style="font-size:16px;margin-bottom:8px">${t}</h3><div class="glist">${ks.map(k=>{const c=S.cs[k];return `<button data-cnew="${k}"><span>${esc(GEN[k].t[0])}<span class="ensub">${esc(GEN[k].t[1])}</span></span><span class="hint">${c?`${c.c}/${c.n} зөв`:"—"}</span></button>`;}).join("")}</div></div>`;});
  const f=(id,l,ph)=>`<div class="field"><label for="${id}">${l}</label><input type="text" id="${id}" data-tool="1" autocomplete="off" placeholder="${ph}"></div>`;
  h+=`<div class="card"><h3 style="font-size:16px">Тооцоолуур<span class="ensub">Calculator</span></h3><p class="hint" style="margin:4px 0 0">Хялбаршуулсан томьёо (MRT, λDD, PTC тооцоогүй). Гараар бодсоноо шалгахад ашиглана; бодит төслийн SIL verification-д бүү ашигла.</p><div class="tools"><div><h4>PFDavg</h4>${f("t-l","λDU, 1/цаг","1e-6")}${f("t-t","TI, жил","1")}${f("t-b","β, %","5")}<div class="field"><label for="t-v">Voting</label><select id="t-v" data-tool="1">${["1oo1","1oo2","2oo2","2oo3","1oo3"].map(x=>`<option>${x}</option>`).join("")}</select></div><div class="formula" id="t-o" aria-live="polite">—</div></div><div><h4>SFF, DC</h4>${f("t-s","λS, FIT","200")}${f("t-d","λDD, FIT","600")}${f("t-u","λDU, FIT","200")}<div class="formula" id="t-o2" aria-live="polite">—</div></div></div></div>`;
  return h+`</div>`;
}
const pfdV=(v,x,b)=>v==="1oo1"?x/2:v==="2oo2"?x:v==="1oo2"?x*x/3+b*x/2:v==="2oo3"?x*x+b*x/2:x**3/4+b*x/2;
function tool(){const n=id=>parseNum($("#"+id).value),l=n("t-l"),t=n("t-t"),b=isNaN(n("t-b"))?0:n("t-b")/100,v=$("#t-v").value;
  if(l>0&&t>0&&b>=0){const p=pfdV(v,l*yr(t),b);$("#t-o").textContent=p<1?`PFDavg = ${val(p)}\nRRF = ${val(1/p)}\n${silName(silIdx(p))} (зөвхөн PFD-ээр)`:"Утга хэт их: томьёо хүчингүй (λ·TI бага байх ёстой)";}else $("#t-o").textContent="—";
  const s=n("t-s"),d=n("t-d"),u=n("t-u");$("#t-o2").textContent=s>=0&&d>=0&&u>=0&&s+d+u>0?`SFF = ${((s+d)/(s+d+u)*100).toFixed(1)}%\nDC = ${d+u?(d/(d+u)*100).toFixed(1)+"%":"—"}`:"—";}

/* ---------- сэдвийн түвшин ---------- */
function topicsHTML(){
  const mbT={};Object.keys(S.mb).forEach(id=>{const t=idTopic(id);mbT[t]=(mbT[t]||0)+1;});
  const rows=range(6).map(i=>{const tp=i+1,s=S.ts[tp]||{c:0,n:0};return {tp,s,acc:s.n?s.c/s.n:null,mb:mbT[tp]||0};});
  const weak=rows.filter(r=>r.s.n>=5).sort((a,b)=>a.acc-b.acc)[0];
  let h=`<div class="dayhead"><div class="eyebrow">Сэдэвчилсэн сургалт</div><h2>Домэйн бүрийн түвшин<span class="ensub" style="font-size:16px">Domain mastery</span></h2>${bi(["<p class='goal'>Бүх тест, загвар шалгалт, давтлагын хариултыг домэйнаар нэгтгэсэн. Сэдвийн дасгал алдсан асуултыг түрүүлж гаргана.</p>","<p style='margin:0'>All answers from tests, mocks and reviews by domain. A topic drill starts with the questions you missed.</p>"])}</div><div class="pane">${resumeBar()}`;
  if(weak&&weak.acc<.8)h+=`<div class="reading"><b>Хамгийн сул домэйн:</b> ${esc(DAYS[weak.tp-1].title[0])} (${pc(weak.acc)}). Хичээлийг дахин уншаад сэдвийн дасгал хийнэ үү.</div>`;
  rows.forEach(r=>{const p=r.acc==null?0:Math.round(r.acc*100);
    h+=`<div class="card"><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:220px"><h3 style="font-size:16px">${r.tp}. ${esc(DAYS[r.tp-1].title[0])}<span class="ensub">${esc(DAYS[r.tp-1].title[1])}</span></h3><div class="track" style="max-width:420px"><div class="fill ${r.acc==null?"":p<60?"low":p<80?"mid":""}" style="width:${p}%"></div></div><div class="hint" style="margin-top:4px">${r.acc==null?"Хариулаагүй":`${p}% зөв (${r.s.c}/${r.s.n})`} · дэвтэрт ${r.mb} · тест ${[1,2,3].map(k=>{const b=stRes(r.tp,k);return b?pc(b.best):"—";}).join(" / ")}</div></div><div class="row" style="margin:0"><button class="btn ghost" data-go="${r.tp}">Хичээл</button><button class="btn" data-xstart="T${r.tp}">Сэдвийн дасгал</button></div></div></div>`;});
  return h+`</div>`;
}

/* ---------- шалгалт ба хамрах хүрээ ---------- */
const EXAM=[["Хугацаа","4 цаг, нэг хуралдаан, нээлттэй ном","4 h, one session, open book"],["A хэсэг","40 сонгох асуулт, тус бүр 1 оноо","40 multiple-choice questions, 1 point each"],["B хэсэг","12 богино асуултаас 10-ыг сонгож хариулна, тус бүр 2–4 оноо","Choose 10 of 12 short-answer questions, 2–4 points each"],["Тэнцэх босго","Нийт ≥ 80%","≥ 80% overall"],["Нөхцөл","Мэргэжлийн туршлага (боловсролоос хамаарна) ба 2 тодорхойлолт","Professional experience (depends on education) and 2 references"],["Сунгалт","3 жил тутам, баримтаар","Every 3 years, with evidence"]];
function scopeHTML(){
  const les=k=>{const [d,i]=k.split("-").map(Number);return `<a href="#" data-les="${k}">${d}.${i+1}</a>`;};
  let h=`<div class="dayhead"><div class="eyebrow">Шалгалт</div><h2>Шалгалт ба хамрах хүрээ<span class="ensub" style="font-size:16px">Exam and coverage</span></h2></div><div class="pane">${discHTML()}
  <div class="card"><h3 style="font-size:16px;margin-bottom:8px">CFSP шалгалтын формат</h3><div class="tblwrap" style="margin:0"><table class="tbl">${EXAM.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}<span class="e">${r[2]}</span></td></tr>`).join("")}</table></div>
  <p class="hint" style="margin:8px 0 0">Эх сурвалжийг хайлтын хураангуйгаар уншсан (2026 оны 12-р сар); хуучин зарим материалд 3 цаг гэж бичсэн байдаг. Бүртгүүлэхээсээ өмнө албан ёсны хуудаснаас баталгаажуулна уу: <a href="https://www.exidacfse.com/About/Candidate-Information" target="_blank" rel="noopener">Candidate Information</a> · <a href="https://www.exidacfse.com/Apply/CFSP" target="_blank" rel="noopener">CFSP нөхцөл</a>.</p></div>
  <div class="card"><h3 style="font-size:16px">Домэйн → сэдэв → хичээл</h3><p class="hint" style="margin:4px 0 8px">Домэйны хуваарь ба A хэсгийн тоо нь курсын өөрийнх: албан ёсны жин нийтлэгдсэнийг олоогүй. Стандартын заалтын дугаарыг төлбөртэй эхтэй тулгаагүй тул өөрийн хувь дээр шалгаарай.</p></div>`;
  DOM.forEach(d=>{const D=DAYS[d.n-1];h+=`<div class="card" id="dom-${d.n}"><h3 style="font-size:16px">${d.n}. ${esc(d.t[0])}<span class="ensub">${esc(d.t[1])}</span></h3><p class="hint" style="margin:4px 0 8px">${d.c} · загвар шалгалтад ${d.w}/40 · ${D.quiz.length+stagePool(D,3).length} асуулт, ${genOf(d.n).length} төрлийн тооцоо</p><div class="tblwrap" style="margin:0"><table class="tbl"><tr><th>Сэдэв</th><th>Хичээл</th><th>Уншсан</th></tr>${d.k.map(k=>`<tr><td>${k[0]}<span class="e">${k[1]}</span></td><td class="n">${k[2].map(les).join(", ")}</td><td class="n">${k[2].filter(x=>S.done[x]).length}/${k[2].length}</td></tr>`).join("")}</table></div></div>`;});
  return h+`</div>`;
}

/* ---------- цэс, төлөвлөгөө ---------- */
function renderNav(){
  const ti=todayIdx();
  $("#daynav").innerHTML=DAYS.map(d=>{const p=dayProgress(d),cur=S.view==="day"&&S.day===d.n;
    return `<button data-day="${d.n}" aria-current="${cur}" aria-label="${d.adv?"CFSE модуль":d.n+"-р өдөр"}: ${esc(d.title[0])}, ${p.n}/${p.tot}"><span class="dn">${d.adv?"C":d.n}${ti===d.n?'<span class="today-dot" title="Өнөөдөр"></span>':""}</span><span class="dt">${esc(d.title[0])}</span><span class="dm ${p.n===p.tot?"ok":""}">${p.n===p.tot?"✓":p.n+"/"+p.tot}</span></button>`;}).join("");
  const v=S.view==="attempt"?(S.stg.cur&&S.stg.cur.key[0]==="T"?"topics":+S.stg.cur?.key?"stages":""):S.view;
  document.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-current",v===b.dataset.v));
  const n=dueIds().length,bd=$("#duebadge");bd.textContent=n;bd.hidden=!n;
  let a=0,t=0;DAYS.forEach(d=>{const p=dayProgress(d);a+=p.n;t+=p.tot;});
  const pct=Math.round(a/t*100);$("#ptxt").textContent=pct+"%";$("#pfill").style.width=pct+"%";
  $("#entoggle").checked=S.en;$("#enfab").setAttribute("aria-pressed",S.en);$("#app").classList.toggle("noen",!S.en);
}
function renderPlan(){
  const DD=DAYS.filter(d=>!d.adv),rows=DD.map(dayMin),tot=rows.reduce((a,r)=>a+r.T,0),ti=todayIdx();
  const sum=k=>hm(rows.reduce((a,r)=>a+r[k],0)),ex=S.exam?dnum(S.exam)-tday():null;
  const next=DAYS.find(d=>!d.adv&&dayProgress(d).n<dayProgress(d).tot);
  return `<div class="dayhead"><div class="eyebrow">Төлөвлөгөө</div><h2>7 хоногийн хуваарь ба цаг</h2>
  ${bi(["<p class='goal'>Өдөр бүр: хичээл, стандарт унших, дасгал, гурван шаттай тест, давтлага. Бүх хичээлийг уншиж, гурван шатыг 80%-иар тэнцвэл өдөр дууссанд тооцогдоно.</p>","<p style='margin:0'>Each day: lessons, standard reading, practice, a three-stage test and review. A day is complete when all lessons are read and all three stages are passed at 80%.</p>"])}</div>
  <div class="pane">${S.note?`<div class="reading"><b>Курс шинэчлэгдлээ.</b> Өмнө тэнцсэн өдрийн тест 1-р шат болж шилжсэн; хичээлийн тэмдэглэгээ, алдааны сан хэвээр. Одоо өдөр бүр 2, 3-р шаттай болсон. <div class="row"><button class="btn ghost" data-note="1">Ойлголоо</button></div></div>`:""}${resumeBar()}${dueBar()}
  <div class="plan-grid">
   <div class="stat"><div class="v">${hdec(tot)} ц</div><div class="k">Нийт цаг${S.en?"":" (EN-гүй)"}</div></div>
   <div class="stat"><div class="v">${hdec(tot/7)} ц</div><div class="k">Өдрийн дундаж</div></div>
   <div class="stat"><div class="v">${nBank()}</div><div class="k">Асуулт</div></div>
   <div class="stat"><div class="v">${Object.keys(GEN).length}</div><div class="k">Төрлийн хувьсах тооцоо</div></div>
  </div>
  <div class="card"><div class="row" style="margin-top:0"><label for="startdate"><b>Эхлэх өдөр</b></label><input type="date" id="startdate" value="${S.start||""}"><label for="examdate"><b>Шалгалтын өдөр</b></label><input type="date" id="examdate" value="${S.exam||""}"></div>
  <p class="hint" style="margin:8px 0 0">${ti==null?"Эхлэх өдрөө оруулбал өнөөдөр хэддүгээр өдөр болохыг харуулна.":ti===0?"Сургалт хараахан эхлээгүй байна.":ti===8?"7 хоног дууссан. Давтлага, загвар шалгалтаа үргэлжлүүлээрэй.":`Өнөөдөр: <b>${ti}-р өдөр</b>.`} ${ex==null?"":ex<0?"Шалгалтын өдөр өнгөрсөн.":ex===0?"<b>Өнөөдөр шалгалттай.</b>":`Шалгалт хүртэл <b>${ex} хоног</b>.${ex<8?" Алдааны дэвтрийн 7 хоногийн давтлага бүрэн багтахгүй.":""}`}</p>
  <div class="row">${ti>=1&&ti<=7?`<button class="btn" data-go="${ti}">Өнөөдрийн хичээл рүү</button>`:next?`<button class="btn" data-go="${next.n}">Үргэлжлүүлэх: ${next.n}-р өдөр</button>`:""}<button class="btn ghost" data-v="scope">Шалгалт ба хамрах хүрээ</button></div></div>
  <div class="card" style="padding:0"><div class="tblwrap" style="margin:0"><table class="tbl"><tr><th>Өдөр</th><th>Сэдэв</th><th>Хичээл</th><th>Стандарт*</th><th>Дасгал</th><th>Тест</th><th>Давтлага</th><th>Нийт</th><th>Явц</th></tr>
  ${DD.map((d,i)=>{const r=rows[i],p=dayProgress(d);return `<tr><td class="n"><a href="#" data-go="${d.n}">${d.n}-р өдөр</a></td><td>${esc(d.title[0])}<span class="e">${esc(d.title[1])}</span></td><td class="n">${hm(r.L)}</td><td class="n">${hm(r.R)}</td><td class="n">${hm(r.P)}</td><td class="n">${hm(r.Q)}</td><td class="n">${hm(r.V)}</td><td class="n"><b>${hm(r.T)}</b></td><td class="n">${p.n}/${p.tot}</td></tr>`;}).join("")}
  <tr><td></td><td><b>Нийт</b></td><td class="n">${sum("L")}</td><td class="n">${sum("R")}</td><td class="n">${sum("P")}</td><td class="n">${sum("Q")}</td><td class="n">${sum("V")}</td><td class="n"><b>${hm(tot)}</b></td><td></td></tr>
  </table></div></div>
  <div class="card"><h3 style="font-size:16px">Цагийг хэрхэн тооцсон бэ</h3>
  ${bi([`<p style="margin:6px 0 0">Хичээлийн цагийг үгийн тооноос автоматаар бодно: монгол ${RATE.mn} үг/мин, англи ${RATE.en} үг/мин (англи хувилбар асаалттай үед), хүснэгт ба томьёо ${RATE.tbl} үг/мин, хэсэг бүрд +1, практик жишээ бүрд +3, өөрийгөө шалгах асуулт бүрд +1.5 минут. Тест, дасгалыг асуулт, тооцооны тоогоор бодсон. <b>*Стандарт унших цаг</b> нь багцаа: стандартын эх энд байхгүй.</p>`,`<p style="margin:0">Lesson time is computed from word counts: Mongolian ${RATE.mn} wpm, English ${RATE.en} wpm (when the English version is on), tables and formulas ${RATE.tbl} wpm, +1 min per block, +3 per practical example, +1.5 per self-check question. Tests and practice are timed by item counts. *Standard reading is an estimate, as the standard is not included.</p>`])}
  <p class="hint" style="margin-top:10px">Ажлын хажуугаар суралцах бол нэг өдрийн агуулгыг хоёр өдөрт хувааж, 14 хоногт үзэж болно.</p></div>${discHTML()}
  </div>`;
}

/* ---------- өдөр ---------- */
function renderDay(d){
  const m=dayMin(d),tab=S.tab[d.n]||"learn",np=[1,2,3].filter(k=>stPass(d.n,k)).length;
  let h=`<div class="dayhead"><div class="eyebrow">${d.adv?"CFSE модуль":d.n+"-р өдөр / 7"}${d.n<=6?` · Домэйн ${d.n} · ${DOM[d.n-1].c}`:""}</div><h2>${esc(d.title[0])}<span class="ensub" style="font-size:16px">${esc(d.title[1])}</span></h2>${bi([`<p class="goal">${d.goal[0]}</p>`,d.goal[1]])}
  <div class="chips"><span class="chip total">Нийт <b>${hm(m.T)}</b></span><span class="chip">Хичээл <b>${hm(m.L)}</b></span><span class="chip">Стандарт <b>${hm(m.R)}</b></span>${m.P?`<span class="chip">Дасгал <b>${hm(m.P)}</b></span>`:""}<span class="chip">${d.mock?"Загвар шалгалт":"Тест"} <b>${hm(m.Q)}</b></span><span class="chip">Давтлага <b>${hm(m.V)}</b></span></div></div>
  <div class="tabs" role="tablist">
   <button role="tab" data-tab="learn" aria-selected="${tab==="learn"}">Хичээл<span class="cnt">${d.lessons.filter((l,i)=>S.done[`${d.n}-${i}`]).length}/${d.lessons.length}</span></button>
   <button role="tab" data-tab="prac" aria-selected="${tab==="prac"}">${d.mock?"Сул сэдэв":"Дасгал"}<span class="cnt">${d.mock?"":d.practice.length}</span></button>
   <button role="tab" data-tab="quiz" aria-selected="${tab==="quiz"}">${d.mock?"Загвар шалгалт":"Тест"}<span class="cnt">${d.mock?(mockBest()!=null?pc(mockBest()):""):np+"/3"}</span></button>
  </div><div class="pane" role="tabpanel">`;
  h+=tab==="learn"?renderLearn(d):tab==="prac"?(d.mock?renderWeak():renderPrac(d)):(d.mock?mockHTML():chapterTests(d));
  h+=`</div>`;
  const nav=[];if(d.n>1)nav.push(`<button class="btn ghost" data-go="${d.n-1}">← ${d.n-1}-р өдөр</button>`);if(d.n<7&&!d.adv)nav.push(`<button class="btn ghost" data-go="${d.n+1}">${d.n+1}-р өдөр →</button>`);
  return h+`<div class="row" style="margin-top:24px;justify-content:space-between">${nav.join("")}</div>`;
}
function lxHTML(k){const x=LX[k];if(!x)return "";
  return `<div class="clause"><b>Стандартын заалт</b> ${esc(x[0])}</div><div class="selfc"><h4>Өөрийгөө шалга <span class="ensub" style="display:inline">· Self-check</span></h4>${x.slice(1).map(([q,a])=>`<details><summary>${inl(q)}</summary><div class="ans">${inl(a)}</div></details>`).join("")}</div>`;}
function renderLearn(d){
  let h=`<div class="reading">${bi([d.read.t[0]+` <span class="hint">(багцаа ${hm(d.read.min)})</span>`,d.read.t[1]])}</div>`;
  d.lessons.forEach((l,i)=>{const id=`${d.n}-${i}`,done=!!S.done[id];
    h+=`<details class="lesson" id="les-${id}"><summary><span class="lnum">${d.n}.${i+1}</span><span class="ltitle">${esc(l.t[0])}<span class="sub ensub">${esc(l.t[1])}</span></span><span class="lmeta">${done?'<span class="done">✓</span>':""}<span>${lmin(l)} мин</span></span></summary>
    <div class="lbody">${l.b.map(x=>`<div class="blk${typeof x==="string"?" wide":""}">${bi(x)}</div>`).join("")}${lxHTML(id)}<label class="markdone"><input type="checkbox" id="done-${id}" data-done="${id}" ${done?"checked":""}>Энэ хичээлийг уншиж ойлгосон</label></div></details>`;});
  h+=`<div class="card"><h3 style="font-size:16px;margin-bottom:6px">Өдрийн гол санаа <span class="ensub" style="display:inline">· Key takeaways</span></h3><ul class="keys">${d.keys.map(k=>`<li>${inl(k)}</li>`).join("")}</ul>
  <div class="row"><button class="btn" data-tab="prac">${d.mock?"Сул сэдвээ харах":"Дасгал руу"} →</button></div></div>`;
  return h;
}
function renderPrac(d){
  let h=`<p class="hint" style="margin:0">${NUMHINT} Нээлттэй асуултад эхлээд өөрөө хариулж, дараа нь жишиг хариутай харьцуулаарай.</p>`;
  d.practice.forEach((p,i)=>{const id=`${d.n}-${i}`,st=S.prac[id]||{v:{}},open=p.f[0].k==="open";
    h+=`<div class="q" id="pr-${id}"><div class="qhead"><span class="qnum">Д${d.n}.${i+1}</span><span class="qtopic">${open?"Нээлттэй асуулт":"Тооцоо / сонголт"}</span></div><div class="qtext">${bi(p.q)}</div>`;
    p.f.forEach((f,j)=>{const v=st.v[j],lab=f.l?inl(f.l):"",F=`id="pf-${id}-${j}" data-pr="${id}" data-f="${j}"`;
      if(f.k==="num")h+=`<div class="field"><label for="pf-${id}-${j}">${lab}</label><input type="text" autocomplete="off" autocapitalize="off" ${F} value="${esc(v)}">${st.chk?(ok=>`<span class="verdict ${ok?"ok":"no"}">${ok?"Зөв":"Буруу"} · ≈ ${fmt(f.a)}</span>`)(numOk(f.a,f.tol,v)):""}</div>`;
      else if(f.k==="sel")h+=`<div class="field"><label for="pf-${id}-${j}">${lab}</label><select ${F}><option value="">— сонгох —</option>${f.o.map((o,k)=>`<option value="${k}" ${String(v)===String(k)?"selected":""}>${optTx(o)}</option>`).join("")}</select>${st.chk?(ok=>`<span class="verdict ${ok?"ok":"no"}">${ok?"Зөв":"Буруу"} · ${optTx(f.o[f.a])}</span>`)(String(v)===String(f.a)):""}</div>`;
      else h+=`<div class="field"><label for="pf-${id}-${j}">Таны хариулт</label><textarea ${F}>${esc(v)}</textarea></div>`;});
    h+=`<div class="row"><button class="btn ${st.chk?"ghost":""}" data-check="${id}">${open?(st.chk?"Жишиг хариу нээгдсэн":"Жишиг хариу харах"):(st.chk?"Дахин шалгах":"Шалгах")}</button></div>`;
    if(st.chk)h+=`<div class="exp"><b>Тайлбар.</b> ${bi(p.s)}</div>`;
    h+=`</div>`;});
  const g=d.adv?["p11","k13","pfh","conf","r1h","fta"]:genOf(d.n);
  if(g.length)h+=`<div class="card"><h3 style="font-size:16px;margin-bottom:8px">Хувьсах тооцоо<span class="ensub">Calculations with random numbers</span></h3><div class="glist">${g.map(k=>`<button data-cnew="${k}"><span>${esc(GEN[k].t[0])}<span class="ensub">${esc(GEN[k].t[1])}</span></span><span class="hint">${S.cs[k]?`${S.cs[k].c}/${S.cs[k].n} зөв`:"Бодох"}</span></button>`).join("")}</div></div>`;
  return h+`<div class="row"><button class="btn" data-tab="quiz">Гурван шаттай тест рүү →</button></div>`;
}
function renderWeak(){
  const rows=DAYS.filter(d=>!d.mock&&!d.adv).map(d=>{const s=S.ts[d.n];return {d,p:s&&s.n?s.c/s.n:null,n:s?s.n:0};});
  let h=`<div class="card"><h3 style="font-size:16px;margin-bottom:8px">Домэйн бүрийн зөв хариулт</h3><div style="display:grid;gap:8px">${rows.map(x=>{const p=x.p==null?0:Math.round(x.p*100);return `<div class="wk"><a href="#" data-go="${x.d.n}">${x.d.n}. ${esc(x.d.title[0])}</a><div class="track" style="margin:0"><div class="fill ${x.p==null?"":p<60?"low":p<80?"mid":""}" style="width:${p}%"></div></div><span style="font-family:var(--mono);text-align:right">${x.p==null?"—":p+"%"}</span></div>`;}).join("")}</div></div>`;
  const done=rows.filter(x=>x.p!=null).sort((a,b)=>a.p-b.p),weak=done.filter(x=>x.p<.9).slice(0,2);
  h+=!done.length?`<div class="card"><p style="margin:0">Одоогоор тест өгөөгүй байна. 1–6-р өдрийн тестийн дараа сул сэдвүүд энд гарна.</p></div>`
    :`<div class="card"><h3 style="font-size:16px;margin-bottom:6px">Давтах зөвлөмж</h3>${weak.length?`<ul class="keys">${weak.map(x=>`<li><a href="#" data-go="${x.d.n}">${x.d.n}-р өдөр</a>: ${esc(x.d.title[0])} (${pc(x.p)}).</li>`).join("")}</ul><div class="row"><button class="btn" data-xstart="T${weak[0].d.n}">${weak[0].d.n}-р сэдвийн дасгал</button></div>`:"<p style='margin:0'>Бүх домэйн 90%-иас дээш байна. Загвар шалгалтаа өгч болно.</p>"}</div>`;
  return h+`<div class="card"><h3 style="font-size:16px;margin-bottom:6px">Нэмэлт дасгал</h3><p style="margin:0">CFSP ба CFSE загварын тусдаа дасгал шалгалт: <a href="https://claude.ai/artifact/BXSAvczqsvLp7KN8Js6xgb" target="_blank" rel="noopener">CFSP / CFSE дасгал шалгалт</a> <span class="hint">(интернэт, хандах эрх шаардана)</span></p></div>`;
}

/* ---------- render, үйлдэл ---------- */
const VIEWS={plan:renderPlan,day:()=>renderDay(DAYS[S.day-1]),stages:stagesHTML,review:reviewHTML,topics:topicsHTML,attempt:attemptHTML,calc:calcHTML,mock:mockView,scope:scopeHTML};
let lastPage="";
function render(){
  if(S.view==="attempt"&&!S.stg.cur)S.view="plan";if(!VIEWS[S.view])S.view="plan";
  const page=S.view+S.day,open=page===lastPage?[...document.querySelectorAll("#main details[id][open]")].map(e=>e.id):[];lastPage=page;
  renderNav();$("#main").innerHTML=VIEWS[S.view]();open.forEach(id=>{const e=document.getElementById(id);if(e)e.open=true;});tick();if(toTop)scrollTop();
}
const top0=()=>{toTop=true;};let toTop=false;
/* утсан дээр цэсийг алгасаж агуулга руу шууд очно */
function scrollTop(){toTop=false;const m=$("#main");window.scrollTo({top:innerWidth<=860&&S.view!=="plan"?m.getBoundingClientRect().top+scrollY-10:0});}
function go(n){S.view="day";S.day=n;save();top0();render();}
function goTests(n){S.view="day";S.day=n;S.tab[n]="quiz";}
const ACT={
  v:v=>{S.view=v;top0();},
  day:v=>{go(+v);return false;},go:v=>{go(+v);return false;},
  les:v=>{const d=+v.split("-")[0];S.tab[d]="learn";go(d);const e=document.getElementById("les-"+v);if(e){e.open=true;e.scrollIntoView();}return false;},
  tab:v=>{S.tab[S.day]=v;},note:()=>{S.note=0;},
  check:id=>{S.prac[id]=S.prac[id]||{v:{}};S.prac[id].chk=true;save();render();const el=document.getElementById("pr-"+id);if(el)el.scrollIntoView({block:"nearest"});return false;},
  xstart:v=>{if(v[0]!=="T"&&!canStart(v))return;const c=S.stg.cur;if(c&&!c.sub&&!confirm("Дуусгаагүй тест устана. Шинээр эхлүүлэх үү?"))return false;S.stg.cur=buildAttempt(v);S.view="attempt";top0();},
  xresume:()=>{S.view="attempt";top0();},
  xpause:()=>{leave();top0();},
  xsubmit:()=>{const c=S.stg.cur,u=unanswered(c);if(c.sub||u&&!confirm(`${u} асуултад бүрэн хариулаагүй байна. Шалгуулах уу?`))return false;c.sub=true;scoreAttempt(c,true);top0();},
  xquit:()=>{const c=S.stg.cur;if(c&&!c.sub&&Object.keys(c.a).length&&!confirm("Хариултууд устана. Орхих уу?"))return false;leave();S.stg.cur=null;top0();},
  rstart:mode=>{const q=shuffle(mode==="due"?dueIds():Object.keys(S.mb));if(!q.length)return false;S.rv={q,i:0,mode,st:{ok:0,bad:0}};rvLoad();S.view="review";top0();},
  rcheck:()=>{if(!S.rv.chk)rvCheck();},
  rnext:()=>{const r=S.rv;r.i++;if(r.i>=r.q.length)S.rv={done:true,st:r.st};else rvLoad();top0();},
  rquit:()=>{S.rv=null;},
  mstart:ty=>{if(dueIds().length)return;S.mock.cur=buildMock(ty,S.mock.enOnly===false?"both":"en");S.view="mock";top0();},
  mlang:()=>{const c=S.mock.cur;c.lang=c.lang==="en"?"both":"en";},
  msubmit:()=>{const c=S.mock.cur,a=range(c.n).filter(x=>!itAns(c,x)).length,b=Math.max(0,MOCK[c.ty].need-range(c.items.length).slice(c.n).filter(x=>itAns(c,x)).length);if(!confirm(a||b?`Хариулаагүй: A хэсэгт ${a}, B хэсэгт ${b}. Дуусгах уу?`:"Шалгалтыг дуусгах уу?"))return false;submitMock(false);top0();},
  mquit:()=>{const c=S.mock.cur;if(c&&!c.sub&&!confirm("Шалгалтыг цуцалбал дүн хадгалагдахгүй. Цуцлах уу?"))return false;S.mock.cur=null;top0();},
  cnew:k=>{S.cv={key:k,obj:GEN[k].make(),a:{},chk:false};S.view="calc";top0();},
  ccheck:()=>{const v=S.cv;if(v.chk)return;v.chk=true;const ok=v.obj.parts.every((p,j)=>partOk(p,v.a["0-"+j])),c=S.cs[v.key]=S.cs[v.key]||{c:0,n:0};c.n++;if(ok)c.c++;tstat(GEN[v.key].tp,ok);if(!ok)mbWrong("g:"+v.key);},
  cclose:()=>{S.cv=null;}
};
function canStart(v){if(dueIds().length)return false;if(v[0]==="C"){const [n,k]=v.slice(1).split("-").map(Number);return k===1||stPass(n,k-1);}return +v===1||!!(S.stg.best[+v-1]||{}).pass;}
function leave(){const k=S.stg.cur&&S.stg.cur.key;if(!k){S.view=S.view==="attempt"?"plan":S.view;return;}if(S.view!=="attempt")return;if(k[0]==="C")goTests(+k.slice(1).split("-")[0]);else S.view=k[0]==="T"?"topics":"stages";}
const ACTS=Object.keys(ACT),SEL=ACTS.map(a=>`[data-${a}]`).join(",");
document.addEventListener("click",e=>{
  const t=e.target.closest(SEL+",#enfab");if(!t||t.disabled)return;
  if(t.tagName==="A")e.preventDefault();
  if(t.id==="enfab"){S.en=!S.en;save();render();return;}
  const a=ACTS.find(k=>t.dataset[k]!=null);if(ACT[a](t.dataset[a])===false)return;
  save();render();
});
const setA=(o,k,v)=>{o[k]=v;save();};
document.addEventListener("change",e=>{
  const t=e.target,d=t.dataset,c=S.stg.cur,m=S.mock.cur;
  if(t.id==="entoggle"){S.en=t.checked;save();render();}
  else if(t.id==="startdate"||t.id==="examdate"){S[t.id==="startdate"?"start":"exam"]=t.value||null;save();render();}
  else if(t.id==="mocken"){S.mock.enOnly=t.checked;save();}
  else if(d.done){if(t.checked)S.done[d.done]=true;else delete S.done[d.done];save();render();}
  else if(d.xa!=null&&c&&!c.sub)setA(c.a,d.xa,+t.value);
  else if(d.ma!=null&&m&&!m.sub){setA(m.a,d.ma,+t.value);$("#mcount").textContent=mockCount(m);}
  else if(d.xk!=null&&c){togg(c.a,d,"xk",t);scoreAttempt(c,false);save();render();}
  else if(d.mk!=null&&m){togg(m.a,d,"mk",t);saveMock();save();render();}
  else if(d.ra!=null&&S.rv&&!S.rv.chk)setA(S.rv.a,"m",+t.value);
  else if(d.why){const r=S.rules[d.why]=S.rules[d.why]||{};r.w=t.value===""?null:+t.value;save();}
  else if(d.tool)tool();else typed(t);
});
function togg(A,d,k,t){const key=d[k]+"-k",s=new Set(A[key]||[]);t.checked?s.add(+d.kk):s.delete(+d.kk);A[key]=[...s];}
function typed(t){const d=t.dataset,c=S.stg.cur,m=S.mock.cur;
  if(d.pr){const p=S.prac[d.pr]=S.prac[d.pr]||{v:{}};p.v[d.f]=t.value;save();}
  else if(d.xf!=null&&c&&!c.sub)setA(c.a,d.xf,t.value);
  else if(d.xt!=null&&c&&!c.sub)setA(c.a,d.xt+"-t",t.value);
  else if((d.mf!=null||d.mt!=null)&&m&&!m.sub){setA(m.a,d.mf!=null?d.mf:d.mt+"-t",t.value);$("#mcount").textContent=mockCount(m);}
  else if(d.rf!=null&&S.rv&&!S.rv.chk)setA(S.rv.a,d.rf,t.value);
  else if(d.cf!=null&&S.cv&&!S.cv.chk)setA(S.cv.a,d.cf,t.value);
  else if(d.rule){const r=S.rules[d.rule]=S.rules[d.rule]||{};r.t=t.value;save();}
  else if(d.tool)tool();}
document.addEventListener("input",e=>{const t=e.target;if(t.tagName==="TEXTAREA"||t.type==="text")typed(t);});
render();setInterval(tick,1000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick();});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
