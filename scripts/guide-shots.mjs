// 사용자 가이드 캡처 (2026-12-11): 로컬 서버(npm run dev, 127.0.0.1:8787)의 실제 화면을 시험 계정으로 찍어 legacy/public/guide/*.jpg 로 저장
//  사용: node scripts/guide-shots.mjs [이름 일부…]   (이름을 주면 그 캡처만 다시 찍음)
//  · 크롬을 화면 없이 띄워 DevTools 프로토콜로 조작 (설치된 Chrome 사용 · 추가 패키지 없음)
//  · 계정 = 로컬 시험 계정(user1·user2·user3·admin2·admin) · 비밀번호는 GUIDE_PW (기본: 로컬 시험값) — 운영 서버에는 쓰지 않음
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const BASE = "http://localhost:8787";
const PW = process.env.GUIDE_PW || "1234";
const OUT = "legacy/public/guide";
const W = 1600, H = 900;
const CHROME = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const only = process.argv.slice(2);

// 화면 안에서 쓰는 도우미 (문자로 넣어 실행)
const HELP = `/* 캡처에 안 나오게: 실시간 연결 표시(오른쪽 아래 · 창 버튼을 가림) */if(!document.getElementById('g8hide')){const st=document.createElement('style');st.id='g8hide';st.textContent='#livePill{display:none!important}.dw117,.sl117-m{background:rgba(10,15,25,.12)!important}.dn117,.adm117{background:rgba(10,15,25,.22)!important}';document.head.appendChild(st)}
window.__g={
 sleep:ms=>new Promise(r=>setTimeout(r,ms)),
 btn:t=>[...document.querySelectorAll('button,a,[onclick]')].find(b=>b.offsetParent&&b.textContent.replace(/\\s+/g,' ').trim().includes(t)),
 click:async t=>{const b=__g.btn(t);if(b)b.click();await __g.sleep(500);return !!b},
 to:async(sel,dy=-76)=>{const e=typeof sel==='string'?document.querySelector(sel):sel;if(e){e.scrollIntoView();window.scrollBy(0,dy)}await __g.sleep(300);return !!e},
 sec:async(t,dy=-76)=>{const e=[...document.querySelectorAll('h2,h3,b,.sl117-sh b,.tm117-sh b')].find(x=>x.offsetParent&&x.textContent.trim().startsWith(t));return __g.to(e,dy)},
 p:re=>projects.find(x=>re.test(x.name)),
 tab:async t=>{switchTab(t);await __g.sleep(900);window.scrollTo(0,0);await __g.sleep(200)}
};`;

