// 県版を足す案を正規の取り込み処理にメモリ上で渡す。定義の変更・API への代替取得・配信はしない。
import fs from "node:fs";
import assert from "node:assert/strict";
import Ajv from "ajv";
import { METRICS_REGISTRY as registry } from "@stats47/data-configs/registry";
import { METRIC_SCHEMA } from "../../../config/paths.mjs";
import { datasetPath } from "../../../config/datasets.mjs";
import areaCodes from "../../../packages/area/mirror/prefectures.cjs";
import site from "../../../packages/types/mirror/site-config.cjs";
import { processOne } from "../../../packages/data-configs/src/ingest/process-one.ts";
import { readSnapshot } from "../../../packages/data-configs/scripts/lib/estat-table-reader.ts";
import { shapeForCity, shapeForPrefecture } from "../../../packages/data-configs/src/ingest/shape.ts";
import { resolveSurveyLinkage } from "../../../packages/ranking/src/builders/build-ranking-item-from-metric.ts";

process.env.ESTAT_SNAPSHOT_ONLY = "1";
process.env.R2_PUBLIC_FETCH_URL = site.R2_PUBLIC_BASE_URL;
const [input, out] = process.argv.slice(2);
if (!input || !out || input === out) throw new Error("proposals.json と出力先を指定してください");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const { proposals } = read(input);
const validate = new Ajv().compile(read(METRIC_SCHEMA));
const links = new Map(read(datasetPath("estat.ssds-level-links")).links.map(l => [l.cityStatsDataId + "|" + l.cityCat01, l]));
const pending = new Map(read(datasetPath("estat.expansion-queue")).queue
  .filter(e => e.status === "candidate" && e.levelGap).map(e => [e.cityMetricKey, e.id]));
const surveys = metric => resolveSurveyLinkage(metric, registry).surveyIds.sort();
assert(new Set(proposals.map(p => p.key)).size === proposals.length);
const results = [];
let cursor = 0;
async function inspect() {
  while (cursor < proposals.length) {
    const i = cursor++;
    const { key, years, tableManifest, latestFull, changes } = proposals[i];
    const metric = registry[key];
    const link = links.get(metric.source.statsDataId + "|" + metric.source.cdCat01);
    assert.deepEqual(metric.entities, ["city"]);
    assert.deepEqual(years, metric.years);
    assert.deepEqual(changes, {
      entities: ["prefecture", "city"], citySource: metric.source,
      source: { kind: "estat", statsDataId: link.prefStatsDataId, cdCat01: link.prefCat01,
        displayName: "社会・人口統計体系", url: metric.source.url },
    });
    assert.equal(pending.get(key), link.prefStatsDataId + "|" + link.prefCat01);
    const config = { ...metric, ...changes };
    assert(validate(config), JSON.stringify(validate.errors));
    assert.deepEqual(surveys(config), surveys(metric));
    const snapshot = await readSnapshot(config.source);
    assert.equal(snapshot?.source.manifestSha256, tableManifest);
    const { rows } = shapeForPrefecture(config, snapshot.response.GET_STATS_DATA.STATISTICAL_DATA.DATA_INF.VALUE);
    const latest = rows.map(r => r.yearCode).sort().at(-1);
    const current = rows.filter(r => r.yearCode === latest && Number.isFinite(r.value));
    const count = new Set(current.map(r => r.areaCode)).size;
    const distinct = new Set(current.map(r => r.value)).size;
    const city = await readSnapshot(config.citySource);
    assert(city?.source.manifestSha256);
    const result = await processOne(config, "", true);
    const reasons = [];
    if (result.status !== "ok" || !/city=[1-9]/.test(result.message)) reasons.push("取り込み要確認");
    if (latest !== latestFull) reasons.push("収録年と設定の差");
    if (count !== areaCodes.PREFECTURE_COUNT) reasons.push("設定範囲で47県未充足");
    if (distinct < 2) reasons.push("値に差がない");
    const check = { key, latest, latestFull, count, distinct, status: result.status, reasons,
      cityTable: config.citySource.statsDataId, cityHash: city.source.manifestSha256 };
    if (latest !== latestFull && latestFull && years.to < Number(latestFull)) {
      const extended = { ...config, years: { ...years, to: Number(latestFull) } };
      assert(validate(extended), JSON.stringify(validate.errors));
      const newer = shapeForPrefecture(extended, snapshot.response.GET_STATS_DATA.STATISTICAL_DATA.DATA_INF.VALUE).rows;
      const final = newer.filter(r => r.yearCode === latestFull && Number.isFinite(r.value));
      assert.equal(new Set(final.map(r => r.areaCode)).size, areaCodes.PREFECTURE_COUNT);
      assert.equal(final.length, areaCodes.PREFECTURE_COUNT);
      assert(new Set(final.map(r => r.value)).size > 1);
      const values = city.response.GET_STATS_DATA.STATISTICAL_DATA.DATA_INF.VALUE;
      const shape = c => shapeForCity(c, values, config.citySource).rows;
      const before = shape(config);
      const after = shape(extended);
      assert.deepEqual(after.filter(r => Number(r.yearCode) <= years.to), before);
      const extra = after.filter(r => Number(r.yearCode) > years.to);
      const test = await processOne(extended, "", true);
      check.extension = { added: extra.length, numeric: extra.filter(r => Number.isFinite(r.value)).length,
        status: test.status };
    }
    results[i] = check;
    if (result.status !== "ok") console.error(key, result.status, result.message.slice(0, 150));
  }
}
await Promise.all(Array.from({ length: 3 }, inspect));
fs.writeFileSync(out, JSON.stringify(results, null, 2) + "\n");
console.log({ checked: results.length, clean: results.filter(r => !r.reasons.length).length });
if (results.some(r => r.status === "fail")) process.exitCode = 1;
