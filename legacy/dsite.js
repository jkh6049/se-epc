// ===================== 사이트별 Deal Sheet (2026-12-14) =====================
// 건호 12/14: 한 사업에 사이트가 여러 개(서부 6개소)면 메인 Deal Sheet에서 매출·매입·수금 회차를 사이트별로 나눠 적고,
//  사이트마다 Deal Sheet를 따로 두어 승인(Rev)도 따로 받음 — 세종·평택처럼 먼저 가는 사이트가 나머지를 기다리지 않게
//  · 데이터: 사이트 값은 sites[] 객체에 저장 (amount·dcAmt63·xl66·risk63·ap117·rev117 …) · 업체(subs)·수금 회차(payments)는 메인에 두고 siteId로 배정
//  · 원청·계약일·사업 유형 등 계약 공통 칸은 메인 값을 그대로 보여줌(사이트에서 수정 안 함)
//  · 사이트 Deal Sheet는 기존 Deal Sheet 화면·승인 창·리비전을 그대로 씀 (proj(사이트 id) → 사이트용 대리 객체)
(function(){
"use strict";
const E=v=>{v=Number(v)||0;const a=Math.abs(v);return a>=1e8?(v/1e8).toFixed(2)+"억":a>=1e4?Math.round(v/1e4).toLocaleString("ko-KR")+"만":v.toLocaleString("ko-KR")};
const N=v=>(Math.round(Number(v)||0)).toLocaleString("ko-KR");
const DS={};// 현장별 지금 보는 Deal Sheet (""=메인, 사이트 id)
const INH=new Set(["client","owner63","contractDate","type","biz","clientContact","tags","vendor","motherRate","owner","stage","cst64","code","erpId","partner"]);
const LOCK=["client","owner63","contractDate","type","biz","clientContact","tags","vendor","motherRate"];
const isSite=id=>typeof id==="string"&&id!==""&&sites.some(s=>s.id===id);
const parentOf=s=>projects.find(p=>p.id===s.projectId)||{};

// ---- 사이트 대리 객체 (Deal Sheet·승인·리비전 함수가 현장처럼 다룰 수 있게)
const PX=new Map();
function px(s,full){if(!s)return null;const key=s.id+(full?":f":""),hit=PX.get(key);if(hit&&hit.t===s)return hit.p;
 const p=new Proxy(s,{get(t,k){if(k==="__site")return t;if(k==="__parent")return parentOf(t);if(k==="__isSite")return true;
   if(k==="name"&&full){const pr=parentOf(t);return(pr.name?pr.name+" › ":"")+t.name}
   if(k==="deadline")return t.due;if(INH.has(k))return parentOf(t)[k];return t[k]},
  set(t,k,v){if(k==="deadline"){t.due=v;return true}if(INH.has(k))return true;t[k]=v;return true},
  has(t,k){return k in t||INH.has(k)}});
 PX.set(key,{t:s,p});return p}
window.dsSitePx=id=>px(sites.find(s=>s.id===id));

// ---- 전역 함수 확장: proj · subsOf · rounds64 · openDetail
const _proj=proj;proj=function(id){return _proj(id)||(isSite(id)?px(sites.find(s=>s.id===id)):undefined)};
const _subs=subsOf;subsOf=function(pid){if(isSite(pid)){const s=sites.find(x=>x.id===pid);return _subs(s.projectId).filter(x=>x.siteId===pid)}return _subs(pid)};
const _rd=rounds64;rounds64=function(pid,dir,subId){if(isSite(pid)){const s=sites.find(x=>x.id===pid),l=_rd(s.projectId,dir,subId);
  if(dir==="수금")return l.filter(y=>y.siteId===pid);if(subId)return l;return l.filter(y=>y.siteId===pid)}return _rd(pid,dir,subId)};
const _od=openDetail;openDetail=function(id,tab){if(isSite(id)){const s=sites.find(x=>x.id===id);DS[s.projectId]=id;return _od.call(this,s.projectId,"deal")}return _od.apply(this,arguments)};
// 사이트 화면에서 업체·회차를 새로 만들면 메인 소속 + 사이트 배정으로 바꿔 둠
const fixOwn=()=>{let n=0;(typeof subs!=="undefined"?subs:[]).forEach(x=>{if(isSite(x.projectId)){const s=sites.find(y=>y.id===x.projectId);x.siteId=s.id;x.projectId=s.projectId;n++}});
 payments.forEach(y=>{if(isSite(y.projectId)){const s=sites.find(z=>z.id===y.projectId);y.siteId=s.id;y.projectId=s.projectId;n++}});return n};
const _save=save;save=function(){try{fixOwn()}catch(e){}return _save.apply(this,arguments)};

// ---- 승인 탭·승인 건수에 사이트 요청도 포함 (잠깐 projects에 사이트를 끼워 넣고 원래대로)
function withSites(fn){return function(){const keep=projects;try{projects=keep.concat(sites.filter(s=>s.ap117||s.apH117||s.rev117).map(s=>px(s,true)));return fn.apply(this,arguments)}finally{projects=keep}}}
["ap117Render","ap117Count","ap117H"].forEach(k=>{if(typeof window[k]==="function")window[k]=withSites(window[k])});
const hasAp=()=>sites.some(s=>s.ap117||s.apH117);
const _st=switchTab;switchTab=function(n){const r=_st.apply(this,arguments);if(n==="ap117"&&hasAp())try{window.ap117Render()}catch(e){}return r};
const _ra=renderAll;renderAll=function(){const r=_ra.apply(this,arguments);if(hasAp())try{window.ap117Render()}catch(e){}return r};

// ---- 사이트 손익·상태
function sPl(s){const p=px(s);try{return ds117Pl(p)}catch(e){return{sell:0,buy:0,dc:0,pf:0,rate:0,sl:[]}}}
function apState(s){const p=px(s),a=s.ap117||{},b=(s.rev117||[]).find(r=>r.kind==="승인");let dl=[];try{dl=b?ap117Since(p):[]}catch(e){}
 if(a.st==="요청")return["w","요청 중"];if(a.st==="반려")return["n","반려"];if(b)return dl.length?["w","변경 "+dl.length]:["y","승인 Rev."+b.no];return["","미승인"]}

// ---- 위 사이트 선택 줄
function bar(p,cur){const l=sitesOf(p.id);
 return`<div class="dss-bar"><span class="dss-k">DEAL SHEET</span><button class="${cur?"":"on"}" onclick="dsSite('${p.id}','')"><b>메인</b><em>계약 전체 · 사이트 배분</em></button>
  ${l.map(s=>{const[c,t]=apState(s),c0=sPl(s);return`<button class="${cur===s.id?"on":""}" onclick="dsSite('${p.id}','${s.id}')"><b>${esc(s.name)}</b><em><i class="dss-st ${c}">${t}</i>${c0.sell?" · "+E(c0.sell):""}</em></button>`}).join("")}</div>`}
window.dsSite=function(pid,sid){DS[pid]=sid||"";renderDetail();const c=$("dContent");if(c)c.scrollTop=0};

// ---- 메인: 사이트 배분 표 + 업체·수금 회차 배정
function alloc(p){const l=sitesOf(p.id),main=ds117Pl(p),allSubs=_subs(p.id),inR=_rd(p.id,"수금");
 const rows=l.map(s=>{const c=sPl(s),[st,stt]=apState(s),nIn=inR.filter(y=>y.siteId===s.id).length;
  return`<tr><td><button class="dss-a" onclick="dsSite('${p.id}','${s.id}')">${esc(s.name)}</button></td><td class="n">${s.capacity?N(s.capacity):"—"}</td>
   <td class="n"><input class="ms-in num" value="${c.sell?N(c.sell):""}" placeholder="매출 배분" onchange="dsSet('${s.id}','amount',this.value)"></td>
   <td class="n" ${c.est?'title="실행예산 시뮬레이션 기준 (기자재 + 외주비) · 업체를 배정하면 그 합계로 바뀜"':""}>${c.buy?N(c.buy)+(c.est?' <span class="dss-sm">시뮬</span>':""):"—"}</td><td class="n"><input class="ms-in num" value="${c.dc?N(c.dc):""}" placeholder="0" onchange="dsSet('${s.id}','dcAmt63',this.value)"></td>
   <td class="n ${c.pf<0?"neg":""}">${c.sell?N(c.pf):"—"}</td><td class="n ${c.pf<0?"neg":""}">${c.sell?c.rate.toFixed(1)+"%":"—"}</td><td class="n">${nIn||"—"}</td>
   <td><span class="dss-st ${st}">${stt}</span></td><td>${s.bs118&&s.bs118.sim?`<button class="dss-a" title="${esc(s.bs118.name||"")} · 시뮬레이터에서 열기" onclick="bs116Open('${esc(s.bs118.sim)}')">반영 중 · 이윤 ${Number(s.bs118.rate).toFixed(1)}%</button>`:`<button class="btn btn-secondary btn-sm" onclick="dsLoad('${s.id}')">불러오기</button>`}</td></tr>`}).join("");
 const S=l.reduce((a,s)=>{const c=sPl(s);a.sell+=c.sell;a.buy+=c.buy;a.dc+=c.dc;return a},{sell:0,buy:0,dc:0});
 const unSell=main.sell-S.sell,unBuy=allSubs.filter(x=>!x.siteId).reduce((a,x)=>a+(Number(x.amount)||0),0),unIn=inR.filter(y=>!y.siteId).length;
 const ok=Math.abs(unSell)<1;
 const opt=v=>`<option value="">공통 · 미배정</option>${l.map(s=>`<option value="${s.id}" ${v===s.id?"selected":""}>${esc(s.name)}</option>`).join("")}`;
 return`<section class="dss-box"><div class="dss-h"><div><b>사이트별 배분</b><span class="hint">매출·기타 직접비는 여기서 입력 · 매입은 아래 업체 배정 합계 · 승인은 사이트 Deal Sheet마다 따로 · [불러오기] = 그 사이트의 실행예산 시뮬레이션 값을 자동으로 채움</span></div>
   <span class="dss-chk ${ok?"y":"n"}">${main.sell?(ok?"사이트 매출 합계 = 계약금액":`계약금액 대비 ${unSell>0?"미배분 ":"초과 "}${N(Math.abs(unSell))}원`):"메인 계약금액 미입력"}</span></div>
  <div class="dss-tw"><table class="dss-t m59-t"><thead><tr><th>사이트</th><th class="n">용량 kW</th><th class="n">매출 (배분)</th><th class="n">매입 (배정 업체)</th><th class="n">기타 직접비</th><th class="n">예상 이익</th><th class="n">이익률</th><th class="n">수금 회차</th><th>승인</th><th>실행예산 시뮬레이션</th></tr></thead>
  <tbody>${rows}<tr class="un"><td>공통 · 미배정</td><td></td><td class="n">${main.sell?N(unSell):"—"}</td><td class="n">${unBuy?N(unBuy):"—"}</td><td></td><td></td><td></td><td class="n">${unIn||"—"}</td><td></td><td></td></tr></tbody>
  <tfoot><tr><td>합계</td><td class="n">${N(l.reduce((a,s)=>a+(Number(s.capacity)||0),0))}</td><td class="n">${N(S.sell)}</td><td class="n">${N(S.buy)}</td><td class="n">${N(S.dc)}</td><td class="n">${S.sell?N(S.sell-S.buy-S.dc):"—"}</td><td class="n">${S.sell?((S.sell-S.buy-S.dc)/S.sell*100).toFixed(1)+"%":"—"}</td><td></td><td></td><td></td></tr>
  <tr class="ref"><td>메인 계약금액</td><td></td><td class="n">${N(main.sell)}</td><td class="n">${N(main.buy)}</td><td class="n">${N(main.dc)}</td><td class="n">${N(main.pf)}</td><td class="n">${main.sell?main.rate.toFixed(1)+"%":"—"}</td><td></td><td></td><td></td></tr></tfoot></table></div>
  <div class="dss-two">
   <div><div class="dss-sub">매입 계약 → 사이트 <span class="hint">${allSubs.length}건 · 공통은 미배정으로 둠</span></div>
    <div class="dss-tw"><table class="dss-t m59-t"><thead><tr><th>분야</th><th>업체</th><th class="n">금액</th><th style="width:150px">사이트</th></tr></thead><tbody>
    ${allSubs.map(x=>`<tr><td>${esc(x.field||"")}</td><td>${esc(subName(x))}</td><td class="n">${Number(x.amount)?N(x.amount):"—"}</td><td><select class="ms-in" onchange="dsAsg('sub','${x.id}',this.value)">${opt(x.siteId||"")}</select></td></tr>`).join("")||`<tr><td colspan="4" class="em">업체 없음 · 계약 구도에서 추가</td></tr>`}</tbody></table></div></div>
   <div><div class="dss-sub">수금 회차 → 사이트 <span class="hint">${inR.length}회차 · 선급금처럼 사이트별로 따로 받는 회차를 배정</span></div>
    <div class="dss-tw"><table class="dss-t m59-t"><thead><tr><th>회차</th><th>예정일</th><th class="n">금액</th><th style="width:150px">사이트</th></tr></thead><tbody>
    ${inR.map(y=>`<tr><td>${esc(y.label||"")}</td><td>${esc(y.paidDate||y.planDate||"")}</td><td class="n">${Number(y.amount)?N(y.amount):"—"}</td><td><select class="ms-in" onchange="dsAsg('pay','${y.id}',this.value)">${opt(y.siteId||"")}</select></td></tr>`).join("")||`<tr><td colspan="4" class="em">수금 회차 없음</td></tr>`}</tbody></table></div></div>
  </div></section>`}
// 12/16 건호: 사이트마다 실행예산 시뮬레이션 안을 따로 연결 · 안이 없으면 물어보고 시뮬레이터로 넘어가 그 사이트용 새 안을 만듦
window.dsLoad=function(sid){if(typeof ds118Load==="function")ds118Load(sid)};
window.dsSet=function(sid,k,v){const s=sites.find(x=>x.id===sid);if(!s)return;s[k]=typeof num64==="function"?num64(v):Number(String(v).replace(/[^\d.-]/g,""))||0;s.updatedAt=new Date().toISOString();save();renderDetail()};
window.dsAsg=function(kind,id,sid){const L=kind==="sub"?subs:payments,x=L.find(y=>y.id===id);if(!x)return;if(sid)x.siteId=sid;else delete x.siteId;x.updatedAt=new Date().toISOString();save();renderDetail()};

// ---- 사이트 Deal Sheet: 공통 칸 잠금 · 계약 구도 = 매출 배분 + 배정 업체 · 엑셀 카드 숨김
function siteFix(c,s,p){const pr=parentOf(s);
 LOCK.forEach(k=>{const el=c.querySelector(`[data-f63="ds:${k}"]`);if(!el)return;el.disabled=true;const f=el.closest(".ds117-f");if(f){f.classList.remove("need");f.classList.add("dss-lock");const lb=f.querySelector("label");if(lb&&!lb.querySelector(".dss-in"))lb.insertAdjacentHTML("beforeend",`<span class="dss-in">메인과 같음</span>`)}});
 [...c.querySelectorAll(".ds117-meta span")].forEach(x=>{if(x.textContent==="계약금액")x.textContent="사이트 매출"});const hd=c.querySelector(".ds117-hd b");if(hd)hd.innerHTML=`${esc(s.name)} <span class="dss-of">${esc(pr.name||"")} 사이트</span>`;
 [...c.querySelectorAll(".ds117-card")].forEach(k=>{if(/엑셀/.test((k.querySelector(".ds117-ch")||{}).textContent||""))k.remove()});
 const sb=c.querySelector(".ds117-sb"),sh=c.querySelector(".ds117-sh-h h3");
 if(sb&&sh&&/계약 구도/.test(sh.textContent)){const c0=sPl(s),sl=subsOf(s.id);
  sb.innerHTML=`<div class="ds117-g"><div class="ds117-f"><label>원청</label><input class="ms-in" disabled value="${esc(pr.client||"")}"></div><div class="ds117-f"><label>사이트 매출 배분 <span class="hint">원 · VAT 별도</span></label><input class="ms-in num" data-f63="p:amount" value="${c0.sell?N(c0.sell):""}" onchange="dsSet('${s.id}','amount',this.value)"></div></div>
   <div class="ds117-sub" style="margin-top:16px">이 사이트에 배정된 매입 계약 <span class="hint" style="font-weight:400">업체 추가·배정은 메인 Deal Sheet › 사이트별 배분에서</span></div>
   <div class="dss-tw"><table class="dss-t m59-t"><thead><tr><th>분야</th><th>업체</th><th>계약 상태</th><th class="n">금액</th></tr></thead><tbody>${sl.map(x=>`<tr><td>${esc(x.field||"")}</td><td>${esc(subName(x))}</td><td>${esc(x.cst||"")}</td><td class="n">${Number(x.amount)?N(x.amount):"—"}</td></tr>`).join("")||`<tr><td colspan="4" class="em">배정된 업체 없음</td></tr>`}</tbody>
   ${sl.length?`<tfoot><tr><td colspan="3">합계</td><td class="n">${N(c0.buy)}</td></tr></tfoot>`:""}</table></div>
   <button class="btn btn-secondary btn-sm" style="margin-top:10px" onclick="dsSite('${pr.id}','')">메인에서 배정하기</button>`}}

// ---- Deal Sheet 탭 그리기
const _r=renderDetail;renderDetail=function(){const r=_r.apply(this,arguments);
 try{const p=_proj(detailId),c=$("dContent");if(!p||!c||detailTab!=="deal"||!sitesOf(p.id).length)return r;
  let cur=DS[p.id]||"";const s=cur&&sites.find(x=>x.id===cur&&x.projectId===p.id);if(cur&&!s){cur="";DS[p.id]=""}
  if(s){c.innerHTML=ds117Html(px(s));c.querySelectorAll(".ta64").forEach(x=>{try{ta64(x)}catch(e){}});siteFix(c,s,p)}
  else{const ds=c.querySelector(".ds117");if(ds)ds.insertAdjacentHTML("afterbegin",alloc(p))}
  c.insertAdjacentHTML("afterbegin",bar(p,cur))}catch(e){console.error("[dsite]",e)}return r};

const st=document.createElement("style");st.id="dsite-css";st.textContent=`
.dss-bar{display:flex;gap:6px;align-items:stretch;overflow-x:auto;padding:4px;margin:0 0 14px;border:1px solid var(--border);border-radius:12px;background:var(--bg-elev)}
.dss-k{align-self:center;font-size:11px;font-weight:700;letter-spacing:.12em;color:var(--accent);padding:0 8px 0 6px;white-space:nowrap}
.dss-bar button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:2px;padding:7px 12px;border-radius:9px;min-width:112px;transition:background .12s}
.dss-bar button:hover{background:var(--bg-elev2)}.dss-bar button.on{background:color-mix(in srgb,var(--accent) 10%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent) 45%,transparent)}
.dss-bar b{font-size:13px;font-weight:700;color:var(--text);white-space:nowrap}.dss-bar em{font-style:normal;font-size:11.5px;color:var(--text-faint);white-space:nowrap;font-variant-numeric:tabular-nums}
.dss-st{font-style:normal;font-size:11px;font-weight:700;padding:1px 7px;border-radius:99px;background:var(--bg-elev2);color:var(--text-dim);white-space:nowrap}
.dss-st.y{background:color-mix(in srgb,var(--success) 14%,transparent);color:var(--success)}.dss-st.w{background:color-mix(in srgb,var(--warning) 16%,transparent);color:var(--warning)}.dss-st.n{background:color-mix(in srgb,var(--danger) 14%,transparent);color:var(--danger)}
.dss-box{border:1px solid var(--border);border-radius:12px;background:var(--bg-elev);padding:16px 18px;margin:0 0 14px}
.dss-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px}.dss-h b{font-size:15px;font-weight:800;display:block;margin-bottom:2px}
.dss-chk{font-size:12px;font-weight:700;padding:4px 10px;border-radius:99px;white-space:nowrap}.dss-chk.y{background:color-mix(in srgb,var(--success) 12%,transparent);color:var(--success)}.dss-chk.n{background:color-mix(in srgb,var(--danger) 12%,transparent);color:var(--danger)}
.dss-tw{border:1px solid var(--border);border-radius:10px;overflow-x:auto}
.main table.dss-t{width:100%!important;min-width:0!important;table-layout:auto!important;border-collapse:collapse;font-size:13px}
.main table.dss-t th{text-align:left!important;font-size:12px;font-weight:600;color:var(--text-faint);background:var(--bg-elev);padding:8px 10px;border-bottom:1px solid var(--border);white-space:nowrap}
.main table.dss-t td{text-align:left!important;padding:6px 10px;border-bottom:1px solid var(--border);border-left:0;border-right:0;color:var(--text);vertical-align:middle}
.main table.dss-t :is(th,td).n{text-align:right!important;font-variant-numeric:tabular-nums}
.main table.dss-t tbody tr:hover td{background:color-mix(in srgb,var(--bg-elev2) 60%,transparent)}
.main table.dss-t td.neg{color:var(--danger)}.main table.dss-t td.em{color:var(--text-faint);text-align:center!important;padding:14px}
.main table.dss-t tr.un td{color:var(--text-dim);font-style:italic}
.main table.dss-t tfoot td{font-weight:700;background:var(--bg-elev2);border-bottom:0}.main table.dss-t tfoot tr.ref td{font-weight:500;color:var(--text-dim);background:transparent}
.dss-t input.ms-in{width:140px;min-height:30px;text-align:right}.dss-t select.ms-in{width:100%;min-height:30px}
.dss-a{all:unset;cursor:pointer;font-weight:700;color:var(--accent)}.dss-a:hover{text-decoration:underline}
.dss-two{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}.dss-sub{font-size:12.5px;font-weight:700;color:var(--text-dim);margin:0 0 6px}
.dss-lock :is(input,select,textarea){opacity:.7;cursor:not-allowed}.dss-in{font-size:10.5px;font-weight:600;padding:1px 6px;border-radius:99px;background:var(--bg-elev2);color:var(--text-faint)}
.dss-of{font-size:12px;font-weight:600;color:var(--text-faint);margin-left:6px}
@media(max-width:1100px){.dss-two{grid-template-columns:1fr}}
.dss-sm{font-size:10.5px;font-weight:700;padding:1px 5px;border-radius:99px;color:var(--accent,#2563eb);background:color-mix(in srgb,var(--accent,#2563eb) 12%,transparent)}
`;document.head.appendChild(st);
})();
