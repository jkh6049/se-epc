// ===================== 사업구도 · 자금 흐름 도식 (2026-12-24) =====================
// 전무 요청(12/23 건호 전달): 개요서가 글·표뿐이라 계약 구도·하도급 관계·돈의 흐름이 한눈에 안 들어옴 → 개요서 다음 장에 도식 한 페이지
// 12/24 건호 결정: 개요서 2쪽 + Deal Sheet '계약 구도' 화면에도 같은 그림 · 당사자는 지금 있는 데이터만(새 입력 없음) · 자금 흐름은 월별 수금·지급 시간표까지
//  데이터 = Deal Sheet 값 그대로 (발주처·원청·업체 계약·회차) — 여기서 따로 저장하는 값 없음
//  화면에서는 월별 시간표를 빼고 그림 + 손익 띠만 (월별 흐름은 '3 수익 구조'의 자금 흐름과 겹치므로)
(function(){
"use strict";
const N=v=>Math.round(Number(v)||0).toLocaleString("ko-KR");
const E=v=>{v=Number(v)||0;const a=Math.abs(v);return a>=1e8?(v/1e8).toFixed(2)+"억":a>=1e4?Math.round(v/1e4).toLocaleString("ko-KR")+"만":N(v)};
const E1=v=>{v=(Number(v)||0)/1e8;const a=Math.abs(v);return a>=100?v.toFixed(0):a>=10?v.toFixed(1):v.toFixed(2)};
const pc=(v,b)=>b?(v/b*100).toFixed(1)+"%":"";
const MAXCOL=4;

function model(p){const c=ds117Pl(p),X=p.xl66||{},T=X.terms||{},O=X.ov||{};
 const owner=String(p.owner63||"").trim(),client=String(p.client||"").trim();
 let subs=c.sl.map(s=>{let t="";try{t=termsTxt64(rounds64(p.id,"지급",s.id))}catch(e){}
  return{name:subName(s)||"(업체 미정)",cat:String(s.xcat66||s.field||"기타").trim()||"기타",scope:s.scope||"",amt:Number(s.amount)||0,st:s.cst||(s.cdate?"계약완료":"계약 전"),terms:t}});
 if(c.est)subs=["기자재","외주비"].filter(k=>Number((c.sim.cats||{})[k])>0).map(k=>({name:"업체 계약 전",cat:k,scope:"실행예산 시뮬레이션"+(c.sim.name?" ("+c.sim.name+")":""),amt:Number(c.sim.cats[k]),st:"견적",terms:"",est:true}));
 const gm=new Map();subs.forEach(s=>{if(!gm.has(s.cat))gm.set(s.cat,[]);gm.get(s.cat).push(s)});
 let groups=[...gm].map(([cat,l])=>({cat,l:l.sort((a,b)=>b.amt-a.amt),sum:l.reduce((t,s)=>t+s.amt,0)}));
 if(groups.length>MAXCOL){const by=groups.slice().sort((a,b)=>b.sum-a.sum),keep=new Set(by.slice(0,MAXCOL-1)),rest=groups.filter(g=>!keep.has(g));
  groups=groups.filter(g=>keep.has(g)).concat([{cat:"그 밖",l:rest.flatMap(g=>g.l.map(s=>Object.assign({tag:g.cat},s))).sort((a,b)=>b.amt-a.amt),sum:rest.reduce((t,g)=>t+g.sum,0)}])}
 let tin="";try{tin=termsTxt64(rounds64(p.id,"수금"))}catch(e){}
 let noR=0,noRA=0;if(!c.est)c.sl.forEach(s=>{const a=Number(s.amount)||0;let n=0;try{n=rounds64(p.id,"지급",s.id).length}catch(e){}if(a&&!n){noR++;noRA+=a}});
 return{c,owner,client,split:!!owner&&owner!==client,groups,nSub:subs.filter(s=>!s.est).length,miss:subs.filter(s=>!s.est&&!s.amt).length,noR,noRA,tin:tin||T.in||"",fund:O.fund==="해당 없음"?"":O.fund||"",burden:T.burden||"",struct:p.struct63||""}}

// ---- 달 축 (월별 수금·지급 차트와 주요 일정 띠가 같이 씀) — 18개월을 넘으면 분기로 묶음
const ymOf=d=>/^\d{4}-\d{2}/.test(String(d||""))?String(d).slice(0,7):"";
function axis(keys){keys=[...new Set(keys.filter(Boolean))].sort();let rows=[];if(!keys.length)return rows;
 let[a,b]=keys[0].split("-").map(Number);const[ea,eb]=keys[keys.length-1].split("-").map(Number);
 for(let g=0;g<360;g++){rows.push({k:a+"-"+String(b).padStart(2,"0"),i:0,o:0,pl:0});if(a===ea&&b===eb)break;b++;if(b>12){b=1;a++}}
 const now=kstIso(new Date().toISOString()).slice(0,7);
 if(rows.length>18){const q=new Map();rows.forEach(r=>{const[y,mo]=r.k.split("-").map(Number),k=y+"-Q"+Math.ceil(mo/3);if(!q.has(k))q.set(k,{k,l:String(y).slice(2)+"."+Math.ceil(mo/3)+"Q",i:0,o:0,pl:0,now:false});if(r.k===now)q.get(k).now=true});rows=[...q.values()];rows.q=true}
 else rows.forEach(r=>{r.l=r.k.slice(2).replace("-",".");r.now=r.k===now});
 return rows}
function rowOf(rows,ym){if(!ym)return-1;const[y,mo]=ym.split("-").map(Number),k=rows.q?y+"-Q"+Math.ceil(mo/3):ym;return rows.findIndex(r=>r.k===k)}
// ---- 월별 수금·지급 (회차 예정일 기준 · 수금은 공급가 환산) · extra = 일정 띠에 맞춰 넓힐 달
function months(p,extra){const all=payments.filter(y=>y.projectId===p.id&&(y.dir==="수금"||y.dir==="지급")&&Number(y.amount));if(!all.length)return null;
 const rows=axis(all.map(y=>ymOf(effDate64(y))).concat(extra||[])),none={k:"미정",l:"일정 미정",i:0,o:0,pl:0};
 all.forEach(y=>{const i=rowOf(rows,ymOf(effDate64(y))),r=i<0?none:rows[i],v=y.dir==="수금"?sup64(p,y):Number(y.amount);r[y.dir==="수금"?"i":"o"]+=v;if(y.status!=="완료")r.pl+=v});
 if(none.i||none.o)rows.push(none);
 let cum=0,low=null;rows.forEach(r=>{cum+=r.i-r.o;r.cum=cum;if(cum<0&&(!low||cum<low.cum))low=r});
 return{rows,tin:rows.reduce((t,r)=>t+r.i,0),tout:rows.reduce((t,r)=>t+r.o,0),low,vat:vatIn64(p)}}

// ---- 주요 일정 띠 (12/24 건호: 2쪽 아래 빈 곳) — 단계별 마일스톤 기간 + 계약·착공·준공·계통연계 세로선 · 아래 월별 차트와 같은 달 축
const isD=d=>/^\d{4}-\d{2}-\d{2}/.test(String(d||""));
function sched(p){const O=(p.xl66||{}).ov||{},td=kstIso(new Date().toISOString()).slice(0,10);
 const marks=[["계약",p.contractDate],["착공",O.start],["준공",p.deadline],["계통연계",p.codDate]].filter(x=>isD(x[1])).map(x=>({l:x[0],d:String(x[1]).slice(0,10)}));
 const ms=milestones.filter(m=>m.projectId===p.id&&m.status!=="해당없음");
 const bars=PIPE48.map(s=>{const l=ms.filter(m=>m.stage===s.k).map(m=>({d:String(m.status==="완료"?(m.doneDate||m.planDate||""):(m.planDate||"")).slice(0,10),done:m.status==="완료"})).filter(x=>isD(x.d));if(!l.length)return null;
  const ds=l.map(x=>x.d).sort(),dn=l.filter(x=>x.done).length;return{l:s.l,a:ds[0],b:ds[ds.length-1],n:l.length,dn,st:dn===l.length?"d":(dn||ds[0]<=td)?"c":"f",late:l.some(x=>!x.done&&x.d<td)}}).filter(Boolean);
 return{marks,bars,td,keys:marks.map(m=>m.d).concat(bars.flatMap(b=>[b.a,b.b])).map(ymOf)}}
function schedHtml(S,rows){if(!S.marks.length&&!S.bars.length)return"";const n=rows.length,W=720,L=6,bw=(W-L*2)/n,top=28,rh=20,H=top+Math.max(1,S.bars.length)*rh+22;
 const x=d=>{const i=rowOf(rows,ymOf(d));if(i<0)return null;const[y,mo,da]=d.split("-").map(Number),dim=new Date(y,mo,0).getDate(),f=(da-1)/dim;return L+(i+(rows.q?((mo-1)%3+f)/3:f))*bw};
 const F=v=>v.toFixed(1),step=n>14?2:1;
 const grid=rows.map((r,i)=>`<line class="g" x1="${F(L+bw*i)}" x2="${F(L+bw*i)}" y1="${top-4}" y2="${H-20}"/>${i%step===0?`<text class="m${r.now?" on":""}" x="${F(L+bw*i+bw/2)}" y="${H-7}" text-anchor="middle">${esc(r.l)}</text>`:""}`).join("");
 const bars=S.bars.map((b,i)=>{const x1=x(b.a),x2=x(b.b);if(x1==null||x2==null)return"";const w=Math.max(5,x2-x1),y=top+i*rh,after=x1+w<W-170;
  return`<rect class="b ${b.st}${b.late?" late":""}" x="${F(x1)}" y="${y}" width="${F(w)}" height="9" rx="3"/><text class="bl" x="${F(after?x1+w+5:x1-5)}" y="${y+8}" text-anchor="${after?"start":"end"}">${esc(b.l)} ${b.dn}/${b.n}${b.late?" · 지연":""}</text>`}).join("");
 const tx=x(S.td),today=tx==null?"":`<line class="td" x1="${F(tx)}" x2="${F(tx)}" y1="${top-6}" y2="${H-20}"/>`;
 const marks=S.marks.map((m,i)=>{const mx=x(m.d);if(mx==null)return"";const lx=Math.min(W-34,Math.max(34,mx));return`<line class="mk" x1="${F(mx)}" x2="${F(mx)}" y1="${i%2?20:10}" y2="${H-20}"/><text class="ml" x="${F(lx)}" y="${i%2?18:8}" text-anchor="middle">${m.l} ${m.d.slice(2).replace(/-/g,".")}</text>`}).join("");
 return`<div class="st9-blk"><div class="st9-h"><b>주요 일정</b><span>단계별 마일스톤 기간(첫 일정 ~ 마지막 일정) · 숫자 = 완료/전체 · 세로 점선 = 계약·착공·준공·계통연계${today?" · 붉은 선 = 오늘":""} · 아래 월별 수금·지급과 같은 달 축</span></div>
 <svg class="st9-svg st9-sc" viewBox="0 0 ${W} ${H}" role="img" aria-label="주요 일정">${grid}${bars}${today}${marks}</svg>
 <div class="st9-lg"><span><i class="pf"></i>완료</span><span><i class="in"></i>진행</span><span><i class="ft"></i>예정</span>${S.bars.length?"":`<span>마일스톤 일정 미입력 — 주요 날짜만 표시</span>`}</div></div>`}

function cfSvg(M){const R=M.rows,n=R.length,W=720,H=240,L=6,top=20,bot=38,bw=(W-L*2)/n,lab=n<=14;
 const max=Math.max(1,...R.map(r=>Math.max(r.i,r.o,r.cum))),min=Math.min(0,...R.map(r=>r.cum)),y=v=>top+(max-v)/(max-min)*(H-top-bot),y0=y(0);
 const w=Math.min(26,bw*.3),cx=i=>L+bw*i+bw/2;
 const bar=(x,v,cls)=>v>0?`<rect class="${cls}" x="${x.toFixed(1)}" y="${y(v).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(1,y0-y(v)).toFixed(1)}" rx="2.5"/>`:"";
 const tx=(x,v,cls)=>lab&&v>0?`<text class="v ${cls}" x="${x.toFixed(1)}" y="${(y(v)-3).toFixed(1)}" text-anchor="middle">${E1(v)}</text>`:"";
 const pts=R.map((r,i)=>[cx(i),y(r.cum)]);
 const path=pts.map((q,i)=>{if(!i)return`M${q[0].toFixed(1)},${q[1].toFixed(1)}`;const a=pts[i-1],mx=(a[0]+q[0])/2;return`C${mx.toFixed(1)},${a[1].toFixed(1)} ${mx.toFixed(1)},${q[1].toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}`}).join("");
 return`<svg class="st9-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="월별 수금·지급과 누적 자금">
 ${R.map((r,i)=>r.now?`<rect class="now" x="${(L+bw*i).toFixed(1)}" y="${top-8}" width="${bw.toFixed(1)}" height="${H-top-bot+12}" rx="4"/>`:"").join("")}
 <line class="ax" x1="${L}" x2="${W-L}" y1="${y0.toFixed(1)}" y2="${y0.toFixed(1)}"/>
 ${R.map((r,i)=>bar(cx(i)-w-1.5,r.i,"in")+bar(cx(i)+1.5,r.o,"out")+tx(cx(i)-w/2-1.5,r.i,"in")+tx(cx(i)+w/2+1.5,r.o,"out")).join("")}
 <path class="cum" d="${path}"/>${pts.map((q,i)=>`<circle class="cd${R[i].cum<0?" neg":""}" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.6"/>`).join("")}
 ${R.map((r,i)=>`<text class="m${r.now?" on":""}" x="${cx(i).toFixed(1)}" y="${H-bot+14}" text-anchor="middle">${esc(r.l)}</text>${lab?`<text class="c${r.cum<0?" neg":""}" x="${cx(i).toFixed(1)}" y="${H-bot+28}" text-anchor="middle">${r.cum<0?"−":""}${E1(Math.abs(r.cum))}</text>`:""}`).join("")}
 </svg>`}

function cfHtml(M,m){
 if(!M)return`<div class="st9-blk"><div class="st9-h"><b>월별 수금 · 지급</b></div><div class="st9-em">수금·지급 회차 미입력 — Deal Sheet '2 계약 구도'에서 회차(금액·예정일)를 넣으면 월별 흐름이 그려집니다</div></div>`;
 return`<div class="st9-blk"><div class="st9-h"><b>월별 수금 · 지급</b><span>억원 · ${M.vat?"수금은 VAT 제외 공급가 환산":"VAT 별도"} · 회차 예정일 기준(완료 건은 실적일) · 막대 아래 숫자 = 누적(수금 − 지급)</span></div>
 ${cfSvg(M)}
 <div class="st9-lg"><span><i class="in"></i>수금 <b>${E(M.tin)}</b></span><span><i class="out"></i>지급 <b>${E(M.tout)}</b></span><span><i class="cum"></i>누적(수금 − 지급)</span>
 <span class="r">${M.low?`최대 자금 부담 <b class="neg">${E(M.low.cum)}</b> (${esc(M.low.l)})`:"누적이 음(−)이 되는 구간 없음"}</span></div>
 ${m&&m.noR?`<div class="st9-wn">지급 회차 미입력 ${m.noR}곳 (${E(m.noRA)}) — 지급 막대·누적에 빠져 있어 실제 자금 부담은 더 큼</div>`:""}</div>`}

function plHtml(c){const sell=c.sell;if(!sell)return"";const pf=Math.max(0,c.pf),tot=Math.max(sell,c.buy+c.dc+pf)||1,seg=[["buy","매입",c.buy],["dc","기타 직접비",c.dc],["pf","예상 이익",c.pf]];
 return`<div class="st9-blk"><div class="st9-h"><b>손익 구조</b><span>원청 계약금액 ${N(sell)}원 = 100% · VAT 별도${c.est?" · 매입은 실행예산 시뮬레이션 기준":""}</span></div>
 <div class="st9-bar">${seg.filter(s=>s[2]>0).map(s=>`<i class="${s[0]}" style="width:${(s[2]/tot*100).toFixed(2)}%"></i>`).join("")}</div>
 <div class="st9-lg">${seg.map(s=>`<span><i class="${s[0]}"></i>${s[1]} <b class="${s[0]==="pf"&&s[2]<0?"neg":""}">${E(s[2])}</b> ${pc(s[2],sell)}</span>`).join("")}</div></div>`}

const arrow=(t,sub)=>`<div class="st9-a"><div class="st9-al"><b>${t}</b>${sub?`<span>${sub}</span>`:""}</div><i></i></div>`;
function card(s,sell){return`<div class="st9-c${s.est?" est":""}"><div class="st9-cn"><b>${esc(s.name)}</b><em class="${/완료|체결/.test(s.st)?"y":""}">${esc(s.st)}</em></div>
 ${s.scope||s.tag?`<div class="st9-cs">${s.tag?`<u>${esc(s.tag)}</u> `:""}${esc(s.scope)}</div>`:""}
 <div class="st9-ca"><b>${s.amt?E(s.amt):"금액 미정"}</b><span>${s.amt?pc(s.amt,sell):""}</span></div>
 ${s.terms?`<div class="st9-ct">지급 ${esc(s.terms)}</div>`:""}</div>`}

// opt.print = 인쇄(개요서)용 고정 색 · opt.cf = 월별 시간표 포함
function html(p,opt){opt=opt||{};const m=model(p),c=m.c;
 const top=m.split?`<div class="st9-n"><small>발주처 (사업주)</small><b>${esc(m.owner)}</b>${m.fund?`<span>자금 조달 · ${esc(m.fund)}</span>`:""}</div>${arrow("사업 발주","")}<div class="st9-n"><small>원청 (매출 계약)</small><b>${esc(m.client||"미입력")}</b></div>`
  :`<div class="st9-n"><small>발주처 · 원청 (매출 계약)</small><b>${esc(m.client||"미입력")}</b>${m.fund?`<span>자금 조달 · ${esc(m.fund)}</span>`:""}</div>`;
 return`<div class="st9${opt.print?" pr":""}">
 <div class="st9-top">${top}
 ${arrow(`EPC 도급 계약 · ${c.sell?N(c.sell)+"원":"계약금액 미입력"}`,m.tin?"수금 "+esc(m.tin):"수금 조건 미입력")}
 <div class="st9-n me"><small>당사 · EPC 수행</small><b>에스에너지</b>${c.sell?`<span>예상 이익 <strong class="${c.pf<0?"neg":""}">${E(c.pf)}</strong> · 이익률 <strong class="${c.pf<0?"neg":""}">${c.rate.toFixed(1)}%</strong></span>`:""}${m.miss?`<span class="wn">매입 금액 미정 ${m.miss}곳 — 이익은 입력된 계약만 반영</span>`:""}</div>
 ${m.groups.length?`<div class="st9-a nb"><div class="st9-al"><b>하도급 · 구매 · 용역 계약 ${m.nSub?m.nSub+"곳":""} · ${N(c.buy)}원</b><span>매출 대비 ${pc(c.buy,c.sell)||"—"}${c.est?" · 업체 계약 전 (실행예산 시뮬레이션)":""}</span></div></div>`:""}</div>
 ${m.groups.length?`<div class="st9-cols" style="grid-template-columns:repeat(${m.groups.length},minmax(0,1fr))">${m.groups.map(g=>`<div class="st9-col"><div class="st9-cat"><b>${esc(g.cat)}</b><span>${g.l.length}곳 · ${E(g.sum)}</span></div>${g.l.map(s=>card(s,c.sell)).join("")}</div>`).join("")}</div>`
  :`<div class="st9-em">협력업체 계약 미입력 — Deal Sheet '2 계약 구도'에서 업체를 추가하면 그림에 나타납니다</div>`}
 ${c.dc?`<div class="st9-dc">기타 직접비 <b>${E(c.dc)}</b>${p.dcNote63?" · "+esc(p.dcNote63):""} — 업체 계약이 아닌 당사 직접 지출</div>`:""}
 ${plHtml(c)}${opt.cf?(()=>{const S=sched(p),M=months(p,S.keys),rows=M?M.rows:axis(S.keys);return(rows.length?schedHtml(S,rows):"")+cfHtml(M,m)})():""}
 ${opt.cf&&m.burden?`<div class="st9-dc">자금 부담 · ${esc(m.burden)}</div>`:""}</div>`}

const CSS=`
.st9{--l:var(--border-strong,var(--border,#c9ced6));--bg:var(--bg-elev,#fff);--bg2:var(--bg-elev2,#f3f5f8);--tx:var(--text,#111);--dm:var(--text-dim,#5b6472);--ac:var(--accent,#2563eb);--ok:var(--success,#16a34a);--wn:var(--warning,#d97706);--ng:var(--danger,#dc2626);font-size:13px;line-height:1.4;color:var(--tx)}
.st9.pr{--l:#9aa4b2;--bg:#fff;--bg2:#f3f5f8;--tx:#111;--dm:#555;--ac:#1d4ed8;--ok:#15803d;--wn:#b45309;--ng:#b91c1c;font-size:8.4pt}
.st9 *{box-sizing:border-box}.st9 .neg{color:var(--ng)}
.st9-top{display:flex;flex-direction:column;align-items:center}
.st9-n{min-width:17em;max-width:34em;padding:.65em 1.4em;border:1.5px solid var(--l);border-radius:.8em;background:var(--bg);text-align:center;display:grid;gap:.1em;break-inside:avoid}
.st9-n small{font-size:.86em;font-weight:700;color:var(--dm)}.st9-n b{font-size:1.2em;font-weight:800;letter-spacing:-.02em}.st9-n span{font-size:.92em;color:var(--dm)}.st9-n strong{color:var(--tx)}
.st9-n.me{border:2px solid var(--ac);background:color-mix(in srgb,var(--ac) 7%,var(--bg))}.st9-n.me small{color:var(--ac)}
.st9-a{display:flex;flex-direction:column;align-items:center;break-inside:avoid}.st9-a:before,.st9-a .st9-al:after{content:"";display:block;width:0;height:.8em;border-left:1.5px solid var(--l)}
.st9-al{position:relative;display:grid;gap:.05em;text-align:center;padding:.3em 1em;border-radius:.6em;background:var(--bg2);max-width:46em;margin-bottom:.8em}.st9-al:after{position:absolute;left:50%;top:100%}
.st9-al b{font-size:.96em;font-weight:700;font-variant-numeric:tabular-nums}.st9-al span{font-size:.88em;color:var(--dm)}
.st9-a>i{width:0;height:0;border-left:.36em solid transparent;border-right:.36em solid transparent;border-top:.55em solid var(--l);margin-top:-.1em}
.st9-a.nb .st9-al{margin-bottom:.8em}
.st9-cols{display:grid;gap:0 .8em;align-items:start}
.st9-col{position:relative;padding-top:1em;display:grid;gap:.45em;min-width:0}
.st9-col:before{content:"";position:absolute;top:0;left:-.4em;right:-.4em;border-top:1.5px solid var(--l)}.st9-col:first-child:before{left:50%}.st9-col:last-child:before{right:50%}.st9-col:only-child:before{display:none}
.st9-col:after{content:"";position:absolute;top:0;left:50%;height:1em;border-left:1.5px solid var(--l)}
.st9-cat{display:flex;justify-content:space-between;align-items:baseline;gap:.6em;padding:.35em .7em;border-radius:.5em;background:color-mix(in srgb,var(--ac) 10%,var(--bg));break-inside:avoid;break-after:avoid}
.st9-cat b{font-weight:800;color:var(--ac)}.st9-cat span{font-size:.88em;color:var(--dm);font-variant-numeric:tabular-nums;white-space:nowrap}
.st9-c{border:1px solid var(--l);border-radius:.6em;background:var(--bg);padding:.5em .7em;display:grid;gap:.15em;min-width:0;break-inside:avoid}.st9-c.est{border-style:dashed}
.st9-cn{display:flex;justify-content:space-between;align-items:baseline;gap:.5em}.st9-cn b{font-weight:800;min-width:0;overflow-wrap:anywhere}.st9-cn em{font-style:normal;font-size:.82em;font-weight:700;color:var(--wn);white-space:nowrap}.st9-cn em.y{color:var(--ok)}
.st9-cs{font-size:.9em;color:var(--dm);overflow-wrap:anywhere}.st9-cs u{text-decoration:none;font-weight:700;color:var(--ac)}
.st9-ca{display:flex;justify-content:space-between;align-items:baseline;font-variant-numeric:tabular-nums}.st9-ca b{font-size:1.08em;font-weight:800}.st9-ca span{font-size:.88em;color:var(--dm)}
.st9-ct{font-size:.86em;color:var(--dm);border-top:1px dashed var(--l);padding-top:.2em;overflow-wrap:anywhere}
.st9-dc{margin-top:.7em;padding:.4em .8em;border-left:3px solid var(--l);font-size:.92em;color:var(--dm);break-inside:avoid}.st9-dc b{color:var(--tx)}
.st9-n span.wn,.st9-wn{color:var(--wn);font-weight:700}.st9-wn{margin-top:.5em;font-size:.9em}
.st9-em{margin:.6em 0;padding:.9em;border:1px dashed var(--l);border-radius:.6em;text-align:center;font-size:.94em;color:var(--dm)}
.st9-blk{margin-top:1em;padding:.8em 1em;border:1px solid var(--l);border-radius:.8em;background:var(--bg);break-inside:avoid}
.st9-h{display:flex;align-items:baseline;gap:.8em;flex-wrap:wrap;margin-bottom:.5em}.st9-h b{font-size:1.04em;font-weight:800}.st9-h span{font-size:.86em;color:var(--dm)}
.st9-bar{display:flex;height:1.3em;border-radius:.4em;overflow:hidden;background:var(--bg2)}.st9-bar i{display:block;height:100%}.st9-bar i+i{box-shadow:inset 2px 0 0 var(--bg)}
.st9 i.buy{background:#7c8aa5}.st9 i.dc{background:var(--wn)}.st9 i.pf{background:var(--ok)}.st9 i.in{background:var(--ac)}.st9 i.out{background:#e08a3c}.st9 i.cum{background:var(--tx);height:2px!important;border-radius:0!important;margin-bottom:.25em}
.st9-lg{display:flex;flex-wrap:wrap;gap:.3em 1.4em;margin-top:.5em;font-size:.92em;color:var(--dm)}.st9-lg i{display:inline-block;width:.75em;height:.75em;border-radius:.2em;margin-right:.4em;vertical-align:baseline}.st9-lg b{color:var(--tx);font-variant-numeric:tabular-nums}.st9-lg b.neg{color:var(--ng)}.st9-lg .r{margin-left:auto}
.st9-svg{display:block;width:100%;height:auto;overflow:visible}
.st9-svg .ax{stroke:var(--l);stroke-width:1}.st9-svg .in{fill:var(--ac)}.st9-svg .out{fill:#e08a3c}.st9-svg .now{fill:color-mix(in srgb,var(--ac) 8%,transparent)}
.st9-svg .cum{fill:none;stroke:var(--tx);stroke-width:1.8;stroke-linecap:round}.st9-svg .cd{fill:var(--bg);stroke:var(--tx);stroke-width:1.5}.st9-svg .cd.neg{stroke:var(--ng)}
.st9-svg text{font-size:10px;fill:var(--dm);font-variant-numeric:tabular-nums}.st9-svg text.v{font-size:9px}.st9-svg text.v.in{fill:var(--ac)}.st9-svg text.v.out{fill:#c2681d}.st9-svg text.m.on{fill:var(--ac);font-weight:700}.st9-svg text.c{fill:var(--tx);font-weight:700}.st9-svg text.c.neg{fill:var(--ng)}
.st9 i.ft{background:#b8c0cc}.st9-sc .g{stroke:var(--l);stroke-width:.5;opacity:.5}.st9-sc .b.d{fill:var(--ok)}.st9-sc .b.c{fill:var(--ac)}.st9-sc .b.f{fill:#b8c0cc}.st9-sc .b.late{stroke:var(--ng);stroke-width:1.2}
.st9-sc .bl{fill:var(--tx);font-size:9.5px}.st9-sc .mk{stroke:var(--dm);stroke-width:1;stroke-dasharray:3 3}.st9-sc .ml{fill:var(--tx);font-size:9.5px;font-weight:700}.st9-sc .td{stroke:var(--ng);stroke-width:1.2}
.st9-wrap{border:1px solid var(--border);border-radius:12px;background:var(--bg-elev);padding:16px 18px;margin-bottom:14px}
.st9-wh{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:12px}.st9-wh b{font-size:15px;font-weight:800}.st9-wh span{font-size:12px;color:var(--text-dim)}.st9-wh button{margin-left:auto}
/* 좁은 화면에서 한 줄로 쌓기 — 개요서 문서(html.ov-doc)는 제외: 종이 폭이 고정이라 인쇄·PDF도 화면과 같은 가로 배치 (인쇄 때는 폭이 860px 아래로 잡혀 세로로 쌓이던 문제) */
@media(max-width:860px){:root:not(.ov-doc) .st9-cols{grid-template-columns:1fr!important;gap:.8em}:root:not(.ov-doc) .st9-col{padding-top:0}:root:not(.ov-doc) .st9-col:before,:root:not(.ov-doc) .st9-col:after{display:none}:root:not(.ov-doc) .st9-n{min-width:0;width:100%}}
`;
window.st119Css=CSS;
window.st119Html=html;
// 개요서 2쪽 (report.js docHtml 이 붙임)
window.st119Page=function(p,no){return`<div class="pg pg2"><div class="hd"><div><h1>사업구도 및 자금 흐름</h1><div class="s">사업 개요서 붙임 · 문서번호 ${esc(no||"")}</div><div class="s">${esc(p.name)}${p.struct63?" — "+esc(p.struct63):""}</div></div></div>
 ${html(p,{print:true,cf:true})}
 <div class="ft"><span>계약·대금은 위에서 아래로 (발주처 → 원청 → 당사 → 협력업체) · Deal Sheet 계약 구도·회차 입력값에서 자동 생성</span><span>${esc(p.short||p.name)}</span></div></div>
<script>(function(){/* 2쪽 채우기: 내용이 한 장보다 짧으면 그림 글자 크기를 한 장에 맞는 데까지 키움 (최대 1.24배) */function fit(){document.querySelectorAll(".pg2").forEach(function(g){var s=g.querySelector(".st9"),ft=g.querySelector(".ft");if(!s||!ft)return;var lim=268*96/25.4;s.style.fontSize="";var b=parseFloat(getComputedStyle(s).fontSize),ok=false;for(var f=1.24;f>1.001;f-=0.03){s.style.fontSize=(b*f)+"px";var h=ft.getBoundingClientRect().bottom-g.getBoundingClientRect().top-(parseFloat(getComputedStyle(g).paddingTop)||0);if(h<=lim){ok=true;break}}if(!ok)s.style.fontSize=""});
/* 1쪽이 한 장을 조금(8% 이내) 넘으면 꼬리말만 다음 장으로 밀려 빈 장이 생김 → 그만큼만 줄여 한 장에 맞춤 · 더 길면 원래대로 여러 장 */
document.querySelectorAll(".pg:not(.pg2)").forEach(function(g){var ft=g.querySelector(".ft");if(!ft)return;g.style.zoom="";var lim=270*96/25.4,h=ft.getBoundingClientRect().bottom-g.getBoundingClientRect().top-(parseFloat(getComputedStyle(g).paddingTop)||0);if(h>lim&&h<=lim*1.08)g.style.zoom=(lim/h).toFixed(3)})}if(document.readyState==="complete")fit();else window.addEventListener("load",fit);window.addEventListener("beforeprint",fit)})()<\/script>`};
// Deal Sheet '2 계약 구도' 맨 위 (deal.js body 가 붙임) — 월별 시간표는 '3 수익 구조'의 자금 흐름과 겹쳐 뺌
window.st119Screen=function(p){return`<div class="st9-wrap"><div class="st9-wh"><b>사업구도</b><span>아래 계약 입력값으로 자동 · 개요서 2쪽에 같은 그림 + 월별 수금·지급</span><button class="btn btn-secondary btn-sm" onclick="ov117Open('${p.id}')">개요서 보기</button></div>${html(p,{})}</div>`};
const st=document.createElement("style");st.id="st119-css";st.textContent=CSS;document.head.appendChild(st);
})();
