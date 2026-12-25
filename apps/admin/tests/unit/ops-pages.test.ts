import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { cleanupFixtureRoot, makeFixtureRoot } from "../helpers/fixture-root";

/**
 * 管理ページのサーバー層 (ads / revenue / quality / workflows / claude-usage / agent-memory)。
 *
 * ★各モジュールで必ず 2 方向を見る:
 *   ①正常系の集計値が意図どおりか ②ファイル欠損で throw せず {error} に畳むか。
 *   ②が落ちると、cron が生成していない state 1 つで画面全体が 500 になる。
 * ★巨大 JSON を raw のまま返していないことも固定する (返り値の肥大を防ぐ)。
 */

const OPERATIONS = JSON.stringify({
  schemaVersion: 2,
  generatedAt: "2026-08-16T13:30:52.636Z",
  freshness: { inventoryDays: 0, ga4Days: 1 },
  measurementGate: { status: "blocked", reasons: ["ga4-variant-dimension-missing"] },
  publishGate: { status: "ready", reasons: [] },
  coverage: { gapVerticals: ["ict"], thinVerticals: [] },
  directPlacements: { total: 2, orphaned: [], missingDisclosure: [] },
  experiments: {
    active: [
      {
        experimentId: "exp-a",
        kind: "code",
        startedAt: "2026-08-04",
        daysElapsed: 12,
        sampleReached: false,
        status: "collecting",
        variants: [{ variantId: "text", impressions: 10, clicks: 1, ctr: 0.1 }],
      },
    ],
    readyToDecide: [{ experimentId: "exp-b", kind: "creative", variants: [] }],
    invalid: [],
    inconclusive: [],
    closed: [],
  },
  recommendedActions: [{ id: "fix-gate", reason: "why", command: "cmd" }],
  ga4Totals: { impressions: 12020, clicks: 3, ctr: 0.00025 },
});

const INVENTORY = JSON.stringify({
  generatedAt: "2026-08-16T12:00:00.000Z",
  totals: { entries: 260, active: 260, uniqueAdvertisers: 160 },
  byVertical: { travel: 51, labor: 50 },
  byAdType: { banner: 138, text: 122 },
  coverage: { verticalsCovered: 9, verticalsTotal: 10, gapVerticals: ["ict"], thinVerticals: [] },
  sizeViolations: [{ id: "x", size: "728x90" }],
});

/** entries が 3 件だけの縮小版。raw を返していないことの検証に使う */
const A8_CATALOG = JSON.stringify({
  entries: {
    p1: { programId: "p1", status: "approved", name: "A" },
    p2: { programId: "p2", status: "approved", name: "B" },
    p3: { programId: "p3", status: "candidate", name: "C" },
  },
});

const GA4 = JSON.stringify({
  date: "2026-08-16",
  days: 28,
  totals: { impressions: 100, clicks: 2, ctr: 0.02 },
  quality: { unsetVerticalRatio: 0 },
  hasVariantBreakdown: false,
  rows: [
    { ad_id: "a", affiliate_vertical: "travel", link_position: "blog-bottom", impressions: 60, clicks: 2 },
    { ad_id: "b", affiliate_vertical: "labor", link_position: "sidebar", impressions: 40, clicks: 0 },
  ],
});

async function load(root: string, mod: string) {
  process.env.STATS47_PROJECT_ROOT = root;
  vi.resetModules();
  return import(mod);
}

afterEach(() => {
  delete process.env.STATS47_PROJECT_ROOT;
});

