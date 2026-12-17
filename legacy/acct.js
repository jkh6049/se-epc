// ===================== 개인 계정 (2026-12-11) =====================
// 건호 12/11: 시스템 안에서 계정 발급(사번처럼 ID 부여) · 로그인한 계정의 소속 팀 화면으로 바로 들어감
//  서버 = worker (users 표: ID·이름·직급·소속·승인 권한·관리자) · 발급·초기화는 /admin · 화면 권한은 '보이는 범위'만 나눔(막지 않음)
//  작성자 = 로그인 계정 이름 (진행사항·답글·양식·승인 기록) · 승인 권한 = 계정의 '승인 권한'
(function(){
"use strict";
window.ACC=null;let PEOPLE=[],ADMU=null;
window.accPeople=()=>PEOPLE;
const TN={exec:"대표·임원진",sales:"영업",support:"사업지원",pm:"사업관리",guide:"가이드",admin:"관리자"};
window.accTeamName=t=>TN[t]||"";
const j=async(u,o)=>{const r=await fetch(u,Object.assign({cache:"no-store",credentials:"same-origin"},o||{}));const x=await r.json().catch(()=>({}));if(!r.ok)throw new Error(x.error||("HTTP "+r.status));return x};

// ---- 오른쪽 위 계정 버튼
function paint(){const tb=document.querySelector(".tb-right");if(!tb)return;let b=document.getElementById("acc117");
 if(!b){tb.insertAdjacentHTML("afterbegin",'<div class="acc117-w"><button class="acc117" id="acc117" onclick="toggleMenu(\'acc117m\')"></button><div class="menu-pop" id="acc117m"></div></div>');b=document.getElementById("acc117")}
 const a=ACC;if(!a){b.parentElement.style.display="none";return}b.parentElement.style.display="";
 b.innerHTML=a.uid?`<i>${esc((a.name||"?").slice(0,1))}</i><span><b>${esc(a.name)}</b><em>${esc(a.pos||"")}</em></span>`:'<i>공</i><span><b>공용 접속</b><em>계정 아님</em></span>';
 document.getElementById("acc117m").innerHTML=a.uid?`<div class="acc117-h"><b>${esc(a.name)} ${esc(a.pos||"")}</b><span>${esc(a.uid)} · ${esc((a.perm||[]).map(x=>TN[x]||x).join("·")||"화면 권한 없음")}${a.ap?" · 승인 권한":""}${a.admin?" · 관리자":""}</span></div>
<button onclick="closeMenus();goFirst116()">첫 화면 (보기 선택)</button>
 <button onclick="location.href='/account?next='+encodeURIComponent(location.pathname+location.hash)">비밀번호 변경</button>${a.admin?`<button onclick="window.open('/admin','_blank')">계정 발급·관리 (/admin)</button>`:""}<button onclick="location.href='/logout'">로그아웃</button>`
 :`<div class="acc117-h"><b>공용 비밀번호 접속</b><span>기록이 '(공용)'으로 남음</span></div><button onclick="location.href='/logout'">로그아웃 → 계정으로 로그인</button>`}
// ---- 카드 권한 (12/11 건호): 카드마다 권한 있는 계정만 · 없으면 '권한이 없습니다 — 관리자(정건호 대리)에게 문의'
const CN={exec:"대표·임원진",sales:"영업",support:"사업지원",pm:"사업관리",guide:"사용자 가이드",admin:"관리자"};
const can=c=>{if(!ACC||!ACC.uid)return true;if(c==="admin")return!!ACC.admin;return(ACC.perm||[]).includes(c)};
window.acc117Can=can;
function deny(c){let d=document.getElementById("dn117");if(d)d.remove();d=document.createElement("div");d.id="dn117";d.className="dn117";
 d.innerHTML=`<div class="dn117-b" role="alertdialog"><div class="dn117-i">!</div><b>권한이 없습니다</b><p>'${CN[c]||c}' 화면 권한이 없는 계정입니다 (${esc(ACC.name)} · ${esc(ACC.uid)}).<br>관리자(정건호 대리)에게 문의하세요.</p>
 <div class="dn117-f"><button class="btn btn-secondary" onclick="document.getElementById('dn117').remove()">닫기</button><button class="btn" onclick="location.href='/logout?card=${c}'">다른 계정으로 로그인</button></div></div>`;document.body.appendChild(d)}
function enter(c){if(c==="exec")mgrRole("exec");else if(c==="sales"||c==="support"||c==="pm")mgrRole("staff",c);else if(c==="guide"){if(window.guide117)guide117()}else if(c==="admin"){if(window.adm117)adm117()}}
let ready=null;
window.card117=async function(c){try{await ready}catch(e){}if(!can(c)){deny(c);return}enter(c)};

async function load(){let m;try{m=await j("/api/me")}catch(e){return}
 ACC=m.uid?m:(m.shared?{shared:true}:null);window.ACC=ACC;
 if(ACC&&ACC.uid){const f=settings.formMe||{};if(f.name!==m.name||(f.pos||"")!==(m.pos||"")){settings.formMe=Object.assign({},f,{name:m.name,pos:m.pos||""});try{save()}catch(e){}}
  // 지금 화면이 이 계정 권한 밖이면(다른 계정이 쓰던 탭 등) 첫 화면으로
  const k=window.mgrTeamNow&&mgrTeamNow();if(k&&!can(k)){mgrRole(null);deny(k)}}
 const c0=window.__card117;window.__card117=null;if(c0==="guide"||c0==="admin")setTimeout(()=>card117(c0),0);
 try{PEOPLE=(await j("/api/people")).rows||[]}catch(e){PEOPLE=[]}
 paint();try{if(curTab==="ap117"&&window.ap117Render)ap117Render()}catch(e){}}

// ---- 내 정보: 계정이면 이름·직급은 계정 값 (수정은 관리자 / 비밀번호는 내 계정)
try{const _me=meEdit;meEdit=function(){if(!ACC||!ACC.uid)return _me.apply(this,arguments);const m=settings.formMe||{};
 v15Modal(`<h2>내 정보</h2><div class="hint" style="margin:-4px 0 12px">로그인 계정 기준 · 진행사항·답글·양식·승인 기록에 이 이름으로 남음</div>
 <div class="form-grid"><div class="form-row"><label>ID</label><input value="${esc(ACC.uid)}" readonly></div><div class="form-row"><label>이름 · 직급 · 화면 권한</label><input value="${esc(ACC.name+" "+(ACC.pos||"")+" · "+((ACC.perm||[]).map(x=>TN[x]||x).join("·")||"화면 권한 없음"))}" readonly></div></div>
 <div class="form-grid"><div class="form-row"><label>부서</label><input id="meD" value="${esc(m.dept||"")}"></div><div class="form-row"><label>연락처</label><input id="meT" value="${esc(m.tel||"")}"></div></div>
 <div class="hint">이름·소속 수정은 관리자 · 비밀번호는 <a href="/account?next=/">비밀번호 변경</a></div>
 <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal('v15Backdrop')">닫기</button><button class="btn" onclick="settings.formMe=Object.assign(settings.formMe||{},{dept:$('meD').value.trim(),tel:$('meT').value.trim()});save();closeModal('v15Backdrop');toast('내 정보 저장')">저장</button></div>`)}}catch(e){}

// ---- 관리자 화면(첫 화면 4번째 카드): 계정이 있으면 사용자 표 = 서버 계정 (소속·승인 권한 바로 수정)
const PM=[["exec","대표·임원진"],["sales","영업"],["support","사업지원"],["pm","사업관리"],["guide","가이드"]];
window.acc117AdmHtml=function(){if(!ACC||!ACC.uid)return"";if(!ACC.admin)return`<div class="adm117-i"><b>권한</b><span>관리자 계정만 계정·권한을 바꿀 수 있음 (지금: ${esc(ACC.name)})</span></div>`;
 if(!ADMU){j("/api/admin/users").then(x=>{ADMU=x.rows||[];const m=document.getElementById("adm117");if(m&&window.adm117Paint)adm117Paint()}).catch(e=>{ADMU=[];});return`<div class="adm117-em">계정 목록 불러오는 중…</div>`}
 return`<div class="adm117-tw"><table class="adm117-t"><thead><tr><th>ID</th><th>이름 · 직급</th><th>화면 권한 <span class="hint">첫 화면 카드</span></th><th class="c" style="width:12%">승인 권한</th><th style="width:14%">상태</th></tr></thead><tbody>
 ${ADMU.map(u=>`<tr><td class="mono">${esc(u.uid)}</td><td>${esc(u.name)} ${esc(u.pos||"")}${u.admin?' <span class="ap117-b">관리자</span>':""}</td>
 <td class="acc117-pm">${PM.map(x=>`<label><input type="checkbox" data-u="${u.uid}" value="${x[0]}" ${(u.perm||"").split(",").includes(x[0])?"checked":""} onchange="acc117Perm('${u.uid}')">${x[1]}</label>`).join("")}${u.admin?'<label class="on">관리자</label>':""}</td>
 <td class="c"><label class="adm117-sw"><input type="checkbox" ${u.ap?"checked":""} onchange="acc117Set('${u.uid}',{ap:this.checked})"><span></span></label></td>
 <td>${!u.active?'<span class="ap117-b n">꺼짐</span>':u.m?'<span class="ap117-b w">첫 로그인 전</span>':'<span class="ap117-b y">사용 중</span>'}</td></tr>`).join("")||`<tr><td colspan="5" class="adm117-em">발급한 계정 없음</td></tr>`}</tbody></table></div>
 <div class="hint" style="margin-top:8px">계정 발급·비밀번호 초기화·끄기는 <a href="/admin" target="_blank" rel="noopener">계정 관리 화면(/admin)</a> · 소속·승인 권한은 여기서 바로 저장</div>`};
window.acc117Set=async function(uid,o){try{await j("/api/admin/user-set",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(Object.assign({uid},o))});ADMU=null;toast("계정 수정 저장");
 if(ACC&&uid===ACC.uid)load();else{try{PEOPLE=(await j("/api/people")).rows||[]}catch(e){}}if(window.adm117Paint)adm117Paint()}catch(e){alert(e.message)}};
window.acc117Perm=uid=>acc117Set(uid,{perm:[...document.querySelectorAll('#adm117 input[data-u="'+uid+'"]:checked')].map(i=>i.value).join(",")});
window.acc117AdmReset=()=>{ADMU=null};

const st=document.createElement("style");st.textContent=`
.acc117-w{position:relative}.acc117{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:8px;height:34px;padding:0 10px 0 4px;border-radius:99px;border:1px solid var(--border);background:var(--bg-elev)}.acc117:hover{background:var(--bg-elev2)}
.acc117 i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:12.5px;background:var(--accent,#2563eb);color:#fff}
.acc117 span{display:flex;flex-direction:column;line-height:1.1}.acc117 b{font-size:12.5px;white-space:nowrap}.acc117 em{font-style:normal;font-size:10.5px;color:var(--text-dim);white-space:nowrap}
#acc117m{right:0;left:auto;min-width:230px}#acc117m button{display:block;width:100%;text-align:left}.acc117-h{padding:8px 12px 10px;border-bottom:1px solid var(--border);margin-bottom:4px}.acc117-h b{display:block;font-size:13.5px}.acc117-h span{font-size:12px;color:var(--text-dim)}
.acc117-pm{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:12.5px}.acc117-pm label{display:inline-flex;gap:3px;align-items:center;white-space:nowrap}.acc117-pm label.on{color:var(--accent,#2563eb);font-weight:700}
.dn117{position:fixed;inset:0;z-index:100001;background:rgba(10,15,25,.5);display:grid;place-items:center;padding:16px}.dn117-b{width:min(420px,100%);background:var(--bg-elev);border:1px solid var(--border);border-radius:16px;padding:26px 24px 18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35)}
.dn117-i{width:46px;height:46px;border-radius:50%;margin:0 auto 12px;display:grid;place-items:center;font-weight:900;font-size:22px;color:var(--danger,#dc2626);background:color-mix(in srgb,var(--danger,#dc2626) 13%,transparent)}.dn117-b b{font-size:18px}.dn117-b p{color:var(--text-dim);font-size:13.5px;line-height:1.6;margin:8px 0 16px}.dn117-f{display:flex;gap:8px;justify-content:center}
.adm117 .mono{font-family:Consolas,monospace;font-size:12.5px}`;document.head.appendChild(st);
ready=load();
// 부팅 가림막 걷기: 계정 확인 + 홈 마무리 그림(150ms 뒤 덧그림)까지 끝난 뒤 한 번에
// 12/11 QA: 오른쪽 아래 '실시간 연결 · 접속 N명'은 관리자만 (연결이 끊겼을 때 경고는 모두에게)
ready.finally(()=>{if(!(window.ACC&&ACC.admin)&&!document.getElementById("lp117")){const st=document.createElement("style");st.id="lp117";st.textContent="#livePill.on{display:none!important}";document.head.appendChild(st)}});
ready.finally(()=>setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove("boot117"))),260));
})();

