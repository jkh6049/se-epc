// ===================== Deal Sheet (2026-12-11) =====================
// 전무 샘플(se-epc-v4) 방식: 왼쪽 섹션 목록에서 하나를 골라 그 섹션만 입력 · 오른쪽에 손익 요약·입력 체크가 늘 보임
// 틀 = 전무 엑셀 '프로젝트 사업구조 요약' 6항목 (1 개요 · 2 계약 구도 · 3 수익 구조 · 4 기자재 · 5 특별조건·리스크 · 6 인수인계)
// 12/11 건호 결정: 엑셀이 기본 틀이지만 화면에서도 입력 · 마지막 입력 우선 (엑셀을 다시 올리면 바뀌는 칸을 미리보기로 보여주고 반영)
//  바뀐 내용은 서버 변경 이력에 칸 단위로 자동 기록 · [엑셀 받기]는 지금 화면 값으로 같은 양식을 만듦
(function(){
"use strict";
const SEC=[["ov","1","프로젝트 개요"],["ct","2","계약 구도"],["pl","3","수익 구조·조건"],["eq","4","주요 기자재"],["rk","5","특별조건·리스크"],["ho","6","인수인계 자료"]];
const CUR={};// 현장별 지금 보는 섹션 (이 화면에서만)
const RX=p=>p.xl66||{};
const WX=p=>{if(!p.xl66)p.xl66={};const x=p.xl66;x.ov=x.ov||{};x.terms=x.terms||{};return x};
const E=v=>{v=Number(v)||0;const a=Math.abs(v);return a>=1e8?(v/1e8).toFixed(2)+"억":a>=1e4?Math.round(v/1e4).toLocaleString("ko-KR")+"만":v.toLocaleString("ko-KR")};
const filled=v=>v!=null&&String(v).trim()!=="";
const isoD=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v||""));

// ---- 1. 개요 칸 (k = 현장 값 · ov.* = 엑셀 개요 칸)
const OV=[
 ["name","프로젝트명","text",1,1],["type","사업 유형","type",1],["capacity","설치용량","num",1,0,"kWp"],
 ["address","사업지(주소)","text",1,1],
 ["client","원청 (매출 계약)","text",1],["owner63","발주처(사업주)","text",0,0,"","원청과 같으면 비움"],
 ["ov.start","착공 예정일","date"],["deadline","준공 예정일","date",1],["codDate","계통연계(수전) 목표일","date"],["contractDate","원청 계약 체결일","date",1],
 ["struct63","사업구도 한 줄 요약","ta",1,1,"","예: 반도코리아와 단독 EPC 도급 · 구조물·전기 하도급 · 모듈·인버터 당사 구매"],
 ["ov.sales","영업 담당 (작성자)","text"],["ov.wdate","작성일","date"],["ov.hoBy","사업관리팀 인수 담당","pm"],["ov.hoDate","인수인계일","date"],
 ["ov.fund","사업자금조달 방법","text",0,0,"","예: PF · 자기자본 · 리스"]];
// ---- 운영 정보 (12/11: 현장 [편집] 창을 없애며 옮겨 온 칸 · 완성도 계산 제외)
const OV2=[["biz","구분","biz"],["gov120","정부지원과제","gov"],["vendor","파트너사","text",0,0,"","파트너 수행일 때"],["motherRate","마더 목표 마진","num",0,0,"%"],
 ["installType","설치방식","text",0,0,"","대지 / 지붕 / 수상"],["clientContact","발주처 담당 / 연락처","text"],["tags","태그","text",0,0,"","쉼표 구분 · 공공/민간은 구분에서"]];
const gv=(p,k)=>k==="gov120"?(window.gov120Is&&gov120Is(p)?"y":""):k==="ov.hoBy"?((RX(p).ov||{}).hoBy||p.owner||""):k==="biz"?(typeof bizOf==="function"?bizOf(p).k:""):k.startsWith("ov.")?(RX(p).ov||{})[k.slice(3)]:p[k];

// 12/24 건호: 발주처(사업주)는 '원청과 같으면 비움' 칸이라 비어 있어도 채운 것으로 셈 (완성도·빠진 항목에서 제외)
// 12/24 건호: 계통연계 목표일·사업자금조달은 '해당 없음'을 고를 수 있음 (날짜 칸은 p.codNA119 표시로 따로 둠 — 날짜를 쓰는 다른 화면에 글자가 섞이지 않게)
const NA119={codDate:1,"ov.fund":1},naOn=(p,k)=>k==="codDate"?!!p.codNA119:String(gv(p,k)||"").trim()==="해당 없음";
const ovOk=(p,f)=>f[0]==="owner63"||(NA119[f[0]]&&naOn(p,f[0]))||filled(gv(p,f[0]));
// ---- 섹션별 입력 개수
function cnt(p,s){const sl=subsOf(p.id),X=RX(p);
 if(s==="ov"){const n=OV.filter(f=>ovOk(p,f)).length;return[n,OV.length]}
 if(s==="ct"){const a=[Number(p.amount)>0,filled(p.contractDate),sl.length>0,sl.length>0&&sl.every(x=>Number(x.amount)>0)];return[a.filter(Boolean).length,a.length]}
 if(s==="pl"){const T=X.terms||{},a=[Number(p.amount)>0,filled(T.in)||rounds64(p.id,"수금").length>0,filled(T.out)||sl.some(x=>rounds64(p.id,"지급",x.id).length),filled(T.burden)];return[a.filter(Boolean).length,a.length]}
 if(s==="eq"){const l=eqOf(p);return[l.filter(x=>filled(x.maker)||filled(x.model)||filled(x.sup)).length,l.length]}
 if(s==="rk"){const l=p.risk63||[];return[l.filter(r=>r.st==="해소").length,l.length]}
 if(s==="ho"){const l=hoOf(p);return[l.filter(x=>/^(확인|해당 없음)/.test(x.ok||"")).length,l.length]}/* 12/16: '해당 없음'도 끝난 것으로 셈 (없는 자료 때문에 인수인계가 끝나지 않던 것) */
 return[0,1]}
// 12/24 건호: 왼쪽 메뉴의 3/4 만으로는 어디가 빠졌는지 알 수 없음 → 구역별 빠진 항목 이름 [이름, 이동할 칸]
function missOf(p,s){const sl=subsOf(p.id),X=RX(p),T=X.terms||{},F=k=>'[data-f63="ds:'+k+'"]';
 if(s==="ov")return OV.filter(f=>!ovOk(p,f)).map(f=>[f[1],F(f[0])]);
 if(s==="ct"){return[[!(Number(p.amount)>0),"원청 계약금액",'[data-f63="p:amount"]'],[!filled(p.contractDate),"원청 계약일",'[data-f63="p:cdate"]'],[!sl.length,"협력업체 1곳 이상","#ql64f"],[!sl.length,"업체 계약금액",""]].filter(x=>x[0]).map(x=>[x[1],x[2]]).concat(sl.filter(x=>!(Number(x.amount)>0)).map(x=>[(subName(x)||"업체")+" 계약금액",'[data-f63="s:'+x.id+':amount"]']))}
 if(s==="pl")return[[!(Number(p.amount)>0),"원청 계약금액 (2 계약 구도)",""],[!(filled(T.in)||rounds64(p.id,"수금").length>0),"수금 조건",F("tm.in")],[!(filled(T.out)||sl.some(x=>rounds64(p.id,"지급",x.id).length)),"지급 조건",F("tm.out")],[!filled(T.burden),"자금 부담",F("tm.burden")]].filter(x=>x[0]).map(x=>[x[1],x[2]]);
 if(s==="eq")return eqOf(p).map((x,i)=>[x,i]).filter(([x])=>!(filled(x.maker)||filled(x.model)||filled(x.sup))).map(([x,i])=>[x.item||"품목 "+(i+1),F("eq:"+i+":maker")]);
 if(s==="rk")return(p.risk63||[]).filter(r=>r.st!=="해소").map(r=>[r.item||"항목",""]);
 if(s==="ho")return hoOf(p).map((x,i)=>[x,i]).filter(([x])=>!/^(확인|해당 없음)/.test(x.ok||"")).map(([x,i])=>[x.doc||"자료 "+(i+1),F("ho:"+i+":ok")]);
 return[]}
