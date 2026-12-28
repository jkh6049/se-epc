// se-epc 서버: 화면 파일 제공 + /api/* (웹소켓 동기화·내보내기·초기 데이터) + /admin (데이터 보호·복원)
// 팀 전체 데이터 = Durable Object "main" 하나 (SQLite 저장). 모든 수정이 이 객체를 한 줄로 거쳐 가므로
// 도착 순서대로 번호(seq)가 붙고, 같은 레코드는 나중에 도착한 수정이 최종본이 됨.
// 데이터 보호 (2026-11-17): 삭제 = 휴지통 보관 · 대량 삭제 차단 · 매일 03:00(KST) 자동 백업 · 30일 시점 복구
import { DurableObject } from "cloudflare:workers";
import { backupToRecs, recsToBackup, type Rec } from "./shape";
import { gate, accountPage, userCookieValue, setCookie, USER_COOKIE, COOKIE_AGE, type Who } from "./auth";
import { isAdmin, checkDeletes, gzip, gunzip, type Win } from "./guard";
import { adminPage } from "./admin";

export interface Env {
  HUB: DurableObjectNamespace<Hub>;
  ASSETS: Fetcher;
  SITE_PASSWORD?: string;
  ADMIN_PASSWORD?: string;
  TEMP_PASSWORD?: string; // 12/11 건호: 임시 비밀번호 통일 (wrangler secret · 없으면 무작위)
  KMA_KEY?: string; // 공공데이터포털 기상청 ASOS 일자료 인증키 (Decoding) · wrangler secret put KMA_KEY
  SMP_KEY?: string; // 공공데이터포털 전력거래소 계통한계가격 및 수요예측(하루전 발전계획용) 인증키 · wrangler secret put SMP_KEY
}

type Att = { cid: string; name: string; color: string; page: string; uid?: string; sh?: number };
type User = { uid: string; name: string; pos: string; team: string; perm: string; ap: number; salt: string; hash: string; admin: number; active: number; m: number; ver: number; created: string; last: string; fails: number; lockUntil: string; tempAt?: string; ro?: number };

// ---------- 개인 계정 비밀번호 (PBKDF2-SHA256 · 사용자별 salt) ----------
const enc2 = new TextEncoder();
const hex2 = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function pwHash(pw: string, salt: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", enc2.encode(pw), "PBKDF2", false, ["deriveBits"]);
  return hex2(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc2.encode(salt), iterations: 100000 }, k, 256));
}
// 임시 비밀번호: 헷갈리는 글자(0·O·1·l·I) 빼고 8자
function tempPw(): string {
  const A = "abcdefghjkmnpqrstuvwxyz23456789";
  const r = crypto.getRandomValues(new Uint8Array(8));
  const s = [...r].map((x) => A[x % A.length]).join("");
  return s.slice(0, 4) + "-" + s.slice(4);
}
const ID_RE = /^[a-z0-9][a-z0-9._-]{2,29}$/;
// 화면 권한 (2026-12-11 건호): 첫 화면 카드마다 권한 — 카드를 누르고 로그인 · 권한 없으면 들어가지 못함
//  perm = 쉼표 목록 (exec 대표·임원진 · sales 영업 · support 사업지원 · pm 사업관리 · guide 사용자 가이드) · 관리자 카드 = admin 표시 · ap = 승인 권한(개요서 결재)
const PERMS = ["exec", "sales", "support", "pm", "guide"];
const permOf = (v: unknown) => [...new Set((Array.isArray(v) ? v : String(v || "").split(",")).map((x) => String(x).trim()).filter((x) => PERMS.includes(x)))].join(",");
const pwRule = (pw: string) => (pw.length < 8 ? "비밀번호는 8자 이상이어야 합니다." : !/[a-z]/i.test(pw) || !/\d/.test(pw) ? "비밀번호에 영문과 숫자를 모두 넣어 주십시오." : "");
type Op = { c: string; op: "put" | "del"; id: string; d?: any; at?: string; by?: string };

const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const SNAP_KEEP_DAYS = 60;
const TRASH_KEEP_DAYS = 180;
const HIST_KEEP_DAYS = 365;

// ---------- 변경 이력 도우미 ----------
// 기록 대상이 아닌 값 (자동 갱신 시각·작성자 도장)
const HIST_NOISE = new Set(["updatedAt", "_at", "_by", "createdAt"]);
function histShort(v: any): string {
  if (v == null || v === "") return "";
  const s = typeof v === "string" ? v : JSON.stringify(v);
  return s.length > 140 ? s.slice(0, 137) + "…" : s;
}
// 바뀐 칸 목록 [{k: 경로, f: 이전, t: 이후}] — 객체는 2단계까지, 표(배열)는 행 수 변화 또는 행·칸 단위
export function histDiff(a: any, b: any, path = "", depth = 0, out: { k: string; f: string; t: string }[] = []) {
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  for (const k of keys) {
    if (out.length >= 40) break;
    if (HIST_NOISE.has(k)) continue;
    const x = a?.[k], y = b?.[k], p = path ? path + "." + k : k;
    if (JSON.stringify(x) === JSON.stringify(y)) continue;
    const obj = (v: any) => v && typeof v === "object" && !Array.isArray(v);
    if (depth < 2 && obj(x) && obj(y)) { histDiff(x, y, p, depth + 1, out); continue; }
    if (Array.isArray(x) || Array.isArray(y)) {
      const ax: any[] = Array.isArray(x) ? x : [], ay: any[] = Array.isArray(y) ? y : [];
      if (ax.length !== ay.length) out.push({ k: p, f: ax.length + "행", t: ay.length + "행" });
      else ay.forEach((r, i) => {
        if (out.length >= 40 || JSON.stringify(ax[i]) === JSON.stringify(r)) return;
        if (obj(ax[i]) && obj(r)) histDiff(ax[i], r, p + "." + i, 9, out);
        else out.push({ k: p + "." + i, f: histShort(ax[i]), t: histShort(r) });
      });
      continue;
    }
    out.push({ k: p, f: histShort(x), t: histShort(y) });
  }
  return out;
}
function histLabel(d: any, id: string): string {
  const v = d?.name || d?.title || d?.label || d?.item || d?.vendor || d?.text || d?.note || d?.memo || id;
  return String(v).replace(/\s+/g, " ").slice(0, 80);
}
function histPid(c: string, id: string, d: any): string {
  if (c === "projects") return id;
  return String(d?.projectId || d?.pid || (d?.refType === "project" ? d?.refId : "") || "");
}
const kstDay = (d = new Date()) => new Date(d.getTime() + 9 * 3600e3).toISOString().slice(0, 10);

