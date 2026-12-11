// ===================== 팀 홈 (2026-12-11) =====================
// 건호 12/11: 홈에 사업부 전체가 섞여 있어 파악이 어려움 → 고른 팀의 현장·일정·주의만 요약
//  사업지원 = 착공 전 현장(인수·인허가·착공 준비) · 사업관리 = 착공 이후 현장(공정·수금) · 영업은 sales.js 영업 파이프라인
//  일정 메뉴는 없애고 각 팀 홈의 '2주 일정'으로 (지난 미완료 + 앞으로 14일)
(function(){
"use strict";
const E=v=>{v=Number(v)||0;const a=Math.abs(v);return a>=1e8?(v/1e8).toFixed(1)+"억":a>=1e4?Math.round(v/1e4).toLocaleString("ko-KR")+"만":v.toLocaleString("ko-KR")};
const T=()=>todayStr();const dd=d=>Math.round((new Date(d+"T00:00:00")-new Date(T()+"T00:00:00"))/864e5);
const MD=d=>d?d.slice(5).replace("-","."):"";
const mine=k=>projects.filter(p=>!isClosed(p)&&window.team117Of&&team117Of(p)===k);
function sched(ps){const ids=new Set(ps.map(p=>p.id)),lim=14,out=[];
 milestones.forEach(m=>{if(!ids.has(m.projectId)||!m.planDate||m.status==="완료"||m.status==="해당없음")return;const x=dd(m.planDate);if(x>lim)return;out.push({d:m.planDate,x,t:m.name,p:proj(m.projectId),k:"ms"})});
 payments.forEach(y=>{if(!ids.has(y.projectId)||y.dir!=="수금"||!y.planDate||y.status==="완료"||y.paidDate)return;const x=dd(y.planDate);if(x>lim||x<-60)return;out.push({d:y.planDate,x,t:`수금 ${y.label||""} ${E(y.amount)}`,p:proj(y.projectId),k:"pay"})});
 return out.sort((a,b)=>a.d.localeCompare(b.d))}
function paid(p){return payments.filter(y=>y.projectId===p.id&&y.dir==="수금"&&(y.status==="완료"||y.paidDate)).reduce((t,y)=>t+(Number(y.amount)||0),0)}
function kpi(l,v,s,cls){return`<div class="sl117-k ${cls||""}"><span>${l}</span><b>${v}</b><em>${s||""}</em></div>`}
function card(p,k){let n=null;try{n=nextMs(p)}catch(e){}const dl=delays(p).length,pg=progress(p),amt=Number(p.amount)||0,pd=paid(p);
 const ap=p.ap117&&p.ap117.st==="요청";const ever=window.ap117Ever&&ap117Ever(p);
 const tag=k==="sup"?(p.sales117&&ever&&(!p.ap117||!p.ap117.at||dd(String(p.ap117.at).slice(0,10))>-14)?'<span class="tm117-tg n">신규 인수</span>':""):"";
 return`<button class="tm117-c ${dl?"late":""}" onclick="openDetail('${p.id}','overview')"><div class="tm117-ch"><b>${esc(p.name)}</b>${tag}${ap?'<span class="tm117-tg w">승인 요청 중</span>':""}${dl?`<span class="tm117-tg r">지연 ${dl}</span>`:""}</div>
 <span class="tm117-s">${esc(p.client||"")} · ${esc(stageName(p.stage))} · ${E(amt)}</span>
 <div class="tm117-bar"><i style="width:${pg}%"></i></div><div class="tm117-r"><span>마일스톤 ${pg}%</span>${k==="pm"?`<span>수금 ${amt?Math.round(pd/(amt*1.1)*100):0}%</span>`:""}<span class="tm117-n">${n?`다음 ${esc(n.name)} ${MD(n.planDate)}`:"다음 일정 없음"}</span></div></button>`}
function schedHtml(l){if(!l.length)return`<div class="sl117-empty">2주 안 일정 없음</div>`;const by={};l.forEach(e=>{const key=e.x<0?"지난 일정 (미완료)":e.d;(by[key]=by[key]||[]).push(e)});
 return`<div class="tm117-sc">${Object.keys(by).map(k=>{const x=k.startsWith("지난")?-1:dd(k);return`<div class="tm117-d ${x<0?"late":x===0?"today":""}"><div class="tm117-dh">${k.startsWith("지난")?k:`${MD(k)} <em>${x===0?"오늘":"D-"+x}</em>`}</div>${by[k].map(e=>`<button onclick="openDetail('${e.p.id}','${e.k==="pay"?"bill":"ms"}')"><i class="${e.k}"></i><span>${esc(e.t)}</span><em>${esc((e.p.short||e.p.name||"").slice(0,18))}${e.x<0?` · ${MD(e.d)}`:""}</em></button>`).join("")}</div>`}).join("")}</div>`}
function warnHtml(ps){const w=[];ps.forEach(p=>delays(p).forEach(d=>w.push({p,t:d.text||""})));if(!w.length)return`<div class="sl117-empty">지연 없음</div>`;
 return`<div class="tm117-w">${w.slice(0,10).map(x=>`<button onclick="openDetail('${x.p.id}','overview')"><b>${esc((x.p.short||x.p.name).slice(0,16))}</b><span>${esc(x.t)}</span></button>`).join("")}${w.length>10?`<div class="hint">외 ${w.length-10}건</div>`:""}</div>`}
function html(k){const ps=mine(k),sc=sched(ps),amt=ps.reduce((t,p)=>t+(Number(p.amount)||0),0),dl=ps.filter(p=>delays(p).length).length,soon=sc.filter(e=>e.x>=0&&e.x<=7).length,late=sc.filter(e=>e.x<0).length;
 const head=k==="sup"?["사업지원","SUPPORT","착공 전 현장 · 인수·인허가·착공 준비"]:["사업관리","PROJECT","착공 이후 현장 · 공정·기성·수금"];
 let K="";
 if(k==="sup"){const nw=ps.filter(p=>p.sales117&&window.ap117Ever&&ap117Ever(p)).length,pm=milestones.filter(m=>ps.some(p=>p.id===m.projectId)&&/인허가|허가|신고/.test(m.name)&&m.status!=="완료"&&m.status!=="해당없음").length;
  K=kpi("착공 전 현장",ps.length+"곳",E(amt))+kpi("영업에서 인수",nw+"곳","계약 승인된 현장")+kpi("인허가 진행",pm+"건","미완료 인허가 마일스톤")+kpi("이번 주 일정",soon+"건",late?`지난 미완료 ${late}건`:"7일 안",late?"warn":"")+kpi("지연 현장",dl+"곳",dl?"눌러서 확인":"없음",dl?"warn":"")}
 else{const pg=ps.length?Math.round(ps.reduce((t,p)=>t+progress(p),0)/ps.length):0,pd=ps.reduce((t,p)=>t+paid(p),0),due=sc.filter(e=>e.k==="pay"&&e.x<=14).length;
  K=kpi("착공 이후 현장",ps.length+"곳",E(amt))+kpi("평균 마일스톤",pg+"%","현장 평균")+kpi("수금 완료",E(pd),amt?`계약(VAT 포함) 대비 ${Math.round(pd/(amt*1.1)*100)}%`:"")+kpi("2주 수금 예정",due+"건",late?`지난 미완료 ${late}건`:"",late?"warn":"")+kpi("지연 현장",dl+"곳",dl?"눌러서 확인":"없음",dl?"warn":"")}
 const sorted=ps.slice().sort((a,b)=>delays(b).length-delays(a).length||String(a.deadline||"9").localeCompare(String(b.deadline||"9")));
 return`<div id="tm117" class="sl117 tm117"><div class="sl117-hd"><div><div class="sl117-e" style="color:var(--tc)">${head[1]}</div><h2>${head[0]} 요약</h2></div><span class="hint">${head[2]}</span></div>
 <div class="sl117-ks">${K}</div>
 <div class="tm117-g"><div class="sl117-sec"><div class="sl117-sh"><b>현장 ${ps.length}곳</b><span class="hint">지연 많은 순 · 누르면 현장 개요</span><button class="btn btn-secondary btn-sm" onclick="sl117Proj('${k}')">목록으로 보기</button></div><div class="tm117-cs">${sorted.map(p=>card(p,k)).join("")||'<div class="sl117-empty">현장 없음</div>'}</div></div>
 <div class="tm117-side"><div class="sl117-sec"><div class="sl117-sh"><b>2주 일정</b><span class="hint">마일스톤·수금 · 지난 미완료 포함</span></div>${schedHtml(sc)}</div>
 <div class="sl117-sec"><div class="sl117-sh"><b>지연·주의</b></div>${warnHtml(ps)}</div></div></div></div>`}
window.tm117Html=html;
function add(){try{const b=document.getElementById("h57"),t=$("tab-home"),tm=window.mgrTeamNow&&mgrTeamNow();if(!b||!t)return;b.querySelectorAll(":scope>#tm117").forEach(x=>x.remove());
 const k=tm==="support"?"sup":tm==="pm"?"pm":null;if(!k)return;t.classList.add("mgr59");[...b.children].forEach((c,i)=>{if(i>0&&c.id!=="tm117")c.style.display="none"});
 b.insertAdjacentHTML("beforeend",html(k));const tc=k==="sup"?"#0891b2":"#16a34a";b.querySelector("#tm117").style.setProperty("--tc",tc)}catch(e){console.error("[team117]",e)}}
function hook(){if(renderHome.__t117)return;const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);setTimeout(add,0);setTimeout(add,160);return r};renderHome.__t117=1}
try{hook()}catch(e){}window.addEventListener("load",()=>setTimeout(()=>{try{hook();if(curTab==="home")renderHome()}catch(e){}},0));

const st=document.createElement("style");st.textContent=`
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
@media(max-width:1200px){.tm117-g{grid-template-columns:1fr}}`;document.head.appendChild(st);
})();