// 빠진 칸을 붉게 (12/24 건호) — 지금 열린 구역에서 missOf 가 가리키는 입력 칸
function markMiss(p,c){try{missOf(p,CUR[p.id]||"ov").forEach(m=>{if(!m[1])return;const el=c.querySelector(m[1]);if(el)el.classList.add("ds117-miss")})}catch(e){console.error("[ds117 miss]",e)}}
window.ds117Miss=function(pid,i){const p=proj(pid);if(!p)return;const m=missOf(p,CUR[pid]||"ov")[i];if(!m)return;const c=$("dContent");let el=null;try{el=m[1]?c.querySelector(m[1]):null}catch(e){}
 const box=el?(el.closest(".ds117-f,.dl64-ch,.ql64,tr")||el):null;if(!box)return;box.scrollIntoView({behavior:"smooth",block:"center"});box.classList.remove("ds117-flash");void box.offsetWidth;box.classList.add("ds117-flash");if(el.focus)try{el.focus({preventScroll:true})}catch(e){}};
function eqOf(p){const X=RX(p);if(X.eq&&X.eq.length)return X.eq;
 const r=(nm,rows)=>rows&&rows.length?rows.map(x=>({item:nm,maker:x.maker||"",model:x.model||"",spec:"",sup:"",own:"",note:""})):[{item:nm,maker:"",model:"",spec:"",sup:"",own:"",note:""}];
 return[...r("모듈",p.modules),...r("인버터",p.inverters),...["구조물","수배전반 (TR 포함)","기타"].map(n=>({item:n,maker:"",model:"",spec:"",sup:"",own:"",note:""}))]}
const HO_DEF=["프로젝트 사업구조 요약 (본 시트)","원청 계약서","전기공사 계약서","토목 계약서","기자재 계약서 (모듈·인버터·구조물·수배전반)","용역 계약서 (인허가 등)","기타 계약서"];
function hoOf(p){const X=RX(p);return X.ho&&X.ho.length?X.ho:HO_DEF.map(d=>({doc:d,loc:"",ok:"",note:""}))}

// ---- 손익
// 12/16: 실행예산 시뮬레이션이 연결돼 있고(p.bs118 · bsim.js) 업체 계약 금액이 아직 하나도 없으면 매입 = 시뮬레이션의 기자재 + 외주비 (est) · 업체 금액을 넣으면 그 합계가 우선
function pl(p){const sl=subsOf(p.id),sell=Number(p.amount)||0,buyC=sl.reduce((a,s)=>a+(Number(s.amount)||0),0),dc=Number(p.dcAmt63)||0,S=p.bs118&&p.bs118.sim?p.bs118:null,est=!!(S&&!buyC&&Number(S.buy)>0),buy=est?Number(S.buy):buyC,pf=sell-buy-dc;return{sell,buy,dc,pf,rate:sell?pf/sell*100:0,sl,sim:S,est,buyC}}
// ---- 입력 체크 (막는 기능 아님 · 개요서의 '검증' 근거)
function checks(p){const c=pl(p),X=RX(p),T=X.terms||{},rk=p.risk63||[];
 const nr=rounds64(p.id,"수금").length,open=rk.filter(r=>r.st!=="해소");
 return[["원청 계약금액",c.sell>0,c.sell?E(c.sell):"계약 구도",["ct","[data-f63=\"p:amount\"]"]],["원청 계약 체결일",filled(p.contractDate),p.contractDate||"개요",["ov","ds:contractDate"]],["준공 예정일",filled(p.deadline),p.deadline||"개요",["ov","ds:deadline"]],
  ["사업지 주소",filled(p.address),"개요",["ov","ds:address"]],["사업구도 한 줄",filled(p.struct63),"개요",["ov","ds:struct63"]],
  ["수금 조건 (회차 또는 조건 글)",filled(T.in)||nr>0,nr?nr+"회차":"수익 구조",["pl","ds:tm.in"]],
  ["매입 계약 1건 이상",c.sl.some(s=>Number(s.amount)>0),c.sl.length+"곳",["ct","#ql64f"]],
  ["지급 조건 (회차 또는 조건 글)",filled(T.out)||c.sl.some(s=>rounds64(p.id,"지급",s.id).length),"수익 구조",["pl","ds:tm.out"]],
  ["특별조건·리스크 검토",rk.length>0,rk.length?rk.length+"항목":"항목 추가",["rk",""]],
  ["미해소 리스크 없음",rk.length>0&&!open.length,open.length?"미해소 "+open.length+"건":"",["rk",""]]]}
// 체크 → 그 섹션으로 가서 칸에 커서 + 깜빡임
window.ds117Go=function(pid,i){const ck=checks(proj(pid))[i];if(!ck)return;const[sec,sel]=ck[3];CUR[pid]=sec;renderDetail();
 setTimeout(()=>{const c=$("dContent");let el=null;if(sel)el=/^ds:/.test(sel)?c.querySelector('[data-f63="'+sel+'"]'):c.querySelector(sel);
  const box=el?(el.closest(".ds117-f,.dl64-ch,.ql64,tr")||el):c.querySelector(".ds117-sh");if(box){box.scrollIntoView({behavior:"smooth",block:"center"});box.classList.remove("ds117-flash");void box.offsetWidth;box.classList.add("ds117-flash")}
  if(el&&el.focus)try{el.focus({preventScroll:true})}catch(e){}},60)};
function pct(p){let n=0,t=0;SEC.forEach(([s])=>{if(s==="rk")return;const[a,b]=cnt(p,s);n+=a;t+=b});return t?Math.round(n/t*100):0}

// ---- 저장
window.ds117=function(pid,k,v){const p=proj(pid);if(!p)return;if(typeof v==="string")v=v.trim();
 if(k==="amount"||k==="dcAmt63"){dlP64(pid,k,v);return}
 if(k==="biz"){const was=typeof isPartner==="function"&&isPartner(p);if(typeof setBiz70==="function")setBiz70(p,v);const now=v==="ptn";if(was!==now&&typeof setPartnerMode==="function")setPartnerMode(p,now,false);touch64(pid);dlR64();try{renderAll();renderDetail()}catch(e){}return}
 if(k==="gov120"){if(window.gov120Set)gov120Set(p,v==="y");touch64(pid);dlR64();try{renderAll()}catch(e){}return}
 if(k==="ov.hoBy")p.owner=v;// 12/28: 사업관리 담당과 같은 값 (한 곳에서만 입력)
 if(k==="motherRate")v=v===""?"":Number(v);
 if(k.startsWith("ov."))WX(p).ov[k.slice(3)]=v;else if(k.startsWith("tm."))WX(p).terms[k.slice(3)]=v;else p[k]=v;
 if(k==="contractDate"&&v&&!p.cst64)p.cst64="계약완료";
 touch64(pid);dlR64();if(["name","client","deadline","contractDate","type","capacity","ov.hoBy"].includes(k))try{renderAll()}catch(e){}};