// ---------- 기상청 ASOS 일자료 (발전량 예측 시뮬레이터) ----------
// /api/kma/asos?stn=133&y=2020 → 그 해 월별 일사량 합(MJ/m²)·관측일수 · 지난 해는 바뀌지 않으므로 30일 캐시
// /api/smp → 전력거래소 SMP 최근 12개월·30일 평균 (육지·제주 · 전체 시간/09~17시) · 하루 1번 갱신 자료라 12시간 캐시
// 발전량 시뮬레이터의 [SMP 불러오기]가 씀 · 참고값이며 장기 전망이 아님
async function smpAvg(env: Env): Promise<Response> {
  if (!env.SMP_KEY) return json({ error: "no-key", msg: "서버에 SMP_KEY 가 설정되지 않음" }, 503);
  const kst = new Date(Date.now() + 9 * 3600e3), today = kst.toISOString().slice(0, 10).replace(/-/g, "");
  const cache = (caches as any).default as Cache, ck = new Request("https://smp.cache/avg2/" + today + (kst.getUTCHours() < 12 ? "a" : "p"));
  const hit = await cache.match(ck).catch(() => null);
  if (hit) return hit;
  const one = async (p: number): Promise<any[]> => {
    const r = await fetch("https://apis.data.go.kr/B552115/SmpWithForecastDemand/getSmpWithForecastDemand?serviceKey=" + encodeURIComponent(env.SMP_KEY!) + "&pageNo=" + p + "&numOfRows=9000&dataType=json");
    const t = await r.text(); let j: any;
    try { j = JSON.parse(t); } catch { throw new Error(t.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200) || "HTTP " + r.status); }
    const hd = j?.response?.header;
    if (!hd) throw new Error("응답 형식이 예상과 다름");
    if (hd.resultCode !== "00") throw new Error(hd.resultMsg || "오류 " + hd.resultCode);
    const it = j.response.body?.items?.item; return Array.isArray(it) ? it : it ? [it] : [];
  };
  let rows: any[];
  try { rows = (await Promise.all([one(1), one(2)])).flat(); } catch (e: any) { return json({ error: "smp", msg: String(e?.message || e) }, 502); }
  const ymd = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, "");
  const c12 = ymd(new Date(kst.getTime() - 365 * 864e5)), c30 = ymd(new Date(kst.getTime() - 30 * 864e5));
  const mk = () => ({ s: 0, n: 0, ds: 0, dn: 0 });
  const A: any = { 육지: { y: mk(), m: mk() }, 제주: { y: mk(), m: mk() } };
  let d0 = "", d1 = "";
  const seen = new Set<string>(); // 같은 날짜·시각·지역이 두 번 오는 행 제외
  for (const r of rows) {
    const a = A[r.areaName], d = String(r.date), v = +r.smp, h = +r.hour;
    if (!a || !isFinite(v) || d <= c12) continue;
    const key = r.areaName + d + "-" + h; if (seen.has(key)) continue; seen.add(key);
    if (!d0 || d < d0) d0 = d; if (!d1 || d > d1) d1 = d;
    for (const b of d > c30 ? [a.y, a.m] : [a.y]) { b.s += v; b.n++; if (h >= 10 && h <= 17) { b.ds += v; b.dn++; } }
  }
  const f = (b: any) => ({ avg: b.n ? Math.round(b.s / b.n * 100) / 100 : null, day: b.dn ? Math.round(b.ds / b.dn * 100) / 100 : null, n: b.n });
  const res = { from: d0, to: d1, land: { y: f(A.육지.y), m: f(A.육지.m) }, jeju: { y: f(A.제주.y), m: f(A.제주.m) }, src: "한국전력거래소 계통한계가격 및 수요예측(하루전 발전계획용)" };
  const out = new Response(JSON.stringify(res), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=43200" } });
  if (A.육지.y.n) await cache.put(ck, out.clone()).catch(() => {});
  return out;
}

async function kmaAsos(url: URL, env: Env): Promise<Response> {
  const stn = (url.searchParams.get("stn") || "").replace(/\D/g, ""), y = +(url.searchParams.get("y") || 0);
  const nowY = new Date(Date.now() + 9 * 3600e3).getUTCFullYear();
  if (!stn || !(y >= 1990 && y < nowY)) return json({ error: "stn·y 확인 (y는 작년까지)" }, 400);
  if (!env.KMA_KEY) return json({ error: "no-key", msg: "서버에 KMA_KEY 가 설정되지 않음" }, 503);
  const cache = (caches as any).default as Cache, ck = new Request("https://kma.cache/asos/" + stn + "/" + y);
  const hit = await cache.match(ck).catch(() => null);
  if (hit) return hit;
  const q = new URLSearchParams({ pageNo: "1", numOfRows: "999", dataType: "JSON", dataCd: "ASOS", dateCd: "DAY", startDt: y + "0101", endDt: y + "1231", stnIds: stn });
  let j: any;
  try {
    const r = await fetch("https://apis.data.go.kr/1360000/AsosDalyInfoService/getWthrDataList?serviceKey=" + encodeURIComponent(env.KMA_KEY) + "&" + q.toString());
    const t = await r.text();
    try { j = JSON.parse(t); } catch { return json({ error: "kma", msg: t.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200) }, 502); }
  } catch (e: any) { return json({ error: "kma", msg: String(e?.message || e) }, 502); }
  // 인증 오류는 다른 모양으로 옴: {OpenAPI_ServiceResponse:{cmmMsgHeader:{errMsg, returnAuthMsg, returnReasonCode}}}
  const ce = j?.OpenAPI_ServiceResponse?.cmmMsgHeader;
  if (ce) return json({ error: "kma-auth", code: ce.returnReasonCode, msg: (ce.returnAuthMsg || ce.errMsg || "인증 오류") + (String(ce.returnReasonCode) === "30" ? " — 활용신청 직후면 1~2시간 뒤 다시 시도, 아니면 ASOS 일자료 서비스 활용신청 여부 확인" : "") }, 502);
  const hd = j?.response?.header;
  if (!hd) return json({ error: "kma", msg: "응답 형식이 예상과 다름" }, 502);
  if (hd && hd.resultCode !== "00") return json({ error: "kma", code: hd.resultCode, msg: hd.resultMsg }, 502);
  const items: any[] = j?.response?.body?.items?.item || [];
  const m = Array(12).fill(0), n = Array(12).fill(0), d: number[] = [];
  let name = "";
  for (const it of items) {
    name = name || it.stnNm || "";
    const g = it.sumGsr === "" || it.sumGsr == null ? NaN : +it.sumGsr;
    const mi = +String(it.tm).slice(5, 7) - 1;
    if (isFinite(g) && mi >= 0) { m[mi] += g; n[mi]++; }
    d.push(isFinite(g) ? g : -1);
  }
  const res = json({ stn, y, name, m: m.map((v) => Math.round(v * 100) / 100), n, days: items.length });
  const out = new Response(res.body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=2592000" } });
  if (items.length) await cache.put(ck, out.clone()).catch(() => {});
  return out;
}

