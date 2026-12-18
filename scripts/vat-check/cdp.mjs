// 사용: node cdp.mjs <who> <card> <js파일> [xlsx]  — 로컬 서버에 로그인해 js파일 내용을 화면 안에서 실행하고 결과(JSON)를 출력
import { spawn } from "node:child_process";import fs from "node:fs";import path from "node:path";import os from "node:os";
const BASE="http://localhost:8787",PW=process.env.GUIDE_PW||"1234";const [who,card,jsf,xl]=process.argv.slice(2);
const CHROME=["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(p=>fs.existsSync(p));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"vat-chrome-"));const port=9344;
const ch=spawn(CHROME,["--headless=new",`--remote-debugging-port=${port}`,`--user-data-dir=${tmp}`,"--window-size=1600,1000","--no-first-run","--no-default-browser-check","about:blank"],{stdio:"ignore"});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws,seq=0;const wait=new Map();
async function connect(){for(let i=0;i<50;i++){try{const l=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();const pg=l.find(t=>t.type==="page");if(pg)return pg.webSocketDebuggerUrl}catch{}await sleep(200)}throw new Error("크롬 연결 실패")}
const send=(method,params={})=>new Promise((res,rej)=>{const id=++seq;const t=setTimeout(()=>{wait.delete(id);rej(new Error(method+" 응답 없음"))},60000);wait.set(id,{res:v=>{clearTimeout(t);res(v)},rej:e=>{clearTimeout(t);rej(e)}});ws.send(JSON.stringify({id,method,params}))});
async function evalJs(expr){const r=await send("Runtime.evaluate",{expression:`(async()=>{${expr}})()`,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value}
async function nav(url){await send("Page.navigate",{url:BASE+url});for(let i=0;i<80;i++){await sleep(150);try{if((await evalJs("return document.readyState"))==="complete")break}catch{}}}
try{ws=new WebSocket(await connect());await new Promise(r=>ws.addEventListener("open",r,{once:true}));
 const errs=[];ws.addEventListener("message",m=>{const d=JSON.parse(m.data);if(d.id&&wait.has(d.id)){const w=wait.get(d.id);wait.delete(d.id);d.error?w.rej(new Error(d.error.message)):w.res(d.result)}else if(d.method==="Page.javascriptDialogOpening"){errs.push("DIALOG: "+String(d.params.message).slice(0,300));ws.send(JSON.stringify({id:++seq,method:"Page.handleJavaScriptDialog",params:{accept:true}}))}else if(d.method==="Runtime.exceptionThrown")errs.push((d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text||"").slice(0,300))});
 await send("Page.enable");await send("Runtime.enable");
 await nav("/logout");
 const ok=await evalJs(`const fd=new URLSearchParams();fd.set('id',${JSON.stringify(who)});fd.set('password',${JSON.stringify(PW)});fd.set('card',${JSON.stringify(card)});const r=await fetch('/login',{method:'POST',body:fd,redirect:'manual'});return r.type==='opaqueredirect'`);
 if(!ok)throw new Error("로그인 실패");
 await nav("/");await sleep(4000);
 const pre=`window.__sleep=ms=>new Promise(r=>setTimeout(r,ms));`+(xl?`window.__XL=${JSON.stringify(fs.readFileSync(xl).toString("base64"))};`:"");
 const out=await evalJs(pre+fs.readFileSync(jsf,"utf8"));
 console.log(typeof out==="string"?out:JSON.stringify(out,null,1));if(errs.length)console.log("PAGE ERRORS:",JSON.stringify([...new Set(errs)],null,1));
}catch(e){console.log("ERR",e.message)}finally{try{ws&&ws.close()}catch{}ch.kill();setTimeout(()=>process.exit(0),300)}
