// 사업지원 › 실행예산 시뮬레이터 — 2026-12-10
// 근거 양식: 반도실행R1.xlsx (갑지: 최초/변경 비교·비율·kWp당 / Supply list: 품목 수량×단가 / 기초자료·자금수지: 회차 비율·월)
// 계산 도구 · 현장 실행예산 원본은 바꾸지 않음 (엑셀 = 원본 원칙) → [엑셀 내려받기] 후 기존 업로드로 반영
// 저장: settings.bsim116 (서버 동기화) · 이윤 = 계약금액 − 직접비계
(function(){
const $=id=>document.getElementById(id);
const CATS=["기자재","외주비","영업비","경비"];
const CC={기자재:"#2f6fed",외주비:"#7c3aed",영업비:"#d97706",경비:"#0f8a7e",이윤:"#16a34a"};
// 산출 방법 (2026-12-16 건호: 규격·계산 방식·값에 무엇을 넣는지 모호 → 방법마다 넣을 칸만 이름 붙여 보여줌 · 모듈 출력(W)은 규격 칸 한 곳에만)
const MODES=[["mod","모듈 · 출력(W) × Wp 단가"],["qp","수량 × 단가"],["wp","설비 용량 × Wp 단가"],["kw","설비 용량 × kWp 단가"],["pct","계약금액 × %"],["amt","일식 · 금액 직접"]];
// [이름, 넣는 것, 예]
const MHELP=[["모듈","규격 칸에 모듈 1매 출력(W), 산출 칸에 Wp당 단가. 매수는 용량 ÷ 출력으로 올림 계산","999.7 kWp ÷ 650 W = 1,538매 × 650 W × 200원/Wp"],
 ["수량 × 단가","수량 · 단위 · 단가. 대수·면수가 정해진 품목","인버터 7대 × 5,200,000원"],
 ["설비 용량 × Wp 단가","Wp당 단가만. 용량은 위 '용량' 칸을 그대로 씀","구조물 ○○원/Wp × 999,700 Wp"],
 ["설비 용량 × kWp 단가","kWp당 단가만. 시공비처럼 용량에 비례하는 품목","설치공사 ○○원/kWp × 999.7 kWp"],
 ["계약금액 × %","요율(%)만. 계약금액이 바뀌면 같이 바뀜","보증수수료 = 계약금액 × ○.○%"],
 ["일식","금액 칸에 직접. 견적 금액이 한 덩어리인 품목","인허가 대행 1식"]];
// 품목 추가 목록: [품목, 산출 방법, 단위] — 고른 뒤 산출 방법은 바꿀 수 있음
const PRE={기자재:[["모듈","mod","매"],["인버터","qp","대"],["구조물","wp"],["수배전반","qp","면"],["접속반","qp","대"],["케이블·전기자재","amt"],["모니터링 설비","qp","식"]],
 외주비:[["설치공사","kw"],["전기공사","kw"],["토목·기초공사","amt"],["설계","amt"],["감리","amt"],["인허가 대행","amt"],["사용전검사·안전관리","amt"]],
 영업비:[["영업수수료","pct"]],경비:[["보증수수료","pct"],["보험료","pct"],["현장관리비","amt"],["예비비","pct"]]};
const SPECH=[[/인버터/,"예: 150kW 스트링"],[/구조물/,"예: 지붕형 알루미늄"],[/수배전|변압/,"예: 22.9kV 1,000kVA"],[/접속/,"예: 16회로"],[/케이블|전선/,"예: F-CV 6sq"],[/모니터/,"예: RTU 포함"],[/설치|시공|전기공사/,"예: 자재·설치 일괄"],[/토목|기초/,"예: 기초·배수 포함"],[/설계/,"예: 실시설계·구조검토"],[/감리/,"예: 비상주"],[/인허가|검사/,"예: 대행 범위"],[/보증/,"예: 계약·선금·하자"],[/보험/,"예: 건설공사보험"]];
const specHint=nm=>(SPECH.find(x=>x[0].test(nm||""))||[0,"모델·용량·범위"])[1];
const n=v=>{if(v==null||v==="")return 0;const x=Number(String(v).replace(/[^\d.\-]/g,""));return isFinite(x)?x:0};
const W=v=>Math.round(v).toLocaleString("ko-KR");
const M=v=>(v/1e6).toLocaleString("ko-KR",{minimumFractionDigits:1,maximumFractionDigits:1});
const P=v=>isFinite(v)?(v*100).toFixed(2)+"%":"-";
const uid=()=>Math.random().toString(36).slice(2,9);
let CUR=null,VIEW="plan",DIST=null,DEL=false;

// ---------- 저장 ----------
function store(){settings.bsim116=settings.bsim116||[];return settings.bsim116}
let svT=0;function persist(){clearTimeout(svT);svT=setTimeout(()=>{try{save()}catch(e){console.error(e)}},600)}
function sim(){return store().find(x=>x.id===CUR)||null}
function touch(s){s.updated=new Date().toISOString();try{s.by=(typeof myName==="function"&&myName())||s.by||""}catch(e){}persist()}

// ---------- 계산 ----------
// 모듈: 매수는 올림 정수 (반도: 999.7kWp ÷ 650W = 1,538매 × 650W × 200원 = 199,940,000)
const wpBase=(s,l)=>{const cap=n(s.cap),w=n(l.w);return w?Math.ceil(cap*1000/w)*w:cap*1000};
function amtOf(s,l){const cap=n(s.cap);switch(l.mode){case"mod":return n(l.wp)*wpBase(s,l);case"wp":return n(l.wp)*cap*1000;case"kw":return n(l.kw)*cap;case"pct":return n(s.amt)*n(l.pct)/100;case"amt":return n(l.amt);default:return n(l.qty)*n(l.price)}}
function calc(s,lines){lines=lines||s.lines;const by={};CATS.forEach(c=>by[c]=0);let dir=0;lines.forEach(l=>{const a=amtOf(s,l);by[l.cat]=(by[l.cat]||0)+a;dir+=a});const amt=n(s.amt),pr=amt-dir;return{by,dir,amt,pr,rate:amt?pr/amt:0,perK:n(s.cap)?dir/n(s.cap):0}}
function setAmt(s,l,v){// 금액을 맞추도록 그 줄의 계산 방식 값을 바꿈
 const cap=n(s.cap);switch(l.mode){case"mod":{const b=wpBase(s,l);l.wp=b?v/b:0;break}case"wp":l.wp=cap?v/cap/1000:0;break;case"kw":l.kw=cap?v/cap:0;break;case"pct":l.pct=n(s.amt)?v/n(s.amt)*100:0;break;case"amt":l.amt=v;break;default:if(n(l.qty))l.price=v/n(l.qty);else{l.qty=1;l.price=v}}}
// 예전 저장분 맞추기: 모듈 줄(원/Wp + W/매)은 '모듈' 방법으로 · 규격에 적어 둔 '650W'는 출력 칸으로 (한 곳에만 입력)
function norm(s){(s.lines||[]).forEach(l=>{if(l.mode==="wp"&&(n(l.w)>0||/모듈/.test(l.name||"")))l.mode="mod";
 if(l.mode==="mod"){const m=String(l.spec||"").match(/^\s*(\d{3,4})\s*W[p]?\s*$/i);if(m){if(!n(l.w))l.w=+m[1];if(n(l.w)===+m[1])l.spec=""}}});if(s.base)norm({lines:s.base.lines});return s}
const specOf=l=>l.mode==="mod"&&n(l.w)?n(l.w)+"W"+(l.spec?" · "+l.spec:""):l.spec||"";
const unitOf=l=>l.mode==="mod"?"매":l.mode==="qp"?l.unit||"식":"식";

// ---------- 새 안 · 현장에서 불러오기 ----------
function blank(){return{id:uid(),name:"새 실행예산",pid:"",cap:1000,amt:1000000000,start:new Date().toISOString().slice(0,7),rev:"Rev.0",created:new Date().toISOString(),
 inT:[{p:30,m:0},{p:40,m:2},{p:30,m:3}],
 lines:[L("기자재","모듈","","매","mod",{wp:200,w:650,pay:[{p:100,m:1}]}),L("기자재","인버터","150kW","대","qp",{qty:7,price:5200000,pay:[{p:20,m:1},{p:80,m:3}]}),L("외주비","설치공사","전기 자재·설치 일괄","식","qp",{qty:1,price:375000000,pay:[{p:30,m:1},{p:50,m:2},{p:20,m:3}]}),L("경비","보증수수료","계약·선금·하자이행증권","식","amt",{amt:5000000,pay:[{p:100,m:3}]})],base:null}}
function L(cat,name,spec,unit,mode,o){return Object.assign({id:uid(),cat,name,spec,unit,mode,qty:0,price:0,wp:0,w:0,kw:0,pct:0,amt:0,memo:"",pay:[{p:100,m:1}]},o||{})}
const CATMAP=k=>/모듈|인버터|구조물|수배전|접속|기자재|자재|ESS|배터리|변압/.test(k)?"기자재":/영업/.test(k)?"영업비":/경비|보증|보험|수수료|관리비|예비/.test(k)?"경비":"외주비";
function fromProject(pid){const p=projects.find(x=>x.id===pid);if(!p)return null;const b=p.budget||{},cats=b.cats||Object.keys(b.lines||{}),cap=n(p.capacity),amt=n(p.amount);
 const s=blank();s.name=(p.name||"").replace(/\s*\(.*?\)\s*/g," ").trim().slice(0,40)+" 실행예산";s.pid=p.id;s.cap=cap||s.cap;s.amt=amt||s.amt;s.rev="Rev.1";
 s.lines=cats.filter(c=>n((b.lines||{})[c])).map(c=>{const v=n(b.lines[c]),cat=CATMAP(c),memo=((b.memo||{})[c])||"";const l=L(cat,c,"",/모듈/.test(c)?"매":"식","amt",{amt:v,memo,pay:[{p:100,m:1}]});
  if(/모듈/.test(c)&&cap){const w=+(memo.match(/(\d{3})\s*W/i)||[])[1]||0;l.mode="mod";l.w=w;l.wp=v/wpBase({cap},l);l.unit="매"}return l});
 if(!s.lines.length)s.lines=blank().lines;
 s.base={label:"현장 승인 실행예산"+(b.approvedAt?" ("+b.approvedAt+")":""),amt:s.amt,cap:s.cap,lines:JSON.parse(JSON.stringify(s.lines))};return s}

// ---------- 화면 ----------
function kpis(s,C){const cap=n(s.cap),B=s.base?calc(Object.assign({},s,{amt:s.base.amt,cap:s.base.cap}),s.base.lines):null;
 const k=(l,v,sub,cls,tt)=>`<div class="bs-k ${cls||""}" title="${esc(tt||"")}"><span>${l}</span><b>${v}</b><em>${sub}</em></div>`;
 const d=B?C.pr-B.pr:null;
 return`<div class="bs-ks">${k("계약금액",M(C.amt)+"<small>백만원</small>",`${cap.toLocaleString("ko-KR",{maximumFractionDigits:2})} kWp · kWp당 ${W(cap?C.amt/cap:0)}원`,"","VAT 별도")}
 ${k("직접비계",M(C.dir)+"<small>백만원</small>",`계약 대비 ${P(C.amt?C.dir/C.amt:0)} · kWp당 ${W(C.perK)}원`)}
 ${k("이윤",M(C.pr)+"<small>백만원</small>",`이윤률 ${P(C.rate)}${B?` · 기준 대비 ${d>=0?"+":""}${M(d)}`:""}`,C.pr<0?"bad":C.rate<.03?"warn":"good","이윤 = 계약금액 − 직접비계")}
 ${k("원/Wp (직접비)",(cap?(C.dir/cap/1000).toFixed(1):"-")+"<small>원/Wp</small>",`기자재 ${cap?(C.by.기자재/cap/1000).toFixed(1):"-"} · 외주 ${cap?(C.by.외주비/cap/1000).toFixed(1):"-"}`)}</div>`}
function bar(C){const tot=Math.max(C.amt,C.dir)||1;const segs=CATS.map(c=>[c,C.by[c]||0]).concat([["이윤",Math.max(0,C.pr)]]).filter(x=>x[1]>0);
 return`<div class="bs-st">${segs.map(([c,v])=>`<i style="width:${v/tot*100}%;background:${CC[c]}" title="${c} ${M(v)}백만원 (${P(v/(C.amt||1))})"></i>`).join("")}${C.pr<0?`<i class="ov" style="width:${-C.pr/tot*100}%" title="계약금액 초과 ${M(-C.pr)}백만원"></i>`:""}</div>
 <div class="bs-lg">${CATS.concat(["이윤"]).map(c=>`<span><i style="background:${CC[c]}"></i>${c} <b>${M(c==="이윤"?C.pr:C.by[c]||0)}</b> · ${P((c==="이윤"?C.pr:C.by[c]||0)/(C.amt||1))}</span>`).join("")}</div>`}
const inp=(id,k,v,w,ph)=>`<input class="bs-in" style="width:${w||100}px" value="${esc(v==null?"":v)}" placeholder="${ph||""}" onchange="bs116L('${id}','${k}',this.value)">`;
const num=(id,k,v,w,dec,ph)=>`<input class="bs-in r" style="width:${w||110}px" inputmode="decimal" placeholder="${ph||""}" value="${v?(dec?(+v).toLocaleString("ko-KR",{maximumFractionDigits:dec}):W(v)):""}" onfocus="this.value=this.value.replace(/,/g,'')" onchange="bs116L('${id}','${k}',this.value)">`;
const au=(t,tt)=>`<span class="bs-au" title="${esc(tt||"자동 계산")}">${t}</span>`;
const lb=t=>`<span class="lb">${t}</span>`,op='<span class="op">×</span>';
function specCell(l){return l.mode==="mod"?`<span class="bs-mc">${num(l.id,"w",l.w,62,0,"650")}<span class="u">W</span>${inp(l.id,"spec",l.spec,86,"모델 (선택)")}</span>`:inp(l.id,"spec",l.spec,170,specHint(l.name))}
function modeCell(s,l){const cap=n(s.cap),capT=cap.toLocaleString("ko-KR",{maximumFractionDigits:2});switch(l.mode){
 case"mod":{const w=n(l.w),q=w?Math.ceil(cap*1000/w):0;return`${lb("단가")}${num(l.id,"wp",l.wp,70,2)}<span class="u">원/Wp</span>${op}${w?au(W(q)+"매",`용량 ${capT} kWp ÷ ${W(w)} W = 올림 ${W(q)}매`)+`</span><span class="bs-nt">매당 ${W(w*n(l.wp))}원 · 실제 ${(q*w/1000).toLocaleString("ko-KR",{maximumFractionDigits:2})} kWp`:au(W(cap*1000)+" Wp","설비 용량")+`</span><span class="bs-nt warn">규격에 모듈 출력(W)을 넣으면 매수 계산`}`}
 case"wp":return`${lb("단가")}${num(l.id,"wp",l.wp,70,2)}<span class="u">원/Wp</span>${op}${au(W(cap*1000)+" Wp","설비 용량")}`;
 case"kw":return`${lb("단가")}${num(l.id,"kw",l.kw,100)}<span class="u">원/kWp</span>${op}${au(capT+" kWp","설비 용량")}`;
 case"pct":return`${au("계약금액","계약금액 "+W(n(s.amt))+"원")}${op}${num(l.id,"pct",l.pct,64,3)}<span class="u">%</span>`;
 case"amt":return`${au("1식","일식")}<span class="sub">금액 칸에 직접 입력 →</span>`;
 default:return`${lb("수량")}${num(l.id,"qty",l.qty,64,2)}${inp(l.id,"unit",l.unit,42,"단위")}${op}${lb("단가")}${num(l.id,"price",l.price,116)}<span class="u">원</span>`}}
let HELP=(()=>{try{return localStorage.getItem("bsim116-help")!=="0"}catch(e){return true}})();
window.bs116Help=o=>{HELP=!!o;try{localStorage.setItem("bsim116-help",o?"1":"0")}catch(e){}};
function helpHtml(){return`<details class="bs-help" ${HELP?"open":""} ontoggle="bs116Help(this.open)"><summary><b>입력 방법</b><span>품목마다 산출 방법을 고르면 넣어야 할 칸만 나옵니다 · 흰 칸 = 입력 · 회색 점선 칸 = 자동 계산</span></summary>
 <div class="bs-hg">${MHELP.map(([t,d,ex])=>`<div><b>${t}</b><p>${d}</p><em>예) ${ex}</em></div>`).join("")}</div></details>`}
function planView(s,C){
 const mName=m=>(MODES.find(x=>x[0]===m)||[])[1]||"";
 const rows=CATS.map(cat=>{const ls=s.lines.filter(l=>l.cat===cat);const sub=C.by[cat]||0;
  return`<tr class="bs-cat"><td colspan="2"><i style="background:${CC[cat]}"></i>${cat}</td><td colspan="2"><select class="bs-in bs-addsel" onchange="if(this.value)bs116Add('${cat}',this.value)"><option value="">+ ${cat} 품목 추가…</option>${(PRE[cat]||[]).map(([nm,m])=>`<option value="${nm}">${nm} — ${mName(m)}</option>`).join("")}<option value="_">직접 입력 (빈 줄)</option></select></td><td class="r"><b>${W(sub)}</b></td><td class="r">${P(sub/(C.amt||1))}</td><td class="r">${W(n(s.cap)?sub/n(s.cap):0)}</td><td colspan="2"></td></tr>`+
  ls.map(l=>{const a=amtOf(s,l);return`<tr><td>${inp(l.id,"name",l.name,128,"품목명")}</td><td>${specCell(l)}</td>
  <td><select class="bs-in" style="width:176px" onchange="bs116L('${l.id}','mode',this.value)">${MODES.map(([k,t])=>`<option value="${k}" ${l.mode===k?"selected":""}>${t}</option>`).join("")}</select></td>
  <td><span class="bs-mc">${modeCell(s,l)}</span></td><td class="r">${l.mode==="amt"?num(l.id,"amt",l.amt,130):`<b>${W(a)}</b>`}</td><td class="r">${P(a/(C.amt||1))}</td><td class="r">${W(n(s.cap)?a/n(s.cap):0)}</td>
  <td>${inp(l.id,"memo",l.memo,150,"비고 (업체·조건)")}</td><td><span class="bs-x"><select class="bs-in s" title="분류 바꾸기" onchange="bs116L('${l.id}','cat',this.value)">${CATS.map(c=>`<option ${c===l.cat?"selected":""}>${c}</option>`).join("")}</select><button title="줄 삭제" onclick="bs116Del('${l.id}')">×</button></span></td></tr>`}).join("")}).join("");
 return`<div class="bs-card"><div class="bs-ch"><h4>원가 구성</h4><span>막대 = 계약금액 대비 · 마우스를 올리면 금액</span></div>${bar(C)}</div>
 ${helpHtml()}
 <div class="bs-tw"><table class="bs-t bs-pl"><thead><tr><th>품목</th><th>규격</th><th>산출 방법</th><th>산출 내역 (흰 칸만 입력)</th><th>금액 (원)</th><th>계약 대비</th><th>kWp당 (원)</th><th>비고</th><th></th></tr></thead><tbody>${rows}</tbody>
 <tfoot><tr><td colspan="4">직접비계</td><td class="r">${W(C.dir)}</td><td class="r">${P(C.dir/(C.amt||1))}</td><td class="r">${W(C.perK)}</td><td colspan="2"></td></tr>
 <tr class="${C.pr<0?"neg":""}"><td colspan="4">이윤 (계약금액 − 직접비계)</td><td class="r">${W(C.pr)}</td><td class="r">${P(C.rate)}</td><td class="r">${W(n(s.cap)?C.pr/n(s.cap):0)}</td><td colspan="2"></td></tr>
 <tr><td colspan="4">총계 (계약금액)</td><td class="r">${W(C.amt)}</td><td class="r">100%</td><td class="r">${W(n(s.cap)?C.amt/n(s.cap):0)}</td><td colspan="2"></td></tr></tfoot></table></div>`}
function cmpView(s,C){if(!s.base)return`<div class="bs-empty">비교 기준이 없습니다. 지금 편성을 기준안으로 고정하면 이후 바꾼 내용이 증감으로 나옵니다.<br><button class="btn btn-primary" onclick="bs116Base()">지금 편성을 기준안(${esc(s.rev||"Rev.0")})으로 고정</button></div>`;
 const bs=Object.assign({},s,{amt:s.base.amt,cap:s.base.cap}),B=calc(bs,s.base.lines);const names=[...new Set([...s.base.lines.map(l=>l.cat+"|"+l.name),...s.lines.map(l=>l.cat+"|"+l.name)])];
 const sumBy=(arr,ss,key)=>arr.filter(l=>l.cat+"|"+l.name===key).reduce((a,l)=>a+amtOf(ss,l),0);
 const row=(lab,b,c,cls,capB,capC,amtB,amtC)=>{const d=c-b;return`<tr class="${cls||""}"><td>${lab}</td><td class="r">${W(b)}</td><td class="r">${P(b/(amtB||1))}</td><td class="r">${W(capB?b/capB:0)}</td><td class="r">${W(c)}</td><td class="r">${P(c/(amtC||1))}</td><td class="r">${W(capC?c/capC:0)}</td><td class="r ${d>0?"up":d<0?"dn":""}">${d?(d>0?"▲ ":"▼ ")+W(Math.abs(d)):"-"}</td></tr>`};
 let body="";CATS.forEach(cat=>{const ks=names.filter(k=>k.startsWith(cat+"|"));if(!ks.length)return;ks.forEach(k=>{body+=row(`<span class="ind">${esc(k.split("|")[1])}</span>`,sumBy(s.base.lines,bs,k),sumBy(s.lines,s,k),"",n(bs.cap),n(s.cap),B.amt,C.amt)});body+=row(cat+" 소계",B.by[cat]||0,C.by[cat]||0,"sub",n(bs.cap),n(s.cap),B.amt,C.amt)});
 body+=row("직접비계",B.dir,C.dir,"tot",n(bs.cap),n(s.cap),B.amt,C.amt)+row("이윤",B.pr,C.pr,"tot",n(bs.cap),n(s.cap),B.amt,C.amt)+row("총계 (계약금액)",B.amt,C.amt,"tot",n(bs.cap),n(s.cap),B.amt,C.amt);
 // 증감 원인 (큰 순)
 const diffs=names.map(k=>({k,d:sumBy(s.lines,s,k)-sumBy(s.base.lines,bs,k)})).filter(x=>Math.abs(x.d)>=1).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d));
 const mx=Math.max(1,...diffs.map(x=>Math.abs(x.d)),Math.abs(C.pr-B.pr));
 return`<div class="bs-two"><div class="bs-tw"><table class="bs-t cmp"><thead><tr><th rowspan="2">구분</th><th colspan="3">${esc(s.base.label||"기준안")}</th><th colspan="3">${esc(s.rev||"변경안")}</th><th rowspan="2">증감</th></tr><tr><th>금액</th><th>비율</th><th>kWp당</th><th>금액</th><th>비율</th><th>kWp당</th></tr></thead><tbody>${body}</tbody></table></div>
 <div class="bs-card"><div class="bs-ch"><h4>이윤 증감 원인</h4><span>원가 증가 = 이윤 감소</span></div>${diffs.length?diffs.map(x=>`<div class="bs-dr"><span>${esc(x.k.replace("|"," · "))}</span><div class="bs-db"><i class="${x.d>0?"up":"dn"}" style="width:${Math.abs(x.d)/mx*50}%;${x.d>0?"right:50%":"left:50%"}"></i></div><b class="${x.d>0?"up":"dn"}">${x.d>0?"+":""}${M(x.d)}</b></div>`).join("")+`<div class="bs-dr tot"><span>이윤 변화</span><div class="bs-db"><i class="${C.pr-B.pr<0?"up":"dn"}" style="width:${Math.abs(C.pr-B.pr)/mx*50}%;${C.pr-B.pr<0?"right:50%":"left:50%"}"></i></div><b>${C.pr-B.pr>=0?"+":""}${M(C.pr-B.pr)}</b></div>`:'<div class="bs-empty s">기준안과 같습니다.</div>'}
 <div class="bs-note">단위 백만원 · 기준안 고정: ${esc(s.base.at?s.base.at.slice(0,10):"")} <button class="btn btn-sm" onclick="bs116Base()">지금 편성으로 기준안 다시 고정</button></div></div></div>`}
