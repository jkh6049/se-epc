// ===================== 사용자 가이드 (2026-12-11) =====================
// 건호 12/11: 각 화면 캡처를 뼈대로, 왼쪽 설명(이 화면은 · 이렇게 쓰세요 · 알아두기) + 오른쪽 캡처 자동 넘김(3.5초 · 누르면 멈춤)
//  캡처 = legacy/public/guide/*.jpg (scripts/guide-shots.mjs 로 로컬 서버에서 다시 찍음)
//  열기: 첫 화면 '사용자 가이드' 카드 → guide117() · 닫기는 [닫기] 버튼으로만
(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CH=[["start","시작하기"],["sales","영업"],["support","사업지원"],["pm","사업관리"],["work","공통 업무"],["exec","대표·임원진"],["admin","관리자"]];
// 슬라이드: c = 장 · t = 제목 · em = 강조 · what = 이 화면은 · how = 이렇게 쓰세요 · tips = 알아두기 · fr = [캡처 파일, 설명]
const S=[
 {c:"start",t:"첫 화면과",em:"로그인",what:"보는 사람과 팀에 따라 입구 카드가 나뉩니다. 카드마다 들어갈 수 있는 계정이 정해져 있습니다.",
  how:"내 팀 카드를 누르고 사번(ID)과 비밀번호를 입력합니다. 처음 로그인할 때는 받은 임시 비밀번호를 내 비밀번호로 바꿉니다.",
  tips:["권한이 없는 카드는 '관리자(정건호 대리)에게 문의' 안내가 나옴","다른 화면으로 바꿀 때는 왼쪽 위 로고","임시 비밀번호는 발급 후 7일 안에 첫 로그인","비밀번호 10번 틀리면 15분 잠김"],
  fr:[["start_1","첫 화면 — 대표·임원진 / 실무자(팀별) / 가이드 / 관리자"],["start_2","카드를 누르면 로그인 창 — 사번 ID · 비밀번호"],["start_3","권한이 없는 화면 — 관리자에게 문의 안내"],["start_4","로그인하면 그 팀 홈으로 바로 이동"],["start_5","오른쪽 위 내 계정 — 비밀번호 변경 · 첫 화면 · 로그아웃"]]},
 {c:"start",t:"화면",em:"기본 구성",what:"위쪽 메뉴는 내 팀에 필요한 것만 보입니다. 오른쪽 위에는 어디서든 쓰는 도구가 모여 있습니다.",
  how:"자료를 올릴 때는 [⇧ 업로드] 한 곳에서, 새로 만들 때는 [+ 만들기]에서 시작합니다. 현장·Task 를 찾을 때는 검색(⌕)을 씁니다.",
  tips:["엑셀 = 자료 입출력 · 화면 = 보기와 판단","업로드한 파일은 종류를 자동으로 알아봄","☀/☾ 로 밝게·어둡게 전환"],
  fr:[["ui_1","홈 — 위쪽 메뉴 · 오른쪽 위 도구"],["ui_2","+ 만들기 — 현장 · Task · 기록 등 새로 만들기"],["ui_3","⇧ 업로드 — ERP 실적 / 진행 사업 현황 두 갈래"],["ui_4","검색 — 현장 · Task · 업체를 한 번에"]]},
 {c:"sales",t:"영업 홈 —",em:"파이프라인",what:"진행 중인 영업 기회와 수주 후 계약 승인 대기 현장을 한 화면에서 봅니다.",
  how:"새 기회는 [+ 영업 기회 등록]으로 넣고, 표의 단계 막대를 눌러 다음 단계로 옮깁니다. 결과가 나오면 [수주] 또는 [실주]를 누릅니다.",
  tips:["다음 마감이 지나면 빨간색","가중 파이프라인 = 금액 × 수주 가능성","수주하면 현장이 만들어지고 '계약 승인 대기'로"],
  fr:[["sales_1","영업 홈 — 진행 중 기회 · 금액 · 2026년 수주 · 마감 임박"],["sales_2","진행 중 기회 — 단계 · 다음 마감 · 다음 할 일 · 수주/실주"],["sales_3","영업 기회 등록 창"]]},
 {c:"sales",t:"수주 후 —",em:"Deal Sheet · 개요서",what:"수주한 현장은 Deal Sheet(사업 구조 요약)를 채우고 개요서로 승인을 받습니다.",
  how:"현장 목록에서 현장을 열고 Deal Sheet 칸을 채웁니다. 필수 칸이 다 차면 개요서를 미리 보고 승인 요청을 올립니다.",
  tips:["입력 체크 n/10 — 빠진 칸이 보임","개요서는 여러 쪽이어도 표가 중간에 끊기지 않음","이익률이 기준 아래면 개요서에 표시"],
  fr:[["sales_4","현장 — 영업 단계(계약 승인 대기) 현장만"],["sales_5","Deal Sheet — 계약 구도 · 금액 · 조건 · 위쪽 승인 상태"],["sales_6","개요서 미리보기 · 출력"]]},
 {c:"sales",t:"승인",em:"요청과 결재 의견",what:"그룹웨어 결재처럼 제목·내용·변경 내역을 붙여 요청하고, 의견을 대화처럼 주고받습니다.",
  how:"[승인 요청]을 누르면 직전 승인 대비 바뀐 내용이 자동으로 채워집니다. 사유만 덧붙여 올리고, 반려되면 사유를 보고 고쳐서 다시 요청합니다.",
  tips:["변경 내역 표는 자동 — 따로 적지 않아도 됨","결재 창의 의견은 요청자·결재자 모두 볼 수 있음","승인되면 그 시점 내용이 Rev 로 저장"],
  fr:[["sales_7","승인 요청 작성 — 제목 · 변경 내역 자동 · 요청 내용 · 결재 라인"],["sales_8","결재 창 — 결재 라인 · 의견 대화 · 승인/반려 기록"]]},
 {c:"support",t:"사업지원 홈 —",em:"착공 준비",what:"계약 승인부터 착공 전까지(인수·설계·인허가·공사계획신고) 현장을 단계별로 봅니다.",
  how:"단계 칸을 누르면 그 단계 현장만 걸러집니다. 영업에서 넘어온 현장은 Deal Sheet를 확인하고 인수합니다.",
  tips:["지연 · 2주 안 일정 필터","오른쪽 2주 일정 · 지연·주의 목록","인허가 진행 목록은 마일스톤 기준"],
  fr:[["sup_1","사업지원 홈 — 착공 전 현장 · 영업에서 인수 · 인허가 진행"],["sup_2","착공 전 현장 표 — 단계 · 마일스톤 · Deal Sheet · 다음 일정"],["sup_3","영업에서 넘어온 현장 · 인허가 진행"]]},
 {c:"support",t:"인허가 ·",em:"Task · 진행사항",what:"사업지원 메뉴의 인허가·Task·진행사항은 사업지원 현장 것만 보입니다.",
  how:"할 일은 Task 로, 통화·협의 결과처럼 기록만 남길 것은 진행사항에 적습니다. Task 처리 내용도 진행사항에 자동으로 모입니다.",
  tips:["팀 구분: 적힌 팀 우선, 없으면 현장 단계 기준","새로 쓰는 Task·기록은 보고 있던 팀으로 저장"],
  fr:[["sup_4","인허가 — 현장별 인허가 진행"],["sup_5","사업지원 Task"],["sup_6","사업지원 진행사항 — 현장 카드"]]},
 {c:"pm",t:"사업관리 홈 —",em:"시공 · 수금",what:"착공 이후 현장의 공정·마일스톤·수금을 한 화면에서 봅니다.",
  how:"현장 표에서 지연·2주 안 일정 필터로 먼저 볼 현장을 고르고, 행을 눌러 현장 상세로 들어갑니다.",
  tips:["수금 현황 = 계약(VAT 포함) 대비 수금","2주 일정 · 지연·주의는 오른쪽","단계 칸을 누르면 그 단계만"],
  fr:[["pm_1","사업관리 홈 — 착공 이후 현장 · 공정 · 수금 · 지연"],["pm_2","착공 이후 현장 표 — 단계 · 마일스톤 · 수금 · 다음 일정"],["pm_3","수금 현황 — 현장별 수금률 · 다음 수금"]]},
 {c:"pm",t:"현장",em:"관리",what:"현장 하나의 개요·마일스톤·기성·업체·문서가 현장 상세에 모여 있습니다.",
  how:"현장 목록에서 카드나 표로 현장을 찾고, 상세 탭에서 해당 항목을 고칩니다. 공정표에서는 전체 현장 마일스톤을 한 번에 봅니다.",
  tips:["현장 목록은 내 팀 현장만 · [전체 현장 보기]로 전체","마일스톤 완료일을 넣으면 공정률·지연이 자동"],
  fr:[["pm_4","현장 목록"],["pm_5","현장 상세"],["pm_7","마일스톤 공정표"]]},
 {c:"pm",t:"기성 · 실적 ·",em:"보고",what:"기성 청구, 실적 요약, 주간보고, 보고서·엑셀 출력을 다룹니다.",
  how:"ERP 실적 데이터를 [⇧ 업로드]로 올리면 실적·주간보고가 자동으로 채워집니다. 보고서·엑셀에서 필요한 양식을 내려받습니다.",
  tips:["주간보고 수금 = 선급금 포함 · 총누적 = 전년 이월 + 당해","발전량보증비는 영업이익에서 기본 제외(체크 시 반영)"],
  fr:[["pm_6","기성 청구"],["pm_8","실적 요약"],["pm_9","주간보고 — ERP 업로드로 자동 작성"],["pm_10","보고서 · 엑셀"]]},
 {c:"work",t:"Task 와",em:"진행사항",what:"Task 는 할 일, 진행사항은 현장 경과입니다. Task·마일스톤·사내 양식·기록이 진행사항에 자동으로 모입니다.",
  how:"할 일은 Task 로 만들고 마감을 넣습니다. 진행사항은 현장 카드를 눌러 경과를 보고, 따로 남길 것만 [+ 기록 남기기]로 적습니다.",
  tips:["14일 넘게 경과가 없으면 카드가 흐려짐","전체 흐름 = 날짜별로 모든 현장"],
  fr:[["work_1","Task — 상태 · 마감 · 담당"],["work_2","진행사항 — 현장 카드"],["work_3","진행사항 전체 흐름 — 날짜별"]]},
 {c:"work",t:"결재",em:"이력",what:"지난 요청까지 모든 승인·반려·취소 기록을 한 표로 봅니다.",
  how:"결과별(진행 중·승인·반려·취소)로 거르거나 현장·사람·사유로 검색합니다. 행을 누르면 그 건의 결재 라인과 의견이 열립니다.",
  tips:["'내 요청만'으로 내가 올린 것만","지난 결재는 읽기 전용"],
  fr:[["work_4","결재 이력 — 요청일 · 결과 · 제목 · 결재자 · 사유"],["work_5","지난 결재 보기 — 결재 라인 · 의견 대화"]]},
 {c:"work",t:"시뮬레이터 —",em:"발전량 · 실행예산",what:"제안·견적 단계에서 쓰는 계산 도구입니다.",
  how:"발전량은 지역·설치 유형·용량을 넣으면 기상청 10년 일사량으로 20년 발전량·수익을 계산합니다. 실행예산은 계약금액·공종별 금액으로 이윤을 계산합니다.",
  tips:["제안서용 그림·표 복사","결과는 참고용 — 최종 판단은 검토 후"],
  fr:[["sim_1","발전량 예측 시뮬레이터"],["sim_2","실행예산 시뮬레이터"]]},
 {c:"exec",t:"대표 · 임원진",em:"홈",what:"사업부 전체를 숫자와 흐름으로 한 페이지에서 봅니다.",
  how:"위쪽 핵심 숫자로 이번 달 상태를 보고, 사업 흐름에서 단계별 현장 수, 요청 안건에서 결정이 필요한 항목을 확인합니다.",
  tips:["사업 흐름 칸을 누르면 그 단계 목록","현장별 현황은 지연 순"],
  fr:[["ex_1","사업부 현황 — 매출 · 영업이익 · 수주 · 수금"],["ex_2","사업 흐름(영업 → 계약 승인 → 사업지원 → 사업관리) · 요청 안건"],["ex_3","현장 지도 — 진행 중 현장 위치 · 지역별 합계"],["ex_4","현장별 현황"]]},
 {c:"exec",t:"승인",em:"하기",what:"승인 요청이 자동으로 모입니다. 결재 창에서 내용·변경 내역·개요서를 보고 승인·반려합니다.",
  how:"요청 카드를 눌러 결재 창을 엽니다. 의견을 남기거나, 아래 칸에 의견을 적고 [승인]·[반려]를 누릅니다. 반려는 사유가 필요합니다.",
  tips:["메뉴 숫자 = 대기 중인 요청 수","승인하면 그 시점 내용이 Rev 로 저장"],
  fr:[["ex_5","승인 — 대기 요청 · 반려·재요청 대기 · 결재 이력"],["ex_6","결재 창 — 승인 · 반려 · 의견"]]},
 {c:"admin",t:"계정 ·",em:"권한 관리",what:"계정을 발급하고 카드(화면)별 권한과 승인 권한을 줍니다.",
  how:"관리자 카드로 들어가 계정 표에서 화면 권한을 체크합니다. 새 계정 발급과 비밀번호 초기화는 /admin 에서 합니다.",
  tips:["발급 시 임시 비밀번호 표시 · 첫 로그인 때 변경","승인 권한이 있어야 승인·반려 버튼이 보임"],
  fr:[["adm_1","관리자 — 계정 · 화면 권한 · 승인 권한 · 기준값"]]},
];
const IMG=f=>"/guide/"+f+".jpg";
let cur=0,timer=null,paused=false,fi=0;
const INT=3500;
function chIdx(c){return CH.findIndex(x=>x[0]===c)}
function slideHtml(i){if(i<0)return tocHtml();const s=S[i],n=chIdx(s.c)+1,cn=CH[n-1][1],within=S.filter(x=>x.c===s.c),k=within.indexOf(s)+1;
 return`<div class="g8-k"><span class="no">${n}</span>${esc(cn)}${within.length>1?` <span class="g8-kn">${k} / ${within.length}</span>`:""}</div><h1 class="g8-t">${esc(s.t)} <em>${esc(s.em)}</em></h1>
 <div class="g8-case"><div class="g8-info"><div class="g8-ci"><span class="cl">이 화면은</span><p>${esc(s.what)}</p></div>
  <div class="g8-ci ask"><span class="cl">이렇게 쓰세요</span><p>${esc(s.how)}</p></div>
  <div class="g8-ci"><span class="cl">알아두기</span><ul>${s.tips.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div></div>
 <div class="g8-car" onclick="gd118Pause()"><div class="g8-chd"><i class="lv"></i><b>실제 화면</b><span class="cnt" id="g8cnt">1 / ${s.fr.length}</span></div>
  <div class="g8-frs">${s.fr.map(([f,cap],j)=>`<figure class="g8-fr ${j===0?"on":""}"><div class="g8-shot"><img src="${IMG(f)}" alt="" loading="${j<2?"eager":"lazy"}" onerror="this.parentNode.classList.add('miss')"><div class="ph"><b>캡처 준비 중</b><small>${esc(f)}.jpg</small></div></div><figcaption><span class="fn">${j+1}</span>${esc(cap)}</figcaption></figure>`).join("")}</div>
  <div class="g8-bar"><div class="g8-dots">${s.fr.map((_,j)=>`<i class="${j===0?"on":""}" onclick="event.stopPropagation();gd118Fr(${j})"></i>`).join("")}</div><div class="g8-prog"><i id="g8pg"></i></div><span class="pz" id="g8pz">3.5초 자동 넘김 · 누르면 멈춤</span></div></div></div>`}
function tocHtml(){const tm=window.mgrTeamNow&&mgrTeamNow();
 return`<div class="g8-k"><span class="no">✓</span>사용자 가이드</div><h1 class="g8-t">에스에너지 EPC사업부 관리시스템 <em>사용 방법</em></h1><p class="g8-lead">화면마다 실제 캡처가 자동으로 넘어갑니다. 장을 고르거나 ← → 키로 넘기세요.</p>
 <div class="g8-toc">${CH.map(([c,nm],k)=>{const L=S.filter(x=>x.c===c),f=S.indexOf(L[0]);return`<button class="g8-tc ${tm===c||(c==="pm"&&tm==="pm")?"mine":""}" onclick="gd118Go(${f})"><span class="no">${k+1}</span><b>${esc(nm)}</b><span>${L.map(x=>esc(x.t+" "+x.em)).join(" · ")}</span><em>${L.length}장 →</em></button>`}).join("")}</div>`}
function frames(){return[...document.querySelectorAll("#gd118 .g8-fr")]}
function showFr(j){const F=frames();if(!F.length)return;fi=(j+F.length)%F.length;F.forEach((f,k)=>f.classList.toggle("on",k===fi));document.querySelectorAll("#gd118 .g8-dots i").forEach((d,k)=>d.classList.toggle("on",k===fi));const c=document.getElementById("g8cnt");if(c)c.textContent=(fi+1)+" / "+F.length;run()}
function run(){clearTimeout(timer);const pg=document.getElementById("g8pg");if(pg){pg.style.animation="none";void pg.offsetWidth;pg.style.animation=paused?"none":`g8pg ${INT}ms linear`}if(paused||frames().length<2)return;timer=setTimeout(()=>showFr(fi+1),INT)}
function paint(){const d=document.getElementById("gd118");if(!d)return;fi=0;paused=false;
 d.querySelector(".g8-body").innerHTML=slideHtml(cur);d.querySelector(".g8-body").scrollTop=0;
 d.querySelectorAll(".g8-nav button[data-c]").forEach(b=>b.classList.toggle("on",cur>=0&&S[cur].c===b.dataset.c||cur<0&&b.dataset.c==="toc"));
 d.querySelector("#g8no").textContent=cur<0?"목차":(cur+1)+" / "+S.length;run()}
window.gd118Go=i=>{cur=Math.max(-1,Math.min(S.length-1,i));paint()};
window.gd118Fr=j=>{showFr(j)};
window.gd118Pause=()=>{paused=!paused;const z=document.getElementById("g8pz");if(z){z.textContent=paused?"멈춤 · 다시 누르면 재생":"3.5초 자동 넘김 · 누르면 멈춤";z.classList.toggle("p",paused)}run()};
window.gd118Close=()=>{clearTimeout(timer);const d=document.getElementById("gd118");if(d)d.remove();document.removeEventListener("keydown",key)};
function key(e){if(!document.getElementById("gd118"))return;if(/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||""))return;
 if(e.key==="ArrowRight"||e.key==="PageDown"){e.preventDefault();gd118Go(cur+1)}else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();gd118Go(cur-1)}}
