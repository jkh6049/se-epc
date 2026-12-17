// 사용자 가이드 캡처 (2026-12-11): 로컬 서버(npm run dev, 127.0.0.1:8787)의 실제 화면을 시험 계정으로 찍어 legacy/public/guide/*.jpg 로 저장
//  사용: node scripts/guide-shots.mjs [이름 일부…]   (이름을 주면 그 캡처만 다시 찍음)
//  · 크롬을 화면 없이 띄워 DevTools 프로토콜로 조작 (설치된 Chrome 사용 · 추가 패키지 없음)
//  · 계정 = 로컬 시험 계정(user1·user2·user3·admin2·admin) · 비밀번호는 GUIDE_PW (기본: 로컬 시험값) — 운영 서버에는 쓰지 않음
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const BASE = "http://localhost:8787";
const PW = process.env.GUIDE_PW || "1234";
const OUT = "legacy/public/guide";
const W = 1600, H = 900;
const CHROME = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const only = process.argv.slice(2);

// 화면 안에서 쓰는 도우미 (문자로 넣어 실행)
const HELP = `/* 캡처에 안 나오게: 실시간 연결 표시(오른쪽 아래 · 창 버튼을 가림) */if(!document.getElementById('g8hide')){const st=document.createElement('style');st.id='g8hide';st.textContent='#livePill{display:none!important}.dw117,.sl117-m{background:rgba(10,15,25,.12)!important}.dn117,.adm117{background:rgba(10,15,25,.22)!important}';document.head.appendChild(st)}
window.__g={
 sleep:ms=>new Promise(r=>setTimeout(r,ms)),
 btn:t=>[...document.querySelectorAll('button,a,[onclick]')].find(b=>b.offsetParent&&b.textContent.replace(/\\s+/g,' ').trim().includes(t)),
 click:async t=>{const b=__g.btn(t);if(b)b.click();await __g.sleep(500);return !!b},
 to:async(sel,dy=-76)=>{const e=typeof sel==='string'?document.querySelector(sel):sel;if(e){e.scrollIntoView();window.scrollBy(0,dy)}await __g.sleep(300);return !!e},
 sec:async(t,dy=-76)=>{const e=[...document.querySelectorAll('h2,h3,b,.sl117-sh b,.tm117-sh b')].find(x=>x.offsetParent&&x.textContent.trim().startsWith(t));return __g.to(e,dy)},
 p:re=>projects.find(x=>re.test(x.name)),
 tab:async t=>{switchTab(t);await __g.sleep(900);window.scrollTo(0,0);await __g.sleep(200)},
 /* 표시(번호 상자) 자리 찾기: q = CSS 선택자(#·.·[ 로 시작) 또는 보이는 글자(그 글자로 시작하는 가장 작은 요소) · up = 몇 단계 위 상자로 */
 find:(q,up,any)=>{const W=innerWidth,H=innerHeight,inV=e=>{const r=e.getBoundingClientRect();if(any)return r.width>4&&r.height>4;return r.width>4&&r.height>4&&r.bottom>2&&r.top<H-2&&r.right>2&&r.left<W-2&&getComputedStyle(e).visibility!=='hidden'};
  let e=null;if(/^[#.\[]/.test(q)){e=[...document.querySelectorAll(q)].find(inV)||null}
  else{const norm=x=>x.replace(/\\s+/g,' ').trim();let best=null,ba=1e12;const top=document.querySelector('.g8')||document.body;
   for(const x of top.querySelectorAll('h1,h2,h3,h4,h5,b,strong,span,div,button,a,th,td,label,p,em,i,li,summary,figcaption')){if(!x.offsetParent&&getComputedStyle(x).position!=='fixed')continue;const t=norm(x.textContent||'');if(!t.startsWith(q)||t.length>q.length+60)continue;if(!inV(x))continue;const r=x.getBoundingClientRect(),ar=r.width*r.height+(t.length-q.length)*200;if(ar<ba){ba=ar;best=x}}e=best}
  for(let i=0;e&&i<(up||0);i++)e=e.parentElement||e;return e},
 marks:L=>{const W=innerWidth,H=innerHeight,out=[],miss=[];for(const [q,label,up] of L){const e=__g.find(q,up);if(!e){miss.push(q);continue}const r=e.getBoundingClientRect(),x0=Math.max(4,r.left-5),y0=Math.max(4,r.top-5),x1=Math.min(W-4,r.right+5),y1=Math.min(H-4,r.bottom+5);
   out.push([+(x0/W*100).toFixed(2),+(y0/H*100).toFixed(2),+((x1-x0)/W*100).toFixed(2),+((y1-y0)/H*100).toFixed(2),label])}return{out,miss}},
 texts:()=>{const H=innerHeight,s=new Set();for(const x of document.querySelectorAll('h1,h2,h3,h4,b,th,button,.l,.k')){if(!x.offsetParent)continue;const r=x.getBoundingClientRect();if(r.bottom<0||r.top>H||r.width<4)continue;const t=(x.textContent||'').replace(/\\s+/g,' ').trim();if(t&&t.length<34)s.add(t)}return[...s].slice(0,90)}
};`;

