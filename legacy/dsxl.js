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

// ---- 메인 Deal Sheet 에 버튼 (사이트 Deal Sheet 화면에는 넣지 않음)
const _r=renderDetail;renderDetail=function(){const r=_r.apply(this,arguments);
 try{const p=main(detailId),c=$("dContent");if(!p||!c||detailTab!=="deal"||c.querySelector(".dss-of")||c.querySelector(".dsx-b"))return r;
  const bt=`<span class="dsx-b"><button class="btn btn-secondary btn-sm" onclick="dsXlDown('${p.id}')">사이트 엑셀 받기</button><button class="btn btn-sm" onclick="dsXlOpen('${p.id}')">사이트 엑셀 올리기</button></span>`;
  const h=c.querySelector(".dss-box .dss-h");
  if(h)h.insertAdjacentHTML("afterend",`<div class="dsx-row"><span class="hint">사이트를 엑셀로 한 번에 등록·갱신 · 시트 하나 = 사이트 하나 (기존 사업구조 요약 양식)</span>${bt}</div>`);
  else{const card=[...c.querySelectorAll(".ds117-card")].find(k=>/엑셀/.test((k.querySelector(".ds117-ch")||{}).textContent||""));
   if(card)card.insertAdjacentHTML("beforeend",`<div class="dsx-card"><div class="hint">사이트가 여러 곳인 사업 — 시트 하나 = 사이트 하나로 한 번에 등록</div>${bt}</div>`)}}
 catch(e){console.error("[dsxl]",e)}return r};

const stl=document.createElement("style");stl.id="dsxl-css";stl.textContent=`
.dsx-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 12px;padding:8px 12px;border:1px dashed var(--border);border-radius:10px}
.dsx-b{display:inline-flex;gap:6px;flex-wrap:wrap}.dsx-card{margin-top:12px;padding-top:12px;border-top:1px solid var(--border);display:flex;flex-direction:column;gap:8px}
`;document.head.appendChild(stl);
})();
