// 화면 디자인 공통 (2026-11-18) — 시안 1안 '레이어드 엘리베이션' + 정리안 규칙
// index.html 안의 v59·v59g·v59h·v59i 블록을 파일로 분리 (사업지원 기능과 분리해서 main 에 디자인만 반영하기 위함)
// 기능 코드는 건드리지 않음: 색 변수·카드 그림자·경계·띠 제거·입력칸·표 규칙·? 툴팁만. 없는 화면의 클래스 규칙은 아무 영향 없음
(function(){
// ===================== v59 (2026-11-18): 입력칸 일괄 통일 — 표 안 입력칸도 상단 폼(현장명 등)과 같은 모양 · 표 칸 비율 정리 =====================
// 표 안 input/select/textarea 가 브라우저 기본 모양(회색·각진 테두리)으로 나오던 문제 → 공통 규칙. :where() 라 기존 개별 스타일이 있으면 그쪽이 우선
(()=>{const st=document.createElement("style");st.textContent=`
:where(input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]):not([type=color]),select,textarea){padding:7px 10px;border:1px solid var(--border-strong);border-radius:6px;background:var(--bg-input);color:var(--text);font-family:inherit;font-size:13px;line-height:1.35}
:where(textarea){resize:vertical}
:where(input,select,textarea):hover{border-color:var(--border-hover)}
:where(input,select,textarea):disabled{opacity:.6;cursor:not-allowed}
/* 표 안 입력칸: 같은 모양, 행 높이에 맞춰 살짝 촘촘하게 · 칸 가운데 정렬 */
.b57-kv input,.b57-kv textarea,.b57-t input,.b57-t textarea,.b57-t select,.ho-t input,.ho-t select{width:100%;min-width:0;box-sizing:border-box;padding:6px 9px;font-size:12.5px;border-radius:6px}
.b57-t td,.b57-kv td,.b57-kv th{vertical-align:middle}
.bz57.bz57-ed .b57-t td,#nb57 .b57-t td{padding:3px 4px}.bz57.bz57-ed .b57-kv td,#nb57 .b57-kv td{padding:3px 6px}
.b57-t textarea,.b57-kv textarea,.ho-t textarea{display:block;min-height:32px;height:auto;field-sizing:content;max-height:220px}
.ho-t{border-collapse:collapse}.ho-t td{padding:6px 8px}.ho-t th:nth-child(2){width:130px!important}.ho-t select{min-width:0}
#hoPanel input{padding:5px 8px;font-size:12.5px}
`;document.head.appendChild(st)})();

// ===================== v59g (2026-11-18): 화면 스타일 = 시안 1안 '레이어드 엘리베이션' (docs/ui-sian.html) =====================
// 테두리 대신 여러 겹의 얇은 그림자(1px 링 + 짧은 그림자 + 넓은 그림자)로 카드를 띄움 · 누를 수 있는 카드는 마우스를 올리면 떠오름
// 색 변수만 바꾸고 기존 화면 구조는 그대로 → 실적관리(ERP) 프레임도 erpSkin 이 같은 변수를 받아 감
(()=>{const st=document.createElement("style");st.id="skin59";st.textContent=`
:root{--bg:#f3f5f8;--bg-elev:#ffffff;--bg-elev2:#f4f6f9;--bg-input:#f6f7f9;--border:#e6e9ef;--border-strong:#dde1e8;--border-hover:#b9c0cc;
 --text:#0f172a;--text-dim:#475569;--text-faint:#64748b;--accent:#2f6fed;--accent-dim:#eaf1fe;--danger:#dc2626;--danger-dim:#fde8e8;--success:#16a34a;--warning:#b7791f;
 --shadow:0 0 0 1px rgba(16,24,40,.06),0 1px 2px rgba(16,24,40,.05),0 6px 16px -4px rgba(16,24,40,.08);
 --shadow-h:0 0 0 1px rgba(16,24,40,.07),0 4px 8px rgba(16,24,40,.06),0 18px 32px -8px rgba(16,24,40,.18);
 --card-bd:transparent;--row-h:#f7f9fc;--fill:linear-gradient(90deg,#2f6fed,#6c9bff);--trk:#eef1f5;
 --sb-bg:#ffffff;--sb-bg2:#f4f6f9;--sb-line:#e6e9ef}
:root[data-theme="dark"]{--bg:#0b0d12;--bg-elev:#151922;--bg-elev2:#191e29;--bg-input:#0f1218;--border:#1e2331;--border-strong:#262c3b;--border-hover:#3a4255;
 --text:#e8ebf2;--text-dim:#aab2c3;--text-faint:#7f889a;--accent:#6b9bff;--accent-dim:rgba(107,155,255,.13);--danger:#f87171;--danger-dim:rgba(248,113,113,.13);--success:#4ade80;--warning:#fbbf24;
 --shadow:inset 0 1px 0 rgba(255,255,255,.05),0 1px 2px rgba(0,0,0,.45),0 8px 24px -6px rgba(0,0,0,.6);
 --shadow-h:inset 0 1px 0 rgba(255,255,255,.08),0 2px 4px rgba(0,0,0,.45),0 20px 40px -10px rgba(0,0,0,.75);
 --card-bd:rgba(255,255,255,.06);--row-h:#191e29;--fill:linear-gradient(90deg,#4f86ff,#8db1ff);--trk:#1f2431;
 --sb-bg:#10131a;--sb-bg2:#191e29;--sb-line:#1c2130}
/* 카드: 테두리 → 그림자 링 */
.panel,.hl-box,.tgrp,.pc2,.fm-card,.fm-ed,.td-box,.h18-c,.pf-box,.rx-c,.stat,.pcard,.kcard,.lg-it,.sk24,.m59-k,.st59,.h57-ban,.s59-l,.m59-lane,.hl-kpi .k,.modal,.f59{background:var(--bg-elev);border-color:var(--card-bd)!important;box-shadow:var(--shadow);border-radius:12px}
.panel{border-left-width:0;border-style:solid;border-width:1px}
.panel.bz57{border-left:3px solid #7c3aed!important}.st59{border-left:4px solid var(--c)!important}.h57-ban{border-left:4px solid var(--c)!important}.m59-lane{border-top:3px solid var(--c)!important}
.pc2,.stat,.pcard,.kcard,.m59-k.go,.sk24[onclick],.h57-k,.rx-c[onclick],.hl-kpi .k[onclick],.stage-tile{transition:transform .22s ease,box-shadow .22s ease}
.pc2:hover,.stat:hover,.pcard:hover,.kcard:hover,.m59-k.go:hover,.sk24[onclick]:hover,.h57-k:hover,.rx-c[onclick]:hover,.hl-kpi .k[onclick]:hover{box-shadow:var(--shadow-h);transform:translateY(-2px)}
.modal{box-shadow:var(--shadow-h)}
/* 카드 안 칸 (요약 8칸·흐름 칸) */
.f59{gap:0;background:var(--bg-elev)}.f59>div{background:transparent;border-right:1px solid var(--border);border-bottom:1px solid var(--border)}
.m59-st button{background:var(--bg-elev2)}
/* 상단 바 · 사이드바 */
.topbar{background:color-mix(in srgb,var(--bg) 82%,transparent);backdrop-filter:saturate(160%) blur(8px);-webkit-backdrop-filter:saturate(160%) blur(8px);border-bottom:1px solid var(--border)}
.sidebar{background:var(--sb-bg);border-right:1px solid var(--sb-line)}
.sb-item{border-radius:9px}.sb-item.active{background:var(--accent-dim)!important;color:var(--accent)!important;font-weight:700}
.sb-item.active .ic{color:var(--accent)}
/* 버튼 */
.btn{border-radius:8px;box-shadow:0 1px 2px rgba(16,24,40,.08)}.btn-secondary{background:var(--bg-elev);border-color:var(--border-strong);box-shadow:0 1px 2px rgba(16,24,40,.05)}
.btn:hover{filter:brightness(1.04)}.btn-secondary:hover{background:var(--bg-elev2)}
/* 입력칸 */
:where(input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]):not([type=color]),select,textarea){border-radius:8px}
/* 진행 막대 */
.m59-bar,.ho-bar,.stg .pbar{background:var(--trk);border-radius:99px}.m59-bar i,.ho-bar i,.stg .pbar i{background:var(--fill)!important;border-radius:99px}
/* 표 */
.m59-t th,.h59-t th,.b57-kv th{background:transparent;color:var(--text-faint)}.m59-t tbody tr:hover td,.h59-t tbody tr:hover td{background:var(--row-h)}
.m59-t td,.h59-t td{border-color:var(--border)}
`;document.head.appendChild(st)})();
// 실적관리(주간보고·경영보고) 프레임에도 같은 카드 그림자
{const _sk59=erpSkin;erpSkin=function(){const r=_sk59.apply(this,arguments);try{const doc=$("erpFrame").contentDocument;if(!doc||!doc.head)return r;let s=doc.getElementById("skin59");if(!s){s=doc.createElement("style");s.id="skin59";doc.head.appendChild(s)}
 s.textContent=`.card,.panel,.box{border-color:transparent!important;border-radius:12px!important;box-shadow:0 0 0 1px rgba(16,24,40,.06),0 1px 2px rgba(16,24,40,.05),0 6px 16px -4px rgba(16,24,40,.08)}
:root[data-theme=dark] .card,:root[data-theme=dark] .panel,:root[data-theme=dark] .box{border-color:rgba(255,255,255,.06)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 1px 2px rgba(0,0,0,.45),0 8px 24px -6px rgba(0,0,0,.6)}
@media print{.card,.panel,.box{box-shadow:none!important;border-color:#ccc!important}}`}catch(e){}return r}}

// ===================== v59h (2026-11-18): 카드 경계 명확하게 — 바깥 카드 · 안쪽 상자 · 칸(타일) 3단계 면 =====================
// 다크에서 카드 안 카드가 같은 바탕·흐린 선이라 구분이 안 되던 문제 (건호 피드백) → 단계마다 바탕을 한 칸씩 밝게 + 선을 또렷하게
(()=>{const st=document.createElement("style");st.id="skin59h";st.textContent=`
:root{--border:#e2e6ed;--border-strong:#d5dae3;--bd-card:rgba(16,24,40,.10);--bg-inner:#f7f9fb;--bd-inner:#e2e6ed;--bg-tile:#ffffff;--bd-tile:#dfe4eb;
 --shadow:0 0 0 1px rgba(16,24,40,.09),0 1px 2px rgba(16,24,40,.05),0 6px 16px -4px rgba(16,24,40,.08);
 --shadow-h:0 0 0 1px rgba(16,24,40,.12),0 4px 8px rgba(16,24,40,.06),0 18px 32px -8px rgba(16,24,40,.18)}
:root[data-theme="dark"]{--border:#272d3c;--border-strong:#333a4c;--card-bd:rgba(255,255,255,.10);--bd-card:rgba(255,255,255,.10);--bg-inner:#1b2030;--bd-inner:rgba(255,255,255,.10);--bg-tile:#232a3b;--bd-tile:rgba(255,255,255,.12);
 --shadow:inset 0 1px 0 rgba(255,255,255,.05),0 0 0 1px rgba(255,255,255,.07),0 8px 24px -6px rgba(0,0,0,.6);
 --shadow-h:inset 0 1px 0 rgba(255,255,255,.08),0 0 0 1px rgba(255,255,255,.12),0 20px 40px -10px rgba(0,0,0,.75)}
/* 카드 안의 카드 = 안쪽 상자: 그림자 없이 한 칸 다른 바탕 + 또렷한 선 */
:is(.panel,.hl-box,.tgrp,.pf-box,.rx-c,.fm-ed,.td-box,.h18-c,.s59-l,.modal) :is(.panel,.hl-box,.tgrp,.pf-box,.rx-c,.td-box,.h18-c,.sk24,.stat,.pcard,.lg-it,.s59-l,.m59-lane,.f59,.bz57-m>div,.st59-s li,.g59s li){box-shadow:none!important;background:var(--bg-inner)!important;border:1px solid var(--bd-inner)!important}
.m59-lane{background:var(--bg-inner)!important;border:1px solid var(--bd-inner)!important;border-top:3px solid var(--c)!important;box-shadow:none!important}
/* 안쪽 상자 안의 칸 = 타일: 다시 한 칸 다른 바탕 + 선 */
.m59-st button{background:var(--bg-tile)!important;border:1px solid var(--bd-tile)!important;border-radius:9px}
.m59-st button:hover{outline:2px solid var(--c);outline-offset:-1px}
.f59>div{border-color:var(--bd-inner)!important}
.s59{border-top:1px solid var(--bd-inner)!important}.s59.on>.s59-h{background:var(--bg-tile)}
.st59-s li,.g59s li{background:var(--bg-tile)!important;border:1px solid var(--bd-tile)!important}
.st59-s li.cur,.g59s li.cur{border-color:var(--c,var(--accent))!important}
/* 바깥 카드 (화면 바탕 위) */
.panel,.hl-box,.tgrp,.pc2,.fm-card,.fm-ed,.td-box,.h18-c,.pf-box,.rx-c,.stat,.pcard,.kcard,.lg-it,.sk24,.m59-k,.st59,.h57-ban,.modal{border:1px solid var(--card-bd)}
.panel.bz57{border-left:3px solid #7c3aed!important}.st59,.h57-ban{border-left:4px solid var(--c)!important}
/* 카드 안 구분선 · 표 줄 */
.m59-u,.m59-i{border-top-color:var(--bd-inner)!important}.m59-t td,.h59-t td,.b57-t td,.b57-kv td,.b57-kv th{border-color:var(--bd-inner)!important}
.m59-t th,.h59-t th{border-color:var(--bd-inner)!important;background:var(--bg-inner)!important}
`;document.head.appendChild(st)})();

// ===================== v59i (2026-11-18): 카드 색 띠 전부 제거 — 모든 카드 같은 모양 (건호 피드백: 어떤 카드는 띠가 있고 어떤 카드는 없어 통일 안 됨) =====================
// 팀·상태 구분은 띠 대신 카드 안의 색 글씨·태그로 (사업 흐름 팀 이름 색, 구간 태그 등은 그대로)
const NOSTRIPE59=`
.panel,.bz57,.panel.bz57,.h57-ban,.st59,.pcard.partner,.lg-it.wait,.ps22-info{border-left:1px solid var(--card-bd)!important}
.pp51-t,.rs35d,.sc24-c.all,.sc24-sub,.cl-banner,.t59-sel{border-left:1px solid var(--border)!important}
.m59-lane,.h57-k,.kp36 .k36,.kp36 .k36.bad,.kp36 .k36.good,.kp36 .k36.warn{border-top:1px solid var(--bd-inner,var(--border))!important}
.sk24::before,.stage-tile::before,.sk::before{display:none!important}
.kcard,.kcard.compact{border-left:1px solid var(--card-bd)!important}.pcard.vg46-card{border-top:1px solid var(--card-bd)!important}.pp51-st{border-top:1px solid var(--border)!important}
.sk24{padding-left:12px}`;
(()=>{const st=document.createElement("style");st.id="skin59i";st.textContent=NOSTRIPE59;document.head.appendChild(st)})();
// 실적관리(주간보고·경영보고) 프레임: STEP 카드·안내 상자·숫자 칸 띠도 제거
{const _sk59i=erpSkin;erpSkin=function(){const r=_sk59i.apply(this,arguments);try{const doc=$("erpFrame").contentDocument;if(!doc||!doc.head)return r;let s=doc.getElementById("skin59i");if(!s){s=doc.createElement("style");s.id="skin59i";doc.head.appendChild(s)}
 s.textContent=`.step,.step.ok,.step.warn,.step.err,.ins,.rm34h,.rs35b,.rs35d{border-left:1px solid var(--line)!important}.pc{border-top:1px solid var(--line)!important}.kpi::before,.sk::before{display:none!important}`}catch(e){}return r}}
try{erpSkin()}catch(e){}

})();
// ===================== 정리안 규칙 전 화면 (2026-11-18) =====================
// 홈 사업부 현황에서 확정한 규칙을 모든 표·제목에 적용: 표 제목줄(칠한 바탕·진한 굵은 글씨·가운데) · 줄/열 구분선 · 숫자 오른쪽 정렬(자동 판별)
// · 긴 설명 문구(40자 이상, 글자만 있는 것) → '?' 툴팁 · 다크에서 팀·단계 칩 밝게
(function(){
const css=`
:root{--tbl-line:#d7dde6;--tbl-vline:#e7ebf1;--tbl-head:#e6ecf4;--tbl-head-tx:#0f172a;--tbl-head-line:#c3cbd7}
:root[data-theme="dark"]{--tbl-line:rgba(255,255,255,.12);--tbl-vline:rgba(255,255,255,.06);--tbl-head:#2a3247;--tbl-head-tx:#f1f4fa;--tbl-head-line:rgba(255,255,255,.22)}
.q59{display:inline-grid;place-items:center;flex:0 0 auto;width:17px;height:17px;border-radius:50%;border:1px solid var(--border-strong);font-size:10.5px;font-weight:700;font-style:normal;color:var(--text-faint);cursor:help;vertical-align:middle;margin-left:6px;line-height:1}
.q59:hover{color:var(--accent);border-color:var(--accent)}
/* 표: 제목줄 */
.main table:not(.m59-t) :is(thead th,tr.hd59>th){background:var(--tbl-head)!important;color:var(--tbl-head-tx)!important;font-size:13px!important;font-weight:800!important;text-align:center!important;border-bottom:2px solid var(--tbl-head-line)!important;padding-top:9px;padding-bottom:9px}
/* 표: 줄·열 구분선 · 글자 크기 */
.main table:not(.m59-t):not(.b57-kv) td{border-bottom:1px solid var(--tbl-line)}
.main table:not(.m59-t) td{font-size:13.5px}
.main table:not(.m59-t):not(.b57-kv) :is(thead th,tr.hd59>th)+:is(th){border-left:1px solid color-mix(in srgb,var(--tbl-head-line) 55%,transparent)}
.main table:not(.m59-t):not(.b57-kv) td+td{border-left:1px solid var(--tbl-vline)}
.main table:not(.m59-t) tbody tr:hover>td{background:var(--row-h)}
/* 숫자 칸 (자동 판별) = 오른쪽 · 자릿수 맞춤 */
td.num59{text-align:right!important;font-variant-numeric:tabular-nums;white-space:nowrap}
/* 칸·표 이름표 (세로 제목: 사업 개요 등) */
.main .b57-kv th{color:var(--tbl-head-tx);font-weight:700;background:var(--tbl-head)!important}
/* 다크: 팀·단계 칩 밝게 */
:root[data-theme="dark"] :is(.ph57,.t57-t,.m59-tm,.ho59){color:color-mix(in srgb,var(--c,var(--accent)) 55%,#fff)}
/* 인쇄·미리보기 종이(흰 바탕)는 제외 */
:is(.pp50,.bp57,.bg23-paper,#printSheet) table :is(th,td){background:initial;color:inherit}
`;
const st=document.createElement("style");st.id="ui-rules";st.textContent=css;document.head.appendChild(st);
// 실적관리(주간보고·경영보고) 프레임: 제목줄 진하게 · 칠한 바탕 · 다크 격자선
{const _sk=erpSkin;erpSkin=function(){const r=_sk.apply(this,arguments);try{const doc=$("erpFrame").contentDocument;if(!doc||!doc.head)return r;let s=doc.getElementById("ui-rules");if(!s){s=doc.createElement("style");s.id="ui-rules";doc.head.appendChild(s)}
 s.textContent=`:root{--th:#e6ecf4}:root[data-theme=dark]{--th:#2a3247;--grid:rgba(255,255,255,.13);--grid2:rgba(255,255,255,.24)}
table.t th{color:var(--text)!important;font-weight:800!important;font-size:12.5px!important}
table.t td{font-size:13px}
@media print{:root,:root[data-theme]{--th:#eef1f5}}`}catch(e){}return r}}
try{erpSkin()}catch(e){}
// 화면이 바뀔 때마다: 제목줄 표시 · 숫자 칸 판별 · 긴 설명 → ?
const NUM=/^[-+−]?\(?[\d,]+(\.\d+)?\)?\s*(억|억원|원|만|만원|%|%p|건|곳|개|명|일|kW|kWp|MW|회|차)?$/;
function pass(root){
 root.querySelectorAll("table:not([data-u59])").forEach(t=>{t.dataset.u59=1;if(!t.tHead){const tr=t.rows[0];if(tr&&tr.cells.length>1&&[...tr.cells].every(c=>c.tagName==="TH"))tr.classList.add("hd59")}});
 root.querySelectorAll("td:not([data-u59])").forEach(td=>{td.dataset.u59=1;if(td.querySelector(":scope>.hl-bar")){td.classList.add("bar60");[...td.childNodes].forEach(n=>{if(n.nodeType===3&&n.textContent.trim()){const sp=document.createElement("span");sp.className="pc60";sp.textContent=n.textContent.trim();n.replaceWith(sp)}});return}if(td.children.length>1)return;const x=td.textContent.trim();if(x&&x!=="-"&&NUM.test(x))td.classList.add("num59")});
 root.querySelectorAll(".panel .hint:not([data-u59]),.pf-box h4 .hint:not([data-u59]),.hl-box .hint:not([data-u59]),.bz57-h .hint:not([data-u59]),.m59-h .hint:not([data-u59])").forEach(h=>{h.dataset.u59=1;
  if(h.children.length||h.closest("td,li,label,button,.modal-actions,.s59-b,.form-row"))return;const x=h.textContent.trim();if(x.length<40)return;
  if(h.tagName!=="SPAN")return;const head=h.parentElement,rest=head?head.textContent.trim().length-x.length:0;if(!head||rest<2||rest>60)return;if(!/^H[1-6]$/.test(head.tagName)&&!head.querySelector(":scope > b,:scope > strong,:scope > h2,:scope > h3,:scope > h4")&&![...head.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;// 제목 줄 옆 설명만 (본문 문단은 그대로)
  const q=document.createElement("span");q.className="q59";q.textContent="?";q.title=x;h.replaceWith(q)})}
const run=()=>{try{pass(document.querySelector(".main")||document.body)}catch(e){console.error("[ui]",e)}};// 그리기 직전 (마이크로태스크) — 늦게 적용하면 표가 한 번 움직여 보임
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});run();
})();
// ===================== 실무 화면도 사업부 현황과 같은 모양 (2026-11-18 v60b) =====================
// 숫자 칸 4종(.hl-kpi .k · .stat · .sk24 · .kpi) = 색 아이콘 블록 + 옅은 색조 + 28px 숫자 · 카드 제목 15.5px + 개수는 오른쪽 둥근 칩
// 막대 6종 = 같은 7px 둥근 막대 + 0%도 보이는 바탕 · 일자 칸 줄바꿈 금지
(function(){
const css=`
:root{--trk:#e3e8ef;--trk-bd:rgba(16,24,40,.06)}
:root[data-theme="dark"]{--trk:rgba(255,255,255,.10);--trk-bd:rgba(255,255,255,.08)}
/* 숫자 칸 */
:is(.hl-kpi .k,.pf-kpi .k,.stat,.sk24,.main .kpi){background:color-mix(in srgb,var(--tc,var(--accent)) 5%,var(--bg-elev))!important;padding:14px 16px!important;border-radius:12px!important;display:flex;flex-direction:column;gap:2px;min-width:0}
:is(.hl-kpi .k>.l,.pf-kpi .k>.l,.stat>.label,.sk24>.l,.main .kpi>.k){display:flex;align-items:center;font-size:12.5px!important;font-weight:600!important;color:var(--text-dim)!important;letter-spacing:0;text-transform:none}
:is(.hl-kpi .k>.v,.pf-kpi .k>.v,.stat>.value,.sk24>.v,.main .kpi>.v){font-size:28px!important;font-weight:800!important;letter-spacing:-.03em;font-variant-numeric:tabular-nums;margin-top:8px;line-height:1.15}
:is(.hl-kpi .k>.s,.pf-kpi .k>.s,.sk24>.s,.main .kpi>.s){font-size:12px!important;color:var(--text-dim)!important;line-height:1.45}
.ic59{flex:0 0 26px;width:26px;height:26px;border-radius:8px;display:inline-grid;place-items:center;background:var(--tc,var(--accent));color:#fff;font-style:normal;font-size:13px;font-weight:800;box-shadow:0 4px 10px -3px color-mix(in srgb,var(--tc,var(--accent)) 70%,transparent);margin-right:9px}
/* 카드 제목 · 개수 칩 */
.td-box>.h{display:flex;align-items:center;gap:8px;font-size:15px!important;font-weight:800!important;color:var(--text);margin-bottom:8px}
.td-box>.h>b{margin-left:auto;min-width:28px;height:24px;padding:0 9px;border-radius:99px;background:var(--bg-elev2);border:1px solid var(--border);display:inline-grid;place-items:center;font-size:13px!important;font-weight:800;font-variant-numeric:tabular-nums}
:is(.pf-box>h4,.pg-ch>b,.rx-h>b){font-size:15.5px!important;font-weight:800!important;color:var(--text)}
/* 막대 */
:is(.hl-bar,.pbar,.kb36,.bl38b,.ho-bar,.m59-bar){height:7px!important;border-radius:99px!important;background:var(--trk)!important;box-shadow:inset 0 0 0 1px var(--trk-bd);overflow:hidden}
:is(.hl-bar,.pbar,.kb36,.bl38b,.ho-bar,.m59-bar)>i{border-radius:99px!important;height:100%}
:is(.hl-bar,.kb36,.bl38b,.ho-bar,.m59-bar)>i:not([style*="background"]){background:var(--fill)!important}
/* 일자 칸 */
td.dt59{white-space:nowrap;text-align:center;font-variant-numeric:tabular-nums}td.sh59{white-space:nowrap}
.hl-box>.sec-h{font-size:15.5px!important;font-weight:800!important;color:var(--text);display:flex;align-items:center;gap:6px;flex-wrap:wrap}
`;
const st=document.createElement("style");st.id="ui-rules-b";st.textContent=css;document.head.appendChild(st);
const IC=[[/미수|연체|지연|마감 지남|긴급|재계획|초과/,"!","#dc2626"],[/수주/,"★","#d97706"],[/매출/,"↗","#4f46e5"],[/수금|입금/,"₩","#16a34a"],[/잔고|잔액/,"◫","#0e9fb8"],[/기성|청구|계산서/,"₩","#0e9fb8"],[/현장|건수/,"▣","#2f6fed"],[/계약/,"◫","#0e9fb8"],[/마진|원가율|이익|률|%/,"%","#7c3aed"],[/Task|할 일|업무/,"☑","#2f6fed"],[/일정|마일스톤|예정/,"▦","#0891b2"],[/발전소|O&M|점검|보증|AS/,"⚙","#0f8a7e"],[/업체|협력|파트너/,"☷","#64748b"],[/공정|CPI|SPI/,"◔","#4f46e5"]];
const DATE=/^(\d{4}-)?\d{2}-\d{2}$|^\d{1,2}\/\d{1,2}$/;
function deco(root){
 root.querySelectorAll(".hl-kpi .k:not([data-i60]),.pf-kpi .k:not([data-i60]),.stat:not([data-i60]),.sk24:not([data-i60]),.main .kpi:not([data-i60])").forEach(k=>{k.dataset.i60=1;const lb=k.querySelector(":scope>.l,:scope>.label,:scope>.k");if(!lb||lb.querySelector(".ic59"))return;const t=lb.textContent;const m=IC.find(x=>x[0].test(t))||[0,"•","#2f6fed"];k.style.setProperty("--tc",m[2]);lb.insertAdjacentHTML("afterbegin",`<i class="ic59" aria-hidden="true">${m[1]}</i>`)});
 root.querySelectorAll("td:not([data-d60])").forEach(td=>{td.dataset.d60=1;if(td.children.length)return;const x=td.textContent.trim();if(DATE.test(x))td.classList.add("dt59");else if(x.length&&x.length<=5&&!/s/.test(x))td.classList.add("sh59")})}
// 화면이 그려질 때 바로 (그린 뒤 늦게 바꾸면 테마 전환 때 표가 한 번 움직여 보임)
new MutationObserver(()=>{try{deco(document.querySelector(".main")||document.body)}catch(e){}}).observe(document.body,{childList:true,subtree:true});
try{deco(document.querySelector(".main")||document.body)}catch(e){}
})();
// ===================== 실적관리 프레임(주간보고·경영보고)도 같은 숫자 칸·막대 (v60c) =====================
(function(){
const IC=[[/미수|연체|지연|초과/,"!","#dc2626"],[/수주/,"★","#d97706"],[/매출/,"↗","#4f46e5"],[/수금|입금/,"₩","#16a34a"],[/잔고|잔액/,"◫","#0e9fb8"],[/기성|청구|계산서/,"₩","#0e9fb8"],[/현장|건수/,"▣","#2f6fed"],[/계약/,"◫","#0e9fb8"],[/마진|원가율|이익|률|%/,"%","#7c3aed"],[/공정|RAG/,"◔","#4f46e5"]];
const css=`.kpi{background:color-mix(in srgb,var(--tc,var(--brand)) 5%,var(--card))!important;padding:14px 16px!important;border-radius:12px!important}
.kpi::before{display:none!important}
.kpi>.k,.kpi>.l{display:flex;align-items:center;font-size:12.5px!important;font-weight:600!important;color:var(--sub)!important}
.kpi>.v{font-size:28px!important;font-weight:800!important;letter-spacing:-.03em;font-variant-numeric:tabular-nums;margin-top:8px}
.kpi>.s{font-size:12px!important}
.ic59{flex:0 0 26px;width:26px;height:26px;border-radius:8px;display:inline-grid;place-items:center;background:var(--tc,var(--brand));color:#fff;font-style:normal;font-size:13px;font-weight:800;box-shadow:0 4px 10px -3px color-mix(in srgb,var(--tc,var(--brand)) 70%,transparent);margin-right:9px}
.kpi{background:var(--card)!important}.ic59{background:color-mix(in srgb,currentColor 13%,transparent)!important;color:inherit!important;box-shadow:none!important}
@media print{.ic59{display:none}.kpi{background:#fff!important}}`;
function deco(doc){doc.querySelectorAll(".kpi:not([data-i60])").forEach(k=>{k.dataset.i60=1;const lb=k.querySelector(":scope>.k,:scope>.l");if(!lb||lb.querySelector(".ic59"))return;const m=IC.find(x=>x[0].test(lb.textContent))||[0,"•","#2f6fed"];k.style.setProperty("--tc",m[2]);lb.insertAdjacentHTML("afterbegin",`<i class="ic59" aria-hidden="true">${m[1]}</i>`)})}
const _sk=erpSkin;erpSkin=function(){const r=_sk.apply(this,arguments);try{const doc=$("erpFrame").contentDocument;if(!doc||!doc.head)return r;let s=doc.getElementById("ui-kpi");if(!s){s=doc.createElement("style");s.id="ui-kpi";doc.head.appendChild(s);new MutationObserver(()=>{try{deco(doc)}catch(e){}}).observe(doc.body,{childList:true,subtree:true})}s.textContent=css;deco(doc)}catch(e){}return r};
try{erpSkin()}catch(e){}
})();
// ===================== 현장·협력사 카드 · 막대 칸 · 다크 막대 (v60d) =====================
(function(){const st=document.createElement("style");st.id="ui-cards";st.textContent=`
/* 막대 칸: 막대는 왼쪽부터 같은 길이 · % 는 오른쪽 고정 폭 */
td.bar60{text-align:left!important;white-space:nowrap}
td.bar60>.hl-bar{display:inline-block!important;vertical-align:middle;width:calc(100% - 50px)!important;min-width:40px}
.pc60{display:inline-block;width:44px;text-align:right;vertical-align:middle;font-weight:700;font-variant-numeric:tabular-nums}
/* 다크 막대 더 또렷하게 */
:root[data-theme="dark"]{--trk:rgba(255,255,255,.17);--trk-bd:rgba(255,255,255,.14);--fill:linear-gradient(90deg,#5b8dff,#a9c4ff)}
:root[data-theme="dark"] :is(.hl-bar,.pbar,.kb36,.bl38b,.ho-bar,.m59-bar)>i{box-shadow:0 0 8px rgba(107,155,255,.55)}
/* 현장 카드 */
.pc2{padding:16px!important;gap:10px!important}
.pc2 .hd{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.pc2 .hd>span:not(:empty){border-radius:99px!important;font-size:11.5px!important;font-weight:700!important;padding:2px 9px!important;line-height:1.5}
.pc2 .hd .tg{background:var(--bg-tile)!important;border:1px solid var(--bd-tile)!important;color:var(--text-dim)!important}
.pc2 .nm{font-size:15.5px!important;font-weight:800!important;line-height:1.35;color:var(--text)}
.pc2 .sub{font-size:12.5px!important;color:var(--text-dim)!important;margin-top:2px}
.pc2 .kv3{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px!important;border:0!important;padding:0!important;background:none!important}
.pc2 .kv3>div{background:var(--bg-tile)!important;border:1px solid var(--bd-tile)!important;border-radius:9px;padding:8px 10px!important;min-width:0}
.pc2 .kv3 .l{font-size:11.5px!important;color:var(--text-dim)!important;line-height:1.35;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;word-break:keep-all}
.pc2 .kv3>div::before,.pc2 .kv3>div::after{display:none!important}.pc2 .kv3 .l,.pc2 .kv3 .v{border:0!important;padding:0!important}.pc2 .kv3>div{border-left:1px solid var(--bd-tile)!important;border-right:1px solid var(--bd-tile)!important}
.pc2 .kv3 .v{font-size:15px!important;font-weight:800!important;font-variant-numeric:tabular-nums;margin-top:3px;line-height:1.3;overflow-wrap:anywhere}.pc2 .kv3 .v span{display:block;font-size:11.5px!important}
.pc2 .stg{display:flex!important;align-items:center;gap:8px;font-size:13px}
.pc2 .stg>b{flex:0 0 auto;padding:2px 10px;border-radius:99px;background:var(--accent-dim);color:var(--accent);font-size:12px;font-weight:800;white-space:nowrap}
.pc2 .stg .pbar{flex:1 1 auto;min-width:40px}
.pc2 .stg>span:not(.pbar):not(.hint){font-weight:800;font-variant-numeric:tabular-nums}
.pc2 .ln{font-size:12.5px!important;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc2 .ft{border-top:1px solid var(--bd-inner)!important;padding-top:8px!important;margin-top:2px;display:flex;flex-direction:column;gap:2px}
/* 협력사(발주처·시공·설계·기자재) 카드 */
.vg46-card{padding:16px!important}
.vg46-card .vg46-k{border-radius:99px!important;font-size:11.5px!important;font-weight:800!important;padding:2px 10px!important;background:color-mix(in srgb,currentColor 12%,transparent)!important;border-color:transparent!important}
.vg46-card .title{font-size:15.5px!important;font-weight:800!important;margin-top:6px;color:var(--text)}
.vg46-card .meta{font-size:12.5px!important;color:var(--text-dim)!important}
.vg46-card .st{border-radius:99px!important;font-size:11.5px!important;font-weight:700!important;padding:2px 9px!important;border-color:transparent!important}
:root[data-theme="dark"] .pc2 .hd>span:not(:empty):not(.tg){filter:brightness(1.25) saturate(1.1)}
`;document.head.appendChild(st)})();
// ===================== 화면 배경 선택 (2026-11-18 v60e) — 기본 단색 · 5안(은은한 빛) · 2안(컬러 그라데이션) =====================
// 카드·표·글자는 그대로, 화면 바탕만. 개인 설정(이 브라우저만). 상단 바 [배경] 버튼
(function(){
const st=document.createElement("style");st.id="ui-bg";st.textContent=`
html[data-bg="mix"][data-theme="dark"] body{background:radial-gradient(90% 70% at 50% -15%,rgba(79,134,255,.42),transparent 72%),radial-gradient(65% 80% at 0% 100%,rgba(99,102,241,.34),transparent 72%),radial-gradient(60% 75% at 100% 40%,rgba(45,212,191,.22),transparent 72%),radial-gradient(55% 55% at 8% 18%,rgba(79,134,255,.24),transparent 72%),radial-gradient(60% 60% at 75% 100%,rgba(139,92,246,.18),transparent 72%),#0a0d16!important;background-attachment:fixed!important}
html[data-bg="5"][data-theme="dark"] body{background:radial-gradient(1000px 360px at 50% -100px,rgba(79,134,255,.20),transparent 70%),radial-gradient(520px 420px at 0 0,rgba(79,134,255,.14),transparent 70%),radial-gradient(800px 300px at 100% 0,rgba(45,212,191,.08),transparent 70%),#07080c!important;background-attachment:fixed!important}
html[data-bg="mix"]:not([data-theme="dark"]) body{background:radial-gradient(at 10% 15%,#d2e0fc 0,transparent 45%),radial-gradient(at 92% 8%,#d4f1ec 0,transparent 42%),radial-gradient(at 70% 95%,#e6def9 0,transparent 48%),radial-gradient(at 35% 70%,#e3eefb 0,transparent 40%),#f0f3f8;background-attachment:fixed}
html[data-bg="5"] body{background:radial-gradient(900px 320px at 50% -80px,rgba(47,111,237,.13),transparent 70%),radial-gradient(700px 260px at 100% 0,rgba(34,184,207,.07),transparent 70%),#f5f6fa;background-attachment:fixed}
html[data-bg="5"][data-theme="dark"] body{background:radial-gradient(1000px 360px at 50% -100px,rgba(79,134,255,.20),transparent 70%),radial-gradient(800px 300px at 100% 0,rgba(45,212,191,.08),transparent 70%),#07080c;background-attachment:fixed}
html[data-bg="2"] body{background:radial-gradient(at 10% 15%,#d2e0fc 0,transparent 45%),radial-gradient(at 92% 8%,#d4f1ec 0,transparent 42%),radial-gradient(at 70% 95%,#e6def9 0,transparent 48%),radial-gradient(at 35% 70%,#e3eefb 0,transparent 40%),#f0f3f8;background-attachment:fixed}
html[data-bg="2"][data-theme="dark"] body{background:radial-gradient(at 8% 12%,rgba(37,84,214,.55) 0,transparent 45%),radial-gradient(at 95% 10%,rgba(13,148,136,.40) 0,transparent 42%),radial-gradient(at 70% 100%,rgba(109,40,217,.45) 0,transparent 50%),#060a15;background-attachment:fixed}
html[data-bg] .main{background:transparent!important}
html[data-bg] .sidebar{background:color-mix(in srgb,var(--sb-bg) 55%,transparent)!important;backdrop-filter:blur(16px) saturate(160%);-webkit-backdrop-filter:blur(16px) saturate(160%);border-right-color:color-mix(in srgb,var(--sb-line) 70%,transparent)!important}
html[data-bg] .sidebar :is(.sb-brand,.sb-today,.sb-group,.sb-nav,.sb-grp,.sb-collapse,.sb-item:not(.active)){background-color:transparent!important}
html[data-bg] .sb-item:not(.active):hover{background:color-mix(in srgb,var(--text) 6%,transparent)!important}
html[data-bg] .layout,html[data-bg] .main{background:transparent!important}
html[data-bg] .topbar{background:color-mix(in srgb,var(--bg-elev) 55%,transparent)!important;backdrop-filter:blur(14px) saturate(160%);-webkit-backdrop-filter:blur(14px) saturate(160%)}
html[data-bg] #tab-erp,html[data-bg] .erp-frame{background:transparent!important}
@media print{html[data-bg][data-theme] body,html[data-bg][data-theme] body.ps-on{background:#fff!important}html[data-bg] .sidebar,html[data-bg] .topbar{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}}
.bg60m{position:absolute;right:0;top:calc(100% + 6px);z-index:60;min-width:230px;padding:6px;border-radius:12px;background:var(--bg-elev);box-shadow:var(--shadow-h);display:none}
.bg60m.on{display:block}.bg60m button{all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;font-size:13px}
.bg60m button:hover{background:var(--bg-elev2)}.bg60m button.on{background:var(--accent-dim);color:var(--accent);font-weight:700}
.bg60m i{flex:0 0 34px;height:22px;border-radius:6px;border:1px solid var(--border)}
`;document.head.appendChild(st);
const OPT=[["mix","자동 · 화이트 2안 / 다크 5안","background:linear-gradient(90deg,#c4d6ff 50%,#0b1328 50%)"],["","기본 (단색)","background:var(--bg)"],["5","5안 · 은은한 빛","background:radial-gradient(40px 14px at 50% 0,rgba(47,111,237,.45),transparent),var(--bg)"],["2","2안 · 컬러 그라데이션","background:radial-gradient(at 10% 20%,#9dbcff,transparent 60%),radial-gradient(at 90% 10%,#9fe6da,transparent 60%),radial-gradient(at 70% 100%,#c9b6ff,transparent 60%),#eef2f8"]];
let bg="mix";try{const v=localStorage.getItem("epc-bg61");if(v!==null)bg=v}catch(e){}// 기본값 = 혼합 (키를 바꿔 이전 선택은 초기화)
function apply(){const H=document.documentElement;if(bg)H.setAttribute("data-bg",bg);else H.removeAttribute("data-bg");
 try{const doc=$("erpFrame").contentDocument;if(doc&&doc.head){let s=doc.getElementById("ui-bg");if(!s){s=doc.createElement("style");s.id="ui-bg";doc.head.appendChild(s)}s.textContent=bg?"html,body{background:transparent!important}":""}}catch(e){}
 const m=document.getElementById("bg60m");if(m)m.innerHTML=OPT.map(([k,l,sw])=>`<button class="${bg===k?"on":""}" onclick="bg60Set('${k}')"><i style="${sw}"></i>${l}</button>`).join("")}
window.bg60Set=function(k){bg=k;try{localStorage.setItem("epc-bg61",k)}catch(e){}apply();const m=document.getElementById("bg60m");if(m)m.classList.remove("on")};
const tb=document.querySelector(".tb-right");if(tb&&!document.getElementById("bg60b")){const th=document.getElementById("tbTheme");const w=document.createElement("div");w.style.position="relative";w.innerHTML='<button class="tb-icon" id="bg60b" title="화면 배경 (이 브라우저만)">◐</button><div class="bg60m" id="bg60m"></div>';(th||tb.lastElementChild).before(w);
 w.querySelector("#bg60b").onclick=e=>{e.stopPropagation();document.getElementById("bg60m").classList.toggle("on")};document.addEventListener("click",e=>{const m=document.getElementById("bg60m");if(m&&!w.contains(e.target))m.classList.remove("on")})}
const _sk=erpSkin;erpSkin=function(){const r=_sk.apply(this,arguments);try{apply()}catch(e){}return r};
apply();
})();

