import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanupFixtureRoot, makeFixtureRoot } from "../helpers/fixture-root";

const header = "sessionSource,sessionMedium,sessionDefaultChannelGroup,sessions,engagedSessions,screenPageViews";
function windowFiles(week: string, periodStart: string, periodEnd: string, rows: string[], extra = {}) {
  const base = `data/ga4/snapshots/2026-${week}/referral-sources`;
  return {
    [base + ".meta.json"]: JSON.stringify({
      source: "ga4", status: "ok", countryFilter: "Japan", windowDays: 28, periodStart, periodEnd, rowCount: rows.length, ...extra,
    }),
    [base + ".csv"]: [header, ...rows].join("\n"),
  };
}

const current = windowFiles("W49", "2026-11-08", "2026-12-05", [
  "t.co,referral,Organic Social,89,65,124", "x,social,Organic Social,15,8,33",
  "not.co,referral,Referral,80,10,180", "ig,social,Organic Social,0,0,0",
]);
const overlapping = windowFiles("W48", "2026-11-01", "2026-11-28", ["x,social,Organic Social,99,90,120"]);
let root: string;
async function load(files: Record<string, string>) {
  root = makeFixtureRoot({
    posts: [
      { id: 1, platform: "x", status: "posted", posted_at: "2026-11-07T15:00:00Z" },
      { id: 2, platform: "x", status: "posted", posted_at: "2026-11-07T14:59:59Z" },
      { id: 3, platform: "x", status: "posted", posted_at: "2026-12-05T15:00:00Z" },
      { id: 4, platform: "x", status: "scheduled", posted_at: "2026-11-17T00:00:00Z" },
      { id: 5, platform: "x", status: "posted", posted_at: "2026-11-17T00:00:00Z", deleted_at: "2026-12-01" },
    ],
    stateFiles: files,
  });
  vi.stubEnv("STATS47_PROJECT_ROOT", root);
  vi.resetModules();
  return import("@/lib/server/sns-referrals");
}
afterEach(() => {
  vi.unstubAllEnvs();
  if (root) cleanupFixtureRoot(root);
});

describe("SNSからの訪問", () => {
  it("SNSの指標は媒体ごとの最新日とID欠損を表示し、過去の同一行を加算しない", async () => {
    const csv = "sns_post_id,platform,views\n";
    const report = await load({
      "data/business/domain-stances.json": JSON.stringify({ lanes: [{ domain: "channel", aim: "維持" }] }),
      "data/sns/metric-snapshots/2026-11-25/metrics.csv": csv + "1,x,12\n,instagram,1",
      "data/sns/metric-snapshots/2026-12-01/metrics.csv": csv + "6,instagram,10\n,instagram,4",
    });
    expect(report.snsContext()).toMatchObject({
      lane: { aim: "維持" },
      measurements: [
        { name: "Instagram", date: "2026-12-01", rows: 2, unlinked: 1 },
        { name: "X", date: "2026-11-25", rows: 1, unlinked: 0 },
      ],
    });
  });

  it("公開日を日本時間で区切り、UTMと参照元を合算。週の重なる記録は比較しない", async () => {
    const report = await load({
      ...current, ...overlapping,
      ...windowFiles("W45", "2026-10-11", "2026-11-07", ["x,social,Organic Social,77,40,175"]),
    });
    expect(report.snsReferrals()).toMatchObject({
      current: { media: [
        { name: "X", posts: 1, sessions: 104, engaged: 73, views: 157 },
        { name: "Instagram", posts: 0, sessions: 0 },
        { name: "Threads", sessions: null }, { name: "TikTok", sessions: null },
      ] },
      previous: { media: expect.arrayContaining([expect.objectContaining({ name: "X", posts: 1, sessions: 77 })]) },
    });
  });

  it("直前の28日がなければ比較を空にする", async () => {
    expect((await load({ ...current, ...overlapping })).snsReferrals()).toMatchObject({ previous: null });
  });

  it.each([{ countryFilter: "all" }, { status: "partial" }, { rowCount: 100 }])("不完全な計測をゼロ表示しない %o", async (meta) => {
    const files = windowFiles("W49", "2026-11-08", "2026-12-05", ["x,social,Organic Social,1,1,1"], meta);
    expect((await load({ ...files, ...overlapping })).snsReferrals()).toHaveProperty("error");
  });

  it("欠損セルをゼロと区別する", async () => {
    const files = windowFiles("W49", "2026-11-08", "2026-12-05", ["x,social,Organic Social,1,,1"]);
    expect((await load(files)).snsReferrals()).toHaveProperty("error");
  });
});

const taggedBase = 'data/ga4/snapshots/2026-W49/sns-inbound';
const taggedFiles = (extra={}) => ({
  ...current,
  [taggedBase+'.meta.json']: JSON.stringify({source:'ga4',status:'ok',countryFilter:'Japan',windowDays:28,periodStart:'2026-11-08',periodEnd:'2026-12-05',rowCount:1,...extra}),
  [taggedBase+'.csv']: 'sessionSource,sessionMedium,sessionCampaignName,sessionManualAdContent,sessions,engagedSessions,screenPageViews\nx,social,buzz-map-test,overview,3,0,5',
});
it('同期間のUTM付きリンクは媒体合計と分けて表示する',async()=>{
  expect((await load(taggedFiles())).snsReferrals()).toMatchObject({
    tagged:[{source:'x',campaign:'buzz-map-test',content:'overview',sessions:3,engaged:0,views:5}],
    current:{media:expect.arrayContaining([expect.objectContaining({name:'X',sessions:104})])},
  });
});
it('期間が異なるときにUTM集計だけを無効にする',async()=>{
  expect((await load(taggedFiles({periodStart:'2026-11-01',periodEnd:'2026-11-28'}))).snsReferrals()).toMatchObject({
    tagged:{error:expect.stringContaining('期間')},current:{periodStart:'2026-11-08'},
  });
});
