// npm run estat:ssds-cities -- --out /tmp/cities.csv
// 市区町村の表から逆引きする。表の分類行、対応する県の項目、既存の採用状況と公開対象自治体の実数を区別する。
import fs from "node:fs";
import path from "node:path";
import { buildMunicipalityEntityPolicy, listPublishableMunicipalities } from "@stats47/area";
import { METRICS_REGISTRY as registry } from "@stats47/data-configs";
import { MUNICIPALITY_METRIC_AVAILABILITY as availability } from "@stats47/data-configs/geo-scope";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { readSnapshot } from "../../../packages/data-configs/scripts/lib/estat-table-reader.ts";
import { stripCatCodePrefix } from "../../../packages/ops/src/estat/ssds-level-coverage.mjs";
import { findCoverageDrift } from "../../../packages/ops/src/estat/ssds-city-coverage.mjs";
import { toCsv } from "../../../packages/ops/src/products/lib/muni-data-product.mjs";

const out = process.argv[2] === "--out" && process.argv[3];
if (!out) throw new Error("--out <path> を指定してください");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const cities = new Set(listPublishableMunicipalities(buildMunicipalityEntityPolicy()).map(c => c.code));
const links = read(datasetPath("estat.ssds-level-links")).links;
const meta = datasetDir("estat.meta");
const files = fs.readdirSync(meta).filter(f => /^0000020[23]\d{2}\.json$/.test(f)).sort();
if (files.length !== 22) throw new Error("市区町村22表のメタを確認してください");
const rows = [];
for (const file of files) {
  const { statsDataId, dimensions } = read(path.join(meta, file));
  const axis = dimensions.find(d => d.id === "cat01");
  if (axis.valueCount !== axis.sampleValues.length) throw new Error("分類行の欠落 " + statsDataId);
  for (const { code, name, unit } of axis.sampleValues) {
    const link = links.find(l => l.cityStatsDataId === statsDataId && l.cityCat01 === code);
    const matches = Object.values(registry).filter(m => {
      const s = m.citySource ?? m.source;
      if (s.statsDataId === statsDataId && s.cdCat01 === code) return true;
      return !m.citySource && link && s.statsDataId === link.prefStatsDataId && s.cdCat01 === link.prefCat01;
    });
    const published = matches.filter(m => availability[m.key]?.status === "published");
    rows.push({
      区分: published.length ? "公開指標と対応" : matches.length ? "既存定義を確認" : "直接対応なし",
      表ID: statsDataId, コード: code, 指標: stripCatCodePrefix(name), 単位: unit,
      県表ID: link?.prefStatsDataId, 県コード: link?.prefCat01, 対応キー: matches.map(m => m.key).join(" / "),
      実測: published.length ? "公開分は除外" : "写しなし", 数値の最新年: null, 対象自治体数: null, 値の種類: null, 重複: null,
    });
  }
}
const pending = rows.filter(x => x.区分 !== "公開指標と対応");
let cursor = 0;
async function inspect() {
  while (cursor < pending.length) {
    const r = pending[cursor++];
    const snapshot = await readSnapshot({ kind: "estat", statsDataId: r.表ID, cdCat01: r.コード });
    if (!snapshot) continue;
    const values = snapshot.response.GET_STATS_DATA.STATISTICAL_DATA.DATA_INF.VALUE
      .filter(x => cities.has(x["@area"]) && String(x.$ ?? "").trim() && Number.isFinite(Number(x.$)));
    const year = x => String(x["@time"]).slice(0, 4);
    const latest = values.reduce((max, v) => year(v) > max ? year(v) : max, "");
    const current = values.filter(v => year(v) === latest);
    r.実測 = latest ? "数値あり" : "数値なし";
    r.数値の最新年 = latest;
    r.対象自治体数 = new Set(current.map(v => v["@area"])).size;
    r.値の種類 = new Set(current.map(v => Number(v.$))).size;
    r.重複 = current.length - r.対象自治体数;
  }
}
await Promise.all(Array.from({ length: 4 }, inspect));
const decisions = read(datasetPath("estat.ssds-city-coverage")).items;
for (const r of rows) r.採否 = decisions[`${r.表ID}|${r.コード}`]?.decision ?? "";
fs.writeFileSync(out, toCsv(Object.keys(rows[0]), rows.map(r => Object.values(r)), { bom: true }));
console.log({ total: rows.length, checked: pending.length, numeric: pending.filter(r => r.実測 === "数値あり").length });
const drift = findCoverageDrift(pending, decisions);
if (drift.length) {
  console.error(`採否の台帳 (estat.ssds-city-coverage) とずれている ${drift.length} 件\n${drift.join("\n")}`);
  process.exitCode = 1;
}
