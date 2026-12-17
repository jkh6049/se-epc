// ===================== 단계 진행 표시 · 미작성 항목 안내 (2026-12-15) =====================
// 건호 12/15: ① 대표 화면·현장 화면에서 '지금 어느 단계인지'를 한 줄로 — 전체 절차를 일직선으로 나열하고 현재 단계가 깜박임
//             ② 값이 비었거나 미정인 항목은 숨기지 말고 그 현장에 들어갔을 때 '미작성된 부분이 있습니다'로 안내 (누르면 입력 위치)
//  · 단계 = PIPE48 (발굴·검토 → … → O&M) · 현재 단계 = 현장의 '단계' 값 · 단계별 숫자 = 그 단계 마일스톤 완료/전체
(function(){
"use strict";
const TC={sales:"#b26a00",support:"#7c3aed",pm:"#2f6fed",om:"#0f8a7e"},TL={sales:"영업",support:"사업지원",pm:"사업관리",om:"O&M"};
const md=d=>d?String(d).slice(2).replace(/-/g,"."):"";
const live=m=>m.status!=="해당없음";
function info(p){const cur=Math.max(0,pipeIdx48(p.stage)),closed=typeof isClosed==="function"&&isClosed(p),ms=milestones.filter(m=>m.projectId===p.id&&live(m));
 return PIPE48.map((s,i)=>{const l=ms.filter(m=>m.stage===s.k),dn=l.filter(m=>m.status==="완료"),open=l.filter(m=>m.status!=="완료"&&m.planDate).sort((a,b)=>a.planDate.localeCompare(b.planDate));
  const st=closed||i<cur||(i>cur&&l.length&&dn.length===l.length)?"d":i===cur?"c":"f";const last=dn.map(m=>m.doneDate||m.planDate||"").sort().pop();
  const late=st!=="d"&&open.some(m=>daysUntil(m.planDate)<0);
  return{s,i,st,n:l.length,dn:dn.length,late,sub:st==="d"?(last?md(last)+" 완료":"완료"):open[0]?`${open[0].name} · ${md(open[0].planDate)}`:st==="c"?"진행 중":"",next:open[0]}})}

// ---- 큰 표시 (현장 개요)
function full(p){const L=info(p),cur=L.find(x=>x.st==="c"),grp=[];L.forEach(x=>{const g=grp[grp.length-1];if(g&&g.t===x.s.team)g.n++;else grp.push({t:x.s.team,n:1})});
 const left=L.filter(x=>x.st==="f").length;
 return`<section class="stp15" aria-label="단계 진행"><div class="stp15-h"><div><span class="stp15-k">진행 단계</span><b>${cur?esc(cur.s.l):"종료"}</b>${cur?`<em>${L.length}단계 중 ${cur.i+1}번째 · 남은 단계 ${left}</em>`:`<em>전체 단계 완료</em>`}<div class="stp15-why"><b class="stp15-md ${p.stageManual?"man":""}">${p.stageManual?"수동":"자동"}</b>${p.stageManual?"직접 정한 단계 유지 · 오른쪽 위 [자동]을 누르면 마일스톤 기준으로 이동":esc(stgNext(p).why)} · ✓ = 지난 단계이거나 그 단계 마일스톤 전부 완료 <button type="button" class="btn btn-sm btn-secondary" onclick="event.stopPropagation();const s=document.getElementById('dStageSel');if(s){s.scrollIntoView({block:'center'});s.focus();try{s.showPicker()}catch(e){}}">단계 변경</button></div></div>
  ${cur&&cur.next?`<div class="stp15-nx ${cur.late?"late":""}"><span>다음 일정</span><b>${esc(cur.next.name)}</b><em>${md(cur.next.planDate)} · ${esc(dLabel(cur.next.planDate))}</em></div>`:""}</div>
 <div class="stp15-g" style="grid-template-columns:repeat(${L.length},minmax(0,1fr))">${grp.map(g=>`<span style="grid-column:span ${g.n};--c:${TC[g.t]||"var(--text-dim)"}">${TL[g.t]||""}</span>`).join("")}</div>
 <ol class="stp15-l" style="grid-template-columns:repeat(${L.length},minmax(0,1fr))">${L.map(x=>`<li class="${x.st}${x.late?" late":""}" style="--c:${TC[x.s.team]||"var(--accent)"}" onclick="openDetail('${p.id}','ms')" title="${esc(x.s.l)}${x.n?` · 마일스톤 ${x.dn}/${x.n}`:""}${x.s.note?"\n"+esc(x.s.note):""}">
   <div class="dot">${x.st==="d"?"✓":x.i+1}</div><div class="nm">${esc(x.s.l)}</div><div class="sb">${x.n?`<i>${x.dn}/${x.n}</i> `:""}${esc(x.sub)}</div></li>`).join("")}</ol></section>`}
// ---- 작은 표시 (표 칸)
function mini(p){const L=info(p),cur=L.find(x=>x.st==="c");
 return`<div class="stp15m" title="${L.map(x=>(x.st==="d"?"✓ ":x.st==="c"?"▶ ":"· ")+x.s.l).join("\n")}"><div class="ln">${L.map(x=>`<i class="${x.st}" style="--c:${TC[x.s.team]||"var(--accent)"}"></i>`).join("")}</div><div class="lb"><b style="color:${cur?TC[cur.s.team]:"var(--text-dim)"}">${cur?esc(cur.s.l):"종료"}</b><span>${cur?`${cur.i+1}/${L.length}`:""}</span></div></div>`}
window.stp15={full,mini,info};


// ===================== 단계 자동 이동 (2026-12-17 건호) =====================
// 기본 = 자동: 지금 단계 마일스톤이 전부 완료면 다음 단계로. 수동 = 사람이 정한 단계 그대로 (p.stageManual)
//  · 앞으로만 이동 · 영업 단계(발굴·입찰)와 '착공'(사업지원→사업관리 인계)·'O&M'(이관) 진입은 자동으로 넘기지 않음 — 사람이 하는 결정
//  · 단계 칸·칸반 등에서 사람이 단계를 바꾸면 그 현장은 수동으로 전환 (p.stageSeen = 마지막으로 본 단계 값과 비교)
const RO=()=>{const a=window.ACC;return !!(a&&a.uid&&!a.admin&&!['sales','support','pm'].some(x=>(a.perm||[]).includes(x)))};
function stgNext(p){let i=pipeIdx48(p.stage);if(i<0)return{i,why:''};const ms=milestones.filter(m=>m.projectId===p.id&&live(m));let why='';
 for(;;){const s=PIPE48[i],n=PIPE48[i+1];if(s.future){why='영업 단계는 직접 변경';break}if(!n){why='마지막 단계';break}
  const l=ms.filter(m=>m.stage===s.k),dn=l.filter(m=>m.status==='완료').length;
  const later=!l.length&&PIPE48.slice(i+1).some(x=>ms.some(m=>m.stage===x.k&&m.status==='완료'));
  if(!(l.length&&dn===l.length)&&!later){why=l.length?s.l+' 마일스톤 '+dn+'/'+l.length+' · 전부 완료하면 다음 단계':s.l+' 단계에 마일스톤 없음 · 직접 변경';break}
  if(n.k===PIPE_HANDOVER48){why='다음 단계(착공)는 사업관리 인계라 직접 변경';break}if(n.k==='om'){why='다음 단계(O&M)는 이관이라 직접 변경';break}i++}
 return{i,why}}
let BUSY=false,DEFER=0;
// 서버 데이터를 받기 전(브라우저에 남은 예전·예시 데이터)에는 건드리지 않음 · 서버 데이터 반영 중(SYNC.muted)에는 끝난 뒤로 미룸
function stgAuto(){if(BUSY||RO()||typeof projects==='undefined')return false;
 if(location.host&&typeof SYNC!=='undefined'){if(!window.LIVE_OK)return false;if(SYNC.muted){if(!DEFER){DEFER=1;setTimeout(()=>{DEFER=0;if(stgAuto()){try{renderAll()}catch(e){}try{if(document.getElementById('detailBackdrop').classList.contains('open'))renderDetail()}catch(e){}}},0)}return false}}
 BUSY=true;const mv=[];let ch=false;try{projects.forEach(p=>{if(pipeIdx48(p.stage)<0||(typeof isClosed==='function'&&isClosed(p)))return;
  if(p.stageManual){if(p.stageSeen!==p.stage){p.stageSeen=p.stage;ch=true}return}
  if(p.stageSeen!=null&&p.stageSeen!==p.stage){p.stageManual=1;if(!p.stageAuto0)p.stageAuto0=p.stageSeen;p.stageSeen=p.stage;ch=true;return}
  const r=stgNext(p),k=PIPE48[r.i].k;if(k!==p.stage){mv.push(p.name+': '+PIPE48[pipeIdx48(p.stage)].l+' → '+PIPE48[r.i].l);p.stage=k;p.updatedAt=new Date().toISOString();ch=true}
  if(p.stageSeen!==p.stage){p.stageSeen=p.stage;ch=true}});
  if(ch)try{save()}catch(e){}if(mv.length&&typeof toast==='function')toast('단계 자동 이동 '+mv.length+'건 · '+mv[0]+(mv.length>1?' 외':''));return ch}catch(e){console.error('[stgAuto]',e);return false}finally{BUSY=false}}
// 마일스톤 기준으로 이미 도달한 단계(수동 전 자동 위치 포함)까지 옮길 때는 필수 서류·실행예산 경고를 띄우지 않음 — 그 너머로 넘길 때만 경고
if(typeof stageGate==='function'){const _g=stageGate;stageGate=function(p,target){try{const t=pipeIdx48(target);if(p&&t>=0&&pipeIdx48(p.stage)>=0){const r=Math.max(stgNext(p).i,pipeIdx48(p.stageAuto0));if(t<=r)return true}}catch(e){}return _g.apply(this,arguments)}}
window.stg15={next:stgNext,auto:stgAuto};
window.stgMode15=function(pid,m){const p=proj(pid);if(!p||RO())return;if(m==='manual'){if(!p.stageManual)p.stageAuto0=p.stage;p.stageManual=1}else{delete p.stageManual;const a0=pipeIdx48(p.stageAuto0),c=pipeIdx48(p.stage),h=pipeIdx48(PIPE_HANDOVER48);/* 수동 전 자동 위치로 돌아가 거기서부터 다시 계산 · 인계(착공)·O&M 이관 경계는 넘어 되돌리지 않음 */if(a0>=0&&c>=0&&p.stage!=='om'&&!(a0<h&&c>=h))p.stage=p.stageAuto0;delete p.stageAuto0}p.stageSeen=p.stage;p.updatedAt=new Date().toISOString();try{save()}catch(e){}try{renderAll()}catch(e){}try{renderDetail()}catch(e){}if(typeof toast==='function')toast(m==='manual'?'단계 수동 · 직접 정한 단계 유지':'단계 자동 · 마일스톤 전부 완료 시 다음 단계')};
// 현장 상세 머리: 단계 칸을 눈에 띄게 + 자동/수동 전환
function stgHead(){const s=document.getElementById('dStageSel');if(!s)return;const p=typeof detailId!=='undefined'&&detailId&&proj(detailId);if(!p)return;const lab=s.previousElementSibling;if(lab&&lab.classList.contains('hint')&&lab.textContent!=='현재 단계'){lab.textContent='현재 단계';lab.classList.add('stg15-l')}
 if(s.value!==p.stage&&[...s.options].some(o=>o.value===p.stage))s.value=p.stage;
 let g=document.getElementById('stgMode15');if(!g){s.insertAdjacentHTML('afterend','<span class="stg15-m" id="stgMode15"></span>');g=document.getElementById('stgMode15')}{const at=lab&&lab.classList.contains('hint')?lab:s;if(g.nextElementSibling!==at)at.before(g)}
 const man=!!p.stageManual,key=p.id+'|'+man+'|'+s.disabled;if(g.dataset.k!==key){g.dataset.k=key;g.innerHTML=['auto','manual'].map(k=>'<button type="button" class="'+((k==='manual')===man?'on':'')+'" '+(s.disabled?'disabled ':'')+'title="'+(k==='auto'?'지금 단계 마일스톤을 전부 완료하면 다음 단계로 자동 이동':'직접 정한 단계를 그대로 유지')+'" onclick="stgMode15(\''+p.id+'\',\''+k+'\')">'+(k==='auto'?'자동':'수동')+'</button>').join('')}}
// ---- 미작성 항목
function gaps(p){const G=[],add=(t,tab,why)=>G.push({t,tab,why});try{
 const idx=pipeIdx48(p.stage),C=Number(p.amount)||0,sl=subsOf(p.id),rin=payments.filter(y=>y.projectId===p.id&&y.dir==="수금");
 if(!C)add("원청 계약금액","deal","계약금액이 없으면 이익률·수금률·진행률이 계산되지 않음");
 if(!p.contractDate)add("원청 계약 체결일","deal");if(!p.deadline)add("준공 예정일","deal");if(!p.address)add("사업지 주소","deal","지도에 '위치 미상'으로 표시");if(!Number(p.capacity))add("설치용량","deal");
 if(idx>=pipeIdx48("plan")&&!budgetTotal(p))add("실행예산","cost","계획 마진·예산 대비 집행이 표시되지 않음");
 if(typeof erpLinkOf==="function"&&!erpLinkOf(p))add("실적관리(ERP) 연결","","연결이 없어 대표 화면 진행률·누적 매출이 0으로 표시 · 관리 화면 ERP 연결에서 '다시 포함'");
 if(C){const sum=rin.reduce((s,y)=>s+(Number(y.amount)||0),0),T=C*1.1;if(sum<T*0.99)add(`수금 회차 ${typeof eok1==="function"?eok1(T-sum):""} 미등록`,"pay",`계약(VAT 포함) ${eok1(T)} 중 회차 등록 ${eok1(sum)}`)}
 const nd=rin.filter(y=>y.status!=="완료"&&!y.paidDate&&!y.planDate).length;if(nd)add(`수금 예정일 없는 회차 ${nd}건`,"pay","예정일이 없으면 '2주 내 수금 예정'·자금 흐름 그래프에 빠짐");
 const ns=sl.filter(s=>!Number(s.amount)).length;if(ns)add(`업체 계약금액 미입력 ${ns}곳`,"deal");
 const od=milestones.filter(m=>m.projectId===p.id&&m.status!=="완료"&&live(m)&&m.planDate&&daysUntil(m.planDate)<0).length;if(od)add(`기한 지난 마일스톤 ${od}건`,"ms","끝났으면 완료 처리, 일정이 바뀌었으면 계획일 수정 · 그대로 두면 지연으로 표시");
 const np=milestones.filter(m=>m.projectId===p.id&&m.status!=="완료"&&live(m)&&!m.planDate).length;if(np)add(`계획일 없는 마일스톤 ${np}건`,"ms");
 }catch(e){console.error("[step15 gaps]",e)}return G}
window.gaps15=gaps;
const OPEN={};
function gapHtml(p){const G=gaps(p);if(!G.length)return"";const op=!!OPEN[p.id],show=op?G:G.slice(0,4);
 return`<section class="gap15"><div class="gap15-h"><b>미작성된 부분이 있습니다</b><span>${G.length}건 · 미정이면 그대로 두어도 됨 · 누르면 입력 위치로 이동</span></div>
 <div class="gap15-l">${show.map(g=>`<button ${g.tab?`onclick="openDetail('${p.id}','${g.tab}')"`:"disabled"} title="${esc(g.why||"")}"><i></i>${esc(g.t)}${g.why&&op?`<em>${esc(g.why)}</em>`:""}</button>`).join("")}${G.length>4||!op?`<button class="more" onclick="gap15T('${p.id}')">${op?"접기":G.length>4?`외 ${G.length-4}건 · 설명 보기`:"설명 보기"}</button>`:""}</div></section>`}
window.gap15T=function(pid){OPEN[pid]=!OPEN[pid];renderDetail()};

// ---- 현장 개요에 넣기
["renderAll","renderHome"].forEach(k=>{const f=window[k];if(typeof f==="function")window[k]=function(){stgAuto();return f.apply(this,arguments)}});
const _r=renderDetail;renderDetail=function(){stgAuto();const r=_r.apply(this,arguments);try{stgHead()}catch(e){console.error("[stgHead]",e)}
 try{const p=projects.find(x=>x.id===detailId),c=$("dContent");if(p&&c&&detailTab==="overview"&&!c.querySelector(".stp15")){
  const at=c.querySelector(".ov117")||c.firstElementChild;const h=full(p)+gapHtml(p);if(at)at.insertAdjacentHTML("beforebegin",h);else c.insertAdjacentHTML("afterbegin",h)}}catch(e){console.error("[step15]",e)}return r};

// ---- 실적 요약 = 현장별 분석 전용 (12/15 건호: 같은 숫자·그래프는 한 곳에만)
//  매출·매출이익·영업이익 칸과 월별 목표 대비 그래프는 연간 손익실적이 원본 → 여기서는 숨기고 안내 한 줄
function perf15(){try{const el=$("tab-perf");if(!el)return;const kp=el.querySelector(".pf-kpi");if(!kp)return;
 kp.querySelectorAll(".k").forEach(k=>{const t=(k.querySelector(".l")||k).textContent||"";if(/진행매출|매출이익|영업이익/.test(t))k.classList.add("dup15")});
 el.querySelectorAll(".pf-box").forEach(b=>{const h=b.querySelector("h4");if(h&&/월별 매출 — 목표 vs 실적/.test(h.textContent)){b.classList.add("dup15");const row=b.closest(".pf-row");if(row)row.classList.add("one15")}});
 if(!el.querySelector(".dup15-n"))kp.insertAdjacentHTML("beforebegin",'<div class="dup15-n">매출 · 매출이익 · 영업이익과 월별 목표 대비는 <a href="javascript:void 0" onclick="switchTab(\'pnl\')">연간 손익실적</a>에서 봄 · 이 화면은 현장별 분석 (계약잔액 · 미수금 · 현금 · 현장별 진행률과 원가)</div>')}catch(e){console.error("[perf15]",e)}}
if(typeof renderPerf==="function"){const _p=renderPerf;renderPerf=function(){const r=_p.apply(this,arguments);perf15();setTimeout(perf15,0);setTimeout(perf15,400);return r}}

const st=document.createElement("style");st.id="step15-css";st.textContent=`
.stp15{border:1px solid var(--border);border-radius:12px;background:var(--bg-elev);padding:14px 18px 14px;margin:0 0 12px}
.stp15-h{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:12px}
.stp15-k{display:block;font-size:11px;font-weight:700;letter-spacing:.1em;color:var(--text-faint)}.stp15-h b{font-size:19px;font-weight:800;letter-spacing:-.02em;margin-right:8px}.stp15-h em{font-style:normal;font-size:12.5px;color:var(--text-dim)}
.stp15-h .stp15-md{font-size:11px;margin-right:0;font-weight:800;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent)}.stp15-md.man{background:color-mix(in srgb,#d97706 20%,transparent);color:#d97706}
.stg15-l{font-weight:800;color:var(--accent)!important;font-size:12.5px;margin-left:6px}
#dStageSel{font-size:14.5px;font-weight:800;color:var(--text);padding:7px 30px 7px 12px;border-radius:9px;border:2px solid var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 16%,transparent);background:var(--bg-elev) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%237a8699' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat right 10px center}
.stg15-m{display:inline-flex;border:1px solid var(--border-strong);border-radius:9px;overflow:hidden}.stg15-m button{border:0;background:transparent;color:var(--text-dim);font:inherit;font-size:12.5px;font-weight:700;padding:7px 11px;cursor:pointer}.stg15-m button.on{background:var(--accent);color:#fff}.stg15-m button:disabled{cursor:not-allowed;opacity:.6}
.stp15-why{margin-top:6px;font-size:12px;color:var(--text-dim);display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.stp15-nx{text-align:right;display:flex;flex-direction:column;gap:1px}.stp15-nx span{font-size:11px;color:var(--text-faint);font-weight:600}.stp15-nx b{font-size:14px;margin:0}.stp15-nx.late em{color:var(--danger)}
.stp15-g{display:grid;gap:0;margin-bottom:8px}.stp15-g span{font-size:11px;font-weight:700;color:var(--c);border-bottom:2px solid color-mix(in srgb,var(--c) 45%,transparent);padding:0 0 4px 2px;margin-right:6px}
.stp15-l{list-style:none;margin:0;padding:0;display:grid}
.stp15-l li{position:relative;display:flex;flex-direction:column;align-items:center;gap:9px;padding:8px 3px 0;cursor:pointer;min-width:0;text-align:center}
.stp15-l li::before{content:"";position:absolute;top:21px;left:-50%;width:100%;height:3px;border-radius:2px;background:var(--bg-elev2)}
.stp15-l li:first-child::before{display:none}
.stp15-l li.d::before,.stp15-l li.c::before{background:color-mix(in srgb,var(--c) 70%,transparent)}
.stp15-l .dot{position:relative;z-index:1;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;background:var(--bg-elev);border:2px solid var(--border-strong,var(--border));color:var(--text-faint);font-variant-numeric:tabular-nums}
.stp15-l li.d .dot{background:var(--c);border-color:var(--c);color:#fff}
.stp15-l li.c .dot{background:var(--c);border-color:var(--c);color:#fff;box-shadow:0 0 0 4px color-mix(in srgb,var(--c) 22%,transparent)}
.stp15-l li.c .dot::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid var(--c);animation:stp15p 1.6s ease-out infinite}
.stp15-l li.c .dot::before{content:"";position:absolute;inset:-2px;border-radius:50%;background:var(--c);opacity:.35;animation:stp15b 1.6s ease-in-out infinite;z-index:-1}
@keyframes stp15p{0%{transform:scale(.8);opacity:.95}100%{transform:scale(1.45);opacity:0}}
@keyframes stp15b{0%,100%{opacity:.15;transform:scale(1)}50%{opacity:.5;transform:scale(1.25)}}
.stp15-l .nm{font-size:12.5px;font-weight:600;color:var(--text-dim);line-height:1.25;word-break:keep-all}
.stp15-l li.f .nm{color:var(--text-faint)}.stp15-l li.c .nm{color:var(--c);font-weight:800;font-size:13px}.stp15-l li.d .nm{color:var(--text)}
.stp15-l .sb{font-size:11px;color:var(--text-faint);line-height:1.3;margin-top:-5px;max-width:100%;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:keep-all}
.stp15-l .sb i{font-style:normal;font-weight:700;color:var(--text-dim);font-variant-numeric:tabular-nums}
.stp15-l li.c .sb{color:var(--text-dim)}.stp15-l li.late .sb{color:var(--danger)}
.stp15-l li:hover .nm{text-decoration:underline}
.stp15m{display:inline-flex;flex-direction:column;gap:5px;min-width:132px}
.stp15m .ln{display:flex;align-items:center;gap:3px}
.stp15m .ln i{position:relative;flex:1;height:5px;border-radius:3px;background:var(--bg-elev2)}
.stp15m .ln i.d{background:color-mix(in srgb,var(--c) 55%,transparent)}
.stp15m .ln i.c{background:var(--c);height:9px;flex:0 0 9px;border-radius:50%;box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 22%,transparent)}
.stp15m .ln i.c::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:1.5px solid var(--c);animation:stp15p 1.6s ease-out infinite}
.stp15m .lb{display:flex;justify-content:space-between;align-items:baseline;gap:6px;font-size:12px}.stp15m .lb b{font-weight:700;white-space:nowrap}.stp15m .lb span{font-size:11px;color:var(--text-faint);font-variant-numeric:tabular-nums}
/* 12/15 건호: 팀 홈 표·영업 기회 표의 단계 막대도 현재 단계가 깜박이게 (대표 홈 단계 점과 같은 방식) */
.sl117-st .c i{position:relative;overflow:visible}
.sl117-st .c i{background:linear-gradient(90deg,color-mix(in srgb,var(--sS) 45%,transparent),var(--sS) 70%)!important}
.sl117-st .c i::after{content:"";position:absolute;right:-3px;top:50%;width:16px;height:16px;margin-top:-8px;box-sizing:border-box;border-radius:50%;background:#fff;border:4.5px solid var(--sS);box-shadow:0 0 0 2px var(--bg-elev),0 0 10px 1px color-mix(in srgb,var(--sS) 70%,transparent);z-index:1}
.sl117-st .c i::before{content:"";position:absolute;right:-3px;top:50%;width:16px;height:16px;margin-top:-8px;border-radius:50%;background:var(--sS);animation:stp15k 1.5s ease-out infinite}
@keyframes stp15k{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--sS) 75%,transparent),0 0 0 0 color-mix(in srgb,var(--sS) 45%,transparent);opacity:1}70%{box-shadow:0 0 0 7px color-mix(in srgb,var(--sS) 0%,transparent),0 0 0 13px color-mix(in srgb,var(--sS) 0%,transparent);opacity:1}100%{box-shadow:0 0 0 7px transparent,0 0 0 13px transparent;opacity:1}}
@keyframes stp15r{0%{transform:scale(1);opacity:.7}100%{transform:scale(2.6);opacity:0}}
.sl117-st .c span{font-weight:800}
.gap15{border:1px solid color-mix(in srgb,var(--warning) 40%,var(--border));border-radius:12px;background:color-mix(in srgb,var(--warning) 6%,var(--bg-elev));padding:10px 14px;margin:0 0 12px}
.gap15-h{display:flex;align-items:baseline;gap:10px;margin-bottom:8px;flex-wrap:wrap}.gap15-h b{font-size:13.5px;font-weight:800;color:var(--warning)}.gap15-h span{font-size:12px;color:var(--text-dim)}
.gap15-l{display:flex;gap:6px;flex-wrap:wrap}
.gap15-l button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;padding:5px 10px;border-radius:8px;border:1px solid var(--border);background:var(--bg-elev);font-size:12.5px;font-weight:600;color:var(--text)}
.gap15-l button:hover{border-color:var(--warning)}.gap15-l button[disabled]{cursor:default}
.gap15-l button i{width:7px;height:7px;border-radius:50%;background:var(--warning)}
.gap15-l button em{flex-basis:100%;font-style:normal;font-weight:400;font-size:11.5px;color:var(--text-dim);padding-left:13px}
.gap15-l button.more{border-style:dashed;color:var(--text-dim);font-weight:600}
.m59-why{margin-top:4px;max-width:170px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-inline:auto}
#tab-perf .dup15{display:none!important}#tab-perf .pf-kpi{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))!important}#tab-perf .pf-row.one15{grid-template-columns:minmax(0,1fr)!important}
.m59-lg15{display:flex;flex-wrap:wrap;gap:4px 18px;padding:0 16px 10px;font-size:12px;color:var(--text-dim);line-height:1.5}.m59-lg15 b{color:var(--text);font-weight:700;margin-right:4px}
.dup15-n{font-size:12.5px;color:var(--text-dim);margin:0 0 10px}.dup15-n a{color:var(--accent);font-weight:700}
@media (prefers-reduced-motion:reduce){.sl117-st .c i::before,.stp15-l li.c .dot::after,.stp15-l li.c .dot::before,.stp15m .ln i.c::after{animation:none}}
@media(max-width:1100px){.stp15-l .sb{display:none}.stp15-l .nm{font-size:11.5px}}

/* ===== 색 대비 보정 (12/15 건호: 밝은·어두운 화면에서 안 보이는 글자 점검 → 대비 3:1 아래인 것만 고침) ===== */
/* 어두운 화면: 밝은 파랑 바탕 + 흰 글자(대비 2.8) → 채움색을 한 단계 진한 파랑으로 */
:root[data-theme="dark"]{--fill15:#2f6fd6}
:root[data-theme="dark"] .view-seg button.active,:root[data-theme="dark"] .subtab.active,:root[data-theme="dark"] .vg46-tab.on,:root[data-theme="dark"] .chip.active,:root[data-theme="dark"] .gs-seg button.on,:root[data-theme="dark"] .ds85 button.on,:root[data-theme="dark"] .pn-ms button.on,:root[data-theme="dark"] .tc-tabs button.on span,:root[data-theme="dark"] .hlp71 i,:root[data-theme="dark"] .stages span.cur,:root[data-theme="dark"] .ly106g .ly106b.on,:root[data-theme="dark"] .sb-item.active .bd:not(:empty),:root[data-theme="dark"] .acc117-av,:root[data-theme="dark"] #acc117>i{background:var(--fill15)!important;border-color:var(--fill15)!important;color:#fff!important}
/* 선택된 단추 안의 건수: 흐린 글자색이 파랑 바탕과 겹침 → 단추 글자색 그대로 */
.chip.active .hint,.view-seg button.active .hint,.vg46-tab.on .hint,.subtab.active .hint,.chip.active .tl-c,.view-seg button.active .tl-c,button.on .tl-c,button.active .tl-c{color:inherit!important;opacity:.85}
:root[data-theme="dark"] .apt-n.on{color:#1a1205!important}
:root[data-theme="dark"] .ds117-ck.y i{color:#06281d!important}
:root[data-theme="dark"] .ds117-nav button.on i{background:var(--fill15)!important}
/* 어두운 화면: 팀 색(보라·갈색·파랑) 글자가 어두운 바탕에 묻힘 → 밝게 */
:root[data-theme="dark"] .fl117-h,:root[data-theme="dark"] .stp15m .lb b,:root[data-theme="dark"] .stp15-g span,:root[data-theme="dark"] .stp15-l li.c .nm,:root[data-theme="dark"] .m59-tm{-webkit-text-fill-color:color-mix(in srgb,currentColor 58%,#fff)}
:root[data-theme="dark"] .fl117-h span{-webkit-text-fill-color:currentColor}
/* 색 글자 + 같은 색 옅은 바탕 칩: 밝은 화면에서는 글자를 진하게, 어두운 화면에서는 밝게 */
.vg46-k{-webkit-text-fill-color:color-mix(in srgb,currentColor 62%,#000)}
:root[data-theme="dark"] .vg46-k{-webkit-text-fill-color:color-mix(in srgb,currentColor 55%,#fff)}
:root:not([data-theme="dark"]) span.st[style*="color-mix"]{-webkit-text-fill-color:color-mix(in srgb,currentColor 58%,#000)}
:root[data-theme="dark"] span.st[style*="color-mix"]{-webkit-text-fill-color:color-mix(in srgb,currentColor 60%,#fff)}
:root:not([data-theme="dark"]) .oc14-bd{-webkit-text-fill-color:color-mix(in srgb,currentColor 72%,#000)}
:root[data-theme="dark"] .oc14-bd{-webkit-text-fill-color:color-mix(in srgb,currentColor 55%,#fff)}
.gp-src{color:var(--text-dim)!important}
`;document.head.appendChild(st);
})();
