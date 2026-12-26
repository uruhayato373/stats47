import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { readCsvParts, writeCsvParts } from "../lib/csv-parts.cjs";

const ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const temp = () => mkdtempSync(join(tmpdir(), "csv-parts-"));
const csv = (n) => `page,clicks\n${Array.from({ length: n }, (_, i) => `https://stats47.jp/p/${i},${i}`).join("\n")}\n`;

test("上限を超えた CSV は分冊になり、つないで読むと元と 1 バイトも違わない", () => {
  const dir = temp();
  const path = join(dir, "pages.csv");
  const written = writeCsvParts(path, csv(200), 1000);
  assert.ok(written.length > 2);
  for (const file of written) {
    assert.ok(statSync(file).size <= 1000, file);
    assert.match(readFileSync(file, "utf8"), /^page,clicks\n/);
  }
  assert.equal(readCsvParts(path), csv(200));
});

test("取り直して小さくなったら、余った分冊を消す (古い行を混ぜない)", () => {
  const dir = temp();
  const path = join(dir, "pages.csv");
  writeCsvParts(path, csv(200), 1000);
  writeCsvParts(path, csv(3), 1000);
  assert.deepEqual(readdirSync(dir), ["pages.csv"]);
  assert.equal(readCsvParts(path), csv(3));
});

test("引用符の中の改行・末尾の改行なしでも行を壊さない", () => {
  const path = join(temp(), "q.csv");
  const text = `query,clicks\n"a\nb ""c""",1\n${"x".repeat(40)},2\n"d\ne",3`;
  writeCsvParts(path, text, 50);
  assert.equal(readCsvParts(path), text);
});

test("1 冊目が無いときは空にせず例外にする", () => {
  assert.throws(() => readCsvParts(join(temp(), "none.csv")), /ENOENT/);
});

test("GSC のページ別 CSV を読むコードは、分冊をつなぐ共通関数を通る", () => {
  const files = execFileSync("git", ["grep", "-lE", "pages(-finalized7d)?\\.csv[\"'`]|PAGES_FINALIZED_FILE", "--", "*.mjs", "*.cjs", "*.ts", ":!**/__tests__/**"], { cwd: ROOT, encoding: "utf8" }).trim().split("\n");
  // CSV を読まない (名前の表示・定義だけ)、または共通の読み手に渡すだけのファイル
  const viaOther = [
    "packages/ops/src/metrics/lib/csv-parts.cjs",
    "packages/ops/src/estat/build-expansion-queue.mjs", // 最新の週を選ぶために有無だけを見る
    "packages/ops/src/metrics/lib/adsense-report-contract.mjs",
    "packages/ops/src/metrics/lib/weekly-summary.mjs",
    "packages/ops/src/metrics/page-type.mjs",
  ];
  const direct = files.filter((file) => {
    const source = readFileSync(join(ROOT, file), "utf8");
    if (viaOther.includes(file) || /csv-parts/.test(source)) return false;
    // 管理画面は state-io の readCsv (中で共通関数を使う) を通る
    return !(file.startsWith("apps/admin/") && /readCsv[^\n]*from ["'][^"']*state-io["']|state-io/.test(source));
  });
  assert.deepEqual(direct, []);
});
