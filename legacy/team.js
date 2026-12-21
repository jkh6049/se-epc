/* 현장명 줄임: 용량 숫자 중간에서 끊겨 다른 값으로 읽히지 않게 낱말 경계에서 자르고 … 표시 (12/16) */
window.cut16=window.cut16||function(s,n){s=String(s||"");if(s.length<=n)return s;let c=s.slice(0,n);const i=c.lastIndexOf(" ");if(i>=n*0.55)c=c.slice(0,i);return c.replace(/[\s·(,\-]+$/,"")+"…"};
// ===================== 팀 홈 (2026-12-11) =====================
// 건호 12/11: 홈에 사업부 전체가 섞여 있어 파악이 어려움 → 고른 팀의 현장·일정·주의만 요약
//  사업지원 = 착공 전 현장(인수·인허가·착공 준비) · 사업관리 = 착공 이후 현장(공정·수금) · 영업은 sales.js 영업 파이프라인
//  일정 메뉴는 없애고 각 팀 홈의 '2주 일정'으로 (지난 미완료 + 앞으로 14일)
(function(){
"use strict";
// 12/15: 표에서 만·억이 섞이지 않게 1백만 원 이상은 억 단위
const E=v=>{v=Number(v)||0;const a=Math.abs(v);return a>=1e6?(v/1e8).toFixed(2)+"억":a>=1e4?Math.round(v/1e4).toLocaleString("ko-KR")+"만":v.toLocaleString("ko-KR")};
const T=()=>todayStr();const dd=d=>Math.round((new Date(d+"T00:00:00")-new Date(T()+"T00:00:00"))/864e5);
/* 12/17: 올해가 아닌 날짜는 연도까지 (해를 넘기는 인허가 일정이 올해 것으로 읽히지 않게) */const MD=d=>d?(d.slice(0,4)!==String(new Date().getFullYear())?d.slice(2).replace(/-/g,"."):d.slice(5).replace("-",".")):"";
const mine=k=>projects.filter(p=>!isClosed(p)&&window.team117Of&&team117Of(p)===k);
function sched(ps){const ids=new Set(ps.map(p=>p.id)),lim=14,out=[];
 milestones.forEach(m=>{if(!ids.has(m.projectId)||!m.planDate||m.status==="완료"||m.status==="해당없음")return;const x=dd(m.planDate);if(x>lim)return;out.push({d:m.planDate,x,t:m.name,p:proj(m.projectId),k:"ms"})});
 payments.forEach(y=>{if(!ids.has(y.projectId)||y.dir!=="수금"||!y.planDate||y.status==="완료"||y.paidDate)return;const x=dd(y.planDate);if(x>lim||x<-60)return;out.push({d:y.planDate,x,t:`수금 ${y.label||""} ${E(y.amount)}`,p:proj(y.projectId),k:"pay"})});
 return out.sort((a,b)=>a.d.localeCompare(b.d))}
function paid(p){return recvGot(p)}
function kpi(l,v,s,cls,go){return`<div class="sl117-k ${cls||""} ${go?"go":""}" ${go?`role="button" tabindex="0" onclick="${go}" onkeydown="if(event.key==='Enter')this.click()"`:""}><span>${l}</span><b>${v}</b><em>${s||""}</em></div>`}
function schedHtml(l){if(!l.length)return`<div class="sl117-empty">2주 안 일정 없음</div>`;const by={};l.forEach(e=>{const key=e.x<0?"지난 일정 (미완료)":e.d;(by[key]=by[key]||[]).push(e)});
 return`<div class="tm117-sc">${Object.keys(by).map(k=>{const x=k.startsWith("지난")?-1:dd(k);return`<div class="tm117-d ${x<0?"late":x===0?"today":""}"><div class="tm117-dh">${k.startsWith("지난")?k:`${MD(k)} <em>${x===0?"오늘":"D-"+x}</em>`}</div>${by[k].map(e=>`<button onclick="openDetail('${e.p.id}','${e.k==="pay"?"bill":"ms"}')"><i class="${e.k}"></i><span>${esc(e.t)}</span><em>${esc(cut16(e.p.short||e.p.name||"",20))}${e.x<0?` · ${MD(e.d)}`:""}</em></button>`).join("")}</div>`}).join("")}</div>`}
function warnHtml(ps){const w=[];ps.forEach(p=>delays(p).forEach(d=>w.push({p,t:d.text||""})));if(!w.length)return`<div class="sl117-empty">지연 없음</div>`;
 return`<div class="tm117-w">${w.slice(0,10).map(x=>`<button onclick="openDetail('${x.p.id}','overview')"><b>${esc(cut16(x.p.short||x.p.name,18))}</b><span>${esc(x.t)}</span></button>`).join("")}${w.length>10?`<div class="hint">외 ${w.length-10}건</div>`:""}</div>`}
// 12/11 건호 2차: 영업 홈처럼 '단계별 현황 → 현장 표(단계 막대) → 팀 전용 구역' · 오른쪽 2주 일정·지연
const SST={sup:[["contract","인수"],["design","설계"],["permit","인허가"],["plan","공사계획신고"]],pm:[["start","착공"],["procure","조달"],["build","시공"],["inspect","사용전검사"],["handover","준공·인계"],["om","O&M"]]};
const F={sup:{st:"",f:"all"},pm:{st:"",f:"all"}};
window.tm117F=(k,key,v)=>{F[k][key]=F[k][key]===v&&key==="st"?"":v;add()};
/* 12/21: 숫자 카드(지연 현장 등)를 누르면 아래 현장 표를 그 조건으로 거르고 표 위치로 이동 */
window.tm117Go=(k,v)=>{F[k].st="";F[k].f=v;add();const e=document.getElementById("tm117tb");if(e)e.scrollIntoView({behavior:"smooth",block:"start"})};
function step(k,p){const L=SST[k],i=Math.max(0,L.findIndex(s=>s[0]===p.stage));return`<div class="sl117-st">${L.map((s,j)=>`<button disabled class="${j<i?"d":j===i?"c":""}" title="${s[1]}"><i></i><span>${s[1]}</span></button>`).join("")}</div>`}
function nxt(p){let n=null;try{n=nextMs(p)}catch(e){}if(!n)return'<span class="hint">—</span>';const x=n.planDate?dd(n.planDate):null;return`<div class="tm117-nx"><b>${esc(n.name)}</b><span class="${x!=null&&x<0?"late":x!=null&&x<=7?"soon":""}">${n.planDate?MD(n.planDate)+(x!=null?` · ${x<0?Math.abs(x)+"일 지남":x===0?"오늘":"D-"+x}`:""):"일자 미정"}</span></div>`}
function table(k,ps){const f=F[k],sc=new Set(sched(ps).filter(e=>e.x<=14).map(e=>e.p.id));
 const rows=ps.filter(p=>(!f.st||p.stage===f.st)&&(f.f==="all"||(f.f==="late"&&delays(p).length)||(f.f==="soon"&&sc.has(p.id))))
  .sort((a,b)=>delays(b).length-delays(a).length||String((nextMs(a)||{}).planDate||"9").localeCompare(String((nextMs(b)||{}).planDate||"9")));
 const seg=(v,l)=>`<button class="${f.f===v?"active":""}" onclick="tm117F('${k}','f','${v}')">${l}</button>`;
 return`<div class="sl117-sec" id="tm117tb" style="scroll-margin-top:80px"><div class="sl117-sh"><b>${k==="sup"?"착공 전 현장":"착공 이후 현장"} ${rows.length}곳${f.st?` · ${esc(stageName(f.st))}`:""}</b><span class="view-seg">${seg("all","전체")}${seg("late","지연")}${seg("soon","2주 안 일정")}</span><span class="hint">누르면 현장 개요</span><button class="btn btn-secondary btn-sm" style="margin-left:auto" onclick="sl117Proj('${k}')">현장 목록</button></div>
 ${rows.length?`<div class="sl117-tw"><table class="sl117-t"><thead><tr><th>현장</th><th>단계</th><th class="num">계약금액</th><th title="완료한 마일스톤 수 / 전체">마일스톤 (완료/전체)</th>${k==="pm"?"<th>수금</th>":"<th>Deal Sheet</th>"}<th>다음 일정</th><th>지연</th><th>담당</th></tr></thead><tbody>
 ${rows.map(p=>{const pg=progress(p),dl=delays(p).length,amt=Number(p.amount)||0,pd=paid(p),pr=amt?Math.min(100,Math.round(pd/(amt*1.1)*100)):0;let pc=0;try{pc=ds117Pct(p)}catch(e){}
  return`<tr onclick="openDetail('${p.id}','overview')"><td><b>${esc(p.name)}</b><div class="hint">${esc(p.client||"")}${p.sales117&&k==="sup"&&window.ap117Ever&&ap117Ever(p)?' · <span class="tm117-tg n">영업 인수</span>':""}</div></td><td>${step(k,p)}</td><td class="num">${amt?E(amt):"—"}</td>
  <td title="마일스톤 완료 개수 (진행률·공정률과 다른 숫자)"><div class="tm117-mb"><div class="tm117-bar"><i style="width:${pg}%"></i></div><span>${(()=>{const l=milestones.filter(m=>m.projectId===p.id&&!m.siteId&&m.status!=="해당없음");return l.filter(m=>m.status==="완료").length+"/"+l.length})()}</span></div></td>
  <td>${k==="pm"?`<div class="tm117-mb"><div class="tm117-bar pay"><i style="width:${pr}%"></i></div><span>${pr}%</span></div>`:`<button class="btn btn-secondary btn-sm" onclick="event.stopPropagation();openDetail('${p.id}','deal')">${pc}%</button>`}</td>
  <td>${nxt(p)}</td><td>${dl?`<span class="tm117-tg r">${dl}건</span>`:'<span class="hint">—</span>'}</td><td>${esc(p.owner||"")}</td></tr>`}).join("")}</tbody></table></div>`:`<div class="sl117-empty">조건에 맞는 현장 없음</div>`}</div>`}
function flow(k,ps){const L=SST[k],f=F[k];return`<div class="tm117-fl">${L.map(s=>{const l=ps.filter(p=>p.stage===s[0]),a=l.reduce((t,p)=>t+(Number(p.amount)||0),0),dl=l.filter(p=>delays(p).length).length;
 return`<button class="${f.st===s[0]?"on":""} ${l.length?"":"z"}" onclick="tm117F('${k}','st','${s[0]}')"><span>${s[1]}</span><b>${l.length}<small>곳</small></b><em>${l.length?E(a):"—"}${dl?` · <u>지연 ${dl}</u>`:""}</em></button>`}).join('<i class="tm117-ar">›</i>')}</div>`}
function special(k,ps){
 if(k==="sup"){const nw=ps.filter(p=>p.sales117&&window.ap117Ever&&ap117Ever(p)&&p.stage==="contract");
  const pm=[];milestones.forEach(m=>{const p=ps.find(x=>x.id===m.projectId);if(p&&/인허가|허가|신고|협의/.test(m.name)&&m.status!=="완료"&&m.status!=="해당없음")pm.push({m,p})});pm.sort((a,b)=>String(a.m.planDate||"9").localeCompare(String(b.m.planDate||"9")));
  return`<div class="tm117-2"><div class="sl117-sec"><div class="sl117-sh"><b>영업에서 넘어온 현장</b><span class="hint">계약 승인 끝 · 인수 확인 후 설계·인허가 시작</span></div>
  ${nw.length?nw.map(p=>{let ck=[];try{ck=ds117Checks(p)}catch(e){}const ok=ck.filter(x=>x[1]).length;return`<button class="tm117-in" onclick="openDetail('${p.id}','deal')"><b>${esc(p.name)}</b><span>${esc(p.client||"")} · ${E(p.amount)} · 영업 ${esc((p.xl66&&p.xl66.ov&&p.xl66.ov.sales)||"")}</span><em>Deal Sheet 입력 ${ok}/${ck.length}</em></button>`}).join(""):`<div class="sl117-empty">인수 대기 현장 없음</div>`}</div>
  <div class="sl117-sec"><div class="sl117-sh"><b>인허가 진행</b><span class="hint">미완료 인허가·신고 마일스톤 ${pm.length}건</span></div>
  ${pm.length?`<div class="tm117-pl">${pm.slice(0,8).map(x=>{const d=x.m.planDate?dd(x.m.planDate):null;return`<button onclick="openDetail('${x.p.id}','ms')"><span class="${d!=null&&d<0?"late":""}">${x.m.planDate?MD(x.m.planDate):"미정"}</span><b>${esc(x.m.name)}</b><em>${esc(cut16(x.p.short||x.p.name,20))}</em></button>`}).join("")}</div>`:`<div class="sl117-empty">진행 중 인허가 없음</div>`}</div></div>`}
 const rows=ps.map(p=>{const amt=(Number(p.amount)||0)*1.1,pd=paid(p);const nx=payments.filter(y=>y.projectId===p.id&&y.dir==="수금"&&y.status!=="완료"&&!y.paidDate).sort((a,b)=>String(a.planDate||"9").localeCompare(String(b.planDate||"9")))[0];return{p,amt,pd,nx}}).filter(r=>r.amt).sort((a,b)=>(b.amt-b.pd)-(a.amt-a.pd));
 return`<div class="sl117-sec"><div class="sl117-sh"><b>수금 현황</b><span class="hint">계약(VAT 포함) 대비 · 미수 큰 순</span><button class="btn btn-secondary btn-sm" style="margin-left:auto" onclick="switchTab('billing')">기성·수금</button></div>
 ${rows.length?`<div class="tm117-co">${rows.slice(0,8).map(r=>{const pr=Math.min(100,Math.round(r.pd/r.amt*100));return`<button onclick="openDetail('${r.p.id}','bill')"><b>${esc(cut16(r.p.short||r.p.name,22))}</b><div class="tm117-bar pay"><i style="width:${pr}%"></i></div><span>${E(r.pd)} / ${E(r.amt)} · ${pr}%</span><em>${r.nx?`다음 ${esc(r.nx.label||"")} ${E(r.nx.amount)} ${r.nx.planDate?MD(r.nx.planDate):""}`:"남은 회차 없음"}</em></button>`}).join("")}</div>`:`<div class="sl117-empty">수금 회차 없음</div>`}</div>`}
function html(k){const ps=mine(k),sc=sched(ps),amt=ps.reduce((t,p)=>t+(Number(p.amount)||0),0),dl=ps.filter(p=>delays(p).length).length,soon=sc.filter(e=>e.x>=0&&e.x<=7).length,late=sc.filter(e=>e.x<0).length;
 const head=k==="sup"?["사업지원","SUPPORT","착공 전 현장 · 인수·인허가·착공 준비"]:["사업관리","PROJECT","착공 이후 현장 · 공정·기성·수금"];
 let K="";
 if(k==="sup"){const nw=ps.filter(p=>p.sales117&&window.ap117Ever&&ap117Ever(p)).length,pm=milestones.filter(m=>ps.some(p=>p.id===m.projectId)&&/인허가|허가|신고/.test(m.name)&&m.status!=="완료"&&m.status!=="해당없음").length;
  K=kpi("착공 전 현장",ps.length+"곳",E(amt))+kpi("영업에서 인수",nw+"곳","계약 승인된 현장")+kpi("인허가 진행",pm+"건","미완료 인허가 마일스톤")+kpi("이번 주 일정",soon+"건",late?`지난 미완료 ${late}건`:"7일 안",late?"warn":"",soon||late?`tm117Go('${k}','soon')`:"")+kpi("지연 현장",dl+"곳",dl?"눌러서 확인":"없음",dl?"warn":"",dl?`tm117Go('${k}','late')`:"")}
 else{const pg=ps.length?Math.round(ps.reduce((t,p)=>t+progress(p),0)/ps.length):0,pd=ps.reduce((t,p)=>t+paid(p),0),due=sc.filter(e=>e.k==="pay"&&e.x<=14).length;
  K=kpi("착공 이후 현장",ps.length+"곳",E(amt))+kpi("평균 마일스톤",pg+"%","현장 평균")+kpi("수금 완료",E(pd),amt?`계약(VAT 포함) 대비 ${Math.round(pd/(amt*1.1)*100)}%`:"")+kpi("2주 수금 예정",due+"건",late?`지난 미완료 ${late}건`:"",late?"warn":"",due||late?`tm117Go('${k}','soon')`:"")+kpi("지연 현장",dl+"곳",dl?"눌러서 확인":"없음",dl?"warn":"",dl?`tm117Go('${k}','late')`:"")}
 return`<div id="tm117" class="sl117 tm117"><div class="sl117-hd"><div><div class="sl117-e" style="color:var(--tc)">${head[0]} · ${head[1]}</div><h2>${k==="sup"?"착공 준비 현황":"시공·수금 현황"}</h2></div><span class="hint">${head[2]}</span></div>
 <div class="sl117-ks">${K}</div>
 <div class="sl117-sec"><div class="sl117-sh"><b>단계별 현장</b><span class="hint">칸을 누르면 아래 표가 그 단계만</span></div>${flow(k,ps)}</div>
 <div class="tm117-g"><div class="tm117-main">${table(k,ps)}${special(k,ps)}</div>
 <div class="tm117-side"><div class="sl117-sec"><div class="sl117-sh"><b>2주 일정</b><span class="hint">마일스톤·수금 · 지난 미완료 포함</span></div>${schedHtml(sc)}</div>
 <div class="sl117-sec"><div class="sl117-sh"><b>지연·주의</b></div>${warnHtml(ps)}</div></div></div></div>`}
window.tm117Html=html;
function add(){try{const b=document.getElementById("h57"),t=$("tab-home"),tm=window.mgrTeamNow&&mgrTeamNow();if(!b||!t)return;b.querySelectorAll(":scope>#tm117").forEach(x=>x.remove());
 const k=tm==="support"?"sup":tm==="pm"?"pm":null;if(!k)return;t.classList.add("mgr59");[...b.children].forEach((c,i)=>{if(i>0&&c.id!=="tm117")c.style.display="none"});
 b.insertAdjacentHTML("beforeend",html(k));const tc=k==="sup"?"#7c3aed":"#2f6fed";b.querySelector("#tm117").style.setProperty("--tc",tc)}catch(e){console.error("[team117]",e)}}
function hook(){if(renderHome.__t117)return;const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);/* 12/16: 그리기 전에 먼저 붙임 (잠깐 다른 화면이 보이던 것) */queueMicrotask(()=>queueMicrotask(add));setTimeout(add,0);setTimeout(add,160);return r};renderHome.__t117=1}
try{hook()}catch(e){}window.addEventListener("load",()=>setTimeout(()=>{try{hook();if(curTab==="home")renderHome()}catch(e){}},0));

const st=document.createElement("style");st.textContent=`
.tm117-main{display:grid;gap:12px;min-width:0}.tm117-2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.tm117-fl{display:flex;align-items:stretch;gap:4px}.tm117-fl button{all:unset;box-sizing:border-box;cursor:pointer;flex:1;min-width:0;border:1px solid var(--border);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:2px;border-top:3px solid var(--tc)}.tm117-fl button:hover{background:var(--bg-elev2)}.tm117-fl button.on{background:color-mix(in srgb,var(--tc) 12%,transparent);border-color:var(--tc)}.tm117-fl button.z{opacity:.55}
.tm117-fl span{font-size:12px;font-weight:700;color:var(--text-dim)}.tm117-fl b{font-size:22px;font-weight:800}.tm117-fl b small{font-size:12px;font-weight:600;margin-left:2px;color:var(--text-dim)}.tm117-fl em{font-style:normal;font-size:12px;color:var(--text-dim)}.tm117-fl u{text-decoration:none;color:var(--danger,#dc2626);font-weight:700}.tm117-ar{align-self:center;color:var(--text-dim);font-style:normal;font-size:18px}
.tm117 .sl117-st{--sS:var(--tc)}.tm117-mb{display:flex;align-items:center;gap:6px;min-width:90px}.tm117-mb .tm117-bar{flex:1}.tm117-mb span{font-size:12px;color:var(--text-dim);min-width:30px;text-align:right}.tm117-bar.pay i{background:#7c3aed}
.tm117-nx{display:flex;flex-direction:column;gap:1px;min-width:130px}.tm117-nx b{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px}.tm117-nx span{font-size:12px;color:var(--text-dim)}.tm117-nx .late{color:var(--danger,#dc2626);font-weight:700}.tm117-nx .soon{color:var(--warning,#d97706);font-weight:700}
.tm117-in{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:2px;width:100%;padding:9px 11px;border:1px solid var(--border);border-left:3px solid #0891b2;border-radius:9px;margin-bottom:6px}.tm117-in:hover{background:var(--bg-elev2)}.tm117-in b{font-size:13.5px}.tm117-in span,.tm117-in em{font-size:12px;color:var(--text-dim);font-style:normal}
.tm117-pl{display:grid;gap:2px}.tm117-pl button{all:unset;cursor:pointer;display:grid;grid-template-columns:48px 1fr auto;gap:8px;align-items:center;padding:6px 8px;border-radius:7px;font-size:13px}.tm117-pl button:hover{background:var(--bg-elev2)}.tm117-pl span{font-weight:700;color:var(--text-dim);font-size:12px}.tm117-pl span.late{color:var(--danger,#dc2626)}.tm117-pl b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tm117-pl em{font-style:normal;font-size:12px;color:var(--text-dim)}
.tm117-co{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}.tm117-co button{all:unset;box-sizing:border-box;cursor:pointer;border:1px solid var(--border);border-radius:9px;padding:10px 12px;display:flex;flex-direction:column;gap:4px}.tm117-co button:hover{background:var(--bg-elev2)}.tm117-co b{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tm117-co span{font-size:12.5px;font-weight:700}.tm117-co em{font-style:normal;font-size:12px;color:var(--text-dim)}
@media(max-width:900px){.tm117-2{grid-template-columns:1fr}.tm117-fl{flex-wrap:wrap}.tm117-ar{display:none}}
.tm117-g{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:12px;align-items:start}
.tm117-cs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}
.tm117-c{all:unset;box-sizing:border-box;cursor:pointer;border:1px solid var(--border);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:5px;transition:background .12s,transform .12s}.tm117-c:hover{background:var(--bg-elev2);transform:translateY(-1px)}
.tm117-c.late{border-left:3px solid var(--danger,#dc2626)}
.tm117-ch{display:flex;align-items:center;gap:6px;min-width:0}.tm117-ch b{font-size:14px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tm117-tg{flex:0 0 auto;font-size:11px;font-weight:800;padding:1px 7px;border-radius:99px}.tm117-tg.r{background:color-mix(in srgb,var(--danger,#dc2626) 14%,transparent);color:var(--danger,#dc2626)}.tm117-tg.w{background:color-mix(in srgb,var(--warning,#d97706) 15%,transparent);color:var(--warning,#d97706)}.tm117-tg.n{background:color-mix(in srgb,#0891b2 15%,transparent);color:#0891b2}
.tm117-s{font-size:12.5px;color:var(--text-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tm117-bar{height:5px;border-radius:99px;background:var(--bg-elev2);overflow:hidden}.tm117-bar i{display:block;height:100%;border-radius:99px;background:var(--tc,var(--accent))}
.tm117-r{display:flex;gap:10px;font-size:12px;color:var(--text-dim)}.tm117-r .tm117-n{margin-left:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:60%}
.tm117-side{display:grid;gap:12px}
.tm117-sc{display:grid;gap:8px;max-height:460px;overflow:auto}
.tm117-d{border-left:2px solid var(--border);padding-left:10px}.tm117-d.today{border-color:var(--accent,#2563eb)}.tm117-d.late{border-color:var(--danger,#dc2626)}
.tm117-dh{font-size:12px;font-weight:800;margin-bottom:3px}.tm117-dh em{font-style:normal;font-weight:600;color:var(--text-dim);margin-left:4px}.tm117-d.late .tm117-dh{color:var(--danger,#dc2626)}
.tm117-d button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:8px 1fr;gap:2px 8px;align-items:center;width:100%;padding:4px 6px;border-radius:6px}.tm117-d button:hover{background:var(--bg-elev2)}
.tm117-d button i{width:7px;height:7px;border-radius:50%;background:var(--tc,var(--accent))}.tm117-d button i.pay{background:#7c3aed}.tm117-d button span{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tm117-d button em{grid-column:2;font-style:normal;font-size:11.5px;color:var(--text-dim)}
.tm117-w{display:grid;gap:4px;max-height:300px;overflow:auto}.tm117-w button{all:unset;cursor:pointer;display:grid;grid-template-columns:110px 1fr;gap:8px;padding:6px 8px;border-radius:7px;font-size:12.5px}.tm117-w button:hover{background:var(--bg-elev2)}.tm117-w b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tm117-w span{color:var(--text-dim)}
.sl117-k.warn b{color:var(--warning,#d97706)}
.sl117-k.go{cursor:pointer;transition:background .12s,border-color .12s}.sl117-k.go:hover,.sl117-k.go:focus-visible{background:var(--bg-elev2);border-color:var(--warning,#d97706);outline:none}
@media(max-width:1200px){.tm117-g{grid-template-columns:1fr}}`;document.head.appendChild(st);
})();

