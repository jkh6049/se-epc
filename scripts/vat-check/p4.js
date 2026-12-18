try{SYNC.tick=function(){}}catch(e){}
const w=document.getElementById("erpFrame").contentWindow;
{const bin=atob(__XL);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
const wb=XLSX.read(u,{type:"array"});w.__sheets=wb.SheetNames.map(n=>({name:n,rows:XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:""})}));
w.eval(`(()=>{DB.projects.forEach(p=>{if(p.code==="TMP000001")p.code="SHQ2026011";if(p.code==="TMP000003")p.code="SHQ2026007"});const parsed=parseTemplate(__sheets);applyTemplate(DB,parsed,todayISO());const XC=new Set(Object.keys(parsed.P));DB.projects=DB.projects.filter(p=>XC.has(String(p.code).toUpperCase()));UI.pid=DB.projects[0].id;render()})()`);}
await __sleep(1200);
const T=el=>(el.innerText||"").replace(/\t/g," | ").replace(/\n{2,}/g,"\n");
const btn=[...w.document.querySelectorAll("button")].find(b=>b.textContent.trim()==="이번 주");const bo=btn?btn.getAttribute("onclick"):null;if(btn)btn.click();await __sleep(1000);
w.eval("go('weekly')");await __sleep(1200);
const tabs=[...w.document.querySelectorAll("table")].map((t,i)=>{const rows=[...t.rows].map(r=>[...r.cells].map(c=>c.innerText.replace(/\s+/g," ").trim()));
 let h=t;let title="";for(let k=0;k<6&&h;k++){h=h.previousElementSibling||h.parentElement;const x=h&&h.querySelector&&(h.matches("h2,h3,.sec-t,.card-h")?h:h.querySelector("h2,h3,.sec-t"));if(x){title=x.innerText.replace(/\s+/g," ").trim().slice(0,60);break}}
 return{i,title,n:rows.length,rows}});
const info=w.eval("JSON.stringify({wk:(typeof WI==='function'?WI():null),unit:UI.unit||null,n:DB.projects.length})");
return JSON.stringify({bo,info,tabs});
