import { describe, expect, it } from "vitest";

import { byImpact, judgeArticle, type WorkInput } from "@/lib/blog-workbench";
import type { FitItem } from "@/lib/content-coverage";
import type { DeclineRow, DeclineStatus } from "@/lib/search-decline";
import type { CandidateRow } from "@/lib/search-growth";

/**
 * 区分が守る意図:
 *   - 人が「変えない・判定を待つ」と決めた記事を、機械の候補で押し戻さない
 *   - 判断の期限が過ぎた記事は見直しへ戻す
 */
const none: DeclineStatus = { state: "todo", decision: null, expired: false };
const decided = (state: "todo" | "waiting" | "watch", expired = false): DeclineStatus => ({ state: expired ? "todo" : state, decision: { state, text: "記録の処置", until: "2027-01-24" }, expired });
const decline = { flags: ["impressions"], search: { before: { clicks: 9, impressions: 500, position: 5 }, after: { clicks: 1, impressions: 100, position: 6 } } } as unknown as DeclineRow;
const fit = (proposal: FitItem["proposal"]) => ({ proposal, signals: ["根拠"], mergeWith: proposal === "merge" ? "blog:other" : undefined }) as FitItem;
const candidate = (type: string) => ({ type, typeLabel: type, action: "打ち手" }) as CandidateRow;
const judge = (over: Partial<WorkInput>) => judgeArticle({ status: none, candidates: [], ...over });

describe("記事の区分", () => {
  it("判定待ち・変えないと決めた記事は、候補があっても様子見のまま。期限が過ぎたら直すへ戻る", () => {
    expect(judge({ status: decided("waiting"), decline, candidates: [candidate("striking-distance")] })).toEqual({ group: "watch", reason: "記録の処置" });
    expect(judge({ status: decided("watch"), fit: fit("retire") }).group).toBe("watch");
    expect(judge({ status: decided("watch", true) })).toMatchObject({ group: "fix", reason: expect.stringContaining("見直す") });
  });

  it("統合・撤去の案は、書き直しや検索の減りより先に見る", () => {
    expect(judge({ fit: fit("merge"), decline })).toEqual({ group: "merge", reason: "統合（other へ）: 根拠" });
    expect(judge({ fit: fit("rewrite") }).group).toBe("fix");
  });

  it("減っている記事は伸ばすより先に直す。順位が惜しい記事だけを伸ばすに入れる", () => {
    const near = candidate("striking-distance");
    expect(judge({ decline, candidates: [near] }).group).toBe("fix");
    expect(judge({ candidates: [near] })).toMatchObject({ group: "grow", candidate: near });
    expect(judge({ candidates: [candidate("ctr-opportunity"), near] }).group).toBe("fix");
  });

  it("着地後の失速・計測の穴だけでは直すに入れず、記録が無いことは 0 と書かない", () => {
    expect(judge({ decline: { ...decline, flags: ["landing", "unmeasured"] }, candidates: [candidate("measurement-gap")] }).group).toBe("watch");
    expect(judge({}).reason).toContain("記録が無い");
  });
});

it("減りの大きい順に並べ、増えた記事と記録の無い記事は表示の多い順にする", () => {
  const rows = [{ delta: 50, impressions: 10 }, { delta: null, impressions: 900 }, { delta: -3, impressions: 1 }, { delta: -30, impressions: 1 }];
  expect([...rows].sort(byImpact)).toEqual([rows[3], rows[2], rows[1], rows[0]]);
});