window.guide117=function(c){gd118Close();const d=document.createElement("div");d.id="gd118";d.className="g8";
 d.innerHTML=`<div class="g8-top"><b class="g8-lg">사용자 가이드</b><nav class="g8-nav"><button data-c="toc" onclick="gd118Go(-1)">목차</button>${CH.map(([c,nm])=>`<button data-c="${c}" onclick="gd118Go(${S.findIndex(x=>x.c===c)})">${esc(nm)}</button>`).join("")}</nav><span class="g8-sp"></span><span class="g8-no" id="g8no"></span><button class="g8-ar" onclick="gd118Go(${"cur"}-1)" aria-label="이전">‹</button><button class="g8-ar" onclick="gd118Go(${"cur"}+1)" aria-label="다음">›</button><button class="btn btn-secondary btn-sm" onclick="gd118Close()">닫기</button></div><div class="g8-body"></div>`;
 d.querySelectorAll(".g8-ar").forEach((b,k)=>b.onclick=()=>gd118Go(cur+(k?1:-1)));
 document.body.appendChild(d);document.addEventListener("keydown",key);
 const tm=c||(window.mgrTeamNow&&mgrTeamNow());cur=tm&&chIdx(tm)>=0&&c?S.findIndex(x=>x.c===tm):-1;paint()};
