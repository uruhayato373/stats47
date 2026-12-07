import { describe, expect, it } from "vitest";

import { BULK_DAY_MIN, buildBlogRows, monthCount, monthlyTarget, pendingCount, publishedPerMonth, UNCLASSIFIED_TYPE, type BlogArticle } from "@/lib/blog-board";

/**
 * ブログ管理画面が守る意図:
 *   - 公開日が 1 日に大量に付いた月 (一括の移行) は、本数を実態として出さない
 *   - 公開でない記事は公開本数に数えない
 *   - GSC に記録が無い記事は 0 でなく null (記録なし) のまま、型が決まらない記事は未分類に残す
 */

const art = (slug: string, publishedAt: string | undefined, status: BlogArticle["status"] = "published"): BlogArticle => ({ slug, title: slug, status, publishedAt });
const many = (prefix: string, date: string, n: number) => Array.from({ length: n }, (_, i) => art(`${prefix}${i}`, date));

describe("publishedPerMonth", () => {
  it("月ごとに公開状態の記事だけを数え、古い月から並べる", () => {
    const rows = publishedPerMonth([art("a", "2026-11-02"), art("b", "2026-10-30"), art("c", "2026-11-09"), art("d", "2026-11-09", "gone"), art("e", undefined)]);
    expect(rows.map((r) => [r.month, r.count])).toEqual([["2026-10", 1], ["2026-11", 2]]);
  });

  it("1 日に一括の本数以上ある月は信頼できないと判定し、その日を記録する", () => {
    const [m] = publishedPerMonth([...many("x", "2026-11-04", BULK_DAY_MIN), art("y", "2026-11-05")]);
    expect(m.reliable).toBe(false);
    expect(m.bulkDays).toEqual([{ date: "2026-11-04", count: BULK_DAY_MIN }]);
    expect(m.count).toBe(BULK_DAY_MIN + 1);
  });

  it("一括の本数に 1 本足りない日だけの月は信頼できる", () => {
    const [m] = publishedPerMonth(many("x", "2026-11-04", BULK_DAY_MIN - 1));
    expect(m.reliable).toBe(true);
  });
});

describe("monthCount", () => {
  it("公開日が 1 本も無い月は 0 本で信頼できる", () => {
    expect(monthCount([art("a", "2026-10-01")], "2026-12")).toEqual({ month: "2026-12", count: 0, bulkDays: [], reliable: true });
  });
});

describe("monthlyTarget", () => {
  it("幅のある値は下限と上限に分けて合計する", () => {
    expect(monthlyTarget({ B: 7, A: 5, C_E: "1-2" })).toEqual({ min: 13, max: 14 });
  });
});

describe("buildBlogRows", () => {
  it("型が決まらない記事は未分類、記録の無い記事のクリックは null にする", () => {
    const rows = buildBlogRows(
      [art("a", "2026-11-02"), art("b", "2026-11-03")],
      (slug) => (slug === "a" ? "type:paper" : null),
      (slug) => (slug === "a" ? { clicks: 0, impressions: 5 } : undefined),
    );
    expect(rows[0]).toMatchObject({ type: "type:paper", traffic: { clicks: 0, impressions: 5 } });
    expect(rows[1]).toMatchObject({ type: UNCLASSIFIED_TYPE, traffic: null });
  });
});

describe("pendingCount", () => {
  it("数値でなければ null を返し、0 と区別する", () => {
    expect(pendingCount({ pending: 66 })).toBe(66);
    expect(pendingCount({ pending: 0 })).toBe(0);
    expect(pendingCount(undefined)).toBeNull();
  });
});
