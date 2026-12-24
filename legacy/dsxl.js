// ===================== 사이트 엑셀 받기 · 올리기 (2026-12-24) =====================
// 건호 12/24: 한 프로젝트에 사이트가 여러 곳(서부 6개소)이면 사이트를 하나씩 등록하기가 큰일 → 엑셀 한 파일로 한 번에
//  · 양식은 기존 '사업구조 요약' 그대로 · 시트 하나 = 사이트 하나 · 시트 이름 = 사이트 이름 (없는 이름이면 새 사이트로 등록)
//  · 원청·계약일·사업 유형 등 계약 공통 칸은 메인 값을 유지 (시트에 적힌 값은 읽지 않음) · 원청 줄 계약금액 = 사이트 매출 배분
//  · 계약 구도의 업체 줄은 그 사이트에 배정된 매입 계약으로 등록 (같은 업체가 여러 사이트에 있으면 사이트마다 따로)
//  · 읽기·비교·반영은 기존 parseBook66 · plan66 · apply66 을 사이트 대리 객체(dsSitePx)로 그대로 씀 (dsite.js 뒤에 불러야 함)
(function(){
"use strict";
const N=s=>String(s??"").replace(/\s+/g,"").toLowerCase();
// 메인 값을 유지하는 칸 (값) · 미리보기에서 빼는 줄 (이름)
const COMMON=["type","owner63","client","clientContact","cst64","contractDate","owner"];
const CL=new Set(["현장명","사업 유형","발주처(사업주)","원청","원청 담당자","원청 계약 상태","원청 계약 체결일","담당 (사업관리팀 인수 담당)"]);
const SKIP=/양식|예시|목록/;
let X=null;
const main=pid=>projects.find(p=>p.id===pid);
const ymd=()=>todayStr().slice(2).replace(/-/g,"");
// 내려받을 때: 프로젝트명 칸 = "메인 › 사이트" · 시트 이름 = 사이트 이름
const dlPx=(m,s)=>new Proxy(dsSitePx(s.id),{get(t,k){if(k==="name")return(m.name?m.name+" › ":"")+s.name;if(k==="short")return s.name;return t[k]}});

// ---- 받기
window.dsXlDown=async function(pid){const m=main(pid);if(!m)return;const l=sitesOf(pid),fname=`사업구조_${fn66(m.short||m.name)}_사이트_${ymd()}.xlsx`;
 const none="등록된 사이트 없음 — '양식(복사용)' 시트를 복사해 시트 이름을 사이트 이름으로 적어 올리면 새 사이트로 등록됩니다";
 toast("양식대로 만드는 중…");
 try{const r=await book72(l.map(s=>dlPx(m,s)),fname);toast(l.length?`사이트 ${l.length}곳 · 시트 이름 = 사이트 이름${r.warn.length?" · 확인: "+r.warn.join(" / "):""}`:none)}
 catch(e){console.error("[dsxl]",e);if(!l.length){toast("양식 원본이 없어 빈 파일을 만들 수 없음 — 사업지원 양식 파일의 '양식(복사용)' 시트를 복사해 쓰세요");return}
  if(typeof XLSX==="undefined"){alert("엑셀 라이브러리 로드 실패");return}
  const wb=XLSX.utils.book_new(),used=new Set();l.forEach(s=>{const p=dlPx(m,s);XLSX.utils.book_append_sheet(wb,ws66(p),sheetName66(p,used))});XLSX.writeFile(wb,fname);
  toast(`양식 원본 없음 (${e.message}) — 서식 없는 파일로 받음 · 사이트 ${l.length}곳`)}};

// ---- 올리기 창
window.dsXlOpen=function(pid){const m=main(pid);if(!m)return;X={pid};
 v15Modal(`<h2>사이트 엑셀 올리기 <span class="hint" style="font-size:13px;font-weight:400">${esc(m.name)}</span></h2>
 <div class="hint" style="margin:-4px 0 10px">시트 하나 = 사이트 하나 · 시트 이름으로 사이트를 찾고, 없는 이름이면 새 사이트로 등록 · 원청·계약일·사업 유형 등 계약 공통 칸은 메인 값을 유지 (시트에 적힌 값은 읽지 않음) · 원청 줄의 계약금액 = 사이트 매출 배분 · 업체 줄 = 그 사이트의 매입 계약</div>
 <label class="xl66-drop" id="dsxDrop"><input type="file" accept=".xlsx,.xlsm,.xls" onchange="dsXlFile(this.files[0])"><b>엑셀 파일을 여기로 끌어다 놓거나 눌러서 선택</b><span class="hint" id="dsxFn">.xlsx</span></label>
 <div id="dsxPrev"></div>
 <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal('v15Backdrop')">취소</button><button class="btn" id="dsxGo" disabled onclick="dsXlGo()">반영</button></div>`,true);
 const d=$("dsxDrop");["dragover","dragenter"].forEach(e=>d.addEventListener(e,ev=>{ev.preventDefault();d.classList.add("on")}));
 ["dragleave","drop"].forEach(e=>d.addEventListener(e,ev=>{ev.preventDefault();d.classList.remove("on")}));d.addEventListener("drop",ev=>{const f=ev.dataTransfer&&ev.dataTransfer.files[0];if(f)dsXlFile(f)})};

window.dsXlFile=async function(f){if(!f||!X)return;if(typeof XLSX==="undefined"){alert("엑셀 라이브러리 로드 실패 (인터넷 연결 확인)");return}$("dsxFn").textContent=f.name;
 try{const buf=await f.arrayBuffer(),bk=parseBook66(XLSX.read(buf,{type:"array"})),m=main(X.pid),l=sitesOf(X.pid);
  const isMain=s=>!l.some(x=>N(x.name)===N(s.sheet))&&[(m.xl66||{}).sheet,m.short,m.name].some(v=>v&&N(v)===N(s.sheet));
  const sh=bk.sheets.filter(s=>!SKIP.test(s.sheet)),mainSh=sh.filter(isMain).map(s=>s.sheet),used=new Set();
  const rows=sh.filter(s=>!isMain(s)).map(s=>{const hit=l.find(x=>!used.has(x.id)&&x.xl66&&x.xl66.sheet===s.sheet)||l.find(x=>!used.has(x.id)&&N(x.name)===N(s.sheet));if(hit)used.add(hit.id);return{s,sid:hit?hit.id:"",on:null}});
  Object.assign(X,{file:f.name,buf,bk,rows,mainSh});
  if(!rows.length){$("dsxPrev").innerHTML=`<div class="xl66-err">사이트 시트를 찾지 못함 — "1. 프로젝트 개요"와 프로젝트명이 채워진 시트가 없음${mainSh.length?` (메인 시트 ${esc(mainSh.join(", "))}는 메인 Deal Sheet의 [엑셀로 올리기]로)`:""}</div>`;$("dsxGo").disabled=true;return}
  prev()}
 catch(e){console.error("[dsxl]",e);$("dsxPrev").innerHTML=`<div class="xl66-err">파일을 읽지 못함: ${esc(e.message)}</div>`;$("dsxGo").disabled=true}};

// 기존 비교 함수로 계획을 만든 뒤, 메인 값을 유지하는 칸은 빼고 사이트 이름은 시트 이름(기존 사이트는 지금 이름)으로 둠
function planFor(site,s){const pl=plan66(site?dsSitePx(site.id):null,s);pl.f.name=site?site.name:s.sheet;COMMON.forEach(k=>{delete pl.f[k]});pl.D=pl.D.filter(d=>!CL.has(d.l));return pl}
function prev(){const m=main(X.pid),l=sitesOf(X.pid),bk=X.bk;
 let h=`<div class="xl66-meta">파일 저장 시각 <b>${bk.mod?dt66(bk.mod):"알 수 없음"}</b>${bk.by?` · 마지막 저장 ${esc(bk.by)}`:""} · 사이트 시트 ${X.rows.length}개${X.mainSh.length?` · 메인 시트 ${esc(X.mainSh.join(", "))}는 건너뜀`:""}</div>`;
 X.rows.forEach((r,i)=>{const site=r.sid?sites.find(x=>x.id===r.sid):null,pl=planFor(site,r.s),none=!!(site&&!pl.D.length),old=!!(site&&site.xl66&&site.xl66.mod&&bk.mod&&bk.mod<site.xl66.mod);
  Object.assign(r,{pl,old});if(r.on==null)r.on=!none&&!old;
  const b=old?`<span class="xl66-b old">옛 파일 — 마지막 업로드 파일(저장 ${dt66(site.xl66.mod)})보다 이전에 저장됨</span>`:!site?'<span class="xl66-b new">새 사이트</span>':none?'<span class="xl66-b">변경 없음</span>':`<span class="xl66-b chg">변경 ${pl.D.length}건</span>`;
  h+=`<div class="xl66-row ${old?"old":""}"><div class="xl66-rh"><input type="checkbox" ${r.on?"checked":""} onchange="dsXlOn(${i},this.checked)"><b>${esc(r.s.sheet)}</b><span class="hint">→</span>
   <select class="ms-in" onchange="dsXlTo(${i},this.value)"><option value="">새 사이트로 등록</option>${l.map(x=>`<option value="${x.id}" ${x.id===r.sid?"selected":""}>기존 사이트 갱신: ${esc(x.name)}</option>`).join("")}</select>${b}</div>
   ${pl.D.length?`<details class="xl66-d" ${old?"open":""}><summary>${old?"되돌아가는 칸":"바뀌는 내용"} ${pl.D.length}건</summary><table><tr><th style="width:30%">항목</th><th>지금</th><th>엑셀</th></tr>${pl.D.map(d=>`<tr><td>${esc(d.l)}</td><td class="o">${esc(d.o)||"-"}</td><td>${esc(d.n)||"<span class=hint>(빈칸)</span>"}</td></tr>`).join("")}</table></details>`:""}</div>`});
 h+=`<div class="xl66-meta" id="dsxSum"></div>`;$("dsxPrev").innerHTML=h;st()}
// 반영 뒤 사이트 매출 합계 = 올리는 시트의 값 + 이번에 올리지 않는 사이트의 지금 값
function st(){const m=main(X.pid),R=X.rows.filter(r=>r.on),n=R.length,b=$("dsxGo");b.disabled=!n;b.textContent=n?`반영 (${n}개 사이트)`:"반영";
 const hit=new Set(R.map(r=>r.sid).filter(Boolean)),sum=R.reduce((a,r)=>a+(Number(r.pl.f.amount)||0),0)+sitesOf(X.pid).filter(x=>!hit.has(x.id)).reduce((a,x)=>a+(Number(x.amount)||0),0),ct=Number(m.amount)||0,df=ct-sum,e=$("dsxSum");
 if(e)e.innerHTML=`반영 뒤 사이트 매출 합계 <b>${n64(sum)}원</b> · 메인 계약금액 <b>${ct?n64(ct)+"원":"미입력"}</b>${ct?(Math.abs(df)<1?" · 일치":` · <b style="color:var(--danger)">${df>0?"미배분":"초과"} ${n64(Math.abs(df))}원</b>`):""}`}
window.dsXlOn=function(i,v){X.rows[i].on=v;st()};
window.dsXlTo=function(i,sid){X.rows[i].sid=sid;X.rows[i].on=null;prev()};

// ---- 반영
window.dsXlGo=async function(){const R=X.rows.filter(r=>r.on);if(!R.length)return;const m=main(X.pid);
 const dup=R.map(r=>r.sid).filter(Boolean).filter((x,i,a)=>a.indexOf(x)!==i);if(dup.length){alert("같은 사이트에 시트 두 개가 연결됨 — 하나만 체크");return}
 const nn=R.filter(r=>!r.sid).map(r=>N(r.s.sheet));if(nn.some((x,i)=>nn.indexOf(x)!==i)){alert("새 사이트로 등록할 시트 이름이 겹침");return}
 /* 사이트가 없는 현장에 시트 한 장만 올리는 건 현장 자체의 엑셀을 잘못 올린 경우가 많음 */if(!sitesOf(m.id).length&&X.rows.length===1&&!confirm(`이 현장에는 아직 사이트가 없고, 파일에는 시트가 한 장(${R[0].s.sheet})뿐입니다.\n\n현장 자체의 Deal Sheet를 올리려면 [취소] 후 오른쪽 [엑셀로 올리기]를 쓰세요.\n이 시트를 이 현장의 새 사이트로 등록할까요?`))return;
 const olds=R.filter(r=>r.old);if(olds.length&&!confirm(`옛 파일 경고 시트 ${olds.length}개(${olds.map(r=>r.s.sheet).join(", ")})\n마지막 업로드보다 이전에 저장된 파일로 덮어씁니다. 계속할까요?`))return;
 const go=$("dsxGo");go.disabled=true;go.textContent="올리는 중…";const who=meName()||"이름 미설정";let fid="";
 try{const r=await fetch("/api/xfile?name="+encodeURIComponent(X.file)+"&who="+encodeURIComponent(who),{method:"POST",body:X.buf});const j=await r.json().catch(()=>({}));if(!j.ok)throw new Error(j.error||("HTTP "+r.status));fid=j.fid}
 catch(e){if(!confirm(`원본 파일을 서버에 보관하지 못함 (${e.message}).\n원본 보관 없이 내용만 반영할까요?`)){st();return}}
 const meta={file:X.file,fid,mod:X.bk.mod,by:X.bk.by,who},now=new Date().toISOString();let ord=sitesOf(m.id).reduce((a,x)=>Math.max(a,Number(x.order)||0),0),nw=0;
 R.forEach(r=>{let site=r.sid?sites.find(x=>x.id===r.sid):null;
  if(!site){site={id:"s"+uid(),projectId:m.id,name:r.s.sheet,capacity:"",address:"",installType:"",moduleMaker:"",inverterMaker:"",due:"",statusLine:"",note:"",order:++ord,createdAt:now,updatedAt:now};sites.push(site);nw++}
  apply66(dsSitePx(site.id),r.s,planFor(site,r.s),meta);
  /* 현장용 [이 업로드 취소]는 사이트 구조(업체가 메인 소속)에 맞지 않아 쓰지 않음 */if(site.xl66)site.xl66.undo=null});
 save();closeModal("v15Backdrop");renderAll();if(detailId===m.id)renderDetail();
 toast(`사이트 엑셀 반영 — ${R.length}곳${nw?` (새 사이트 ${nw})`:""}${fid?" · 원본 보관":""}`)};

// ---- 메인에서 불러오기 (12/24 건호): 사이트 Deal Sheet 에서 메인에 적어 둔 내용을 가져옴 · 사이트에 이미 적힌 칸은 건드리지 않음
//  대상 = 사이트마다 따로 저장되는 칸 중 여러 사이트가 같은 내용인 것 (사업구도·일정·담당·자금조달·수금/지급 조건 글·기자재 표·리스크·인수인계 자료)
//  용량·주소·준공일·매출 배분·협력업체는 사이트마다 달라 가져오지 않음 · 원청·계약일 등은 원래 메인 값을 그대로 보여주므로 대상 아님
const F=v=>v!=null&&String(v).trim()!=="",J=v=>JSON.parse(JSON.stringify(v)),cut=v=>{v=String(v??"").replace(/\s+/g," ").trim();return v.length>60?v.slice(0,60)+"…":v};
let IM=null;
function imItems(m,s){const mx=m.xl66||{},sx=s.xl66||{},mo=mx.ov||{},so=sx.ov||{},mt=mx.terms||{},tt=sx.terms||{},W=()=>{if(!s.xl66)s.xl66={};s.xl66.ov=s.xl66.ov||{};s.xl66.terms=s.xl66.terms||{};return s.xl66},out=[];
 const add=(l,v,has,fn)=>{if(F(v))out.push({l,v:cut(v),has:!!has,fn})};
 add("사업구도 한 줄 요약",m.struct63,F(s.struct63),()=>{s.struct63=m.struct63});
 [["start","착공 예정일"],["sales","영업 담당 (작성자)"],["wdate","작성일"],["hoBy","사업관리팀 인수 담당"],["hoDate","인수인계일"],["fund","사업자금조달 방법"]].forEach(([k,l])=>add(l,mo[k],F(so[k]),()=>{W().ov[k]=mo[k]}));
 add("계통연계(수전) 목표일",m.codNA119?"해당 없음":m.codDate,F(s.codDate)||s.codNA119,()=>{if(m.codNA119){s.codNA119=1;s.codDate=""}else s.codDate=m.codDate});
 [["in","수금 조건"],["out","지급 조건"],["burden","자금 부담"]].forEach(([k,l])=>add(l,mt[k],F(tt[k]),()=>{W().terms[k]=mt[k]}));
 const blank=n=>({item:n,maker:"",model:"",spec:"",sup:"",own:"",note:""}),mEq=mx.eq&&mx.eq.length?mx.eq:((m.modules||[]).length||(m.inverters||[]).length)?[...(m.modules||[]).map(r=>Object.assign(blank("모듈"),{maker:r.maker||"",model:r.model||""})),...(m.inverters||[]).map(r=>Object.assign(blank("인버터"),{maker:r.maker||"",model:r.model||""})),blank("구조물"),blank("수배전반 (TR 포함)"),blank("기타")]:null;
 const eqOn=l=>(l||[]).filter(x=>F(x.maker)||F(x.model)||F(x.sup));
 if(mEq&&eqOn(mEq).length)add("주요 기자재 표",eqOn(mEq).map(x=>[x.item,x.maker,x.model].filter(Boolean).join(" ")).join(" · "),eqOn(sx.eq).length||(s.modules||[]).length||(s.inverters||[]).length,()=>{const eq=J(mEq);W().eq=eq;s.modules=eqRows66({eq},/^모듈/);s.inverters=eqRows66({eq},/^인버터/);s.moduleMaker=s.modules.map(r=>r.maker).filter(Boolean).join(", ");s.inverterMaker=s.inverters.map(r=>r.maker).filter(Boolean).join(", ")});
 const rk=m.risk63||[];if(rk.length)add("특별조건·리스크",rk.length+"항목 — "+rk.map(r=>r.item).join(" · "),(s.risk63||[]).length,()=>{s.risk63=rk.map(r=>({id:"rk"+uid(),item:r.item,m:r.m||"",s:r.s||"",r:r.r||"",st:"확인 필요"}))});
 const ho=(mx.ho||[]).filter(x=>F(x.loc)||F(x.ok)||F(x.note));if(ho.length)add("인수인계 자료 목록",(mx.ho||[]).length+"건 (인수 확인은 비워서 가져옴)",(sx.ho||[]).length,()=>{W().ho=mx.ho.map(x=>({doc:x.doc||"",loc:x.loc||"",ok:"",note:x.note||""}))});
 return out}
window.dsImOpen=function(sid){const s=sites.find(x=>x.id===sid),m=s&&main(s.projectId);if(!s||!m)return;const L=imItems(m,s),n=L.filter(x=>!x.has).length;
 if(!L.length){toast("메인 Deal Sheet에 가져올 내용이 아직 없음 — 메인에 먼저 적어 주세요");return}IM={sid,L};
 v15Modal(`<h2>메인에서 불러오기 <span class="hint" style="font-size:13px;font-weight:400">${esc(m.name)} → ${esc(s.name)}</span></h2>
 <div class="hint" style="margin:-4px 0 10px">메인 Deal Sheet에 적어 둔 내용을 이 사이트의 빈 칸에 채움 · 이미 적힌 칸은 그대로 둠 · 용량·주소·준공일·매출 배분·협력업체는 사이트마다 달라 가져오지 않음 · 리스크 상태는 '확인 필요'로, 인수 확인은 빈칸으로 가져옴</div>
 <div class="xl66-d" style="display:block"><table><tr><th style="width:26%">항목</th><th>메인 값</th><th style="width:22%">처리</th></tr>${L.map(x=>`<tr><td>${esc(x.l)}</td><td>${esc(x.v)}</td><td>${x.has?'<span class="hint">이미 입력됨 · 그대로</span>':"<b>채움</b>"}</td></tr>`).join("")}</table></div>
 <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal('v15Backdrop')">취소</button><button class="btn" ${n?"":"disabled"} onclick="dsImGo()">${n?`불러오기 (${n}개 항목)`:"채울 빈 칸 없음"}</button></div>`,true)};
window.dsImGo=function(){if(!IM)return;const s=sites.find(x=>x.id===IM.sid);if(!s)return;const L=IM.L.filter(x=>!x.has);L.forEach(x=>{try{x.fn()}catch(e){console.error("[dsxl im]",x.l,e)}});
 s.updatedAt=new Date().toISOString();IM=null;save();closeModal("v15Backdrop");renderDetail();toast(`메인에서 불러옴 — ${L.length}개 항목`)};

// ---- 메인 Deal Sheet 에 버튼 (사이트 Deal Sheet 화면에는 넣지 않음)
const _r=renderDetail;renderDetail=function(){const r=_r.apply(this,arguments);
 try{const p=main(detailId),c=$("dContent");if(!p||!c||detailTab!=="deal"||c.querySelector(".dsx-b,.dsx-im"))return r;
  if(c.querySelector(".dss-of")){/* 사이트 화면: 메인에서 불러오기 */const on=c.querySelector(".dss-bar button.on"),mm=on&&String(on.getAttribute("onclick")||"").match(/dsSite\('[^']*','([^']+)'\)/),hd=c.querySelector(".ds117-hd>div");
   if(mm&&hd)hd.insertAdjacentHTML("beforeend",`<button class="btn btn-secondary btn-sm dsx-im" title="메인 Deal Sheet에 적어 둔 내용을 이 사이트의 빈 칸에 채움" onclick="dsImOpen('${mm[1]}')">메인에서 불러오기</button>`);return r}
  const bt=`<span class="dsx-b"><button class="btn btn-secondary btn-sm" onclick="dsXlDown('${p.id}')">사이트 엑셀 받기</button><button class="btn btn-sm" onclick="dsXlOpen('${p.id}')">사이트 엑셀 올리기</button></span>`;
  const h=c.querySelector(".dss-box .dss-h");
  if(h)h.insertAdjacentHTML("afterend",`<div class="dsx-row"><span class="hint">사이트를 엑셀로 한 번에 등록·갱신 · 시트 하나 = 사이트 하나 (기존 사업구조 요약 양식)</span>${bt}</div>`);
  else{const card=[...c.querySelectorAll(".ds117-card")].find(k=>/엑셀/.test((k.querySelector(".ds117-ch")||{}).textContent||""));
   if(card)card.insertAdjacentHTML("beforeend",`<div class="dsx-card"><div class="hint">사이트가 여러 곳인 사업 — 시트 하나 = 사이트 하나로 한 번에 등록</div>${bt}</div>`)}}
 catch(e){console.error("[dsxl]",e)}return r};

const stl=document.createElement("style");stl.id="dsxl-css";stl.textContent=`
.dsx-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 12px;padding:8px 12px;border:1px dashed var(--border);border-radius:10px}
.dsx-im{margin-top:8px}
.dsx-b{display:inline-flex;gap:6px;flex-wrap:wrap}.dsx-card{margin-top:12px;padding-top:12px;border-top:1px solid var(--border);display:flex;flex-direction:column;gap:8px}
`;document.head.appendChild(stl);
})();
