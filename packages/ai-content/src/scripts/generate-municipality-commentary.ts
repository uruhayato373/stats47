import "dotenv/config";

/**
 * generate-municipality-commentary.ts — 市区町村ランキングの解説を headless `claude -p` で書き、決定的な監査と
 * 独立審査を通ったものだけを git の `data/municipalities/ai-content/<key>.json` に書く (MUNI-AI-CONTENT-EXPAND-01)。
 *
 * 契約は `.claude/rules/ranking-content-standards.md`「市区町村の解説」。本文に書いてよい数は配信値の事実
 * (`buildMunicipalityAiFacts`) と定義文と本文に名前の出る自治体の値・順位だけで、`auditMunicipalityAiContent` が確かめる。
 * 公開 (R2 の `app/municipalities/ranking/<key>/ai-content.json`) はデプロイ時の市区町村ランキング生成が、その回の配信値で
 * もう一度監査してから行う。このスクリプトは R2 に書かない。
 *
 * Claude Code の Bash からは起動しない (大きい stdin が詰まる)。端末で実行する:
 *   NODE_OPTIONS='--conditions react-server' R2_PUBLIC_FETCH_URL=https://storage.stats47.jp \
 *   CLAUDE_CLI_BIN=$HOME/.local/bin/claude npx tsx packages/ai-content/src/scripts/generate-municipality-commentary.ts \
 *     --keys births,deaths | --keys-file <改行区切り>  [--model claude-sonnet] [--critic claude-sonnet|none]
 *     [--retries 2] [--concurrency 3] [--force] [--dry-run] [--report <file>]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  auditMunicipalityAiContent,
  buildMunicipalityAiFacts,
  parseMunicipalityAiContent,
  type MunicipalityAiContent,
} from "@stats47/ranking";
import {
  parseMunicipalityRankingItemSnapshot,
  parseMunicipalityRankingValuesSnapshot,
} from "@stats47/ranking/server";

import { isClaudeCliAlias, type ClaudeCliAlias } from "../services/claude-cli-output";
import { callClaudeCli } from "../services/claude-cli-runner";
import {
  buildMunicipalityCommentaryPrompt,
  buildMunicipalityCriticPrompt,
  MUNICIPALITY_COMMENTARY_SYSTEM_PROMPT,
  MUNICIPALITY_CRITIC_SYSTEM_PROMPT,
  parseMunicipalityCommentaryOutput,
  parseMunicipalityCriticVerdict,
  type MunicipalityCommentaryRevision,
} from "../services/prompts/municipality-commentary-prompt";
import { datasetDir } from "../../../../config/datasets.mjs";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const OUT_DIR = path.join(PROJECT_ROOT, datasetDir("municipalities.ai-content"));
/** effort low・thinking 1024 は都道府県の解説の実測 (generate-parallel.ts) で費用が半分以下になった設定 */
const EFFORT = "low";
const MAX_THINKING = 1024;

interface Options {
  keys: string[];
  model: ClaudeCliAlias;
  critic: ClaudeCliAlias | "none";
  retries: number;
  concurrency: number;
  force: boolean;
  dryRun: boolean;
  report: string | null;
}

