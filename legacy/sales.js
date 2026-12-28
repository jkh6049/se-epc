// ===================== 영업 파이프라인 · 팀별 현장 · 전체 흐름 (2026-12-11) =====================
// 건호 12/11: 사업 전체 흐름은 영업 → 계약 승인(개요서) → 사업지원(착공 준비·인계) → 사업관리(시공·준공)
//  영업 구간만 수주구분에 따라 단계 이름이 다름 — 입찰: 사업 발굴 → 입찰 준비·참여 → 낙찰·우선협상 / 민간: 사업 발굴 → 제안·견적 → 계약 협상
//  영업 기회(opps)는 현장이 되기 전 단계 → 별도 목록(서버 컬렉션 'opps') · 수주 처리하면 현장을 만들고 Deal Sheet로 이어짐
//  현장 목록은 고른 팀의 현장만 · [전체 현장]은 단계별로 어디에 몇 개 있는지 흐름 막대와 함께
(function(){
"use strict";
const SK={입찰:["사업 발굴","입찰 준비·참여","낙찰·우선협상"],민간:["사업 발굴","제안·견적","계약 협상"]};
const LS="epc-opps117";
// ---- 데이터: 배열은 한 번 만들고 다시 대입하지 않음(동기화가 같은 배열을 채움)
const opps=window.opps117=[];try{(JSON.parse(localStorage.getItem(LS)||"[]")||[]).forEach(o=>o&&o.id&&opps.push(o))}catch(e){}
try{const _c=SYNC.cols;SYNC.cols=function(){const C=_c.apply(this,arguments);C.opps=opps;return C}}catch(e){console.error("[sales117] sync",e)}
try{const _s=save;save=function(){const r=_s.apply(this,arguments);try{localStorage.setItem(LS,JSON.stringify(opps))}catch(e){}return r}}catch(e){}
try{const _d=dashExtra;dashExtra=function(){return Object.assign(_d.apply(this,arguments),{opps})};const _a=applyImported;applyImported=function(data){if(data&&Array.isArray(data.opps)){opps.length=0;data.opps.forEach(o=>opps.push(o))}return _a.apply(this,arguments)}}catch(e){}

const E=v=>{v=Number(v)||0;const a=Math.abs(v);return a>=1e8?(v/1e8).toFixed(2)+"억":a>=1e4?Math.round(v/1e4).toLocaleString("ko-KR")+"만":v.toLocaleString("ko-KR")};
const today=()=>todayStr();const dd=d=>{if(!d)return null;return Math.round((new Date(d+"T00:00:00")-new Date(today()+"T00:00:00"))/864e5)};
const live=()=>opps.filter(o=>(o.status||"진행")==="진행");
const stName=o=>(SK[o.kind]||SK.입찰)[o.st||0]||"";
const weighted=o=>(Number(o.amount)||0)*(Number(o.prob)||0)/100;

// ---- 현장 쪽 단계 구분
const PM=["start","procure","build","inspect","handover","om"];
const apOK=p=>!!p&&(window.ap117Ever?ap117Ever(p):!!(p.ap117&&p.ap117.st==="승인"));
window.team117Of=function(p){if(!p)return"sup";if(PM.includes(p.stage))return"pm";if(p.stage==="contract"&&p.sales117&&!apOK(p))return"sales";return"sup"};
try{tm73=function(p){return team117Of(p)}}catch(e){}
try{const T=TM73;if(!T.some(x=>x[0]==="sales"))T.splice(1,0,["sales","영업"])}catch(e){}

// ---- 기회 저장
function touch(o){o.updatedAt=new Date().toISOString();save();rerender()}
// 12/16 버그: 영업 홈에서 필터(진행 중 / 수주·실주)·단계를 누를 때마다 홈 전체를 다시 그려, 잠깐(0.05~0.2초) 다른 팀용 홈 화면이 뒤에 보이고 스크롤이 튀었음
//  → 영업 홈은 영업 구역(#sl117)만 그 자리에서 바꿈. 구역이 없을 때만 예전처럼 홈 전체를 다시 그림
function rerender(){try{if(curTab==="home"){const e=document.getElementById("sl117"),tm=window.mgrTeamNow&&mgrTeamNow();if(e&&tm==="sales"&&e.parentElement&&e.parentElement.id==="h57"){const y=window.scrollY;e.outerHTML=salesHtml();if(Math.abs(window.scrollY-y)>1)window.scrollTo(0,y)}else renderHome()}if(curTab==="projects")renderProjects()}catch(e){console.error("[sales117] rerender",e)}}
function log(o,t){(o.hist=o.hist||[]).unshift({at:new Date().toISOString(),who:meName()||"이름 미설정",t});o.hist=o.hist.slice(0,40)}
window.sl117St=function(id,i){const o=opps.find(x=>x.id===id);if(!o)return;i=Math.max(0,Math.min(2,i));if((o.st||0)===i)return;log(o,`단계: ${stName(o)} → ${(SK[o.kind]||SK.입찰)[i]}`);o.st=i;touch(o)};
window.sl117Lost=function(id){const o=opps.find(x=>x.id===id);if(!o)return;const why=prompt("실주·보류 사유 (예: 가격 경쟁 · 사업주 보류)",o.lostWhy||"");if(why===null)return;o.status="실주";o.lostWhy=why;o.closedAt=today();log(o,"실주 처리 · "+why);touch(o)};
window.sl117Re=function(id){const o=opps.find(x=>x.id===id);if(!o)return;o.status="진행";log(o,"다시 진행");touch(o)};
// 수주 → 현장 생성(계약 단계) → Deal Sheet
window.sl117Win=function(id){const o=opps.find(x=>x.id===id);if(!o)return;if(o.pid&&proj(o.pid)){openDetail(o.pid,"deal");return}
 if(!confirm(`'${o.name}' 수주 처리 — 현장을 만들고 Deal Sheet(계약 구도·손익) 입력으로 넘어갑니다.\n계약 승인(개요서) 전까지는 '영업' 현장으로 보입니다.`))return;
 const now=new Date().toISOString();
 const p={id:"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),colorIdx:projects.length%COLORS.length,createdAt:now,updatedAt:now,name:o.name,client:o.client||"",clientContact:o.contact||"",address:o.address||"",capacity:o.capacity||"",type:o.type||"etc",amount:Number(o.amount)||0,
  budget:{status:"작성중",approvedAt:"",lines:{},changes:[]},costs:[],toxic:{},billSkip:[],tags:o.gov==="정부지원과제"?"정부지원과제":"",source:o.kind==="입찰"?"입찰":"영업",stage:"contract",ppa:L("ppa")[L("ppa").length-1],owner:"",scope:["설계","인허가","시공","사용전검사","준공도서"],statusLine:"",note:o.note||"",
  contractDate:"",deadline:o.end||"",sales117:{oppId:o.id,kind:o.kind,wonAt:today(),by:o.owner||""}};
 p.xl66={ov:{sales:o.owner||"",wdate:today()},terms:{}};
 projects.push(p);try{genMilestones(p,today());genDocs(p)}catch(e){console.error(e)}
 o.status="수주";o.pid=p.id;o.closedAt=today();log(o,"수주 → 현장 생성");save();
 try{toast("수주 처리 — Deal Sheet를 채워 계약 승인(개요서)을 요청하세요")}catch(e){}openDetail(p.id,"deal")};
window.sl117Del=function(id){const o=opps.find(x=>x.id===id);if(!o)return;if(!confirm(`'${o.name}' 기회를 지웁니다. (서버 휴지통에 보관)`))return;opps.splice(opps.indexOf(o),1);save();closeM();rerender()};

// ---- 등록·수정 창
function closeM(){const m=document.getElementById("sl117m");if(m)m.remove()}
window.sl117Edit=function(id){const o=id?opps.find(x=>x.id===id):{kind:"입찰",st:0,prob:30,owner:meName()||""};if(!o)return;closeM();
 const f=(k,l,t,ex)=>{const v=o[k]??"";const a=`id="sl117-${k}" class="ms-in"`;return`<label class="sl117-f${ex&&ex.w?" w":""}"><span>${l}</span>${t==="sel"?`<select ${a}>${ex.o.map(x=>`<option ${String(x)===String(v)?"selected":""}>${x}</option>`).join("")}</select>`:t==="ta"?`<textarea ${a} rows="2">${esc(v)}</textarea>`:`<input ${a} ${t==="date"?'type="date"':""} value="${esc(v)}" ${ex&&ex.ph?`placeholder="${esc(ex.ph)}"`:""}>`}</label>`};
 const d=document.createElement("div");d.id="sl117m";d.className="sl117-m";
 d.innerHTML=`<div class="sl117-mb" role="dialog" aria-modal="true"><div class="sl117-mh"><b>${id?"영업 기회 수정":"영업 기회 등록"}</b><button class="btn-icon" onclick="this.closest('.sl117-m').remove()">×</button></div>
 <div class="sl117-fg">${f("name","사업명","",{w:1,ph:"예: ○○산단 지붕 태양광 1.2MW"})}${f("kind","수주 구분","sel",{o:["입찰","민간"]})}${f("gov","정부지원과제","sel",{o:["해당 없음","정부지원과제"]})}<label class="sl117-f"><span>단계</span><select id="sl117-st" class="ms-in"></select></label>
 ${f("client","고객 (발주처·사업주)","",{ph:"회사명"})}${f("contact","고객 담당 / 연락처","")}${f("amount","예상 계약금액 (원, VAT 별도)","",{ph:"예: 12억 또는 1200000000"})}${f("prob","수주 가능성 (%)","sel",{o:[10,20,30,50,70,90]})}
 ${f("capacity","용량 (kWp)","")}${f("type","유형","sel",{o:L("types").map(x=>x.label)})}${f("address","사업지","",{w:1})}
 ${f("due","다음 마감 (입찰일·제안 기한 등)","date")}${f("end","준공 희망일","date")}${f("next","다음 할 일","",{w:1,ph:"예: 현장 실사 일정 조율"})}${f("owner","영업 담당","")}${f("src","발굴 경로","",{ph:"예: 나라장터 · 소개 · 기존 고객"})}${f("note","메모","ta",{w:1})}</div>
 ${id&&(o.hist||[]).length?`<details class="sl117-h"><summary>기록 ${o.hist.length}건</summary>${o.hist.map(h=>`<div><em>${esc(kstIso(h.at).slice(0,10))} · ${esc(h.who)}</em> ${esc(h.t)}</div>`).join("")}</details>`:""}
 <div class="sl117-mf">${id?`<button class="btn btn-secondary btn-sm" onclick="sl117Del('${o.id}')">삭제</button>`:"<span></span>"}<span><button class="btn btn-secondary" onclick="this.closest('.sl117-m').remove()">취소</button> <button class="btn" id="sl117-ok">저장</button></span></div></div>`;
 document.body.appendChild(d);
 // 유형: 코드 ↔ 이름
 const ty=d.querySelector("#sl117-type");if(ty){const t=L("types").find(x=>x.code===o.type);ty.value=t?t.label:L("types")[0].label}
 const ks=d.querySelector("#sl117-kind"),ss=d.querySelector("#sl117-st");const fill=()=>{const k=ks.value,cur=Number(ss.value||o.st||0);ss.innerHTML=SK[k].map((s,i)=>`<option value="${i}" ${i===cur?"selected":""}>${i+1}. ${s}</option>`).join("")};ss.value=o.st||0;fill();ks.onchange=fill;
 d.querySelector("#sl117-name").focus();
 d.querySelector("#sl117-ok").onclick=()=>{const g=k=>{const e=d.querySelector("#sl117-"+k);return e?e.value.trim():""};if(!g("name")){alert("사업명을 입력하세요");return}
  const n=id?o:{id:"op"+uid(),createdAt:new Date().toISOString(),status:"진행",hist:[]};const was=id?JSON.stringify([o.kind,o.st,o.amount]):"";
  ["name","kind","gov","client","contact","capacity","address","due","end","next","owner","src","note"].forEach(k=>n[k]=g(k));n.st=Number(g("st"))||0;n.prob=Number(g("prob"))||0;n.amount=num64(g("amount"))||0;
  const tl=L("types").find(x=>x.label===g("type"));n.type=tl?tl.code:"etc";
  if(!id){log(n,"등록");opps.push(n)}else if(was!==JSON.stringify([n.kind,n.st,n.amount]))log(n,"수정");
  closeM();touch(n)}};

// ---- 영업 홈
let F={kind:"all",done:false};
window.sl117F=function(k,v){F[k]=v;rerender()};
function flowBar(){// 사업 전체 흐름 · 영업 기회 + 현장 단계별 개수
 const L1=live();const pj=projects.filter(p=>!isClosed(p));
 const sales=pj.filter(p=>team117Of(p)==="sales"),sup=pj.filter(p=>team117Of(p)==="sup"),pm=pj.filter(p=>team117Of(p)==="pm");
 const cell=(l,n,amt,cls,on)=>`<button class="fl117-c ${cls}" ${on?`onclick="${on}"`:"disabled"}><span>${l}</span><b>${n}</b>${amt!=null?`<em>${E(amt)}</em>`:""}</button>`;
 const sum=a=>a.reduce((t,p)=>t+(Number(p.amount)||0),0);
 const kidx=k=>[0,1,2].map(i=>L1.filter(o=>(o.st||0)===i&&(k==="all"||o.kind===k)));
 return`<div class="fl117"><div class="fl117-g s"><div class="fl117-h">영업 <span>입찰·민간</span></div><div class="fl117-r">${[0,1,2].map(i=>{const a=kidx("all")[i];return cell(i===0?"사업 발굴":i===1?"입찰 준비 / 제안·견적":"낙찰 / 계약 협상",a.length,a.reduce((t,o)=>t+(Number(o.amount)||0),0),"s",`sl117Go('sales')`)}).join("")}</div></div>
 <div class="fl117-g a"><div class="fl117-h">계약 승인 <span>개요서</span></div><div class="fl117-r">${cell("승인 대기",sales.length,sum(sales),"a",`sl117Proj('sales')`)}</div></div>
 <div class="fl117-g u"><div class="fl117-h">사업지원 <span>착공 준비·인계</span></div><div class="fl117-r">${cell("착공 전 현장",sup.length,sum(sup),"u",`sl117Proj('sup')`)}</div></div>
 <div class="fl117-g m"><div class="fl117-h">사업관리 <span>시공·준공</span></div><div class="fl117-r">${cell("착공 이후",pm.length,sum(pm),"m",`sl117Proj('pm')`)}</div></div></div>`}
window.sl117Proj=function(t){try{team73=t;switchTab("projects");renderProjects()}catch(e){}};
window.sl117Go=function(){try{switchTab("home")}catch(e){}};
function salesHtml(){const L1=live(),yr=today().slice(0,4);
 const won=opps.filter(o=>o.status==="수주"&&String(o.closedAt||"").startsWith(yr));const soon=L1.filter(o=>{const x=dd(o.due);return x!=null&&x>=0&&x<=14}).sort((a,b)=>String(a.due).localeCompare(String(b.due)));
 const tot=L1.reduce((t,o)=>t+(Number(o.amount)||0),0),wt=L1.reduce((t,o)=>t+weighted(o),0);
 const kpi=(l,v,s)=>`<div class="sl117-k"><span>${l}</span><b>${v}</b><em>${s}</em></div>`;
 const rows=opps.filter(o=>(F.done?o.status!=="진행":o.status==="진행"||!o.status)&&(F.kind==="all"||o.kind===F.kind)).sort((a,b)=>(b.st||0)-(a.st||0)||String(a.due||"9").localeCompare(String(b.due||"9")));
 const step=o=>`<div class="sl117-st">${(SK[o.kind]||SK.입찰).map((s,i)=>`<button class="${i<(o.st||0)?"d":i===(o.st||0)?"c":""}" title="${s}" ${o.status&&o.status!=="진행"?"disabled":`onclick="event.stopPropagation();sl117St('${o.id}',${i})"`}><i></i><span>${s}</span></button>`).join("")}</div>`;
 const due=o=>{const x=dd(o.due);return o.due?`<span class="${x!=null&&x<0?"late":x!=null&&x<=7?"soon":""}">${esc(o.due.slice(5).replace("-","."))}${x!=null?` · ${x<0?Math.abs(x)+"일 지남":x===0?"오늘":"D-"+x}`:""}</span>`:'<span class="hint">—</span>'};
 const tr=o=>`<tr onclick="sl117Edit('${o.id}')"><td><b>${esc(o.name)}</b><div class="hint">${esc(o.client||"고객 미입력")}${o.capacity?" · "+esc(isFinite(+o.capacity)?(+o.capacity).toLocaleString("ko-KR"):o.capacity)+"kWp":""}</div></td><td><span class="sl117-kd ${o.kind==="민간"?"p":"b"}">${esc(o.kind||"입찰")}</span>${o.gov==="정부지원과제"?` <span class="sl117-kd p" title="정부지원과제">정부지원</span>`:""}</td><td>${step(o)}</td>
  <td class="num">${o.amount?E(o.amount):"—"}${o.bs118&&o.bs118.sim?`<div class="hint" title="실행예산 시뮬레이션: ${esc(o.bs118.name||"")}">이윤 ${Number(o.bs118.rate).toFixed(1)}%</div>`:""}</td><td class="num">${o.prob?o.prob+"%":"—"}</td><td>${due(o)}</td><td class="sl117-nx">${esc(o.next||"")}</td><td>${esc(o.owner||"")}</td>
  <td onclick="event.stopPropagation()">${o.status==="수주"?`<button class="btn btn-secondary btn-sm" onclick="sl117Win('${o.id}')">현장 열기</button>`:o.status==="실주"?`<span class="hint" title="${esc(o.lostWhy||"")}">실주</span> <button class="btn btn-secondary btn-sm" onclick="sl117Re('${o.id}')">다시 진행</button>`:`<button class="btn btn-secondary btn-sm win16" onclick="sl117Win('${o.id}')">수주</button> <button class="btn btn-secondary btn-sm" onclick="sl117Lost('${o.id}')">실주</button>`}</td></tr>`;
 const seg=(k,v,l)=>`<button class="${F[k]===v?"active":""}" onclick="sl117F('${k}',${typeof v==="string"?`'${v}'`:v})">${l}</button>`;
 const appr=projects.filter(p=>!isClosed(p)&&team117Of(p)==="sales");
 return`<div id="sl117" class="sl117">
 <div class="sl117-hd"><div><div class="sl117-e">영업 · SALES</div><h2>영업 파이프라인</h2></div><button class="btn" onclick="sl117Edit()">+ 영업 기회 등록</button></div>
 <div class="sl117-ks">${kpi("진행 중 기회",L1.length+"건",`입찰 ${L1.filter(o=>o.kind!=="민간").length} · 민간 ${L1.filter(o=>o.kind==="민간").length}`)}${kpi("파이프라인 금액",E(tot),"예상 계약금액 합계")}${kpi("가중 파이프라인",E(wt),"금액 × 수주 가능성")}${kpi(yr+"년 수주",won.length+"건",E(won.reduce((t,o)=>t+(Number(o.amount)||0),0)))}${kpi("마감 2주 이내",soon.length+"건",soon[0]?esc(soon[0].name).slice(0,16):"없음")}</div>
 ${appr.length?`<div class="sl117-sec"><div class="sl117-sh"><b>계약 승인 대기</b><span class="hint">수주한 현장 · Deal Sheet를 채우고 개요서로 승인 요청</span></div><div class="sl117-ap">${appr.map(p=>{let ck=[];try{ck=ds117Checks(p)}catch(e){}const ok=ck.filter(x=>x[1]).length,st=p.ap117&&p.ap117.st;return`<button onclick="openDetail('${p.id}','deal')"><b>${esc(p.name)}</b><span>${esc(p.client||"")} · ${E(p.amount)}</span><em>입력 체크 ${ok}/${ck.length} · ${st==="요청"?"승인 요청 중":st==="반려"?"반려됨":"작성 중"}</em></button>`}).join("")}</div></div>`:""}
 <div class="sl117-sec"><div class="sl117-sh"><b>${F.done?"끝난 기회":"진행 중 기회"}</b><span class="view-seg">${seg("kind","all","전체")}${seg("kind","입찰","입찰")}${seg("kind","민간","민간")}</span><span class="view-seg">${seg("done",false,"진행 중")}${seg("done",true,"수주·실주")}</span></div>
 ${rows.length?`<div class="sl117-tw"><table class="sl117-t"><thead><tr><th>사업</th><th>구분</th><th>단계 <span class="hint">눌러서 이동</span></th><th class="num">금액</th><th class="num">가능성</th><th>다음 마감</th><th>다음 할 일</th><th>담당</th><th></th></tr></thead><tbody>${rows.map(tr).join("")}</tbody></table></div>`:`<div class="sl117-empty">${F.done?"끝난 기회가 없음":"등록된 영업 기회가 없음 · [+ 영업 기회 등록]으로 시작"}</div>`}</div></div>`}
window.sl117Html=salesHtml;window.sl117Flow=flowBar;

// ---- 홈: 영업 팀이면 영업 홈 · 대표·임원진이면 맨 위에 사업 흐름 + 승인 대기
// 다른 스크립트가 renderHome 을 나중에 다시 감싸는 경우가 있어 늦게도 한 번 더 붙임 (표시로 중복 방지)
function homeAdd(){try{const b=document.getElementById("h57"),t=$("tab-home"),tm=window.mgrTeamNow&&mgrTeamNow();if(!b||!t)return;
 b.querySelectorAll(":scope>#sl117,:scope>#ex117,:scope>#ex117a").forEach(x=>x.remove());
 if(tm==="sales"){t.classList.add("mgr59");b.insertAdjacentHTML("beforeend",salesHtml())}
 if(tm==="exec"){const wait=projects.filter(p=>p.ap117&&p.ap117.st==="요청");
  const ap=wait.length?`<div id="ex117a" class="bd115"><div class="in sl117"><div class="sl117-sec ap"><div class="sl117-sh"><b>승인 요청 ${wait.length}건</b><span class="hint">개요서를 눌러 확인</span><button class="btn btn-sm" onclick="switchTab('ap117')">승인 화면으로</button></div><div class="sl117-ap">${wait.map(p=>`<button onclick="ov117Open('${p.id}')"><b>${esc(p.name)}</b><span>${esc(p.client||"")} · ${E(p.amount)}</span><em>요청 ${esc(p.ap117.reqBy||"")} · ${esc(kstIso(p.ap117.reqAt).slice(0,10))}</em></button>`).join("")}</div></div></div></div>`:"";
  const h=`<div id="ex117" class="bd115"><div class="in sl117"><div class="sl117-sec"><div class="sl117-sh"><b>사업 흐름</b><span class="hint">영업 기회 ${live().length}건 · 가중 ${E(live().reduce((t,o)=>t+weighted(o),0))} · 칸을 누르면 목록</span></div>${flowBar()}</div></div></div>`;
  // 12/11 건호: 원래 홈의 '사업 흐름'(현장 단계만)과 겹침 → 그 자리에 이 흐름(영업 기회·승인 대기 포함) 하나만
  const old=[...b.children].find(c=>c.id!=="ex117"&&c.querySelector(".fl61-l"));
  if(old){old.insertAdjacentHTML("afterend",h);old.remove()}else{const f=b.firstElementChild;if(f)f.insertAdjacentHTML("afterend",h);else b.insertAdjacentHTML("afterbegin",h)}if(ap)b.insertAdjacentHTML("afterbegin",ap)}
}catch(e){console.error("[sales117]",e)}}
// 홈 내용은 다른 스크립트가 나중에(마이크로태스크·타이머) 다시 그리므로 그 뒤에 붙임
function hookHome(){if(renderHome.__s117)return;const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);/* 12/16: 타이머만 쓰면 화면이 한 번 그려진 뒤에 붙어 다른 팀용 홈이 잠깐 보였음 → 그리기 전에(마이크로태스크) 먼저 붙임 */queueMicrotask(()=>queueMicrotask(homeAdd));setTimeout(homeAdd,0);setTimeout(homeAdd,150);return r};renderHome.__s117=1}
try{hookHome()}catch(e){}window.addEventListener("load",()=>setTimeout(()=>{try{hookHome();if(curTab==="home")renderHome()}catch(e){}},0));

