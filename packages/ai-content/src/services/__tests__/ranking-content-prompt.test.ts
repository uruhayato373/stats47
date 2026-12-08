/**
 * ranking-content-prompt のテスト。
 *
 * ## なぜこのテストが要るか (2026-07-31)
 *
 * 決定的ゲート `audit-ai-content.mjs` の最頻 blocker は `paren-number` (括弧内への数値挿入) で、
 * 実測でも生成 3 件中 1 件がこれで REJECT、通過した 1 件も 1 回目は同じ理由で弾かれていた。
 *
 * 原因はルール不足ではなく **プロンプト自身が禁止パターンを実演していたこと**。禁止ルールは
 * 末尾に書かれていたが、**出力 JSON テンプレートのプレースホルダが `（…）` 形式**で、しかも
 * 中に数値を含んでいた (`"（60〜120字。…）"` 等)。モデルが最も忠実に真似るのは出力形式の例なので、
 * 括弧を使う癖がそこから入る。
 *
 * よって固定する不変条件は 2 つ:
 *   1. 出力テンプレートのプレースホルダに全角括弧を使わない (禁止パターンを実演しない)
 *   2. 括弧禁止ルールがプロンプト冒頭の「絶対ルール」にある
 *      (`.claude/rules/model-prompting.md`: 制約は末尾ではなく冒頭に置く)
 *
 * 実行: npm run test:ai-content --workspace apps/web
 */

import { describe, expect, it } from "vitest";

import {
  buildRankingContentPrompt,
  prefCounter,
  type RankingContentInput,
} from "../prompts/ranking-content-prompt";

const rows = [
  { rank: 1, areaName: "兵庫県", value: 43047 },
  { rank: 2, areaName: "京都府", value: 41000 },
  { rank: 47, areaName: "沖縄県", value: 20000 },
];

const input: RankingContentInput = {
  rankingName: "パン消費支出額",
  unit: "円",
  yearCode: "2024",
  yearName: "2024年",
  top10: rows.slice(0, 2),
  bottom10: rows.slice(2),
  allPrefectures: rows,
  average: 30000,
  min: 20000,
  max: 43047,
  totalCount: 47,
};

/** プロンプト中の ```json … ``` ブロック (出力形式の指定) を取り出す */
function extractJsonTemplate(prompt: string): string {
  const m = prompt.match(/```json\n([\s\S]*?)```/);
  if (!m) throw new Error("出力形式の JSON テンプレートが見つからない");
  return m[1];
}

// 画面の表やカードは単位を半角で書く。プロンプトに全角の単位 (「％」「ｈａ」) を渡すと生成文も全角になり、
// 同じページに ％ と % が並ぶ (UNIT-NOTATION-FORMAT-01。2026-10-31 の週次で 424 ページ)
describe("単位は半角で渡す", () => {
  it("全角の単位を半角にしてからプロンプトへ書く", () => {
    const rate = buildRankingContentPrompt({ ...input, unit: "％" });
    expect(rate).toContain("- 単位: %");
    expect(rate).toContain("43,047%");
    expect(rate).not.toMatch(/\d％/);
    const area = buildRankingContentPrompt({ ...input, unit: "ｈａ" });
    expect(area).toContain("- 単位: ha");
    expect(area).not.toContain("ｈａ");
  });
});

describe("出力テンプレートが禁止パターンを実演しない", () => {
  it("プレースホルダに全角括弧を使わない (paren-number を誘発する原因だった)", () => {
    const template = extractJsonTemplate(buildRankingContentPrompt(input));
    // `"（…` の形 = 値の先頭が全角括弧のプレースホルダ
    expect(template).not.toMatch(/"\s*（/);
  });

  it("プレースホルダは <…> 形式で書かれている", () => {
    const template = extractJsonTemplate(buildRankingContentPrompt(input));
    expect(template).toContain('"<都道府県名>"');
  });

  it("テンプレート自体が壊れていない (必須キーが残っている)", () => {
    const template = extractJsonTemplate(buildRankingContentPrompt(input));
    for (const key of ["faq", "regionalAnalysis", "insights", "prefectureCommentary", "areaName", "commentary"]) {
      expect(template).toContain(`"${key}"`);
    }
  });

  it("県別解説に地域コード・順位・値を書かせない (観測値から足すので出力トークンの無駄)", () => {
    const template = extractJsonTemplate(buildRankingContentPrompt(input));
    for (const key of ["areaCode", "rank", "value"]) {
      expect(template).not.toContain(`"${key}"`);
    }
  });
});

describe("括弧禁止ルールの配置", () => {
  it("冒頭の絶対ルールに含まれる (末尾に埋もれた指示は効きが弱い)", () => {
    const prompt = buildRankingContentPrompt(input);
    const rulesSection = prompt.slice(
      prompt.indexOf("## 絶対ルール"),
      prompt.indexOf("## ランキングデータ"),
    );
    expect(rulesSection).toContain("括弧の中に数値を書かない");
  });

  it("NG / OK の対比例を示している (肯定形だけでは効きが弱い)", () => {
    const prompt = buildRankingContentPrompt(input);
    const rulesSection = prompt.slice(
      prompt.indexOf("## 絶対ルール"),
      prompt.indexOf("## ランキングデータ"),
    );
    expect(rulesSection).toContain("NG:");
    expect(rulesSection).toContain("OK:");
  });

  it("末尾の詳細ルールも残っている (冒頭は要約・詳細は文体ルール)", () => {
    const prompt = buildRankingContentPrompt(input);
    expect(prompt).toContain("括弧による数値挿入を全面禁止");
  });
});

// 「平均を上回る県: 16 県」という見本が、都・道・府を含む集合を「16県」と書く誤りを公開中の 1,878 件に入れていた
// (2026-12-06。検査 pref-count-unit が止める)。数え方を機械で決めて渡し、見本に「N県」を残さない
describe("集合の数え方を機械で渡す", () => {
  it("含まれる字を 都・道・府・県 の順に並べる", () => {
    expect(prefCounter([{ areaName: "東京都" }, { areaName: "秋田県" }])).toBe("都県");
    expect(prefCounter([{ areaName: "北海道" }, { areaName: "大阪府" }, { areaName: "京都府" }, { areaName: "青森県" }])).toBe("道府県");
    expect(prefCounter([{ areaName: "秋田県" }])).toBe("県");
  });

  it("平均の上下の数を正しい数え方で書き、見本に「N県」を残さない", () => {
    const prompt = buildRankingContentPrompt(input);
    // 兵庫県 43047・京都府 41000 が平均 30000 を上回り、沖縄県が下回る
    expect(prompt).toContain("平均を上回る数: 2府県");
    expect(prompt).toContain("平均を下回る数: 1県");
    expect(prompt).not.toMatch(/上位5県の値|上回る県: \d/);
  });
});

describe("県別解説を注目県だけに絞る (2026-12-08)", () => {
  it("対象を渡すと、その県名と件数だけを書かせ、全県を書かせる指示を出さない", () => {
    const targets = [input.allPrefectures[0].areaName];
    const prompt = buildRankingContentPrompt(input, { commentaryTargets: targets });
    expect(prompt).toContain(`次の 1 県だけ`);
    expect(prompt).toContain(targets[0]);
    expect(prompt).toContain("必ず 1 件すべて含める");
    expect(prompt).not.toContain(`全 ${input.totalCount} 都道府県について`);
  });

  it("対象を渡さなければ従来どおり全県を書かせる", () => {
    const prompt = buildRankingContentPrompt(input);
    expect(prompt).toContain(`全 ${input.totalCount} 都道府県`);
  });
});