window.ds119Na=function(pid,k){const p=proj(pid);if(!p||!NA119[k])return;const on=naOn(p,k);
 if(k==="codDate"){if(on)delete p.codNA119;else{p.codNA119=1;p.codDate=""}}else WX(p).ov[k.slice(3)]=on?"":"해당 없음";
 touch64(pid);dlR64();if(k==="codDate")try{renderAll()}catch(e){}};
window.ds117Sec=function(pid,s){CUR[pid]=s;renderDetail();const c=$("dContent");if(c)c.scrollTop=0};
function syncEq(p,eq){const m=eqRows66({eq},/^모듈/),i=eqRows66({eq},/^인버터/);p.modules=m;p.inverters=i;p.moduleMaker=m.map(r=>r.maker).filter(Boolean).join(", ");p.inverterMaker=i.map(r=>r.maker).filter(Boolean).join(", ")}
window.ds117Eq=function(pid,i,k,v){const p=proj(pid);if(!p)return;const X=WX(p);if(!X.eq||!X.eq.length)X.eq=eqOf(p).map(x=>Object.assign({},x));
 if(k==="add")X.eq.push({item:"",maker:"",model:"",spec:"",sup:"",own:"",note:""});else if(k==="del")X.eq.splice(i,1);else X.eq[i][k]=String(v||"").trim();
 syncEq(p,X.eq);touch64(pid);dlR64()};
window.ds117Ho=function(pid,i,k,v){const p=proj(pid);if(!p)return;const X=WX(p);if(!X.ho||!X.ho.length)X.ho=hoOf(p).map(x=>Object.assign({},x));
 if(k==="add")X.ho.push({doc:"",loc:"",ok:"",note:""});else if(k==="del")X.ho.splice(i,1);else X.ho[i][k]=String(v||"").trim();touch64(pid);dlR64()};
window.ds117Terms=function(pid,dir){const p=proj(pid);if(!p)return;const sl=subsOf(p.id);
 const t=dir==="in"?termsTxt64(rounds64(p.id,"수금")):sl.map(s=>{const x=termsTxt64(rounds64(p.id,"지급",s.id));return x?subName(s)+" "+x:""}).filter(Boolean).join(" / ");
 if(!t){toast("회차가 없어 채울 내용이 없음");return}WX(p).terms[dir]=t;touch64(pid);dlR64()};

// ---- 칸
function fld(p,[k,l,t,req,wide,u,ph]){const v=gv(p,k),id=`ds:${k}`,on=`onchange="ds117('${p.id}','${k}',this.value)"`,na=NA119[k]&&naOn(p,k),lab=`<label>${l}${req?'<i class="ds117-q">*</i>':""}${u?` <span class="hint">${u}</span>`:""}${NA119[k]?` <button type="button" class="btn btn-secondary btn-sm ds119-na${na?" on":""}" title="${na?"눌러서 다시 입력":"이 현장에 해당하지 않으면 누름 · 입력한 것으로 셈"}" onclick="ds119Na('${p.id}','${k}')">${na?"해당 없음 해제":"해당 없음"}</button>`:""}</label>`;
 let inp;
 if(na)inp=`<input class="ms-in" data-f63="${id}" value="해당 없음" disabled>`;
 else if(t==="ta")inp=`<textarea class="ms-in ta64" rows="2" data-f63="${id}" placeholder="${esc(ph||"")}" ${on}>${esc(v||"")}</textarea>`;
 else if(t==="type")inp=`<select class="ms-in" data-f63="${id}" ${on}>${L("types").map(x=>`<option value="${x.code}" ${x.code===v?"selected":""}>${esc(x.label)}</option>`).join("")}</select>`;
 else if(t==="biz")inp=`<select class="ms-in" data-f63="${id}" ${on}>${(typeof BIZ70!=="undefined"?BIZ70:[]).map(([c,l])=>`<option value="${c}" ${c===v?"selected":""}>${esc(l)}</option>`).join("")}</select>`;
 else if(t==="gov")inp=`<select class="ms-in" data-f63="${id}" ${on}><option value="">해당 없음</option><option value="y" ${v==="y"?"selected":""}>정부지원과제</option></select>`;
 else if(t==="pm"&&window.pm120&&pm120().length){const P=pm120();inp=`<select class="ms-in" data-f63="${id}" ${on}><option value="">미정</option>${P.concat(v&&!P.includes(v)?[v]:[]).map(n=>`<option value="${esc(n)}" ${n===v?"selected":""}>${esc(n)}</option>`).join("")}</select>`}
 else if(t==="date"&&(!filled(v)||isoD(v)))inp=`<input type="date" class="ms-in" data-f63="${id}" value="${esc(v||"")}" ${on}>`;
 else inp=`<input class="ms-in${t==="num"?" num":""}" data-f63="${id}" value="${esc(v??"")}" placeholder="${esc(ph||"")}" ${on}>`;
 return`<div class="ds117-f${wide?" w":""}${req&&!filled(v)?" need":""}">${lab}${inp}</div>`}