// ── 한 사업으로 이어 찍기 (2026-12-16 건호): 영업·사업지원 장은 '[예시] 진주혁신도시 공공청사' 한 사업을
//    기회 등록 → 실행예산(견적) → 수주 → Deal Sheet → 승인 요청 순서로 진행한 그 시점 화면. 화면 안에서만 바꾸고 서버로는 보내지 않음(SYNC.tick 끔)
const K0 = "SYNC.tick=function(){};window.confirm=()=>true;const PJ=__g.p(/진주/);const OP={id:'opJJ',name:PJ.name,kind:'입찰',st:2,status:'진행',prob:70,amount:Number(PJ.amount)||1250000000,capacity:String(PJ.capacity||980),client:PJ.client||'',contact:'',address:PJ.address||'',owner:'영업 실무자',next:'계약 조건 협의',due:todayStr().slice(0,8)+'28',type:PJ.type,hist:[],createdAt:new Date().toISOString()};";
// 견적(실행예산) 안: 기본 줄 + 구조물·전기공사·보험료
const KSIM = L => "await __g.tab('bsim');bs116New();bs116Link(" + L + ");bs116Add('기자재','구조물');bs116Add('외주비','전기공사');bs116Add('경비','보험료');await __g.sleep(200);{const T=t=>[...document.querySelectorAll('.bs-pl tbody tr:not(.bs-cat)')].find(r=>r.querySelector('input').value===t),S=(t,v)=>{const a=T(t).querySelectorAll('.bs-mc input.r'),e=a[a.length-1];e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};S('구조물','100');S('전기공사','280000');S('보험료','0.3');S('설치공사','335000000')}await __g.sleep(400);";
// A0 = 등록 전 (현장은 아직 없음) · A1 = 기회 등록됨 · A3 = 견적을 짜서 기회에 연결
const KA0 = K0 + "projects.splice(projects.indexOf(PJ),1);renderAll();await __g.sleep(500);";
const KA1 = KA0 + "opps117.push(OP);renderAll();await __g.sleep(500);";
const KA3 = KA1 + KSIM("'o:opJJ'") + "save();await __g.sleep(500);";
// B1 = 수주 직후 (업체 계약 입력 전 → 수익 구조는 견적 값) · B2 = 업체 계약까지 입력 · B3 = 승인 요청 뒤 결재 의견
const KB = keep => K0 + "OP.status='수주';OP.pid=PJ.id;opps117.push(OP);PJ.dcAmt63=0;PJ.dcNote63='';if(PJ.xl66&&PJ.xl66.terms)PJ.xl66.terms={};delete PJ.bs118;delete PJ.ap117;" + (keep ? "" : "for(let i=subs.length-1;i>=0;i--)if(subs[i].projectId===PJ.id)subs.splice(i,1);") + KSIM("'p:'+PJ.id") + "if(!PJ.bs118)bs116Ds(true);save();await __g.sleep(600);";
const KB1 = KB(false), KB2 = KB(true);
const KB3 = KB2 + "ap117Req(PJ.id);await __g.sleep(500);ap117Send(PJ.id);await __g.sleep(500);{const a=PJ.ap117,at=(a.msgs&&a.msgs[0]||{}).at;a.reqBy='영업 실무자 대리';(a.msgs||[]).forEach(m=>{m.who='영업 실무자 대리'});a.msgs.push({at,who:'임원(시험) 전무',uid:'x1',k:'msg',t:'지체상금 조건이 협력업체 계약에도 같은 비율로 들어갔는지 확인 바랍니다.'},{at,who:'영업 실무자 대리',uid:'x2',k:'msg',t:'전기공사 · 구조물 계약 모두 원청과 같은 0.1%/일로 반영했습니다. 특별조건·리스크 3번 항목에 적어 두었습니다.'})}try{ap117Close()}catch(e){}";
// 계약 승인까지 실제 절차대로 (요청 → 승인 → Rev.1 저장) · 이름만 예시 이름으로
const KAP = "window.confirm=()=>true;delete PJ.ap117;ap117Req(PJ.id);await __g.sleep(500);ap117Send(PJ.id);await __g.sleep(500);{const o=ACC.ap;ACC.ap=true;ap117Do(PJ.id,'승인');ACC.ap=o}await __g.sleep(400);{const a=PJ.ap117;a.reqBy='영업 실무자 대리';a.by='임원(시험) 전무';(a.msgs||[]).forEach((m,i)=>{m.who=i?'임원(시험) 전무':'영업 실무자 대리'});if(PJ.rev117&&PJ.rev117[0])PJ.rev117[0].who='임원(시험) 전무'}try{ap117Close()}catch(e){}";
// C = 승인 · 인수 뒤 시공 단계 (사업관리 장): 자재 반입까지 마일스톤 완료 · 착수금 입금 · 실행예산 등록
const KC = "SYNC.tick=function(){};const PJ=__g.p(/진주/);PJ.stage='build';PJ.xl66=PJ.xl66||{};(PJ.xl66.ov=PJ.xl66.ov||{}).hoBy='사업관리 실무자 대리';PJ.xl66.ov.hoDate='2027-02-10';" + KAP + "milestones.filter(m=>m.projectId===PJ.id).forEach(m=>{if(m.order<=14){m.status='완료';m.doneDate=m.planDate}});{const P=payments.filter(m=>m.projectId===PJ.id&&m.dir==='수금'),D=[['2026-12-20','2026-12-21','2026-12-24','완료'],['2027-03-31','','','예정'],['2027-05-20','','','예정']];P.forEach((m,i)=>{const d=D[i];if(d){m.planDate=d[0];m.reqDate=d[1];m.paidDate=d[2];m.status=d[3]}})}PJ.budget={status:'승인',approvedAt:'2026-12-11',lines:{'모듈':380000000,'인버터':90000000,'구조물':180000000,'전기공사':260000000,'설계·인허가':30000000,'보증·보험':8750000},memo:{},changes:[]};renderAll();await __g.sleep(600);";
// H = 착공 직전, 사업지원이 사업관리로 인계 (공사계획신고·하도급 계약까지 완료 · 인수인계 자료 확인 · 인수 담당 지정)
const KH = "SYNC.tick=function(){};const PJ=__g.p(/진주/);PJ.stage='start';" + KAP + "{const M=milestones.filter(m=>m.projectId===PJ.id),s=M.find(m=>/착공/.test(m.name||m.title||'')),lim=s?s.order:9;M.forEach(m=>{if(m.order<=lim){m.status='완료';m.doneDate=m.planDate}})}{const X=PJ.xl66=PJ.xl66||{};X.ov=X.ov||{};X.ov.hoBy='사업관리 실무자 대리';X.ov.hoDate='2027-02-10';const L=['계약\\\\진주_사업구조요약.xlsx','계약\\\\원청_도급계약서.pdf','계약\\\\전기공사_하도급계약서.pdf','','계약\\\\모듈·인버터·구조물_공급계약서.pdf','계약\\\\인허가_용역계약서.pdf',''],O=['확인','확인','확인','해당 없음','확인','확인','해당 없음'],N=['','','','지붕형 — 토목 없음','','',''];X.ho=['프로젝트 사업구조 요약 (본 시트)','원청 계약서','전기공사 계약서','토목 계약서','기자재 계약서 (모듈·인버터·구조물·수배전반)','용역 계약서 (인허가 등)','기타 계약서'].map((d,i)=>({doc:d,loc:L[i],ok:O[i],note:N[i]}))}renderAll();await __g.sleep(600);";
const OPENDS = s => "await __g.tab('projects');openDetail(PJ.id,'deal');await __g.sleep(900);" + (s ? "ds117Sec(PJ.id,'" + s + "');await __g.sleep(500);" : "") + "window.scrollTo(0,0)";

