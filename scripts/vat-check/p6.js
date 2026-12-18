try{SYNC.tick=function(){}}catch(e){}
window.__setErp=db=>{ERPDB=JSON.parse(JSON.stringify(db))};window.onErpSave=function(db){window.__setErp(db)};
const w=document.getElementById("erpFrame").contentWindow;
{const bin=atob(__XL);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
const wb=XLSX.read(u,{type:"array"});w.__sheets=wb.SheetNames.map(n=>({name:n,rows:XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:""})}));
w.eval(`(()=>{DB.projects.forEach(p=>{if(p.code==="TMP000001")p.code="SHQ2026011";if(p.code==="TMP000003")p.code="SHQ2026007"});const parsed=parseTemplate(__sheets);applyTemplate(DB,parsed,todayISO());const XC=new Set(Object.keys(parsed.P));DB.projects=DB.projects.filter(p=>XC.has(String(p.code).toUpperCase()));UI.pid=DB.projects[0].id;window.parent.__setErp(DB);render()})()`);}
await __sleep(1200);
const T=el=>(el.innerText||"").replace(/\t/g," | ").replace(/\n{2,}/g,"\n");
const out={};const grab=async(t,re,n)=>{switchTab(t);await __sleep(2000);const root=document.getElementById("tab-"+t)||[...document.querySelectorAll("[id^='tab-']")].find(x=>x.offsetParent)||document.body;const L=T(root).split("\n").map(x=>x.trim()).filter(Boolean);const o=[];L.forEach((x,i)=>{if(re.test(x))o.push(L.slice(i,i+3).join(" ⟫ ").slice(0,260))});out[t]=o.slice(0,n)};
await grab("billing",/청구 누계|선급금 청구|수금 누계|미수금|계약금액/,14);
await grab("perf",/미수금|현금 과부족|수금/,10);
await grab("home",/수금|미수/,12);
await grab("progress",/주민|협력/,6);
out.rows=recvRows30().filter(r=>/월계|케이에스지|가시리/.test(r.e.name)).map(r=>[r.e.code,r.b.date,r.amt,r.col,r.bal]);
out.sum=JSON.stringify(salesSum45());out.pf=ERPDB.projects.map(e=>[e.code,pfColl(e),pfAR(e)]);
return JSON.stringify(out);