// ---- 섹션 본문
function body(p,s){const c=pl(p),X=RX(p),T=X.terms||{};
 if(s==="ov"){const ptn=typeof isPartner==="function"&&isPartner(p);return`<div class="ds117-g">${OV.map(f=>fld(p,f)).join("")}</div>
  <div class="ds117-sub" style="margin-top:18px">운영 정보 <span class="hint" style="font-weight:400">완성도 계산 제외</span></div><div class="ds117-g">${OV2.filter(f=>ptn||(f[0]!=="vendor"&&f[0]!=="motherRate")).map(f=>fld(p,f)).join("")}</div>`}
 if(s==="ct"){const tmp=document.createElement("div");tmp.innerHTML=dealTab64(p);const ct=tmp.querySelector(".dl64-sec");const ph=phase64(p);
  let sd="";try{sd=window.st119Screen?st119Screen(p):""}catch(e){console.error("[st119]",e)}
  return`${ph?`<div class="ds117-sub">사업지원 진행</div>${ph}`:""}${sd}${ct?ct.outerHTML:""}`}
 if(s==="pl"){const S=c.sim,tg=k=>S&&filled(S[k])&&String(T[k==="tin"?"in":k==="tout"?"out":"burden"]||"").trim()===String(S[k]).trim();const row=(n,l,v,x,cls)=>`<div class="ds117-pr ${cls||""}"><span class="n">${n}</span><span class="l">${l}</span><b>${v}</b><span class="x">${x||""}</span></div>`;
  const ta=(k,l,ph,btn)=>`<div class="ds117-f w"><label>${l}${(sk=>S&&filled(S[sk])?(tg(sk)?' <span class="ds118-tg">시뮬레이션 자동 입력</span>':filled(T[k])?` <button class="btn btn-secondary btn-sm" title="${esc(S[sk])}" onclick="ds118Use('${p.id}','${k}')">시뮬레이션 값으로</button>`:""):"")(k==="in"?"tin":k==="out"?"tout":"burden")}${btn?` <button class="btn btn-secondary btn-sm" onclick="ds117Terms('${p.id}','${btn}')">회차 내용으로 채우기</button>`:""}</label><textarea class="ms-in ta64" rows="2" data-f63="ds:tm.${k}" placeholder="${esc(ph)}" onchange="ds117('${p.id}','tm.${k}',this.value)">${esc(T[k]||"")}</textarea></div>`;
  const rin=termsTxt64(rounds64(p.id,"수금"));
  return`${simCard(p,c)}<div class="ds117-prs">${row("1","원청 계약금액 (매출)",n64(c.sell),"계약 구도에서 입력")}${row("2","매입 합계 (협력업체·기자재·용역)"+(c.est?' <span class="ds118-tg">시뮬레이션</span>':""),n64(c.buy),(c.sell?(c.buy/c.sell*100).toFixed(1)+"%":"")+(c.est?" · 업체 계약 금액을 넣으면 그 합계로 바뀜":S&&Number(S.buy)?" · 시뮬레이션 "+E(S.buy):""))}
   <div class="ds117-pr"><span class="n">3</span><span class="l">기타 직접비 <span class="hint">보험·금융비용·예비비 등</span>${S&&Number(S.dc)&&Number(S.dc)===c.dc?' <span class="ds118-tg">시뮬레이션 자동 입력</span>':S&&Number(S.dc)?` <span class="hint">시뮬레이션 ${E(S.dc)}</span>`:""}</span><b><input class="ms-in num" data-f63="ds:dcAmt63" value="${n64(c.dc)}" onchange="ds117('${p.id}','dcAmt63',this.value)"></b><span class="x"><input class="ms-in" data-f63="ds:dcNote63" value="${esc(p.dcNote63||"")}" placeholder="내역" onchange="ds117('${p.id}','dcNote63',this.value)"></span></div>
   ${row("4","예상 이익 (1 − 2 − 3)",n64(c.pf),c.sell?c.rate.toFixed(1)+"%":"","tot "+(c.pf<0?"neg":""))}</div>
   <div class="ds117-g" style="margin-top:16px">${ta("in","수금 조건 (착수·기성·준공 비율과 시기)",rin||"예: 착수 30% · 기성 60% · 준공 10%","in")}${ta("out","지급 조건 (업체별 시기, 선급금 여부)","예: 전기 하도급 기성 80% · 준공 20%","out")}${ta("burden","수금·지급 시기 차이로 인한 자금 부담","예: 모듈 대금 선지급 → 2개월 자금 부담 약 3억")}</div>
   ${rin&&T.in&&rin!==T.in?`<div class="hint" style="margin-top:6px">회차 기준 수금 조건: ${esc(rin)}</div>`:""}
   ${flow64(p)}`}
 if(s==="eq"){const l=eqOf(p),C=[["item","품목",140],["maker","제조사",0],["model","모델",0],["spec","수량 / 규격",0],["sup","공급 업체",0],["own","자사제품",80],["note","비고",0]];
  return`<div class="hint" style="margin-bottom:8px">모듈·인버터 줄은 현장 개요의 기자재와 같이 바뀜</div><div class="ds117-tw"><table class="ds117-t"><thead><tr>${C.map(c=>`<th${c[2]?` style="width:${c[2]}px"`:""}>${c[1]}</th>`).join("")}<th style="width:34px"></th></tr></thead><tbody>
   ${l.map((r,i)=>`<tr>${C.map(([k])=>`<td><input class="ms-in" data-f63="ds:eq:${i}:${k}" value="${esc(r[k]||"")}" onchange="ds117Eq('${p.id}',${i},'${k}',this.value)"></td>`).join("")}<td><button class="btn-icon ms63-x" title="줄 삭제" onclick="ds117Eq('${p.id}',${i},'del')">×</button></td></tr>`).join("")}</tbody></table></div>
   <button class="btn btn-secondary btn-sm" style="margin-top:8px" onclick="ds117Eq('${p.id}',0,'add')">+ 품목 추가</button>`}
 if(s==="rk")return riskHtml64(p)+`<div class="ds117-g" style="margin-top:16px">${fld(p,["note","특이사항 (현장 메모)","ta",0,1,"","기타 참고 사항"])}</div>`;
 if(s==="ho"){const l=hoOf(p),OK=["","확인","미확인","해당 없음"];
  return`<div class="hint" style="margin-bottom:8px">사업관리팀으로 넘기는 자료 묶음 · 인수 확인이 모두 '확인'(없는 자료는 '해당 없음')이면 인수인계 완료</div><div class="ds117-tw"><table class="ds117-t"><thead><tr><th>자료</th><th>파일명 / 보관 위치</th><th style="width:120px">인수 확인</th><th>비고</th><th style="width:34px"></th></tr></thead><tbody>
   ${l.map((r,i)=>`<tr><td><input class="ms-in" data-f63="ds:ho:${i}:doc" value="${esc(r.doc||"")}" onchange="ds117Ho('${p.id}',${i},'doc',this.value)"></td><td><input class="ms-in" data-f63="ds:ho:${i}:loc" value="${esc(r.loc||"")}" placeholder="파일명 또는 위치" onchange="ds117Ho('${p.id}',${i},'loc',this.value)"></td>
    <td><select class="ms-in ds117-ok ${/^확인/.test(r.ok||"")?"y":/미확인/.test(r.ok||"")?"n":""}" data-f63="ds:ho:${i}:ok" onchange="ds117Ho('${p.id}',${i},'ok',this.value)">${(OK.includes(r.ok||"")?OK:OK.concat([r.ok])).map(o=>`<option ${o===(r.ok||"")?"selected":""} value="${esc(o)}">${o||"—"}</option>`).join("")}</select></td>
    <td><input class="ms-in" data-f63="ds:ho:${i}:note" value="${esc(r.note||"")}" onchange="ds117Ho('${p.id}',${i},'note',this.value)"></td><td><button class="btn-icon ms63-x" title="줄 삭제" onclick="ds117Ho('${p.id}',${i},'del')">×</button></td></tr>`).join("")}</tbody></table></div>
   <button class="btn btn-secondary btn-sm" style="margin-top:8px" onclick="ds117Ho('${p.id}',0,'add')">+ 자료 추가</button>`}
 return""}

// ---- 수익 구조 위: 연결된 실행예산 시뮬레이션 요약 (12/16)
const SCC={기자재:"#2f6fed",외주비:"#7c3aed",영업비:"#d97706",경비:"#0f8a7e",이윤:"#16a34a"};
function simCard(p,c){const S=c.sim;if(!S){let h0="";try{h0=window.bs116Hold?bs116Hold(p):""}catch(e){}return`<div class="ds118 no"><span>${h0?"실행예산 시뮬레이션 자동 반영 대상이 아닙니다 — "+esc(h0):"실행예산 시뮬레이션을 불러오면 원가·이윤·수금/지급 조건이 여기에 자동으로 들어옵니다. 없으면 새로 만들지 묻습니다."}</span><button class="btn btn-sm" onclick="ds118Load('${p.id}')">${h0?"시뮬레이터 열기":"실행예산 불러오기"}</button></div>`}
 const amt=Number(S.amount)||0,seg=["기자재","외주비","영업비","경비"].map(k=>[k,Number((S.cats||{})[k])||0]).concat([["이윤",Math.max(0,Number(S.pr)||0)]]),tot=Math.max(amt,Number(S.dir)||0)||1;
 let h="";try{h=window.bs116Hold?bs116Hold(p):""}catch(e){}
 return`<div class="ds118"><div class="ds118-h"><div><b>실행예산 시뮬레이션 반영</b><span>${esc(S.name||"")}${S.rev?" · "+esc(S.rev):""} · ${esc(kstIso(S.at).slice(5,16).replace("T"," "))}${S.by?" · "+esc(S.by):""}</span></div>
  <span class="ds118-b"><button class="btn btn-secondary btn-sm" onclick="bs116Open('${esc(S.sim)}')">시뮬레이터에서 열기</button><button class="btn btn-secondary btn-sm" title="지금 들어와 있는 값은 그대로 두고 자동 반영만 끊음" onclick="bs116Unlink('${p.id}');renderDetail()">반영 끊기</button></span></div>
  <div class="ds118-bar">${seg.filter(x=>x[1]>0).map(([k,v])=>`<i style="width:${v/tot*100}%;background:${SCC[k]}" title="${k} ${n64(v)}원"></i>`).join("")}</div>
  <div class="ds118-lg">${seg.map(([k,v])=>`<span><i style="background:${SCC[k]}"></i>${k} <b>${E(k==="이윤"?Number(S.pr)||0:v)}</b>${amt?" · "+((k==="이윤"?Number(S.pr)||0:v)/amt*100).toFixed(1)+"%":""}</span>`).join("")}</div>
  <div class="hint">${h?`<b style="color:var(--warning,#d97706)">자동 반영 멈춤 — ${esc(h)}</b> · 아래 값은 멈추기 전 마지막 반영`:"시뮬레이터에서 고치면 자동으로 바뀜 · 여기서 직접 고친 칸은 그 값 유지"}${amt&&amt!==c.sell?` · <b style="color:var(--warning,#d97706)">시뮬레이션 계약금액 ${E(amt)} ≠ 지금 ${E(c.sell)}</b>`:""}</div></div>`}
