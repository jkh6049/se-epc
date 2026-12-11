// 입장 (2026-11-18 개정: 개인 계정 + 공용 비밀번호 병행)
// - 개인 계정: 관리자가 /admin 에서 ID·이름·직급으로 발급 → 임시 비밀번호 → 첫 로그인 때 비밀번호 변경 필수
//   쿠키 se_user = uid~ver~m~만료~서명 (서명키 = SITE_PASSWORD 기반). ver 는 비밀번호 변경·초기화·계정 끄기 때 바뀜 → 기존 쿠키 무효
// - 공용 비밀번호: 전환 기간용. 관리자가 /admin 에서 끄면 새 로그인도, 이미 받은 쿠키(30일)도 바로 무효
// - 화면 문서·/api 요청마다 서버(Hub)에 '아직 유효한가'를 확인 (계정 끄기·공용 종료 즉시 반영). 그림·스크립트 파일은 서명만 확인
// - 비밀번호는 코드에 두지 않음 (저장소 공개). 운영: wrangler secret put SITE_PASSWORD / 로컬: .dev.vars
// - 스크립트(seed)는 x-site-password 헤더로 통과

const COOKIE = "se_auth";
const UCOOKIE = "se_user";
const MAX_AGE = 60 * 60 * 24 * 30;
const enc = new TextEncoder();
const TITLE = "에스에너지 EPC사업부 관리시스템";
// 로그인 전에도 열리는 파일 (로고·파비콘·홈 화면 아이콘). 회사 데이터 없음
const PUBLIC = new Set(["/robots.txt", "/favicon.ico", "/favicon.svg", "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png", "/site.webmanifest"]);

export type Who = { kind: "user"; uid: string; ver: number; m: number } | { kind: "shared" } | { kind: "script" };
export type HubCall = (path: string, init?: RequestInit, who?: Who) => Promise<Response>;

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function hmac(key: string, msg: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
async function sign(password: string): Promise<string> {
  return hmac(password, "se-epc/v1");
}

// 길이·내용과 무관하게 같은 시간 비교 (양쪽을 해시해 고정 길이로 맞춤)
async function same(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([a, b].map((s) => crypto.subtle.digest("SHA-256", enc.encode(s))));
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i];
  return d === 0;
}

