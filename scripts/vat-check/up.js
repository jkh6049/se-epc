try{SYNC.tick=function(){}}catch(e){}
window.__setErp=db=>{ERPDB=JSON.parse(JSON.stringify(db))};window.onErpSave=function(db){window.__setErp(db)};
const w=document.getElementById("erpFrame").contentWindow;
{const bin=atob(__XL);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
const wb=XLSX.read(u,{type:"array"});w.__sheets=wb.SheetNames.map(n=>({name:n,rows:XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:""})}));
w.eval(`(()=>{DB.projects.forEach(p=>{if(p.code==="TMP000001")p.code="SHQ2026011";if(p.code==="TMP000003")p.code="SHQ2026007"});const parsed=parseTemplate(__sheets);applyTemplate(DB,parsed,todayISO());const XC=new Set(Object.keys(parsed.P));DB.projects=DB.projects.filter(p=>XC.has(String(p.code).toUpperCase()));UI.pid=DB.projects[0].id;window.parent.__setErp(DB);render()})()`);}
await __sleep(1200);
const T=el=>(el.innerText||"").replace(/\t/g," | ").replace(/\n{2,}/g,"\n");
