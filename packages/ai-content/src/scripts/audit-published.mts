import "dotenv/config";

/**
 * audit-published.mts — 公開中のランキング解説 (R2 の ai-content.json) の全件を、公開前と同じ検査に通す (読み取り専用)。
 *
 * 是正の列 (build-ai-content-queue) は観測値との照合をせずに合格と数えるので、検査を足す前に公開した解説の
 * 誤りは列に出ない (AICONTENT-SCOPE-REGEN-01)。ここで全件を照合し、直す対象を検索の表示の多い順に並べる。
 * 取得できなかったキーは「合格」に数えず、unread に分ける。
 *
 * Usage (リポジトリの根で):
 *   NODE_OPTIONS='--conditions react-server' R2_PUBLIC_FETCH_URL=https://storage.stats47.jp \
 *     npx tsx packages/ai-content/src/scripts/audit-published.mts [--keys a,b] [--gsc <pages.csv>] [--out <file.json>]
 */
import fs from "node:fs";
import { auditRow, loadRow, loadValueContext } from "@stats47/ops/ai-content/audit-ai-content.mjs";
import { findNationalClaimErrors } from "../audit/national-claim-audit";
import { findRegionClaimErrors } from "../audit/region-claim-audit";
import { buildRankingContentInput } from "./build-input";

const KEYS_FILE = "apps/web/src/config/sitemap-ranking-keys.ts";
const CONCURRENCY = 8;

interface Finding {
  code: string;
  message: string;
}
interface AuditedKey {
  rankingKey: string;
  title: string;
  yearCode: string;
  impressions: number;
  findings: Finding[];
}

const option = (name: string) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};

function impressionsByKey(file: string | undefined): Map<string, number> {
  if (!file) return new Map();
  const rows = fs.readFileSync(file, "utf8").split("\n").slice(1);
  return new Map(
    rows.flatMap((line) => {
      const m = line.match(/^https:\/\/stats47\.jp\/ranking\/([a-z0-9-]+),\d+,(\d+),/);
      return m ? [[m[1], Number(m[2])] as const] : [];
    }),
  );
}

async function auditKey(rankingKey: string): Promise<Omit<AuditedKey, "impressions">> {
  const row = await loadRow({ key: rankingKey });
  const [context, meta] = await Promise.all([
    loadValueContext({ key: rankingKey, yearCode: row.yearCode }),
    buildRankingContentInput(rankingKey),
  ]);
  if (!context || !meta) throw new Error("観測値を取得できない");
  const findings: Finding[] = auditRow(row, { valueContext: context }).blockers.map(
    (b: { code: string; msg: string }) => ({ code: b.code, message: b.msg }),
  );
  // 本文の年が最新年と違う解説は、最新年の値と照らさない (stale-year として上で出る)
  if (String(row.yearCode).slice(0, 4) === meta.yearCode) {
    const answers = (JSON.parse(String(row.faq || "{}")).items ?? []).map((i: { answer?: string }) => i.answer ?? "").join("\n");
    for (const e of findRegionClaimErrors(String(row.regionalAnalysis ?? ""), meta.input.allPrefectures, meta.input.average)) {
      findings.push({ code: "region-claim", message: `${e.region}: 「${e.raw}」→ ${e.fact}` });
    }
    for (const [label, text] of [["insights", String(row.insights ?? "")], ["faq", answers]] as const) {
      for (const e of findNationalClaimErrors(text, meta.input)) {
        findings.push({ code: `national-${e.kind}`, message: `${label}: 「${e.raw}」→ ${e.fact}` });
      }
    }
  }
  return { rankingKey, title: meta.rankingName, yearCode: String(row.yearCode), findings };
}

async function main() {
  const keys =
    option("--keys")?.split(",") ??
    [...fs.readFileSync(KEYS_FILE, "utf8").matchAll(/^\s+"([a-z0-9-]+)",$/gm)].map((m) => m[1]);
  const impressions = impressionsByKey(option("--gsc"));
  const audited: AuditedKey[] = [];
  const unread: { rankingKey: string; reason: string }[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < keys.length) {
        const key = keys[next++];
        try {
          audited.push({ ...(await auditKey(key)), impressions: impressions.get(key) ?? 0 });
        } catch (error) {
          unread.push({ rankingKey: key, reason: error instanceof Error ? error.message : String(error) });
        }
      }
    }),
  );
  const failed = audited
    .filter((a) => a.findings.length > 0)
    .sort((a, b) => b.impressions - a.impressions || a.rankingKey.localeCompare(b.rankingKey));
  const byCode: Record<string, number> = {};
  for (const a of failed) for (const code of new Set(a.findings.map((f) => f.code))) byCode[code] = (byCode[code] ?? 0) + 1;
  const report = {
    generatedAt: new Date().toISOString(),
    total: keys.length,
    passed: audited.length - failed.length,
    failed: failed.length,
    unread,
    byCode,
    keys: failed,
  };
  const out = option("--out");
  if (out) fs.writeFileSync(out, `${JSON.stringify(report, null, 1)}\n`);
  console.log(JSON.stringify({ ...report, keys: undefined, unread: unread.length }, null, 1));
}

main().catch((error) => {
  process.stderr.write(`[audit-published] ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