function readCookie(req: Request, name: string): string {
  const h = req.headers.get("cookie") || "";
  for (const part of h.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return "";
}

// 로그인 후 돌아갈 주소: 같은 사이트 내부 경로만 허용 (외부 주소로 튕기는 것 방지)
function safeNext(v: string | null): string {
  if (!v || !v.startsWith("/") || v.startsWith("//") || v.startsWith("/\\") || v.startsWith("/login")) return "/";
  return v;
}

// ---------- 개인 계정 쿠키 ----------
export async function userCookieValue(site: string, uid: string, ver: number, m: number): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const p = `${uid}~${ver}~${m}~${exp}`;
  return `${p}~${await hmac(site + "/user", p)}`;
}
async function readUser(req: Request, site: string): Promise<Who | null> {
  const v = decodeURIComponent(readCookie(req, UCOOKIE));
  if (!v) return null;
  const a = v.split("~");
  if (a.length !== 5) return null;
  const [uid, ver, m, exp, sig] = a;
  if (Number(exp) < Date.now() / 1000) return null;
  if (!(await same(sig, await hmac(site + "/user", `${uid}~${ver}~${m}~${exp}`)))) return null;
  return { kind: "user", uid, ver: Number(ver), m: Number(m) };
}
export function setCookie(req: Request, name: string, value: string, maxAge: number): string {
  const secure = new URL(req.url).protocol === "https:" ? "; Secure" : "";
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}
const clearAll = (req: Request) => [setCookie(req, COOKIE, "", 0), setCookie(req, UCOOKIE, "", 0)];
export const USER_COOKIE = UCOOKIE;
export const COOKIE_AGE = MAX_AGE;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const BASE_CSS = `:root{color-scheme:light;--bg:#f3f5f8;--card:#fff;--line:#e6e9ef;--text:#0f172a;--dim:#64748b;--sh:0 0 0 1px rgba(16,24,40,.06),0 1px 2px rgba(16,24,40,.05),0 12px 32px -8px rgba(16,24,40,.14);--accent:#2f6fed;--accent-dim:#e3ecfd;--danger:#d7372f;--danger-dim:#fde5e3;--ok:#15803d}
@media(prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#0b0d12;--card:#151922;--line:#232939;--text:#e8ebf2;--dim:#7f889a;--sh:inset 0 1px 0 rgba(255,255,255,.05),0 1px 2px rgba(0,0,0,.45),0 16px 40px -10px rgba(0,0,0,.7);--accent:#6b9bff;--accent-dim:#2a3a5e;--danger:#e85a52;--danger-dim:#4a1a18;--ok:#4ade80}}
*{box-sizing:border-box;margin:0}
body{min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px 16px;background:var(--bg);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Malgun Gothic","Apple SD Gothic Neo",sans-serif}
.card{width:100%;max-width:400px;background:var(--card);border:0;border-radius:14px;padding:32px 28px;box-shadow:var(--sh)}
.brand{text-align:center;margin-bottom:24px}
.brand picture,.brand img{display:block;height:44px;width:auto;margin:0 auto 14px}
.brand h1{font-size:17px;font-weight:700;letter-spacing:-.2px}.brand p{font-size:13px;color:var(--dim);margin-top:6px}
label{display:block;font-size:13px;font-weight:600;margin:14px 0 8px}
input{width:100%;height:46px;padding:0 14px;border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--text);font-size:16px;font-family:inherit}
input:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-dim)}
input[readonly]{background:var(--bg);color:var(--dim)}
.err,.okm{display:flex;gap:8px;align-items:flex-start;margin-top:12px;padding:10px 12px;border-radius:8px;font-size:13px;font-weight:600;line-height:1.45}
.err{background:var(--danger-dim);color:var(--danger)}.okm{background:var(--accent-dim);color:var(--accent)}
button{width:100%;height:46px;margin-top:20px;border:0;border-radius:9px;background:var(--accent);color:#fff;font-size:15px;font-weight:700;font-family:inherit;cursor:pointer}
button:hover{filter:brightness(1.06)}
.hint{margin-top:14px;font-size:12px;color:var(--dim);text-align:center;line-height:1.6}.hint a{color:var(--dim)}
details{margin-top:16px;font-size:12.5px;color:var(--dim)}summary{cursor:pointer;text-align:center}`;
const BRAND = `<div class="brand"><picture><source srcset="/brand/logo-white.svg" media="(prefers-color-scheme: dark)"><img src="/brand/logo.svg" alt="S-Energy"></picture><h1>${TITLE}</h1></div>`;

function html(body: string, status = 200, cookies: string[] = []): Response {
  const h = new Headers({ "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" });
  cookies.forEach((c) => h.append("set-cookie", c));
  return new Response(`<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${TITLE}</title>
<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#004c7f">
<style>${BASE_CSS}</style></head><body>${body}</body></html>`, { status, headers: h });
}

