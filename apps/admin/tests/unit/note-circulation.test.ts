import { describe, expect, it } from "vitest";

import { summarizeCirculation, weakCirculation, type AuditArticle } from "@/lib/note-circulation";

const article = (key: string, site: number, cards: number, isPaid = false): AuditArticle => ({
  key,
  noteKey: `n-${key}`,
  title: key,
  isPaid,
  noteUrl: `https://note.com/stats47/n/n-${key}`,
  linkCounts: { site, cards },
});

describe("note からサイトへの導線が弱い記事を並べる", () => {
  const views: Record<string, number> = { "n-none": 112, "n-text": 300, "n-card": 900, "n-paid": 500 };
  const rows = weakCirculation(
    [article("none", 0, 0), article("text", 2, 0), article("card", 3, 2), article("paid", 0, 0, true), article("unseen", 1, 0)],
    (k) => views[k],
  );

  it("カードのある記事と有料の記事を除き、閲覧数の多い順に並べる", () => {
    expect(rows.map((r) => r.key)).toEqual(["text", "none", "unseen"]);
  });

  it("リンクが無い記事と、文字のリンクだけの記事を区別する", () => {
    expect(rows.map((r) => r.weak)).toEqual(["text-only", "none", "text-only"]);
  });

  it("閲覧数の記録が無い記事は 0 でなく null にする", () => {
    expect(rows.at(-1)?.pageViews).toBeNull();
  });

  it("サイトへ来た割合は、送客の記録が無ければ出さない", () => {
    expect(summarizeCirculation(rows, 5858, { sessions: 307, views: 838 })).toMatchObject({ weakCount: 3, weakViews: 412, rate: 307 / 5858 });
    expect(summarizeCirculation(rows, 5858, null).rate).toBeNull();
  });
});