// 캡처 목록: f = 파일 이름 · who = 계정 · card = 들어갈 카드 · go = 화면에서 할 일 · url = 그 주소로 바로
const SHOTS = [
  // ── 시작하기
  { f: "start_1", who: null, url: "/login" },
  { f: "start_2", who: null, url: "/login", go: `pick('sales')` },
  { f: "start_4", who: "user1", card: "sales" },
  { f: "start_5", who: "user1", card: "sales", go: `document.querySelector('#acc117 button,#acc117')?.click();await __g.sleep(400)` },
  { f: "start_3", who: "user1", card: "sales", go: `card117('pm');await __g.sleep(1200)` },
  // ── 화면 구성
  { f: "ui_1", who: "user3", card: "pm" },
  { f: "ui_2", who: "user3", card: "pm", go: `await __g.click('만들기')` },
  { f: "ui_3", who: "user3", card: "pm", go: `await __g.click('업로드')` },
  { f: "ui_4", who: "user3", card: "pm", go: `const i=document.getElementById('gSearch');i.focus();i.value='세종';globalSearch('세종');await __g.sleep(700)` },
  // ── 영업
  { f: "sales_1", who: "user1", card: "sales", go: KA1 + `await __g.tab('home')` },
  { f: "sales_2", who: "user1", card: "sales", go: KA1 + `await __g.tab('home');await __g.sec('진행 중 기회')` },
  { f: "sales_3", who: "user1", card: "sales", go: KA0 + `await __g.tab('home');await __g.click('영업 기회 등록');{const v=(k,x)=>{const e=document.getElementById('sl117-'+k);if(e){e.value=x;e.dispatchEvent(new Event('change',{bubbles:true}))}};v('name',OP.name);v('kind','입찰');v('client',OP.client);v('amount','12.5억');v('prob','70');v('capacity',OP.capacity);v('address',OP.address);v('next',OP.next);v('owner',OP.owner)}await __g.sleep(300)` },
  { f: "sales_4", who: "user1", card: "sales", go: KB1 + `await __g.tab('projects')` },
  { f: "sales_5", who: "user1", card: "sales", go: KB1 + OPENDS('') },
  { f: "sales_6", who: "user1", card: "sales", go: KB2 + `window.open=()=>{const f=document.createElement("iframe");f.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:999999;background:#fff";document.body.appendChild(f);return f.contentWindow};ov117Open(PJ.id);await __g.sleep(1200)` },
  { f: "sales_7", who: "user1", card: "sales", go: KB2 + OPENDS('') + `;ap117Req(PJ.id);await __g.sleep(600)` },
  { f: "sales_8", who: "user1", card: "sales", go: KB3 + OPENDS('') + `;ap117Open(PJ.id);await __g.sleep(700)` },
  // ── 사업지원
  { f: "sup_1", who: "user2", card: "support" },
  { f: "sup_2", who: "user2", card: "support", go: `await __g.sec('착공 전 현장')` },
  { f: "sup_3", who: "user2", card: "support", go: `await __g.sec('영업에서 넘어온')` },
  { f: "sup_4", who: "user2", card: "support", go: `await __g.tab('permit')` },
  { f: "sup_5", who: "user2", card: "support", go: `await __g.tab('tasks@support')` },
  { f: "sup_6", who: "user2", card: "support", go: `await __g.tab('progress@support')` },
  // ── 사업관리
  { f: "pm_1", who: "user3", card: "pm" },
  { f: "pm_2", who: "user3", card: "pm", go: `await __g.sec('착공 이후 현장')` },
  { f: "pm_3", who: "user3", card: "pm", go: `await __g.sec('수금 현황')` },
  { f: "pm_4", who: "user3", card: "pm", go: `await __g.tab('projects')` },
  { f: "pm_5", who: "user3", card: "pm", go: KC + `openDetail(PJ.id);await __g.sleep(1100);window.scrollTo(0,0)` },
  { f: "pm_11", who: "user3", card: "pm", go: KC + `openDetail(PJ.id);await __g.sleep(1100);await __g.to(__g.find('01기본정보',0,1),-96)` },
  { f: "pm_12", who: "user3", card: "pm", go: KC + `openDetail(PJ.id);await __g.sleep(1100);await __g.to(__g.find('04공정',0,1),-96)` },
  { f: "pm_13", who: "user3", card: "pm", go: KC + `openDetail(PJ.id);await __g.sleep(1100);await __g.to(__g.find('05원가 구성',0,1),-96)` },
  { f: "pm_15", who: "user3", card: "pm", go: KC + `openDetail(PJ.id,'pay');await __g.sleep(1100);window.scrollTo(0,0)` },
  // 원가는 ERP 결산·전표가 있어야 막대가 나와서 예시 현장(ERP 자료 없음) 대신 기존 현장 화면 유지
  { f: "pm_16", who: "user3", card: "pm", go: `openDetail(__g.p(/월계/).id,'cost');await __g.sleep(1100);window.scrollTo(0,0)` },
  { f: "pm_17", who: "user3", card: "pm", go: KC + `openDetail(PJ.id,'ms');await __g.sleep(1100);window.scrollTo(0,0)` },
  { f: "pm_18", who: "user3", card: "pm", go: `openDetail(__g.p(/세종/).id,'deal');await __g.sleep(1300);await __g.to('.dss-bar',-150)` },
  { f: "pm_19", who: "user3", card: "pm", go: `const p=__g.p(/세종/);openDetail(p.id,'deal');await __g.sleep(1000);dsSite(p.id,sitesOf(p.id)[0].id);await __g.sleep(900);await __g.to('.dss-bar',-150)` },
  { f: "pm_20", who: "user3", card: "pm", go: `openDetail(__g.p(/세종/).id,'sites');await __g.sleep(1100);window.scrollTo(0,0)` },
  { f: "pm_6", who: "user3", card: "pm", go: `await __g.tab('billing')` },
  { f: "pm_7", who: "user3", card: "pm", go: `await __g.tab('gantt')` },
  { f: "pm_8", who: "user3", card: "pm", go: `await __g.tab('perf')` },
  { f: "pm_9", who: "user3", card: "pm", go: `await __g.tab('erp:weekly');await __g.sleep(2500)` },
  { f: "pm_10", who: "user3", card: "pm", go: `await __g.tab('rptx')` },
  // ── 공통 업무
  { f: "work_1", who: "user3", card: "pm", go: `settings.taskView='site';await __g.tab('tasks')` },
  { f: "work_6", who: "user3", card: "pm", go: `await __g.tab('tasks');await __g.click('표');await __g.sleep(500);window.scrollTo(0,0)` },
  { f: "work_2", who: "user3", card: "pm", go: `await __g.tab('progress')` },
  { f: "work_3", who: "user3", card: "pm", go: `TL63.tab='all';await __g.tab('progress')` },
  { f: "work_4", who: "user3", card: "pm", go: `await __g.tab('ap117');await __g.sec('결재 이력')` },
  { f: "work_5", who: "user3", card: "pm", go: `await __g.tab('ap117');await __g.sec('결재 이력');document.querySelector('#tab-ap117 .ah tbody tr')?.click();await __g.sleep(600)` },
  // ── 시뮬레이터 (영업·사업지원) · 화면에서 바꾼 값은 저장하지 않음 (save 를 비움)
  { f: "sim_1", who: "user1", card: "sales", go: `await __g.tab('gsim')` },
  { f: "gs_2", who: "user1", card: "sales", go: `await __g.tab('gsim');const __a=document.querySelector('.gs-side'),__c=document.querySelector('.gs-in-w .gs-card:nth-child(2)');window.scrollTo(0,__a.parentElement.getBoundingClientRect().top+scrollY-84);await __g.sleep(250);for(let __i=0;__i<3;__i++){const __a2=document.querySelector('.gs-side'),__c2=document.querySelector(__c.matches('.gs-card:nth-child(2)')?'.gs-in-w .gs-card:nth-child(2)':__c.matches('.gs-card:nth-child(3)')?'.gs-in-w .gs-card:nth-child(3)':'.gs-in-w .gs-card:nth-child(4)');__a2.scrollTop+=__c2.getBoundingClientRect().top-__a2.getBoundingClientRect().top-10;await __g.sleep(600)}` },
  { f: "gs_3", who: "user1", card: "sales", go: `await __g.tab('gsim');const __a=document.querySelector('.gs-side'),__c=document.querySelector('.gs-in-w .gs-card:nth-child(3)');window.scrollTo(0,__a.parentElement.getBoundingClientRect().top+scrollY-84);await __g.sleep(250);for(let __i=0;__i<3;__i++){const __a2=document.querySelector('.gs-side'),__c2=document.querySelector(__c.matches('.gs-card:nth-child(2)')?'.gs-in-w .gs-card:nth-child(2)':__c.matches('.gs-card:nth-child(3)')?'.gs-in-w .gs-card:nth-child(3)':'.gs-in-w .gs-card:nth-child(4)');__a2.scrollTop+=__c2.getBoundingClientRect().top-__a2.getBoundingClientRect().top-10;await __g.sleep(600)}` },
  { f: "gs_4", who: "user1", card: "sales", go: `await __g.tab('gsim');const d=document.querySelector('.gs-in-w .gs-card:nth-child(4) details');if(d)d.open=true;const __a=document.querySelector('.gs-side'),__c=document.querySelector('.gs-in-w .gs-card:nth-child(4)');window.scrollTo(0,__a.parentElement.getBoundingClientRect().top+scrollY-84);await __g.sleep(250);for(let __i=0;__i<3;__i++){const __a2=document.querySelector('.gs-side'),__c2=document.querySelector(__c.matches('.gs-card:nth-child(2)')?'.gs-in-w .gs-card:nth-child(2)':__c.matches('.gs-card:nth-child(3)')?'.gs-in-w .gs-card:nth-child(3)':'.gs-in-w .gs-card:nth-child(4)');__a2.scrollTop+=__c2.getBoundingClientRect().top-__a2.getBoundingClientRect().top-10;await __g.sleep(600)}` },
  { f: "gs_5", who: "user1", card: "sales", go: `await __g.tab('gsim');await __g.sleep(1500);await __g.to('#gs116paper',-80)` },
  { f: "gs_6", who: "user1", card: "sales", go: `await __g.tab('gsim');await __g.sleep(1500);await __g.to('#gsf-m',-90)` },
  { f: "gs_7", who: "user1", card: "sales", go: `await __g.tab('gsim');await __g.sleep(1500);await __g.to('#gst-r',-90)` },
  { f: "gs_8", who: "user2", card: "support", go: `save=()=>{};await __g.tab('gsim');gs116Tab('gt');await __g.sleep(600);const __a=document.querySelector('.gs-side'),__c=document.querySelector('.gs-in-w .gs-card:nth-child(3)');window.scrollTo(0,__a.parentElement.getBoundingClientRect().top+scrollY-84);await __g.sleep(250);for(let __i=0;__i<3;__i++){const __a2=document.querySelector('.gs-side'),__c2=document.querySelector(__c.matches('.gs-card:nth-child(2)')?'.gs-in-w .gs-card:nth-child(2)':__c.matches('.gs-card:nth-child(3)')?'.gs-in-w .gs-card:nth-child(3)':'.gs-in-w .gs-card:nth-child(4)');__a2.scrollTop+=__c2.getBoundingClientRect().top-__a2.getBoundingClientRect().top-10;await __g.sleep(600)}` },
  { f: "sim_2", who: "user1", card: "sales", go: KA3 + `window.scrollTo(0,0)` },
  { f: "bs_7", who: "user1", card: "sales", go: KA3 + `await __g.to('.bs-meta',-84)` },
  { f: "bs_2", who: "user1", card: "sales", go: KA3 + `await __g.to('.bs-help',-84)` },
  { f: "bs_3", who: "user1", card: "sales", go: KA3 + `await __g.to('.bs-pl',-84)` },
  { f: "bs_4", who: "user1", card: "sales", go: KA3 + `bs116V('dist');await __g.sleep(400);await __g.to('.bs-tabs',-84)` },
  { f: "bs_5", who: "user1", card: "sales", go: KA3 + `bs116V('sens');await __g.sleep(400);await __g.to('.bs-tabs',-84)` },
  { f: "bs_6", who: "user1", card: "sales", go: KA3 + `bs116V('cash');await __g.sleep(900);await __g.to('.bs-tabs',-84)` },
  { f: "bsf_1", who: "user2", card: "support", go: `save=()=>{};await __g.tab('bsim');{const p=__g.p(/진주/);if(!Object.keys((p.budget||{}).lines||{}).length)p.budget=Object.assign(p.budget||{},{status:'승인',approvedAt:'2026-12-10',lines:{'모듈':196000000,'인버터':42000000,'구조물':98000000,'전기공사':560000000,'토목':60000000,'설계·인허가':45000000,'보증·보험':25000000},memo:{'모듈':'650W'}});bs116From(p.id)};await __g.sleep(4200);window.scrollTo(0,0)` },
  { f: "bsf_2", who: "user2", card: "support", go: `save=()=>{};await __g.tab('bsim');{const p=__g.p(/진주/);if(!Object.keys((p.budget||{}).lines||{}).length)p.budget=Object.assign(p.budget||{},{status:'승인',approvedAt:'2026-12-10',lines:{'모듈':196000000,'인버터':42000000,'구조물':98000000,'전기공사':560000000,'토목':60000000,'설계·인허가':45000000,'보증·보험':25000000},memo:{'모듈':'650W'}});bs116From(p.id)};await __g.sleep(300);{const T=t=>[...document.querySelectorAll('.bs-pl tbody tr:not(.bs-cat)')].find(r=>r.querySelector('input').value===t),S=(t,v)=>{const a=T(t).querySelectorAll('.bs-mc input.r'),e=a[a.length-1];e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};S('전기공사','590000000');S('구조물','92000000')}bs116V('cmp');await __g.sleep(4200);await __g.to('.bs-tabs',-84)` },
  // ── Deal Sheet 구역별 · 현장 인수
  { f: "ds_2", who: "user1", card: "sales", go: KB2 + OPENDS('ct') },
  { f: "ds_3", who: "user1", card: "sales", go: KB2 + OPENDS('pl') },
  { f: "ds_8", who: "user1", card: "sales", go: KB1 + OPENDS('pl') },
  { f: "ds_4", who: "user1", card: "sales", go: KB2 + OPENDS('eq') },
  { f: "ds_5", who: "user1", card: "sales", go: KB2 + OPENDS('rk') },
  { f: "ds_6", who: "user1", card: "sales", go: KB2 + OPENDS('ho') },
  { f: "ds_7", who: "user1", card: "sales", go: KB2 + `await __g.tab('projects');openDetail(PJ.id,'deal');await __g.sleep(900);await __g.to('.ds117-side .ds117-card:nth-child(2)',-72)` },
  { f: "sd_1", who: "user2", card: "support", go: `const id=__g.p(/진주/).id;openDetail(id);await __g.sleep(1100);window.scrollTo(0,0)` },
  { f: "sd_2", who: "user2", card: "support", go: `const id=__g.p(/진주/).id;openDetail(id,'deal');await __g.sleep(900);ds117Sec(id,'ct');await __g.sleep(500);window.scrollTo(0,0)` },
  { f: "sd_3", who: "user2", card: "support", go: `const id=__g.p(/진주/).id;openDetail(id,'deal');await __g.sleep(900);ds117Sec(id,'ho');await __g.sleep(500);window.scrollTo(0,0)` },
  { f: "sd_4", who: "user2", card: "support", go: KH + `await __g.tab('projects');openDetail(PJ.id,'deal');await __g.sleep(900);ds117Sec(PJ.id,'ho');await __g.sleep(500);window.scrollTo(0,0)` },
  { f: "sd_5", who: "user2", card: "support", go: KH + `await __g.tab('projects');openDetail(PJ.id,'deal');await __g.sleep(900);ds117Sec(PJ.id,'ov');await __g.sleep(500);await __g.to(__g.find('사업관리팀 인수 담당',1,1),-260)` },
  // ── 대표·임원진
  { f: "ex_1", who: "admin2", card: "exec" },
  { f: "ex_2", who: "admin2", card: "exec", go: `await __g.to('#ex117')` },
  { f: "ex_3", who: "admin2", card: "exec", go: `await __g.sec('현장 지도')` },
  { f: "ex_4", who: "admin2", card: "exec", go: `await __g.sec('현장별 현황')` },
  { f: "ex_7", who: "admin2", card: "exec", go: `await __g.to('#tr116',-90)` },
  { f: "ex_8", who: "admin2", card: "exec", go: `openDetail(__g.p(/반도/).id);await __g.sleep(1100);window.scrollTo(0,0)` },
  { f: "ex_5", who: "admin2", card: "exec", go: `await __g.tab('ap117')` },
  { f: "ex_6", who: "admin2", card: "exec", go: `ap117Open(__g.p(/통영/).id);await __g.sleep(600)` },
];

