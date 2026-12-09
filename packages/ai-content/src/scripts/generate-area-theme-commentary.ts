import "dotenv/config";

/**
 * generate-area-theme-commentary.ts — 都道府県×テーマのページの解説を headless `claude -p` で書き、決定的な監査と
 * 独立審査を通ったものだけを git の `data/areas/theme-commentary/<テーマ>/<県>.json` に書く (AREA-THEME-COMMENTARY-01)。
 *
 * 事実はテーマの主な指標 (カタログの role が context 以外、先頭から 8 件) の配信値から `buildAreaThemeFacts` が作る。
 * 公開 (R2) はデプロイ時の `packages/ranking/src/scripts/generate-area-theme-commentary.ts` がその回の配信値で
 * もう一度監査してから行う。このスクリプトは R2 に書かない。
 *
 * Claude Code の Bash からは起動しない (大きい stdin が詰まる)。端末で実行する:
 *   NODE_OPTIONS='--conditions react-server' R2_PUBLIC_FETCH_URL=<公開 R2 の URL> \
 *   CLAUDE_CLI_BIN=$HOME/.local/bin/claude npx tsx packages/ai-content/src/scripts/generate-area-theme-commentary.ts \
 *     --themes manufacturing,aging-society [--areas 13000,23000] [--model claude-sonnet] [--critic claude-sonnet|none]
 *     [--retries 2] [--concurrency 4] [--force] [--dry-run] [--report <file>]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { isPrefectureAreaCode } from "@stats47/area/area-code";
import { THEME_CATALOGS } from "@stats47/data-configs/theme-catalog";
import { rankingR2Key } from "@stats47/r2-storage/keys";
import {
  auditAreaThemeCommentary,
  buildAreaThemeFacts,
  parseAreaThemeCommentary,
  type AreaThemeCommentary,
  type AreaThemeMetricInput,
  type AreaThemeValuesInput,
} from "@stats47/ranking";

import { isClaudeCliAlias, type ClaudeCliAlias } from "../services/claude-cli-output";
import { callClaudeCli } from "../services/claude-cli-runner";
import {
  AREA_THEME_COMMENTARY_SYSTEM_PROMPT,
  AREA_THEME_CRITIC_SYSTEM_PROMPT,
  buildAreaThemeCommentaryPrompt,
  buildAreaThemeCriticPrompt,
  parseAreaThemeCommentaryOutput,
  type AreaThemeCommentaryRevision,
} from "../services/prompts/area-theme-commentary-prompt";
import { parseMunicipalityCriticVerdict } from "../services/prompts/municipality-commentary-prompt";
import { datasetDir } from "../../../../config/datasets.mjs";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const OUT_DIR = path.join(PROJECT_ROOT, datasetDir("areas.theme-commentary"));
/** 市区町村の解説と同じ設定 (都道府県の解説の実測で費用が半分以下になった) */
const EFFORT = "low";
const MAX_THINKING = 1024;

interface Options {
  themes: string[];
  areas: string[] | null;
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
  const list = (flag: string) => get(flag)?.split(",").map((s) => s.trim()).filter(Boolean);
  const themes = list("--themes") ?? [];
  if (themes.length === 0) throw new Error("--themes で対象のテーマを渡す");
  for (const theme of themes) if (!THEME_CATALOGS[theme]) throw new Error(`カタログに無いテーマ: ${theme}`);
  const model = get("--model") ?? "claude-sonnet";
  const critic = get("--critic") ?? "claude-sonnet";
  if (!isClaudeCliAlias(model)) throw new Error(`--model が不正: ${model}`);
  if (critic !== "none" && !isClaudeCliAlias(critic)) throw new Error(`--critic が不正: ${critic}`);
  return {
    themes,
    areas: list("--areas") ?? null,
    model,
    critic,
    retries: Number(get("--retries") ?? 2),
    concurrency: Math.max(1, Number(get("--concurrency") ?? 4)),
    force: argv.includes("--force"),
    dryRun: argv.includes("--dry-run"),
    report: get("--report") ?? null,
  };
}

