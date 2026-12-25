import assert from "node:assert/strict";
import { test } from "node:test";

import { addHouseholdScope, HOUSEHOLD_SCOPE_SENTENCE } from "../household-survey-scope.mjs";

const METRICS = {
  bento: { note: "値は都道府県庁所在市（二人以上世帯）の年間値で、県全体の値ではない。", source: { kind: "kakei-chousa" } },
  savings: { note: "家計調査の勤労者世帯の値", source: { kind: "estat", displayName: "社会・人口統計体系" } },
  population: { source: { displayName: "国勢調査" } },
};
const add = (text) => addHouseholdScope(text, (key) => METRICS[key]);

test("対象を書いていない家計調査の記事に、最初の見出しの前へ 1 回だけ足す", () => {
  const { content, added } = add("家計調査の値を比べます。\n\n## 順位\n\n[弁当](/ranking/bento) と [人口](/ranking/population)\n\n## まとめ\n");
  assert.equal(added, true);
  assert.equal(content, `家計調査の値を比べます。\n\n${HOUSEHOLD_SCOPE_SENTENCE}\n\n## 順位\n\n[弁当](/ranking/bento) と [人口](/ranking/population)\n\n## まとめ\n`);
  assert.equal(add(content).reason, "written");
});

test("対象が違う指標が混ざる記事と、家計調査を使わない記事は変えない", () => {
  assert.equal(add("家計調査。\n## 順位\n[弁当](/ranking/bento)[貯蓄](/ranking/savings)").reason, "mixed");
  assert.equal(add("## 順位\n[関連: 弁当](/ranking/bento)").reason, "not-household");
  assert.equal(add("家計調査。\n## 順位\n[人口](/ranking/population)").reason, "not-household");
});

test("単身世帯で差を説明している記事は、文を足さずに人が直す側へ回す", () => {
  assert.equal(add("家計調査。\n## 順位\n[弁当](/ranking/bento) 東京は単身世帯が多い。").reason, "contradiction");
});
