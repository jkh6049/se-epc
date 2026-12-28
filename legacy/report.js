// ===================== 사업 개요서 (A4 한 장) · 계약 승인 기록 (2026-12-11) =====================
// 건호 12/11: 대금 지급·수금 등 품의마다 첨부가 많아 결재가 복잡함 → '우리가 이렇게 관리하고 있다'는 개요서 1장을 사내 결재에 첨부해 결재 간소화
//  내용 = 계약 구도 · 손익 · 수금·지급 조건 · 진행 현황 · 리스크 · 관리 근거(입력 체크·변경 이력·승인 기록) — Deal Sheet 입력값에서 자동 생성
//  전무 승인 = 계정 도입 전 임시 기록 (이 브라우저의 사용자 이름 기준) · 계정이 생기면 로그인 사용자로 바뀜
//  이익률 기준(기본 8%)은 참고 표시만 — 막지 않음 · 관리자 화면에서 바꿈
(function(){
"use strict";
const N=v=>{v=Math.round(Number(v)||0);return v.toLocaleString("ko-KR")};
const E=v=>{v=Number(v)||0;const a=Math.abs(v);return a>=1e8?(v/1e8).toFixed(2)+"억":a>=1e4?Math.round(v/1e4).toLocaleString("ko-KR")+"만":N(v)};
const D=s=>s?kstIso(s).slice(0,10).replace(/-/g,"."):"";
const now=()=>new Date().toISOString();
const ADM=()=>settings.adm117||{};
const MIN=()=>Number(ADM().minRate)>0?Number(ADM().minRate):8;
// 12/11 계정 도입: 로그인 계정이 있으면 승인 권한 = 계정의 '승인 권한'(관리자 화면) · 없으면 예전 이름 표(임시)
const ACCT=()=>window.ACC&&ACC.uid?ACC:null;
const people=()=>(window.accPeople&&accPeople())||[];
const pname=u=>[u.name,u.pos].filter(Boolean).join(" ");
const users=()=>people().length?people().map(u=>({name:pname(u),ap:!!u.ap,uid:u.uid})):(ADM().users||[]);
// 12/18 건호: 승인자 나열은 직급 높은 순 (대표가 맨 앞) — 결재 라인·안내 문구 전부 이 순서
const RANK=["회장","대표","사장","부사장","전무","상무","이사","본부장","부장","차장","과장","대리","주임","사원"];
const rankOf=n=>{const s=String(n||"");let r=RANK.length;RANK.forEach((k,i)=>{if(i<r&&new RegExp("(^|\\s)"+k+"(이사)?$").test(s))r=i});return r};
const approvers=()=>users().filter(u=>u.ap).map((u,i)=>({u,i,r:rankOf(u.name)})).sort((a,b)=>a.r-b.r||a.i-b.i).map(x=>x.u);
const me=()=>meName()||"";
const myUid=()=>ACCT()?ACC.uid:"";
const canAp=()=>{if(ACCT())return!!ACC.ap;const a=approvers();if(!a.length)return true;const m=me();return!!m&&a.some(u=>m===u.name||m.startsWith(u.name+" ")||m.startsWith(u.name))};
const isMine=x=>x&&(myUid()?x.uid===myUid():!!me()&&x.who===me());
function snap(p){const c=ds117Pl(p);return{sell:c.sell,buy:c.buy,dc:c.dc,pf:c.pf,rate:Math.round(c.rate*100)/100,subs:c.sl.length}}
// 12/11 건호: 승인 요청은 한 종류 — 제목 + 요청 내용(코멘트)을 적어 올림 · 의견은 카톡처럼 주고받음 · 반려 사유도 대화에 남음
const lastAp=p=>(p.rev117||[]).find(r=>r.kind==="승인")||null;
const ever=p=>!!lastAp(p)||!!(p.ap117&&(p.ap117.st==="승인"||(p.ap117.log||[]).some(l=>l.t==="승인")))||(p.apH117||[]).some(r=>r.st==="승인");
window.ap117Ever=ever;
function since(p){const b=lastAp(p);return b?diff(b.data,revData(p)):[]}
function changed(p){return since(p).map(x=>`${x.l} ${x.a} → ${x.b}`)}
window.ap117Changed=changed;window.ap117Since=since;
function reqDiff(p,a){if(!a||!a.base)return[];const b=(p.rev117||[]).find(r=>r.no===a.base.no);return b?diff(b.data,a.data||revData(p)):[]}

// ---- 기록
function rec(p,t,x){const a=p.ap117=p.ap117||{};(a.log=a.log||[]).unshift(Object.assign({at:now(),who:me()||"이름 미설정",t,title:a.title||""},x||{}));a.log=a.log.slice(0,40)}
function msg(a,k,t){(a.msgs=a.msgs||[]).push({at:now(),who:me()||"이름 미설정",uid:myUid(),k,t:String(t||"")})}
function done(p){p.updatedAt=now();save();try{dlR64()}catch(e){}try{if(curTab==="home")renderHome();if(curTab==="projects")renderProjects();if(curTab==="ap117"&&window.ap117Render)ap117Render()}catch(e){}
 try{if(curTab==="detail"&&typeof renderDetail==="function")renderDetail()}catch(e){}if(document.getElementById("apw117"))ap117Open(p.id,true)}
const need=()=>{if(me())return true;alert("이름이 없습니다. 로그인하거나 오른쪽 위 설정에서 내 이름을 먼저 입력하세요.");return false};

// ---- 요청 작성 (오른쪽 창)
function draftBody(p,dl,b){let c={sell:0,rate:0};try{c=ds117Pl(p)}catch(e){}
 if(!b)return`${p.name} 계약 승인 요청드립니다.\n- 원청: ${p.client||"미입력"} · 계약금액 ${N(c.sell)}원 (VAT 별도)\n- 예상 이익률 ${c.sell?c.rate.toFixed(1)+"%":"—"} (기준 ${MIN()}%)\n- 특이사항: `;
 return`직전 승인(Rev.${b.no}, ${D(b.at)}) 이후 아래 내용이 바뀌어 승인 요청드립니다.\n${dl.map(x=>`- ${x.l}: ${x.a} → ${x.b}${x.d?` (${x.d})`:""}`).join("\n")||"- (바뀐 값 없음)"}\n- 사유: `}
window.ap117Req=function(pid){const p=proj(pid);if(!p||!need())return;const a=p.ap117||{};if(a.st==="요청"){ap117Open(pid);return}
 const b=lastAp(p),dl=since(p);let ck=[];try{ck=ds117Checks(p)}catch(e){}const miss=ck.filter(x=>!x[1]).map(x=>x[0]);
 const prevNo=a.st==="반려"?a:null;
 const def=prevNo?prevNo.title:!b?"계약 승인":"변경 승인 — "+(dl.slice(0,3).map(x=>x.l.replace(/^업체 · /,"")).join(", ")||"내용 변경");
 const ap=approvers();
 panel(`<div class="dw117-h"><div><b>승인 요청 작성</b><span>${esc(p.name)}</span></div><button class="btn-icon" onclick="ap117Close()">×</button></div>
 <div class="dw117-b apw-b">
 ${prevNo?`<div class="apw-rej"><b>반려 사유</b> · ${esc(prevNo.by||"")} ${D(prevNo.at)}<div>${esc(prevNo.note||"")}</div></div>`:""}
 <label class="apw-f"><span>제목</span><input id="apwT" class="ms-in" value="${esc(def)}" placeholder="예: 계약 승인 · 변경 계약 — 모듈 변경 · 설계변경"></label>
 <div class="apw-sec"><div class="apw-sh"><b>${b?`변경 내역 <em>직전 승인 Rev.${b.no} 대비 ${dl.length}건</em>`:"최초 승인 요청"}</b><span class="hint">자동 · 개요서 맨 앞에도 같은 표</span></div>
 ${b?(dl.length?`<table class="rv117-t"><thead><tr><th>항목</th><th>직전 승인</th><th>이번 요청</th><th class="r">증감</th></tr></thead><tbody>${dl.map(x=>`<tr><td>${esc(x.l)}</td><td class="o">${esc(x.a)}</td><td class="n">${esc(x.b)}</td><td class="r">${esc(x.d||"")}</td></tr>`).join("")}</tbody></table>`:`<div class="apt-em">바뀐 값 없음</div>`):`<div class="hint">이전 승인 기록이 없어 Deal Sheet 전체가 승인 대상</div>`}</div>
 <label class="apw-f"><span>요청 내용 <em>무엇이 왜 바뀌는지 결재자가 읽을 내용 · 개요서에 함께 출력</em></span><textarea id="apwB" class="ms-in" rows="8">${esc(draftBody(p,dl,b))}</textarea></label>
 <div class="apw-sec"><div class="apw-sh"><b>결재 라인</b></div><div class="apw-line"><div><span>기안</span><b>${esc(me())}</b></div><i>→</i><div><span>승인</span><b>${ap.length?ap.map(u=>esc(u.name)).join(", "):"승인 권한자 미지정"}</b></div></div></div>
 ${miss.length?`<div class="apw-warn">입력 체크 미완료 ${miss.length}건 — ${miss.map(esc).join(", ")} (요청은 가능)</div>`:""}
 </div>
 <div class="apw-ft"><button class="btn btn-secondary" onclick="ov117Open('${p.id}')">개요서 미리보기</button><span style="flex:1"></span><button class="btn btn-secondary" onclick="ap117Close()">취소</button><button class="btn" onclick="ap117Send('${p.id}')">승인 요청 올리기</button></div>`)};
window.ap117Send=function(pid){const p=proj(pid);if(!p||!need())return;const t=(document.getElementById("apwT")||{}).value||"",body=(document.getElementById("apwB")||{}).value||"";
 if(!t.trim()){alert("제목을 입력하세요");return}const b=lastAp(p),old=p.ap117;
 if(old&&old.id&&old.st&&old.st!=="요청"){(p.apH117=p.apH117||[]).unshift(JSON.parse(JSON.stringify(Object.assign({},old,{log:undefined}))));p.apH117=p.apH117.slice(0,200)}
 const a=p.ap117=Object.assign({log:(old&&old.log)||[]},{id:"ar"+uid(),title:t.trim(),body:body.trim(),st:"요청",reqBy:me(),reqUid:myUid(),reqAt:now(),by:"",at:"",note:"",base:b?{no:b.no,at:b.at}:null,data:revData(p),snap:snap(p),prev:old&&old.st==="반려"?old.id:"",msgs:[]});
 msg(a,"req",a.body);rec(p,old&&old.st==="반려"?"재요청":"승인 요청");done(p);ap117Open(pid);toast("승인 요청 — 대표·임원진 '승인' 탭에 표시됨")};

// ---- 결재 창 (보기 · 의견 · 승인/반려) — Deal Sheet 위 '승인' 칸, 승인 탭 어디서 열어도 같은 창
function panel(h){let d=document.getElementById("apw117");if(!d){d=document.createElement("div");d.id="apw117";d.className="dw117";document.body.appendChild(d)}
 d.innerHTML=`<aside class="dw117-p apw" role="dialog" aria-modal="true">${h}</aside>`}
window.ap117Close=()=>{const d=document.getElementById("apw117");if(d)d.remove()};
const KL={req:"승인 요청",msg:"",ok:"승인",no:"반려",cancel:"요청 취소"};
function bubble(m){if(m.k==="cancel")return`<div class="apw-ev">${esc(m.who)} · 요청 취소 · ${D(m.at)}</div>`;
 const mine=isMine(m),cls=m.k==="ok"?"ok":m.k==="no"?"no":m.k==="req"?"req":"";
 return`<div class="apw-m ${mine?"me":""}"><div class="apw-who">${esc(m.who)}${KL[m.k]?` <span class="ap117-b ${m.k==="ok"?"y":m.k==="no"?"n":"w"}">${KL[m.k]}</span>`:""}</div><div class="apw-bb ${cls}">${esc(m.t||(m.k==="ok"?"승인합니다.":""))||'<span class="hint">(내용 없음)</span>'}</div><div class="apw-at">${D(m.at)} ${kstIso(m.at).slice(11,16)}</div></div>`}
function lineHtml(a){const ap=approvers(),okm=(a.msgs||[]).filter(m=>m.k==="ok"||m.k==="no").slice(-1)[0];
 const rows=[["기안",a.reqBy,"요청",a.reqAt,(a.msgs||[]).find(m=>m.k==="req")]];
 rows.push(["승인",a.by||(ap.length?ap.map(u=>u.name).join(", "):"승인 권한자"),a.st==="승인"?"승인":a.st==="반려"?"반려":a.st==="요청"?"대기":a.st||"",a.at,okm]);
 return`<table class="apw-lt"><thead><tr><th>구분</th><th>결재자</th><th>상태</th><th>일시</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td><b>${esc(r[1]||"")}</b></td><td><span class="ap117-b ${r[2]==="승인"?"y":r[2]==="반려"?"n":r[2]==="대기"||r[2]==="요청"?"w":""}">${esc(r[2]||"—")}</span></td><td>${D(r[3])}</td></tr>`).join("")}</tbody></table>`}
window.ap117Open=function(pid,keep){const p=proj(pid);if(!p)return;const a=p.ap117||{},st=a.st||"",b=lastAp(p);
 const draft=keep&&document.getElementById("apwM")?document.getElementById("apwM").value:"";
 if(!a.id&&!st){ap117Req(pid);return}
 const dl=st==="요청"?reqDiff(p,a):since(p),hist=p.apH117||[],mine=a.reqUid?a.reqUid===myUid():a.reqBy===me();
 // 요청하는 쪽 = 요청자 본인 또는 실무자 화면 (대표·임원진 화면과 승인 권한자에게는 재요청 버튼 없음)
 const tm=window.mgrTeamNow&&mgrTeamNow(),reqSide=mine||(tm!=="exec"&&!canAp());
 const stB=st==="요청"?`<span class="ap117-b w">대기</span>`:st==="승인"?`<span class="ap117-b y">승인${a.rev?" Rev."+a.rev:""}</span>`:st==="반려"?`<span class="ap117-b n">반려</span>`:`<span class="ap117-b">취소됨</span>`;
 panel(`<div class="dw117-h"><div><span class="apw-k">${esc(p.name)}</span><b>${esc(a.title||"승인 요청")} ${stB}</b><span>요청 ${esc(a.reqBy||"")} · ${D(a.reqAt)}${a.base?` · 직전 승인 Rev.${a.base.no} 대비 변경 ${dl.length}건`:" · 최초 승인"}</span></div><button class="btn-icon" onclick="ap117Close()">×</button></div>
 <div class="dw117-b apw-b">
 ${lineHtml(a)}
 <div class="apw-tools"><button class="btn btn-secondary btn-sm" onclick="ov117Open('${p.id}')">개요서 보기·출력</button>${dl.length?`<details class="apw-dl"><summary>변경 내역 ${dl.length}건</summary><table class="rv117-t"><tbody>${dl.map(x=>`<tr><td>${esc(x.l)}</td><td class="o">${esc(x.a)}</td><td class="n">${esc(x.b)}</td><td class="r">${esc(x.d||"")}</td></tr>`).join("")}</tbody></table></details>`:""}
  <button class="btn btn-secondary btn-sm" onclick="openDetail('${p.id}','deal');ap117Close()">Deal Sheet</button></div>
 <div class="apw-sh" style="margin-top:14px"><b>의견</b><span class="hint">${(a.msgs||[]).length}건 · 요청 내용·의견·승인/반려 사유가 순서대로</span></div>
 <div class="apw-th" id="apwTh">${(a.msgs||[]).map(bubble).join("")||`<div class="apt-em">의견 없음</div>`}</div>
 ${st!=="요청"&&b&&since(p).length?`<div class="apw-warn">직전 승인(Rev.${b.no}) 이후 변경 ${since(p).length}건 — 변경 승인 요청 필요</div>`:""}
 ${hist.length?`<details class="apw-old"><summary>이전 요청 ${hist.length}건</summary>${hist.map(h=>`<div class="apw-oi"><div><span class="ap117-b ${h.st==="승인"?"y":h.st==="반려"?"n":""}">${esc(h.st||"취소")}</span> <b>${esc(h.title||"")}</b> <em>${D(h.reqAt)} · ${esc(h.reqBy||"")}</em></div>${(h.msgs||[]).map(bubble).join("")}</div>`).join("")}</details>`:""}
 </div>
 <div class="apw-ft col">${st==="요청"?`<textarea id="apwM" class="ms-in" rows="2" placeholder="${canAp()?"의견 · 반려 사유 · 승인 의견":"의견 (결재자에게 보충 설명)"}">${esc(draft)}</textarea>
  <div class="apw-bt"><button class="btn btn-secondary btn-sm" onclick="ap117Msg('${p.id}')">의견 남기기</button>${mine?`<button class="btn btn-secondary btn-sm" onclick="ap117Cancel('${p.id}')">요청 취소</button>`:""}<span style="flex:1"></span>
  ${canAp()?`<button class="btn btn-secondary btn-sm apw-no" onclick="ap117Do('${p.id}','반려')">반려</button><button class="btn btn-sm apw-ok" onclick="ap117Do('${p.id}','승인')">승인</button>`:`<span class="hint">승인·반려는 승인 권한자만${approvers().length?` (${approvers().map(u=>esc(u.name)).join(", ")})`:""}</span>`}</div>`
  :`<div class="apw-bt"><span class="hint">${st==="승인"?"승인 완료"+(reqSide?" · 바뀌면 새 승인 요청":""):st==="반려"?(reqSide?"반려됨 · 사유 확인 후 수정해서 다시 요청":"반려됨 · 요청자가 수정해서 다시 올림"):"요청 취소됨"}</span><span style="flex:1"></span>${reqSide?`<button class="btn btn-sm" onclick="ap117Req('${p.id}')">${st==="반려"?"수정해서 재요청":"새 승인 요청"}</button>`:""}</div>`}</div>`);
 const th=document.getElementById("apwTh");if(th)th.scrollTop=th.scrollHeight};
window.ap117Msg=function(pid){const p=proj(pid);if(!p||!p.ap117||!need())return;const v=(document.getElementById("apwM")||{}).value||"";if(!v.trim())return;msg(p.ap117,"msg",v.trim());document.getElementById("apwM").value="";done(p)};
window.ap117Do=function(pid,st){const p=proj(pid);if(!p||!p.ap117||p.ap117.st!=="요청"||!need())return;
 if(!canAp()){alert(`승인 권한이 없습니다 (${me()}).\n관리자 화면에서 승인 권한을 줍니다.`);return}
 const a=p.ap117,box=document.getElementById("apwM"),note=box?box.value.trim():"";
 if(st==="반려"&&!note){alert("아래 입력칸에 반려 사유를 적고 [반려]를 누르세요.");if(box)box.focus();return}
 if(!confirm(`${a.title}\n\n${st}${note?`\n의견: ${note}`:""}`))return;
 a.st=st;a.by=me();a.at=now();a.note=note;msg(a,st==="승인"?"ok":"no",note);if(st==="승인"){a.rev=revSave(p,a.title+(note?" · "+note:""),"승인")}rec(p,st,{note});done(p);toast(st==="승인"?`승인 — Rev.${a.rev} 저장`:"반려 — 사유가 요청자에게 보임")};
window.ap117Cancel=function(pid){const p=proj(pid);if(!p||!p.ap117||p.ap117.st!=="요청")return;if(!confirm(`'${p.ap117.title}' 승인 요청을 취소합니다. (기록은 남음)`))return;msg(p.ap117,"cancel","");rec(p,"요청 취소");p.ap117.st="취소";done(p)};

// ---- Deal Sheet 위 '승인' 칸 (12/11 건호: 오른쪽 작은 카드 대신 위 요약 줄에)
window.ap117Cell=function(p){const a=p.ap117||{},st=a.st||"",b=lastAp(p),dl=since(p),n=(a.msgs||[]).length;
 const v=st==="요청"?`<b class="w">요청 중</b>`:st==="반려"?`<b class="n">반려</b>`:b?(dl.length?`<b class="w">변경 ${dl.length}</b>`:`<b class="y">승인</b>`):`<b>미승인</b>`;
 return`<button class="ap117-cell" onclick="${a.id?`ap117Open('${p.id}')`:`ap117Req('${p.id}')`}" title="${esc(a.title||"승인 요청")}"><span>승인</span>${v}<em>${a.id?`의견 ${n}`:"요청하기"}</em></button>`};
window.ap117Card=()=>"";

// ---- 개요서
function docHtml(p){const c=ds117Pl(p),X=p.xl66||{},T=X.terms||{},O=X.ov||{},a=p.ap117||{},min=MIN();let ck=[];try{ck=ds117Checks(p)}catch(e){}
 const sl=c.sl.slice().sort((x,y)=>(Number(y.amount)||0)-(Number(x.amount)||0)),show=sl,more=[];
 const rin=rounds64(p.id,"수금"),rshow=rin;const paid=rin.filter(y=>y.status==="완료"||y.paidDate).reduce((t,y)=>t+(Number(y.amount)||0),0);
 const rk=p.risk63||[],open=rk.filter(r=>r.st!=="해소");let nm=null;try{nm=nextMs(p)}catch(e){}
 const ty=String(typeLabel(p.type)||"");const kind=p.sales117?p.sales117.kind:(p.source||"");
 const outT=T.out||sl.map(s=>{const t=termsTxt64(rounds64(p.id,"지급",s.id));return t?subName(s)+" "+t:""}).filter(Boolean).join(" / ");
 const no=`SE-EPC-${kstIso(a.reqAt||now()).slice(2,10).replace(/-/g,"")}-${String(p.id).slice(-4).toUpperCase()}`;
 const xlog=(X.log||[])[0];
 const base=lastAp(p),reqOpen=a.st==="요청",RV=n=>(p.rev117||[]).find(r=>r.no===n);let bs,cmp;
 if(reqOpen){bs=a.base?RV(a.base.no):null;cmp=a.data||revData(p)}else if(a.st==="승인"&&a.rev){bs=a.base?RV(a.base.no):null;cmp=(RV(a.rev)||{}).data||revData(p)}else{bs=base;cmp=revData(p)}
 const dl=bs?diff(bs.data,cmp):[];const K=new Set(dl.map(x=>x.k));const H=(k,c)=>{const on=K.has(k);return on||c?` class="${[c||"",on?"chg":""].join(" ").trim()}"`:""};
 const title=a.title&&(a.st==="요청"||a.st==="승인"||a.st==="반려")?a.title:"사업 개요서";
 const stamp=a.st==="승인"?`<div class="stp">승인<small>${D(a.at).slice(2)}</small></div>`:a.st==="반려"?`<div class="stp n">반려<small>${D(a.at).slice(2)}</small></div>`:"";
 const rate=c.sell?c.rate:0,ok=rate>=min;
 return`<!doctype html><html lang="ko" class="ov-doc"><head><meta charset="utf-8"><title>사업개요서_${esc(String(p.short||p.name).slice(0,20))}</title><style>
@page{size:A4 portrait;margin:11mm 12mm}
tr,.hd,.kv,.g2>div,.ck,.warn,.ft{break-inside:avoid;page-break-inside:avoid}h2{break-after:avoid;page-break-after:avoid}thead{display:table-header-group}
.blk{break-inside:avoid;page-break-inside:avoid}*{box-sizing:border-box}
body{margin:0;font-family:"Malgun Gothic","맑은 고딕",sans-serif;color:#111;font-size:8.6pt;line-height:1.38;background:#e9ecf1}
.pg{width:210mm;min-height:297mm;margin:12px auto;background:#fff;padding:11mm 12mm;box-shadow:0 4px 24px rgba(0,0,0,.15)}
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
.body{border:1px solid #c9ced6;padding:6px 9px;font-size:8.6pt;line-height:1.55;break-inside:avoid}.chg{background:#fff3c4!important;box-shadow:inset 3px 0 0 #e0a100}.cl td.o{color:#777;text-decoration:line-through}.cl td.n{font-weight:700}.first{padding:4px 8px;border:1px dashed #9aa4b2;color:#444;font-size:8.4pt;margin:2px 0}
.warn{margin-top:4px;padding:3px 6px;border:1px solid #f59e0b;background:#fffbeb;font-size:8pt}
.pg+.pg{break-before:page;page-break-before:always}
${window.st119Css||""}
/* 인쇄·PDF = 화면에 보이는 개요서 그대로 (2026-12-28): 배경색·막대·범례 색을 인쇄에도 내보내고, 위쪽 버튼 줄만 뺌.
   이 묶음은 맨 끝에 둠 — 앞에 두면 뒤의 .tb·.g2 규칙에 덮여 버튼 줄이 PDF에 찍히고 색이 빠짐 */
*{-webkit-print-color-adjust:exact;print-color-adjust:exact}
@media print{html,body{background:#fff!important}.tb{display:none!important}.pg{margin:0;box-shadow:none;width:auto;min-height:0;padding:0}}
</style></head><body><div class="tb"><button class="p" onclick="window.print()">인쇄 / PDF 저장</button><button onclick="window.close()">닫기</button></div><div class="pg">
<div class="hd"><div><h1>${esc(title)}</h1><div class="s">사업 개요서 · 사내 결재 첨부용 · 문서번호 ${no}${(()=>{const r=rev117Now(p);return r?` · Rev.${r.no}${r.chg?` 이후 변경 ${r.chg}건`:""}`:""})()}</div><div class="s">${esc(p.name)}</div></div>
<table class="ap"><tr><th>작성</th><th>검토</th><th>승인</th></tr><tr><td>${(()=>{const live=a.st==="요청"||a.st==="승인"||a.st==="반려";return`${esc(live&&a.reqBy?a.reqBy:(me()||O.sales||""))}<small>${live?D(a.reqAt):""}</small>`})()}</td><td></td><td>${stamp}${a.by?`<small>${esc(a.by)}</small>`:""}</td></tr></table></div>

${bs?`<h2>변경 내역 <span class="mut" style="font-weight:400">직전 승인 Rev.${bs.no} (${D(bs.at)}) 대비 · ${dl.length}건 · 본문의 노란 칸이 바뀐 곳</span></h2>
${dl.length?`<table class="t cl"><colgroup><col style="width:24%"><col style="width:30%"><col style="width:30%"><col style="width:16%"></colgroup><thead><tr><th>항목</th><th>직전 승인 (Rev.${bs.no})</th><th>${reqOpen?"이번 요청":"현재"}</th><th class="r">증감</th></tr></thead>${dl.map(x=>`<tr><td>${esc(x.l)}</td><td class="o">${esc(x.a)}</td><td class="n">${esc(x.b)}</td><td class="r">${esc(x.d||"")}</td></tr>`).join("")}</table>`:`<div class="mut">바뀐 항목 없음</div>`}`:(a.st==="요청"?`<div class="first">최초 승인 요청 — 이전 승인 없음</div>`:"")}
${a.body&&(a.st==="요청"||a.st==="승인"||a.st==="반려")?`<h2>요청 내용</h2><div class="body">${esc(a.body).replace(/\n/g,"<br>")}</div>`:""}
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
${c.est?["기자재","외주비"].filter(k=>Number((c.sim.cats||{})[k])>0).map(k=>`<tr><td>${k}</td><td class="mut">업체 계약 전</td><td class="mut">실행예산 시뮬레이션 (${esc(c.sim.name||"")}${c.sim.rev?" "+esc(c.sim.rev):""})</td><td class="r">${N(c.sim.cats[k])}</td><td class="r">${c.sell?(c.sim.cats[k]/c.sell*100).toFixed(1)+"%":""}</td><td>견적</td></tr>`).join(""):""}
<tr class="sum"><td colspan="3">매입 합계${c.est?' <span class="mut" style="font-weight:400">(실행예산 시뮬레이션 기준)</span>':""}</td><td${H("buy","r")}>${N(c.buy)}</td><td class="r">${c.sell?(c.buy/c.sell*100).toFixed(1)+"%":""}</td><td></td></tr>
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

${(a.msgs||[]).length?`<h2>결재 의견</h2><table class="t"><colgroup><col style="width:16%"><col style="width:10%"><col style="width:56%"><col style="width:18%"></colgroup><thead><tr><th>이름</th><th>구분</th><th>의견</th><th>일시</th></tr></thead>${a.msgs.filter(m=>m.k!=="req").map(m=>`<tr><td>${esc(m.who)}</td><td class="${m.k==="ok"?"ok":m.k==="no"?"ng":""}">${m.k==="ok"?"승인":m.k==="no"?"반려":m.k==="cancel"?"취소":"의견"}</td><td>${esc(m.t||"")}</td><td>${D(m.at)} ${kstIso(m.at).slice(11,16)}</td></tr>`).join("")||`<tr><td colspan="4" class="mut">의견 없음</td></tr>`}</table>`:""}
<div class="ft"><span>에스에너지 EPC사업부 관리시스템 · Deal Sheet 입력값에서 자동 생성 · 분량에 따라 여러 장 · ${ACCT()?"결재 기록 = 로그인 계정":"승인은 계정 도입 전 임시 기록"}</span><span>출력 ${D(now())} ${new Date().toTimeString().slice(0,5)}</span></div>
</div>${(()=>{try{return window.st119Page?st119Page(p,no):""}catch(e){console.error("[st119]",e);return""}})()}<script>(function(){return;function fit(){var pg=document.querySelector(".pg"),ft=document.querySelector(".ft");if(!pg||!ft)return;document.documentElement.style.setProperty("--z","1");pg.style.zoom=1;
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
 let d=document.getElementById("rv117");if(!d){d=document.createElement("div");d.id="rv117";d.className="dw117";document.body.appendChild(d)}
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
 const rej=projects.filter(p=>p.ap117&&p.ap117.st==="반려");
 return{req,rej,hist:hist.slice(0,20)}}
window.ap117Count=()=>apItems().req.length;
function apHtml(){const x=apItems(),ap=approvers(),ok=canAp();
 const pl=p=>{let c={sell:0,rate:0};try{c=ds117Pl(p)}catch(e){}return c};
 const card=p=>{const a=p.ap117,c=pl(p),min=MIN(),dl=reqDiff(p,a),ms=a.msgs||[],last=ms.filter(m=>m.k!=="cancel").slice(-1)[0];
  return`<div class="apt-c" onclick="ap117Open('${p.id}')"><div class="apt-m"><div class="apt-ti">${esc(a.title||"승인 요청")}</div><b>${esc(p.name)}</b><span>${esc(p.client||"")} · 매출 ${E(c.sell)} · 이익률 <em class="${c.sell&&c.rate<min?"ng":""}">${c.sell?c.rate.toFixed(1)+"%":"—"}</em> · 요청 ${esc(a.reqBy||"")} ${D(a.reqAt)}</span>
  <i>${a.base?`직전 승인 Rev.${a.base.no} 대비 변경 ${dl.length}건${dl.length?" — "+dl.slice(0,3).map(z=>esc(z.l)).join(", "):""}`:"최초 승인"}</i>
  ${last?`<div class="apt-q"><b>${esc(last.who)}</b> ${esc(String(last.t||"").replace(/\s+/g," ").slice(0,90))}</div>`:""}</div>
  <div class="apt-b" onclick="event.stopPropagation()"><span class="apt-mc">의견 ${ms.length}</span><button class="btn btn-secondary btn-sm" onclick="ov117Open('${p.id}')">개요서</button><button class="btn btn-sm" onclick="ap117Open('${p.id}')">${ok?"결재하기":"열기"}</button></div></div>`};
 const sec=(t,n,h,body)=>`<section class="apt-s"><div class="apt-h"><b>${t}</b><span class="apt-n ${n?"on":""}">${n}</span><span class="hint">${h}</span></div>${body}</section>`;
 return`<div class="apt"><div class="apt-top"><div></div>
 <div class="apt-me ${ok?"":"no"}"><span>${ACCT()?"로그인 계정":"지금 이름"}</span><b>${esc(me()||"미설정")}</b><em>${ok?"승인 권한 있음":"승인 권한 없음"}</em></div></div>
 ${sec("승인 요청",x.req.length,"계약 승인·변경 계약·설계변경 등 요청 제목별",x.req.length?x.req.map(card).join(""):`<div class="apt-em">대기 중인 요청 없음</div>`)}
 ${x.rej.length?sec("반려 · 재요청 대기",x.rej.length,"요청자가 수정해서 다시 올릴 항목",`<div class="apt-l">${x.rej.map(p=>`<button onclick="ap117Open('${p.id}')"><b>${esc(p.ap117.title||"")}</b><span>${esc(p.name)} · ${esc(p.ap117.by||"")} ${D(p.ap117.at)}</span><span class="apt-rj">${esc(String(p.ap117.note||"").slice(0,60))}</span></button>`).join("")}</div>`):""}
 ${histHtml(sec)}</div>`}
// ---- 결재 이력 (12/11 건호): 현장마다 최신 요청만 보이던 것 → 지난 요청까지 모든 결재를 한 표로 · 누르면 그 건의 의견·결재 내용
const AH={st:"all",q:"",mine:false};
function allReqs(){const L=[];projects.forEach(p=>{const a=p.ap117;if(a&&a.id)L.push({p,r:a,i:-1});(p.apH117||[]).forEach((r,i)=>L.push({p,r,i}))});
 return L.sort((x,y)=>String(y.r.reqAt||"").localeCompare(String(x.r.reqAt||"")))}
const stOf=r=>r.st==="요청"?"진행 중":r.st||"취소";
const stCls=s=>s==="승인"?"y":s==="반려"?"n":s==="진행 중"?"w":"";
function histHtml(sec){const all=allReqs(),q=AH.q.trim().toLowerCase(),uidMe=myUid();
 const mineOf=r=>r.reqUid?r.reqUid===uidMe:r.reqBy===me();
 const L=all.filter(({p,r})=>(AH.st==="all"||stOf(r)===AH.st)&&(!AH.mine||mineOf(r))&&(!q||(p.name+" "+(r.title||"")+" "+(r.reqBy||"")+" "+(r.by||"")+" "+(r.note||"")).toLowerCase().includes(q)));
 const n=s=>all.filter(x=>s==="all"||stOf(x.r)===s).length;
 const seg=`<span class="view-seg">${[["all","전체"],["진행 중","진행 중"],["승인","승인"],["반려","반려"],["취소","취소"]].map(([k,t])=>`<button class="${AH.st===k?"active":""}" onclick="ap117H('st','${k}')">${t} <span class="tl-c">${n(k)}</span></button>`).join("")}</span>`;
 const tools=`<div class="apt-f">${seg}<input id="ahQ" value="${esc(AH.q)}" placeholder="현장·제목·사람·사유 검색" onchange="ap117H('q',this.value)">${ACCT()?`<label class="apt-ck"><input type="checkbox" ${AH.mine?"checked":""} onchange="ap117H('mine',this.checked)"> 내 요청만</label>`:""}</div>`;
 const row=({p,r,i})=>{const s=stOf(r),ms=r.msgs||[],dec=ms.filter(m=>m.k==="ok"||m.k==="no").slice(-1)[0];
  return`<tr onclick="ap117View('${p.id}',${i})"><td>${D(r.reqAt)}</td><td><span class="ap117-b ${stCls(s)}">${esc(s)}${s==="승인"&&r.rev?" Rev."+r.rev:""}</span></td><td><b>${esc(r.title||"승인 요청")}</b></td><td>${esc(p.name)}</td><td>${esc(r.reqBy||"")}</td><td>${r.by&&s!=="진행 중"?esc(r.by)+" · "+D(r.at):""}</td><td class="n">${ms.length}</td><td class="mut">${esc(String((dec&&dec.t)||r.note||"").replace(/\s+/g," ").slice(0,60))}</td></tr>`};
 return sec("결재 이력",all.length,"지난 요청까지 전부 · 누르면 그 건의 요청 내용·의견·결재",tools+(L.length?`<div class="apt-tw"><table class="apt-t ah"><thead><tr><th>요청일</th><th>결과</th><th>제목</th><th>현장</th><th>요청</th><th>결재</th><th>의견</th><th>결재 의견 · 반려 사유</th></tr></thead><tbody>${L.map(row).join("")}</tbody></table></div>`:`<div class="apt-em">해당 기록 없음</div>`))}
window.ap117H=function(k,v){AH[k]=v;apRender();if(k==="q")setTimeout(()=>{const e=document.getElementById("ahQ");if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}},0)};
// 지난 요청 한 건 보기 (읽기 전용) · 지금 요청이면 결재 창
window.ap117View=function(pid,i){const p=proj(pid);if(!p)return;if(i<0){ap117Open(pid);return}const r=(p.apH117||[])[i];if(!r)return;const s=stOf(r);
 panel(`<div class="dw117-h"><div><span class="apw-k">${esc(p.name)} · 지난 결재</span><b>${esc(r.title||"승인 요청")} <span class="ap117-b ${stCls(s)}">${esc(s)}${s==="승인"&&r.rev?" Rev."+r.rev:""}</span></b><span>요청 ${esc(r.reqBy||"")} · ${D(r.reqAt)}${r.base?` · 직전 승인 Rev.${r.base.no} 기준`:" · 최초 승인"}</span></div><button class="btn-icon" onclick="ap117Close()">×</button></div>
 <div class="dw117-b apw-b">${lineHtml(r)}
 <div class="apw-sh" style="margin-top:14px"><b>의견</b><span class="hint">${(r.msgs||[]).length}건 · 요청 내용·의견·승인/반려 사유가 순서대로</span></div>
 <div class="apw-th">${(r.msgs||[]).map(bubble).join("")||`<div class="apt-em">의견 없음</div>`}</div></div>
 <div class="apw-ft col"><div class="apw-bt"><span class="hint">지난 결재 기록 (수정 불가)</span><span style="flex:1"></span><button class="btn btn-secondary btn-sm" onclick="ap117Open('${p.id}')">이 현장 지금 결재 창</button></div></div>`)};
function apRender(){const e=document.getElementById("tab-ap117");if(e&&e.style.display!=="none")e.innerHTML=apHtml();const b=document.getElementById("nbAp117");if(b){const tm=window.mgrTeamNow&&mgrTeamNow(),n=tm==="exec"||!tm?window.ap117Count():0;b.textContent=n||"";b.style.display=n?"":"none"}}
window.ap117Render=apRender;
try{const m=document.querySelector("main.main")||document.querySelector(".main");if(m&&!document.getElementById("tab-ap117")){const d=document.createElement("div");d.id="tab-ap117";d.style.display="none";const te=document.getElementById("tab-erp");if(te)te.after(d);else m.appendChild(d)}
 TAB_TITLE.ap117=["승인","결재가 필요한 항목 · 개요서 확인 후 승인·반려"];
 const _st=switchTab;switchTab=function(n){const e=document.getElementById("tab-ap117");if(e)e.style.display="none";const r=_st.apply(this,arguments);if(n==="ap117"&&e){e.style.display="block";apRender();const tm=window.mgrTeamNow&&mgrTeamNow();if(tm&&tm!=="exec"){try{$("pageTitle").textContent="결재 이력";$("pageSub").textContent="올라간 승인 요청과 지난 결재 · 요청 내용·의견·반려 사유"}catch(x){}}}return r};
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
.dw117{position:fixed;inset:0;z-index:100000;background:rgba(10,15,25,.35);display:flex;justify-content:flex-end}
.dw117-p{width:min(560px,100%);height:100%;background:var(--bg-elev);border-left:1px solid var(--border);box-shadow:-12px 0 40px rgba(0,0,0,.25);display:flex;flex-direction:column;animation:dw117 .18s ease-out}@keyframes dw117{from{transform:translateX(30px);opacity:.4}}
.dw117-h{display:flex;justify-content:space-between;align-items:flex-start;padding:18px 20px 12px;border-bottom:1px solid var(--border)}.dw117-h b{display:block;font-size:17px;font-weight:800}.dw117-h span{font-size:12.5px;color:var(--text-dim)}
.dw117-b{flex:1;overflow:auto;padding:14px 20px 24px}
.rv117-act{display:flex;align-items:center;gap:10px;margin-bottom:14px}.rv117-cmp{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center}.rv117-cmp select{width:100%}
.rv117-sum{margin:12px 0 6px;font-size:13px;color:var(--text-dim)}.rv117-sum b{color:var(--warning,#d97706)}
.rv117-t{width:100%;border-collapse:collapse;font-size:12.5px}.rv117-t th{text-align:left;color:var(--text-dim);font-size:11.5px;padding:6px;border-bottom:1px solid var(--border)}.rv117-t td{padding:7px 6px;border-bottom:1px solid color-mix(in srgb,var(--border) 60%,transparent);vertical-align:top;word-break:break-all}.rv117-t td.o{color:var(--text-dim);text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--text-dim) 50%,transparent)}.rv117-t td.n{font-weight:700}
.rv117-ls{margin-top:18px;display:grid;gap:6px}.rv117-ls>b{font-size:13.5px}.rv117-i{display:flex;gap:10px;padding:9px 10px;border:1px solid var(--border);border-radius:9px}.rv117-i .no{font-weight:800;color:var(--accent,#2563eb);font-size:13px;min-width:46px}.rv117-i b{font-size:13px}.rv117-i em{display:block;font-style:normal;font-size:12px;color:var(--text-dim)}
.ap117-cell{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:1px;padding:0 4px}.ap117-cell span{font-size:11px;color:var(--text-dim)}.ap117-cell b{font-size:15px;font-weight:800}.ap117-cell b.w{color:var(--warning,#d97706)}.ap117-cell b.n{color:var(--danger,#dc2626)}.ap117-cell b.y{color:var(--success,#16a34a)}.ap117-cell em{font-style:normal;font-size:11.5px;color:var(--accent,#2563eb);font-weight:700}.ap117-cell:hover em{text-decoration:underline}.ds117-meta .ap117-cell{display:flex;flex-direction:column;gap:2px}.ds117-meta>div.ap{background:color-mix(in srgb,var(--warning,#d97706) 6%,transparent)}
.apw{width:min(620px,100%)}.apw .dw117-h b{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.apw-k{display:block;font-size:12px;color:var(--text-dim);margin-bottom:2px}
.apw-b{display:flex;flex-direction:column;gap:12px}.apw-b>*{flex-shrink:0}.apw-f{display:grid;gap:6px}.apw-f>span{font-size:13px;font-weight:700}.apw-f em{font-style:normal;font-weight:400;color:var(--text-dim);font-size:12px;margin-left:6px}.apw-f input,.apw-f textarea{width:100%;font-size:14px}.apw-f textarea{line-height:1.6;resize:vertical}
.apw-sec{border:1px solid var(--border);border-radius:10px;padding:10px 12px}.apw-sh{display:flex;align-items:baseline;gap:8px;margin-bottom:8px}.apw-sh b{font-size:13.5px}.apw-sh em{font-style:normal;color:var(--warning,#d97706);font-weight:700;margin-left:4px}
.apw-line{display:flex;align-items:center;gap:12px}.apw-line div{display:grid;border:1px solid var(--border);border-radius:8px;padding:6px 12px;min-width:120px}.apw-line span{font-size:11px;color:var(--text-dim)}.apw-line i{color:var(--text-dim);font-style:normal}
.apw-warn{font-size:12.5px;color:var(--warning,#d97706);font-weight:700;padding:8px 10px;border-radius:8px;background:color-mix(in srgb,var(--warning,#d97706) 9%,transparent)}
.apw-rej{border-left:3px solid var(--danger,#dc2626);padding:8px 12px;border-radius:6px;background:color-mix(in srgb,var(--danger,#dc2626) 7%,transparent);font-size:12.5px}.apw-rej div{margin-top:4px;font-size:13.5px;white-space:pre-wrap}
.apw-ft{display:flex;gap:8px;align-items:center;padding:12px 20px;border-top:1px solid var(--border);background:var(--bg-elev)}.apw-ft.col{flex-direction:column;align-items:stretch}.apw-ft textarea{width:100%;resize:vertical;font-size:13.5px}.apw-bt{display:flex;gap:6px;align-items:center}
.apw .apw-ok{background:var(--success,#16a34a);border-color:var(--success,#16a34a)}.apw .apw-no{color:var(--danger,#dc2626)}
.apw-lt{width:100%;border-collapse:collapse;font-size:13px}.apw-lt th{text-align:left;font-size:11.5px;color:var(--text-dim);padding:6px 8px;border-bottom:1px solid var(--border);background:var(--bg-elev2)}.apw-lt td{padding:8px;border-bottom:1px solid color-mix(in srgb,var(--border) 60%,transparent)}
.apw-tools{display:flex;gap:6px;flex-wrap:wrap;align-items:flex-start}.apw-dl{flex:1 1 100%;order:3}.apw-dl summary{cursor:pointer;font-size:12.5px;font-weight:700;color:var(--warning,#d97706);padding:4px 0}
.apw-th{display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:12px;background:color-mix(in srgb,var(--bg-elev2) 70%,transparent);min-height:120px}
.apw-m{max-width:82%;align-self:flex-start;display:flex;flex-direction:column;gap:3px}.apw-m.me{align-self:flex-end;align-items:flex-end}
.apw-who{font-size:12px;font-weight:700;color:var(--text-dim);display:flex;gap:6px;align-items:center}
.apw-bb{padding:9px 13px;border-radius:4px 14px 14px 14px;background:var(--bg-elev);border:1px solid var(--border);font-size:13.5px;line-height:1.55;white-space:pre-wrap;word-break:break-word}.apw-m.me .apw-bb{border-radius:14px 4px 14px 14px;background:color-mix(in srgb,var(--accent,#2563eb) 14%,var(--bg-elev));border-color:color-mix(in srgb,var(--accent,#2563eb) 30%,transparent)}
.apw-bb.ok{border-color:color-mix(in srgb,var(--success,#16a34a) 45%,transparent);background:color-mix(in srgb,var(--success,#16a34a) 10%,var(--bg-elev))}.apw-bb.no{border-color:color-mix(in srgb,var(--danger,#dc2626) 45%,transparent);background:color-mix(in srgb,var(--danger,#dc2626) 9%,var(--bg-elev))}
.apw-at{font-size:11px;color:var(--text-dim)}.apw-ev{align-self:center;font-size:11.5px;color:var(--text-dim);padding:2px 10px;border-radius:99px;background:var(--bg-elev)}
.apt-f{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.apt-f input#ahQ{width:220px}.apt-ck{display:inline-flex;gap:6px;align-items:center;font-size:13px;color:var(--text-dim)}.apt-tw{overflow:auto}.apt-t.ah th{text-align:left;font-size:12px;font-weight:700;color:var(--text-dim);padding:8px 10px;border-bottom:1px solid var(--border);white-space:nowrap}.apt-t.ah td{white-space:nowrap}.apt-t.ah td.n{text-align:center}.apt-t.ah td.mut{white-space:normal;min-width:200px}
.apw-old summary{cursor:pointer;font-size:13px;font-weight:700;padding:4px 0}.apw-oi{border:1px solid var(--border);border-radius:10px;padding:10px;margin-top:8px;display:flex;flex-direction:column;gap:8px}.apw-oi em{font-style:normal;font-size:12px;color:var(--text-dim)}
.apt-c{cursor:pointer}.apt-c:hover{background:var(--bg-elev2)}.apt-q{font-size:12.5px;padding:5px 9px;border-radius:8px;background:var(--bg-elev2);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.apt-q b{margin-right:4px}.apt-mc{font-size:12px;color:var(--text-dim);align-self:center;margin-right:4px}.apt-rj{color:var(--danger,#dc2626)!important}.apt-t tr{cursor:pointer}.apt-t tr:hover td{background:var(--bg-elev2)}
.ap117 .ap117-ok{background:var(--success,#16a34a);border-color:var(--success,#16a34a)}`;document.head.appendChild(st);
})();