// ===================== 팀 범위 (2026-12-11) =====================
// 건호 12/11: 영업 진행사항에 사업지원·사업관리 기록이 나옴 → 실무자 메뉴(Task·진행사항·사이드바 숫자)는 그 팀 것만
//  팀 정하는 기준: Task·기록에 적힌 팀(dept)이 우선 · 없으면 그 현장의 현재 단계 팀(영업=계약 승인 전 · 사업지원=착공 전 · 사업관리=착공 이후) · 현장 없는 것·O&M = 사업관리
(function(){
"use strict";
const D={sales:"sales",sup:"support",pm:"pm"};
const projDept=pid=>{const p=typeof proj==="function"?proj(pid):null;return p&&window.team117Of?D[team117Of(p)]||"pm":"pm"};
const keyDept=k=>k&&k.startsWith("p:")?projDept(k.slice(2)):"pm";
// 1) 기본 팀 = 현장 단계 팀 (예전: 무조건 사업관리)
window.tkDept117=t=>t.dept||(t.projectId?projDept(t.projectId):"pm");
try{progDept25=function(g){if(g.dept)return g.dept;if(g.refType==="task"){const t=tasks.find(k=>k.id===g.refId);return t?tkDept25(t):"pm"}const k=tl63LogKey(g);return keyDept(k)}}catch(e){}
// 진행사항 화면을 그리는 동안만 적용
let on=false;const scope=()=>on?dept25:"";
function evDept(e){if(e.kind==="log")return progDept25(e.g);if(e.kind==="task"){const t=e.id&&tasks.find(x=>x.id===e.id);return t?tkDept25(t):keyDept(e.key)}if(e.kind==="ms")return projDept(e.pid);return keyDept(e.key)}
const _ev=tl63Events;tl63Events=function(){const E=_ev.apply(this,arguments),d=scope();return d?E.filter(e=>evDept(e)===d):E};
const _si=tl63Sites;tl63Sites=function(tab){const S=_si.apply(this,arguments),d=scope();if(!d)return S;if(tab==="om")return d==="pm"?S:[];
 const has=new Set(tl63Events("all").map(e=>e.key));return S.filter(s=>keyDept(s.key)===d||has.has(s.key))};
const _stt=tl63Stat;tl63Stat=function(){const d=scope();if(!d)return _stt.apply(this,arguments);const T=tasks,L=logs;tasks=T.filter(t=>tkDept25(t)===d);logs=L.filter(g=>progDept25(g)===d);try{return _stt.apply(this,arguments)}finally{tasks=T;logs=L}};
const _rp=renderProgress;renderProgress=function(){on=true;try{return _rp.apply(this,arguments)}finally{on=false;
 if(dept25!=="pm"){const b=[...document.querySelectorAll("#tab-progress .tc-tabs button")].find(x=>/O&M/.test(x.textContent));if(b)b.remove()}}};
// 2) 새로 쓰는 기록·Task 는 지금 보는 팀으로 적어 둠 (사업관리 포함 — 기본값이 현장 단계로 바뀌었으므로)
const stamp=(arr,before,d)=>{let n=0;arr.forEach(x=>{if(!before.has(x.id)&&!x.dept){x.dept=d;n++}});return n};
const _ta=tl63Add;tl63Add=function(){const b=new Set(logs.map(g=>g.id)),d=dept25;const r=_ta.apply(this,arguments);if(stamp(logs,b,d)){save();renderProgress()}return r};
const _pa=pgAdd;pgAdd=function(){const b=new Set(logs.map(g=>g.id)),d=dept25;const r=_pa.apply(this,arguments);if(stamp(logs,b,d))save();return r};
const _sv=saveTask;saveTask=function(){const b=new Set(tasks.map(t=>t.id)),d=curTab==="tasks"?dept25:"";const r=_sv.apply(this,arguments);if(d&&stamp(tasks,b,d)){save();try{renderTasks()}catch(e){}}return r};
// 3) 사이드바 숫자: 실무자 화면이면 그 팀 현장·Task 만 셈
const _nb=renderNavBadges;renderNavBadges=function(){const r=_nb.apply(this,arguments);try{const tm=window.mgrTeamNow&&mgrTeamNow();if(!["sales","support","pm"].includes(tm))return r;
 const ps=activeProjects().filter(p=>projDept(p.id)===tm);let dl=0;ps.forEach(p=>dl+=delays(p).length);
 const e=$("nbProj");if(e){e.textContent=dl?String(dl):"";e.style.display=dl?"":"none";e.className="bd"+(dl?" red":"");e.title=dl?"지연된 마일스톤·수금 "+dl+"건 (현장 수 아님)":"";const b=e.closest(".sb-item");if(b){if(dl)b.dataset.tt="지연된 마일스톤·수금 "+dl+"건";else delete b.dataset.tt}}
 const t=$("nbTask");if(t){const n=tasks.filter(k=>tkDept25(k)===tm&&taskLate(k)).length;t.textContent=n?String(n):"";t.style.display=n?"":"none"}}catch(e){}return r};
})();