// 번호 표시: 캡처 파일 → [찾을 곳(CSS 선택자 또는 보이는 글자), 설명, 몇 단계 위 상자]  (가이드 왼쪽 '따라 하기'에 같은 번호로 나옴)
const M = {
  start_1: [["대표 · 임원진", "대표·임원진 — 사업부 숫자와 승인", 1], ["실무자", "실무자 — 내 팀을 골라 들어감", 1], ["사용자 가이드", "지금 보고 있는 가이드", 1]],
  start_5: [["비밀번호 변경", "첫 화면 · 비밀번호 변경 · 로그아웃", 1]],
  ui_1: [["+ 만들기", "새로 만들기"], ["⇧ 업로드", "엑셀 올리기"], ["? 도움말", "이 화면 설명"], ["단계별 현장", "단계별 현장 수 — 누르면 아래 표가 걸러짐", 2]],
  sales_1: [["+ 영업 기회 등록", "새 영업 기회 등록"], ["진행 중 기회", "진행 중 기회 표"]],
  sales_2: [[".sl117-st", "단계 막대 — 눌러서 단계 이동"], ["다음 마감", "마감이 지나면 빨간색"]],
  sales_5: [["프로젝트 개요", "왼쪽 6개 구역을 차례로", 2], ["손익 요약", "입력하는 대로 계산되는 손익", 2], ["입력 체크", "필수 칸 중 빠진 칸", 1]],
  sales_7: [["결재 라인", "결재 라인 (기안 → 승인)", 2], ["승인 요청 올리기", "올리면 결재자 화면에 표시"]],
  sales_8: [["개요서 보기·출력", "그 시점 개요서 확인"], ["의견 남기기", "결재 의견 주고받기"]],
  sup_1: [["단계별 현장", "인수 → 설계 → 인허가 → 공사계획신고", 2], ["착공 전 현장", "착공 전 현장 표"]],
  sup_2: [["마일스톤 (완료/전체)", "완료한 마일스톤 수"], ["Deal Sheet", "Deal Sheet 완성도"]],
  sup_3: [["영업에서 넘어온 현장", "인수할 현장", 2], ["인허가 진행", "다가오는 인허가 일정", 2]],
  pm_1: [["단계별 현장", "착공 → 조달 → 시공 → 사용전검사 → 준공·인계", 2], ["착공 이후 현장", "현장 표 — 행을 누르면 현장 개요"], ["2주 일정", "지난 일정과 2주 안 일정"]],
  pm_2: [["마일스톤 (완료/전체)", "완료 개수 (진행률과 다른 숫자)"], ["2주 안 일정", "지연 · 2주 안 일정만 보기", 1]],
  pm_3: [["수금 현황", "현장별 수금률과 다음 회차", 2]],
  pm_4: [["단계 보드", "보기 전환: 카드 · 표 · 단계 보드", 1], ["전체 현장 보기", "내 팀 현장만 보임 — 전체로 전환"], ["마일스톤 ", "마일스톤 완료 개수와 진행률(회계)", 1]],
  pm_5: [[".stp15", "진행 단계 — 현재 단계가 깜박임"], [".gap15", "미작성 항목 — 누르면 입력하는 곳으로"], ["엑셀로 올리기", "표준 엑셀로 한 번에 등록·수정"]],
  pm_11: [["01기본정보", "01 계약 · 실행예산 · 이익", 2], ["02주요 기자재", "02 기자재와 조달 일정", 2], ["03이해관계자", "03 원청 · 담당", 2]],
  pm_12: [["04공정", "04 월별 공정률 · 수금 · 집행", 2]],
  pm_13: [["05원가 구성", "05 실행예산 구성과 집행", 2], ["06인허가", "06 인허가 · 준공 관문", 2], ["07리스크", "07 지연 · 경고", 2]],
  pm_15: [["수금 — 발주처", "발주처에서 받을 회차"], ["지급 — 협력사·기자재·용역", "협력사에 줄 회차"], ["+ 회차 추가", "월 기성 회차"]],
  pm_16: [["실행예산 올리기", "실행예산은 ERP 엑셀로만"], ["월 결산 입력", "월 결산 직접 입력"]],
  pm_17: [["+ 마일스톤 추가", "마일스톤 추가"], ["기본 마일스톤 불러오기", "표준 목록 불러오기"], ["준공기한에 맞춰 재배분", "준공기한 기준으로 일정 다시 나누기"]],
  pm_18: [[".dss-bar", "메인 / 사이트 전환"], [".dss-box", "계약금액을 사이트별로 배분"]],
  pm_19: [[".dss-bar button.on", "지금 보는 사이트"], ["입력 체크", "사이트별 입력 체크", 1]],
  pm_20: [["+ 사이트 추가", "사이트 추가"]],
  pm_6: [["월 기성 회차 (상신·접수)", "월 기성 회차 탭"], ["현장별 기성·수금", "현장별 청구 · 수금 · 미수"]],
  pm_8: [[".dup15-n", "회사 전체 매출·이익은 연간 손익실적"], ["#tab-perf .pf-kpi", "계약잔액 · 미수금 · 현금 과부족"], ["현장별 진행률 vs 원가 집행률", "막대 = 진행률 · 세로선 = 원가 집행률"]],
  work_1: [["상태 보드", "보기 전환: 현장별 · 목록 · 상태 보드 · 표", 1], ["+ 새 Task", "Task 만들기"], ["내 담당만", "내 것만 보기"]],
  work_6: [[".tt14-seg", "구분: 시공 · A/S · O&M"], ["엑셀 다운로드", "표 그대로 엑셀로"]],
  work_2: [["전체 흐름", "날짜별 전체 흐름"], ["최근 순", "정렬 · 카드/표 전환", 1]],
  work_4: [["결재 의견 · 반려 사유", "의견 · 반려 사유"], ["내 요청만", "내가 올린 것만", 1]],
  sim_1: [["+ 새 안", "새 안 · 현장에서 불러오기"], [".gs-side", "입력 — 오른쪽 창 한 곳에서"], [".gs-pw", "결과 — 입력하면 바로 다시 계산"], ["보고서 (인쇄·PDF)", "제안서용 보고서"]],
  gs_2: [[".gs-in-w .gs-card:nth-child(2) .gs-seg", "설치 유형"], [".gs-in-w .gs-card:nth-child(2) .gs-fs", "용량 · 경사각 · 방위각 · 음영 · 열화"]],
  gs_3: [[".gs-tabs", "일사·경사면 / 실측 보정 / 보증 검토"]],
  gs_4: [[".gs-in-w .gs-card:nth-child(4) .gs-seg", "수익 모델 고르기"], [".gs-in-w .gs-card:nth-child(4) .gs-fs", "모델별 단가 칸"], [".gs-ref select", "전기요금표에서 계산"], ["SMP 불러오기", "전력거래소 SMP 참고값"]],
  gs_5: [[".gp-ks", "핵심 숫자 4칸"]],
  gs_7: [["#gst-r .gp-btn", "표 복사"]],
  gs_8: [[".gs-gtk", "미달 확률 · 예상 보전액"]],
  sim_2: [["+ 새 안", "새 안 · 현장 실행예산에서 불러오기"], [".bs-meta", "용량 · 계약금액 = 모든 줄의 계산 기준"], [".bs-ks", "이윤 = 계약금액 − 직접비계"], ["엑셀 내려받기", "갑지 · Supply list · 자금수지 엑셀"]],
  bs_2: [[".bs-help", "수량 기준별 넣는 값과 예"]],
  bs_7: [[".bs-lk", "연결할 영업 기회 · 현장과 자동 반영 상태"]],
  bs_3: [[".bs-addsel", "품목 추가 — 수량 기준이 정해져 들어옴"], [".bs-pl tbody tr:not(.bs-cat) td:nth-child(2)", "규격 = 모델명 · 사양"], [".bs-pl tbody tr:not(.bs-cat) td:nth-child(4)", "수량 × 단가 — 흰 칸만 입력 · 점선 칸은 자동"]],
  ds_8: [[".ds118", "연결된 시뮬레이션의 원가 구성"], [".ds117-prs", "매입 · 기타 직접비 옆에 시뮬레이션 값"]],
  bs_4: [[".bs-gap", "허용 직접비와 지금 직접비의 차이"], [".bs-act", "체크한 줄에 나눠 적용"]],
  bs_6: [[".bs-pay", "지급조건: 비율 · 월"]],
  bsf_1: [[".bs-sel.inl", "현장 승인 실행예산 불러오기"]],
  bsf_2: [[".bs-two .bs-card", "이윤 증감 원인 (큰 순)"]],
  ds_3: [[".ds117-prs", "매출 − 매입 − 기타 직접비 = 예상 이익"], [".ds118-sd", "실행예산 불러오기 — 어느 구역에서든 보임"]],
  ds_6: [[".ds117-ok", "받는 쪽에서 '확인'으로"]],
  ds_7: [[".ds117-side .ds117-card:nth-child(2)", "빠진 칸 — 누르면 그 칸으로"], [".ds117-xb", "엑셀 받기 · 올리기"]],
  sd_4: [["인수 확인", "모두 '확인'(또는 해당 없음)이면 인계 완료"], ["인수인계 요약", "넘길 내용을 한 장으로 출력"]],
  sd_5: [["사업관리팀 인수 담당", "인수 담당과 인수인계일", 1]],
  sd_1: [[".stp15", "진행 단계"], ['#dTabs .subtab[data-d="deal"]', "Deal Sheet 탭"]],
  ex_1: [[".m59-ks", "핵심 숫자 6칸"], ["#tr116 .sc-seg", "항목 전환 · 누적/월별", 1], ["주간보고", "주간보고 바로가기"]],
  ex_7: [["원가 집행 흐름", "원가 전표 · 수금 전표 흐름", 1], ["3개월", "기간 · 묶음 단위", 2]],
  ex_2: [["사업 흐름", "영업 → 계약 승인 → 사업지원 → 사업관리", 2], ["경영진 요청", "안건 구분", 1], ["결정 기록", "결정 내용 남기기"]],
  ex_4: [[".m59-lg15", "표 읽는 법"], [".stp15m", "단계 — 12단계 중 현재 위치"], [".m59-sg", "상태와 그 이유", 1]],
  ex_8: [[".stp15", "같은 12단계가 크게"], [".gap15", "비어 있는 항목"]],
  ex_5: [["승인 요청", "대기 중인 요청"], ["결재 이력", "지난 결재"]],
};
for (const s of SHOTS) if (M[s.f]) s.m = M[s.f];

