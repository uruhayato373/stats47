/**
 * P-09 のお試し版を作り、値を販売中の版の data.csv と照合する。
 *   npx tsx packages/product-factory/scripts/build-trial-pack.mts --version <V> --sold-zip <販売版の zip>
 */
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";
import { buildTrialPack, datasetsFromSoldPack, type TrialPackSpec } from "../src/build/trial-pack";
import { parseLine } from "../src/generators/csv-import";
import { sha256 } from "../src/generators/manifest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const arg = (name: string): string => {
  const i = process.argv.indexOf(name);
  if (i < 0 || !process.argv[i + 1]) throw new Error(`${name} が必要`);
  return process.argv[i + 1];
};

const SPEC: TrialPackSpec = {
  productId: "P-09",
  indicators: ["製造品出荷額等", "製造業従業者数", "製造業付加価値額"],
  fullIndicatorCount: 132,
};

const version = arg("--version");
if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(version)) throw new Error("版の名前が不正");

// 値・年・出典は販売中の版の ZIP から読む。固定データを取り直すと販売版より新しい年になる指標がある
const soldZip = readFileSync(arg("--sold-zip"));
const pinned = sha256(soldZip);
const sold = await JSZip.loadAsync(soldZip);
const dataCsv = await sold.file("data.csv")!.async("string");
const datasets = datasetsFromSoldPack(dataCsv, await sold.file("SOURCES.csv")!.async("string"), SPEC.indicators, "miningindustry");
const outDir = resolve(root, ".local/data-packs/P-09-trial", version);
const hashes = await buildTrialPack(SPEC, datasets, outDir);

// 出力した data.csv の全セルが販売版の同じ見出しの列と一致することを確かめる
const table = (text: string) => text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean).map(parseLine);
const soldRows = table(dataCsv);
const outRows = table(readFileSync(resolve(outDir, "data.csv"), "utf8"));
const failures: string[] = [];
let checks = 0;
outRows.forEach((row, r) => row.forEach((cell, c) => {
  const soldRow = soldRows.find((x) => x[0] === row[0]);
  const soldCol = soldRows[0].indexOf(outRows[0][c]);
  checks += 1;
  if (!soldRow || soldCol < 0 || soldRow[soldCol] !== cell) failures.push(`行${r + 1} 列${c + 1}: ${cell}`);
}));
if (outRows.length !== 48 || failures.length > 0) throw new Error(`販売版と一致しない: ${failures.slice(0, 10).join(" / ")}`);
console.log(JSON.stringify({ outDir, soldSha256: pinned, comparedCells: checks, files: hashes }, null, 2));
