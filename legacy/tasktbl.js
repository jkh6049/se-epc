// Task 표 보기 (2026-12-14 팀장 참고자료 'EPC · A/S · O&M Task Tracker' 반영)
//  · Task 탭 보기 전환 [현장별 | 목록 | 상태 보드 | 표] 중 '표' — 기존 보기는 그대로, 데이터도 같은 Task
//  · 구분: 시공(현장 Task) / A/S(하자보증 등 발전소 Task) / O&M(유상 O&M 발전소 Task) / 개인·공통 — 이미 있는 연결 정보로 자동 분류
//  · 위쪽 현장·상태 칩, 내 담당만, 팀 구분, 완료 보관 필터는 그대로 적용된 목록을 받아 그림 (index.html renderTasks 표 분기)
(function () {
  const TT = (window.TT = window.TT || { seg: "all", site: "", q: "", owner: "", hot: false, sort: "", dir: 1 });
  const KIND = [
    ["epc", "시공", "var(--accent)"],
    ["as", "A/S", "var(--warning)"],
    ["om", "O&M", "var(--success)"],
    ["etc", "개인·공통", "var(--text-faint)"],
  ];
  const kindOf = (k) => {
    if (k.projectId && proj(k.projectId)) return "epc";
    const pl = k.plantId && plant(k.plantId);
    if (pl) return plantStatus(pl) === "유상 O&M" ? "om" : "as";
    return "etc";
  };
  const siteKey = (k) => (k.projectId ? "p:" + k.projectId : k.plantId ? "pl:" + k.plantId : "");
  const siteName = (k) => { const p = proj(k.projectId); if (p) return p.name; const pl = plant(k.plantId); return pl ? pl.name : "개인/공통"; };
  const dleft = (k) => (k.status === "완료" || !k.due ? null : daysUntil(k.due));
  const PR = { high: 1, medium: 2, low: 3 }, ST = { 진행중: 1, 대기: 2, 예정: 3, 완료: 4 };
  const css = `
.tt14{display:flex;flex-direction:column;gap:10px}
.tt14-seg{display:flex;gap:6px;flex-wrap:wrap}
.tt14-seg button{display:inline-flex;align-items:center;gap:7px;padding:7px 14px;border-radius:10px;border:1px solid var(--border);background:var(--bg-elev);font:inherit;font-size:13px;font-weight:700;color:var(--text-dim);cursor:pointer}
.tt14-seg button i{width:8px;height:8px;border-radius:50%;background:var(--c)}
.tt14-seg button b{font-variant-numeric:tabular-nums;color:var(--text);font-weight:800}
.tt14-seg button .lt{color:var(--danger);font-size:11.5px;font-weight:700}
.tt14-seg button.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 9%,var(--bg-elev));color:var(--text);box-shadow:inset 0 -2px 0 var(--c)}
.tt14-ctx{display:flex;gap:8px;flex-wrap:wrap}
.tt14-ctx button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 12px;border-radius:10px;border:1px solid var(--border);border-left:3px solid var(--c);background:var(--bg-elev);font:inherit;cursor:pointer;text-align:left;min-width:180px}
.tt14-ctx button b{font-size:13px;color:var(--text)}
.tt14-ctx button span{font-size:11.5px;color:var(--text-faint)}
.tt14-ctx button.on{background:color-mix(in srgb,var(--c) 9%,var(--bg-elev));box-shadow:0 0 0 1px var(--c)}
.tt14-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tt14-bar input[type=search]{flex:0 1 260px;padding:6px 10px;border:1px solid var(--border-strong);border-radius:8px;background:var(--bg-input);color:var(--text);font:inherit;font-size:13px}
.tt14-own{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
.tt14-own .chip b{margin-left:4px;color:var(--accent);font-variant-numeric:tabular-nums}
.tt14-wrap{border:1px solid var(--border);border-radius:12px;background:var(--bg-elev)}
@media (max-width:1340px){.tt14-wrap{overflow-x:auto}}@media (min-width:1341px){.main .tt14-wrap{overflow:visible!important}}
.tt14-t thead tr:first-child th:first-child{border-top-left-radius:12px}.tt14-t thead tr:first-child th:last-child{border-top-right-radius:12px}
.tt14-t{width:100%;min-width:1280px;border-collapse:separate;border-spacing:0;table-layout:fixed}
.main table.tt14-t thead th{position:sticky;top:var(--headH,64px);z-index:2;white-space:nowrap;height:38px;padding:0 9px;text-align:left!important;font-size:12px!important;font-weight:600!important;color:var(--text-faint)!important;background:var(--bg-elev)!important;border-bottom:1px solid var(--border)!important;box-shadow:inset 0 -1px 0 var(--border)}
.main table.tt14-t td{border-bottom:1px solid var(--border)!important;border-left:0!important;border-right:0!important;text-align:left!important}
.main table.tt14-t td.c{text-align:center!important}
.main table.tt14-t thead th{vertical-align:middle;border-left:0!important;border-right:0!important}
.main table.tt14-t tbody tr:hover td{background:color-mix(in srgb,var(--bg-elev2) 60%,transparent)}
.main table.tt14-t tbody tr:last-child td{border-bottom:0!important}
.tt14-t th.s{cursor:pointer;user-select:none}.tt14-t th.s:hover{text-decoration:underline}
.tt14-t th .ar{margin-left:3px;font-size:10px;opacity:.55}.tt14-t th.s.on .ar{opacity:1}
.tt14-t td{padding:7px 9px;vertical-align:top;font-size:13px!important}
.tt14-t tbody tr{cursor:pointer}
.tt14-t tr.dn td{color:var(--text-faint)}.tt14-t tr.dn .tt14-ti{text-decoration:line-through}
.tt14-t td.c{text-align:center;white-space:nowrap;font-variant-numeric:tabular-nums}
.tt14-k{display:inline-block;padding:2px 8px;border-radius:99px;font-size:11.5px;font-weight:800;color:var(--c);background:color-mix(in srgb,var(--c) 12%,transparent);white-space:nowrap}
.tt14-site{display:block;font-size:12.5px;font-weight:600;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.tt14-ti{font-weight:700;line-height:1.4;color:var(--text)}
.tt14-cl{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;line-height:1.45;color:var(--text-dim);white-space:pre-wrap}
.tt14-cl .d{color:var(--text-faint);font-variant-numeric:tabular-nums;margin-right:4px}
.tt14-pr{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:700}.tt14-pr i{width:8px;height:8px;border-radius:50%;background:var(--c)}
.tt14-t select{width:84px!important;min-width:84px;padding:2px 4px 2px 6px!important;font-size:12px;border-radius:7px;border:1px solid var(--border-strong);background:var(--bg-input);color:var(--text);font-family:inherit;max-width:100%}
.tt14-dl{display:inline-block;min-width:46px;padding:2px 6px;border-radius:6px;font-weight:800;font-size:12px}
.tt14-dl.od{background:var(--danger-dim);color:var(--danger)}.tt14-dl.sn{background:var(--st-waiting-bg);color:var(--st-waiting-text)}.tt14-dl.nm{color:var(--text-dim)}
.tt14-foot{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--text-faint)}
`;
  if (!document.getElementById("tt14css")) { const s = document.createElement("style"); s.id = "tt14css"; s.textContent = css; document.head.appendChild(s); }

  const lastOf = (k) => { try { return lastLog("task", k.id); } catch (e) { return null; } };
  const kc = (id) => (KIND.find((x) => x[0] === id) || KIND[3])[2];
  const kl = (id) => (KIND.find((x) => x[0] === id) || KIND[3])[1];

  function filtered(list) {
    const q = TT.q.trim().toLowerCase();
    return list.filter((k) => {
      if (TT.seg !== "all" && kindOf(k) !== TT.seg) return false;
      if (TT.site && siteKey(k) !== TT.site) return false;
      if (TT.owner && String(k.owner || "").trim() !== TT.owner) return false;
      if (TT.hot) { const d = dleft(k); if (d === null || d > 3) return false; }
      if (q) { const g = lastOf(k); const hay = [k.title, k.notes, k.owner, siteName(k), g ? g.text : ""].join(" ").toLowerCase(); if (!hay.includes(q)) return false; }
      return true;
    });
  }
  function sorted(list) {
    const l = list.slice(), dir = TT.dir;
    const by = {
      aware: (a, b) => (a.awarenessDate || "9999").localeCompare(b.awarenessDate || "9999"),
      due: (a, b) => (a.due || "9999").localeCompare(b.due || "9999"),
      pri: (a, b) => (PR[a.priority] || 9) - (PR[b.priority] || 9),
      st: (a, b) => (ST[a.status] || 9) - (ST[b.status] || 9),
      left: (a, b) => { const x = dleft(a), y = dleft(b); return (x === null ? 1e5 : x) - (y === null ? 1e5 : y); },
    }[TT.sort];
    if (by) return l.sort((a, b) => by(a, b) * dir);
    return l; // 머리글 정렬을 안 고르면 위쪽 [정렬] 선택(우선순위·마감일 등) 그대로
  }

  window.ttSet = function (k, v) { TT[k] = v; if (k === "seg") TT.site = ""; renderTasks(); };
  window.ttSort = function (k) { if (TT.sort === k) { if (TT.dir === 1) TT.dir = -1; else { TT.sort = ""; TT.dir = 1; } } else { TT.sort = k; TT.dir = 1; } renderTasks(); };
  window.ttQ = function (v) { TT.q = v; clearTimeout(window.__ttq); window.__ttq = setTimeout(() => { renderTasks(); const i = document.getElementById("tt14q"); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); };

  window.renderTaskTable = function (base) {
    const root = $("taskList"); if (!root) return;
    root.className = "";
    const cnt = { all: base.length }, late = { all: 0 };
    KIND.forEach(([id]) => { cnt[id] = 0; late[id] = 0; });
    base.forEach((k) => { const id = kindOf(k); cnt[id]++; const d = dleft(k); if (d !== null && d < 0) { late[id]++; late.all++; } });
    const seg = `<div class="tt14-seg">${[["all", "전체", "var(--text)"], ...KIND].filter(([id]) => id === "all" || cnt[id] || TT.seg === id).map(([id, nm, c]) =>
      `<button class="${TT.seg === id ? "on" : ""}" style="--c:${c}" onclick="ttSet('seg','${id}')">${id === "all" ? "" : "<i></i>"}${nm} <b>${cnt[id]}</b>${late[id] ? `<span class="lt">지연 ${late[id]}</span>` : ""}</button>`).join("")}</div>`;

    // A/S · O&M · 시공을 고르면 그 구분의 현장·발전소 카드 (누르면 그곳만)
    let ctx = "";
    if (TT.seg !== "all" && TT.seg !== "etc") {
      const keys = [...new Set(base.filter((k) => kindOf(k) === TT.seg).map(siteKey))];
      ctx = `<div class="tt14-ctx">${keys.map((key) => {
        const l = base.filter((k) => siteKey(k) === key), open = l.filter((k) => k.status !== "완료").length;
        let nm, sub;
        if (key.startsWith("pl:")) { const pl = plant(key.slice(3)); nm = pl ? pl.name : "?"; sub = [pl && pl.capacity ? Number(pl.capacity).toLocaleString() + " kW" : "", pl && pl.warrantyEnd ? "보증만료 " + pl.warrantyEnd : "", pl && pl.omVendor ? pl.omVendor : ""].filter(Boolean).join(" · "); }
        else { const p = proj(key.slice(2)); nm = p ? p.name : "?"; sub = p ? stageName(p.stage) + (p.deadline ? " · 기한 " + p.deadline : "") : ""; }
        return `<button class="${TT.site === key ? "on" : ""}" style="--c:${kc(TT.seg)}" onclick="ttSet('site',TT.site==='${key}'?'':'${key}')"><b>${esc(nm)}</b><span>${esc(sub)}${sub ? " · " : ""}Task ${open}건 진행</span></button>`;
      }).join("")}</div>`;
    }

    const list = sorted(filtered(base));
    const own = {}; base.filter((k) => k.status !== "완료" && (TT.seg === "all" || kindOf(k) === TT.seg)).forEach((k) => { const o = String(k.owner || "").trim(); if (o) own[o] = (own[o] || 0) + 1; });
    const owners = Object.entries(own).sort((a, b) => b[1] - a[1]);
    const bar = `<div class="tt14-bar"><input id="tt14q" type="search" placeholder="업무명·메모·진행 기록·담당 검색" value="${esc(TT.q)}" oninput="ttQ(this.value)">
      <button class="chip ${TT.hot ? "active" : ""}" onclick="ttSet('hot',!TT.hot)" data-tt="마감일이 지났거나 3일 안에 오는 Task만">지연·임박만</button>
      <span class="tt14-own"><span class="label hint">담당</span>${owners.map(([o, n]) => `<button class="chip ${TT.owner === o ? "active" : ""}" onclick="ttSet('owner',TT.owner===${esc(JSON.stringify(o))}?'':${esc(JSON.stringify(o))})">${esc(o)}<b>${n}</b></button>`).join("")}</span>
      <button class="btn btn-secondary btn-sm" style="margin-left:auto" onclick="ttXlsx()">엑셀 다운로드</button></div>`;

    const noSt = TT.seg === "as" || TT.seg === "om"; // A/S·O&M Task는 공정 단계가 없어 칸 숨김
    const th = (k, t, w, s) => `<th style="width:${w}px" ${s ? `class="s ${TT.sort === k ? "on" : ""}" onclick="ttSort('${k}')"` : ""}>${t}${s ? `<span class="ar">${TT.sort === k ? (TT.dir === 1 ? "▲" : "▼") : "⇅"}</span>` : ""}</th>`;
    const head = `<thead><tr>${th("aware", "인지일", 92, 1)}${th("", "구분", 78)}${th("", "현장·발전소", 170)}${th("", "업무명", 250)}${noSt ? "" : th("", "단계", 92)}${th("due", "마감일", 92, 1)}${th("pri", "우선", 66, 1)}${th("", "담당", 82)}${th("st", "상태", 104, 1)}${th("left", "잔여일", 74, 1)}${th("", "최근 진행", 230)}${th("", "메모", 210)}</tr></thead>`;
    const rows = list.map((k) => {
      const kd = kindOf(k), d = dleft(k), g = lastOf(k);
      const dl = d === null ? "" : `<span class="tt14-dl ${d < 0 ? "od" : d <= 3 ? "sn" : "nm"}">${d === 0 ? "D-Day" : d < 0 ? d : "D-" + d}</span>`;
      const pc = k.priority === "high" ? "var(--danger)" : k.priority === "medium" ? "var(--warning)" : "var(--border-strong)";
      return `<tr class="${k.status === "완료" ? "dn" : ""}" onclick="showTaskDetail('${k.id}')">
        <td class="c">${k.awarenessDate ? k.awarenessDate.slice(2) : "-"}</td>
        <td class="c"><span class="tt14-k" style="--c:${kc(kd)}">${kl(kd)}</span></td>
        <td><span class="tt14-site" title="${esc(siteName(k))}">${esc(siteName(k))}</span></td>
        <td><div class="tt14-ti">${esc(k.title)}</div></td>
        ${noSt ? "" : `<td class="c">${k.stage ? esc(stageName(k.stage)) : '<span class="hint">-</span>'}</td>`}
        <td class="c">${k.due ? k.due.slice(2) : '<span class="hint">-</span>'}</td>
        <td class="c"><span class="tt14-pr" style="--c:${pc}"><i></i>${priorityKr(k.priority) || "-"}</span></td>
        <td class="c">${esc(k.owner || "") || '<span class="hint">-</span>'}</td>
        <td class="c" onclick="event.stopPropagation()"><select onchange="changeTaskStatus('${k.id}',this.value)">${["진행중", "대기", "예정", "완료"].map((s) => `<option ${k.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></td>
        <td class="c">${dl}</td>
        <td>${g ? `<div class="tt14-cl" title="${esc(g.text)}"><span class="d">${esc((g.date || "").slice(5))}</span>${esc(g.text)}</div>` : '<span class="hint">-</span>'}</td>
        <td>${k.notes ? `<div class="tt14-cl" title="${esc(k.notes)}">${esc(k.notes)}</div>` : '<span class="hint">-</span>'}</td></tr>`;
    }).join("");
    const body = list.length ? rows : `<tr><td colspan="${noSt ? 11 : 12}" style="text-align:center;padding:28px" class="hint">조건에 맞는 Task 없음</td></tr>`;
    const nOpen = list.filter((k) => k.status !== "완료").length;
    root.innerHTML = `<div class="tt14">${seg}${ctx}${bar}<div class="tt14-wrap"><table class="tt14-t m59-t">${head}<tbody>${body}</tbody></table></div>
      <div class="tt14-foot"><span>행을 누르면 Task 상세 · 상태는 표에서 바로 변경 · 잔여일 = 마감일까지 남은 날(완료 제외)</span><span>표시 ${list.length}건 · 진행 ${nOpen}건</span></div></div>`;
    window.__ttLast = list;
  };

  window.ttXlsx = function () {
    if (typeof XLSX === "undefined") { alert("엑셀 모듈을 불러오지 못했습니다. 새로고침 후 다시 시도하세요."); return; }
    const l = window.__ttLast || [];
    const aoa = [["인지일", "구분", "현장·발전소", "업무명", "단계", "마감일", "우선", "담당", "상태", "잔여일", "최근 진행일", "최근 진행", "메모"]];
    l.forEach((k) => { const g = lastOf(k), d = dleft(k); aoa.push([k.awarenessDate || "", kl(kindOf(k)), siteName(k), k.title, k.stage ? stageName(k.stage) : "", k.due || "", priorityKr(k.priority) || "", k.owner || "", k.status, d === null ? "" : d, g ? g.date || "" : "", g ? g.text : "", k.notes || ""]); });
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = [10, 9, 28, 40, 12, 10, 6, 10, 8, 7, 10, 50, 50].map((w) => ({ wch: w }));
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Task");
    const t = todayStr().replace(/-/g, "").slice(2);
    XLSX.writeFile(wb, `Task_${t}.xlsx`);
  };
})();
