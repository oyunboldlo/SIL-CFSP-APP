/* Ажиллуулах: ./build.sh && node tests/check.js  (playwright шаардлагатай)
   Хурдан: node tests/check.js phone & node tests/check.js desktop & wait */
const {chromium,devices}=require("playwright"),http=require("http"),fs=require("fs"),path=require("path");
const ROOT=path.join(__dirname,".."),SHOT=process.env.SHOT;let fails=0,n=0;
const ok=(c,m)=>{n++;if(!c){fails++;console.log("✗",m);}else console.log("✓",m);};
const MIME={".html":"text/html",".js":"text/javascript",".png":"image/png",".webmanifest":"application/manifest+json"};
const srv=http.createServer((q,r)=>{let p=path.join(ROOT,decodeURIComponent(q.url.split("?")[0]));if(p.endsWith("/")||p===ROOT)p=path.join(ROOT,"index.html");fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);r.end();}else{r.writeHead(200,{"content-type":MIME[path.extname(p)]||"text/plain"});r.end(b);}});});
(async()=>{
  await new Promise(r=>srv.listen(0,r));const URL0=`http://localhost:${srv.address().port}/`;
  const br=await chromium.launch();
  for(const [name,opt] of [["phone",devices["iPhone 13"]],["desktop",{viewport:{width:1280,height:900}}]].filter(x=>!process.argv[2]||x[0]===process.argv[2])){
    const {defaultBrowserType,...o}=opt,cx=await br.newContext(o),pg=await cx.newPage(),err=[],ext=[];
    pg.on("pageerror",e=>err.push(e.message));pg.on("console",m=>m.type()==="error"&&err.push(m.text()));pg.on("dialog",d=>d.accept());
    pg.on("request",r=>{if(!r.url().startsWith(URL0)&&!r.url().startsWith("data:"))ext.push(r.url());});
    const shot=async f=>{if(SHOT)await pg.screenshot({path:`${SHOT}/${name}-${f}.png`,fullPage:false});};
    const noOver=async m=>ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${name} ${m}: хэвтээ халилтгүй`);
    await pg.goto(URL0);await pg.waitForSelector("#main .dayhead");
    ok(ext.length===0,name+": гадны хүсэлтгүй "+ext);
    for(const v of ["plan","mock","calc","review","topics","stages","scope"]){await pg.evaluate(v=>{ACT.v(v);render();},v);await noOver(v);await shot(v);}
    for(let d=1;d<=8;d++)for(const t of ["learn","prac","quiz"]){await pg.evaluate(([d,t])=>{S.tab[d]=t;go(d);document.querySelectorAll("details").forEach(x=>x.open=true);},[d,t]);await noOver(`өдөр ${d} ${t}`);}
    await pg.evaluate(()=>{S.tab[3]="learn";ACT.les("3-5");});await shot("lesson");
    await pg.evaluate(()=>{S.tab[1]="quiz";go(1);});await shot("tests");
    if(name==="desktop"){
      const R=await pg.evaluate(()=>{const o={};
        /* parse */
        const P=[["8.76e-3",.00876],["8.76×10^-3",.00876],["8,76·10⁻³",.00876],["10⁻³",.001],["10^-3",.001],["0,005",.005],["10,000",10000],["10 000",10000],["8.76х10-3",.00876],["8.76е-3",.00876],["2.5*10^-6",2.5e-6],["83.3%",83.3],["1.5",1.5],["-2",-2],["5 × 10⁻⁷",5e-7]];
        o.parse=P.filter(([s,v])=>!numOk(v,.001,s)).map(x=>x[0]);o.parseBad=["","abc","1e","--"].filter(s=>parseNums(s).length);
        /* генераторууд */
        o.gen=[];const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1e-12,Math.abs(b))+1e-18;
        for(const k in GEN)for(let i=0;i<400;i++){const g=GEN[k].make(),t=JSON.stringify(g);if(/NaN|undefined|Infinity/.test(t)){o.gen.push(k+t.slice(0,80));break;}
          for(const p of g.parts){if(p.o&&(p.a<0||p.a>=p.o.length)){o.gen.push(k+" option");break;}if(!p.o&&!(p.a>=0&&(numOk(p.a,p.tol,val(p.a))))){o.gen.push(k+" "+p.a+" "+val(p.a));break;}}
          const f=g.parts.find(p=>p.l==="PFDavg"),s=g.parts.find(p=>p.l==="SIL");if(f&&s&&k!=="r1h"){const e=f.a>=.1?4:f.a>=.01?0:f.a>=.001?1:f.a>=1e-4?2:3;if(e!==s.a&&!near(f.a,10**Math.round(Math.log10(f.a)))){o.gen.push(k+" sil");break;}}
          if(!GEN[k].tp)o.gen.push(k+" tp");}
        o.grp=Object.keys(GEN).filter(k=>GRP.flatMap(x=>x[1]).filter(x=>x===k).length!==1);
        /* асуулт */
        let L=0,N=0;o.q=[];const t2=x=>Array.isArray(x)?x[1]:x;DAYS.forEach(d=>d.quiz.forEach((q,i)=>{N++;const id=d.n+":"+i;for(const lg of [0,1])if(new Set(q.o.map(x=>Array.isArray(x)?x[lg]:x)).size!==4)o.q.push(id+" давхар/4 биш "+lg);if(!(q.a>=0&&q.a<4)||!q.e)o.q.push(id);const c=t2(q.o[q.a]).length,w=Math.max(...q.o.filter((_,x)=>x!==q.a).map(x=>t2(x).length));if(c>w*1.35&&c>12)L++;}));o.N=N;o.L=L;
        o.lx=DAYS.flatMap(d=>d.lessons.map((l,i)=>[d.n+"-"+i,l])).filter(([k,l])=>!LX[k]||LX[k].length!==3||k[0]!=="7"&&!/кейс/i.test(l.t[0])&&!l.b.some(b=>/жишээ|практик/i.test(Array.isArray(b)?b[0]:b))).map(x=>x[0]);
        o.dom=DOM.flatMap(d=>d.k.flatMap(k=>k[2])).filter(k=>{const [d,i]=k.split("-");return !DAYS[d-1].lessons[i];});
        const cov=new Set(DOM.flatMap(d=>d.k.flatMap(k=>k[2])));o.unc=DAYS.filter(d=>!d.mock).flatMap(d=>d.lessons.map((l,i)=>d.n+"-"+i)).filter(k=>!cov.has(k));
        o.pool=DAYS.filter(d=>!d.mock).flatMap(d=>[1,2,3].map(k=>[d.n,k,stagePool(d,k).length,stageSpec(d,k).m])).filter(x=>x[2]<x[3]*1.2);
        o.pools=DAYS.filter(d=>!d.mock).map(d=>[1,2,3].map(k=>stagePool(d,k).length).join("/")).join(" ");
        /* хариултын байрлал */
        const pos=[0,0,0,0];for(let i=0;i<4000;i++){const it=mItem([1,i%45]);pos[it.perm.indexOf(getQ(1,i%45).a)]++;}o.pos=pos;
        /* mock бүтэц */
        o.mock=["full","short"].map(ty=>{const c=buildMock(ty,"en"),by={};c.items.slice(0,c.n).forEach(it=>{const t=itTp(it);by[t]=(by[t]||0)+1;});return [c.n,c.items.length-c.n,new Set(c.items.slice(0,c.n).map(itId)).size,JSON.stringify(by),new Set(c.items.slice(c.n).map(it=>it.k+(it.key||it.i))).size,(c.end-c.t0)/6e4];});
        return o;});
      ok(!R.parse.length&&!R.parseBad.length,"тоо унших "+R.parse+R.parseBad);ok(!R.gen.length,"генератор 400×"+" "+R.gen.slice(0,5));ok(!R.grp.length,"генератор бүр нэг бүлэгт "+R.grp);
      ok(!R.q.length,"асуултын бүтэц "+R.q.slice(0,20));console.log("  асуулт",R.N,"урт зөв хариу",R.L,"сан",R.pools);ok(R.L===0,"зөв хариу хэт урт биш");
      ok(!R.lx.length,"хичээл бүрд жишээ, заалт, өөрийгөө шалга: "+R.lx);ok(!R.dom.length&&!R.unc.length,"домэйн ↔ хичээл "+R.dom+" "+R.unc);ok(!R.pool.length,"шатны сан хүрэлцэнэ "+JSON.stringify(R.pool));
      ok(Math.min(...R.pos)>850,"байрлал жигд "+R.pos);console.log("  mock",JSON.stringify(R.mock));ok(R.mock[0][0]===40&&R.mock[0][1]===12&&R.mock[0][2]===40&&R.mock[0][4]===12&&R.mock[1][0]===20&&R.mock[1][1]===6,"загвар шалгалтын бүтэц");
    }
    /* шат: UI-аар */
    const answer=async(right)=>pg.evaluate(right=>{const c=S.stg.cur;c.items.forEach((it,x)=>{const good=x>=c.items.length*(1-right);if(it.k==="m"){const a=it.perm.indexOf(getQ(it.d,it.i).a);c.a[x]=good?a:(a+1)%4;}else it.obj.parts.forEach((p,j)=>c.a[x+"-"+j]=good?String(p.a):p.o?String((p.a+1)%p.o.length):"999999");});save();render();},right);
    await pg.evaluate(()=>{localStorage.clear();});await pg.reload();
    await pg.evaluate(()=>{S.tab[1]="quiz";go(1);});
    ok(await pg.locator("[data-xstart]").count()===1,name+": зөвхөн 1-р шат нээлттэй");
    await pg.click('[data-xstart="C1-1"]');ok(await pg.locator(".q").count()===12,name+": 12 асуулт");
    await pg.locator(".q").first().locator(".opt").nth(1).click();await pg.reload();ok(await pg.locator("input:checked[type=radio]").count()===1,name+": хариулт reload-ийн дараа үлдэнэ");await shot("attempt");
    await answer(.75);await pg.click("[data-xsubmit]");ok(/75%/.test(await pg.textContent("#result"))&&/ТЭНЦЭЭГҮЙ/.test(await pg.textContent("#result")),name+": 75% тэнцээгүй");await shot("result");
    const st=await pg.evaluate(()=>({due:dueIds().length,all:Object.keys(S.mb).length}));ok(st.due===3&&st.all===6,name+": 3 алдаа + 3 холбоотой "+JSON.stringify(st));
    await pg.locator("[data-rule]").first().fill("Миний туршилтын дүрэм");await pg.locator("[data-why]").first().selectOption("1");
    await pg.click("[data-xquit]");ok(await pg.locator("[data-xstart]").count()===0,name+": давтлагагүйгээр шинэ тест хаалттай");
    await pg.locator("[data-rstart=due]").first().click();
    /* нэгийг буруу, дараа бүгдийг зөв */
    let first=true;for(let i=0;i<12&&await pg.locator("[data-rcheck]").count();i++){const j=await pg.evaluate(f=>{const it=S.rv.cur,a=it.perm.indexOf(getQ(it.d,it.i).a);return f?(a+1)%4:a;},first);first=false;await pg.locator(".opt").nth(j).click();await pg.click("[data-rcheck]");if(i===0)await shot("review");await pg.click("[data-rnext]");}
    const mb=await pg.evaluate(()=>Object.values(S.mb).filter(e=>!e.rel).map(e=>[e.box,e.due-tday()]));ok(mb.length===3&&mb.every(x=>x[0]===1&&x[1]===1),name+": давтлагын дараа 1 хоног "+JSON.stringify(mb));
    ok((await pg.textContent("#main")).includes("Миний туршилтын дүрэм"),name+": дүрэм хадгалагдсан");await shot("notebook");
    await pg.evaluate(()=>{S.tab[1]="quiz";go(1);});await pg.click('[data-xstart="C1-1"]');await answer(.84);await pg.click("[data-xsubmit]");
    ok(/ТЭНЦСЭН/.test(await pg.textContent("#result")),name+": ≥80% тэнцсэн");
    await pg.evaluate(()=>{Object.values(S.mb).forEach(e=>e.due=tday()+1);save();S.stg.cur=null;goTests(1);render();});
    ok(await pg.locator('[data-xstart="C1-2"]').count()===1&&await pg.locator('[data-xstart="C1-3"]').count()===0,name+": 2-р шат нээгдсэн");
    /* 1/3/7 */
    ok(await pg.evaluate(()=>{const real=Date.now,k="m:1:3";S.mb={[k]:{box:0,due:tday(),wrong:1}};const g=[];for(let i=0;i<4;i++){mbRight(k);const e=S.mb[k];if(!e){g.push("done");break;}g.push(e.due-tday());const add=e.due-tday();mbRight(k);if(S.mb[k].box!==e.box)g.push("early!");const t=Date.now();Date.now=()=>t+add*864e5;}Date.now=real;S.mb={};return g.join()==="1,3,7,done";}),name+": 1, 3, 7 хоног, 4 дэх зөв = эзэмшсэн");
    /* 3-р шат */
    await pg.evaluate(()=>{S.mb={};S.st={1:{1:{best:1,pass:true,hist:[1]},2:{best:1,pass:true,hist:[1]}}};render();});await pg.click('[data-xstart="C1-3"]');
    ok(await pg.evaluate(()=>S.stg.cur.items.map(x=>x.k).join(""))==="mmmmmmmggg",name+": 3-р шат 7+3");await shot("stage3");await answer(1);await pg.click("[data-xsubmit]");ok(/100%/.test(await pg.textContent("#result")),name+": 3-р шат 100%");
    /* загвар шалгалт */
    await pg.evaluate(()=>{S.stg.cur=null;ACT.v("mock");render();});await pg.click('[data-mstart=full]');
    ok(/^[34]:\d\d:\d\d$/.test(await pg.textContent(".tbar [data-clock]")),name+": таймер");ok(!/[Ѐ-ӿ]/.test(await pg.locator(".q .qtext").first().textContent()),name+": асуулт зөвхөн англи");await shot("mock");await noOver("mock явц");
    const t1=await pg.evaluate(()=>S.mock.cur.end);await pg.reload();ok(await pg.evaluate(()=>S.mock.cur.end)===t1&&await pg.locator(".tbar").count()===1,name+": таймер reload-д хэвээр");
    await pg.evaluate(()=>{ACT.v("plan");render();});ok(await pg.locator("#mocktime").isVisible(),name+": цаг өөр хуудсанд харагдана");
    await pg.evaluate(()=>{ACT.v("mock");const c=S.mock.cur;c.items.forEach((it,x)=>{if(it.k==="m"){const a=it.perm.indexOf(getQ(it.d,it.i).a);c.a[x]=x<4?(a+1)%4:a;}else if(it.k==="g")it.obj.parts.forEach((p,j)=>c.a[x+"-"+j]=String(p.a));else c.a[x+"-t"]="answer";});save();render();});
    await pg.click("[data-msubmit]");const m1=await pg.evaluate(()=>({s:S.mock.cur.res.s,ag:S.mock.cur.res.ag,cnt:mockCounted(S.mock.cur).length,sum:Object.values(S.mock.cur.res.dm).reduce((a,d)=>a+d.x,0),bx:S.mock.cur.res.bx}));
    ok(m1.ag===36&&m1.cnt===10&&m1.sum===40+m1.bx,name+": загварын оноо "+JSON.stringify(m1));ok(await pg.locator("#domtbl tr").count()===7,name+": 6 домэйны дүн");await shot("mockres");await noOver("mock дүн");
    const nk=await pg.locator("[data-mk]").count();if(nk){for(let i=0;i<nk;i++)await pg.locator("[data-mk]").nth(i).check();}
    const m2=await pg.evaluate(()=>[S.mock.cur.res.s,S.mock.hist.length,S.mock.hist[0].s]);ok(m2[0]>=m1.s&&m2[1]===1&&m2[2]===m2[0]&&Math.abs(m2[0]-(36+m1.bx)/(40+m1.bx))<1e-9,name+": өөрийн үнэлгээ оноонд орсон "+m2);
    /* цаг дуусах */
    await pg.evaluate(()=>{S.mb={};S.mock.cur=buildMock("short","en");S.mock.cur.a[0]=0;S.mock.cur.end=Date.now()-5;save();});await pg.reload();ok(/автоматаар хураав/.test(await pg.textContent("#main")),name+": цаг дуусахад автоматаар хураана");
    /* EN товч */
    await pg.evaluate(()=>{S.mock.cur=null;S.tab[1]="learn";go(1);});await pg.click("#enfab");ok(await pg.evaluate(()=>getComputedStyle(document.querySelector(".ensub")).display)==="none"&&!(await pg.isChecked("#entoggle")),name+": EN товч");await pg.click("#enfab");
    /* тооцоо */
    await pg.evaluate(()=>{ACT.v("calc");render();});await pg.click('[data-cnew=sff]');await pg.evaluate(()=>{S.cv.obj.parts.forEach((p,j)=>S.cv.a["0-"+j]=String(p.a));render();});await pg.click("[data-ccheck]");ok(await pg.locator(".q.right").count()===1,name+": тооцоо шалгах");await shot("calcq");
    await pg.fill("#t-l","1e-6");await pg.fill("#t-t","1");await pg.fill("#t-b","5");await pg.selectOption("#t-v","1oo2");ok(/2\.45×10⁻⁴/.test(await pg.textContent("#t-o")),name+": тооцоолуур "+(await pg.textContent("#t-o")).split("\n")[0]);
    /* хуучин явц шилжих */
    await pg.evaluate(()=>{save=()=>{};localStorage.setItem(KEY,JSON.stringify({view:"stages",day:2,tab:{},start:"2026-12-20",done:{"1-0":true},prac:{},quiz:{d1:{best:.87,hist:[.6,.87],cur:{ids:[[1,1]]}},d2:{best:.5,hist:[.5]},mock:{best:.7,hist:[.7]}},en:true,mb:{"m:1:4":{box:2,due:1,wrong:2},"m:9:1":{box:0,due:1,wrong:1}},stg:{best:{1:{tot:.9,pass:true}},cur:{key:"3",items:[]}},mastered:4}));});await pg.reload();
    const mg=await pg.evaluate(()=>[stPass(1,1),stPass(2,1),S.st[2][1].best,S.mock.hist.length,Object.keys(S.mb).join(),S.mastered,S.stg.best[1].pass,S.note,S.done["1-0"]]);ok(mg.join()==="true,false,0.5,1,m:1:4,4,true,1,true",name+": хуучин явц "+mg);
    await pg.evaluate(()=>{ACT.v("plan");render();});await shot("plan-old");
    /* офлайн */
    await pg.evaluate(()=>navigator.serviceWorker.ready);await pg.waitForTimeout(500);await cx.setOffline(true);await pg.reload();ok(await pg.locator("#main .dayhead").count()===1,name+": офлайн нээгдэнэ");await cx.setOffline(false);
    ok(err.filter(e=>!/ERR_INTERNET_DISCONNECTED/.test(e)).length===0,name+": алдаа 0 "+err.slice(0,3));await cx.close();
  }
  await br.close();srv.close();console.log(`${n-fails}/${n} тэнцсэн`);process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