// 캡처 목록: f = 파일 이름 · who = 계정 · card = 들어갈 카드 · go = 화면에서 할 일 · url = 그 주소로 바로
const SHOTS = [
  // ── 시작하기
  { f: "start_1", who: null, url: "/login" },
  { f: "start_2", who: null, url: "/login", go: `pick('sales')` },
  { f: "start_4", who: "user1", card: "sales" },
  { f: "start_5", who: "user1", card: "sales", go: `document.querySelector('#acc117 button,#acc117')?.click();await __g.sleep(400)` },
  { f: "start_3", who: "user1", card: "sales", go: `card117('pm');await __g.sleep(1200)` },
  // ── 화면 구성
  { f: "ui_1", who: "user3", card: "pm" },
  { f: "ui_2", who: "user3", card: "pm", go: `await __g.click('만들기')` },
  { f: "ui_3", who: "user3", card: "pm", go: `await __g.click('업로드')` },
  { f: "ui_4", who: "user3", card: "pm", go: `const i=document.getElementById('gSearch');i.focus();i.value='세종';globalSearch('세종');await __g.sleep(700)` },
  // ── 영업
  { f: "sales_1", who: "user1", card: "sales" },
  { f: "sales_2", who: "user1", card: "sales", go: `await __g.sec('진행 중 기회')` },
  { f: "sales_3", who: "user1", card: "sales", go: `await __g.click('영업 기회 등록')` },
  { f: "sales_4", who: "user1", card: "sales", go: `await __g.tab('projects')` },
  { f: "sales_5", who: "user1", card: "sales", go: `openDetail(__g.p(/진주/).id,'deal');await __g.sleep(900);window.scrollTo(0,0)` },
  { f: "sales_6", who: "user1", card: "sales", go: `window.open=()=>{const f=document.createElement("iframe");f.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:999999;background:#fff";document.body.appendChild(f);return f.contentWindow};ov117Open(__g.p(/진주/).id);await __g.sleep(1200)` },
  { f: "sales_7", who: "user1", card: "sales", go: `ap117Req(__g.p(/진주/).id);await __g.sleep(600)` },
  { f: "sales_8", who: "user1", card: "sales", go: `ap117Open(__g.p(/통영/).id);await __g.sleep(600)` },
  // ── 사업지원
  { f: "sup_1", who: "user2", card: "support" },
  { f: "sup_2", who: "user2", card: "support", go: `await __g.sec('착공 전 현장')` },
  { f: "sup_3", who: "user2", card: "support", go: `await __g.sec('영업에서 넘어온')` },
  { f: "sup_4", who: "user2", card: "support", go: `await __g.tab('permit')` },
  { f: "sup_5", who: "user2", card: "support", go: `await __g.tab('tasks@support')` },
  { f: "sup_6", who: "user2", card: "support", go: `await __g.tab('progress@support')` },
  // ── 사업관리
  { f: "pm_1", who: "user3", card: "pm" },
  { f: "pm_2", who: "user3", card: "pm", go: `await __g.sec('착공 이후 현장')` },
  { f: "pm_3", who: "user3", card: "pm", go: `await __g.sec('수금 현황')` },
  { f: "pm_4", who: "user3", card: "pm", go: `await __g.tab('projects')` },
  { f: "pm_5", who: "user3", card: "pm", go: `openDetail(__g.p(/월계/).id);await __g.sleep(900);window.scrollTo(0,0)` },
  { f: "pm_6", who: "user3", card: "pm", go: `await __g.tab('billing')` },
  { f: "pm_7", who: "user3", card: "pm", go: `await __g.tab('gantt')` },
  { f: "pm_8", who: "user3", card: "pm", go: `await __g.tab('perf')` },
  { f: "pm_9", who: "user3", card: "pm", go: `await __g.tab('erp:weekly');await __g.sleep(2500)` },
  { f: "pm_10", who: "user3", card: "pm", go: `await __g.tab('rptx')` },
  // ── 공통 업무
  { f: "work_1", who: "user3", card: "pm", go: `await __g.tab('tasks')` },
  { f: "work_2", who: "user3", card: "pm", go: `await __g.tab('progress')` },
  { f: "work_3", who: "user3", card: "pm", go: `TL63.tab='all';await __g.tab('progress')` },
  { f: "work_4", who: "user3", card: "pm", go: `await __g.tab('ap117');await __g.sec('결재 이력')` },
  { f: "work_5", who: "user3", card: "pm", go: `await __g.tab('ap117');await __g.sec('결재 이력');document.querySelector('#tab-ap117 .ah tbody tr')?.click();await __g.sleep(600)` },
  { f: "sim_1", who: "user1", card: "sales", go: `await __g.tab('gsim')` },
  { f: "sim_2", who: "user1", card: "sales", go: `await __g.tab('bsim')` },
  // ── 대표·임원진
  { f: "ex_1", who: "admin2", card: "exec" },
  { f: "ex_2", who: "admin2", card: "exec", go: `await __g.to('#ex117')` },
  { f: "ex_3", who: "admin2", card: "exec", go: `await __g.sec('현장 지도')` },
  { f: "ex_4", who: "admin2", card: "exec", go: `await __g.sec('현장별 현황')` },
  { f: "ex_5", who: "admin2", card: "exec", go: `await __g.tab('ap117')` },
  { f: "ex_6", who: "admin2", card: "exec", go: `ap117Open(__g.p(/통영/).id);await __g.sleep(600)` },
  // ── 관리자
  { f: "adm_1", who: "admin", card: "admin", go: `await __g.sleep(600)` },
];

