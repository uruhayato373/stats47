import { describe, expect, it } from "vitest";

import { parseWeeklyTasks } from "@/lib/weekly-tasks";

// /weekly-plan が書く「今週のタスク」節の形 (2026-W49 の weekly.md と同じ書き方)
const SECTION = `
### Must（絶対達成、2件）

- [ ] **期日超過のカードに処置を決める** [M] — \`SIMPLIFY-REVIEW-LOOP-EXECUTION-01\`（計画領域）。
  ① 期日超過を 1 枚ずつ決める
  完了条件: 総枚数が 230 枚以下
- [x] **\`gsc\` の入力の鮮度を戻す** [S] — \`GSC-SOURCE-FRESHNESS-01\` / \`CI-TOOLING-FOLLOWUP-03\` / \`GSC-SOURCE-FRESHNESS-01\`。

### Should（できればやる、1件）

- [ ] 太字の無いタスク

### 定常

- 12-05（土）: 週次の取得を行う。
`;

// 意図: 今週の計画の画面で、見出しではなくチェック項目 (本当のタスク) が表の行になり、区分・状態・カード・規模が読めること
describe("parseWeeklyTasks (今週のタスクをチェック項目ごとに読む)", () => {
  const tasks = parseWeeklyTasks(SECTION, 100);

  it("チェック項目だけを行にし、定常の予定のような普通の箇条は行にしない", () => {
    expect(tasks.map((t) => t.title)).toEqual(["期日超過のカードに処置を決める", "gsc の入力の鮮度を戻す", "太字の無いタスク"]);
  });

  it("区分は見出しの全角かっこより前、状態は [ ] / [x] で読む", () => {
    expect(tasks.map((t) => [t.group, t.done])).toEqual([
      ["Must", false],
      ["Must", true],
      ["Should", false],
    ]);
  });

  it("1 行目のカード ID (重複は 1 回) と規模を拾い、字下げの続きを本文にする", () => {
    expect(tasks[0]).toMatchObject({ cardIds: ["SIMPLIFY-REVIEW-LOOP-EXECUTION-01"], size: "M" });
    expect(tasks[0]?.body).toContain("① 期日超過を 1 枚ずつ決める");
    expect(tasks[0]?.body).toContain("完了条件: 総枚数が 230 枚以下");
    expect(tasks[1]?.cardIds).toEqual(["GSC-SOURCE-FRESHNESS-01", "CI-TOOLING-FOLLOWUP-03"]);
    expect(tasks[2]).toMatchObject({ cardIds: [], size: null });
  });

  it("行番号はファイル上の位置 (エディタで開く先) を返す", () => {
    // SECTION の 4 行目 (0 始まりで 3) が最初の項目
    expect(tasks[0]?.line).toBe(103);
  });
});