function distView(s,C){const D=DIST||(DIST={rate:s.base?+(calc(Object.assign({},s,{amt:s.base.amt,cap:s.base.cap}),s.base.lines).rate*100).toFixed(2):5,how:"ratio",sel:Object.fromEntries(s.lines.filter(l=>l.cat==="외주비").map(l=>[l.id,1]))});
 const tPr=C.amt*D.rate/100,allow=C.amt-tPr,gap=allow-C.dir,sel=s.lines.filter(l=>D.sel[l.id]),base=sel.reduce((a,l)=>a+amtOf(s,l),0);
 const share=l=>D.how==="even"?(sel.length?1/sel.length:0):(base?amtOf(s,l)/base:0);
 const prev=s.lines.map(l=>{const a=amtOf(s,l),on=!!D.sel[l.id],adj=on?gap*share(l):0;return{l,a,on,adj,after:a+adj}});const neg=prev.some(x=>x.after<0);
 return`<div class="bs-two"><div class="bs-card"><div class="bs-ch"><h4>목표 이윤률로 역산</h4><span>허용 직접비 = 계약금액 × (1 − 목표 이윤률)</span></div>
 <div class="bs-frm"><label>목표 이윤률<span><input class="bs-in r" style="width:80px" value="${D.rate}" onchange="bs116D('rate',this.value)"> %</span></label>
 <label>나누는 방법<span class="bs-seg"><button class="${D.how==="ratio"?"on":""}" onclick="bs116D('how','ratio')">현재 금액 비율</button><button class="${D.how==="even"?"on":""}" onclick="bs116D('how','even')">균등</button></span></label></div>
 <div class="bs-gap"><div><span>목표 이윤</span><b>${M(tPr)}</b></div><div><span>허용 직접비</span><b>${M(allow)}</b></div><div><span>현재 직접비</span><b>${M(C.dir)}</b></div><div class="${gap<0?"bad":"good"}"><span>${gap<0?"줄여야 할 금액":"더 쓸 수 있는 금액"}</span><b>${M(Math.abs(gap))}</b></div></div>
 <div class="bs-note">단위 백만원 · 오른쪽에서 나눌 줄을 고르고 [적용]. 수량 × 단가 줄은 단가가, 그 밖의 줄은 단가·요율(%)·금액이 바뀜</div></div>
 <div class="bs-tw"><table class="bs-t"><thead><tr><th>나눔</th><th>분류</th><th>품명</th><th>현재</th><th>조정</th><th>조정 후</th></tr></thead><tbody>${prev.map(x=>`<tr class="${x.on?"":"dim"}"><td class="c"><input type="checkbox" ${x.on?"checked":""} onchange="bs116D('sel','${x.l.id}')"></td><td>${x.l.cat}</td><td>${esc(x.l.name)}</td><td class="r">${W(x.a)}</td><td class="r ${x.adj<0?"dn":x.adj>0?"up":""}">${x.adj?W(x.adj):"-"}</td><td class="r ${x.after<0?"neg":""}"><b>${W(x.after)}</b></td></tr>`).join("")}</tbody>
 <tfoot><tr><td colspan="3">직접비계 → 이윤</td><td class="r">${W(C.dir)}</td><td class="r">${W(sel.length?gap:0)}</td><td class="r"><b>${W(C.dir+(sel.length?gap:0))}</b> → 이윤 ${P(sel.length?D.rate/100:C.rate)}</td></tr></tfoot></table>
 <div class="bs-act">${neg?'<span class="c-r">조정 후 0 미만인 줄이 있어 적용할 수 없습니다 — 나눌 줄을 늘리세요</span>':""}<button class="btn btn-primary" ${!sel.length||neg||Math.abs(gap)<1?"disabled":""} onclick="bs116DApply()">적용</button></div></div></div>`}