// 12/16 건호: Deal Sheet 안에서 바로 불러오기 — 이 현장(사이트)에 연결된 안이 있으면 그 안을 열어 반영을 켜고, 없으면 물어본 뒤 시뮬레이터로 넘어가 새 안을 만듦
window.ds118Load=function(pid){const p=proj(pid);if(!p||typeof bs116Of!=="function")return;const l=bs116Of(pid);let h="";try{h=bs116Hold(p)}catch(e){}
 if(l.length){bs116Open(l[0].id);try{if(!l[0].ds&&!h){bs116Ds(true);toast("'"+l[0].name+"' 안을 Deal Sheet에 반영 — 시뮬레이터에서 고치면 자동으로 바뀜")}}catch(e){}return}
 if(h){bs116Open();try{toast("자동 반영 대상 아님 ("+h+") — 검토만 하려면 [현장 실행예산에서 불러오기]")}catch(e){}return}
 if(!confirm("'"+(p.name||"")+"'의 실행예산이 없습니다. 등록하시겠습니까?\n\n실행예산 시뮬레이터로 넘어가 새 안을 만듭니다. 거기서 넣은 금액이 Deal Sheet 수익 구조(매입·기타 직접비·수금/지급 조건)에 자동으로 들어옵니다."))return;
 bs116NewFor(pid)};
// 오른쪽 맨 위: 어느 구역에서든 보이는 실행예산 시뮬레이션 상태
function simSide(p){const S=p.bs118&&p.bs118.sim?p.bs118:null;let h="";try{h=window.bs116Hold?bs116Hold(p):""}catch(e){}
 return`<div class="ds117-card ds118-sd ${S?"on":""}"><div class="ds117-ch"><b>실행예산 시뮬레이션</b>${S?`<span class="ds118-tg">${h?"반영 멈춤":"반영 중"}</span>`:""}</div>
  ${S?`<div class="ds117-xl"><b>${esc(S.name||"")}</b>${S.rev?" · "+esc(S.rev):""}<br>이윤 ${Number(S.rate).toFixed(1)}% · 직접비 ${E(S.dir)}${h?"<br>"+esc(h):""}</div><div class="ds117-xb"><button class="btn btn-sm" onclick="bs116Open('${esc(S.sim)}')">시뮬레이터에서 열기</button><button class="btn btn-secondary btn-sm" onclick="ds117Sec('${p.id}','pl')">수익 구조 보기</button></div>`
  :`<div class="ds117-xl">${h?"자동 반영 대상 아님 — "+esc(h):"연결된 안 없음 · 불러오면 수익 구조가 자동으로 채워짐"}</div><div class="ds117-xb"><button class="btn btn-sm" onclick="ds118Load('${p.id}')">${h?"시뮬레이터 열기":"실행예산 불러오기"}</button></div>`}</div>`}
window.ds118Use=function(pid,k){const p=proj(pid);if(!p||!p.bs118)return;const v=p.bs118[k==="in"?"tin":k==="out"?"tout":"burden"];if(!filled(v))return;WX(p).terms[k]=v;touch64(pid);dlR64()};
// ---- 오른쪽: 손익 요약 · 입력 체크 · 엑셀
function side(p){const c=pl(p),ck=checks(p),ok=ck.filter(x=>x[1]).length,X=RX(p),on=xlOn66(p);
 const g=Math.max(0,Math.min(100,c.rate*5));
 return`${simSide(p)}<div class="ds117-card"><div class="ds117-ch"><b>손익 요약</b><span class="hint">원 · VAT 별도</span></div>
  <div class="ds117-pl"><span>원청 매출</span><b>${n64(c.sell)}</b></div><div class="ds117-pl"><span>매입 합계${c.est?" (시뮬레이션)":""}</span><b>${n64(c.buy)}</b></div><div class="ds117-pl"><span>기타 직접비</span><b>${n64(c.dc)}</b></div>
  <div class="ds117-pl tot"><span>예상 이익</span><b class="${c.pf<0?"neg":""}">${n64(c.pf)}</b></div>
  <div class="ds117-gauge ${c.pf<0?"neg":""}"><i style="width:${g}%"></i></div><div class="ds117-pl"><span>이익률</span><b class="${c.pf<0?"neg":""}">${c.sell?c.rate.toFixed(2)+"%":"—"}</b></div></div>
 <div class="ds117-card"><div class="ds117-ch"><b>입력 체크</b><span class="ds117-n">${ok}/${ck.length}</span></div>
  ${ck.map(([t,y,d],i)=>`<div class="ds117-ck ${y?"y":""}" role="button" tabindex="0" title="눌러서 입력 위치로 이동" onclick="ds117Go('${p.id}',${i})"><i>${y?"✓":""}</i><span>${t}${window.gt119&&gt119.on()&&gt119.req(t)?"<u>필수</u>":""}${d?`<em>${esc(d)}</em>`:""}</span></div>`).join("")}${window.gt119Side?gt119Side(p):""}
  <div class="hint" style="margin-top:8px">항목을 누르면 입력 위치로 이동 · 막는 기능 아님 · 개요서에 검증 근거로 표시</div></div>
 
 <div class="ds117-card"><div class="ds117-ch"><b>엑셀</b><span class="hint">사업구조 요약 양식</span></div>
  <div class="ds117-xl">${on?`최근 업로드 <b>${dt66(X.at)}</b><br>${esc(X.who||"")} · ${esc(X.file||"")}`:"엑셀 원본 없음 · 화면 입력"}</div>
  <div class="ds117-xb"><button class="btn btn-secondary btn-sm" onclick="xlDown66('${p.id}')">엑셀 받기</button><button class="btn btn-sm" onclick="xlOpen66('${p.id}')">${on?"새 버전 올리기":"엑셀로 올리기"}</button>${on&&(X.log||[]).length?`<button class="btn btn-secondary btn-sm" onclick="xlLog66('${p.id}')">기록 ${X.log.length}</button>`:""}</div>
  <div class="hint" style="margin-top:8px">화면에서 고쳐도 됨 · 마지막 입력 우선 · 엑셀을 올리면 바뀌는 칸을 먼저 보여줌 · 바뀐 내용은 변경 이력에 남음</div></div>`}

