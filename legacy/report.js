// ===================== 사업 개요서 (A4 한 장) · 계약 승인 기록 (2026-12-11) =====================
// 건호 12/11: 대금 지급·수금 등 품의마다 첨부가 많아 결재가 복잡함 → '우리가 이렇게 관리하고 있다'는 개요서 1장을 사내 결재에 첨부해 결재 간소화
//  내용 = 계약 구도 · 손익 · 수금·지급 조건 · 진행 현황 · 리스크 · 관리 근거(입력 체크·변경 이력·승인 기록) — Deal Sheet 입력값에서 자동 생성
//  전무 승인 = 계정 도입 전 임시 기록 (이 브라우저의 사용자 이름 기준) · 계정이 생기면 로그인 사용자로 바뀜
//  이익률 기준(기본 8%)은 참고 표시만 — 막지 않음 · 관리자 화면에서 바꿈
(function(){
"use strict";
const N=v=>{v=Math.round(Number(v)||0);return v.toLocaleString("ko-KR")};
const E=v=>{v=Number(v)||0;const a=Math.abs(v);return a>=1e8?(v/1e8).toFixed(2)+"억":a>=1e4?Math.round(v/1e4).toLocaleString("ko-KR")+"만":N(v)};
const D=s=>s?String(s).slice(0,10).replace(/-/g,"."):"";
const now=()=>new Date().toISOString();
const ADM=()=>settings.adm117||{};
const MIN=()=>Number(ADM().minRate)>0?Number(ADM().minRate):8;
const users=()=>(ADM().users||[]);
const approvers=()=>users().filter(u=>u.ap);
const me=()=>meName()||"";
const canAp=()=>{const a=approvers();if(!a.length)return true;const m=me();return!!m&&a.some(u=>m===u.name||m.startsWith(u.name+" ")||m.startsWith(u.name))};
function snap(p){const c=ds117Pl(p);return{sell:c.sell,buy:c.buy,dc:c.dc,pf:c.pf,rate:Math.round(c.rate*100)/100,subs:c.sl.length}}
// 12/11 건호: 승인 요청은 한 종류 — 올릴 때 제목을 적음(계약 승인 · 변경 계약 · 설계변경 등) · 개요서에 제목과 '직전 승인 대비 변경 내역' 표시
const lastAp=p=>(p.rev117||[]).find(r=>r.kind==="승인")||null;
const ever=p=>!!lastAp(p)||!!(p.ap117&&(p.ap117.st==="승인"||(p.ap117.log||[]).some(l=>l.t==="승인")));
window.ap117Ever=ever;
function since(p){const b=lastAp(p);return b?diff(b.data,revData(p)):[]}
function changed(p){return since(p).map(x=>`${x.l} ${x.a} → ${x.b}`)}
window.ap117Changed=changed;window.ap117Since=since;

// ---- 승인 기록
function rec(p,t,x){const a=p.ap117=p.ap117||{};(a.log=a.log||[]).unshift(Object.assign({at:now(),who:me()||"이름 미설정",t,title:a.title||""},x||{}));a.log=a.log.slice(0,40)}
function done(p){p.updatedAt=now();save();try{dlR64()}catch(e){}try{if(curTab==="home")renderHome();if(curTab==="projects")renderProjects();if(curTab==="ap117"&&window.ap117Render)ap117Render()}catch(e){}}
window.ap117Req=function(pid){const p=proj(pid);if(!p)return;if(!me()){alert("승인 요청자 이름이 없습니다. 오른쪽 위 설정에서 내 이름을 먼저 입력하세요.");return}
 let ck=[];try{ck=ds117Checks(p)}catch(e){}const miss=ck.filter(x=>!x[1]).map(x=>"· "+x[0]);const b=lastAp(p),dl=since(p);
 if(b&&!dl.length&&!confirm(`Rev.${b.no} 승인 이후 바뀐 내용이 없습니다. 그래도 승인 요청을 올릴까요?`))return;
 const def=!b?"계약 승인":"변경 승인 — "+dl.slice(0,3).map(x=>x.l.replace(/^업체 · /,"")).join(", ");
 const title=prompt(`승인 요청 제목${b?`\n(직전 승인 Rev.${b.no} 대비 변경 ${dl.length}건 — 개요서에 변경 내역이 함께 나옴)`:""}${miss.length?`\n\n입력 체크 미완료 ${miss.length}건 (요청은 가능)`:""}`,def);if(title===null)return;if(!title.trim()){alert("제목을 입력하세요");return}
 const a=p.ap117=p.ap117||{};Object.assign(a,{id:"ar"+uid(),title:title.trim(),st:"요청",reqBy:me(),reqAt:now(),by:"",at:"",note:"",base:b?{no:b.no,at:b.at}:null,data:revData(p),snap:snap(p)});rec(p,"승인 요청");done(p);toast("승인 요청 — 대표·임원진 '승인' 탭에 표시됨")};
window.ap117Do=function(pid,st){const p=proj(pid);if(!p||!p.ap117||p.ap117.st!=="요청")return;if(!me()){alert("오른쪽 위 설정에서 내 이름을 먼저 입력하세요.");return}
 if(!canAp()){alert(`승인 권한이 없는 이름입니다 (${me()}).\n관리자 화면에서 승인 권한자를 지정합니다.`);return}
 const a=p.ap117;const note=prompt(`${a.title}\n\n${st==="승인"?"승인 의견 (선택)":"반려 사유"}`,"");if(note===null)return;if(st==="반려"&&!note.trim()){alert("반려 사유를 입력하세요");return}
 a.st=st;a.by=me();a.at=now();a.note=note.trim();if(st==="승인"){a.rev=revSave(p,a.title+(a.note?" · "+a.note:""),"승인")}rec(p,st,{note:a.note});done(p);toast(st==="승인"?`승인 기록 — Rev.${a.rev}`:"반려 기록")};
window.ap117Cancel=function(pid){const p=proj(pid);if(!p||!p.ap117||p.ap117.st!=="요청")return;if(!confirm(`'${p.ap117.title}' 승인 요청을 취소합니다. (기록은 남음)`))return;rec(p,"요청 취소");p.ap117.st="";done(p)};

// ---- Deal Sheet 오른쪽 카드
window.ap117Card=function(p){const a=p.ap117||{},st=a.st||"",b=lastAp(p),dl=since(p),ap=approvers();
 const badge=st==="요청"?`<span class="ap117-b w">승인 요청 중</span>`:st==="반려"?`<span class="ap117-b n">반려</span>`:b?(dl.length?`<span class="ap117-b w">Rev.${b.no} 이후 변경 ${dl.length}</span>`:`<span class="ap117-b y">승인 Rev.${b.no}</span>`):`<span class="ap117-b">미승인</span>`;
 return`<div class="ds117-card ap117"><div class="ds117-ch"><b>승인 · 개요서</b>${badge}</div>
 ${a.title&&st?`<div class="ap117-t">${esc(a.title)}</div>`:""}
 ${st==="요청"?`<div class="ap117-l"><span>요청</span><b>${esc(a.reqBy)}</b><em>${D(a.reqAt)}</em></div>`:""}
 ${(st==="승인"||st==="반려")&&a.by?`<div class="ap117-l"><span>${st}</span><b>${esc(a.by)}</b><em>${D(a.at)}</em></div>${a.note?`<div class="ap117-n">${esc(a.note)}</div>`:""}`:""}
 ${st!=="요청"&&b&&dl.length?`<div class="ap117-w">직전 승인(Rev.${b.no}) 이후 변경 ${dl.length}건 · 변경 승인 요청 필요</div>`:""}
 <div class="ds117-xb"><button class="btn btn-sm" onclick="ov117Open('${p.id}')">개요서 보기·출력</button>
 ${st!=="요청"?`<button class="btn btn-secondary btn-sm" onclick="ap117Req('${p.id}')">승인 요청</button>`:`<button class="btn btn-sm ap117-ok" onclick="ap117Do('${p.id}','승인')">승인</button><button class="btn btn-secondary btn-sm" onclick="ap117Do('${p.id}','반려')">반려</button><button class="btn btn-secondary btn-sm" onclick="ap117Cancel('${p.id}')">요청 취소</button>`}</div>
 <div class="hint" style="margin-top:8px">요청할 때 제목을 적음(계약 승인·변경 계약·설계변경 등) · 계정 도입 전 임시 기록${ap.length?` · 승인 권한: ${ap.map(u=>esc(u.name)).join(", ")}`:" · 승인 권한자는 관리자 화면에서 지정"}</div></div>`};

// ---- 개요서
function docHtml(p){const c=ds117Pl(p),X=p.xl66||{},T=X.terms||{},O=X.ov||{},a=p.ap117||{},min=MIN();let ck=[];try{ck=ds117Checks(p)}catch(e){}
 const sl=c.sl.slice().sort((x,y)=>(Number(y.amount)||0)-(Number(x.amount)||0)),show=sl,more=[];
 const rin=rounds64(p.id,"수금"),rshow=rin;const paid=rin.filter(y=>y.status==="완료"||y.paidDate).reduce((t,y)=>t+(Number(y.amount)||0),0);
 const rk=p.risk63||[],open=rk.filter(r=>r.st!=="해소");let nm=null;try{nm=nextMs(p)}catch(e){}
 const ty=String(typeLabel(p.type)||"");const kind=p.sales117?p.sales117.kind:(p.source||"");
 const outT=T.out||sl.map(s=>{const t=termsTxt64(rounds64(p.id,"지급",s.id));return t?subName(s)+" "+t:""}).filter(Boolean).join(" / ");
 const no=`SE-EPC-${(a.reqAt||now()).slice(2,10).replace(/-/g,"")}-${String(p.id).slice(-4).toUpperCase()}`;
 const xlog=(X.log||[])[0];
 const base=lastAp(p),reqOpen=a.st==="요청",RV=n=>(p.rev117||[]).find(r=>r.no===n);let bs,cmp;
 if(reqOpen){bs=a.base?RV(a.base.no):null;cmp=a.data||revData(p)}else if(a.st==="승인"&&a.rev){bs=a.base?RV(a.base.no):null;cmp=(RV(a.rev)||{}).data||revData(p)}else{bs=base;cmp=revData(p)}
 const dl=bs?diff(bs.data,cmp):[];const K=new Set(dl.map(x=>x.k));const H=(k,c)=>{const on=K.has(k);return on||c?` class="${[c||"",on?"chg":""].join(" ").trim()}"`:""};
 const title=a.title&&(a.st==="요청"||a.st==="승인"||a.st==="반려")?a.title:"사업 개요서";
 const stamp=a.st==="승인"?`<div class="stp">승인<small>${D(a.at)}</small></div>`:a.st==="반려"?`<div class="stp n">반려<small>${D(a.at)}</small></div>`:"";
 const rate=c.sell?c.rate:0,ok=rate>=min;
 return`<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>사업개요서_${esc(String(p.short||p.name).slice(0,20))}</title><style>
@page{size:A4 portrait;margin:11mm 12mm}
tr,.hd,.kv,.g2>div,.ck,.warn,.ft{break-inside:avoid;page-break-inside:avoid}h2{break-after:avoid;page-break-after:avoid}thead{display:table-header-group}
.blk{break-inside:avoid;page-break-inside:avoid}*{box-sizing:border-box}
body{margin:0;font-family:"Malgun Gothic","맑은 고딕",sans-serif;color:#111;font-size:8.6pt;line-height:1.38;background:#e9ecf1}
.pg{width:210mm;min-height:297mm;margin:12px auto;background:#fff;padding:11mm 12mm;box-shadow:0 4px 24px rgba(0,0,0,.15)}
@media print{body{background:#fff}.pg{margin:0;box-shadow:none;width:auto;min-height:0;padding:0}.tb{display:none}.g2{display:block}.g2>div{margin-bottom:2px}}
.tb{position:sticky;top:0;display:flex;gap:8px;justify-content:center;padding:10px;background:#1f2937}.tb button{font:600 13px "Malgun Gothic";padding:7px 16px;border-radius:7px;border:0;cursor:pointer}.tb .p{background:#2563eb;color:#fff}
.hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:7px}
.hd h1{font-size:17pt;margin:0;letter-spacing:-.02em}.hd .s{font-size:8pt;color:#555;margin-top:3px}
.ap{border-collapse:collapse;font-size:8pt;position:relative}.ap td,.ap th{border:1px solid #333;text-align:center;padding:2px 6px;min-width:19mm}.ap th{background:#f1f3f6;font-weight:700}.ap td{height:13mm;vertical-align:middle}.ap td small{display:block;color:#555;font-size:7pt}
.stp{display:inline-grid;place-items:center;width:12mm;height:12mm;border:2px solid #c0262d;color:#c0262d;border-radius:50%;font-weight:800;font-size:9pt;line-height:1;transform:rotate(-8deg)}.stp small{font-size:5.5pt;color:#c0262d;font-weight:600}.stp.n{border-color:#555;color:#555}
h2{font-size:9.6pt;margin:8px 0 3px;padding-left:6px;border-left:3px solid #1d4ed8}
table.t{width:100%;border-collapse:collapse;table-layout:fixed}.t th,.t td{border:1px solid #c9ced6;padding:2.5px 5px;vertical-align:top;overflow:hidden;text-overflow:ellipsis}
.t th{background:#f3f5f8;font-weight:700;text-align:left;color:#333}.t .r{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.t .c{text-align:center}
.t tr.sum td{background:#f8fafc;font-weight:700}.t tr.pf td{background:#eef4ff;font-weight:800}
.kv th{width:17%}.kv td{width:33%}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ok{color:#15803d;font-weight:700}.ng{color:#b91c1c;font-weight:700}.mut{color:#666}
.ck{display:grid;grid-template-columns:repeat(2,1fr);gap:1px 10px;font-size:8pt}.ck span:before{content:"□ ";color:#999}.ck span.y:before{content:"■ ";color:#15803d}
.ft{margin-top:8px;border-top:1px solid #999;padding-top:4px;font-size:7.4pt;color:#555;display:flex;justify-content:space-between}
.chg{background:#fff3c4!important;box-shadow:inset 3px 0 0 #e0a100}.cl td.o{color:#777;text-decoration:line-through}.cl td.n{font-weight:700}.first{padding:4px 8px;border:1px dashed #9aa4b2;color:#444;font-size:8.4pt;margin:2px 0}
.warn{margin-top:4px;padding:3px 6px;border:1px solid #f59e0b;background:#fffbeb;font-size:8pt}
</style></head><body><div class="tb"><button class="p" onclick="window.print()">인쇄 / PDF 저장</button><button onclick="window.close()">닫기</button></div><div class="pg">
<div class="hd"><div><h1>${esc(title)}</h1><div class="s">사업 개요서 · 사내 결재 첨부용 · 문서번호 ${no}${(()=>{const r=rev117Now(p);return r?` · Rev.${r.no}${r.chg?` 이후 변경 ${r.chg}건`:""}`:""})()}</div><div class="s">${esc(p.name)}</div></div>
<table class="ap"><tr><th>작성</th><th>검토</th><th>승인</th></tr><tr><td>${esc(a.reqBy||O.sales||"")}<small>${D(a.reqAt)}</small></td><td></td><td>${stamp}${a.by?`<small>${esc(a.by)}</small>`:""}</td></tr></table></div>

${bs?`<h2>변경 내역 <span class="mut" style="font-weight:400">직전 승인 Rev.${bs.no} (${D(bs.at)}) 대비 · ${dl.length}건 · 본문의 노란 칸이 바뀐 곳</span></h2>
${dl.length?`<table class="t cl"><colgroup><col style="width:24%"><col style="width:30%"><col style="width:30%"><col style="width:16%"></colgroup><thead><tr><th>항목</th><th>직전 승인 (Rev.${bs.no})</th><th>${reqOpen?"이번 요청":"현재"}</th><th class="r">증감</th></tr></thead>${dl.map(x=>`<tr><td>${esc(x.l)}</td><td class="o">${esc(x.a)}</td><td class="n">${esc(x.b)}</td><td class="r">${esc(x.d||"")}</td></tr>`).join("")}</table>`:`<div class="mut">바뀐 항목 없음</div>`}`:(a.st==="요청"?`<div class="first">최초 승인 요청 — 이전 승인 없음</div>`:"")}
<h2>1. 사업 개요</h2><table class="t kv"><colgroup><col style="width:17%"><col style="width:33%"><col style="width:17%"><col style="width:33%"></colgroup><tr><th>프로젝트명</th><td colspan="3">${esc(p.name)}</td></tr>
<tr><th>사업 유형 · 용량</th><td${H("capacity")}>${esc(ty)}${p.capacity?` · ${esc(p.capacity)} kWp`:""}</td><th>수주 구분</th><td>${esc(kind||"")}</td></tr>
<tr><th>사업지</th><td colspan="3"${H("address")}>${esc(p.address||"")}</td></tr>
<tr><th>원청 (매출 계약)</th><td>${esc(p.client||"")}</td><th>발주처(사업주)</th><td>${esc(p.owner63||p.client||"")}</td></tr>
<tr><th>원청 계약일</th><td${H("contractDate")}>${D(p.contractDate)}</td><th>착공 → 준공 예정</th><td${K.has("start")||K.has("deadline")?' class="chg"':""}>${D(O.start)||"미정"} → ${D(p.deadline)||"미정"}</td></tr>
<tr><th>사업구도</th><td colspan="3"${H("struct63")}>${esc(p.struct63||"")}</td></tr></table>

<h2>2. 계약 구도 및 손익 <span class="mut" style="font-weight:400">(원, VAT 별도)</span></h2>
<table class="t"><colgroup><col style="width:15%"><col style="width:22%"><col style="width:27%"><col style="width:15%"><col style="width:8%"><col style="width:13%"></colgroup>
<thead><tr><th>구분</th><th>업체</th><th>역할 / 범위</th><th class="r">계약금액</th><th class="r">비율</th><th>계약 상태</th></tr></thead>
<tr class="sum"><td>원청 (매출)</td><td>${esc(p.client||"")}</td><td>EPC 도급</td><td${H("amount","r")}>${N(c.sell)}</td><td class="r">100%</td><td>${esc(p.cst64||(p.contractDate?"계약완료":"계약 전"))}</td></tr>
${show.map(s=>`<tr><td>${esc(s.xcat66||s.field||"")}</td><td>${esc(subName(s))}</td><td>${esc(s.scope||"")}</td><td${H("s:"+subName(s),"r")}>${N(s.amount)}</td><td class="r">${c.sell?(s.amount/c.sell*100).toFixed(1)+"%":""}</td><td>${esc(s.cst||(s.cdate?"계약완료":"계약 전"))}</td></tr>`).join("")}
${more.length?`<tr><td colspan="3" class="mut">외 ${more.length}건</td><td class="r">${N(more.reduce((t,s)=>t+(Number(s.amount)||0),0))}</td><td></td><td></td></tr>`:""}
<tr class="sum"><td colspan="3">매입 합계</td><td${H("buy","r")}>${N(c.buy)}</td><td class="r">${c.sell?(c.buy/c.sell*100).toFixed(1)+"%":""}</td><td></td></tr>
<tr><td colspan="3">기타 직접비 ${p.dcNote63?`<span class="mut">(${esc(p.dcNote63)})</span>`:""}</td><td${H("dc","r")}>${N(c.dc)}</td><td class="r">${c.sell&&c.dc?(c.dc/c.sell*100).toFixed(1)+"%":""}</td><td></td></tr>
<tr class="pf"><td colspan="3">예상 이익 (매출 − 매입 − 기타 직접비)</td><td${H("pf","r")}>${N(c.pf)}</td><td${H("rate","r")}>${c.sell?rate.toFixed(1)+"%":""}</td><td class="${ok?"ok":"ng"}">${c.sell?(ok?`기준 ${min}% 이상`:`기준 ${min}% 미달`):""}</td></tr></table>

<div class="g2"><div><h2>3. 수금 조건 (원청)</h2><table class="t"><colgroup><col style="width:34%"><col style="width:24%"><col style="width:22%"><col style="width:20%"></colgroup><tr><th>회차 · 조건</th><th class="r">금액</th><th>예정일</th><th>상태</th></tr>
${rshow.length?rshow.map(y=>`<tr><td>${esc(y.label||y.cond||"")}</td><td class="r">${N(y.amount)}</td><td>${D(y.planDate)}</td><td>${esc(y.status||"")}${y.paidDate?` ${D(y.paidDate).slice(5)}`:""}</td></tr>`).join(""):`<tr><td colspan="4">${esc(T.in||"회차 미입력")}</td></tr>`}

<tr class="sum"><td>수금 완료 / 계약</td><td class="r">${N(paid)}</td><td colspan="2">${c.sell?(paid/c.sell*100).toFixed(1)+"%":""}</td></tr></table></div>
<div><h2>4. 지급 조건 · 자금</h2><table class="t"><tr><th style="width:28%">지급 조건</th><td>${esc(outT||"미입력")}</td></tr><tr><th>자금 부담</th><td>${esc(T.burden||"—")}</td></tr><tr><th>자금 조달</th><td>${esc(O.fund||"—")}</td></tr></table>
<h2>5. 진행 현황</h2><table class="t"><tr><th style="width:28%">현재 단계</th><td>${esc(stageName(p.stage))}${p.sales117&&!ever(p)?" (계약 승인 전)":""}</td></tr><tr><th>마일스톤 진척</th><td>${progress(p)}%${nm?` · 다음: ${esc(nm.name)} ${D(nm.planDate)}`:""}</td></tr><tr><th>인수 담당</th><td>${esc(O.hoBy||p.owner||"미지정")}</td></tr></table></div></div>

<h2>6. 특별조건 · 리스크 <span class="mut" style="font-weight:400">검토 ${rk.length}항목 · 미해소 ${open.length}건</span></h2>
<table class="t"><colgroup><col style="width:24%"><col style="width:58%"><col style="width:18%"></colgroup><thead><tr><th>항목</th><th>리스크 및 대응</th><th>상태</th></tr></thead>
${(open.length?open:rk).map(r=>`<tr><td>${esc(r.item||"")}</td><td>${esc(r.r||r.m||"")}</td><td>${esc(r.st||"")}</td></tr>`).join("")||`<tr><td colspan="3" class="mut">검토 항목 없음</td></tr>`}
</table>

<h2>7. 관리 근거 (검증)</h2><table class="t"><tr><th style="width:17%">입력 체크</th><td><b>${ck.filter(x=>x[1]).length}/${ck.length}</b><div class="ck">${ck.map(x=>`<span class="${x[1]?"y":""}">${esc(x[0])}</span>`).join("")}</div></td></tr>
<tr><th>기준 자료</th><td>${xlog?`사업구조 요약 엑셀 ${esc(xlog.file||"")} (${D(xlog.at)} · ${esc(xlog.who||"")})`:"시스템 화면 입력"} · 최종 수정 ${D(p.updatedAt)}</td></tr>
<tr><th>변경 이력</th><td>모든 입력 변경은 시스템 '변경 이력'에 칸 단위(누가·언제·이전값→새값)로 보관</td></tr>
<tr><th>승인 기록</th><td>${(a.log||[]).slice(0,5).map(l=>`${D(l.at)} ${esc(l.who)} ${esc(l.t)}${l.title?` [${esc(l.title)}]`:""}${l.note?` (${esc(l.note)})`:""}`).join(" · ")||"없음"}</td></tr>
<tr><th>리비전</th><td>${(p.rev117||[]).slice(0,5).map(r=>`Rev.${r.no} ${D(r.at)} ${esc(r.reason)}`).join(" · ")||"없음"}</td></tr></table>

<div class="ft"><span>에스에너지 EPC사업부 관리시스템 · Deal Sheet 입력값에서 자동 생성 · 분량에 따라 여러 장 · 승인은 계정 도입 전 임시 기록</span><span>출력 ${D(now())} ${new Date().toTimeString().slice(0,5)}</span></div>
</div><script>(function(){return;function fit(){var pg=document.querySelector(".pg"),ft=document.querySelector(".ft");if(!pg||!ft)return;document.documentElement.style.setProperty("--z","1");pg.style.zoom=1;
 var mm=96/25.4,h=ft.getBoundingClientRect().bottom-pg.getBoundingClientRect().top-11*mm,lim=275*mm;if(h>lim)pg.style.zoom=(lim/h).toFixed(3)}
 window.addEventListener("load",fit);window.addEventListener("beforeprint",fit)})()</script></body></html>`}
window.ov117Html=docHtml;
window.ov117Open=function(pid){const p=proj(pid);if(!p)return;const w=window.open("","_blank");if(!w){alert("팝업이 막혀 있습니다. 이 사이트의 팝업을 허용해 주세요.");return}w.document.open();w.document.write(docHtml(p));w.document.close()};

// ---- Deal Sheet 리비전 (12/11 건호: 사업 변경 등으로 Deal Sheet가 바뀌므로 판 관리 필요)
//  승인하면 자동으로 새 리비전 · 변경 계약·설계변경 등은 [리비전 저장]으로 직접 · 리비전끼리 또는 지금 값과 비교
function revData(p){const c=ds117Pl(p),X=p.xl66||{};return{name:p.name||"",client:p.client||"",amount:Number(p.amount)||0,contractDate:p.contractDate||"",deadline:p.deadline||"",capacity:String(p.capacity||""),address:p.address||"",struct63:p.struct63||"",
 dc:Number(p.dcAmt63)||0,start:(X.ov||{}).start||"",tin:(X.terms||{}).in||"",tout:(X.terms||{}).out||"",
 subs:c.sl.map(s=>({id:s.id,n:subName(s),f:s.xcat66||s.field||"",a:Number(s.amount)||0,st:s.cst||""})),
 rounds:rounds64(p.id,"수금").map(y=>({l:y.label||y.cond||"",a:Number(y.amount)||0,d:y.planDate||""})),
 risk:(p.risk63||[]).map(r=>({i:r.item||"",st:r.st||""})),pl:{sell:c.sell,buy:c.buy,dc:c.dc,pf:c.pf,rate:Math.round(c.rate*100)/100}}}
function flat(d){const m=new Map(),put=(k,l,v)=>m.set(k,[l,v]);
 put("name","프로젝트명",d.name);put("client","원청",d.client);put("amount","원청 계약금액",N(d.amount));put("contractDate","원청 계약일",d.contractDate);put("start","착공 예정",d.start);put("deadline","준공 예정",d.deadline);
 put("capacity","설치용량",d.capacity);put("address","사업지",d.address);put("struct63","사업구도",d.struct63);
 (d.subs||[]).forEach(s=>{put("s:"+s.n,`업체 · ${s.f} ${s.n}`,`${N(s.a)}${s.st?" · "+s.st:""}`)});
 put("buy","매입 합계",N(d.pl.buy));put("dc","기타 직접비",N(d.dc));put("pf","예상 이익",N(d.pl.pf));put("rate","이익률",d.pl.rate.toFixed(2)+"%");
 put("rounds","수금 회차",(d.rounds||[]).map(r=>`${r.l} ${E(r.a)}${r.d?" "+r.d.slice(5):""}`).join(" / "));put("tin","수금 조건",d.tin);put("tout","지급 조건",d.tout);
 put("risk","특별조건·리스크",(d.risk||[]).map(r=>`${r.i}(${r.st})`).join(", "));return m}
function diff(a,b){const A=flat(a),B=flat(b),keys=[...new Set([...A.keys(),...B.keys()])],out=[];keys.forEach(k=>{const x=A.get(k),y=B.get(k);const xv=x?x[1]:"",yv=y?y[1]:"";if(String(xv)!==String(yv)){const nx=Number(String(xv).replace(/[,%]/g,"")),ny=Number(String(yv).replace(/[,%]/g,""));const num=x&&y&&xv!==""&&yv!==""&&isFinite(nx)&&isFinite(ny)&&/^[\d,.\-%]+$/.test(String(xv))&&/^[\d,.\-%]+$/.test(String(yv));out.push({k,l:(x||y)[0],a:x?xv:"(없음)",b:y?yv:"(없음)",d:num?(/%/.test(String(xv))?((ny-nx)>=0?"+":"")+(ny-nx).toFixed(2)+"%p":((ny-nx)>=0?"+":"")+N(ny-nx)):""})}});return out}
const revs=p=>p.rev117||[];
function revSave(p,reason,kind){const l=p.rev117=p.rev117||[];const no=(l[0]?l[0].no:0)+1;l.unshift({no,at:now(),who:me()||"이름 미설정",reason:reason||"",kind:kind||"수동",data:revData(p)});p.rev117=l.slice(0,30);return no}
window.rev117Now=p=>{const l=revs(p);if(!l.length)return null;const d=diff(l[0].data,revData(p));return{no:l[0].no,chg:d.length,diff:d}};
window.rev117Badge=function(p){const r=rev117Now(p);return`<div class="rv ${r&&r.chg?"chg":""}"><span>리비전</span><b><button onclick="rev117Open('${p.id}')" title="리비전 기록·비교">${r?`Rev.${r.no}${r.chg?` · 변경 ${r.chg}`:""}`:"Rev.0 · 저장"}</button></b></div>`};
window.rev117Save=function(pid){const p=proj(pid);if(!p)return;const r=rev117Now(p);if(r&&!r.chg&&!confirm(`Rev.${r.no} 이후 바뀐 내용이 없습니다. 그래도 새 리비전을 만들까요?`))return;
 const why=prompt(`새 리비전 Rev.${(r?r.no:0)+1} 저장 — 사유 (예: 설계변경 · 변경 계약 · 업체 교체 · 금액 조정)`,"");if(why===null)return;if(!why.trim()){alert("사유를 입력하세요");return}
 const no=revSave(p,why.trim(),"수동");p.updatedAt=now();save();toast(`Rev.${no} 저장`);try{dlR64()}catch(e){}rev117Open(pid)};
let RVSEL={};
window.rev117Open=function(pid,a,b){const p=proj(pid);if(!p)return;const l=revs(p);const cur={no:"현재",data:revData(p)};
 const A=a!=null?l.find(x=>x.no===a):l[0],B=b!=null&&b!=="cur"?l.find(x=>x.no===b):cur;
 const df=A?diff(A.data,B.data):[];
 const opt=(sel,inc)=>`${inc?`<option value="cur" ${sel==="cur"?"selected":""}>현재 값</option>`:""}${l.map(x=>`<option value="${x.no}" ${sel===x.no?"selected":""}>Rev.${x.no} · ${D(x.at)} · ${esc(x.reason).slice(0,20)}</option>`).join("")}`;
 let d=document.getElementById("rv117");if(!d){d=document.createElement("div");d.id="rv117";d.className="dw117";d.onclick=e=>{if(e.target===d)d.remove()};document.body.appendChild(d)}
 d.innerHTML=`<aside class="dw117-p" role="dialog" aria-modal="true"><div class="dw117-h"><div><b>Deal Sheet 리비전</b><span>${esc(p.name)}</span></div><button class="btn-icon" onclick="this.closest('.dw117').remove()">×</button></div>
 <div class="dw117-b"><div class="rv117-act"><button class="btn btn-sm" onclick="rev117Save('${p.id}')">+ 새 리비전 저장</button><span class="hint">승인하면 자동으로 리비전이 생김 · 사업 변경 때는 직접 저장</span></div>
 ${l.length?`<div class="rv117-cmp"><select class="ms-in" onchange="rev117Open('${p.id}',+this.value,'${B.no==="현재"?"cur":B.no}')">${opt(A&&A.no,false)}</select><span>→</span><select class="ms-in" onchange="rev117Open('${p.id}',${A?A.no:"null"},this.value==='cur'?'cur':+this.value)">${opt(B.no==="현재"?"cur":B.no,true)}</select></div>
 <div class="rv117-sum">${df.length?`바뀐 항목 <b>${df.length}</b>건`:"바뀐 항목 없음"}</div>
 ${df.length?`<table class="rv117-t"><thead><tr><th>항목</th><th>Rev.${A.no}</th><th>${B.no==="현재"?"현재":"Rev."+B.no}</th></tr></thead><tbody>${df.map(x=>`<tr><td>${esc(x.l)}</td><td class="o">${esc(x.a)}</td><td class="n">${esc(x.b)}</td></tr>`).join("")}</tbody></table>`:""}
 <div class="rv117-ls"><b>기록</b>${l.map(x=>`<div class="rv117-i"><span class="no">Rev.${x.no}</span><div><b>${esc(x.reason||"")}</b><em>${D(x.at)} · ${esc(x.who)} · ${x.kind==="승인"?"승인 시 자동":"직접 저장"} · 매출 ${E(x.data.pl.sell)} · 이익률 ${x.data.pl.rate.toFixed(1)}%</em></div></div>`).join("")}</div>`
 :`<div class="apt-em">리비전이 아직 없음 · 지금 값을 Rev.1로 저장하면 이후 변경을 비교할 수 있음</div>`}</div></aside>`};

// ---- 대표·임원진 '승인' 탭 (12/11 건호): 결재가 필요한 항목이 자동으로 모임
//  1 계약 승인 요청(개요서) · 2 승인 후 금액이 바뀐 현장(재확인) · 3 실행예산 미승인(참고 — 승인은 원가 탭 결재 서류 기준이라 여기선 열기만)
//  + 최근 승인·반려 기록
function apItems(){const req=projects.filter(p=>p.ap117&&p.ap117.st==="요청").sort((a,b)=>String(a.ap117.reqAt).localeCompare(String(b.ap117.reqAt)));
 const hist=[];projects.forEach(p=>((p.ap117||{}).log||[]).forEach(l=>{if(/^(승인|반려)$/.test(l.t))hist.push(Object.assign({p},l))}));hist.sort((a,b)=>String(b.at).localeCompare(String(a.at)));
 return{req,hist:hist.slice(0,20)}}
window.ap117Count=()=>apItems().req.length;
function apHtml(){const x=apItems(),ap=approvers(),ok=canAp();
 const pl=p=>{let c={sell:0,rate:0};try{c=ds117Pl(p)}catch(e){}return c};
 const card=p=>{const a=p.ap117,c=pl(p),min=MIN(),dl=a.base&&lastAp(p)?diff(lastAp(p).data,a.data||revData(p)):[];
  return`<div class="apt-c"><div class="apt-m"><div class="apt-ti">${esc(a.title||"승인 요청")}</div><b>${esc(p.name)}</b><span>${esc(p.client||"")} · 매출 ${E(c.sell)} · 이익률 <em class="${c.sell&&c.rate<min?"ng":""}">${c.sell?c.rate.toFixed(1)+"%":"—"}</em></span>
  <i>요청 ${esc(a.reqBy||"")} · ${D(a.reqAt)} · ${a.base?`직전 승인 Rev.${a.base.no} 대비 변경 ${dl.length}건${dl.length?" — "+dl.slice(0,3).map(z=>esc(z.l)).join(", "):""}`:"최초 승인"}</i></div>
  <div class="apt-b"><button class="btn btn-secondary btn-sm" onclick="ov117Open('${p.id}')">개요서</button><button class="btn btn-sm apt-ok" onclick="ap117Do('${p.id}','승인')">승인</button><button class="btn btn-secondary btn-sm" onclick="ap117Do('${p.id}','반려')">반려</button></div></div>`};
 const sec=(t,n,h,body)=>`<section class="apt-s"><div class="apt-h"><b>${t}</b><span class="apt-n ${n?"on":""}">${n}</span><span class="hint">${h}</span></div>${body}</section>`;
 return`<div class="apt"><div class="apt-top"><div><p>결재가 필요한 항목이 자동으로 모입니다 · 개요서를 열어 변경 내역을 확인하고 바로 승인·반려</p></div>
 <div class="apt-me ${ok?"":"no"}"><span>지금 이름</span><b>${esc(me()||"미설정")}</b><em>${ap.length?(ok?"승인 권한 있음":"승인 권한 없음"):"승인 권한자 미지정 (누구나)"}</em></div></div>
 ${sec("승인 요청",x.req.length,"요청 제목별 · 계약 승인·변경 계약·설계변경 등",x.req.length?x.req.map(card).join(""):`<div class="apt-em">대기 중인 요청 없음</div>`)}
 ${sec("최근 승인·반려",x.hist.length,"계정 도입 전 임시 기록",x.hist.length?`<table class="apt-t"><tbody>${x.hist.map(h=>`<tr><td>${D(h.at)}</td><td><span class="ap117-b ${h.t==="승인"?"y":"n"}">${esc(h.t)}</span></td><td><b>${esc(h.title||"")}</b></td><td>${esc(h.p.name)}</td><td>${esc(h.who)}</td><td class="mut">${esc(h.note||"")}</td></tr>`).join("")}</tbody></table>`:`<div class="apt-em">기록 없음</div>`)}</div>`}
function apRender(){const e=document.getElementById("tab-ap117");if(e&&e.style.display!=="none")e.innerHTML=apHtml();const b=document.getElementById("nbAp117");if(b){const n=window.ap117Count();b.textContent=n||"";b.style.display=n?"":"none"}}
window.ap117Render=apRender;
try{const m=document.querySelector("main.main")||document.querySelector(".main");if(m&&!document.getElementById("tab-ap117")){const d=document.createElement("div");d.id="tab-ap117";d.style.display="none";const te=document.getElementById("tab-erp");if(te)te.after(d);else m.appendChild(d)}
 TAB_TITLE.ap117=["승인","결재가 필요한 항목 · 개요서 확인 후 승인·반려"];
 const _st=switchTab;switchTab=function(n){const e=document.getElementById("tab-ap117");if(e)e.style.display="none";const r=_st.apply(this,arguments);if(n==="ap117"&&e){e.style.display="block";apRender()}return r};
 const _ra=renderAll;renderAll=function(){const r=_ra.apply(this,arguments);try{apRender()}catch(e){}return r};}catch(e){console.error("[ap117 tab]",e)}

const st=document.createElement("style");st.textContent=`
.ap117-b{font-size:11.5px;font-weight:800;padding:2px 9px;border-radius:99px;background:var(--bg-elev2);color:var(--text-dim)}.ap117-b.y{background:color-mix(in srgb,var(--success,#16a34a) 15%,transparent);color:var(--success,#16a34a)}.ap117-b.w{background:color-mix(in srgb,var(--warning,#d97706) 15%,transparent);color:var(--warning,#d97706)}.ap117-b.n{background:color-mix(in srgb,var(--danger,#dc2626) 13%,transparent);color:var(--danger,#dc2626)}
.ap117-l{display:flex;gap:8px;align-items:baseline;font-size:13px;padding:3px 0}.ap117-l span{color:var(--text-dim);width:32px}.ap117-l em{font-style:normal;color:var(--text-dim);margin-left:auto;font-size:12px}
.ap117-t{font-size:14px;font-weight:800;margin:2px 0 6px}.apt-ti{font-size:12px;font-weight:800;color:var(--warning,#d97706)}.ap117-n{font-size:12.5px;color:var(--text-dim);padding:4px 8px;border-left:2px solid var(--border);margin:2px 0 4px}
.ap117-w{font-size:12.5px;color:var(--warning,#d97706);font-weight:700;margin:6px 0}
.apt{padding:4px 0 24px}.apt-top{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:14px}.apt-top h2{margin:2px 0 4px;font-size:24px;font-weight:800;letter-spacing:-.03em}.apt-top p{margin:0;color:var(--text-dim);font-size:13px}.apt-e{font-size:11px;font-weight:700;letter-spacing:.14em;color:var(--success,#16a34a)}
.apt-me{border:1px solid var(--border);border-radius:10px;padding:8px 14px;display:grid;font-size:12px;color:var(--text-dim);background:var(--bg-elev)}.apt-me b{font-size:14px;color:var(--text)}.apt-me em{font-style:normal;color:var(--success,#16a34a);font-weight:700}.apt-me.no em{color:var(--danger)}
.apt-s{border:1px solid var(--border);border-radius:12px;background:var(--bg-elev);padding:14px 16px;margin-bottom:12px}.apt-h{display:flex;align-items:center;gap:10px;margin-bottom:10px}.apt-h b{font-size:15px;font-weight:800}
.apt-n{min-width:22px;text-align:center;font-size:12px;font-weight:800;padding:1px 8px;border-radius:99px;background:var(--bg-elev2);color:var(--text-dim)}.apt-n.on{background:var(--warning,#d97706);color:#fff}
.apt-c{display:flex;align-items:center;gap:14px;padding:12px;border:1px solid var(--border);border-left:3px solid var(--warning,#d97706);border-radius:10px;margin-bottom:8px}.apt-m{flex:1;display:flex;flex-direction:column;gap:3px;min-width:0}.apt-m b{font-size:14.5px}.apt-m span{font-size:12.5px;color:var(--text-dim)}.apt-m em{font-style:normal;font-weight:700;color:var(--text)}.apt-m em.ng{color:var(--danger)}.apt-m i{font-style:normal;font-size:12px;color:var(--text-dim)}.apt-m i.w{color:var(--warning,#d97706);font-weight:700}
.apt-b{display:flex;gap:6px;flex-shrink:0}.apt .apt-ok{background:var(--success,#16a34a);border-color:var(--success,#16a34a)}
.apt-em{padding:14px;text-align:center;color:var(--text-dim);font-size:13px}
.apt-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:6px}.apt-l button{all:unset;box-sizing:border-box;cursor:pointer;border:1px solid var(--border);border-radius:9px;padding:9px 12px;display:flex;flex-direction:column;gap:2px}.apt-l button:hover{background:var(--bg-elev2)}.apt-l b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.apt-l span{font-size:12px;color:var(--text-dim)}
.apt-t{width:100%;border-collapse:collapse;font-size:13px}.apt-t td{padding:7px 8px;border-bottom:1px solid color-mix(in srgb,var(--border) 60%,transparent)}.apt-t .mut{color:var(--text-dim)}
.dw117{position:fixed;inset:0;z-index:1000;background:rgba(10,15,25,.35);display:flex;justify-content:flex-end}
.dw117-p{width:min(560px,100%);height:100%;background:var(--bg-elev);border-left:1px solid var(--border);box-shadow:-12px 0 40px rgba(0,0,0,.25);display:flex;flex-direction:column;animation:dw117 .18s ease-out}@keyframes dw117{from{transform:translateX(30px);opacity:.4}}
.dw117-h{display:flex;justify-content:space-between;align-items:flex-start;padding:18px 20px 12px;border-bottom:1px solid var(--border)}.dw117-h b{display:block;font-size:17px;font-weight:800}.dw117-h span{font-size:12.5px;color:var(--text-dim)}
.dw117-b{flex:1;overflow:auto;padding:14px 20px 24px}
.rv117-act{display:flex;align-items:center;gap:10px;margin-bottom:14px}.rv117-cmp{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center}.rv117-cmp select{width:100%}
.rv117-sum{margin:12px 0 6px;font-size:13px;color:var(--text-dim)}.rv117-sum b{color:var(--warning,#d97706)}
.rv117-t{width:100%;border-collapse:collapse;font-size:12.5px}.rv117-t th{text-align:left;color:var(--text-dim);font-size:11.5px;padding:6px;border-bottom:1px solid var(--border)}.rv117-t td{padding:7px 6px;border-bottom:1px solid color-mix(in srgb,var(--border) 60%,transparent);vertical-align:top;word-break:break-all}.rv117-t td.o{color:var(--text-dim);text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--text-dim) 50%,transparent)}.rv117-t td.n{font-weight:700}
.rv117-ls{margin-top:18px;display:grid;gap:6px}.rv117-ls>b{font-size:13.5px}.rv117-i{display:flex;gap:10px;padding:9px 10px;border:1px solid var(--border);border-radius:9px}.rv117-i .no{font-weight:800;color:var(--accent,#2563eb);font-size:13px;min-width:46px}.rv117-i b{font-size:13px}.rv117-i em{display:block;font-style:normal;font-size:12px;color:var(--text-dim)}
.ap117 .ap117-ok{background:var(--success,#16a34a);border-color:var(--success,#16a34a)}`;document.head.appendChild(st);
})();