const st=document.createElement("style");st.textContent=`
.g8{position:fixed;inset:0;z-index:100001;background:var(--bg,#f5f7fb);display:flex;flex-direction:column;--g8a:#1fa9d6;--g8n:#0b1530;--g8line:var(--border,#e3e8f1);--g8bg:var(--bg-elev2,#f5f7fb)}
.g8-top{display:flex;align-items:center;gap:10px;padding:12px 24px;background:var(--bg-elev,#fff);border-bottom:1px solid var(--g8line)}
.g8-lg{font-size:16px;font-weight:800;letter-spacing:-.02em;margin-right:8px}
.g8-nav{display:flex;gap:4px;flex-wrap:wrap}.g8-nav button{all:unset;cursor:pointer;font-size:13.5px;font-weight:700;padding:7px 12px;border-radius:8px;color:var(--text-dim,#4b5563)}.g8-nav button:hover{background:var(--g8bg)}.g8-nav button.on{background:var(--g8n);color:#fff}
.g8-sp{flex:1}.g8-no{font-size:13px;font-weight:700;color:var(--text-dim);font-variant-numeric:tabular-nums;min-width:56px;text-align:right}
.g8-ar{all:unset;cursor:pointer;width:32px;height:32px;border-radius:8px;border:1px solid var(--g8line);display:grid;place-items:center;font-size:20px;color:var(--text)}.g8-ar:hover{border-color:var(--g8a)}
.g8-body{flex:1;min-height:0;overflow:auto;padding:26px 40px 30px;display:flex;flex-direction:column;max-width:1500px;width:100%;margin:0 auto;box-sizing:border-box}
.g8-k{font-size:14px;font-weight:700;letter-spacing:.04em;color:var(--g8a);display:flex;align-items:center;gap:10px}.g8-k .no{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:7px;background:var(--g8a);color:#fff;font-size:13px}
.g8-t{font-size:30px;font-weight:800;letter-spacing:-.04em;margin:10px 0 0;color:var(--text)}.g8-t em{font-style:normal;color:var(--g8a)}
.g8-lead{margin:10px 0 0;color:var(--text-dim);font-size:15px}
.g8-case{display:grid;grid-template-columns:300px 1fr;gap:22px;flex:1;min-height:520px;margin-top:20px}
.g8-info{display:flex;flex-direction:column;gap:12px}
.g8-ci{border:1px solid var(--g8line);border-radius:14px;background:var(--bg-elev,#fff);padding:13px 15px}.g8-ci .cl{font-size:12px;font-weight:800;color:var(--g8a);letter-spacing:.04em}
.g8-ci p{font-size:15px;line-height:1.55;margin:5px 0 0;font-weight:600;color:var(--text)}
.g8-ci.ask{background:var(--g8n);border-color:var(--g8n)}.g8-kn{font-size:12px;font-weight:700;color:var(--text-dim);letter-spacing:0}.g8-ci.ask .cl{color:#7fe0ff}.g8-ci.ask p{color:#e8edff;font-weight:500}
.g8-ci ul{list-style:none;margin:4px 0 0;padding:0}.g8-ci li{font-size:14px;line-height:1.45;padding:3px 0 3px 18px;position:relative;font-weight:600;color:var(--text)}.g8-ci li:before{content:"✓";position:absolute;left:0;color:#14a37f;font-weight:800}
.g8-car{position:relative;display:flex;flex-direction:column;background:var(--bg-elev,#fff);border:1px solid var(--g8line);border-radius:20px;box-shadow:0 18px 40px rgba(11,21,48,.10);overflow:hidden;cursor:pointer;min-height:0}
.g8-chd{display:flex;align-items:center;gap:9px;padding:11px 18px;background:var(--g8bg);border-bottom:1px solid var(--g8line)}.g8-chd .lv{width:9px;height:9px;border-radius:50%;background:#12a37f;box-shadow:0 0 0 4px rgba(18,163,127,.14)}.g8-chd b{font-size:14px;color:var(--text-dim);font-weight:800}.g8-chd .cnt{margin-left:auto;font-size:13px;color:var(--text-dim);font-weight:700;font-variant-numeric:tabular-nums}
.g8-frs{position:relative;flex:1;min-height:0}
.g8-fr{position:absolute;inset:0;margin:0;padding:14px 16px 10px;display:flex;flex-direction:column;gap:9px;opacity:0;transform:scale(1.015);transition:opacity .6s ease,transform .6s ease;pointer-events:none}.g8-fr.on{opacity:1;transform:none;pointer-events:auto}
.g8-shot{position:relative;flex:1;min-height:0;aspect-ratio:16/9;max-width:100%;align-self:center;border-radius:12px;background:#eef1f7;border:1px solid var(--g8line);overflow:hidden;display:flex}
.g8-shot img{flex:1;min-width:0;min-height:0;width:100%;height:100%;object-fit:contain;background:#fff}
.g8-shot .ph{display:none}.g8-shot.miss img{display:none}.g8-shot.miss .ph{display:flex;flex:1;flex-direction:column;align-items:center;justify-content:center;gap:8px;border:2px dashed #c3cce0;border-radius:12px;color:#7a86a3;background:repeating-linear-gradient(135deg,#f6f8fc,#f6f8fc 14px,#f0f3f9 14px,#f0f3f9 28px)}
.g8-fr figcaption{color:var(--text);font-size:15px;font-weight:700;padding:0 2px;display:flex;align-items:center;gap:9px}.g8-fr figcaption .fn{width:22px;height:22px;border-radius:50%;background:var(--g8n);color:#fff;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex:none}
.g8-bar{display:flex;align-items:center;gap:14px;padding:9px 18px;border-top:1px solid var(--g8line)}
.g8-dots{display:flex;gap:7px}.g8-dots i{width:9px;height:9px;border-radius:50%;background:#d5dbe8;cursor:pointer;transition:.3s}.g8-dots i.on{background:var(--g8a);width:24px;border-radius:5px}
.g8-prog{flex:1;height:3px;background:var(--g8line);border-radius:2px;overflow:hidden}.g8-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#1fa9d6,#4f6bed)}
@keyframes g8pg{from{width:0}to{width:100%}}
.g8-bar .pz{font-size:12px;color:var(--text-dim);font-weight:600}.g8-bar .pz.p{color:#d08a00}
.g8-toc{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px;margin-top:24px}
.g8-tc{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:6px;padding:18px 20px;border-radius:14px;border:1px solid var(--g8line);background:var(--bg-elev,#fff);transition:border-color .15s,transform .15s}.g8-tc:hover{border-color:var(--g8a);transform:translateY(-2px)}
.g8-tc .no{width:26px;height:26px;border-radius:7px;background:var(--g8n);color:#fff;font-size:13px;font-weight:800;display:grid;place-items:center}.g8-tc b{font-size:18px;font-weight:800;color:var(--text)}.g8-tc span:not(.no){font-size:13.5px;color:var(--text-dim);line-height:1.5}.g8-tc em{font-style:normal;font-size:13px;font-weight:700;color:var(--g8a);margin-top:4px}
.g8-tc.mine{border-color:var(--g8a);box-shadow:0 0 0 3px color-mix(in srgb,#1fa9d6 18%,transparent)}
:root[data-theme="dark"] .g8{--g8n:#16264d}:root[data-theme="dark"] .g8-shot{background:#0d1421}
@media(max-width:900px){.g8-case{grid-template-columns:1fr}.g8-body{padding:18px}.g8-car{min-height:420px}}`;document.head.appendChild(st);
})();