describe("ads server", () => {
  let root: string;
  afterEach(() => root && cleanupFixtureRoot(root));

  it("集約 state・在庫・GA4 を読み、実験を bucket 付きで平坦化する", async () => {
    root = makeFixtureRoot({
      stateFiles: {
        "data/affiliate/affiliate-operations-latest.json": OPERATIONS,
        "data/affiliate/inventory-latest.json": INVENTORY,
        "data/affiliate/ga4-affiliate-2026-08-16.json": GA4,
      },
    });
    const { adsSummary } = await load(root, "@/lib/server/ads");
    const d = adsSummary();

    expect(d.operations).toMatchObject({
      measurementGate: { status: "blocked" },
      publishGate: { status: "ready" },
    });
    expect(d.operations.experiments.map((e: any) => [e.experimentId, e.bucket])).toEqual([
      ["exp-a", "active"],
      ["exp-b", "readyToDecide"],
    ]);
    expect(d.inventory).toMatchObject({ totals: { entries: 260, uniqueAdvertisers: 160 } });
    // オブジェクト → 降順の配列に畳んでいる
    expect(d.inventory.byVertical[0]).toEqual({ vertical: "travel", count: 51 });
    // GA4 は行を vertical / position で集計する
    expect(d.ga4.byVertical[0]).toMatchObject({ vertical: "travel", impressions: 60, clicks: 2 });
    expect(d.ga4.byPosition.map((r: any) => r.position)).toEqual(["blog-bottom", "sidebar"]);
  });

  it("★巨大カタログは件数と status 内訳だけ返す (raw entries を渡さない)", async () => {
    root = makeFixtureRoot({
      stateFiles: {
        "data/affiliate/affiliate-operations-latest.json": OPERATIONS,
        "data/affiliate/inventory-latest.json": INVENTORY,
        "data/affiliate/ga4-affiliate-2026-08-16.json": GA4,
        "data/affiliate/a8-catalog.json": A8_CATALOG,
      },
    });
    const { adsSummary } = await load(root, "@/lib/server/ads");
    const d = adsSummary();

    expect(d.catalogs).toEqual([
      {
        file: "a8-catalog.json",
        total: 3,
        byStatus: [
          { status: "approved", count: 2 },
          { status: "candidate", count: 1 },
        ],
      },
    ]);
    // 返り値のどこにも個々の program 名が出てこない
    expect(JSON.stringify(d.catalogs)).not.toContain("programId");
  });

  it("state が 1 つも無くても throw せず {error} に畳む", async () => {
    root = makeFixtureRoot({});
    const { adsSummary } = await load(root, "@/lib/server/ads");
    const d = adsSummary();
    for (const k of ["operations", "inventory", "compliance", "ga4"] as const) {
      expect(d[k]).toHaveProperty("error");
    }
  });
});

describe("revenue server", () => {
  let root: string;
  afterEach(() => root && cleanupFixtureRoot(root));

  const HISTORY = "week,earnings,page_views,rpm,clicks,ctr\n2026-W32,100,1000,100,10,0.01\n2026-W33,120,1100,109,12,0.011\n";

  it("週次 CSV を新しい順に返す", async () => {
    root = makeFixtureRoot({
      stateFiles: { "data/adsense/history.csv": HISTORY },
    });
    const { revenueSummary } = await load(root, "@/lib/server/revenue");
    const d = revenueSummary();
    expect(d.adsense.weeks.map((w: any) => w.week)).toEqual(["2026-W33", "2026-W32"]);
    expect(d.adsense.columns).toContain("earnings");
  });

  it("★計測できないチャネルを unmeasured として明示する (0 円にしない)", async () => {
    root = makeFixtureRoot({ stateFiles: {} });
    const { revenueSummary } = await load(root, "@/lib/server/revenue");
    const d = revenueSummary();

    const unmeasured = d.coverage.filter((c: any) => c.state === "unmeasured").map(
      (c: any) => c.channel,
    );
    // 週次 CSV が無いので AdSense も計測中と見なさない (CONTENT-FOLLOWUP-01)
    expect(unmeasured).toEqual(["AdSense", "アフィリエイト", "Kindle (KDP)", "note"]);
    // 金額 0 を返していない (CSV が無ければ error に畳む)
    expect(d.adsense).toHaveProperty("error");
  });
});