function parseArgs(argv: string[]): Options {
  const get = (flag: string): string | undefined => {
    const i = argv.indexOf(flag);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const keysFile = get("--keys-file");
  const keys = [
    ...(get("--keys")?.split(",") ?? []),
    ...(keysFile ? fs.readFileSync(keysFile, "utf8").split(/\r?\n/) : []),
  ]
    .map((k) => k.trim())
    .filter(Boolean);
  if (keys.length === 0) throw new Error("--keys か --keys-file で対象の指標を渡す");
  const model = get("--model") ?? "claude-sonnet";
  const critic = get("--critic") ?? "claude-sonnet";
  if (!isClaudeCliAlias(model)) throw new Error(`--model が不正: ${model}`);
  if (critic !== "none" && !isClaudeCliAlias(critic)) throw new Error(`--critic が不正: ${critic}`);
  return {
    keys: [...new Set(keys)],
    model,
    critic,
    retries: Number(get("--retries") ?? 2),
    concurrency: Math.max(1, Number(get("--concurrency") ?? 3)),
    force: argv.includes("--force"),
    dryRun: argv.includes("--dry-run"),
    report: get("--report") ?? null,
  };
}

async function fetchJson(key: string, file: "item" | "values"): Promise<unknown> {
  const base = process.env.R2_PUBLIC_FETCH_URL?.replace(/\/$/, "");
  if (!base) throw new Error("R2_PUBLIC_FETCH_URL が要る");
  const res = await fetch(`${base}/app/municipalities/ranking/${encodeURIComponent(key)}/${file}.json`);
  if (!res.ok) throw new Error(`${key}/${file}.json: HTTP ${res.status}`);
  return res.json();
}

interface KeyResult {
  key: string;
  status: "written" | "skipped" | "rejected" | "failed";
  reason: string;
  authorCalls: number;
  criticCalls: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
}

async function processKey(key: string, opts: Options): Promise<KeyResult> {
  const result: KeyResult = { key, status: "failed", reason: "", authorCalls: 0, criticCalls: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 };
  const outFile = path.join(OUT_DIR, `${key}.json`);
  if (!opts.force && fs.existsSync(outFile)) return { ...result, status: "skipped", reason: "既にある (--force で書き直す)" };

  const item = parseMunicipalityRankingItemSnapshot(await fetchJson(key, "item"));
  const values = parseMunicipalityRankingValuesSnapshot(await fetchJson(key, "values"));
  const facts = buildMunicipalityAiFacts(item, values);
  // 全自治体が同じ値なら「1 位」が無く、解説が読者価値を持たない (都道府県側の no-variance と同じ判断)。CLI を呼ばない
  if (facts.top.length === 0 || facts.top[0].value === facts.bottom[facts.bottom.length - 1]?.value)
    return { ...result, status: "skipped", reason: "no-variance (全自治体が同じ値)" };
  // デプロイ時の生成器 (generate-municipality-ranking.ts) と同じ定義文を監査に渡す
  const metricText = [item.title, item.subtitle ?? "", item.description ?? "", values.unit];
  const metric = { title: facts.title, description: item.description ?? "", unit: values.unit };

  let revision: MunicipalityCommentaryRevision | undefined;
  for (let attempt = 0; attempt <= opts.retries; attempt++) {
    const prompt = buildMunicipalityCommentaryPrompt(facts, metric, revision);
    if (opts.dryRun) return { ...result, status: "skipped", reason: `dry-run (prompt ${prompt.length} 字)` };

    const author = await callClaudeCli({ model: opts.model, prompt, systemPrompt: MUNICIPALITY_COMMENTARY_SYSTEM_PROMPT, effort: EFFORT, maxThinking: MAX_THINKING });
    result.authorCalls += 1;
    result.inputTokens += author.usage.inputTokens;
    result.outputTokens += author.usage.outputTokens;
    result.costUsd += author.costUsd;

    let content: MunicipalityAiContent;
    try {
      content = parseMunicipalityAiContent({
        schemaVersion: 1,
        rankingKey: key,
        basedOn: { yearCode: values.yearCode, valueCount: values.count },
        ...parseMunicipalityCommentaryOutput(author.text),
      });
    } catch (e) {
      revision = { previous: author.text.slice(0, 4000), problems: [`JSON の形が違う: ${e instanceof Error ? e.message : String(e)}`] };
      result.reason = "json";
      continue;
    }
    const previous = JSON.stringify({ summary: content.summary, prefectureDistribution: content.prefectureDistribution, population: content.population, faq: content.faq });

    const audit = auditMunicipalityAiContent(content, item, values, metricText);
    if (audit.blockers.length > 0) {
      process.stdout.write(`  [audit] ${key} attempt ${attempt + 1}: ${audit.blockers.join(" / ")}\n`);
      revision = { previous, problems: audit.blockers };
      result.reason = `audit: ${audit.blockers[0]}`;
      continue;
    }

    if (opts.critic !== "none") {
      const critic = await callClaudeCli({
        model: opts.critic,
        prompt: buildMunicipalityCriticPrompt(facts, content, metric),
        systemPrompt: MUNICIPALITY_CRITIC_SYSTEM_PROMPT,
        effort: EFFORT,
        maxThinking: MAX_THINKING,
      });
      result.criticCalls += 1;
      result.inputTokens += critic.usage.inputTokens;
      result.outputTokens += critic.usage.outputTokens;
      result.costUsd += critic.costUsd;
      const verdict = parseMunicipalityCriticVerdict(critic.text);
      if (verdict.verdict === "REVISE") {
        const majors = verdict.issues.filter((i) => i.severity === "MAJOR").map((i) => i.message);
        process.stdout.write(`  [critic] ${key} attempt ${attempt + 1}: REVISE ${majors.join(" / ")}\n`);
        revision = { previous, problems: majors };
        result.reason = `critic: ${majors[0] ?? "REVISE"}`;
        continue;
      }
    }

    fs.mkdirSync(OUT_DIR, { recursive: true });
    fs.writeFileSync(outFile, `${JSON.stringify(content, null, 2)}\n`, "utf8");
    return { ...result, status: "written", reason: `attempt ${attempt + 1}` };
  }
  return { ...result, status: "rejected" };
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  process.stdout.write(
    `=== 市区町村の解説 (model: ${opts.model}, critic: ${opts.critic}, ${opts.keys.length} 指標, 並列 ${opts.concurrency}${opts.dryRun ? ", DRY-RUN" : ""}) ===\n`,
  );
  const results: KeyResult[] = [];
  const queue = [...opts.keys];
  await Promise.all(
    Array.from({ length: opts.concurrency }, async () => {
      for (let key = queue.shift(); key; key = queue.shift()) {
        try {
          const r = await processKey(key, opts);
          results.push(r);
          process.stdout.write(`[${r.status.toUpperCase()}] ${key} ${r.reason} $${r.costUsd.toFixed(3)}\n`);
        } catch (e) {
          const reason = e instanceof Error ? e.message : String(e);
          results.push({ key, status: "failed", reason, authorCalls: 0, criticCalls: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 });
          process.stdout.write(`[FAILED] ${key} ${reason}\n`);
        }
      }
    }),
  );
  const count = (s: KeyResult["status"]) => results.filter((r) => r.status === s).length;
  const sum = (k: "inputTokens" | "outputTokens" | "costUsd") => results.reduce((a, r) => a + r[k], 0);
  process.stdout.write(
    `\n=== 完了: 書いた ${count("written")} / 監査・審査で不合格 ${count("rejected")} / 失敗 ${count("failed")} / 飛ばした ${count("skipped")} ===\n` +
      `tokens: input ${sum("inputTokens")} / output ${sum("outputTokens")} / cost(API換算) $${sum("costUsd").toFixed(3)}\n`,
  );
  if (opts.report) fs.writeFileSync(opts.report, `${JSON.stringify({ startedAt: new Date().toISOString(), opts, results }, null, 2)}\n`);
  if (!opts.dryRun && count("written") === 0) process.exitCode = 1;
}

main().catch((err) => {
  process.stderr.write(`[generate-municipality-commentary] ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(2);
});
