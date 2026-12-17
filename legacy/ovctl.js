// 현장 개요 = 통제 시트 배치 (2026-12-14 팀장 참고자료 'EPC Project Control Sheet' 반영)
//  · 있는 데이터만 씀 (새 입력 칸 없음) · 지연 시뮬레이션 없음 · 색·글꼴은 시스템 그대로 · 표는 shadcn 표 모양(.sc14)
//  · 01 기본정보·수익성 / 02 기자재·조달 / 03 이해관계자·계약 / 04 공정 × 월별 자금 흐름 / 05 원가 구성 / 06 인허가·계통·준공 관문 / 07 리스크·경고
//  · 겹치던 기존 블록(발주처·하도급 칸 표, 분야별 용역사, 경고 패널)은 이 안으로 흡수 — 위쪽 요약 줄·엑셀 줄·KPI·현황 한 줄·Task·파트너·특이사항은 그대로
(function () {
  "use strict";
  const css = `
.oc14{display:flex;flex-direction:column;gap:14px;margin:4px 0 14px}
.oc14-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
@media (max-width:1100px){.oc14-g3{grid-template-columns:1fr}}
.oc14-c{background:var(--bg-elev);border:1px solid var(--border);border-top:3px solid var(--c,var(--accent));border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px;min-width:0}
.oc14-h{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:1px solid var(--border)}
.oc14-h h3{margin:0;font-size:14.5px;font-weight:800;color:var(--text)}
.oc14-h h3 em{font-style:normal;color:var(--c,var(--accent));margin-right:6px;font-variant-numeric:tabular-nums}
.oc14-bd{font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:99px;color:var(--c,var(--accent));background:color-mix(in srgb,var(--c,var(--accent)) 11%,transparent);white-space:nowrap}
.oc14-kv{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.oc14-k{border:1px solid var(--border);border-radius:9px;padding:9px 11px;background:var(--bg)}
.oc14-k span{display:block;font-size:11.5px;color:var(--text-faint);font-weight:600}
.oc14-k b{display:block;font-size:18px;font-weight:800;color:var(--text);font-variant-numeric:tabular-nums;margin-top:2px}
.oc14-k b.pos{color:var(--success)}.oc14-k b.neg{color:var(--danger)}
.oc14-k i{display:block;font-style:normal;font-size:11.5px;color:var(--text-faint);margin-top:1px}
.oc14-strip{border:1px solid color-mix(in srgb,var(--c,var(--accent)) 30%,var(--border));background:color-mix(in srgb,var(--c,var(--accent)) 6%,var(--bg-elev));border-radius:9px;padding:8px 11px;font-size:12.5px;line-height:1.5;color:var(--text-dim)}
.oc14-strip b{color:var(--text)}
.oc14-it{border:1px solid var(--border);border-radius:9px;padding:9px 11px;display:flex;flex-direction:column;gap:3px}
.oc14-it .t{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
.oc14-it .t b{font-size:13px;color:var(--text);line-height:1.4}
.oc14-it .s{font-size:12px;color:var(--text-faint);line-height:1.45}
.oc14-it .r{display:flex;gap:6px;align-items:center;font-size:12px;color:var(--text-dim)}
.oc14-cp{border:1px solid var(--border-strong);background:var(--bg-elev);border-radius:6px;font:inherit;font-size:11px;padding:1px 6px;cursor:pointer;color:var(--text-dim);white-space:nowrap}
.oc14-st{font-size:11px;font-weight:700;padding:1px 8px;border-radius:99px;white-space:nowrap;background:var(--st-planned-bg);color:var(--st-planned-text)}
.oc14-st.done{background:var(--st-progress-bg);color:var(--st-progress-text)}.oc14-st.ing{background:var(--accent-dim);color:var(--accent)}
.oc14-st.late{background:var(--danger-dim);color:var(--danger)}.oc14-st.wait{background:var(--st-waiting-bg);color:var(--st-waiting-text)}.oc14-st.na{opacity:.6}
.oc14-empty{font-size:12.5px;color:var(--text-faint);padding:10px 2px}
.oc14-a{color:var(--accent);cursor:pointer;font-size:12px;white-space:nowrap}
/* 04 공정 × 자금 흐름 */
.oc14-wide{--c:var(--text)}
.oc14-sum{display:flex;gap:8px;flex-wrap:wrap}
.oc14-sum span{border:1px solid var(--border);border-radius:8px;padding:5px 10px;font-size:12.5px;color:var(--text-dim);background:var(--bg)}
.oc14-sum b{color:var(--text);font-variant-numeric:tabular-nums}.oc14-sum b.neg{color:var(--danger)}.oc14-sum b.pos{color:var(--success)}
.oc14-pipe{display:grid;align-items:stretch;grid-template-columns:repeat(auto-fill,minmax(178px,1fr));gap:8px}
.oc14-m{border:1px solid var(--border);border-radius:10px;padding:9px 10px;display:flex;flex-direction:column;gap:5px;background:var(--bg-elev);min-height:118px}
.oc14-m.now{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent);background:color-mix(in srgb,var(--accent) 4%,var(--bg-elev))}
.oc14-m .mh{display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:var(--text);font-variant-numeric:tabular-nums}
.oc14-m .mh span{font-weight:700;color:var(--accent);font-size:11px}
.oc14-m ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:2px}
.oc14-m li{font-size:11.5px;line-height:1.35;color:var(--text-dim);display:flex;gap:5px;min-width:0}.oc14-m li b{font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.oc14-m li i{flex:0 0 7px;height:7px;border-radius:50%;margin-top:4px;background:var(--border-strong)}
.oc14-m li.done i{background:var(--success)}.oc14-m li.late i{background:var(--danger)}.oc14-m li.ing i{background:var(--accent)}
.oc14-m .pg{height:5px;border-radius:99px;background:var(--bg-elev2);overflow:hidden}.oc14-m .pg i{display:block;height:100%;background:var(--accent)}
.oc14-m .pl{font-size:11px;color:var(--text-faint);font-variant-numeric:tabular-nums}
.oc14-m .cf{margin-top:auto;display:flex;flex-direction:column;gap:1px;font-size:11.5px;font-variant-numeric:tabular-nums;border-top:1px dashed var(--border);padding-top:5px}
.oc14-m .cf span{display:flex;justify-content:space-between;color:var(--text-faint)}
.oc14-m .cf b.in{color:var(--accent)}.oc14-m .cf b.pin{color:color-mix(in srgb,var(--accent) 55%,var(--text-faint))}.oc14-m .cf b.out{color:var(--danger)}
.oc14-chart{border:1px solid var(--border);border-radius:10px;padding:10px 12px;position:relative}
.oc14-lg{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--text-faint);margin-bottom:4px}
.oc14-lg .k{display:flex;gap:12px;flex-wrap:wrap}.oc14-lg .k span{display:inline-flex;align-items:center;gap:5px}
.oc14-lg .k i{width:10px;height:10px;border-radius:2px;display:inline-block}
.oc14-chart svg{width:100%;height:auto;display:block}
.oc14-chart svg text{font-family:inherit;fill:var(--text-faint);font-size:11px}
.oc14-cost{display:grid;grid-template-columns:200px 1fr;gap:12px;align-items:center}
@media (max-width:1400px){.oc14-cost{grid-template-columns:1fr}}
.oc14-lgd{display:flex;flex-direction:column;gap:5px;font-size:12.5px;color:var(--text-dim)}
.oc14-lgd span{display:flex;align-items:center;gap:7px}.oc14-lgd i{width:10px;height:10px;border-radius:3px;flex:0 0 10px}
.oc14-lgd b{margin-left:auto;color:var(--text);font-variant-numeric:tabular-nums}
.oc14-sub{display:flex;flex-direction:column;gap:1px;border-top:1px solid var(--border);padding-top:9px}
.oc14-sub b{font-size:13px;color:var(--text)}.oc14-sub span{font-size:11.5px;color:var(--text-faint)}
/* shadcn 표 모양 */
.sc14-w{border:1px solid var(--border);border-radius:10px;overflow-x:auto}
.main table.sc14{width:100%!important;min-width:0!important;table-layout:auto!important;border-collapse:collapse;font-size:13px;background:transparent;margin:0}
.main table.sc14 th{height:34px;padding:0 10px;text-align:left!important;font-size:12px;font-weight:600;color:var(--text-faint);background:color-mix(in srgb,var(--bg-elev2) 55%,transparent);border-bottom:1px solid var(--border);white-space:nowrap}
.main table.sc14 td{text-align:left!important;padding:8px 10px;border-bottom:1px solid var(--border);color:var(--text);vertical-align:middle;font-size:13px}
.main table.sc14 tbody tr:last-child td{border-bottom:0}
.main table.sc14 tbody tr:hover td{background:color-mix(in srgb,var(--bg-elev2) 60%,transparent)}
.main table.sc14 tfoot td{border-top:1px solid var(--border);font-weight:700;background:color-mix(in srgb,var(--bg-elev2) 40%,transparent)}
.main table.sc14 .n{text-align:right!important;font-variant-numeric:tabular-nums;white-space:nowrap}
.sc14 .dot{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:7px;vertical-align:middle}
.oc14-stack{display:flex;height:10px;border-radius:99px;overflow:hidden;background:var(--bg-elev2)}
.oc14-stack i{display:block;height:100%}
.oc14-g{display:flex;flex-direction:column;gap:6px}
.oc14-gr{display:flex;align-items:center;gap:10px;border:1px solid var(--border);border-radius:9px;padding:8px 10px;cursor:pointer}
.oc14-gr:hover{background:var(--row-h,var(--bg-elev2))}
.oc14-gr .no{flex:0 0 24px;height:24px;border-radius:6px;display:grid;place-items:center;font-size:11px;font-weight:800;background:var(--bg-elev2);color:var(--text-dim)}
.oc14-gr .tx{flex:1;min-width:0}.oc14-gr .tx b{display:block;font-size:12.5px;color:var(--text);line-height:1.35}.oc14-gr .tx span{font-size:11.5px;color:var(--text-faint);font-variant-numeric:tabular-nums}
`;
  if (!document.getElementById("oc14css")) { const s = document.createElement("style"); s.id = "oc14css"; s.textContent = css; document.head.appendChild(s); }

  const N = (v) => Number(v) || 0;
  const eok = (v) => { v = N(v); const a = Math.abs(v); return a >= 1e8 ? (v / 1e8).toFixed(2) + "억" : a >= 1e4 ? Math.round(v / 1e4).toLocaleString() + "만" : v ? v.toLocaleString() + "원" : "0"; };
  const ym = (d) => (d ? String(d).slice(0, 7) : "");
  const ymLbl = (k) => k.slice(2, 4) + "." + k.slice(5, 7);
  const PAL = ["var(--accent)", "#0e9f6e", "#d97706", "#7c3aed", "#db2777", "#0891b2", "#65a30d", "#dc2626", "#475569", "#a16207", "#4f46e5", "#059669"];
  const card = (no, title, color, badge, body) => `<section class="oc14-c" style="--c:${color}"><div class="oc14-h"><h3><em>${no}</em>${title}</h3>${badge ? `<span class="oc14-bd">${badge}</span>` : ""}</div>${body}</section>`;
  const msSt = (m) => (m.status === "완료" ? "done" : m.status === "해당없음" ? "na" : isMsLate(m) ? "late" : m.status === "진행중" ? "ing" : "");
  const msBadge = (m) => { const c = msSt(m); return `<span class="oc14-st ${c}">${c === "late" ? "지연" : esc(m.status || "예정")}</span>`; };
  const budgetOf = (p) => { const L = (p.budget && p.budget.lines) || {}; const cats = (p.budget && p.budget.cats) || Object.keys(L); return cats.filter((c) => N(L[c])).map((c) => ({ cat: c, amt: N(L[c]), memo: ((p.budget.memo || {})[c]) || "" })); };
  const spentOf = (p) => { const o = {}; (p.costs || []).forEach((c) => { o[c.cat || "미분류"] = (o[c.cat || "미분류"] || 0) + N(c.amount); }); return o; };
  const payDate = (y) => { if (y.status === "완료" && y.paidDate) return y.paidDate; if (y.planDate) return y.planDate; const m = y.msId && milestones.find((x) => x.id === y.msId); return m ? m.doneDate || m.planDate || "" : ""; };
  window.oc14Copy = function (t, b) { try { navigator.clipboard.writeText(t); b.textContent = "복사됨"; setTimeout(() => (b.textContent = "복사"), 1200); } catch (e) {} };

  // ---- 01 기본정보·수익성
  function c01(p) {
    const sell = N(p.amount), bl = budgetOf(p), bud = bl.reduce((a, x) => a + x.amt, 0), gp = sell - bud, cap = N(p.capacity);
    const unit = sell && cap ? Math.round(sell / (cap * 1000)).toLocaleString() + "원/W" : "";
    const tIn = typeof rounds64 === "function" && typeof terms64 === "function" ? terms64(rounds64(p.id, "수금")) : "";
    const body = `<div class="oc14-kv">
      <div class="oc14-k"><span>계약금액</span><b>${sell ? eok(sell) : "-"}</b><i>${sell ? sell.toLocaleString() + "원" : "미입력"}</i></div>
      <div class="oc14-k"><span>실행예산</span><b>${bud ? eok(bud) : "-"}</b><i>${bud ? esc((p.budget || {}).status || "") + ((p.budget || {}).approvedAt ? " " + p.budget.approvedAt : "") + (sell ? " · 원가율 " + (bud / sell * 100).toFixed(1) + "%" : "") : "실행예산 미입력"}</i></div>
      <div class="oc14-k"><span>계약 − 실행예산</span><b class="${bud && sell ? (gp < 0 ? "neg" : "pos") : ""}">${bud && sell ? eok(gp) : "-"}</b><i>${bud && sell ? "이익률 " + (gp / sell * 100).toFixed(1) + "%" : "계약금액·실행예산 필요"}</i></div>
      <div class="oc14-k"><span>설치용량</span><b>${cap ? cap.toLocaleString() + " kW" : "-"}</b><i>${unit ? "도급단가 " + unit : esc(p.installType || "")}</i></div></div>
      ${tIn ? `<div class="oc14-strip"><b>수금 조건</b> ${tIn}</div>` : ""}`;
    return card("01", "기본정보 · 수익성", "var(--accent)", esc(stageName(p.stage) || ""), body);
  }
  // ---- 02 기자재·조달
  function c02(p) {
    const X = p.xl66 || {}, bl = budgetOf(p);
    let rows = (X.eq || []).filter((e) => e.maker || e.model || e.spec || e.sup).map((e) => ({ nm: e.item || "기자재", main: [e.maker, e.model].filter(Boolean).join(" "), sub: [e.spec, e.sup ? "공급 " + e.sup : "", e.own ? "구매 " + e.own : ""].filter(Boolean).join(" · ") }));
    if (!rows.length) {
      [["m", "모듈", /모듈/], ["i", "인버터", /인버터/]].forEach(([k, nm, re]) => { const t = typeof eqLine63 === "function" ? eqLine63(p, k) : "-"; const b = bl.find((x) => re.test(x.cat)); if (t !== "-" || b) rows.push({ nm, main: t !== "-" ? t : "", sub: b ? b.memo : "", raw: 1 }); });
    }
    const pm = msOf(p.id).filter((m) => m.stage === "procure" && m.status !== "해당없음");
    const other = bl.filter((x) => !/모듈|인버터|경비|용역|공사/.test(x.cat) && x.memo);
    const body = (rows.length ? rows.map((r) => `<div class="oc14-it"><div class="t"><b>${esc(r.nm)}${r.main ? " · " : ""}${r.raw ? r.main : esc(r.main)}</b></div>${r.sub ? `<div class="s">${esc(r.sub)}</div>` : ""}</div>`).join("") : `<div class="oc14-empty">기자재 미입력 — Deal Sheet › 주요 기자재</div>`)
      + (pm.length ? `<div class="sc14-w"><table class="sc14 m59-t"><thead><tr><th>조달 마일스톤</th><th>계획</th><th>상태</th></tr></thead><tbody>${pm.map((m) => `<tr><td>${esc(m.name)}</td><td class="n">${m.doneDate || m.planDate || "-"}</td><td>${msBadge(m)}</td></tr>`).join("")}</tbody></table></div>` : "")
      + (other.length ? `<div class="oc14-strip">${other.map((x) => `<b>${esc(x.cat)}</b> ${esc(x.memo)}`).join("<br>")}</div>` : "");
    const done = pm.filter((m) => m.status === "완료").length;
    return card("02", "주요 기자재 · 조달", "#0e9f6e", pm.length ? `조달 ${done}/${pm.length}` : "", body);
  }
  // ---- 03 이해관계자·계약
  function c03(p) {
    const it = (role, name, sub, contact) => `<div class="oc14-it"><div class="t"><span class="s">${role}</span>${contact ? `<button class="oc14-cp" onclick="oc14Copy(${esc(JSON.stringify(contact))},this)">복사</button>` : ""}</div><b style="font-size:13px">${esc(name)}</b>${sub ? `<div class="s">${sub}</div>` : ""}</div>`;
    let h = it("원청 (매출 계약)", p.client || "-", esc(p.clientContact || ""), p.clientContact || "");
    if (p.owner63 && p.owner63 !== p.client) h += it("발주처 (사업주)", p.owner63, "", "");
    const sl = subsOf(p.id);
    if (sl.length) h += `<div class="sc14-w"><table class="sc14 m59-t"><thead><tr><th>분야</th><th>업체</th><th>담당·연락처</th><th>계약</th></tr></thead><tbody>${sl.map((s) => { const ct = [s.person, s.phone].filter(Boolean).join(" "); return `<tr><td>${esc(s.field || "-")}</td><td><b>${esc(subName(s) || "-")}</b>${N(s.amount) ? `<div class="hint">${eok(s.amount)}</div>` : ""}</td><td>${ct ? `${esc(ct)} <button class="oc14-cp" onclick="event.stopPropagation();oc14Copy(${esc(JSON.stringify(ct))},this)">복사</button>` : '<span class="hint">-</span>'}</td><td>${s.cst ? `<span class="oc14-st ${/완료/.test(s.cst) ? "done" : "wait"}">${esc(s.cst)}</span>` : '<span class="hint">-</span>'}</td></tr>`; }).join("")}</tbody></table></div>`;
    else if (p.vendor) h += it("주 하도급사", p.vendor, esc(p.vendorContact || "") + (N(p.vendorAmount) ? " · " + eok(p.vendorAmount) : ""), p.vendorContact || "");
    h += it("사업관리 담당", p.owner || "-", "", "");
    return card("03", "이해관계자 · 계약", "#d97706", sl.length ? `용역사 ${sl.length}곳` : "", h);
  }
  // ---- 04 공정 × 월별 자금 흐름
  function c04(p) {
    const s = schedOf(p), cum = s ? schedCum20(s) : {}, now = ym(todayStr());
    const ms = msOf(p.id).filter((m) => m.status !== "해당없음");
    /* 12/17: ERP 엑셀에만 있는 수금(화면 수금 회차로 안 넘어온 기성 계산서)도 자금 흐름에 넣음 — 월계 기성 3.64억이 빠져 수금 실적이 선급금만 잡히던 문제 */
    const pays = payments.filter((y) => y.projectId === p.id).concat(typeof window.recvExtra16 === "function" ? window.recvExtra16(p) : []);
    const M = {};
    const add = (k) => { if (k && /^\d{4}-\d{2}$/.test(k)) M[k] = M[k] || { ms: [], in: 0, pin: 0, out: 0, pout: 0 }; return M[k]; };
    ms.forEach((m) => { const r = add(ym(m.doneDate || m.planDate)); if (r) r.ms.push(m); });
    pays.forEach((y) => { const r = add(ym(payDate(y))); if (!r) return; const a = N(y.amount), dn = y.status === "완료"; if (y.dir === "수금") dn ? (r.in += a) : (r.pin += a); else dn ? (r.out += a) : (r.pout += a); });
    (p.costs || []).forEach((c) => { const r = add(ym(c.date)); if (r) r.out += N(c.amount); });
    Object.keys(cum).forEach((k) => add(k));
    [ym(p.contractDate), ym(p.deadline)].forEach(add);
    let keys = Object.keys(M).sort();
    if (!keys.length) return card("04", "공정 × 월별 자금 흐름", "var(--text)", "", `<div class="oc14-empty">마일스톤 일정·수금 회차·집행 원가가 없음</div>`);
    // 사이 빈 달 채움
    const all = []; { let [y, m] = keys[0].split("-").map(Number); const [y2, m2] = keys[keys.length - 1].split("-").map(Number); while (y < y2 || (y === y2 && m <= m2)) { const k = y + "-" + String(m).padStart(2, "0"); add(k); all.push(k); m++; if (m > 12) { m = 1; y++; } if (all.length > 48) break; } }
    keys = all;
    let run = 0, runAll = 0, minV = 0, minK = "";
    keys.forEach((k) => { const r = M[k]; runAll += r.in + r.pin - r.out - r.pout; if (k <= now) { run += r.in - r.out; r.net = run; if (run < minV) { minV = run; minK = k; } } else r.net = null; r.netAll = runAll; });
    const tIn = pays.filter((y) => y.dir === "수금" && y.status === "완료").reduce((a, y) => a + N(y.amount), 0);
    const tPin = pays.filter((y) => y.dir === "수금" && y.status !== "완료").reduce((a, y) => a + N(y.amount), 0);
    const tOut = keys.reduce((a, k) => a + M[k].out, 0);
    const undated = pays.filter((y) => !payDate(y)).length;
    const sum = `<div class="oc14-sum"><span>수금 실적 <b>${eok(tIn)}</b></span><span>수금 예정 <b>${eok(tPin)}</b></span><span>집행 원가 <b>${eok(tOut)}</b></span><span>현재 순현금 <b class="${tIn - tOut < 0 ? "neg" : "pos"}">${eok(tIn - tOut)}</b></span>${minV < 0 ? `<span>최대 선부담 <b class="neg">${eok(minV)}</b> (${ymLbl(minK)})</span>` : ""}${undated ? `<span>일정 없는 회차 <b>${undated}</b>건 (그래프 제외)</span>` : ""}</div>`;
    const pipe = `<div class="oc14-pipe">${keys.map((k) => { const r = M[k], c = cum[k];
      return `<div class="oc14-m ${k === now ? "now" : ""}"><div class="mh">${ymLbl(k)}${k === now ? "<span>이번 달</span>" : ""}</div>
        ${s ? `<div class="pg"><i style="width:${Math.min(100, c || 0)}%"></i></div><div class="pl">계획 누적 ${c != null ? c.toFixed(1) + "%" : "-"}${N(s.months[k]) ? " · 월 " + N(s.months[k]).toFixed(1) + "%" : ""}</div>` : ""}
        <ul>${r.ms.slice(0, 3).map((m) => `<li class="${msSt(m)}" title="${esc(m.name)} · ${m.doneDate ? "완료 " + m.doneDate : "계획 " + (m.planDate || "")}"><i></i><b>${esc(m.name)}</b></li>`).join("")}${r.ms.length > 3 ? `<li title="${esc(r.ms.slice(3).map((m) => m.name).join("\n"))}"><i style="background:transparent"></i>외 ${r.ms.length - 3}건</li>` : ""}</ul>
        <div class="cf">${r.in ? `<span>수금<b class="in">+${eok(r.in)}</b></span>` : ""}${r.pin ? `<span>수금 예정<b class="pin">+${eok(r.pin)}</b></span>` : ""}${r.out ? `<span>집행<b class="out">−${eok(r.out)}</b></span>` : ""}${r.pout ? `<span>지급 예정<b class="out">−${eok(r.pout)}</b></span>` : ""}${!r.in && !r.pin && !r.out && !r.pout ? `<span>—</span>` : ""}</div></div>`; }).join("")}</div>`;
    // 그래프: 공통 차트 부품(SC116 · 대표 화면과 같은 흐르는 영역형) — 수금(이번 달 이후는 점선 예정) · 집행(0 아래) · 누적 순현금(이번 달까지)
    const fut = (i) => keys[i] > now;
    const chart = typeof SC116 === "undefined" ? "" : `<div class="oc14-chart">${SC116.area({
      labels: keys.map(ymLbl), h: 260,
      series: [
        { label: "수금", color: "var(--sc1)", fo: 0.34, sw: 3, values: keys.map((k, i) => (fut(i) ? null : M[k].in + M[k].pin)) },
        { label: "수금 예정", color: "var(--sc1)", dash: 1, fo: 0.12, sw: 2.4, values: keys.map((k, i) => (fut(i) || (i + 1 < keys.length && fut(i + 1)) ? M[k].in + M[k].pin : null)) },
        { label: "집행·지급", color: "var(--sc4)", fo: 0.3, sw: 3, values: keys.map((k) => -(M[k].out + M[k].pout)) },
      ],
      lines: [{ label: "누적 순현금", color: "var(--sc2)", dash: false, values: keys.map((k) => M[k].net) }],
      fmt: (v) => eok(v), yfmt: (v) => (v / 1e8).toLocaleString("ko-KR", { maximumFractionDigits: 1 }) + "억",
    })}</div>`;
    const badge = s ? `예정공정표 ${esc(s.title || "")}`.trim() : "";
    return `<section class="oc14-c oc14-wide" style="--c:var(--text)"><div class="oc14-h"><h3><em>04</em>공정 × 월별 자금 흐름</h3>${badge ? `<span class="oc14-bd">${badge}</span>` : ""}</div>${sum}${pipe}${chart}</section>`;
  }
  // ---- 05 원가 구성
  function c05(p) {
    const bl = budgetOf(p), sp = spentOf(p), tot = bl.reduce((a, x) => a + x.amt, 0);
    if (!bl.length) return card("05", "원가 구성", "#7c3aed", "", `<div class="oc14-empty">실행예산 미입력 — 원가 탭에서 입력 또는 ERP 실행예산 업로드</div>`);
    const tSp = Object.values(sp).reduce((a, v) => a + v, 0);
    const items = bl.map((x, i) => ({ label: x.cat, value: x.amt, color: PAL[i % PAL.length] }));
    const body = typeof SC116 === "undefined" ? "" : `<div class="oc14-cost">
      <div class="oc14-dn">${SC116.donut({ items, h: 200, legend: false, fmt: (v) => eok(v), center: { value: eok(tot), label: "실행예산" } })}</div>
      <div class="oc14-lgd">${bl.map((x, i) => `<span title="${esc(x.memo)}"><i style="background:${PAL[i % PAL.length]}"></i>${esc(x.cat)}<b>${(x.amt / tot * 100).toFixed(1)}%</b></span>`).join("")}</div></div>
      <div class="oc14-sub"><b>실행예산 대비 집행</b><span>옅은 막대 = 실행예산 · 진한 막대 = 집행 · 넘으면 빨강</span></div>
      ${SC116.hbar({ items: bl.map((x) => { const s = sp[x.cat] || 0; return { label: x.cat, value: s, b: x.amt, txt: (s ? eok(s) : "0") + " / " + eok(x.amt) + " · " + Math.round(s / x.amt * 100) + "%" }; }), fmt: (v) => eok(v) })}
      <div class="oc14-strip" style="--c:#7c3aed"><b>집행 합계</b> ${eok(tSp)} / ${eok(tot)} · ${Math.round(tSp / tot * 100)}%</div>`;
    return card("05", "원가 구성", "#7c3aed", "실행 " + eok(tot), body);
  }
  // ---- 06 인허가·계통·준공 관문
  function c06(p) {
    const G = msOf(p.id).filter((m) => m.status !== "해당없음" && (["permit", "plan", "inspect", "handover"].includes(m.stage) || /인허가|허가|계통|한전|PPA|공사계획|사용전|준공|COD|상업운전/.test(m.name)));
    const done = G.filter((m) => m.status === "완료").length;
    const body = G.length ? `<div class="oc14-g">${G.map((m, i) => `<div class="oc14-gr" onclick="switchDetail('ms')" title="마일스톤 탭에서 수정"><span class="no">G${i + 1}</span><span class="tx"><b>${esc(m.name)}</b><span>${m.doneDate ? "완료 " + m.doneDate : "계획 " + (m.planDate || "-")}${m.owner ? " · " + esc(m.owner) : ""}</span></span>${msBadge(m)}</div>`).join("")}</div>` : `<div class="oc14-empty">인허가·계통·준공 마일스톤 없음</div>`;
    return card("06", "인허가 · 계통 · 준공 관문", "#0891b2", G.length ? `완료 ${done}/${G.length}` : "", body);
  }
  // ---- 07 리스크·경고
  function c07(p) {
    const rk = (p.risk63 || []).filter((r) => r.st !== "해소" && (r.item || r.r || r.m));
    let W = []; try { W = warnAll(p); window._wl = window._wl || {}; window._wl[p.id] = W; } catch (e) {}
    const WC = { doc: "서류", pre: "선후", cost: "원가", delay: "지연", bill: "기성" };
    const body = (rk.length ? rk.map((r) => `<div class="oc14-it" style="cursor:pointer" onclick="openDetail('${p.id}','deal')"><div class="t"><b>${esc(r.item || "-")}</b><span class="oc14-st ${r.st === "대응 중" ? "ing" : "wait"}">${esc(r.st || "확인 필요")}</span></div>${r.r || r.m ? `<div class="s">${r.r ? "→ " + esc(r.r) : esc(r.m)}</div>` : ""}</div>`).join("") : "")
      + (W.length ? W.map((w, i) => `<div class="oc14-it" style="cursor:pointer" onclick="goWarn('${p.id}',${i})" title="${esc(w.why || "")}${w.fix ? "&#10;해결: " + esc(w.fix) : ""}"><div class="t"><b>${esc(w.t)}</b><span class="oc14-st ${w.cat === "delay" || w.cat === "bill" ? "late" : w.cat === "cost" ? "wait" : ""}">${WC[w.cat] || "경고"}</span></div>${w.fix ? `<div class="s">→ ${esc(w.fix)}</div>` : ""}</div>`).join("") : "")
      || `<div class="oc14-empty">미해소 리스크·경고 없음</div>`;
    return card("07", "리스크 · 경고", "var(--danger)", [rk.length ? "리스크 " + rk.length : "", W.length ? "경고 " + W.length : ""].filter(Boolean).join(" · "), `<div class="oc14-g">${body}</div>`);
  }

  function build(p) {
    const box = document.createElement("div"); box.className = "oc14"; box.id = "oc14";
    const safe = (f) => { try { return f(p); } catch (e) { console.error(e); return ""; } };
    box.innerHTML = `<div class="oc14-g3">${safe(c01)}${safe(c02)}${safe(c03)}</div>${safe(c04)}<div class="oc14-g3">${safe(c05)}${safe(c06)}${safe(c07)}</div>`;
    return box;
  }

  const _r = renderDetail;
  renderDetail = function () {
    const r = _r.apply(this, arguments);
    try {
      const p = proj(detailId), c = $("dContent");
      if (!p || !c || detailTab !== "overview" || c.querySelector("#oc14")) return r;
      const kids = [...c.children], txt = (x) => (x.textContent || "").trim();
      const line = kids.find((x) => x.classList.contains("panel") && /^보고용 현황 한 줄/.test(txt(x)));
      const kpi = kids.find((x) => x.classList.contains("rp-kpi"));
      const bar = kids.find((x) => x.classList.contains("xl66-bar"));
      const at = line || kpi || bar;
      const box = build(p);
      if (at) at.after(box); else c.prepend(box);
      // 흡수한 블록 숨김: 발주처·하도급 칸 표(.two) · 분야별 용역사 · 경고 패널
      kids.forEach((x) => {
        if (x.classList.contains("two") && x.querySelector(".kv")) x.style.display = "none";
        else if (x.classList.contains("hl-box") && /^분야별 용역사/.test(txt(x))) x.style.display = "none";
        else if (x.classList.contains("panel") && x.querySelector(".wi")) x.style.display = "none";
        // 12/15: 공정·원가율·CPI·펀치·서류 타일은 원가 탭에 같은 칸이 있고 01·04·05와 겹쳐 개요에서는 숨김
        else if (x.classList.contains("rp-kpi")) x.style.display = "none";
      });
    } catch (e) { console.error(e); }
    return r;
  };
})();
