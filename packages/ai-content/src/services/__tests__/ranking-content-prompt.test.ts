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
  buildIndicatorFacts,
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
  it("表示単位のある指標は、値も平均も画面の表と同じ単位で渡し、県数は元の値で数える", () => {
    // 2026-12-16: 元の単位で渡していたため、表が「15,450億円」のページの Q&A が「1,544,976,077千円」と答えていた
    const prompt = buildRankingContentPrompt({
      ...input, unit: "千円", display: { unit: "億円", factor: 0.00001, precision: 0 },
      allPrefectures: [{ rank: 1, areaName: "東京都", value: 1544976077 }, { rank: 2, areaName: "鳥取県", value: 14040236 }],
      average: 117028009, max: 1544976077, min: 14040236,
    });
    expect(prompt).toContain("1位 東京都: 15,450億円");
    expect(prompt).toContain("1,170億円");
    expect(prompt).not.toContain("千円");
    expect(prompt).toContain("平均を上回る数: 1");
  });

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
    expect(template).toContain('"<Markdown形式。後述のルール参照>"');
  });

  it("テンプレート自体が壊れていない (必須キーが残っている)", () => {
    const template = extractJsonTemplate(buildRankingContentPrompt(input));
    for (const key of ["faq", "regionalAnalysis", "insights"]) {
      expect(template).toContain(`"${key}"`);
    }
  });

  it("県別解説を書かせない (サイトに表示していないので生成しない・2026-12-08)", () => {
    const prompt = buildRankingContentPrompt(input);
    expect(prompt).not.toContain("prefectureCommentary");
    expect(prompt).not.toContain('"commentary"');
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

// 副題を渡していなかったため、女性だけの値を「就業者数」と書いた解説が抜き取り 18 件中 9 件あった (2026-12-22)
describe("限定・定義・計算済みの値を渡す", () => {
  it("限定と定義があれば書き、無ければ行ごと出さない", () => {
    const facts = buildIndicatorFacts({ ...input, scope: "女", definition: "15歳以上の就業者" });
    expect(facts).toContain("指標の限定: 女");
    expect(facts).toContain("指標の定義: 15歳以上の就業者");
    expect(buildIndicatorFacts(input)).not.toMatch(/限定|定義/);
    expect(buildRankingContentPrompt({ ...input, scope: "女" })).toContain("指標の限定: 女");
  });

  it("倍率は丸めない値から計算し、最小が0なら書かない", () => {
    expect(buildIndicatorFacts({ ...input, max: 692864, min: 5501 })).toContain("1位は最下位の 126倍");
    expect(buildIndicatorFacts({ ...input, min: 0 })).not.toContain("倍");
  });

  it("上位5都道府県の割合は総数の指標だけに計算して渡し、割合や1人当たりの指標には渡さない", () => {
    const allPrefectures = [40, 20, 10, 10, 10, 10].map((value, i) => ({ rank: i + 1, areaName: `県${i}`, value }));
    const count = { ...input, rankingName: "病院数", unit: "施設", allPrefectures, min: 10, max: 40 };
    expect(buildIndicatorFacts(count)).toContain("全体に占める割合: 約90.0%");
    expect(buildIndicatorFacts({ ...count, unit: "％" })).not.toContain("全体に占める割合");
    expect(buildIndicatorFacts({ ...count, rankingName: "1人当たり医療費" })).not.toContain("全体に占める割合");
  });

  it("割合の差はポイントで書く", () => {
    expect(buildIndicatorFacts({ ...input, unit: "％", max: 75.2, min: 0.4 })).toContain("差: 74.8ポイント");
  });
});
