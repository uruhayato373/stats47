// 週次の列挙後に、観測値を保存せず検査結果だけを更新する。
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { verifiedProposal } from "../../../packages/ops/src/estat/expansion-tracking.mjs";
import { datasetPath } from "../../../config/datasets.mjs";

const exportPath = process.argv[2] === "--proposals" && process.argv[3];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ssds-audit-"));
const file = name => path.join(dir, name + ".json");
const read = name => JSON.parse(fs.readFileSync(file(name), "utf8"));
const run = (script, ...args) => execFileSync(process.execPath, [
  "--import", "tsx", path.join(import.meta.dirname, script), ...args,
], { stdio: "inherit" });

try {
  run("audit-ssds-observations.mjs", "--out", file("observations"));
  run("audit-indicator-expansion.mjs", "--screen-only", "--observations", file("observations"), "--out", dir);
  run("check-expansion-proposals.mjs", file("proposals"), file("dry"));
  const { manifests, checks } = read("checks");
  const dry = new Map(read("dry").map(x => [x.key, x]));
  for (const check of Object.values(checks)) {
    if (!check.cityKey || check.issues.length) continue;
    const result = dry.get(check.cityKey);
    assert(result && result.latestFull === check.year, "取り込み検証が不完全 " + check.cityKey);
    manifests[result.cityTable] = result.cityHash;
    check.cityTable = result.cityTable;
    check.testedYear = result.latest ?? null;
    check.issues.push(...result.reasons);
    if (result.extension) check.extension = result.extension;
    dry.delete(check.cityKey);
  }
  assert.equal(dry.size, 0);
  const out = datasetPath("estat.expansion-audit");
  const lines = Object.entries(checks).sort(([a], [b]) => a.localeCompare(b)).map(([id, check]) =>
    '  ' + JSON.stringify(id) + ': ' + JSON.stringify(check));
  const header = JSON.stringify({ checkedAt: new Date().toISOString(), manifests }, null, 1);
  fs.writeFileSync(out + ".tmp", header.slice(0, -2) + ',\n "checks": {\n' + lines.join(',\n') + '\n }\n}\n');
  fs.renameSync(out + ".tmp", out);
  if (exportPath) {
    const verified = new Map(Object.values(checks).filter(verifiedProposal).map(c => [c.cityKey, c]));
    const proposals = read("proposals").proposals.filter(p => verified.has(p.key));
    for (const p of proposals) {
      const c = verified.get(p.key);
      p.cityManifest = manifests[c.cityTable];
      if (c.extension) p.changes.years = { ...p.years, to: Number(c.year) };
    }
    fs.writeFileSync(exportPath, JSON.stringify({ status: "review", proposals }, null, 2) + "\n");
  }
  console.log(out, lines.length);
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
