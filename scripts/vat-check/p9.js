try{SYNC.tick=function(){}}catch(e){}
window.__setErp=db=>{ERPDB=JSON.parse(JSON.stringify(db))};window.onErpSave=function(db){window.__setErp(db)};
const w=document.getElementById("erpFrame").contentWindow;
{const bin=atob(__XL);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
const wb=XLSX.read(u,{type:"array"});w.__sheets=wb.SheetNames.map(n=>({name:n,rows:XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:""})}));
w.eval(`(()=>{DB.projects.forEach(p=>{if(p.code==="TMP000001")p.code="SHQ2026011";if(p.code==="TMP000003")p.code="SHQ2026007"});const parsed=parseTemplate(__sheets);applyTemplate(DB,parsed,todayISO());const XC=new Set(Object.keys(parsed.P));DB.projects=DB.projects.filter(p=>XC.has(String(p.code).toUpperCase()));UI.pid=DB.projects[0].id;window.parent.__setErp(DB);render()})()`);}
await __sleep(1200);
const T=el=>(el.innerText||"").replace(/\t/g," | ").replace(/\n{2,}/g,"\n");
{const b=[...w.document.querySelectorAll("button")].find(b=>b.textContent.trim()==="이번 주");if(b)b.click();await __sleep(800)}
const out={};
const read=()=>{const root=document.querySelector("#tab-home");const L=T(root).split("\n").map(x=>x.trim()).filter(Boolean);const o=[];L.forEach((x,i)=>{if(/수금|미수|VAT/.test(x)&&x.length<140)o.push(L.slice(Math.max(0,i-1),i+4).join(" ⟫ ").slice(0,330))});return o.slice(0,28)};
for(const[r,t]of[["exec",null],["staff","pm"],["staff","sales"],["staff","support"]]){try{switchTab("home");mgrRole(r,t);await __sleep(2500);out["home:"+r+(t?":"+t:"")]=read()}catch(e){out["home:"+r+(t||"")]=["ERR "+e.message]}}
return JSON.stringify(out);