function html(p){const s=CUR[p.id]||"ov",m=SEC.find(x=>x[0]===s)||SEC[0],pc=pct(p),[n,t]=cnt(p,m[0]);
 return`<div class="ds117"><div class="ds117-hd"><div><div class="ds117-k">DEAL SHEET</div><b>사업구조 요약</b></div>
  <div class="ds117-meta"><div><span>원청</span><b title="${esc(p.client||"")}">${esc(p.client||"미입력")}</b></div><div><span>계약금액</span><b>${E(Number(p.amount)||0)}</b></div><div><span>완성도</span><b>${pc}%</b></div><div><span>입력 체크</span><b>${checks(p).filter(x=>x[1]).length}/${checks(p).length}</b></div>${window.rev117Badge?rev117Badge(p):""}${window.ap117Cell?`<div class="ap">${ap117Cell(p)}</div>`:""}</div></div>
 <div class="ds117-grid"><nav class="ds117-nav">${SEC.map(([k,no,l])=>{const[a,b]=cnt(p,k),ms=missOf(p,k);return`<button title="${ms.length?esc((k==="rk"?"미해소: ":"빠진 항목: ")+ms.map(x=>x[0]).join(" · ")):"빠진 항목 없음"}" class="${k===s?"on":""}" onclick="ds117Sec('${p.id}','${k}')"><i>${no}</i><span>${l}${ms.length?`<small>${esc(ms[0][0])}${ms.length>1?" 외 "+(ms.length-1):""}</small>`:""}</span><em class="${ms.length?"ms":b?"ok":""}">${k==="rk"?(b?`${a}/${b} 해소`:"—"):`${a}/${b}`}</em></button>`}).join("")}
  <div class="ds117-pc"><div class="ds117-bar"><i style="width:${pc}%"></i></div><span>완성도 ${pc}% · 자동 저장</span></div></nav>
 <section class="ds117-sh"><div class="ds117-sh-h"><div><span class="ds117-k">SECTION ${m[1]} / 6</span><h3>${m[2]}</h3></div>${m[0]==="rk"?"":`<span class="hint">${n}/${t} 입력</span>`}</div>
  ${m[0]==="rk"?"":`<div class="ds117-bar sm"><i style="width:${t?Math.round(n/t*100):0}%"></i></div>`}${(()=>{const ms=missOf(p,m[0]);return ms.length?`<div class="ds117-ms"><b>${m[0]==="rk"?"미해소":"빠진 항목"} ${ms.length}</b>${ms.map((x,i)=>x[1]?`<button onclick="ds117Miss('${p.id}',${i})" title="눌러서 그 칸으로">${esc(x[0])}</button>`:`<span>${esc(x[0])}</span>`).join("")}</div>`:""})()}<div class="ds117-sb">${body(p,m[0])}</div>
  <div class="ds117-nx">${SEC.findIndex(x=>x[0]===s)>0?`<button class="btn btn-secondary btn-sm" onclick="ds117Sec('${p.id}','${SEC[SEC.findIndex(x=>x[0]===s)-1][0]}')">← 이전 섹션</button>`:"<span></span>"}${SEC.findIndex(x=>x[0]===s)<SEC.length-1?`<button class="btn btn-sm" onclick="ds117Sec('${p.id}','${SEC[SEC.findIndex(x=>x[0]===s)+1][0]}')">다음 섹션 →</button>`:""}</div></section>
 <aside class="ds117-side">${side(p)}</aside></div></div>`}
window.ds117Html=html;window.ds117Checks=checks;window.ds117Pl=pl;window.ds117Pct=pct;

// ---- 현장 상세 'deal' 탭 = Deal Sheet (탭 이름도 Deal Sheet)
const _r=renderDetail;renderDetail=function(){const r=_r.apply(this,arguments);try{const p=proj(detailId),c=$("dContent");if(p&&c&&detailTab==="deal"){c.innerHTML=html(p);c.querySelectorAll(".ta64").forEach(ta64);markMiss(p,c)}if(p&&c&&detailTab==="overview")tidy(p,c)}catch(e){console.error("[deal117]",e)}return r};

// 12/15: 개요 위 이익률 = 실행예산이 있으면 계약 − 실행예산 (01 칸·대표 홈 계획 마진과 같은 값) · 없으면 Deal Sheet 매입 합계가 다 채워졌을 때만
function mg117(p,c0){let B=0;try{B=typeof budgetTotal==="function"?budgetTotal(p):0}catch(e){}const C=Number(p.amount)||0;
 if(B&&C){const r=(C-B)/C*100;return`<div class="ov117-i" title="계약 − 실행예산 · 01 칸·대표 홈 계획 마진과 같은 값"><span>계획 마진</span><b class="${r<0?"neg":""}">${r.toFixed(1)}%</b></div>`}
 if(c0.est&&c0.sell)return`<div class="ov117-i" title="실행예산 시뮬레이션 기준 (매입 = 기자재 + 외주비) · 업체 계약 금액을 넣으면 그 합계로 바뀜"><span>예상 이익률 (시뮬레이션)</span><b class="${c0.pf<0?"neg":""}">${c0.rate.toFixed(1)}%</b></div>`;
 const full=c0.sl.length&&c0.sl.every(x=>Number(x.amount)>0);
 return`<div class="ov117-i" title="${full?"Deal Sheet 원청 − 매입 − 기타 직접비":"실행예산 없음 · Deal Sheet 매입 금액이 다 입력되면 표시"}"><span>예상 이익률</span><b class="${full&&c0.pf<0?"neg":""}">${full&&c0.sell?c0.rate.toFixed(1)+"%":"—"}</b></div>`}
// ---- 개요 탭 정리 (12/11): 한눈 요약 줄 → KPI → 현황 한 줄 → 경고(2건 + 접기) → Task(3건 + 접기) → 상세 정보
const OPEN={};
function tidy(p,c){const kids=[...c.children],find=fn=>kids.find(fn),txt=x=>(x.textContent||"").trim();
 const hlp=find(x=>x.id==="hlp71"),bar=find(x=>x.classList.contains("xl66-bar")),tg=find(x=>x.classList.contains("tgrp")),kpi=find(x=>x.classList.contains("rp-kpi")),
  warn=find(x=>x.classList.contains("panel")&&x.querySelector(".wi")),line=find(x=>x.classList.contains("panel")&&/^보고용 현황 한 줄/.test(txt(x)));
 const c0=pl(p),ck=checks(p),okN=ck.filter(x=>x[1]).length,pc=pct(p);
 const fmtD=d=>d?String(d).slice(2).replace(/-/g,"."):"—";
 const sum=document.createElement("div");sum.className="ov117";
 sum.innerHTML=`<div class="ov117-i"><span>원청</span><b>${esc(p.client||"—")}</b></div><div class="ov117-i"><span>계약금액</span><b>${c0.sell?E(c0.sell):"—"}</b></div>
  <div class="ov117-i"><span>계약 → 준공</span><b>${fmtD(p.contractDate)} → ${fmtD(p.deadline)}</b></div><div class="ov117-i"><span>단계</span><b>${esc(stageName(p.stage)||"—")}</b></div>
  ${mg117(p,c0)}<div class="ov117-i"><span>사업관리 담당</span><b>${esc(p.owner||"—")}</b></div>
  <button class="ov117-ds" onclick="openDetail('${p.id}','deal')" title="Deal Sheet 열기"><span>Deal Sheet</span><b>${pc}%</b><em>입력 체크 ${okN}/${ck.length}</em><div class="ds117-bar"><i style="width:${pc}%"></i></div></button>`;
 const fold=(box,items,n,key,label)=>{if(!box||items.length<=n)return;const more=items.slice(n),open=!!OPEN[key];more.forEach(x=>x.style.display=open?"":"none");
  const b=document.createElement("button");b.className="ov117-more";b.textContent=open?"접기":`${label} ${more.length}건 더 보기`;
  b.onclick=()=>{OPEN[key]=!OPEN[key];more.forEach(x=>x.style.display=OPEN[key]?"":"none");b.textContent=OPEN[key]?"접기":`${label} ${more.length}건 더 보기`};box.appendChild(b)};
 if(warn){const wi=[...warn.querySelectorAll(":scope>.wi")];wi.forEach((w,i)=>{if(i>0)[...w.children].slice(1).forEach(x=>x.classList.add("ov117-det"))});fold(warn,wi,2,p.id+":w","경고")}
 if(tg){fold(tg,[...tg.querySelectorAll("tbody>tr")],3,p.id+":t","Task")}
 const order=[hlp,sum,bar,kpi,line,warn,tg].filter(Boolean),rest=kids.filter(x=>!order.includes(x));
 c.innerHTML="";order.concat(rest).forEach(x=>c.appendChild(x));
 if(bar)bar.classList.add("ov117-bar")}
