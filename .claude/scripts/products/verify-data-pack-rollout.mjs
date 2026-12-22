#!/usr/bin/env node
/**
 * データ商品の非公開試作・原稿・導線の生成物を読み直して検査し、証跡 data/products/rollout-evidence.json を書く。
 * DATA-PACK-ROLLOUT-01。生成物の実体は git 外 (.local/)。証跡には置き場・SHA・件数・理由だけを書き、本文を写さない。
 *
 *   node .claude/scripts/products/verify-data-pack-rollout.mjs [--only drafts|prototypes|guidance] [--local-root <dir>]
 *
 * --local-root の既定は、作業ツリーが git worktree でも本体の .local を指す (git の共通ディレクトリの親)。
 * --only で一部だけ検査したときは、他の節は前回の証跡を残す。
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { datasetPath } from "../../../config/datasets.mjs";
import { loadRolloutInputs } from "../../../packages/ops/src/products/lib/data-pack-rollout-io.mjs";
import { buildPopulation } from "../../../packages/ops/src/products/lib/data-pack-rollout.mjs";
import { checkLpNote, checkPromo } from "../../../packages/ops/src/products/lib/data-pack-draft-check.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const { values } = parseArgs({ options: { only: { type: "string" }, "local-root": { type: "string" } } });
const commonDir = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: ROOT, encoding: "utf8" }).trim();
const LOCAL_ROOT = values["local-root"] ? resolve(values["local-root"]) : dirname(commonDir);
const sha = (buf) => createHash("sha256").update(buf).digest("hex");
const readMaybe = (abs) => (existsSync(abs) ? readFileSync(abs, "utf8") : null);

const inputs = loadRolloutInputs(ROOT);
const evidencePath = join(ROOT, datasetPath("products.rollout-evidence"));
const prev = existsSync(evidencePath) ? JSON.parse(readFileSync(evidencePath, "utf8")) : { schemaVersion: 1, prototypes: [], drafts: [], guidance: [] };
const population = buildPopulation({ articles: inputs.articles, landings: inputs.landings, evidence: inputs.evidence, ledgerProducts: inputs.ledger.products });
const licenses = JSON.parse(readFileSync(join(ROOT, datasetPath("products.licenses")), "utf8")).licenses;
const packs = JSON.parse(readFileSync(join(ROOT, datasetPath("products.packs")), "utf8")).packs;
const standalone = JSON.parse(readFileSync(join(ROOT, datasetPath("products.standalone-note")), "utf8")).products;
const deliveryLedger = inputs.deliveries;

const countsByProduct = Object.fromEntries(inputs.evidence.map((e) => [e.productId, e.included.flatMap((t) => [...t.matchAll(/(\d{1,4})\s*指標/g)].map((m) => Number(m[1])))]));

function contextFor(row) {
  const ev = inputs.evidence.find((e) => e.productId === row.productId);
  const licenseId = packs[row.productId]?.licenseId ?? standalone.find((s) => s.id === row.productId)?.licenseId;
  return {
    priceYen: row.priceYen,
    deliveryVersion: ev?.deliveryVersion ?? null,
    exampleIds: row.exampleIds,
    figureFiles: (ev?.examples ?? []).flatMap((e) => e.figures.map((f) => f.file)),
    included: row.included,
    // 販売版の記載に無い数でも、指標の選定記録 (selectedMetrics) の件数は事実として使える
    extraCounts: ev?.selectedMetrics ? [ev.selectedMetrics.length] : [],
    clientWork: licenses[licenseId]?.clientWork ?? null,
    countsByProduct,
  };
}

function verifyDrafts() {
  return population.rows.filter((r) => r.productId).map((row) => {
    const rel = (name) => `.local/product-portfolio/drafts/${row.productId}/${name}`;
    const file = (name) => readMaybe(join(LOCAL_ROOT, rel(name)));
    const lp = file("lp.md"), note = file("note.md"), promo = file("promo.md");
    const ctx = contextFor(row);
    const out = { productId: row.productId };
    if (lp) {
      const r = checkLpNote({ lp, note, ctx });
      out.lpNote = { path: rel("lp.md"), sha256: sha(lp + (note ?? "")), sections: r.sections, failures: r.failures };
    }
    const revision = file("revision.md");
    const cand = (deliveryLedger?.candidates ?? []).find((c) => c.subjectId === row.productId && c.kind === "revision");
    if (cand || revision) {
      const failures = [];
      if (!revision) failures.push("改訂候補があるのに差分原稿 revision.md が無い");
      else if (!cand) failures.push("差分原稿があるのに改訂候補が無い");
      else {
        if (!revision.includes(cand.candidateVersion)) failures.push(`候補版 ${cand.candidateVersion} の記載なし`);
        for (const f of cand.files.filter((x) => x.origin === "added")) if (!revision.includes(f.path)) failures.push(`追加ファイル ${f.path} の記載なし`);
        for (const line of revision.match(/`[^`]+\.(xlsx|csv|md|svg)`/g) ?? []) if (!cand.files.some((f) => `\`${f.path}\`` === line)) failures.push(`候補に無いファイル: ${line}`);
      }
      out.revision = { path: rel("revision.md"), sha256: sha(revision ?? ""), failures };
    }
    if (promo) {
      const r = checkPromo({ promo, ctx });
      out.promo = { path: rel("promo.md"), sha256: sha(promo), sections: r.sections, failures: r.failures };
    }
    return out;
  });
}

/** 試作の検査は生成器が書いた検査結果 (verification.json) を読み、出力ファイルの SHA を取り直して突合する */
function verifyPrototypes() {
  const manifestPath = join(LOCAL_ROOT, ".local/data-packs/_prototypes/index.json");
  if (!existsSync(manifestPath)) return [];
  const index = JSON.parse(readFileSync(manifestPath, "utf8"));
  return index.entries.map((entry) => {
    const abs = join(LOCAL_ROOT, entry.output);
    const failures = [...(entry.failures ?? [])];
    let digest = "0".repeat(64);
    if (!existsSync(abs)) failures.push("出力ファイルなし");
    else {
      digest = sha(readFileSync(abs));
      if (digest !== entry.sha256) failures.push("出力ファイルの SHA が検査時と違う");
    }
    return {
      subjectId: entry.subjectId,
      kind: entry.kind,
      dataMode: entry.dataMode,
      passed: failures.length === 0 && entry.passed,
      checks: entry.checks,
      failures,
      unverified: entry.unverified ?? [],
      output: { path: entry.output, sha256: digest },
      command: entry.command,
      ...(entry.lineage ? { lineage: entry.lineage } : {}),
    };
  });
}