describe("quality server", () => {
  let root: string;
  afterEach(() => root && cleanupFixtureRoot(root));

  it("キューごとに欠陥数と鮮度を出し、未生成は exists:false で返す", async () => {
    root = makeFixtureRoot({
      stateFiles: {
        "data/blog/svg-lineage-queue.json": JSON.stringify({
          generatedAt: "2026-08-10T00:00:00.000Z",
          total: 1080,
          byStatus: { both: 974, jsonOnly: 0, neither: 106 },
        }),
        "data/blog/internal-link-audit.json": JSON.stringify({ generatedAt: "2026-12-11T00:00:00.000Z", articles: 974, totalLinks: 10, byType: {} }),
        "data/site/url-audit.json": JSON.stringify({ generatedAt: "2026-12-25T00:00:00.000Z", totals: { total: 5, ok: 5, fix: 0, unverified: 0 }, byType: { blog: { total: 1045 } } }),
      },
    });
    // テーマカタログの完全性監査は本物の 56 テーマを毎回検証して 15 秒を超えることがあった (2026-10-09 実測)。
    // このテストはキューの集計を見るので、監査は固定値に差し替える (監査そのものは catalog-audit のテストが見る)。
    vi.doMock("@/lib/server/catalog-audit", () => ({
      catalogAuditSummary: () => ({ themeCount: 56, totalErrorCount: 0, totalWarnCount: 0, harmThemes: [] }),
    }));
    const { qualitySummary } = await load(root, "@/lib/server/quality");
    const d = qualitySummary();

    const svg = d.queues.find((q: any) => q.key === "svg-lineage");
    expect(svg).toMatchObject({ exists: true, total: 1080, defects: 106 });
    // 撒いていないキューは存在しないと分かる形で返る (throw しない)
    expect(d.queues.filter((q: any) => !q.exists).length).toBeGreaterThan(0);
    expect(d.queuesWithDefects).toBe(1);
    // 監査の後に増えた記事を「調べて異常なし」と読まないよう、記録と現行の記事数を並べる
    expect(d.queues.find((q: any) => q.key === "internal-link").articles).toEqual({ recorded: 974, current: 1045 });
    expect(svg.articles).toBeNull();
    // 担当の無い監査は作り直されずに古くなるので、全キューが担当を持つ
    expect(d.queues.every((q: any) => q.owner)).toBe(true);
    vi.doUnmock("@/lib/server/catalog-audit");
  });
});

describe("workflows server (.local/ci/workflows.json)", () => {
  let root: string;
  afterEach(() => root && cleanupFixtureRoot(root));

  const entry = (file: string, health?: Record<string, unknown>) => ({
    file,
    name: file,
    purpose: null,
    triggers: ["schedule"],
    schedules: [{ cron: "0 0 * * *", jst: "毎日 09:00" }],
    state: "active",
    runs: [],
    last: null,
    lastSuccessAt: null,
    failureStreak: 0,
    successRate: null,
    inspected: 0,
    ...(health ? { health } : {}),
  });

  it("手元の写し .local/ci/workflows.json を読み、cron の健全性は health から区分と理由にする", async () => {
    root = makeFixtureRoot({
      stateFiles: {
        [".local/ci/workflows.json"]: JSON.stringify({
          generatedAt: "2026-12-03T00:00:00.000Z",
          perWorkflow: 10,
          scheduleRuns: 12,
          minStreak: 2,
          errors: [],
          workflows: [
            entry("ok.yml", { unhealthy: false, failureStreak: 0, runsInspected: 12, schedule: null }),
            entry("bad.yml", { unhealthy: true, failureStreak: 3, runsInspected: 12, schedule: null }),
            entry("stale.yml", { unhealthy: true, failureStreak: 0, runsInspected: 5, schedule: { code: "scheduled_run_stale" } }),
            entry("nofetch.yml"),
            { ...entry("manual.yml"), schedules: [] },
          ],
        }),
      },
    });
    const { workflowCatalog, healthState, healthReason } = await load(root, "@/lib/server/workflows");
    const v = workflowCatalog();
    const byFile = (f: string) => v.workflows.find((w: any) => w.file === f);

    expect(v.workflows.map((w: any) => healthState(w))).toEqual(["healthy", "unhealthy", "unhealthy", "unknown", "unknown"]);
    expect(healthReason(byFile("bad.yml"), 2)).toContain("3 回連続で失敗");
    expect(healthReason(byFile("stale.yml"), 2)).toContain("予定の枠に定期実行が起動していない");
    expect(healthReason(byFile("ok.yml"), 2)).toContain("12 回");
    // 取得に失敗した cron は健全とは言わない。cron が無いものは判定の対象外と言い分ける
    expect(healthReason(byFile("nofetch.yml"), 2)).toContain("取得に失敗");
    expect(healthReason(byFile("manual.yml"), 2)).toContain("定期実行が無い");
  });

  it("まだ書かれていなければ null (画面は実行コマンドを案内する)、壊れた JSON は {error} に畳む", async () => {
    root = makeFixtureRoot({});
    const missing = await load(root, "@/lib/server/workflows");
    expect(missing.workflowCatalog()).toBeNull();
    cleanupFixtureRoot(root);
    root = makeFixtureRoot({ stateFiles: { [".local/ci/workflows.json"]: "{" } });
    const broken = await load(root, "@/lib/server/workflows");
    expect(broken.workflowCatalog()).toHaveProperty("error");
  });
});

