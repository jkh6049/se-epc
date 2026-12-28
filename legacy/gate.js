// ===================== 사업관리 인계 잠금 (2026-12-24) =====================
// 12/24 건호: Deal Sheet 입력 체크가 안 끝나도 다음 단계로 넘어가던 것 → 새로 등록되는 현장은 체크가 끝나야 사업관리 인계(착공 단계 진입) 가능
//  · 잠그는 곳 = 착공 이전 단계 → 착공 이후 단계로 바꿀 때 (단계 선택·칸반 끌기·편집 창 — 전부 stageGate 를 거침 · 자동 단계 이동은 원래 인계 경계를 넘지 않음)
//  · 필수 = 입력 체크 10개 중 9개 ('미해소 리스크 없음'만 참고 표시)
//  · 기존 현장 = 관리자가 [잠금 시작]을 누른 시점에 등록돼 있던 현장 전부 예외(p.gateEx119=1) · 그 뒤 새로 만든 현장만 잠금 · 관리자가 현장별로 예외를 켜고 끔
//  · 화면 수준의 잠금 (서버 차단 아님)
//  · 12/28 건호: 무분별한 인계 방지 — 필수 입력에 더해 '개요서 승인'(결재 1회 이상 승인)이 있어야 인계 · 승인 뒤 변경 결재가 진행 중이어도 최초 승인이 있으면 통과
//    영업 → 사업지원 사이는 잠그지 않음
(function(){
"use strict";
const OPT=new Set(["미해소 리스크 없음"]);// 12/24 건호: 인계 시점엔 원청 계약이 체결돼 있으므로 계약 체결일은 필수 (9개)
const cfg=()=>settings.gate119||null;
const isAdmin=()=>!!(window.ACC&&ACC.uid&&ACC.admin);
const on=()=>!!(cfg()&&cfg().at);
const exempt=p=>!on()||p.gateEx119===1;
const AP="개요서 승인";
const apOk=p=>{try{return!!(window.ap117Ever&&ap117Ever(p))}catch(e){return false}};
const apSt=p=>(p.ap117||{}).st==="요청"?"결재 중":(p.ap117||{}).st==="반려"?"반려됨":"미요청";
const reqs=p=>{let ck=[];try{ck=ds117Checks(p)}catch(e){}return ck.map((x,i)=>({i,t:x[0],ok:!!x[1]})).filter(x=>!OPT.has(x.t)).concat([{i:-1,t:AP,ok:apOk(p),ap:1}])};
const miss=p=>reqs(p).filter(x=>!x.ok);
const pre=p=>stageIdx(p.stage)<stageIdx(PIPE_HANDOVER48);
window.gt119={on,exempt,miss,req:t=>!OPT.has(t)};
window.gt119Go=function(pid,i){const p=proj(pid);if(!p)return;closeModal('v15Backdrop');openDetail(pid,'deal');
 if(i<0){setTimeout(()=>{try{(p.ap117||{}).st==="요청"?ap117Open(pid):ap117Req(pid)}catch(e){console.error("[gate119]",e)}},80);return}
 setTimeout(()=>ds117Go(pid,i),80)};

// ---- 단계 변경 막기
const _g=stageGate;
stageGate=function(p,target){try{const h=stageIdx(PIPE_HANDOVER48);
  if(p&&stageIdx(target)>=h&&stageIdx(p.stage)<h&&!exempt(p)){const m=miss(p);if(m.length){block(p,m,target);return false}}}catch(e){console.error("[gate119]",e)}
 return _g.apply(this,arguments)};
// ---- 12/28: 잠금을 거치지 않던 두 경로
//  ① 편집 창에서 새 현장을 처음부터 착공 이후 단계로 등록 → 관리자만 가능 (이미 진행 중인 현장 등록용 · 예외 현장으로 표시)
//  ② 협력사 방식 현장(마일스톤 완료에 따라 단계 자동 반영) → 조건이 안 끝났으면 착공 전 단계에 그대로 둠
if(typeof saveProject==="function"){const _s=saveProject;saveProject=function(){try{const el=id=>document.getElementById(id),isNew=!(el("pId")&&el("pId").value),st=el("fStage")&&el("fStage").value;
  if(isNew&&on()&&st&&stageIdx(st)>=stageIdx(PIPE_HANDOVER48)){
   if(!isAdmin()){alert("새 현장은 착공 전 단계로 등록한 뒤, Deal Sheet 필수 항목과 개요서 승인을 거쳐 사업관리로 인계합니다.\n\n이미 진행 중인 현장을 등록해야 하면 관리자(정건호 대리)에게 요청하세요.");return}
   if(!confirm("새 현장을 '"+stageName(st)+"' 단계로 바로 등록합니다.\n인계 잠금 예외 현장으로 표시됩니다. 계속할까요?"))return;
   const had=new Set(projects.map(p=>p.id)),r=_s.apply(this,arguments),nw=projects.filter(p=>!had.has(p.id));if(nw.length){nw.forEach(p=>{p.gateEx119=1});save()}return r}}catch(e){console.error("[gate119]",e)}
 return _s.apply(this,arguments)}}
if(typeof partnerSyncStage==="function"){const _p=partnerSyncStage;let told="";partnerSyncStage=function(p){try{const h=stageIdx(PIPE_HANDOVER48);
  if(p&&typeof isPartner==="function"&&isPartner(p)&&p.stage!=="om"&&stageIdx(p.stage)<h&&!exempt(p)&&stageIdx(partnerStageOf(p))>=h&&miss(p).length){
   if(told!==p.id){told=p.id;try{toast("사업관리 인계 잠금 — "+p.name+": Deal Sheet 필수 항목·개요서 승인이 끝나야 착공 단계로 넘어감")}catch(e){}}return false}}catch(e){console.error("[gate119]",e)}
 return _p.apply(this,arguments)}}
function block(p,m,target){v15Modal(`<h2>사업관리 인계 잠금</h2>
 <div><p style="margin:0 0 10px"><b>${esc(p.name)}</b> — 아래 ${m.length}개가 끝나지 않아 '${esc(stageName(target))}' 단계로 넘길 수 없습니다.</p>
 <div class="gt9-l">${m.map(x=>`<button onclick="gt119Go('${p.id}',${x.i})"><i></i><span>${esc(x.t)}${x.ap?` <small>${apSt(p)}</small>`:""}</span><em>${x.ap?((p.ap117||{}).st==="요청"?"결재 창 열기":"승인 요청하기"):"입력하러 가기"}</em></button>`).join("")}</div>
 <p class="hint" style="margin:10px 0 0">새로 등록된 현장은 Deal Sheet 필수 항목을 채우고 개요서 승인을 받아야 사업관리로 인계됩니다 · 예외가 필요하면 관리자에게 요청</p></div>
 <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal('v15Backdrop')">닫기</button><button class="btn" onclick="closeModal('v15Backdrop');openDetail('${p.id}','deal')">Deal Sheet 열기</button></div>`)}

// ---- Deal Sheet 오른쪽 '입력 체크' 카드 아래 한 줄 (deal.js side 가 부름)
window.gt119Side=function(p){if(!on())return"";const r=reqs(p),ok=r.filter(x=>x.ok).length,done=!pre(p),a=apOk(p),left=r.length-ok,
  apL=p.gateEx119===1||done?"":`<div class="ds117-ck ${a?"y":""}" role="button" tabindex="0" title="${a?"개요서 승인 완료":"눌러서 승인 요청·결재 창 열기"}" onclick="gt119Go('${p.id}',-1)"><i>${a?"✓":""}</i><span>${AP}<u>필수</u><em>${a?"승인":apSt(p)}</em></span></div>`;
 if(p.gateEx119===1)return`<div class="gt9-s ex"><b>인계 잠금 예외</b><span>기존 현장 — 필수 항목·개요서 승인 없이도 단계 이동 가능</span></div>`;
 if(done)return`<div class="gt9-s ok"><b>사업관리 인계 완료</b><span>필수 ${ok}/${r.length}</span></div>`;
 return apL+(!left?`<div class="gt9-s ok"><b>사업관리 인계 가능</b><span>필수 ${ok}/${r.length} 완료 (개요서 승인 포함)</span></div>`:`<div class="gt9-s no"><b>사업관리 인계 잠금</b><span>필수 ${ok}/${r.length} — ${a?"남은 "+left+"개를 채워야":left>1?"남은 입력 "+(left-1)+"개를 채우고 개요서 승인을 받아야":"개요서 승인을 받아야"} 착공 단계로 넘어감</span></div>`)};

// ---- 관리자 화면 구역 (admin.js 가 부름)
function admInner(){if(!on())return`<div class="adm117-i"><b>꺼져 있음</b><span>시작하면 지금 등록된 현장 ${projects.length}곳은 전부 예외로 표시되고, 그 뒤 새로 만든 현장부터 Deal Sheet 필수 항목(9개)을 채우고 개요서 승인을 받아야 착공 단계로 넘어감</span></div>
  ${isAdmin()?`<button class="btn btn-sm" style="margin-top:8px" onclick="gt119Start()">잠금 시작</button>`:`<div class="hint" style="margin-top:6px">관리자 계정만 시작할 수 있음</div>`}`;
 const c=cfg(),L=projects.filter(pre).sort((a,b)=>(a.gateEx119===1)-(b.gateEx119===1)||String(a.name).localeCompare(String(b.name)));
 return`<div class="adm117-i"><b>켜짐</b><span>${esc(kstIso(c.at).slice(0,10))} ${esc(c.by||"")} 시작 · 예외 현장 ${projects.filter(p=>p.gateEx119===1).length}곳 · 잠금 대상 ${projects.filter(p=>p.gateEx119!==1).length}곳</span></div>
 <div class="hint" style="margin:8px 0 4px">착공 전 현장 ${L.length}곳 — 예외를 끄면 그 현장도 필수 항목을 채우고 개요서 승인을 받아야 넘어감</div>
 <div class="gt9-t">${L.map(p=>{const a=apOk(p),n=miss(p).length-(a?0:1),m=[n?"필수 "+n+"개 남음":"",a?"":"개요서 "+apSt(p)].filter(Boolean).join(" · ");return`<label><input type="checkbox" ${p.gateEx119===1?"checked":""} ${isAdmin()?"":"disabled"} onchange="gt119Ex('${p.id}',this.checked)"><span>${esc(p.name)}</span><em>${p.gateEx119===1?"예외":m?"잠금 · "+m:"필수·승인 완료"}</em></label>`}).join("")||`<div class="hint">착공 전 현장 없음</div>`}</div>
 ${isAdmin()?`<button class="btn btn-secondary btn-sm" style="margin-top:8px" onclick="gt119Stop()">잠금 끄기</button>`:""}`}
window.gt119Adm=()=>`<section><div class="adm117-sh"><b>사업관리 인계 잠금</b><span class="hint">Deal Sheet 필수 항목이 비었거나 개요서 승인이 없으면 착공 단계로 못 넘김 · 기존 현장은 예외</span></div><div id="gt119Adm">${admInner()}</div></section>`;
const redraw=()=>{const e=document.getElementById("gt119Adm");if(e)e.innerHTML=admInner();try{if(typeof renderDetail==="function"&&document.getElementById("detailBackdrop").classList.contains("open"))renderDetail()}catch(e){}};
const deny=()=>{if(isAdmin())return false;alert("관리자 계정만 바꿀 수 있습니다.");return true};
window.gt119Start=function(){if(deny()||on())return;if(!confirm(`사업관리 인계 잠금을 시작합니다.\n\n· 지금 등록된 현장 ${projects.length}곳 → 전부 예외 (지금처럼 이동 가능)\n· 지금부터 새로 만드는 현장 → Deal Sheet 필수 9개 + 개요서 승인이 있어야 착공 단계로 이동`))return;
 projects.forEach(p=>{p.gateEx119=1});settings.gate119={at:new Date().toISOString(),by:(typeof meName==="function"&&meName())||""};save();redraw();toast("사업관리 인계 잠금 시작 — 기존 현장 "+projects.length+"곳 예외")};
window.gt119Stop=function(){if(deny()||!on())return;if(!confirm("사업관리 인계 잠금을 끕니다. 모든 현장이 지금처럼 제한 없이 이동합니다.\n(현장별 예외 표시는 남아 있어 다시 켜면 그대로 적용)"))return;settings.gate119={at:"",off:new Date().toISOString(),was:cfg().at};save();redraw();toast("사업관리 인계 잠금 끔")};
window.gt119Ex=function(pid,v){if(deny()){redraw();return}const p=proj(pid);if(!p)return;if(v)p.gateEx119=1;else delete p.gateEx119;p.updatedAt=new Date().toISOString();save();redraw()};

const st=document.createElement("style");st.id="gate119-css";st.textContent=`
.gt9-l{display:grid;gap:6px}.gt9-l button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--border);border-radius:9px;background:var(--bg-elev2);font-size:13.5px}
.gt9-l button:hover{border-color:var(--accent,#2563eb)}.gt9-l i{width:15px;height:15px;border-radius:4px;border:1.5px solid var(--warning,#d97706)}.gt9-l span{flex:1;font-weight:700}.gt9-l small{font-weight:500;font-size:12px;color:var(--text-dim);margin-left:4px}.gt9-l em{font-style:normal;font-size:12px;color:var(--accent,#2563eb)}
.gt9-s{margin-top:10px;padding:8px 10px;border-radius:9px;display:grid;gap:2px;font-size:12.5px;border:1px solid var(--border)}.gt9-s b{font-size:13px}.gt9-s span{color:var(--text-dim)}
.gt9-s.no{border-color:color-mix(in srgb,var(--warning,#d97706) 50%,var(--border));background:color-mix(in srgb,var(--warning,#d97706) 9%,transparent)}.gt9-s.no b{color:var(--warning,#d97706)}
.gt9-s.ok{border-color:color-mix(in srgb,var(--success,#16a34a) 45%,var(--border));background:color-mix(in srgb,var(--success,#16a34a) 8%,transparent)}.gt9-s.ok b{color:var(--success,#16a34a)}
.ds117-ck u{text-decoration:none;font-size:10.5px;font-weight:800;color:var(--warning,#d97706);margin-left:6px}.ds117-ck.y u{color:var(--text-faint,var(--text-dim))}
.gt9-t{display:grid;gap:2px;max-height:none}.gt9-t label{display:flex;align-items:center;gap:8px;padding:5px 6px;border-radius:7px;font-size:13px;cursor:pointer}.gt9-t label:hover{background:var(--bg-elev2)}.gt9-t span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gt9-t em{font-style:normal;font-size:12px;color:var(--text-dim);white-space:nowrap}
`;document.head.appendChild(st);
})();
