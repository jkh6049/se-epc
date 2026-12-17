// =====================================================================
// SC116 · 공통 차트 부품 (shadcn/ui 차트 스타일 참고, 12/10 건호)
//  - 카드: 머리(제목·설명·우측 동작) / 본문 / 바닥(증감 한 줄)
//  - 부드러운 곡선(단조 3차) · 그라데이션 채움 · 축선 없이 옅은 가로 격자 · 둥근 막대 끝
//  - 마우스 올리면 세로 커서 + 카드형 툴팁 · 범례는 아래 가운데
//  - 문자열로 자리만 만들고(그리는 시점의 실제 폭으로 그림) → 글자 크기가 화면 폭과 상관없이 12px로 일정
//  색: 밝은 테마 진파랑 #1d4ed8 · 하늘 #5b9cf0 / 어두운 테마 #5d9bf5 · #2c5fd0 (색각·대비 검사 통과)
//      여러 계열: 파랑 · 청록 · 주황 · 보라 (테마별로 따로 검사)
// 사용: el.innerHTML = SC116.card({title,desc,body:SC116.area({...}),foot:{...}})
// =====================================================================
(function(){
const REG={};let seq=0;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tw=(t,px)=>[...String(t)].reduce((a,c)=>a+(c.charCodeAt(0)>255?px*1.02:px*.6),0);
const unesc=s=>String(s).replace(/&#10;/g,"\n").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");
const nf=(v,d)=>v==null||!isFinite(v)?"-":Number(v).toLocaleString("ko-KR",{maximumFractionDigits:d==null?0:d,minimumFractionDigits:d==null?0:d});
function step(v){if(!(v>0))return 1;const e=Math.pow(10,Math.floor(Math.log10(v))),f=v/e;return(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*e}
function ticks(lo,hi,n){if(lo===hi){hi=lo+1}const st=step((hi-lo)/n),a=Math.floor(lo/st+1e-9)*st,b=Math.ceil(hi/st-1e-9)*st,r=[];for(let v=a;v<=b+st/2;v+=st)r.push(Math.round(v*1e6)/1e6);return r}
// 단조 3차 곡선 (d3 curveMonotoneX 와 같은 방식 — 값 사이로 넘치지 않음)
function mono(P){const n=P.length;if(!n)return"";if(n===1)return`M${P[0][0]} ${P[0][1]}`;const d=[],m=Array(n).fill(0);
 for(let k=0;k<n-1;k++)d.push((P[k+1][1]-P[k][1])/(P[k+1][0]-P[k][0]||1));m[0]=d[0];m[n-1]=d[n-2];
 for(let k=1;k<n-1;k++)m[k]=d[k-1]*d[k]<=0?0:(d[k-1]+d[k])/2;
 for(let k=0;k<n-1;k++){if(d[k]===0){m[k]=m[k+1]=0;continue}const a=m[k]/d[k],b=m[k+1]/d[k],s=a*a+b*b;if(s>9){const t=3/Math.sqrt(s);m[k]=t*a*d[k];m[k+1]=t*b*d[k]}}
 let p=`M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;for(let k=0;k<n-1;k++){const dx=(P[k+1][0]-P[k][0])/3;p+=`C${(P[k][0]+dx).toFixed(1)} ${(P[k][1]+m[k]*dx).toFixed(1)} ${(P[k+1][0]-dx).toFixed(1)} ${(P[k+1][1]-m[k+1]*dx).toFixed(1)} ${P[k+1][0].toFixed(1)} ${P[k+1][1].toFixed(1)}`}return p}
function segs(vals,xs,y){const out=[];let cur=[];vals.forEach((v,i)=>{if(v==null||!isFinite(v)){if(cur.length)out.push(cur);cur=[]}else cur.push([xs[i],y(v)])});if(cur.length)out.push(cur);return out}
// 막대 (위 끝만 둥글게 · 음수는 아래 끝)
function bar(x,y0,y1,w,r,fill,extra){const h=Math.abs(y1-y0);if(h<.5)return"";r=Math.min(r,w/2,h);const up=y1<y0;
 const d=up?`M${x} ${y0}V${y1+r}Q${x} ${y1} ${x+r} ${y1}H${x+w-r}Q${x+w} ${y1} ${x+w} ${y1+r}V${y0}Z`:`M${x} ${y0}V${y1-r}Q${x} ${y1} ${x+r} ${y1}H${x+w-r}Q${x+w} ${y1} ${x+w} ${y1-r}V${y0}Z`;return`<path d="${d}" fill="${fill}"${extra||""}/>`}
const col=(s,i)=>s.color||`var(--sc${(i%4)+1})`;
function put(type,o){const id="sc"+(++seq);REG[id]={type,o};const h=o.h||(type==="donut"?220:type==="hbar"?Math.max(80,(o.items||[]).length*34+10):240);
 let pre="";try{pre=still(type,o,720,h,true)}catch(e){}
 return fbk(`<div class="sc-ch" data-sc="${id}" style="height:${h}px">${pre}</div>${o.legend===false||type==="hbar"?"":legend(type==="donut"?(o.items||[]).map((x,i)=>({label:x.label+(x.lv?" "+x.lv:""),color:x.color||col(x,i)})):[...(o.series||[]),...(o.lines||[]).map(l=>Object.assign({},l,{dash:l.tick?0:l.dash!==false}))].map((s,i)=>({label:s.label,color:col(s,i),dash:s.dash})))}`)}
function legend(L){if(!L)return"";/* 12/16 건호: 0 아래 구간은 다른 색(적자)으로 그리는데 범례에 그 색이 없어 선 색과 범례가 달라 보였음 → 범례에 추가 */{const N=L.find(x=>x&&x.negColor&&(x.values||[]).some(v=>v!=null&&v<0));if(N)L=[...L,{label:(N.label||"")+" · 0 아래(적자)",color:N.negColor}]}if(L.length<2)return"";return`<div class="sc-lg" style="display:flex;justify-content:center;flex-wrap:wrap;gap:6px 18px;padding-top:10px;font-size:13px;font-weight:600">${L.map(x=>`<span style="display:inline-flex;align-items:center;gap:7px"><i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${x.color}${x.dash?";height:3px;border-radius:1.5px":""}"></i>${esc(x.label)}</span>`).join("")}</div>`}

// ---------- 그리기 ----------
function draw(el){const id=el.dataset.sc,R=el._sc||REG[id];if(!R)return;el._sc=R;delete REG[id];const W=Math.max(120,el.clientWidth),H=el.clientHeight||R.o.h||240;el.dataset.w=W;
 const f=DR[R.type],first=!el._drawn;el._drawn=1;if(f)el.innerHTML=f(R.o,W,H,id,first)}
const DR={};
// 공통 축: 가로 격자 + y 눈금 글자 · x 글자는 겹치지 않게 건너뜀
function frame(o,W,H,vals,xlab){const yf=o.yfmt||(v=>Number(v).toLocaleString("ko-KR",{maximumFractionDigits:2}));let lo=Math.min(0,...vals),hi=Math.max(0,...vals);if(o.yMin!=null)lo=o.yMin;if(o.yMax!=null)hi=o.yMax;const ts=ticks(lo,o.yMax!=null?hi:hi*(hi>0?1.06:1),o.ticks||4);
 const pl=o.noY?(o.pl!=null?o.pl:2):Math.max(...ts.map(t=>tw(yf(t),12)))+14,pr=o.pr!=null?o.pr:8,pt=10,pb=xlab===false?8:30;const y0=ts[0],y1=ts[ts.length-1],y=v=>pt+(H-pt-pb)*(1-(v-y0)/(y1-y0||1));
 let g=ts.map(t=>`<line x1="${pl}" x2="${W-pr}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" class="${t===0&&y0<0?"sc-zero":"sc-grid"}"/>${o.noY?"":`<text x="${pl-10}" y="${(y(t)+4).toFixed(1)}" text-anchor="end" class="sc-t">${esc(yf(t))}</text>`}`).join("");
 return{pl,pr,pt,pb,y,g,ts}}
function xLabels(labels,xs,W,H,pb,fmt){if(!labels)return"";const lw=Math.max(...labels.map(l=>tw(fmt?fmt(l):l,12)))+14,gap=xs.length>1?xs[1]-xs[0]:W,every=Math.max(1,Math.ceil(lw/gap));
 const last=labels.length-1,prev=last-last%every,show=i=>i%every===0||(i===last&&xs[last]-xs[prev]>=lw);
 return labels.map((l,i)=>!show(i)?"":`<text x="${xs[i].toFixed(1)}" y="${H-pb+20}" text-anchor="middle" class="sc-t">${esc(fmt?fmt(l):l)}</text>`).join("")}
// 영역·선 차트
DR.area=(o,W,H,id,first)=>{const S=o.series||[],n=(o.labels||S[0].values).length;let stk=null;
 if(o.stack){stk=S.map(()=>Array(n).fill(0));for(let i=0;i<n;i++){let a=0;S.forEach((s,k)=>{a+=+s.values[i]||0;stk[k][i]=a})}}
 const all=(stk?stk.flat():S.flatMap(s=>s.values)).concat((o.lines||[]).flatMap(s=>s.values)).filter(v=>v!=null&&isFinite(v));
 const F=frame(o,W,H,all.length?all:[0,1]);const xs=Array.from({length:n},(_,i)=>F.pl+(n<2?0:(W-F.pl-F.pr)*i/(n-1)));
 const zf=Math.min(1,Math.max(0,(F.y(Math.max(F.ts[0],0))-F.pt)/(H-F.pb-F.pt||1)));
 let g=`<defs>${S.map((s,k)=>`<linearGradient id="${id}g${k}" gradientUnits="userSpaceOnUse" x1="0" y1="${F.pt}" x2="0" y2="${H-F.pb}"><stop offset="0" style="stop-color:${col(s,k)};stop-opacity:${o.line?0:(s.fo||.62)}"/><stop offset="${zf.toFixed(3)}" style="stop-color:${col(s,k)};stop-opacity:${o.line?0:.04}"/>${zf<.98?`<stop offset="1" style="stop-color:${col(s,k)};stop-opacity:${o.line?0:(s.fo||.62)*.6}"/>`:""}</linearGradient>${s.negColor&&F.ts[0]<0?`<linearGradient id="${id}n${k}" gradientUnits="userSpaceOnUse" x1="0" y1="${F.y(0)}" x2="0" y2="${H-F.pb}"><stop offset="0" style="stop-color:${s.negColor};stop-opacity:.04"/><stop offset="1" style="stop-color:${s.negColor};stop-opacity:.5"/></linearGradient>`:""}`).join("")}<clipPath id="${id}z"><rect x="0" y="${F.y(0)}" width="${W}" height="${Math.max(0,H-F.y(0))}"/></clipPath><clipPath id="${id}c"><rect x="0" y="0" width="${first&&o.anim!==false?0:W}" height="${H}">${first&&o.anim!==false?`<animate attributeName="width" from="0" to="${W}" dur="0.9s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.22 1 0.36 1"/>`:""}</rect></clipPath></defs>`+F.g+`<g clip-path="url(#${id}c)">`;
 const base=F.y(Math.max(F.ts[0],0));
 S.slice().reverse().forEach((s,rk)=>{const k=S.length-1-rk,vals=stk?stk[k]:s.values;segs(vals,xs,F.y).forEach(P=>{const p=mono(P);if(!o.line)g+=`<path d="${p}L${P[P.length-1][0]} ${base}L${P[0][0]} ${base}Z" fill="url(#${id}g${k})"/>`;g+=`<path d="${p}" fill="none" stroke="${col(s,k)}" stroke-width="${s.sw||2.6}"${s.dash?' stroke-dasharray="5 4"':""}/>`;if(s.negColor&&F.ts[0]<0)g+=`<g clip-path="url(#${id}z)">${o.line?"":`<path d="${p}L${P[P.length-1][0]} ${base}L${P[0][0]} ${base}Z" fill="url(#${id}n${k})"/>`}<path d="${p}" fill="none" stroke="${s.negColor}" stroke-width="${s.sw||2.6}"${s.dash?' stroke-dasharray="5 4"':""}/></g>`})});
 (o.lines||[]).forEach((s,k)=>segs(s.values,xs,F.y).forEach(P=>{if(P.length===1){g+=`<circle cx="${P[0][0].toFixed(1)}" cy="${P[0][1].toFixed(1)}" r="4.5" fill="${col(s,S.length+k)}"/>`;return}/* 12/17: 값이 한 달뿐인 선은 점으로 (선이 안 보이던 문제) */g+=`<path d="${mono(P)}" fill="none" stroke="${col(s,S.length+k)}" stroke-width="2.6"${s.dash!==false?' stroke-dasharray="5 4"':""}/>`}));
 g+="</g>"+xLabels(o.labels,xs,W,H,F.pb,o.xfmt);
 if(o.marks)o.marks.forEach(mk=>{const st=n>1?xs[1]-xs[0]:0,x=(xs[0]+st*(mk.at-.5)).toFixed(1);g+=`<line x1="${x}" x2="${x}" y1="${F.pt}" y2="${H-F.pb}" class="sc-mark"/><text x="${(+x+6).toFixed(1)}" y="${F.pt+12}" class="sc-mk">${esc(mk.label)}</text>`});
 // 커서 · 점 (마우스 올릴 때 위치만 바꿈)
 g+=`<line class="sc-cur" x1="0" x2="0" y1="${F.pt}" y2="${H-F.pb}" style="display:none"/>`+S.map((s,k)=>`<circle class="sc-dot" data-k="${k}" r="5.5" fill="${col(s,k)}" style="display:none"/>`).join("");
 const half=n>1?(xs[1]-xs[0])/2:W/2;g+=xs.map((x,i)=>`<rect class="sc-hit" data-i="${i}" x="${(x-half).toFixed(1)}" y="0" width="${(half*2).toFixed(1)}" height="${H}" fill="transparent"/>`).join("");
 el_meta(id,{xs,ys:S.map((s,k)=>(stk?stk[k]:s.values).map(v=>v==null?null:F.y(v)))});
 return`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="sc-svg">${g}</svg>`};
// 막대 차트 (묶음·누적 · 선 겹치기 가능)
DR.bar=(o,W,H,id)=>{id=id||"br"+(++seq);const S=o.series||[],n=(o.labels||S[0].values).length;
 const all=[];if(o.stack){for(let i=0;i<n;i++){let p=0,q=0;S.forEach(s=>{const v=+s.values[i]||0;if(v>=0)p+=v;else q+=v});all.push(p,q)}}else S.forEach(s=>s.values.forEach(v=>v!=null&&all.push(+v)));(o.lines||[]).forEach(s=>s.values.forEach(v=>v!=null&&all.push(+v)));
 const F=frame(o,W,H,all.length?all:[0,1]);const bw=(W-F.pl-F.pr)/n,xs=Array.from({length:n},(_,i)=>F.pl+bw*i+bw/2);const z=F.y(0);
 let g=`<defs>${S.map((s,k)=>`<linearGradient id="${id}b${k}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:${col(s,k)};stop-opacity:1"/><stop offset="1" style="stop-color:${col(s,k)};stop-opacity:.45"/></linearGradient>`).join("")}</defs>`+F.g;const r=o.radius!=null?o.radius:6;
 g+=xs.map((x,i)=>`<rect class="sc-band" data-i="${i}" x="${(x-bw/2+1).toFixed(1)}" y="${F.pt}" width="${(bw-2).toFixed(1)}" height="${H-F.pt-F.pb}" rx="6" style="display:none"/>`).join("");
 for(let i=0;i<n;i++){if(o.stack){const w=Math.min(o.maxW||52,bw*.66),x=xs[i]-w/2;let p=0,q=0;const top=S.map((s,k)=>(+s.values[i]||0)>0?k:-1).filter(k=>k>=0).pop(),bot=S.map((s,k)=>(+s.values[i]||0)<0?k:-1).filter(k=>k>=0).pop();
   S.forEach((s,k)=>{const v=+s.values[i]||0;if(!v)return;const a=v>0?p:q,b=a+v;const y1=F.y(b),y0=F.y(a);g+=bar(x,y0+(v>0&&a?-1:v<0&&a?1:0),y1,w,(k===top||k===bot)?r:0,s.negColor&&v<0?s.negColor:col(s,k));if(v>0)p=b;else q=b})}
  else{const m=S.length,gap=m>1?3:0,w=Math.min(o.maxW||(m>1?26:52),(bw*.76-gap*(m-1))/m),tot=w*m+gap*(m-1);S.forEach((s,k)=>{const v=s.values[i];if(v==null)return;const x=xs[i]-tot/2+k*(w+gap);const fl=(+v<0&&s.negColor)?s.negColor:(s.colors&&s.colors[i])||`url(#${id}b${k})`,es=s.est&&s.est(i);g+=bar(x,z,F.y(+v),w,r,fl,es?` fill-opacity=".32" stroke="${col(s,k)}" stroke-width="1.2" stroke-dasharray="3 3"`:"")})}}
 (o.lines||[]).forEach((s,k)=>{if(s.tick){const hw=Math.min(o.maxW||52,bw*.66)/2+5;xs.forEach((x,i)=>{const v=s.values[i];if(v==null||!v)return;const yy=F.y(v).toFixed(1);g+=`<line x1="${(x-hw).toFixed(1)}" x2="${(x+hw).toFixed(1)}" y1="${yy}" y2="${yy}" stroke="${col(s,S.length+k)}" stroke-width="3.5" stroke-linecap="round"/>`});return}const P=xs.map((x,i)=>s.values[i]==null?null:[x,F.y(s.values[i])]);let p="";P.forEach((q,i)=>{if(!q)return;p+=(i&&P[i-1]?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)});g+=`<path d="${p}" fill="none" stroke="${col(s,S.length+k)}" stroke-width="2.6"${s.dash!==false?' stroke-dasharray="5 4"':""}/>`+P.map(q=>q?`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.8" fill="var(--bg-elev,#fff)" stroke="${col(s,S.length+k)}" stroke-width="2.6"/>`:"").join("")});
 if(o.marks)o.marks.forEach(mk=>{const x=F.pl+bw*mk.at;g+=`<line x1="${x}" x2="${x}" y1="${F.pt}" y2="${H-F.pb}" class="sc-mark"/><text x="${x+6}" y="${F.pt+12}" class="sc-mk">${esc(mk.label)}</text>`});
 g+=xLabels(o.labels,xs,W,H,F.pb,o.xfmt)+xs.map((x,i)=>`<rect class="sc-hit" data-i="${i}" x="${(x-bw/2).toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${H}" fill="transparent"/>`).join("");
 return`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="sc-svg">${g}</svg>`};
// 가로 막대 (순위·구성)
DR.hbar=(o,W,H,id)=>{id=id||"hb"+(++seq);const I=o.items||[],fmt=o.fmt||(v=>nf(v)),tx=x=>x.txt!=null?x.txt:fmt(x.value),fit=(s,w)=>{s=String(s);while(s.length>2&&tw(s,13)>w)s=s.slice(0,-1);return s===String(s)?s:s},
 lw=Math.min(W*.3,Math.max(...I.map(x=>tw(x.label,13)))+12),vw=Math.min(W*.34,Math.max(...I.map(x=>tw(tx(x),12.5)))+14),mx=Math.max(...I.map(x=>Math.max(Math.abs(x.value),x.b||0,x.t||0)),1),rh=(H-10)/Math.max(1,I.length),bw=W-lw-vw;
 return`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="sc-svg"><defs>${I.map((x,i)=>{const c=x.color||col(x,0);return`<linearGradient id="${id}h${i}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" style="stop-color:${c};stop-opacity:.38"/><stop offset="1" style="stop-color:${c};stop-opacity:1"/></linearGradient>`}).join("")}</defs>${I.map((x,i)=>{const y=5+rh*i,h=Math.min(20,rh*.6),by=y+(rh-h)/2,w=bw*Math.abs(x.value)/mx,wb=x.b?bw*x.b/mx:0,ov=x.b&&x.value>x.b*1.0001,lb=tw(x.label,13)>lw-12?fit(x.label,lw-22)+"…":x.label;
  return`<text x="${lw-10}" y="${(by+h/2+4.5).toFixed(1)}" text-anchor="end" class="sc-t sc-tl">${esc(lb)}</text><rect x="${lw}" y="${by}" width="${bw.toFixed(1)}" height="${h}" rx="5" class="sc-track"/>${wb>.5?`<rect x="${lw}" y="${by}" width="${wb.toFixed(1)}" height="${h}" rx="5" fill="var(--scB)" fill-opacity=".35"/>`:""}${w>.5?`<rect x="${lw}" y="${(by+(x.b?3:0)).toFixed(1)}" width="${w.toFixed(1)}" height="${x.b?h-6:h}" rx="${x.b?3.5:5}" fill="${ov?"var(--scNeg)":`url(#${id}h${i})`}"/>`:""}${x.t?`<line x1="${(lw+bw*x.t/mx).toFixed(1)}" x2="${(lw+bw*x.t/mx).toFixed(1)}" y1="${by-4}" y2="${by+h+4}" stroke="var(--scT)" stroke-width="3.5" stroke-linecap="round"/>`:""}<text x="${W-2}" y="${(by+h/2+4.5).toFixed(1)}" text-anchor="end" class="sc-t sc-tv">${esc(tx(x))}</text><rect class="sc-hit" data-i="${i}" x="0" y="${y}" width="${W}" height="${rh}" fill="transparent"/>`}).join("")}</svg>`};
// 도넛
DR.donut=(o,W,H,id,first)=>{const I=(o.items||[]).filter(x=>x.value>0),T=I.reduce((a,x)=>a+x.value,0)||1,cx=W/2,cy=H/2,R=Math.min(W,H)/2-8,r=R*.6;let a=-Math.PI/2,g="",lb="";
 // shadcn "Donut with Text" + "Label List": 조각 사이 배경색 틈 · 조각 안 % · 가운데 합계 · 마우스 올리면 살짝 커짐
 I.forEach((x,i)=>{const da=x.value/T*Math.PI*2,a0=a,a1=a+da;a+=da;const big=a1-a0>Math.PI?1:0,P=(rr,t)=>[(cx+rr*Math.cos(t)).toFixed(2),(cy+rr*Math.sin(t)).toFixed(2)];const c=x.color||col(x,i),k=(o.items||[]).indexOf(x);
  g+=I.length===1?`<circle cx="${cx}" cy="${cy}" r="${(R+r)/2}" fill="none" stroke="${c}" stroke-width="${R-r}" class="sc-hit sc-dn" data-i="${k}"/>`:`<path d="M${P(R,a0)}A${R} ${R} 0 ${big} 1 ${P(R,a1)}L${P(r,a1)}A${r} ${r} 0 ${big} 0 ${P(r,a0)}Z" fill="${c}" stroke="var(--bg-elev,#fff)" stroke-width="3" stroke-linejoin="round" class="sc-hit sc-dn" data-i="${k}"/>`;
  const pc=x.value/T;if(pc>=.07){const m=(a0+a1)/2,[lx,ly]=P((R+r)/2,m);lb+=`<text x="${lx}" y="${(+ly+4).toFixed(1)}" text-anchor="middle" class="sc-dl">${Math.round(pc*100)}%</text>`}});
 g=`<g class="sc-dng${first?" an":""}">${g}${lb}</g>`;
 if(o.center)g+=`<text x="${cx}" y="${cy+2}" text-anchor="middle" class="sc-cv">${esc(o.center.value)}</text><text x="${cx}" y="${cy+22}" text-anchor="middle" class="sc-t">${esc(o.center.label||"")}</text>`;
 return`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="sc-svg">${g}</svg>`};
const META={};function el_meta(id,m){META[id]=m}

// ---------- 툴팁 ----------
let tip;function tipEl(){if(!tip){tip=document.createElement("div");tip.id="sc116tip";document.body.appendChild(tip)}return tip}
function hide(){if(tip)tip.style.display="none";document.querySelectorAll(".sc-svg .sc-cur,.sc-svg .sc-dot,.sc-svg .sc-band").forEach(e=>e.style.display="none")}
document.addEventListener("mousemove",e=>{const h=e.target.closest&&e.target.closest(".sc-ch .sc-hit");if(!h){if(tip&&tip.style.display==="block")hide();return}
 const el=h.closest(".sc-ch"),R=el._sc;if(!R)return;const o=R.o,i=+h.dataset.i,svg=el.querySelector("svg");
 svg.querySelectorAll(".sc-band").forEach(b=>b.style.display=+b.dataset.i===i?"":"none");
 const M=META[el.dataset.sc];if(M){const c=svg.querySelector(".sc-cur");c.setAttribute("x1",M.xs[i]);c.setAttribute("x2",M.xs[i]);c.style.display="";svg.querySelectorAll(".sc-dot").forEach(d=>{const yv=M.ys[+d.dataset.k][i];if(yv==null){d.style.display="none";return}d.setAttribute("cx",M.xs[i]);d.setAttribute("cy",yv);d.style.display=""})}
 const fmt=o.fmt||(v=>nf(v));let head,rows;const TT=o.tipText?o.tipText(i):(R.type==="hbar"||R.type==="donut")&&o.items[i]&&o.items[i].tip;
 if(TT){const L=unesc(TT).split("\n").filter(Boolean);head=L[0];rows=L.slice(1).map(l=>{const m=l.match(/^(.+?)\s+([-−+]?[\d.,]+.*)$/);return m?{c:"transparent",l:m[1],v:m[2]}:{l,x:1,p:1}})}else
 if(R.type==="hbar"||R.type==="donut"){const x=o.items[i];if(!x)return;const T=R.type==="donut"?o.items.reduce((a,y)=>a+(y.value>0?y.value:0),0):0;head=x.label;rows=[{c:x.color||col(x,i),l:x.sub||o.valueLabel||"값",v:fmt(x.value)+(T?` · ${(x.value/T*100).toFixed(1)}%`:"")}]}
 else{head=o.tipTitle?o.tipTitle(i):(o.labels?o.labels[i]:i+1);rows=[...(o.series||[]).map((s,k)=>({c:col(s,k),l:s.label,v:s.values[i]==null?"-":(s.fmt||fmt)(s.values[i])})),...(o.lines||[]).map((s,k)=>({c:col(s,(o.series||[]).length+k),l:s.label,v:s.values[i]==null?"-":(s.fmt||fmt)(s.values[i]),d:1}))];if(o.tipExtra){const x=o.tipExtra(i);if(x)rows.push(...[].concat(x).map(t=>({l:t,x:1})))}}
 const t=tipEl();t.innerHTML=`<b>${esc(head)}</b>${rows.map(r=>r.x?`<div class="x${r.p?" p":""}">${esc(r.l)}</div>`:`<div><i style="background:${r.c}${r.d?";height:2px":""}"></i><span>${esc(r.l)}</span><em>${esc(r.v)}</em></div>`).join("")}`;t.style.display="block";
 const b=t.getBoundingClientRect();let x=e.clientX+16,y=e.clientY+16;if(x+b.width>innerWidth-8)x=e.clientX-b.width-16;if(y+b.height>innerHeight-8)y=e.clientY-b.height-16;t.style.left=x+"px";t.style.top=y+"px"});
addEventListener("scroll",hide,true);

// ---------- 그리는 시점 (자리 생기면 · 폭 바뀌면) ----------
let pend=0;const RO=typeof ResizeObserver!=="undefined"?new ResizeObserver(es=>es.forEach(en=>{const el=en.target;if(el.isConnected&&el.clientWidth&&+el.dataset.w!==el.clientWidth)draw(el)})):null;
function hydrate(){pend=0;document.querySelectorAll(".sc-ch:not([data-w])").forEach(el=>{if(!el.clientWidth)return;draw(el);RO&&RO.observe(el)})}
new MutationObserver(()=>{if(!pend)pend=requestAnimationFrame(hydrate)}).observe(document.documentElement,{childList:true,subtree:true});

// ---------- 카드 ----------
const UP='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/></svg>',DN='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 17 13.5 8.5 8.5 13.5 2 7"/><path d="M16 17h6v-6"/></svg>';
function card(o){const f=o.foot;return`<div class="sc-card ${o.cls||""}${o.tiles?" sc-tl":""}"${o.id?` id="${o.id}"`:""}>${o.title||o.action||o.tiles?`<div class="sc-hd"><div><h4>${esc(o.title||"")}</h4>${o.desc?`<p>${esc(o.desc)}</p>`:""}</div>${o.action?`<div class="sc-ac">${o.action}</div>`:""}${o.tiles?`<div class="sc-kts">${o.tiles.map(t=>`<button class="sc-kt${t.on?" on":""}" ${t.onclick?`onclick="${t.onclick}"`:""}><span>${esc(t.label)}</span><b class="${t.neg?"neg":""}">${esc(t.value)}</b>${t.sub?`<em>${esc(t.sub)}</em>`:""}</button>`).join("")}</div>`:""}</div>`:""}<div class="sc-bd">${o.body||""}</div>${f?`<div class="sc-ft">${f.text?`<div class="tr">${esc(f.text)}${f.dir===1?UP:f.dir===-1?DN:""}</div>`:""}${f.sub?`<div class="sb">${esc(f.sub)}</div>`:""}</div>`:""}</div>`}

const LT={sc1:"#1d4ed8",sc2:"#0d9488",sc3:"#d97706",sc4:"#7c3aed",scA:"#1d4ed8",scB:"#5b9cf0",scNeg:"#dc2626",scMute:"#cbd5e1",scT:"#d97706"};
const fbk=s=>s.replace(/var\(--(sc\w+)\)/g,(m,k)=>LT[k]?`var(--${k},${LT[k]})`:m);
let SVC="";const svgCss=()=>SVC||(SVC=fbk(CSS.split("\n").filter(l=>l.startsWith(".sc-svg")).join("")));
function still(type,o,W,H,inner){if(type==="bar"&&flowable(o)){o=flowify(o);type="area"}const s=DR[type](o,W,H,"st"+(++seq),false).replace(/<svg width="[\d.]+" height="[\d.]+"([^>]*)>/,(m,r)=>`<svg style="width:100%;height:${inner?"100%":"auto"};display:block"${r}><style>${svgCss()}</style>`);return fbk(s+(inner||o.legend===false||type==="hbar"?"":legend([...(o.series||[]),...(o.lines||[])].map((x,i)=>({label:x.label,color:col(x,i)})))))}
// 시간 흐름(6칸 이상) 막대는 홈 '매출액 추이'와 같은 흐르는 영역형으로 그림 (12/11) — flow:false 면 막대 유지
// · 목표 눈금 → 주황 영역(뒤) · 예상(est) 칸 → 같은 색 점선 구간 · 표시선(marks) 유지
function flowable(o){return o.flow!==false&&!o.stack&&(o.labels||((o.series||[])[0]||{}).values||[]).length>=6}
function flowify(o){const S=o.series||[],n=(o.labels||S[0].values).length,out=[],ln=[],multi=S.length>1;
 (o.lines||[]).forEach(l=>{if(l.tick&&!/scT/.test(l.color||"")){ln.push({label:l.label,color:l.color,values:l.values})}else if(l.tick)out.push({label:l.label,color:l.color,fo:.16,sw:2.4,values:l.values.map(v=>v==null?null:+v)});else ln.push(l)});
 S.forEach(x=>{const v=x.values.map(v=>v==null?null:+v),fo=x.fo||(multi?.34:.55);
  if(x.est&&v.some((_,i)=>x.est(i))){const e=i=>!!x.est(i);out.push({label:x.label,color:x.color,negColor:x.negColor,fo,sw:3,values:v.map((y,i)=>e(i)?null:y)});
   {const ev=v.map((y,i)=>y!=null&&(e(i)||(i+1<n&&e(i+1)))?y:null);if(ev.some((y,i)=>y!=null&&e(i)))out.push({label:x.estLabel||(multi?x.label+" 예상":"예상"),color:x.color,dash:1,fo:.12,sw:2.4,values:ev})}}
  else out.push({label:x.label,color:x.color,negColor:x.negColor,fo,sw:3,values:v})});
 return Object.assign({},o,{series:out,lines:ln,flowed:1})}
window.SC116={card,still,area:o=>put("area",o),line:o=>put("area",Object.assign({line:1},o)),bar:o=>flowable(o)?put("area",flowify(o)):put("bar",o),hbar:o=>put("hbar",o),donut:o=>put("donut",o),legend,nf,refresh:hydrate};

// ---------- 스타일 ----------
const CSS=`
:root{--sc1:#1d4ed8;--sc2:#0d9488;--sc3:#d97706;--sc4:#7c3aed;--scA:#1d4ed8;--scB:#5b9cf0;--scNeg:#dc2626;--scMute:#cbd5e1;--scT:#d97706}
[data-theme=dark]{--sc1:#5b9cf6;--sc2:#0e9d8f;--sc3:#c98a12;--sc4:#9277ea;--scA:#5d9bf5;--scB:#2c5fd0;--scNeg:#ef6b6b;--scMute:#334155;--scT:#e0a23a}
.sc-card{background:var(--bg-elev,#fff);border:1px solid var(--border,#e5e7eb);border-radius:14px;min-width:0;box-shadow:0 1px 2px rgba(15,23,42,.04)}
.sc-hd{display:flex;align-items:flex-start;gap:12px;padding:18px 22px 14px}
.sc-hd h4{margin:0;font-size:15.5px;font-weight:700;letter-spacing:-.01em;color:var(--text,#0f172a);line-height:1.3}
.sc-hd p{margin:5px 0 0;font-size:13px;color:var(--text-dim,#64748b);line-height:1.45}
.sc-tl>.sc-hd{padding:0 0 0 24px;border-bottom:1px solid var(--border,#e5e7eb);align-items:stretch}.sc-tl>.sc-hd>div:first-child{padding:20px 0 18px}.sc-tl>.sc-bd{padding-top:18px}
.sc-kts{margin-left:auto;display:flex}.sc-kt{all:unset;cursor:pointer;display:flex;flex-direction:column;justify-content:center;gap:4px;min-width:150px;padding:16px 26px;border-left:1px solid var(--border,#e5e7eb);transition:background .15s}
.sc-kt:hover{background:color-mix(in srgb,var(--text-dim,#64748b) 6%,transparent)}.sc-kt.on{background:color-mix(in srgb,var(--scA) 9%,transparent);box-shadow:inset 0 -2px 0 var(--scA)}
.sc-kt span{font-size:12px;color:var(--text-dim,#64748b)}.sc-kt b{font-size:26px;font-weight:800;letter-spacing:-.02em;line-height:1.1;color:var(--text,#0f172a);font-variant-numeric:tabular-nums}.sc-kt b.neg{color:var(--scNeg)}.sc-kt em{font-style:normal;font-size:11.5px;color:var(--text-dim,#64748b)}
.sc-seg{display:inline-flex;margin-top:10px;padding:3px;border-radius:9px;background:color-mix(in srgb,var(--text-dim,#64748b) 10%,transparent)}.sc-seg button{all:unset;cursor:pointer;font-size:12px;font-weight:600;padding:4px 12px;border-radius:7px;color:var(--text-dim,#64748b)}.sc-seg button.on{background:var(--bg-elev,#fff);color:var(--text,#0f172a);box-shadow:0 1px 2px rgba(0,0,0,.12)}
@media (max-width:900px){.sc-tl>.sc-hd{flex-wrap:wrap;padding-right:0}.sc-kts{width:100%;margin-left:0;border-top:1px solid var(--border,#e5e7eb)}.sc-kt{flex:1;min-width:0;padding:12px 16px}.sc-kt:first-child{border-left:0}.sc-kt b{font-size:20px}}
.sc-ac{margin-left:auto;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.sc-bd{padding:6px 22px 16px}
.sc-ft{padding:0 22px 18px;font-size:13px;line-height:1.55}
.sc-ft .tr{display:flex;align-items:center;gap:6px;font-weight:700;color:var(--text,#0f172a)}.sc-ft .sb{color:var(--text-dim,#64748b)}
.sc-ch{position:relative;width:100%}
.sc-svg{display:block;overflow:visible;font-family:inherit}
.sc-svg .sc-grid{stroke:var(--border,#e5e7eb);stroke-width:1;opacity:.75}
.sc-svg .sc-zero{stroke:var(--text-dim,#64748b);stroke-width:1;opacity:.5}
.sc-svg .sc-t{font-size:12px;fill:var(--text-dim,#64748b);font-variant-numeric:tabular-nums}
.sc-svg .sc-tl{fill:var(--text,#0f172a);font-size:13px}.sc-svg .sc-tv{fill:var(--text,#0f172a);font-weight:600}
.sc-svg .sc-cv{font-size:24px;font-weight:800;fill:var(--text,#0f172a)}
.sc-svg .sc-track{fill:var(--border,#e5e7eb);opacity:.45}
.sc-svg .sc-cur{stroke:var(--text-dim,#64748b);stroke-width:1;opacity:.45}
.sc-svg .sc-dot{stroke:var(--bg-elev,#fff);stroke-width:2}
.sc-svg .sc-band{fill:var(--text-dim,#64748b);opacity:.08}
.sc-svg .sc-mark{stroke:var(--text-dim,#64748b);stroke-width:1.5;stroke-dasharray:4 4}.sc-svg .sc-mk{font-size:12px;font-weight:700;fill:var(--text-dim,#64748b)}
.sc-lg{display:flex;justify-content:center;flex-wrap:wrap;gap:6px 18px;padding-top:10px;font-size:12.5px;color:var(--text,#0f172a)}
.sc-lg span{display:inline-flex;align-items:center;gap:7px}.sc-lg i{width:10px;height:10px;border-radius:2.5px;display:inline-block}
.lg105:has(+.sc-ch){display:none}.pf-box:has(.sc-ch)>.pf-leg{display:none}.pf-bul .tr>i,.pn-bar>i,.pn-kb>i{-webkit-mask-image:linear-gradient(90deg,rgba(0,0,0,.42),#000 85%);mask-image:linear-gradient(90deg,rgba(0,0,0,.42),#000 85%)}
.sc-svg .sc-dn{transform-box:view-box;transform-origin:center;transition:transform .18s ease,opacity .18s}.sc-svg .sc-dng:hover .sc-dn{opacity:.55}.sc-svg .sc-dng .sc-dn:hover{opacity:1;transform:scale(1.035)}.sc-svg .sc-dl{font-size:12px;font-weight:700;fill:#fff;pointer-events:none;paint-order:stroke;stroke:rgba(0,0,0,.18);stroke-width:2px}.sc-svg .sc-dng.an{transform-box:view-box;transform-origin:center;animation:scDn .7s cubic-bezier(.22,1,.36,1)}@keyframes scDn{from{opacity:0;transform:rotate(-30deg) scale(.86)}}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw){border-collapse:separate!important;border-spacing:0!important;border:0!important;border-radius:12px!important;box-shadow:0 0 0 1px var(--border,#e2e8f0)!important;background:var(--bg-elev,#fff);overflow:hidden}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) :is(th,td){border:0!important;border-bottom:1px solid color-mix(in srgb,var(--border,#e2e8f0) 70%,transparent)!important}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) :is(th,td)+:is(th,td){border-left:1px solid color-mix(in srgb,var(--border,#e2e8f0) 38%,transparent)!important}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) thead th{background:color-mix(in srgb,var(--text,#0f172a) 4.5%,var(--bg-elev,#fff))!important;color:var(--text-dim,#64748b)!important;font-weight:700!important;font-size:12.5px!important;letter-spacing:.01em}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) thead tr:last-child th{border-bottom:1px solid var(--border,#e2e8f0)!important}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) tbody th{background:color-mix(in srgb,var(--text,#0f172a) 2.5%,var(--bg-elev,#fff))!important;color:var(--text,#0f172a)!important;font-weight:600!important}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) tbody tr:last-child>*{border-bottom:0!important}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) tbody tr{transition:background-color .12s}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) tbody tr:hover>td{background-color:color-mix(in srgb,var(--scA,#2563eb) 7%,transparent)}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) tr:first-child>:first-child{border-top-left-radius:12px}:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) tr:first-child>:last-child{border-top-right-radius:12px}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) tbody tr:last-child>:first-child{border-bottom-left-radius:12px}:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) tbody tr:last-child>:last-child{border-bottom-right-radius:12px}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) td{font-variant-numeric:tabular-nums}
:is(.pf-t,.pn-qt,.bs-t,.gp-t,.h59-t,.dr-t,.subs-t,table.t,#tab-permit table,#tab-data table):not(.tb-raw):not(.tb-raw):not(.tb-raw) :is(th,td){padding-top:11px!important;padding-bottom:11px!important}
.gp-t:not(.tb-raw):not(.tb-raw):not(.tb-raw):is(#tab-gsim *) :is(th,td){padding-left:16px!important;padding-right:16px!important;font-size:13px!important}
.gp-t:not(.tb-raw):not(.tb-raw):not(.tb-raw):is(#tab-gsim *) td{border-left:0!important}
.gp-t:not(.tb-raw):not(.tb-raw):not(.tb-raw):is(#tab-gsim *).kv :is(th,td):nth-child(odd){background:transparent!important;color:var(--text-dim,#64748b)!important;font-weight:500!important;width:15%}
.gp-t:not(.tb-raw):not(.tb-raw):not(.tb-raw):is(#tab-gsim *).kv :is(th,td):nth-child(even){font-weight:600!important;color:var(--text,#0f172a)!important}
.gp-t:not(.tb-raw):not(.tb-raw):not(.tb-raw):is(#tab-gsim *).kv :is(th,td):nth-child(3){border-left:1px solid var(--border,#e2e8f0)!important}
.gp-t:not(.tb-raw):not(.tb-raw):not(.tb-raw):is(#tab-gsim *) tbody td:first-child{font-weight:600!important;color:var(--text,#0f172a)!important}
.gp-t:not(.tb-raw):not(.tb-raw):not(.tb-raw):is(#tab-gsim *) tr.tot td{background:color-mix(in srgb,var(--scA,#2563eb) 8%,transparent)!important;font-weight:700!important}
.gp-t:not(.tb-raw):not(.tb-raw):not(.tb-raw):is(#tab-gsim *) tr.sel td{background:color-mix(in srgb,var(--scT,#d97706) 10%,transparent)!important}.gp-t:not(.tb-raw):not(.tb-raw):not(.tb-raw):is(#tab-gsim *) tr.sel td:first-child{box-shadow:inset 3px 0 0 var(--scT,#d97706)}
#sc116tip{position:fixed;z-index:10000;display:none;pointer-events:none;min-width:150px;max-width:300px;padding:8px 10px;border-radius:9px;border:1px solid var(--border,#e5e7eb);background:var(--bg-elev,#fff);color:var(--text,#0f172a);box-shadow:0 12px 32px -12px rgba(15,23,42,.35);font-size:12px;line-height:1.35}
#sc116tip b{display:block;font-weight:700;margin-bottom:6px}
#sc116tip div{display:grid;grid-template-columns:10px 1fr auto;align-items:center;gap:8px;margin-top:3px}
#sc116tip div i{width:10px;height:10px;border-radius:2.5px}#sc116tip div span{color:var(--text-dim,#64748b)}#sc116tip div em{font-style:normal;font-weight:600;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-variant-numeric:tabular-nums}
#sc116tip div.x.p{border-top:0;margin-top:2px;padding-top:0}#sc116tip div.x{display:block;color:var(--text-dim,#64748b);margin-top:5px;padding-top:5px;border-top:1px solid var(--border,#e5e7eb)}
`;const st=document.createElement("style");st.id="sc116-css";st.textContent=CSS;document.head.appendChild(st);
})();