function sensView(s,C){const cap=n(s.cap)*1000;const mod=s.lines.filter(l=>l.cat==="기자재"&&/모듈/.test(l.name));
 const F=[["모듈 단가 ±10원/Wp",mod.length?cap*10:0],["기자재 ±5%",(C.by.기자재||0)*.05],["외주비 ±5%",(C.by.외주비||0)*.05],["경비 ±10%",(C.by.경비||0)*.1],["계약금액 ±3% (감액·증액)",C.amt*.03,1]].filter(x=>x[1]>0);
 const mx=Math.max(1,...F.map(x=>x[1]));
 const grid=[-20,-10,-5,0,5,10,20];
 return`<div class="bs-two"><div class="bs-card"><div class="bs-ch"><h4>이윤 민감도</h4><span>가운데 = 현재 이윤 ${M(C.pr)}백만원 (${P(C.rate)})</span></div>
 ${F.map(([l,d,inv])=>`<div class="bs-tn"><span>${l}</span><div class="bs-tb"><i class="dn" style="width:${d/mx*48}%;right:50%" title="불리 ${M(-d)} → 이윤 ${M(C.pr-d)} (${P((C.pr-d)/(inv?C.amt-d:C.amt))})"></i><i class="up" style="width:${d/mx*48}%;left:50%" title="유리 +${M(d)} → 이윤 ${M(C.pr+d)} (${P((C.pr+d)/(inv?C.amt+d:C.amt))})"></i></div><b>±${M(d)}</b></div>`).join("")}
 <div class="bs-note">단위 백만원 · 왼쪽 = 원가 상승(계약은 감액) · 오른쪽 = 반대 · 막대에 마우스를 올리면 바뀐 이윤</div></div>
 <div class="bs-card"><div class="bs-ch"><h4>모듈 단가 × 외주비 변동 → 이윤률</h4><span>${mod.length?"":"모듈 줄 없음 — 기자재 전체 % 로 계산"}</span></div>
 <div class="bs-tw in"><table class="bs-t grid"><thead><tr><th>모듈 원/Wp ＼ 외주비</th>${grid.map(g=>`<th>${g>0?"+":""}${g}%</th>`).join("")}</tr></thead><tbody>${[-20,-10,-5,0,5,10,20].map(dw=>`<tr><th>${dw>0?"+":""}${dw}${mod.length?"원":"%"}</th>${grid.map(g=>{const dm=mod.length?cap*dw:(C.by.기자재||0)*dw/100,pr=C.pr-dm-(C.by.외주비||0)*g/100,r=C.amt?pr/C.amt:0;return`<td class="r ${r<0?"neg":r<.03?"warn":r>=C.rate?"good":""} ${dw===0&&g===0?"cur":""}" title="이윤 ${M(pr)}백만원">${P(r)}</td>`}).join("")}</tr>`).join("")}</tbody></table></div>
 <div class="bs-note">빨강 = 적자 · 주황 = 3% 미만 · 초록 = 현재 이상 · 굵은 칸 = 현재</div></div></div>`}