const jsonCache = new Map<string, Promise<unknown>>();
function fetchJson(key: string, file: "item" | "values"): Promise<unknown> {
  const base = process.env.R2_PUBLIC_FETCH_URL?.replace(/\/$/, "");
  if (!base) throw new Error("R2_PUBLIC_FETCH_URL が要る");
  const url = `${base}/${rankingR2Key(key, file)}`;
  if (!jsonCache.has(url))
    jsonCache.set(
      url,
      fetch(url).then((res) => {
        if (!res.ok) throw new Error(`${key}/${file}.json: HTTP ${res.status}`);
        return res.json();
      }),
    );
  return jsonCache.get(url) as Promise<unknown>;
}

interface ThemeInputs {
  title: string;
  metrics: AreaThemeMetricInput[];
  metricText: string[];
}

async function loadTheme(themeKey: string): Promise<ThemeInputs> {
  const catalog = THEME_CATALOGS[themeKey];
  const main = catalog.metrics.filter((m) => m.role !== "context");
  const metrics: AreaThemeMetricInput[] = [];
  const metricText: string[] = [];
  for (const m of main) {
    try {
      const values = (await fetchJson(m.rankingKey, "values")) as AreaThemeValuesInput;
      const item = ((await fetchJson(m.rankingKey, "item")) as { item?: Record<string, unknown> }).item ?? {};
      metrics.push({ label: m.shortLabel ?? String(item.title ?? m.rankingKey), values });
      for (const field of ["title", "subtitle", "description"]) if (typeof item[field] === "string") metricText.push(item[field] as string);
    } catch (e) {
      process.stdout.write(`  [skip-metric] ${themeKey}/${m.rankingKey}: ${e instanceof Error ? e.message : String(e)}\n`);
    }
  }
  return { title: catalog.title, metrics, metricText };
}

interface PairResult {
  theme: string;
  area: string;
  status: "written" | "skipped" | "rejected" | "failed";
  reason: string;
  calls: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
}

