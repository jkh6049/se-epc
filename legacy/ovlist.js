// ===================== 개요서 모아보기 (2026-12-24) =====================
// 12/24 건호: 현장마다 들어가 열던 개요서를 한 곳에 모아 두고 바로 PDF로 — 결재 상황·리비전이 같이 보이게
//  여기서 따로 저장하는 값 없음: 개요서 = report.js docHtml(Deal Sheet 값) · 결재 = p.ap117 / p.apH117 · 리비전 = p.rev117
//  PDF = 인쇄 창을 열어 브라우저의 'PDF로 저장' · 여러 현장을 골라 한 파일로 묶을 수 있음
(function(){
"use strict";
const N=v=>Math.round(Number(v)||0).toLocaleString("ko-KR");
const E=v=>{v=Number(v)||0;const a=Math.abs(v);return a>=1e8?(v/1e8).toFixed(2)+"억":a>=1e4?Math.round(v/1e4).toLocaleString("ko-KR")+"만":N(v)};
const D=s=>s?kstIso(s).slice(0,10).replace(/-/g,"."):"";
const S={f:"all",q:"",sel:new Set(),open:new Set()};
const lastAp=p=>(p.rev117||[]).find(r=>r.kind==="승인")||null;
function stOf(p){const a=p.ap117||{},b=lastAp(p);let n=0;try{n=b&&window.ap117Since?ap117Since(p).length:0}catch(e){}
 if(a.st==="요청")return{k:"req",t:"결재 중",c:"w",o:0};if(a.st==="반려")return{k:"rej",t:"반려",c:"n",o:1};
 let ev=false;try{ev=!!(window.ap117Ever&&ap117Ever(p))}catch(e){}
 if(b||ev)return n?{k:"chg",t:"승인 후 변경 "+n,c:"w",o:2,n}:{k:"ok",t:"승인",c:"y",o:3};return{k:"none",t:"미요청",c:"",o:4}}
// 이익률은 매입 금액이 다 들어온 현장만 (일부만 넣은 상태의 높은 이익률이 그대로 보이지 않게 · 현장 개요의 예상 이익률과 같은 기준)
const full=c=>!!c.sell&&(c.est||((c.sl||[]).length>0&&c.sl.every(x=>Number(x.amount)>0)));
const F=[["all","전체"],["req","결재 중"],["ok","승인"],["chg","승인 후 변경"],["rej","반려"],["none","미요청"]];
function rows(){return projects.map(p=>{let c={sell:0,rate:0,pf:0};try{c=ds117Pl(p)}catch(e){}return{p,c,s:stOf(p),rv:(p.rev117||[])[0]||null}})
 .sort((a,b)=>a.s.o-b.s.o||String(b.p.updatedAt||"").localeCompare(String(a.p.updatedAt||"")))}

// ---- 개요서 창 (한 건 또는 여러 건 묶음) · print=true 면 열리자마자 인쇄 창
function open(ids,print){const ps=ids.map(id=>proj(id)).filter(Boolean);if(!ps.length)return;
 const w=window.open("","_blank");if(!w){alert("팝업이 막혀 있습니다. 이 사이트의 팝업을 허용해 주세요.");return}
 const docs=ps.map(p=>ov117Html(p)),MK='<div class="pg">',cut=h=>{const a=h.indexOf(MK),b=h.lastIndexOf("<script>");return[h.slice(0,a),h.slice(a,b)]};
 let[head,body]=cut(docs[0]);
 if(ps.length>1){body=docs.map(h=>cut(h)[1]).join("\n");head=head.replace(/<title>[^<]*<\/title>/,`<title>사업개요서_${ps.length}건_${kstIso(new Date().toISOString()).slice(2,10).replace(/-/g,"")}</title>`)}
 w.document.open();w.document.write(head+body+(print?'<script>window.addEventListener("load",function(){setTimeout(function(){window.print()},350)})<\/script>':"")+"</body></html>");w.document.close()}
window.ov119Open=(id,print)=>open([id],!!print);
window.ov119Batch=function(){const ids=rows().filter(r=>S.sel.has(r.p.id)).map(r=>r.p.id);if(!ids.length){toast("묶을 현장을 먼저 선택하세요");return}open(ids,true)};
window.ov119Set=function(k,v){S[k]=v;render();if(k==="q")setTimeout(()=>{const e=document.getElementById("ovQ");if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}},0)};
window.ov119Sel=function(id,on){if(id==="*"){const L=list();L.every(r=>S.sel.has(r.p.id))?L.forEach(r=>S.sel.delete(r.p.id)):L.forEach(r=>S.sel.add(r.p.id))}else on?S.sel.add(id):S.sel.delete(id);render()};
window.ov119Tog=function(id){S.open.has(id)?S.open.delete(id):S.open.add(id);render()};
function list(){const q=S.q.trim().toLowerCase();return rows().filter(r=>(S.f==="all"||r.s.k===S.f)&&(!q||[r.p.name,r.p.short,r.p.client,(r.p.ap117||{}).title].join(" ").toLowerCase().includes(q)))}

// ---- 펼친 줄: 리비전 + 결재 이력
function detail(p){const rv=p.rev117||[],aps=[];if(p.ap117&&p.ap117.id)aps.push(p.ap117);(p.apH117||[]).forEach(r=>aps.push(r));let now=null;try{now=window.rev117Now?rev117Now(p):null}catch(e){}
 const stT=r=>r.st==="요청"?"결재 중":r.st||"취소",stC=r=>r.st==="승인"?"y":r.st==="반려"?"n":r.st==="요청"?"w":"";
 return`<div class="ovl-d"><div><div class="ovl-dh"><b>리비전</b><span>${rv.length?`${rv.length}건${now&&now.chg?` · Rev.${now.no} 이후 변경 ${now.chg}건 (개요서에 표시됨)`:""}`:"없음 — 승인하면 자동으로 생김"}</span><button class="btn btn-secondary btn-sm" onclick="event.stopPropagation();rev117Open('${p.id}')">비교</button></div>
  ${rv.slice(0,6).map(r=>`<div class="ovl-i"><span class="no">Rev.${r.no}</span><div><b>${esc(r.reason||"")}</b><em>${D(r.at)} · ${esc(r.who||"")} · ${r.kind==="승인"?"승인 시 자동":"직접 저장"} · 매출 ${E(r.data.pl.sell)} · 이익률 ${Number(r.data.pl.rate).toFixed(1)}%</em></div></div>`).join("")}${rv.length>6?`<div class="ovl-m">외 ${rv.length-6}건</div>`:""}</div>
 <div><div class="ovl-dh"><b>결재</b><span>${aps.length?aps.length+"건":"요청 없음"}</span>${aps.length?`<button class="btn btn-secondary btn-sm" onclick="event.stopPropagation();ap117Open('${p.id}')">결재 창</button>`:""}</div>
  ${aps.slice(0,6).map(r=>`<div class="ovl-i"><span class="ap117-b ${stC(r)}">${esc(stT(r))}${r.st==="승인"&&r.rev?" Rev."+r.rev:""}</span><div><b>${esc(r.title||"승인 요청")}</b><em>요청 ${esc(r.reqBy||"")} ${D(r.reqAt)}${r.by&&r.st!=="요청"?` · 결재 ${esc(r.by)} ${D(r.at)}`:""}${r.note?` · ${esc(String(r.note).slice(0,60))}`:""}</em></div></div>`).join("")}${aps.length>6?`<div class="ovl-m">외 ${aps.length-6}건</div>`:""}</div></div>`}

function html(){const all=rows(),L=list(),min=Number((settings.adm117||{}).minRate)>0?Number(settings.adm117.minRate):8,cnt=k=>all.filter(r=>k==="all"||r.s.k===k).length;
 [...S.sel].forEach(id=>{if(!all.some(r=>r.p.id===id))S.sel.delete(id)});
 const allOn=L.length>0&&L.every(r=>S.sel.has(r.p.id));
 const row=r=>{const p=r.p,a=p.ap117||{},op=S.open.has(p.id);
  return`<tr class="ovl-r${op?" op":""}" onclick="ov119Tog('${p.id}')"><td class="ck" onclick="event.stopPropagation()"><input type="checkbox" ${S.sel.has(p.id)?"checked":""} onchange="ov119Sel('${p.id}',this.checked)" aria-label="선택"></td>
  <td><b>${esc(p.name)}</b><em>${esc(p.client||"원청 미입력")}${a.title&&a.st?` · ${esc(a.title)}`:""}</em></td>
  <td class="n">${r.c.sell?E(r.c.sell):"—"}</td><td class="n ${full(r.c)&&r.c.rate<min?"ng":""}" title="${r.c.sell&&!full(r.c)?"매입 계약 금액이 다 들어오면 표시":""}">${full(r.c)?r.c.rate.toFixed(1)+"%":"—"}</td>
  <td><span class="ap117-b ${r.s.c}">${esc(r.s.t)}</span>${a.st==="요청"?`<em>${esc(a.reqBy||"")} ${D(a.reqAt)}</em>`:a.at&&(a.st==="승인"||a.st==="반려")?`<em>${esc(a.by||"")} ${D(a.at)}</em>`:""}</td>
  <td>${r.rv?`<b>Rev.${r.rv.no}</b><em>${D(r.rv.at)}</em>`:`<span class="mut">—</span>`}</td><td class="mut">${D(p.updatedAt)}</td>
  <td class="bt" onclick="event.stopPropagation()"><button class="btn btn-secondary btn-sm" onclick="ov119Open('${p.id}')">보기</button><button class="btn btn-sm" onclick="ov119Open('${p.id}',true)">PDF</button></td></tr>
  ${op?`<tr class="ovl-x"><td></td><td colspan="7">${detail(p)}</td></tr>`:""}`};
 return`<div class="apt ovl"><section class="apt-s"><div class="apt-f"><span class="view-seg">${F.map(([k,t])=>`<button class="${S.f===k?"active":""}" onclick="ov119Set('f','${k}')">${t} <span class="tl-c">${cnt(k)}</span></button>`).join("")}</span>
  <input id="ovQ" value="${esc(S.q)}" placeholder="현장·원청·요청 제목 검색" onchange="ov119Set('q',this.value)"><span style="flex:1"></span>
  <span class="hint">${S.sel.size?`${S.sel.size}건 선택`:"여러 건을 골라 한 PDF로"}</span><button class="btn btn-sm" ${S.sel.size?"":"disabled"} onclick="ov119Batch()">선택한 개요서 PDF로 묶기</button></div>
 ${L.length?`<table class="apt-t ovl-t"><thead><tr><th class="ck"><input type="checkbox" ${allOn?"checked":""} onchange="ov119Sel('*')" aria-label="전체 선택"></th><th>현장</th><th class="n">계약금액</th><th class="n">이익률</th><th>결재</th><th>리비전</th><th>최종 수정</th><th></th></tr></thead><tbody>${L.map(row).join("")}</tbody></table>`:`<div class="apt-em">해당하는 현장 없음</div>`}
 <div class="hint" style="margin-top:10px">줄을 누르면 리비전·결재 이력 · 개요서는 지금 Deal Sheet 값으로 만들어지고 머리글에 리비전(이후 변경 건수)과 결재 도장이 찍힘 · [PDF]는 인쇄 창에서 'PDF로 저장' · 2쪽 = 사업구도 및 자금 흐름</div></section></div>`}
function render(){const e=document.getElementById("tab-ov119");if(e&&e.style.display!=="none")e.innerHTML=html()}
window.ov119Render=render;

try{const m=document.querySelector("main.main")||document.querySelector(".main");if(m&&!document.getElementById("tab-ov119")){const d=document.createElement("div");d.id="tab-ov119";d.style.display="none";const te=document.getElementById("tab-erp");if(te)te.after(d);else m.appendChild(d)}
 TAB_TITLE.ov119=["개요서","현장별 사업 개요서 모아보기 · 결재 상황 · 리비전 · PDF"];
 const _st=switchTab;switchTab=function(n){const e=document.getElementById("tab-ov119");if(e)e.style.display="none";const r=_st.apply(this,arguments);if(n==="ov119"&&e){e.style.display="block";render()}return r};
 const _ra=renderAll;renderAll=function(){const r=_ra.apply(this,arguments);try{render()}catch(e){}return r};
 if(decodeURIComponent((location.hash||"").slice(1))==="ov119")setTimeout(()=>{try{switchTab("ov119")}catch(e){}},0);}catch(e){console.error("[ov119 tab]",e)}

const st=document.createElement("style");st.id="ov119-css";st.textContent=`
.ovl #ovQ{width:240px}
.ovl-t{border-collapse:separate;border-spacing:0}
.ovl-t thead th{position:sticky;top:var(--ovl-top,0px);z-index:2;background:var(--bg-elev);font-size:12px;font-weight:700;color:var(--text-dim);text-align:left;padding:9px 10px;border-bottom:1px solid var(--border)}
.ovl-t th.n,.ovl-t td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.ovl-t td.n.ng{color:var(--danger,#dc2626);font-weight:700}
.ovl-t td{padding:10px;vertical-align:middle}.ovl-t .ck{width:34px;text-align:center}
.ovl-r{cursor:pointer;transition:background .12s}.ovl-r:hover,.ovl-r.op{background:var(--bg-elev2)}
.ovl-t td b{font-weight:700}.ovl-t td em{display:block;font-style:normal;font-size:12px;color:var(--text-dim);margin-top:2px}.ovl-t .mut{color:var(--text-dim);font-size:12.5px}
.ovl-t td.bt{white-space:nowrap;text-align:right}.ovl-t td.bt .btn+.btn{margin-left:6px}
.ovl-x td{padding:0 10px 14px!important;background:var(--bg-elev2)}
.ovl-d{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.ovl-d>div{border:1px solid var(--border);border-radius:10px;background:var(--bg-elev);padding:10px 12px}
.ovl-dh{display:flex;align-items:baseline;gap:8px;margin-bottom:6px}.ovl-dh b{font-size:13.5px;font-weight:800}.ovl-dh span{font-size:12px;color:var(--text-dim)}.ovl-dh button{margin-left:auto}
.ovl-i{display:flex;gap:10px;align-items:flex-start;padding:6px 0;border-top:1px solid color-mix(in srgb,var(--border) 60%,transparent)}.ovl-i .no{flex:0 0 auto;font-size:12px;font-weight:800;color:var(--accent,#2563eb);min-width:42px}.ovl-i .ap117-b{flex:0 0 auto;white-space:nowrap}
.ovl-i b{font-size:13px}.ovl-i em{display:block;font-style:normal;font-size:12px;color:var(--text-dim)}.ovl-m{font-size:12px;color:var(--text-dim);padding-top:4px}
@media(max-width:860px){.ovl-d{grid-template-columns:1fr}.ovl-t th:nth-child(7),.ovl-t td:nth-child(7),.ovl-t th:nth-child(6),.ovl-t td:nth-child(6){display:none}}
`;document.head.appendChild(st);
})();
