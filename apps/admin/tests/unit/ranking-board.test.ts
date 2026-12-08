import { describe, expect, it } from "vitest";

import { buildMetricRows } from "@/lib/reference-metrics";
import { aiLabel, aiPending, buildRankingRows, remediationRows, summarizeRankings, isMunicipalityOnly, prefectureStatus, type AiEntry } from "@/lib/ranking-board";
import type { MetricRow } from "@/lib/reference-metrics";

/**
 * ランキング管理画面が守る意図:
 *   - 未公開の指標も一覧に出し、公開と数え分ける (既定の buildMetricRows は公開だけのまま)
 *   - GSC に記録が無い指標・是正キューに無い指標は 0 や「最新」でなく null (記録なし) のまま残す
 *   - 「AI 解説の是正待ち」は是正キューの status が needs-regen の件数
 */
const pages = [
  { id: "ranking:a", kind: "ranking", key: "a", title: "A", href: "/ranking/a", published: true },
  { id: "ranking:b", kind: "ranking", key: "b", title: "B", href: "/ranking/b", published: true },
  { id: "ranking:c", kind: "ranking", key: "c", title: "C", href: "/ranking/c", published: false },
];
const input = { pages, externalPages: [], externalLinks: [] };

const entry = (rankingKey: string, status: string, reason: string): AiEntry => ({ rankingKey, status, reason });
const entries = [entry("a", "done", "ok"), entry("b", "needs-regen", "stale-year"), entry("c", "needs-regen", "missing")];

describe("buildMetricRows の未公開", () => {
  it("既定は公開だけ、includeUnpublished を付けると未公開も返して published で区別する", () => {
    expect(buildMetricRows(input).map((r) => r.key)).toEqual(["a", "b"]);
    const all = buildMetricRows(input, { includeUnpublished: true });
    expect(all.map((r) => [r.key, r.published])).toEqual([["a", true], ["b", true], ["c", false]]);
  });
});

describe("buildRankingRows", () => {
  const metrics = buildMetricRows(input, { includeUnpublished: true });
  const rows = buildRankingRows(metrics, (href) => (href === "/ranking/a" ? { clicks: 5, impressions: 100 } : undefined), (key) => entries.find((e) => e.rankingKey === key));

  it("GSC に載らない指標は traffic が null で、0 にしない", () => {
    expect(rows.find((r) => r.key === "a")?.traffic).toEqual({ clicks: 5, impressions: 100 });
    expect(rows.find((r) => r.key === "b")?.traffic).toBeNull();
  });

  it("是正キューに無い指標は ai が null", () => {
    const orphan = buildRankingRows(metrics, () => undefined, () => undefined);
    expect(orphan.every((r) => r.ai === null)).toBe(true);
  });

  it("是正の状態を日本語にし、needs-regen だけを是正待ちとみなす", () => {
    expect(aiLabel(entry("x", "needs-regen", "stale-year"))).toBe("年が古い");
    expect(aiLabel(entry("x", "needs-regen", "missing"))).toBe("未生成");
    expect(aiLabel(entry("x", "done", "ok"))).toBe("最新");
    expect(aiLabel(entry("x", "done", "new-reason"))).toBe("new-reason");
    expect(aiPending(entry("x", "needs-regen", "missing"))).toBe(true);
    expect(aiPending(entry("x", "done", "ok"))).toBe(false);
  });

  it("冒頭の数値: 公開と未公開を分け、クリックがあった指標と是正待ちを数える", () => {
    expect(summarizeRankings(rows, entries, true)).toMatchObject({ published: 2, unpublished: 1, withClicks: 1, aiPending: 2 });
  });

  it("GSC や是正キューが読めなかったときは 0 でなく null にする", () => {
    expect(summarizeRankings(rows, null, false)).toMatchObject({ withClicks: null, aiPending: null });
  });
});

