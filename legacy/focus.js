// 대표·임원진 '주요 현장' 탭 (2026-12-23 건호)
//  현장을 골라(여러 곳 가능 · 드롭다운) 그 현장의 이슈 자료를 봄 — 현장 안에서 탭으로 나눔: 백서(전체 흐름) · 진행사항(조치계획) · 발전량(보증 대비)
//  현장마다 쓰는 탭이 다를 수 있음 → 현장 설정에서 탭을 켜고 끄고 이름을 바꿈 (자료가 없는 탭은 대표 화면에 안 보임)
//  자료는 관리자 계정만 올림
//   · 백서 = 장(section)으로 나뉜 백서 HTML → 표지·장별 본문만 꺼내(스크립트·스타일 제거) 이 시스템 디자인으로 다시 그림
//   · 발전량 = 발전량 모니터의 [공유용 저장] HTML → 파일 안의 데이터·보증 조건만 꺼내 이 시스템 디자인으로 다시 그림 (계산식은 모니터와 같음)
//   · 조치계획 = 조치계획 엑셀(내수용 · 비용·회수 칸 포함) → 요약(진행·비용·일정 도표) 우선, 항목 상세는 접어 둠
//  서버 컬렉션 'focus' (현장 1곳 = 레코드 1개) · O&M 발전소의 '하자 조치 현황'(fix90)과는 별개 자료
(function(){
"use strict";
const LS="epc-focus118";
// ---- 데이터: 배열은 한 번 만들고 다시 대입하지 않음(동기화가 같은 배열을 채움)
const focus=window.focus118=[];try{(JSON.parse(localStorage.getItem(LS)||"[]")||[]).forEach(o=>o&&o.id&&focus.push(o))}catch(e){}
try{const _c=SYNC.cols;SYNC.cols=function(){const C=_c.apply(this,arguments);C.focus=focus;return C}}catch(e){console.error("[focus118] sync",e)}
try{const _s=save;save=function(){const r=_s.apply(this,arguments);try{localStorage.setItem(LS,JSON.stringify(focus))}catch(e){}return r}}catch(e){}
try{const _d=dashExtra;dashExtra=function(){return Object.assign(_d.apply(this,arguments),{focus})};const _a=applyImported;applyImported=function(data){if(data&&Array.isArray(data.focus)){focus.length=0;data.focus.forEach(o=>focus.push(o))}return _a.apply(this,arguments)}}catch(e){}

const nf=(v,d)=>v==null||!isFinite(v)?"-":Number(v).toLocaleString("ko-KR",{maximumFractionDigits:d||0,minimumFractionDigits:d||0});
const E=v=>{v=Number(v)||0;const a=Math.abs(v);return a>=1e8?(v/1e8).toFixed(2)+"억":a>=1e4?Math.round(v/1e4).toLocaleString("ko-KR")+"만":v.toLocaleString("ko-KR")};
const dot=s=>String(s||"").replace(/-/g,".");
const md=s=>s.slice(5,7)+"."+s.slice(8,10);
const diffD=(a,b)=>Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/864e5);
const when=v=>{const s=kstIso(v);return s?s.slice(5,10).replace("-",".")+" "+s.slice(11,16):""};
const isAdmin=()=>!!(window.ACC&&ACC.uid&&ACC.admin);
const who=()=>{try{if(window.ACC&&ACC.uid)return[ACC.name,ACC.pos].filter(Boolean).join(" ")}catch(e){}return meName()||""};
const list=()=>focus.slice().sort((a,b)=>(a.ord||0)-(b.ord||0)||String(a.createdAt||"").localeCompare(String(b.createdAt||"")));
let cur=null,range=30,tab="",wpCh=0;try{cur=sessionStorage.getItem("epc-fc118");tab=sessionStorage.getItem("epc-fc118t")||"";wpCh=+sessionStorage.getItem("epc-fc118c")||0}catch(e){}
const site=()=>focus.find(x=>x.id===cur)||list()[0]||null;
function touch(o){o.updatedAt=new Date().toISOString();save();render()}
// ---- 현장 안의 탭: 종류는 여기 한 곳에서 관리 (현장별로 켜고 끔 · 이름 변경은 현장 설정)
const KINDS=[["wp","백서"],["fix","진행사항"],["gen","발전량"]];
const has=(s,k)=>k==="wp"?!!(s.wp&&(s.wp.ch||[]).length):k==="fix"?!!(s.fix&&(s.fix.items||[]).length):!!(s.gen&&s.gen.S&&Object.keys(s.gen.S.days||{}).length);
const lbl=(s,k)=>(s.lb&&s.lb[k])||KINDS.find(q=>q[0]===k)[1];
const tabsOf=s=>KINDS.map(q=>q[0]).filter(k=>(!Array.isArray(s.tabs)||s.tabs.includes(k))&&(isAdmin()||has(s,k)));
const upd=o=>o&&o.upAt?` · ${when(o.upAt)} ${esc(o.by||"")} 올림`:"";
const bar=(left,st,fn,hasD)=>`<div class="fc-sh">${left||""}<span class="fc-st">${st||""}</span>${isAdmin()?`<button class="btn btn-secondary btn-sm" onclick="${fn}">${hasD?"자료 교체":"자료 올리기"}</button>`:""}</div>`;
const empty=(t,how)=>`<div class="fc-em">${t}${isAdmin()?" — "+how:""}</div>`;

// =====================================================================
// 발전량 — 계산식은 발전량 모니터와 같음 (보증 일평균 = 연 보증량 ÷ 기간 일수)
// =====================================================================
const LOWSUN=0.3;// 최고 전기실 발전시간이 이보다 낮으면 저일사·정전일로 보고 전기실 비교에서 제외
function G(g){const S=g.S,c=g.cfg,dates=Object.keys(S.days).sort();
 const tot=d=>S.days[d].k.reduce((a,b)=>a+(b||0),0),capT=S.cap.reduce((a,b)=>a+b,0),GD=c.gy/c.pd;
 const hrs=(d,i)=>S.cap[i]?(S.days[d].k[i]||0)/S.cap[i]:0;
 const rel=d=>{const H=S.rooms.map((_,i)=>hrs(d,i)),mx=Math.max(...H);return{H,mx,idx:H.map(h=>mx>0?h/mx:0)}};
 return{S,c,dates,tot,capT,GD,hrs,rel,last:dates[dates.length-1],ev:c.ev||{}}}
const pct=(a,b)=>b>0?a/b*100:0,cls=p=>p>=100?"ok":p>=85?"warn":"bad",col=p=>p>=100?"var(--success,#16a34a)":p>=85?"var(--warning,#d97706)":"var(--danger,#dc2626)";
function genKpi(x){const{S,c,dates,tot,capT,GD,last}=x;
 const t=tot(last),h=t/capT,gh=GD/capT,p7=dates.slice(-8,-1),a7=p7.length?p7.reduce((a,d)=>a+tot(d),0)/p7.length:null;
 const ym=last.slice(0,7),mD=dates.filter(d=>d.startsWith(ym)),mS=mD.reduce((a,d)=>a+tot(d),0),mG=GD*mD.length;
 const pD=dates.filter(d=>d>=c.ps&&d<=c.pe),pS=pD.reduce((a,d)=>a+tot(d),0),el=pD.length?diffD(c.ps,pD[pD.length-1])+1:0,pG=GD*el,rem=c.pd-el,need=rem>0?(c.gy-pS)/rem:null;
 const mp=pct(mS,mG),pp=pct(pS,pG),ap=pct(pS,c.gy),tp=el/c.pd*100,mx=Math.max(pS,pG)||1,gap=pS-pG,rd=c.round||"보증 기간";
 const tag=(p,d)=>`<span class="fc-tag ${cls(p)}">${nf(p,d)}%</span>`;
 return`<section class="fc-ks">
 <div class="fc-k"><div class="lb">연간 보증발전량 달성률 <span>${esc(rd)}</span></div><div class="v">${nf(ap,1)}<small>%</small></div>
  <div class="fc-gb"><i style="width:${Math.min(100,ap)}%;background:${col(pp)}"></i><em style="left:calc(${Math.min(100,tp)}% - 1px)" data-t="경과 ${nf(tp,0)}%"></em></div>
  <div class="d">누계 ${nf(pS/1000,1)} / 연 보증 ${nf(c.gy/1000,1)} MWh<br>남은 보증량 <b>${nf(Math.max(0,c.gy-pS)/1000,1)}</b> MWh · 세로선 = 기간 경과(${el}/${c.pd}일)</div></div>
 <div class="fc-k"><div class="lb">${esc(rd)} 누계 <span>${el}일 / ${c.pd}일</span></div><div class="v">${nf(pS/1000,1)}<small>MWh</small></div>
  <div class="fc-cmp"><span>보증 ${el}일치</span><div class="cb"><i style="width:${pG/mx*100}%;background:var(--border-strong,#cbd5e1)"></i></div><b>${nf(pG/1000,1)} MWh</b>
   <span>실적</span><div class="cb"><i style="width:${pS/mx*100}%;background:${col(pp)}"></i></div><b>${nf(pS/1000,1)} MWh</b></div>
  <div class="d">보증 대비 ${tag(pp,1)} · ${gap>=0?"초과":"부족"} <b>${nf(Math.abs(gap)/1000,1)}</b> MWh${need!=null?`<br>남은 ${rem}일 필요 일평균 <b>${nf(need)}</b> kWh (보증 일평균 ${nf(GD)})`:""}</div></div>
 <div class="fc-k"><div class="lb">${+ym.slice(5)}월 누계 <span>${mD.length}일</span></div><div class="v">${nf(mS/1000,1)}<small>MWh</small></div>
  <div class="fc-pb"><i style="width:${Math.min(100,mp)}%;background:${col(mp)}"></i></div>
  <div class="d">이달 ${mD.length}일치 보증량 ${nf(mG/1000,1)} MWh 대비 ${tag(mp,1)}<br>보증량 = 보증 일평균 ${nf(GD/1000,1)} MWh × ${mD.length}일</div></div>
 <div class="fc-k"><div class="lb">최근일 발전량 <span>${dot(last)}</span></div><div class="v">${nf(t)}<small>kWh</small></div>
  <div class="d">발전시간 <b>${nf(h,2)}h</b> · 보증 일평균 ${nf(gh,2)}h 대비 ${tag(h/gh*100,0)}${a7!=null&&a7>0?`<br>직전 7일 평균 ${nf(a7)} kWh 대비 ${t>=a7?"+":""}${nf((t/a7-1)*100,0)}%`:""}${x.ev[last]?`<br>※ ${esc(x.ev[last])}`:""}</div></div>
 </section>`}
function genDaily(x){const{dates,tot,capT,GD,S,ev}=x,D=range?dates.slice(-range):dates;
 const marks=D.map((d,i)=>ev[d]?{at:i+.5,label:ev[d]}:null).filter(Boolean);
 return SC116.card({title:"일별 발전량",desc:"보증 일평균(연 보증량 ÷ 기간 일수) 점선과 비교 · 계절 편차 미반영",
  action:`<div class="sc-seg">${[[30,"30일"],[90,"90일"],[0,"전체"]].map(([v,l])=>`<button class="${range===v?"on":""}" onclick="fc118Range(${v})">${l}</button>`).join("")}</div>`,
  body:SC116.area({labels:D.map(md),h:270,pr:ev[D[D.length-1]]?78:8,series:[{label:"발전량",color:"var(--sc1)",values:D.map(tot)}],lines:[{label:"보증 일평균",color:"var(--sc3)",values:D.map(()=>GD)}],marks,
   yfmt:v=>v>=1000?nf(v/1000)+"k":nf(v),fmt:v=>nf(v)+" kWh",tipExtra:i=>{const d=D[i];return[`발전시간 ${nf(tot(d)/capT,2)}h`].concat(ev[d]?["※ "+ev[d]]:[])}})})}
function genRoom(x){const{dates,S,hrs,last}=x,D=dates.slice(-7),C=S.rooms.map((_,i)=>D.reduce((a,d)=>a+hrs(d,i),0)/D.length),mx=Math.max(...C);
 return SC116.card({title:`전기실별 발전시간 (최근 ${D.length}일 평균)`,desc:"용량 대비 발전시간 — 같은 날씨라면 비슷해야 정상",
  body:SC116.hbar({items:S.rooms.map((n,i)=>({label:n,value:C[i],txt:`${nf(C[i],2)}h · ${nf(mx?C[i]/mx*100:0)}%`,color:mx&&C[i]/mx<0.6?"var(--scNeg)":"var(--sc1)",tip:`${n}\n용량 ${nf(S.cap[i])} kW\n평균 ${nf(C[i],2)} h\n최고 대비 ${nf(mx?C[i]/mx*100:0)}%`}))}),
  foot:{sub:`기간 ${dot(D[0])} ~ ${dot(last)} · 빨간 막대 = 최고 전기실 대비 60% 미만`}})}
function hcol(v){if(v==null)return"var(--bg-elev2,#eef1f5)";const st=[[0,[220,38,38]],[.6,[245,158,11]],[.85,[94,156,240]],[1,[29,78,216]]];let a=st[0],b=st[st.length-1];for(let i=0;i<st.length-1;i++)if(v>=st[i][0]&&v<=st[i+1][0]){a=st[i];b=st[i+1];break}const t=(v-a[0])/((b[0]-a[0])||1),c=a[1].map((q,k)=>Math.round(q+(b[1][k]-q)*t));return`rgb(${c.join(",")})`}
function genHeat(x){const{dates,S,rel,ev}=x,D=dates.slice(-45),n=D.length,R=D.map(rel);
 let g=`<div class="fc-hmw"><div class="fc-hm" style="grid-template-columns:86px repeat(${n},minmax(9px,1fr))">`;
 S.rooms.forEach((r,i)=>{g+=`<div class="rn">${esc(r)}</div>`+D.map((d,k)=>{const low=R[k].mx<LOWSUN,v=low?null:R[k].idx[i];
  return`<div class="c" style="background:${hcol(v)}" title="${d}  ${esc(r)}\n발전시간 ${nf(R[k].H[i],2)}h${low?"\n저일사·정전일(비교 제외)":"\n최고 전기실 대비 "+nf(v*100)+"%"}${ev[d]?"\n※ "+esc(ev[d]):""}"></div>`}).join("")});
 g+=`<div></div>`+D.map((d,k)=>`<div class="dl">${k%5===0||k===n-1?md(d):""}</div>`).join("")+`</div></div>`;
 g+=`<div class="fc-hlg">최고 전기실 대비 <i style="background:${hcol(0)}"></i>0% <i style="background:${hcol(.6)}"></i>60% <i style="background:${hcol(.85)}"></i>85% <i style="background:${hcol(1)}"></i>100% <i style="background:${hcol(null)};margin-left:12px;border:1px solid var(--border)"></i>저일사·정전일</div>`;
 return SC116.card({title:`전기실별 가동 지도 (최근 ${n}일)`,desc:"칸 = 그날 가장 잘 나온 전기실 대비 비율 · 붉을수록 그 전기실만 덜 나온 날(설비 정지 의심)",body:g})}
function genMonth(x){const{dates,tot,GD}=x,ms=[...new Set(dates.map(d=>d.slice(0,7)))];
 const v=ms.map(m=>dates.filter(d=>d.startsWith(m)).reduce((a,d)=>a+tot(d),0)/1000),n=ms.map(m=>dates.filter(d=>d.startsWith(m)).length),g=n.map(k=>GD*k/1000);
 return SC116.card({title:"월별 발전량 · 월 보증량",desc:"월 보증량 = 보증 일평균 × 그달 데이터 일수",
  body:SC116.bar({flow:false,labels:ms.map(m=>m.slice(2).replace("-",".")),h:232,series:[{label:"발전량(MWh)",color:"var(--sc1)",values:v}],lines:[{label:"월 보증량",color:"var(--scT)",tick:true,values:g}],fmt:q=>nf(q,1)+" MWh",
   tipExtra:i=>[`데이터 ${n[i]}일 · 보증 대비 ${nf(g[i]?v[i]/g[i]*100:0,1)}%`]})})}
function genHtml(s){const g=s.gen;
 if(!has(s,"gen"))return bar("","","fc118UpGen()",false)+empty("발전량 자료 없음","[자료 올리기]로 발전량 모니터의 '공유용 저장' 파일(발전량_YYMMDD.html)을 올리면 표시");
 const x=G(g);
 return bar(`<span class="hint">${esc(g.cfg.sub||"")}</span>`,`자료 ${dot(x.dates[0])} ~ <b>${dot(x.last)}</b>${upd(g)}`,"fc118UpGen()",true)
 +genKpi(x)+`<section class="fc-g2">${genDaily(x)}${genRoom(x)}</section><section class="fc-g2">${genHeat(x)}${genMonth(x)}</section>`}

// =====================================================================
// 하자 조치계획 — 요약 우선 (화면 문구는 엑셀에 적힌 값 그대로)
// =====================================================================
const N=v=>Number(v)||0;
function fixStat(F){const L=F.items||[],c=k=>L.filter(q=>q.st===k).length,sum=k=>L.reduce((a,q)=>a+N(q[k]),0);const our=sum("our"),rec=sum("rec");
 return{n:L.length,done:c("완료"),ing:c("진행"),plan:c("예정"),amt:sum("amt"),nAmt:L.filter(q=>N(q.amt)).length,our,rec,lost:F.hasLost?sum("lost"):Math.max(0,our-rec)}}
const stB=st=>`<span class="fc-b ${st==="완료"?"y":st==="진행"?"w":""}">${esc(st)}</span>`;
function fixTiles(F){const S=fixStat(F),w=v=>S.n?v/S.n*100:0,ow=v=>S.our?v/S.our*100:0;
 return`<section class="fc-ks f">
 <div class="fc-k"><div class="lb">조치 진행 <span>총 ${S.n}건</span></div><div class="v">${S.done}<small>/ ${S.n}건 완료</small></div>
  <div class="fc-stk"><i class="y" style="width:${w(S.done)}%"></i><i class="w" style="width:${w(S.ing)}%"></i><i class="p" style="width:${w(S.plan)}%"></i></div>
  <div class="fc-lg"><span><i class="y"></i>완료 <b>${S.done}</b></span><span><i class="w"></i>진행 <b>${S.ing}</b></span><span><i class="p"></i>예정 <b>${S.plan}</b></span></div></div>
 <div class="fc-k"><div class="lb">견적·비용 합계 <span>${S.nAmt}건</span></div><div class="v">${E(S.amt)}<small>원</small></div>
  <div class="d">금액이 적힌 항목 ${S.nAmt}건의 견적·비용 합계<br>${nf(S.amt)}원</div></div>
 <div class="fc-k"><div class="lb">당사 투입 <span>회수 가능 · 회수 불가</span></div><div class="v">${E(S.our)}<small>원</small></div>
  <div class="fc-stk"><i class="y" style="width:${ow(S.rec)}%"></i><i class="n" style="width:${ow(S.lost)}%"></i></div>
  <div class="fc-lg"><span><i class="y"></i>회수 가능 <b>${E(S.rec)}</b></span><span><i class="n"></i>회수 불가 <b>${E(S.lost)}</b></span></div></div>
 </section>`}
function fixCost(F){const L=(F.items||[]).map((q,i)=>({q,i})).filter(({q})=>N(q.amt)||N(q.our)).sort((a,b)=>Math.max(N(b.q.amt),N(b.q.our))-Math.max(N(a.q.amt),N(a.q.our)));
 if(!L.length)return"";const mx=Math.max(...L.map(({q})=>Math.max(N(q.amt),N(q.our))))||1;
 const v=(n,c)=>`<div class="cv ${c||""}">${N(n)?E(n):"—"}</div>`;
 return`<div class="fc-card"><div class="fc-ch"><b>비용이 걸린 항목</b><span class="hint">${L.length}건 · 금액 큰 순 · 누르면 항목 상세</span></div>
 <div class="fc-ct"><div class="h"></div><div class="h">하자 내용 · 조치 주체</div><div class="h r">견적·비용</div><div class="h r">당사 투입</div><div class="h r">회수 가능</div><div class="h r">회수 불가</div>
 ${L.map(({q,i})=>`<button class="row" onclick="fc118Item(${i})"><span class="no">${esc(q.no)}</span>
  <div class="m"><b>${esc(q.body)}</b><em>${esc(q.who||"")} ${stB(q.st)}</em><div class="bar"><i style="width:${N(q.amt)/mx*100}%"></i><i class="o" style="width:${N(q.our)/mx*100}%"></i></div>${q.rf?`<span class="rf" title="${esc(q.rf)}">${esc(q.rf)}</span>`:""}</div>
  ${v(q.amt)}${v(q.our)}${v(q.rec,"y")}${v(F.hasLost?q.lost:Math.max(0,N(q.our)-N(q.rec)),"n")}</button>`).join("")}</div>
 <div class="fc-lg" style="margin-top:10px"><span><i class="a"></i>견적·비용</span><span><i class="o"></i>당사 투입</span></div></div>`}
function fixSched(F){const Gp=F.groups||[],C=F.cols||[];if(!Gp.length)return"";
 return`<div class="fc-card"><div class="fc-ch"><b>조치 일정</b><span class="hint">${Gp.length}묶음 · 색칠 = 조치 예정 기간 · 일정표 시트 그대로</span></div>
 <div class="fc-gw"><div class="fc-gt" style="grid-template-columns:minmax(210px,1.5fr) repeat(${C.length},minmax(38px,.36fr)) minmax(240px,2fr)">
 <div class="h">항목 · 조치 주체</div>${C.map(c=>`<div class="h hc">${esc(c.l)}${c.s?`<em>${esc(c.s)}</em>`:""}</div>`).join("")}<div class="h">일정</div>
 ${Gp.map(g=>`<div class="t"><b>${esc(g.t)}</b><em>${esc(g.who||"")} · No ${esc(g.nos)}</em></div>${C.map((c,k)=>`<div class="c${g.on&&g.on[k]?" on":""}"></div>`).join("")}<div class="x">${esc(g.txt||"")}</div>`).join("")}
 </div></div>${(F.notes||[]).length?`<div class="fc-nt">${F.notes.map(n=>`<span>${esc(n)}</span>`).join("")}</div>`:""}</div>`}
function fixList(F){const L=(F.items||[]).map((q,i)=>({q,i})),open=L.filter(({q})=>q.st!=="완료"),done=L.filter(({q})=>q.st==="완료");
 const by={};open.forEach(o=>{const k=o.q.who&&o.q.who!=="-"?o.q.who:"조치 주체 미기재";(by[k]=by[k]||[]).push(o)});
 const it=({q,i})=>`<button class="fc-it" onclick="fc118Item(${i})"><span class="no">${esc(q.no)}</span><div><b>${esc(q.body)}</b><em>${esc(q.plan||"")}</em></div>${stB(q.st)}</button>`;
 const cards=Object.keys(by).sort((a,b)=>by[b].length-by[a].length).map(k=>{const A=by[k],ing=A.filter(o=>o.q.st==="진행").length;
  return`<div class="fc-wc"><div class="fc-wh"><div><span class="hint">조치 주체</span><b>${esc(k)}</b></div><span class="hint">${[ing?`진행 ${ing}`:"",A.length-ing?`예정 ${A.length-ing}`:""].filter(Boolean).join(" · ")}</span></div>${A.map(it).join("")}</div>`}).join("");
 return`${open.length?`<details class="fc-dt"><summary><b>미완료 항목 ${open.length}건</b><span class="hint">조치 주체별 · 누르면 펼침</span></summary><div class="fc-wg">${cards}</div></details>`:""}
 ${done.length?`<details class="fc-dt"><summary><b>완료 항목 ${done.length}건</b><span class="hint">누르면 펼침</span></summary><div class="fc-wg one"><div class="fc-wc">${done.map(it).join("")}</div></div></details>`:""}`}
function fixHtml(s){const F=s.fix;
 if(!has(s,"fix"))return bar("","","fc118UpFix()",false)+empty("진행사항 자료 없음","[자료 올리기]로 조치계획 엑셀(.xlsx)을 올리면 표시");
 return bar(`<span class="hint">하자 조치계획${F.fname?" · "+esc(F.fname):""}</span>`,`${F.date?`작성일 <b>${dot(F.date)}</b>`:""}${upd(F)}`,"fc118UpFix()",true)+fixTiles(F)+fixSched(F)+fixCost(F)+fixList(F)}
window.fc118Item=function(i){const s=site(),q=s&&s.fix&&s.fix.items[i];if(!q)return;
 const r=(l,v,money)=>v===""||v==null||(money&&!N(v))?"":`<dt>${l}</dt><dd>${money?nf(v)+"원":esc(v)}</dd>`;
 v15Modal(`<h2>No ${esc(q.no)} <span class="hint" style="font-size:13px;font-weight:400">${esc(q.cat||"")}</span> ${stB(q.st)}</h2>
 <dl class="fc-dl">${r("하자 내용",q.body)}${r("발생·지적 시기",q.found)}${r("조치 주체",q.who)}${r("처리 방법",q.how)}${r("조치 일정",q.plan)}${r("견적·비용",q.amt,1)}${r("견적 내용",q.qf)}${r("비용 부담 내용",q.pay)}${r("당사 투입",q.our,1)}${r("회수 가능",q.rec,1)}${r("회수 불가",q.lost,1)}${r("회수처·근거",q.rf)}${r("비고",q.note)}</dl>
 <div class="modal-actions"><button class="btn" onclick="closeModal('v15Backdrop')">닫기</button></div>`,true)};

// =====================================================================
// 화면
// =====================================================================
// ---- 백서: 표지(제목·요지·숫자 카드) + 목차 + 장 하나씩 (본문은 올린 파일의 장 내용 그대로, 디자인만 이 시스템 것)
function wpHtml(s){const W=s.wp;
 if(!has(s,"wp"))return bar("","","fc118UpWp()",false)+empty("백서 자료 없음","[자료 올리기]로 장(section)으로 나뉜 백서 HTML 파일을 올리면 표시");
 const n=W.ch.length,i=Math.max(0,Math.min(wpCh,n-1)),c=W.ch[i];
 return bar(`<span class="hint">${esc(W.tag||"")}</span>`,`${W.date?`기준일 <b>${esc(W.date)}</b>`:""}${upd(W)}`,"fc118UpWp()",true)
 +`<div class="fc-wph"><h2>${esc(W.title)}</h2>${W.lead?`<p>${esc(W.lead)}</p>`:""}${(W.meta||[]).length?`<div class="mt">${W.meta.map(m=>`<span>${esc(m.l)} <b>${esc(m.v)}</b></span>`).join("")}</div>`:""}</div>`
 +((W.kpis||[]).length?`<section class="fc-ks">${W.kpis.slice(0,4).map(k=>`<div class="fc-k"><div class="lb">${esc(k.l)}${W.date?`<span>${esc(W.date.slice(5))} 기준</span>`:""}</div><div class="v">${esc(k.v)}${k.u?`<small>${esc(k.u)}</small>`:""}</div><div class="d">${esc(k.s||"")}</div></div>`).join("")}</section>`:"")
 +`<div class="fc-wpl"><nav class="fc-wpn"><div class="nh">목차 <span>${n}장</span></div>${W.ch.map((q,k)=>`<button class="${k===i?"on":""}" onclick="fc118Ch(${k})"><i>${esc(q.no)}</i><span>${esc(q.t)}</span></button>`).join("")}</nav>
 <article class="fc-wp" id="fcWp"><header class="fc-wpt"><span>${esc(c.no)}</span><h2>${esc(c.t)}</h2>${c.d?`<p>${esc(c.d)}</p>`:""}</header>${c.h}
 <div class="fc-wpf">${i>0?`<button class="btn btn-secondary" onclick="fc118Ch(${i-1})">← ${esc(W.ch[i-1].no)} ${esc(W.ch[i-1].t)}</button>`:"<span></span>"}${i<n-1?`<button class="btn btn-secondary" onclick="fc118Ch(${i+1})">${esc(W.ch[i+1].no)} ${esc(W.ch[i+1].t)} →</button>`:""}</div>
 ${W.foot&&i===n-1?`<div class="fc-nt">${esc(W.foot)}</div>`:""}</article></div>`}
window.fc118Ch=function(k){wpCh=k;try{sessionStorage.setItem("epc-fc118c",k)}catch(e){}render();const a=document.getElementById("fcWp");if(a&&a.getBoundingClientRect().top<70)a.scrollIntoView({block:"start"})};
window.fc118Tab=function(k){tab=k;try{sessionStorage.setItem("epc-fc118t",k)}catch(e){}render()};

function html(){const adm=isAdmin(),L=list(),s=site();
 if(!s)return`<div class="fc"><div class="fc-em big"><b>등록된 주요 현장 없음</b><span>${adm?"현장을 추가한 뒤 백서·진행사항·발전량 자료를 올리면 이 화면에 표시됩니다.":"관리자(정건호 대리)가 자료를 올리면 이 화면에 표시됩니다."}</span>${adm?`<button class="btn" onclick="fc118Edit()">+ 현장 추가</button>`:""}</div></div>`;
 const T=tabsOf(s),t=T.includes(tab)?tab:T[0];
 const meta=k=>!has(s,k)?"자료 없음":k==="wp"?(s.wp.date?"기준 "+s.wp.date.slice(5):""):k==="fix"?(s.fix.date?"작성 "+md(s.fix.date):""):"~ "+md(Object.keys(s.gen.S.days).sort().pop());
 return`<div class="fc"><div class="fc-top"><label class="fc-pk"><span>현장</span><select onchange="fc118Pick(this.value)">${L.map(o=>`<option value="${esc(o.id)}" ${o.id===s.id?"selected":""}>${esc(o.name)}</option>`).join("")}</select></label>
 ${s.sub?`<span class="fc-sub">${esc(s.sub)}</span>`:""}<span style="flex:1"></span>
 ${adm?`<div class="fc-adm"><span class="hint">관리자</span><button class="btn btn-secondary btn-sm" onclick="fc118Edit('${esc(s.id)}')">현장 설정</button><button class="btn btn-sm" onclick="fc118Edit()">+ 현장 추가</button></div>`:""}</div>
 ${T.length?`<div class="fc-tabs" role="tablist">${T.map(k=>`<button role="tab" aria-selected="${k===t}" class="${k===t?"on":""}" onclick="fc118Tab('${k}')"><b>${esc(lbl(s,k))}</b><span>${esc(meta(k))}</span></button>`).join("")}</div>${t==="wp"?wpHtml(s):t==="fix"?fixHtml(s):genHtml(s)}`
  :`<div class="fc-em big"><b>올라온 자료 없음</b><span>관리자(정건호 대리)가 자료를 올리면 이 화면에 표시됩니다.</span></div>`}</div>`}
function render(){const e=document.getElementById("tab-fc118");if(!e||e.style.display==="none")return;const open=[...e.querySelectorAll("details.fc-dt")].map(d=>d.open),y=window.scrollY;
 try{e.innerHTML=html()}catch(x){console.error("[focus118]",x);e.innerHTML=`<div class="fc"><div class="fc-em">화면을 그리지 못함: ${esc(x.message)}</div></div>`}
 e.querySelectorAll("details.fc-dt").forEach((d,i)=>{if(open[i])d.open=true});try{SC116.refresh()}catch(x){}if(Math.abs(window.scrollY-y)>1)window.scrollTo(0,y)}
window.fc118Render=render;
window.fc118Pick=function(id){cur=id;try{sessionStorage.setItem("epc-fc118",id)}catch(e){}render();window.scrollTo(0,0)};
window.fc118Range=function(v){range=v;render()};

// ---- 관리자: 현장 추가·설정
const deny=()=>{if(isAdmin())return false;alert("관리자 계정만 자료를 올리거나 바꿀 수 있습니다.");return true};
window.fc118Edit=function(id){if(deny())return;const o=id?focus.find(x=>x.id===id):null;
 const names=[...new Set([...(typeof plants!=="undefined"?plants:[]),...projects].map(p=>p&&p.name).filter(Boolean))];
 v15Modal(`<h2>${o?"현장 설정":"주요 현장 추가"}</h2>
 <div class="form-row"><label>현장명 <span class="hint">드롭다운에 보이는 이름</span></label><input id="fcN" list="fcNL" value="${esc(o?o.name:"")}"><datalist id="fcNL">${names.map(n=>`<option value="${esc(n)}">`).join("")}</datalist></div>
 <div class="form-row"><label>한 줄 설명 <span class="hint">현장명 옆에 작게 표시 · 비워도 됨</span></label><input id="fcS" value="${esc(o?o.sub||"":"")}"></div>
 <div class="form-row"><label>표시 순서 <span class="hint">작은 숫자가 먼저</span></label><input id="fcO" type="number" value="${o?o.ord||0:focus.length}"></div>
 <div class="form-row"><label>이 현장에서 쓸 탭 <span class="hint">체크한 탭만 사용 · 이름은 바꿀 수 있음 · 자료가 없는 탭은 대표 화면에 안 보임</span></label>
  <div class="fc-tk">${KINDS.map(([k,d])=>`<label><input type="checkbox" id="fcT_${k}" ${!o||!Array.isArray(o.tabs)||o.tabs.includes(k)?"checked":""}><input id="fcL_${k}" value="${esc(o?lbl(o,k):d)}" placeholder="${d}" aria-label="${d} 탭 이름"></label>`).join("")}</div></div>
 <div class="modal-actions">${o?`<button class="btn btn-secondary" style="margin-right:auto;color:var(--danger,#dc2626)" onclick="fc118Del('${esc(o.id)}')">현장 삭제</button>`:""}<button class="btn btn-secondary" onclick="closeModal('v15Backdrop')">취소</button><button class="btn" onclick="fc118Save('${o?esc(o.id):""}')">저장</button></div>`)};
window.fc118Save=function(id){if(deny())return;const n=document.getElementById("fcN").value.trim();if(!n){alert("현장명을 적어 주세요.");return}
 const tabs=KINDS.map(q=>q[0]).filter(k=>document.getElementById("fcT_"+k).checked),lb={};if(!tabs.length){alert("탭을 하나 이상 골라 주세요.");return}
 KINDS.forEach(([k,d])=>{const v=document.getElementById("fcL_"+k).value.trim();if(v&&v!==d)lb[k]=v});
 let o=id?focus.find(x=>x.id===id):null;if(!o){o={id:"fc"+Date.now().toString(36),createdAt:new Date().toISOString()};focus.push(o);cur=o.id;try{sessionStorage.setItem("epc-fc118",o.id)}catch(e){}}
 o.name=n;o.tabs=tabs;o.lb=lb;o.sub=document.getElementById("fcS").value.trim();o.ord=Number(document.getElementById("fcO").value)||0;closeModal("v15Backdrop");touch(o);toast("저장 — "+n)};
window.fc118Del=function(id){if(deny())return;const o=focus.find(x=>x.id===id);if(!o)return;if(!confirm(`'${o.name}'을(를) 주요 현장에서 지웁니다.\n올린 백서·진행사항·발전량 자료도 함께 지워집니다. (서버 휴지통에 보관)`))return;
 focus.splice(focus.indexOf(o),1);cur=null;closeModal("v15Backdrop");save();render()};
const pick=(accept,fn)=>{const i=document.createElement("input");i.type="file";i.accept=accept;i.onchange=()=>{if(i.files[0])fn(i.files[0])};i.click()};

// ---- 관리자: 백서(HTML) 올리기 — 표지 글자 + 장별 본문만 꺼냄. 스크립트·스타일·바깥 주소는 버리고 클래스에는 wp- 를 붙여 이 시스템 스타일과 섞이지 않게 함
const T1=n=>n?n.textContent.replace(/\s+/g," ").trim():"";
function wpClean(root){root.querySelectorAll("script,style,link,iframe,object,embed,form,input,button,select,textarea,meta,base,nav").forEach(n=>n.remove());
 root.querySelectorAll("*").forEach(n=>{[...n.attributes].forEach(a=>{const k=a.name.toLowerCase(),v=a.value.trim();
  if(k.startsWith("on")||k==="id"||k==="srcdoc"||k==="target"||k==="name")n.removeAttribute(a.name);
  else if(k==="href"||k==="xlink:href"){if(!/^#[\w-]+$/.test(v))n.removeAttribute(a.name)}
  else if(k==="src"){if(!/^data:image\/(png|jpe?g|gif|webp);/i.test(v))n.removeAttribute(a.name)}
  else if(k==="style"){if(/url\s*\(|expression|@import|position\s*:|javascript:/i.test(v))n.removeAttribute(a.name)}
  else if(k==="class")n.setAttribute("class",v.split(/\s+/).filter(Boolean).map(c=>"wp-"+c).join(" "))})});return root}
function readWp(t){if(/id="shareData"/.test(t))throw new Error("발전량 공유본입니다.\n이 파일은 발전량 탭의 [자료 올리기]로 올려 주세요.");const doc=new DOMParser().parseFromString(t,"text/html"),cv=doc.querySelector(".cover")||doc.body;
 let secs=[...doc.querySelectorAll("main section")];if(!secs.length)secs=[...doc.querySelectorAll("section")];
 if(!secs.length)throw new Error("장으로 나뉜 백서가 아닙니다.\n각 장이 <section>으로 나뉜 백서 HTML 파일(예: 이원호백서.html)을 올려 주세요.");
 const h1=cv.querySelector("h1");if(h1)h1.querySelectorAll("br").forEach(b=>b.replaceWith(" "));
 const meta=[...cv.querySelectorAll(".meta span")].map(sp=>{const b=sp.querySelector("b"),v=T1(b);if(b)b.remove();return{l:T1(sp),v}}).filter(m=>m.v);
 const kpis=[...cv.querySelectorAll(".kpi")].map(k=>{const v=k.querySelector(".v"),sm=v&&v.querySelector("small"),u=T1(sm);if(sm)sm.remove();return{l:T1(k.querySelector(".l")),v:T1(v),u,s:T1(k.querySelector(".s"))}}).filter(k=>k.v);
 const ch=secs.map((sec,i)=>{const sh=sec.querySelector(".sh"),h=sec.querySelector(".sh h2")||sec.querySelector("h2,h1"),sd=sec.querySelector(".sdesc");
  const o={id:sec.id||"",no:T1(sec.querySelector(".sh .no"))||String(i+1).padStart(2,"0"),t:T1(h)||`${i+1}장`,d:T1(sd)};if(sh)sh.remove();else if(h)h.remove();if(sd)sd.remove();o.h=wpClean(sec).innerHTML.trim();return o});
 const dm=(meta.find(m=>/기준/.test(m.l))||{}).v||"";
 return{title:T1(h1)||T1(doc.querySelector("title"))||"백서",tag:T1(cv.querySelector(".tag")),lead:T1(cv.querySelector(".lead")),meta,kpis,ch,date:(dm.match(/\d{4}\.\s?\d{1,2}\.\s?\d{1,2}/)||[""])[0].replace(/\s/g,""),foot:T1(doc.querySelector("footer"))}}
window.fc118UpWp=function(){if(deny())return;const s=site();if(!s)return;pick(".html,.htm",async f=>{try{const W=readWp(await f.text()),old=s.wp;
  if(old&&old.date&&W.date&&W.date<old.date&&!confirm(`올리려는 백서의 기준일이 더 옛날입니다.\n지금: ${old.date} / 파일: ${W.date}\n그래도 바꾸시겠습니까?`))return;
  W.fname=f.name;W.upAt=new Date().toISOString();W.by=who();s.wp=W;wpCh=0;touch(s);
  toast(`백서 반영 — ${W.ch.length}장${W.date?" · 기준일 "+W.date:""}`,()=>{s.wp=old;touch(s)})}catch(e){console.error(e);alert("백서 파일을 읽지 못함\n\n"+e.message)}})};

// ---- 관리자: 발전량 공유본(HTML) 올리기 — 파일 안의 shareData(일별 값) + 보증 조건(상수)만 꺼냄
const unent=s=>String(s).replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");
function readGen(t){const m=t.match(/<script[^>]*id="shareData"[^>]*>([\s\S]*?)<\/script>/);let sh=null;try{sh=JSON.parse(m[1])}catch(e){}
 if(!sh||!sh.S||!sh.S.days||!Object.keys(sh.S.days).length)throw new Error("데이터가 든 공유본이 아닙니다.\n발전량 모니터에서 [공유용 저장]으로 만든 파일(발전량_YYMMDD.html)을 올려 주세요.");
 const c=t.match(/GUAR_Y\s*=\s*([\d.]+)\s*,\s*PERIOD_S\s*=\s*"([\d-]+)"\s*,\s*PERIOD_E\s*=\s*"([\d-]+)"\s*,\s*PERIOD_DAYS\s*=\s*(\d+)/);
 if(!c)throw new Error("파일에서 보증 조건(연 보증량·기간)을 찾지 못했습니다.");
 let ev={};try{ev=JSON.parse((t.match(/const EVENTS\s*=\s*(\{[^;]*?\})\s*;/)||[])[1])}catch(e){}
 const sub=unent((t.match(/<div class="sub">([^<]*)<\/div>/)||[])[1]||"").trim(),S=sh.S,days={};
 Object.keys(S.days).forEach(d=>{const v=S.days[d];if(v&&Array.isArray(v.k))days[d]={k:v.k.map(q=>Math.round((Number(q)||0)*100)/100)}});
 if(!Array.isArray(S.rooms)||!Array.isArray(S.cap)||S.rooms.length!==S.cap.length)throw new Error("전기실 구성을 읽지 못했습니다.");
 return{at:sh.at||"",cfg:{gy:+c[1],ps:c[2],pe:c[3],pd:+c[4],ev,sub,round:(sub.match(/\d+\s*회차/)||[""])[0].replace(/\s+/g,"")},S:{rooms:S.rooms,cap:S.cap,days}}}
window.fc118UpGen=function(){if(deny())return;const s=site();if(!s)return;pick(".html,.htm",async f=>{try{const g=readGen(await f.text()),D=Object.keys(g.S.days).sort(),last=D[D.length-1],old=s.gen&&s.gen.S?Object.keys(s.gen.S.days).sort().pop():"";
  if(old&&last<old&&!confirm(`올리려는 파일의 자료가 더 옛날입니다.\n지금: ~${dot(old)} / 파일: ~${dot(last)}\n그래도 바꾸시겠습니까?`))return;
  const prev=s.gen;g.fname=f.name;g.upAt=new Date().toISOString();g.by=who();s.gen=g;touch(s);
  toast(`발전량 반영 — ${dot(D[0])} ~ ${dot(last)} (${D.length}일)`,()=>{s.gen=prev;touch(s)})}catch(e){console.error(e);alert("발전량 파일을 읽지 못함\n\n"+e.message)}})};

// ---- 관리자: 조치계획 엑셀 올리기 (머리줄 글자로 칸을 찾음 · 일정표 시트 = 묶음·기간 색칠·일정 문구)
function tx(c){let v=c&&c.value;if(v==null)return"";if(v instanceof Date)return v.toISOString().slice(0,10);if(typeof v==="object"){if(v.richText)v=v.richText.map(t=>t.text).join("");else if("result" in v)v=v.result;else if(v.text)v=v.text;else v=""}return String(v==null?"":v).trim()}
const num=v=>{const n=Number(String(v).replace(/[^\d.-]/g,""));return isFinite(n)&&n?n:""};
function dark(c){const f=c&&c.fill;if(!f||f.type!=="pattern"||f.pattern!=="solid"||!f.fgColor||!f.fgColor.argb)return false;const a=f.fgColor.argb.slice(-6),r=parseInt(a.slice(0,2),16),g=parseInt(a.slice(2,4),16),b=parseInt(a.slice(4,6),16);return .299*r+.587*g+.114*b<150}
const MAP=[["no",/^no\.?$|^번호$/i],["cat",/^구분$/],["body",/하자\s*내용|^내용$/],["found",/시기/],["who",/주체/],["how",/처리/],["plan",/조치\s*일정|^일정$/],["st",/^상태$/],["amt",/견적\s*[·ㆍ.]?\s*비용|^금액/],["qf",/견적\s*내용/],["pay",/부담/],["our",/당사\s*투입/],["rec",/회수\s*가능/],["lost",/회수\s*불가/],["rf",/회수처/],["note",/비고/]];
async function readFix(f){await xj72();const wb=new ExcelJS.Workbook();await wb.xlsx.load(await f.arrayBuffer());
 let items=null,date="",groups=[],cols=[],notes=[],hasLost=false;
 wb.eachSheet(ws=>{ws.eachRow(r=>r.eachCell(c=>{const m=tx(c).match(/작성일\s*[:：]?\s*(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})/);if(m&&!date)date=`${m[1]}-${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`}));
  let hr=0,kind="",col={},H={};
  ws.eachRow((r,ri)=>{if(hr)return;const h={};r.eachCell((c,ci)=>{h[ci]=tx(c).replace(/\s+/g," ")});const V=Object.values(h);
   if(!items&&V.some(v=>/^no\.?$/i.test(v))&&V.some(v=>/하자/.test(v))){hr=ri;kind="I";Object.entries(h).forEach(([ci,t])=>{const k=MAP.find(([k,re])=>!col[k]&&re.test(t.replace(/\(원\)/,"").trim()));if(k)col[k[0]]=+ci})}
   else if(V.some(v=>/^항목$/.test(v))&&V.some(v=>/주체/.test(v))){hr=ri;kind="G";H=h}});
  if(kind==="I"){hasLost=!!col.lost;items=[];ws.eachRow((r,ri)=>{if(ri<=hr)return;const o={};MAP.forEach(([k])=>o[k]=col[k]?tx(r.getCell(col[k])):"");if(!o.body&&!o.no)return;if(/^※/.test(o.no)||/^합계$/.test(o.no.replace(/\s/g,"")))return;
    ["amt","our","rec","lost"].forEach(k=>o[k]=num(o[k]));o.st=/완료/.test(o.st)?"완료":/진행/.test(o.st)?"진행":"예정";items.push(o)})}
  else if(kind==="G"){const ks=Object.keys(H).map(Number).sort((a,b)=>a-b),find=re=>ks.find(k=>re.test(H[k])),cNo=find(/^no/i),cT=find(/^항목$/),cW=find(/주체/),cX=ks.filter(k=>/^일정$/.test(H[k])).pop();
   const per=ks.filter(k=>k>cW&&(cX?k<cX:true)&&H[k]);cols=per.map(k=>{const m=H[k].match(/^(.*?)\s*\((.*)\)\s*$/);return m?{l:m[1],s:m[2]}:{l:H[k],s:""}});
   ws.eachRow((r,ri)=>{if(ri<=hr)return;const n=cNo?tx(r.getCell(cNo)):"",t=cT?tx(r.getCell(cT)):"";if(/^※/.test(n)){notes.push(n);return}if(!n||!t)return;
    groups.push({nos:n,t,who:cW?tx(r.getCell(cW)):"",on:per.map(k=>dark(r.getCell(k))),txt:cX?tx(r.getCell(cX)):""})})}});
 if(!items||!items.length)throw new Error("조치계획 표를 찾지 못했습니다.\n'No'와 '하자 내용' 머리줄이 있는 시트가 필요합니다.");
 return{date,items,groups,cols,notes,hasLost}}
window.fc118UpFix=function(){if(deny())return;const s=site();if(!s)return;pick(".xlsx",async f=>{try{const F=await readFix(f),S=fixStat(F),old=s.fix;
  if(old&&old.date&&F.date&&F.date<old.date&&!confirm(`올리려는 엑셀의 작성일이 더 옛날입니다.\n지금: ${dot(old.date)} / 파일: ${dot(F.date)}\n그래도 바꾸시겠습니까?`))return;
  F.fname=f.name;F.upAt=new Date().toISOString();F.by=who();s.fix=F;touch(s);
  toast(`조치계획 반영 — ${S.n}건 (완료 ${S.done} · 진행 ${S.ing} · 예정 ${S.plan})`,()=>{s.fix=old;touch(s)})}catch(e){console.error(e);alert("조치계획 엑셀을 읽지 못함\n\n"+e.message)}})};

// ---- 탭 연결 (승인 탭과 같은 방식)
try{const m=document.querySelector("main.main")||document.querySelector(".main");if(m&&!document.getElementById("tab-fc118")){const d=document.createElement("div");d.id="tab-fc118";d.style.display="none";const te=document.getElementById("tab-erp");if(te)te.after(d);else m.appendChild(d)}
 TAB_TITLE.fc118=["주요 현장","현장별 주요 이슈 — 백서 · 진행사항 · 발전량"];
 // 백서 본문 안의 장 이동 링크(#s5 등): 주소(#)를 바꾸면 화면 탭이 바뀌므로 가로채서 장만 바꿈
 document.getElementById("tab-fc118").addEventListener("click",e=>{const a=e.target.closest&&e.target.closest(".fc-wp a[href^='#']");if(!a)return;e.preventDefault();const s=site(),k=s&&s.wp?s.wp.ch.findIndex(c=>"#"+c.id===a.getAttribute("href")):-1;if(k>=0)fc118Ch(k)});
 const _st=switchTab;switchTab=function(n){const e=document.getElementById("tab-fc118");if(e)e.style.display="none";const r=_st.apply(this,arguments);if(n==="fc118"&&e){e.style.display="block";render()}return r};
 const _ra=renderAll;renderAll=function(){const r=_ra.apply(this,arguments);try{render()}catch(e){}return r};
 // 이 화면 주소(#fc118)로 바로 열거나 새로고침하면 첫 화면 이동이 이 파일보다 먼저 끝나 빈 화면이 됨 → 한 번 더 열어 줌
 if(decodeURIComponent((location.hash||"").slice(1))==="fc118")setTimeout(()=>{try{switchTab("fc118")}catch(e){}},0);}catch(e){console.error("[focus118 tab]",e)}

const st=document.createElement("style");st.textContent=`
.fc{padding:4px 0 32px;--fc-y:var(--success,#16a34a);--fc-w:var(--warning,#d97706);--fc-n:var(--danger,#dc2626)}
.fc-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:6px}
.fc-pk{display:inline-flex;align-items:center;gap:10px;border:1px solid var(--border);border-radius:12px;background:var(--bg-elev);padding:6px 8px 6px 14px}.fc-pk span{font-size:12px;font-weight:700;color:var(--text-dim)}
.fc-pk select{font:inherit;font-size:16px;font-weight:800;letter-spacing:-.02em;color:var(--text);background:transparent;border:0;padding:6px 8px;border-radius:8px;cursor:pointer;max-width:min(60vw,420px)}.fc-pk select:hover{background:var(--bg-elev2)}
.fc-sub{font-size:13px;color:var(--text-dim)}.fc-adm{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.fc-tabs{display:flex;gap:2px;flex-wrap:wrap;border-bottom:1px solid var(--border);margin-top:12px}
.fc-tabs button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:baseline;gap:8px;padding:12px 18px 11px;border-bottom:2px solid transparent;margin-bottom:-1px;color:var(--text-dim)}.fc-tabs button b{font-size:15.5px;font-weight:800;letter-spacing:-.02em}.fc-tabs button span{font-size:12px;font-variant-numeric:tabular-nums}
.fc-tabs button:hover{color:var(--text)}.fc-tabs button.on{color:var(--text);border-bottom-color:var(--accent,#2563eb)}.fc-tabs button:focus-visible{outline:2px solid var(--accent,#2563eb);outline-offset:-2px;border-radius:6px}
.fc-tk{display:grid;gap:8px}.fc-tk label{display:flex;align-items:center;gap:10px;margin:0}.fc-tk input[type=checkbox]{width:16px;height:16px;flex:0 0 auto}.fc-tk input:not([type=checkbox]){flex:1;min-width:0}
.fc-sh{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:14px 0 12px;min-height:30px}.fc-sh .hint{font-size:12.5px}
.fc-st{margin-left:auto;font-size:12.5px;color:var(--text-dim)}.fc-st b{color:var(--text)}
.fc-em{border:1px dashed var(--border-strong,var(--border));border-radius:14px;padding:26px;text-align:center;color:var(--text-dim);font-size:13.5px}.fc-em.big{display:flex;flex-direction:column;align-items:center;gap:10px;padding:64px 24px;margin-top:20px}.fc-em.big b{font-size:17px;color:var(--text)}
.fc-ks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:14px}.fc-ks.f{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.3fr)}
.fc-k{background:var(--bg-elev);border:1px solid var(--border);border-radius:14px;padding:18px 20px;box-shadow:0 1px 2px rgba(15,23,42,.04);display:flex;flex-direction:column;gap:7px;min-width:0}
.fc-k .lb{font-size:12.5px;color:var(--text-dim);font-weight:700;display:flex;justify-content:space-between;gap:8px}.fc-k .lb span{font-weight:500;white-space:nowrap}
.fc-k .v{font-size:28px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums;line-height:1.15}.fc-k .v small{font-size:14px;font-weight:600;color:var(--text-dim);margin-left:4px;letter-spacing:0}
.fc-k .d{font-size:12.5px;color:var(--text-dim);line-height:1.6}.fc-k .d b{color:var(--text)}
.fc-pb{height:7px;border-radius:5px;background:var(--bg-elev2);overflow:hidden}.fc-pb i{display:block;height:100%;border-radius:5px}
.fc-gb{position:relative;height:14px;border-radius:5px;background:var(--bg-elev2);margin:4px 0 18px}.fc-gb i{position:absolute;left:0;top:0;bottom:0;border-radius:5px}.fc-gb em{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--text);border-radius:1px}.fc-gb em::after{content:attr(data-t);position:absolute;bottom:-17px;left:50%;transform:translateX(-50%);font-size:10.5px;font-style:normal;color:var(--text);white-space:nowrap;font-weight:700}
.fc-cmp{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:7px 8px;font-size:12px;color:var(--text-dim)}.fc-cmp span{white-space:nowrap}.fc-cmp .cb{height:12px;border-radius:4px;background:var(--bg-elev2);overflow:hidden}.fc-cmp .cb i{display:block;height:100%;border-radius:4px}.fc-cmp b{text-align:right;color:var(--text);font-variant-numeric:tabular-nums}
.fc-tag{display:inline-flex;align-items:center;padding:1px 8px;border-radius:999px;font-size:11.5px;font-weight:800}.fc-tag.ok{background:color-mix(in srgb,var(--fc-y) 15%,transparent);color:var(--fc-y)}.fc-tag.warn{background:color-mix(in srgb,var(--fc-w) 16%,transparent);color:var(--fc-w)}.fc-tag.bad{background:color-mix(in srgb,var(--fc-n) 14%,transparent);color:var(--fc-n)}
.fc-g2{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:14px;margin-bottom:14px}
.fc-hmw{overflow-x:auto;overflow-y:hidden}.fc-hm{display:grid;gap:3px;align-items:center;min-width:520px;padding:0 18px 2px 0}.fc-hm .rn{font-size:12.5px;font-weight:600;padding-right:8px;white-space:nowrap}.fc-hm .c{height:22px;border-radius:4px}.fc-hm .dl{font-size:10.5px;color:var(--text-dim);text-align:center;height:16px;white-space:nowrap}
.fc-hlg{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-dim);margin-top:12px;flex-wrap:wrap}.fc-hlg i{display:inline-block;width:18px;height:10px;border-radius:3px}
.fc-stk{display:flex;height:12px;border-radius:6px;background:var(--bg-elev2);overflow:hidden;gap:2px}.fc-stk i{display:block;height:100%}
.fc i.y{background:var(--fc-y)}.fc i.w{background:var(--accent,#2563eb)}.fc i.p{background:var(--border-strong,#cbd5e1)}.fc i.n{background:var(--fc-n)}.fc i.a{background:color-mix(in srgb,var(--accent,#2563eb) 30%,transparent)}.fc i.o{background:var(--accent,#2563eb)}
.fc-lg{display:flex;gap:6px 16px;flex-wrap:wrap;font-size:12.5px;color:var(--text-dim)}.fc-lg span{display:inline-flex;align-items:center;gap:6px}.fc-lg i{width:10px;height:10px;border-radius:3px}.fc-lg b{color:var(--text);font-variant-numeric:tabular-nums}
.fc-card{background:var(--bg-elev);border:1px solid var(--border);border-radius:14px;padding:18px 20px;margin-bottom:14px;box-shadow:0 1px 2px rgba(15,23,42,.04)}.fc-ch{display:flex;align-items:baseline;gap:10px;margin-bottom:14px;flex-wrap:wrap}.fc-ch b{font-size:15px;font-weight:800}
.fc-b{display:inline-flex;font-size:11.5px;font-weight:800;padding:1px 9px;border-radius:99px;background:var(--bg-elev2);color:var(--text-dim);white-space:nowrap}.fc-b.y{background:color-mix(in srgb,var(--fc-y) 15%,transparent);color:var(--fc-y)}.fc-b.w{background:color-mix(in srgb,var(--accent,#2563eb) 14%,transparent);color:var(--accent,#2563eb)}
.fc-gw{overflow-x:auto}.fc-gt{display:grid;min-width:900px;font-size:12.5px}
.fc-gt>div{padding:9px 8px;border-bottom:1px solid color-mix(in srgb,var(--border) 70%,transparent);min-width:0}.fc-gt .h{font-size:11.5px;font-weight:700;color:var(--text-dim);background:var(--bg-elev2);border-bottom:1px solid var(--border);display:flex;flex-direction:column;justify-content:center}.fc-gt .h:first-child{border-radius:8px 0 0 8px}.fc-gt .h:last-of-type{border-radius:0}.fc-gt .h.hc{text-align:center;align-items:center;padding:6px 2px;line-height:1.3}.fc-gt .h em{font-style:normal;font-weight:500;font-size:10px;white-space:nowrap}
.fc-gt .t b{display:block;font-size:13px;font-weight:700;line-height:1.4}.fc-gt .t em{font-style:normal;color:var(--text-dim);font-size:12px}
.fc-gt .c{padding:9px 2px;display:flex;align-items:center}.fc-gt .c::before{content:"";display:block;width:100%;height:16px;border-radius:4px;background:color-mix(in srgb,var(--text-dim) 7%,transparent)}.fc-gt .c.on::before{background:var(--accent,#2563eb)}
.fc-gt .x{line-height:1.55;color:var(--text);padding-left:14px}
.fc-nt{display:grid;gap:2px;margin-top:12px;font-size:12px;color:var(--text-dim)}
.fc-ct{display:grid;grid-template-columns:auto minmax(0,1fr) repeat(4,minmax(74px,auto));font-size:13px}.fc-ct .h{font-size:11.5px;font-weight:700;color:var(--text-dim);padding:0 10px 8px;border-bottom:1px solid var(--border)}.fc-ct .r{text-align:right}
.fc-ct .row{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:subgrid;grid-column:1/-1;align-items:center;border-bottom:1px solid color-mix(in srgb,var(--border) 70%,transparent);padding:11px 0}.fc-ct .row:hover{background:var(--bg-elev2)}.fc-ct .row:last-child{border-bottom:0}
.fc .no{font-size:12px;font-weight:800;color:var(--accent,#2563eb);min-width:38px;padding:0 10px;white-space:nowrap;font-variant-numeric:tabular-nums}
.fc-ct .m{min-width:0;padding:0 10px;display:grid;gap:4px}.fc-ct .m b{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fc-ct .m em{font-style:normal;font-size:12px;color:var(--text-dim);display:flex;gap:8px;align-items:center}
.fc-ct .bar{display:grid;gap:2px;max-width:520px}.fc-ct .bar i{display:block;height:5px;border-radius:3px;min-width:2px;background:color-mix(in srgb,var(--accent,#2563eb) 30%,transparent)}.fc-ct .bar i.o{background:var(--accent,#2563eb)}.fc-ct .bar i[style*="width:0%"]{visibility:hidden}
.fc-ct .rf{font-size:12px;color:var(--text-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fc-ct .cv{text-align:right;padding:0 10px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}.fc-ct .cv.y{color:var(--fc-y)}.fc-ct .cv.n{color:var(--fc-n)}
.fc-dt{border:1px solid var(--border);border-radius:14px;background:var(--bg-elev);margin-bottom:10px}.fc-dt summary{cursor:pointer;padding:14px 20px;display:flex;align-items:baseline;gap:10px;list-style:none}.fc-dt summary::-webkit-details-marker{display:none}.fc-dt summary::before{content:"▸";color:var(--text-dim);font-size:12px}.fc-dt[open] summary::before{content:"▾"}.fc-dt summary b{font-size:14.5px;font-weight:800}
.fc-wg{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px;padding:0 16px 16px}.fc-wg.one{grid-template-columns:minmax(0,1fr)}.fc-wg.one .fc-wc{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));column-gap:16px}
.fc-wc{border:1px solid var(--border);border-radius:12px;padding:6px 6px 8px;min-width:0}.fc-wh{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;padding:8px 10px 10px;border-bottom:1px solid var(--border);margin-bottom:4px}.fc-wh div{display:grid}.fc-wh b{font-size:14px;font-weight:800}
.fc-it{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:start;gap:2px;width:100%;padding:8px 6px;border-radius:8px}.fc-it:hover{background:var(--bg-elev2)}.fc-it .no{padding:1px 8px 0 4px;min-width:34px}
.fc-it b{display:block;font-size:13px;font-weight:700;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.fc-it em{font-style:normal;font-size:12px;color:var(--text-dim);line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.fc-dl{display:grid;grid-template-columns:120px minmax(0,1fr);gap:0;margin:8px 0 4px;font-size:13.5px}.fc-dl dt{color:var(--text-dim);font-size:12.5px;font-weight:700;padding:10px 0;border-bottom:1px solid color-mix(in srgb,var(--border) 70%,transparent)}.fc-dl dd{margin:0;padding:10px 0;line-height:1.65;white-space:pre-wrap;word-break:break-word;border-bottom:1px solid color-mix(in srgb,var(--border) 70%,transparent)}
@media(max-width:1100px){.fc-ks{grid-template-columns:repeat(2,minmax(0,1fr))}.fc-ks.f{grid-template-columns:repeat(2,minmax(0,1fr))}.fc-ks.f .fc-k:last-child{grid-column:1/-1}.fc-g2{grid-template-columns:minmax(0,1fr)}}
@media(max-width:640px){.fc-ks,.fc-ks.f{grid-template-columns:minmax(0,1fr)}.fc-st{margin-left:0;width:100%}.fc-ct{grid-template-columns:auto minmax(0,1fr) auto auto}.fc-ct .h:nth-child(n+5),.fc-ct .cv.y,.fc-ct .cv.n{display:none}.fc-wg,.fc-wg.one .fc-wc{grid-template-columns:minmax(0,1fr)}.fc-pk select{font-size:15px}}
.fc-wph{background:var(--bg-elev);border:1px solid var(--border);border-radius:14px;padding:22px 24px;margin-bottom:14px;box-shadow:0 1px 2px rgba(15,23,42,.04)}.fc-wph h2{font-size:22px;font-weight:800;letter-spacing:-.02em;margin:0 0 8px}.fc-wph p{margin:0;font-size:14px;line-height:1.7;color:var(--text-dim);max-width:980px}
.fc-wph .mt{display:flex;gap:6px 22px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid var(--border);font-size:12.5px;color:var(--text-dim)}.fc-wph .mt b{color:var(--text);font-weight:600;margin-left:4px}
.fc-wpl{display:grid;grid-template-columns:228px minmax(0,1fr);gap:18px;align-items:start}
.fc-wpn{position:sticky;top:72px;background:var(--bg-elev);border:1px solid var(--border);border-radius:14px;padding:8px;display:grid;gap:1px}.fc-wpn .nh{font-size:12px;font-weight:700;color:var(--text-dim);padding:8px 10px 6px;display:flex;justify-content:space-between}.fc-wpn .nh span{font-weight:500}
.fc-wpn button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:24px minmax(0,1fr);gap:6px;align-items:baseline;padding:7px 10px;border-radius:8px;font-size:13px;line-height:1.4;color:var(--text-dim)}.fc-wpn button i{font-style:normal;font-size:11.5px;font-weight:700;font-variant-numeric:tabular-nums}
.fc-wpn button:hover{background:var(--bg-elev2);color:var(--text)}.fc-wpn button.on{background:color-mix(in srgb,var(--accent,#2563eb) 12%,transparent);color:var(--accent,#2563eb);font-weight:700}.fc-wpn button:focus-visible{outline:2px solid var(--accent,#2563eb);outline-offset:-2px}
.fc-wp{min-width:0;font-size:14px;line-height:1.7;scroll-margin-top:72px;overflow-wrap:anywhere;--navy:var(--text);--navy2:var(--accent,#2563eb);--ink:var(--text);--sub:var(--text-dim);--line:var(--border);--card:var(--bg-elev);--blue:var(--accent,#2563eb);--green:var(--success,#16a34a);--amber:var(--warning,#d97706);--red:var(--danger,#dc2626);--gray:var(--text-dim);--violet:#7c5cd6;
 --blueBg:color-mix(in srgb,var(--blue) 13%,transparent);--greenBg:color-mix(in srgb,var(--green) 14%,transparent);--amberBg:color-mix(in srgb,var(--amber) 15%,transparent);--redBg:color-mix(in srgb,var(--red) 12%,transparent);--violetBg:color-mix(in srgb,var(--violet) 14%,transparent);--grayBg:var(--bg-elev2)}
.fc-wpt{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 12px;align-items:baseline;margin-bottom:16px}.fc-wpt>span{font-size:13px;font-weight:800;color:var(--accent,#2563eb);letter-spacing:.06em}.fc-wpt h2{font-size:21px;font-weight:800;letter-spacing:-.02em;margin:0}.fc-wpt p{grid-column:2;margin:0;color:var(--text-dim);font-size:13.5px}
.fc-wpf{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:22px}
.fc-wp .wp-card{background:var(--bg-elev);border:1px solid var(--border);border-radius:14px;padding:20px 22px;box-shadow:0 1px 2px rgba(15,23,42,.04);min-width:0}.fc-wp .wp-card+.wp-card{margin-top:14px}
.fc-wp .wp-grid2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}.fc-wp .wp-grid3,.fc-wp .wp-three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.fc-wp .wp-three{margin-top:14px}.fc-wp .wp-road{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.fc-wp .wp-grid2+.wp-card,.fc-wp .wp-grid3+.wp-card,.fc-wp .wp-three+.wp-card,.fc-wp .wp-road+.wp-card{margin-top:14px}.fc-wp .wp-three .wp-card,.fc-wp .wp-road .wp-card{padding:18px 20px;margin-top:0}
.fc-wp .wp-ic{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;margin-bottom:10px}.fc-wp .wp-ic svg{width:19px;height:19px}
.fc-wp h3{font-size:15.5px;font-weight:800;margin:0 0 10px;color:var(--text);letter-spacing:-.01em}.fc-wp h4{font-size:14px;font-weight:800;margin:22px 0 8px;color:var(--text);display:flex;align-items:center;gap:8px}.fc-wp h4::before{content:"";width:4px;height:14px;border-radius:2px;background:var(--accent,#2563eb);flex:0 0 auto}.fc-wp h5{margin:2px 0 8px;font-size:14.5px;font-weight:800}
.fc-wp p{margin:6px 0}.fc-wp ul,.fc-wp ol{margin:4px 0;padding-left:18px}.fc-wp li{margin:3px 0}.fc-wp a{color:var(--accent,#2563eb)}
.fc-wp .wp-muted{color:var(--text-dim)}.fc-wp .wp-small{font-size:12.8px}.fc-wp .wp-note{font-size:12.5px;color:var(--text-dim);margin-top:10px}
.fc-wp .wp-pill{display:inline-block;font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:999px;vertical-align:middle;white-space:nowrap;line-height:1.5}.fc-wp .wp-p-done{background:var(--greenBg);color:var(--green)}.fc-wp .wp-p-prog{background:var(--blueBg);color:var(--blue)}.fc-wp .wp-p-plan{background:var(--amberBg);color:var(--amber)}.fc-wp .wp-p-risk{background:var(--redBg);color:var(--red)}.fc-wp .wp-p-gray{background:var(--grayBg);color:var(--text-dim)}.fc-wp .wp-p-est{background:var(--violetBg);color:var(--violet)}.fc-wp .wp-p-int{background:var(--text);color:var(--bg-elev)}
.fc-wp .wp-sum-key{border:1px solid var(--border);border-left:4px solid var(--accent,#2563eb);background:var(--bg-elev);border-radius:0 12px 12px 0;padding:16px 20px;font-size:14.5px}
.fc-wp table{width:100%;border-collapse:collapse;font-size:13px;background:transparent;margin:0}.fc-wp th{position:static;background:var(--bg-elev2);color:var(--text);font-weight:700;font-size:12.5px;text-align:left;padding:8px 10px;border:0;border-bottom:1px solid var(--border);vertical-align:bottom;text-transform:none;letter-spacing:0}
.fc-wp td{padding:8px 10px;border:0;border-bottom:1px solid color-mix(in srgb,var(--border) 70%,transparent);vertical-align:top;color:var(--text)}.fc-wp tr:last-child>td{border-bottom:0}
.fc-wp .wp-num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.fc-wp td.wp-c,.fc-wp th.wp-c{text-align:center}.fc-wp .wp-d{color:var(--accent,#2563eb);font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.fc-wp table.wp-kvt th{width:130px;vertical-align:top}.fc-wp table.wp-dense{font-size:12.6px}.fc-wp table.wp-dense td,.fc-wp table.wp-dense th{padding:6px 8px}.fc-wp tr.wp-grp td{background:var(--bg-elev2);font-weight:800;font-size:12.5px;letter-spacing:.03em}.fc-wp tr.wp-sum td{font-weight:800;background:var(--bg-elev2)}
.fc-wp .wp-chain{display:flex;align-items:stretch;margin:6px 0 4px;flex-wrap:wrap}.fc-wp .wp-chain .wp-n{flex:1;min-width:110px;background:var(--grayBg);border-radius:10px;padding:12px 14px;font-size:13px}.fc-wp .wp-chain .wp-n b{display:block;font-size:13.5px;margin-bottom:2px}.fc-wp .wp-chain .wp-ar{width:26px;display:grid;place-items:center;color:var(--text-dim);font-weight:800}
.fc-wp .wp-chain .wp-n.wp-bad{background:var(--redBg)}.fc-wp .wp-chain .wp-n.wp-bad b{color:var(--red)}.fc-wp .wp-chain .wp-n.wp-ok{background:var(--greenBg)}.fc-wp .wp-chain .wp-n.wp-ok b{color:var(--green)}
.fc-wp .wp-stream-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:1px solid var(--border);padding-bottom:10px;margin-bottom:14px}.fc-wp .wp-ttl{font-size:16.5px;font-weight:800}.fc-wp .wp-items{font-size:12.5px;color:var(--text-dim);margin-top:2px}
.fc-wp .wp-box{border-radius:10px;padding:12px 16px;margin:10px 0;font-size:13.5px}.fc-wp .wp-box.wp-info{background:var(--blueBg)}.fc-wp .wp-box.wp-warn{background:var(--amberBg)}.fc-wp .wp-box.wp-risk{background:var(--redBg)}.fc-wp .wp-box.wp-est{background:var(--violetBg)}.fc-wp .wp-box.wp-int{background:var(--bg-elev2);border:1px dashed var(--border-strong,var(--border))}.fc-wp .wp-box b.wp-t{display:block;margin-bottom:4px}
.fc-wp .wp-cost-row{display:grid;grid-template-columns:150px minmax(0,1fr) 150px;align-items:center;gap:14px;margin:12px 0}.fc-wp .wp-bar{height:22px;background:var(--grayBg);border-radius:7px;overflow:hidden;display:flex}.fc-wp .wp-bar span{display:block;height:100%}.fc-wp .wp-val{text-align:right;font-weight:800;font-variant-numeric:tabular-nums}
.fc-wp .wp-bond,.fc-wp .wp-axis{display:grid;grid-template-columns:190px minmax(0,1fr) 92px;gap:14px;align-items:center}.fc-wp .wp-bond{margin:9px 0;font-size:13.5px}.fc-wp .wp-track{position:relative;height:12px;background:var(--grayBg);border-radius:6px}.fc-wp .wp-fill{position:absolute;left:0;top:0;height:100%;border-radius:6px}.fc-wp .wp-dd{text-align:right;font-weight:800;font-variant-numeric:tabular-nums}
.fc-wp .wp-axis{font-size:11.5px;color:var(--text-dim)}.fc-wp .wp-ticks{display:flex;justify-content:space-between}.fc-wp .wp-when{font-size:12px;font-weight:800;color:var(--accent,#2563eb);letter-spacing:.04em}
.fc-wp .wp-dec{display:grid;grid-template-columns:34px minmax(0,1fr);gap:12px;padding:14px 0;border-bottom:1px solid color-mix(in srgb,var(--border) 70%,transparent)}.fc-wp .wp-dec:last-child{border-bottom:0}.fc-wp .wp-dec>.wp-n{width:28px;height:28px;border-radius:8px;background:var(--accent,#2563eb);color:#fff;display:grid;place-items:center;font-weight:800;font-size:13px}.fc-wp .wp-q{font-weight:700}
.fc-wp dl.wp-gl{display:grid;grid-template-columns:170px minmax(0,1fr);gap:8px 16px;margin:0;font-size:13.5px}.fc-wp dl.wp-gl dt{font-weight:700}.fc-wp dl.wp-gl dd{margin:0}
@media(max-width:1100px){.fc-wpl{grid-template-columns:minmax(0,1fr)}.fc-wpn{position:static;display:flex;flex-wrap:wrap;gap:4px}.fc-wpn .nh{width:100%}.fc-wpn button{display:inline-flex;border:1px solid var(--border);border-radius:99px;padding:5px 12px}.fc-wp .wp-road{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:880px){.fc-wp .wp-grid2,.fc-wp .wp-grid3,.fc-wp .wp-three,.fc-wp .wp-road{grid-template-columns:minmax(0,1fr)}.fc-wp .wp-cost-row,.fc-wp .wp-bond,.fc-wp .wp-axis{grid-template-columns:110px minmax(0,1fr) 84px}.fc-wp dl.wp-gl{grid-template-columns:minmax(0,1fr)}.fc-wp .wp-card{padding:16px;overflow-x:auto}.fc-tabs button{padding:10px 12px}}
`;document.head.appendChild(st);
})();