// 기상청 ASOS 시간자료 한 달치 → 시각 순서 배열 (일사 0.01 MJ/m² 정수, 없으면 -1 · 기온 0.1℃ 정수, 없으면 -999)
// 발전량 시뮬레이터가 경사면 일사·온도 손실을 시간 단위로 계산할 때 씀 · 30일 캐시
async function kmaAsosH(url: URL, env: Env): Promise<Response> {
  const stn = (url.searchParams.get("stn") || "").replace(/\D/g, ""), y = +(url.searchParams.get("y") || 0), m = +(url.searchParams.get("m") || 0);
  const now = new Date(Date.now() + 9 * 3600e3);
  if (!stn || !(y >= 2000) || !(m >= 1 && m <= 12) || y * 12 + m >= now.getUTCFullYear() * 12 + now.getUTCMonth() + 1) return json({ error: "stn·y·m 확인 (지난달까지)" }, 400);
  if (!env.KMA_KEY) return json({ error: "no-key", msg: "서버에 KMA_KEY 가 설정되지 않음" }, 503);
  const cache = (caches as any).default as Cache, ck = new Request("https://kma.cache/asosh/" + stn + "/" + y + "/" + m);
  const hit = await cache.match(ck).catch(() => null);
  if (hit) return hit;
  const mm = String(m).padStart(2, "0"), nd = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const q = new URLSearchParams({ pageNo: "1", numOfRows: "999", dataType: "JSON", dataCd: "ASOS", dateCd: "HR", startDt: `${y}${mm}01`, startHh: "00", endDt: `${y}${mm}${nd}`, endHh: "23", stnIds: stn });
  let j: any;
  try {
    const r = await fetch("https://apis.data.go.kr/1360000/AsosHourlyInfoService/getWthrDataList?serviceKey=" + encodeURIComponent(env.KMA_KEY) + "&" + q.toString());
    const t = await r.text();
    try { j = JSON.parse(t); } catch { return json({ error: "kma", msg: t.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200) }, 502); }
  } catch (e: any) { return json({ error: "kma", msg: String(e?.message || e) }, 502); }
  const ce = j?.OpenAPI_ServiceResponse?.cmmMsgHeader;
  if (ce) return json({ error: "kma-auth", code: ce.returnReasonCode, msg: (ce.returnAuthMsg || ce.errMsg || "인증 오류") + (String(ce.returnReasonCode) === "30" ? " — ASOS 시간자료 서비스 활용신청 여부 확인" : "") }, 502);
  const hd = j?.response?.header;
  if (!hd) return json({ error: "kma", msg: "응답 형식이 예상과 다름" }, 502);
  if (hd.resultCode !== "00") return json({ error: "kma", code: hd.resultCode, msg: hd.resultMsg }, 502);
  const items: any[] = j?.response?.body?.items?.item || [];
  const ic = Array(nd * 24).fill(-1), ta = Array(nd * 24).fill(-999);
  for (const it of items) {
    const tm = String(it.tm || ""), d = +tm.slice(8, 10), h = +tm.slice(11, 13), i = (d - 1) * 24 + h;
    if (!(i >= 0 && i < ic.length)) continue;
    if (it.icsr !== "" && it.icsr != null && isFinite(+it.icsr)) ic[i] = Math.round(+it.icsr * 100);
    if (it.ta !== "" && it.ta != null && isFinite(+it.ta)) ta[i] = Math.round(+it.ta * 10);
  }
  const out = new Response(JSON.stringify({ stn, y, m, ic, ta }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=2592000" } });
  if (items.length) await cache.put(ck, out.clone()).catch(() => {});
  return out;
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const hub = env.HUB.get(env.HUB.idFromName("main"));
    // 서버(Hub)로 보낼 때 누구인지 헤더로 붙임 (바깥에서 보낸 같은 이름의 헤더는 버림)
    const idHeaders = (h: Headers, who?: Who) => {
      ["x-user", "x-shared", "x-admin-ok"].forEach((k) => h.delete(k));
      if (who?.kind === "user") h.set("x-user", `${who.uid}~${who.ver}`);
      else if (who?.kind === "shared") h.set("x-shared", "1");
      else if (who?.kind === "script") h.set("x-shared", "script");
    };
    const call = (path: string, init: RequestInit = {}, who?: Who) => {
      const h = new Headers(init.headers || {});
      idHeaders(h, who);
      if (init.body && !h.has("content-type")) h.set("content-type", "application/json");
      return hub.fetch(new Request(new URL(path, url).toString(), { ...init, headers: h }));
    };
    // 로그인 확인 (개인 계정 또는 공용 비밀번호 · 화면·API 전부)
    const g = await gate(req, env.SITE_PASSWORD, call);
    if (g.resp) return g.resp;
    const who = g.who;
    if (url.pathname === "/admin" || url.pathname === "/admin/") return adminPage();
    if (url.pathname === "/api/kma/asos") return kmaAsos(url, env);
    if (url.pathname === "/api/kma/asosh") return kmaAsosH(url, env);
    if (url.pathname === "/api/smp") return smpAvg(env);
    if (url.pathname === "/account") return accountPage(url.searchParams.get("first") === "1", (() => { const n = url.searchParams.get("next") || "/"; return n.startsWith("/") && !n.startsWith("//") ? n : "/"; })());
    if (url.pathname.startsWith("/api/")) {
      const h = new Headers(req.headers);
      idHeaders(h, who);
      // 관리자 기능: 관리자 권한 계정 (Hub가 확인) 또는 비상용 관리자 비밀번호
      const needAdmin = url.pathname.startsWith("/api/admin/") || (url.pathname === "/api/seed" && url.searchParams.get("force") === "1");
      if (url.pathname === "/api/admin/test-users" && String((env as any).LOCAL_DEV) !== "1") return json({ error: "로컬 개발 서버에서만 가능" }, 403);
      if (needAdmin) {
        const pwOk = !!env.ADMIN_PASSWORD && (await isAdmin(req, env.ADMIN_PASSWORD));
        if (pwOk) h.set("x-admin-ok", "1");
        else if (who?.kind !== "user") return json({ error: req.headers.get("x-admin-password") ? "관리자 비밀번호가 맞지 않음" : "관리자 계정으로 로그인하거나 관리자 비밀번호를 입력하십시오." }, 403);
      }
      const r = await hub.fetch(new Request(req, { headers: h }));
      // 비밀번호를 바꾸면 새 쿠키 (이전 쿠키는 ver 가 달라 무효)
      if (url.pathname === "/api/account" && r.ok && env.SITE_PASSWORD) {
        const j = await r.json<any>();
        const out = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
        if (j.uid) out.append("set-cookie", setCookie(req, USER_COOKIE, await userCookieValue(env.SITE_PASSWORD, j.uid, j.ver, j.m), COOKIE_AGE));
        return new Response(JSON.stringify({ ok: true }), { headers: out });
      }
      return r;
    }
    return env.ASSETS.fetch(req);
  },
  // 매일 03:00 KST (wrangler.jsonc triggers) 자동 백업
  async scheduled(_ev: ScheduledController, env: Env, ctx: ExecutionContext) {
    const hub = env.HUB.get(env.HUB.idFromName("main"));
    ctx.waitUntil(hub.snapshot("daily"));
  },
} satisfies ExportedHandler<Env>;

export class Hub extends DurableObject<Env> {
  sql: SqlStorage;
  wins = new Map<string, Win>();
  // 전체 복원(통합 엑셀·백업 파일) 묶음: 접속자별 마지막 '복원 직전' 백업 시각 (2분 안 연속 묶음은 백업 1번)
  restoreSnapAt = new Map<string, number>();

