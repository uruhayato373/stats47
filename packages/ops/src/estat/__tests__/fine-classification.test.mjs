import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { datasetPath } from "../../../../../config/datasets.mjs";
import { classifyFine, CURRENT_SINCE_YEAR } from "../fine-classification.mjs";

const read = (id) => JSON.parse(fs.readFileSync(new URL(`../../../../../${datasetPath(id)}`, import.meta.url), "utf8"));
const defined = new Set(["保育所等数（基本票）"]);
const kind = (title, year, issues = []) => classifyFine({ title, year, issues }, defined).kind;

test("年か出典が決まらない候補は、同名の指摘があっても先に保留にする (重複と決めつけない)", () => {
  assert.equal(kind("健康寿命（男）", "2022", ["年・年度不明"]), "hold");
  assert.equal(kind("植生自然度1（構成比）", "2020", ["調査未解決", "候補内で同名"]), "hold");
});

test("同じ量の指標がある候補は重複にする", () => {
  assert.equal(kind("きまって支給する現金給与額（男）", "2024", ["別名の指標が既存定義にある"]), "duplicate");
});

test("知らない指摘が付いた候補を、通過として扱わない", () => {
  assert.equal(kind("出生数（男）", "2023", ["新しい種類の指摘"]), "hold");
});

test("最新の年が古い候補は、男女の内訳でも終わった系列にする", () => {
  assert.equal(kind("外国人人口（男）", String(CURRENT_SINCE_YEAR - 1)), "ended");
  assert.equal(kind("外国人人口（男）", undefined), "ended");
  assert.equal(kind("出生数（男）", String(CURRENT_SINCE_YEAR)), "breakdown");
});

test("詳細票は、基本票の指標が公開済みのときだけ重複扱いにする", () => {
  assert.equal(kind("保育所等数（詳細票）", "2023"), "variant");
  assert.equal(kind("保育所等定員数（詳細票）", "2023"), "independent");
});

test("実データの細分の候補は、すべて区分と理由を持つ (理由の分からない除外を残さない)", () => {
  const checks = read("estat.expansion-audit").checks;
  const fine = read("estat.expansion-queue").queue.filter((e) => e.status === "candidate" && e.fine);
  const missing = fine.filter((e) => !checks[e.id]?.fine?.kind || !checks[e.id].fine.reason).map((e) => e.id);
  assert.deepEqual(missing, []);
});