function months(s,C){let mx=3;s.inT.forEach(t=>mx=Math.max(mx,n(t.m)));s.lines.forEach(l=>(l.pay||[]).forEach(t=>mx=Math.max(mx,n(t.m))));const [y,m]=(s.start||"2026-01").split("-").map(Number);
 return Array.from({length:mx+1},(_,i)=>{const d=new Date(y,m-1+i,1);return`${String(d.getFullYear()).slice(2)}.${String(d.getMonth()+1).padStart(2,"0")}`})}
function cash(s,C){const ms=months(s,C),N=ms.length,inA=Array(N).fill(0),out={};
 s.inT.forEach(t=>{inA[n(t.m)]+=C.amt*n(t.p)/100});
 s.lines.forEach(l=>{const a=amtOf(s,l),row=out[l.id]=Array(N).fill(0);(l.pay||[]).forEach(t=>{row[n(t.m)]+=a*n(t.p)/100})});
 const outT=ms.map((_,i)=>Object.values(out).reduce((a,r)=>a+r[i],0)),net=ms.map((_,i)=>inA[i]-outT[i]);let c=0;const cum=net.map(v=>c+=v);return{ms,inA,out,outT,net,cum}}
function payEd(kind,id,arr,ms){return`<div class="bs-pay">${arr.map((t,i)=>`<span class="bs-pt"><input class="bs-in r" style="width:48px" value="${t.p}" onchange="bs116P('${kind}','${id}',${i},'p',this.value)">%<select class="bs-in" onchange="bs116P('${kind}','${id}',${i},'m',this.value)">${ms.concat(["+1달"]).map((x,j)=>`<option value="${j}" ${n(t.m)===j?"selected":""}>${x}</option>`).join("")}</select><button onclick="bs116P('${kind}','${id}',${i},'x')" title="회차 삭제">×</button></span>`).join("")}${arr.length<6?`<button class="bs-add" onclick="bs116P('${kind}','${id}',-1,'add')">+ 회차</button>`:""}${Math.round(arr.reduce((a,t)=>a+n(t.p),0))!==100?`<span class="c-r">합계 ${arr.reduce((a,t)=>a+n(t.p),0)}%</span>`:""}</div>`}
function cashView(s,C){const K=cash(s,C),ms=K.ms,mn=Math.min(0,...K.cum),mi=K.cum.indexOf(mn);
 const H=280,Wd=Math.max(1400,ms.length*90),pl=50,pb=26,pt=12,bw=(Wd-pl-10)/ms.length,all=[...K.inA,...K.outT.map(v=>-v),...K.cum],vmx=Math.max(1,...all),vmn=Math.min(0,...all),y=v=>pt+(H-pt-pb)*(1-(v-vmn)/(vmx-vmn));
 let g="";for(let i=0;i<=4;i++){const v=vmn+(vmx-vmn)*i/4;g+=`<line x1="${pl}" x2="${Wd-10}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${pl-6}" y="${y(v)+3}" class="ax" text-anchor="end">${M(v)}</text>`}
 g+=`<line x1="${pl}" x2="${Wd-10}" y1="${y(0)}" y2="${y(0)}" class="zl"/>`;
 ms.forEach((m,i)=>{const w=Math.min(bw*.3,44),x=pl+bw*i+bw/2-w-1;g+=`<rect x="${x}" y="${y(K.inA[i])}" width="${w}" height="${y(0)-y(K.inA[i])}" class="ci"><title>${m} 수금 ${M(K.inA[i])}</title></rect><rect x="${x+w+2}" y="${y(0)}" width="${w}" height="${y(-K.outT[i])-y(0)}" class="co"><title>${m} 지출 ${M(K.outT[i])}</title></rect><text x="${pl+bw*i+bw/2}" y="${H-8}" class="ax" text-anchor="middle">${m}</text>`});
 const pts=K.cum.map((v,i)=>[pl+bw*i+bw/2,y(v)]);g+=`<path d="${pts.map((p,i)=>(i?"L":"M")+p[0]+" "+p[1]).join(" ")}" class="cl"/>`+pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" class="cd ${i===mi&&mn<0?"low":""}"><title>${ms[i]} 누적 ${M(K.cum[i])}</title></circle>`).join("");
 const tr=(lab,arr,cls,extra,last)=>`<tr class="${cls||""}"><td>${lab}</td>${extra!=null?`<td class="pe">${extra}</td>`:"<td></td>"}${arr.map(v=>`<td class="r ${v<0?"neg":""}">${Math.abs(v)<1?"-":M(v)}</td>`).join("")}<td class="r"><b>${M(last?arr[arr.length-1]||0:arr.reduce((a,v)=>a+v,0))}</b></td></tr>`;
 const sumIn=s.inT.reduce((a,t)=>a+n(t.p),0);
 return`<div class="bs-frm"><label>시작월<span><input type="month" class="bs-in" value="${esc(s.start)}" onchange="bs116S('start',this.value)"></span></label><div class="bs-gap sm"><div><span>누적 최저</span><b class="${mn<0?"c-r":""}">${M(mn)}</b><em>${mn<0?ms[mi]+" · 이만큼 자금 필요":"부족 구간 없음"}</em></div><div><span>최종 누적</span><b>${M(K.cum[K.cum.length-1]||0)}</b><em>= 이윤 ${M(C.pr)}</em></div></div></div>
 ${SC116.card({title:"월별 현금흐름",desc:"수금 · 지출(0 아래) · 누적 · 그래프에 마우스를 올리면 금액",body:SC116.bar({labels:ms,h:280,series:[{label:"수금",color:"var(--sc1)",values:K.inA},{label:"지출",color:"var(--sc4)",values:K.outT.map(v=>-v)}],lines:[{label:"누적",color:"var(--sc2)",dash:false,values:K.cum}],fmt:v=>M(v),yfmt:v=>M(v)})})}
 <div class="bs-tw"><table class="bs-t cf"><thead><tr><th>구분</th><th>지급조건 (비율 · 월)</th>${ms.map(m=>`<th>${m}</th>`).join("")}<th>합계</th></tr></thead><tbody>
 ${tr("수금 (계약금액)",K.inA,"in",payEd("in","in",s.inT,ms))}
 ${s.lines.map(l=>tr(`<span class="ind">${l.cat} · ${esc(l.name)}</span>`,K.out[l.id].map(v=>v),"",payEd("ln",l.id,l.pay||[],ms))).join("")}
 ${tr("지출 계",K.outT,"tot")}${tr("순현금흐름",K.net,"tot")}${tr("누적 현금흐름",K.cum,"tot",null,1)}</tbody></table></div>
 <div class="bs-note">단위 백만원 (VAT 별도) · 수금 = 계약 기준 비율, 지출 = 각 구매·하도급 지급조건${Math.round(sumIn)!==100?` · <span class="c-r">수금 회차 합계 ${sumIn}%</span>`:""}</div>`}
