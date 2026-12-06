/**
 * 公開中の AI 解説の「N県」の数え方を機械で直す (AI-CONTENT-COUNT-UNIT-01)。
 *
 * 公開 R2 の ai-content.json と values.json を読み、lib/pref-count-unit.mjs で置き換える。
 * 置き換え後の row は audit-ai-content.mjs の auditRow (実データ照合あり) に通し、
 * pref-count-unit が 0 で、置き換え前に無かった blocker が増えていない row だけを採る。
 *
 *   node .claude/scripts/ai-content/fix-count-unit.mjs                 # dry-run: 件数と前後の例 (何も書かない)
 *   node .claude/scripts/ai-content/fix-count-unit.mjs --limit 50      # 先頭 N 件だけ
 *   node .claude/scripts/ai-content/fix-count-unit.mjs --apply --out .local/r2 --keys-out keys.txt
 *       # 採った row を <out> の下に R2 と同じキー (RANKING_R2_PREFIX/<key>/ai-content.json) で書き、key の一覧を書く (R2 へは送らない)
 *
 * R2 への送信は publish-ai-content.yml の rewrite=count-unit (正本の上書きなのでオーナーの承認が要る)。
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { R2_PUBLIC_ORIGIN, RANKING_R2_PREFIX } from "../../../r2-storage/mirror/r2-keys.mjs";
import { auditRow, loadValueContext } from "./audit-ai-content.mjs";
import { fixPrefCountUnit, fixRowPrefCountUnit } from "./lib/pref-count-unit.mjs";

const R2 = process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN;
const CONCURRENCY = 16;
const EXAMPLE_COUNT = 8;
const COUNT_CODE = "pref-count-unit";

function parseArgs(argv) {
  const get = (name) => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  return {
    apply: argv.includes("--apply"),
    json: argv.includes("--json"),
    out: get("--out") ?? ".local/r2",
    keysOut: get("--keys-out"),
    limit: Number(get("--limit") ?? 0),
  };
}

async function getJson(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

async function pool(items, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

/** 置き換えた最初の箇所を含む 1 文の前後 */
function example(row, found, areas) {
  const { field, raw } = found[0];
  const text = row[field];
  const i = text.indexOf(raw);
  const start = Math.max(text.lastIndexOf("。", i), text.lastIndexOf("\n", i)) + 1;
  const endIdx = text.indexOf("。", i);
  const sentence = text.slice(start, endIdx === -1 ? Math.min(text.length, i + 60) : endIdx + 1);
  return { field, before: sentence, after: fixPrefCountUnit(sentence, areas).text };
}

/**
 * 1 件を判定する。純粋な部分 (fetch 以外) を分けてテストできるようにしている。
 * @returns {{ status: "none" | "fixed" | "rejected", next?: object, found?: object[], newBlockers?: string[] }}
 */
export function decideRow(row, valueContext) {
  const before = auditRow(row, { valueContext });
  const { row: next, found } = fixRowPrefCountUnit(row, valueContext.areas);
  if (found.length === 0) return { status: "none" };
  const after = auditRow(next, { valueContext });
  const beforeCodes = new Set(before.blockers.map((b) => b.code));
  const newBlockers = after.blockers.map((b) => b.code).filter((c) => c === COUNT_CODE || !beforeCodes.has(c));
  if (newBlockers.length > 0) return { status: "rejected", found, newBlockers };
  return { status: "fixed", next, found };
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const items = await getJson(`${R2}/${RANKING_R2_PREFIX}-items/all.json`);
  let keys = (items?.items ?? []).filter((it) => it.areaType === "prefecture" && it.isActive).map((it) => it.rankingKey);
  if (keys.length === 0) {
    console.error("ranking-items/all.json を読めない");
    process.exit(1);
  }
  if (args.limit > 0) keys = keys.slice(0, args.limit);

  const results = await pool(keys, async (key) => {
    const row = await getJson(`${R2}/${RANKING_R2_PREFIX}/${encodeURIComponent(key)}/ai-content.json`);
    if (!row) return { key, status: "missing" };
    const ctx = await loadValueContext({ key, yearCode: row.yearCode });
    if (!ctx?.areas?.length) return { key, status: "no-values" };
    // 同名の県が複数行ある partition は集合を決められないので触らない
    if (ctx.hasDuplicateAreas) return { key, status: "duplicate-areas" };
    const decided = decideRow(row, ctx);
    const result = { key, ...decided };
    if (decided.found) result.example = example(row, decided.found, ctx.areas);
    if (decided.status === "fixed" && args.apply) {
      const file = join(args.out, RANKING_R2_PREFIX, key, "ai-content.json");
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, JSON.stringify(decided.next));
    }
    return result;
  });

  const by = (s) => results.filter((r) => r.status === s);
  const fixed = by("fixed");
  if (args.apply && args.keysOut) writeFileSync(args.keysOut, fixed.map((r) => r.key).join("\n") + "\n");
  const summary = {
    keys: keys.length,
    missing: by("missing").length,
    noValues: by("no-values").length,
    duplicateAreas: by("duplicate-areas").map((r) => r.key),
    none: by("none").length,
    fixed: fixed.length,
    occurrences: fixed.reduce((s, r) => s + r.found.length, 0),
    rejected: by("rejected").map((r) => ({ key: r.key, newBlockers: r.newBlockers })),
    applied: args.apply,
    examples: fixed.slice(0, EXAMPLE_COUNT).map((r) => ({ key: r.key, ...r.example })),
  };
  if (args.json) {
    console.log(JSON.stringify(summary, null, 2));
    return summary;
  }
  console.log(`ai-content ${summary.keys} 件 (R2 に無い ${summary.missing}・観測値を読めない ${summary.noValues}・同名の県が複数行 ${summary.duplicateAreas.length})`);
  console.log(`置き換える ${summary.fixed} 件 (${summary.occurrences} か所) / 該当なし ${summary.none} / 置き換えると新しい blocker が出るので見送り ${summary.rejected.length}`);
  for (const r of summary.rejected) console.log(`  見送り ${r.key}: ${r.newBlockers.join(", ")}`);
  console.log(args.apply ? `書き出し先: ${args.out}` : "dry-run (何も書いていない)");
  console.log("\n置き換えの前後の例:");
  for (const e of summary.examples) console.log(`- ${e.key} (${e.field})\n    前: ${e.before}\n    後: ${e.after}`);
  return summary;
}