function verifyGuidance() {
  // 入口の検査 (apps/web/scripts/check-ranking-guidance.ts) をその場で流し、書かれた結果を読む。失敗しても結果は書かれるので止めない
  try {
    execFileSync("npx", ["tsx", "scripts/check-ranking-guidance.ts"], { cwd: join(ROOT, "apps/web"), stdio: "inherit" });
  } catch {
    console.error("[rollout-evidence] 入口の検査に不合格の商品があります (結果は guidance に記録)");
  }
  const path = join(LOCAL_ROOT, ".local/data-packs/_prototypes/guidance-check.json");
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")).products : prev.guidance;
}

const only = values.only;
const next = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  prototypes: !only || only === "prototypes" ? verifyPrototypes() : prev.prototypes,
  drafts: !only || only === "drafts" ? verifyDrafts() : prev.drafts,
  guidance: !only || only === "guidance" ? verifyGuidance() : prev.guidance,
};
writeFileSync(evidencePath, `${JSON.stringify(next, null, 2)}\n`);
const bad = (list, pick) => list.filter((x) => pick(x)?.failures?.length || pick(x) === undefined).length;
console.log(`[rollout-evidence] 試作 ${next.prototypes.length} 件 (不合格 ${next.prototypes.filter((p) => !p.passed).length})・原稿 ${next.drafts.length} 商品 (LP/note の不一致 ${bad(next.drafts, (d) => d.lpNote)}・販促 ${bad(next.drafts, (d) => d.promo)})・導線 ${next.guidance.length} 件`);
for (const d of next.drafts) for (const k of ["lpNote", "promo"]) if (d[k]?.failures.length) console.log(`  ${d.productId} ${k}: ${d[k].failures.join(" / ")}`);
