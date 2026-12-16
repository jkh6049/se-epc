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
  { f: "sales_1", who: "user1", card: "sales" },
  { f: "sales_2", who: "user1", card: "sales", go: `await __g.sec('진행 중 기회')` },
  { f: "sales_3", who: "user1", card: "sales", go: `await __g.click('영업 기회 등록')` },
  { f: "sales_4", who: "user1", card: "sales", go: `await __g.tab('projects')` },
  { f: "sales_5", who: "user1", card: "sales", go: `openDetail(__g.p(/진주/).id,'deal');await __g.sleep(900);window.scrollTo(0,0)` },
  { f: "sales_6", who: "user1", card: "sales", go: `window.open=()=>{const f=document.createElement("iframe");f.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:999999;background:#fff";document.body.appendChild(f);return f.contentWindow};ov117Open(__g.p(/진주/).id);await __g.sleep(1200)` },
  { f: "sales_7", who: "user1", card: "sales", go: `ap117Req(__g.p(/진주/).id);await __g.sleep(600)` },
  { f: "sales_8", who: "user1", card: "sales", go: `ap117Open(__g.p(/통영/).id);await __g.sleep(600)` },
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
  { f: "pm_5", who: "user3", card: "pm", go: `openDetail(__g.p(/월계/).id);await __g.sleep(1100);window.scrollTo(0,0)` },
  { f: "pm_11", who: "user3", card: "pm", go: `openDetail(__g.p(/월계/).id);await __g.sleep(1100);await __g.to(__g.find('01기본정보',0,1),-96)` },
  { f: "pm_12", who: "user3", card: "pm", go: `openDetail(__g.p(/월계/).id);await __g.sleep(1100);await __g.to(__g.find('04공정',0,1),-96)` },
  { f: "pm_13", who: "user3", card: "pm", go: `openDetail(__g.p(/월계/).id);await __g.sleep(1100);await __g.to(__g.find('05원가 구성',0,1),-96)` },
  { f: "pm_15", who: "user3", card: "pm", go: `openDetail(__g.p(/월계/).id,'pay');await __g.sleep(1100);window.scrollTo(0,0)` },
  { f: "pm_16", who: "user3", card: "pm", go: `openDetail(__g.p(/월계/).id,'cost');await __g.sleep(1100);window.scrollTo(0,0)` },
  { f: "pm_17", who: "user3", card: "pm", go: `openDetail(__g.p(/월계/).id,'ms');await __g.sleep(1100);window.scrollTo(0,0)` },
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
  { f: "gs_2", who: "user1", card: "sales", go: `await __g.tab('gsim');await __g.to('.gs-in-w .gs-card:nth-child(2)',-90)` },
  { f: "gs_3", who: "user1", card: "sales", go: `await __g.tab('gsim');await __g.to('.gs-in-w .gs-card:nth-child(3)',-90)` },
  { f: "gs_4", who: "user1", card: "sales", go: `await __g.tab('gsim');const d=document.querySelector('.gs-in-w .gs-card:nth-child(4) details');if(d)d.open=true;await __g.to('.gs-in-w .gs-card:nth-child(4)',-90)` },
  { f: "gs_5", who: "user1", card: "sales", go: `await __g.tab('gsim');await __g.sleep(1500);await __g.to('#gs116paper',-80)` },
  { f: "gs_6", who: "user1", card: "sales", go: `await __g.tab('gsim');await __g.sleep(1500);await __g.to('#gsf-m',-90)` },
  { f: "gs_7", who: "user1", card: "sales", go: `await __g.tab('gsim');await __g.sleep(1500);await __g.to('#gst-r',-90)` },
  { f: "gs_8", who: "user2", card: "support", go: `save=()=>{};await __g.tab('gsim');gs116Tab('gt');await __g.sleep(600);await __g.to('.gs-in-w .gs-card:nth-child(3)',-90)` },
  { f: "sim_2", who: "user1", card: "sales", go: `await __g.tab('bsim')` },
  { f: "bs_2", who: "user1", card: "sales", go: `save=()=>{};await __g.tab('bsim');bs116New();bs116Add('기자재','구조물');bs116Add('외주비','전기공사');bs116Add('경비','보험료');await __g.sleep(200);{const T=t=>[...document.querySelectorAll('.bs-pl tbody tr:not(.bs-cat)')].find(r=>r.querySelector('input').value===t),S=(t,i,v)=>{const e=T(t).querySelectorAll('.bs-mc input.r')[i];e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};S('구조물',0,'80');S('전기공사',0,'45000');S('보험료',0,'0.3')}await __g.sleep(300);await __g.to('.bs-help',-84)` },
  { f: "bs_3", who: "user1", card: "sales", go: `save=()=>{};await __g.tab('bsim');bs116New();bs116Add('기자재','구조물');bs116Add('외주비','전기공사');bs116Add('경비','보험료');await __g.sleep(200);{const T=t=>[...document.querySelectorAll('.bs-pl tbody tr:not(.bs-cat)')].find(r=>r.querySelector('input').value===t),S=(t,i,v)=>{const e=T(t).querySelectorAll('.bs-mc input.r')[i];e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};S('구조물',0,'80');S('전기공사',0,'45000');S('보험료',0,'0.3')}await __g.sleep(300);await __g.to('.bs-pl',-84)` },
  { f: "bs_4", who: "user1", card: "sales", go: `save=()=>{};await __g.tab('bsim');bs116New();bs116Add('기자재','구조물');bs116Add('외주비','전기공사');bs116Add('경비','보험료');await __g.sleep(200);{const T=t=>[...document.querySelectorAll('.bs-pl tbody tr:not(.bs-cat)')].find(r=>r.querySelector('input').value===t),S=(t,i,v)=>{const e=T(t).querySelectorAll('.bs-mc input.r')[i];e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};S('구조물',0,'80');S('전기공사',0,'45000');S('보험료',0,'0.3')}await __g.sleep(300);bs116V('dist');await __g.sleep(400);await __g.to('.bs-tabs',-84)` },
  { f: "bs_5", who: "user1", card: "sales", go: `save=()=>{};await __g.tab('bsim');bs116New();bs116Add('기자재','구조물');bs116Add('외주비','전기공사');bs116Add('경비','보험료');await __g.sleep(200);{const T=t=>[...document.querySelectorAll('.bs-pl tbody tr:not(.bs-cat)')].find(r=>r.querySelector('input').value===t),S=(t,i,v)=>{const e=T(t).querySelectorAll('.bs-mc input.r')[i];e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};S('구조물',0,'80');S('전기공사',0,'45000');S('보험료',0,'0.3')}await __g.sleep(300);bs116V('sens');await __g.sleep(400);await __g.to('.bs-tabs',-84)` },
  { f: "bs_6", who: "user1", card: "sales", go: `save=()=>{};await __g.tab('bsim');bs116New();bs116Add('기자재','구조물');bs116Add('외주비','전기공사');bs116Add('경비','보험료');await __g.sleep(200);{const T=t=>[...document.querySelectorAll('.bs-pl tbody tr:not(.bs-cat)')].find(r=>r.querySelector('input').value===t),S=(t,i,v)=>{const e=T(t).querySelectorAll('.bs-mc input.r')[i];e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};S('구조물',0,'80');S('전기공사',0,'45000');S('보험료',0,'0.3')}await __g.sleep(300);bs116V('cash');await __g.sleep(900);await __g.to('.bs-tabs',-84)` },
  { f: "bsf_1", who: "user2", card: "support", go: `save=()=>{};await __g.tab('bsim');const o=document.querySelector('.bs-sel.inl select');if(o&&o.options.length>1)bs116From(o.options[1].value);else bs116New();await __g.sleep(4200);window.scrollTo(0,0)` },
  { f: "bsf_2", who: "user2", card: "support", go: `save=()=>{};await __g.tab('bsim');const o=document.querySelector('.bs-sel.inl select');if(o&&o.options.length>1)bs116From(o.options[1].value);else{bs116New();bs116Base()}await __g.sleep(300);const k=document.querySelector('.bs-pl tbody tr:not(.bs-cat) input').getAttribute('onchange').match(/'(\\w+)'/)[1];bs116S('amt',String(Math.round(Number(document.querySelectorAll('.bs-meta input')[2].value.replace(/,/g,''))*1.02)));const q=document.querySelector('.bs-pl tbody tr:not(.bs-cat) td.r input');if(q){q.value=String(Math.round(Number(q.value.replace(/,/g,''))*1.06));q.dispatchEvent(new Event('change',{bubbles:true}))}bs116V('cmp');await __g.sleep(4200);await __g.to('.bs-tabs',-84)` },
  // ── Deal Sheet 구역별 · 현장 인수
  { f: "ds_2", who: "user1", card: "sales", go: `const p=__g.p(/진주/);openDetail(p.id,'deal');await __g.sleep(900);ds117Sec(p.id,'ct');await __g.sleep(500);window.scrollTo(0,0)` },
  { f: "ds_3", who: "user1", card: "sales", go: `const p=__g.p(/진주/);openDetail(p.id,'deal');await __g.sleep(900);ds117Sec(p.id,'pl');await __g.sleep(500);window.scrollTo(0,0)` },
  { f: "ds_4", who: "user1", card: "sales", go: `const p=__g.p(/진주/);openDetail(p.id,'deal');await __g.sleep(900);ds117Sec(p.id,'eq');await __g.sleep(500);window.scrollTo(0,0)` },
  { f: "ds_5", who: "user1", card: "sales", go: `const p=__g.p(/진주/);openDetail(p.id,'deal');await __g.sleep(900);ds117Sec(p.id,'rk');await __g.sleep(500);window.scrollTo(0,0)` },
  { f: "ds_6", who: "user1", card: "sales", go: `const p=__g.p(/진주/);openDetail(p.id,'deal');await __g.sleep(900);ds117Sec(p.id,'ho');await __g.sleep(500);window.scrollTo(0,0)` },
  { f: "ds_7", who: "user1", card: "sales", go: `openDetail(__g.p(/진주/).id,'deal');await __g.sleep(900);await __g.to('.ds117-side .ds117-card:nth-child(2)',-72)` },
  { f: "sd_1", who: "user2", card: "support", go: `const r=[...document.querySelectorAll('[onclick*="openDetail("]')].find(x=>x.offsetParent);const id=r?r.getAttribute('onclick').match(/openDetail\\('([^']+)'/)[1]:__g.p(/통영/).id;openDetail(id);await __g.sleep(1100);window.scrollTo(0,0)` },
  { f: "sd_2", who: "user2", card: "support", go: `const r=[...document.querySelectorAll('[onclick*="openDetail("]')].find(x=>x.offsetParent);const id=r?r.getAttribute('onclick').match(/openDetail\\('([^']+)'/)[1]:__g.p(/통영/).id;openDetail(id,'deal');await __g.sleep(900);ds117Sec(id,'ct');await __g.sleep(500);window.scrollTo(0,0)` },
  { f: "sd_3", who: "user2", card: "support", go: `const r=[...document.querySelectorAll('[onclick*="openDetail("]')].find(x=>x.offsetParent);const id=r?r.getAttribute('onclick').match(/openDetail\\('([^']+)'/)[1]:__g.p(/통영/).id;openDetail(id,'deal');await __g.sleep(900);ds117Sec(id,'ho');await __g.sleep(500);window.scrollTo(0,0)` },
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
  sales_1: [["+ 영업 기회 등록", "새 영업 기회 등록"], ["계약 승인 대기", "수주 후 승인을 기다리는 현장", 2], ["진행 중 기회", "진행 중 기회 표"]],
  sales_2: [[".sl117-st", "단계 막대 — 눌러서 단계 이동"], ["다음 마감", "마감이 지나면 빨간색"]],
  sales_5: [["프로젝트 개요", "왼쪽 6개 구역을 차례로", 2], ["손익 요약", "입력하는 대로 계산되는 손익", 2], ["입력 체크", "필수 칸 중 빠진 칸", 1]],
  sales_7: [["결재 라인", "결재 라인 (기안 → 승인)", 2], ["승인 요청 올리기", "올리면 결재자 화면에 표시"]],
  sales_8: [["개요서 보기·출력", "그 시점 개요서 확인"], ["새 승인 요청", "고친 뒤 다시 요청"]],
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
  sim_1: [["+ 새 안", "새 안 · 현장에서 불러오기"], [".gs-mapc", "입지 — 가까운 관측소 고르기"], [".gs-in-w .gs-card .gs-seg", "일사 자료 고르기"], ["보고서 (인쇄·PDF)", "제안서용 보고서"]],
  gs_2: [[".gs-in-w .gs-card:nth-child(2) .gs-seg", "설치 유형"], [".gs-in-w .gs-card:nth-child(2) .gs-fs", "용량 · 경사각 · 방위각 · 음영 · 열화"]],
  gs_3: [[".gs-tabs", "일사·경사면 / 실측 보정 / 보증 검토"]],
  gs_4: [[".gs-in-w .gs-card:nth-child(4) .gs-seg", "수익 모델 고르기"], [".gs-in-w .gs-card:nth-child(4) .gs-fs", "모델별 단가 칸"]],
  gs_5: [[".gp-ks", "핵심 숫자 4칸"]],
  gs_7: [["#gst-r .gp-btn", "표 복사"]],
  gs_8: [[".gs-gtk", "미달 확률 · 예상 보전액"]],
  sim_2: [["+ 새 안", "새 안 · 현장 실행예산에서 불러오기"], [".bs-meta", "용량 · 계약금액 = 모든 줄의 계산 기준"], [".bs-ks", "이윤 = 계약금액 − 직접비계"], ["엑셀 내려받기", "갑지 · Supply list · 자금수지 엑셀"]],
  bs_2: [[".bs-help", "산출 방법별 넣는 값과 예"]],
  bs_3: [[".bs-addsel", "품목 추가 — 산출 방법이 정해져 들어옴"], [".bs-pl tbody tr:not(.bs-cat) td:nth-child(2)", "모듈은 규격에 1매 출력(W)"], [".bs-pl tbody tr:not(.bs-cat) td:nth-child(4)", "흰 칸만 입력 · 점선 칸은 자동"]],
  bs_4: [[".bs-gap", "허용 직접비와 지금 직접비의 차이"], [".bs-act", "체크한 줄에 나눠 적용"]],
  bs_6: [[".bs-pay", "지급조건: 비율 · 월"]],
  bsf_1: [[".bs-sel.inl", "현장 승인 실행예산 불러오기"]],
  bsf_2: [[".bs-two .bs-card", "이윤 증감 원인 (큰 순)"]],
  ds_3: [[".ds117-prs", "매출 − 매입 − 기타 직접비 = 예상 이익"]],
  ds_6: [[".ds117-ok", "받는 쪽에서 '확인'으로"]],
  ds_7: [[".ds117-side .ds117-card:nth-child(2)", "빠진 칸 — 누르면 그 칸으로"], [".ds117-xb", "엑셀 받기 · 올리기"]],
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
  if (missed.length) console.log("표시 자리 못 찾음\n" + missed.join("\n"));
  if (bad.length) console.log("실패\n" + bad.join("\n"));
  ws.close(); ch.kill();
  setTimeout(() => { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {} process.exit(0); }, 600);
})().catch((e) => { console.error(e); ch.kill(); process.exit(1); });