async function processPair(theme: string, area: string, inputs: ThemeInputs, opts: Options): Promise<PairResult> {
  const result: PairResult = { theme, area, status: "failed", reason: "", calls: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 };
  const outFile = path.join(OUT_DIR, theme, `${area}.json`);
  if (!opts.force && fs.existsSync(outFile)) return { ...result, status: "skipped", reason: "既にある (--force で書き直す)" };
  const facts = buildAreaThemeFacts({ themeKey: theme, themeTitle: inputs.title, areaCode: area, metrics: inputs.metrics });
  if (facts.metrics.length < 3) return { ...result, status: "skipped", reason: `指標が ${facts.metrics.length} 件しかない` };
  const basedOn = facts.metrics.map((m) => ({ rankingKey: m.rankingKey, yearCode: m.yearCode }));

  const record = (r: Awaited<ReturnType<typeof callClaudeCli>>) => {
    result.calls += 1;
    result.inputTokens += r.usage.inputTokens;
    result.outputTokens += r.usage.outputTokens;
    result.costUsd += r.costUsd;
  };
  let revision: AreaThemeCommentaryRevision | undefined;
  for (let attempt = 0; attempt <= opts.retries; attempt++) {
    const prompt = buildAreaThemeCommentaryPrompt(facts, revision);
    if (opts.dryRun) return { ...result, status: "skipped", reason: `dry-run (指標 ${facts.metrics.length} 件・prompt ${prompt.length} 字)` };
    const author = await callClaudeCli({ model: opts.model, prompt, systemPrompt: AREA_THEME_COMMENTARY_SYSTEM_PROMPT, effort: EFFORT, maxThinking: MAX_THINKING });
    record(author);

    let content: AreaThemeCommentary;
    try {
      content = parseAreaThemeCommentary({ schemaVersion: 1, themeKey: theme, areaCode: area, basedOn, ...parseAreaThemeCommentaryOutput(author.text) });
    } catch (e) {
      revision = { previous: author.text.slice(0, 4000), problems: [`JSON の形が違う: ${e instanceof Error ? e.message : String(e)}`] };
      result.reason = "json";
      continue;
    }
    const previous = JSON.stringify({ summary: content.summary, faq: content.faq });
    const audit = auditAreaThemeCommentary(content, facts, inputs.metricText);
    if (audit.blockers.length > 0) {
      process.stdout.write(`  [audit] ${theme}/${area} attempt ${attempt + 1}: ${audit.blockers.join(" / ")}\n`);
      revision = { previous, problems: audit.blockers };
      result.reason = `audit: ${audit.blockers[0]}`;
      continue;
    }
    if (opts.critic !== "none") {
      const critic = await callClaudeCli({
        model: opts.critic,
        prompt: buildAreaThemeCriticPrompt(facts, content),
        systemPrompt: AREA_THEME_CRITIC_SYSTEM_PROMPT,
        effort: EFFORT,
        maxThinking: MAX_THINKING,
      });
      record(critic);
      const verdict = parseMunicipalityCriticVerdict(critic.text);
      if (verdict.verdict === "REVISE") {
        const majors = verdict.issues.filter((i) => i.severity === "MAJOR").map((i) => i.message);
        process.stdout.write(`  [critic] ${theme}/${area} attempt ${attempt + 1}: REVISE ${majors.join(" / ")}\n`);
        revision = { previous, problems: majors };
        result.reason = `critic: ${majors[0] ?? "REVISE"}`;
        continue;
      }
    }
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, `${JSON.stringify(content, null, 2)}\n`, "utf8");
    return { ...result, status: "written", reason: `attempt ${attempt + 1}` };
  }
  return { ...result, status: "rejected" };
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const pairs: Array<{ theme: string; area: string; inputs: ThemeInputs }> = [];
  for (const theme of opts.themes) {
    const inputs = await loadTheme(theme);
    const first = inputs.metrics[0]?.values.partitions[0]?.values ?? [];
    const areas = opts.areas ?? first.map((v) => v.areaCode).filter((code) => isPrefectureAreaCode(code)).sort();
    for (const area of areas) pairs.push({ theme, area, inputs });
  }
  process.stdout.write(
    `=== 都道府県×テーマの解説 (model: ${opts.model}, critic: ${opts.critic}, ${pairs.length} 件, 並列 ${opts.concurrency}${opts.dryRun ? ", DRY-RUN" : ""}) ===\n`,
  );
  const results: PairResult[] = [];
  const queue = [...pairs];
  await Promise.all(
    Array.from({ length: opts.concurrency }, async () => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        try {
          const r = await processPair(next.theme, next.area, next.inputs, opts);
          results.push(r);
          process.stdout.write(`[${r.status.toUpperCase()}] ${r.theme}/${r.area} ${r.reason} $${r.costUsd.toFixed(3)}\n`);
        } catch (e) {
          const reason = e instanceof Error ? e.message : String(e);
          results.push({ theme: next.theme, area: next.area, status: "failed", reason, calls: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 });
          process.stdout.write(`[FAILED] ${next.theme}/${next.area} ${reason}\n`);
        }
      }
    }),
  );
  const count = (s: PairResult["status"]) => results.filter((r) => r.status === s).length;
  const sum = (k: "inputTokens" | "outputTokens" | "costUsd") => results.reduce((a, r) => a + r[k], 0);
  process.stdout.write(
    `\n=== 完了: 書いた ${count("written")} / 監査・審査で不合格 ${count("rejected")} / 失敗 ${count("failed")} / 飛ばした ${count("skipped")} ===\n` +
      `tokens: input ${sum("inputTokens")} / output ${sum("outputTokens")} / cost(API換算) $${sum("costUsd").toFixed(3)}\n`,
  );
  if (opts.report) fs.writeFileSync(opts.report, `${JSON.stringify({ startedAt: new Date().toISOString(), opts, results }, null, 2)}\n`);
  if (!opts.dryRun && count("written") === 0) process.exitCode = 1;
}

main().catch((err) => {
  process.stderr.write(`[generate-area-theme-commentary] ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(2);
});
