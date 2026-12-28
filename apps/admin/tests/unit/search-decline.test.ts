import { describe, expect, it } from "vitest";

import { buildDeclineRows, comparableError, decisionIndex, declineFlags, declineHref, filterDecline, findInRecord, nextStep, parseDeclineState, plainText, relatedCards, settling, shortName, sortDecline, statusOf, type SearchRecord } from "@/lib/search-decline";

const rec = (clicks: number, impressions: number, position: number | null = 5): SearchRecord => ({ clicks, impressions, position });
const none = { before: null, after: null };
const info = (p: string) => ({ title: p, surface: "記事", published: true });

describe("減り方の判別", () => {
  it("表示減・順位低下・CTR 低下・着地後の失速を別々に判別する", () => {
    expect(declineFlags({ before: rec(10, 200), after: rec(8, 160) }, none)).toEqual(["impressions"]);
    expect(declineFlags({ before: rec(10, 200, 5), after: rec(10, 200, 7) }, none)).toEqual(["position"]);
    expect(declineFlags({ before: rec(10, 200), after: rec(8, 200) }, none)).toEqual(["ctr"]);
    expect(declineFlags({ before: rec(10, 200), after: rec(10, 200) }, { before: { sessions: 40, pagesPerSession: 3.85 }, after: { sessions: 35, pagesPerSession: 2.41 } })).toEqual(["landing"]);
  });

  it("標本が小さいページの揺れを減少と呼ばない", () => {
    expect(declineFlags({ before: rec(3, 99, 2), after: rec(0, 10, 30) }, { before: { sessions: 29, pagesPerSession: 5 }, after: { sessions: 40, pagesPerSession: 1 } })).toEqual([]);
  });

  it("片方の記録が無いページは計測不足で、0 になったとは扱わない", () => {
    const [row] = buildDeclineRows({ before: new Map([["/blog/a", rec(9, 500)]]), after: new Map() }, none, info);
    expect(row.flags).toEqual(["unmeasured"]);
    expect(row.clickDelta).toBeNull();
    const [zero] = buildDeclineRows({ before: new Map([["/blog/a", rec(9, 500)]]), after: new Map([["/blog/a", rec(0, 0, null)]]) }, none, info);
    expect(zero.flags).toEqual(["impressions"]);
    expect(zero.clickDelta).toBe(-9);
  });

  it("重なる期間と長さの違う期間は比べない", () => {
    const w = (periodStart: string, periodEnd: string, windowDays = 28) => ({ periodStart, periodEnd, windowDays });
    expect(comparableError(w("2026-10-16", "2026-11-12"), w("2026-11-13", "2026-12-10"))).toBeNull();
    expect(comparableError(w("2026-10-23", "2026-11-19"), w("2026-11-13", "2026-12-10"))).toContain("重なる");
    expect(comparableError(w("2026-11-06", "2026-11-12", 7), w("2026-11-13", "2026-12-10"))).toContain("日数");
  });
});

describe("期間・地域・URL の復元", () => {
  it("リンクにした状態を開き直すと同じ状態に戻る", () => {
    const state = parseDeclineState({ before: "2026-W46", after: "2026-W50", flag: "landing", region: "23000", surface: "県内市区町村ランキング", q: "製造品 出荷", sort: "due", p: "3", url: "/municipalities/ranking/manufacturing-shipment-amount/23000" });
    const params = Object.fromEntries(new URL(declineHref(state), "http://x").searchParams);
    expect(params.tab).toBe("decline");
    expect(parseDeclineState(params)).toEqual(state);
  });

  it("詳細を開いて戻っても期間・地域・ページ位置を保ち、絞り込みを変えたら先頭へ戻る", () => {
    const state = parseDeclineState({ before: "2026-W46", region: "23000", p: "3" });
    const back = declineHref({ ...state, url: "/blog/a" }, { url: null });
    expect(back).toBe("/site/page-audit?tab=decline&before=2026-W46&region=23000&p=3");
    expect(declineHref(state, { flag: "ctr" })).not.toContain("p=3");
  });

  it("壊れた値は既定に戻す", () => {
    expect(parseDeclineState({ before: "../x", flag: "toString", status: "toString", region: "abc", sort: "x", p: "-2", url: "//evil.example" })).toEqual({ before: null, after: null, flag: null, status: null, region: null, surface: null, q: "", sort: "impact", page: 1, url: null });
  });

  it("地域は県内版だけ、national は県を持たないページだけに絞る", () => {
    const rows = buildDeclineRows({ before: new Map([["/r/a", rec(1, 1)], ["/r/a/23000", rec(1, 1)]]), after: null }, none, info);
    const base = { flag: null, surface: null, q: "" };
    expect(filterDecline(rows, { ...base, region: "23000" }).map((r) => r.path)).toEqual(["/r/a/23000"]);
    expect(filterDecline(rows, { ...base, region: "national" }).map((r) => r.path)).toEqual(["/r/a"]);
  });
});

describe("並べ替え", () => {
  it("比べられない行を、減りの大きい行より前に出さない", () => {
    const rows = buildDeclineRows({ before: new Map([["/a", rec(50, 900)], ["/b", rec(9, 100)], ["/c", rec(9, 100)]]), after: new Map([["/b", rec(1, 90)], ["/c", rec(5, 90)]]) }, none, info);
    expect(sortDecline(rows, "impact").map((r) => r.path)).toEqual(["/b", "/c", "/a"]);
    expect(sortDecline(rows, "due", (r) => (r.path === "/c" ? "2026-12-26" : null)).map((r) => r.path)).toEqual(["/c", "/b", "/a"]);
  });
});

