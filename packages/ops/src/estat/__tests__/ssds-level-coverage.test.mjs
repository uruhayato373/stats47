import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildLevelLinks,
  cityToPrefStatsDataId,
  compareWithBaseline,
  findLevelGaps,
  parseMetricSource,
  prefPairToCityMetric,
  prefectureYearIssue,
  stripCatCodePrefix,
} from "../ssds-level-coverage.mjs";

/**
 * 守る意図 (2026-12-08): 市区町村の表だけを出典にした指標が、同じ項目を持つ都道府県の表とつながらず、
 * 都道府県ランキング 528 件が作られないまま候補に埋もれていた。
 *   - 表を結ぶのは項目名の完全一致だけ。コードでは結ばない (表ごとに振り直される)
 *   - 曖昧な一致は結ばない (取り違えは値が妥当に見えて検査で捕まらない)
 *   - 新しく作られた市区町村だけの指標は、基準に無ければ検査で止まる
 */
describe("cityToPrefStatsDataId", () => {
  it("基礎データと社会生活統計指標の対を返し、対の無い表は null", () => {
    assert.equal(cityToPrefStatsDataId("0000020203"), "0000010103");
    assert.equal(cityToPrefStatsDataId("0000020301"), "0000010201");
    assert.equal(cityToPrefStatsDataId("0000020212"), null);
    assert.equal(cityToPrefStatsDataId("0000010103"), null);
    assert.equal(cityToPrefStatsDataId("0004025626"), null);
  });
});

describe("buildLevelLinks", () => {
  const pref = {
    "0000010103": [
      { code: "C210847", name: "C210847_事業所数（民営）（宿泊業、飲食サービス業）" },
      { code: "C9001", name: "C9001_同じ名前" },
      { code: "C9002", name: "C9002_同じ名前" },
    ],
    "0000010201": [{ code: "#A03503", name: "#A03503_65歳以上人口割合" }],
  };
  const city = {
    "0000020203": [
      { code: "C210847", name: "C210847_事業所数（民営）（宿泊業、飲食サービス業）" },
      { code: "C9009", name: "C9009_同じ名前" },
      { code: "C7777", name: "C7777_市区町村にしか無い項目" },
    ],
    "0000020301": [{ code: "#A03506", name: "#A03506_65歳以上人口割合" }],
    "0004025626": [{ code: "X1", name: "X1_対の無い表" }],
  };
  const links = buildLevelLinks(pref, city);

  it("コードが違っても項目名が同じなら結ぶ", () => {
    assert.deepEqual(links.find((l) => l.cityCat01 === "#A03506"), {
      cityStatsDataId: "0000020301",
      cityCat01: "#A03506",
      prefStatsDataId: "0000010201",
      prefCat01: "#A03503",
      name: "65歳以上人口割合",
    });
  });

  it("都道府県の表で同じ名前が 2 つある項目・都道府県に無い項目・対の無い表は結ばない", () => {
    assert.deepEqual(links.map((l) => l.cityCat01).sort(), ["#A03506", "C210847"]);
  });

  it("名前は接頭辞と空白を落として比べる", () => {
    assert.equal(stripCatCodePrefix("#A03503_65歳以上 人口割合"), "65歳以上人口割合");
  });
});

describe("parseMetricSource", () => {
  it("引用符の有無が違う定義から、出典・粒度・公開の対象かを読む", () => {
    const quoted = `export const x = { "key": "a-b", "source": { "statsDataId": "0000020203", "cdCat01": "C210847" }, "entities": [\n "city",\n ], "isActive": true };`;
    assert.deepEqual(parseMetricSource(quoted), { key: "a-b", statsDataId: "0000020203", cdCat01: "C210847", entities: ["city"], isActive: true });
    const bare = `export const y = { key: "c-d", entities: ["prefecture", "city"], isActive: false };`;
    assert.deepEqual(parseMetricSource(bare), { key: "c-d", statsDataId: null, cdCat01: null, entities: ["prefecture", "city"], isActive: false });
    assert.equal(parseMetricSource("export const z = {};"), null);
  });
});

describe("findLevelGaps と基準", () => {
  const links = [
    { cityStatsDataId: "0000020203", cityCat01: "C1", prefStatsDataId: "0000010103", prefCat01: "C1", name: "事業所数" },
    { cityStatsDataId: "0000020203", cityCat01: "C2", prefStatsDataId: "0000010103", prefCat01: "C2", name: "従業者数" },
  ];
  const metric = (key, statsDataId, cdCat01, entities, isActive = true) => ({ key, statsDataId, cdCat01, entities, isActive });
  const metrics = [
    metric("city-only", "0000020203", "C1", ["city"]),
    metric("city-dup", "0000020203", "C2", ["city"]),
    metric("pref-uses-c2", "0000010103", "C2", ["prefecture"]),
    metric("both-levels", "0000010103", "C3", ["prefecture", "city"]),
    metric("city-no-pref-item", "0000020204", "D2203", ["city"]),
    metric("city-inactive", "0000020203", "C1", ["city"], false),
  ];
  const gaps = findLevelGaps(metrics, links);

  it("市区町村だけで、都道府県の表に同じ項目がある公開対象の指標を取りこぼしとして返す", () => {
    assert.deepEqual(gaps.map((g) => g.key), ["city-dup", "city-only"]);
  });

  it("都道府県の同じ項目を別の指標が使っていれば、統合の候補として指標の key を付ける", () => {
    assert.equal(gaps.find((g) => g.key === "city-dup").duplicateOf, "pref-uses-c2");
    assert.equal(gaps.find((g) => g.key === "city-only").duplicateOf, null);
  });

  it("基準に無い取りこぼしは added、もう取りこぼしでない基準の key は resolved", () => {
    const { added, resolved } = compareWithBaseline(gaps, ["city-dup", "fixed-earlier"]);
    assert.deepEqual(added.map((g) => g.key), ["city-only"]);
    assert.deepEqual(resolved, ["fixed-earlier"]);
  });

  it("順番待ちへ渡す対応は、統合の候補を除いた取りこぼしだけ", () => {
    assert.deepEqual([...prefPairToCityMetric(gaps)], [["0000010103|C1", "city-only"]]);
  });
});

describe("prefectureYearIssue", () => {
  const metric = { years: { from: 2000, to: 2025 } };
  const supplement = (years) => ({ ...metric, supplementalSources: [{ years }] });
  it("県の表が指標の終わりの年に届いていれば指摘しない", () => {
    assert.equal(prefectureYearIssue("2025", metric), null);
  });
  it("補助の出典が終わりの年を受け持つ指標を、県の表が古いと誤って止めない", () => {
    assert.equal(prefectureYearIssue("2020", supplement([2025])), "補完年の県の値を確認");
  });
  it("補助の出典が無い・別の年だけを受け持つなら、県の表が古いと指摘する", () => {
    assert.equal(prefectureYearIssue("2020", metric), "県の完全年が古い");
    assert.equal(prefectureYearIssue("2020", supplement([2015])), "県の完全年が古い");
  });
});
