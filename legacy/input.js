// ===================== 입력 모아보기 (2026-12-11) =====================
// 건호 12/11: 시뮬레이터처럼 입력 칸이 화면 곳곳에 흩어져 있으면 하나씩 내려가며 넣다가 빠뜨리기 쉬움
//  → 오른쪽 창에 그 화면의 입력 칸만 섹션별로 모아 보여줌 (빈칸 표시 · 여기서 고치면 원래 칸에 그대로 반영 · 누르면 원래 위치로 이동)
//  화면 코드는 건드리지 않고 원래 칸을 찾아 연결하는 방식 → 시뮬레이터가 바뀌어도 그대로 동작
(function(){
"use strict";
const PAGES={gsim:{sel:"#tab-gsim",t:"발전량 예측 시뮬레이터"},bsim:{sel:"#tab-bsim",t:"실행예산 시뮬레이터"}};
const SKIP=/^(hidden|file|button|submit|reset|image|color|range)$/;
function txt(n){return(n.textContent||"").replace(/\s+/g," ").trim()}
function labelOf(el){const lab=el.closest("label");let before="",after="",seen=false;
 if(lab){lab.childNodes.forEach(n=>{if(n===el||(n.contains&&n.contains(el))){seen=true;return}if(n.nodeType===1&&n.matches("input,select,textarea,button"))return;const t=txt(n);if(!t)return;if(seen)after+=" "+t;else before+=" "+t})}
 let l=before.trim();if(!l)l=el.getAttribute("aria-label")||el.title||el.placeholder||"";
 if(!l){const p=el.previousElementSibling;if(p&&!p.matches("input,select,textarea")){const t=txt(p);l=t.length>16?"항목 선택":t}}
 return{l:l.slice(0,40),u:after.trim().slice(0,24)}}
function secOf(el,root){// 가장 가까운 앞쪽 제목(h3/h4·카드 제목)
 let n=el;while(n&&n!==root){const card=n.parentElement;if(!card)break;const h=[...card.children].find(c=>c!==n&&c.matches&&c.matches("h2,h3,h4,.sec-h,.gs-h")&&(c.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING));if(h)return txt(h).slice(0,30);const hh=card.querySelector(":scope>h2,:scope>h3,:scope>h4,:scope>div>h4,:scope>div>h3");if(hh&&hh!==n&&!hh.contains(el))return txt(hh).slice(0,30);n=card}return"기본"}
function visible(el){if(el.disabled||el.readOnly)return false;if(el.offsetParent)return true;return!!el.closest("details")&&!el.closest("[hidden]")&&getComputedStyle(el).display!=="none"}
// 버튼 묶음 선택(예: 지붕/지상/수상) — 버튼 2개 이상 중 하나만 켜진 묶음
function choices(root){const out=[];root.querySelectorAll("div,span,nav").forEach(g=>{const bs=[...g.children].filter(c=>c.tagName==="BUTTON");if(bs.length<2||bs.length>8||bs.length!==g.children.length)return;const on=bs.filter(b=>/(^|\s)(on|active|sel|cur)(\s|$)/.test(b.className));if(on.length!==1||!g.offsetParent)return;out.push({g,bs,on:on[0]})});return out}
function scan(root){const F=[];
 choices(root).forEach(({g,bs,on})=>F.push({kind:"choice",el:g,bs,on,sec:secOf(g,root),l:"",u:""}));
 root.querySelectorAll("input,select,textarea").forEach(el=>{if(el.tagName==="INPUT"&&SKIP.test(el.type))return;if(el.closest(".inp117,#inp117"))return;if(el.closest("table"))return;/* 표 안 칸(항목별 행)은 표에서 직접 */if(!visible(el))return;const{l,u}=labelOf(el);if(!l||l.length<2||l==="분류 바꾸기")return;F.push({kind:"field",el,sec:secOf(el,root),l,u})});
 F.sort((a,b)=>a.el.compareDocumentPosition(b.el)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
 F.forEach(f=>{if(f.kind==="choice"){const h=secOf(f.el,root);f.l=h;}});
 return F}
const empty=f=>f.kind==="field"&&(f.el.type==="checkbox"?false:String(f.el.value||"").trim()==="");
let CUR=null;
function fieldHtml(f,i){const el=f.el,v=el.value??"";
 if(f.kind==="choice")return`<div class="inp117-f w"><label>${esc(f.l)} <em>선택</em></label><div class="inp117-ch">${f.bs.map((b,j)=>`<button class="${b===f.on?"on":""}" onclick="inp117Pick(${i},${j})">${esc(txt(b))}</button>`).join("")}</div></div>`;
 let c;if(el.tagName==="SELECT")c=`<select class="ms-in" data-i="${i}">${[...el.options].map(o=>`<option value="${esc(o.value)}" ${o.selected?"selected":""}>${esc(o.text)}</option>`).join("")}</select>`;
 else if(el.tagName==="TEXTAREA")c=`<textarea class="ms-in" data-i="${i}" rows="2">${esc(v)}</textarea>`;
 else if(el.type==="checkbox")c=`<label class="inp117-cb"><input type="checkbox" data-i="${i}" ${el.checked?"checked":""}> 사용</label>`;
 else c=`<input class="ms-in${el.classList.contains("r")||el.type==="number"?" r":""}" data-i="${i}" type="${el.type==="date"?"date":"text"}" value="${esc(v)}" placeholder="${esc(el.placeholder||"")}">`;
 const wide=el.tagName==="TEXTAREA"||f.l.length>14;
 return`<div class="inp117-f${wide?" w":""}${empty(f)?" emp":""}"><label><button class="inp117-go" title="원래 위치로" onclick="inp117Go(${i})">${esc(f.l)}</button>${f.u?` <em>${esc(f.u)}</em>`:""}</label>${c}</div>`}
function paint(keep){const d=document.getElementById("inp117");if(!d||!CUR)return;const root=document.querySelector(CUR.sel);if(!root){d.remove();return}
 const F=CUR.F=scan(root),n=F.filter(f=>f.kind==="field").length,e=F.filter(empty).length,secs=[];F.forEach((f,i)=>{let s=secs.find(x=>x.n===f.sec);if(!s){s={n:f.sec,l:[]};secs.push(s)}s.l.push([f,i])});
 const b=d.querySelector(".dw117-b"),st=b?b.scrollTop:0,foc=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.i:null;
 d.innerHTML=`<aside class="dw117-p inp117-p" role="dialog" aria-modal="false"><div class="dw117-h"><div><b>${esc(CUR.t)} 입력</b><span>입력 칸 ${n}개 · ${e?`<i class="inp117-e">빈칸 ${e}</i>`:"빈칸 없음"}</span></div><button class="btn-icon" onclick="inp117Close()">×</button></div>
 <div class="inp117-nav">${secs.map((s,k)=>{const em=s.l.filter(([f])=>empty(f)).length;return`<button onclick="document.getElementById('inp117s${k}').scrollIntoView({block:'start',behavior:'smooth'})">${esc(s.n)}${em?` <i>${em}</i>`:""}</button>`}).join("")}</div>
 <div class="dw117-b">${secs.map((s,k)=>`<section id="inp117s${k}"><h5>${esc(s.n)}</h5><div class="inp117-g">${s.l.map(([f,i])=>fieldHtml(f,i)).join("")}</div></section>`).join("")}
 <div class="hint" style="margin-top:14px">여기서 고치면 원래 화면 칸에 바로 반영 · 항목 이름을 누르면 원래 위치로 이동 · 주황 칸 = 비어 있음</div></div></aside>`;
 const nb=d.querySelector(".dw117-b");if(keep)nb.scrollTop=st;
 d.querySelectorAll("[data-i]").forEach(x=>{const f=F[+x.dataset.i];if(!f)return;const ev=x.tagName==="SELECT"||x.type==="checkbox"||x.type==="date"?"change":"change";
  x.addEventListener(ev,()=>{const el=f.el;if(x.type==="checkbox")el.checked=x.checked;else el.value=x.value;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));setTimeout(()=>paint(true),250)})});
 if(foc!=null){const x=d.querySelector(`[data-i="${foc}"]`);if(x)x.focus()}}
window.inp117Pick=(i,j)=>{const f=CUR&&CUR.F[i];if(!f)return;f.bs[j].click();setTimeout(()=>paint(true),300)};
window.inp117Go=i=>{const f=CUR&&CUR.F[i];if(!f)return;const el=f.el;const det=el.closest("details");if(det)det.open=true;el.scrollIntoView({behavior:"smooth",block:"center"});const box=el.closest("label")||el;box.classList.remove("ds117-flash");void box.offsetWidth;box.classList.add("ds117-flash");if(el.focus)try{el.focus({preventScroll:true})}catch(e){}};
window.inp117Close=()=>{const d=document.getElementById("inp117");if(d)d.remove();document.documentElement.classList.remove("inp117-on");CUR=null};
window.inp117Open=function(k){const P=PAGES[k];if(!P)return;CUR=Object.assign({k},P);let d=document.getElementById("inp117");if(!d){d=document.createElement("div");d.id="inp117";d.className="inp117";document.body.appendChild(d)}document.documentElement.classList.add("inp117-on");paint(false)};
// 떠 있는 버튼: 해당 화면에서만
function fab(){/* 12/17: 떠 있는 버튼 삭제 — 발전량 시뮬레이터는 머리줄 [입력] 버튼, 실행예산은 표에서 직접 */{const b0=document.getElementById("inp117fab");if(b0)b0.remove();const k0=typeof curTab!=="undefined"?curTab:"";if(CUR&&CUR.k!==k0)inp117Close();return}let b=document.getElementById("inp117fab");const k=typeof curTab!=="undefined"?curTab:"";const on=!!PAGES[k];
 if(!on){if(b)b.remove();if(CUR)inp117Close();return}
 if(!b){b=document.createElement("button");b.id="inp117fab";b.className="inp117-fab";document.body.appendChild(b)}
 const root=document.querySelector(PAGES[k].sel);let e=0,n=0;try{const F=scan(root);n=F.filter(f=>f.kind==="field").length;e=F.filter(empty).length}catch(x){}
 b.innerHTML=`<span>입력 항목 모아보기</span><b>${n}</b>${e?`<i>빈칸 ${e}</i>`:""}`;b.onclick=()=>CUR?inp117Close():inp117Open(k)}
try{const _st=switchTab;switchTab=function(){const r=_st.apply(this,arguments);setTimeout(fab,300);return r}}catch(e){}
document.addEventListener("change",e=>{if(e.target.closest&&e.target.closest("#inp117"))return;setTimeout(()=>{fab();if(CUR)paint(true)},300)},true);
window.addEventListener("load",()=>setTimeout(fab,800));

const st=document.createElement("style");st.textContent=`
.inp117{position:fixed;top:0;right:0;bottom:0;z-index:900;display:flex}
html.inp117-on .main{margin-right:min(560px,44vw)!important;transition:margin .15s}
.inp117-p{width:min(560px,44vw)}
.inp117-p .dw117-h span{display:block;margin-top:2px}.inp117-e{font-style:normal;color:var(--warning,#d97706);font-weight:800}
.inp117-nav{display:flex;gap:6px;flex-wrap:wrap;padding:10px 20px;border-bottom:1px solid var(--border)}.inp117-nav button{all:unset;cursor:pointer;font-size:12px;font-weight:700;padding:4px 10px;border-radius:99px;border:1px solid var(--border);color:var(--text-dim)}.inp117-nav button:hover{color:var(--text);background:var(--bg-elev2)}.inp117-nav i{font-style:normal;color:#fff;background:var(--warning,#d97706);border-radius:99px;padding:0 6px;margin-left:2px}
.inp117 section{padding:4px 0 14px;scroll-margin-top:8px}.inp117 h5{margin:6px 0 8px;font-size:13px;font-weight:800;color:var(--text);display:flex;align-items:center;gap:8px}.inp117 h5:after{content:"";flex:1;height:1px;background:var(--border)}
.inp117-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 12px}.inp117-f{display:flex;flex-direction:column;gap:3px;min-width:0}.inp117-f.w{grid-column:1/-1}
.inp117-f label{font-size:12px;font-weight:700;color:var(--text-dim);display:flex;align-items:baseline;gap:4px;min-width:0}.inp117-f label em{font-style:normal;font-weight:500;font-size:11px;color:var(--text-faint,var(--text-dim))}
.inp117-go{all:unset;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.inp117-go:hover{color:var(--accent,#2563eb);text-decoration:underline}
.inp117-f :is(input,select,textarea){width:100%;box-sizing:border-box;min-height:32px;font-size:13.5px}.inp117-f input.r{text-align:right;font-variant-numeric:tabular-nums}
.inp117-f.emp :is(input,select,textarea){border-color:var(--warning,#d97706);background:color-mix(in srgb,var(--warning,#d97706) 6%,transparent)}
.inp117-ch{display:flex;gap:4px;flex-wrap:wrap}.inp117-ch button{all:unset;cursor:pointer;font-size:12.5px;padding:5px 11px;border-radius:7px;border:1px solid var(--border);color:var(--text-dim)}.inp117-ch button.on{background:var(--accent,#2563eb);border-color:var(--accent,#2563eb);color:#fff;font-weight:700}
.inp117-cb{display:flex;gap:6px;align-items:center;font-size:13px}
.inp117-fab{position:fixed;right:20px;bottom:56px;z-index:850;display:flex;align-items:center;gap:8px;padding:10px 16px;border-radius:99px;border:1px solid color-mix(in srgb,var(--accent,#2563eb) 50%,var(--border));background:var(--bg-elev);color:var(--text);font:700 13px inherit;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.inp117-fab b{background:var(--accent,#2563eb);color:#fff;border-radius:99px;padding:1px 8px;font-size:12px}.inp117-fab i{font-style:normal;color:var(--warning,#d97706);font-size:12px}
html.inp117-on .inp117-fab{right:calc(min(460px,40vw) + 20px)}
@media(max-width:900px){html.inp117-on .main{margin-right:0!important}.inp117-p{width:100vw}}`;document.head.appendChild(st);
})();
