// ===================== 디자인 통일 (2026-12-16) =====================
// 12/16 독립 검토(표·차트·색·타이포·일관성) 반영. 모양만 바꾸고 기능·데이터는 건드리지 않음. 맨 마지막에 읽혀 앞 규칙을 덮음.
//  표: 세로선 없음 · 머리줄은 그 열의 값과 같은 쪽(글자 왼쪽 · 숫자 오른쪽) · 빈 값 '-' 은 흐리게 같은 정렬 (12/14 표 기본값과 같은 방향 — 11/18 '가운데 머리줄 · 열 구분선' 규칙을 대체)
(function(){
const css=`
/* ---------- 지금 단계 점: 흰 가운데 + 굵은 색 테두리 + 퍼지는 고리 2겹 (팀 홈 표와 같은 모양으로 전 화면) ---------- */
@keyframes d16halo{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--hc) 75%,transparent),0 0 0 0 color-mix(in srgb,var(--hc) 45%,transparent)}70%,100%{box-shadow:0 0 0 7px transparent,0 0 0 13px transparent}}
.stp15m .ln i.c{--hc:var(--c);height:14px!important;flex:0 0 14px!important;box-sizing:border-box;background:#fff!important;border:4px solid var(--c);box-shadow:0 0 8px 1px color-mix(in srgb,var(--c) 65%,transparent)!important;overflow:visible}
.stp15m .ln i.c::after{inset:-4px!important;border:0!important;animation:d16halo 1.5s ease-out infinite!important;transform:none!important;opacity:1!important}
.stp15m .ln i.d{background:color-mix(in srgb,var(--c) 78%,transparent)!important}.stp15m .ln i{height:6px}
.stp15m .lb b{font-weight:800}
.stp15-l li.c .dot{--hc:var(--c);width:32px;height:32px;margin-top:-2px;background:#fff!important;color:var(--c)!important;border:5px solid var(--c)!important;font-size:12.5px;box-shadow:0 0 12px 2px color-mix(in srgb,var(--c) 60%,transparent)!important}
.stp15-l li.c .dot::after{inset:-5px!important;border:0!important;transform:none!important;opacity:1!important;animation:d16halo 1.5s ease-out infinite!important}
.stp15-l li.c .dot::before{display:none}
.stp15-l li.c .nm{font-size:13.5px}
@media (prefers-reduced-motion:reduce){.stp15m .ln i.c::after,.stp15-l li.c .dot::after{animation:none!important}}
/* 대표 화면 카드 아래 줄: 기준 설명이 잘리지 않게 / 실행예산 편성 표: 분류 줄의 안내 글이 한 줄로 버텨 표가 화면 밖으로 밀리던 것 */
.m59-k.k86 em{-webkit-line-clamp:unset!important;display:block!important;overflow:visible!important}
.bs-t.bs-pl tr.bs-cat td{white-space:normal!important}.bs-t.bs-pl{table-layout:auto}
.new16{display:grid;grid-template-columns:1fr 1fr;gap:12px}.new16 button{display:flex;flex-direction:column;gap:6px;text-align:left;padding:16px 18px;border:1px solid var(--border-strong,var(--border));border-radius:12px;background:var(--bg-elev);color:var(--text);cursor:pointer;font-family:inherit}.new16 button:hover{border-color:var(--accent);background:var(--accent-dim)}.new16 b{font-size:15px}.new16 span{font-size:12.5px;color:var(--text-dim);line-height:1.5}
/* 12/17 현장 등록·편집 창 = 영업 기회 등록과 같은 오른쪽 패널 */
@keyframes d16in{from{transform:translateX(28px);opacity:0}to{transform:none;opacity:1}}
#projectModalBackdrop{background:rgba(10,15,25,.35)!important;justify-content:flex-end!important;align-items:stretch!important;padding:0!important;z-index:1000}
#projectModalBackdrop>.modal{width:min(680px,100%)!important;max-width:none!important;height:100%!important;max-height:none!important;border-radius:0!important;border:0!important;border-left:1px solid var(--border)!important;box-shadow:-12px 0 40px rgba(0,0,0,.25);padding:18px 22px 0!important;overflow-y:auto;animation:d16in .18s ease-out;box-sizing:border-box}
#projectModalBackdrop>.modal h2{font-size:17px;margin-bottom:12px}
#projectModalBackdrop>.modal .modal-actions{position:sticky;bottom:0;background:var(--bg-elev);padding:12px 0 16px;margin-top:16px;border-top:1px solid var(--border);z-index:2}
/* 닫기 버튼: 오른쪽 패널·창 공통으로 크게 */
#projectModalBackdrop>.modal h2{display:flex;align-items:center;justify-content:space-between;gap:10px}
.x16,.sl117-mh .btn-icon,.dw117-h .btn-icon,.modal>.btn-icon,.modal h2 .btn-icon{width:36px!important;height:36px!important;min-width:36px;display:inline-flex!important;align-items:center;justify-content:center;font-size:22px!important;line-height:1!important;border-radius:9px!important;border:1px solid var(--border)!important;background:var(--bg-elev)!important;color:var(--text-dim)!important;cursor:pointer;padding:0!important;flex:none}
.x16:hover,.sl117-mh .btn-icon:hover,.dw117-h .btn-icon:hover{background:var(--bg-elev2)!important;color:var(--text)!important;border-color:var(--border-strong,var(--border))!important}
/* ---------- 표 ---------- */
html body .main table:not(.vl16) :is(th,td){border-left:0!important;border-right:0!important}
.gantt .gh:first-child,.gantt .gl{text-align:left!important;justify-content:flex-start!important}
#detailBackdrop.aspage .ds117-nav{top:76px!important}
.lb16{display:grid;gap:4px;margin-top:8px;font-size:11px;color:var(--text-faint)}.lb16+div{margin-top:3px!important}
.main table:not(.vl16) td+td,.main table:not(.vl16) th+th,.main table:not(.vl16) :is(thead th,tr.hd59>th)+th{border-left:0!important}
.main table:not(.vl16):not(.m59-t) :is(thead th,tr.hd59>th){text-align:left!important;border-bottom:1px solid var(--tbl-head-line)!important}
.main table:not(.vl16) :is(thead th,tr.hd59>th).r16{text-align:right!important}
.main table:not(.vl16) :is(thead th,tr.hd59>th).c16{text-align:center!important}
.main table td.dash16{color:var(--text-faint)!important}
.main table.m59-t:not(.tt14-t) thead th{text-align:left!important}
/* ---------- 색: 수금 = 파랑 · 집행/지급 = 보라 · 완료 = 초록 (화면마다 달랐음) ---------- */
.tm117-bar.pay i,.tm117-d button i.pay{background:#2f6fed!important}
.tm117-mb .tm117-bar:not(.pay) i{background:#16a34a!important}
.bl98-b.g i{background:#2f6fed!important}
/* 빨강은 지연 · 초과 · 리스크에만 — 정상 지출(음수) · 0건 · 현장명에서 뺌 */
.oc14-m .cf b.out,.oc14-sum b.neg,.oc14-k b.neg{color:var(--text)!important}
.stat.urgent .value.z16{color:var(--text-faint)!important}
.gantt .gn,.gantt .gn *{color:var(--text)!important}.gantt .gn .hint,.gantt .gn small{color:var(--text-dim)!important}
/* ---------- 버튼: 한 줄에 채운 버튼은 하나 · 삭제는 테두리 + 빨강 글자 · 표의 행마다 반복되는 버튼은 테두리형 ---------- */
.btn.del16{color:var(--danger)!important}.btn.del16:hover{border-color:var(--danger)!important}
.bs-bar .btn.btn-primary.bs-xl{background:var(--bg-elev2)!important;color:var(--text)!important;border:1px solid var(--border-strong)!important}
.btn.win16{color:var(--accent)!important;border-color:color-mix(in srgb,var(--accent) 45%,var(--border))!important;font-weight:700}.btn.win16:hover{background:var(--accent)!important;color:#fff!important}
/* ---------- 잘림 · 넘침 ---------- */
.sl117-ap{grid-template-columns:repeat(auto-fill,minmax(380px,1fr))!important}.sl117-ap b{white-space:normal!important;overflow:visible!important}
.ms99-f{flex-wrap:wrap!important;overflow:visible!important}.ms99-c{flex:1 1 210px!important;max-width:320px}
.tm117-w,.tm117-sc{max-height:none!important;overflow:visible!important}
.hid16{display:none!important}.more16{all:unset;box-sizing:border-box;cursor:pointer;display:block;width:100%;text-align:center;padding:7px 8px;margin-top:4px;border:1px dashed var(--border-strong,var(--border));border-radius:8px;font-size:12.5px;font-weight:700;color:var(--text-dim)}.more16:hover{color:var(--accent);border-color:var(--accent)}
.inp117-fab{bottom:14px!important;padding:7px 13px!important;box-shadow:0 4px 14px rgba(0,0,0,.18)!important}
.h59-tech{display:block;margin-top:2px}
/* ---------- 마일스톤 공정표: 점 표시 ---------- */
.gantt{overflow-x:visible!important;border-radius:10px;font-size:12px!important}.gantt>div{border-right:0!important;padding:6px 6px!important}.gantt .gc{display:flex;flex-wrap:wrap;gap:3px 4px;align-content:flex-start}
.gantt .ms{display:inline-flex!important;align-items:center;gap:3px;margin:0!important;padding:2px 6px!important;border-radius:99px!important;font-size:11.5px!important;background:color-mix(in srgb,var(--accent) 10%,transparent)!important;color:var(--accent);font-weight:700;text-decoration:none!important;max-width:100%}
.gantt .ms i{font-style:normal;font-size:9px}.gantt .ms b{font-weight:800;font-variant-numeric:tabular-nums}.gantt .ms em{font-style:normal;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gantt .ms.done{background:var(--bg-elev2)!important;color:var(--text-faint)!important}.gantt .ms.late{background:var(--danger-dim)!important;color:var(--danger)!important}.gantt .ms.na{opacity:.45}
.gantt.dot16 .ms em{display:none}.gantt:not(.dot16) .ms{display:flex!important;border-radius:6px!important;width:100%;box-sizing:border-box}.gantt:not(.dot16) .ms em{white-space:normal}
.gantt .gn{background:var(--bg-elev)!important}.gantt .gh{position:sticky;top:56px;z-index:2}
.lg16{display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:12px;color:var(--text-dim);margin:0 0 8px}.lg16 span{display:inline-flex;align-items:center;gap:5px}.lg16 i{font-style:normal;font-size:9px}
/* ---------- 입력 칸: 브라우저 기본 모양 대신 한 가지 모양 (따로 모양이 정해진 칸은 그대로 — 우선순위 0) ---------- */
:where(.main,.modal,.dw117-p) :where(input:not([type=checkbox],[type=radio],[type=range],[type=file],[type=color],[type=button],[type=submit],[type=image]),select,textarea){font-family:inherit;font-size:13px;min-height:30px;padding:3px 9px;border:1px solid var(--border-strong,var(--border));border-radius:7px;background:var(--bg-input,var(--bg-elev));color:var(--text);box-sizing:border-box}
:where(.main,.modal,.dw117-p) :where(textarea){padding:7px 9px;line-height:1.5}
:where(.main,.modal,.dw117-p) :where(select){padding-right:4px;cursor:pointer}
:where(.main,.modal,.dw117-p) :where(input[type=checkbox],input[type=radio]){accent-color:var(--accent);width:15px;height:15px;vertical-align:-2px;cursor:pointer}
:where(.main,.modal,.dw117-p) :where(input,select,textarea):disabled{opacity:.6;cursor:not-allowed}
input[type=date].emp16:not(:focus){color:var(--text-faint)!important}
:where(.main,.modal) input::placeholder,:where(.main,.modal) textarea::placeholder{color:var(--text-faint)}
tr.g16>td{cursor:pointer;text-align:left!important;padding:10px 12px!important;background:color-mix(in srgb,var(--accent) 5%,var(--bg-elev))!important;border-top:1px solid var(--tbl-line);font-size:13.5px}
tr.g16:hover>td{background:color-mix(in srgb,var(--accent) 10%,var(--bg-elev))!important}
tr.g16 .g16-a{display:inline-block;width:18px;color:var(--text-dim)}tr.g16 .g16-s{margin:0 10px 0 12px;color:var(--text-dim);font-size:12.5px}tr.g16 .g16-s b{color:var(--text);font-weight:700}
tr.g16 .badge{margin-right:6px}tr.g16 .g16-p{font-size:12px;color:var(--text-dim)}
tr.g16r>td:first-child>b{visibility:hidden}tr.g16r>td:first-child{width:28px}
.tm117-d button.more16,.tm117-w button.more16{display:block!important;width:100%!important;padding:7px 8px!important;text-align:center}
.tm117-w button:not(.more16){grid-template-columns:150px 1fr!important}.tm117-w span{white-space:normal}
`;
const st=document.createElement("style");st.id="dsn16";st.textContent=css;document.head.appendChild(st);
// 머리줄 정렬 = 그 열 값의 정렬 (첫 5줄 다수결). 빈 값 '-' 은 그 열과 같은 정렬 + 흐리게. 머리줄이 여러 줄이거나 칸 합침이 있는 표는 건드리지 않음
const DASH=/^[-–—]$/;const seen=new WeakMap();
function one(t){try{
 const hr=t.tHead?t.tHead.rows[t.tHead.rows.length-1]:t.querySelector("tr.hd59");if(!hr)return;const rows=[...t.querySelectorAll("tbody>tr")].filter(r=>r!==hr&&r.cells.length===hr.cells.length&&![...r.cells].some(c=>c.colSpan>1));
 const key=rows.length+":"+(rows[0]?rows[0].textContent.length:0);if(seen.get(t)===key)return;seen.set(t,key);
 if([...hr.cells].some(c=>c.colSpan>1)||t.tHead&&t.tHead.rows.length>1)return;const S=rows.slice(0,6);
 /* 상태 칸이 글자만 있는 줄과 배지인 줄이 섞여 있던 것 → 전부 같은 배지 */if(typeof statusBadge==="function")rows.forEach(r=>[...r.cells].forEach(c=>{if(!c.children.length&&/^(완료|진행중|대기|예정)$/.test(c.textContent.trim())){const x=c.textContent.trim();c.innerHTML=x==="완료"?'<span class="badge st-ok">완료</span>':statusBadge(x)}}));
 [...hr.cells].forEach((th,i)=>{const al={left:0,right:0,center:0};S.forEach(r=>{const c=r.cells[i];if(!c||DASH.test(c.textContent.trim())||!c.textContent.trim()&&!c.children.length)return;const a=getComputedStyle(c).textAlign;al[a==="right"||a==="end"?"right":a==="center"?"center":"left"]++});
  const w=al.right>al.left&&al.right>=al.center?"right":al.center>al.left&&al.center>al.right?"center":"left";th.classList.toggle("r16",w==="right");th.classList.toggle("c16",w==="center");
  rows.forEach(r=>{const c=r.cells[i];if(c&&!c.children.length&&DASH.test(c.textContent.trim())){c.classList.add("dash16");c.style.textAlign=w}})})}catch(e){}}
// 긴 목록(지연·주의 · 2주 일정)은 칸 안에서 따로 스크롤하지 않고 앞 N개 + '더 보기'
function fold(box,n){try{const K=[...box.children].filter(c=>!c.classList.contains("more16"));if(box.dataset.f16===String(K.length))return;box.dataset.f16=K.length;const old=box.querySelector(":scope>.more16");if(old)old.remove();if(K.length<=n+1){K.forEach(c=>c.classList.remove("hid16"));return}
 const open=box.dataset.o16==="1";K.forEach((c,i)=>c.classList.toggle("hid16",!open&&i>=n));const b=document.createElement("button");b.className="more16";b.textContent=open?"접기":"더 보기 "+(K.length-n)+"건";b.onclick=e=>{e.stopPropagation();box.dataset.o16=open?"":"1";box.dataset.f16="";fold(box,n)};box.appendChild(b)}catch(e){}}
/* 변경 이력 '대상' 칸: 이름 없이 내부 번호만 남은 기록은 번호를 감추고, 용역사 계약은 업체 이름으로 */
window.hl16=function(r){const l=String(r.label||"");if(!l||l===r.c||l==="settings")return"";if(/\s/.test(l)||!/^[a-z]+\d[a-z0-9]*$/i.test(l))return l;try{if(r.c==="subs"&&typeof subs!=="undefined"){const s=subs.find(x=>x.id===l);if(s)return s.vendor||s.name||s.company||s.title||""}}catch(e){}return""};
function lab16(){document.querySelectorAll("option").forEach(o=>{if(o.textContent==="진행중"&&o.label!=="진행 중")o.label="진행 중"});
 const c=document.getElementById("chNo");if(c&&!c.dataset.l16){c.dataset.l16=1;c.parentElement.insertAdjacentHTML("beforebegin",'<div class="lb16" style="grid-template-columns:130px minmax(0,1fr) minmax(0,1fr)"><span>변경일</span><span>품의번호</span><span>증감액 (예: 4200만)</span></div>');const r=document.getElementById("chReason");if(r)r.parentElement.insertAdjacentHTML("beforebegin",'<div class="lb16"><span>변경 사유</span></div>')}}
/* 12/17 현장 이름 통일: ERP 엑셀에 등록된 이름이 우선, ERP 연결이 없으면 화면에서 적은 이름. 원래 적은 이름은 name0에 남겨 둠 */
function name16(){try{if(typeof projects==="undefined"||typeof erpLinkOf!=="function")return;projects.forEach(p=>{const e=erpLinkOf(p);const n=e&&String(e.name||"").trim();if(n&&p.name!==n&&!p.nameOwn){if(!p.name0)p.name0=p.name;p.name=n}})}catch(e){}}
/* 새 현장 등록 방식 선택 */
window.new16=function(){v15Modal('<h2>새 현장 등록</h2><div class="hint" style="margin:-4px 0 14px">어느 쪽으로 넣어도 같은 현장 자료가 됩니다. 나중에 다른 쪽으로 고쳐도 됩니다 (마지막 입력 우선).</div><div class="new16"><button onclick="new16Go(1)"><b>화면에서 입력</b><span>현장명·원청·용량·금액·일자를 바로 적어 등록. 엑셀 양식이 아직 없을 때</span></button><button onclick="new16Go(0)"><b>엑셀로 등록</b><span>사업지원 표준 양식(사업구조 요약) 파일을 올려 등록. 시트가 여러 개면 한 번에</span></button></div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal(\'v15Backdrop\')">취소</button></div>')};
window.new16Go=function(scr){closeModal("v15Backdrop");if(!scr){xlOpen66();return}window.__new16=1;try{openProjectModal()}finally{window.__new16=0}};
/* 12/17 예시 문구가 없는 입력 칸: 칸 이름(라벨)을 보고 무엇을 넣는지 연한 글씨로 채움. 값으로 저장되지 않음 */
const PH16=[[/연락처|전화/,"예: 홍길동 과장 / 010-0000-0000"],[/메일/,"예: name@company.co.kr"],[/주소|사업지|소재지/,"예: 경남 창원시 ○○로 00"],[/용량/,"예: 1200"],[/금액|단가|예산|원가/,"예: 1200000000"],[/비율|마진|이익률|가능성|%/,"예: 30"],[/프로젝트명|현장명|사업명/,"예: ○○ 지붕 태양광 1MW"],[/발주처|고객|원청|사업주|업체|파트너|협력/,"예: ○○공사"],[/담당|작성자|요청자/,"예: 홍길동 대리"],[/번호|코드/,"예: 2026-001"],[/설치방식/,"예: 지붕 / 대지 / 수상"],[/조건/,"예: 선급 30% / 기성 60% / 준공 10%"],[/사유|메모|특이|비고|내용|요약|한 줄|의견/,"참고할 내용을 적어 주세요"],[/건수|수량|완료/,"예: 10"]];
function ph16(){document.querySelectorAll(":is(.main,.modal,.sl117-mb,.dw117-p) :is(input:not([type=checkbox]):not([type=radio]):not([type=date]):not([type=file]):not([type=hidden]):not([type=range]):not([type=color]),textarea):not([placeholder]):not([data-ph16])").forEach(e=>{e.dataset.ph16=1;if(e.readOnly||e.disabled)return;let lb="";const L=e.closest("label");if(L){const s=L.querySelector("span,b");lb=(s?s.textContent:L.textContent)||""}if(!lb){const r=e.closest(".form-row,.ds117-f,.sl117-f,.f");const l=r&&r.querySelector("label,.l,span");if(l&&!l.contains(e))lb=l.textContent||""}if(!lb&&e.previousElementSibling&&/LABEL|SPAN/.test(e.previousElementSibling.tagName))lb=e.previousElementSibling.textContent||"";lb=lb.trim();if(!lb||lb.length>30)return;const m=PH16.find(x=>x[0].test(lb));if(m)e.placeholder=m[1]})}
/* 12/17 ERP에 등록된 현장은 이름을 ERP가 정함(name16) → 화면의 이름 칸은 잠그고 이유를 적어 둠 (적어도 되돌아가던 문제) */
/* 12/17 ERP 연결 현장 이름: 기본은 ERP 등록 이름, 화면에서 고쳐 적으면 적은 이름을 씀(p.nameOwn) · 칸 아래에서 어느 쪽인지 보이고 되돌릴 수 있음 */
function erpNm16(pid){try{const p=typeof proj==='function'&&proj(pid),e=p&&typeof erpLinkOf==='function'&&erpLinkOf(p);return e&&String(e.name||'').trim()||''}catch(e){return ''}}
function nmSet16(pid,v){const p=proj(pid),n=erpNm16(pid);if(!p||!n)return;v=String(v||'').trim();if(v&&v!==n)p.nameOwn=1;else delete p.nameOwn}
window.nameErp16=function(pid){const p=proj(pid),n=erpNm16(pid);if(!p||!n)return;delete p.nameOwn;p.name=n;p.updatedAt=new Date().toISOString();try{save()}catch(e){}const f=document.getElementById('fName'),b=document.getElementById('projectModalBackdrop');if(f&&b&&getComputedStyle(b).display!=='none'&&(document.getElementById('pId')||{}).value===pid)f.value=n;try{renderAll()}catch(e){}try{if(document.getElementById('dContent').offsetParent)renderDetail()}catch(e){}if(typeof toast==='function')toast('ERP 등록 이름으로 되돌림')};
function nmHint16(el,pid){const p=proj(pid),n=erpNm16(pid);const old=el.nextElementSibling&&el.nextElementSibling.classList.contains('nm16')?el.nextElementSibling:null;if(!p||!n){if(old)old.remove();return}
 const key=pid+'|'+(p.nameOwn?1:0)+'|'+n;if(old&&old.dataset.k===key)return;if(old)old.remove();const esc16=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 el.insertAdjacentHTML('afterend','<div class="hint nm16" style="margin-top:4px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">'+(p.nameOwn?'<span>직접 적은 이름 사용 중 · ERP 등록 이름: '+esc16(n)+'</span><button type="button" class="btn btn-sm btn-secondary" onclick="nameErp16(\''+pid+'\')">ERP 이름으로 되돌리기</button>':'<span>ERP 등록 이름 사용 중 · 고쳐 적으면 적은 이름으로 표시 (ERP 엑셀은 그대로)</span>')+'</div>');el.nextElementSibling.dataset.k=key}
function nameLock16(){try{const h=document.getElementById('dTitle'),p=typeof detailId!=='undefined'&&detailId&&proj(detailId),n=h&&h.firstChild;if(p&&n&&n.nodeType===3&&n.textContent.trim()!==p.name)n.textContent=p.name+' '}catch(e){}/* 이름을 바꾸면 상세 머리 제목도 같이 */document.querySelectorAll('#dContent input[onchange*="ds117("]').forEach(el=>{const m=/ds117\('([^']+)','name'/.exec(el.getAttribute('onchange')||'');if(m)nmHint16(el,m[1])});
 try{const f=document.getElementById('fName'),b=document.getElementById('projectModalBackdrop');if(f&&b&&getComputedStyle(b).display!=='none')nmHint16(f,(document.getElementById('pId')||{}).value||'')}catch(e){}}
try{const _d=window.ds117;if(typeof _d==='function')window.ds117=function(pid,k,v){if(k==='name')nmSet16(pid,v);return _d.apply(this,arguments)};const _s=window.saveProject;if(typeof _s==='function')window.saveProject=function(){try{const id=(document.getElementById('pId')||{}).value;if(id)nmSet16(id,document.getElementById('fName').value)}catch(e){}return _s.apply(this,arguments)}}catch(e){}
function pass(){try{lab16()}catch(e){}try{ph16()}catch(e){}try{nameLock16()}catch(e){}document.querySelectorAll(".main table").forEach(one);document.querySelectorAll(".tm117-w").forEach(b=>fold(b,6));document.querySelectorAll(".tm117-sc .tm117-d").forEach(b=>fold(b,7));
 dateEmp();ganttLg();
 document.querySelectorAll(".stat.urgent .value").forEach(v=>v.classList.toggle("z16",v.textContent.trim()==="0"))}
// 화면이 바뀌면 '그려지기 전에' 바로 적용 (나중에 적용하면 목록 높이·머리줄 정렬이 한 번 튀어 보임). 내가 바꾼 것 때문에 다시 불리는 것은 busy 로 막음
let busy=false,mo=null;const later=()=>{if(busy)return;busy=true;try{pass()}catch(e){}finally{try{mo&&mo.takeRecords()}catch(e){}busy=false}};
try{mo=new MutationObserver(later);mo.observe(document.body,{childList:true,subtree:true})}catch(e){}
addEventListener("load",later);later();
window.dsn16Pass=pass;
// ---------- 날짜 표기 통일 (12/16 건호: 시연 전 · 사용자 적을 때): 화면 글자의 날짜를 26.12.18 한 가지로. 저장 값 · 입력 칸 · 엑셀은 그대로(YYYY-MM-DD), 화면에 보이는 글자만 바꿈 ----------
/* 공문 번호(제2026-11-04호 같은 것)는 날짜가 아니므로 바꾸지 않음 */const D1=/(^|[^\d.\-\/제])(?:20(\d\d))[-.](\d\d)[-.](\d\d)(?![\d호\-])/g,D2=/(^|[^\d.\-\/제])(\d\d)-(\d\d)-(\d\d)(?![\d호\-])/g,SKIP16=/^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|CODE|PRE)$/;
/* 연-월(2026-10 → 26.10), 월-일(12-07 → 12.07: 앞뒤가 띄어쓰기·괄호·가운뎃점일 때만 — '10-20건' 같은 범위는 그대로), 진행중 → 진행 중 */
const D3=/(^|[^\d.\-\/제])20(\d\d)-(0[1-9]|1[0-2])(?![\d\-호])/g,D4=/(^|[\s(·~:])(0[1-9]|1[0-2])-([0-3]\d)(?=$|[\s)·,(~])/g;
function dtext(n){const v=n.nodeValue;if(!v||v.length<3)return;let w=v;if(w.length>=5&&/\d\d-\d\d|\d\d\.\d\d\.\d\d/.test(w))w=w.replace(D1,"$1$2.$3.$4").replace(D2,(m,a,y,mo,d)=>+mo>=1&&+mo<=12&&+d>=1&&+d<=31?a+y+"."+mo+"."+d:m).replace(D3,"$1$2.$3").replace(D4,(m,a,mo,d)=>+d>=1&&+d<=31?a+mo+"."+d:m);if(w.indexOf("진행중")>=0)w=w.replace(/진행중/g,"진행 중");if(w!==v)n.nodeValue=w}
function dwalk(root){try{if(root.nodeType===3){const p=root.parentNode;if(p&&!SKIP16.test(p.nodeName)&&!(p.closest&&p.closest("#gd118,[contenteditable],[data-raw16]")))dtext(root);return}if(root.nodeType!==1||SKIP16.test(root.nodeName)||(root.closest&&root.closest("#gd118,[contenteditable],[data-raw16]")))return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>SKIP16.test(n.parentNode.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let n;while((n=w.nextNode()))dtext(n)}catch(e){}}
window.dsn16Date=dwalk;
try{new MutationObserver(L=>{for(const m of L){if(m.type==="characterData")dwalk(m.target);else m.addedNodes.forEach(dwalk)}}).observe(document.body,{childList:true,subtree:true,characterData:true});dwalk(document.body)}catch(e){}
function dateEmp(){document.querySelectorAll("input[type=date]").forEach(i=>i.classList.toggle("emp16",!i.value))}
document.addEventListener("input",e=>{const i=e.target;if(i&&i.type==="date")i.classList.toggle("emp16",!i.value)},true);
function ganttLg(){const g=document.getElementById("ganttGrid");if(!g||g.style.display==="none")return;let l=document.getElementById("lg16");const all=g.classList.contains("dot16");if(!l){l=document.createElement("div");l.id="lg16";l.className="lg16";g.before(l)}const h='<span><i style="color:var(--accent)">◆</i>예정 (숫자 = 날짜)</span><span><i style="color:var(--danger)">◆</i>기한 지남</span><span><i style="color:var(--text-faint)">◆</i>완료</span><span>'+(all?"점에 마우스를 올리면 이름 · 누르면 수정 · 위에서 현장을 고르면 이름까지 표시":"점을 누르면 수정")+"</span>";if(l.innerHTML!==h)l.innerHTML=h}
// ---------- 현장 상세 Task 탭: Task 메뉴와 같은 표 (12/16 건호: 통일) — 그 현장 Task 만 · 현장 열만 뺌 ----------
try{
 const _rd=renderDetail;renderDetail=function(){const r=_rd.apply(this,arguments);try{if(typeof detailTab!=="undefined"&&detailTab==="task")taskTab()}catch(e){console.error("[dsn16 task]",e)}return r};
 function taskTab(){const c=document.getElementById("dContent"),old=c&&c.querySelector(":scope>table");if(!old||old.classList.contains("tt14-t"))return;const p=proj(detailId);if(!p)return;
  const l=tasks.filter(k=>k.projectId===p.id).sort((a,b)=>(a.status==="완료")-(b.status==="완료")||priorityRank(a.priority)-priorityRank(b.priority)||String(a.due||"9999").localeCompare(String(b.due||"9999")));
  const H='<span class="hint">-</span>',th=(x,w)=>`<th style="width:${w}px">${x}</th>`;
  const rows=l.map(k=>{const d=k.due&&k.status!=="완료"?daysUntil(k.due):null;let g=null;try{g=lastLog("task",k.id)}catch(e){}
   const dl=d===null?"":`<span class="tt14-dl ${d<0?"od":d<=3?"sn":"nm"}">${d===0?"D-Day":d<0?d:"D-"+d}</span>`,pc=k.priority==="high"?"var(--danger)":k.priority==="medium"?"var(--warning)":"var(--border-strong)";
   return `<tr class="${k.status==="완료"?"dn":""}" onclick="showTaskDetail('${k.id}')"><td class="c">${k.awarenessDate?k.awarenessDate.slice(2):"-"}</td><td><div class="tt14-ti">${esc(k.title)}</div></td><td class="c">${k.stage&&typeof stageName==="function"?esc(stageName(k.stage)):H}</td><td class="c">${k.due?k.due.slice(2):H}</td><td class="c"><span class="tt14-pr" style="--c:${pc}"><i></i>${priorityKr(k.priority)||"-"}</span></td><td class="c">${esc(k.owner||"")||H}</td><td class="c" onclick="event.stopPropagation()"><select onchange="changeTaskStatus('${k.id}',this.value)">${["진행중","대기","예정","완료"].map(s=>`<option ${k.status===s?"selected":""}>${s}</option>`).join("")}</select></td><td class="c">${dl}</td><td>${g?`<div class="tt14-cl" title="${esc(g.text)}"><span class="d">${esc((g.date||"").slice(5))}</span>${esc(g.text)}</div>`:H}</td><td>${k.notes?`<div class="tt14-cl" title="${esc(k.notes)}">${esc(k.notes)}</div>`:H}</td></tr>`}).join("");
  old.outerHTML=`<div class="tt14"><div class="tt14-wrap"><table class="tt14-t m59-t"><thead><tr>${th("인지일",92)}${th("업무명",280)}${th("단계",92)}${th("마감일",92)}${th("우선",66)}${th("담당",90)}${th("상태",104)}${th("잔여일",74)}${th("최근 진행",250)}${th("메모",220)}</tr></thead><tbody>${rows}</tbody></table></div><div class="tt14-foot"><span>행을 누르면 Task 상세 · 상태는 표에서 바로 변경 · 잔여일 = 마감일까지 남은 날(완료 제외)</span><span>표시 ${l.length}건 · 진행 ${l.filter(k=>k.status!=="완료").length}건</span></div></div>`}
}catch(e){console.error("[dsn16 task]",e)}
// ---------- 기성 청구 › 청구·수금 내역 (전체 현장): 현장별로 묶어 접기 (12/16) — 줄 자체(입력 칸 · 버튼)는 그대로 두고 현장 머리줄만 끼움. 지연 · 미수가 있는 현장만 처음에 펼침 ----------
try{
 const OPEN={};window.bl16T=function(n){OPEN[n]=!OPEN[n];renderBl38()};window.bl16All=function(v){Object.keys(OPEN).forEach(k=>OPEN[k]=v);window.__bl16all=v;renderBl38()};
 const _rb=renderBl38;renderBl38=function(){const r=_rb.apply(this,arguments);try{grp()}catch(e){console.error("[dsn16 bill]",e)}return r};
 function grp(){const box=document.getElementById("bl38list"),tb=box&&box.querySelector("table.pf-t>tbody");if(!tb||(typeof bl38P!=="undefined"&&bl38P))return;const R=[...tb.rows];if(R.length<6)return;
  const G=new Map();R.forEach(tr=>{const n=(tr.cells[0].querySelector("b")||tr.cells[0]).textContent.trim();if(!G.has(n))G.set(n,[]);G.get(n).push(tr)});if(G.size<2)return;
  const num=c=>{const v=Number(String(c?c.textContent:"").replace(/[^\d.-]/g,""));return isFinite(v)?v:0},eok=v=>v?(v/1e8).toFixed(2)+"억":"-";const frag=document.createDocumentFragment();
  G.forEach((rows,n)=>{const late=rows.filter(tr=>tr.querySelector(".badge.st-late")).length,un=rows.filter(tr=>{const b=tr.querySelector("td:last-child .badge");return b&&/미수/.test(b.textContent)}).length,plan=rows.filter(tr=>tr.classList.contains("bl38pl")).length;
   if(!(n in OPEN))OPEN[n]=window.__bl16all!=null?window.__bl16all:!!(late||un);const op=OPEN[n],bill=rows.reduce((s,tr)=>s+num(tr.cells[4]),0),ar=rows.reduce((s,tr)=>s+num(tr.cells[6]),0);
   const h=document.createElement("tr");h.className="g16"+(op?" op":"");h.onclick=()=>bl16T(n);
   h.innerHTML=`<td colspan="11"><span class="g16-a">${op?"▾":"▸"}</span><b>${esc(n)}</b><span class="g16-s">회차 ${rows.length}건 · 청구(예정 포함) <b>${eok(bill)}</b>${ar?` · 미수 <b>${eok(ar)}</b>`:""}</span>${late?`<span class="badge st-late">지연 ${late}</span>`:""}${un?`<span class="badge st-wait">미수 ${un}</span>`:""}${plan?`<span class="g16-p">청구 예정 ${plan}</span>`:""}</td>`;
   frag.appendChild(h);rows.forEach(tr=>{tr.classList.add("g16r");tr.style.display=op?"":"none";frag.appendChild(tr)})});
  tb.appendChild(frag);const bar=box.querySelector(".pf-bar");if(bar&&!bar.querySelector(".g16-all")){const any=[...G.keys()].some(n=>OPEN[n]);bar.insertAdjacentHTML("afterbegin",`<button class="chip g16-all" onclick="bl16All(${any?"false":"true"})">${any?"모두 접기":"모두 펼치기"}</button>`)}}
}catch(e){console.error("[dsn16 bill]",e)}
// ---------- 변경 이력: 내부 이름 대신 화면 용어 · 금액은 천 단위 구분 · 기술 항목(내부 저장 구조)은 접어 둠 ----------
try{
 Object.assign(HK59,{contract:"계약금액",motherRate:"마더 마진(%)",pAuto:"자동 지정",lines:"항목",mode:"입력 방식",price:"단가",qty:"수량",spec:"규격",wp:"모듈 출력(Wp)",unit:"단위",amt:"금액",cap:"용량",rev:"문서 차수",taskView:"Task 보기 방식",theme:"테마",xl66:"Deal Sheet",terms:"수익 구조·조건",ho:"인수인계 자료",settings:"공통 설정",prob:"수주 가능성",kind:"수주 구분",next:"다음 할 일",nextDate:"다음 마감",ap117:"승인",reqBy:"요청자",reqAt:"요청 시각",rev117:"승인 차수",bs118:"실행예산 시뮬레이션 요약",ds:"Deal Sheet 반영",link:"연결",base:"기준안",ins:"보험료",margin:"이윤",ratio:"비율",order:"순서",done:"완료",priority:"우선순위",start:"시작일",end:"종료일",vat:"부가세",rate:"요율",count:"수량",phone:"연락처",email:"메일",addr:"주소",region:"지역",vendor:"업체",vendors:"협력사",sub:"협력업체",subs:"용역사 계약",sims:"실행예산 시뮬레이션",opps:"영업 기회",stageAt:"단계 변경일",closedAt:"종료일",reason:"사유",result:"결과",paidDate:"입금·지급일",reqDate:"청구일",ratio:"비율",cond:"조건"});
 Object.assign(HC59,{sims:"실행예산 시뮬레이션",opps:"영업 기회",settings:"공통 설정"});
 const TECH=/(^|\.)(bsim116(bak)?|u59|uid|hid|_[a-z0-9]+|[a-z]+\d{2,}[a-z]*)$/i,JS=v=>typeof v==="string"&&/^\s*[\[{]/.test(v);
 const VN={amt:"금액 입력",qp:"수량 × 단가",board:"보드",table:"표",list:"목록",card:"카드",light:"밝게",dark:"어둡게"};const NV=v=>{if(typeof v==="string"&&VN[v])return VN[v];if(v===""||v==null)return'<span class="hint">(빈칸)</span>';const s=String(v);if(/^-?\d{5,}(\.\d+)?$/.test(s))return esc(Number(s).toLocaleString("ko-KR"));if(s==="true")return"예";if(s==="false")return"아니오";return esc(s)};
 const _hc=hist59Ch;hist59Ch=function(r){if(r._g||r.op!=="put")return _hc.apply(this,arguments);let ch=[];try{ch=JSON.parse(r.ch||"[]")}catch(e){}if(!ch.length)return"";
  const isT=x=>x.k.includes("bsim116")||(TECH.test(x.k)&&!(x.k.split(".").pop() in HK59))||JS(x.f)||JS(x.t),N=ch.filter(x=>!isT(x)),T=ch.filter(isT),op=H59.open[r.hid],L=op?N.concat(T):N.slice(0,3),rest=N.length-Math.min(3,N.length);
  return L.map(x=>`<div class="h59-c"><b>${esc(hk59(x.k))}</b> ${NV(x.f)} <span class="hint">→</span> ${NV(x.t)}</div>`).join("")+((rest>0||T.length)?`<a href="javascript:void 0" class="hint h59-tech" onclick="H59.open[${r.hid}]=!H59.open[${r.hid}];renderHist59()">${op?"접기":"나머지 "+(rest+T.length)+"개 더 보기"}</a>`:"")};
}catch(e){console.error("[dsn16 hist]",e)}
try{const _o=window.openProjectModal;if(typeof _o==="function")window.openProjectModal=function(){const r=_o.apply(this,arguments);try{const h=document.getElementById("projectModalTitle");if(h&&!h.querySelector(".x16")&&getComputedStyle(document.getElementById("projectModalBackdrop")).display!=="none")h.insertAdjacentHTML("beforeend",'<button type="button" class="x16" title="닫기" onclick="closeModal(\'projectModalBackdrop\')">×</button>')}catch(e){}return r}}catch(e){}
try{name16();["renderAll","renderHome"].forEach(k=>{const f=window[k];if(typeof f==="function")window[k]=function(){name16();return f.apply(this,arguments)}})}catch(e){}
})();
