import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { cleanupFixtureRoot, makeFixtureRoot } from "../helpers/fixture-root";

let root: string;
async function setup(stateFiles: Record<string, string>) {
  root = makeFixtureRoot({ stateFiles });
  vi.stubEnv("STATS47_PROJECT_ROOT", root);
  vi.resetModules();
  return import("@/lib/server/page-audit");
}
afterEach(() => {
  vi.unstubAllEnvs();
  if (root) cleanupFixtureRoot(root);
});

it("同じdoneでも修正後の確認と単なる非検出を区別し、詳細監査がないときも最新週を読む", async () => {
  const { readUiQueue, weeklyAudit } = await setup({
    "data/page-quality/ui-findings-queue.json": JSON.stringify({
      findings: [
        { status: "done", resolved_by: "weekly-audit", fixed_at: "2026-12-01" },
        { status: "done", resolved_by: "not-observed" },
        { status: "fixed" },
        { status: "pending", source: "agent" },
      ],
    }),
    "data/page-quality/metrics/weekly-summary.csv":
      "date,template,urls,errors,warnings\n2026-11-30,ranking,1,2,3\n2026-11-23,ranking,2,3,4",
  });
  const queue = readUiQueue();
  if ("error" in queue) throw new Error(queue.error);
  expect(Object.fromEntries(queue.counts)).toEqual({ verified: 1, absent: 1, fixed: 1, pending: 1 });
  expect(queue.rows.at(-1)?.reason).toBe("visual");
  expect(weeklyAudit()).toMatchObject({ date: "2026-11-30", rows: [{ urls: 1 }] });
});

it("公開を含む日〜土を丸ごと除外し、翌年にまたがる期間も重ねない", async () => {
  const { comparisonEnds } = await setup({});
  for (const release of ["2026-12-27", "2027-01-02"]) {
    expect(comparisonEnds(release, "2027-02-20")).toEqual({ before: "2026-12-26", after: "2027-01-30" });
  }
  expect(comparisonEnds("2027-01-02", "", true)).toEqual({ before: "2026-12-26", after: "2027-02-27" });
  expect(() => comparisonEnds("2026-02-30", "")).toThrow();
});

function measurements() {
  const files: Record<string, string> = {};
  const csv = ["week,platform,earnings,page_views"];
  for (let i = 0; i < 4; i++) {
    const week = "2026-W" + (46 + i);
    const periodStart = ["2026-11-08", "2026-11-15", "2026-11-22", "2026-11-29"][i];
    const periodEnd = ["2026-11-14", "2026-11-21", "2026-11-28", "2026-12-05"][i];
    files[`data/adsense/snapshots/${week}/manifest.json`] = JSON.stringify({
      jobs: {
        devices: {
          rowCount: 2,
          windowDays: 7,
          status: "complete",
          periodStart,
          periodEnd,
          isFinalized: true,
          source: "adsense-management-api-v2",
          currencyCode: "JPY",
        },
      },
    });
    csv.push(`${week},Desktop,${i},${100 + i}`, `${week},Tablets,100,50`);
  }
  files["data/adsense/history-devices.csv"] = csv.join("\n");
  const base = "data/ga4/snapshots/2026-W49/";
  const meta = {
    source: "ga4",
    status: "ok",
    windowDays: 28,
    countryFilter: "Japan",
    rowCount: 1,
    periodStart: "2026-11-08",
    periodEnd: "2026-12-05",
  };
  files[base + "interactions.meta.json"] = JSON.stringify(meta);
  files[base + "interactions.csv"] = "ui_action,contentGroup,eventCount\nyear_change,ranking,7";
  files[base + "content-group.meta.json"] = JSON.stringify(meta);
  files[base + "content-group.csv"] = "contentGroup,screenPageViews\nranking,200";
  files[base + "internal-transitions.meta.json"] = JSON.stringify({ ...meta, periodStart: "2026-11-01" });
  files[base + "internal-transitions.csv"] = "pageViews\n99";
  return files;
}