// ---- 현장 목록: 팀 현장만 · [전체 현장]이면 위에 흐름 막대
function hookProj(){if(renderProjects.__s117)return;const _rp=renderProjects;renderProjects=function(){const r=_rp.apply(this,arguments);try{const root=$("projectList");if(!root||pfClosed)return r;const old=document.getElementById("pf117");if(old)old.remove();
 const tm=window.mgrTeamNow&&mgrTeamNow(),my=tm==="support"?"sup":tm==="pm"?"pm":tm==="sales"?"sales":null;
 const lbl={sales:"영업 (계약 승인 대기)",sup:"사업지원 (착공 전)",pm:"사업관리 (착공 이후)"};
 const h=`<div id="pf117" class="sl117 pf117">${team73==="all"?`<div class="sl117-sec"><div class="sl117-sh"><b>전체 현장 · 단계별 위치</b><span class="hint">칸을 누르면 그 팀 현장만</span>${my?`<button class="btn btn-secondary btn-sm" onclick="sl117Proj('${my}')">우리 팀 현장만</button>`:""}</div>${flowBar()}</div>`
  :`<div class="pf117-bar"><span><b>${lbl[team73]||""}</b> 현장만 보는 중</span><button class="btn btn-secondary btn-sm" onclick="sl117Proj('all')">전체 현장 보기</button></div>`}</div>`;
 root.insertAdjacentHTML("beforebegin",h)}catch(e){console.error("[sales117] proj",e)}return r};renderProjects.__s117=1}