// 첫 화면 = 카드 4개 (2026-12-11 건호): 카드를 누르면 그 화면 로그인 · 권한 없는 계정은 들어가지 못함
export const CARDS: Record<string, string> = { exec: "대표·임원진", sales: "영업", support: "사업지원", pm: "사업관리", guide: "사용자 가이드", admin: "관리자" };
export const ADMIN_CONTACT = "관리자(정건호 대리)";
const cardOf = (v: unknown) => (CARDS[String(v)] ? String(v) : "");
const LAND_CSS = `body{display:block;padding:0}.land{max-width:1180px;margin:0 auto;padding:56px 24px 40px}
.land-h{text-align:center;margin-bottom:34px}.land-h picture,.land-h img{display:block;height:40px;width:auto;margin:0 auto 16px}.land-h .eb{font-size:12px;font-weight:700;letter-spacing:.14em;color:var(--accent)}.land-h h1{font-size:26px;font-weight:800;letter-spacing:-.03em;margin-top:6px}.land-h p{font-size:14px;color:var(--dim);margin-top:8px}
.lg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}@media(max-width:1000px){.lg{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.lg{grid-template-columns:1fr}}
.lc{all:unset;box-sizing:border-box;cursor:pointer;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:22px 20px;display:flex;flex-direction:column;gap:8px;min-height:250px;transition:transform .15s,box-shadow .15s,border-color .15s;box-shadow:0 1px 2px rgba(0,0,0,.05)}
.lc:hover{transform:translateY(-2px);border-color:var(--accent);box-shadow:0 12px 30px -10px rgba(0,0,0,.25)}div.lc{cursor:default}div.lc:hover{transform:none;border-color:var(--line)}
.lc .ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:var(--accent-dim);color:var(--accent);margin-bottom:6px}.lc .ic svg{width:22px;height:22px}
.lc b{font-size:18px;font-weight:800;letter-spacing:-.02em}.lc .d{font-size:13px;color:var(--dim);line-height:1.5}.lc ul{margin:4px 0 0;padding-left:16px;font-size:12.5px;color:var(--dim);line-height:1.8}.lc .go{margin-top:auto;font-size:13px;font-weight:700;color:var(--accent)}
.lc .tag{font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:99px;background:var(--accent-dim);color:var(--accent);vertical-align:middle;margin-left:4px}
.ts{display:grid;gap:8px;margin-top:6px}.ts button{all:unset;box-sizing:border-box;cursor:pointer;border:1px solid var(--line);border-left:3px solid var(--c);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}.ts button:hover{background:var(--bg)}.ts b{font-size:14px}.ts em{font-style:normal;font-size:12px;color:var(--dim)}
.ov{position:fixed;inset:0;background:rgba(10,15,25,.5);display:none;align-items:center;justify-content:center;padding:16px}.ov.on{display:flex}
.ov .card{position:relative}.ov .x{position:absolute;right:14px;top:12px;all:unset;cursor:pointer;font-size:22px;color:var(--dim);position:absolute}
.who{text-align:center;margin-bottom:8px}.who span{font-size:12px;font-weight:700;color:var(--accent);letter-spacing:.08em}.who h2{font-size:19px;font-weight:800;margin-top:4px}
.deny{margin-top:12px;padding:12px 14px;border-radius:10px;background:var(--danger-dim);color:var(--danger);font-size:13.5px;font-weight:600;line-height:1.55}`;
const IC = {
  exec: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>',
  staff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.5-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.6.8 2.7 2.6 3 5.2"/></svg>',
  guide: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5V4.5M8 7h8M8 11h6"/></svg>',
  admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/></svg>',
};
function page(next: string, error = "", status = 200, opt: { shared?: boolean; id?: string; cookies?: string[]; card?: string; deny?: boolean } = {}): Response {
  const shared = opt.shared !== false, card = cardOf(opt.card), open = !!(card || error);
  const li = (a: string[]) => "<ul>" + a.map((x) => `<li>${x}</li>`).join("") + "</ul>";
  const tm = (t: string, d: string, c: string) => `<button type="button" style="--c:${c}" onclick="pick('${t}')"><b>${CARDS[t]}</b><em>${d}</em></button>`;
  return html(`<style>${LAND_CSS}</style><div class="land"><div class="land-h"><picture><source srcset="/brand/logo-white.svg" media="(prefers-color-scheme: dark)"><img src="/brand/logo.svg" alt="S-Energy"></picture><div class="eb">에스에너지 · EPC사업부</div><h1>${TITLE}</h1><p>들어갈 화면을 고른 뒤 발급받은 ID로 로그인하십시오. 화면마다 권한이 있는 계정만 들어갈 수 있습니다.</p></div>
<div class="lg">
 <button class="lc" type="button" onclick="pick('exec')"><span class="ic">${IC.exec}</span><b>대표 · 임원진</b><span class="d">사업부 전체를 한 페이지로</span>${li(["매출·영업이익·수주·수금", "승인 요청 결재", "현장별 현황"])}<span class="go">들어가기 →</span></button>
 <div class="lc"><span class="ic">${IC.staff}</span><b>실무자</b><span class="d">내 팀 화면으로</span><div class="ts">${tm("sales", "영업 기회 · Deal Sheet · 계약 승인", "#b26a00")}${tm("support", "착공 준비 · 인허가", "#0891b2")}${tm("pm", "공정 · 기성·수금 · 보고", "#16a34a")}</div></div>
 <button class="lc" type="button" onclick="pick('guide')"><span class="ic">${IC.guide}</span><b>사용자 가이드 <span class="tag">개발 중</span></b><span class="d">팀별 사용 방법과 업무 흐름</span>${li(["화면 안내", "팀별 입력 순서", "자주 묻는 질문"])}<span class="go">들어가기 →</span></button>
 <button class="lc" type="button" onclick="pick('admin')"><span class="ic">${IC.admin}</span><b>관리자</b><span class="d">계정·권한과 기준값</span>${li(["계정 발급 · 화면 권한", "승인 권한 · 이익률 기준", "백업 · 복원 · 휴지통"])}<span class="go">들어가기 →</span></button>
</div></div>
<div class="ov ${open ? "on" : ""}" id="ov" onclick="if(event.target===this)this.classList.remove('on')"><form class="card" method="post" action="/login" autocomplete="off">
 <button type="button" class="x" onclick="document.getElementById('ov').classList.remove('on')" aria-label="닫기">×</button>
 <div class="who"><span>로그인</span><h2 id="cardNm">${esc(CARDS[card] || "")}</h2></div>
 <label for="uid">ID</label>
 <input id="uid" name="id" autocomplete="username" value="${esc(opt.id || "")}">
 <label for="pw">비밀번호</label>
 <input id="pw" name="password" type="password" autocomplete="current-password" required${error ? ' aria-invalid="true" aria-describedby="err"' : ""}>
 ${error ? `<div class="${opt.deny ? "deny" : "err"}" id="err" role="alert">${esc(error)}</div>` : ""}
 <input type="hidden" name="next" value="${esc(next)}"><input type="hidden" name="card" id="card" value="${esc(card)}">
 <button type="submit">로그인</button>
 <p class="hint">계정이 없거나 권한이 필요하면 ${ADMIN_CONTACT}에게 문의하십시오.</p>
 ${shared ? `<details><summary>계정 발급 전 (전환 기간)</summary><p class="hint" style="margin-top:8px">ID 칸을 비우고 팀 공용 비밀번호를 입력하면 들어갈 수 있습니다. 이 경우 변경 이력에 '공용'으로 기록됩니다.</p></details>` : ""}
</form></div>
<script>const NM=${JSON.stringify(CARDS)};function pick(c){document.getElementById("card").value=c;document.getElementById("cardNm").textContent=NM[c]||"";var e=document.getElementById("err");if(e)e.remove();document.getElementById("ov").classList.add("on");setTimeout(function(){var u=document.getElementById("uid");(u.value?document.getElementById("pw"):u).focus()},30)}
${open ? `setTimeout(function(){var u=document.getElementById("uid");(u.value?document.getElementById("pw"):u).focus()},30);` : ""}</script>`, status, opt.cookies || []);
}

