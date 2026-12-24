// ===================== 사업관리 인계 잠금 (2026-12-24) =====================
// 12/24 건호: Deal Sheet 입력 체크가 안 끝나도 다음 단계로 넘어가던 것 → 새로 등록되는 현장은 체크가 끝나야 사업관리 인계(착공 단계 진입) 가능
//  · 잠그는 곳 = 착공 이전 단계 → 착공 이후 단계로 바꿀 때 (단계 선택·칸반 끌기·편집 창 — 전부 stageGate 를 거침 · 자동 단계 이동은 원래 인계 경계를 넘지 않음)
//  · 필수 = 입력 체크 10개 중 9개 ('미해소 리스크 없음'만 참고 표시)
//  · 기존 현장 = 관리자가 [잠금 시작]을 누른 시점에 등록돼 있던 현장 전부 예외(p.gateEx119=1) · 그 뒤 새로 만든 현장만 잠금 · 관리자가 현장별로 예외를 켜고 끔
//  · 화면 수준의 잠금 (서버 차단 아님)
(function(){
"use strict";
const OPT=new Set(["미해소 리스크 없음"]);// 12/24 건호: 인계 시점엔 원청 계약이 체결돼 있으므로 계약 체결일은 필수 (9개)
const cfg=()=>settings.gate119||null;
const isAdmin=()=>!!(window.ACC&&ACC.uid&&ACC.admin);
const on=()=>!!(cfg()&&cfg().at);
const exempt=p=>!on()||p.gateEx119===1;
const reqs=p=>{let ck=[];try{ck=ds117Checks(p)}catch(e){}return ck.map((x,i)=>({i,t:x[0],ok:!!x[1]})).filter(x=>!OPT.has(x.t))};
const miss=p=>reqs(p).filter(x=>!x.ok);
const pre=p=>stageIdx(p.stage)<stageIdx(PIPE_HANDOVER48);
window.gt119={on,exempt,miss,req:t=>!OPT.has(t)};

// ---- 단계 변경 막기
const _g=stageGate;
stageGate=function(p,target){try{const h=stageIdx(PIPE_HANDOVER48);
  if(p&&stageIdx(target)>=h&&stageIdx(p.stage)<h&&!exempt(p)){const m=miss(p);if(m.length){block(p,m,target);return false}}}catch(e){console.error("[gate119]",e)}
 return _g.apply(this,arguments)};
function block(p,m,target){v15Modal(`<h2>사업관리 인계 잠금</h2>
 <div><p style="margin:0 0 10px"><b>${esc(p.name)}</b> — Deal Sheet 필수 항목 ${m.length}개가 비어 있어 '${esc(stageName(target))}' 단계로 넘길 수 없습니다.</p>
 <div class="gt9-l">${m.map(x=>`<button onclick="closeModal('v15Backdrop');openDetail('${p.id}','deal');setTimeout(()=>ds117Go('${p.id}',${x.i}),80)"><i></i><span>${esc(x.t)}</span><em>입력하러 가기</em></button>`).join("")}</div>
 <p class="hint" style="margin:10px 0 0">새로 등록된 현장은 Deal Sheet 필수 항목을 채워야 사업관리로 인계됩니다 · 예외가 필요하면 관리자에게 요청</p></div>
 <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal('v15Backdrop')">닫기</button><button class="btn" onclick="closeModal('v15Backdrop');openDetail('${p.id}','deal')">Deal Sheet 열기</button></div>`)}

// ---- Deal Sheet 오른쪽 '입력 체크' 카드 아래 한 줄 (deal.js side 가 부름)
window.gt119Side=function(p){if(!on())return"";const r=reqs(p),ok=r.filter(x=>x.ok).length,done=!pre(p);
 if(p.gateEx119===1)return`<div class="gt9-s ex"><b>인계 잠금 예외</b><span>기존 현장 — 필수 항목이 비어도 단계 이동 가능</span></div>`;
 if(done)return`<div class="gt9-s ok"><b>사업관리 인계 완료</b><span>필수 ${ok}/${r.length}</span></div>`;
 return ok===r.length?`<div class="gt9-s ok"><b>사업관리 인계 가능</b><span>필수 ${ok}/${r.length} 완료</span></div>`:`<div class="gt9-s no"><b>사업관리 인계 잠금</b><span>필수 ${ok}/${r.length} — 남은 ${r.length-ok}개를 채워야 착공 단계로 넘어감</span></div>`};

// ---- 관리자 화면 구역 (admin.js 가 부름)
function admInner(){if(!on())return`<div class="adm117-i"><b>꺼져 있음</b><span>시작하면 지금 등록된 현장 ${projects.length}곳은 전부 예외로 표시되고, 그 뒤 새로 만든 현장부터 Deal Sheet 필수 항목(9개)을 채워야 착공 단계로 넘어감</span></div>
  ${isAdmin()?`<button class="btn btn-sm" style="margin-top:8px" onclick="gt119Start()">잠금 시작</button>`:`<div class="hint" style="margin-top:6px">관리자 계정만 시작할 수 있음</div>`}`;
 const c=cfg(),L=projects.filter(pre).sort((a,b)=>(a.gateEx119===1)-(b.gateEx119===1)||String(a.name).localeCompare(String(b.name)));
 return`<div class="adm117-i"><b>켜짐</b><span>${esc(kstIso(c.at).slice(0,10))} ${esc(c.by||"")} 시작 · 예외 현장 ${projects.filter(p=>p.gateEx119===1).length}곳 · 잠금 대상 ${projects.filter(p=>p.gateEx119!==1).length}곳</span></div>
 <div class="hint" style="margin:8px 0 4px">착공 전 현장 ${L.length}곳 — 예외를 끄면 그 현장도 필수 항목을 채워야 넘어감</div>
 <div class="gt9-t">${L.map(p=>{const m=miss(p).length;return`<label><input type="checkbox" ${p.gateEx119===1?"checked":""} ${isAdmin()?"":"disabled"} onchange="gt119Ex('${p.id}',this.checked)"><span>${esc(p.name)}</span><em>${p.gateEx119===1?"예외":m?"잠금 · 필수 "+m+"개 남음":"필수 완료"}</em></label>`}).join("")||`<div class="hint">착공 전 현장 없음</div>`}</div>
 ${isAdmin()?`<button class="btn btn-secondary btn-sm" style="margin-top:8px" onclick="gt119Stop()">잠금 끄기</button>`:""}`}
window.gt119Adm=()=>`<section><div class="adm117-sh"><b>사업관리 인계 잠금</b><span class="hint">Deal Sheet 필수 항목이 비면 착공 단계로 못 넘김 · 기존 현장은 예외</span></div><div id="gt119Adm">${admInner()}</div></section>`;
const redraw=()=>{const e=document.getElementById("gt119Adm");if(e)e.innerHTML=admInner();try{if(typeof renderDetail==="function"&&document.getElementById("detailBackdrop").classList.contains("open"))renderDetail()}catch(e){}};
const deny=()=>{if(isAdmin())return false;alert("관리자 계정만 바꿀 수 있습니다.");return true};
window.gt119Start=function(){if(deny()||on())return;if(!confirm(`사업관리 인계 잠금을 시작합니다.\n\n· 지금 등록된 현장 ${projects.length}곳 → 전부 예외 (지금처럼 이동 가능)\n· 지금부터 새로 만드는 현장 → Deal Sheet 필수 9개를 채워야 착공 단계로 이동`))return;
 projects.forEach(p=>{p.gateEx119=1});settings.gate119={at:new Date().toISOString(),by:(typeof meName==="function"&&meName())||""};save();redraw();toast("사업관리 인계 잠금 시작 — 기존 현장 "+projects.length+"곳 예외")};
window.gt119Stop=function(){if(deny()||!on())return;if(!confirm("사업관리 인계 잠금을 끕니다. 모든 현장이 지금처럼 제한 없이 이동합니다.\n(현장별 예외 표시는 남아 있어 다시 켜면 그대로 적용)"))return;settings.gate119={at:"",off:new Date().toISOString(),was:cfg().at};save();redraw();toast("사업관리 인계 잠금 끔")};
window.gt119Ex=function(pid,v){if(deny()){redraw();return}const p=proj(pid);if(!p)return;if(v)p.gateEx119=1;else delete p.gateEx119;p.updatedAt=new Date().toISOString();save();redraw()};

const st=document.createElement("style");st.id="gate119-css";st.textContent=`
.gt9-l{display:grid;gap:6px}.gt9-l button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--border);border-radius:9px;background:var(--bg-elev2);font-size:13.5px}
.gt9-l button:hover{border-color:var(--accent,#2563eb)}.gt9-l i{width:15px;height:15px;border-radius:4px;border:1.5px solid var(--warning,#d97706)}.gt9-l span{flex:1;font-weight:700}.gt9-l em{font-style:normal;font-size:12px;color:var(--accent,#2563eb)}
.gt9-s{margin-top:10px;padding:8px 10px;border-radius:9px;display:grid;gap:2px;font-size:12.5px;border:1px solid var(--border)}.gt9-s b{font-size:13px}.gt9-s span{color:var(--text-dim)}
.gt9-s.no{border-color:color-mix(in srgb,var(--warning,#d97706) 50%,var(--border));background:color-mix(in srgb,var(--warning,#d97706) 9%,transparent)}.gt9-s.no b{color:var(--warning,#d97706)}
.gt9-s.ok{border-color:color-mix(in srgb,var(--success,#16a34a) 45%,var(--border));background:color-mix(in srgb,var(--success,#16a34a) 8%,transparent)}.gt9-s.ok b{color:var(--success,#16a34a)}
.ds117-ck u{text-decoration:none;font-size:10.5px;font-weight:800;color:var(--warning,#d97706);margin-left:6px}.ds117-ck.y u{color:var(--text-faint,var(--text-dim))}
.gt9-t{display:grid;gap:2px;max-height:none}.gt9-t label{display:flex;align-items:center;gap:8px;padding:5px 6px;border-radius:7px;font-size:13px;cursor:pointer}.gt9-t label:hover{background:var(--bg-elev2)}.gt9-t span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gt9-t em{font-style:normal;font-size:12px;color:var(--text-dim);white-space:nowrap}
`;document.head.appendChild(st);
})();