describe("r2Freshness (quality server)", () => {
  let root: string;
  // quality は本物のテーマカタログの監査も読み込み、Windows ではそれだけで 120 秒を超える (2026-12-25 実測)。ここでは使わない
  beforeEach(() => {
    vi.doMock("@/lib/server/catalog-audit", () => ({ catalogAuditSummary: () => ({}) }));
  });
  afterEach(() => {
    vi.doUnmock("@/lib/server/catalog-audit");
    if (root) cleanupFixtureRoot(root);
  });

  it("fresh 以外は鮮度切れに数える (読めなかった key を健全と混同しない)", async () => {
    root = makeFixtureRoot({
      stateFiles: {
        [datasetPath("ci.health")]: JSON.stringify({
          generatedAt: "2026-12-03T00:00:00.000Z",
          results: [
            { key: "a.json", status: "fresh", ageDays: 1, maxAgeDays: 14, why: "A の書き手" },
            { key: "b.json", status: "stale", ageDays: 30, maxAgeDays: 14 },
            { key: "c.json", error: "HTTP 404", ageDays: null, maxAgeDays: 10 },
          ],
        }),
      },
    });
    const { r2Freshness } = await load(root, "@/lib/server/quality");
    const d = r2Freshness();
    expect(d.problemCount).toBe(2);
    expect(d.rows.map((r: any) => r.status)).toEqual(["fresh", "stale", "error"]);
    expect(d.rows[0].why).toBe("A の書き手");
  });

  it("ファイルが無くても throw せず {error} に畳む", async () => {
    root = makeFixtureRoot({});
    const { r2Freshness } = await load(root, "@/lib/server/quality");
    expect(r2Freshness()).toHaveProperty("error");
  });
});

describe("claude-usage server", () => {
  let root: string;
  afterEach(() => root && cleanupFixtureRoot(root));

  it("history.csv を新しい順の run と日次の推移 (古い順) にする", async () => {
    root = makeFixtureRoot({
      stateFiles: {
        [`${datasetDir("claude.usage")}/history.csv`]: [
          "date,workflow,run_id,limit,items,turns,duration_ms,cost_usd,is_error",
          "2026-12-01,blog,1,1,1,3,60000,1.234,0",
          "2026-12-01,ai-content,2,5,4,3,120000,2.005,1",
          "2026-12-02,blog,3,1,0,3,60000,,0",
        ].join("\n"),
      },
    });
    const { claudeUsage } = await load(root, "@/lib/server/claude-usage");
    const d = claudeUsage();
    expect(d.runs.map((r: any) => r.date)).toEqual(["2026-12-02", "2026-12-01", "2026-12-01"]);
    // 費用が空の run は 0 と区別して null で持ち、日次の合計には 0 として足す
    expect(d.runs[0].costUsd).toBeNull();
    expect(d.runs[1].isError).toBe(true);
    expect(d.daily).toEqual([
      { date: "2026-12-01", cost: 3.24, items: 5, runs: 2 },
      { date: "2026-12-02", cost: 0, items: 0, runs: 1 },
    ]);
  });

  it("history.csv が無ければ {error} に畳む", async () => {
    root = makeFixtureRoot({});
    const { claudeUsage } = await load(root, "@/lib/server/claude-usage");
    expect(claudeUsage()).toHaveProperty("error");
  });
});

describe("agent-memory server", () => {
  let root: string;
  afterEach(() => root && cleanupFixtureRoot(root));

  it("記憶は frontmatter だけ読む (本文・索引の MEMORY は読まない)", async () => {
    root = makeFixtureRoot({
      stateFiles: {
        [`${datasetDir("agent.memory")}/alpha.md`]:
          "---\nname: alpha\ndescription: A の記憶\nmetadata:\n  type: project\n---\n\n" + "本文".repeat(5000),
        [`${datasetDir("agent.memory")}/MEMORY.md`]: "---\nname: MEMORY\n---\n索引",
      },
    });
    const { agentMemories } = await load(root, "@/lib/server/agent-memory");
    const d = agentMemories();
    expect(d).toEqual([expect.objectContaining({ name: "alpha", description: "A の記憶" })]);
    // 本文は読み込んでいない (description は frontmatter 由来で 200 字以内)
    expect(d[0].description.length).toBeLessThanOrEqual(200);
    expect(JSON.stringify(d)).not.toContain("本文本文");
  });

  it("記憶の置き場が無ければ空の一覧", async () => {
    root = makeFixtureRoot({});
    const { agentMemories } = await load(root, "@/lib/server/agent-memory");
    expect(agentMemories()).toEqual([]);
  });
});