describe("過去の判断と原票の逆引き", () => {
  const md = "本文 /ranking/a-b\n\n| URL | 処置 | 対照 |\n|---|---|---|\n| /ranking/a | 年を更新 | /ranking/z |\n| /ranking/a-b | 維持 | /ranking/a |\n";

  it("記録の表からその URL の行だけを見出し付きで読み、対照としてだけ出る行を混ぜない", () => {
    expect(findInRecord(md, "/ranking/a")).toEqual([{ cells: [{ label: "URL", value: "/ranking/a" }, { label: "処置", value: "年を更新" }, { label: "対照", value: "/ranking/z" }] }]);
    expect(findInRecord(md, "/ranking")).toEqual([]);
    expect(findInRecord("https://stats47.jp/ranking/a を直した", "/ranking/a")).toEqual([{ cells: [] }]);
  });

  it("関係する原票を、指標キーか指標名で引き、期日の近い順に並べる", () => {
    const card = (id: string, title: string, body: string, due: string | null) => ({ id, title, body, due });
    const cards = [card("LATE", "別件", "`manufacturing-shipment-amount` を確認", "2027-01-04"), card("NEAR", "製造品出荷額の全国表を直す", "", "2026-12-26"), card("OTHER", "食料品", "food-manufacturing-shipment-amount", "2026-12-25")];
    const hits = relatedCards(cards, "/municipalities/ranking/manufacturing-shipment-amount/23000", "愛知県内の製造品出荷額等（総額）の市区町村ランキング");
    expect(hits.map((h) => [h.card.id, h.by])).toEqual([["NEAR", "name"], ["LATE", "url"]]);
  });

  it("記録の行を、印を外した 1 行で読む", () => {
    expect(plainText("**維持**。[提案](https://example.com)の`key`")).toBe("維持。提案のkey");
    expect(plainText("あいうえお", 3)).toBe("あいう…");
  });

  it("短い指標名では引かない (「人口」で全部の原票が当たるのを防ぐ)", () => {
    expect(shortName("人口の市区町村ランキング")).toBeNull();
    expect(shortName("製造品出荷額等（総額）の市区町村ランキング")).toBe("製造品出荷額");
  });
});

describe("対応の状況", () => {
  const loss = { date: "2026-12-25", body: "|パス|クリック|処置と理由|\n|---|---:|---|\n|/blog/a|450→80|12/23更新（#1481）。1/24の判定まで変更しない|\n\n|パス|処置|根拠|\n|---|---|---|\n|/ranking/b|変更しない（需要・季節を照合）|x|\n|/ranking/c|年を更新|x|" };
  const ctr = { date: "2026-12-26", body: "|#|URL|判定|理由|\n|---:|---|---|---|\n|1|`/blog/a`|見送り|x|\n|2|`/ranking/c`|見送り|x|\n\n|#|URL|仮説|変更|\n|---|---|---|---|\n|3|`/blog/d`|x|題に首位を追加|\n\n本文で /blog/e に触れる" };
  const index = decisionIndex([loss, ctr]);
  const at = (path: string, today = "2026-12-29") => statusOf(index.get(path) ?? [], today);

  it("更新済みのページは、別の点検の「見送り」が後にあっても判定日まで判定待ちにする", () => {
    expect(at("/blog/a")).toMatchObject({ state: "waiting", decision: { until: "2027-01-24" } });
    expect(at("/blog/a", "2027-01-24").state).toBe("waiting");
  });

  it("判定日を過ぎたら未対応へ戻し、見直すことを示す", () => {
    const status = at("/blog/a", "2027-01-25");
    expect(status).toMatchObject({ state: "todo", expired: true });
    expect(nextStep({ flags: ["impressions"] }, status)).toContain("見直す");
  });

  it("変えないと決めたページは様子見、残った作業は未対応、変えたページは判定待ち", () => {
    expect(at("/ranking/b").state).toBe("watch");
    expect(at("/ranking/c")).toMatchObject({ state: "todo", decision: { text: "年を更新" } });
    expect(at("/blog/d").state).toBe("waiting");
  });

  it("本文で触れただけ・記録の無いページは未対応で、減り方ごとの確かめ方を出す", () => {
    expect(at("/blog/e")).toEqual({ state: "todo", decision: null, expired: false });
    expect(nextStep({ flags: ["ctr"] }, at("/blog/e"))).toContain("題と冒頭");
  });

  it("日付の無い判断は 28 日で見直しに戻す", () => {
    expect(at("/ranking/b", "2027-01-22").state).toBe("watch");
    expect(at("/ranking/b", "2027-01-23").state).toBe("todo");
  });

  it("状況の絞り込みはリンクから復元でき、知らない値は無視する", () => {
    const state = parseDeclineState({ status: "todo" });
    expect(declineHref(state)).toContain("status=todo");
    expect(parseDeclineState({ status: "x" }).status).toBeNull();
  });

  it("公開・更新から 28 日の記事は、記録に残った作業があっても判定待ち。過ぎた記事は見直しに出さない", () => {
    const today = "2026-12-29";
    const wait = settling({ publishedAt: "2026-03-27", updatedAt: "2026-12-26" }, today);
    expect(wait).toEqual({ state: "waiting", text: "2026-12-26 に更新。2027-01-23 から見る", until: "2027-01-22" });
    expect(statusOf([...(index.get("/ranking/c") ?? []), wait!], today).state).toBe("waiting");
    expect(settling({ publishedAt: "2026-12-28" }, today)?.text).toContain("公開");
    expect(settling({ publishedAt: "2026-03-27", updatedAt: "2026-12-01" }, today)).toBeNull();
    expect(settling({}, today)).toBeNull();
  });
});
