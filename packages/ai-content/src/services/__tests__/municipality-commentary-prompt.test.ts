import { describe, expect, it } from "vitest";

import type { MunicipalityAiFacts } from "@stats47/ranking";

import {
  buildMunicipalityCommentaryPrompt,
  buildMunicipalityCriticPrompt,
  parseMunicipalityCommentaryOutput,
  parseMunicipalityCriticVerdict,
} from "../prompts/municipality-commentary-prompt";

const facts: MunicipalityAiFacts = {
  rankingKey: "births",
  title: "出生数",
  unit: "人",
  yearCode: "2023",
  yearName: "2023年",
  valueCount: 1741,
  entityCount: 1741,
  excludedEntityCount: 172,
  top: [{ rank: 1, areaName: "大阪府 大阪市", value: 18000 }],
  bottom: [{ rank: 1741, areaName: "東京都 青ヶ島村", value: 0 }],
  median: 120,
  positiveCount: 1700,
  negativeCount: 0,
  zeroCount: 41,
  prefectureInTop: [{ prefecture: "東京都", count: 20 }],
  prefectureInBottom: [{ prefecture: "北海道", count: 30 }],
  topSpan: 100,
  topBoundaryTie: null,
  bottomBoundaryTie: null,
};
const metric = { title: "出生数", description: "1年間に出生した子の数です。", unit: "人" };

describe("市区町村の解説の prompt", () => {
  it("監査に落ちる書き方 (計算した倍率・推測の表現) を冒頭の絶対ルールで止める", () => {
    const prompt = buildMunicipalityCommentaryPrompt(facts, metric);
    const rules = prompt.slice(prompt.indexOf("## 絶対ルール"), prompt.indexOf("## 指標の定義"));
    expect(rules).toContain("自分で計算した数を書かない");
    expect(rules).toContain("と考えられる");
    expect(rules).toContain("1位の自治体には必ず触れる");
    // 事実はそのまま渡す (監査が許す数と同じ集合)
    expect(prompt).toContain('"大阪府 大阪市"');
    expect(prompt).toContain('"中央値": 120');
  });

  it("率の指標のときだけ、FAQ で一番を聞くときに率の語を入れるよう指示する (監査の blocker と同じ型)", () => {
    expect(buildMunicipalityCommentaryPrompt(facts, metric)).not.toContain("率・割合の語を入れる");
    expect(buildMunicipalityCommentaryPrompt({ ...facts, unit: "％" }, { ...metric, unit: "％" })).toContain("率・割合の語を入れる");
  });

  it("書き直しでは、前回の出力と直す点を渡す", () => {
    const prompt = buildMunicipalityCommentaryPrompt(facts, metric, { previous: '{"summary":"x"}', problems: ["summary: 根拠の無い数「3」"] });
    expect(prompt).toContain("- summary: 根拠の無い数「3」");
    expect(prompt).toContain('{"summary":"x"}');
  });

  // 数を伴わない外部の事実 (災害・制度など) は auditMunicipalityAiContent では見つけられない (2026-10-22 の試験版で残った穴)
  it("配信値に無い出来事・制度は、書き手には禁じ、審査では MAJOR にする", () => {
    expect(buildMunicipalityCommentaryPrompt(facts, metric)).toContain("配信値に無い出来事・年号・統計・制度の数字を書かない");
    const critic = buildMunicipalityCriticPrompt(facts, { summary: "s", prefectureDistribution: "d", population: "p", faq: [] });
    const major = critic.slice(critic.indexOf("## MAJOR"), critic.indexOf("## MINOR"));
    expect(major).toContain("事実に無い出来事・統計・制度を、確かな事実として書いている");
  });

  it("審査の prompt は事実と解説を渡し、修正文を作らせない", () => {
    const prompt = buildMunicipalityCriticPrompt(facts, { summary: "s", prefectureDistribution: "d", population: "p", faq: [] });
    expect(prompt).toContain("修正文は作らず");
    expect(prompt).toContain('"大阪府 大阪市"');
  });

  it("書き手に書かせる除外の理由と指標の説明を、審査にも事実として渡す (根拠無しの誤検知を防ぐ)", () => {
    const content = { summary: "s", prefectureDistribution: "d", population: "p", faq: [] };
    const critic = buildMunicipalityCriticPrompt(facts, content, metric);
    expect(critic).toContain("政令指定都市の行政区");
    expect(critic).toContain("1年間に出生した子の数です。");
    expect(buildMunicipalityCommentaryPrompt(facts, metric)).toContain("政令指定都市の行政区");
  });
});

describe("同じ順位が境目をまたぐとき (MUNI-AI-FACTS-TIES-01)", () => {
  const metric = { title: "出生数", description: "", unit: "人" };

  it("またぐ側は県ごとの数の代わりに数えない旨と境目の同順位の数を渡し、書き方を指示する", () => {
    const prompt = buildMunicipalityCommentaryPrompt(
      { ...facts, prefectureInBottom: [], bottomBoundaryTie: { rank: 1266, value: 0, count: 476 } },
      metric,
    );
    expect(prompt).toContain('"下位100自治体の県ごとの数": "同じ順位の自治体が境目をまたぐため数えない"');
    expect(prompt).toContain('"下位100の境目で同じ順位の自治体"');
    expect(prompt).toContain('"count": 476');
    expect(prompt).toContain("県ごとの数を書かない");
  });

  it("またがないときは県ごとの数を渡し、同順位の指示を出さない", () => {
    const prompt = buildMunicipalityCommentaryPrompt(facts, metric);
    expect(prompt).not.toContain("境目をまたぐ");
    expect(prompt).toContain('"prefecture": "北海道"');
  });
});

describe("出力の読み取り", () => {
  it("コードフェンス付きの JSON から 4 欄を取り出す", () => {
    const out = parseMunicipalityCommentaryOutput(
      '```json\n{"summary":" a ","prefectureDistribution":"b","population":"c","faq":[{"question":"q","answer":"a"}]}\n```',
    );
    expect(out).toEqual({ summary: "a", prefectureDistribution: "b", population: "c", faq: [{ question: "q", answer: "a" }] });
  });

  it("欄が欠けていれば例外にする", () => {
    expect(() => parseMunicipalityCommentaryOutput('{"summary":"a"}')).toThrow();
  });

  it("MAJOR があるのに PASS と言っても REVISE に倒す", () => {
    const verdict = parseMunicipalityCriticVerdict('{"verdict":"PASS","issues":[{"severity":"MAJOR","message":"順位の向きが逆"}]}');
    expect(verdict.verdict).toBe("REVISE");
  });

  it("MINOR だけの PASS は保つ", () => {
    expect(parseMunicipalityCriticVerdict('{"verdict":"PASS","issues":[{"severity":"MINOR","message":"重複"}]}').verdict).toBe("PASS");
  });
});