// 내 계정 (첫 로그인 비밀번호 변경 · 직급 수정)
export function accountPage(first: boolean, next: string): Response {
  return html(`<form class="card" id="f" onsubmit="go(event)">
 ${BRAND.replace("</h1>", `</h1><p>${first ? "처음 로그인했습니다. 임시 비밀번호를 새 비밀번호로 바꿔 주십시오." : "내 계정"}</p>`)}
 <label>ID</label><input id="uid" readonly>
 <label>이름</label><input id="nm" readonly>
 <label for="pos">직급 <span style="font-weight:400;color:var(--dim)">(승진 등 본인 수정)</span></label><input id="pos" maxlength="20">
 <label for="cur">${first ? "임시 비밀번호" : "현재 비밀번호"}</label><input id="cur" type="password" autocomplete="current-password" required>
 <label for="pw1">새 비밀번호 ${first ? "" : '<span style="font-weight:400;color:var(--dim)">(바꾸지 않으려면 비움)</span>'}</label><input id="pw1" type="password" autocomplete="new-password" ${first ? "required" : ""} placeholder="8자 이상 · 영문과 숫자 포함">
 <label for="pw2">새 비밀번호 확인</label><input id="pw2" type="password" autocomplete="new-password" ${first ? "required" : ""}>
 <div id="msg"></div>
 <button type="submit">${first ? "비밀번호 변경 후 시작" : "저장"}</button>
 <p class="hint">${first ? "" : `<a href="${esc(next)}">← 돌아가기</a> · `}<a href="/logout">로그아웃</a></p>
</form>
<script>
const $=id=>document.getElementById(id),FIRST=${first ? "true" : "false"},NEXT=${JSON.stringify(next)};
fetch("/api/me",{cache:"no-store"}).then(r=>r.json()).then(m=>{if(!m||!m.uid){location.href="/login";return}$("uid").value=m.uid;$("nm").value=m.name;$("pos").value=m.pos||""});
function show(t,ok){$("msg").innerHTML='<div class="'+(ok?"okm":"err")+'">'+t.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[c])+'</div>'}
async function go(e){e.preventDefault();const pw=$("pw1").value;if(pw!==$("pw2").value){show("새 비밀번호가 서로 다릅니다.");return}
 const r=await fetch("/api/account",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({cur:$("cur").value,pw,pos:$("pos").value.trim()})});const j=await r.json().catch(()=>({}));
 if(!r.ok){show(j.error||"저장하지 못했습니다.");return}show(pw?"비밀번호를 바꿨습니다.":"저장했습니다.",true);if(FIRST||pw)setTimeout(()=>{location.href=NEXT},700);$("cur").value=$("pw1").value=$("pw2").value=""}
</script>`);
}

