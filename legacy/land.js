// ===================== 첫 화면 카드 (2026-12-11) =====================
// 건호 12/11: 로그인 입구 화면 = 앱 안 첫 화면과 같은 화면 → 카드 그림·문구·스타일을 이 파일 하나로 (로그인 전에도 받는 공개 파일 · 회사 자료 없음)
//  LAND117.html(fn) : fn = 카드를 눌렀을 때 부를 함수 이름 (앱 = card117 · 로그인 화면 = pick)
(function(){
"use strict";
const SVG=(p,w)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={exec:SVG('<path d="M3 20h18"/><path d="M6 16v-5M10.5 16V7M15 16v-3M19.5 16V4"/>',30),
 staff:SVG('<rect x="4" y="4" width="16" height="17" rx="2.5"/><path d="M9 3h6v3H9z"/><path d="m8.5 13 2.3 2.3L15.5 10.5"/>',30),
 guide:SVG('<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M9 7.5h6M9 11h4"/>',30),
 admin:SVG('<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><circle cx="12" cy="10.5" r="2.3"/><path d="M8.8 16c.7-1.5 1.9-2.3 3.2-2.3s2.5.8 3.2 2.3"/>',30),
 sales:SVG('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',18),support:SVG('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9 12h6M12 9v6"/>',18),pm:SVG('<rect x="3.5" y="4.5" width="17" height="16" rx="2.5"/><path d="M3.5 9.5h17M8 3v3M16 3v3M8 14h3"/>',18)};
const CHV=SVG('<path d="m9 6 6 6-6 6"/>',15);
const TC={sales:"#b26a00",support:"#7c3aed",pm:"#2f6fed"};
function html(fn){const li=a=>"<ul>"+a.map(x=>"<li>"+x+"</li>").join("")+"</ul>";
 const tm=(t,n,d)=>`<button type="button" class="ld-t" onclick="${fn}('${t}')" style="--tc:${TC[t]}"><span class="ld-ti">${IC[t]}</span><span class="ld-tx"><b>${n}</b><em>${d}</em></span>${CHV}</button>`;
 return`<div class="ld-h"><div class="ld-eb">에스에너지 · EPC사업부</div><h2>어떤 화면으로 시작할까요?</h2><p>화면을 고르면 로그인합니다. 화면마다 권한이 있는 계정만 들어갈 수 있고, 다른 화면으로 바꾸려면 왼쪽 위 로고를 누르세요.</p></div>
 <div class="ld-g">
 <button type="button" class="ld-c" onclick="${fn}('exec')"><span class="ld-i">${IC.exec}</span><b>대표 · 임원진</b><span class="ld-d">사업부 전체를 숫자와 신호등으로 한눈에</span>${li(["매출·영업이익·수주·수금 핵심 숫자","승인 요청 결재","현장별 현황 · 실적 보고"])}<span class="ld-go">사업부 현황 보기 ${CHV}</span></button>
 <div class="ld-c ld-st"><span class="ld-i">${IC.staff}</span><b>실무자</b><span class="ld-d">내 팀을 고르면 필요한 메뉴만 보여요</span><div class="ld-ts">${tm("sales","영업","기회 등록 · Deal Sheet · 제안 도구")}${tm("support","사업지원","계약 · 착공 준비 · 인허가")}${tm("pm","사업관리","현장 · 기성 · 실적 · 보고")}</div></div>
 <button type="button" class="ld-c" onclick="${fn}('guide')"><span class="ld-i">${IC.guide}</span><b>사용자 가이드 <span class="ld-tag">개발 중</span></b><span class="ld-d">팀별 사용 방법과 업무 흐름 안내</span>${li(["처음 쓰는 사람을 위한 화면 안내","팀별 입력 순서 · 자주 묻는 질문","시스템 정비 후 공개 예정"])}<span class="ld-go">가이드 보기 ${CHV}</span></button>
 <button type="button" class="ld-c" onclick="${fn}('admin')"><span class="ld-i">${IC.admin}</span><b>관리자</b><span class="ld-d">계정·화면 권한과 기준값 관리</span>${li(["계정 · 화면 권한 · 승인 권한","개요서 이익률 기준","백업 · 복원 · 휴지통"])}<span class="ld-go">관리자 화면 ${CHV}</span></button>
 </div>`}
// 파란 띠(배경)는 로그인 화면용 .ld-hero · 앱은 기존 홈 띠(hero115) 안에 카드만
const css=`
.ld-hero{position:relative;overflow:hidden;padding:64px 24px 76px;color:#fff;background:radial-gradient(900px 420px at 85% -10%,rgba(93,157,237,.45),transparent 60%),radial-gradient(700px 380px at 0% 120%,rgba(0,80,160,.55),transparent 60%),linear-gradient(120deg,#0a1f3d 0%,#0b2f5e 55%,#0d3f7a 100%)}
.ld-hero::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:44px 44px;mask-image:linear-gradient(90deg,transparent 35%,#000 100%);-webkit-mask-image:linear-gradient(90deg,transparent 35%,#000 100%);pointer-events:none}
.ld117{position:relative;max-width:1320px;margin:0 auto;text-align:center;font-family:inherit}
.ld-h .ld-eb{font-size:13px;font-weight:700;letter-spacing:.08em;color:#9cc3f5}
.ld-h h2{margin:12px 0;font-size:42px;font-weight:800;letter-spacing:-.045em;line-height:1.2;color:#fff}
.ld-h p{margin:0 auto;max-width:640px;font-size:15.5px;line-height:1.7;color:rgba(255,255,255,.8)}
.ld-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) minmax(0,1fr) minmax(0,1fr);gap:20px;margin-top:36px;text-align:left}
.ld-c{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;padding:32px 32px 28px;border-radius:16px;background:rgba(255,255,255,.97);border:1px solid transparent;box-shadow:0 24px 48px -24px rgba(0,0,0,.55);transition:border-color .15s,box-shadow .15s,transform .15s;color:#0f1b2d}
.ld-c:hover,.ld-c:focus-visible{border-color:#5d9ded;box-shadow:0 30px 56px -24px rgba(0,0,0,.6);transform:translateY(-3px)}
.ld-c.ld-st{cursor:default}.ld-c.ld-st:hover{transform:none;border-color:transparent;box-shadow:0 24px 48px -24px rgba(0,0,0,.55)}
.ld-i{width:58px;height:58px;border-radius:14px;display:grid;place-items:center;background:#e7f0fa;color:#0050a0;margin-bottom:22px}
.ld-c>b{font-size:24px;font-weight:800;letter-spacing:-.035em;color:#0f1b2d;display:flex;align-items:center;gap:8px;white-space:nowrap}
.ld-d{margin-top:8px;font-size:14.5px;color:#64738a;line-height:1.55}
.ld-c ul{margin:20px 0 0;padding:18px 0 0;border-top:1px solid #e3e9f1;list-style:none;display:grid;gap:9px}
.ld-c li{position:relative;padding-left:18px;font-size:14px;color:#0f1b2d;line-height:1.5}
.ld-c li::before{content:"";position:absolute;left:2px;top:8px;width:6px;height:6px;border-radius:50%;background:#0050a0}
.ld-go{margin-top:26px;font-size:15px;font-weight:700;color:#0050a0;display:inline-flex;align-items:center;gap:3px}
.ld-tag{display:inline-block;font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:99px;background:rgba(240,180,90,.16);color:#b26a00}
.ld-ts{display:grid;gap:10px;margin-top:20px;padding-top:18px;border-top:1px solid #e3e9f1}
.ld-t{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;border:1px solid #e3e9f1;background:color-mix(in srgb,var(--tc) 5%,#fff);color:#64738a;transition:border-color .15s,box-shadow .15s,transform .15s}
.ld-t:hover,.ld-t:focus-visible{border-color:var(--tc);box-shadow:0 10px 22px -14px color-mix(in srgb,var(--tc) 80%,transparent);transform:translateY(-2px);color:var(--tc)}
.ld-ti{flex:0 0 36px;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--tc);color:#fff;box-shadow:0 6px 14px -6px color-mix(in srgb,var(--tc) 80%,transparent)}
.ld-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.ld-tx b{font-size:16px;font-weight:800;color:#0f1b2d;letter-spacing:-.02em}.ld-tx em{font-style:normal;font-size:12.5px;color:#64738a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:root[data-theme="dark"] .ld-c{background:#111a28}:root[data-theme="dark"] .ld-c>b,:root[data-theme="dark"] .ld-c li,:root[data-theme="dark"] .ld-tx b{color:#e7edf6}
:root[data-theme="dark"] .ld-d{color:#8796ad}:root[data-theme="dark"] .ld-c ul,:root[data-theme="dark"] .ld-ts{border-color:#213049}
:root[data-theme="dark"] .ld-i{background:rgba(93,157,237,.15);color:#5d9ded}:root[data-theme="dark"] .ld-go{color:#5d9ded}:root[data-theme="dark"] .ld-c li::before{background:#5d9ded}
:root[data-theme="dark"] .ld-t{border-color:#213049;background:color-mix(in srgb,var(--tc) 6%,#111a28);color:#aab6c9}:root[data-theme="dark"] .ld-tx em{color:#aab6c9}:root[data-theme="dark"] .ld-tag{color:#f0b45a}
@media(max-width:1300px){.ld-g{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.ld-g{grid-template-columns:1fr}.ld-h h2{font-size:28px}.ld-c{padding:24px}}`;
window.LAND117={html,css};
if(!document.getElementById("ld117css")){const s=document.createElement("style");s.id="ld117css";s.textContent=css;(document.head||document.documentElement).appendChild(s)}
})();