try{hookProj()}catch(e){}window.addEventListener("load",()=>setTimeout(()=>{try{hookProj()}catch(e){}},0));

// ---- 스타일
const st=document.createElement("style");st.id="sales117-css";st.textContent=`
.sl117{--sA:var(--accent,#2563eb);--sS:#b26a00;--sU:#7c3aed;--sM:#2f6fed;--sW:#d97706}
#tab-home .sl117{margin:0 0 16px}
.sl117-hd{display:flex;align-items:flex-end;justify-content:space-between;margin:6px 0 14px}.sl117-hd h2{margin:2px 0 0;font-size:22px;font-weight:800;letter-spacing:-.03em}
.sl117-e{font-size:11px;font-weight:700;letter-spacing:.14em;color:var(--sS)}
.sl117-ks{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:12px}
.sl117-k{border:1px solid var(--border);border-radius:12px;background:var(--bg-elev);padding:14px 16px;display:flex;flex-direction:column;gap:3px}.sl117-k span{font-size:12px;font-weight:700;color:var(--text-dim)}.sl117-k b{font-size:22px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.sl117-k em{font-style:normal;font-size:12px;color:var(--text-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sl117-sec{border:1px solid var(--border);border-radius:12px;background:var(--bg-elev);padding:14px 16px;margin-bottom:12px}
.sl117-sh{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}.sl117-sh b{font-size:15px;font-weight:800}.sl117-sh .hint{flex:1}
.fl117{display:grid;grid-template-columns:3fr 1fr 1fr 1fr;gap:10px}
.fl117-g{border-radius:10px;padding:8px;background:color-mix(in srgb,var(--c) 6%,transparent);border:1px solid color-mix(in srgb,var(--c) 22%,transparent);position:relative}
.fl117-g.s{--c:var(--sS)}.fl117-g.a{--c:var(--sW)}.fl117-g.u{--c:var(--sU)}.fl117-g.m{--c:var(--sM)}
.fl117-g:not(:last-child)::after{content:"";position:absolute;right:-9px;top:50%;width:8px;height:8px;border-top:2px solid var(--border);border-right:2px solid var(--border);transform:translate(-2px,-50%) rotate(45deg)}
.fl117-h{font-size:12.5px;font-weight:800;color:var(--c);margin:0 2px 6px}.fl117-h span{font-weight:600;color:var(--text-dim);margin-left:4px}
.fl117-r{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}
.fl117-c{all:unset;box-sizing:border-box;cursor:pointer;border-radius:8px;background:var(--bg-elev);padding:9px 10px;display:flex;flex-direction:column;gap:1px;min-width:0;transition:transform .12s,box-shadow .12s}.fl117-c:hover{transform:translateY(-1px);box-shadow:0 3px 10px rgba(0,0,0,.12)}
.fl117-c span{font-size:11.5px;color:var(--text-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fl117-c b{font-size:20px;font-weight:800;font-variant-numeric:tabular-nums}.fl117-c em{font-style:normal;font-size:11.5px;color:var(--text-dim);font-variant-numeric:tabular-nums}
.sl117-ap{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}
.sl117-ap button{all:unset;box-sizing:border-box;cursor:pointer;border:1px solid var(--border);border-left:3px solid var(--sW);border-radius:9px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}.sl117-ap button:hover{background:var(--bg-elev2)}
.sl117-ap b{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sl117-ap span,.sl117-ap em{font-size:12px;color:var(--text-dim);font-style:normal}
.sl117-sec.ap{border-color:color-mix(in srgb,var(--sW) 45%,var(--border))}
.sl117-tw{overflow-x:auto}.sl117-t{width:100%;border-collapse:separate;border-spacing:0;font-size:13px}
.sl117-t th{font-size:12px;font-weight:700;color:var(--text-dim);text-align:left;padding:8px;border-bottom:1px solid var(--border);white-space:nowrap}
.sl117-t td{padding:10px 8px;border-bottom:1px solid color-mix(in srgb,var(--border) 60%,transparent);vertical-align:middle}.sl117-t tbody tr{cursor:pointer}.sl117-t tbody tr:hover{background:var(--bg-elev2)}
.sl117-t .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.sl117-kd{font-size:11.5px;font-weight:800;padding:2px 8px;border-radius:99px}.sl117-kd.b{color:var(--sA);background:color-mix(in srgb,var(--sA) 12%,transparent)}.sl117-kd.p{color:var(--sS);background:color-mix(in srgb,var(--sS) 12%,transparent)}
.sl117-st{display:flex;gap:3px;min-width:250px}.sl117-st button{all:unset;cursor:pointer;flex:1;display:flex;flex-direction:column;gap:4px;min-width:0}.sl117-st button[disabled]{cursor:default}
.sl117-st i{height:5px;border-radius:99px;background:var(--bg-elev2)}.sl117-st .d i{background:color-mix(in srgb,var(--sS) 50%,transparent)}.sl117-st .c i{background:var(--sS)}
.sl117-st span{font-size:11px;color:var(--text-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sl117-st .c span{color:var(--text);font-weight:700}
/* 12/16 건호: 단계가 눈에 잘 안 들어옴 → 끝난 단계는 진한 막대 + ✓, 지금 단계는 색 채운 이름표, 남은 단계는 흐리게 */
.sl117-st{gap:4px;align-items:flex-start}.sl117-st i{height:7px;background:color-mix(in srgb,var(--text-dim) 22%,transparent)}
.sl117-st .d i{background:color-mix(in srgb,var(--sS) 78%,transparent)}.sl117-st .d span{color:color-mix(in srgb,var(--sS) 70%,var(--text));font-weight:600}.sl117-st .d span:before{content:"✓ ";font-weight:800}
.sl117-st button.c{flex:1.9}.sl117-st .c i{height:7px;box-shadow:0 0 0 3px color-mix(in srgb,var(--sS) 24%,transparent)}
.sl117-st .c span{align-self:flex-start;max-width:100%;box-sizing:border-box;padding:2px 9px;border-radius:99px;background:var(--sS);color:#fff;font-size:11.5px;font-weight:800;letter-spacing:-.01em}
.sl117-st button:not(.d):not(.c) span{opacity:.62}
.sl117-t .late{color:var(--danger);font-weight:700}.sl117-t .soon{color:var(--sW);font-weight:700}.sl117-nx{max-width:220px;color:var(--text-dim)}
.sl117-empty{padding:28px;text-align:center;color:var(--text-dim);font-size:13.5px}
.sl117-m{position:fixed;inset:0;z-index:1000;background:rgba(10,15,25,.35);display:flex;justify-content:flex-end}
.sl117-mb{width:min(560px,100%);height:100%;overflow:auto;box-sizing:border-box;background:var(--bg-elev);border-left:1px solid var(--border);padding:18px 22px;box-shadow:-12px 0 40px rgba(0,0,0,.25);animation:dw117 .18s ease-out;display:flex;flex-direction:column}.sl117-mb .sl117-fg{flex:0 0 auto}.sl117-mb .sl117-mf{margin-top:auto}
.sl117-mh{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.sl117-mh b{font-size:17px}
.sl117-fg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px}.sl117-f{display:flex;flex-direction:column;gap:4px}.sl117-f.w{grid-column:1/-1}.sl117-f span{font-size:12.5px;font-weight:700;color:var(--text-dim)}.sl117-f :is(input,select,textarea){width:100%;box-sizing:border-box;min-height:36px}
.sl117-h{margin-top:12px;font-size:12.5px;color:var(--text-dim)}.sl117-h div{padding:3px 0}.sl117-h em{font-style:normal;color:var(--text-faint,var(--text-dim))}
.sl117-mf{display:flex;justify-content:space-between;margin-top:16px;padding-top:12px;border-top:1px solid var(--border)}
.pf117{margin-bottom:12px}.pf117-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border-radius:10px;border:1px solid var(--border);background:var(--bg-elev);font-size:13px;color:var(--text-dim)}.pf117-bar b{color:var(--text)}
@media(max-width:1100px){.sl117-ks{grid-template-columns:repeat(2,minmax(0,1fr))}.fl117{grid-template-columns:1fr}.fl117-g::after{display:none}}
`;document.head.appendChild(st);
})();
