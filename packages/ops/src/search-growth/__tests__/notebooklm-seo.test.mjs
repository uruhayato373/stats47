/**
 * NotebookLM の SEO 文案レーンの決定的な部品のテスト。
 *   node --test packages/ops/src/search-growth/__tests__/notebooklm-seo.test.mjs
 * 守ること: 現在の文面に無い数値・県名を書いた案は当てない (新しい事実を検索結果に出さない)。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { selectTargets, readCurrentCopy, buildQuestion, parseAnswer, validateProposal, applyProposal, pickQueries, buildFacts, rejectTemplateDuplicates, coreTerm, findQueryMismatches } from "../notebooklm-seo.mjs";

const SOURCE = `export const x = {
  "key": "abortion-rate",
  "title": "人工妊娠中絶実施率",
  "seoTitle": "人工妊娠中絶実施率ランキング｜宮崎が最多で茨城の2.6倍【2020】",
  "seoDescription": "人工妊娠中絶実施率を都道府県別に比較。2020年は宮崎が最も高く、最も低い茨城の2.6倍でした。地域差と経年変化を地図とグラフで確認できます。",
};
`;
const copy = readCurrentCopy(SOURCE);
const goodTitle = "人工妊娠中絶実施率の都道府県ランキング【2020】宮崎は茨城の2.6倍";
const goodDesc = "2020年の人工妊娠中絶実施率を47都道府県で比べると、宮崎が最も高く茨城の2.6倍。地域差と年ごとの変化を地図とグラフで確かめられます。";

test("readCurrentCopy: title・seoTitle・seoDescription を読む。無ければ null", () => {
  assert.equal(copy.title, "人工妊娠中絶実施率");
  assert.ok(copy.seoTitle.startsWith("人工妊娠中絶実施率ランキング"));
  assert.equal(readCurrentCopy(`export const x = { "title": "a" };`), null);
});

test("selectTargets: 対象の型・書き換え先あり・除外 URL なしを score 順に limit 件", () => {
  const cands = [
    { type: "crawled-not-indexed", url: "/ranking/a", score: 9 },
    { type: "ctr-opportunity", url: "/blog/b", score: 8 },
    { type: "ctr-opportunity", url: "/ranking/c", score: 7, evidence: [{ source: "gsc", metric: "impressions", value: 900 }] },
    { type: "striking-distance", url: "/ranking/c", score: 6 },
    { type: "striking-distance", url: "/ranking/d", score: 5 },
    { type: "striking-distance", url: "/ranking/e", score: 4 },
  ];
  const editableFileOf = (u) => (u.startsWith("/ranking/") ? `data/metrics/${u.split("/")[2]}.ts` : null);
  const got = selectTargets(cands, { limit: 2, excludeUrls: new Set(["/ranking/d"]), editableFileOf });
  assert.deepEqual(got.map((t) => t.url), ["/ranking/c", "/ranking/e"]);
  assert.equal(got[0].gsc.impressions, 900);
});

test("buildQuestion: 現在の文面と JSON の返答形を含む", () => {
  const q = buildQuestion({ url: "/ranking/abortion-rate", gsc: { impressions: 1200, ctr: 0.004, position: 7.2 } }, copy);
  assert.ok(q.includes(copy.seoTitle) && q.includes('"seoTitle"') && q.includes("0.40%"));
});

test("parseAnswer: 前後に文があっても JSON を取り出す。壊れていれば null", () => {
  assert.deepEqual(parseAnswer('案です。\n{"seoTitle":"a","seoDescription":"b"}\n以上'), { seoTitle: "a", seoDescription: "b" });
  assert.equal(parseAnswer("JSON なし"), null);
  assert.equal(parseAnswer("{壊れ"), null);
});

test("validateProposal: 言い換えだけの案は通り、台帳に当たる", () => {
  const v = validateProposal({ seoTitle: goodTitle, seoDescription: goodDesc }, copy);
  assert.deepEqual(v.reasons, []);
  assert.equal(v.ok, true);
  const after = applyProposal(SOURCE, v.patches, "/ranking/abortion-rate");
  assert.ok(after.includes(goodTitle) && after.includes(goodDesc) && !after.includes(copy.seoTitle));
});

test("validateProposal: 数値を改ざんした案は捨てる (2.6倍 → 3.1倍)", () => {
  const v = validateProposal({ seoTitle: goodTitle.replace("2.6", "3.1"), seoDescription: goodDesc }, copy);
  assert.equal(v.ok, false);
  assert.deepEqual(v.patches, []);
  assert.ok(v.reasons.some((r) => r.includes("3.1")));
});

test("validateProposal: 現在の文面に無い県名・NG ワード・字数超過・指標名の欠落を捨てる", () => {
  const cases = [
    [{ seoTitle: goodTitle.replace("茨城", "沖縄"), seoDescription: goodDesc }, "沖縄"],
    [{ seoTitle: goodTitle, seoDescription: goodDesc.replace("確かめられます", "確かめられるはずだろう") }, "NG"],
    [{ seoTitle: goodTitle + "地域差と経年変化を地図とグラフでくわしく解説", seoDescription: goodDesc }, "字"],
    [{ seoTitle: "中絶の都道府県ランキング【2020】宮崎は茨城の2.6倍の差", seoDescription: goodDesc }, "指標名"],
  ];
  for (const [proposal, word] of cases) {
    const v = validateProposal(proposal, copy);
    assert.equal(v.ok, false, `通ってしまった: ${word}`);
    assert.ok(v.reasons.some((r) => r.includes(word)), `${word} の理由が無い: ${v.reasons}`);
  }
});

test("validateProposal: 何も変えない案・JSON が無い返答は当てない", () => {
  assert.equal(validateProposal({ seoTitle: copy.seoTitle, seoDescription: copy.seoDescription }, copy).ok, false);
  assert.equal(validateProposal(null, copy).ok, false);
});

// ── 材料 (検索語・確認済みの事実) と意味のずれ・同じ型の検査 ──────────────
const BEEF = readCurrentCopy(`export const x = {
  "title": "牛肉の年間購入数量",
  "seoTitle": "牛肉の年間購入数量ランキング｜県庁所在市の二人以上世帯",
  "seoDescription": "家計調査の二人以上世帯について、県庁所在市の牛肉の年間購入数量を比較。各都市の値、対象年、出典と集計上の注意を確認できます。",
};`);
const BEEF_FACTS = buildFacts([
  { areaType: "prefecture", areaName: "奈良県", yearCode: "2024", yearName: "2024年", value: 10234, unit: "g", rank: 1 },
  { areaType: "prefecture", areaName: "青森県", yearCode: "2024", yearName: "2024年", value: 3011, unit: "g", rank: 47 },
  { areaType: "prefecture", areaName: "京都府", yearCode: "2024", yearName: "2024年", value: 9000, unit: "g", rank: 2 },
  { areaType: "prefecture", areaName: "沖縄県", yearCode: "2023", yearName: "2023年", value: 99999, unit: "g", rank: 1 },
]);
const beefDesc = "牛肉の年間購入数量を県庁所在市（二人以上世帯）で比較。2024年は奈良県が10,234gで1位、最下位の青森県の3.4倍でした。都市ごとの値と推移を確認できます。";

test("buildFacts: 最新年の 1 位・最下位・倍率を作る (古い年の値を混ぜない)", () => {
  assert.deepEqual(BEEF_FACTS, { year: "2024年", unit: "g", top: { name: "奈良県", value: 10234, rank: 1 }, bottom: { name: "青森県", value: 3011, rank: 47 }, ratio: 3.4 });
  assert.equal(buildFacts([]), null);
});

test("pickQueries: 指標名の中心の語を含む検索語を表示回数順に返す", () => {
  assert.equal(coreTerm("牛肉の年間購入数量"), "牛肉");
  const rows = [
    { query: "牛肉 消費量 都道府県", clicks: "2", impressions: "33", position: "2.7" },
    { query: "豚肉 消費量", clicks: "9", impressions: "900", position: "3" },
    { query: "牛肉消費量 都道府県", clicks: "4", impressions: "49", position: "2.3" },
  ];
  assert.deepEqual(pickQueries(rows, BEEF).map((q) => q.query), ["牛肉消費量 都道府県", "牛肉 消費量 都道府県"]);
  const q = buildQuestion({ url: "/ranking/beef", gsc: { impressions: 649, ctr: 0, position: 5.3 } }, BEEF, { queries: pickQueries(rows, BEEF), facts: BEEF_FACTS });
  assert.ok(q.includes("牛肉消費量 都道府県") && q.includes("奈良県 10234g") && q.includes("年間購入数量"));
});

test("validateProposal: 確認済みの事実 (値・県名・倍率・年) は書いてよい", () => {
  const v = validateProposal({ seoTitle: "牛肉の年間購入数量ランキング｜県庁所在市1位は奈良県", seoDescription: beefDesc }, BEEF, BEEF_FACTS);
  assert.deepEqual(v.reasons, []);
  assert.equal(v.ok, true);
});

test("validateProposal: 事実に無い値・倍率は事実を渡しても捨てる", () => {
  const v = validateProposal({ seoTitle: "牛肉の年間購入数量ランキング｜県庁所在市1位は奈良県", seoDescription: beefDesc.replace("3.4倍", "4.1倍") }, BEEF, BEEF_FACTS);
  assert.equal(v.ok, false);
  assert.ok(v.reasons.some((r) => r.includes("4.1")));
});

test("validateProposal: 測り方の語・対象範囲の語を落とした案は捨てる (年間購入数量 → 消費量 / 県庁所在市を外す)", () => {
  const drift = validateProposal({ seoTitle: "【家計調査】牛肉消費量の県庁所在市ランキング｜二人以上世帯", seoDescription: beefDesc }, BEEF, BEEF_FACTS);
  assert.ok(drift.reasons.some((r) => r.includes("年間購入数量")), String(drift.reasons));
  const scope = validateProposal({ seoTitle: "牛肉の年間購入数量 都道府県ランキング｜1位は奈良県", seoDescription: beefDesc.replace("県庁所在市（二人以上世帯）", "都道府県") }, BEEF, BEEF_FACTS);
  assert.ok(scope.reasons.some((r) => r.includes("県庁所在市")), String(scope.reasons));
  assert.equal(scope.ok, false);
});

test("validateProposal: 今の文面に無い測り方の語を足した案は捨てる (支出額のページに「消費量」)", () => {
  const bread = { title: "パン消費支出額", seoTitle: "パン消費支出額ランキング｜県庁所在市の二人以上世帯", seoDescription: "家計調査の二人以上世帯について、県庁所在市のパン消費支出額を比較。各都市の値、対象年、出典と集計上の注意を確認できます。" };
  const v = validateProposal({ seoTitle: "パン消費支出額ランキング｜県庁所在市の二人以上世帯で比較", seoDescription: "パンの消費量・支出額を比べる。家計調査（二人以上世帯）における県庁所在市のパン消費支出額ランキングで、各都市の値を確認できます。" }, bread);
  assert.equal(v.ok, false);
  assert.ok(v.reasons.some((r) => r.includes("「消費量」を足した")), String(v.reasons));
});

test("rejectTemplateDuplicates: 同じ型の書き換えが 3 ページ以上なら全部不合格、2 ページまでは残す", () => {
  const mk = (title) => {
    const current = { title, seoTitle: `${title}ランキング｜県庁所在市の二人以上世帯`, seoDescription: `${title}を比較。` };
    return { status: "passed", current, patches: [{}], proposal: { seoTitle: `【家計調査】${title}の県庁所在市ランキング｜二人以上世帯`, seoDescription: `家計調査の${title}をランキングで比較。` } };
  };
  // 説明文の県名・値だけが違う案も同じ型とみなす (2026-11-29 の実行で 9 ページが素通りした)
  const withFact = (title, pref, value) => {
    const r = mk(title);
    return { ...r, proposal: { ...r.proposal, seoDescription: `${title}を比較。1位の${pref}（${value}g）など。` } };
  };
  const facts = rejectTemplateDuplicates([withFact("砂糖消費量", "長野県", "5,268"), withFact("食塩消費量", "新潟県", "2,964"), withFact("ぶどう消費量", "愛知県", "3,272")]);
  assert.deepEqual(facts.map((r) => r.status), ["rejected", "rejected", "rejected"]);
  // ただし、そのページの確認済みの 1 位 (facts) を足した案は型が同じでも残す (ページごとに違う情報を足している)
  const withPageFact = (title, pref, value) => ({ ...withFact(title, pref, value), facts: { top: { name: pref } } });
  const kept = rejectTemplateDuplicates([withPageFact("砂糖消費量", "長野県", "5,268"), withPageFact("食塩消費量", "新潟県", "2,964"), withPageFact("ぶどう消費量", "愛知県", "3,272")]);
  assert.deepEqual(kept.map((r) => r.status), ["passed", "passed", "passed"]);
  const three = rejectTemplateDuplicates([mk("砂糖消費量"), mk("食塩消費量"), mk("ぶどう消費量")]);
  assert.deepEqual(three.map((r) => r.status), ["rejected", "rejected", "rejected"]);
  assert.ok(three[0].reasons.at(-1).includes("3 ページ"));
  assert.deepEqual(three[0].patches, []);
  const two = rejectTemplateDuplicates([mk("砂糖消費量"), mk("食塩消費量")]);
  assert.deepEqual(two.map((r) => r.status), ["passed", "passed"]);
});

test("validateProposal: 今の文面に無い「理由・背景・解説」を約束する案は捨てる", () => {
  const v = validateProposal({ seoTitle: goodTitle, seoDescription: goodDesc.replace("確かめられます", "確かめ、その背景を解説します") }, copy);
  assert.equal(v.ok, false);
  assert.ok(v.reasons.some((r) => r.includes("背景")) && v.reasons.some((r) => r.includes("解説")), String(v.reasons));
});

test("findQueryMismatches: 県庁所在市のページを都道府県で、支出額のページを消費量で探している組を出す", () => {
  const bread = { title: "パン消費支出額", seoTitle: "パン消費支出額ランキング｜県庁所在市", seoDescription: "県庁所在市のパン消費支出額。" };
  const rows = findQueryMismatches(
    [{ url: "/ranking/bread-consumption-expenditure", copy: bread, queries: [{ query: "パン消費量 都道府県", impressions: 150 }, { query: "パン消費量ランキング", impressions: 200 }, { query: "パン屋", impressions: 999 }] }],
    (key) => key === "bread-consumption-quantity",
  );
  assert.deepEqual(rows, [
    { url: "/ranking/bread-consumption-expenditure", kind: "measure", impressions: 350, sibling: "bread-consumption-quantity" },
    { url: "/ranking/bread-consumption-expenditure", kind: "scope", impressions: 150, sibling: null },
  ]);
});