function render(){const el=$("tab-bsim");if(!el)return;const S=store();if(CUR&&!sim())CUR=null;if(!CUR&&S.length)CUR=S[0].id;const s=sim();if(s)norm(s);
 const pj=(typeof projects!=="undefined"?projects:[]).filter(p=>p.budget&&p.budget.lines&&Object.keys(p.budget.lines).length&&!(typeof isClosed==="function"&&isClosed(p)));
 const head=`<div class="bs-bar"><div class="bs-sel"><label>시뮬레이션</label><select onchange="bs116Pick(this.value)">${S.length?S.map(x=>`<option value="${x.id}" ${x.id===CUR?"selected":""}>${esc(x.name)} · ${esc(x.rev||"")}</option>`).join(""):"<option>저장된 안 없음</option>"}</select></div>
 <button class="btn" onclick="bs116New()">+ 새 안</button><span class="bs-sel inl"><select onchange="if(this.value)bs116From(this.value)"><option value="">현장 실행예산에서 불러오기…</option>${pj.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select></span>
 ${s?`<button class="btn" onclick="bs116Copy()">복제</button>${DEL?`<span class="bs-cf">‘${esc(s.name)}’ 삭제? <button class="btn btn-sm" onclick="bs116Rm(1)">삭제</button><button class="btn btn-sm" onclick="bs116Rm(0)">취소</button></span>`:`<button class="btn" onclick="bs116Rm()">삭제</button>`}<button class="btn btn-primary bs-xl" onclick="bs116Xl()">엑셀 내려받기 (갑지·Supply list·자금수지)</button>`:""}</div>`;
 if(!s){el.innerHTML=`<div class="bs">${head}<div class="bs-empty">아직 저장된 시뮬레이션이 없습니다. [+ 새 안]으로 시작하거나 현장 실행예산에서 불러오세요.</div></div>`;return}
 const C=calc(s);
 el.innerHTML=`<div class="bs">${head}
 <div class="bs-meta"><label>사업명<input class="bs-in" style="width:320px" value="${esc(s.name)}" onchange="bs116S('name',this.value)"></label><label>용량 (kWp)<input class="bs-in r" style="width:110px" value="${n(s.cap).toLocaleString("ko-KR",{maximumFractionDigits:2})}" onfocus="this.value=this.value.replace(/,/g,'')" onchange="bs116S('cap',this.value)"></label>
 <label>계약금액 (원, VAT 별도)<input class="bs-in r" style="width:160px" value="${W(n(s.amt))}" onfocus="this.value=this.value.replace(/,/g,'')" onchange="bs116S('amt',this.value)"></label><label>문서차수<input class="bs-in" style="width:110px" value="${esc(s.rev||"")}" onchange="bs116S('rev',this.value)"></label>
 <span class="bs-up">${s.pid?"현장 연결 · ":""}저장 ${esc((s.updated||s.created||"").slice(0,16).replace("T"," "))}${s.by?" · "+esc(s.by):""}</span></div>
 ${kpis(s,C)}
 <div class="bs-tabs">${[["plan","편성"],["cmp","기준 대비 비교"],["dist","분배 도구"],["sens","민감도"],["cash","자금수지"]].map(([k,t])=>`<button class="${VIEW===k?"on":""}" onclick="bs116V('${k}')">${t}</button>`).join("")}</div>
 <div class="bs-body">${VIEW==="cmp"?cmpView(s,C):VIEW==="dist"?distView(s,C):VIEW==="sens"?sensView(s,C):VIEW==="cash"?cashView(s,C):planView(s,C)}</div></div>`}

// ---------- 동작 ----------
window.bs116V=v=>{VIEW=v;render()};
window.bs116Pick=id=>{CUR=id;DIST=null;DEL=false;render()};
window.bs116New=()=>{const s=blank();store().unshift(s);CUR=s.id;VIEW="plan";DIST=null;touch(s);render()};
window.bs116From=pid=>{const s=fromProject(pid);if(!s)return;store().unshift(s);CUR=s.id;VIEW="plan";DIST=null;touch(s);render();toast("현장 승인 실행예산을 기준안으로 불러옴 — 바꾸면 '기준 대비 비교'에 증감")};
window.bs116Copy=()=>{const s=sim();if(!s)return;const c=JSON.parse(JSON.stringify(s));c.id=uid();c.name=s.name+" (복제)";c.created=new Date().toISOString();c.lines.forEach(l=>l.id=uid());store().unshift(c);CUR=c.id;touch(c);render()};
window.bs116Rm=ok=>{if(ok===undefined){DEL=true;render();return}if(ok){const S=store(),i=S.findIndex(x=>x.id===CUR);if(i>=0)S.splice(i,1);CUR=null;persist()}DEL=false;render()};
window.bs116S=(k,v)=>{const s=sim();if(!s)return;s[k]=k==="cap"||k==="amt"?n(v):v;touch(s);render()};
window.bs116L=(id,k,v)=>{const s=sim();if(!s)return;const l=s.lines.find(x=>x.id===id);if(!l)return;
 if(k==="mode"){const a=amtOf(s,l);l.mode=v;setAmt(s,l,a)}else if(["qty","price","wp","w","kw","pct","amt"].includes(k))l[k]=n(v);else l[k]=v;
 if(k==="w"&&l.mode==="mod"&&n(l.w))l.qty=Math.ceil(n(s.cap)*1000/n(l.w));touch(s);render()};
window.bs116Add=(cat,key)=>{const s=sim();if(!s)return;const p=(PRE[cat]||[]).find(x=>x[0]===key);s.lines.push(p?L(cat,p[0],"",p[2]||"식",p[1],{qty:p[1]==="qp"?1:0}):L(cat,"","","식","qp",{qty:1}));touch(s);render()};
window.bs116Del=id=>{const s=sim();if(!s)return;s.lines=s.lines.filter(l=>l.id!==id);touch(s);render()};
window.bs116Base=()=>{const s=sim();if(!s)return;s.base={label:(s.rev||"기준안")+" (고정)",amt:s.amt,cap:s.cap,at:new Date().toISOString(),lines:JSON.parse(JSON.stringify(s.lines))};touch(s);render();toast("지금 편성을 기준안으로 고정")};
window.bs116D=(k,v)=>{if(!DIST)return;if(k==="sel"){DIST.sel[v]=DIST.sel[v]?0:1}else DIST[k]=k==="rate"?n(v):v;render()};
window.bs116DApply=()=>{const s=sim();if(!s||!DIST)return;const C=calc(s),gap=C.amt*(1-DIST.rate/100)-C.dir,sel=s.lines.filter(l=>DIST.sel[l.id]),base=sel.reduce((a,l)=>a+amtOf(s,l),0);
 sel.forEach(l=>{const a=amtOf(s,l),sh=DIST.how==="even"?1/sel.length:(base?a/base:0);setAmt(s,l,a+gap*sh)});touch(s);VIEW="plan";render();toast(`목표 이윤률 ${DIST.rate}% 에 맞춰 ${sel.length}개 줄 조정`)};
window.bs116P=(kind,id,i,k,v)=>{const s=sim();if(!s)return;const arr=kind==="in"?s.inT:((s.lines.find(l=>l.id===id)||{}).pay||(s.lines.find(l=>l.id===id).pay=[]));
 if(k==="add"){const used=arr.reduce((a,t)=>a+n(t.p),0);arr.push({p:Math.max(0,100-used),m:arr.length?n(arr[arr.length-1].m)+1:0})}else if(k==="x")arr.splice(i,1);else arr[i][k]=n(v);touch(s);render()};

