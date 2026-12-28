// ===================== 2026-12-28 정부지원과제 표시 · 사업관리 담당 선택 =====================
// 건호 12/28 (신태곤 대리 건의):
//  ① 정부지원과제 = 기존 구분(공공·입찰 / 민간)과 별개의 표시 — 등록할 때 고르고, 현장 목록에서 정부지원과제만 모아 보기
//     저장 = 현장 태그에 '정부지원과제' (주간보고·실적의 입찰/민간 집계는 그대로)
//  ② 새 현장을 등록할 때 사업관리 담당 = 사업관리 권한이 있는 계정 중에서 선택 (전에는 '정건호 대리'로 고정 입력)
//     Deal Sheet › 1 프로젝트 개요 '사업관리팀 인수 담당'도 같은 목록에서 선택 · 현장의 사업관리 담당과 같은 값
(function(){
"use strict";
const TAG="정부지원과제";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const isGov=p=>!!p&&String(p.tags||"").includes(TAG);
const tagSet=(s,on)=>{const t=String(s||"").split(/[,\s]+/).filter(x=>x&&x!==TAG);if(on)t.push(TAG);return t.join(", ")};
window.gov120Is=isGov;
window.gov120Set=function(p,on){if(p)p.tags=tagSet(p.tags,on)};
// 사업관리 권한 계정 = '이름 직급' (계정이 없는 환경에서는 빈 목록 → 기존 방식 유지)
window.pm120=function(){try{return(window.accPeople?accPeople():[]).filter(u=>String(u.perm||"").split(",").includes("pm")&&!(u.ro&&!u.admin)).map(u=>(u.name+" "+(u.pos||"")).trim()).filter(Boolean)}catch(e){return[]}};
const NONE="-";// 미정 (나중에 지정)

// ---- 새 현장 창: 사업관리 담당 선택 · 정부지원과제
function row(){let r=document.getElementById("gv120Row");if(r)return r;const h=document.getElementById("fHidden63");if(!h)return null;
 h.insertAdjacentHTML("beforebegin",'<div class="form-grid" id="gv120Row"><div class="form-row"><label>사업관리 담당 * <span class="hint">사업관리 권한 계정 중 선택</span></label><select id="fOwnerSel"></select></div><div class="form-row"><label>정부지원과제</label><select id="fGov120"><option value="">해당 없음</option><option value="y">정부지원과제</option></select></div></div>');
 return document.getElementById("gv120Row")}
try{const _o=openProjectModal;openProjectModal=function(id){const r=_o.apply(this,arguments);try{const p=id?proj(id):null,rw=row();if(!rw)return r;
  const L=pm120(),sel=document.getElementById("fOwnerSel"),cur=p?String(p.owner||""):"";
  sel.closest(".form-row").style.display=L.length?"":"none";
  if(L.length){sel.innerHTML='<option value="">선택</option>'+L.concat(cur&&!L.includes(cur)?[cur]:[]).map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join("")+`<option value="${NONE}">미정 (나중에 지정)</option>`;
   sel.value=p?(cur||NONE):"";document.getElementById("fOwner").value=cur}
  document.getElementById("fGov120").value=isGov(p)?"y":""}catch(e){console.error("[gov120 open]",e)}return r}}catch(e){console.error("[gov120]",e)}
try{const _s=saveProject;saveProject=function(){try{const sel=document.getElementById("fOwnerSel"),g=document.getElementById("fGov120");
  if(sel&&pm120().length){if(!sel.value){alert("사업관리 담당을 선택해 주세요.\n아직 정해지지 않았으면 '미정 (나중에 지정)'을 고릅니다.");sel.focus();return}
   document.getElementById("fOwner").value=sel.value===NONE?"":sel.value}
  if(g){const t=document.getElementById("fTags");t.value=tagSet(t.value,g.value==="y")}}catch(e){console.error("[gov120 save]",e)}
 return _s.apply(this,arguments)}}catch(e){console.error("[gov120]",e)}

// ---- 현장 목록: [정부지원과제] 칩 = 정부지원과제 현장만
let ON=false;
window.gov120Tog=function(){ON=!ON;try{renderProjects()}catch(e){}};
try{const _rp=renderProjects;renderProjects=function(){const r=_rp.apply(this,arguments);try{
  const bar=document.getElementById("pTypeFilters"),n=projects.filter(isGov).length;
  if(bar&&!bar.querySelector(".gv120-c"))bar.insertAdjacentHTML("beforeend",`<button class="chip gv120-c ${ON?"active":""}" title="정부지원과제로 표시한 현장만 보기" onclick="gov120Tog()">정부지원과제 ${n}</button>`);
  const root=document.getElementById("projectList");
  if(ON&&root){const id=el=>(el.getAttribute("onclick").match(/openDetail\('([^']+)/)||[])[1];
   root.querySelectorAll("[onclick^=\"openDetail('\"]").forEach(el=>{if(el.parentElement&&el.parentElement.closest("[onclick^=\"openDetail('\"]"))return;const p=proj(id(el));if(p&&!isGov(p))el.style.display="none"});
   root.querySelectorAll(".bizsec").forEach(sec=>{if(![...sec.querySelectorAll("[onclick^=\"openDetail('\"]")].some(el=>el.style.display!=="none"))sec.style.display="none"})}
 }catch(e){console.error("[gov120 list]",e)}return r}}catch(e){console.error("[gov120]",e)}
})();
