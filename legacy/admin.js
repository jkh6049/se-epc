// ===================== 관리자 화면 (2026-12-11) =====================
// 첫 화면 4번째 카드 · 사용자·권한 표(이름·소속·승인 권한) · 이익률 기준 · 데이터 관리(/admin) 바로가기
// 개인 계정 로그인 전 단계: 이 표가 나중에 계정 목록이 됨 · 지금은 화면 구분과 승인 권한 표시에만 씀 (막는 기능 아님)
// 저장 = 공유 설정 settings.adm117 (모든 사용자에게 같음)
(function(){
"use strict";
const ORG=["대표·임원진","영업","사업지원","사업관리","기타"];
const A=()=>{settings.adm117=settings.adm117||{users:[],minRate:8};const a=settings.adm117;a.users=a.users||[];return a};
let draft=null;
function close(){const m=document.getElementById("adm117");if(m)m.remove();draft=null}
function row(u,i){return`<tr><td><input class="ms-in" value="${esc(u.name||"")}" placeholder="예: 홍길동" oninput="adm117U(${i},'name',this.value)"></td>
 <td><input class="ms-in" value="${esc(u.pos||"")}" placeholder="직위" oninput="adm117U(${i},'pos',this.value)"></td>
 <td><select class="ms-in" onchange="adm117U(${i},'org',this.value)">${ORG.map(o=>`<option ${o===(u.org||"")?"selected":""}>${o}</option>`).join("")}</select></td>
 <td class="c"><label class="adm117-sw"><input type="checkbox" ${u.ap?"checked":""} onchange="adm117U(${i},'ap',this.checked)"><span></span></label></td>
 <td><input class="ms-in" value="${esc(u.note||"")}" placeholder="비고" oninput="adm117U(${i},'note',this.value)"></td>
 <td class="c"><button class="btn-icon ms63-x" title="삭제" onclick="adm117Del(${i})">×</button></td></tr>`}
const accOn=()=>!!(window.ACC&&ACC.uid&&window.acc117AdmHtml);
function body(){const d=draft,me=meName()||"";
 if(accOn())return`<div class="adm117-b" role="dialog" aria-modal="true"><div class="adm117-h"><div><div class="adm117-e">ADMIN</div><b>관리자</b></div><button class="btn-icon" onclick="adm117Close()">×</button></div>
 <section><div class="adm117-sh"><b>계정 · 권한</b><span class="hint">로그인하면 소속 팀 화면으로 바로 · 승인 권한이 있는 계정만 개요서 승인·반려</span></div>${acc117AdmHtml()}</section>
 <section><div class="adm117-sh"><b>기준값</b></div><label class="adm117-f"><span>개요서 이익률 기준 (%)</span><input class="ms-in" type="number" step="0.5" value="${esc(d.minRate)}" oninput="adm117R(this.value)"><em>개요서에 '기준 이상/미달'로 참고 표시 · 승인을 막지 않음</em></label></section>${window.gt119Adm?gt119Adm():""}
 <section><div class="adm117-sh"><b>데이터</b></div><div class="adm117-i"><b>데이터 관리</b><span>백업·복원·휴지통·계정 발급 · <a href="/admin" target="_blank" rel="noopener">관리 화면 열기</a></span></div></section>
 <div class="adm117-ft"><button class="btn btn-secondary" onclick="adm117Close()">닫기</button><button class="btn" onclick="adm117Save()">기준값 저장</button></div></div>`;
 return`<div class="adm117-b" role="dialog" aria-modal="true"><div class="adm117-h"><div><div class="adm117-e">ADMIN</div><b>관리자</b></div><button class="btn-icon" onclick="adm117Close()">×</button></div>
 <section><div class="adm117-sh"><b>사용자 · 권한</b><span class="hint">승인 권한이 있는 이름만 개요서 [승인]을 기록할 수 있음 · 비워 두면 누구나</span></div>
 <div class="adm117-tw"><table class="adm117-t"><thead><tr><th style="width:22%">이름</th><th style="width:14%">직위</th><th style="width:18%">소속</th><th style="width:12%" class="c">승인 권한</th><th>비고</th><th style="width:40px"></th></tr></thead>
 <tbody>${d.users.map(row).join("")||`<tr><td colspan="6" class="adm117-em">등록된 사용자 없음</td></tr>`}</tbody></table></div>
 <button class="btn btn-secondary btn-sm" style="margin-top:8px" onclick="adm117Add()">+ 사용자 추가</button>
 <div class="hint" style="margin-top:8px">지금 이 브라우저의 사용자 이름: <b>${esc(me||"미설정")}</b> (오른쪽 위 설정) · 승인 기록은 이 이름으로 남음</div></section>
 <section><div class="adm117-sh"><b>기준값</b></div><label class="adm117-f"><span>개요서 이익률 기준 (%)</span><input class="ms-in" type="number" step="0.5" value="${esc(d.minRate)}" oninput="adm117R(this.value)"><em>개요서에 '기준 이상/미달'로 참고 표시 · 승인을 막지 않음</em></label></section>${window.gt119Adm?gt119Adm():""}
 <section><div class="adm117-sh"><b>계정 · 데이터</b></div>
 <div class="adm117-i"><b>로그인</b><span>지금은 공용 비밀번호 로그인 · 개인 계정(아이디·비밀번호·역할) 도입 시 위 사용자 표가 계정 목록이 됨</span></div>
 <div class="adm117-i"><b>데이터 관리</b><span>백업·복원·휴지통 · <a href="/admin" target="_blank" rel="noopener">데이터 관리 화면 열기</a></span></div></section>
 <div class="adm117-ft"><button class="btn btn-secondary" onclick="adm117Close()">취소</button><button class="btn" onclick="adm117Save()">저장</button></div></div>`}
function paint(){const m=document.getElementById("adm117");if(m)m.innerHTML=body()}window.adm117Paint=paint;
window.adm117=function(){try{window.acc117AdmReset&&acc117AdmReset()}catch(e){}const a=A();draft={users:JSON.parse(JSON.stringify(a.users)),minRate:a.minRate||8};close();draft={users:JSON.parse(JSON.stringify(a.users)),minRate:a.minRate||8};
 const m=document.createElement("div");m.id="adm117";m.className="adm117";document.body.appendChild(m);paint()};
window.adm117Close=close;
window.adm117U=(i,k,v)=>{if(draft&&draft.users[i])draft.users[i][k]=typeof v==="string"?v:v;if(k==="ap")paint()};
window.adm117Add=()=>{draft.users.push({name:"",pos:"",org:"사업관리",ap:false,note:""});paint();const ins=document.querySelectorAll("#adm117 tbody tr:last-child input");if(ins[0])ins[0].focus()};
window.adm117Del=i=>{draft.users.splice(i,1);paint()};
window.adm117R=v=>{draft.minRate=v};
window.adm117Save=function(){const a=A();if(!accOn())a.users=draft.users.map(u=>({name:String(u.name||"").trim(),pos:String(u.pos||"").trim(),org:u.org||"",ap:!!u.ap,note:String(u.note||"").trim()})).filter(u=>u.name);a.minRate=Number(draft.minRate)>0?Number(draft.minRate):8;
 save();close();try{toast("관리자 설정 저장")}catch(e){}try{if(typeof detailId!=="undefined"&&detailId)renderDetail()}catch(e){}};

const st=document.createElement("style");st.textContent=`
.adm117{position:fixed;inset:0;z-index:1000;background:rgba(10,15,25,.45);display:grid;place-items:center;padding:16px}
.adm117-b{width:min(860px,100%);max-height:90vh;overflow:auto;background:var(--bg-elev);border:1px solid var(--border);border-radius:14px;padding:18px 22px;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.adm117-h{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px}.adm117-h b{font-size:20px;font-weight:800}.adm117-e{font-size:11px;font-weight:700;letter-spacing:.14em;color:var(--text-dim)}
.adm117 section{border-top:1px solid var(--border);padding:14px 0}.adm117-sh{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin-bottom:8px}.adm117-sh b{font-size:14.5px}
.adm117-tw{overflow-x:auto}.adm117-t{width:100%;border-collapse:separate;border-spacing:0}.adm117-t th{font-size:12px;color:var(--text-dim);text-align:left;padding:6px;border-bottom:1px solid var(--border)}.adm117-t td{padding:5px 4px}.adm117-t input,.adm117-t select{width:100%;box-sizing:border-box}.adm117-t .c{text-align:center}.adm117-em{text-align:center;color:var(--text-dim);padding:16px!important}
.adm117-sw{display:inline-block;position:relative;width:38px;height:22px;cursor:pointer}.adm117-sw input{opacity:0;width:0;height:0}.adm117-sw span{position:absolute;inset:0;border-radius:99px;background:var(--bg-elev2);border:1px solid var(--border);transition:.15s}.adm117-sw span:after{content:"";position:absolute;left:3px;top:3px;width:14px;height:14px;border-radius:50%;background:var(--text-dim);transition:.15s}.adm117-sw input:checked+span{background:var(--accent,#2563eb);border-color:var(--accent,#2563eb)}.adm117-sw input:checked+span:after{left:19px;background:#fff}
.adm117-f{display:grid;grid-template-columns:200px 120px 1fr;gap:10px;align-items:center;font-size:13px}.adm117-f span{font-weight:700;color:var(--text-dim)}.adm117-f em{font-style:normal;font-size:12px;color:var(--text-dim)}
.adm117-i{display:grid;grid-template-columns:110px 1fr;gap:10px;padding:6px 0;font-size:13px}.adm117-i span{color:var(--text-dim)}
.adm117-ft{display:flex;justify-content:flex-end;gap:8px;border-top:1px solid var(--border);padding-top:12px}`;document.head.appendChild(st);
})();