// ---------- 엑셀 (서식 있는 새 파일) ----------
// xw116(sheets): sheets=[{name,cols:[폭],rows:[[칸]],merges:["A1:H1"]}] · 칸 = 값 또는 {v,f,s} · s: t(제목) h(머리) x(글) n(숫자) n1 p(%) b(굵은 숫자) bp sub(소계 글) tot(합계 글)
const XS={t:1,h:2,x:3,n:4,n1:5,p:6,sub:7,subn:8,subp:9,tot:10,totn:11,totp:12,note:13,xc:14};
function colL(i){let s="";i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=(i-m-1)/26|0}return s}
const xe=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
window.xw116=async function(sheets,fname){const F={};
 F["[Content_Types].xml"]=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`;
 F["_rels/.rels"]=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
 F["xl/workbook.xml"]=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xe(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`;
 F["xl/_rels/workbook.xml.rels"]=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
 const bd='<border><left style="thin"><color rgb="FFB8C2D0"/></left><right style="thin"><color rgb="FFB8C2D0"/></right><top style="thin"><color rgb="FFB8C2D0"/></top><bottom style="thin"><color rgb="FFB8C2D0"/></bottom><diagonal/></border>';
 const xf=(font,fill,border,numFmt,h)=>`<xf numFmtId="${numFmt}" fontId="${font}" fillId="${fill}" borderId="${border}" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1" applyAlignment="1"><alignment vertical="center" horizontal="${h}" wrapText="${h==="left"?1:0}"/></xf>`;
 F["xl/styles.xml"]=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0;[Red]-#,##0;\\-"/><numFmt numFmtId="165" formatCode="#,##0.0;[Red]-#,##0.0;\\-"/></numFmts>
<fonts count="5"><font><sz val="10"/><name val="맑은 고딕"/><family val="3"/></font><font><b/><sz val="15"/><color rgb="FF0B2F5E"/><name val="맑은 고딕"/><family val="3"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="맑은 고딕"/><family val="3"/></font><font><b/><sz val="10"/><name val="맑은 고딕"/><family val="3"/></font><font><sz val="9"/><color rgb="FF64738A"/><name val="맑은 고딕"/><family val="3"/></font></fonts>
<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0B2F5E"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEEF3F9"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCE6F2"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${bd}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="15"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>${xf(1,0,0,0,"left")}${xf(2,2,1,0,"center")}${xf(0,0,1,0,"left")}${xf(0,0,1,164,"right")}${xf(0,0,1,165,"right")}${xf(0,0,1,10,"right")}${xf(3,3,1,0,"left")}${xf(3,3,1,164,"right")}${xf(3,3,1,10,"right")}${xf(3,4,1,0,"center")}${xf(3,4,1,164,"right")}${xf(3,4,1,10,"right")}${xf(4,0,0,0,"left")}${xf(0,0,1,0,"center")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
 sheets.forEach((sh,si)=>{const rows=sh.rows.map((r,ri)=>`<row r="${ri+1}"${sh.ht&&sh.ht[ri]?` ht="${sh.ht[ri]}" customHeight="1"`:""}>${(r||[]).map((c,ci)=>{if(c==null)return"";const o=typeof c==="object"&&!(c instanceof Date)?c:{v:c};const ref=colL(ci)+(ri+1),st=o.s?` s="${XS[o.s]||0}"`:"";
   if(o.f)return`<c r="${ref}"${st}><f>${xe(o.f)}</f>${typeof o.v==="number"?`<v>${o.v}</v>`:""}</c>`;if(o.v==null||o.v==="")return`<c r="${ref}"${st}/>`;if(typeof o.v==="number"&&isFinite(o.v))return`<c r="${ref}"${st}><v>${o.v}</v></c>`;return`<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${xe(o.v)}</t></is></c>`}).join("")}</row>`).join("");
  F[`xl/worksheets/sheet${si+1}.xml`]=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView workbookViewId="0" showGridLines="0"${sh.freeze?"":""}/></sheetViews><sheetFormatPr defaultRowHeight="18"/>${sh.cols?`<cols>${sh.cols.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols>`:""}<sheetData>${rows}</sheetData>${sh.merges&&sh.merges.length?`<mergeCells count="${sh.merges.length}">${sh.merges.map(m=>`<mergeCell ref="${m}"/>`).join("")}</mergeCells>`:""}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${sh.land?"landscape":"portrait"}" fitToHeight="0"/></worksheet>`});
 const blob=await zip112(F),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fname;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);return blob};
window.bs116Xl=async function(){const s=sim();if(!s)return;try{const C=calc(s),cap=n(s.cap),hasB=!!s.base,bs=hasB?Object.assign({},s,{amt:s.base.amt,cap:s.base.cap}):null,B=hasB?calc(bs,s.base.lines):null;
 // 1. 갑지
 const g=[[{v:`${s.name}`,s:"t"}],[{v:`용량 ${cap.toLocaleString("ko-KR")} kWp · 계약금액 ${W(n(s.amt))}원 (VAT 별도) · ${s.rev||""}`,s:"note"}],[]];
 const hd=hasB?["구분","세부",s.base.label||"기준안","","",s.rev||"변경안","","","증감","비고"]:["구분","세부","금액","비율","kWp당","비고"];g.push(hd.map(v=>({v,s:"h"})));if(hasB)g.push(["","","금액","비율","kWp당","금액","비율","kWp당","금액",""].map(v=>({v,s:"h"})));
 const R0=g.length+1;let r=R0;const subRows=[];
 const keyRows=CATS.map(cat=>{const ks=[...new Set([...(hasB?s.base.lines:[]).filter(l=>l.cat===cat).map(l=>l.name),...s.lines.filter(l=>l.cat===cat).map(l=>l.name)])];return{cat,ks}}).filter(x=>x.ks.length);
 const amtN=(arr,ss,cat,k)=>arr.filter(l=>l.cat===cat&&l.name===k).reduce((a,l)=>a+amtOf(ss,l),0);
 keyRows.forEach(({cat,ks})=>{const first=r;ks.forEach((k,i)=>{const cur=amtN(s.lines,s,cat,k);const row=[{v:i?"":cat,s:"x"},{v:k,s:"x"}];
   if(hasB){const b=amtN(s.base.lines,bs,cat,k);row.push({v:Math.round(b),s:"n"},{f:`IFERROR(C${r}/$C$TOT,0)`,s:"p"},{f:`IFERROR(C${r}/${n(bs.cap)},0)`,s:"n"},{v:Math.round(cur),s:"n"},{f:`IFERROR(F${r}/$F$TOT,0)`,s:"p"},{f:`IFERROR(F${r}/${cap},0)`,s:"n"},{f:`F${r}-C${r}`,s:"n"},{v:"",s:"x"})}
   else row.push({v:Math.round(cur),s:"n"},{f:`IFERROR(C${r}/$C$TOT,0)`,s:"p"},{f:`IFERROR(C${r}/${cap},0)`,s:"n"},{v:"",s:"x"});g.push(row);r++});
  const row=[{v:"소계",s:"sub"},{v:"",s:"sub"}];const cols=hasB?["C","D","E","F","G","H","I"]:["C","D","E"];cols.forEach(c=>row.push({f:`SUM(${c}${first}:${c}${r-1})`,s:/[DG]/.test(c)?"subp":"subn"}));row.push({v:"",s:"sub"});g.push(row);subRows.push(r);r++});
 const dirR=r,tot=(lab,fC,fF)=>{const row=[{v:lab,s:"tot"},{v:"",s:"tot"}];if(hasB)row.push({f:fC("C"),s:"totn"},{f:`IFERROR(C${r}/$C$TOT,0)`,s:"totp"},{f:`IFERROR(C${r}/${n(bs.cap)},0)`,s:"totn"},{f:fC("F"),s:"totn"},{f:`IFERROR(F${r}/$F$TOT,0)`,s:"totp"},{f:`IFERROR(F${r}/${cap},0)`,s:"totn"},{f:`F${r}-C${r}`,s:"totn"},{v:"",s:"tot"});else row.push({f:fC("C"),s:"totn"},{f:`IFERROR(C${r}/$C$TOT,0)`,s:"totp"},{f:`IFERROR(C${r}/${cap},0)`,s:"totn"},{v:"",s:"tot"});g.push(row);r++};
 tot("직접비계",c=>subRows.map(x=>c+x).join("+")||"0");const prR=r;tot("이윤",c=>`${c}${r+1}-${c}${dirR}`);const totR=r;
 tot("총계 (계약금액)",c=>String(Math.round(c==="C"&&hasB?n(bs.amt):n(s.amt))));
 g.forEach(row=>row.forEach(c=>{if(c&&c.f)c.f=c.f.replace(/\$C\$TOT/g,"$C$"+totR).replace(/\$F\$TOT/g,"$F$"+totR)}));
 g.push([],[{v:"※ 이윤 = 계약금액 − 직접비계 · 단위 원 · VAT 별도 · SE EPC 실행예산 시뮬레이터에서 작성",s:"note"}]);
 // 2. Supply list
 const sl=[[{v:`${s.name} Supply List`,s:"t"}],[{v:`(단위 : 원, VAT 별도) · ${s.rev||""}`,s:"note"}],[],["분류","품명","규격","단위","수량","단가","합계","계산 방식","비고"].map(v=>({v,s:"h"}))];let sr=5;const sSub=[];
 CATS.forEach(cat=>{const ls=s.lines.filter(l=>l.cat===cat);if(!ls.length)return;const f0=sr;ls.forEach(l=>{const a=amtOf(s,l);let q=n(l.qty),pz=n(l.price);
   const mq=l.mode==="mod"&&n(l.w)>0;if(mq){q=Math.ceil(cap*1000/n(l.w));pz=n(l.w)*n(l.wp)}else if(l.mode!=="qp"){q=1;pz=a}
   const how=mq?`${n(l.wp)}원/Wp × ${n(l.w)}W × ${W(q)}매`:l.mode==="mod"||l.mode==="wp"?`${n(l.wp)}원/Wp × ${cap}kWp`:l.mode==="kw"?`${W(n(l.kw))}원/kWp`:l.mode==="pct"?`계약 × ${n(l.pct)}%`:l.mode==="amt"?"금액 직접":"수량 × 단가";
   sl.push([{v:cat,s:"x"},{v:l.name,s:"x"},{v:specOf(l),s:"x"},{v:mq?"매":l.mode==="mod"?"식":unitOf(l),s:"xc"},{v:q,s:l.mode==="qp"&&q%1?"n1":"n"},{v:Math.round(pz),s:"n"},l.mode==="qp"||mq?{f:`E${sr}*F${sr}`,v:Math.round(a),s:"n"}:{v:Math.round(a),s:"n"},{v:how,s:"x"},{v:l.memo,s:"x"}]);sr++});
  sl.push([{v:cat+" Sub.Total",s:"sub"},{v:"",s:"sub"},{v:"",s:"sub"},{v:"",s:"sub"},{v:"",s:"sub"},{v:"",s:"sub"},{f:`SUM(G${f0}:G${sr-1})`,s:"subn"},{v:"",s:"sub"},{v:"",s:"sub"}]);sSub.push(sr);sr++});
 sl.push([{v:"GRAND TOTAL (직접비계)",s:"tot"},{v:"",s:"tot"},{v:"",s:"tot"},{v:"",s:"tot"},{v:"",s:"tot"},{v:"",s:"tot"},{f:sSub.map(x=>"G"+x).join("+")||"0",s:"totn"},{v:"",s:"tot"},{v:"",s:"tot"}]);sr++;
 sl.push([{v:"이윤 (계약금액 − 직접비계)",s:"tot"},{v:"",s:"tot"},{v:"",s:"tot"},{v:"",s:"tot"},{v:"",s:"tot"},{v:"",s:"tot"},{f:`${Math.round(n(s.amt))}-G${sr-1}`,s:"totn"},{f:`IFERROR(G${sr}/${Math.round(n(s.amt))},0)`,s:"totp"},{v:"",s:"tot"}]);
 // 3. 자금수지 (백만원)
 const K=cash(s,C),ms=K.ms,mm=v=>Math.round(v/1e4)/100,cf=[[{v:`${s.name} 자금수지계획`,s:"t"}],[{v:"(단위 : 백만원, VAT 별도)",s:"note"}],[],["구분","항목","지급조건",...ms,"합계"].map(v=>({v,s:"h"}))];let cr=5;const L2=colL(3+ms.length);
 const cond=arr=>arr.map(t=>`${n(t.p)}%@${ms[n(t.m)]||"+"}`).join(" / ");
 const inR=cr;cf.push([{v:"수금",s:"x"},{v:"계약금액",s:"x"},{v:cond(s.inT),s:"x"},...K.inA.map(v=>({v:mm(v),s:"n1"})),{f:`SUM(D${cr}:${colL(2+ms.length)}${cr})`,s:"n1"}]);cr++;
 const o0=cr;s.lines.forEach(l=>{cf.push([{v:l.cat,s:"x"},{v:l.name,s:"x"},{v:cond(l.pay||[]),s:"x"},...K.out[l.id].map(v=>({v:mm(v),s:"n1"})),{f:`SUM(D${cr}:${colL(2+ms.length)}${cr})`,s:"n1"}]);cr++});
 const sumRow=(lab,fn)=>{cf.push([{v:lab,s:"tot"},{v:"",s:"tot"},{v:"",s:"tot"},...ms.map((_,i)=>({f:fn(colL(3+i)),s:"totn"})),{f:fn(L2),s:"totn"}]);cr++};
 const oR=cr;sumRow("지출 계",c=>`SUM(${c}${o0}:${c}${cr-1})`);const nR=cr;sumRow("순현금흐름",c=>`${c}${inR}-${c}${oR}`);cf.push([{v:"누적 현금흐름",s:"tot"},{v:"",s:"tot"},{v:"",s:"tot"},...ms.map((_,i)=>({f:i?`${colL(2+i)}${cr}+${colL(3+i)}${nR}`:`D${nR}`,s:"totn"})),{v:"",s:"tot"}]);
 cf.push([],[{v:"※ 수금 = 계약 기준 비율 · 지출 = 각 구매·하도급 지급조건",s:"note"}]);
 await xw116([{name:"갑지",cols:hasB?[12,22,16,9,12,16,9,12,15,18]:[12,24,18,10,14,24],rows:g,merges:["A1:"+(hasB?"J1":"F1"),...(hasB?[`C4:E4`,`F4:H4`,`A4:A5`,`B4:B5`,`I4:I5`,`J4:J5`]:[])]},{name:"Supply list",cols:[10,20,24,7,10,14,16,22,30],rows:sl,merges:["A1:I1"],land:1},{name:"자금수지",cols:[10,18,26,...ms.map(()=>10),11],rows:cf,merges:["A1:"+L2+"1"],land:1}],`${(s.name||"실행예산").replace(/[\\/:*?"<>|]/g,"").slice(0,30)}_${s.rev||""}.xlsx`);
 toast("실행예산 엑셀 내려받음 (갑지 · Supply list · 자금수지)")}catch(e){console.error("[bsim xl]",e);toast("엑셀 만들기 실패: "+e.message)}};

// ---------- 붙이기: 사업지원 메뉴 ----------
window.sup116Mount=function(tab,label,icon,title,renderFn){if(!$("tab-"+tab)){const te=$("tab-erp");if(!te)return false;te.insertAdjacentHTML("afterend",`<div id="tab-${tab}" style="display:none"></div>`)}
 const nav=document.querySelector('#sidebar .sb-group[data-g="support"] .sb-nav');if(nav&&!nav.querySelector(`[data-tab="${tab}"]`)){const b=document.createElement("button");b.className="sb-item";b.dataset.tab=tab;b.setAttribute("onclick",`switchTab('${tab}')`);b.innerHTML=`<span class="ic">${icon}</span><span class="lb">${label}</span><span class="bd"></span>`;nav.appendChild(b)}
 if(typeof TAB_TITLE==="object")TAB_TITLE[tab]=[label,title];
 const _sw=switchTab;switchTab=function(x){const e=$("tab-"+tab);if(e)e.style.display="none";const r=_sw.apply(this,arguments);if(x===tab){const t=$("tab-"+tab);if(t){t.style.display="block";renderFn()}document.querySelectorAll(".sb-item[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab))}return r};
 try{if(typeof curTab!=="undefined"&&curTab===tab)switchTab(tab)}catch(e){}return true};
sup116Mount("bsim","실행예산 시뮬레이터","▤","수주·변경 실행예산 편성 · 기준 대비 비교 · 목표 이윤률 분배 · 민감도 · 자금수지 · 갑지 양식 엑셀",render);

// ---------- 스타일 ----------
const st=document.createElement("style");st.id="bsim116-css";st.textContent=`
.bs{display:flex;flex-direction:column;gap:20px}
.bs-bar{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px}.bs-sel{display:flex;flex-direction:column;gap:5px}.bs-sel label{font-size:12.5px;font-weight:700;color:var(--text-dim)}.bs-sel select{height:38px;min-width:280px;padding:0 10px;border-radius:9px;border:1px solid var(--border-strong,var(--border));background:var(--bg-elev);color:var(--text);font-weight:700}.bs-sel.inl select{min-width:240px;font-weight:600}
.bs-xl{margin-left:auto}.bs-cf{display:inline-flex;gap:6px;align-items:center;font-size:13px;color:var(--danger);font-weight:700}
.bs-meta{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:flex-end;padding:16px 18px;border-radius:14px;background:var(--bg-elev);border:1px solid var(--border-strong,var(--border))}.bs-meta label{display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:700;color:var(--text-dim)}.bs-up{margin-left:auto;font-size:12.5px;color:var(--text-faint)}
.bs-in{height:32px;padding:0 9px;border-radius:7px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);font-size:13.5px;box-sizing:border-box}.bs-in.r{text-align:right;font-variant-numeric:tabular-nums}.bs-in:focus{outline:2px solid color-mix(in srgb,var(--accent) 45%,transparent);border-color:var(--accent)}select.bs-in{padding:0 6px}.bs-in.s{width:74px;height:28px;font-size:12px}
.bs-ks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.bs-k{background:var(--bg-elev);border:1px solid var(--border-strong,var(--border));border-radius:14px;padding:18px 20px;display:flex;flex-direction:column;gap:4px}.bs-k span{font-size:13.5px;font-weight:700;color:var(--text-dim)}.bs-k b{font-size:28px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:var(--text);margin-top:6px}.bs-k b small{font-size:13px;font-weight:600;color:var(--text-dim);margin-left:4px}.bs-k em{font-style:normal;font-size:12.5px;color:var(--text-dim)}
.bs-k.good b{color:var(--success)}.bs-k.warn b{color:var(--warning)}.bs-k.bad b{color:var(--danger)}
.bs-tabs{display:flex;gap:4px;border-bottom:2px solid var(--border)}.bs-tabs button{all:unset;cursor:pointer;padding:11px 18px;font-size:14.5px;font-weight:700;color:var(--text-dim);border-bottom:2px solid transparent;margin-bottom:-2px}.bs-tabs button.on{color:var(--accent);border-color:var(--accent)}.bs-tabs button:hover{color:var(--text)}
.bs-body{display:flex;flex-direction:column;gap:16px}
.bs-card{background:var(--bg-elev);border:1px solid var(--border-strong,var(--border));border-radius:14px;padding:18px 20px;min-width:0}.bs-ch{display:flex;align-items:baseline;gap:12px;margin-bottom:14px}.bs-ch h4{margin:0;font-size:16px;font-weight:800;color:var(--text)}.bs-ch span{margin-left:auto;font-size:12.5px;color:var(--text-dim)}
.bs-st{display:flex;height:22px;border-radius:7px;overflow:hidden;background:var(--bg-elev2)}.bs-st i{display:block;height:100%}.bs-st i+i{box-shadow:inset 2px 0 0 var(--bg-elev)}.bs-st i.ov{background:repeating-linear-gradient(45deg,var(--danger),var(--danger) 6px,color-mix(in srgb,var(--danger) 60%,transparent) 6px,color-mix(in srgb,var(--danger) 60%,transparent) 12px)}
.bs-lg{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:12px;font-size:13px;color:var(--text-dim)}.bs-lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}.bs-lg b{color:var(--text);margin-left:2px}
.bs-tw{overflow-x:auto;border:1px solid var(--border-strong,var(--border));border-radius:14px;background:var(--bg-elev)}.bs-tw.in{border:0;border-radius:0}
.bs-t{width:100%;border-collapse:collapse;font-size:13.5px}.bs-t th{padding:10px 10px;font-size:12.5px;font-weight:800;background:var(--tbl-head,var(--bg-elev2));color:var(--tbl-head-tx,var(--text));text-align:center;border-bottom:1px solid var(--border);white-space:nowrap}
.bs-t td{padding:6px 8px;border-bottom:1px solid var(--border);vertical-align:middle;white-space:nowrap}.bs-t td.r{text-align:right;font-variant-numeric:tabular-nums}.bs-t td.c{text-align:center}.bs-t .u{font-size:12px;color:var(--text-dim);margin:0 6px 0 4px}.bs-t .sub{font-size:12px;color:var(--text-faint);margin-left:6px}
.bs-t tr.bs-cat td{background:color-mix(in srgb,var(--accent) 5%,var(--bg-elev2));font-weight:800;padding:8px 10px}.bs-t tr.bs-cat i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:8px}
.bs-t tfoot td{font-weight:800;background:var(--tbl-head,var(--bg-elev2));padding:10px}.bs-t tfoot tr.neg td,.bs-t td.neg,.bs-t .neg b{color:var(--danger)}
.bs-t .up{color:var(--danger)}.bs-t .dn{color:var(--success)}.bs-t tr.dim td{opacity:.55}.bs-t tr.sub td{background:var(--bg-elev2);font-weight:700}.bs-t tr.tot td{background:var(--tbl-head,var(--bg-elev2));font-weight:800}.bs-t .ind{padding-left:14px;display:inline-block}
.bs-x{display:flex;gap:4px;align-items:center}.bs-x button,.bs-pt button{all:unset;cursor:pointer;width:24px;height:24px;border-radius:6px;display:grid;place-items:center;color:var(--text-faint);font-size:16px}.bs-x button:hover,.bs-pt button:hover{background:var(--danger-dim);color:var(--danger)}
.bs-mc{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}.bs-mc .lb{font-size:12px;font-weight:700;color:var(--text-dim)}.bs-mc .op{font-size:13px;color:var(--text-faint);margin:0 3px}.bs-t .bs-mc .u{margin:0 2px 0 0}.bs-nt{display:block;margin-top:3px;font-size:12px;color:var(--text-faint)}.bs-nt.warn{color:var(--warning)}.bs-pl td{padding-left:6px;padding-right:6px}
.bs-au{display:inline-flex;align-items:center;height:30px;padding:0 9px;border-radius:7px;background:var(--bg-elev2);border:1px dashed var(--border-strong,var(--border));font-size:13px;font-weight:700;color:var(--text-dim);font-variant-numeric:tabular-nums}
.bs-addsel{height:28px;font-size:12.5px;font-weight:700;color:var(--accent);border-color:color-mix(in srgb,var(--accent) 35%,var(--border));min-width:250px}
.bs-help{border:1px solid var(--border-strong,var(--border));border-radius:14px;background:var(--bg-elev);padding:0 18px}.bs-help summary{cursor:pointer;padding:13px 0;display:flex;align-items:baseline;gap:12px;list-style:none}.bs-help summary::-webkit-details-marker{display:none}.bs-help summary:before{content:"▸";color:var(--text-dim);font-size:12px}.bs-help[open] summary:before{content:"▾"}.bs-help summary b{font-size:14.5px;font-weight:800;color:var(--text)}.bs-help summary span{font-size:12.5px;color:var(--text-dim)}
.bs-hg{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;padding:2px 0 16px}.bs-hg>div{border-radius:10px;background:var(--bg-elev2);padding:11px 13px;display:flex;flex-direction:column;gap:5px}.bs-hg b{font-size:13.5px;font-weight:800;color:var(--text)}.bs-hg p{margin:0;font-size:12.5px;line-height:1.55;color:var(--text);flex:1}.bs-hg em{font-style:normal;font-size:12px;line-height:1.5;color:var(--text-dim);border-top:1px solid var(--border);padding-top:6px}
.bs-add{all:unset;cursor:pointer;font-size:12.5px;font-weight:700;color:var(--accent);padding:3px 8px;border-radius:6px}.bs-add:hover{background:var(--accent-dim)}
.bs-two{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start}
.bs-dr{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) 80px;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--border);font-size:13px}.bs-dr.tot{font-weight:800;border-bottom:0}.bs-dr b{text-align:right;font-variant-numeric:tabular-nums}.bs-dr b.up{color:var(--danger)}.bs-dr b.dn{color:var(--success)}
.bs-db,.bs-tb{position:relative;height:14px;background:linear-gradient(90deg,transparent calc(50% - .5px),var(--border-strong,var(--border)) calc(50% - .5px),var(--border-strong,var(--border)) calc(50% + .5px),transparent calc(50% + .5px))}.bs-db i,.bs-tb i{position:absolute;top:1px;bottom:1px;border-radius:3px}.bs-db i.up,.bs-tb i.dn{background:var(--danger)}.bs-db i.dn,.bs-tb i.up{background:var(--success)}
.bs-tn{display:grid;grid-template-columns:170px minmax(0,1fr) 80px;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid var(--border);font-size:13.5px}.bs-tn .bs-tb{height:20px}.bs-tn b{text-align:right;font-variant-numeric:tabular-nums}
.bs-t.grid td{text-align:center!important;font-weight:700}.bs-t.grid td.neg{background:color-mix(in srgb,var(--danger) 14%,transparent)}.bs-t.grid td.warn{background:color-mix(in srgb,var(--warning) 14%,transparent);color:var(--warning)}.bs-t.grid td.good{background:color-mix(in srgb,var(--success) 12%,transparent);color:var(--success)}.bs-t.grid td.cur{outline:2px solid var(--text);outline-offset:-2px}.bs-t.grid tbody th{background:var(--bg-elev2)}
.bs-frm{display:flex;flex-wrap:wrap;gap:14px 26px;align-items:flex-end;margin-bottom:6px}.bs-frm label{display:flex;flex-direction:column;gap:6px;font-size:12.5px;font-weight:700;color:var(--text-dim)}.bs-frm label>span{display:flex;align-items:center;gap:6px;color:var(--text)}
.bs-seg{display:inline-flex;padding:3px;border-radius:9px;background:var(--bg-elev2);border:1px solid var(--border)}.bs-seg button{all:unset;cursor:pointer;padding:6px 12px;border-radius:7px;font-size:13px;font-weight:700;color:var(--text-dim)}.bs-seg button.on{background:var(--bg-elev);color:var(--text);box-shadow:0 1px 3px rgba(16,24,40,.14)}
.bs-gap{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:16px 0 6px}.bs-gap.sm{grid-template-columns:repeat(2,minmax(160px,auto));margin:0}.bs-gap>div{padding:12px 14px;border-radius:10px;background:var(--bg-elev2)}.bs-gap span{display:block;font-size:12px;color:var(--text-dim);font-weight:700}.bs-gap b{font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--text)}.bs-gap em{display:block;font-style:normal;font-size:12px;color:var(--text-dim)}.bs-gap .bad b{color:var(--danger)}.bs-gap .good b{color:var(--success)}
.bs-act{display:flex;justify-content:flex-end;align-items:center;gap:12px;padding:12px}
.bs-note{font-size:12.5px;color:var(--text-dim);margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.bs-empty{padding:40px;text-align:center;color:var(--text-dim);font-size:14px;line-height:2;border:1px dashed var(--border-strong,var(--border));border-radius:14px}.bs-empty.s{padding:20px;border:0}
.bs-pay{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.bs-pt{display:inline-flex;align-items:center;gap:3px;padding:2px 4px;border-radius:7px;background:var(--bg-elev2);font-size:12px}.bs-pt .bs-in{height:26px;font-size:12px}
.bs-t.cf td.pe{white-space:normal;min-width:260px}.bs-t.cf tr.in td{background:color-mix(in srgb,var(--success) 6%,transparent)}
.bs-sc{overflow-x:auto}.bs-svg{width:100%;height:auto;display:block}.bs-svg .gl{stroke:var(--text);stroke-opacity:.08}.bs-svg .zl{stroke:var(--text);stroke-opacity:.4}.bs-svg .ax{font-size:11px;fill:var(--text-dim)}.bs-svg .ci{fill:var(--success);fill-opacity:.8}.bs-svg .co{fill:var(--danger);fill-opacity:.7}.bs-svg .cl{fill:none;stroke:var(--accent);stroke-width:2.5}.bs-svg .cd{fill:var(--bg-elev);stroke:var(--accent);stroke-width:2}.bs-svg .cd.low{fill:var(--danger);stroke:var(--danger)}
.bs-lg2{display:inline-flex;gap:6px;align-items:center}.bs-lg2 i{display:inline-block;width:11px;height:9px;border-radius:2px;margin-left:8px}.bs-lg2 i.ci{background:var(--success)}.bs-lg2 i.co{background:var(--danger)}.bs-lg2 i.cl{height:0;border-top:2.5px solid var(--accent)}
@media(max-width:1500px){.bs-hg{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:1300px){.bs-ks{grid-template-columns:repeat(2,minmax(0,1fr))}.bs-two{grid-template-columns:1fr}.bs-gap{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;document.head.appendChild(st);
})();