describe("remediationRows", () => {
  const e = (rankingKey: string, status: string, reason: string, impressions?: number | null, position?: number | null): AiEntry => ({ rankingKey, status, reason, impressions, position });
  const queue = [
    e("done-1", "done", "ok", 9999, 1),
    e("low", "needs-regen", "missing", 10, 20.5),
    e("high", "needs-regen", "stale-year", 500, 4.2),
    e("none", "needs-regen", "missing", null, null),
    e("tie-b", "needs-regen", "missing", 50, 3),
    e("tie-a", "needs-regen", "odd-reason", 50, 3),
  ];

  it("是正待ち (needs-regen) だけを、表示回数の多い順に選ぶ。最新のものは表示回数が多くても入れない", () => {
    expect(remediationRows(queue, () => undefined, 10).map((r) => r.key)).toEqual(["high", "tie-a", "tie-b", "low", "none"]);
  });

  it("表示回数が同じなら key の順、記録の無いものは 0 より後ろに回し null のまま残す", () => {
    const rows = remediationRows(queue, () => undefined, 10);
    expect(rows.at(-1)).toMatchObject({ key: "none", impressions: null, position: null });
  });

  it("理由は日本語の表示名にし、知らない値はそのまま出す", () => {
    const byKey = Object.fromEntries(remediationRows(queue, () => undefined, 10).map((r) => [r.key, r.reason]));
    expect(byKey).toMatchObject({ high: "年が古い", low: "未生成", "tie-a": "odd-reason" });
  });

  it("題名は渡した対応から引き、無い指標は key を出す。件数は limit で切る", () => {
    const rows = remediationRows(queue, (k) => (k === "high" ? "高い指標" : undefined), 2);
    expect(rows.map((r) => r.title)).toEqual(["高い指標", "tie-a"]);
  });
});

/**
 * 都道府県の一覧と未公開の理由: 市区町村だけの指標は市区町村ランキングの画面へ回し、都道府県の「未公開」に混ぜない。
 * 都道府県のページを持っていた (転送・退役した) key は、市区町村の値を持っていても都道府県の側に残す。
 */
describe("都道府県の一覧と未公開の理由", () => {
  const row = (key: string, published: boolean): MetricRow => ({ key, title: key, href: `/ranking/${key}`, published, hasMunicipality: false, blogs: 0, notes: 0, posts: 0 });
  const history = { redirected: new Set(["moved"]), gone: new Set(["retired"]), municipalityKeys: new Set(["moved", "retired", "city-only", "both-live"]) };

  it("市区町村だけの指標は都道府県の一覧から外し、転送・退役した key と公開中の key は残す", () => {
    expect(isMunicipalityOnly(row("city-only", false), history)).toBe(true);
    expect(isMunicipalityOnly(row("moved", false), history)).toBe(false);
    expect(isMunicipalityOnly(row("retired", false), history)).toBe(false);
    expect(isMunicipalityOnly(row("both-live", true), history)).toBe(false);
  });

  it("公開 → 転送 → 退役 → テーマ用 → その他 の順に判定する", () => {
    expect(prefectureStatus(row("both-live", true), history)).toBe("published");
    expect(prefectureStatus(row("moved", false), history)).toBe("redirected");
    expect(prefectureStatus(row("retired", false), history)).toBe("gone");
    expect(prefectureStatus(row("theme-population-pyramid-0-4-male", false), history)).toBe("theme");
    expect(prefectureStatus(row("port-cargo", false), history)).toBe("other");
  });

  it("理由ごとの件数の合計は未公開の件数と一致し、市区町村だけの指標は数えない", () => {
    const rows = buildRankingRows([row("both-live", true), row("moved", false), row("retired", false), row("city-only", false), row("port-cargo", false)], () => undefined, () => undefined, history);
    expect(rows.map((r) => r.key)).not.toContain("city-only");
    const summary = summarizeRankings(rows, null, false);
    expect(summary).toMatchObject({ published: 1, unpublished: 3 });
    expect(summary.unpublishedByReason).toEqual({ redirected: 1, gone: 1, theme: 0, other: 1 });
  });
});
