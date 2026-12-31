import assert from "node:assert/strict";
import test from "node:test";
import { classifyTables, latestYear, matchRule, normalizeTitle, smallAreaBundle } from "../table-classification.mjs";

const row = (id, over = {}) => ({ id, code: "00000001", sn: "令和4年調査", t: "第1表 都道府県別人数", sd: "202201-202212", up: "2023-01-01", ...over });
const run = (rows, { meta = {}, used = [], decided = [] } = {}) =>
  classifyTables({ rows, metaById: new Map(Object.entries(meta)), usedIds: new Set(used), decidedIds: new Set(decided) });

test("年・回・表番号だけが違う題名を同じ系列にする", () => {
  assert.equal(normalizeTitle("第12表 令和4年 都道府県別人数"), normalizeTitle("3 平成31年 都道府県別人数"));
  assert.notEqual(normalizeTitle("都道府県別人数"), normalizeTitle("都道府県別世帯数"));
});

test("新しい回がある表は旧回、同じ年の別表は代表と同じ採否にする", () => {
  const r = run([row("a"), row("b"), row("c", { sd: "201901-201912" })], { meta: { b: { has47Pref: true } } });
  assert.equal(r.get("b").class, "comparable");
  assert.equal(r.get("a").class, "sibling");
  assert.equal(r.get("a").representative, "b");
  assert.equal(r.get("c").class, "superseded");
});

test("地域の軸を、比較できる・一部だけ・無い・未確認に分ける", () => {
  const one = (meta) => run([row("a")], { meta }).get("a").class;
  assert.equal(one({ a: { areaKind: "municipality", areaCount: 1741 } }), "comparable");
  assert.equal(one({ a: { areaKind: "unknown", named: [["cat01", "地方", 10, 3]] } }), "part-region");
  assert.equal(one({ a: { areaKind: "unknown", named: [["cat02", "都道府県", 48, 5]] } }), "comparable");
  assert.equal(one({ a: { areaKind: "municipality", areaCount: 12 } }), "part-region");
  assert.equal(one({ a: { areaKind: "national", named: [] } }), "no-region");
  assert.equal(one({}), "unverified");
});

test("古い表も地域の軸を確かめるまで閉じず、比べられる表は古い表として採否に残す", () => {
  const old = row("a", { sd: "201601-201612" });
  assert.equal(run([old]).get("a").class, "unverified");
  assert.equal(run([old], { meta: { a: { has47Pref: true } } }).get("a").class, "comparable-old");
  assert.equal(run([old], { meta: { a: { areaKind: "national", named: [] } } }).get("a").class, "no-region");
  assert.equal(run([row("a", { sd: 0, sn: "調査", up: "2012-05-01" })], { meta: { a: { has47Pref: true } } }).get("a").class, "comparable-old");
});

test("表番号ごとの採否と使用中の表を、旧回や地域の区分より先に見る", () => {
  const r = run([row("a"), row("c", { sd: "201901-201912" })], { used: ["c"], decided: ["a"] });
  assert.equal(r.get("a").class, "decided");
  assert.equal(r.get("c").class, "used");
});

test("調査年月が無い表は、メタ情報の年を使う", () => {
  assert.equal(latestYear(row("a", { sd: 0 }), { years: ["2015", "2024"] }), 2024);
});

test("調査年月もメタ情報の年も無い表は、集まりの名前の最後の年で見る", () => {
  assert.equal(latestYear(row("a", { sd: 0, sn: "平成８年～令和２年患者調査 平成20年患者調査 上巻" })), 2008);
  assert.equal(latestYear(row("a", { sd: 0, sn: "学校基本調査 平成１９年度 初等中等教育機関" })), 2007);
  assert.equal(latestYear(row("a", { sd: 0, sn: "令和元年調査" })), 2019);
  assert.equal(latestYear(row("a", { sd: 0, sn: "調査" })), 0);
});

test("小地域を調査・年・区画の束にする", () => {
  assert.deepEqual(smallAreaBundle({ code: "00200521", sd: 202010, sn: "令和２年国勢調査 世界測地系(５００Mメッシュ)" }), { statCode: "00200521", year: 2020, grid: "500m" });
  assert.equal(smallAreaBundle({ code: "00200521", sd: 202010, sn: "令和２年国勢調査 小地域" }).grid, "small-area");
});

test("規則は上から当て、調査が違う表と題が合わない表には当てない", () => {
  const rules = [{ statCode: "00000001", match: "人数" }, { statCode: "00000001", match: "世帯" }];
  assert.equal(matchRule(rules, row("a")), 0);
  assert.equal(matchRule(rules, row("a", { t: "世帯数" })), 1);
  assert.equal(matchRule(rules, row("a", { t: "面積" })), -1);
  assert.equal(matchRule(rules, row("a", { code: "00000002" })), -1);
});
