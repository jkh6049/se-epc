import XLSX from "xlsx";import fs from "fs";
const wb=XLSX.read(fs.readFileSync(process.argv[2]),{cellDates:true});
const sh=n=>XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames.find(x=>x.includes(n))],{header:1,defval:"",raw:true});
const W=n=>Math.round(n).toLocaleString("en-US");
const fill=(rows,ci=0)=>{let cur="";return rows.slice(1).map(r=>{if(String(r[ci]).trim())cur=String(r[ci]).trim();return[cur,...r.slice(1)]}).filter(r=>r.slice(1).some(x=>x!==""))};
const P={};sh("1_프로젝트").slice(1).forEach(r=>{if(r[0])P[r[0]]={code:r[0],name:r[1],contract:+r[8]||0,budget:+r[9]||0,src:r[20],kind:r[3]}});
console.log("## 1_프로젝트");Object.values(P).forEach(p=>console.log(p.code,p.name.slice(0,22),"| 계약",W(p.contract),"| 예산",W(p.budget),"| 실행률",(p.budget/p.contract*100).toFixed(2)+"%",p.src));
// 채권
const B=sh("7_채권").slice(1).filter(r=>r[0]);const C=sh("8_수금").slice(1).filter(r=>r[0]);
console.log("\n## 7_채권발행 — 발행액 ÷1.1 이 정수인지 / 계약 대비");
const by={};B.forEach(r=>{const a=+r[7],s=a/1.1;const p=P[r[0]]||{};(by[r[0]]=by[r[0]]||[]).push(r);
 console.log(r[0],String(r[2]).slice(0,10)||r[2],W(a).padStart(15),"÷1.1=",W(s).padStart(15),Math.abs(s-Math.round(s))<0.01?"정수":"소수("+(s%1).toFixed(2)+")","| 계약×1.1 대비",(a/(p.contract*1.1)*100).toFixed(2)+"%","| 수금",W(+r[9]),"잔액",W(+r[11]),"|",String(r[13]).slice(0,28))});
console.log("\n## 현장별 채권 합계 vs 계약");
for(const[k,rs]of Object.entries(by)){const p=P[k]||{contract:0};const iss=rs.reduce((t,r)=>t+ +r[7],0),col=rs.reduce((t,r)=>t+ +r[9],0);const cs=C.filter(r=>r[0]===k).reduce((t,r)=>t+ +r[7],0);
 console.log(k,"발행",W(iss),"수금(발행표)",W(col),"수금내역합",W(cs),"| 발행/계약",(iss/p.contract*100).toFixed(1)+"%","발행/(계약×1.1)",(iss/(p.contract*1.1)*100).toFixed(1)+"%")}
console.log("\n## 8_수금내역");C.forEach(r=>console.log(r[0],String(r[2]).slice(0,10),W(+r[7]).padStart(15),String(r[8]).slice(0,30),r[9]));
// 진행매출
console.log("\n## 6_진행매출 — 마지막 달 누적 (매출·원가·진행율) & 검산 매출=계약×원가/예산");
const cl=sh("6_진행").slice(1).filter(r=>r[1]);const last={};cl.forEach(r=>{last[r[1]]=r});
Object.values(last).forEach(r=>{const ct=+r[7],bd=+r[9],rev=+r[23],cost=+r[24];console.log(r[1],r[0],"계약",W(ct),"예산",W(bd),"누적매출",W(rev),"누적원가",W(cost),"진행율",r[28],"| 계약×원가/예산=",W(ct*cost/bd),"차",W(rev-ct*cost/bd))});
// 실적요약 vs 전표
const V=fill(sh("3_승인"));const U=fill(sh("4_미승인"));const E=fill(sh("5_실적"));
console.log("\n## 5_실적요약 vs 3_승인전표 합계");
const vs={};V.forEach(r=>{const k=r[0];vs[k]=vs[k]||{t:0,n:0,biz:{}};vs[k].t+=+r[5]||0;vs[k].n++;vs[k].biz[r[1]]=(vs[k].biz[r[1]]||0)+(+r[5]||0)});
E.filter(r=>/합\s*계/.test(r[1])).forEach(r=>{const k=r[0],v=vs[k]||{t:0,n:0};console.log(k,"요약 마감원가",W(+r[4]),"마감후",W(+r[5]),"합",W(+r[4]+ +r[5]),"| 전표합",W(v.t),"("+v.n+"건)","차",W(+r[4]+ +r[5]-v.t),"| 계약",W(+r[2]),"예산",W(+r[3]),"미승인",W(+r[8]))});
console.log("전표만 있고 요약 없는 코드:",Object.keys(vs).filter(k=>!E.some(r=>r[0]===k)));
fs.writeFileSync("v.json",JSON.stringify({V,U,P,B,C}));