  tempPass(): string { const t = String(this.env.TEMP_PASSWORD || "").trim(); return t || tempPw(); }
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS rec(
      c TEXT NOT NULL, id TEXT NOT NULL, d TEXT NOT NULL, by TEXT, at TEXT,
      seq INTEGER NOT NULL, ord INTEGER NOT NULL, PRIMARY KEY(c, id))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)`);
    // 휴지통: 지운 레코드 원본 + 누가·언제
    this.sql.exec(`CREATE TABLE IF NOT EXISTS trash(
      tid INTEGER PRIMARY KEY AUTOINCREMENT, c TEXT NOT NULL, id TEXT NOT NULL, d TEXT NOT NULL,
      delAt TEXT NOT NULL, delBy TEXT, seq INTEGER)`);
    // 백업 (gzip JSON) · 종류: daily(매일 자동) / manual(관리자) / pre-restore(복원 직전 자동)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS snaps(sid TEXT PRIMARY KEY, kind TEXT, day TEXT, at TEXT, n INTEGER, z BLOB)`);
    // 관리 기록: 차단된 대량 삭제 · 복원 등
    this.sql.exec(`CREATE TABLE IF NOT EXISTS audit(aid INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT, who TEXT, kind TEXT, detail TEXT)`);
    // 개인 계정 (2026-11-18): 관리자가 발급 · 비밀번호는 해시만 저장
    this.sql.exec(`CREATE TABLE IF NOT EXISTS users(uid TEXT PRIMARY KEY, name TEXT, pos TEXT, salt TEXT, hash TEXT, admin INTEGER DEFAULT 0, active INTEGER DEFAULT 1, m INTEGER DEFAULT 1, ver INTEGER DEFAULT 1, created TEXT, last TEXT, fails INTEGER DEFAULT 0, lockUntil TEXT)`);
    // 변경 이력 (2026-11-18): 누가·언제·무엇을 추가/수정/삭제 — 직원 누구나 '변경 이력' 탭에서 열람 (1년 보관)
    for (const col of ["team TEXT DEFAULT ''", "ap INTEGER DEFAULT 0", "perm TEXT DEFAULT ''", "tempAt TEXT", "ro INTEGER DEFAULT 0"]) { try { this.sql.exec(`ALTER TABLE users ADD COLUMN ${col}`); } catch {} }
    this.sql.exec("UPDATE users SET perm = team || ',guide' WHERE (perm IS NULL OR perm = '') AND team IN ('exec','sales','support','pm')");
    this.sql.exec(`CREATE TABLE IF NOT EXISTS hist(hid INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT, who TEXT, c TEXT, id TEXT, op TEXT, pid TEXT, label TEXT, ch TEXT)`);
    this.sql.exec("CREATE INDEX IF NOT EXISTS hist_pid ON hist(pid, hid)");
    // 업로드한 엑셀 원본 (2026-11-25): 표준 양식 업로드 기록에서 그 시점 파일을 그대로 다시 받기 · 값 1개 2MB 제한 → 1.5MB 조각
    this.sql.exec(`CREATE TABLE IF NOT EXISTS xfile(fid TEXT PRIMARY KEY, at TEXT, who TEXT, name TEXT, size INTEGER, n INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS xchunk(fid TEXT NOT NULL, i INTEGER NOT NULL, b BLOB, PRIMARY KEY(fid, i))`);
    // 처음 만들 때 휴지통(11/17~)의 삭제 기록을 이력으로 옮겨 둠
    if (!this.kvGet("histInit")) {
      for (const t of this.sql.exec<{ c: string; id: string; d: string; delAt: string; delBy: string }>("SELECT c,id,d,delAt,delBy FROM trash ORDER BY tid").toArray()) {
        let d: any = {};
        try { d = JSON.parse(t.d); } catch {}
        this.sql.exec("INSERT INTO hist(at,who,c,id,op,pid,label,ch) VALUES(?,?,?,?,?,?,?,?)", t.delAt, t.delBy || "", t.c, t.id, "del", histPid(t.c, t.id, d), histLabel(d, t.id), "");
      }
      this.kvSet("histInit", new Date().toISOString());
    }
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  // ---------- 저장소 ----------
  kvGet(k: string): string | null {
    const r = this.sql.exec<{ v: string }>("SELECT v FROM kv WHERE k=?", k).toArray()[0];
    return r ? r.v : null;
  }
  kvSet(k: string, v: string) {
    this.sql.exec("INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", k, v);
  }
  seq(): number {
    return Number(this.kvGet("seq") || 0);
  }
  count(c?: string): number {
    return c
      ? this.sql.exec<{ n: number }>("SELECT COUNT(*) AS n FROM rec WHERE c=?", c).one().n
      : this.sql.exec<{ n: number }>("SELECT COUNT(*) AS n FROM rec").one().n;
  }
  all(): Rec[] {
    return this.sql
      .exec<{ c: string; id: string; d: string; by: string; at: string }>("SELECT c,id,d,by,at FROM rec ORDER BY ord")
      .toArray()
      .map((r) => ({ c: r.c, id: r.id, d: JSON.parse(r.d), by: r.by, at: r.at }));
  }
  // ---------- 개인 계정 ----------
  adm = "관리자";
  user(uid: string): User | null {
    return (this.sql.exec<User>("SELECT * FROM users WHERE uid=?", uid).toArray()[0] as User) || null;
  }
  // 요청 헤더(x-user: uid~ver)의 계정 — 켜져 있고 ver 가 맞을 때만
  reqUser(req: Request): User | null {
    const v = req.headers.get("x-user");
    if (!v) return null;
    const [uid, ver] = v.split("~");
    const u = this.user(uid);
    return u && u.active && u.ver === Number(ver) ? u : null;
  }
  // 보기 전용 계정 (2026-12-28): 화면은 열람 · 저장·삭제·업로드·결재는 서버가 거절 (관리자에게는 걸리지 않음)
  isRo(u: User | null | undefined): boolean {
    return !!(u && u.ro && !u.admin);
  }
  roDeny(req: Request): Response | null {
    return this.isRo(this.reqUser(req)) ? json({ error: "보기 전용 계정입니다. 내용은 볼 수 있고 수정은 할 수 없습니다.", ro: 1 }, 403) : null;
  }
  sharedOn(): boolean {
    return this.kvGet("sharedOff") !== "1";
  }
  label(u: User): string {
    return [u.name, u.pos].filter(Boolean).join(" ");
  }
  hist(at: string, who: string, c: string, id: string, op: string, d: any, ch: string) {
    this.sql.exec("INSERT INTO hist(at,who,c,id,op,pid,label,ch) VALUES(?,?,?,?,?,?,?,?)", at, String(who || "").slice(0, 40), c, id, op, histPid(c, id, d), histLabel(d, id), ch);
  }
  audit(who: string, kind: string, detail: string) {
    this.sql.exec("INSERT INTO audit(at,who,kind,detail) VALUES(?,?,?,?)", new Date().toISOString(), who, kind, detail.slice(0, 2000));
    this.sql.exec("DELETE FROM audit WHERE aid NOT IN (SELECT aid FROM audit ORDER BY aid DESC LIMIT 2000)");
  }

  // 수정 묶음 저장 → 새 seq 반환. 삭제는 휴지통에 원본을 남기고 지움
  applyOps(ops: Op[], who = "", log = true): number {
    let seq = this.seq();
    const now = new Date().toISOString();
    this.ctx.storage.transactionSync(() => {
      let ord = this.sql.exec<{ m: number | null }>("SELECT MAX(ord) AS m FROM rec").one().m ?? 0;
      for (const o of ops) {
        if (!o || !o.c || o.id == null) continue;
        const id = String(o.id);
        seq++;
        if (o.op === "del") {
          const old = this.sql.exec<{ d: string }>("SELECT d FROM rec WHERE c=? AND id=?", o.c, id).toArray()[0];
          if (old) this.sql.exec("INSERT INTO trash(c,id,d,delAt,delBy,seq) VALUES(?,?,?,?,?,?)", o.c, id, old.d, now, o.by || who || null, seq);
          if (old && log) {
            let od: any = {};
            try { od = JSON.parse(old.d); } catch {}
            this.hist(now, o.by || who, o.c, id, "del", od, "");
          }
          this.sql.exec("DELETE FROM rec WHERE c=? AND id=?", o.c, id);
        } else if (o.op === "put" && o.d != null) {
          const d = JSON.stringify(o.d);
          const prev = this.sql.exec<{ d: string }>("SELECT d FROM rec WHERE c=? AND id=?", o.c, id).toArray()[0];
          const cur = prev ? 1 : 0;
          if (log) {
            if (!prev) this.hist(now, o.by || who, o.c, id, "add", o.d, "");
            else if (prev.d !== d) {
              let pd: any = {};
              try { pd = JSON.parse(prev.d); } catch {}
              const ch = histDiff(pd, o.d);
              if (ch.length) this.hist(now, o.by || who, o.c, id, "put", o.d, JSON.stringify(ch).slice(0, 6000));
            }
          }
          if (cur) {
            this.sql.exec("UPDATE rec SET d=?, by=?, at=?, seq=? WHERE c=? AND id=?", d, o.by ?? null, o.at ?? null, seq, o.c, id);
          } else {
            ord++;
            this.sql.exec("INSERT INTO rec(c,id,d,by,at,seq,ord) VALUES(?,?,?,?,?,?,?)", o.c, id, d, o.by ?? null, o.at ?? null, seq, ord);
          }
        }
      }
      this.kvSet("seq", String(seq));
    });
    return seq;
  }

  replaceAll(recs: Rec[], by = "초기 데이터"): number {
    this.ctx.storage.transactionSync(() => {
      this.sql.exec("DELETE FROM rec");
    });
    const seq = this.applyOps(recs.map((r) => ({ c: r.c, op: "put", id: r.id, d: r.d, at: new Date().toISOString(), by })), by, false);
    this.sql.exec("INSERT INTO hist(at,who,c,id,op,pid,label,ch) VALUES(?,?,?,?,?,?,?,?)", new Date().toISOString(), by, "meta", "all", "load", "", `전체 데이터 ${recs.length}건`, "");
    return seq;
  }

  // ---------- 백업 ----------
  // RPC (매일 자동) + 관리자 '지금 백업'·복원 직전 자동
  async snapshot(kind: "daily" | "manual" | "pre-restore" = "manual"): Promise<{ sid: string; n: number }> {
    const day = kstDay();
    if (kind === "daily") {
      const has = this.sql.exec("SELECT 1 FROM snaps WHERE kind='daily' AND day=?", day).toArray().length;
      if (has) return { sid: "", n: 0 };
    }
    const recs = this.all();
    const z = await gzip(JSON.stringify(recsToBackup(recs)));
    const at = new Date().toISOString();
    const sid = `${at}-${kind}`;
    this.sql.exec("INSERT INTO snaps(sid,kind,day,at,n,z) VALUES(?,?,?,?,?,?)", sid, kind, day, at, recs.length, z);
    // 보관 기간 정리
    const cut = kstDay(new Date(Date.now() - SNAP_KEEP_DAYS * 864e5));
    this.sql.exec("DELETE FROM snaps WHERE day < ?", cut);
    const tcut = new Date(Date.now() - TRASH_KEEP_DAYS * 864e5).toISOString();
    this.sql.exec("DELETE FROM trash WHERE delAt < ?", tcut);
    this.sql.exec("DELETE FROM hist WHERE at < ?", new Date(Date.now() - HIST_KEEP_DAYS * 864e5).toISOString());
    return { sid, n: recs.length };
  }
  async snapJson(sid: string): Promise<any | null> {
    const r = this.sql.exec<{ z: ArrayBuffer }>("SELECT z FROM snaps WHERE sid=?", sid).toArray()[0];
    return r ? JSON.parse(await gunzip(r.z)) : null;
  }

  // ---------- 접속자 ----------
  sockets(): WebSocket[] {
    return this.ctx.getWebSockets().filter((ws) => ws.readyState === WebSocket.OPEN);
  }
  att(ws: WebSocket): Att {
    return (ws.deserializeAttachment() as Att) || { cid: "?", name: "", color: "", page: "" };
  }
  send(ws: WebSocket, o: unknown) {
    try {
      ws.send(typeof o === "string" ? o : JSON.stringify(o));
    } catch {}
  }
  broadcast(o: unknown, except?: WebSocket) {
    const s = JSON.stringify(o);
    for (const ws of this.sockets()) if (ws !== except) this.send(ws, s);
  }
  presence() {
    const users = this.sockets().map((ws) => {
      const a = this.att(ws);
      return { cid: a.cid, name: a.name, color: a.color, page: a.page };
    });
    this.broadcast({ t: "presence", users });
  }

  // ---------- HTTP ----------
  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const p = url.pathname;

    if (p === "/api/ws") {
      if (req.headers.get("Upgrade") !== "websocket") return json({ error: "websocket only" }, 426);
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      const wu = this.reqUser(req);
      if (!wu && req.headers.get("x-shared") !== "1") return json({ error: "unauthorized" }, 401);
      const att: Att = {
        uid: wu ? wu.uid : undefined,
        sh: wu ? 0 : 1,
        cid: crypto.randomUUID().slice(0, 8),
        name: wu ? this.label(wu) : (url.searchParams.get("name") || "").slice(0, 40),
        color: (url.searchParams.get("color") || "").slice(0, 20),
        page: (url.searchParams.get("page") || "").slice(0, 20),
      };
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment(att);
      return new Response(null, { status: 101, webSocket: client });
    }

    if (p === "/api/health") return json({ ok: true, records: this.count(), seq: this.seq(), online: this.sockets().length });

    // 전체 백업 (기존 대시보드 백업 JSON과 같은 모양 → 기존 '백업 불러오기'로 복원 가능)
    if (p === "/api/export") {
      const b = recsToBackup(this.all());
      const name = `epc-backup-${b.exportedAt.slice(0, 10)}.json`;
      return new Response(JSON.stringify(b), {
        headers: {
          "content-type": "application/json; charset=utf-8",
          "content-disposition": `attachment; filename="${name}"`,
          "cache-control": "no-store",
        },
      });
    }

    // 초기 데이터 넣기: 서버가 비어 있을 때만. 덮어쓰기(?force=1)는 관리자 비밀번호 필요 (바깥 fetch에서 확인)
    if (p === "/api/seed" && req.method === "POST") {
      { const d = this.roDeny(req); if (d) return d; }
      if (url.searchParams.get("force") === "1") {
        const au = this.reqUser(req);
        if (req.headers.get("x-admin-ok") !== "1" && !(au && au.admin)) return json({ error: "관리자 권한 필요" }, 403);
        this.adm = au && au.admin ? this.label(au) : "관리자(비상 비밀번호)";
      }
      const force = url.searchParams.get("force") === "1";
      if (this.count() > 0 && !force) return json({ error: "이미 데이터가 있음. 덮어쓰려면 ?force=1 (관리자)" }, 409);
      let body: any;
      try {
        body = await req.json();
      } catch {
        return json({ error: "JSON 아님" }, 400);
      }
      const recs = backupToRecs(body);
      if (force && this.count() > 0) await this.snapshot("pre-restore");
      const seq = this.replaceAll(recs, force ? "관리자 복원" : "초기 데이터");
      if (force) this.audit(this.adm, "전체 덮어쓰기", `백업 파일 ${recs.length}건 (${body?.exportedAt || "날짜 없음"})`);
      this.broadcast({ t: "reload" });
      return json({ ok: true, records: recs.length, seq });
    }

    // ---------- 로그인 (바깥 worker 만 호출: /api/auth/* 는 외부 차단) ----------
    if (p === "/api/auth/shared") return json({ on: this.sharedOn() });
    if (p === "/api/auth/login" && req.method === "POST") {
      const b = await req.json<any>().catch(() => ({}));
      const u = this.user(String(b.id || "").toLowerCase());
      const now = new Date().toISOString();
      if (!u || !u.active) return json({ error: "ID 또는 비밀번호가 틀렸습니다." }, 401);
      if (u.lockUntil && u.lockUntil > now) return json({ error: "비밀번호를 여러 번 틀려 15분간 잠겼습니다. 잠시 후 다시 시도하거나 관리자에게 초기화를 요청하십시오." }, 401);
      if ((await pwHash(String(b.pw || ""), u.salt)) !== u.hash) {
        const f = (u.fails || 0) + 1;
        this.sql.exec("UPDATE users SET fails=?, lockUntil=? WHERE uid=?", f >= 10 ? 0 : f, f >= 10 ? new Date(Date.now() + 15 * 60e3).toISOString() : null, u.uid);
        if (f >= 10) this.audit(u.uid, "로그인 잠금", "비밀번호 10회 틀림 · 15분");
        return json({ error: "ID 또는 비밀번호가 틀렸습니다." }, 401);
      }
      // 임시 비밀번호는 발급 후 7일까지만 (모두 같은 임시 비밀번호를 쓰므로 — 지나면 관리자가 초기화)
      if (u.m && u.tempAt && Date.now() - Date.parse(u.tempAt) > 7 * 864e5) return json({ error: "임시 비밀번호 사용 기간(7일)이 지났습니다. 관리자(정건호 대리)에게 비밀번호 초기화를 요청하십시오." }, 401);
      this.sql.exec("UPDATE users SET fails=0, lockUntil=NULL, last=? WHERE uid=?", now, u.uid);
      return json({ uid: u.uid, ver: u.ver, m: u.m, perm: u.perm || "", admin: !!u.admin, name: u.name });
    }
    if (p === "/api/auth/check") {
      if (req.headers.get("x-shared")) return json({ ok: req.headers.get("x-shared") === "script" || this.sharedOn() });
      const u = this.reqUser(req);
      return json({ ok: !!u, m: u ? u.m : 0 });
    }
    // 내 정보 (화면에서 작성자 이름·관리자 여부 표시)
    if (p === "/api/me") {
      const u = this.reqUser(req);
      if (!u) return json({ shared: !!req.headers.get("x-shared") });
      return json({ uid: u.uid, name: u.name, pos: u.pos, admin: !!u.admin, m: u.m, team: u.team || "", perm: (u.perm || "").split(",").filter(Boolean), ap: !!u.ap, ro: this.isRo(u) });
    }
    // 직원 목록 (이름·직급·소속·승인 권한만 · 로그인한 사람 누구나) — 승인 권한자 표시·결재 라인
    if (p === "/api/people") {
      if (!this.reqUser(req) && !req.headers.get("x-shared")) return json({ error: "로그인이 필요합니다." }, 401);
      return json({ rows: this.sql.exec("SELECT uid,name,pos,perm,ap,admin,ro FROM users WHERE active=1 ORDER BY created").toArray() });
    }
    // 비밀번호 변경·직급 수정 (본인) — 현재 비밀번호 확인 필수
    if (p === "/api/account" && req.method === "POST") {
      const u = this.reqUser(req);
      if (!u) return json({ error: "로그인이 필요합니다." }, 401);
      const b = await req.json<any>().catch(() => ({}));
      // 보기 전용 계정: 첫 로그인 때의 비밀번호 변경만 허용 (여럿이 같이 쓰는 계정 — 그 뒤 변경은 관리자 초기화)
      if (this.isRo(u) && !u.m) return json({ error: "보기 전용 계정은 비밀번호·직급을 바꿀 수 없습니다. 관리자에게 요청하십시오." }, 403);
      if ((await pwHash(String(b.cur || ""), u.salt)) !== u.hash) return json({ error: "현재 비밀번호가 틀렸습니다." }, 400);
      const pw = String(b.pw || "");
      if (u.m && !pw) return json({ error: "새 비밀번호를 입력해 주십시오." }, 400);
      const pos = String(b.pos ?? u.pos).trim().slice(0, 20);
      let ver = u.ver, m = u.m;
      if (pw) {
        const bad = pwRule(pw);
        if (bad) return json({ error: bad }, 400);
        if ((await pwHash(pw, u.salt)) === u.hash) return json({ error: "지금 비밀번호와 다른 비밀번호를 입력해 주십시오." }, 400);
        const salt = crypto.randomUUID();
        ver = u.ver + 1;
        m = 0;
        this.sql.exec("UPDATE users SET salt=?, hash=?, m=0, ver=? WHERE uid=?", salt, await pwHash(pw, salt), ver, u.uid);
      }
      if (pos !== u.pos) {
        this.sql.exec("UPDATE users SET pos=? WHERE uid=?", pos, u.uid);
        this.audit(this.label({ ...u, pos }), "직급 수정", `${u.pos || "-"} → ${pos || "-"}`);
      }
      return json({ ok: true, uid: u.uid, ver, m });
    }

    // 변경 이력 열람 (직원 누구나) — ?before=hid&limit=&pid=&c=&who=&op=&q=
    if (p === "/api/hist") {
      const q = url.searchParams, W: string[] = [], A: any[] = [];
      const add = (sql: string, v: any) => { W.push(sql); A.push(v); };
      if (q.get("before")) add("hid < ?", Number(q.get("before")));
      if (q.get("pid")) add("pid = ?", q.get("pid"));
      if (q.get("c")) add("c = ?", q.get("c"));
      if (q.get("who")) add("who = ?", q.get("who"));
      if (q.get("op")) add("op = ?", q.get("op"));
      if (q.get("since")) add("at >= ?", q.get("since"));
      if (q.get("q")) { W.push("(label LIKE ? OR ch LIKE ? OR who LIKE ?)"); const s = "%" + q.get("q") + "%"; A.push(s, s, s); }
      const lim = Math.min(500, Math.max(1, Number(q.get("limit")) || 200));
      const rows = this.sql.exec(`SELECT hid,at,who,c,id,op,pid,label,ch FROM hist ${W.length ? "WHERE " + W.join(" AND ") : ""} ORDER BY hid DESC LIMIT ${lim}`, ...A).toArray();
      const names = this.sql.exec<{ who: string }>("SELECT DISTINCT who FROM hist WHERE at > ? ORDER BY who", new Date(Date.now() - 180 * 864e5).toISOString()).toArray().map((r) => r.who);
      const since = this.kvGet("histInit") || "";
      return json({ rows, names, since, more: rows.length === lim });
    }

    // 엑셀 원본 보관·내려받기 (직원 누구나) — POST 본문 = 파일 그대로, ?name=&who=
    if (p === "/api/xfile" && req.method === "POST") {
      { const d = this.roDeny(req); if (d) return d; }
      const buf = await req.arrayBuffer();
      if (!buf.byteLength) return json({ error: "빈 파일" }, 400);
      if (buf.byteLength > 20 * 1024 * 1024) return json({ error: "20MB 초과" }, 413);
      const fid = "xf" + Date.now().toString(36) + crypto.randomUUID().slice(0, 6);
      const name = (url.searchParams.get("name") || "upload.xlsx").slice(0, 200);
      const who = (url.searchParams.get("who") || "").slice(0, 60);
      const C = 1_500_000, n = Math.ceil(buf.byteLength / C);
      for (let i = 0; i < n; i++) this.sql.exec("INSERT INTO xchunk(fid,i,b) VALUES(?,?,?)", fid, i, buf.slice(i * C, (i + 1) * C));
      this.sql.exec("INSERT INTO xfile(fid,at,who,name,size,n) VALUES(?,?,?,?,?,?)", fid, new Date().toISOString(), who, name, buf.byteLength, n);
      return json({ ok: true, fid, size: buf.byteLength });
    }
    if (p === "/api/xfile" && req.method === "GET") {
      const fid = url.searchParams.get("fid") || "";
      const f = this.sql.exec<{ name: string; size: number }>("SELECT name,size FROM xfile WHERE fid=?", fid).toArray()[0];
      if (!f) return json({ error: "파일 없음" }, 404);
      const parts = this.sql.exec<{ b: ArrayBuffer }>("SELECT b FROM xchunk WHERE fid=? ORDER BY i", fid).toArray();
      const out = new Uint8Array(f.size);
      let o = 0;
      for (const r of parts) { const u = new Uint8Array(r.b); out.set(u, o); o += u.byteLength; }
      return new Response(out, {
        headers: {
          "content-type": /\.pdf$/i.test(f.name) ? "application/pdf" : /\.png$/i.test(f.name) ? "image/png" : /\.jpe?g$/i.test(f.name) ? "image/jpeg" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(f.name)}`,
          "cache-control": "no-store",
        },
      });
    }

    if (p.startsWith("/api/admin/")) {
      const au = this.reqUser(req);
      if (req.headers.get("x-admin-ok") === "1") this.adm = "관리자(비상 비밀번호)";
      else if (au && au.admin) this.adm = this.label(au);
      else return json({ error: "관리자 권한이 없는 계정입니다." }, 403);
      return this.admin(req, url, p.slice("/api/admin/".length));
    }

    return json({ error: "not found" }, 404);
  }

  // ---------- 관리자 (비밀번호는 바깥 fetch에서 확인됨) ----------
  async admin(req: Request, url: URL, a: string): Promise<Response> {
    const body = async () => {
      try {
        return await req.json<any>();
      } catch {
        return {};
      }
    };
    if (a === "status") {
      const snaps = this.sql.exec<{ sid: string; kind: string; at: string; n: number }>("SELECT sid,kind,at,n FROM snaps ORDER BY at DESC LIMIT 1").toArray();
      return json({
        records: this.count(),
        seq: this.seq(),
        online: this.sockets().length,
        trash: this.sql.exec<{ n: number }>("SELECT COUNT(*) AS n FROM trash").one().n,
        snaps: this.sql.exec<{ n: number }>("SELECT COUNT(*) AS n FROM snaps").one().n,
        lastSnap: snaps[0] || null,
        blocked7d: this.sql.exec<{ n: number }>("SELECT COUNT(*) AS n FROM audit WHERE kind='대량 삭제 차단' AND at > ?", new Date(Date.now() - 7 * 864e5).toISOString()).one().n,
      });
    }
    if (a === "trash") {
      const q = (url.searchParams.get("q") || "").trim();
      const rows = this.sql
        .exec<{ tid: number; c: string; id: string; d: string; delAt: string; delBy: string }>(
          "SELECT tid,c,id,d,delAt,delBy FROM trash ORDER BY tid DESC LIMIT 3000",
        )
        .toArray()
        .map((r) => {
          let d: any = {};
          try {
            d = JSON.parse(r.d);
          } catch {}
          const label = String(d.name || d.title || d.label || d.item || d.subject || d.issue || d.text || d.content || d.memo || d.note || d.ym || d.wk || r.id).replace(/\s+/g, " ").slice(0, 80);
          return { tid: r.tid, c: r.c, id: r.id, delAt: r.delAt, delBy: r.delBy || "", label, pid: d.projectId || "", alive: this.sql.exec("SELECT 1 FROM rec WHERE c=? AND id=?", r.c, r.id).toArray().length > 0 };
        })
        .filter((r) => !q || (r.label + " " + r.delBy + " " + r.c).includes(q));
      return json({ rows });
    }
    if (a === "undelete" && req.method === "POST") {
      const b = await body();
      const tids: number[] = (b.tids || []).map(Number).filter(Boolean).slice(0, 5000);
      const ops: Op[] = [];
      const now = new Date().toISOString();
      for (const tid of tids) {
        const r = this.sql.exec<{ c: string; id: string; d: string }>("SELECT c,id,d FROM trash WHERE tid=?", tid).toArray()[0];
        if (r) ops.push({ c: r.c, op: "put", id: r.id, d: JSON.parse(r.d), at: now, by: "관리자 복원" });
      }
      if (!ops.length) return json({ error: "복원할 항목 없음" }, 400);
      // 현장을 지우면 화면이 실적관리 현장에 '대시보드에서 제외'(dashSkip)를 같이 찍음 → 같은 삭제 묶음이면 되돌려 연결 복구
      let erp = 0;
      const batches = new Set<string>();
      for (const tid of tids) {
        const t = this.sql.exec<{ delAt: string; delBy: string }>("SELECT delAt,delBy FROM trash WHERE tid=?", tid).toArray()[0];
        if (t) batches.add(t.delAt + "|" + (t.delBy || ""));
      }
      for (const k of batches) {
        const [at, who] = [k.slice(0, k.indexOf("|")), k.slice(k.indexOf("|") + 1)];
        for (const h of this.sql.exec<{ id: string; ch: string }>("SELECT id,ch FROM hist WHERE at=? AND who=? AND c='erp' AND op='put'", at, who).toArray()) {
          let ch: any[] = [];
          try { ch = JSON.parse(h.ch || "[]"); } catch {}
          if (!ch.some((x) => x.k === "dashSkip" && x.t === "true")) continue;
          const cur = this.sql.exec<{ d: string }>("SELECT d FROM rec WHERE c='erp' AND id=?", h.id).toArray()[0];
          if (!cur) continue;
          const d = JSON.parse(cur.d);
          if (d.dashSkip !== true) continue;
          d.dashSkip = false;
          ops.push({ c: "erp", op: "put", id: h.id, d, at: now, by: "관리자 복원" });
          erp++;
        }
      }
      const seq = this.applyOps(ops, "관리자");
      this.sql.exec(`DELETE FROM trash WHERE tid IN (${tids.map(() => "?").join(",")})`, ...tids);
      this.audit(this.adm, "휴지통 복원", `${ops.length - erp}건${erp ? ` · 실적관리 연결 ${erp}곳 되돌림` : ""}`);
      this.broadcast({ t: "ops", seq, from: "admin", ops });
      return json({ ok: true, restored: ops.length - erp, erp, seq });
    }
    if (a === "snaps") {
      return json({ rows: this.sql.exec("SELECT sid,kind,day,at,n,length(z) AS size FROM snaps ORDER BY at DESC").toArray() });
    }
    if (a === "snap-now" && req.method === "POST") {
      const r = await this.snapshot("manual");
      this.audit(this.adm, "수동 백업", `${r.n}건`);
      return json({ ok: true, ...r });
    }
    if (a === "snap") {
      const sid = url.searchParams.get("sid") || "";
      const j = await this.snapJson(sid);
      if (!j) return json({ error: "백업 없음" }, 404);
      return new Response(JSON.stringify(j), {
        headers: {
          "content-type": "application/json; charset=utf-8",
          "content-disposition": `attachment; filename="epc-backup-${sid.slice(0, 16).replace(/[:T]/g, "")}.json"`,
          "cache-control": "no-store",
        },
      });
    }
    if (a === "restore-snap" && req.method === "POST") {
      const b = await body();
      const j = await this.snapJson(String(b.sid || ""));
      if (!j) return json({ error: "백업 없음" }, 404);
      await this.snapshot("pre-restore");
      const recs = backupToRecs(j);
      const seq = this.replaceAll(recs, "관리자 복원");
      this.audit(this.adm, "백업으로 복원", `${b.sid} · ${recs.length}건 (복원 직전 상태는 'pre-restore' 백업으로 보관)`);
      this.broadcast({ t: "reload" });
      return json({ ok: true, records: recs.length, seq });
    }
    // 시점 복구: 최근 30일 안의 시각으로 저장소 전체(휴지통·백업 포함)를 되돌림. 되돌리기용 현재 북마크를 응답으로 돌려줌
    if (a === "pitr" && req.method === "POST") {
      const b = await body();
      const st: any = this.ctx.storage;
      if (typeof st.getBookmarkForTime !== "function") return json({ error: "이 환경에서는 시점 복구를 지원하지 않음 (로컬 개발 환경 등)" }, 501);
      let target: string;
      if (b.bookmark) target = String(b.bookmark);
      else {
        const t = new Date(String(b.time || ""));
        if (isNaN(t.getTime())) return json({ error: "시각 형식 오류" }, 400);
        if (Date.now() - t.getTime() > 30 * 864e5) return json({ error: "30일 이전 시각은 복구 불가" }, 400);
        if (t.getTime() > Date.now()) return json({ error: "미래 시각" }, 400);
        try {
          target = await st.getBookmarkForTime(t);
        } catch (e: any) {
          return json({ error: "시점 복구를 쓸 수 없음 (로컬 개발 환경은 미지원): " + String(e?.message || e).slice(0, 200) }, 501);
        }
      }
      let undo = "";
      try {
        undo = await st.getCurrentBookmark();
      } catch (e: any) {
        return json({ error: "시점 복구를 쓸 수 없음 (로컬 개발 환경은 미지원): " + String(e?.message || e).slice(0, 200) }, 501);
      }
      this.audit(this.adm, "시점 복구", `${b.bookmark ? "북마크 " + target : b.time} · 되돌리기 북마크 ${undo}`);
      await st.onNextSessionRestoreBookmark(target);
      this.broadcast({ t: "reload" });
      // 응답을 보낸 뒤 객체를 다시 시작 → 재시작 시 저장소가 그 시점으로 바뀜. 접속자는 자동 재연결
      setTimeout(() => this.ctx.abort("시점 복구"), 300);
      return json({ ok: true, undo, target });
    }
    // ---------- 계정 관리 ----------
    if (a === "users") {
      const rows = this.sql.exec("SELECT uid,name,pos,perm,ap,admin,ro,active,m,created,last,lockUntil FROM users ORDER BY created").toArray();
      return json({ rows, sharedOn: this.sharedOn() });
    }
    if (a === "user-add" && req.method === "POST") {
      const b = await body();
      const uid = String(b.uid || "").trim().toLowerCase(), name = String(b.name || "").trim().slice(0, 20), pos = String(b.pos || "").trim().slice(0, 20);
      if (!ID_RE.test(uid)) return json({ error: "ID는 영문 소문자·숫자로 시작하는 3~30자 (영문·숫자·. _ - 만)" }, 400);
      if (!name) return json({ error: "이름을 입력해 주십시오." }, 400);
      if (this.user(uid)) return json({ error: "이미 있는 ID입니다." }, 409);
      const pw = this.tempPass(), salt = crypto.randomUUID();
      this.sql.exec("INSERT INTO users(uid,name,pos,perm,ap,salt,hash,admin,active,m,ver,created,fails,tempAt) VALUES(?,?,?,?,?,?,?,?,1,1,1,?,0,?)", uid, name, pos, permOf(b.perm), b.ap ? 1 : 0, salt, await pwHash(pw, salt), b.admin ? 1 : 0, new Date().toISOString(), new Date().toISOString());
      this.audit(this.adm, "계정 발급", `${uid} · ${name} ${pos}${b.perm ? " · " + permOf(b.perm) : ""}${b.ap ? " · 승인 권한" : ""}${b.admin ? " · 관리자" : ""}`);
      return json({ ok: true, uid, temp: pw });
    }
    if (a === "user-reset" && req.method === "POST") {
      const b = await body();
      const u = this.user(String(b.uid || ""));
      if (!u) return json({ error: "없는 계정" }, 404);
      const pw = this.tempPass(), salt = crypto.randomUUID();
      this.sql.exec("UPDATE users SET salt=?, hash=?, m=1, ver=ver+1, fails=0, lockUntil=NULL, tempAt=? WHERE uid=?", salt, await pwHash(pw, salt), new Date().toISOString(), u.uid);
      this.audit(this.adm, "비밀번호 초기화", `${u.uid} · ${this.label(u)}`);
      return json({ ok: true, uid: u.uid, temp: pw });
    }
    if (a === "user-set" && req.method === "POST") {
      const b = await body();
      const u = this.user(String(b.uid || ""));
      if (!u) return json({ error: "없는 계정" }, 404);
      const me = this.reqUser(req);
      const ch: string[] = [];
      if (b.name != null && String(b.name).trim() && String(b.name).trim() !== u.name) { this.sql.exec("UPDATE users SET name=? WHERE uid=?", String(b.name).trim().slice(0, 20), u.uid); ch.push(`이름 ${u.name} → ${String(b.name).trim()}`); }
      if (b.pos != null && String(b.pos).trim() !== u.pos) { this.sql.exec("UPDATE users SET pos=? WHERE uid=?", String(b.pos).trim().slice(0, 20), u.uid); ch.push(`직급 ${u.pos || "-"} → ${String(b.pos).trim() || "-"}`); }
      if (b.perm != null && permOf(b.perm) !== (u.perm || "")) { this.sql.exec("UPDATE users SET perm=? WHERE uid=?", permOf(b.perm), u.uid); ch.push(`화면 권한 ${u.perm || "-"} → ${permOf(b.perm) || "-"}`); }
      if (b.ap != null && !!b.ap !== !!u.ap) { this.sql.exec("UPDATE users SET ap=? WHERE uid=?", b.ap ? 1 : 0, u.uid); ch.push(b.ap ? "승인 권한 부여" : "승인 권한 해제"); }
      if (b.admin != null && !!b.admin !== !!u.admin) {
        if (!b.admin && me && me.uid === u.uid) return json({ error: "본인의 관리자 권한은 직접 뺄 수 없습니다 (다른 관리자에게 요청)." }, 400);
        this.sql.exec("UPDATE users SET admin=? WHERE uid=?", b.admin ? 1 : 0, u.uid); ch.push(b.admin ? "관리자 권한 부여" : "관리자 권한 해제");
        if (b.admin && u.ro) { this.sql.exec("UPDATE users SET ro=0 WHERE uid=?", u.uid); u.ro = 0; ch.push("보기 전용 해제 (관리자)"); }
        u.admin = b.admin ? 1 : 0;
      }
      // 보기 전용: 관리자 계정에는 걸 수 없음 · 바꾸면 그 계정의 열린 화면도 바로 따라감
      if (b.ro != null && !!b.ro !== !!u.ro) {
        if (b.ro && u.admin) return json({ error: "관리자 계정에는 보기 전용을 걸 수 없습니다." }, 400);
        this.sql.exec("UPDATE users SET ro=? WHERE uid=?", b.ro ? 1 : 0, u.uid); ch.push(b.ro ? "보기 전용 켜기" : "보기 전용 끄기");
        for (const ws of this.sockets()) if (this.att(ws).uid === u.uid) this.send(ws, { t: "acct" });
      }
      if (b.active != null && !!b.active !== !!u.active) {
        if (!b.active && me && me.uid === u.uid) return json({ error: "본인 계정은 끌 수 없습니다." }, 400);
        this.sql.exec("UPDATE users SET active=?, ver=ver+1 WHERE uid=?", b.active ? 1 : 0, u.uid); ch.push(b.active ? "계정 켜기" : "계정 끄기 (즉시 로그아웃)");
      }
      if (ch.length) this.audit(this.adm, "계정 수정", `${u.uid} · ${ch.join(" · ")}`);
      return json({ ok: true });
    }
    // 로컬 시험 계정 (npm run dev 의 LOCAL_DEV=1 일 때만 바깥 worker 가 통과시킴 · 운영에서는 거절) — 비밀번호 규칙·첫 로그인 변경 생략
    if (a === "test-users" && req.method === "POST") {
      const b = await body();
      const out: string[] = [];
      for (const t of Array.isArray(b.users) ? b.users : []) {
        const uid = String(t.uid || "").toLowerCase();
        if (!ID_RE.test(uid) || !t.pw) continue;
        const salt = crypto.randomUUID(), h = await pwHash(String(t.pw), salt), ex = this.user(uid);
        if (ex) this.sql.exec("UPDATE users SET name=?, pos=?, perm=?, ap=?, admin=?, salt=?, hash=?, m=0, active=1, ver=ver+1, fails=0, lockUntil=NULL WHERE uid=?", String(t.name || uid), String(t.pos || ""), permOf(t.perm), t.ap ? 1 : 0, t.admin ? 1 : 0, salt, h, uid);
        else this.sql.exec("INSERT INTO users(uid,name,pos,perm,ap,salt,hash,admin,active,m,ver,created,fails) VALUES(?,?,?,?,?,?,?,?,1,0,1,?,0)", uid, String(t.name || uid), String(t.pos || ""), permOf(t.perm), t.ap ? 1 : 0, salt, h, t.admin ? 1 : 0, new Date().toISOString());
        out.push(uid);
      }
      this.audit(this.adm, "시험 계정 (로컬)", out.join(", "));
      return json({ ok: true, users: out });
    }
    if (a === "shared-set" && req.method === "POST") {
      const b = await body();
      this.kvSet("sharedOff", b.on ? "0" : "1");
      this.audit(this.adm, b.on ? "공용 로그인 다시 허용" : "공용 로그인 종료", b.on ? "" : "기존 공용 접속도 즉시 무효");
      if (!b.on) for (const ws of this.sockets()) if (this.att(ws).sh) { this.send(ws, { t: "reload" }); try { ws.close(4001, "shared off"); } catch {} }
      return json({ ok: true, on: !!b.on });
    }
    if (a === "audit") {
      return json({ rows: this.sql.exec("SELECT at,who,kind,detail FROM audit ORDER BY aid DESC LIMIT 300").toArray() });
    }
    return json({ error: "not found" }, 404);
  }

  // ---------- 웹소켓 ----------
  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    if (typeof raw !== "string") return;
    let m: any;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    const a = this.att(ws);

    if (m.t === "hello") {
      if (typeof m.name === "string" && !a.uid) a.name = m.name.slice(0, 40);
      if (typeof m.color === "string") a.color = m.color.slice(0, 20);
      if (typeof m.page === "string") a.page = m.page.slice(0, 20);
      ws.serializeAttachment(a);
      this.send(ws, { t: "snap", seq: this.seq(), me: a.cid, recs: this.all().map((r) => ({ c: r.c, id: r.id, d: r.d })) });
      this.presence();
      return;
    }

    if (m.t === "ops" && Array.isArray(m.ops)) {
      // 보기 전용 계정: 변경 묶음 전체 거절 (화면은 서버 데이터로 되돌아감)
      if (a.uid && this.isRo(this.user(a.uid))) {
        this.send(ws, { t: "reject", b: m.b, ro: 1, reason: "보기 전용 계정 — 수정할 수 없습니다" });
        return;
      }
      const ops: Op[] = m.ops.slice(0, 5000);
      // 대량 삭제 차단: 묶음 전체를 거부하고 보낸 사람에게 사유 전달 (보낸 사람 화면은 서버 데이터로 되돌아감)
      const dels = ops.filter((o) => o && o.op === "del" && this.sql.exec("SELECT 1 FROM rec WHERE c=? AND id=?", o.c, String(o.id)).toArray().length);
      const win = this.wins.get(a.cid) || { t0: Date.now(), top: 0, del: 0 };
      this.wins.set(a.cid, win);
      // 화면의 "전체 복원"(통합 엑셀·백업 파일)으로 생긴 묶음: 대량 삭제 차단 대신 복원 직전 상태를 백업(pre-restore)으로 남기고 반영
      //  · 삭제분은 평소처럼 휴지통 보관 · 잘못 복원했으면 /admin 의 '복원 직전' 백업으로 되돌림
      if (m.r === 1) {
        const now = Date.now(), last = this.restoreSnapAt.get(a.cid) || 0;
        if (now - last > 2 * 60 * 1000) {
          await this.snapshot("pre-restore");
          this.restoreSnapAt.set(a.cid, now);
        }
        this.audit(a.name || a.cid, "화면 전체 복원", `삭제 ${dels.length}건 · 묶음 ${ops.length}건 (직전 상태는 'pre-restore' 백업)`);
        const seq = this.applyOps(ops, a.name);
        this.send(ws, { t: "ack", b: m.b, seq });
        this.broadcast({ t: "ops", seq, from: a.cid, ops }, ws);
        return;
      }
      const reason = checkDeletes(dels, (c) => this.count(c), win, Date.now());
      if (reason) {
        this.audit(a.name || a.cid, "대량 삭제 차단", `${reason} · 묶음 ${ops.length}건`);
        this.send(ws, { t: "reject", b: m.b, reason });
        return;
      }
      // 작성자 = 서버가 아는 계정 이름 (화면이 보낸 이름은 무시) · 공용 접속은 '(공용)' 표시
      for (const o of ops) if (o) o.by = a.uid ? a.name : `${o.by || a.name || "이름 없음"} (공용)`;
      const seq = this.applyOps(ops, a.uid ? a.name : `${a.name || "이름 없음"} (공용)`);
      this.send(ws, { t: "ack", b: m.b, seq });
      this.broadcast({ t: "ops", seq, from: a.cid, ops }, ws);
      return;
    }

    if (m.t === "me") {
      if (typeof m.name === "string" && !a.uid) a.name = m.name.slice(0, 40);
      if (typeof m.page === "string") a.page = m.page.slice(0, 20);
      ws.serializeAttachment(a);
      this.presence();
    }
  }

  async webSocketClose(ws: WebSocket, code: number) {
    try {
      ws.close(code === 1005 || code === 1006 ? 1000 : code, "bye");
    } catch {}
    this.presence();
  }

  async webSocketError() {
    this.presence();
  }
}