// 숫자 칸 아이콘 무채색 (2026-11-20) — 칸마다 다른 장식 색을 빼고 회색 한 가지. 색은 상태(주의·지연)에만
(function(){const st=document.createElement("style");st.id="ic62";st.textContent=`
:is(.hl-kpi .k,.pf-kpi .k,.stat,.sk24,.main .kpi,.m59-k){background:var(--bg-elev)!important}
.ic59{background:color-mix(in srgb,currentColor 13%,transparent)!important;color:inherit!important;box-shadow:none!important}
.m59-k:is(.warn,.bad){background:color-mix(in srgb,var(--tc) 7%,var(--bg-elev))!important}
.m59-k:is(.warn,.bad) .ic59{background:var(--tc)!important;color:#fff!important}
`;(document.head||document.documentElement).appendChild(st)})();
// ===================== v105 (2026-12-02): 숫자 카드 전체 — 울산미포 플랫폼 참고 디자인 =====================
// 평면 카드(아이콘·색 띠 없음) · 큰 숫자 · 넉넉한 여백 · 상태(적자·지연·경고)는 띠 대신 카드 전체 옅은 색 + 숫자 색
(function(){
const K=":is(.hl-kpi .k,.pf-kpi .k,.stat,.sk24,.main .kpi,.m59-k,.rp-kpi .kpi,.mk105)";
const css=`
${K}{background:var(--bg-elev)!important;border:1px solid var(--border)!important;border-radius:12px!important;box-shadow:none!important;padding:16px 18px!important;display:flex;flex-direction:column;gap:2px;min-width:0;transition:border-color .15s,background .15s,transform .15s}
${K}:is([onclick],.go):hover{border-color:color-mix(in srgb,var(--accent) 55%,var(--border))!important;transform:translateY(-1px)}
${K} .ic59{display:none!important}
.sk24::before{display:none!important}.k36.good,.k36.bad,.k36.warn{border-top-width:1px!important}
:is(.hl-kpi .k>.l,.pf-kpi .k>.l,.stat>.label,.sk24>.l,.main .kpi>.l,.main .kpi>.k,.m59-k>span,.rp-kpi .kpi>.l){font-size:13px!important;font-weight:600!important;color:var(--text-dim)!important;letter-spacing:0;text-transform:none}
:is(.hl-kpi .k>.v,.pf-kpi .k>.v,.stat>.value,.sk24>.v,.main .kpi>.v,.m59-k>b,.rp-kpi .kpi>.v){font-size:27px!important;font-weight:800!important;letter-spacing:-.02em;font-variant-numeric:tabular-nums;margin-top:10px!important;line-height:1.15}
:is(.hl-kpi .k>.v,.pf-kpi .k>.v,.main .kpi>.v,.m59-k>b) small{font-size:14px;font-weight:600;color:var(--text-dim);margin-left:2px}
:is(.hl-kpi .k>.s,.pf-kpi .k>.s,.stat>.sub,.sk24>.s,.main .kpi>.s,.m59-k>em,.rp-kpi .kpi>.s){font-size:12px!important;color:var(--text-faint)!important;line-height:1.45;margin-top:6px}
/* 상태 카드 — 띠 대신 카드 전체 강조 */
:is(.sk24.s-bad,.k36.bad,.m59-k.bad,.main .kpi.red,.main .kpi.k-neg){background:color-mix(in srgb,var(--danger) 9%,var(--bg-elev))!important;border-color:color-mix(in srgb,var(--danger) 45%,var(--border))!important}
:is(.sk24.s-bad,.k36.bad,.m59-k.bad,.main .kpi.red,.main .kpi.k-neg)>:is(.v,b){color:var(--danger)!important}
:is(.sk24.s-warn,.k36.warn,.m59-k.warn,.main .kpi.amber){background:color-mix(in srgb,var(--warning) 8%,var(--bg-elev))!important;border-color:color-mix(in srgb,var(--warning) 40%,var(--border))!important}
:is(.sk24.s-warn,.k36.warn,.m59-k.warn,.main .kpi.amber)>:is(.v,b){color:var(--warning)!important}
:is(.sk24.s-good,.k36.good,.main .kpi.green,.main .kpi.k-pos){background:color-mix(in srgb,var(--success) 7%,var(--bg-elev))!important;border-color:color-mix(in srgb,var(--success) 35%,var(--border))!important}
@media(max-width:760px){${K}{padding:12px 14px!important}:is(.hl-kpi .k>.v,.pf-kpi .k>.v,.stat>.value,.sk24>.v,.main .kpi>.v,.m59-k>b,.rp-kpi .kpi>.v){font-size:clamp(18px,5.4vw,24px)!important}}
`;const st=document.createElement("style");st.id="ui-cards-105";st.textContent=css;document.head.appendChild(st)})();