// ===================== 현장 상세 탭 읽기 전용 (2026-12-16) =====================
// 건호 12/16: 탭은 모든 팀이 열람 · 수정은 담당 팀만. 담당이 아니면 입력 칸·수정 버튼이 잠기고 위에 안내가 뜸
//  기준 = 계정의 화면 권한(perm) · 관리자·공용 접속은 제한 없음
//  건호 12/16(2차): 대표·임원진은 읽기 전용(팀 권한이 같이 있으면 그 팀 기준) · Task·진행사항은 세 팀 모두 · 위쪽 단계 선택·종료 처리도 팀 권한이 없으면 잠금
//  담당 표를 바꾸려면 아래 RO 만 고침
(function(){
"use strict";
const ALL=["sales","support","pm"];
const RO={overview:ALL,task:ALL,req:ALL,memo:ALL,deal:["sales","support"],bill:["pm","support"],pay:["pm","support"],cost:["pm","support"],vch:["pm","support"],
 docs:["support"],sites:["support"],ms:["pm"],sched:["pm"],daily:["pm"],claim:["pm"]};
const TN={sales:"영업",support:"사업지원",pm:"사업관리",exec:"대표·임원진"};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
window.tabRo118=function(tab){const a=window.ACC,t=RO[tab]||ALL;if(!a||!a.uid||a.admin)return null;const pm=a.perm||[];if(t.some(x=>pm.includes(x)))return null;return t};
// 위쪽(탭 밖) 단계 선택 · 종료 처리: 세 팀 권한이 하나도 없으면(대표·임원진만) 잠금
function headLock(){const a=window.ACC,lock=!!(a&&a.uid&&!a.admin&&!ALL.some(x=>(a.perm||[]).includes(x)));["dStageSel","dCloseBtn"].forEach(id=>{const e=document.getElementById(id);if(!e)return;if(lock&&!e.disabled){e.disabled=true;e.dataset.ro="1";e.title="읽기 전용"}else if(!lock&&e.dataset.ro){e.disabled=false;delete e.dataset.ro;e.title=""}})}
const VIEW=/(filter|flt|search|find|view|sort|tab|page|year|month|range|mode|show|toggle|fold|open|sec|pick|zoom|scale)/i;
const EDIT=/^\s*[+＋]|추가|삭제|지우|저장|수정|편집|등록|올리기|업로드|요청하기|승인 요청|취소|완료|처리|맞추기|끊기|불러오기|반영|적용|초기화|복원|되돌|변경|발행|생성|만들기|확정|해제|연결|값으로|채우기|입력|비우|×|✕|✎/;
const KEEP=/보기|받기|열기|내려받기|다운로드|미리|출력|인쇄|닫기|펼치|접기|이력|내역|엑셀 내려|미완료만/;
// 버튼이 아닌데 누르면 수정 창·파일 선택이 열리는 것 (행 클릭 등)
const OPENS=/Modal$|^\$$|^edit|^del|^add|^rm|^set/i;
let busy=false;
function apply(){const c=document.getElementById("dContent");if(!c)return;let b=document.getElementById("ro118");
 try{headLock()}catch(e){}
 const tab=typeof detailTab==="string"?detailTab:"",t=c.offsetParent?tabRo118(tab):null;
 if(!t){if(b)b.remove();return}
 const a=window.ACC,mine=(a.perm||[]).map(x=>TN[x]||"").filter(Boolean).join("·")||"없음",txt=`<b>읽기 전용</b><span>수정 담당: ${esc(t.map(x=>TN[x]).join("·"))} · 내 권한: ${esc(mine)} · 내용은 모두 볼 수 있습니다</span>`;
 busy=true;
 try{if(!b){b=document.createElement("div");b.id="ro118";b.className="ro118";c.parentNode.insertBefore(b,c)}if(b.dataset.k!==tab+mine){b.innerHTML=txt;b.dataset.k=tab+mine}
  c.querySelectorAll("input,select,textarea").forEach(e=>{if(e.disabled||e.dataset.ro)return;const h=(e.getAttribute("onchange")||"")+(e.getAttribute("oninput")||"")+(e.getAttribute("onkeyup")||"");
   if(e.type==="search"||(h&&VIEW.test(h.split("(")[0])))return;e.disabled=true;e.dataset.ro="1"});
  c.querySelectorAll("button,[contenteditable='true'],[draggable='true']").forEach(e=>{if(e.dataset.ro)return;
   if(e.tagName!=="BUTTON"){e.dataset.ro="1";e.removeAttribute("contenteditable");e.removeAttribute("draggable");return}
   if(e.disabled)return;const s=(e.textContent||"")+" "+(e.title||"")+" "+(e.getAttribute("aria-label")||"");if(EDIT.test(s)&&!KEEP.test(s)){e.disabled=true;e.dataset.ro="1";e.title="읽기 전용 — 담당 팀만 수정"}})}
 finally{setTimeout(()=>{busy=false},0)}}
let tm=0;const later=()=>{clearTimeout(tm);tm=setTimeout(apply,40)};
function boot(){const c=document.getElementById("dContent");if(!c)return;new MutationObserver(()=>{if(!busy)later()}).observe(c,{childList:true,subtree:true});
 c.addEventListener("click",ev=>{if(!tabRo118(typeof detailTab==="string"?detailTab:""))return;const e=ev.target.closest&&ev.target.closest("[onclick]");if(!e||!c.contains(e)||e.tagName==="BUTTON")return;
  if(OPENS.test((e.getAttribute("onclick")||"").split("(")[0].trim())){ev.stopPropagation();ev.preventDefault();try{toast("읽기 전용 — 이 탭은 담당 팀만 수정합니다")}catch(x){}}},true);
 ["drop","dragover"].forEach(k=>c.addEventListener(k,ev=>{if(tabRo118(typeof detailTab==="string"?detailTab:"")){ev.stopPropagation();ev.preventDefault()}},true));
 const tb=document.getElementById("dTabs");if(tb)tb.addEventListener("click",later);later()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
try{const _r=renderDetail;renderDetail=function(){const r=_r.apply(this,arguments);try{apply()}catch(e){console.error("[ro118]",e)}return r}}catch(e){}
const st=document.createElement("style");st.id="ro118-css";st.textContent=`
.ro118{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin:0 0 12px;padding:10px 14px;border:1px solid color-mix(in srgb,var(--warning) 45%,var(--border));background:color-mix(in srgb,var(--warning) 9%,var(--surface));border-radius:10px;font-size:13px}
.ro118 b{color:var(--warning);font-weight:800}.ro118 span{color:var(--text-dim)}
#dContent [data-ro]:disabled,#dStageSel[data-ro],#dCloseBtn[data-ro]{cursor:not-allowed;opacity:.72}
`;document.head.appendChild(st);
})();
