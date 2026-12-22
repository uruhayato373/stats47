/**
 * 納品候補の台帳 (products.delivery-candidates) と実物の ZIP を読み直して照合する (DATA-PACK-ROLLOUT-01 PHASE 21)。
 * 作成後の差し替え・欠落・旧版の混入を検出する。販売できるかは status (承認の記録) で判定し、検査の合格だけでは販売可能にしない。
 *
 *   npm run products:deliveries:check            # 不合格・欠落があれば exit 1
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { datasetPath } from "../../../config/datasets.mjs";
import { verifyDeliveryCandidate, type DeliveryCandidate } from "../../../packages/product-factory/src/build/delivery-candidate";

const ROOT = path.resolve(__dirname, "../../..");
const BASE = path.dirname(execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: ROOT, encoding: "utf8" }).trim());
const PACKS = path.join(BASE, ".local/data-packs");

type Row = DeliveryCandidate & { kind: string; passed: boolean; status: string; restore?: { sha256: string } };
const ledger = JSON.parse(fs.readFileSync(path.join(ROOT, datasetPath("products.delivery-candidates")), "utf8")) as { revision: string; candidates: Row[] };

async function main() {
  let bad = 0;
  for (const c of ledger.candidates) {
    const zipPath = path.join(BASE, c.zip.path);
    if (!fs.existsSync(zipPath)) { console.log(`✗ ${c.subjectId}: 候補の ZIP が無い (${c.zip.path})`); bad++; continue; }
    let base: Buffer | undefined;
    if (c.kind === "revision") {
      const p = path.join(PACKS, "_sold-archives", c.subjectId, `${c.restore?.sha256}.zip`);
      if (!fs.existsSync(p)) { console.log(`✗ ${c.subjectId}: 照合に使う販売中の版が無い (${p})`); bad++; continue; }
      base = fs.readFileSync(p);
    }
    const v = await verifyDeliveryCandidate(fs.readFileSync(zipPath), c, base);
    const sellable = ["approved", "published"].includes(c.status);
    if (v.failures.length) bad++;
    console.log(`${v.failures.length ? "✗" : "✓"} ${c.subjectId} ${c.candidateVersion} 検査 ${v.checks} 件${v.failures.length ? ` ${v.failures.slice(0, 3).join(" / ")}` : ""} — ${sellable ? "販売可能 (承認済み)" : `販売不可 (${c.status}: 実機確認と承認の記録が無い)`}`);
  }
  console.log(`[deliveries] ${ledger.revision}: ${ledger.candidates.length} 件・不合格 ${bad} 件`);
  if (bad) process.exitCode = 1;
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
