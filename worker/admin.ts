// /admin — 계정 발급·데이터 보호·복원 관리자 화면
// 관리자 권한 계정으로 로그인했으면 바로 열림 · 아니면 비상용 관리자 비밀번호 (계정이 잠겼을 때 등)
// 관리자 비밀번호는 이 브라우저 탭에서만 기억 (sessionStorage) · 서버 값은 wrangler secret ADMIN_PASSWORD
export function adminPage(): Response {
  return new Response(HTML, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}

const HTML = `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>데이터 관리 · 에스에너지 EPC사업부 관리시스템</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
:root{color-scheme:light;--bg:#f3f5f8;--card:#fff;--line:#e6e9ef;--text:#0f172a;--dim:#64748b;--sh:0 0 0 1px rgba(16,24,40,.06),0 1px 2px rgba(16,24,40,.05),0 6px 16px -4px rgba(16,24,40,.08);--accent:#2f6fed;--danger:#d7372f;--ok:#15803d;--warn:#b45309}
@media(prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#0b0d12;--card:#151922;--line:#1e2331;--text:#e8ebf2;--dim:#7f889a;--sh:inset 0 1px 0 rgba(255,255,255,.05),0 1px 2px rgba(0,0,0,.45),0 8px 24px -6px rgba(0,0,0,.6);--accent:#5b8dff;--danger:#e85a52;--ok:#4ade80;--warn:#fbbf24}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:14px/1.5 "Pretendard","Malgun Gothic",system-ui,sans-serif}
.wrap{max-width:1180px;margin:0 auto;padding:20px 16px 60px}h1{font-size:20px;margin:0 0 2px}.dim{color:var(--dim);font-size:12.5px}
.card{background:var(--card);border:0;box-shadow:var(--sh);border-radius:12px;padding:14px 16px;margin-top:14px}
.card h2{font-size:15px;margin:0 0 4px;display:flex;align-items:center;gap:8px}.card h2 .dim{font-weight:400}
.kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px}.kpi div{background:var(--card);border:0;box-shadow:var(--sh);border-radius:12px;padding:10px 12px}.kpi b{display:block;font-size:20px}
button,input,select{font:inherit}button{border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:7px;padding:6px 12px;cursor:pointer}
button.p{background:var(--accent);border-color:var(--accent);color:#fff}button.d{border-color:var(--danger);color:var(--danger)}button:disabled{opacity:.5;cursor:default}
input[type=text],input[type=password],input[type=datetime-local],input[type=search]{border:1px solid var(--line);background:var(--bg);color:var(--text);border-radius:7px;padding:6px 10px}
table{width:100%;border-collapse:collapse;margin-top:8px;font-size:13px}th,td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}th{color:var(--dim);font-weight:600;position:sticky;top:0;background:var(--card)}
.scroll{max-height:420px;overflow:auto}.row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}
.tag{display:inline-block;font-size:11.5px;border:1px solid var(--line);border-radius:9px;padding:0 7px;color:var(--dim)}
tr.grp td{background:color-mix(in srgb,var(--accent) 5%,transparent)}tr.sub td{font-size:12px;padding-top:3px;padding-bottom:3px}.ok{color:var(--ok)}.bad{color:var(--danger)}.warn{color:var(--warn)}.mono{font-family:Consolas,monospace;font-size:12px;word-break:break-all}
#gate{max-width:380px;margin:80px auto}.msg{margin-top:8px;font-size:13px}
</style></head><body>
<div id="gate" class="card"><h2>관리 (관리자)</h2><div class="dim">관리자 권한 계정으로 로그인하면 바로 열립니다. 계정이 없거나 잠겼을 때만 비상용 관리자 비밀번호를 입력하십시오.</div>
<div class="row"><input id="pw" type="password" placeholder="관리자 비밀번호" style="flex:1" onkeydown="if(event.key==='Enter')login()"><button class="p" onclick="login()">확인</button></div><div id="gmsg" class="msg bad"></div></div>
<div id="app" class="wrap" style="display:none">
 <div style="display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap"><div><h1>관리</h1><div class="dim">삭제는 모두 휴지통에 남음 · 대량 삭제는 서버가 차단 · 매일 03:00 자동 백업(60일 보관) · 최근 30일 시점 복구</div></div>
 <span style="margin-left:auto"><a href="/" class="dim">대시보드로</a> · <span id="meinfo" class="dim"></span> · <a href="javascript:void 0" class="dim" onclick="logout()">비상 비밀번호 지우기</a></span></div>
 <div class="kpi" id="kpi"></div>

 <div class="card"><h2>0. 계정 <span class="dim">관리자가 발급 · 임시 비밀번호는 발급 후 7일 안에 첫 로그인 · 첫 로그인 때 본인이 변경</span></h2>
  <div class="row" id="shrow"></div>
  <div class="row"><input id="nu" type="text" placeholder="ID (영문 소문자·숫자)" style="width:170px" autocomplete="off"><input id="nn" type="text" placeholder="이름" style="width:110px"><input id="np" type="text" placeholder="직급" style="width:90px"><span class="dim">화면 권한</span><span id="npm"></span><label class="dim"><input type="checkbox" id="nap"> 승인 권한</label><label class="dim"><input type="checkbox" id="na"> 관리자</label><button class="p" onclick="addUser()">계정 발급</button></div>
  <div id="umsg" class="msg"></div>
  <div class="scroll"><table><thead><tr><th>ID</th><th>이름</th><th>직급</th><th>화면 권한 <span class="dim">(첫 화면 카드 · 관리자 카드 = 오른쪽 '권한')</span></th><th>승인 권한 · 보기 전용</th><th>권한</th><th>상태</th><th>마지막 로그인</th><th></th></tr></thead><tbody id="ubody"></tbody></table></div></div>

 <div class="card"><h2>1. 휴지통 <span class="dim">지운 레코드 원본 · 누가·언제 · 180일 보관</span></h2>
  <div class="row"><input id="tq" type="search" placeholder="이름·삭제자·종류 검색" oninput="drawTrash()"><button onclick="loadTrash()">새로고침</button><span class="dim" id="tinfo"></span><span style="margin-left:auto"></span><button class="p" id="tbtn" onclick="undelete()" disabled>선택 복원</button></div>
  <div class="scroll"><table><thead><tr><th style="width:28px"><input type="checkbox" onchange="document.querySelectorAll('.tg:not(:disabled)').forEach(c=>{c.checked=this.checked});pick()"></th><th>삭제 시각</th><th>삭제자</th><th>종류</th><th>이름</th><th>상태</th></tr></thead><tbody id="tbody"></tbody></table></div></div>

 <div class="card"><h2>2. 백업 <span class="dim">매일 03:00 자동 · 수동 · 복원 직전 자동 보관</span></h2>
  <div class="row"><button onclick="snapNow()">지금 백업</button><button onclick="loadSnaps()">새로고침</button><span class="dim">'이 백업으로 복원' = 서버 전체를 그 시점 백업으로 교체 (직전 상태는 자동으로 백업해 둠)</span></div>
  <div class="scroll"><table><thead><tr><th>시각</th><th>종류</th><th>레코드</th><th>크기</th><th></th></tr></thead><tbody id="sbody"></tbody></table></div></div>

 <div class="card"><h2>3. 시점 복구 <span class="dim">Cloudflare 저장소 기능 · 최근 30일 안의 시각으로 전체 되돌림</span></h2>
  <div class="dim">휴지통·백업 목록까지 그 시각으로 돌아갑니다. 그 이후 입력한 정상 데이터도 함께 사라지므로, 먼저 휴지통 복원이나 백업 복원으로 해결되는지 확인하세요. 실행 후 받는 '되돌리기 북마크'를 보관하면 복구 전 상태로 다시 돌아갈 수 있습니다.</div>
  <div class="row"><input id="pt" type="datetime-local"><input id="pc" type="text" placeholder="확인: 복구 라고 입력" style="width:160px"><button class="d" onclick="pitr()">이 시각으로 복구</button></div>
  <div class="row"><input id="pb" type="text" placeholder="되돌리기 북마크 (복구 취소용)" style="flex:1"><button onclick="pitrBm()">북마크로 되돌리기</button></div>
  <div id="pmsg" class="msg"></div></div>

 <div class="card"><h2>4. 백업 파일로 전체 복원 <span class="dim">/api/export 또는 위 백업에서 받은 JSON</span></h2>
  <div class="row"><input id="ff" type="file" accept=".json,application/json"><button class="d" onclick="seedFile()">이 파일로 전체 교체</button><span class="dim">교체 직전 상태는 자동 백업</span></div><div id="fmsg" class="msg"></div></div>

 <div class="card"><h2>5. 관리 기록 <span class="dim">계정 발급·수정 · 차단된 대량 삭제 · 복원 · 백업</span></h2><div class="scroll"><table><thead><tr><th>시각</th><th>누가</th><th>구분</th><th>내용</th></tr></thead><tbody id="abody"></tbody></table></div></div>
</div>
<script>
const NM={projects:"현장",ms:"마일스톤",pay:"수금·지급",tasks:"Task",recur:"정기 업무",events:"일정",plants:"O&M 발전소",insp:"점검",as:"AS",vendors:"협력사",logs:"진행사항",docs:"서류",bills:"기성",claims:"클레임",sites:"사이트",weekly:"주간보고",forms:"사내 양식",subs:"용역사",replies:"답글",erp:"실적관리 현장",meta:"설정"};
let PW=sessionStorage.getItem("epc-admin")||"",TR=[];
const $=id=>document.getElementById(id);const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const kst=s=>s?new Date(s).toLocaleString("ko-KR",{timeZone:"Asia/Seoul",year:"2-digit",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}):"-";
async function api(path,opt={}){const r=await fetch("/api/admin/"+path,Object.assign({},opt,{headers:Object.assign(PW?{"x-admin-password":PW}:{},opt.body&&!(opt.body instanceof Blob)?{"content-type":"application/json"}:{},opt.headers||{})}));
 if(r.status===403){const e=await r.json().catch(()=>({}));if(PW)logout();else{$("app").style.display="none";$("gate").style.display="block"}throw new Error(e.error||"관리자 권한 없음")}const ct=r.headers.get("content-type")||"";const j=ct.includes("json")&&!(r.headers.get("content-disposition"))?await r.json():r;if(!r.ok)throw new Error((j&&j.error)||("HTTP "+r.status));return j}
async function login(){PW=$("pw").value;$("gmsg").textContent="";try{await api("status");sessionStorage.setItem("epc-admin",PW);start()}catch(e){$("gmsg").textContent=e.message}}
function logout(){sessionStorage.removeItem("epc-admin");PW="";$("app").style.display="none";$("gate").style.display="block"}
async function start(){$("gate").style.display="none";$("app").style.display="block";fetch("/api/me").then(r=>r.json()).then(m=>{$("meinfo").textContent=m.uid?m.name+" "+(m.pos||"")+" ("+m.uid+")":"비상 비밀번호로 접속"}).catch(()=>{});loadUsers();loadStatus();loadTrash();loadSnaps();loadAudit()}
let US=[];
async function loadUsers(){const j=await api("users");US=j.rows;
 $("shrow").innerHTML='<span>공용 비밀번호 로그인: '+(j.sharedOn?'<b class="warn">허용 중 (전환 기간)</b>':'<b class="ok">종료됨</b>')+'</span><span class="dim">'+(j.sharedOn?'모두 계정을 받은 뒤 종료 · 종료하면 공용으로 들어와 있던 화면도 바로 로그인 창으로':'개인 계정으로만 로그인')+'</span><button class="'+(j.sharedOn?"d":"")+'" onclick="setShared('+(!j.sharedOn)+')">'+(j.sharedOn?"공용 로그인 종료":"공용 로그인 다시 허용")+'</button>';
 $("ubody").innerHTML=US.map(u=>'<tr><td class="mono">'+esc(u.uid)+'</td><td>'+esc(u.name)+' <button onclick="ren(\\''+u.uid+'\\')" title="이름 수정">✎</button></td><td>'+esc(u.pos||"-")+'</td><td style="white-space:nowrap">'+PM.map(x=>'<label style="margin-right:8px"><input type="checkbox" data-u="'+u.uid+'" value="'+x[0]+'" '+((u.perm||"").split(",").includes(x[0])?"checked":"")+' onchange="setPerm(\\''+u.uid+'\\')"> '+x[1]+'</label>').join("")+'</td><td><label><input type="checkbox" '+(u.ap?"checked":"")+' onchange="setU(\\''+u.uid+'\\',{ap:this.checked})"> 결재</label> <label title="화면은 모두 열람 · 수정·업로드·결재 불가 (관리자 계정에는 걸 수 없음)"><input type="checkbox" '+(u.ro&&!u.admin?"checked":"")+(u.admin?" disabled":"")+' onchange="setU(\\''+u.uid+'\\',{ro:this.checked})"> 보기 전용</label></td><td>'+(u.admin?'<span class="tag" style="color:var(--accent)">관리자</span>':'<span class="dim">일반</span>')+'</td><td>'+(!u.active?'<span class="bad">꺼짐</span>':u.lockUntil&&u.lockUntil>new Date().toISOString()?'<span class="warn">잠김</span>':u.m?'<span class="warn">첫 로그인 전</span>':'<span class="ok">사용 중</span>')+'</td><td>'+kst(u.last)+'</td><td style="text-align:right;white-space:nowrap"><button onclick="resetPw(\\''+u.uid+'\\')">비밀번호 초기화</button> <button onclick="setU(\\''+u.uid+'\\',{admin:'+(!u.admin)+'})">'+(u.admin?"관리자 해제":"관리자로")+'</button> <button class="'+(u.active?"d":"")+'" onclick="setU(\\''+u.uid+'\\',{active:'+(!u.active)+'})">'+(u.active?"끄기":"켜기")+'</button></td></tr>').join("")||'<tr><td colspan="9" class="dim">발급한 계정 없음</td></tr>'}
function tempBox(uid,pw,what){$("umsg").innerHTML='<div class="card" style="margin-top:8px;border-color:var(--accent)"><b>'+esc(uid)+'</b> '+what+' · 임시 비밀번호 <b class="mono" style="font-size:16px">'+esc(pw)+'</b> <button onclick="navigator.clipboard.writeText(\\''+pw+'\\');this.textContent=\\'복사됨\\'">복사</button><div class="dim">이 창을 닫으면 다시 볼 수 없습니다 · 본인에게 전달 → 첫 로그인 때 새 비밀번호로 변경</div></div>'}
const PM=[["exec","대표·임원진"],["sales","영업"],["support","사업지원"],["pm","사업관리"],["guide","가이드"]];
setTimeout(()=>{const e=document.getElementById("npm");if(e)e.innerHTML=PM.map(x=>'<label class="dim" style="margin-right:6px"><input type="checkbox" class="npm" value="'+x[0]+'"'+(x[0]==="guide"?" checked":"")+'> '+x[1]+'</label>').join("")},0);
function setPerm(uid){const v=[...document.querySelectorAll('input[data-u="'+uid+'"]:checked')].map(i=>i.value).join(",");setU(uid,{perm:v})}
async function addUser(){const b={uid:$("nu").value.trim().toLowerCase(),name:$("nn").value.trim(),pos:$("np").value.trim(),perm:[...document.querySelectorAll(".npm:checked")].map(i=>i.value).join(","),ap:$("nap").checked,admin:$("na").checked};if(b.admin&&!confirm(b.uid+" 계정에 관리자 권한(계정 발급·휴지통·복원)을 주시겠습니까?"))return;try{const r=await api("user-add",{method:"POST",body:JSON.stringify(b)});tempBox(r.uid,r.temp,"발급");$("nu").value=$("nn").value=$("np").value="";$("na").checked=false;loadUsers();loadAudit()}catch(e){$("umsg").innerHTML='<span class="bad">'+esc(e.message)+'</span>'}}
async function resetPw(uid){if(!confirm(uid+" 의 비밀번호를 초기화하시겠습니까? 지금 로그인된 화면은 로그아웃되고, 새 임시 비밀번호로 다시 로그인해야 합니다."))return;try{const r=await api("user-reset",{method:"POST",body:JSON.stringify({uid})});tempBox(r.uid,r.temp,"초기화");loadUsers();loadAudit()}catch(e){alert(e.message)}}
async function setU(uid,o){const t=o.active===false?uid+" 계정을 끄시겠습니까? 즉시 로그아웃되고 다시 켤 때까지 로그인할 수 없습니다.":o.admin===true?uid+" 에게 관리자 권한을 주시겠습니까?":o.admin===false?uid+" 의 관리자 권한을 해제하시겠습니까?":"";if(t&&!confirm(t))return;try{await api("user-set",{method:"POST",body:JSON.stringify(Object.assign({uid},o))});loadUsers();loadAudit()}catch(e){alert(e.message)}}
async function ren(uid){const u=US.find(x=>x.uid===uid);const n=prompt("이름 수정 ("+uid+")",u?u.name:"");if(n===null||!n.trim())return;try{await api("user-set",{method:"POST",body:JSON.stringify({uid,name:n.trim()})});loadUsers();loadAudit()}catch(e){alert(e.message)}}
async function setShared(on){if(!confirm(on?"공용 비밀번호 로그인을 다시 허용하시겠습니까?":"공용 비밀번호 로그인을 종료하시겠습니까?\\n공용 비밀번호로 들어와 있는 화면도 바로 로그인 창으로 바뀝니다. 계정이 없는 직원은 들어올 수 없습니다."))return;try{await api("shared-set",{method:"POST",body:JSON.stringify({on})});loadUsers();loadAudit()}catch(e){alert(e.message)}}
async function loadStatus(){const s=await api("status");$("kpi").innerHTML=[["현재 레코드",s.records.toLocaleString()],["접속 중",s.online+"명"],["휴지통",s.trash.toLocaleString()+"건"],["백업",s.snaps+"개"],["마지막 백업",s.lastSnap?kst(s.lastSnap.at):"없음"],["7일간 차단된 대량 삭제",s.blocked7d+"건"]].map(([l,v])=>'<div><span class="dim">'+l+'</span><b>'+esc(v)+'</b></div>').join("")}
async function loadTrash(){const j=await api("trash");TR=j.rows;drawTrash()}
let TG=[],TOPEN={};
// 같은 순간·같은 사람이 지운 것 = 한 묶음 (현장 1곳 삭제 = 현장 + 서류·마일스톤·기성 등 딸린 자료) → 묶음째 선택·복원
function drawTrash(){const q=$("tq").value.trim();const L=TR.filter(r=>!q||(r.label+" "+r.delBy+" "+(NM[r.c]||r.c)).includes(q));
 const G=[],GI={};L.forEach(r=>{const k=r.delAt+"|"+r.delBy;let g=GI[k];if(!g){g=GI[k]={k:k,at:r.delAt,by:r.delBy,rows:[]};G.push(g)}g.rows.push(r)});TG=G;
 $("tinfo").textContent=G.length+"묶음 · "+L.length+"건"+(L.length<TR.length?" / 전체 "+TR.length:"");
 let h="";G.slice(0,1000).forEach((g,gi)=>{const main=g.rows.find(r=>r.c==="projects")||g.rows.find(r=>r.c==="plants")||g.rows.find(r=>r.c==="erp")||g.rows[0];const dead=g.rows.filter(r=>!r.alive).length,multi=g.rows.length>1;
  const cnt={};g.rows.forEach(r=>{if(r!==main){const n=NM[r.c]||r.c;cnt[n]=(cnt[n]||0)+1}});const sum=Object.keys(cnt).map(k=>k+" "+cnt[k]).join(" · ");
  h+='<tr class="'+(multi?"grp":"")+'"><td><input type="checkbox" class="tg" data-g="'+gi+'" onchange="pick()" '+(dead?"":"disabled")+'></td><td>'+kst(g.at)+'</td><td>'+esc(g.by||"-")+'</td><td><span class="tag">'+esc(NM[main.c]||main.c)+'</span></td><td><b>'+esc(main.label)+'</b>'+(multi?' <span class="dim">+ 함께 지워진 '+(g.rows.length-1)+'건 ('+esc(sum)+')</span> <a href="javascript:void 0" class="dim" onclick="tgO('+gi+')">'+(TOPEN[g.k]?"접기":"펼쳐 보기")+'</a>':'')+'</td><td>'+(!dead?'<span class="ok">이미 있음</span>':dead<g.rows.length?'<span class="warn">일부만 복원됨 · 남은 '+dead+'건</span>':'<span class="dim">삭제됨</span>')+'</td></tr>';
  if(multi&&TOPEN[g.k])g.rows.forEach(r=>{h+='<tr class="sub"><td></td><td></td><td></td><td><span class="tag">'+esc(NM[r.c]||r.c)+'</span></td><td class="dim">'+esc(r.label)+'</td><td>'+(r.alive?'<span class="ok">이미 있음</span>':'<span class="dim">삭제됨</span>')+'</td></tr>'})});
 $("tbody").innerHTML=h||'<tr><td colspan="6" class="dim">휴지통 비어 있음</td></tr>';pick()}
function tgO(i){const k=TG[i].k;TOPEN[k]=!TOPEN[k];drawTrash()}
function selT(){const s=[];document.querySelectorAll(".tg:checked").forEach(c=>{TG[+c.dataset.g].rows.forEach(r=>{if(!r.alive)s.push(r.tid)})});return s}
function pick(){const n=selT().length,g=document.querySelectorAll(".tg:checked").length;$("tbtn").disabled=!n;$("tbtn").textContent=n?"선택 복원 ("+g+"묶음 · "+n+"건)":"선택 복원"}
async function undelete(){const tids=selT();if(!tids.length)return;const pj=[];document.querySelectorAll(".tg:checked").forEach(c=>{TG[+c.dataset.g].rows.forEach(r=>{if(r.c==="projects"&&!r.alive)pj.push(r.label)})});
 if(!confirm((pj.length?"현장 "+pj.join(", ")+" 와(과) 함께 지워진 자료까지 ":"")+tids.length+"건을 복원하시겠습니까? 접속 중인 화면에 바로 반영됩니다."))return;try{const r=await api("undelete",{method:"POST",body:JSON.stringify({tids})});alert(r.restored+"건 복원"+(r.erp?" · 실적관리 연결 "+r.erp+"곳 되돌림":""));loadTrash();loadStatus();loadAudit()}catch(e){alert(e.message)}}
async function loadSnaps(){const j=await api("snaps");const K={daily:"매일 자동",manual:"수동","pre-restore":"복원 직전"};
 $("sbody").innerHTML=j.rows.map(r=>'<tr><td>'+kst(r.at)+'</td><td><span class="tag">'+(K[r.kind]||r.kind)+'</span></td><td>'+Number(r.n).toLocaleString()+'</td><td>'+Math.round(r.size/1024)+' KB</td><td style="text-align:right"><button onclick="dl(\\''+r.sid+'\\')">받기</button> <button class="d" onclick="restoreSnap(\\''+r.sid+'\\',\\''+kst(r.at)+'\\')">이 백업으로 복원</button></td></tr>').join("")||'<tr><td colspan="5" class="dim">백업 없음 · 매일 03:00 자동 생성 (지금 백업으로 바로 만들 수 있음)</td></tr>'}
async function snapNow(){try{const r=await api("snap-now",{method:"POST"});alert("백업 완료 · "+r.n+"건");loadSnaps();loadStatus();loadAudit()}catch(e){alert(e.message)}}
async function dl(sid){try{const r=await api("snap?sid="+encodeURIComponent(sid));const b=await r.blob();const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="epc-backup-"+sid.slice(0,16).replace(/[:T-]/g,"")+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}catch(e){alert(e.message)}}
async function restoreSnap(sid,label){if(prompt(label+" 백업으로 서버 전체를 교체합니다.\\n그 이후 입력한 내용은 사라집니다 (직전 상태는 자동 백업).\\n진행하려면 '복원' 이라고 입력")!=="복원")return;try{const r=await api("restore-snap",{method:"POST",body:JSON.stringify({sid})});alert("복원 완료 · "+r.records+"건 · 접속 중인 화면은 자동 새로고침");loadStatus();loadSnaps();loadTrash();loadAudit()}catch(e){alert(e.message)}}
async function pitr(){const v=$("pt").value;if(!v){alert("시각 입력");return}if($("pc").value.trim()!=="복구"){alert("확인 칸에 '복구' 입력");return}const t=new Date(v);if(!confirm(kst(t)+" 시점으로 저장소 전체를 되돌릴까요?"))return;await doPitr({time:t.toISOString()})}
async function pitrBm(){const b=$("pb").value.trim();if(!b){alert("북마크 입력");return}if(!confirm("이 북마크 시점으로 되돌릴까요?"))return;await doPitr({bookmark:b})}
async function doPitr(body){$("pmsg").innerHTML="실행 중…";try{const r=await api("pitr",{method:"POST",body:JSON.stringify(body)});$("pmsg").innerHTML='<span class="ok">요청 완료.</span> 서버가 다시 시작되며 그 시점으로 바뀝니다 (수 초).<br><b>되돌리기 북마크</b> (복구 전 상태로 돌아갈 때 사용 · 꼭 따로 보관): <div class="mono">'+esc(r.undo)+'</div>';$("pb").value=r.undo;setTimeout(()=>{loadStatus();loadTrash();loadSnaps();loadAudit()},4000)}catch(e){$("pmsg").innerHTML='<span class="bad">'+esc(e.message)+'</span>'}}
async function seedFile(){const f=$("ff").files[0];if(!f){alert("파일 선택");return}let j;try{j=JSON.parse(await f.text())}catch(e){alert("JSON 파일이 아님");return}
 const n=["projects","ms","tasks","docs"].map(k=>(NM[k]||k)+" "+((j[k]||[]).length)).join(", ");if(prompt("파일: "+f.name+"\\n"+n+"\\n이 파일로 서버 전체를 교체합니다. 진행하려면 '복원' 이라고 입력")!=="복원")return;
 try{const r=await fetch("/api/seed?force=1",{method:"POST",headers:{"content-type":"application/json","x-admin-password":PW},body:JSON.stringify(j)});const o=await r.json();if(!r.ok)throw new Error(o.error||r.status);$("fmsg").innerHTML='<span class="ok">교체 완료 · '+o.records+'건</span>';loadStatus();loadSnaps();loadAudit()}catch(e){$("fmsg").innerHTML='<span class="bad">'+esc(e.message)+'</span>'}}
async function loadAudit(){const j=await api("audit");$("abody").innerHTML=j.rows.map(r=>'<tr><td>'+kst(r.at)+'</td><td>'+esc(r.who)+'</td><td><span class="tag">'+esc(r.kind)+'</span></td><td>'+esc(r.detail)+'</td></tr>').join("")||'<tr><td colspan="4" class="dim">기록 없음</td></tr>'}
{const saved=PW;PW="";api("status").then(()=>{sessionStorage.removeItem("epc-admin");start()}).catch(()=>{PW=saved;if(PW)api("status").then(start).catch(()=>logout());else{$("app").style.display="none";$("gate").style.display="block";fetch("/api/me").then(r=>r.json()).then(m=>{if(m.uid)$("gmsg").innerHTML="지금 이 브라우저는 <b>"+esc(m.name+" "+(m.pos||""))+" ("+esc(m.uid)+")</b> 계정으로 로그인되어 있고, 관리자 권한이 없습니다.<br>한 브라우저에는 계정 하나만 로그인됩니다 → <a href='/logout'>로그아웃</a> 후 관리자 계정으로 로그인하십시오. (다른 계정 테스트는 시크릿 창 사용)";else if(m.shared)$("gmsg").innerHTML="공용 비밀번호로 접속 중입니다 → <a href='/logout'>로그아웃</a> 후 관리자 계정으로 로그인하십시오."}).catch(()=>{})}})}
</script></body></html>`;
