// 홈 '사업부 현황' (관리자·팀장·임원용) — 2026-11-18 (v59f~m 정리안을 파일로 분리)
// 구성: ① 숫자 6칸 (회사 합계 = 주간보고 실적관리 계산 엔진 wkNums58 과 같은 값) ② 사업 흐름 (영업 → 사업지원 → 사업관리)
//       ③ 현장별 현황 표 (신호등) ④ 2주 주요 일정
// 사업지원·영업 기능(v57, phase57)이 있으면 흐름·구간을 실제 값으로, 없으면(main) 같은 틀에 빈칸 '—' (데이터 연결 없음)
// 표시 위치: v57 = 홈 '보는 팀 › 전체' / main = 홈 위 [실무 화면 | 사업부 현황] 전환
(function(){
const V57=()=>typeof phase57==="function";
const TCM={sales:"#b26a00",support:"#7c3aed",pm:"#2f6fed",om:"#0f8a7e"};
const tc=t=>(typeof TC57!=="undefined"&&TC57[t])||TCM[t]||"var(--text-dim)";
const E=v=>eokH(v||0);
const amt=p=>{const n=v=>{if(v==null||v==="")return 0;const x=Number(String(v).replace(/[^\d.-]/g,""));return isFinite(x)?x:0};return n(p.amount)||n((p.bid57||{}).est)};
const q=t=>`<span class="q59" title="${esc(t)}">?</span>`;
const go=x=>V57()?`team57Set('all');ph57='${x}';switchTab('projects')`:`switchTab('projects')`;
// 2026-12-10 건호: 홈 첫 화면에서 보기를 고름 → 들어간 화면에는 역할 전환 없음 · 왼쪽 위 로고를 누르면 첫 화면으로
// 2026-12-11 건호: 첫 화면 카드 3개 = 대표·임원진 / 실무자 / 사용자 가이드(개발 중)
//  실무자 카드 안의 작은 카드 3개 = 영업 / 사업지원 / 사업관리 → 고른 팀에 필요한 메뉴만 보임 (화면 구분만 · 막는 기능 아님 · 계정 없음)
//  고른 보기·팀은 이 탭에서만 기억(sessionStorage) → 새로 접속하면 첫 화면부터 · 사업관리의 [종합 요약 | 실무 화면]은 브라우저에 저장
const TEAMS={sales:"영업",support:"사업지원",pm:"사업관리"};
let role=null,team=null,sv="sum";try{role=sessionStorage.getItem("epc-role116");team=sessionStorage.getItem("epc-team117");sv=localStorage.getItem("epc-staffview116")||"sum"}catch(e){}
if(role!=="exec"&&role!=="staff")role=null;if(!TEAMS[team])team=null;if(role==="staff"&&!team)team="pm";if(sv!=="sum"&&sv!=="work")sv="sum";
// 12/11 건호: 로그인 화면에서 고른 카드(?card=)로 바로 시작 — 첫 그림부터 그 화면 (화면 깜빡임 없음)
try{const q=new URLSearchParams(location.search),c=q.get("card");if(c){if(c==="exec"){role="exec";team=null}else if(TEAMS[c]){role="staff";team=c}else{role=null;team=null;window.__card117=c}
 try{role?sessionStorage.setItem("epc-role116",role):sessionStorage.removeItem("epc-role116");team?sessionStorage.setItem("epc-team117",team):sessionStorage.removeItem("epc-team117")}catch(e){}
 history.replaceState(null,"",location.pathname+(location.hash||"#home"))}}catch(e){}
const viewOf=()=>role==="exec"?"mgr":role==="staff"?"work":"pick";// 12/11: 팀마다 팀 홈(team.js) 하나 · 사업부 종합은 대표·임원진
let view=viewOf();
const ss=(k,v)=>{try{const S=k==="epc-staffview116"?localStorage:sessionStorage;v==null?S.removeItem(k):S.setItem(k,v)}catch(e){}};
window.mgrRole=function(r,t){role=r==="exec"||r==="staff"?r:null;team=role==="staff"?(TEAMS[t]?t:(team||"pm")):null;ss("epc-role116",role);ss("epc-team117",team);view=viewOf();menu117();try{window.scrollTo({top:0})}catch(e){}renderHome()};
window.mgrView=function(v){if(v==="mgr"){mgrRole("exec");return}if(v==="pick"){mgrRole(null);return}sv=v==="work"?"work":"sum";ss("epc-staffview116",sv);mgrRole("staff",team||"pm")};
window.mgrViewNow=()=>view;window.mgrTeamNow=()=>role==="exec"?"exec":role==="staff"?team:null;
// 왼쪽 위 로고 = 첫 화면(보기 선택)
// 12/15: 홈에서 현장 상세를 열어 둔 채 로고를 누르면 아무 반응이 없던 것 수정 (탭이 이미 home 이라 전환을 건너뜀 → 항상 홈으로 전환해 상세를 닫음)
window.goFirst116=function(){try{switchTab("home")}catch(e){}try{window.scrollTo(0,0)}catch(e){}mgrRole(null)};
// ---------- 팀별 메뉴 (12/11) ----------
// 보이는 메뉴 = 아래 목록만 · 다른 묶음의 메뉴를 옮겨 보여줄 때는 MV117(메뉴 → 보일 묶음)
const MENU117={pick:["home"],
 exec:["home","ap117","fc118","ov119"],// 12/23 건호: 주요 현장(focus.js) · 12/24 개요서 모아보기(ovlist.js)
 //// 12/11 건호: 대표·임원은 한 페이지 요약만 (현장·일정·실적관리 메뉴 없음)
 // 12/11 건호: 일정 메뉴 없앰(일정은 팀 홈의 '2주 일정'으로) · 팀 묶음 안 순서 통일 = Task → 진행사항 → 팀 업무 → 시뮬레이터
 sales:["home","projects","ap117","ov119","tasks@sales","progress@sales","gsim","bsim"],
 support:["home","projects","ap117","ov119","tasks@support","progress@support","permit","gsim","bsim"],
 pm:["home","projects","ap117","ov119","tasks","progress","billing","permit","gantt","om","perf","pnl","erp:weekly","rptx"]};
const ORD117={sales:["tasks@sales","progress@sales","gsim","bsim"],support:["tasks@support","progress@support","permit","gsim","bsim"]};
const MV117={sales:{gsim:"sales",bsim:"sales"},support:{permit:"support",gsim:"support",bsim:"support"}};
function menu117(){try{const k=role==="exec"?"exec":role==="staff"?team:"pick",on=new Set(MENU117[k]),mv=MV117[k]||{};
 document.documentElement.setAttribute("data-team117",k);
 {const a=document.querySelector('#sidebar .sb-item[data-tab="ap117"] .lb');if(a)a.textContent=k==="exec"||k==="pick"?"승인":"결재 이력";const pr=document.querySelector('#sidebar .sb-item[data-tab="projects"]'),ab=a&&a.closest(".sb-item");if(pr&&ab)(k==="exec"||k==="pick"?pr.before(ab):pr.after(ab));try{TAB_TITLE.ap117=k==="exec"||k==="pick"?["승인","결재가 필요한 항목 · 개요서 확인 후 승인·반려"]:["결재 이력","올라간 승인 요청과 지난 결재 · 요청 내용·의견·반려 사유"]}catch(e){}}
 const items=[...document.querySelectorAll("#sidebar .sb-item[data-tab]")];
 const navs=[...document.querySelectorAll("#sidebar .sb-nav")];navs.forEach(n=>{n.__o117=n.__o117||[];n.querySelectorAll(":scope>.sb-item[data-tab]").forEach(b=>{if(!b.__h117){b.__h117=n;n.__o117.push(b)}})});/* 12/11: 나중에 붙는 메뉴(시뮬레이터)도 원래 자리 기억 */navs.forEach(n=>n.__o117.forEach(b=>n.appendChild(b)));// 옮겼던 메뉴는 원래 묶음·순서로
 items.forEach(b=>{const t=mv[b.dataset.tab];if(t){const g=document.querySelector('#sidebar>.sb-group[data-g="'+t+'"] .sb-nav');if(g)g.appendChild(b)}b.classList.toggle("off117",!on.has(b.dataset.tab))});
 const od=ORD117[k];if(od){const g=document.querySelector('#sidebar>.sb-group[data-g="'+k+'"] .sb-nav');if(g)od.forEach(tb=>{const b=document.querySelector('#sidebar .sb-item[data-tab="'+tb+'"]');if(b)g.appendChild(b)})}
 document.querySelectorAll("#sidebar>.sb-group[data-g]").forEach(g=>{const any=[...g.querySelectorAll(".sb-item[data-tab]")].some(b=>!b.classList.contains("off117"));g.classList.toggle("off117",!any);g.classList.toggle("on117",any)});
 // 현장 목록: 영업 = 수주 후 계약 승인 전 · 사업지원 = 착공 전 · 사업관리 = 착공 이후 (저장 안 함) · [전체 현장]으로 전체
 if(typeof team73!=="undefined"){const t=k==="support"?"sup":k==="pm"?"pm":k==="sales"?"sales":"all";if(team73!==t){team73=t;try{if(typeof curTab!=="undefined"&&curTab==="projects")renderProjects()}catch(e){}}}
}catch(e){console.error("[menu117]",e)}}
window.menu117=menu117;
// 사용자 가이드 = 아직 개발 중
window.guide117=function(){let d=document.getElementById("gd117");if(!d){d=document.createElement("div");d.id="gd117";d.className="gd117";d.onclick=e=>{if(e.target.closest(".gd117-x"))d.remove()};document.body.appendChild(d)}
 d.innerHTML='<div class="gd117-b" role="dialog" aria-modal="true"><span class="pk116-i">'+IC_GD+'</span><b>사용자 가이드</b><p>시스템 구성이 마무리되면 팀별 사용 방법을 이곳에서 안내합니다.</p><span class="gd117-t">개발 중</span><button class="btn gd117-x">닫기</button></div>'};
const SVG=(p,w)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC_EX=SVG('<path d="M3 20h18"/><path d="M6 16v-5M10.5 16V7M15 16v-3M19.5 16V4"/>',30);
const IC_ST=SVG('<rect x="4" y="4" width="16" height="17" rx="2.5"/><path d="M9 3h6v3H9z"/><path d="m8.5 13 2.3 2.3L15.5 10.5"/>',30);
const IC_GD=SVG('<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M9 7.5h6M9 11h4"/>',30);
const IC_AD=SVG('<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><circle cx="12" cy="10.5" r="2.3"/><path d="M8.8 16c.7-1.5 1.9-2.3 3.2-2.3s2.5.8 3.2 2.3"/>',30);
const IC_T={sales:SVG('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',18),support:SVG('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9 12h6M12 9v6"/>',18),pm:SVG('<rect x="3.5" y="4.5" width="17" height="16" rx="2.5"/><path d="M3.5 9.5h17M8 3v3M16 3v3M8 14h3"/>',18)};
const CHV=SVG('<path d="m9 6 6 6-6 6"/>',15);
function pickHtml(){// 12/11: 카드 그림 = land.js (로그인 입구 화면과 같은 파일)
 return`<div class="pk116 ld117">${window.LAND117?LAND117.html("card117"):""}</div>`}
// 대표·임원진 화면엔 전환 줄 없음 · 사업관리만 [종합 요약 | 실무 화면] · 영업·사업지원은 지금 보는 팀만 표시
function roleRow(){const M=view==="mgr",S=view==="sum",W=view==="work";if(M)return"";
 const badge=`<span class="pk117-now" style="--tc:${tc(team)}">${TEAMS[team]||"실무자"} 화면</span>`;
 return`<div class="t57-row" style="margin-bottom:12px">${badge}<span class="hint">${TEAMS[team]} 메뉴만 표시 · 다른 팀 화면은 왼쪽 위 로고</span></div>`;
 return`<div class="t57-row" style="margin-bottom:12px">${badge}<span class="v59t"><button class="${S?"on":""}" onclick="mgrView('sum')">종합 요약</button><button class="${W?"on":""}" onclick="mgrView('work')">실무 화면</button></span><span class="hint">${S?"EPC사업부 종합 요약 · 경영보고·주간보고와 같은 계산":"오늘 할 일·확인할 것 중심"}</span></div>`}
// 사업 흐름: 팀 상자 3개 같은 폭 · 단계 카드 · 팀 사이 원형 화살표
function flow(){const L=[["sales","영업",["dev","bid","pref"],["사업개발","입찰","우선협상"]],["support","사업지원",["won","prep","wait"],["계약 완료","착공 준비","인계 대기"]],["pm","사업관리",["pm","done"],["사업관리","종료"]]];
 const on=V57(),ph=x=>on?projects.filter(p=>phase57(p)===x):[];
 const arrow='<div class="fl61-a" aria-hidden="true"><i><svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></i></div>';
 const lanes=L.map(([t,l,ks,names])=>{const act=ks.filter(x=>x!=="done");const tot=act.reduce((s,x)=>s+ph(x).length,0),a=act.reduce((s,x)=>s+ph(x).reduce((u,p)=>u+amt(p),0),0);
  return`<div class="fl61-l" style="--c:${tc(t)}"><div class="fl61-h"><b>${l}</b><span>${on?`${tot}곳 진행${a?` · ${E(a)}`:""}`:"—"}</span></div><div class="fl61-s" style="grid-template-columns:repeat(${ks.length},minmax(0,1fr))">${ks.map((x,i)=>{const P=ph(x),n=P.length,s=P.reduce((u,p)=>u+amt(p),0);const nm=on&&typeof ph57L==="function"?ph57L(x):names[i];
   return on?`<button class="${n?"":"z"}" onclick="${go(x)}" title="${esc(((typeof PH57!=="undefined"?PH57:[]).find(h=>h.k===x)||{}).d||"")} · 누르면 목록"><span>${nm}</span><b>${n}</b><em>${s?E(s):"-"}</em></button>`:`<button class="z" disabled title="사업지원·영업 기능 반영 후 표시"><span>${nm}</span><b>—</b><em>&nbsp;</em></button>`}).join("")}</div></div>`});
 const lost=on?projects.filter(p=>phase57(p)==="lost").length:0;
 return`<div class="fl61">${lanes.join(arrow)}</div>${!on?'<div class="hint" style="margin-top:8px">사업지원·영업 기능 반영 후 단계별 건수·금액 표시</div>':lost?`<div class="hint" style="margin-top:8px">수주 실패 ${lost}건 → 현장 › 수주 실패</div>`:""}`}
function html(){const D=pp50Data(),k=D.k,W=wkNums58(),on=V57(),d=W?W.D.slice(5).replace("-","."):"";
 // 올해 수주: v57 = 파이프라인 집계 · main = 계약일이 올해인 현장
 const Y=todayStr().slice(0,4);let wn=D.win;if(!wn){const won=projects.filter(p=>(p.contractDate||"").startsWith(Y));wn={Y,won:won.length,wonC:won.reduce((s,p)=>s+amt(p),0),lost:null,rate:null}}
 const kp=(ic,col,l,v,s,cls,tip,g)=>`<div class="m59-k ${cls||""} ${g?"go":""}" style="--tc:${cls==="warn"?"#d97706":cls==="bad"?"#dc2626":col}" title="${esc([tip,s.replace(/<[^>]+>/g,"")].filter(Boolean).join("\n"))}" ${g?`onclick="${g}"`:""}><span><i class="ic59" aria-hidden="true">${ic}</i>${l}</span><b>${v}</b><em>${s}</em></div>`;
 const kpis=[kp("▣","#2f6fed","수행 중 현장",`${k.n}<small>곳</small>`,`계약 ${E(k.C)} · 종료·계약 전 제외`,"","계약 이후 ~ 준공 전 현장",go("all")),
  kp("◫","#0e9fb8","수주잔고",W?E(W.contract-W.rev):"계산 중",W?`계약 − 누적 진행매출 · 기준일 ${d}`:"주간보고 계산 엔진 불러오는 중","","앞으로 매출로 잡힐 금액 · 주간보고 실적관리 '계약 잔액' 합계와 같은 값","switchTab('erp:weekly')"),
  kp("↗","#4f46e5","누적 진행매출",W?E(W.rev):"계산 중",W?`계약 대비 ${W.contract?(W.rev/W.contract*100).toFixed(1):"-"}% · 기준일 ${d}`:"","","공정률 × 계약금액 (구분손익 올린 달은 재무 숫자) · 주간보고 실적관리 누적 매출액과 같은 값 (종료 현장 포함)","switchTab('erp:weekly')"),
  kp("₩","#16a34a","수금",W?E(W.coll):"계산 중",W?`미수 ${E(W.ar)} · VAT·선급금 포함`:"",W&&W.ar>0?"warn":"","주간보고 실적관리 누적 수금액·미수금과 같은 값","switchTab('erp:weekly')"),
  kp("%","#7c3aed","계획 마진",k.margin==null?"-":k.margin.toFixed(1)+"<small>%</small>","(계약 − 실행예산) ÷ 계약 · 수행 중",k.margin!=null&&k.margin<0?"bad":"","실행예산이 있는 수행 중 현장 기준","switchTab('perf')"),
  kp("★","#d97706",`${wn.Y}년 수주`,`${wn.won||0}<small>건</small>`,`${E(wn.wonC)}${wn.lost==null?"":wn.lost?` · 실패 ${wn.lost}건 · 수주율 ${Math.round(wn.rate)}%`:" · 수주 실패 0건"}`,"","계약일이 올해인 현장"+(on?" · 수주 실패 = 실주·입찰 포기·우선협상 취소·보류":""),on?go("lost"):"")];
 // 2주 주요 일정
 const up=[];projects.filter(p=>!isClosed(p)).forEach(p=>milestones.filter(m=>m.projectId===p.id&&m.status!=="완료"&&m.status!=="해당없음"&&m.planDate).forEach(m=>{const dd=daysUntil(m.planDate);if(dd!=null&&dd>=0&&dd<=14)up.push({p,m,dd})}));up.sort((a,b)=>a.dd-b.dd||String(a.p.name).localeCompare(String(b.p.name)));
 const upH=up.slice(0,15).map(x=>`<div class="m59-u" onclick="openDetail('${x.p.id}')"><span class="m59-d">${x.m.planDate.slice(5).replace("-",".")}<em>${x.dd===0?"오늘":"D-"+x.dd}</em></span><span class="m59-un"><b>${esc(x.m.name)}</b><span>${esc(pname(x.p))}</span></span><span class="m59-tm" style="--c:${tc(teamOf48(x.p))}">${esc(x.m.bid57?"입찰":teamLabel48(teamOf48(x.p))||"")}</span></div>`).join("")+(up.length>15?`<div class="hint" style="padding:8px 0;grid-column:1/-1">외 ${up.length-15}건</div>`:"")||'<div class="hint" style="padding:10px 0">2주 안 예정 일정 없음</div>';
 // 현장별 현황
 const ord={sales:0,support:1,pm:2};const rows=D.rows.slice().sort((a,b)=>(ord[teamOf48(a.p)]??3)-(ord[teamOf48(b.p)]??3)||b.C-a.C);
 // 12/15 건호 결정: 지난 마일스톤 1건만 있어도 빨강이라 전부 빨강이던 기준을 3단계로
 //  ■ 지연·위험 = 준공기한 경과 · 적자 예상 · 대표/경영진 현안(지연·위험) · 핵심 마일스톤(착공·사용전검사·준공 단계 또는 수금 조건이 걸린 것) 30일 넘게 지연
 //  ▲ 주의 = 그 밖의 마일스톤 지연 · 미수금 · 사이트 선정 대기 · 인계 대기 / ● 정상 = 나머지
 const why=r=>{const p=r.p,R=[],A=[];try{
  if(p.deadline&&p.stage!=="om"&&daysUntil(p.deadline)<0)R.push("준공기한 "+(-daysUntil(p.deadline))+"일 지남");
  if(r.margin!=null&&r.margin<0)R.push("적자 예상");
  if(typeof issOf86==="function"&&issOf86(p).some(x=>live86(x)))R.push("현안 진행 중");
  const key=milestones.filter(m=>m.projectId===p.id&&m.status!=="완료"&&m.status!=="해당없음"&&m.planDate&&daysUntil(m.planDate)<-30&&(["start","inspect","handover"].includes(m.stage)||payments.some(y=>y.msId===m.id)));
  if(key.length)R.push("핵심 일정 30일↑ 지연: "+key.slice(0,2).map(m=>m.name).join(", ")+(key.length>2?" 외 "+(key.length-2)+"건":""));
  const n=(r.late||0)+(r.re||0)-key.length;if(n>0)A.push("지난 마일스톤 "+n+"건");if(r.ar>0)A.push("미수금");if((r.paused||[]).length)A.push("사이트 선정 대기");if(on&&phase57(p)==="wait")A.push("인계 대기")}catch(e){}return{R,A}};
 const sig=r=>{const w=why(r);return w.R.length?["r","■ 지연·위험",w.R.concat(w.A)]:w.A.length?["a","▲ 주의",w.A]:["g","● 정상",[]]};
 const tr=rows.map(r=>{const s=sig(r),pr=r.C&&!r.pre?r.rev/r.C*100:null;const team=teamOf48(r.p);
  const seg=on?`<span class="m59-tm" style="--c:${tc(team)}">${esc(ph57L(phase57(r.p)))}</span><div class="hint">${esc(stageName(r.p.stage))}</div>`:(window.stp15?stp15.mini(r.p):`<span class="m59-tm" style="--c:${tc(team)}">${esc(stageName(r.p.stage))}</span>`);
  return`<tr onclick="openDetail('${r.p.id}')"><td><b>${esc(r.name)}</b><div class="hint">${esc(r.client||"-")}</div></td><td>${seg}</td><td class="n">${r.C?E(r.C):"-"}${r.pre&&r.C?'<div class="hint">추정</div>':""}</td><td>${pr==null?'<span class="hint">-</span>':`<div class="m59-bar" title="누적 진행매출 ${E(r.rev)} ÷ 계약 ${E(r.C)}"><i style="width:${Math.min(100,Math.max(0,pr))}%"></i></div><div class="m59-bt"><b>${pr.toFixed(0)}%</b><span>${E(r.rev)}</span></div>`}</td><td class="n ${r.margin!=null&&r.margin<0?"c-r":""}">${r.margin==null?'<span class="hint">-</span>':r.margin.toFixed(1)+"%"}</td><td class="n ${r.ar>0?"c-a":""}">${r.ar>0?E(r.ar):'<span class="hint">-</span>'}</td><td>${r.next?`${esc(r.next)}<div class="hint">${esc(r.nextD||"")}${r.nextD?" ("+dLabel(r.nextD)+")":""}</div>`:'<span class="hint">-</span>'}</td><td><span class="m59-sg c-${s[0]}" title="${esc(s[2].join("\n"))}">${s[1]}</span>${s[2].length?`<div class="hint m59-why">${esc(s[2][0])}${s[2].length>1?` 외 ${s[2].length-1}`:""}</div>`:""}</td></tr>`}).join("");
 const act=D.rows.filter(r=>!r.pre),sC=act.reduce((s,r)=>s+r.C,0),sR=act.reduce((s,r)=>s+(r.rev||0),0),sA=act.reduce((s,r)=>s+(r.ar||0),0);
 const nS=rows.reduce((o,r)=>{o[sig(r)[0]]++;return o},{r:0,a:0,g:0});
 return`<div class="m59 b">
 <div class="m59-top"><div><b>사업부 현황</b><span class="m59-asof">금액 기준일 ${d||"-"} ${q(`오늘 ${todayStr()} · 금액은 주간보고 실적관리와 같은 값 (기준일 ${W?W.D:"-"}) · 칸·행을 누르면 해당 화면`)}</span></div><span style="margin-left:auto;display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-sm btn-secondary" onclick="switchTab('pipe')">사업부 파이프라인</button><button class="btn btn-sm btn-secondary" onclick="switchTab('erp:weekly')">주간보고</button></span></div>
 <div class="m59-ks">${kpis.join("")}</div>
 <div class="panel m59-p"><div class="m59-h"><b>사업 흐름</b>${q("영업 → 사업지원 → 사업관리 · 건수 / 금액 (계약금액, 계약 전은 추정가) · 칸을 누르면 그 구간 현장 목록")}</div>${flow()}</div>
 <div class="panel m59-p" style="padding:0;overflow:hidden"><div class="m59-h" style="padding:14px 16px 10px"><b>현장별 현황</b>${q(`${rows.length}곳 · ● 정상 ${nS.g} · ▲ 주의 ${nS.a} · ■ 지연·위험 ${nS.r}\n진행률 = 누적 진행매출 ÷ 계약 (주간보고와 같은 값)\n■ 지연·위험 = 준공기한 경과·적자 예상·현안·핵심 마일스톤(착공·사용전검사·준공·수금 조건) 30일 넘게 지연 / ▲ 주의 = 그 밖의 마일스톤 지연·미수·사이트 선정 대기·인계 대기`)}<span class="m59-cnt"><i class="c-g">● ${nS.g}</i><i class="c-a">▲ ${nS.a}</i><i class="c-r">■ ${nS.r}</i></span></div>
 <div class="m59-lg15"><span><b>단계</b> 전체 12단계 중 현재 위치 (깜박이는 점)</span><span><b>진행률(회계)</b> 누적 진행매출 ÷ 계약금액 · 원가 투입 기준이라 결산이 끝난 달까지만 반영 · 마일스톤 완료 개수와 다른 숫자</span><span><b>상태</b> ■ 준공기한 경과·적자 예상·현안·핵심 일정 30일 넘게 지연 &nbsp;▲ 그 밖의 일정 지연·미수금 &nbsp;● 정상</span></div>
 <div style="overflow-x:auto"><table class="m59-t"><colgroup><col style="width:24%"><col style="width:10%"><col style="width:8%"><col style="width:15%"><col style="width:7%"><col style="width:7%"><col style="width:18%"><col style="width:11%"></colgroup>
 <thead><tr><th>현장 · 발주처</th><th>${on?"구간":"단계"}</th><th>계약</th><th title="회계 진행률 = 누적 진행매출 ÷ 계약금액 (원가 투입 기준 · 주간보고와 같은 값)&#10;마일스톤 완료 개수나 공정표 계획 대비와는 다른 숫자">진행률(회계) · 누적 진행매출</th><th>계획 마진</th><th>미수</th><th>다음 일정</th><th>상태</th></tr></thead><tbody>${tr||'<tr><td colspan="8" class="empty">진행 중인 현장 없음</td></tr>'}</tbody>
 <tfoot><tr><td>합계 (수행 중 ${act.length}곳)</td><td></td><td class="n">${E(sC)}</td><td>${sC?`<b>${(sR/sC*100).toFixed(0)}%</b> <span class="hint">${E(sR)}</span>`:""}</td><td class="n">${k.margin==null?"":k.margin.toFixed(1)+"%"}</td><td class="n">${sA?E(sA):""}</td><td colspan="2" class="hint">종료 현장은 빠짐 → 회사 전체 누적 진행매출은 위 숫자 칸 (${W?E(W.rev):"-"})</td></tr></tfoot></table></div></div>
 <div class="panel m59-p"><div class="m59-h"><b>2주 주요 일정</b>${q(`마일스톤·입찰 · ${up.length}건 · 누르면 현장 상세`)}</div><div class="m59-ul">${upH}</div></div>
 </div>`}
window.mgrHtml=html;
// ---------- 붙이기 ----------
if(V57()){
 const _h=h57Panel;h57Panel=function(){return team57==="all"?html():_h.apply(this,arguments)};
 const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);try{const t=$("tab-home");if(t)t.classList.toggle("mgr59",team57==="all");const h=document.querySelector("#h57 .t57-row > .hint");if(h&&team57==="all")h.textContent="관리자용 사업부 현황 (팀장·임원) · 실무 화면은 팀을 고르면 나옴"}catch(e){console.error("[mgr]",e)}return r};
}else{
 const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);try{const L=$("homeLead"),t=$("tab-home");if(!L||!t)return r;let b=$("h57");if(!b){b=document.createElement("div");b.id="h57"}if(L.previousElementSibling!==b)L.before(b);
  const M=view==="mgr",S=view==="sum",P=view==="pick",keep=S&&b.querySelector("#sum100");b.innerHTML=P?pickHtml():`${roleRow()}${M?html():S?'<div id="sum100"></div>':""}`;if(keep)b.querySelector("#sum100").replaceWith(keep);if(S)setTimeout(()=>{try{window.sum100Fill&&sum100Fill()}catch(e){console.error(e)}},0);t.classList.toggle("mgr59",M||S||P);t.dataset.role116=P?"pick":M?"exec":"staff"}catch(e){console.error("[mgr]",e)}return r};
}
menu117();addEventListener("load",()=>menu117());/* 12/11: 시뮬레이터 메뉴는 mgr.js 뒤에 붙음 → 다 붙은 뒤 한 번 더 정리 */try{if(typeof curTab!=="undefined"&&curTab==="home")renderHome()}catch(e){}
// ---------- 스타일 ----------
const st=document.createElement("style");st.id="mgr-css";st.textContent=`
#tab-home.mgr59>:not(#h57){display:none!important}
/* 팀별 메뉴 (12/11) */
#sidebar .sb-item.off117,#sidebar>.sb-group.off117{display:none!important}
#sidebar>.sb-group.on117[data-g="sales"]{display:block!important}
/* 첫 화면 카드 3개 · 실무자 안 팀 카드 (12/11) */
#tab-home .pk116{max-width:1320px}
.pk117-gd b,.pk117-ad b{white-space:nowrap}
.pk116-g.pk117-g{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) minmax(0,1fr) minmax(0,1fr)}
@media(max-width:1300px){.pk116-g.pk117-g{grid-template-columns:repeat(2,minmax(0,1fr))}}
.pk117-st{cursor:default}.pk117-st:hover{transform:none;border-color:var(--border-strong,var(--border));box-shadow:none}
.pk117-ts{display:grid;gap:10px;margin-top:20px;padding-top:18px;border-top:1px solid var(--border)}
.pk117-t{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;border:1px solid var(--border);background:color-mix(in srgb,var(--tc) 5%,var(--bg-elev));transition:border-color .15s,box-shadow .15s,transform .15s;color:var(--text-dim)}
.pk117-t:hover,.pk117-t:focus-visible{border-color:var(--tc);box-shadow:0 10px 22px -14px color-mix(in srgb,var(--tc) 80%,transparent);transform:translateY(-2px);color:var(--tc)}
.pk117-ti{flex:0 0 36px;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--tc);color:#fff;box-shadow:0 6px 14px -6px color-mix(in srgb,var(--tc) 80%,transparent)}
.pk117-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.pk117-tx b{font-size:16px;font-weight:800;color:var(--text);letter-spacing:-.02em}.pk117-tx em{font-style:normal;font-size:12.5px;color:var(--text-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pk117-gd>b{display:flex;align-items:center;gap:8px}
.gd117-t{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:0;padding:2px 9px;border-radius:99px;background:color-mix(in srgb,var(--warning,#d97706) 14%,transparent);color:var(--warning,#d97706);vertical-align:middle}
.pk117-now{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;padding:4px 11px;border-radius:99px;background:color-mix(in srgb,var(--tc) 12%,transparent);color:var(--tc);margin-right:6px}.pk117-now::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--tc)}
.gd117{position:fixed;inset:0;z-index:300;background:rgba(15,23,42,.42);display:grid;place-items:center;padding:20px;animation:gd117 .18s ease}
.gd117-b{width:min(420px,100%);background:var(--bg-elev);border:1px solid var(--border);border-radius:16px;padding:30px 28px 24px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;box-shadow:0 24px 60px -20px rgba(15,23,42,.45)}
.gd117-b>b{font-size:21px;font-weight:800;letter-spacing:-.03em;color:var(--text)}.gd117-b p{margin:4px 0 6px;font-size:14px;line-height:1.6;color:var(--text-dim)}.gd117-b .pk116-i{margin-bottom:10px}.gd117-b .btn{margin-top:14px;min-width:120px}
@keyframes gd117{from{opacity:0}}
@media(max-width:1100px){.pk116-g.pk117-g{grid-template-columns:1fr}}
/* 역할 선택 (2026-12-10) */
.pk116{max-width:1040px;margin:24px auto 40px;text-align:center}
.pk116-h .eb{font-size:13px;font-weight:700;letter-spacing:.08em;color:var(--accent)}
.pk116-h h2{margin:12px 0 12px;font-size:34px;font-weight:800;letter-spacing:-.04em;line-height:1.2;color:var(--text)}
.pk116-h p{margin:0 auto;max-width:620px;font-size:14.5px;line-height:1.7;color:var(--text-dim)}
.pk116-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin-top:36px;text-align:left}
.pk116-c{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;padding:32px 32px 28px;border-radius:16px;background:var(--bg-elev);border:1px solid var(--border-strong,var(--border));transition:border-color .15s,box-shadow .15s,transform .15s}
.pk116-c:hover,.pk116-c:focus-visible{border-color:var(--accent);box-shadow:0 18px 36px -20px color-mix(in srgb,var(--accent) 70%,transparent);transform:translateY(-3px)}
.pk116-i{width:58px;height:58px;border-radius:14px;display:grid;place-items:center;background:var(--accent-dim,color-mix(in srgb,var(--accent) 12%,transparent));color:var(--accent);margin-bottom:22px}
.pk116-c>b{font-size:24px;font-weight:800;letter-spacing:-.035em;color:var(--text)}
.pk116-d{margin-top:8px;font-size:14.5px;color:var(--text-dim)}
.pk116-c ul{margin:20px 0 0;padding:18px 0 0;border-top:1px solid var(--border);list-style:none;display:grid;gap:9px}
.pk116-c li{position:relative;padding-left:18px;font-size:14px;color:var(--text);line-height:1.5}
.pk116-c li::before{content:"";position:absolute;left:2px;top:8px;width:6px;height:6px;border-radius:50%;background:var(--accent)}
.pk116-go{margin-top:26px;font-size:15px;font-weight:700;color:var(--accent);display:inline-flex;align-items:center;gap:3px}
@media(max-width:760px){.pk116-g{grid-template-columns:1fr}.pk116-h h2{font-size:26px}.pk116-c{padding:24px}}
.v59t{display:inline-flex;padding:3px;border-radius:9px;background:var(--bg-elev2);border:1px solid var(--border);margin-right:6px}
.v59t button{all:unset;cursor:pointer;font-size:12.5px;font-weight:600;padding:4px 12px;border-radius:7px;color:var(--text-dim)}.v59t button.on{background:var(--bg-elev);color:var(--text);box-shadow:0 1px 2px rgba(16,24,40,.12)}
.m59-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:2px 0 12px}.m59-top b{font-size:17px;margin-right:8px}
.m59-asof{font-size:12px;color:var(--text-faint);display:inline-flex;gap:6px;align-items:center}
.m59-ks{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;margin-bottom:12px}
.m59-k{background:color-mix(in srgb,var(--tc) 5%,var(--bg-elev));border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:2px;min-width:0}.m59-k.go{cursor:pointer}
.m59-k span{display:flex;align-items:center;font-size:12.5px;color:var(--text-dim);font-weight:600}
.ic59{flex:0 0 26px;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:var(--tc);color:#fff;font-style:normal;font-size:13px;font-weight:800;box-shadow:0 4px 10px -3px color-mix(in srgb,var(--tc) 70%,transparent);margin-right:9px}
.m59-k b{font-size:28px;font-weight:800;letter-spacing:-.03em;line-height:1.15;margin-top:8px;font-variant-numeric:tabular-nums}.m59-k b small{font-size:14px;font-weight:600;margin-left:2px;color:var(--text-dim)}
.m59-k em{font-style:normal;font-size:12px;color:var(--text-dim);line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.m59-k.warn b{color:var(--warning)}.m59-k.bad b{color:var(--danger)}
.m59-p{margin-bottom:12px}.m59-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}.m59-h b{font-size:15.5px;font-weight:800}
.m59-cnt{margin-left:auto;display:flex;gap:10px;font-size:12.5px;font-weight:700}.m59-cnt i{font-style:normal}
/* 사업 흐름 */
.fl61{display:grid;grid-template-columns:minmax(0,1fr) 52px minmax(0,1fr) 52px minmax(0,1fr);align-items:stretch}
.fl61-l{border:1px solid var(--bd-inner,var(--border));background:var(--bg-inner,var(--bg-elev2));border-radius:12px;padding:10px}
.fl61-h{display:flex;align-items:center;gap:8px;padding:0 4px 9px}
.fl61-h b{display:inline-flex;align-items:center;gap:7px;font-size:14px}.fl61-h b::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--c);box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 22%,transparent)}
.fl61-h span{margin-left:auto;font-size:12px;color:var(--text-dim)}
.fl61-s{display:grid;gap:6px}
.fl61-s button{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;height:66px;border-radius:9px;background:color-mix(in srgb,var(--c) 9%,var(--bg-tile,var(--bg-elev)));border:1px solid color-mix(in srgb,var(--c) 28%,var(--bd-tile,var(--border)));transition:transform .15s,box-shadow .15s;min-width:0}
.fl61-s button:not([disabled]):hover{transform:translateY(-2px);box-shadow:0 6px 14px -6px color-mix(in srgb,var(--c) 60%,transparent)}
.fl61-s span{font-size:12px;font-weight:700;color:var(--text-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;padding:0 6px}
.fl61-s b{font-size:22px;font-weight:800;line-height:1.15;color:color-mix(in srgb,var(--c) 85%,var(--text));font-variant-numeric:tabular-nums}
.fl61-s em{font-style:normal;font-size:11.5px;color:var(--text-dim)}
.fl61-s button.z{background:var(--bg-tile,var(--bg-elev));border-color:var(--bd-tile,var(--border))}.fl61-s button.z b{color:var(--text-faint);opacity:.5}.fl61-s button.z span,.fl61-s button.z em{color:var(--text-faint)}.fl61-s button[disabled]{cursor:default}
.fl61-a{display:grid;place-items:center}.fl61-a i{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:#fff;box-shadow:0 6px 14px -4px color-mix(in srgb,var(--accent) 65%,transparent)}
:root[data-theme="dark"] .fl61-s button{background:color-mix(in srgb,var(--c) 20%,var(--bg-tile,var(--bg-elev)));border-color:color-mix(in srgb,var(--c) 45%,transparent)}
:root[data-theme="dark"] .fl61-s b{color:color-mix(in srgb,var(--c) 45%,#fff)}
:root[data-theme="dark"] .fl61-s button.z{background:var(--bg-tile,var(--bg-elev));border-color:var(--bd-tile,var(--border))}
/* 현장별 현황 표 */
.m59-t{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;min-width:980px}
.m59-t td{padding:12px;border-bottom:1px solid var(--tbl-line,var(--border));vertical-align:middle;font-size:14px;overflow-wrap:anywhere}.m59-t td+td{border-left:1px solid var(--tbl-vline,var(--border))}
.m59-t tbody tr{cursor:pointer}.m59-t tbody tr:hover td{background:var(--row-h,var(--bg-elev2))}.m59-t tbody tr:last-child td{border-bottom:2px solid var(--tbl-head-line,var(--border))}
.m59-t td b{font-size:14.5px}.m59-t td .hint{font-size:12.5px}.m59-t td.n{text-align:right;white-space:nowrap;font-size:14.5px;font-weight:600;font-variant-numeric:tabular-nums}
.m59-t tfoot td{font-weight:700;font-size:14px;background:var(--tbl-head,var(--bg-elev2));border-bottom:0}
.m59-t :is(th,td):nth-child(1),.m59-t :is(th,td):nth-child(7){text-align:left}.m59-t td:nth-child(2),.m59-t td:nth-child(4),.m59-t td:nth-child(8){text-align:center}.m59-t td:nth-child(3),.m59-t td:nth-child(5),.m59-t td:nth-child(6){text-align:right}
.m59-t th{text-align:center!important}
.m59-bar{height:7px;border-radius:99px;background:var(--trk,var(--bg-elev2));overflow:hidden}.m59-bar i{display:block;height:100%;background:var(--fill,var(--accent));border-radius:99px}
.m59-bt{display:flex;justify-content:space-between;font-size:13px;margin-top:4px}.m59-bt b{font-size:14px}.m59-bt span{color:var(--text-dim)}
.m59-tm{display:inline-block;font-size:12px;padding:2px 9px;border-radius:9px;background:color-mix(in srgb,var(--c) 13%,transparent);color:var(--c);font-weight:700;white-space:nowrap}
.m59-sg{display:inline-block;padding:3px 10px;border-radius:99px;font-size:12.5px;font-weight:700;white-space:nowrap;background:color-mix(in srgb,currentColor 13%,transparent)}
.c-r{color:var(--danger)!important}.c-a{color:var(--warning)!important}.c-g{color:var(--success)!important}
:root[data-theme="dark"] .m59-tm{color:color-mix(in srgb,var(--c) 50%,#fff)!important;background:color-mix(in srgb,var(--c) 26%,transparent)!important}
:root[data-theme="dark"] .m59-sg{background:color-mix(in srgb,currentColor 18%,transparent)}
/* 2주 일정 */
.m59-ul{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));column-gap:24px}
.m59-u{display:flex;align-items:center;gap:10px;padding:9px 4px;border-top:1px solid var(--tbl-line,var(--border));cursor:pointer;min-width:0}.m59-u:hover{background:var(--row-h,var(--bg-elev2))}
.m59-d{flex:0 0 64px;display:flex;flex-direction:column;align-items:flex-start;font-weight:700;font-size:14px}.m59-d em{display:inline-block;margin-top:2px;padding:0 7px;border-radius:99px;background:var(--bg-elev2);font-style:normal;font-size:11px;color:var(--text-dim);font-weight:400}
.m59-un{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}.m59-un b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.m59-un span{font-size:12.5px;color:var(--text-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(max-width:1200px){.m59-ks{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:1100px){.fl61{grid-template-columns:1fr;gap:4px}.fl61-a i{transform:rotate(90deg)}}
@media(max-width:900px){.m59-ks{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;document.head.appendChild(st);
})();

// ===================== 이전 화면 버튼 (2026-12-11 QA: 화면에 뒤로 가는 방법이 없음) =====================
// 브라우저 뒤로가기와 같은 동작 · 앱 안에서 이동한 기록이 있을 때만 보임 (기록 깊이를 history.state.__d 에 적음)
(function(){
const _ps=history.pushState.bind(history),_rs=history.replaceState.bind(history);
const dep=()=>(history.state&&history.state.__d)||0;
history.pushState=function(s,t,u){const d=dep()+1;return _ps(Object.assign({},s||{},{__d:d}),t,u)};
history.replaceState=function(s,t,u){return _rs(Object.assign({},s||{},{__d:dep()}),t,u)};
function paint(){const b=document.getElementById("bk117");if(b)b.style.display=dep()>0?"":"none"}
function mount(){const tb=document.querySelector(".topbar");if(!tb||document.getElementById("bk117"))return paint();
 const b=document.createElement("button");b.id="bk117";b.className="bk117";b.type="button";b.title="이전 화면 (브라우저 뒤로가기와 같음)";b.innerHTML="<span>‹</span> 이전";b.onclick=()=>history.back();
 const s=tb.querySelector(".tb-search");if(s)s.before(b);else tb.prepend(b);paint()}
addEventListener("popstate",()=>setTimeout(paint,0));
const _p=history.pushState;history.pushState=function(){const r=_p.apply(this,arguments);setTimeout(paint,0);return r};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();addEventListener("load",mount);
const st=document.createElement("style");st.textContent=".bk117{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:4px;height:34px;padding:0 12px;border-radius:9px;border:1px solid var(--border);color:var(--text-dim);font-size:13px;font-weight:700;margin-right:8px;white-space:nowrap}.bk117 span{font-size:18px;line-height:1;margin-top:-2px}.bk117:hover{border-color:var(--accent);color:var(--accent)}@media print{.bk117{display:none!important}}";document.head.appendChild(st);
})();
