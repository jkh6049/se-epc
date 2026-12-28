// 빌드 마지막 단계: 기존 대시보드를 사이트 첫 화면(/)으로 복사 + 로고·파비콘(legacy/public) 복사
import fs from "node:fs";

fs.mkdirSync("dist", { recursive: true });
for (const f of ["index.html", "live.js", "ui.js", "chart.js", "mgr.js", "pnl.js", "bsim.js", "tariff.js", "gsim.js", "deal.js", "sales.js", "report.js", "admin.js", "input.js", "team.js", "tasktbl.js", "acct.js", "land.js", "guide.js", "ovctl.js", "dsite.js", "step.js", "dsn.js", "focus.js", "struct.js", "ovlist.js", "gate.js", "dsxl.js", "gov.js"]) fs.copyFileSync(`legacy/${f}`, `dist/${f}`);
fs.cpSync("legacy/public", "dist", { recursive: true });
fs.writeFileSync("dist/robots.txt", "User-agent: *\nDisallow: /\n");
console.log("legacy → dist 복사 완료");