// ===================== v114 (2026-12-09): 디자인 개편 1안 — 공공 포털형 톤 (흰 바탕·짙은 남색 포인트·Pretendard·윤곽선 카드) =====================
// 구조·기능은 그대로, 색·글꼴·카드·버튼·메뉴 톤만 바꿈. 밝게/어둡게 둘 다 · 이 브라우저마다 [▥ 화면] 에서 선택
//  · 디자인: 새 디자인(기본) / 이전 디자인 (localStorage epc-skin114 = "old" 이면 이전)
//  · 메뉴 위치: 왼쪽(기본) / 왼쪽 접힘(아이콘만) / 위쪽 가로 메뉴 (localStorage epc-nav114) — 화면 폭 900px 이하는 지금처럼 ☰ 메뉴
//  · 메뉴 접힘은 원래 공용 설정(settings.sbCollapsed)이라 한 사람이 접으면 모두 접혔음 → 이 브라우저 설정으로 바꿈
(function(){
const H=document.documentElement;
// 글꼴: Pretendard (가변 · 필요한 글자만 내려받는 방식)
if(!document.getElementById("pretendard114")){const l=document.createElement("link");l.id="pretendard114";l.rel="stylesheet";l.href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css";document.head.appendChild(l)}
const FONT=`"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Segoe UI","Malgun Gothic","Apple SD Gothic Neo",sans-serif`;
const S=':root[data-skin="114"]',D=':root[data-skin="114"][data-theme="dark"]';
const CARDS=":is(.panel,.hl-box,.tgrp,.pc2,.fm-card,.fm-ed,.td-box,.h18-c,.pf-box,.rx-c,.pcard,.kcard,.lg-it,.st59,.h57-ban,.s59-l,.f59,.card,.box)";
const css=`
${S}{--bg:#f5f7fa;--bg-elev:#ffffff;--bg-elev2:#f1f4f8;--bg-input:#ffffff;--border:#e2e7ee;--border-strong:#d2d9e3;--border-hover:#a7b4c6;
 --text:#0f1b2d;--text-dim:#46546a;--text-faint:#64738a;--accent:#0050a0;--accent-dim:#e7f0fa;--danger:#cf3a2f;--danger-dim:#fdecea;--success:#0d8a5c;--warning:#b26b00;
 --shadow:0 1px 2px rgba(15,27,45,.04);--shadow-h:0 2px 6px rgba(15,27,45,.06),0 16px 32px -12px rgba(15,27,45,.20);
 --card-bd:#e2e7ee;--bd-card:#e2e7ee;--bg-inner:#f7f9fc;--bd-inner:#e5eaf1;--bg-tile:#ffffff;--bd-tile:#e2e7ee;--row-h:#f4f7fb;
 --fill:linear-gradient(90deg,#0050a0,#3b82c8);--trk:#e5eaf1;--trk-bd:rgba(15,27,45,.05);
 --sb-bg:#ffffff;--sb-bg2:#f1f4f8;--sb-line:#e2e7ee;--sb-text:#0f1b2d;--sb-dim:#46546a;--sb-accent:#0050a0;
 --tbl-line:#dbe2eb;--tbl-vline:#e9edf3;--tbl-head:#eef3f9;--tbl-head-tx:#0f1b2d;--tbl-head-line:#c8d2df;--th:#eef3f9;--grid:#d6dde7;--grid2:#a9b6c7}
${D}{--bg:#0a0f19;--bg-elev:#111a28;--bg-elev2:#162133;--bg-input:#0d1421;--border:#213049;--border-strong:#2b3c59;--border-hover:#41557a;
 --text:#e7edf6;--text-dim:#aab6c9;--text-faint:#8391a8;--accent:#5d9ded;--accent-dim:rgba(93,157,237,.15);--danger:#f2786d;--danger-dim:rgba(242,120,109,.14);--success:#43c99c;--warning:#f0b45a;
 --shadow:none;--shadow-h:0 0 0 1px rgba(255,255,255,.06),0 18px 40px -12px rgba(0,0,0,.7);
 --card-bd:#213049;--bd-card:#213049;--bg-inner:#142034;--bd-inner:#24344f;--bg-tile:#172436;--bd-tile:#26385a;--row-h:#152031;
 --fill:linear-gradient(90deg,#3b80d6,#86b8f2);--trk:rgba(255,255,255,.12);--trk-bd:rgba(255,255,255,.10);
 --sb-bg:#0d1421;--sb-bg2:#162133;--sb-line:#1c2a40;--sb-text:#e7edf6;--sb-dim:#aab6c9;--sb-accent:#5d9ded;
 --tbl-line:rgba(255,255,255,.11);--tbl-vline:rgba(255,255,255,.06);--tbl-head:#1a283f;--tbl-head-tx:#eef3fa;--tbl-head-line:rgba(255,255,255,.20);--th:#1a283f;--grid:rgba(255,255,255,.12);--grid2:rgba(255,255,255,.24)}
${S} body{font-family:${FONT};letter-spacing:-.005em;-webkit-font-smoothing:antialiased}
${S} :is(button,input,select,textarea){font-family:inherit}
/* 배경: 무늬 없이 단색 (배경 고르기 ◐ 는 이전 디자인에서만) */
${S}[data-bg] body,${S} body{background:var(--bg)!important}
${S}[data-bg] :is(.layout,.main){background:transparent!important}
${S}[data-bg] .sidebar{background:var(--sb-bg)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
${S} #bg60b{display:none!important}
/* 위 막대: 흰 바탕 + 아래 선 */
${S} .topbar,${S}[data-bg] .topbar{background:color-mix(in srgb,var(--bg-elev) 92%,transparent)!important;backdrop-filter:blur(10px)!important;-webkit-backdrop-filter:blur(10px)!important;border-bottom:1px solid var(--border)!important;box-shadow:none}
/* 카드: 그림자 대신 얇은 윤곽선 · 둥근 모서리 12px · 누를 수 있는 카드는 선이 남색으로 */
${S} ${CARDS}{box-shadow:none!important;border:1px solid var(--border)!important;border-radius:12px}
${S} ${CARDS}:is([onclick],.go,.click):hover{border-color:color-mix(in srgb,var(--accent) 55%,var(--border))!important;box-shadow:0 6px 18px -10px color-mix(in srgb,var(--accent) 45%,transparent)!important}
${S} .modal{border:1px solid var(--border);border-radius:16px;box-shadow:var(--shadow-h)}
${S} :is(.hl-kpi .k,.pf-kpi .k,.stat,.sk24,.main .kpi,.m59-k,.rp-kpi .kpi,.mk105){border-radius:12px!important}
/* 버튼: 주 버튼 = 남색 · 보조 = 흰 바탕 윤곽선 · 모서리 9px */
${S} .btn{border-radius:9px;box-shadow:none;font-weight:600}
${S} .btn:not(.btn-secondary):not(.btn-ghost):not(.btn-danger){background:var(--accent);border-color:var(--accent);color:#fff}
${S} .btn:not(.btn-secondary):not(.btn-ghost):not(.btn-danger):hover{filter:none;background:color-mix(in srgb,var(--accent) 86%,#000)}
${S}[data-theme="dark"] .btn:not(.btn-secondary):not(.btn-ghost):not(.btn-danger){color:#06101f}
${S} .btn-secondary{background:var(--bg-elev);border:1px solid var(--border-strong);color:var(--text);box-shadow:none}
${S} .btn-secondary:hover{background:var(--bg-elev);border-color:var(--accent);color:var(--accent)}
${S} .tb-icon{border-radius:9px;border-color:var(--border)}
${S} .tb-icon:hover{border-color:var(--accent);color:var(--accent)}
${S} .tb-search{border-radius:10px}
${S} :where(input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]):not([type=color]),select,textarea){border-radius:8px}
${S} :where(input,select,textarea):focus{outline:none;border-color:var(--accent)!important;box-shadow:0 0 0 3px var(--accent-dim)}
/* 표 제목줄: 연한 남색 바탕 */
${S} :is(table) th{letter-spacing:-.01em}
/* 칩·배지: 연한 바탕 + 진한 글자 (공공 포털형 예정·중요·안내 표시) */
${S} :is(.chip){border-radius:999px}
${S} .chip.active{background:var(--accent);border-color:var(--accent);color:#fff}
${S}[data-theme="dark"] .chip.active{color:#06101f}
/* 왼쪽 메뉴 */
${S} .sidebar{border-right:1px solid var(--sb-line)!important}
${S} .sb-item{border-radius:9px;font-weight:500;color:var(--sb-dim)}
${S} .sb-item:hover{background:var(--bg-elev2);color:var(--sb-text)}
${S} .sb-item.active{background:var(--accent-dim)!important;color:var(--accent)!important;font-weight:700}
${S} .sb-item.active .ic{color:var(--accent)}
${S} .sb-grp{font-size:12.5px!important;font-weight:700!important;color:var(--text-faint)!important;letter-spacing:.02em;padding:16px 20px 6px!important}
${S} .sb-group+.sb-group{border-top:0!important}
/* 진행 막대 빛 번짐 제거 (다크) */
${S}[data-theme="dark"] :is(.hl-bar,.pbar,.kb36,.bl38b,.ho-bar,.m59-bar)>i{box-shadow:none!important}
/* ===== 위쪽 가로 메뉴 (화면 폭 901px 이상) ===== */
@media(min-width:901px){
:root[data-nav="top"] .layout{flex-direction:column}
:root[data-nav="top"] .sidebar,:root[data-nav="top"] .sidebar.collapsed{position:sticky;top:0;z-index:70;width:auto!important;flex:0 0 auto!important;height:56px;display:flex;flex-direction:row;align-items:center;gap:2px;overflow:visible;padding:0 20px;border-right:0!important;border-bottom:1px solid var(--sb-line);background:var(--sb-bg)!important}
:root[data-nav="top"] :is(.sb-collapse,.sb-today){display:none!important}
:root[data-nav="top"] .sb-brand{flex:0 0 auto;padding:0 18px 0 0!important;margin-right:6px;border:0!important;display:flex!important;align-items:center;gap:10px;justify-content:flex-start!important}
:root[data-nav="top"] .sb-brand .d{display:none!important}
:root[data-nav="top"] .sb-brand .t{display:block!important;font-size:15px;font-weight:800;white-space:nowrap}
:root[data-nav="top"] .sb-group{position:relative;margin:0!important;padding:0!important;border:0!important}
:root[data-nav="top"] .sb-grp{display:flex!important;align-items:center;gap:4px;height:56px;padding:0 12px!important;font-size:14.5px!important;font-weight:600!important;color:var(--sb-text)!important;opacity:1;letter-spacing:0;white-space:nowrap}
:root[data-nav="top"] .sb-grp .chev{font-size:10px;opacity:.55;transform:none!important}
:root[data-nav="top"] .sb-group:has(.sb-item.active)>.sb-grp{color:var(--accent)!important;box-shadow:inset 0 -2px 0 var(--accent)}
:root[data-nav="top"] .sb-nav{display:none!important;position:absolute;top:calc(100% - 4px);left:0;min-width:210px;flex-direction:column;gap:2px;padding:6px;background:var(--bg-elev);border:1px solid var(--border);border-radius:12px;box-shadow:var(--shadow-h);z-index:80}
:root[data-nav="top"] .sb-group:is(:hover,:focus-within,.dd114) .sb-nav{display:flex!important}
:root[data-nav="top"] .sb-nav .sb-item{width:100%;padding:9px 12px;justify-content:flex-start}
:root[data-nav="top"] .sb-nav .sb-item .lb,:root[data-nav="top"] .sb-nav .sb-item .bd{display:inline!important}
:root[data-nav="top"] .sb-nav .sb-item .bd{margin-left:auto}
/* 공통 메뉴는 펼쳐서 바로 */
:root[data-nav="top"] .sb-group[data-g="common"]>.sb-grp{display:none!important}
:root[data-nav="top"] .sb-group[data-g="common"] .sb-nav{display:flex!important;position:static;flex-direction:row;padding:0;min-width:0;background:none;border:0;box-shadow:none;gap:2px}
:root[data-nav="top"] .sb-group[data-g="common"] .sb-item{width:auto;height:56px;padding:0 12px;border-radius:0;background:none!important;font-size:14.5px;font-weight:600;color:var(--sb-text);white-space:nowrap}
:root[data-nav="top"] .sb-group[data-g="common"] .sb-item .ic{display:none}
:root[data-nav="top"] .sb-group[data-g="common"] .sb-item.active{color:var(--accent)!important;box-shadow:inset 0 -2px 0 var(--accent)}
:root[data-nav="top"] .sb-group[data-g="common"] .sb-item:hover{color:var(--accent)}
:root[data-nav="top"] .sb-group[data-g="common"] .sb-item .bd{position:static;margin-left:4px}
:root[data-nav="top"] .topbar{top:56px}
:root[data-nav="top"] .sb-item .bd:empty{display:none!important}
:root[data-nav="top"] .main{padding-top:0}
}
/* 화면 설정 메뉴 */
.v114m{position:absolute;right:0;top:calc(100% + 6px);z-index:90;width:250px;padding:8px;border-radius:12px;background:var(--bg-elev);border:1px solid var(--border);box-shadow:var(--shadow-h);display:none}
.v114m.on{display:block}
.v114m h4{margin:6px 8px 4px;font-size:11.5px;color:var(--text-faint);font-weight:700;letter-spacing:.02em}
.v114m button{all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;font-size:13px;color:var(--text)}
.v114m button:hover{background:var(--bg-elev2)}
.v114m button.on{background:var(--accent-dim);color:var(--accent);font-weight:700}
.v114m i{flex:0 0 30px;height:20px;border-radius:5px;border:1px solid var(--border-strong);position:relative;overflow:hidden;background:var(--bg)}
.v114m i.l:before{content:"";position:absolute;left:0;top:0;bottom:0;width:9px;background:var(--accent-dim);border-right:1px solid var(--border-strong)}
.v114m i.r:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--accent-dim);border-right:1px solid var(--border-strong)}
.v114m i.t:before{content:"";position:absolute;left:0;right:0;top:0;height:6px;background:var(--accent-dim);border-bottom:1px solid var(--border-strong)}
`;
const st=document.createElement("style");st.id="skin114";st.textContent=css;document.head.appendChild(st);
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
// 12/11: 화면 설정(▥) 삭제 — 새 디자인 + 위쪽 가로 메뉴로 고정 (예전에 저장된 브라우저 설정은 무시)
let skin="114",nav="top";
function apply(){if(skin==="114")H.setAttribute("data-skin","114");else H.removeAttribute("data-skin");H.setAttribute("data-nav",nav);
 const sb=document.getElementById("sidebar"),b=document.getElementById("sbColBtn");if(sb)sb.classList.toggle("collapsed",nav==="rail");if(b){b.textContent=nav==="rail"?"›":"‹";b.title=nav==="rail"?"메뉴 펼치기":"메뉴 접기"}
 try{const doc=document.getElementById("erpFrame").contentDocument;if(doc&&doc.head){let s=doc.getElementById("font114");if(!s){s=doc.createElement("style");s.id="font114";doc.head.appendChild(s)}
  if(skin==="114"&&!doc.getElementById("pretendard114")){const l=doc.createElement("link");l.id="pretendard114";l.rel="stylesheet";l.href=document.getElementById("pretendard114").href;doc.head.appendChild(l)}
  s.textContent=skin==="114"?`body,button,input,select,textarea{font-family:${FONT}!important}`:""}}catch(e){}
 document.querySelectorAll(".sb-grp").forEach(g=>{if(!g.dataset.t114)g.dataset.t114=g.title||"";g.title=nav==="top"?"":g.dataset.t114});
 const m=document.getElementById("v114m");if(m)m.innerHTML=menu()}
function menu(){const o=(on,f,ic,l)=>`<button class="${on?"on":""}" onclick="${f}"><i class="${ic}"></i>${l}</button>`;const dk=H.getAttribute("data-theme")==="dark";
 return`<h4>디자인</h4>${o(skin==="114","v114Set('skin','114')","","새 디자인")}${o(skin==="old","v114Set('skin','old')","","이전 디자인")}
 <h4>밝기</h4>${o(!dk,"v114Theme('light')","","밝게 (화이트)")}${o(dk,"v114Theme('dark')","","어둡게 (다크)")}
 <h4>메뉴 위치</h4>${o(nav==="left","v114Set('nav','left')","l","왼쪽")}${o(nav==="rail","v114Set('nav','rail')","r","왼쪽 접힘 (아이콘만)")}${o(nav==="top","v114Set('nav','top')","t","위쪽 가로 메뉴")}`}
window.v114Set=function(k,v){if(k==="skin"){skin=v;ls("epc-skin114",v)}else{nav=v;ls("epc-nav115",v)}apply();try{erpSkin()}catch(e){}};
window.v114Theme=function(t){if((H.getAttribute("data-theme")||"light")!==t)toggleTheme();apply()};
// 메뉴 접기 = 이 브라우저 설정 (공용 settings.sbCollapsed 대신)
window.toggleCollapse=function(){v114Set("nav",nav==="rail"?"left":"rail")};
window.applyCollapse=function(){apply()};
// 위쪽 메뉴: 묶음 이름을 누르면 접기 대신 펼침 목록 · 항목을 누르면 닫음
document.addEventListener("click",e=>{if(nav!=="top"||innerWidth<=900)return;const g=e.target.closest&&e.target.closest(".sb-grp");
 document.querySelectorAll(".sb-group.dd114").forEach(x=>{if(!g||x!==g.parentElement)x.classList.remove("dd114")});
 if(g){e.preventDefault();e.stopImmediatePropagation();g.parentElement.classList.toggle("dd114");return}
 if(e.target.closest&&e.target.closest(".sb-nav .sb-item")){const x=e.target.closest(".sb-group");if(x){x.classList.remove("dd114");x.classList.add("nohv114");setTimeout(()=>x.classList.remove("nohv114"),400)}document.activeElement&&document.activeElement.blur&&document.activeElement.blur()}},true);
const st2=document.createElement("style");st2.textContent=`@media(min-width:901px){:root[data-nav="top"] .sb-group.nohv114:not(.dd114):not([data-g="common"]) .sb-nav{display:none!important}}`;document.head.appendChild(st2);
// 위 막대: [▥ 화면] 버튼
const tb=null;if(tb&&!document.getElementById("v114b")){const th=document.getElementById("tbTheme");const w=document.createElement("div");w.style.position="relative";
 w.innerHTML='<button class="tb-icon" id="v114b" title="화면 설정 — 디자인·밝기·메뉴 위치 (이 브라우저만)">▥</button><div class="v114m" id="v114m"></div>';(th||tb.lastChild).before(w);
 w.querySelector("#v114b").onclick=e=>{e.stopPropagation();const m=document.getElementById("v114m");m.innerHTML=menu();m.classList.toggle("on")};
 document.addEventListener("click",e=>{const m=document.getElementById("v114m");if(m&&!w.contains(e.target))m.classList.remove("on")})}
const _sk=erpSkin;erpSkin=function(){const r=_sk.apply(this,arguments);try{apply()}catch(e){}return r};
const _at=typeof applyTheme==="function"?applyTheme:null;if(_at)applyTheme=function(){const r=_at.apply(this,arguments);try{const m=document.getElementById("v114m");if(m)m.innerHTML=menu()}catch(e){}return r};
apply();
})();

// ===================== v115 (2026-12-10): 디자인 개편 3안 — 구성 개편 (ppainfo.com 참고) =====================
// 1안(v114)은 색·글꼴·카드 톤만 바꿨음 → 건호 12/10: "카드 모양·전체 구성이 바뀌길 원함"
//  ① 메뉴: 위쪽 가로 메뉴가 기본(v114 epc-nav115) · 한 줄 머리(로고·메뉴·검색·버튼) · 묶음에 마우스를 올리면 전체 메뉴판(메가 메뉴)
//     묶음 이름 옆에 그 묶음 배지 합계 · 공통은 홈·현장·일정만 펼치고 나머지는 메뉴판에
//  ② 홈(사업부 현황): 머리 배너(오늘 현황 + 확인할 일) · 바로가기 타일 6개 · 구역을 화면 폭 띠(흰/연회색)로 · 큰 구역 제목
//     지난달과 비교 | 다가오는 일정(타임라인) 두 칸 · 아래 짙은 남색 바닥글
//  · 새 디자인(data-skin=114)에서만 · 계산·데이터·버튼 동작은 그대로 (기존 요소를 띠 안으로 옮기기만 함)
(function(){
const H=document.documentElement;
const SK=':root[data-skin="114"]',TOP=':root[data-nav="top"]';
const ic=p=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={
 site:ic('<path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/>'),
 bill:ic('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
 permit:ic('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="m9 14 2 2 4-4"/>'),
 task:ic('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'),
 report:ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
 upload:ic('<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>'),
 warn:ic('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>'),
 cal:ic('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
 chev:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>'};
const css=`
/* ---------- ① 위쪽 가로 메뉴: 한 줄 머리 ---------- */
@media(min-width:901px){
${TOP} .sidebar,${TOP} .sidebar.collapsed{height:64px!important;padding:0 28px!important;box-shadow:0 1px 0 var(--sb-line);border-bottom:0!important}
${TOP} .sb-grp,${TOP} .sb-group[data-g="common"] .sb-item{height:64px!important}
${TOP} .sb-brand .t{font-size:16px!important;letter-spacing:-.02em}
${TOP} .sb-brand .sb-logo{width:30px;height:30px}
${TOP} .sb-group[data-g="common"] .sb-item:not([data-tab="home"]):not([data-tab="projects"]):not([data-tab="calendar"]):not([data-tab="ap117"]){display:none!important}
${TOP} .sb-group:not([data-g="common"]) .sb-nav{display:none!important}
${TOP} .sb-grp{font-size:15px!important;padding:0 14px!important}
${TOP} .sb-group[data-g="common"] .sb-item{font-size:15px!important;padding:0 14px!important}
${TOP} .sb-grp.mg-on{color:var(--accent)!important}
${TOP} .gb115{display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:var(--danger);color:#fff;font-size:11px;font-weight:700;margin-left:2px}
${TOP} .gb115.amber{background:var(--warning)}
${TOP} .gb115:empty{display:none}
${TOP} .sb-group[data-g="common"] .sb-item.active .bd:not(:empty),#mega115 .sb-item.active .bd:not(:empty){background:var(--accent)!important;color:#fff!important}
/* 위 막대(검색·버튼)를 메뉴 줄 오른쪽에 겹쳐 한 줄로 */
${TOP} .topbar,${TOP}[data-bg] .topbar{position:fixed!important;top:0!important;right:0;left:auto;z-index:76;height:64px;padding:0 24px 0 0!important;margin:0!important;background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;display:flex;align-items:center;gap:8px;width:auto}
${TOP} .tb-info{display:none!important}
${TOP} .tb-right{gap:6px}
${TOP} .tb-search{width:40px;min-width:40px;height:38px;padding:0 0 0 12px;overflow:hidden;transition:width .2s;background:var(--bg-elev);border:1px solid var(--border)}
${TOP} .tb-search:focus-within{width:340px;overflow:visible;box-shadow:0 8px 24px -10px rgba(15,27,45,.25)}
${TOP} .tb-search:not(:focus-within) .k{display:none}
${TOP} .tb-search input{min-width:0}
${TOP} .tb-search:not(:focus-within){cursor:pointer}
${TOP} .main{padding-top:24px}
${TOP} .sidebar{padding-right:520px!important}
}
@media(min-width:901px) and (max-width:1366px){${TOP} .tb-lb{display:none}${TOP} .sb-brand .t{display:none!important}}
/* 전체 메뉴판 */
#mega115{position:fixed;left:0;right:0;top:64px;z-index:79;background:var(--bg-elev);border-bottom:1px solid var(--border);box-shadow:0 24px 40px -24px rgba(15,27,45,.35);display:none}
#mega115.on{display:block}
#mega115 .mg-in{max-width:1240px;margin:0 auto;padding:22px 28px 26px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px 28px}
#mega115 .mg-c h5{margin:0 0 10px;padding-bottom:10px;border-bottom:2px solid var(--border);font-size:14px;font-weight:800;color:var(--text)}
#mega115 .mg-c.cur h5{border-color:var(--accent);color:var(--accent)}
#mega115 .sb-item{all:unset;box-sizing:border-box;cursor:pointer;display:flex!important;align-items:center;gap:8px;width:100%;padding:8px 10px;border-radius:8px;font-size:14px;color:var(--text-dim)}
#mega115 .sb-item:hover{background:var(--accent-dim);color:var(--accent)}
#mega115 .sb-item.active{color:var(--accent);font-weight:700}
#mega115 .sb-item .ic{width:18px;text-align:center;opacity:.6}
#mega115 .sb-item .lb{display:inline!important}
#mega115 .sb-item .bd{margin-left:auto}
#mega115 .sb-item .bd:empty{display:none}

/* ---------- ② 홈: 띠 구성 ---------- */
${SK}[data-home115] .main-head{display:none!important}
${SK} #tab-home.home115{--bl:24px;--br:24px}
${SK} #tab-home.home115 #h57{display:block}
.bd115{margin-left:calc(-1*var(--bl));margin-right:calc(-1*var(--br));padding:56px var(--br) 60px var(--bl);background:var(--bg-elev)}
.bd115.g{background:var(--bg)}
/* 12/15: 같은 배경 띠가 이어지면 위 여백을 없애 빈 공간(약 120px) 제거 */
.bd115:not(.g)+.bd115:not(.g),.bd115.g+.bd115.g{padding-top:0}
.bd115>.in{max-width:none;margin:0}
.bh115{display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:22px}
.bh115 h3{margin:0;font-size:27px;font-weight:800;letter-spacing:-.035em;line-height:1.2;color:var(--text)}
.bh115 p{margin:0 0 3px auto;font-size:14px;color:var(--text-dim)}
.bh115 .more{margin:0 0 3px auto;font-size:14px;color:var(--text-dim);cursor:pointer;display:inline-flex;gap:4px;align-items:center}.bh115 .more:hover{color:var(--accent)}
/* 머리 배너 */
.hero115{margin-left:calc(-1*var(--bl));margin-right:calc(-1*var(--br));margin-top:calc(-1*var(--bt,24px));padding:54px var(--br) 50px var(--bl);color:#fff;position:relative;overflow:hidden;
 background:radial-gradient(900px 420px at 85% -10%,rgba(93,157,237,.45),transparent 60%),radial-gradient(700px 380px at 0% 120%,rgba(0,80,160,.55),transparent 60%),linear-gradient(120deg,#0a1f3d 0%,#0b2f5e 55%,#0d3f7a 100%)}
.hero115::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:44px 44px;mask-image:linear-gradient(90deg,transparent 35%,#000 100%);-webkit-mask-image:linear-gradient(90deg,transparent 35%,#000 100%);pointer-events:none}
.hero115>.in{position:relative;max-width:1180px;margin:0 auto;display:grid;grid-template-columns:minmax(0,1fr) 440px;gap:40px;align-items:center}
.hero115 .eb{font-size:13px;font-weight:700;letter-spacing:.08em;color:#9cc3f5;text-transform:uppercase}
.hero115 h2{margin:12px 0 14px;font-size:42px;font-weight:800;letter-spacing:-.045em;line-height:1.18;color:#fff}
.hero115 .ds{font-size:15.5px;line-height:1.7;color:rgba(255,255,255,.82)}
.hero115 .ds b{color:#fff}
.hero115 .t57-row{margin:26px 0 0!important}
.hero115 .v59t{background:rgba(255,255,255,.10);border-color:rgba(255,255,255,.18)}
.hero115 .v59t button{color:rgba(255,255,255,.75)}
.hero115 .v59t button.on{background:#fff;color:#0b2f5e;box-shadow:none}
.hero115 .t57-row .hint{color:rgba(255,255,255,.6)}
.hero115 .ck{background:rgba(255,255,255,.97);border-radius:16px;box-shadow:0 24px 48px -20px rgba(0,0,0,.5);overflow:hidden;color:#0f1b2d}
.hero115 .ck h4{margin:0;padding:16px 20px 12px;font-size:14px;font-weight:800;color:#0f1b2d;display:flex;align-items:center;gap:8px}
.hero115 .ck h4 span{margin-left:auto;font-size:12px;font-weight:500;color:#64738a}
.hero115 .ck button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:14px;width:100%;padding:13px 20px;border-top:1px solid #edf1f6}
.hero115 .ck button:hover{background:#f4f8fd}
.hero115 .ck i{flex:0 0 38px;height:38px;border-radius:10px;display:grid;place-items:center;font-style:normal;background:#e7f0fa;color:#0050a0}
.hero115 .ck i.r{background:#fdecea;color:#cf3a2f}.hero115 .ck i.a{background:#fdf3e2;color:#b26b00}
.hero115 .ck i svg{width:19px;height:19px}
.hero115 .ck .tx{flex:1;min-width:0}.hero115 .ck .tx b{display:block;font-size:14.5px;font-weight:700}.hero115 .ck .tx em{display:block;font-style:normal;font-size:12.5px;color:#64738a;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hero115 .ck .n{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;color:#0f1b2d}.hero115 .ck .n.r{color:#cf3a2f}.hero115 .ck .n.z{color:#a7b4c6}
.hero115 .ck .go{color:#0050a0;font-size:13px;font-weight:700;display:inline-flex;align-items:center}
:root[data-theme="dark"] .hero115 .ck{background:#111a28;color:#e7edf6}
:root[data-theme="dark"] .hero115 .ck h4,:root[data-theme="dark"] .hero115 .ck .n{color:#e7edf6}
:root[data-theme="dark"] .hero115 .ck button{border-color:#213049}:root[data-theme="dark"] .hero115 .ck button:hover{background:#162133}
:root[data-theme="dark"] .hero115 .ck i{background:rgba(93,157,237,.15);color:#5d9ded}
:root[data-theme="dark"] .hero115 .ck .go{color:#5d9ded}
/* 바로가기 타일 */
.qk115{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}
.qk115 button{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:flex;flex-direction:column;min-height:196px;padding:24px 22px 20px;border-radius:14px;background:var(--bg-elev);border:1px solid var(--border-strong);transition:border-color .15s,box-shadow .15s,transform .15s}
.qk115 button:hover{border-color:var(--accent);box-shadow:0 14px 28px -18px color-mix(in srgb,var(--accent) 70%,transparent);transform:translateY(-2px)}
.qk115 .q-ic{color:var(--accent);margin-bottom:16px}
.qk115 .q-ic svg{width:26px;height:26px}
.qk115 b{font-size:19px;font-weight:800;letter-spacing:-.03em;color:var(--text)}
.qk115 .q-ds{margin-top:8px;font-size:13.5px;line-height:1.55;color:var(--text-dim)}
.qk115 .q-go{margin-top:auto;padding-top:16px;font-size:14px;font-weight:700;color:var(--accent);display:inline-flex;align-items:center;gap:2px}
.qk115 .q-bd{position:absolute;top:18px;right:18px;min-width:24px;height:24px;padding:0 8px;border-radius:99px;display:grid;place-items:center;font-size:12.5px;font-weight:800;background:var(--danger-dim);color:var(--danger)}
.qk115 .q-bd.a{background:color-mix(in srgb,var(--warning) 14%,transparent);color:var(--warning)}
.qk115 .q-bd.b{background:var(--accent-dim);color:var(--accent)}
/* 띠 안의 기존 구역: 카드 테두리 걷고 구역 제목 크게 */
.bd115 .m59-top{margin:0 0 22px!important;align-items:flex-end!important}
.bd115 .m59-top>div>b{font-size:27px!important;font-weight:800;letter-spacing:-.035em}
.bd115 .m59-asof{font-size:13.5px!important}
.bd115>.in>.panel,.bd115 .col115>.panel{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important;border-radius:0!important;overflow:visible!important}
.bd115 .m59-h{margin-bottom:22px!important;padding:0!important}
.bd115 .m59-h>b,.bd115 .mp68-top>b{font-size:27px!important;font-weight:800!important;letter-spacing:-.035em;margin-right:6px}
.bd115 .mp68-top{margin-bottom:20px}
/* 숫자 칸: 흰 타일 · 큰 숫자 · 상태는 숫자 색과 작은 표시로 (칸 칠하기 없음) */
${SK} #tab-home .bd115 .m59-ks{gap:14px;margin:0!important}
${SK} #tab-home .bd115 .m59-k,${SK} #tab-home .bd115 .m59-k:is(.bad,.warn,.good){background:var(--bg-elev)!important;border:1px solid var(--border-strong)!important;border-radius:14px!important;padding:20px 22px!important;position:relative;box-shadow:none!important}
${SK} #tab-home .bd115 .m59-k.go:hover{border-color:var(--accent)!important;box-shadow:0 14px 28px -18px color-mix(in srgb,var(--accent) 70%,transparent)!important}
${SK} #tab-home .bd115 .m59-k>span{font-size:13.5px!important;color:var(--text-dim)!important}
${SK} #tab-home .bd115 .m59-k>b{font-size:30px!important;margin-top:10px!important}
${SK} #tab-home .bd115 .m59-k.bad::after{content:"주의";position:absolute;top:16px;right:16px;font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:6px;background:var(--danger-dim);color:var(--danger);border:1px solid color-mix(in srgb,var(--danger) 30%,transparent)}
${SK} #tab-home .bd115 .ic59{background:var(--accent-dim)!important;color:var(--accent)!important;box-shadow:none!important}
/* 표·지도는 흰 판 위에 */
.bd115 .wh115{background:var(--bg-elev);border:1px solid var(--border);border-radius:14px;overflow:hidden}
.bd115.g .i86{background:var(--bg-elev)}
/* 월별 추이 카드 두 장 (SC116 · 12/10) */
#tr116,#cs116{margin-top:18px}
/* 두 칸 (지난달과 비교 | 다가오는 일정) */
.two115{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:0}
.two115>.col115:first-child{padding-right:44px;border-right:1px solid var(--border)}
.two115>.col115+.col115{padding-left:44px}
.tl115{list-style:none;margin:0;padding:0;position:relative}
.tl115::before{content:"";position:absolute;left:5px;top:12px;bottom:12px;width:1px;background:var(--border-strong)}
.tl115 li{position:relative;display:grid;grid-template-columns:96px minmax(0,1fr);gap:4px 14px;padding:13px 0 13px 26px;border-bottom:1px solid var(--border);cursor:pointer}
.tl115 li:hover .t{color:var(--accent)}
.tl115 li::before{content:"";position:absolute;left:0;top:19px;width:7px;height:7px;border-radius:50%;border:2px solid var(--accent);background:var(--bg)}
.tl115 li.past::before{border-color:var(--text-faint)}
.tl115 .d{font-size:16px;font-weight:800;color:var(--accent);font-variant-numeric:tabular-nums}
.tl115 li.past .d{color:var(--text-faint)}
.tl115 .t{font-size:15px;font-weight:600;color:var(--text);line-height:1.45}
.tl115 .s{grid-column:2;font-size:13px;color:var(--text-dim);margin-top:-2px}
.tl115 .bg{display:inline-block;margin-top:5px;font-size:11.5px;font-weight:700;padding:1px 7px;border-radius:5px;border:1px solid;width:max-content}
.bg115{background:var(--accent-dim);color:var(--accent);border-color:color-mix(in srgb,var(--accent) 35%,transparent)!important}
.bg115.r{background:var(--danger-dim);color:var(--danger);border-color:color-mix(in srgb,var(--danger) 35%,transparent)!important}
.bg115.a{background:color-mix(in srgb,var(--warning) 12%,transparent);color:var(--warning);border-color:color-mix(in srgb,var(--warning) 35%,transparent)!important}
.tl115-e{padding:30px 0;color:var(--text-faint);font-size:14px}
/* 바닥글 */
.ft115{margin-left:calc(-1*var(--bl));margin-right:calc(-1*var(--br));margin-bottom:-40px;padding:40px var(--br) 44px var(--bl);background:#0b1a33;color:rgba(255,255,255,.72);font-size:13px;line-height:1.8}
.ft115>.in{max-width:none;margin:0;display:flex;gap:24px;flex-wrap:wrap;align-items:flex-end}
.ft115 b{display:block;color:#fff;font-size:16px;font-weight:800;margin-bottom:6px}
.ft115 .r{margin-left:auto;text-align:right}
.ft115 a{color:#fff;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
@media(max-width:1280px){.qk115{grid-template-columns:repeat(3,minmax(0,1fr))}.hero115>.in{grid-template-columns:minmax(0,1fr) 380px}}
@media(max-width:1100px){.hero115>.in{grid-template-columns:1fr}.two115{grid-template-columns:1fr}.two115>.col115:first-child{padding-right:0;border-right:0;padding-bottom:36px}.two115>.col115+.col115{padding-left:0}}
@media(max-width:760px){.qk115{grid-template-columns:repeat(2,minmax(0,1fr))}.hero115 h2{font-size:30px}.bh115 h3,.bd115 .m59-h>b,.bd115 .mp68-top>b,.bd115 .m59-top>div>b{font-size:22px!important}.bd115{padding-top:40px;padding-bottom:44px}}
/* ---------- v116 (12/10): 홈 역할 선택 · 실무자 홈 · 다른 화면에도 같은 구성 ---------- */
.hero115.pk{padding-top:64px;padding-bottom:76px}
.hero115.pk .pk116{position:relative;margin:0 auto}
.hero115.pk .pk116-h .eb{color:#9cc3f5}
.hero115.pk .pk116-h h2{color:#fff;font-size:42px;letter-spacing:-.045em}
.hero115.pk .pk116-h p{color:rgba(255,255,255,.8);font-size:15.5px}
.hero115.pk .pk116-c{background:rgba(255,255,255,.97);border-color:transparent;box-shadow:0 24px 48px -24px rgba(0,0,0,.55)}
.hero115.pk .pk116-c:hover{border-color:#5d9ded;box-shadow:0 30px 56px -24px rgba(0,0,0,.6)}
.hero115.pk .pk116-c>b,.hero115.pk .pk116-c li{color:#0f1b2d}.hero115.pk .pk116-d{color:#64738a}.hero115.pk .pk116-c ul{border-color:#e3e9f1}
.hero115.pk .pk116-i{background:#e7f0fa;color:#0050a0}.hero115.pk .pk116-go{color:#0050a0}.hero115.pk .pk116-c li::before{background:#0050a0}
:root[data-theme="dark"] .hero115.pk .pk116-c{background:#111a28}
:root[data-theme="dark"] .hero115.pk .pk116-c>b,:root[data-theme="dark"] .hero115.pk .pk116-c li{color:#e7edf6}
:root[data-theme="dark"] .hero115.pk .pk116-c ul{border-color:#213049}
:root[data-theme="dark"] .hero115.pk .pk116-i{background:rgba(93,157,237,.15);color:#5d9ded}
:root[data-theme="dark"] .hero115.pk :is(.pk116-go){color:#5d9ded}
.hero115 .t57-row{display:flex;flex-wrap:wrap;gap:8px 0;align-items:center}
${SK} #tab-home .bd115.first{margin-top:calc(-1*var(--bt,24px))}
${SK} #tab-home .bd115 .t57-row{margin:0 0 24px!important}
${SK} #tab-home.work115 .bd115.wk{padding-top:44px;padding-bottom:8px}${SK} #tab-home.work115 .bd115.wk>.in{max-width:none}
${SK} #tab-home.work115>:not(#h57){position:relative}
/* 다른 화면: 머리글을 짙은 남색 배너로 (홈 배너와 같은 톤) */
${SK}:not([data-home115]) .main-head{position:relative;overflow:hidden;align-items:flex-end;margin:calc(-1*var(--mpt,24px)) calc(-1*var(--mpr,24px)) 28px calc(-1*var(--mpl,24px));padding:40px calc(var(--mpr,24px) + 4px) 34px calc(var(--mpl,24px) + 4px);color:#fff;
 background:radial-gradient(800px 360px at 88% -20%,rgba(93,157,237,.42),transparent 60%),radial-gradient(600px 320px at 0% 130%,rgba(0,80,160,.5),transparent 60%),linear-gradient(120deg,#0a1f3d 0%,#0b2f5e 55%,#0d3f7a 100%)}
${SK}:not([data-home115]) .main-head::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:44px 44px;mask-image:linear-gradient(90deg,transparent 40%,#000 100%);-webkit-mask-image:linear-gradient(90deg,transparent 40%,#000 100%);pointer-events:none}
${SK}:not([data-home115]) .main-head>*{position:relative;z-index:1}
${SK}:not([data-home115]) .main-head::after{content:"";position:absolute;right:0;bottom:0;width:min(64%,980px);height:100%;z-index:0;background:var(--art116) right 3% top 28%/auto 175% no-repeat;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 38%);mask-image:linear-gradient(90deg,transparent 0%,#000 38%)}
@media(max-width:760px){${SK}:not([data-home115]) .main-head::after{opacity:.45}}
${SK}:not([data-home115]) .main-head .crumb{font-size:13px;font-weight:700;letter-spacing:.04em;color:#9cc3f5!important;margin-bottom:10px}
${SK}:not([data-home115]) .main-head .crumb :is(a,b){color:inherit!important;font-weight:700}
${SK}:not([data-home115]) .main-head .crumb a{cursor:pointer;opacity:.85}${SK}:not([data-home115]) .main-head .crumb a:hover{opacity:1;text-decoration:underline}
${SK}:not([data-home115]) .main-head h2{font-size:34px!important;font-weight:800!important;letter-spacing:-.04em;line-height:1.2;color:#fff!important}
${SK}:not([data-home115]) .main-head .sub{font-size:15px!important;color:rgba(255,255,255,.8)!important;margin-top:10px!important}
${SK}:not([data-home115]) .main-head #pageActions :is(.btn,button,a.btn){background:rgba(255,255,255,.1)!important;border:1px solid rgba(255,255,255,.28)!important;color:#fff!important;box-shadow:none!important}
${SK}:not([data-home115]) .main-head #pageActions :is(.btn,button):hover{background:rgba(255,255,255,.2)!important}
${SK}:not([data-home115]) .main-head #pageActions :is(.btn-primary,.primary){background:#fff!important;color:#0b2f5e!important;border-color:#fff!important}
${SK}:not([data-home115]) .main-head #pageActions :is(select,input){background:rgba(255,255,255,.95)!important;color:#0f1b2d!important}
/* 화면 본문 구역 제목 크게 */
${SK}:not([data-home115]) .main .sec-h{font-size:18px!important;font-weight:800!important;letter-spacing:-.02em}
/* 모든 화면 바닥글 */
#ft116{display:none}
${SK} #ft116{display:block;margin:56px calc(-1*var(--mpr,24px)) calc(-1*var(--mpb,40px)) calc(-1*var(--mpl,24px));padding:40px calc(var(--mpr,24px) + 4px) 44px calc(var(--mpl,24px) + 4px)}
${SK}[data-home115] #ft116{margin-top:0}
${SK}[data-home115] #tab-home.work115~#ft116{margin-top:56px}
@media(max-width:760px){${SK}:not([data-home115]) .main-head{padding-top:28px;padding-bottom:24px;margin-bottom:18px}${SK}:not([data-home115]) .main-head h2{font-size:24px!important}.hero115.pk .pk116-h h2{font-size:28px}}
@media print{#ft116{display:none!important}}
`;
const st=document.createElement("style");st.id="skin115";st.textContent=css;document.head.appendChild(st);
const on114=()=>H.getAttribute("data-skin")==="114";
const isTop=()=>H.getAttribute("data-nav")==="top"&&innerWidth>900;
const T=s=>((document.getElementById(s)||{}).textContent||"").trim();
const num=s=>parseInt(T(s),10)||0;

// ---------- ① 전체 메뉴판 ----------
const GN={common:"공통",pm:"사업관리",erp:"실적관리",sales:"영업",support:"사업지원"};
let mg=null,mgT=0,mvAt=0;
// 화면 전환 등으로 메뉴 줄이 밀려 마우스 밑에 묶음이 들어와도 메뉴판이 열리지 않게: 실제 마우스 움직임이 있을 때만 (12/10 잔상)
document.addEventListener("mousemove",()=>{mvAt=Date.now()},{capture:true,passive:true});
function megaBuild(cur){if(!mg){mg=document.createElement("div");mg.id="mega115";document.body.appendChild(mg);
  mg.addEventListener("mouseenter",()=>clearTimeout(mgT));mg.addEventListener("mouseleave",megaLater);
  mg.addEventListener("click",e=>{if(e.target.closest(".sb-item"))megaHide()})}
 const cols=[...document.querySelectorAll("#sidebar .sb-group")].filter(g=>getComputedStyle(g).display!=="none").map(g=>{const k=g.dataset.g,items=[...g.querySelectorAll(".sb-nav .sb-item")];if(!items.length)return"";
  return`<div class="mg-c ${k===cur?"cur":""}"><h5>${esc(GN[k]||((g.querySelector(".sb-grp span")||{}).textContent||""))}</h5>${items.map(b=>b.outerHTML.replace(/\sid="[^"]*"/g,"")).join("")}</div>`}).join("");
 mg.innerHTML=`<div class="mg-in">${cols}</div>`;mg.querySelector(".mg-in").style.gridTemplateColumns=`repeat(${mg.querySelectorAll(".mg-c").length},minmax(0,1fr))`}
function megaShow(g){clearTimeout(mgT);megaBuild(g&&g.dataset.g);mg.classList.add("on");document.querySelectorAll("#sidebar .sb-grp").forEach(x=>x.classList.toggle("mg-on",!!g&&x.parentElement===g))}
function megaHide(){clearTimeout(mgT);if(mg)mg.classList.remove("on");document.querySelectorAll("#sidebar .sb-grp.mg-on").forEach(x=>x.classList.remove("mg-on"))}
function megaLater(){clearTimeout(mgT);mgT=setTimeout(megaHide,180)}
document.querySelectorAll("#sidebar .sb-group:not([data-g='common'])").forEach(g=>{const b=g.querySelector(".sb-grp");if(!b)return;
 b.addEventListener("mouseenter",()=>{if(isTop()&&Date.now()-mvAt<120)megaShow(g)});b.addEventListener("mousemove",()=>{if(isTop()&&!(mg&&mg.classList.contains("on")&&b.classList.contains("mg-on")))megaShow(g)});b.addEventListener("mouseleave",()=>{if(isTop())megaLater()})});
// 묶음 이름을 누르면 (터치) 메뉴판 열고 닫기 — v114 의 묶음별 펼침 대신
window.addEventListener("click",e=>{if(!isTop())return;const b=e.target.closest&&e.target.closest("#sidebar .sb-grp");if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();const g=b.parentElement;if(mg&&mg.classList.contains("on")&&b.classList.contains("mg-on"))megaHide();else megaShow(g)},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape")megaHide()});
// 묶음 배지 합계
function grpBadges(){document.querySelectorAll("#sidebar .sb-group:not([data-g='common'])").forEach(g=>{const b=g.querySelector(".sb-grp");if(!b)return;let s=b.querySelector(".gb115");if(!s){s=document.createElement("span");s.className="gb115";const c=b.querySelector(".chev");c?c.before(s):b.appendChild(s)}
 let n=0,red=false;g.querySelectorAll(".sb-nav .bd").forEach(x=>{const v=parseInt(x.textContent,10);if(v>0){n+=v;if(x.classList.contains("red"))red=true}});s.textContent=n||"";s.classList.toggle("amber",!red)})}
if(typeof renderNavBadges==="function"){const _nb=renderNavBadges;renderNavBadges=function(){const r=_nb.apply(this,arguments);try{grpBadges()}catch(e){}return r}}
grpBadges();
// 검색 아이콘 누르면 펼침
const ts=document.querySelector(".tb-search");if(ts)ts.addEventListener("mousedown",e=>{if(isTop()&&e.target===ts){e.preventDefault();const i=document.getElementById("gSearch");i&&i.focus()}});

// ---------- ② 홈 ----------
const md=s=>s?s.slice(5).replace("-","."):"";
function upcoming(){const L=[];try{projects.filter(p=>!isClosed(p)).forEach(p=>milestones.filter(m=>m.projectId===p.id&&m.status!=="완료"&&m.status!=="해당없음"&&m.planDate).forEach(m=>{const d=daysUntil(m.planDate);if(d!=null&&d>=-7&&d<=21)L.push({p,m,d})}))}catch(e){}
 L.sort((a,b)=>(a.d<0)-(b.d<0)||a.d-b.d);return L}
function tl(){const L=upcoming(),f=L.filter(x=>x.d>=0).slice(0,6),late=L.filter(x=>x.d<0);
 const li=x=>{const bg=x.d<0?`<span class="bg bg115 r">${-x.d}일 지남</span>`:x.d===0?'<span class="bg bg115 r">오늘</span>':x.d<=3?`<span class="bg bg115 a">D-${x.d}</span>`:`<span class="bg bg115">D-${x.d}</span>`;
  return`<li class="${x.d<0?"past":""}" onclick="openDetail('${x.p.id}')"><div><div class="d">${md(x.m.planDate)}</div>${bg}</div><div><div class="t">${esc(x.m.name)}</div><div class="s">${esc(pname(x.p))}${(()=>{const st=x.m.siteId&&typeof siteById==="function"&&siteById(x.m.siteId);return st?" › "+esc(st.name):""})()}</div></div></li>`};
 const rows=f.concat(late.slice(0,Math.max(0,6-f.length)));
 return`<div class="bh115"><h3>다가오는 일정</h3><span class="more" onclick="switchTab('calendar')">일정 전체 보기 ${I.chev}</span></div>${rows.length?`<ul class="tl115">${rows.map(li).join("")}</ul>`:'<div class="tl115-e">3주 안에 예정된 마일스톤이 없습니다.</div>'}`}
function bleed(t){const m=document.querySelector(".main");if(!m)return;const a=t.getBoundingClientRect(),b=m.getBoundingClientRect();if(!a.height||!a.width)return;// 숨겨진 순간에 재면 0 → 위쪽 띠가 생김 (12/10)
 t.style.setProperty("--bl",Math.max(0,a.left-b.left)+"px");t.style.setProperty("--br",Math.max(0,b.right-a.right)+"px");
 const tb=document.querySelector(".topbar"),tbb=isTop()?64:(tb?tb.getBoundingClientRect().bottom:0);// 배너의 음수 위 여백이 홈 영역까지 같이 끌어올려서(여백 겹침) 홈 위치로 재면 0↔24px 오락가락 → 본문 안쪽 여백 기준으로 잼 (12/10)
 const nat=b.top+parseFloat(getComputedStyle(m).paddingTop)||a.top;t.style.setProperty("--bt",Math.max(0,nat+scrollY-(tbb+(isTop()?0:scrollY)))+"px")}
// v116b (12/10 건호): 단계(depth) 분리 — 첫 화면(보기 선택) → 대표·임원진 / 실무자 화면. 들어간 화면에는 배너·확인할 일·바로가기·역할 전환 없음
//  다른 보기로 가려면 왼쪽 위 로고 → 첫 화면
function decorate(){const t=document.getElementById("tab-home"),h=document.getElementById("h57");
 const home=on114()&&t&&h&&typeof curTab!=="undefined"&&curTab==="home",role=t&&t.dataset.role116;
 const P=home&&h.querySelector(":scope > .pk116"),M=home&&h.querySelector(":scope > .m59"),St=home&&role==="staff"&&h.querySelector(":scope > .t57-row");
 // 한 틱에 홈을 두 번 그리면(로고 → 첫 화면) 두 번째 호출은 이미 띠로 옮긴 화면을 봄 → 그대로 둠 (머리글이 다시 켜져 검은 줄 생기던 문제, 12/10)
 if(home&&!P&&!M&&!St&&h.querySelector(":scope > .hero115,:scope > .bd115")){requestAnimationFrame(()=>bleed(t));return}
 const ok=!!(P||M||St);
 H.toggleAttribute("data-home115",ok);if(t){t.classList.toggle("home115",ok);t.classList.toggle("work115",ok&&!!St&&!h.querySelector("#sum100"))}if(!ok)return;
 const band=(g,...els)=>{const b=document.createElement("section");b.className="bd115"+(g?" g":"");const i=document.createElement("div");i.className="in";els.filter(Boolean).forEach(e=>i.appendChild(e));b.appendChild(i);return b};
 const frag=s=>{const d=document.createElement("div");d.innerHTML=s;return[...d.childNodes]};
 // ⓐ 첫 화면: 보기 선택 — 짙은 남색 배너 위에 큰 카드 두 장
 if(P){const hz=document.createElement("section");hz.className="hero115 pk";hz.appendChild(P);h.replaceChildren(hz);bleed(t);return}
 // ⓑ 실무자: 머리(제목 + [종합 요약 | 실무 화면]) · 종합 요약 띠 또는 실무 화면 (실무 화면 본문은 #h57 다음 형제로 그대로 이어짐)
 if(St){const sum=h.querySelector("#sum100");
  const b=band(0,...frag('<div class="bh115"><h3>실무자 화면</h3><p>'+(sum?"EPC사업부 종합 요약 · 경영보고·주간보고와 같은 계산":"현장·일정·지연 항목을 누르면 해당 화면으로 이동합니다.")+'</p></div>'),St,sum);
  b.classList.add("first",sum?"last":"wk");h.replaceChildren(b);bleed(t);return}
 // ⓒ 대표·임원진: 사업부 현황 구역을 띠로
 const top=M.querySelector(".m59-top"),ks=M.querySelector(".m59-ks"),req=M.querySelector("#c86"),map=M.querySelector("#map68"),cmp=M.querySelector("#cmp71");
 const panels=[...M.querySelectorAll(":scope > .panel")];const flow=panels.find(p=>p.querySelector(".fl61")),tbl=panels.find(p=>p.querySelector(".m59-t"));
 const used=new Set([req,map,cmp,flow,tbl].filter(Boolean));const rest=panels.filter(p=>!used.has(p));
 const trd=typeof pnl116Trend==="function"?frag(pnl116Trend()+(typeof pnl116CashCard==="function"?pnl116CashCard():"")):[];
 const out=[band(0,top,ks,...trd)];
 if(req)out.push(band(0,req));
 if(map)out.push(band(0,map));
 const two=document.createElement("div");two.className="two115";const c1=document.createElement("div");c1.className="col115";const c2=document.createElement("div");c2.className="col115";
 if(cmp){c1.appendChild(cmp);const tw=cmp.querySelector("table");if(tw&&!tw.parentElement.classList.contains("wh115"))tw.parentElement.classList.add("wh115")}
 c2.innerHTML=tl();two.append(c1,c2);out.push(band(0,two));
 if(flow)out.push(band(0,flow));
 if(tbl){const w=tbl.querySelector(".m59-t");if(w&&w.parentElement)w.parentElement.classList.add("wh115");out.push(band(0,tbl))}
 rest.forEach(p=>out.push(band(0,p)));
 out.forEach((b,i)=>b.classList.toggle("g",i%2===1));
 out[0].classList.add("first");out[out.length-1].classList.add("last");
 h.replaceChildren(...out);bleed(t);requestAnimationFrame(()=>bleed(t));setTimeout(()=>bleed(t),400)}// 처음 열 때 메뉴 위치 설정이 늦게 붙어 위쪽 여백이 바뀜 → 한 번 더 잼
// mgr.js(뒤에 실림)가 #h57 을 다시 그리고, 지도·비교(place68)는 마이크로태스크로 붙음 → 모든 스크립트가 실린 뒤 가장 바깥에서 감싸고, 그 마이크로태스크 다음에 띠로 옮김
function hook(){if(hook.done||typeof renderHome!=="function")return;hook.done=1;const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);queueMicrotask(()=>{try{decorate()}catch(e){console.error("[v115 home]",e)}});return r};try{if(typeof curTab!=="undefined"&&curTab==="home")renderHome()}catch(e){}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",hook);else setTimeout(hook,0);
const _sw=typeof switchTab==="function"?switchTab:null;if(_sw)switchTab=function(){const r=_sw.apply(this,arguments);try{if(curTab!=="home"){H.removeAttribute("data-home115");const t=document.getElementById("tab-home");t&&t.classList.remove("home115")}megaHide()}catch(e){}return r};
addEventListener("resize",()=>{const t=document.getElementById("tab-home");if(t&&t.classList.contains("home115"))bleed(t);pad()});
// ---------- v116: 모든 화면 머리 배너·바닥글 — .main 안쪽 여백을 변수로 넘겨 화면 폭 끝까지 칠함 ----------
function pad(){const m=document.querySelector(".main");if(!m)return;const c=getComputedStyle(m);
 [["--mpt","paddingTop"],["--mpr","paddingRight"],["--mpb","paddingBottom"],["--mpl","paddingLeft"]].forEach(([k,p])=>m.style.setProperty(k,c[p]))}
function foot(){const m=document.querySelector(".main");if(!m)return;let f=document.getElementById("ft116");
 if(!f){f=document.createElement("footer");f.id="ft116";f.className="ft115";
  f.innerHTML=`<div class="in"><div><b>에스에너지 EPC사업부 관리시스템</b>에스에너지 EPC사업부 · 사업관리 · 실적관리 · O&amp;M<br>금액은 주간보고 실적관리 계산과 같은 값 · 칸·행을 누르면 해당 화면으로 이동</div><div class="r">밝기는 위쪽 ☀ 버튼<br>왼쪽 위 로고를 누르면 첫 화면(대표·임원진 / 실무자 선택)</div></div>`}
 if(f.parentElement!==m||m.lastElementChild!==f)m.appendChild(f);
 const t=document.getElementById("tab-home");f.style.marginTop=curTab==="home"&&t&&t.classList.contains("home115")&&!t.classList.contains("work115")?"0":""}
function page(){try{pad();foot()}catch(e){console.error("[v116 page]",e)}}
if(typeof renderAll==="function"){const _ra=renderAll;renderAll=function(){const r=_ra.apply(this,arguments);queueMicrotask(page);return r}}
page();
// 디자인·메뉴 위치를 바꾸면 홈 다시 그림
if(typeof v114Set==="function"){const _v=v114Set;window.v114Set=function(){const r=_v.apply(this,arguments);try{megaHide();if(curTab==="home")renderHome()}catch(e){}return r}}
})();

// ---------- v116c: 머리 배너 오른쪽 일러스트 (태양광 단지 · 직접 그린 SVG, 12/10 건호 "배너가 비어 보임") ----------
(function(){const W=900,H=240,ln="rgba(175,208,248,.62)",lf="rgba(120,170,235,.16)",lt="rgba(165,200,245,.28)";let g="";
 const P=(pts,f,s,w)=>`<path d="M${pts.map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L")}Z" fill="${f}" stroke="${s}" stroke-width="${w||1}"/>`;
 const L=(a,b,s,w)=>`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${s}" stroke-width="${w||1}"/>`;
 // 해 · 궤적
 g+=`<circle cx="760" cy="58" r="20" fill="rgba(140,190,250,.16)" stroke="${ln}"/>`;[36,54,74].forEach((r,i)=>g+=`<circle cx="760" cy="58" r="${r}" fill="none" stroke="rgba(165,200,245,${.22-i*.06})"/>`);
 g+=`<path d="M430 210 Q 640 -20 880 150" fill="none" stroke="rgba(165,200,245,.18)" stroke-dasharray="3 6"/>`;
 // 지평선 · 언덕
 g+=`<path d="M300 200 Q 470 160 640 178 T 900 168" fill="none" stroke="${lt}"/>`;
 // 풍력 2기
 [[640,92,70],[700,112,52]].forEach(([x,y,h])=>{g+=L([x,y],[x+1.5,y+h],ln,1.4);[0,120,240].forEach(a=>{const r=a*Math.PI/180-0.5;g+=L([x,y],[x+Math.cos(r)*h*.42,y+Math.sin(r)*h*.42],ln,1.2)});g+=`<circle cx="${x}" cy="${y}" r="2.2" fill="${ln}"/>`});
 // 태양광 어레이 (아이소메트릭 · 줄마다 모듈 칸)
 const u=[1,-0.3],v=[0.62,0.36];
 for(let r=0;r<3;r++){const ox=360+r*66,oy=150+r*36;for(let k=0;k<5;k++){const x0=ox+k*92,y0=oy+k*92*u[1];if(x0+86+30>900)continue;const lw=84,dw=44;
  const A=[x0,y0],B=[x0+u[0]*lw,y0+u[1]*lw],C=[B[0]+v[0]*dw,B[1]+v[1]*dw],D=[x0+v[0]*dw,y0+v[1]*dw];
  g+=L([D[0],D[1]],[D[0],D[1]+12],lt)+L([C[0],C[1]],[C[0],C[1]+12],lt);
  g+=P([A,B,C,D],lf,ln,1.1);for(let i=1;i<8;i++){const t=i/8;g+=L([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],[D[0]+(C[0]-D[0])*t,D[1]+(C[1]-D[1])*t],lt,.8)}
  g+=L([(A[0]+D[0])/2,(A[1]+D[1])/2],[(B[0]+C[0])/2,(B[1]+C[1])/2],lt,.8)}}
 // 송전 철탑
 const tx=860,ty=70;g+=L([tx,ty],[tx-14,ty+120],ln)+L([tx,ty],[tx+14,ty+120],ln)+L([tx-10,ty+28],[tx+10,ty+28],ln)+L([tx-16,ty+14],[tx+16,ty+14],ln)+L([tx-8,ty+60],[tx+8,ty+60],lt)+L([tx-6,ty+28],[tx+8,ty+60],lt)+L([tx+6,ty+28],[tx-8,ty+60],lt);
 g+=`<path d="M${tx-16} ${ty+14} Q 800 40 760 96" fill="none" stroke="rgba(165,200,245,.2)"/>`;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMaxYMax meet">${g}</svg>`;
 document.documentElement.style.setProperty("--art116",`url("data:image/svg+xml,${encodeURIComponent(svg)}")`)})();
