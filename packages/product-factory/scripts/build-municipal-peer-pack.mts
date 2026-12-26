/**
 * 市区町村の年齢別の移動の同規模比較パック (MUNI-MIGRATION・非公開の試作) を .local/data-packs/ に作り、検算する。
 * 入力は独自分析が公開 R2 から控えた市区町村の値 (.local/analysis/growth/cache/<指標>.city.json)。この CLI は取得しない。
 * 販売・出品・台帳登録はしない。
 *
 *   npx tsx packages/product-factory/scripts/build-municipal-peer-pack.mts --version <NEW_VERSION> [--input <cache の場所>] [--verify-only]
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import JSZip from "jszip";
import { buildMunicipalityEntityPolicy, listPublishableMunicipalities } from "@stats47/area";
import { serializeSourcesCsv, type SourceRow } from "../src/data/sources";
import { renderLicenseText } from "../src/licenses/license-text";
import {
  PEER_FILE_DATE,
  PEER_METRICS,
  PEER_YEARS,
  buildPeerRows,
  buildPeerWorkbook,
  peerAnnualCsv,
  peerNotes,
  peerTableCsv,
  type PeerTown,
} from "../src/generators/municipal-peer";
import { verifyPeerWorkbook } from "../src/generators/municipal-peer-verify";
import { auditWorkbook } from "../src/generators/workbook-audit";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const PRODUCT_ID = "MUNI-MIGRATION";
const TITLE = "市区町村の年齢別の移動 同じ人口区分の町との比較 (2023〜2025年)";
const { values: args } = parseArgs({
  options: { version: { type: "string" }, input: { type: "string" }, "verify-only": { type: "boolean" } },
});
const version = args.version;
if (!version || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(version)) throw new Error("--version が必要です");
const input = resolve(args.input ?? join(ROOT, ".local/analysis/growth/cache"));
const out = join(ROOT, ".local/data-packs", PRODUCT_ID, version);
const sha = (b: Buffer | string) => createHash("sha256").update(b).digest("hex");

interface CityRow { areaCode: string; areaName: string; yearCode: string; value: number | null }
const inputs: { file: string; sha256: string; retrievedAt: string }[] = [];
function load(key: string): CityRow[] {
  const file = join(input, `${key}.city.json`);
  if (!existsSync(file)) throw new Error(`入力がありません: ${file} (.claude/scripts/analysis/growth の load が公開 R2 から控える)`);
  const bytes = readFileSync(file);
  inputs.push({ file: `${key}.city.json`, sha256: sha(bytes), retrievedAt: statSync(file).mtime.toISOString().slice(0, 10) });
  return JSON.parse(bytes.toString("utf8"));
}

const municipalities = listPublishableMunicipalities(buildMunicipalityEntityPolicy());
const population = load("total-population");
const migration = new Map(PEER_METRICS.map((m) => [m.key, load(m.key)]));

const index = (rows: CityRow[]) => new Map(rows.map((r) => [`${r.areaCode}|${String(r.yearCode).slice(0, 4)}`, r]));
const popIndex = index(population);
const migrationIndex = new Map([...migration].map(([k, rows]) => [k, index(rows)]));

const towns: PeerTown[] = municipalities.map((m) => ({
  code: m.code,
  name: m.name,
  population: popIndex.get(`${m.code}|2020`)?.value ?? null,
  counts: Object.fromEntries(PEER_METRICS.map((metric) => [
    metric.key,
    Object.fromEntries(PEER_YEARS.map((y) => [y, migrationIndex.get(metric.key)!.get(`${m.code}|${y}`)?.value ?? null])),
  ])),
}));

// 入力そのものの検算。国内の移動は全国で打ち消し合い、政令指定都市の値は区の合計と一致する
const sourceChecks: { name: string; checks: number; failures: string[] } = { name: "入力", checks: 0, failures: [] };
const codes = new Set(municipalities.map((m) => m.code));
for (const metric of PEER_METRICS) {
  for (const year of PEER_YEARS) {
    const rows = migration.get(metric.key)!.filter((r) => String(r.yearCode).startsWith(year));
    const published = rows.filter((r) => codes.has(r.areaCode));
    const total = published.reduce((t, r) => t + (r.value ?? 0), 0);
    sourceChecks.checks += 1;
    if (total !== 0) sourceChecks.failures.push(`${metric.label} ${year}: 全国の合計が0でない (${total})`);
    const wards = rows.filter((r) => !codes.has(r.areaCode));
    for (const city of published) {
      const own = wards.filter((w) => w.areaName.startsWith(`${city.areaName} `));
      if (own.length === 0) continue;
      sourceChecks.checks += 1;
      const wardTotal = own.reduce((t, w) => t + (w.value ?? 0), 0);
      if (wardTotal !== city.value) sourceChecks.failures.push(`${city.areaName} ${metric.label} ${year}: 市 ${city.value} と区の合計 ${wardTotal} が違う`);
    }
  }
}

const rows = buildPeerRows(towns);
const selection = ["07203", "07204", "07202"]; // 既定の例 (福島県の郡山市・いわき市・会津若松市)
const retrievedAt = inputs.map((i) => i.retrievedAt).sort().reverse()[0];
const migrationUrl = "https://www.e-stat.go.jp/dbview?sid=0003419945";
const peerSources = [
  ...PEER_METRICS.map((m) => ({ label: `${m.label}の転入超過数`, survey: "住民基本台帳人口移動報告 (総務省)", statsDataId: "0003419945", url: migrationUrl, retrievedAt })),
  { label: "人口 (2020年)", survey: "社会・人口統計体系 (国勢調査)", statsDataId: "0000020201", url: "https://www.stat.go.jp/data/ssds/index.htm", retrievedAt },
];
const workbook = await buildPeerWorkbook({ title: TITLE, rows, selection, sources: peerSources });
const again = await buildPeerWorkbook({ title: TITLE, rows: buildPeerRows(towns), selection, sources: peerSources });
const annual = peerAnnualCsv(rows);
const table = peerTableCsv(rows);

const nameOf = (code: string) => rows.find((r) => r.town.code === code)!.town.name;
const zeroPopulation = rows.find((r) => !r.town.population);
const smallest = rows.filter((r) => r.town.population).sort((a, b) => a.town.population! - b.town.population!)[0];
const alternates = [
  [nameOf("01100"), nameOf("13101"), nameOf("47382")],
  [smallest.town.name, zeroPopulation?.town.name ?? nameOf("01202"), nameOf("22130")],
  [nameOf("07204"), nameOf("07204"), "存在しない町"],
  ["存在しない町", nameOf("14100"), nameOf("27100")],
];
const verified = await verifyPeerWorkbook(workbook, annual, alternates);
const audit = await auditWorkbook(workbook, PEER_METRICS.length);
const deterministic = sha(workbook) === sha(again);

const sourceRows: SourceRow[] = peerSources.map((s) => ({
  surveyName: s.survey,
  tableName: s.label,
  statsDataId: s.statsDataId,
  url: s.url,
  year: s.label.startsWith("人口") ? "2020" : "2025",
  retrievedAt: s.retrievedAt,
  unit: "人",
  transform: s.label.startsWith("人口")
    ? "人口区分と率の分母に使う。stats47 が公開 R2 (app/stats/total-population) の市区町村の値から抽出。"
    : `${PEER_YEARS.join("・")}年の転入超過数の年平均を 2020年の総人口千人当たりにした。stats47 が公開 R2 の市区町村の値から抽出し、順位と中央値を計算。`,
  notes: "出典の表を基に stats47 が加工・作成。国・府省・自治体の公認や推奨を示すものではありません。",
}));
const license = renderLicenseText("single-corporate", sourceRows).replace("都道府県データ資料", "市区町村データ資料");
const readme = [
  `# ${TITLE}`,
  "",
  "自分の町の年代別の転入超過を、同じ人口区分の町と比べる Excel です。地方版総合戦略や人口ビジョンの現状分析で、他の町との位置を1枚にする作業を想定しています。",
  "",
  "## 中身",
  "",
  "| ファイル | 内容 |",
  "|---|---|",
  `| product.xlsx | 町を選ぶ比較表・順位・グラフと、全 ${rows.length} 市区町村の値 |`,
  "| data/peer-table.csv | 同じ値を1町1行にした CSV (UTF-8 BOM) |",
  `| data/migration-annual.csv | 加工前の年ごとの転入超過数 (${PEER_YEARS.join("・")}年) |`,
  "| SOURCES.csv | 出典と加工の内容 |",
  "| LICENSE-ja.txt | 利用条件 |",
  "",
  "## 値の定義と欠測の扱い",
  "",
  ...peerNotes().map((n) => `- ${n}`),
  zeroPopulation ? `- 率を出さない町は ${rows.filter((r) => !r.town.population).map((r) => r.town.name).join("、")} (2020年の人口が0)。` : "",
  "",
  "## この資料で分からないこと",
  "",
  "- 移動の理由、同じ世帯の移動かどうか、施策の効果は分かりません。",
  "- 2023〜2025年の3年の値です。過去からの変化は分かりません。",
  "- 同じ元の値は e-Stat の住民基本台帳人口移動報告から無料で取得できます。この資料が省くのは、年代の切り出し、人口との結合、区分内と県内の順位の計算です。",
  "- Excel の実機 (Windows・Mac の Microsoft 365) での表示と操作は確認していません。",
  "",
].join("\n");

const files = new Map<string, Buffer>([
  ["product.xlsx", workbook],
  ["data/peer-table.csv", Buffer.from(table)],
  ["data/migration-annual.csv", Buffer.from(annual)],
  ["SOURCES.csv", Buffer.from(serializeSourcesCsv(sourceRows))],
  ["LICENSE-ja.txt", Buffer.from(license)],
  ["README-ja.md", Buffer.from(readme)],
]);
const zip = new JSZip();
for (const [name, body] of files) zip.file(`${PRODUCT_ID}/${name}`, body, { date: PEER_FILE_DATE, createFolders: false });
const archive = Buffer.from(await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));

const failures = [...sourceChecks.failures, ...verified.failures, ...audit.failures, ...(deterministic ? [] : ["2回の生成で Excel の SHA が違う"])];
const manifest = {
  productId: PRODUCT_ID,
  version,
  status: "non-public-trial",
  inputs,
  towns: rows.length,
  checks: { source: sourceChecks.checks, workbook: verified.checks, audit: audit.checks, deterministic },
  failures,
  files: [...files].map(([path, body]) => ({ path, bytes: body.length, sha256: sha(body) })),
  archive: { path: `${PRODUCT_ID}.zip`, bytes: archive.length, sha256: sha(archive) },
};
console.log(JSON.stringify({ towns: rows.length, checks: manifest.checks, failures: failures.slice(0, 10), xlsx: sha(workbook), archive: manifest.archive.sha256, bytes: archive.length }, null, 2));
if (failures.length) process.exit(1);
if (!args["verify-only"]) {
  mkdirSync(join(ROOT, ".local/data-packs", PRODUCT_ID), { recursive: true });
  mkdirSync(out); // 既存の版は上書きしない
  mkdirSync(join(out, "data"));
  for (const [name, body] of files) writeFileSync(join(out, name), body);
  writeFileSync(join(out, `${PRODUCT_ID}.zip`), archive);
  writeFileSync(join(out, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(out);
}