// ---------- DevTools 연결 ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "guide-chrome-"));
const port = 9333;
const ch = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${tmp}`, `--window-size=${W},${H}`, "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, seq = 0;
const wait = new Map();
async function connect() {
  for (let i = 0; i < 50; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const pg = l.find((t) => t.type === "page"); if (pg) return pg.webSocketDebuggerUrl; } catch {}
    await sleep(200);
  }
  throw new Error("크롬 연결 실패");
}
function send(method, params = {}) {
  return new Promise((res, rej) => { const id = ++seq; const t = setTimeout(() => { wait.delete(id); rej(new Error(method + " 응답 없음")); }, 25000); wait.set(id, { res: (v) => { clearTimeout(t); res(v); }, rej: (e) => { clearTimeout(t); rej(e); } }); ws.send(JSON.stringify({ id, method, params })); });
}
async function evalJs(expr) {
  const r = await send("Runtime.evaluate", { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value;
}
async function nav(url) {
  await send("Page.navigate", { url: BASE + url });
  for (let i = 0; i < 60; i++) { await sleep(150); try { if ((await evalJs("return document.readyState")) === "complete") break; } catch {} }
}
async function login(who, card) {
  await nav("/logout");
  if (!who) return;
  const ok = await evalJs(`const fd=new URLSearchParams();fd.set('id',${JSON.stringify(who)});fd.set('password',${JSON.stringify(PW)});fd.set('card',${JSON.stringify(card)});const r=await fetch('/login',{method:'POST',body:fd,redirect:'manual'});return r.type==='opaqueredirect'`);
  if (!ok) throw new Error(`${who} 로그인 실패`);
}

(async () => {
  ws = new WebSocket(await connect());
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  ws.addEventListener("message", (m) => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { const w = wait.get(d.id); wait.delete(d.id); d.error ? w.rej(new Error(d.error.message)) : w.res(d.result); } });
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  fs.mkdirSync(OUT, { recursive: true });
  // 밝은 테마로 통일 (처음 쓰는 사람 기본 화면)
  await nav("/login");
  await evalJs(`localStorage.setItem('epc-settings-v2',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('epc-settings-v2')||'{}'),{theme:'light'})));return 1`);
  const MF = `${OUT}/marks.json`; const MARKS = fs.existsSync(MF) ? JSON.parse(fs.readFileSync(MF, "utf8")) : {}; const missed = [], TEXTS = {};
  let who0 = "~";
  const done = [], bad = [];
  for (const s of SHOTS) {
    if (only.length && !only.some((o) => s.f.includes(o))) continue;
    for (let tryN = 0; tryN < 2; tryN++) try {
      if (s.who !== who0 || s.url) { await login(s.who, s.card); who0 = s.who; }
      await nav(s.url || `/?card=${s.card}`);
      await sleep(s.url ? 900 : 3800);
      await evalJs(HELP + "return 1");
      if (s.go) { await evalJs(s.go + ";return 1"); await sleep(700); }
      if (s.m) { const r = await evalJs(`return __g.marks(${JSON.stringify(s.m)})`); MARKS[s.f] = r.out; if (r.miss.length) missed.push(`${s.f}: ${r.miss.join(" | ")}`); } else delete MARKS[s.f];
      if (process.env.GUIDE_TEXTS) TEXTS[s.f] = await evalJs("return __g.texts()");
      const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
      fs.writeFileSync(`${OUT}/${s.f}.jpg`, Buffer.from(shot.data, "base64"));
      done.push(s.f); console.log("  " + s.f);
      who0 = s.url ? "~" : s.who; // 바로 주소로 간 캡처 뒤에는 다시 로그인
      break;
    } catch (e) { who0 = "~"; if (tryN) { bad.push(`${s.f}: ${e.message}`); console.log("  실패 " + s.f + " " + e.message); } } // 한 번 더 시도 (로그아웃 직후 첫 로그인이 가끔 멈춤)
  }
  fs.writeFileSync(MF, JSON.stringify(MARKS));
  if (process.env.GUIDE_TEXTS) fs.writeFileSync(process.env.GUIDE_TEXTS, JSON.stringify(TEXTS, null, 0));
  console.log(`찍음 ${done.length}장`);
  { const gf = "legacy/guide.js", gs = fs.readFileSync(gf, "utf8"), v = new Date().toISOString().replace(/\D/g, "").slice(2, 12); fs.writeFileSync(gf, gs.replace(/const GV="[^"]*"/, 'const GV="' + v + '"')); }
  if (missed.length) console.log("표시 자리 못 찾음\n" + missed.join("\n"));
  if (bad.length) console.log("실패\n" + bad.join("\n"));
  ws.close(); ch.kill();
  setTimeout(() => { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {} process.exit(0); }, 600);
})().catch((e) => { console.error(e); ch.kill(); process.exit(1); });
