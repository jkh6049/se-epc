import XLSX from "xlsx";import fs from "fs";import vm from "vm";
const W=n=>n==null?"-":Math.round(n).toLocaleString("en-US");
function load(file){const ls=fs.readFileSync(file,"utf8").split("\n");const a=ls.findIndex(l=>l.includes("/*CORE-START*/")),b=ls.findIndex(l=>l.includes("/*CORE-END*/"));
 const ctx={console};vm.createContext(ctx);vm.runInContext(ls.slice(a,b).join("\n")+";globalThis.__c={calcProject,collEvents,parseTemplate,applyTemplate,checksProject,salesAt45,arAt45}",ctx);return ctx.__c}
const wb=XLSX.read(fs.readFileSync(process.argv[2]),{type:"buffer"});
const sheets=()=>wb.SheetNames.map(n=>({name:n,rows:XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:""})}));
const D="2026-12-18";const out={};
for(const[tag,file]of[["OLD",process.argv[3]],["NEW",process.argv[4]]]){const c=load(file);const db={projects:[],settings:{}};const parsed=c.parseTemplate(sheets());
 if(tag==="OLD")console.log("parse errs:",parsed.errs.length,parsed.errs.slice(0,8));
 const res=c.applyTemplate(db,parsed,"2026-12-18");
 if(tag==="NEW"){console.log("\n## 업로드 점검 메시지 (ok 제외)");res.forEach(r=>r.msgs.filter(m=>m[0]!=="ok").forEach(m=>console.log("  ",r.p.code,m[0],String(m[1]).slice(0,150),m[2]?"| "+String(m[2]).slice(0,90):"")))}
 out[tag]=db.projects.map(p=>{const x=c.calcProject(p,D,{});return{code:p.code,contract:x.contract,budget:x.budget,costCum:x.costCum,revCum:x.revCum,issued:x.issuedCum,collCum:x.collCum,ar:x.ar,salesCum:x.salesCum,sColl:x.sColl,sAr:x.sAr,advIn:x.advIn,advBilled:x.advBilled,advRate:x.advRate,nb:x.bills.length,missing:x.missing.length,orphan:x.orphan.length,vs:(p.vouchers||[]).reduce((t,v)=>t+v.amt,0),nv:(p.vouchers||[]).length}})}
// 엑셀 독립 합계
const raw=n=>XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames.find(x=>x.includes(n))],{header:1,defval:"",raw:true}).slice(1);
const X={};raw("7_채권").filter(r=>r[0]).forEach(r=>{const k=r[0];X[k]=X[k]||{iss:0,col:0,issN:0,colN:0};X[k].iss+=+r[7];X[k].col+=+r[9];X[k].issN+=Math.round(+r[7]/1.1);X[k].colN+=Math.round(+r[9]/1.1)});
console.log("\n## 현장별: 엑셀 합계 vs 시스템(기존=포함) vs 시스템(변경=별도)");
for(const n of out.NEW){const o=out.OLD.find(x=>x.code===n.code),x=X[n.code]||{iss:0,col:0,issN:0,colN:0};
 const ok=(a,b)=>Math.abs(a-b)<=2?"✓":"✗("+W(a-b)+")";
 console.log(`\n${n.code} 계약 ${W(n.contract)} 예산 ${W(n.budget)} | 원가 ${W(n.costCum)} 전표합 ${W(n.vs)}(${n.nv}건) | 진행매출 ${W(n.revCum)}`);
 console.log(`  발행  엑셀 ${W(x.iss)} → 기존 ${W(o.issued)} ${ok(o.issued,x.iss)} | 엑셀÷1.1 ${W(x.issN)} → 변경 ${W(n.issued)} ${ok(n.issued,x.issN)}`);
 console.log(`  수금  엑셀 ${W(x.col)} → 기존 ${W(o.collCum)} ${ok(o.collCum,x.col)} | 엑셀÷1.1 ${W(x.colN)} → 변경 ${W(n.collCum)} ${ok(n.collCum,x.colN)}`);
 console.log(`  미수  기존 ${W(o.ar)} → 변경 ${W(n.ar)} | 계산서매출(별도) 기존 ${W(o.salesCum)} 변경 ${W(n.salesCum)} ${ok(n.salesCum,o.salesCum)} | 선급금수령 ${W(o.advIn)}→${W(n.advIn)} 정산률 ${(n.advRate*100).toFixed(2)}% | 수금일 미확인 ${n.missing} 미매칭수금 ${n.orphan}`)}
const T=(a,k)=>a.reduce((t,x)=>t+(x[k]||0),0);
console.log("\n## 전체 합계");for(const k of["contract","costCum","revCum","issued","collCum","ar","salesCum"])console.log("  ",k.padEnd(9),"기존",W(T(out.OLD,k)).padStart(16),"변경",W(T(out.NEW,k)).padStart(16),k==="issued"||k==="collCum"||k==="ar"?"비율 "+(T(out.NEW,k)/T(out.OLD,k)).toFixed(5):"");
