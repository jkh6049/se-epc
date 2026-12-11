// ===================== 개인 계정 (2026-12-11) =====================
// 건호 12/11: 시스템 안에서 계정 발급(사번처럼 ID 부여) · 로그인한 계정의 소속 팀 화면으로 바로 들어감
//  서버 = worker (users 표: ID·이름·직급·소속·승인 권한·관리자) · 발급·초기화는 /admin · 화면 권한은 '보이는 범위'만 나눔(막지 않음)
//  작성자 = 로그인 계정 이름 (진행사항·답글·양식·승인 기록) · 승인 권한 = 계정의 '승인 권한'
(function(){
"use strict";
window.ACC=null;let PEOPLE=[],ADMU=null;
window.accPeople=()=>PEOPLE;
const TN={exec:"대표·임원진",sales:"영업",support:"사업지원",pm:"사업관리",admin:"관리자"};
window.accTeamName=t=>TN[t]||"";
const j=async(u,o)=>{const r=await fetch(u,Object.assign({cache:"no-store",credentials:"same-origin"},o||{}));const x=await r.json().catch(()=>({}));if(!r.ok)throw new Error(x.error||("HTTP "+r.status));return x};

// ---- 오른쪽 위 계정 버튼
function paint(){const tb=document.querySelector(".tb-right");if(!tb)return;let b=document.getElementById("acc117");
 if(!b){tb.insertAdjacentHTML("afterbegin",'<div class="acc117-w"><button class="acc117" id="acc117" onclick="toggleMenu(\'acc117m\')"></button><div class="menu-pop" id="acc117m"></div></div>');b=document.getElementById("acc117")}
 const a=ACC;if(!a){b.parentElement.style.display="none";return}b.parentElement.style.display="";
 b.innerHTML=a.uid?`<i>${esc((a.name||"?").slice(0,1))}</i><span><b>${esc(a.name)}</b><em>${esc(TN[a.team]||a.pos||"")}</em></span>`:'<i>공</i><span><b>공용 접속</b><em>계정 아님</em></span>';
 document.getElementById("acc117m").innerHTML=a.uid?`<div class="acc117-h"><b>${esc(a.name)} ${esc(a.pos||"")}</b><span>${esc(a.uid)} · ${esc(TN[a.team]||"소속 미지정")}${a.ap?" · 승인 권한":""}${a.admin?" · 관리자":""}</span></div>
 ${a.team&&a.team!=="admin"?`<button onclick="closeMenus();acc117Home()">내 화면 (${esc(TN[a.team])})</button>`:""}<button onclick="closeMenus();goFirst116()">첫 화면 (보기 선택)</button>
 <button onclick="location.href='/account?next='+encodeURIComponent(location.pathname+location.hash)">비밀번호 변경</button>${a.admin?`<button onclick="window.open('/admin','_blank')">계정 발급·관리 (/admin)</button>`:""}<button onclick="location.href='/logout'">로그아웃</button>`
 :`<div class="acc117-h"><b>공용 비밀번호 접속</b><span>기록이 '(공용)'으로 남음</span></div><button onclick="location.href='/logout'">로그아웃 → 계정으로 로그인</button>`}
window.acc117Home=function(){const t=ACC&&ACC.team;if(!t)return;try{if(curTab!=="home")switchTab("home")}catch(e){}if(t==="exec")mgrRole("exec");else if(t==="admin")mgrRole(null);else mgrRole("staff",t)};

async function load(){let m;try{m=await j("/api/me")}catch(e){return}
 ACC=m.uid?m:(m.shared?{shared:true}:null);window.ACC=ACC;
 if(ACC&&ACC.uid){const f=settings.formMe||{};if(f.name!==m.name||(f.pos||"")!==(m.pos||"")){settings.formMe=Object.assign({},f,{name:m.name,pos:m.pos||""});try{save()}catch(e){}}
  // 이 탭에서 처음 들어오면 계정 소속 화면으로 (이후 로고·첫 화면에서 다른 팀 화면도 볼 수 있음)
  let routed=null;try{routed=sessionStorage.getItem("epc-acc117")}catch(e){}
  if(routed!==ACC.uid){try{sessionStorage.setItem("epc-acc117",ACC.uid)}catch(e){}acc117Home()}}
 try{PEOPLE=(await j("/api/people")).rows||[]}catch(e){PEOPLE=[]}
 paint();try{if(curTab==="home")renderHome();if(curTab==="ap117"&&window.ap117Render)ap117Render()}catch(e){}}

// ---- 내 정보: 계정이면 이름·직급은 계정 값 (수정은 관리자 / 비밀번호는 내 계정)
try{const _me=meEdit;meEdit=function(){if(!ACC||!ACC.uid)return _me.apply(this,arguments);const m=settings.formMe||{};
 v15Modal(`<h2>내 정보</h2><div class="hint" style="margin:-4px 0 12px">로그인 계정 기준 · 진행사항·답글·양식·승인 기록에 이 이름으로 남음</div>
 <div class="form-grid"><div class="form-row"><label>ID</label><input value="${esc(ACC.uid)}" readonly></div><div class="form-row"><label>이름 · 직급 · 소속</label><input value="${esc(ACC.name+" "+(ACC.pos||"")+" · "+(TN[ACC.team]||"소속 미지정"))}" readonly></div></div>
 <div class="form-grid"><div class="form-row"><label>부서</label><input id="meD" value="${esc(m.dept||"")}"></div><div class="form-row"><label>연락처</label><input id="meT" value="${esc(m.tel||"")}"></div></div>
 <div class="hint">이름·소속 수정은 관리자 · 비밀번호는 <a href="/account?next=/">비밀번호 변경</a></div>
 <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal('v15Backdrop')">닫기</button><button class="btn" onclick="settings.formMe=Object.assign(settings.formMe||{},{dept:$('meD').value.trim(),tel:$('meT').value.trim()});save();closeModal('v15Backdrop');toast('내 정보 저장')">저장</button></div>`)}}catch(e){}

// ---- 관리자 화면(첫 화면 4번째 카드): 계정이 있으면 사용자 표 = 서버 계정 (소속·승인 권한 바로 수정)
const TSO=[["","-"],["sales","영업"],["support","사업지원"],["pm","사업관리"],["exec","대표·임원진"],["admin","관리자"]];
window.acc117AdmHtml=function(){if(!ACC||!ACC.uid)return"";if(!ACC.admin)return`<div class="adm117-i"><b>권한</b><span>관리자 계정만 계정·권한을 바꿀 수 있음 (지금: ${esc(ACC.name)})</span></div>`;
 if(!ADMU){j("/api/admin/users").then(x=>{ADMU=x.rows||[];const m=document.getElementById("adm117");if(m&&window.adm117Paint)adm117Paint()}).catch(e=>{ADMU=[];});return`<div class="adm117-em">계정 목록 불러오는 중…</div>`}
 return`<div class="adm117-tw"><table class="adm117-t"><thead><tr><th>ID</th><th>이름 · 직급</th><th style="width:20%">소속 <span class="hint">로그인 첫 화면</span></th><th class="c" style="width:12%">승인 권한</th><th style="width:14%">상태</th></tr></thead><tbody>
 ${ADMU.map(u=>`<tr><td class="mono">${esc(u.uid)}</td><td>${esc(u.name)} ${esc(u.pos||"")}${u.admin?' <span class="ap117-b">관리자</span>':""}</td>
 <td><select class="ms-in" onchange="acc117Set('${u.uid}',{team:this.value})">${TSO.map(x=>`<option value="${x[0]}" ${(u.team||"")===x[0]?"selected":""}>${x[1]}</option>`).join("")}</select></td>
 <td class="c"><label class="adm117-sw"><input type="checkbox" ${u.ap?"checked":""} onchange="acc117Set('${u.uid}',{ap:this.checked})"><span></span></label></td>
 <td>${!u.active?'<span class="ap117-b n">꺼짐</span>':u.m?'<span class="ap117-b w">첫 로그인 전</span>':'<span class="ap117-b y">사용 중</span>'}</td></tr>`).join("")||`<tr><td colspan="5" class="adm117-em">발급한 계정 없음</td></tr>`}</tbody></table></div>
 <div class="hint" style="margin-top:8px">계정 발급·비밀번호 초기화·끄기는 <a href="/admin" target="_blank" rel="noopener">계정 관리 화면(/admin)</a> · 소속·승인 권한은 여기서 바로 저장</div>`};
window.acc117Set=async function(uid,o){try{await j("/api/admin/user-set",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(Object.assign({uid},o))});ADMU=null;toast("계정 수정 저장");
 if(ACC&&uid===ACC.uid)load();else{try{PEOPLE=(await j("/api/people")).rows||[]}catch(e){}}if(window.adm117Paint)adm117Paint()}catch(e){alert(e.message)}};
window.acc117AdmReset=()=>{ADMU=null};

const st=document.createElement("style");st.textContent=`
.acc117-w{position:relative}.acc117{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:8px;height:34px;padding:0 10px 0 4px;border-radius:99px;border:1px solid var(--border);background:var(--bg-elev)}.acc117:hover{background:var(--bg-elev2)}
.acc117 i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:12.5px;background:var(--accent,#2563eb);color:#fff}
.acc117 span{display:flex;flex-direction:column;line-height:1.1}.acc117 b{font-size:12.5px;white-space:nowrap}.acc117 em{font-style:normal;font-size:10.5px;color:var(--text-dim);white-space:nowrap}
#acc117m{right:0;left:auto;min-width:230px}#acc117m button{display:block;width:100%;text-align:left}.acc117-h{padding:8px 12px 10px;border-bottom:1px solid var(--border);margin-bottom:4px}.acc117-h b{display:block;font-size:13.5px}.acc117-h span{font-size:12px;color:var(--text-dim)}
.adm117 .mono{font-family:Consolas,monospace;font-size:12.5px}`;document.head.appendChild(st);
load();
})();
