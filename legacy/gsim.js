// 사업지원 › 발전량 예측 시뮬레이터 — 2026-12-10
// 기상청 ASOS 일자료(공공데이터포털) 최근 10년 일사량 → 경사면 보정 → 손실(PR) → 20년 발전량·수익·현금흐름
// 서버 /api/kma/asos (worker/index.ts, 비밀값 KMA_KEY) · 키 없으면 직접 입력(참고 분포)으로 계산
// 저장: settings.gsim116 (서버 동기화) · 기상 자료: localStorage gsim116-wx (관측소·연도별 월 합계)
(function(){
const $=id=>document.getElementById(id);
const n=v=>{if(v==null||v==="")return 0;const x=Number(String(v).replace(/[^\d.\-]/g,""));return isFinite(x)?x:0};
const F0=v=>Math.round(v).toLocaleString("ko-KR"),F1=v=>(+v).toLocaleString("ko-KR",{minimumFractionDigits:1,maximumFractionDigits:1}),F2=v=>(+v).toLocaleString("ko-KR",{minimumFractionDigits:2,maximumFractionDigits:2});
const MW=v=>F1(v/1000),BM=v=>F1(v/1e6),PC=v=>isFinite(v)?(v*100).toFixed(1)+"%":"-";
const uid=()=>Math.random().toString(36).slice(2,9);
const NOWY=new Date().getFullYear(),Y1=NOWY-10,Y2=NOWY-1;
// ASOS 관측소 중 일사(sumGsr)를 재는 곳만 (지점번호, 이름, 위도, 경도, 1 = 2016~2025 10년 · 2 = 최근 몇 년만) — 2026-12-10 기상청 조회로 확인, 관측 없는 28곳 제외
const STN=[[90,"속초",38.25,128.56,2],[95,"철원",38.15,127.3,2],[98,"동두천",37.9,127.06,2],[99,"파주",37.89,126.77,2],[100,"대관령",37.68,128.72,1],[101,"춘천",37.9,127.74,1],[102,"백령도",37.97,124.71,2],[104,"북강릉",37.8,128.86,1],[105,"강릉",37.75,128.89,1],[106,"동해",37.51,129.12,2],[108,"서울",37.57,126.97,1],[112,"인천",37.48,126.62,1],[114,"원주",37.34,127.95,1],[115,"울릉도",37.48,130.9,2],[119,"수원",37.26,126.98,1],[127,"충주",36.97,127.95,2],[129,"서산",36.78,126.49,1],[131,"청주",36.64,127.44,1],[133,"대전",36.37,127.37,1],[135,"추풍령",36.22,127.99,1],[136,"안동",36.57,128.71,1],[137,"상주",36.41,128.16,2],[138,"포항",36.03,129.38,1],[143,"대구",35.88,128.65,1],[146,"전주",35.84,127.12,1],[152,"울산",35.58,129.33,2],[155,"창원",35.17,128.57,1],[156,"광주",35.17,126.89,1],[159,"부산",35.1,129.03,1],[162,"통영",34.85,128.44,2],[165,"목포",34.82,126.38,1],[168,"여수",34.74,127.74,2],[169,"흑산도",34.69,125.45,1],[170,"완도",34.4,126.7,2],[172,"고창",35.35,126.6,1],[177,"홍성",36.66,126.69,1],[184,"제주",33.51,126.53,1],[185,"고산",33.29,126.16,1],[189,"서귀포",33.25,126.57,2],[192,"진주",35.16,128.04,1],[216,"태백",37.17,128.99,2],[235,"보령",36.33,126.56,2],[245,"정읍",35.56,126.87,2],[253,"김해",35.23,128.89,1],[257,"양산",35.31,129.02,1],[262,"고흥",34.62,127.28,2],[279,"구미",36.13,128.32,2]];
// 한국동서발전 「전국 태양광 발전량 예측값 학습데이터」(공공데이터포털, 2020~2024 시간별, 시도 단위) 요약
// m = 월 일평균 발전시간(h, 발전량÷설비용량÷일수), i = 월 일평균 수평면 일사(kWh/m²), yh·yi = 연도별 일평균, cap = 2024년 평균 설비용량(MW) · 중복 시각 제거
const EWP={"강원":{"m":[2.308,3.065,3.768,4.386,4.489,4.206,3.515,3.093,3.214,3.022,2.553,2.039],"i":[2.544,3.159,4.137,5.102,5.602,5.406,4.649,3.892,3.719,3.192,2.653,2.327],"yh":{"2020":3.335,"2021":3.35,"2022":3.395,"2023":3.283,"2024":3.127},"yi":{"2020":3.91,"2021":3.946,"2022":3.979,"2023":3.814,"2024":3.651},"cap":753},"광주":{"m":[2.216,2.974,3.833,4.273,4.322,3.985,3.137,3.51,3.246,3.376,2.544,1.841],"i":[2.708,3.425,4.555,5.515,5.868,5.593,4.354,4.71,4.181,4.03,2.926,2.454],"yh":{"2020":3.373,"2021":3.257,"2022":3.423,"2023":3.199,"2024":3.08},"yi":{"2020":4.184,"2021":4.182,"2022":4.344,"2023":4.19,"2024":4.051},"cap":78},"대구":{"m":[2.755,3.248,3.754,4.175,4.328,4.113,3.361,3.41,3.105,3.248,2.767,2.584],"i":[2.83,3.455,4.459,5.425,5.98,5.761,4.661,4.671,3.939,3.819,2.962,2.654],"yh":{"2020":3.514,"2021":3.382,"2022":3.525,"2023":3.407,"2024":3.178},"yi":{"2020":4.217,"2021":4.192,"2022":4.41,"2023":4.169,"2024":4.096},"cap":112},"대전":{"m":[2.138,2.739,3.41,3.987,4.057,3.798,2.977,3.025,3.084,2.931,2.232,1.849],"i":[2.526,3.304,4.374,5.419,5.903,5.712,4.472,4.479,4.271,3.611,2.656,2.226],"yh":{"2020":3.018,"2021":3.083,"2022":3.168,"2023":3.013,"2024":2.788},"yi":{"2020":4.192,"2021":3.807,"2022":4.211,"2023":4.12,"2024":4.046},"cap":20},"전남":{"m":[2.555,3.269,4.108,4.472,4.432,3.993,3.326,3.874,3.441,3.667,2.773,2.184],"i":[2.504,3.188,4.399,5.38,5.791,5.463,4.554,5.08,4.266,3.918,2.753,2.256],"yh":{"2020":3.414,"2021":3.54,"2022":3.694,"2023":3.442,"2024":3.428},"yi":{"2020":3.997,"2021":4.153,"2022":4.354,"2023":4.092,"2024":4.042},"cap":3133},"부산":{"m":[2.857,3.356,3.79,4.314,4.415,4.041,3.365,3.657,3.137,3.335,2.86,2.771],"i":[3.009,3.669,4.578,5.542,5.953,5.663,4.801,5.211,4.066,3.984,3.175,2.953],"yh":{"2020":3.534,"2021":3.541,"2022":3.592,"2023":3.434,"2024":3.338},"yi":{"2020":4.334,"2021":4.353,"2022":4.537,"2023":4.354,"2024":4.335},"cap":144},"충남":{"m":[2.439,3.289,4.059,4.524,4.455,4.255,3.546,3.302,3.57,3.431,2.619,1.958],"i":[2.397,3.22,4.359,5.352,5.75,5.557,4.678,4.332,4.177,3.616,2.569,2.044],"yh":{"2020":3.499,"2021":3.458,"2022":3.6,"2023":3.296,"2024":3.38},"yi":{"2020":3.936,"2021":3.959,"2022":4.137,"2023":4.002,"2024":3.957},"cap":1519},"서울":{"m":[2.682,3.303,3.944,4.373,4.365,4.032,3.335,3.096,3.531,3.318,2.659,2.414],"i":[2.522,3.233,4.275,5.282,5.759,5.361,4.36,3.829,4.236,3.559,2.651,2.356],"yh":{"2020":3.508,"2021":3.425,"2022":3.513,"2023":3.302,"2024":3.321},"yi":{"2020":3.883,"2021":3.926,"2022":4.054,"2023":3.947,"2024":3.913},"cap":18},"세종":{"m":[2.253,2.935,3.726,4.301,4.379,4.27,3.458,3.278,3.349,3.107,2.43,1.91],"i":[2.512,3.24,4.327,5.393,5.844,5.656,4.492,4.464,4.23,3.535,2.613,2.183],"yh":{"2020":3.344,"2021":3.271,"2022":3.4,"2023":3.248,"2024":3.125},"yi":{"2020":4.192,"2021":3.807,"2022":4.211,"2023":4.003,"2024":3.966},"cap":36},"경기":{"m":[2.388,3.042,3.804,4.324,4.34,4.105,3.436,3.173,3.395,3.145,2.458,2.033],"i":[2.481,3.176,4.257,5.263,5.585,5.423,4.535,4.149,4.092,3.53,2.561,2.242],"yh":{"2020":3.315,"2021":3.299,"2022":3.388,"2023":3.253,"2024":3.233},"yi":{"2020":3.827,"2021":3.855,"2022":3.997,"2023":4.004,"2024":3.998},"cap":439},"경북":{"m":[2.805,3.361,3.889,4.407,4.529,4.265,3.418,3.388,3.171,3.312,2.815,2.605],"i":[2.723,3.465,4.428,5.434,5.997,6.004,4.842,4.685,4.074,3.602,2.863,2.554],"yh":{"2020":3.576,"2021":3.468,"2022":3.634,"2023":3.495,"2024":3.287},"yi":{"2020":4.17,"2021":4.086,"2022":4.368,"2023":4.29,"2024":4.177},"cap":883},"울산":{"m":[2.915,3.472,4.004,4.524,4.635,4.29,3.55,3.772,3.045,3.403,3.044,2.961],"i":[2.699,3.315,4.238,5.135,5.723,5.351,4.499,4.592,3.559,3.452,2.891,2.773],"yh":{"2020":3.92,"2021":3.73,"2022":3.744,"2023":3.357,"2024":3.4},"yi":{"2020":3.575,"2021":4.015,"2022":4.28,"2023":4.153,"2024":4.062},"cap":62},"인천":{"m":[2.554,3.166,3.801,4.286,4.215,3.976,3.359,3.183,3.396,3.157,2.47,2.208],"i":[2.513,3.24,4.307,5.343,5.638,5.598,4.835,4.396,4.231,3.576,2.543,2.276],"yh":{"2020":3.329,"2021":3.392,"2022":3.487,"2023":3.178,"2024":3.16},"yi":{"2020":3.912,"2021":3.917,"2022":4.183,"2023":4.053,"2024":4.127},"cap":64},"전북":{"m":[2.457,3.191,3.988,4.505,4.517,4.24,3.454,3.699,3.533,3.432,2.631,1.885],"i":[2.448,3.188,4.226,5.279,5.591,5.292,4.242,4.398,4.039,3.687,2.607,2.15],"yh":{"2020":3.394,"2021":3.232,"2022":3.73,"2023":3.531,"2024":3.398},"yi":{"2020":3.942,"2021":3.88,"2022":4.055,"2023":3.906,"2024":3.848},"cap":905},"제주":{"m":[2.264,2.961,3.8,4.377,4.247,3.383,3.025,3.564,2.983,3.349,2.64,1.932],"i":[1.67,2.461,3.964,5.089,5.529,5.052,4.808,5.288,3.766,3.49,2.388,1.484],"yh":{"2020":3.32,"2021":3.279,"2022":3.472,"2023":3.24,"2024":2.703},"yi":{"2020":3.798,"2021":3.866,"2022":3.897,"2023":3.739,"2024":3.447},"cap":450},"경남":{"m":[2.879,3.402,3.832,4.201,4.236,3.922,3.15,3.44,3.049,3.445,2.842,2.722],"i":[2.598,3.302,4.233,5.134,5.693,5.47,4.479,4.823,3.794,3.74,2.843,2.541],"yh":{"2020":3.414,"2021":3.445,"2022":3.618,"2023":3.395,"2024":3.244},"yi":{"2020":4.001,"2021":4.059,"2022":4.189,"2023":3.969,"2024":4.051},"cap":628},"충북":{"m":[2.298,3.011,3.714,4.274,4.368,4.155,3.37,3.195,3.316,3.1,2.447,1.866],"i":[2.434,3.181,4.304,5.378,5.976,5.847,4.833,4.542,4.376,3.645,2.68,2.17],"yh":{"2020":3.265,"2021":3.267,"2022":3.354,"2023":3.24,"2024":3.134},"yi":{"2020":4.077,"2021":4.068,"2022":4.237,"2023":4.098,"2024":4.059},"cap":416}};
const EWPSRC="한국동서발전 전국 태양광 발전량 예측값 학습데이터 (2020~2024, 시도별)";
const STNSD={강원:[90,95,100,101,104,105,106,114,121,211,212,216],경기:[98,99,119,202,203],인천:[102,112,201],서울:[108],경북:[115,130,136,137,138,271,272,273,277,278,279,281],충북:[127,131,135,221,226],충남:[129,177,232,235,236,238],대전:[133],전북:[140,146,172,243,244,245,247,248],대구:[143],울산:[152],경남:[155,162,192,253,257,284,285,288,289,294,295],광주:[156],부산:[159],전남:[165,168,169,170,174,260,261,262],제주:[184,185,188,189]};
const sidoOf=s=>{if(s.sido&&EWP[s.sido])return s.sido;for(const k in STNSD)if(STNSD[k].includes(+s.stn))return k;return""};
const nearStn=(la,lo)=>{let b=null,bd=1e9;STN.forEach(x=>{const d=Math.pow(x[2]-la,2)+Math.pow((x[3]-lo)*0.8,2);if(d<bd){bd=d;b=x}});return b};
const stnOf=id=>STN.find(x=>x[0]===+id)||STN.find(x=>x[0]===133);
// 참고 분포: 국내 수평면 일사량 월별 모양 (kWh/m²·일, 연평균 약 3.7) — 기상청 자료가 없을 때 월 배분에만 씀
const PROF=[2.4,3.2,4.0,4.9,5.4,4.9,4.2,4.4,3.9,3.4,2.5,2.1];
// 정남향 30° 경사면 / 수평면 월별 비 (간이 모델, 연 약 +11%)
const T30=[1.45,1.30,1.15,1.03,0.95,0.92,0.93,0.99,1.10,1.27,1.42,1.50];
const DAYS=[31,28.25,31,30,31,30,31,31,30,31,30,31];
const TYPES=[["roof","지붕 (건축물)",10,0],["ground","지상 (일반부지)",30,0],["water","수상",12,3]];
const REVS=[["self","자가소비"],["ppa","PPA"],["rps","SMP + REC 판매"],["fix","고정가격 계약"]];
const LOSS=[["inv","인버터 효율 손실",2.5],["temp","온도 손실",6],["dc","직류·교류 배선",2],["soil","오염·적설",2],["mis","모듈 불일치",1],["avail","가동 정지 (점검·고장)",1],["etc","기타 (변압·보조전력)",1.5]];
// REC 가중치 (2021 개편 기준 참고값, 용량 구간별 가중 평균) — 2027.1.1 이후 신규 사업 REC 발급 제한 예정
function recAuto(type,kw){const seg=type==="roof"?[[3000,1.5],[1e12,1.0]]:type==="water"?[[100,1.6],[3000,1.4],[1e12,1.2]]:[[100,1.2],[3000,1.0],[1e12,0.8]];let a=0,prev=0,left=kw;for(const[up,w]of seg){const q=Math.max(0,Math.min(left,up-prev));a+=q*w;left-=q;prev=up;if(left<=0)break}return kw?Math.round(a/kw*1000)/1000:seg[0][1]}

// ---------- 저장 ----------
let CUR=null,DEL=false,SHOW="all";
function store(){settings.gsim116=settings.gsim116||[];return settings.gsim116}
let svT=0;const persist=()=>{clearTimeout(svT);svT=setTimeout(()=>{try{save()}catch(e){console.error(e)}},600)};
const sim=()=>store().find(x=>x.id===CUR)||null;
function touch(s){s.updated=new Date().toISOString();try{s.by=(typeof myName==="function"&&myName())||s.by||""}catch(e){}persist()}
function blank(){return{id:uid(),name:"새 발전량 예측",client:"",pid:"",stn:133,src:"kma",manH:3.7,cap:"",type:"roof",tilt:10,az:0,shade:0,cool:0,
 loss:Object.fromEntries(LOSS.map(x=>[x[0],x[2]])),deg1:2,degY:0.55,years:20,
 rev:"self",selfR:100,tariff:"",tEsc:0,smp:"",rec:"",recW:recAuto("roof",0),recWAuto:1,recY:20,sEsc:0,ppa:"",ppaEsc:0,fix:"",
 capexK:"",omK:"",omEsc:2,ins:0.3,rent:0,invRepY:11,invRepK:"",disc:5,loan:0,rate:5,term:15,ef:0.4173,tr:"hr",tc:-0.34,noct:45,cal:"med",calV:-13.8,gtV:0,gtP:0,
 created:new Date().toISOString()}}

// ---------- 기상청 자료 ----------
const WX=(()=>{try{return JSON.parse(localStorage.getItem("gsim116-wx")||"{}")}catch(e){return{}}})();
const WS={};// 관측소별 상태 {st:"loading"|"ok"|"nokey"|"err"|"nodata",msg,done}
let NOKEY=false;
function wxSave(){try{localStorage.setItem("gsim116-wx",JSON.stringify(WX))}catch(e){}}
function wxOk(stn){const w=WX[stn];if(!w)return false;return Object.values(w).filter(y=>y.n.reduce((a,b)=>a+b,0)>300).length>=3}
async function wxLoad(stn,force){if(WS[stn]&&WS[stn].st==="loading")return;if(!force&&wxOk(stn)&&Object.keys(WX[stn]).length>=10){WS[stn]={st:"ok"};return}
 WS[stn]={st:"loading",done:0};render();WX[stn]=WX[stn]||{};const yrs=[];for(let y=Y1;y<=Y2;y++)if(force||!WX[stn][y])yrs.push(y);
 // 5개 연도씩 동시에 받음
 const one=async y=>{const r=await fetch(`/api/kma/asos?stn=${stn}&y=${y}`,{credentials:"same-origin"});const j=await r.json().catch(()=>({}));
   if(r.status===503&&j.error==="no-key")throw{nokey:1};if(!r.ok)throw{msg:j.msg||("HTTP "+r.status)};
   WX[stn][y]={m:j.m,n:j.n,name:j.name};WS[stn].done++};
 try{for(let i=0;i<yrs.length;i+=5){await Promise.all(yrs.slice(i,i+5).map(one));wxSave();render()}
  WS[stn]=wxOk(stn)?{st:"ok"}:{st:"nodata"};NOKEY=false}catch(e){wxSave();if(e&&e.nokey){NOKEY=true;WS[stn]={st:"nokey"}}else WS[stn]={st:"err",msg:(e&&(e.msg||e.message))||"오류"}}render()}
// 월별 수평면 일평균 일사량 (kWh/m²·일) · 연도별 연간 합
function ewpIrr(s,src,fb){const E=EWP[sidoOf(s)];const ys=Object.keys(E.yi).sort();const H=E.i.slice();return{H,mn:H,mx:H,yr:ys.map(y=>({y:+y,tot:(src==="fleet"?E.yh[y]:E.yi[y])*365.25})),src,fb:!!fb,nY:ys.length,y0:+ys[0],y1:+ys[ys.length-1],sido:sidoOf(s)}}
function irr(s){const w=WX[s.stn];if((s.src==="ewp"||s.src==="fleet")&&EWP[sidoOf(s)])return ewpIrr(s,s.src);if(s.src==="kma"&&!wxOk(s.stn)&&EWP[sidoOf(s)])return ewpIrr(s,"ewp",1);if(s.src==="kma"&&wxOk(s.stn)){let ys=Object.keys(w).filter(y=>+y>=Y1&&+y<=Y2).sort();
  // 이상 연도 제외: 연 일평균이 관측소 중앙값과 12% 넘게 다르면 (센서 교체·이전 등) 뺌 — 예) 양산 2016~2019
  const avg=y=>{const d=w[y];let a=0,c=0;for(let m=0;m<12;m++)if(d.n[m]>=20){a+=d.m[m]/d.n[m]/3.6*DAYS[m];c+=DAYS[m]}return c>=300?a/c:null};
  const av=ys.map(avg).filter(v=>v!=null).sort((a,b)=>a-b),md=av.length?(av.length%2?av[av.length>>1]:(av[av.length/2-1]+av[av.length/2])/2):0;
  const drop=md?ys.filter(y=>{const v=avg(y);return v!=null&&Math.abs(v/md-1)>0.12}):[];ys=ys.filter(y=>!drop.includes(y));
  const H=Array(12).fill(0),C=Array(12).fill(0),mn=Array(12).fill(Infinity),mx=Array(12).fill(0);const yr=[];
  ys.forEach(y=>{const d=w[y];let tot=0,ok=true;for(let m=0;m<12;m++){if(d.n[m]>=20){const v=d.m[m]/d.n[m]/3.6;H[m]+=v;C[m]++;mn[m]=Math.min(mn[m],v);mx[m]=Math.max(mx[m],v);tot+=v*DAYS[m]}else ok=false}if(ok)yr.push({y:+y,tot})});
  const Hm=H.map((v,i)=>C[i]?v/C[i]:PROF[i]);return{H:Hm,mn:mn.map((v,i)=>isFinite(v)?v:Hm[i]),mx:mx.map((v,i)=>v||Hm[i]),yr,drop,src:"kma",nY:yr.length,y0:yr.length?yr[0].y:Y1,y1:yr.length?yr[yr.length-1].y:Y2}}
 const k=n(s.manH)/(PROF.reduce((a,b,i)=>a+b*DAYS[i],0)/365.25),H=PROF.map(v=>v*k);return{H,mn:H,mx:H,yr:[],src:"manual",nY:0}}

// ---------- 기상청 시간자료 (경사면 일사·온도 손실) ----------
// 최근 3년 시간별 일사·기온 → 현장 경사·방위로 월별 경사면/수평 비율과 온도 손실을 계산 (10년 일사 합계는 일자료 그대로)
// 모델: Erbs 직산 분리 + 등방성 경사면(지면 반사율 0.2) · 셀 온도 = 기온 + (NOCT−20)/800 × 경사면 일사 · 출처 Duffie & Beckman, Solar Engineering of Thermal Processes
const HY=[Y2-2,Y2-1,Y2];
const HR=(()=>{try{return JSON.parse(localStorage.getItem("gsim116-hr")||"{}")}catch(e){return{}}})();// {stn:{t,y:{2024:{1:{ic,ta}}}}}
const HS={};const TRM={};
function hrSave(){const ks=Object.keys(HR).sort((a,b)=>(HR[b].t||0)-(HR[a].t||0));ks.slice(4).forEach(k=>delete HR[k]);// 최근 4개 관측소만 보관
 for(let i=0;i<3;i++){try{localStorage.setItem("gsim116-hr",JSON.stringify(HR));return}catch(e){const k=Object.keys(HR).sort((a,b)=>(HR[a].t||0)-(HR[b].t||0))[0];if(!k)return;delete HR[k]}}}
function hrCnt(stn){const h=HR[stn];if(!h)return 0;let c=0;HY.forEach(y=>{for(let m=1;m<=12;m++){const d=h.y[y]&&h.y[y][m];if(d&&d.ic.filter(v=>v>0).length>100)c++}});return c}
const hrOk=stn=>hrCnt(stn)>=30;
async function hrLoad(stn){if(HS[stn]&&HS[stn].st==="loading")return;HR[stn]=HR[stn]||{t:0,y:{}};const H=HR[stn];const need=[];HY.forEach(y=>{for(let m=1;m<=12;m++)if(!(H.y[y]&&H.y[y][m]))need.push([y,m])});
 if(!need.length){HS[stn]={st:hrOk(stn)?"ok":"nodata"};render();return}
 HS[stn]={st:"loading",done:36-need.length};render();
 const one=async([y,m])=>{for(let t=0;t<3;t++){const r=await fetch(`/api/kma/asosh?stn=${stn}&y=${y}&m=${m}`,{credentials:"same-origin"});const j=await r.json().catch(()=>({}));
   if(r.ok){H.y[y]=H.y[y]||{};H.y[y][m]={ic:j.ic,ta:j.ta};HS[stn].done++;return}if(r.status===503)throw{msg:"서버에 기상청 키가 없음"};if(r.status!==502||t===2)throw{msg:j.msg||("HTTP "+r.status)};await new Promise(z=>setTimeout(z,1200*(t+1)))}};
 try{for(let i=0;i<need.length;i+=4){await Promise.all(need.slice(i,i+4).map(one));render()}H.t=Date.now();hrSave();HS[stn]={st:hrOk(stn)?"ok":"nodata"}}catch(e){H.t=Date.now();hrSave();HS[stn]={st:"err",msg:(e&&e.msg)||"오류"}}render()}
function trans(s){if(!hrOk(s.stn))return null;const H=HR[s.stn],st=stnOf(s.stn),la=st[2],lo=st[3];
 const b=Math.max(0,Math.min(60,n(s.tilt))),g=Math.max(-180,Math.min(180,n(s.az))),tc=n(gv(s,"tc",-0.34))/100,no=n(gv(s,"noct",45));
 const key=[s.stn,b,g,tc,no,hrCnt(s.stn)].join("|");if(TRM[key])return TRM[key];
 const R=Math.PI/180,sb=Math.sin(b*R),cb=Math.cos(b*R),sg=Math.sin(g*R),cg=Math.cos(g*R),sp=Math.sin(la*R),cp=Math.cos(la*R);
 const G=Array(12).fill(0),P=Array(12).fill(0),PT=Array(12).fill(0),ys=new Set(),HP=Array.from({length:12},()=>Array(24).fill(0));
 HY.forEach(y=>{for(let m=1;m<=12;m++){const d=H.y[y]&&H.y[y][m];if(!d)continue;ys.add(y);
  for(let i=0;i<d.ic.length;i++){const v=d.ic[i];if(v<=0)continue;const day=Math.floor(i/24)+1,hh=i%24;
   const doy=Math.round((Date.UTC(y,m-1,day)-Date.UTC(y,0,0))/864e5),B=2*Math.PI*(doy-1)/365;
   const eot=229.18*(0.000075+0.001868*Math.cos(B)-0.032077*Math.sin(B)-0.014615*Math.cos(2*B)-0.04089*Math.sin(2*B));
   const dec=0.006918-0.399912*Math.cos(B)+0.070257*Math.sin(B)-0.006758*Math.cos(2*B)+0.000907*Math.sin(2*B)-0.002697*Math.cos(3*B)+0.00148*Math.sin(3*B);
   const w=(((hh-0.5)*60-540+lo*4+eot)/4-180)*R;// 값 = 직전 1시간 누적 → 30분 전 기준 · 한국 표준시 = UTC+9
   const sd=Math.sin(dec),cd=Math.cos(dec),cw=Math.cos(w),cz=sp*sd+cp*cd*cw;const ghi=v/100/0.0036;
   const I0=1367*(1+0.033*Math.cos(2*Math.PI*doy/365))*Math.max(cz,0),kt=I0>0?Math.min(ghi/I0,1):1;
   let df=kt<=0.22?1-0.09*kt:kt<=0.8?0.9511-0.1604*kt+4.388*kt*kt-16.638*kt**3+12.336*kt**4:0.165;if(cz<0.087)df=1;
   const ct=sd*sp*cb-sd*cp*sb*cg+cd*cp*cb*cw+cd*sp*sb*cg*cw+cd*sb*sg*Math.sin(w),rb=cz>=0.087?Math.max(0,ct)/cz:0;
   const Dh=ghi*df,poa=(ghi-Dh)*Math.min(rb,5)+Dh*(1+cb)/2+ghi*0.2*(1-cb)/2;const ta=d.ta[i]>-999?d.ta[i]/10:15;
   const pt=poa*(1+tc*(ta+(no-20)/800*poa-25));G[m-1]+=ghi;P[m-1]+=poa;PT[m-1]+=pt;if(pt>0)HP[m-1][(hh+23)%24]+=pt/* 값 = 직전 1시간 → 시작 시각 */}}});
 if(G.some(v=>!v))return null;const yl=[...ys].sort();
 return TRM[key]={f:P.map((p,i)=>p/G[i]),tl:PT.map((p,i)=>1-p/P[i]),hp:HP,y0:yl[0],y1:yl[yl.length-1]}}
// ---------- 전기요금표 (tariff.js · 내부 데이터) → 발전 시간대 가중평균 전력량요금 ----------
// 달×시각 발전 분포(기상청 시간자료 · 현장 경사·방위)에 계절·시간대 요금을 곱해 평균
// 요일: 평일 5/7 · 토요일 1/7(최대부하 → 중간부하) · 일요일 1/7(전 시간 경부하) — 요금표의 토요일·공휴일 기준, 일요일 외 공휴일은 반영하지 않음
const tarOpt=k=>{const T=window.TARIFF16;if(!T||!k)return null;const[gi,oi]=String(k).split(".").map(Number);const g=T.groups[gi],o=g&&g.o[oi];return o?{g,o,nm:g.g+" "+o[0],tou:Array.isArray(o[1][0])}:null};
function tarCalc(s){const T=window.TARIFF16,x=tarOpt(s.tarK);if(!x)return null;const tr=trans(s);if(!tr||!tr.hp)return{x,wait:1};
 let sum=0,w=0;const se=[0,0,0],sw=[0,0,0];
 for(let m=0;m<12;m++){const q=T.season[m];for(let h=0;h<24;h++){const g=tr.hp[m][h];if(!g)continue;let r;
  if(x.tou){const R=x.o[1][q],b=T.band(q,h);r=(5*R[b]+R[b===2?1:b]+R[0])/7}else r=x.o[1][q];
  sum+=g*r;w+=g;se[q]+=g*r;sw[q]+=g}}
 return w?{x,v:Math.round(sum/w*10)/10,se:se.map((v,i)=>sw[i]?Math.round(v/sw[i]*10)/10:0)}:{x,wait:1}}
function tarUI(s){const T=window.TARIFF16;if(!T)return"";const r=s.tarK?tarCalc(s):null;
 return`<div class="gs-ref"><label class="gs-f"><span>전기요금표에서 계산 <b class="gs-asof">${T.asOf} 기준</b></span><select class="gs-in" style="width:100%" onchange="gs116Tar(this.value)"><option value="">직접 입력 (요금표 사용 안 함)</option>${T.groups.map((g,gi)=>`<optgroup label="${g.g} · ${g.note}">${g.o.map((o,oi)=>`<option value="${gi}.${oi}" ${s.tarK===gi+"."+oi?"selected":""}>${g.g} ${o[0]}</option>`).join("")}</optgroup>`).join("")}</select></label>
 ${r?(r.wait?`<div class="gs-ost">기상청 시간자료를 받은 뒤 계산됩니다 (예측 기준 › 시간자료 계산)</div>`:`<div class="gs-ost"><span class="ok">● ${esc(r.x.nm)} · 발전 시간대 가중평균 ${r.v}원/kWh</span> (여름 ${r.se[0]} · 봄·가을 ${r.se[1]} · 겨울 ${r.se[2]})</div>`):""}
 <div class="gs-ost">출처: ${T.src} <b>${T.asOf}</b> · 이후 요금 개정은 반영되지 않음 · 전력량요금만 (기본요금·기후환경요금·연료비조정요금·부가세·기금 제외) · 토요일은 최대부하를 중간부하로, 일요일은 경부하로 계산</div></div>`}
window.gs116Tar=k=>{const s=sim();if(!s)return;if(k)s.tarK=k;else delete s.tarK;const r=k?tarCalc(s):null;if(r&&r.v)s.tariff=r.v;touch(s);render()};
// ---------- SMP 참고값 (서버 /api/smp · 전력거래소) ----------
let SMPST=null;
window.gs116Smp=async()=>{const s=sim();if(!s||SMPST==="loading")return;SMPST="loading";render();
 try{const r=await fetch("/api/smp",{credentials:"same-origin"});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(r.status===503?"서버에 SMP 인증키가 없음":(j.msg||("HTTP "+r.status)));
  const jeju=sidoOf(s)==="제주",a=jeju?j.jeju:j.land;if(!a||!a.y||a.y.day==null)throw new Error("받은 자료가 없음");const d=x=>x.slice(2,4)+"."+x.slice(4,6)+"."+x.slice(6,8);
  const s2=sim();if(!s2)return;s2.smp=Math.round(a.y.day*10)/10;s2.smpRef=`${jeju?"제주":"육지"} ${d(j.from)}~${d(j.to)} · 09~17시 평균 ${a.y.day}원 적용 (전체 시간 ${a.y.avg}원 · 최근 30일 09~17시 ${a.m.day}원)`;SMPST=null;touch(s2)}catch(e){SMPST={err:String(e.message||e)}}render()};
function smpUI(s){return`<div class="gs-ref"><button class="btn btn-sm" onclick="gs116Smp()" ${SMPST==="loading"?"disabled":""}>${SMPST==="loading"?'<span class="gs-spin"></span>받는 중 (30초쯤)':"SMP 불러오기"}</button><span class="gs-ost" style="margin:0">전력거래소 하루전 SMP · 최근 12개월 발전 시간대(09~17시) 평균 · 참고값이며 장기 전망이 아님</span>
 ${SMPST&&SMPST.err?`<div class="gs-ost"><span class="bad">SMP를 받지 못함: ${esc(SMPST.err)}</span></div>`:""}${s.smpRef?`<div class="gs-ost"><span class="ok">● ${esc(s.smpRef)}</span></div>`:""}</div>`}
// 실측 보정: 남동발전 신규 설비 실측 / 이 모델의 이론값 (scratch 역검증 결과 · 준공 5년 이내 6개소 10개 연도)
const CAL={med:[-13.8,"신규 설비 실측 중앙값"],p25:[-23.5,"신규 설비 실측 하위 25%"],none:[0,"보정 없음"],custom:[null,"직접 입력"]};
const CALSRC="한국남동발전 시간대별 태양광 발전실적(공공데이터포털) 2022~2024 · 준공 5년 이내 6개 발전소 10개 연도 · 인근 기상청 시간 일사로 계산한 이론값 대비";
const gv=(s,k,d)=>s[k]==null||s[k]===""?d:s[k];
function calV(s){const c=gv(s,"cal","med");return c==="custom"?n(s.calV):(CAL[c]||CAL.med)[0]}

// ---------- 계산 ----------
function poaF(s,m){const b=Math.max(0,Math.min(60,n(s.tilt))),az=Math.min(180,Math.abs(n(s.az)));const f=1+(T30[m]-1)*Math.min(b,30)/30-Math.max(0,b-30)*0.0035;const fa=1-(1-Math.cos(az*Math.PI/180))*0.15*Math.min(1.6,b/30);return f*fa}
function prOf(s,noT){let p=1;LOSS.forEach(([k,,d])=>{if(noT&&k==="temp")return;p*=1-n(s.loss[k]!=null?s.loss[k]:d)/100});return{base:p,pr:p*(1-n(s.shade)/100)*(1+n(s.cool)/100)}}
function irrCalc(cf){const f=r=>cf.reduce((a,v,i)=>a+v/Math.pow(1+r,i),0);let lo=-0.99,hi=1;if(f(lo)*f(hi)>0)return NaN;for(let i=0;i<200;i++){const md=(lo+hi)/2;if(f(lo)*f(md)<=0)hi=md;else lo=md}return(lo+hi)/2}
function revY(s,model,g,y){const e=(r)=>Math.pow(1+n(r)/100,y-1);switch(model){
 case"self":{const sr=n(s.selfR)/100;return g*sr*n(s.tariff)*e(s.tEsc)+g*(1-sr)*n(s.smp)*e(s.sEsc)}
 case"ppa":return g*n(s.ppa)*e(s.ppaEsc);
 case"rps":return g*n(s.smp)*e(s.sEsc)+(y<=n(s.recY)?g/1000*n(s.recW)*n(s.rec):0);
 default:return g*n(s.fix)}}
function calc(s,model){model=model||s.rev;const I=irr(s),cap=n(s.cap);const TR=I.src!=="fleet"&&gv(s,"tr","hr")!=="simple"?trans(s):null,P=prOf(s,!!TR);
 const pf=m=>TR?TR.f[m]:poaF(s,m),tk=m=>TR?1-TR.tl[m]:1,poa=I.H.map((h,m)=>h*pf(m));
 const CV=I.src==="fleet"?0:calV(s),K=1+CV/100,mul=m=>pf(m)*tk(m)*P.pr*K;
 const FL=I.src==="fleet"?EWP[I.sido].m:null,fk=(1-n(s.shade)/100)*(1+n(s.cool)/100);
 const Em=FL?FL.map((h,m)=>h*DAYS[m]*cap*fk):I.H.map((h,m)=>h*mul(m)*DAYS[m]*cap),E=Em.reduce((a,b)=>a+b,0);
 const EmMin=FL?Em:I.mn.map((h,m)=>h*mul(m)*DAYS[m]*cap),EmMax=FL?Em:I.mx.map((h,m)=>h*mul(m)*DAYS[m]*cap);
 const tlY=TR?1-poa.reduce((a,p,m)=>a+p*DAYS[m]*tk(m),0)/poa.reduce((a,p,m)=>a+p*DAYS[m],0):null;
 const Hy=I.H.reduce((a,h,m)=>a+h*DAYS[m],0),POAy=poa.reduce((a,p,m)=>a+p*DAYS[m],0);
 // 연도별 편차 → P90
 let sd=0;if(I.yr.length>=3){const mean=I.yr.reduce((a,x)=>a+x.tot,0)/I.yr.length;sd=Math.sqrt(I.yr.reduce((a,x)=>a+Math.pow(x.tot/mean-1,2),0)/(I.yr.length-1))}
 const N=Math.max(1,Math.min(30,n(s.years)||20)),capex=cap*n(s.capexK),loan=capex*n(s.loan)/100,r=n(s.rate)/100,T=Math.max(1,n(s.term));const pay=loan?(r?loan*r/(1-Math.pow(1+r,-T)):loan/T):0;
 const rows=[];let cum=-capex,cumE=-(capex-loan),pb=null,bal=loan;
 for(let y=1;y<=N;y++){const g=y===1?E:E*(1-n(s.deg1)/100)*Math.pow(1-n(s.degY)/100,y-2);const rev=revY(s,model,g,y);
  const om=cap*n(s.omK)*Math.pow(1+n(s.omEsc)/100,y-1),ins=capex*n(s.ins)/100,rent=rev*n(s.rent)/100,inv=y===n(s.invRepY)?cap*n(s.invRepK):0,cost=om+ins+rent+inv,net=rev-cost;
  const it=bal*r,pp=y<=T&&loan?pay:0,prin=Math.max(0,pp-it);bal=Math.max(0,bal-prin);const eq=net-pp;
  const prev=cum;cum+=net;cumE+=eq;if(pb==null&&cum>=0)pb=y-1+(net?-prev/net:0);
  rows.push({y,g,rev,om,ins,rent,inv,cost,net,cum,debt:pp,eq,cumE})}
 const d=n(s.disc)/100,pv=(v,y)=>v/Math.pow(1+d,y);
 const npv=-capex+rows.reduce((a,x)=>a+pv(x.net,x.y),0),pIrr=irrCalc([-capex,...rows.map(x=>x.net)]),eIrr=loan?irrCalc([-(capex-loan),...rows.map(x=>x.eq)]):pIrr;
 const lcoe=(capex+rows.reduce((a,x)=>a+pv(x.cost,x.y),0))/Math.max(1,rows.reduce((a,x)=>a+pv(x.g,x.y),0));
 const gT=rows.reduce((a,x)=>a+x.g,0),revT=rows.reduce((a,x)=>a+x.rev,0);
 return{I,P,TR,K,CV,tlY,Eraw:E/K,prT:POAy&&cap?E/(POAy*cap):0,poa,Em,EmMin,EmMax,E,Hy,POAy,sd,p90:E*(1-1.282*sd),p99:E*(1-2.326*sd),hrs:cap?E/cap/365:0,cf:cap?E/cap/8760:0,rows,N,capex,loan,npv,pIrr,eIrr,lcoe,pb,gT,revT,co2:gT/1000*n(s.ef),co2y:E/1000*n(s.ef)}}

// ---------- 보고서 지면 (제안서용 그림 · 표) ----------
// 그림은 색을 속성으로 직접 넣은 SVG — 화면·복사·PNG·인쇄가 같은 모양 · 제목·부제·범례·출처가 그림 안에 들어감
// 색: 남청 #1d4f91 / 주황 #e0601c (색각 이상·대비 검사 통과) · 음수 = 적색 · 강조 아닌 것 = 회색
const PAL={s1:"#2563eb",s2:"#d97706",mute:"#cbd5e1",neg:"#dc2626",tot:"#334155",grid:"#edf0f5",axis:"#c3cad6",tx:"#0f172a",tx2:"#475569",tx3:"#94a3b8"};
const GFONT="Pretendard,'Malgun Gothic','맑은 고딕',sans-serif";
const MN=["1월","2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월"];
function niceStep(v){if(!(v>0))return 1;const e=Math.pow(10,Math.floor(Math.log10(v))),f=v/e;return(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*e}
function tickList(lo,hi,n){const st=niceStep((hi-lo)/n),a=Math.floor(lo/st)*st,b=Math.ceil(hi/st)*st,r=[];for(let v=a;v<=b+st/2;v+=st)r.push(Math.round(v*1e6)/1e6);return r}
const tw=t=>[...String(t)].reduce((a,c)=>a+(c.charCodeAt(0)>255?12.6:7.2),0);
const TX=(x,y,t,o)=>{o=o||{};return`<text x="${x}" y="${y}" font-size="${o.s||12.5}"${o.b?' font-weight="700"':""} fill="${o.c||PAL.tx2}"${o.a?` text-anchor="${o.a}"`:""}>${esc(String(t))}</text>`};
function yAxis(x0,x1,y,ts,fmt){return ts.map(v=>`<line x1="${x0}" x2="${x1}" y1="${y(v)}" y2="${y(v)}" stroke="${v===0?PAL.axis:PAL.grid}" stroke-width="1"/>`+TX(x0-10,y(v)+4,fmt(v),{s:12,a:"end"})).join("")}
function barV(x,y0,y1,w,f,tt){const h=Math.abs(y0-y1);if(h<.5)return"";const r=Math.min(6,w/2,h);const d=y1<y0?`M${x} ${y0}V${y1+r}Q${x} ${y1} ${x+r} ${y1}H${x+w-r}Q${x+w} ${y1} ${x+w} ${y1+r}V${y0}Z`:`M${x} ${y0}V${y1-r}Q${x} ${y1} ${x+r} ${y1}H${x+w-r}Q${x+w} ${y1} ${x+w} ${y1-r}V${y0}Z`;return`<path d="${d}" fill="${f}"${tt?` data-tt="${esc(tt)}"`:""}/>`}
function barH(x0,x1,y,h,f,tt){const w=Math.abs(x1-x0);if(w<.5)return"";const r=Math.min(6,h/2,w),x=Math.min(x0,x1),right=x1>=x0;const d=right?`M${x} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h-r}Q${x+w} ${y+h} ${x+w-r} ${y+h}H${x}Z`:`M${x+w} ${y}H${x+r}Q${x} ${y} ${x} ${y+r}V${y+h-r}Q${x} ${y+h} ${x+r} ${y+h}H${x+w}Z`;return`<path d="${d}" fill="${f}"${tt?` data-tt="${esc(tt)}"`:""}/>`}
// 그림 틀: 번호·제목 / 부제 / 범례(오른쪽) / 본문 / 출처
function frame(o){const{W,H}=o;let lg="",lx=W-24;
 (o.legend||[]).slice().reverse().forEach(([k,c,l])=>{lx-=tw(l);lg+=TX(lx,33,l,{s:12.5,c:PAL.tx2});lx-=20;
  lg+=k==="line"?`<line x1="${lx}" x2="${lx+14}" y1="29" y2="29" stroke="${c}" stroke-width="2.5"/><circle cx="${lx+7}" cy="29" r="3.5" fill="#fff" stroke="${c}" stroke-width="2"/>`:k==="dash"?`<line x1="${lx}" x2="${lx+14}" y1="29" y2="29" stroke="${c}" stroke-width="2" stroke-dasharray="4 3"/>`:k==="range"?`<line x1="${lx+7}" x2="${lx+7}" y1="22" y2="36" stroke="${c}" stroke-width="1.5"/><line x1="${lx+2}" x2="${lx+12}" y1="22" y2="22" stroke="${c}" stroke-width="1.5"/><line x1="${lx+2}" x2="${lx+12}" y1="36" y2="36" stroke="${c}" stroke-width="1.5"/>`:k==="dot"?`<circle cx="${lx+7}" cy="29" r="5" fill="${c}"/>`:`<rect x="${lx}" y="23" width="13" height="13" rx="3" fill="${c}"/>`;lx-=18});
 return`<svg viewBox="0 0 ${W} ${H}" class="gp-svg" font-family="${GFONT}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#ffffff"/>
 ${TX(24,34,o.title,{s:17,b:1,c:PAL.tx})}${TX(24,58,o.sub,{s:12.5,c:PAL.tx2})}${lg}${o.body}
 <line x1="24" x2="${W-24}" y1="${H-30}" y2="${H-30}" stroke="${PAL.grid}"/>${TX(24,H-11,"자료: "+o.src,{s:11,c:PAL.tx3})}${TX(W-24,H-11,"SE EPC 발전량 예측",{s:11,c:PAL.tx3,a:"end"})}</svg>`}


// ---------- 화면용 차트 (공통 차트 SC116 · 12/11) — 정지 그림은 복사·PNG·인쇄용으로 숨겨 둠 ----------
const SCq=()=>window.SC116;
function lMonth(C){const S=SCq();if(!S)return"";const v=C.Em.map(x=>x/1000),R=C.I.src==="kma"&&!C.I.fb,nY=C.I.nY;
 return S.card({title:"월별 예상 발전량 (1년차)",desc:`연간 ${F1(C.E/1000)} MWh · 일평균 발전시간 ${F2(C.hrs)} h · 이용률 ${PC(C.cf)} · 단위 MWh${R?` · 회색 선 = ${nY}개년 최소·최대`:""}`,
  body:S.bar({labels:MN,h:300,series:[{label:"예상 발전량",color:"var(--scA)",values:v}],lines:R?[{label:nY+"개년 최대",color:"var(--text-dim)",tick:1,values:C.EmMax.map(x=>x/1000)},{label:nY+"개년 최소",color:"var(--text-dim)",tick:1,values:C.EmMin.map(x=>x/1000)}]:[],legend:R?undefined:false,fmt:x=>F1(x)+" MWh",
  tipText:i=>`${MN[i]}\n예상 발전량 ${F1(v[i])} MWh\n일 발전시간 ${F2(C.Em[i]/DAYS[i]/Math.max(1,C.cap))} h${R?`\n${nY}개년 최소 ${F1(C.EmMin[i]/1000)} MWh\n${nY}개년 최대 ${F1(C.EmMax[i]/1000)} MWh`:""}\n수평면 일사 ${F2(C.I.H[i])} kWh/m²·일`})})}
function lYears(C){const S=SCq();if(!S)return"";const yr=C.I.yr,mean=yr.reduce((a,x)=>a+x.tot,0)/yr.length,E=yr.map(x=>C.E*x.tot/mean/1000),p50=C.E/1000,p90=C.p90/1000,lo=Math.min(...E,p90),hi=Math.max(...E),pad=Math.max((hi-lo)*.35,p50*.02);
 return S.card({title:"연도별 기상 조건에 따른 발전량",desc:`${yr[0].y}~${yr[yr.length-1].y}년 각 해의 ${C.I.src==="fleet"?"지역 실적":"일사"}를 같은 설비에 적용 · 연 편차 ±${(C.sd*100).toFixed(1)}% · 주황 = P50 ${F0(p50)} · 점선 = P90 ${F0(p90)} MWh`,
  body:S.area({line:1,labels:yr.map(x=>String(x.y)),h:280,yMin:lo-pad,yMax:hi+pad,series:[{label:"연도별 발전량",color:"var(--scA)",sw:3.2,values:E}],lines:[{label:"P50",color:"var(--scT)",dash:false,values:E.map(()=>p50)},{label:"P90",color:"var(--text-dim)",values:E.map(()=>p90)}],fmt:x=>F1(x)+" MWh",
  tipTitle:i=>yr[i].y+"년 조건",tipExtra:i=>"평균 대비 "+((yr[i].tot/mean-1)*100).toFixed(1)+"%"})})}
function lLoss(C){const S=SCq();if(!S||!C._loss)return"";const st=C._loss.st;
 return S.card({title:"발전량 손실 구성",desc:`종합 성능비(PR) ${PC(C.prT)} · 항목별 연간 증감 · 파랑 = 증가 · 빨강 = 손실 · 최종 발전량 ${F0(C._loss.cur/1000)} MWh`,
  body:S.hbar({h:Math.max(200,st.length*40),items:st.map(([l,v,p])=>({label:l,value:Math.abs(v/1000),color:v>=0?"var(--scA)":"var(--scNeg)",txt:`${v>=0?"+":"−"}${F1(Math.abs(v/1000))} MWh${p!=null?" · "+p+"%":""}`,tip:`${l}\n증감 ${v>=0?"+":"-"}${F1(Math.abs(v/1000))} MWh${p!=null?"\n비율 "+p+"%":""}`}))})})}
function lFleet(C,s){const S=SCq();if(!S)return"";const sd=sidoOf(s),E=EWP[sd],cap=Math.max(1,n(s.cap)),mh=C.Em.map((v,m)=>v/DAYS[m]/cap),fh=E.m,ya=fh.reduce((a,v,i)=>a+v*DAYS[i],0)/365.25,d=(C.hrs/ya-1)*100;
 return S.card({title:sd+" 실제 발전소 대비 검증",desc:`이 설비 예측 ${F2(C.hrs)} h/일 vs ${sd} 평균 ${F2(ya)} h/일 (${d>=0?"+":""}${d.toFixed(1)}%) · 단위 h/일`,
  body:S.bar({labels:MN,h:280,xfmt:l=>l.replace("월",""),series:[{label:"이 설비 예측",color:"var(--scA)",values:mh}],lines:[{label:sd+" 실적 평균",color:"var(--scT)",dash:false,values:fh}],fmt:x=>F2(x)+" h",tipExtra:i=>"차이 "+((mh[i]/fh[i]-1)*100).toFixed(1)+"%"}),foot:{text:"자료: "+EWPSRC}})}
function lGen(C,s){const S=SCq();if(!S)return"";const R=C.rows;
 return S.card({title:C.N+"년 연차별 발전량",desc:`누적 ${F0(C.gT/1000)} MWh · 열화 2년차 ${s.deg1}%, 이후 연 ${s.degY}% · 단위 MWh`,body:S.bar({labels:R.map(x=>x.y+"년차"),xfmt:l=>l.replace("년차",""),h:260,legend:false,series:[{label:"연간 발전량",color:"var(--scA)",values:R.map(x=>x.g/1000)}],fmt:x=>F1(x)+" MWh"})})}
function lCash(C){const S=SCq();if(!S)return"";const R=[{y:0,cum:-C.capex},...C.rows];
 return S.card({title:"누적 현금흐름",desc:`단위 억원 · 빨강(0 아래) = 투자 회수 전${(C.capex>0&&C.pb!=null)?` · 세로선 = 투자 회수 ${F1(C.pb)}년`:""}`,body:S.bar({labels:R.map(x=>x.y+"년차"),xfmt:l=>l.replace("년차",""),h:260,legend:false,series:[{label:"누적 현금흐름",color:"var(--scA)",negColor:"var(--scNeg)",values:R.map(x=>x.cum/1e8)}],marks:(C.capex>0&&C.pb!=null)?[{at:C.pb+.5,label:"투자 회수 "+F1(C.pb)+"년"}]:[],fmt:x=>F2(x)+"억"})})}
function fMonth(C,no,src){const W=1200,H=430,pl=70,pr=28,T=88,B=H-64,v=C.Em.map(x=>x/1000),R=C.I.src==="kma"&&!C.I.fb,vx=R?C.EmMax.map(x=>x/1000):v;
 const ts=tickList(0,Math.max(...vx)*1.1,5),top=ts[ts.length-1],y=t=>T+(B-T)*(1-t/top),bw=(W-pl-pr)/12,imx=v.indexOf(Math.max(...v)),imn=v.indexOf(Math.min(...v));let g=yAxis(pl,W-pr,y,ts,F0);
 v.forEach((h,i)=>{const w=Math.min(64,bw*.62),x=pl+bw*i+(bw-w)/2,cx=x+w/2;g+=barV(x,y(0),y(h),w,PAL.s1,`${MN[i]} 예상 발전량\n${F1(h)} MWh · 일 ${F2(C.Em[i]/DAYS[i]/Math.max(1,C.cap))} h${R?`\n${C.I.nY}개년 범위 ${F1(C.EmMin[i]/1000)} ~ ${F1(C.EmMax[i]/1000)} MWh`:""}\n수평면 일사 ${F2(C.I.H[i])} kWh/m²·일`);
  if(R){const a=y(C.EmMax[i]/1000),b=y(C.EmMin[i]/1000);g+=`<g stroke="${PAL.tx2}" stroke-width="1.6" stroke-linecap="round"><line x1="${cx}" x2="${cx}" y1="${a}" y2="${b}"/><line x1="${cx-6}" x2="${cx+6}" y1="${a}" y2="${a}"/><line x1="${cx-6}" x2="${cx+6}" y1="${b}" y2="${b}"/></g>`}
  if(i===imx||i===imn)g+=TX(cx,(R?Math.min(y(h),y(C.EmMax[i]/1000)):y(h))-9,F1(h),{s:13,b:1,c:PAL.tx,a:"middle"});
  g+=TX(cx,B+22,MN[i],{s:12.5,a:"middle"})});
 g+=TX(pl,T-12,"MWh",{s:11.5,c:PAL.tx3});
 return frame({W,H,no,title:"월별 예상 발전량 (1년차)",sub:`연간 ${F1(C.E/1000)} MWh · 일평균 발전시간 ${F2(C.hrs)} h · 이용률 ${PC(C.cf)} · 최대 ${MN[imx]}, 최소 ${MN[imn]}`,legend:[["bar",PAL.s1,"예상 발전량"],...(R?[["range",PAL.tx,`${C.I.nY}개년 최소~최대`]]:[])],src,body:g})}
function fYears(C,no,src){const yr=C.I.yr,W=760,H=420,pl=64,pr=112,T=88,B=H-64,mean=yr.reduce((a,x)=>a+x.tot,0)/yr.length,E=yr.map(x=>C.E*x.tot/mean/1000),p50=C.E/1000,p90=C.p90/1000;
 const mn=Math.min(...E,p90),mx=Math.max(...E),pad=Math.max((mx-mn)*.35,p50*.02),ts=tickList(mn-pad,mx+pad,4),lo=ts[0],hi=ts[ts.length-1],y=t=>T+(B-T)*(1-(t-lo)/(hi-lo)),bw=(W-pl-pr)/yr.length;let g=yAxis(pl,W-pr,y,ts,F0);
 const im=E.indexOf(mx),il=E.indexOf(Math.min(...E));
 g+=`<line x1="${pl}" x2="${W-pr}" y1="${y(p50)}" y2="${y(p50)}" stroke="${PAL.s2}" stroke-width="3"/>`+TX(W-pr+8,y(p50)+4,`P50 ${F0(p50)}`,{s:12,b:1,c:PAL.tx})+`<line x1="${pl}" x2="${W-pr}" y1="${y(p90)}" y2="${y(p90)}" stroke="${PAL.tx2}" stroke-width="2.2" stroke-dasharray="6 4"/>`+TX(W-pr+8,y(p90)+4,`P90 ${F0(p90)}`,{s:12,b:1,c:PAL.tx2});
 yr.forEach((x,i)=>{const cx=pl+bw*i+bw/2;g+=`<line x1="${cx}" x2="${cx}" y1="${y(p50)}" y2="${y(E[i])}" stroke="${PAL.mute}" stroke-width="1.5"/><circle cx="${cx}" cy="${y(E[i])}" r="6.5" fill="${PAL.s1}" stroke="#fff" stroke-width="2" data-tt="${x.y}년 조건\n${F1(E[i])} MWh (평균 대비 ${((x.tot/mean-1)*100).toFixed(1)}%)"/>`;
  if(i===im||i===il)g+=TX(cx,y(E[i])+(i===im?-14:22),F0(E[i]),{s:12,b:1,c:PAL.tx,a:"middle"});g+=TX(cx,B+22,String(x.y),{s:12,a:"middle"})});
 g+=TX(pl,T-12,"MWh",{s:11.5,c:PAL.tx3});
 return frame({W,H,no,title:"연도별 기상 조건에 따른 발전량",sub:`${yr[0].y}~${yr[yr.length-1].y}년 각 해의 ${C.I.src==="fleet"?"지역 실적":"일사"}를 같은 설비에 적용 · 연 편차 ±${(C.sd*100).toFixed(1)}%`,legend:[["dot",PAL.s1,"연도별"],["line",PAL.s2,"P50"],["dash",PAL.tx2,"P90"]],src,body:g})}
function fLoss(C,s,no,src){const cap=n(s.cap),st=[["경사면 보정",(C.POAy-C.Hy)*cap]];let cur=C.POAy*cap;
 LOSS.forEach(([k,l,d])=>{let p=n(s.loss[k]!=null?s.loss[k]:d);if(k==="temp"&&C.TR){p=+(C.tlY*100).toFixed(1);l="온도 손실 (시간별 기온)"}const v=-cur*p/100;st.push([l,v,p]);cur+=v});if(n(s.shade)){const v=-cur*n(s.shade)/100;st.push(["음영",v,n(s.shade)]);cur+=v}if(n(s.cool)){const v=cur*n(s.cool)/100;st.push(["수상 냉각 효과",v,n(s.cool)]);cur+=v}if(C.CV){const v=cur*C.CV/100;st.push(["실측 보정",v,C.CV]);cur+=v}
 const W=760,H=420,pl=170,pr=150,T=96,B=H-52,rh=(B-T)/st.length,mx=Math.max(...st.map(x=>Math.abs(x[1])))/1000,ts=tickList(-mx,mx,4).filter(v=>Math.abs(v)<=mx*1.25),ext=Math.max(...ts.map(Math.abs)),x=v=>pl+(W-pl-pr)*(v+ext)/(2*ext);let g="";
 ts.forEach(v=>{g+=`<line x1="${x(v)}" x2="${x(v)}" y1="${T-6}" y2="${B}" stroke="${v===0?PAL.axis:PAL.grid}"/>`+TX(x(v),B+16,(v>0?"+":"")+F0(v),{s:11.5,a:"middle"})});
 st.forEach(([l,v,p],i)=>{const yy=T+rh*i,h=Math.min(20,rh*.62),by=yy+(rh-h)/2,val=v/1000;g+=TX(pl-12,by+h/2+4,l,{s:12.5,c:PAL.tx,a:"end"})+barH(x(0),x(val),by,h,v>=0?PAL.s1:PAL.neg,`${l}\n${val>=0?"+":""}${F1(val)} MWh${p!=null?` (${p}%)`:""}`)+TX(W-pr+12,by+h/2+4,`${val>=0?"+":""}${F1(val)} MWh${p!=null?` · ${p}%`:""}`,{s:12,c:PAL.tx2})});
 g+=TX(24,82,`수평면 ${F0(C.Hy*cap/1000)} → 경사면 ${F0(C.POAy*cap/1000)} → 발전량 ${F0(cur/1000)} MWh`,{s:12.5,b:1,c:PAL.tx});
 C._loss={st,cur};return frame({W,H,no,title:"발전량 손실 구성",sub:`종합 성능비(PR) ${PC(C.prT)} · 항목별 연간 증감 (MWh)`,legend:[["bar",PAL.s1,"증가"],["bar",PAL.neg,"손실"]],src,body:g})}
function fFleet(C,s,no){const sd=sidoOf(s),E=EWP[sd],cap=Math.max(1,n(s.cap)),mh=C.Em.map((v,m)=>v/DAYS[m]/cap),fh=E.m,W=760,H=420,pl=56,pr=28,T=88,B=H-64;
 const ts=tickList(0,Math.max(...mh,...fh)*1.12,4),top=ts[ts.length-1],y=v=>T+(B-T)*(1-v/top),bw=(W-pl-pr)/12;let g=yAxis(pl,W-pr,y,ts,v=>F1(v));
 mh.forEach((v,i)=>{const w=Math.min(36,bw*.62),x=pl+bw*i+(bw-w)/2;g+=barV(x,y(0),y(v),w,PAL.s1,`${MN[i]}\n이 설비 예측 ${F2(v)} h/일\n${sd} 실적 ${F2(fh[i])} h/일 (${((v/fh[i]-1)*100).toFixed(1)}%)`)+TX(x+w/2,B+22,String(i+1),{s:12,a:"middle"})});
 const pts=fh.map((v,i)=>[pl+bw*i+bw/2,y(v)]);g+=`<path d="${pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ")}" fill="none" stroke="${PAL.s2}" stroke-width="3.2" stroke-linejoin="round"/>`+pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fff" stroke="${PAL.s2}" stroke-width="2.6"/>`).join("");
 const ya=fh.reduce((a,v,i)=>a+v*DAYS[i],0)/365.25,d=(C.hrs/ya-1)*100;g+=TX(pl,T-12,"h/일",{s:11.5,c:PAL.tx3});
 return frame({W,H,no,title:`${sd} 실제 발전소 대비 검증`,sub:`이 설비 예측 ${F2(C.hrs)} h/일 vs ${sd} 평균 ${F2(ya)} h/일 (${d>=0?"+":""}${d.toFixed(1)}%)`,legend:[["bar",PAL.s1,"이 설비 예측"],["line",PAL.s2,`${sd} 실적 평균`]],src:EWPSRC,body:g})}
function fGen20(C,s,no,src){const R=C.rows,W=760,H=420,pl=64,pr=28,T=88,B=H-64,v=R.map(x=>x.g/1000),ts=tickList(0,Math.max(...v)*1.12,4),top=ts[ts.length-1],y=t=>T+(B-T)*(1-t/top),bw=(W-pl-pr)/R.length;let g=yAxis(pl,W-pr,y,ts,F0);
 R.forEach((x,i)=>{const w=Math.min(26,bw*.7),bx=pl+bw*i+(bw-w)/2;g+=barV(bx,y(0),y(v[i]),w,PAL.s1,`${x.y}년차\n${F1(v[i])} MWh`);if(i===0||i===R.length-1)g+=TX(bx+w/2,y(v[i])-9,F0(v[i]),{s:12,b:1,c:PAL.tx,a:"middle"});if(x.y===1||x.y%5===0)g+=TX(bx+w/2,B+22,String(x.y),{s:12,a:"middle"})});
 g+=TX(pl,T-12,"MWh",{s:11.5,c:PAL.tx3});
 return frame({W,H,no,title:`${C.N}년 연차별 발전량`,sub:`누적 ${F0(C.gT/1000)} MWh · 열화 2년차 ${s.deg1}%, 이후 연 ${s.degY}%`,legend:[["bar",PAL.s1,"연간 발전량"]],src,body:g})}
function fCash(C,s,no,src){const R=[{y:0,cum:-C.capex},...C.rows],W=760,H=420,pl=64,pr=28,T=88,B=H-64,v=R.map(x=>x.cum/1e8),ts=tickList(Math.min(0,...v),Math.max(0,...v),5),lo=ts[0],hi=ts[ts.length-1],y=t=>T+(B-T)*(1-(t-lo)/(hi-lo)),bw=(W-pl-pr)/R.length;let g=yAxis(pl,W-pr,y,ts,t=>F1(t));
 R.forEach((x,i)=>{const w=Math.min(24,bw*.7),bx=pl+bw*i+(bw-w)/2;g+=barV(bx,y(0),y(v[i]),w,v[i]<0?PAL.neg:PAL.s1,`${x.y}년차 누적 현금흐름\n${F2(v[i])}억원`);if(i===0||i===R.length-1)g+=TX(bx+w/2,v[i]<0?y(v[i])+18:y(v[i])-9,F1(v[i]),{s:12,b:1,c:PAL.tx,a:"middle"});if(x.y%5===0)g+=TX(bx+w/2,B+22,String(x.y),{s:12,a:"middle"})});
 if((C.capex>0&&C.pb!=null)){const px=pl+bw*(C.pb+0.5);g+=`<line x1="${px}" x2="${px}" y1="${T-4}" y2="${B}" stroke="${PAL.s2}" stroke-width="2.6" stroke-dasharray="6 4"/>`+TX(px+6,T+10,`투자 회수 ${F1(C.pb)}년`,{s:12.5,b:1,c:PAL.s2})}
 g+=TX(pl,T-12,"억원",{s:11.5,c:PAL.tx3});
 return frame({W,H,no,title:"누적 현금흐름",sub:`투자비 ${F1(C.capex/1e8)}억원 · ${C.N}년 누적 ${F1(v[v.length-1])}억원 · 세전`,legend:[["bar",PAL.neg,"회수 전"],["bar",PAL.s1,"회수 후"]],src,body:g})}

// ---------- 표 ----------
function tbl(id,no,title,unit,inner,src,cls){return`<div class="gp-tb" id="gst-${id}"><div class="gp-cap"><b>${esc(title)}</b>${unit?`<span>(단위: ${esc(unit)})</span>`:"<span></span>"}<button class="gp-btn" onclick="gs116Tbl('${id}')">표 복사</button></div><table class="gp-t ${cls||""}">${inner}</table>${src?`<div class="gp-src">자료: ${esc(src)}</div>`:""}</div>`}
function tOverview(s,C,wx){const tn=(TYPES.find(t=>t[0]===s.type)||TYPES[0])[1],rv=(REVS.find(r=>r[0]===s.rev)||[])[1],cap=n(s.cap);
 const P=[["설비 용량",`${cap.toLocaleString("ko-KR",{maximumFractionDigits:2})} kWp`],["설치 유형",tn],["경사각 / 방위각",`${s.tilt}° / ${s.az}° (남향 0°)`],["기상 자료",wx],
  ["수평면 일사량",`${F0(C.Hy)} kWh/m²·년 (일 ${F2(C.Hy/365.25)})`],["경사면 일사량",C.I.src==="fleet"?"지역 실적 적용":`${F0(C.POAy)} kWh/m²·년 (일 ${F2(C.POAy/365.25)})`],["종합 성능비 (PR)",C.I.src==="fleet"?"지역 실적에 포함":PC(C.prT)],["음영 손실",`${n(s.shade)}%`],["경사면·온도 계산",C.TR?`기상청 시간자료 ${C.TR.y0}~${C.TR.y1} (표준 모델, 온도 손실 ${(C.tlY*100).toFixed(1)}%)`:C.I.src==="fleet"?"지역 실적에 포함":"간이 계수"],["실측 보정",C.CV?`${C.CV>0?"+":""}${C.CV}% (${gv(s,"cal","med")==="custom"?"직접 입력":"남동발전 "+CAL[gv(s,"cal","med")][1]})`:C.I.src==="fleet"?"지역 실적에 포함":"미적용"],
  ["연간 발전량 (1년차)",`${F1(C.E/1000)} MWh`],["P90 발전량",C.sd?`${F1(C.p90/1000)} MWh (연 편차 ±${(C.sd*100).toFixed(1)}%)`:"-"],["일평균 발전시간 / 이용률",`${F2(C.hrs)} h / ${PC(C.cf)}`],[`${C.N}년 누적 발전량`,`${F0(C.gT/1000)} MWh`],
  ["모듈 열화",`2년차 ${s.deg1}%, 이후 연 ${s.degY}%`],["수익 모델",rv],["투자비",`${F1(C.capex/1e8)}억원 (${F0(n(s.capexK))}원/kWp)`],[`${C.N}년 누적 ${s.rev==="self"?"절감·수익":"수익"}`,`${F1(C.revT/1e8)}억원`],
  ["사업 IRR / NPV",`${(C.capex>0&&isFinite(C.pIrr))?(C.pIrr*100).toFixed(1)+"%":"-"} / ${F1(C.npv/1e8)}억원 (할인율 ${s.disc}%)`],["투자 회수 기간",(C.capex>0&&C.pb!=null)?`${F1(C.pb)}년`:"-"],["발전 단가 (LCOE)",`${F0(C.lcoe)}원/kWh`],["온실가스 감축",`연 ${F0(C.co2y)} tCO₂ (${C.N}년 ${F0(C.co2)} tCO₂)`]];
 let h="<tbody>";for(let i=0;i<P.length;i+=2)h+=`<tr><th>${P[i][0]}</th><td>${esc(P[i][1])}</td><th>${P[i+1]?P[i+1][0]:""}</th><td>${P[i+1]?esc(P[i+1][1]):""}</td></tr>`;return h+"</tbody>"}
function tMonth(C,s){const tot=C.Em.reduce((a,b)=>a+b,0),cap=Math.max(1,n(s.cap)),E=EWP[sidoOf(s)];const row=(l,a,t,c)=>`<tr${c?` class="${c}"`:""}><td>${l}</td>${a.map(v=>`<td>${v}</td>`).join("")}<td>${t}</td></tr>`;
 return`<thead><tr><th>구분</th>${MN.map(m=>`<th>${m}</th>`).join("")}<th>연간</th></tr></thead><tbody>
 ${row("수평면 일사 (kWh/m²·일)",C.I.H.map(F2),F2(C.Hy/365.25))}${C.I.src!=="fleet"?row("경사면 일사 (kWh/m²·일)",C.poa.map(F2),F2(C.POAy/365.25)):""}
 ${row("발전량 (MWh)",C.Em.map(v=>F1(v/1000)),F1(tot/1000),"tot")}${row("발전시간 (h/일)",C.Em.map((v,i)=>F2(v/DAYS[i]/cap)),F2(C.hrs))}
 ${E&&C.I.src!=="fleet"?row(`${sidoOf(s)} 실적 (h/일)`,E.m.map(F2),F2(E.m.reduce((a,v,i)=>a+v*DAYS[i],0)/365.25),"ref"):""}</tbody>`}
function tModels(s){const L=REVS.map(([k,l])=>({k,l,c:calc(s,k)})),mx=Math.max(.0001,...L.map(x=>(x.c.capex>0&&isFinite(x.c.pIrr))?x.c.pIrr:0));
 const as={self:`요금 ${F0(n(s.tariff))}원 · 자가소비 ${n(s.selfR)}%${s.tarK&&tarOpt(s.tarK)?` · ${tarOpt(s.tarK).nm} 전력량요금 (한전 요금표 ${window.TARIFF16.asOf})`:""}`,ppa:`${F0(n(s.ppa))}원/kWh${n(s.ppaEsc)?` · 연 +${s.ppaEsc}%`:""}`,rps:`SMP ${F0(n(s.smp))}원 + REC ${F0(n(s.rec))}원×${s.recW}`,fix:`${F0(n(s.fix))}원/kWh`};
 return`<thead><tr><th>수익 모델</th><th>단가 가정</th><th>1년차 수익</th><th>${s.years||20}년 누적</th><th>NPV</th><th>사업 IRR</th><th>투자 회수</th></tr></thead><tbody>${L.map(x=>`<tr class="${x.k===s.rev?"sel":""}"><td>${x.l}${x.k===s.rev?" (적용)":""}</td><td class="l">${as[x.k]}</td><td>${BM(x.c.rows[0].rev)}백만원</td><td>${F1(x.c.revT/1e8)}억원</td><td>${F1(x.c.npv/1e8)}억원</td><td class="bar"><span class="gp-mb" style="--w:${(x.c.capex>0&&isFinite(x.c.pIrr))?Math.max(0,x.c.pIrr/mx*100).toFixed(1):0}%"></span>${(x.c.capex>0&&isFinite(x.c.pIrr))?(x.c.pIrr*100).toFixed(1)+"%":"-"}</td><td>${x.c.pb!=null?F1(x.c.pb)+"년":"-"}</td></tr>`).join("")}</tbody>`}
function tLife(C){const S=k=>C.rows.reduce((a,x)=>a+x[k],0);return`<thead><tr><th>연차</th><th>발전량 (MWh)</th><th>수익·절감</th><th>운영비</th><th>보험·임대</th><th>교체비</th><th>순현금</th>${C.loan?"<th>원리금</th>":""}<th>누적</th></tr></thead><tbody>
 <tr class="z"><td>0</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td class="neg">${BM(-C.capex)}</td>${C.loan?"<td>-</td>":""}<td class="neg">${BM(-C.capex)}</td></tr>
 ${C.rows.map(x=>`<tr><td>${x.y}</td><td>${F1(x.g/1000)}</td><td>${BM(x.rev)}</td><td>${BM(x.om)}</td><td>${BM(x.ins+x.rent)}</td><td>${x.inv?BM(x.inv):"-"}</td><td>${BM(x.net)}</td>${C.loan?`<td>${x.debt?BM(x.debt):"-"}</td>`:""}<td class="${x.cum<0?"neg":""}">${BM(x.cum)}</td></tr>`).join("")}
 <tr class="tot"><td>합계</td><td>${F1(C.gT/1000)}</td><td>${BM(C.revT)}</td><td>${BM(S("om"))}</td><td>${BM(S("ins")+S("rent"))}</td><td>${BM(S("inv"))}</td><td>${BM(S("net"))}</td>${C.loan?`<td>${BM(S("debt"))}</td>`:""}<td>${BM(C.rows[C.rows.length-1].cum)}</td></tr></tbody>`}

// ---------- 보고서 지면 ----------
function figW(id,svg,live){return`<figure class="gp-fig${live?" lv":""}" id="gsf-${id}">${live?`<div class="gp-live">${live}</div><div class="gp-static">${svg}</div>`:svg}<div class="gp-tool"><button class="gp-btn" onclick="gs116Img('${id}')">그림 복사</button><button class="gp-btn" onclick="gs116Img('${id}',1)">PNG 저장</button></div></figure>`}
function paper(s,C){let fn=0,tn=0,sn=0;const F=()=>++fn,T=()=>++tn,S=()=>++sn;const nm=stnOf(s.stn)[1],tnm=(TYPES.find(t=>t[0]===s.type)||TYPES[0])[1],rv=(REVS.find(r=>r[0]===s.rev)||[])[1],sd=sidoOf(s);
 const wx=C.I.src==="kma"&&!C.I.fb?`기상청 ASOS ${nm} 관측소 ${C.I.y0}~${C.I.y1} (${C.I.nY}개년)${C.I.drop&&C.I.drop.length?` · 이상값 ${C.I.drop.join("·")} 제외`:""}`:C.I.src==="manual"?`직접 입력 (일 ${F2(n(s.manH))} kWh/m²)`:C.I.src==="fleet"?`동서발전 ${sd} 실적 발전시간 ${C.I.y0}~${C.I.y1}`:`동서발전 ${sd} 일사 실측 ${C.I.y0}~${C.I.y1}`;
 const src=C.I.src==="kma"&&!C.I.fb?`기상청 ASOS ${nm} 관측소 일사량 (${C.I.y0}~${C.I.y1}), SE EPC 분석`:C.I.src==="manual"?"직접 입력 일사량, SE EPC 분석":`${EWPSRC}, SE EPC 분석`;
 const esrc=`SE EPC 분석 · ${rv} · 세전 · 할인율 ${s.disc}%`,today=new Date().toISOString().slice(0,10).replace(/-/g,".");
 const kp=(l,v,u,sub)=>`<div class="gp-k"><span>${l}</span><b>${v}<small>${u}</small></b><em>${sub}</em></div>`;
 const hasY=C.I.yr.length>=3,hasF=C.I.src!=="fleet"&&!!EWP[sd];
 return`<div class="gp" id="gs116paper">
 <div class="gp-head"><div class="gp-kick">태양광 발전량 예측 및 경제성 분석</div><h2>${esc(s.name)}</h2>
  <div class="gp-meta">${[s.client,`${n(s.cap).toLocaleString("ko-KR",{maximumFractionDigits:2})} kWp`,tnm,C.I.src==="kma"&&!C.I.fb?`${nm} 관측소`:`${sd} 지역`,today].filter(Boolean).map(esc).join('<i>·</i>')}</div>
  <div class="gp-ks">${kp("연간 발전량 (1년차)",F0(C.E/1000),"MWh",C.sd?`P90 ${F0(C.p90/1000)} MWh`:"&nbsp;")}${kp("일평균 발전시간",F2(C.hrs),"h",`이용률 ${PC(C.cf)}`)}${kp(`${C.N}년 누적 ${s.rev==="self"?"절감·수익":"수익"}`,F1(C.revT/1e8),"억원",`${rv} 기준`)}${kp("사업 IRR · 투자 회수",(C.capex>0&&isFinite(C.pIrr))?(C.pIrr*100).toFixed(1)+"%":"-",(C.capex>0&&C.pb!=null)?` · ${F1(C.pb)}년`:"",`투자비 ${F1(C.capex/1e8)}억원`)}</div></div>
 <section><h3>${S()}. 분석 개요</h3>${tbl("o",T(),"발전량 산출 조건 및 결과 요약","",tOverview(s,C,wx),src.replace(", SE EPC 분석","")+" · "+esrc,"kv")}</section>
 <section><h3>${S()}. 일사 자원 및 예상 발전량</h3>${figW("m",fMonth(C,F(),src),lMonth(C))}${tbl("m",T(),"월별 일사량 및 예상 발전량","",tMonth(C,s),src)}
  <div class="gp-2">${hasY?figW("y",fYears(C,F(),src),lYears(C)):""}${C.I.src!=="fleet"?figW("l",fLoss(C,s,F(),src),lLoss(C)):""}</div></section>
 ${hasF?`<section><h3>${S()}. 지역 실측 검증</h3><div class="gp-2">${figW("f",fFleet(C,s,F()),lFleet(C,s))}<div class="gp-note"><b>검증 방법</b><p>한국동서발전이 공개한 ${sd} 지역 태양광 발전소의 2020~2024년 실제 발전량을 설비용량으로 나눈 월별 평균 발전시간과, 본 설비의 예측 발전시간을 비교함.</p><p>${(()=>{const E=EWP[sd],ya=E.m.reduce((a,v,i)=>a+v*DAYS[i],0)/365.25,d=(C.hrs/ya-1)*100;return`본 설비 예측은 지역 평균 대비 <b>${d>=0?"+":""}${d.toFixed(1)}%</b>로, ${Math.abs(d)<=5?"지역 실적 범위 안에 있어 예측의 타당성이 확인됨.":Math.abs(d)<=10?"설치 조건(경사·방위·유형) 차이를 감안하면 타당한 수준임.":"차이가 커서 경사·방위·손실 가정을 재검토할 필요가 있음."}`})()}</p><p class="gp-src">지역 평균에는 지상·지붕·수상 등 다양한 설치 형태가 섞여 있어, 경사가 낮은 지붕형은 여름에 높고 겨울에 낮게 나오는 경향이 있음.</p></div></div></section>`:""}
 <section><h3>${S()}. ${C.N}년 발전량 및 경제성</h3><div class="gp-2">${figW("g",fGen20(C,s,F(),src),lGen(C,s))}${figW("c",fCash(C,s,F(),esrc),lCash(C))}</div>
  ${tbl("r",T(),"수익 모델별 경제성 비교","",tModels(s),esrc+" · 같은 발전량 적용")}${tbl("c",T(),`연차별 발전량 및 현금흐름`,"백만원 (발전량 MWh)",tLife(C),esrc)}</section>
 <section><h3>${S()}. 종합 의견 <button class="gp-btn" onclick="gs116CopyTxt()">문안 복사</button></h3><ul class="gp-sum" id="gs116sum">${summary(s,C).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></section>
 <div class="gp-foot">근거: 기상청 ASOS 일사량(공공데이터포털) · ${EWPSRC} · ${C.TR?"경사면 일사·온도 손실은 기상청 시간자료로 계산(Erbs 직산 분리·등방성 경사면 모델, 지면 반사율 0.2)":"경사면 보정은 국내 월별 경사면/수평면 비를 쓴 간이 모델"} · ${C.CV&&gv(s,"cal","med")!=="custom"?"실측 보정: "+CALSRC+" · ":""}정밀 설계값(PVsyst 등)을 대신하지 않음 · SMP·REC 기본값 = 2026년 11월 육지 평균 · 전력 배출계수 0.4173 tCO₂/MWh(2023년, 2025.12 공표) · 세전 기준</div></div>`}
function mapSvg(s){if(typeof PX68!=="function"||typeof KR68==="undefined")return"";const pt=l=>l.map(([x,y])=>PX68(x,y).join(",")).join(" ");
 const dots=STN.map(([id,nm,la,lo,tr])=>{const[x,y]=PX68(lo,la),on=+s.stn===id,ok=tr===1;return`<g class="gs-st ${on?"on":""} ${ok?"ok":""}" onclick="gs116Stn(${id})"><circle cx="${x}" cy="${y}" r="${on?8:4.5}"/>${on?`<text x="${+x+12}" y="${+y+4}">${nm}</text>`:""}<title>${nm} (${id}) · ${tr===1?"2016~2025 10년":"최근 자료만"}</title></g>`}).join("");
 const site=s.geo?(()=>{const[x,y]=PX68(s.geo[1],s.geo[0]);return`<path d="M${x} ${+y-16} l6 10 a7 7 0 1 1 -12 0z" class="gs-pin" transform="translate(0,2)"/>`})():"";
 return`<svg viewBox="0 0 470 520" class="gs-map"><g class="gs-land"><polygon points="${pt(KR68)}"/>${(typeof ISL68!=="undefined"?ISL68:[]).map(l=>`<polygon points="${pt(l)}"/>`).join("")}</g>${dots}${site}</svg>`}

// ---------- 화면 ----------
const PH16={cap:"예: 1000",tilt:"예: 15",tariff:"예: 180",smp:"예: 133",rec:"예: 71000",ppa:"예: 150",fix:"예: 160",capexK:"예: 1100000",omK:"예: 15000",invRepK:"예: 50000",gtV:"비우면 P90",gtP:"비우면 평균 단가"};
const fld=(l,k,v,u,w,tt)=>`<label class="gs-f" ${tt?`title="${esc(tt)}"`:""}><span>${l}</span><i><input class="gs-in r" style="width:${w||90}px" placeholder="${PH16[k]||""}" value="${esc(v==null?"":(typeof v==="number"?(Math.abs(v)>=1000?F0(v):v):v))}" onfocus="this.value=this.value.replace(/,/g,'')" onchange="gs116S('${k}',this.value)">${u?`<em>${u}</em>`:""}</i></label>`;
const seg=(k,v,opts)=>`<span class="gs-seg">${opts.map(([x,l])=>`<button class="${v===x?"on":""}" onclick="gs116S('${k}','${x}')">${l}</button>`).join("")}</span>`;
function wxLine(s,C){const st=WS[s.stn]||{},nm=stnOf(s.stn)[1],sd=sidoOf(s),E=EWP[sd];
 if(s.src==="ewp"||s.src==="fleet"){if(!E)return`<div class="gs-wx warn"><b>지역(시도)을 고르세요.</b> 지도 아래에서 시도를 선택하면 동서발전 실측 자료로 계산합니다.</div>`;return`<div class="gs-wx ok"><b>${sd} · 동서발전 실측 ${C.I.y0}~${C.I.y1}년</b> ${s.src==="fleet"?`실제 발전소 평균 발전시간 ${F2(E.m.reduce((a,v,i)=>a+v*DAYS[i],0)/365.25)} h/일 (2024년 설비 약 ${F0(E.cap)} MW) · 손실·경사 보정 없이 그대로 적용`:`수평면 일사 ${F0(C.Hy)} kWh/m²·년 (일 ${F2(C.Hy/365.25)}) → 경사·손실 모델 적용`}</div>`}
 if(s.src==="manual")return`<div class="gs-wx m"><b>직접 입력</b> 수평면 일평균 ${F2(s.manH)} kWh/m²·일 · 월 배분은 국내 참고 분포 <button class="btn btn-sm" onclick="gs116S('src','kma')">기상청 10년 자료로</button></div>`;
 if(st.st==="loading")return`<div class="gs-wx"><span class="gs-spin"></span>${nm} 관측소 ${Y1}~${Y2}년 자료 불러오는 중 (${st.done||0}/10)</div>`;
 if(wxOk(s.stn)){// 지역(시도) 실측 평균과 비교 — 관측소 위치·센서 차이로 크게 다르면 경고
  let cmp="";if(E){const ys=Object.values(E.yi),ra=ys.reduce((a,b)=>a+b,0)/ys.length,d=(C.Hy/365.25/ra-1)*100;cmp=Math.abs(d)>7?`<span class="gs-dv"><b>${sd} 지역 실측(${F2(ra)})보다 ${d>0?"+":""}${d.toFixed(0)}%</b> — 관측소 위치·센서 차이일 수 있음. 인근 관측소와 비교하거나 [지역 일사 실측]으로 계산 권장</span>`:`<span>${sd} 지역 실측 ${F2(ra)} 대비 ${d>0?"+":""}${d.toFixed(1)}%</span>`}
  return`<div class="gs-wx ${cmp.includes("gs-dv")?"warn":"ok"}"><b>기상청 ASOS · ${nm}(${s.stn})</b> ${C.I.y0}~${C.I.y1}년 ${C.I.nY}개 연도 평균${C.I.drop&&C.I.drop.length?` <span title="연 일사량이 다른 해와 12% 넘게 달라 제외 (센서 교체·이전 추정)">(이상값 ${C.I.drop.join("·")}년 제외)</span>`:""} · 수평면 ${F0(C.Hy)} kWh/m²·년 (일 ${F2(C.Hy/365.25)}) ${cmp} <button class="btn btn-sm" onclick="gs116Wx(1)">다시 받기</button></div>`}
 const fbT=C.I.fb?` 지금은 <b>${sd} 지역 일사 실측(동서발전 ${C.I.y0}~${C.I.y1})</b>으로 대신 계산합니다.`:" 키 등록 전까지는 참고 분포로 계산합니다.";
 if(st.st==="nokey"||NOKEY)return`<div class="gs-wx warn"><b>기상청 인증키가 서버에 아직 없습니다.</b>${fbT} <button class="btn btn-sm" onclick="gs116S('src','manual')">직접 입력으로</button> <button class="btn btn-sm" onclick="gs116Wx(1)">다시 시도</button></div>`;
 if(st.st==="nodata")return`<div class="gs-wx warn"><b>${nm} 관측소는 일사 관측 자료가 없습니다.</b> 가까운 다른 관측소를 지도에서 고르세요.${fbT}</div>`;
 if(st.st==="err")return`<div class="gs-wx warn"><b>자료를 받지 못했습니다</b> ${esc(st.msg||"")}${fbT} <button class="btn btn-sm" onclick="gs116Wx(1)">다시 시도</button></div>`;
 return`<div class="gs-wx">${nm} 관측소 자료가 아직 없습니다.${fbT} <button class="btn btn-primary btn-sm" onclick="gs116Wx()">기상청 ${Y1}~${Y2}년 자료 받기</button></div>`}
function revFields(s){switch(s.rev){
 case"self":return fld("자가소비 비율","selfR",s.selfR,"%",70,"발전량 중 사업장에서 바로 쓰는 비율 · 나머지는 SMP로 판매")+fld("절감 전기요금","tariff",s.tariff,"원/kWh",80,"사업장 평균 구입단가 (요금제·부하 따라 확인)")+fld("요금 상승률","tEsc",s.tEsc,"%/년",60)+fld("잉여 판매 SMP","smp",s.smp,"원/kWh",70)+tarUI(s)+smpUI(s);
 case"ppa":return fld("PPA 단가","ppa",s.ppa,"원/kWh",80,"계약 단가")+fld("단가 상승률","ppaEsc",s.ppaEsc,"%/년",60);
 case"rps":return fld("SMP","smp",s.smp,"원/kWh",70,"육지 SMP · 2026.11 평균 약 133원")+fld("SMP 변동","sEsc",s.sEsc,"%/년",60)+fld("REC 가격","rec",s.rec,"원/REC",90,"육지 REC 현물 · 2026.11 평균 약 71,000원")+`<label class="gs-f"><span>REC 가중치 ${s.recWAuto?'<b class="gs-auto">자동</b>':`<a href="javascript:void 0" onclick="gs116S('recWAuto',1)">자동으로</a>`}</span><i><input class="gs-in r" style="width:64px" value="${s.recW}" onchange="gs116S('recW',this.value)"></i></label>`+fld("REC 발급 기간","recY",s.recY,"년",50)+smpUI(s);
 default:return fld("고정 단가","fix",s.fix,"원/kWh",80,"장기 고정가격·우대가격 계약 단가 (SMP+REC 합산)")}}
function render(){const el=$("tab-gsim");if(!el)return;const S=store();if(CUR&&!sim())CUR=null;if(!CUR&&S.length)CUR=S[0].id;const s=sim();
 const pj=(typeof projects!=="undefined"?projects:[]).filter(p=>n(p.capacity)&&!(typeof isClosed==="function"&&isClosed(p)));
 const head=`<div class="gs-bar"><div class="gs-sel"><label>시뮬레이션</label><select onchange="gs116Pick(this.value)">${S.length?S.map(x=>`<option value="${x.id}" ${x.id===CUR?"selected":""}>${esc(x.name)}</option>`).join(""):"<option>저장된 안 없음</option>"}</select></div>
 <button class="btn" onclick="gs116New()">+ 새 안</button><span class="gs-sel inl"><select onchange="if(this.value)gs116From(this.value)"><option value="">현장에서 불러오기…</option>${pj.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select></span>
 ${s?`<button class="btn" onclick="gs116Copy()">복제</button>${DEL?`<span class="gs-cf">‘${esc(s.name)}’ 삭제? <button class="btn btn-sm" onclick="gs116Rm(1)">삭제</button><button class="btn btn-sm" onclick="gs116Rm(0)">취소</button></span>`:`<button class="btn" onclick="gs116Rm()">삭제</button>`}<button class="btn btn-primary gs-rp" onclick="gs116Report()">보고서 (인쇄·PDF)</button>`:""}</div>`;
 if(!s){el.innerHTML=`<div class="gs">${head}<div class="gs-empty">아직 저장된 시뮬레이션이 없습니다. [+ 새 안]으로 시작하거나 현장에서 불러오세요.</div></div>`;return}
 if(s.src==="kma"&&!wxOk(s.stn)&&!WS[s.stn]&&!NOKEY)setTimeout(()=>wxLoad(s.stn),0);
 if(s.src!=="fleet"&&gv(s,"tr","hr")!=="simple"&&!hrOk(s.stn)&&!HS[s.stn])setTimeout(()=>hrLoad(s.stn),0);
 if(!STN.some(x=>x[0]===+s.stn)){const o=s.geo?nearStn(s.geo[0],s.geo[1]):stnOf(133);s.stn=o[0]}
 if(s.tarK){const r=tarCalc(s);if(r&&r.v&&Math.abs(r.v-n(s.tariff))>0.04)s.tariff=r.v}
 const C=calc(s);C.cap=n(s.cap);const nm=stnOf(s.stn)[1],tn=(TYPES.find(t=>t[0]===s.type)||TYPES[0])[1];
 const k=(l,v,u,sub,cls,tt)=>`<div class="gs-k ${cls||""}" ${tt?`data-tt="${esc(tt)}"`:""}><span>${l}</span><b>${v}<small>${u}</small></b><em>${sub}</em></div>`;
 const _sd=el.querySelector(".gs-side"),_st=_sd?_sd.scrollTop:0;
 el.innerHTML=`<div class="gs">${head}<div class="gs-lay"><aside class="gs-side"><div class="gs-side-h"><b>입력</b><span>여기서 바꾸면 왼쪽 결과에 바로 반영</span></div>
 <div class="gs-meta"><label>사업명<input class="gs-in" style="width:340px" value="${esc(s.name)}" onchange="gs116S('name',this.value)"></label><label>발주처·수요처<input class="gs-in" style="width:220px" value="${esc(s.client||"")}" onchange="gs116S('client',this.value)"></label><span class="gs-up">${s.pid?"현장 연결 · ":""}저장 ${esc((s.updated||s.created||"").slice(0,16).replace("T"," "))}${s.by?" · "+esc(s.by):""}</span></div>
 <div class="gs-top"><div class="gs-card gs-mapc"><div class="gs-ch"><h4>입지 · 관측소</h4><span>일사 관측소 ${STN.length}곳 · ● 10년 ○ 최근 자료만</span></div>${mapSvg(s)}
  <select class="gs-in" style="width:100%" onchange="gs116Stn(this.value)">${[...STN].sort((a,b)=>a[1].localeCompare(b[1],"ko")).map(([id,nm2,,,tr])=>`<option value="${id}" ${+s.stn===id?"selected":""}>${nm2} (${id})${tr===2?" · 최근 자료만":""}</option>`).join("")}</select>
  <label class="gs-f" style="margin-top:10px"><span>지역 (동서발전 실측 비교 기준)</span><select class="gs-in" style="width:100%" onchange="gs116S('sido',this.value)">${Object.keys(EWP).map(k=>`<option ${sidoOf(s)===k?"selected":""}>${k}</option>`).join("")}</select></label></div>
 <div class="gs-in-w"><div class="gs-card"><div class="gs-ch"><h4>일사 자료</h4>${seg("src",s.src,[["kma","기상청 10년"],["ewp","지역 일사 실측"],["fleet","지역 실적 발전시간"],["manual","직접 입력"]])}</div>${wxLine(s,C)}${s.src==="manual"?`<div class="gs-fs">${fld("수평면 일평균 일사량","manH",s.manH,"kWh/m²·일",70,"국내 연평균 대략 3.5~4.0 · 현장 인근 자료가 있으면 그 값")}</div>`:""}</div>
  <div class="gs-card"><div class="gs-ch"><h4>설비</h4>${seg("type",s.type,TYPES.map(t=>[t[0],t[1]]))}</div><div class="gs-fs">
   ${fld("설비 용량","cap",s.cap,"kWp",90)}${fld("경사각","tilt",s.tilt,"°",54,"0~60° · 지붕은 지붕 경사 그대로")}${fld("방위각","az",s.az,"° (남=0, 동=-90, 서=+90)",54)}${fld("음영 손실","shade",s.shade,"%",54,"주변 건물·산·설비 음영 (현장 검토 값)")}${s.type==="water"||n(s.cool)?fld("수상 냉각 효과","cool",s.cool,"%",54,"수면 냉각에 따른 발전량 증가"):""}
   ${fld("초기 열화 (2년차)","deg1",s.deg1,"%",54,"1년차 대비 2년차 감소율 (모듈 보증 조건)")}${fld("연간 열화","degY",s.degY,"%/년",54)}${fld("분석 기간","years",s.years,"년",50)}</div>
   <details class="gs-dt"><summary>시스템 손실 세부${C.TR?" · 온도 손실은 시간자료로 계산 중 (아래 고정값 미적용)":""}</summary><div class="gs-fs">${LOSS.map(([k2,l])=>fld(l,"loss."+k2,s.loss[k2],"%",54)).join("")}</div></details></div>
  ${optCard(s,C)}<div class="gs-card"><div class="gs-ch"><h4>수익 모델</h4>${seg("rev",s.rev,REVS)}</div><div class="gs-fs">${revFields(s)}</div>
   <details class="gs-dt"><summary>투자비 · 운영비 · 금융 · 배출계수</summary><div class="gs-fs">${fld("투자비 (CAPEX)","capexK",s.capexK,"원/kWp",100,"EPC 금액 ÷ 용량")}${fld("운영비 (O&M)","omK",s.omK,"원/kWp·년",80)}${fld("운영비 상승률","omEsc",s.omEsc,"%/년",54)}${fld("보험료","ins",s.ins,"% of CAPEX",54)}${fld("임대료","rent",s.rent,"% of 수익",54,"지붕·수상 부지 임대료")}${fld("인버터 교체 연차","invRepY",s.invRepY,"년차",50)}${fld("교체 비용","invRepK",s.invRepK,"원/kWp",80)}${fld("할인율","disc",s.disc,"%",54)}${fld("대출 비율","loan",s.loan,"%",54)}${fld("금리","rate",s.rate,"%",54)}${fld("대출 기간","term",s.term,"년",50)}${fld("전력 배출계수","ef",s.ef,"tCO₂/MWh",70,"2023년 국가 전력배출계수 0.4173 (2025.12 공표)")}</div></details></div></div></div>
 </aside><div class="gs-pw">${paper(s,C)}</div></div></div>`;if(_st){const a=el.querySelector(".gs-side");if(a)a.scrollTop=_st}}
// ---------- 예측 기준 (탭) · 보증 검토 ----------
let OPT="tr";
window.gs116Tab=t=>{OPT=t;render()};
const nCdf=z=>{const t=1/(1+0.2316419*Math.abs(z)),d=0.3989423*Math.exp(-z*z/2),p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p};
const nPdf=z=>0.3989423*Math.exp(-z*z/2);
function gtCalc(s,C){const mu=C.E,sd=C.sd*mu;if(!sd)return null;const p90=C.p90,low=C.Eraw*(1+CAL.p25[0]/100),X=n(s.gtV)?n(s.gtV)*1000:p90;
 const z=(X-mu)/sd,pf=nCdf(z),es1=(X-mu)*pf+sd*nPdf(z);const unit=n(s.gtP)||(C.rows[0].g?C.rows[0].rev/C.rows[0].g:0);
 let comp=0;C.rows.forEach(r=>{const f=r.g/C.E;comp+=es1*f*unit});
 return{mu,sd,p90,low,X,pf,yrs:pf*C.N,comp,unit,inp:!!n(s.gtV)}}
function optCard(s,C){const t=OPT,tab=(k,l)=>`<button class="${t===k?"on":""}" onclick="gs116Tab('${k}')">${l}</button>`;const tag='<b class="gs-def">기본</b>';
 const opt=(k,v,cur,l,d)=>`<button class="gs-op ${cur===v?"on":""}" onclick="gs116S('${k}','${v}')"><b>${l}</b><span>${d}</span></button>`;
 let body="";
 if(t==="tr"){const hs=HS[s.stn]||{},cur=gv(s,"tr","hr");const stt=s.src==="fleet"?"지역 실적 발전시간을 쓰는 동안은 적용되지 않음":C.TR?`<span class="ok">● 적용 중 · ${stnOf(s.stn)[1]} ${C.TR.y0}~${C.TR.y1}년 시간자료 · 온도 손실 ${(C.tlY*100).toFixed(1)}%</span>`:cur==="simple"?"간이 계수 사용 중":hs.st==="loading"?`<span class="gs-spin"></span>시간자료 받는 중 (${hs.done||0}/36) — 끝나면 자동 반영`:hs.st==="err"?`<span class="bad">시간자료를 받지 못함: ${esc(hs.msg||"")}</span> <button class="btn btn-sm" onclick="gs116Hr()">다시 시도</button> · 지금은 간이 계수로 계산`:`시간자료 없음 · 간이 계수로 계산 <button class="btn btn-sm" onclick="gs116Hr()">받기</button>`;
  body=`<div class="gs-ops">${opt("tr","hr",cur,"시간자료 계산 "+tag,"기상청 시간별 일사·기온 최근 3년으로 현장 경사·방위에 맞춰 경사면 일사와 온도 손실을 계산 (Erbs 직산 분리 · 등방성 경사면 · 지면 반사율 0.2)")}${opt("tr","simple",cur,"간이 계수","국내 월별 경사면/수평면 비율(30° 기준)을 경사각에 비례해 적용 · 온도 손실은 아래 손실 항목의 고정값")}</div>
  <div class="gs-ost">${stt}</div><div class="gs-fs">${fld("모듈 온도계수","tc",gv(s,"tc",-0.34),"%/℃",60,"모듈 데이터시트의 최대출력 온도계수 (Pmax) · 기본 -0.34는 일반 결정질 모듈 값 — 실제 모듈 값으로 교체")}${fld("NOCT","noct",gv(s,"noct",45),"℃",54,"모듈 데이터시트의 공칭 셀 동작 온도")}</div>`}
 else if(t==="cal"){const cur=gv(s,"cal","med");
  body=`<div class="gs-ops">${opt("cal","med",cur,"신규 설비 중앙값 −13.8% "+tag,"남동발전 준공 5년 이내 발전소의 실측 중앙값 · 보통 이 정도 나옴 · P50 개념과 일치")}${opt("cal","p25",cur,"하위 25% −23.5%","같은 표본의 하위 25% · 4곳 중 3곳은 이보다 더 나옴 · 매우 보수적")}${opt("cal","none",cur,"보정 없음","표준 손실만 적용한 설계값 · 실제보다 높게 나올 가능성이 큼")}${opt("cal","custom",cur,"직접 입력","당사 운영 실적(RM 자료) 등 근거가 있을 때")}</div>
  ${cur==="custom"?`<div class="gs-fs">${fld("보정값","calV",s.calV,"%",60,"음수 = 감소")}</div>`:""}<div class="gs-ost">근거: ${esc(CALSRC)} · 경사각 20° 가정(±4%) · 표본이 작아 당사 실적이 쌓이면 교체 권장${s.src==="fleet"?" · 지역 실적 발전시간을 쓰는 동안은 적용되지 않음":""}</div>`}
 else{const G=gtCalc(s,C);
  body=`<div class="gs-fs">${fld("검토할 보증량 (1년차)","gtV",s.gtV||"","MWh/년",90,"발주처 요청값이나 손 계산값 · 비우면 P90 권장값으로 검토")}${fld("보전 단가","gtP",s.gtP||"","원/kWh",80,"미달 1 kWh당 보전 금액 · 비우면 1년차 평균 수익 단가")}</div>`+
  (!G?`<div class="gs-ost">연도별 일사 자료가 3년 이상 있어야 검토할 수 있습니다 (기상청 10년·지역 실측 자료).</div>`:(()=>{const lo=Math.min(G.low,G.X)*0.97,hi=Math.max(G.mu,G.X)*1.03,x=v=>((v-lo)/(hi-lo)*100).toFixed(1)+"%";const lv=G.pf>0.3?"bad":G.pf>0.12?"warn":"ok";
   return`<div class="gs-gt"><div class="gs-gtl"><i class="mk low" style="left:${x(G.low)}"><em>하위 25% 실측선<br>${F0(G.low/1000)}</em></i>${G.inp?`<i class="mk p90" style="left:${x(G.p90)}"><em>P90 권장<br>${F0(G.p90/1000)}</em></i>`:""}<i class="mk p50" style="left:${x(G.mu)}"><em>P50 예상<br>${F0(G.mu/1000)}</em></i><i class="mk req ${lv}" style="left:${x(G.X)}"><em>${G.inp?"검토값":"P90 권장값"}<br>${F0(G.X/1000)}</em></i></div>
    <div class="gs-gtk"><div><span>미달 확률 (매년)</span><b class="${lv}">${(G.pf*100).toFixed(0)}%</b><em>날씨 편차 ±${(C.sd*100).toFixed(1)}% 기준</em></div><div><span>${C.N}년 중 미달 예상</span><b>${F1(G.yrs)}년</b><em>&nbsp;</em></div><div><span>${C.N}년 예상 보전액</span><b>${F1(G.comp/1e6)}<small>백만원</small></b><em>단가 ${F0(G.unit)}원/kWh</em></div><div><span>하위 25% 실측선 대비</span><b>${G.X>G.low?"위":"아래"}</b><em>${G.X>G.low?"설비 상태가 나쁘면 손실 위험":"설비 편차까지 견딤"}</em></div></div>
    <div class="gs-ost">내부 검토용 · 보고서에 들어가지 않음 · 미달 확률은 날씨 편차만 반영 (설비 고장·열화 편차는 하위 25% 실측선으로 따로 확인)</div></div>`})())}
 return`<div class="gs-card"><div class="gs-ch"><h4>예측 기준</h4><span class="gs-seg gs-tabs">${tab("tr","일사·경사면")}${tab("cal","실측 보정")}${tab("gt","보증 검토")}</span></div>${body}</div>`}
window.gs116Hr=()=>{const s=sim();if(s){delete HS[s.stn];hrLoad(s.stn)}};
function summary(s,C){const nm=stnOf(s.stn)[1],tn=(TYPES.find(t=>t[0]===s.type)||TYPES[0])[1],rv=(REVS.find(r=>r[0]===s.rev)||[])[1];
 return[`${s.name}${s.client?" ("+s.client+")":""}은 ${F0(n(s.cap))} kWp 규모의 ${tn} 태양광 발전설비로, 경사 ${s.tilt}°·방위 ${s.az}° 조건에서 1년차 연간 발전량은 약 ${MW(C.E)} MWh(일평균 발전시간 ${F2(C.hrs)}시간, 이용률 ${PC(C.cf)})로 예측됨.`,
 C.I.src==="fleet"?`발전량 예측은 한국동서발전 전국 태양광 발전량 데이터의 ${C.I.sido} 지역 실제 발전소 평균 발전시간(${C.I.y0}~${C.I.y1}년)을 적용하였으며, 연도별 편차(±${(C.sd*100).toFixed(1)}%)를 반영한 P90 발전량은 ${MW(C.p90)} MWh임.`:(C.I.src==="ewp"||C.I.fb)?`발전량 예측은 한국동서발전 전국 태양광 발전량 데이터의 ${C.I.sido} 지역 일사량 실측값(${C.I.y0}~${C.I.y1}년)을 기반으로 하였으며, 연도별 편차(±${(C.sd*100).toFixed(1)}%)를 반영한 P90 발전량은 ${MW(C.p90)} MWh임.`:C.I.src==="kma"?`발전량 예측은 기상청 ${nm} 관측소의 ${C.I.y0}~${C.I.y1}년(${C.I.nY}개년) 일사량 실측 자료를 기반으로 하였으며, 연도별 편차(±${(C.sd*100).toFixed(1)}%)를 반영한 P90 발전량은 ${MW(C.p90)} MWh임.`:`발전량 예측은 수평면 일평균 일사량 ${F2(s.manH)} kWh/m²·일을 적용하였음.`,
 `${C.CV?`실제 발전소 운영 손실을 반영하기 위해 ${gv(s,"cal","med")==="custom"?"당사 기준":"한국남동발전 신규 태양광 발전소 실측(2022~2024) "+CAL[gv(s,"cal","med")][1]+"으로"} ${C.CV}% 보정하였고, `:""}${C.I.src==="fleet"?"지역 실제 발전소의 운전 손실이 반영된 값이며,":`시스템 손실(인버터·온도·배선·오염 등)을 반영한 종합 성능비(PR)는 ${PC(C.prT)}이며,`} 모듈 열화(2년차 ${s.deg1}%, 이후 연 ${s.degY}%)를 반영한 ${C.N}년 누적 발전량은 ${F0(C.gT/1000)} MWh임.`,
 `${rv} 모델 기준 ${C.N}년 누적 ${s.rev==="self"?"절감·수익":"수익"}은 약 ${F1(C.revT/1e8)}억원, 사업 IRR ${(C.capex>0&&isFinite(C.pIrr))?(C.pIrr*100).toFixed(1)+"%":"-"}, 투자 회수 기간 ${(C.capex>0&&C.pb!=null)?F1(C.pb)+"년":"-"}으로 분석됨 (투자비 ${F1(C.capex/1e8)}억원, 세전 기준).`,
 `연간 온실가스 감축량은 약 ${F0(C.co2y)} tCO₂(${C.N}년 ${F0(C.co2)} tCO₂)로 추정됨.`]}

// 보고서 지면 스타일 (화면 테마와 무관하게 흰 바탕 — 인쇄 창에서도 같은 스타일 사용)
const GPCSS=`
/* 앱 전체 표·글자 스타일(어두운 테마 포함)을 덮어씀 */
.gp table.gp-t{width:100%!important;display:table!important;table-layout:auto;background:#fff!important;border-radius:0!important;box-shadow:none!important;margin:0!important}
.gp .gp-t td{background:#fff!important;color:#1b2430!important;border:1px solid #d5dce6!important}
.gp .gp-t th{background:#0b2f5e!important;color:#fff!important;border:1px solid #0b2f5e!important}
.gp .gp-t.kv td{text-align:left!important}.gp .gp-t td{text-align:right}.gp .gp-t td:first-child,.gp .gp-t td.l{text-align:left!important}.gp .gp-t:not(.kv) td:not(:first-child):not(.l){text-align:right!important}
.gp .gp-t.kv th{background:#f3f6fa!important;color:#1b2430!important;border-color:#d5dce6!important}
.gp .gp-t tr.tot td{background:#eef3f9!important}.gp .gp-t tr.sel td{background:#fdf1e9!important}.gp .gp-t tr.ref td{background:#fafbfd!important;color:#5b6576!important}.gp .gp-t tr.z td{color:#5b6576!important}.gp .gp-t td.neg{color:#dc2626!important}
.gp .gp-t tr:hover td{filter:none}
.gp h2,.gp h3{color:#0b2f5e!important}
.gp{background:#fff;color:#1b2430;border:1px solid #dfe5ee;border-radius:16px;padding:40px 44px 32px;font-family:Pretendard,'Malgun Gothic','맑은 고딕',sans-serif;box-shadow:0 10px 30px rgba(15,23,42,.10);color-scheme:light}
.gp *{box-sizing:border-box}
.gp-head{border-bottom:2px solid #0b2f5e;padding-bottom:24px}
.gp-kick{font-size:13px;font-weight:700;color:#2563eb;letter-spacing:.04em}
.gp h2{font-size:27px;font-weight:800;letter-spacing:-.02em;margin:6px 0 8px;color:#0b2f5e}
.gp-meta{font-size:14px;color:#5b6576;display:flex;flex-wrap:wrap;gap:4px 0}.gp-meta i{font-style:normal;margin:0 10px;color:#b8c2d0}
.gp-ks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:22px}
.gp-k{background:#f3f6fa;border-radius:12px;padding:16px 18px;border-top:3px solid #2563eb}
.gp-k span{display:block;font-size:13px;font-weight:700;color:#5b6576}.gp-k b{display:block;font-size:30px;font-weight:800;color:#0b2f5e;letter-spacing:-.02em;margin-top:6px}.gp-k b small{font-size:14px;font-weight:700;color:#5b6576;margin-left:4px}.gp-k em{display:block;font-style:normal;font-size:12.5px;color:#5b6576;margin-top:2px}
.gp section{margin-top:36px}
.gp h3{display:flex;align-items:center;gap:10px;font-size:19px;font-weight:800;color:#0b2f5e;margin:0 0 16px;padding-left:12px;border-left:4px solid #0b2f5e}
.gp h3 .gp-btn{margin-left:auto}
.gp-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}
.gp-fig{margin:0 0 18px;position:relative;border:1px solid #e3e8ef;border-radius:12px;overflow:hidden;background:#fff}.gp-fig.lv{border:0;background:none;overflow:visible}.gp-fig.lv .gp-static{display:none}.gp-fig.lv .gp-tool{top:16px;right:18px;bottom:auto;align-items:center}.gp-tool .gp-btn{height:auto;align-self:center;font-size:11.5px;padding:3px 9px;border-radius:6px}@media print{.gp-fig.lv .gp-live{display:none}.gp-fig.lv .gp-static{display:block}}
.gp-svg{display:block;width:100%;height:auto}.gp-svg [data-tt]{cursor:default}.gp-svg [data-tt]:hover{opacity:.82}
.gp-tool{position:absolute;right:12px;bottom:6px;display:flex;gap:6px;opacity:0;transition:opacity .15s}.gp-fig:hover .gp-tool{opacity:1}
.gp-btn{all:unset;cursor:pointer;font-size:12px;font-weight:700;color:#2563eb;background:#fff;border:1px solid #c9d4e3;border-radius:7px;padding:4px 10px;line-height:1.4}.gp-btn:hover{background:#eef3f9}
.gp-tb{margin:0 0 22px}
.gp-cap{display:flex;align-items:center;gap:12px;margin-bottom:8px;font-size:14.5px}.gp-cap b{color:#1b2430;font-weight:800}.gp-cap span{margin-left:auto;font-size:12.5px;color:#5b6576}
.gp-t{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}
.gp-t th{background:#0b2f5e;color:#fff;font-weight:700;padding:9px 8px;border:1px solid #0b2f5e;white-space:nowrap;text-align:center}
.gp-t td{padding:8px 10px;border:1px solid #d5dce6;text-align:right;white-space:nowrap;color:#1b2430}
.gp-t td:first-child,.gp-t td.l{text-align:left}.gp-t td:first-child{font-weight:700}
.gp-t tr.tot td{background:#eef3f9;font-weight:800}.gp-t tr.sel td{background:#fdf1e9;font-weight:700}.gp-t tr.ref td{color:#5b6576;background:#fafbfd}.gp-t tr.z td{color:#5b6576}.gp-t td.neg{color:#dc2626}
.gp-t.kv th{background:#f3f6fa;color:#1b2430;border-color:#d5dce6;text-align:left;width:16%;font-weight:700}.gp-t.kv td{text-align:left;font-weight:500;width:34%}.gp-t.kv td:first-child{font-weight:500}
.gp-t td.bar{min-width:170px}.gp .gp-mb{display:inline-block;width:90px;height:8px;border-radius:4px;background:linear-gradient(90deg,#2563eb var(--w),#e6eaf0 var(--w));margin-right:10px;vertical-align:middle}
.gp-src{font-size:12px;color:#8a94a6;margin-top:7px}
.gp-note{border:1px solid #e3e8ef;border-radius:12px;padding:20px 22px;font-size:14px;line-height:1.75;color:#1b2430;background:#fafbfd}.gp-note b{color:#0b2f5e}.gp-note p{margin:8px 0 0}
.gp-sum{margin:0;padding-left:20px}.gp-sum li{font-size:14.5px;line-height:1.85;color:#1b2430;margin-bottom:4px}
.gp-foot{margin-top:34px;padding-top:14px;border-top:1px solid #e3e8ef;font-size:12px;line-height:1.7;color:#8a94a6}
.gs-pw{overflow-x:auto}
.gs-ref{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding-top:10px;border-top:1px dashed var(--border)}.gs-ref>.gs-f{flex:1 1 100%}.gs-ref .gs-ost{flex:1 1 100%;margin:0}.gs-asof{font-size:11px;font-weight:700;color:var(--warning,#d97706);margin-left:6px}
.gs-lay{display:grid;grid-template-columns:minmax(0,1fr) min(520px,38vw);gap:18px;align-items:start}
.gs-lay>.gs-pw{grid-column:1;grid-row:1;min-width:0}
.gs-side{grid-column:2;grid-row:1;position:sticky;top:76px;max-height:calc(100vh - 92px);overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:12px;padding:14px;border-radius:16px;background:var(--bg-elev);border:1px solid var(--border-strong,var(--border));box-shadow:0 10px 30px rgba(0,0,0,.08)}
.gs-side-h{display:flex;align-items:baseline;gap:10px}.gs-side-h b{font-size:16px;font-weight:800}.gs-side-h span{font-size:12px;color:var(--text-dim)}
.gs-side .gs-meta{padding:0;border:0;background:none;border-radius:0}.gs-side .gs-meta label{flex:1 1 200px;min-width:0}.gs-side .gs-meta .gs-in{width:100%!important;box-sizing:border-box}
.gs-side .gs-top{display:flex;flex-direction:column;gap:12px}.gs-side .gs-top>*{width:100%;max-width:none;box-sizing:border-box}.gs-side .gs-map{max-height:230px;width:auto;max-width:100%;margin:0 auto 10px}
.gs-side .gs-card{box-shadow:none}.gs-side .gs-ch{flex-wrap:wrap;gap:8px}.gs-side .gs-seg{flex-wrap:wrap}.gs-side .gs-ops{grid-template-columns:1fr!important}
@media(max-width:1100px){.gs-lay{grid-template-columns:1fr}.gs-side{grid-column:1;grid-row:1;position:static;max-height:none}.gs-lay>.gs-pw{grid-row:2}}
@media(max-width:1300px){.gp-2{grid-template-columns:1fr}.gp-ks{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
// 어두운 테마: 화면의 보고서 지면만 어둡게 (PNG·표 복사·인쇄는 원래 흰 바탕 그대로 — CSS가 따라가지 않음)
// 그림 색 = 어두운 바탕용으로 다시 검사한 남청 #6b9be0 / 주황 #e5773a
const GPDARK=(()=>{const D="[data-theme=dark] .gp",S=D+" .gp-svg ";const m=[["#ffffff","#111a2b"],["#fff","#111a2b"],["#2563eb","#5b9cf6"],["#d97706","#e0a23a"],["#dc2626","#ef6b6b"],["#cbd5e1","#3b4a66"],["#334155","#a3b3ca"],["#edf0f5","#1e2a40"],["#c3cad6","#3b4a66"],["#0f172a","#e5ecf6"],["#475569","#a3b3ca"],["#94a3b8","#6b7b94"]];
 return m.map(([a,b])=>`${S}[fill="${a}"]{fill:${b}}${S}[stroke="${a}"]{stroke:${b}}`).join("")+`
${D}{background:var(--card);color:var(--text);border-color:var(--line);box-shadow:none;color-scheme:dark}
${D}-head{border-bottom-color:#6b9be0}${D} .gp-kick{color:#7aa7ff}${D} h2,${D} h3{color:var(--text)!important}${D} h3{border-left-color:#6b9be0}${D} .gp-meta{color:var(--sub)}
${D} .gp-k{background:var(--th);border-top-color:#6b9be0}${D} .gp-k span,${D} .gp-k em,${D} .gp-k b small{color:var(--sub)}${D} .gp-k b{color:var(--text)}
${D} .gp-fig{border-color:var(--line);background:#111a2b}${D} .gp-fig.lv{background:none}${D} .gp-btn{background:var(--card);color:#7aa7ff;border-color:var(--line)}${D} .gp-btn:hover{background:var(--hover)}
${D} .gp-cap b{color:var(--text)}${D} .gp-cap span,${D} .gp-src,${D} .gp-foot{color:var(--muted)}${D} .gp-foot{border-top-color:var(--line)}
${D} table.gp-t{background:var(--card)!important}${D} .gp-t td{background:var(--card)!important;color:var(--text)!important;border-color:var(--line)!important}
${D} .gp-t th{background:#17284a!important;color:#e5ecf6!important;border-color:#24324c!important}${D} .gp-t.kv th{background:var(--th)!important;color:var(--sub)!important;border-color:var(--line)!important}
${D} .gp-t tr.tot td{background:#17284a!important}${D} .gp-t tr.sel td{background:#2b1c12!important}${D} .gp-t tr.ref td,${D} .gp-t tr.z td{background:var(--card)!important;color:var(--sub)!important}${D} .gp-t td.neg{color:#e86a6a!important}
${D} .gp-mb{background:linear-gradient(90deg,#6b9be0 var(--w),#24324c var(--w))}
${D} .gp-note{background:var(--th);border-color:var(--line);color:var(--text)}${D} .gp-note b{color:#7aa7ff}${D} .gp-sum li{color:var(--text)}`})();
// ---------- 복사 · 내보내기 ----------
function svgPng(svgEl,scale){return new Promise((ok,no)=>{const c=svgEl.cloneNode(true),vb=svgEl.viewBox.baseVal,W=vb.width,H=vb.height;c.setAttribute("width",W);c.setAttribute("height",H);c.querySelectorAll("[data-tt]").forEach(e=>e.removeAttribute("data-tt"));
 const url="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(c)),img=new Image();img.onload=()=>{const cv=document.createElement("canvas");cv.width=W*scale;cv.height=H*scale;const x=cv.getContext("2d");x.scale(scale,scale);x.drawImage(img,0,0);cv.toBlob(b=>b?ok(b):no(new Error("이미지 변환 실패")),"image/png")};img.onerror=()=>no(new Error("이미지 변환 실패"));img.src=url})}
function figTitle(id){const t=document.querySelector(`#gsf-${id} svg.gp-svg text`);return t?t.textContent.replace(/^그림 \d+\.\s*/,""):"그림"}
window.gs116Img=async(id,dl)=>{const sv=document.querySelector(`#gsf-${id} svg.gp-svg`);if(!sv)return;try{const b=await svgPng(sv,2.5);
 if(!dl&&navigator.clipboard&&window.ClipboardItem){try{await navigator.clipboard.write([new ClipboardItem({"image/png":b})]);toast("그림을 복사했습니다 — 한글·워드·PPT에 붙여넣기");return}catch(e){}}
 const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`${(sim()||{}).name||"발전량"}_${figTitle(id)}.png`.replace(/[\\/:*?"<>|]/g,"");document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);if(!dl)toast("클립보드 복사가 막혀 PNG로 저장했습니다")}catch(e){toast(e.message)}};
// 표 복사: 제안서 표 서식(남색 머리·회색 선·합계 음영)을 칸마다 직접 넣음 → 한글·워드·엑셀에서 모양 유지
function tblHtml(t){const c=t.cloneNode(true),kv=c.classList.contains("kv");c.setAttribute("style","border-collapse:collapse;font-family:'맑은 고딕';font-size:9pt;width:100%");c.setAttribute("border","1");
 c.querySelectorAll(".gp-mb").forEach(e=>e.remove());
 c.querySelectorAll("th").forEach(x=>x.setAttribute("style",kv?"background:#EEF3F9;color:#1B2430;font-weight:bold;border:1px solid #B8C2D0;padding:4px 8px;text-align:left;white-space:nowrap":"background:#0B2F5E;color:#FFFFFF;font-weight:bold;border:1px solid #0B2F5E;padding:4px 6px;text-align:center"));
 c.querySelectorAll("td").forEach(x=>{const tr=x.closest("tr"),cl=tr.className;x.setAttribute("style",`border:1px solid #B8C2D0;padding:4px 6px;text-align:${kv||x.cellIndex===0||x.classList.contains("l")?"left":"right"}${/tot/.test(cl)?";font-weight:bold;background:#EEF3F9":/sel/.test(cl)?";background:#FDF1E9;font-weight:bold":/ref/.test(cl)?";color:#5B6576":""}${x.classList.contains("neg")?";color:#C83A3A":""}`)});return c.outerHTML}
window.gs116Tbl=async id=>{const t=document.querySelector(`#gst-${id} table`);if(!t)return;const html=tblHtml(t),txt=[...t.rows].map(r=>[...r.cells].map(c=>c.textContent.trim()).join("\t")).join("\n");
 try{await navigator.clipboard.write([new ClipboardItem({"text/html":new Blob([html],{type:"text/html"}),"text/plain":new Blob([txt],{type:"text/plain"})})]);toast("표를 복사했습니다 — 한글·워드·엑셀에 붙여넣기")}catch(e){try{await navigator.clipboard.writeText(txt);toast("표를 글자로 복사했습니다")}catch(e2){toast("복사 실패: "+e2.message)}}};
window.gs116CopyTxt=async()=>{const t=[...document.querySelectorAll("#gs116sum li")].map(p=>"- "+p.textContent).join("\n");try{await navigator.clipboard.writeText(t);toast("종합 의견 문안을 복사했습니다")}catch(e){toast("복사 실패")}};
// 보고서: 화면의 지면을 그대로 A4 인쇄 창으로
window.gs116Report=()=>{const p=$("gs116paper"),s=sim();if(!p||!s)return;const w=window.open("","_blank");if(!w){toast("팝업이 막혀 있습니다");return}
 const c=p.cloneNode(true);c.querySelectorAll(".gp-tool,.gp-btn").forEach(e=>e.remove());c.querySelectorAll("[data-tt]").forEach(e=>e.removeAttribute("data-tt"));
 w.document.write(`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${esc(s.name)} 발전량 예측 및 경제성 분석</title><style>${GPCSS}
 body{margin:0;background:#fff}@page{size:A4;margin:12mm}.gp{border:0;box-shadow:none;border-radius:0;padding:0;max-width:none}.gp-2{grid-template-columns:1fr}.gp-fig,.gp-tb,.gp-k,.gp-note{break-inside:avoid}.gp section{break-inside:auto}.gp h3{break-after:avoid}
 </style></head><body>${c.outerHTML}<script>setTimeout(()=>print(),500)<\/script></body></html>`);w.document.close()};

// ---------- 동작 ----------
function setK(s,k,v){if(k.includes(".")){const[a,b]=k.split(".");s[a][b]=n(v);return}
 const txt=["name","client","src","type","rev","sido","tr","cal"];s[k]=txt.includes(k)?v:n(v);
 if(k==="type"){const t=TYPES.find(x=>x[0]===v);if(t){s.tilt=t[2];s.cool=t[3]}}
 if(k==="recW")s.recWAuto=0;if((k==="type"||k==="cap"||k==="recWAuto")&&s.recWAuto)s.recW=recAuto(s.type,n(s.cap))}
window.gs116S=(k,v)=>{const s=sim();if(!s)return;if(k==="tariff")delete s.tarK;if(k==="smp")delete s.smpRef;setK(s,k,v);touch(s);render();if(k==="src"&&v==="kma")wxLoad(s.stn)};
window.gs116Stn=id=>{const s=sim();if(!s)return;s.stn=+id;s.sido="";touch(s);render();if(s.src==="kma")wxLoad(s.stn);if(gv(s,"tr","hr")!=="simple")hrLoad(s.stn)};
window.gs116Wx=f=>{const s=sim();if(s){NOKEY=false;wxLoad(s.stn,!!f)}};
window.gs116Pick=id=>{CUR=id;DEL=false;render()};
window.gs116New=()=>{const s=blank();store().unshift(s);CUR=s.id;touch(s);render()};
window.gs116From=pid=>{const p=projects.find(x=>x.id===pid);if(!p)return;const s=blank();s.pid=p.id;s.name=(p.name||"").replace(/\s*\(.*?\)\s*/g," ").trim().slice(0,40);s.client=p.client||"";s.cap=n(p.capacity)||s.cap;
 const it=String(p.installType||"")+" "+(p.name||"");s.type=/수상/.test(it)?"water":/지붕|건축|옥상|루프/.test(it)?"roof":"ground";const t=TYPES.find(x=>x[0]===s.type);s.tilt=t[2];s.cool=t[3];s.recW=recAuto(s.type,s.cap);
 if(/자가/.test(it))s.rev="self";else if(/PPA/i.test(it+" "+(p.ppa||"")))s.rev="ppa";else s.rev="rps";
 if(n(p.amount)&&s.cap)s.capexK=Math.round(n(p.amount)/s.cap);
 try{const g=typeof geoP68==="function"&&geoP68(p);if(g){s.geo=[g.lat,g.lon];if(g.sd&&EWP[g.sd])s.sido=g.sd;const best=nearStn(g.lat,g.lon);if(best)s.stn=best[0]}}catch(e){}
 store().unshift(s);CUR=s.id;touch(s);render();toast(`현장 정보로 시작 — 가장 가까운 관측소: ${stnOf(s.stn)[1]}`)};
window.gs116Copy=()=>{const s=sim();if(!s)return;const c=JSON.parse(JSON.stringify(s));c.id=uid();c.name=s.name+" (복제)";c.created=new Date().toISOString();store().unshift(c);CUR=c.id;touch(c);render()};
window.gs116Rm=ok=>{if(ok===undefined){DEL=true;render();return}if(ok){const S=store(),i=S.findIndex(x=>x.id===CUR);if(i>=0)S.splice(i,1);CUR=null;persist()}DEL=false;render()};

// 마우스 올리면 값 (손익 화면과 같은 #tip116 을 씀 — 없으면 만듦)
document.addEventListener("mousemove",e=>{const t=e.target.closest&&e.target.closest("#tab-gsim [data-tt]");let tp=$("tip116");if(!t){if(tp&&tp.dataset.o==="g"){tp.style.display="none";tp.dataset.o=""}return}
 if(!tp){tp=document.createElement("div");tp.id="tip116";document.body.appendChild(tp)}const L=t.getAttribute("data-tt").split("\n");tp.innerHTML=`<b>${esc(L[0])}</b>${L.slice(1).map(x=>`<div>${esc(x)}</div>`).join("")}`;tp.dataset.o="g";tp.style.display="block";
 const r=tp.getBoundingClientRect();let x=e.clientX+14,y=e.clientY+14;if(x+r.width>innerWidth-8)x=e.clientX-r.width-14;if(y+r.height>innerHeight-8)y=e.clientY-r.height-14;tp.style.left=x+"px";tp.style.top=y+"px"});

if(typeof sup116Mount==="function")sup116Mount("gsim","발전량 예측 시뮬레이터","☀","기상청 10년 일사량 · 설치 유형·음영·손실 · 자가소비·PPA·SMP+REC · 20년 발전량·수익 · 제안서용 그림·표 복사",render);

const st=document.createElement("style");st.id="gsim116-css";st.textContent=`
.gs{display:flex;flex-direction:column;gap:18px}
.gs-bar{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px}.gs-sel{display:flex;flex-direction:column;gap:5px}.gs-sel label{font-size:12.5px;font-weight:700;color:var(--text-dim)}.gs-sel select{height:38px;min-width:280px;padding:0 10px;border-radius:9px;border:1px solid var(--border-strong,var(--border));background:var(--bg-elev);color:var(--text);font-weight:700}.gs-sel.inl select{min-width:240px;font-weight:600}
.gs-rp{margin-left:auto}.gs-cf{display:inline-flex;gap:6px;align-items:center;font-size:13px;color:var(--danger);font-weight:700}
.gs-meta{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:flex-end;padding:14px 18px;border-radius:14px;background:var(--bg-elev);border:1px solid var(--border-strong,var(--border))}.gs-meta label{display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:700;color:var(--text-dim)}.gs-up{margin-left:auto;font-size:12.5px;color:var(--text-faint)}
.gs-in{height:32px;padding:0 9px;border-radius:7px;border:1px solid var(--border);background:var(--bg-elev);color:var(--text);font-size:13.5px;box-sizing:border-box}.gs-in.r{text-align:right;font-variant-numeric:tabular-nums}.gs-in:focus{outline:2px solid color-mix(in srgb,var(--accent) 45%,transparent);border-color:var(--accent)}
.gs-top{display:grid;grid-template-columns:minmax(300px,380px) minmax(0,1fr);gap:16px;align-items:start}.gs-in-w{display:flex;flex-direction:column;gap:12px;min-width:0}
.gs-card{background:var(--bg-elev);border:1px solid var(--border-strong,var(--border));border-radius:14px;padding:16px 18px;min-width:0}.gs-ch{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;margin-bottom:12px}.gs-ch h4{margin:0;font-size:16px;font-weight:800;color:var(--text)}.gs-ch>span{font-size:12.5px;color:var(--text-dim)}.gs-ch .gs-seg{margin-left:auto}.gs-acts{margin-left:auto;display:flex;gap:6px}
.gs-mapc{position:static}/* 12/15: 스크롤 때 지도 칸이 따라오다 위 메뉴에 가려지던 것 → 고정 해제 */.gs-map{width:100%;height:auto;display:block;margin-bottom:10px}.gs-land polygon{fill:color-mix(in srgb,var(--accent) 9%,var(--bg-elev2));stroke:color-mix(in srgb,var(--accent) 35%,var(--border));stroke-width:1.2}
.gs-st{cursor:pointer}.gs-st circle{fill:var(--bg-elev);stroke:var(--text-dim);stroke-width:1.5;transition:r .15s}.gs-st.ok circle{fill:color-mix(in srgb,var(--accent) 45%,var(--bg-elev));stroke:var(--accent)}.gs-st:hover circle{stroke:var(--accent);stroke-width:2.5}.gs-st.on circle{fill:var(--accent);stroke:#fff;stroke-width:2.5}.gs-st text{font-size:14px;font-weight:800;fill:var(--text);paint-order:stroke;stroke:var(--bg-elev);stroke-width:4px}.gs-pin{fill:#ef4444;stroke:#fff;stroke-width:1.5}
.gs-seg{display:inline-flex;padding:3px;border-radius:9px;background:var(--bg-elev2);border:1px solid var(--border);flex-wrap:wrap}.gs-seg button{all:unset;cursor:pointer;padding:6px 12px;border-radius:7px;font-size:13px;font-weight:700;color:var(--text-dim)}.gs-seg button.on{background:var(--accent);color:#fff}
.gs-fs{display:flex;flex-wrap:wrap;gap:10px 18px}.gs-f{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:700;color:var(--text-dim)}.gs-f i{font-style:normal;display:flex;align-items:center;gap:6px}.gs-f em{font-style:normal;font-size:12px;font-weight:600;color:var(--text-faint)}.gs-f a{color:var(--accent);font-weight:700}.gs-auto{color:var(--success);font-weight:700}
.gs-def{font-size:11px;font-weight:800;color:var(--accent);border:1px solid var(--accent);border-radius:5px;padding:0 5px;margin-left:6px;vertical-align:1px}
.gs-ops{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-bottom:10px}
.gs-op{all:unset;cursor:pointer;box-sizing:border-box;border:1px solid var(--border);border-radius:10px;padding:10px 12px;background:var(--bg-elev2)}.gs-op:hover{border-color:var(--accent)}.gs-op.on{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
.gs-op b.gs-def{display:inline;font-size:11px;color:var(--accent);margin:0 0 0 6px}.gs-op b{display:block;font-size:13.5px;color:var(--text);margin-bottom:3px}.gs-op span{display:block;font-size:12.5px;line-height:1.5;color:var(--text-dim)}
.gs-ost{font-size:12.5px;color:var(--text-dim);line-height:1.6;margin:4px 0 8px;display:flex;flex-wrap:wrap;align-items:center;gap:6px}.gs-ost .ok{color:var(--ok,#16a34a);font-weight:700}.gs-ost .bad{color:var(--err,#dc2626);font-weight:700}
.gs-gtl{position:relative;height:74px;margin:18px 6px 6px;border-bottom:2px solid var(--border)}.gs-gtl .mk{position:absolute;bottom:-7px;width:12px;height:12px;border-radius:50%;transform:translateX(-50%);background:var(--text-dim)}
.gs-gtl .mk em{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);white-space:nowrap;font-style:normal;font-size:12px;line-height:1.35;text-align:center;color:var(--text-dim)}.gs-gtl .mk.p50{background:var(--accent)}.gs-gtl .mk.p90{background:#d97706}.gs-gtl .mk.low{background:#8a94a6}
.gs-gtl .mk.req{width:4px;height:44px;border-radius:2px;bottom:-1px;background:var(--text)}.gs-gtl .mk.req em{bottom:48px;font-weight:800;color:var(--text)}.gs-gtl .mk.p90 em,.gs-gtl .mk.low em{bottom:-40px}
.gs-gtk{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:48px}.gs-gtk>div{background:var(--bg-elev2);border-radius:10px;padding:10px 12px}.gs-gtk span{display:block;font-size:12.5px;color:var(--text-dim)}.gs-gtk b{display:block;font-size:22px;font-weight:800;color:var(--text);margin:2px 0}.gs-gtk b small{font-size:12px;margin-left:3px;color:var(--text-dim)}.gs-gtk b.bad{color:var(--err,#dc2626)}.gs-gtk b.warn{color:var(--warn,#d97706)}.gs-gtk b.ok{color:var(--ok,#16a34a)}.gs-gtk em{font-style:normal;font-size:12px;color:var(--text-dim)}
.gs-dt{margin-top:12px;border-top:1px dashed var(--border);padding-top:10px}.gs-dt summary{cursor:pointer;font-size:13px;font-weight:700;color:var(--text-dim);margin-bottom:10px}
.gs-wx{font-size:13.5px;color:var(--text-dim);padding:10px 12px;border-radius:9px;background:var(--bg-elev2);display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin-bottom:10px}.gs-wx b{color:var(--text)}.gs-wx.ok{background:color-mix(in srgb,var(--success) 9%,transparent)}.gs-wx.warn{background:color-mix(in srgb,var(--warning) 12%,transparent)}.gs-wx.warn b{color:var(--warning)}
.gs-spin{width:14px;height:14px;border-radius:50%;border:2px solid var(--border);border-top-color:var(--accent);animation:gsr 0.8s linear infinite}@keyframes gsr{to{transform:rotate(360deg)}}
.gs-ks{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px}.gs-k{background:var(--bg-elev);border:1px solid var(--border-strong,var(--border));border-radius:14px;padding:16px 16px;display:flex;flex-direction:column;gap:3px}.gs-k span{font-size:12.5px;font-weight:700;color:var(--text-dim)}.gs-k b{font-size:25px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:var(--text);margin-top:4px}.gs-k b small{font-size:12.5px;font-weight:600;color:var(--text-dim);margin-left:4px}.gs-k em{font-style:normal;font-size:12px;color:var(--text-dim)}.gs-k.good b{color:var(--success)}.gs-k.bad b{color:var(--danger)}
.gs-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
.gs-svgw{width:100%}.gs-svg{width:100%;height:auto;display:block}
.gs-svg text{font-family:inherit}.g-ax{font-size:12px;fill:var(--text-dim)}.g-ax.b{font-weight:700;fill:var(--text)}.g-lb{font-size:11.5px;font-weight:700;fill:var(--text)}.g-gl{stroke:var(--text);stroke-opacity:.08}.g-zl{stroke:var(--text);stroke-opacity:.4}
.g-b1{fill:var(--accent)}.g-b2{fill:color-mix(in srgb,var(--accent) 45%,transparent)}.g-b3{fill:color-mix(in srgb,var(--accent) 30%,transparent)}.g-pos{fill:var(--success)}.g-neg{fill:var(--danger)}.g-ws{stroke:var(--text);stroke-opacity:.7;stroke-width:1.4}
.g-ln{stroke:var(--accent);stroke-width:2;stroke-dasharray:6 4}.g-lnt{fill:var(--accent)}.g-ln2{stroke:var(--warning);stroke-width:2;stroke-dasharray:6 4}.g-ln2t{fill:var(--warning)}.g-ln3{fill:none;stroke:var(--text);stroke-width:2.5}.g-dt{fill:var(--bg-elev);stroke:var(--text);stroke-width:2}.g-dt.neg{fill:var(--danger);stroke:var(--danger)}.g-pb{stroke:var(--success);stroke-width:1.5;stroke-dasharray:4 3}.g-pbt{fill:var(--success)}
.gs-svg [data-tt]:hover{opacity:.82}
.gs-tw{margin-top:10px}.gs-tw summary{cursor:pointer;font-size:13px;font-weight:700;color:var(--text-dim)}.gs-tws{overflow-x:auto;margin-top:8px}
.gs-t{width:100%;border-collapse:collapse;font-size:13px}.gs-t th{padding:8px;font-size:12px;font-weight:800;background:var(--tbl-head,var(--bg-elev2));color:var(--tbl-head-tx,var(--text));border-bottom:1px solid var(--border);white-space:nowrap}.gs-t td{padding:6px 8px;border-bottom:1px solid var(--border);text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.gs-t td:first-child{text-align:left;font-weight:700}.gs-t tr.tot td{font-weight:800;background:var(--tbl-head,var(--bg-elev2))}.gs-t td.neg{color:var(--danger)}.gs-t tr.z td{color:var(--text-dim)}
.gs-sum p{margin:0 0 8px;font-size:14px;line-height:1.7;color:var(--text)}.gs-note{font-size:12px;color:var(--text-dim);margin-top:12px;line-height:1.6}
.gs-empty{padding:40px;text-align:center;color:var(--text-dim);font-size:14px;border:1px dashed var(--border-strong,var(--border));border-radius:14px}.gs-empty.s{padding:30px;border:0}
#tip116{position:fixed;z-index:9999;pointer-events:none}
@media(max-width:1500px){.gs-ks{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(max-width:1200px){.gs-top,.gs-two{grid-template-columns:1fr}.gs-mapc{position:static}}
`+GPCSS+GPDARK;document.head.appendChild(st);
})();