it("端末の収益・PVは同一の4週、操作の分母は国内GA4のみ。期間の違う内部遷移は除外", async () => {
  const { auditImpact } = await setup(measurements());
  expect(auditImpact("", "Desktop")).toMatchObject({
    before: { start: "2026-10-11", end: "2026-11-07", totals: null },
    after: { totals: { yen: 6, pv: 406 }, actionsPer1000: 35, transitions: undefined },
  });
});

it("画面の種類ごとにGA4の分子・分母をそろえ、対象のない画面は0回としない", async () => {
  const { auditImpact } = await setup(measurements());
  expect(auditImpact("", "Desktop", "ranking")).toMatchObject({ after: { actions: 7, pv: 200, actionsPer1000: 35 } });
  expect(auditImpact("", "Desktop", "blog")).toMatchObject({
    after: { actions: undefined, pv: undefined, actionsPer1000: null, totals: { yen: 6 } },
  });
});

it("0円は観測、空欄や重複は欠測とし、部分的な総額を表示しない", async () => {
  const files = measurements();
  const csv = "data/adsense/history-devices.csv";
  files[csv] = files[csv].replace("Desktop,1,101", "Desktop,,101") + "\n2026-W48,Desktop,2,102";
  const { auditImpact } = await setup(files);
  const result = auditImpact("", "Desktop");
  if ("error" in result) throw new Error(result.error);
  expect(result.after.totals).toBeNull();
  expect(result.after.weekly.map((w) => w.values?.yen)).toEqual([0, undefined, undefined, 3]);
});

it("詳細監査ファイルがなくても比較画面は端末と対象を分けて表示し、RPMは4週の合計から計算", async () => {
  await setup(measurements());
  const { default: AuditPage } = await import("@/app/site/page-audit/page");
  const page = await AuditPage({ searchParams: Promise.resolve({ tab: "impact", platform: "Desktop", group: "ranking" }) });
  const html = renderToStaticMarkup(page);
  expect(html).toContain("AdSense · 全画面 · パソコン");
  expect(html).toContain("GA4 · 都道府県ランキング · 日本国内の全端末");
  expect(html).toContain("14.8");
  expect(html).toContain("年を変更");
  expect(html).toContain("/strategy/effects");
});

it("テーマでグラフに加えた指標は記事リンクと区別し、画面別に数える", async () => {
  const files = measurements();
  const base = "data/ga4/snapshots/2026-W49/";
  files[base + "theme-navigation.meta.json"] = JSON.stringify({
    ...JSON.parse(files[base + "interactions.meta.json"]), rowCount: 3,
  });
  files[base + "theme-navigation.csv"] = [
    "pagePath,nav_surface,eventCount",
    "/themes/population-dynamics,theme_kpi_switcher,8",
    "/areas/13000/population-dynamics,theme_kpi_switcher,3",
    "/themes/population-dynamics,theme_blog,5",
  ].join("\n");
  const { auditImpact } = await setup(files);
  expect(auditImpact("", "", "theme")).toMatchObject({ after: { metricSwitches: 8 } });
  expect(auditImpact("", "", "area_theme")).toMatchObject({ after: { metricSwitches: 3 } });
  expect(auditImpact("", "", "ranking")).toMatchObject({ after: { metricSwitches: undefined } });
});

it("地域選択と地図の詳細表示を合計し、同じ対象の国内PVで割る", async () => {
  const files = measurements();
  const base = "data/ga4/snapshots/2026-W49/interactions";
  files[base + ".meta.json"] = JSON.stringify({ ...JSON.parse(files[base + ".meta.json"]), rowCount: 3 });
  files[base + ".csv"] = [
    "ui_action,ui_target,contentGroup,eventCount",
    "detail_open,search,ranking,3",
    "detail_open,map,ranking,5",
    "year_change,chart,ranking,2",
  ].join("\n");
  const { auditImpact } = await setup(files);
  expect(auditImpact("", "Desktop", "ranking")).toMatchObject({
    before: { opensPer1000: null }, after: { opensPer1000: 40, actionsPer1000: 50 },
  });
});
