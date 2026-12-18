import XLSX from "xlsx";import fs from "fs";import vm from "vm";
const ls=fs.readFileSync(process.argv[3],"utf8").split("\n");const a=ls.findIndex(l=>l.includes("/*CORE-START*/")),b=ls.findIndex(l=>l.includes("/*CORE-END*/"));
const ctx={console};vm.createContext(ctx);vm.runInContext(ls.slice(a,b).join("\n")+";globalThis.__c={parseTemplate,applyTemplate,makeTemplate}",ctx);const c=ctx.__c;
const wb=XLSX.read(fs.readFileSync(process.argv[2]),{type:"buffer"});const sheets=wb.SheetNames.map(n=>({name:n,rows:XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:""})}));
const db={projects:[],settings:{}};c.applyTemplate(db,c.parseTemplate(sheets),"2026-12-18");
const out=c.makeTemplate(db,true);const get=(arr,k)=>(arr.find(x=>String(x[0]||x.name).includes(k))||[])[1]||[];
const S=out.sheets||out;const names=S.map(x=>x[0]||x.name);console.log("내려받는 시트:",names.join(", "));
const sum=(rows,i)=>rows.slice(1).reduce((t,r)=>t+(+r[i]||0),0);const W=n=>Math.round(n).toLocaleString("en-US");
const src=k=>sheets.find(s=>s.name.includes(k)).rows;
for(const[k,i,lab]of[["7_채권",7,"채권 발행액"],["7_채권",9,"채권 수금액"],["8_수금",7,"수금내역"],["3_승인",5,"승인전표"],["2_실행",7,"실행예산"]]){const o=sum(src(k),i),n=sum(get(S,k),i);console.log(lab.padEnd(8),"원본",W(o).padStart(16),"내려받기",W(n).padStart(16),Math.abs(o-n)<1?"일치":"차이 "+W(n-o))}