// 서버 확인 없이 지나가도 되는 파일 (그림·글꼴·스크립트 등 — 로그인 여부는 서명으로 확인)
const isAsset = (p: string) => /\.(js|css|png|jpg|jpeg|svg|ico|webp|woff2?|ttf|map|json|txt|webmanifest)$/i.test(p) && !p.startsWith("/api/");
const ACCOUNT_OK = new Set(["/account", "/api/me", "/api/account", "/logout"]);

// 로그인이 필요한 요청 처리. resp 가 있으면 그대로 응답, 없으면 통과 (who = 누구로 들어왔는지)
export async function gate(req: Request, site: string | undefined, hub: HubCall): Promise<{ resp?: Response; who?: Who }> {
  const url = new URL(req.url);
  const p = url.pathname;

  if (!site) {
    return { resp: new Response("서버에 공용 비밀번호(SITE_PASSWORD)가 설정되지 않았습니다.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } }) };
  }
  if (p === "/logout") {
    const c = cardOf(url.searchParams.get("card"));
    const h = new Headers({ location: c ? `/login?card=${c}` : "/login" });
    clearAll(req).forEach((c) => h.append("set-cookie", c));
    return { resp: new Response(null, { status: 303, headers: h }) };
  }
  // 바깥에서 내부 인증 경로 직접 호출 금지
  if (p.startsWith("/api/auth/")) return { resp: new Response("not found", { status: 404 }) };

  const sharedOn = async () => {
    try {
      return !!(await (await hub("/api/auth/shared")).json<any>()).on;
    } catch {
      return true;
    }
  };

  if (p === "/login" && req.method === "POST") {
    const form = await req.formData().catch(() => null);
    const id = String(form?.get("id") ?? "").trim().toLowerCase();
    const input = String(form?.get("password") ?? "");
    const card = cardOf(form?.get("card"));
    const next = card ? `/?card=${card}` : safeNext(String(form?.get("next") ?? "/"));
    if (id) {
      const r = await hub("/api/auth/login", { method: "POST", body: JSON.stringify({ id, pw: input }) });
      const j = await r.json<any>().catch(() => ({}));
      if (r.ok && j.uid && card && !(card === "admin" ? j.admin : String(j.perm || "").split(",").includes(card))) {
        await new Promise((r) => setTimeout(r, 400));
        return { resp: page(next, `'${CARDS[card]}' 화면 권한이 없는 계정입니다 (${j.name || id}). ${ADMIN_CONTACT}에게 문의하세요.`, 403, { id, card, deny: true, shared: await sharedOn() }) };
      }
      if (r.ok && j.uid) {
        const h = new Headers({ location: j.m ? `/account?first=1&next=${encodeURIComponent(next)}` : next });
        h.append("set-cookie", setCookie(req, UCOOKIE, await userCookieValue(site, j.uid, j.ver, j.m), MAX_AGE));
        h.append("set-cookie", setCookie(req, COOKIE, "", 0));
        return { resp: new Response(null, { status: 303, headers: h }) };
      }
      await new Promise((r) => setTimeout(r, 1000));
      return { resp: page(next, j.error || "ID 또는 비밀번호가 틀렸습니다.", 401, { id, card, shared: await sharedOn() }) };
    }
    const on = await sharedOn();
    if (!on) return { resp: page(next, "공용 비밀번호 로그인은 종료되었습니다. 발급받은 ID로 로그인하십시오.", 401, { shared: false, card }) };
    if (input && (await same(input, site))) {
      return { resp: new Response(null, { status: 303, headers: { location: next, "set-cookie": setCookie(req, COOKIE, await sign(site), MAX_AGE) } }) };
    }
    // 틀리면 1초 지연 (무차별 대입 속도 늦춤)
    await new Promise((r) => setTimeout(r, 1000));
    return { resp: page(next, "비밀번호가 틀렸습니다. ID를 비우면 공용 비밀번호로 확인합니다.", 401, { card }) };
  }

  // 누구인가: 스크립트 헤더 → 개인 계정 쿠키 → 공용 쿠키
  let who: Who | null = null;
  const header = req.headers.get("x-site-password");
  if (header && (await same(header, site))) who = { kind: "script" };
  if (!who) who = await readUser(req, site);
  if (!who) {
    const c = decodeURIComponent(readCookie(req, COOKIE));
    if (c && (await same(c, await sign(site)))) who = { kind: "shared" };
  }

  // 문서·API 요청은 서버에 '지금도 유효한가' 확인 (계정 끄기·비밀번호 변경·공용 종료 즉시 반영)
  if (who && who.kind !== "script" && !isAsset(p)) {
    const r = await hub("/api/auth/check", {}, who).catch(() => null);
    const j = r ? await r.json<any>().catch(() => ({})) : {};
    if (!j.ok) {
      const msg = who.kind === "shared" ? "공용 비밀번호 로그인은 종료되었습니다. 발급받은 ID로 로그인하십시오." : "계정이 꺼졌거나 비밀번호가 바뀌어 다시 로그인해야 합니다.";
      if (p.startsWith("/api/")) return { resp: new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { "content-type": "application/json; charset=utf-8", "set-cookie": setCookie(req, who.kind === "shared" ? COOKIE : UCOOKIE, "", 0) } }) };
      return { resp: page(safeNext(p + url.search), p === "/login" ? "" : msg, 401, { shared: who.kind !== "shared", cookies: clearAll(req) }) };
    }
    // 첫 로그인: 비밀번호를 바꾸기 전에는 내 계정 화면만
    if (who.kind === "user" && j.m && !ACCOUNT_OK.has(p)) {
      if (p.startsWith("/api/")) return { resp: new Response(JSON.stringify({ error: "비밀번호 변경 필요" }), { status: 403, headers: { "content-type": "application/json; charset=utf-8" } }) };
      return { resp: Response.redirect(new URL(`/account?first=1&next=${encodeURIComponent(safeNext(p + url.search))}`, url).toString(), 303) };
    }
  }

  if (p === "/login") {
    const c = cardOf(url.searchParams.get("card"));
    if (who) return { resp: Response.redirect(new URL(c ? `/?card=${c}` : safeNext(url.searchParams.get("next")), url).toString(), 303) };
    return { resp: page(safeNext(url.searchParams.get("next")), "", 200, { shared: await sharedOn(), card: c }) };
  }
  if (who) return { who };

  // 미인증: API는 401, 화면은 로그인 창
  if (p.startsWith("/api/")) {
    return { resp: new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } }) };
  }
  if (PUBLIC.has(p) || p.startsWith("/brand/")) return {};
  return { resp: page(safeNext(p + url.search), "", 401, { shared: await sharedOn() }) };
}