function tabName(){const b=document.querySelector('#dTabs .subtab[data-d="deal"]');if(b&&b.textContent!=="Deal Sheet")b.textContent="Deal Sheet"}
const _od=openDetail;openDetail=function(){const r=_od.apply(this,arguments);try{tabName()}catch(e){}return r};
try{if(typeof HELP71!=="undefined")HELP71.overview="현장 한눈 요약 · 위쪽 줄에서 Deal Sheet 완성도를 누르면 바로 입력 · 경고·Task는 몇 건만 보이고 [더 보기]로 펼침 · 엑셀(사업구조 요약)이 기본 틀이지만 화면에서 고쳐도 됨";if(typeof HELP71!=="undefined")HELP71.deal="섹션을 하나씩 골라 입력 · 오른쪽은 손익 요약과 입력 체크 · 엑셀(사업구조 요약)과 같은 틀 — 화면에서 고쳐도 되고 엑셀을 다시 올리면 바뀌는 칸을 먼저 보여줌 (마지막 입력 우선)"}catch(e){}

// ---- 스타일
const st=document.createElement("style");st.id="deal117-css";st.textContent=`
.ds117{--dsA:var(--accent,#2563eb)}
.ds117-hd{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:2px 0 14px}
.ds117-hd b{font-size:20px;font-weight:800;letter-spacing:-.03em}
.ds117-k{font-size:11px;font-weight:700;letter-spacing:.12em;color:var(--dsA)}
.ds117-meta{display:flex;align-items:stretch;border:1px solid var(--border);border-radius:10px;background:var(--bg-elev);overflow:hidden}
.ds117-meta>div{display:flex;flex-direction:column;justify-content:center;gap:2px;padding:7px 16px;min-width:84px;border-left:1px solid var(--border)}.ds117-meta>div:first-child{border-left:0}
.ds117-meta span{font-size:11px;font-weight:600;color:var(--text-dim);line-height:1.2}.ds117-meta b{font-size:15px;font-weight:800;line-height:1.25;color:var(--text);font-variant-numeric:tabular-nums;max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ds117-meta button{all:unset;cursor:pointer}.ds117-meta>div.rv{background:color-mix(in srgb,var(--accent,#2563eb) 7%,transparent)}.ds117-meta>div.rv b{color:var(--accent,#2563eb)}.ds117-meta>div.rv.chg b{color:var(--warning,#d97706)}
.ds117-grid{display:grid;grid-template-columns:210px minmax(0,1fr) 300px;gap:14px;align-items:start}
.ds117-nav{position:sticky;top:8px;display:flex;flex-direction:column;gap:4px;padding:8px;border-radius:12px;border:1px solid var(--border);background:var(--bg-elev)}
.ds117-nav button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;padding:10px;border-radius:9px;color:var(--text-dim);transition:background .12s}
.ds117-nav button:hover{background:var(--bg-elev2)}
.ds117-nav button.on{background:color-mix(in srgb,var(--dsA) 10%,transparent);color:var(--text)}
.ds117-nav i{flex:0 0 24px;width:24px;height:24px;border-radius:7px;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:800;background:var(--bg-elev2);color:var(--text-dim)}
.ds117-nav button.on i{background:var(--dsA);color:#fff}
.ds117-nav span{flex:1;font-size:13.5px;font-weight:700}.ds117-nav em{font-style:normal;font-size:11.5px;color:var(--text-faint,var(--text-dim));font-variant-numeric:tabular-nums}
.ds117-nav span small{display:block;font-size:11px;font-weight:600;color:var(--warning,#d97706);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:118px;margin-top:1px}.ds117-nav span{min-width:0}
.ds117-nav em.ms{color:var(--warning,#d97706);font-weight:700}.ds117-nav em.ok{color:var(--success,#16a34a);font-weight:700}
.ds117-ms{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 12px;padding:8px 10px;border-radius:9px;background:color-mix(in srgb,var(--warning,#d97706) 8%,transparent);border:1px solid color-mix(in srgb,var(--warning,#d97706) 35%,var(--border))}
.ds117-ms b{font-size:12.5px;font-weight:800;color:var(--warning,#d97706);margin-right:4px}.ds117-ms :is(button,span){all:unset;font-size:12.5px;font-weight:600;padding:3px 9px;border-radius:99px;background:var(--bg-elev);border:1px solid var(--border)}.ds117-ms button{cursor:pointer}.ds117-ms button:hover{border-color:var(--accent,#2563eb);color:var(--accent,#2563eb)}.ds117-ms span{color:var(--text-dim)}
.ds117 .ds117-miss{border-color:var(--danger,#dc2626)!important;background:color-mix(in srgb,var(--danger,#dc2626) 8%,var(--bg-elev))!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--danger,#dc2626) 35%,transparent)}
.ds117 .ds117-miss:focus{box-shadow:0 0 0 3px color-mix(in srgb,var(--danger,#dc2626) 30%,transparent)}
.ds117-pc{margin-top:8px;padding:10px 6px 2px;border-top:1px solid var(--border);font-size:11.5px;color:var(--text-dim);display:grid;gap:6px}
.ds117-bar{height:6px;border-radius:99px;background:var(--bg-elev2);overflow:hidden}.ds117-bar i{display:block;height:100%;border-radius:99px;background:var(--dsA);transition:width .3s}.ds117-bar.sm{height:4px;margin:0 0 14px}
.ds117-sh{border:1px solid var(--border);border-radius:12px;background:var(--bg-elev);padding:18px 20px 16px;min-width:0}
.ds117-sh-h{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:10px}.ds117-sh-h h3{margin:3px 0 0;font-size:18px;font-weight:800;letter-spacing:-.02em}
.ds117-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px}
.ds117-f{display:flex;flex-direction:column;gap:5px;min-width:0}.ds117-f.w{grid-column:1/-1}.ds119-na{margin-left:auto;padding:1px 8px;min-height:0;font-size:11.5px;font-weight:600}.ds119-na.on{border-color:var(--primary,#2f6fed);color:var(--primary,#2f6fed)}
.ds117-f label{font-size:12.5px;font-weight:700;color:var(--text-dim);display:flex;align-items:center;gap:6px}
.ds117-f :is(input,select,textarea){width:100%;box-sizing:border-box;min-height:36px;font-size:14px}.ds117-f textarea{min-height:56px;resize:vertical}
.ds117-f.need :is(input,select,textarea){border-color:color-mix(in srgb,var(--warning,#d97706) 55%,var(--border))}
.ds117-q{font-style:normal;color:var(--danger,#dc2626)}
.ds117 input.num{text-align:right;font-variant-numeric:tabular-nums}
.ds117-sub{font-size:12.5px;font-weight:700;color:var(--text-dim);margin:0 0 6px}
.ds117-sb .dl64-sec{margin-top:10px}
.ds117-prs{display:grid;gap:6px}
.ds117-pr{display:grid;grid-template-columns:28px minmax(0,1fr) 200px 180px;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:var(--bg-elev2)}
.ds117-pr .n{width:22px;height:22px;border-radius:6px;display:grid;place-items:center;font-size:12px;font-weight:800;color:var(--text-dim);background:var(--bg-elev)}.ds117-pr .l{font-size:13.5px;font-weight:600}.ds117-pr b{text-align:right;font-size:15px;font-variant-numeric:tabular-nums}.ds117-pr b input{text-align:right}.ds117-pr .x{font-size:12.5px;color:var(--text-dim)}
.ds117-pr.tot{background:color-mix(in srgb,var(--dsA) 9%,var(--bg-elev))}.ds117-pr.tot b{font-size:17px;color:var(--dsA)}.ds117-pr.tot.neg b{color:var(--danger)}
.ds117-tw{overflow-x:auto}.ds117-t{width:100%;border-collapse:separate;border-spacing:0}.ds117-t th{font-size:12px;font-weight:700;color:var(--text-dim);text-align:left;padding:8px 6px;border-bottom:1px solid var(--border)}.ds117-t td{padding:5px 4px;border-bottom:1px solid color-mix(in srgb,var(--border) 60%,transparent)}.ds117-t input,.ds117-t select{width:100%;box-sizing:border-box}
.ds117-ok.y{color:var(--success,#16a34a);font-weight:700}.ds117-ok.n{color:var(--warning,#d97706);font-weight:700}
.ds117-nx{display:flex;justify-content:space-between;margin-top:18px;padding-top:12px;border-top:1px solid var(--border)}
.ds117-side{position:sticky;top:8px;display:grid;gap:12px}
.ds117-card{border:1px solid var(--border);border-radius:12px;background:var(--bg-elev);padding:14px 16px}
.ds117-ch{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.ds117-ch b{font-size:14.5px;font-weight:800}
.ds117-n{font-size:12.5px;font-weight:800;padding:2px 9px;border-radius:99px;background:var(--bg-elev2)}
.ds117-pl{display:flex;justify-content:space-between;align-items:baseline;padding:6px 0;border-bottom:1px solid color-mix(in srgb,var(--border) 60%,transparent);font-size:13px}.ds117-pl span{color:var(--text-dim)}.ds117-pl b{font-variant-numeric:tabular-nums;font-size:14px}
.ds117-pl.tot b{font-size:16px;color:var(--dsA)}.ds117-pl b.neg,.ds117-pl.tot b.neg{color:var(--danger)}
.ds117-gauge{height:8px;border-radius:99px;background:var(--bg-elev2);margin:10px 0 2px;overflow:hidden}.ds117-gauge i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,color-mix(in srgb,var(--dsA) 45%,transparent),var(--dsA))}.ds117-gauge.neg i{background:var(--danger)}
.ds117-ck{display:flex;gap:9px;align-items:flex-start;padding:5px 6px;margin:0 -6px;border-radius:7px;font-size:13px;color:var(--text-dim);cursor:pointer;transition:background .12s}.ds117-ck:hover{background:var(--bg-elev2)}.ds117-ck:not(.y):hover span{color:var(--text)}
@keyframes ds117f{0%,60%{box-shadow:0 0 0 3px color-mix(in srgb,var(--accent,#2563eb) 55%,transparent);background:color-mix(in srgb,var(--accent,#2563eb) 8%,transparent)}100%{box-shadow:0 0 0 0 transparent}}.ds117-flash{animation:ds117f 1.6s ease-out;border-radius:8px}
.ds117-ck i{flex:0 0 17px;width:17px;height:17px;border-radius:5px;border:1.5px solid var(--border-strong,var(--border));display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:800;color:#fff;margin-top:1px}
.ds117-ck.y{color:var(--text)}.ds117-ck.y i{background:var(--success,#16a34a);border-color:var(--success,#16a34a)}
.ds117-ck em{display:block;font-style:normal;font-size:11.5px;color:var(--text-faint,var(--text-dim))}
.ds117-xl{font-size:12.5px;color:var(--text-dim);line-height:1.6}.ds117-xb{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.ds118{border:1px solid color-mix(in srgb,var(--dsA) 28%,var(--border));border-radius:10px;background:color-mix(in srgb,var(--dsA) 5%,var(--bg-elev));padding:12px 14px;margin-bottom:12px;display:grid;gap:9px}
.ds118.no{display:flex;align-items:center;justify-content:space-between;gap:12px;border-style:dashed;background:transparent;font-size:12.5px;color:var(--text-dim)}
.ds118-h{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.ds118-h b{font-size:14px;font-weight:800}.ds118-h div>span{margin-left:10px;font-size:12px;color:var(--text-dim)}.ds118-b{display:flex;gap:6px}
.ds118-bar{display:flex;height:14px;border-radius:5px;overflow:hidden;background:var(--bg-elev2)}.ds118-bar i{display:block;height:100%}.ds118-bar i+i{box-shadow:inset 2px 0 0 var(--bg-elev)}
.ds118-lg{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12.5px;color:var(--text-dim)}.ds118-lg i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:5px}.ds118-lg b{color:var(--text);font-variant-numeric:tabular-nums}
.ds118-sd.on{border-color:color-mix(in srgb,var(--dsA) 35%,var(--border));background:color-mix(in srgb,var(--dsA) 5%,var(--bg-elev))}.ds118-sd .ds117-xl b{color:var(--text)}
.ds118-tg{display:inline-block;font-size:11px;font-weight:700;padding:1px 7px;border-radius:99px;color:var(--dsA);background:color-mix(in srgb,var(--dsA) 12%,transparent);vertical-align:middle}
.ov117{display:grid;grid-template-columns:repeat(6,minmax(0,1fr)) 230px;gap:0;border:1px solid var(--border);border-radius:12px;background:var(--bg-elev);margin:0 0 12px;overflow:hidden}
.ov117-i{padding:12px 16px;border-right:1px solid var(--border);display:flex;flex-direction:column;gap:4px;min-width:0}.ov117-i span{font-size:11.5px;color:var(--text-dim);font-weight:600}.ov117-i b{font-size:14.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}.ov117-i b.neg{color:var(--danger)}
.ov117-ds{all:unset;box-sizing:border-box;cursor:pointer;padding:10px 16px;display:grid;grid-template-columns:auto 1fr;align-items:baseline;gap:2px 10px;background:color-mix(in srgb,var(--accent,#2563eb) 7%,transparent);transition:background .12s}.ov117-ds:hover{background:color-mix(in srgb,var(--accent,#2563eb) 13%,transparent)}
.ov117-ds span{font-size:11.5px;font-weight:700;color:var(--accent,#2563eb)}.ov117-ds b{font-size:18px;font-weight:800;text-align:right}.ov117-ds em{grid-column:1/-1;font-style:normal;font-size:11.5px;color:var(--text-dim)}.ov117-ds .ds117-bar{grid-column:1/-1;height:4px;margin-top:4px}
.ov117-det{display:none!important}
.ov117-more{all:unset;cursor:pointer;display:block;margin:6px auto 2px;padding:5px 14px;border-radius:99px;font-size:12.5px;font-weight:700;color:var(--text-dim);border:1px solid var(--border)}.ov117-more:hover{color:var(--text);background:var(--bg-elev2)}
.tgrp .ov117-more{margin:8px auto}
.ov117-bar{padding-top:6px!important;padding-bottom:6px!important}
@media(max-width:1280px){.ov117{grid-template-columns:repeat(3,minmax(0,1fr))}.ov117-ds{grid-column:1/-1}.ov117-i{border-bottom:1px solid var(--border)}}
@media(max-width:1280px){.ds117-grid{grid-template-columns:190px minmax(0,1fr)}.ds117-side{grid-column:1/-1;position:static;grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:860px){.ds117-grid{grid-template-columns:1fr}.ds117-nav{position:static;flex-direction:row;overflow-x:auto}.ds117-side{grid-template-columns:1fr}.ds117-g{grid-template-columns:1fr}.ds117-pr{grid-template-columns:24px 1fr;}.ds117-pr b,.ds117-pr .x{grid-column:2}}
`;document.head.appendChild(st);
})();