// ---------- DevTools 연결 ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "guide-chrome-"));
const port = 9333;
const ch = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${tmp}`, `--window-size=${W},${H}`, "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, seq = 0;
const wait = new Map();
async function connect() {
  for (let i = 0; i < 50; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const pg = l.find((t) => t.type === "page"); if (pg) return pg.webSocketDebuggerUrl; } catch {}
    await sleep(200);
  }
  throw new Error("크롬 연결 실패");
}
function send(method, params = {}) {
  return new Promise((res, rej) => { const id = ++seq; const t = setTimeout(() => { wait.delete(id); rej(new Error(method + " 응답 없음")); }, 25000); wait.set(id, { res: (v) => { clearTimeout(t); res(v); }, rej: (e) => { clearTimeout(t); rej(e); } }); ws.send(JSON.stringify({ id, method, params })); });
}
async function evalJs(expr) {
  const r = await send("Runtime.evaluate", { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value;
}
async function nav(url) {
  await send("Page.navigate", { url: BASE + url });
  for (let i = 0; i < 60; i++) { await sleep(150); try { if ((await evalJs("return document.readyState")) === "complete") break; } catch {} }
}
async function login(who, card) {
  await nav("/logout");
  if (!who) return;
  const ok = await evalJs(`const fd=new URLSearchParams();fd.set('id',${JSON.stringify(who)});fd.set('password',${JSON.stringify(PW)});fd.set('card',${JSON.stringify(card)});const r=await fetch('/login',{method:'POST',body:fd,redirect:'manual'});return r.type==='opaqueredirect'`);
  if (!ok) throw new Error(`${who} 로그인 실패`);
}

(async () => {
  ws = new WebSocket(await connect());
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  ws.addEventListener("message", (m) => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { const w = wait.get(d.id); wait.delete(d.id); d.error ? w.rej(new Error(d.error.message)) : w.res(d.result); } });
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  fs.mkdirSync(OUT, { recursive: true });
  // 밝은 테마로 통일 (처음 쓰는 사람 기본 화면)
  await nav("/login");
  await evalJs(`localStorage.setItem('epc-settings-v2',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('epc-settings-v2')||'{}'),{theme:'light'})));return 1`);
  let who0 = "~";
  const done = [], bad = [];
  for (const s of SHOTS) {
    if (only.length && !only.some((o) => s.f.includes(o))) continue;
    for (let tryN = 0; tryN < 2; tryN++) try {
      if (s.who !== who0 || s.url) { await login(s.who, s.card); who0 = s.who; }
      await nav(s.url || `/?card=${s.card}`);
      await sleep(s.url ? 900 : 3800);
      await evalJs(HELP + "return 1");
      if (s.go) { await evalJs(s.go + ";return 1"); await sleep(700); }
      const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
      fs.writeFileSync(`${OUT}/${s.f}.jpg`, Buffer.from(shot.data, "base64"));
      done.push(s.f); console.log("  " + s.f);
      who0 = s.url ? "~" : s.who; // 바로 주소로 간 캡처 뒤에는 다시 로그인
      break;
    } catch (e) { who0 = "~"; if (tryN) { bad.push(`${s.f}: ${e.message}`); console.log("  실패 " + s.f + " " + e.message); } } // 한 번 더 시도 (로그아웃 직후 첫 로그인이 가끔 멈춤)
  }
  console.log(`찍음 ${done.length}장`);
  if (bad.length) console.log("실패\n" + bad.join("\n"));
  ws.close(); ch.kill();
  setTimeout(() => { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {} process.exit(0); }, 600);
})().catch((e) => { console.error(e); ch.kill(); process.exit(1); });
