import "dotenv/config";

/**
 * generate-area-theme-commentary.ts — 都道府県×テーマのページの解説を headless `claude -p` で書き、決定的な監査と
 * 独立審査を通ったものだけを git の `data/areas/theme-commentary/<テーマ>/<県>.json` に書く (AREA-THEME-COMMENTARY-01)。
 *
 * 事実はテーマの主な指標 (カタログの role が context 以外、先頭から 8 件) の配信値から `buildAreaThemeFacts` が作る。
 * 全国 (`--national` か `--areas 00000`) はテーマのトップ `/themes/<テーマ>` の解説で、事実は公式の全国の系列
 * (`app/japan/<key>/series.json`) から作る (順位は無い)。置き場は `<テーマ>/00000.json`。
 * 県のトップ (`--themes overview`) は `/areas/<県>` の解説で、事実は県のデータブックの「特徴」(`selectAreaHighlights`) から作る。
 * 置き場は `overview/<県>.json`。
 * 公開 (R2) はデプロイ時の `packages/ranking/src/scripts/generate-area-theme-commentary.ts` がその回の配信値で
 * もう一度監査してから行う。このスクリプトは R2 に書かない。
 *
 * Claude Code の Bash からは起動しない (大きい stdin が詰まる)。端末で実行する:
 *   NODE_OPTIONS='--conditions react-server' R2_PUBLIC_FETCH_URL=<公開 R2 の URL> \
 *   CLAUDE_CLI_BIN=$HOME/.local/bin/claude npx tsx packages/ai-content/src/scripts/generate-area-theme-commentary.ts \
 *     --themes manufacturing,aging-society|overview [--areas 13000,23000 | --national] [--model claude-sonnet] [--critic claude-sonnet|none]
 *     [--chapters] [--retries 2] [--concurrency 4] [--force] [--dry-run] [--report <file>]
 *
 * `--chapters` は章ごとの解説 (`chapters`) を足す。既にある summary・faq は書き直さず、今の配信値の監査に落ちるときだけ書き直す。
 * 章は 1 つずつ監査と独立審査にかけ、直しても通らない章だけを外して書く。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { PREFECTURE_AREA_CODES, lookupArea } from "@stats47/area";
import { NATIONAL_AREA_CODE, PREFECTURE_COUNT, isPrefectureAreaCode } from "@stats47/area/area-code";
import { areaDatabookKeyPath, selectAreaHighlights, type AreaDatabookSnapshot } from "@stats47/area-profile";
import { getMetricConfig } from "@stats47/data-configs";
import { THEME_CATALOGS } from "@stats47/data-configs/theme-catalog";
import { rankingR2Key } from "@stats47/r2-storage/keys";
import {
  AREA_OVERVIEW_HIGHLIGHTS_PER_GROUP,
  AREA_OVERVIEW_THEME_KEY,
  areaThemeChapterPlans,
  auditAreaThemeChapters,
  auditAreaThemeCommentary,
  buildAreaOverviewFacts,
  buildAreaThemeChapterFacts,
  buildAreaThemeFacts,
  nationalSeriesToValuesInput,
  parseAreaThemeCommentary,
  type AreaThemeChapterCommentary,
  type AreaThemeChapterPlan,
  type AreaThemeCommentary,
  type AreaThemeFacts,
  type AreaThemeMetricInput,
  type AreaThemeValuesInput,
  type NationalSeriesRow,
} from "@stats47/ranking";
import { japanR2Key } from "@stats47/stats-r2/types";

import { isClaudeCliAlias, type ClaudeCliAlias } from "../services/claude-cli-output";
import { callClaudeCli } from "../services/claude-cli-runner";
import {
  AREA_THEME_COMMENTARY_SYSTEM_PROMPT,
  AREA_THEME_CRITIC_SYSTEM_PROMPT,
  buildAreaThemeChapterPrompt,
  buildAreaThemeCommentaryPrompt,
  buildAreaThemeCriticPrompt,
  parseAreaThemeChapterOutput,
  parseAreaThemeChapterVerdict,
  parseAreaThemeCommentaryOutput,
  selectChapterMetrics,
  type AreaThemeChapterText,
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
  chapters: boolean;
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
  for (const theme of themes)
    if (theme !== AREA_OVERVIEW_THEME_KEY && !THEME_CATALOGS[theme]) throw new Error(`カタログに無いテーマ: ${theme}`);
  const national = argv.includes("--national");
  if (national && list("--areas")) throw new Error("--national と --areas は同時に渡さない");
  const model = get("--model") ?? "claude-sonnet";
  const critic = get("--critic") ?? "claude-sonnet";
  if (!isClaudeCliAlias(model)) throw new Error(`--model が不正: ${model}`);
  if (critic !== "none" && !isClaudeCliAlias(critic)) throw new Error(`--critic が不正: ${critic}`);
  return {
    themes,
    areas: national ? [NATIONAL_AREA_CODE] : list("--areas") ?? null,
    model,
    critic,
    retries: Number(get("--retries") ?? 2),
    concurrency: Math.max(1, Number(get("--concurrency") ?? 4)),
    force: argv.includes("--force"),
    chapters: argv.includes("--chapters"),
    dryRun: argv.includes("--dry-run"),
    report: get("--report") ?? null,
  };
}

const jsonCache = new Map<string, Promise<unknown>>();
/** 公開 R2 の JSON を取る。404 は null (配信されていない)。それ以外の失敗は例外 */
function fetchR2Json(r2Key: string): Promise<unknown> {
  const base = process.env.R2_PUBLIC_FETCH_URL?.replace(/\/$/, "");
  if (!base) throw new Error("R2_PUBLIC_FETCH_URL が要る");
  const url = `${base}/${r2Key}`;
  if (!jsonCache.has(url))
    jsonCache.set(
      url,
      fetch(url).then((res) => {
        if (res.status === 404) return null;
        if (!res.ok) throw new Error(`${r2Key}: HTTP ${res.status}`);
        return res.json();
      }),
    );
  return jsonCache.get(url) as Promise<unknown>;
}
async function fetchJson(key: string, file: "item" | "values"): Promise<unknown> {
  const json = await fetchR2Json(rankingR2Key(key, file));
  if (json == null) throw new Error(`${key}/${file}.json: HTTP 404`);
  return json;
}

/** item.json の題・副題・説明 (定義に出てくる年や年齢の数を監査で許すため) */
async function metricTextOf(rankingKey: string): Promise<string[]> {
  const item = ((await fetchR2Json(rankingR2Key(rankingKey, "item"))) as { item?: Record<string, unknown> } | null)?.item ?? {};
  return ["title", "subtitle", "description"].flatMap((field) => (typeof item[field] === "string" ? [item[field] as string] : []));
}

interface ThemeInputs {
  title: string;
  metrics: AreaThemeMetricInput[];
  metricText: string[];
  /** --chapters のときだけ。章の構成と、章に並ぶ指標 (context も含む) の配信値・定義文 */
  chapters: { plans: AreaThemeChapterPlan[]; sources: Map<string, { values: AreaThemeValuesInput; text: string[] }> } | null;
}

async function loadChapters(themeKey: string): Promise<ThemeInputs["chapters"]> {
  const plans = areaThemeChapterPlans(THEME_CATALOGS[themeKey]);
  const sources = new Map<string, { values: AreaThemeValuesInput; text: string[] }>();
  for (const rankingKey of new Set(plans.flatMap((plan) => plan.metrics.map((metric) => metric.rankingKey)))) {
    const values = (await fetchR2Json(rankingR2Key(rankingKey, "values"))) as AreaThemeValuesInput | null;
    if (values) sources.set(rankingKey, { values, text: await metricTextOf(rankingKey) });
    else process.stdout.write(`  [skip-metric] ${themeKey}/${rankingKey}: 配信されていない\n`);
  }
  return { plans, sources };
}

async function loadTheme(themeKey: string, national: boolean, withChapters: boolean): Promise<ThemeInputs> {
  const catalog = THEME_CATALOGS[themeKey];
  const main = catalog.metrics.filter((m) => m.role !== "context");
  const metrics: AreaThemeMetricInput[] = [];
  const metricText: string[] = [];
  for (const m of main) {
    try {
      let values: AreaThemeValuesInput;
      if (national) {
        // 全国は公式の全国の系列だけを使う (47 県の平均を全国と呼ばない)。無い指標は飛ばす
        const series = (await fetchR2Json(japanR2Key(m.rankingKey))) as { rows?: NationalSeriesRow[] } | null;
        if (!series?.rows?.length) throw new Error("公式の全国の系列が無い");
        values = nationalSeriesToValuesInput(m.rankingKey, series.rows);
      } else {
        values = (await fetchJson(m.rankingKey, "values")) as AreaThemeValuesInput;
      }
      const item = ((await fetchJson(m.rankingKey, "item")) as { item?: Record<string, unknown> }).item ?? {};
      metrics.push({ label: m.shortLabel ?? String(item.title ?? m.rankingKey), values });
      for (const field of ["title", "subtitle", "description"]) if (typeof item[field] === "string") metricText.push(item[field] as string);
    } catch (e) {
      process.stdout.write(`  [skip-metric] ${themeKey}/${m.rankingKey}: ${e instanceof Error ? e.message : String(e)}\n`);
    }
  }
  return { title: catalog.title, metrics, metricText, chapters: withChapters ? await loadChapters(themeKey) : null };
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
  /** --chapters のとき: 章の事実がある章の数・書いた章・外した章と理由 */
  chapters?: { eligible: number; written: string[]; dropped: Record<string, string[]> };
}

/** 県のトップの解説の事実。県のデータブックから、ページの「特徴」と同じ選定関数で上位・下位を取る */
async function loadOverview(area: string): Promise<{ facts: AreaThemeFacts; metricText: string[] }> {
  const databook = (await fetchR2Json(areaDatabookKeyPath(area))) as AreaDatabookSnapshot | null;
  if (!databook) throw new Error(`${area}: databook.json が無い`);
  const { top, bottom } = selectAreaHighlights(databook, { perGroup: AREA_OVERVIEW_HIGHLIGHTS_PER_GROUP });
  const highlights = [...top, ...bottom];
  const facts = buildAreaOverviewFacts({
    areaCode: area,
    areaName: lookupArea(area)?.areaName ?? "",
    areaCount: PREFECTURE_COUNT,
    highlights: highlights.map((h) => ({ ...h, valueDisplay: getMetricConfig(h.rankingKey)?.display })),
  });
  const metricText = (await Promise.all(highlights.map((h) => metricTextOf(h.rankingKey)))).flat();
  return { facts, metricText };
}

function printFacts(label: string, facts: AreaThemeFacts): void {
  process.stdout.write(`  [facts] ${label} ${facts.areaName} / ${facts.themeTitle}\n`);
  for (const m of facts.metrics) {
    const rank = m.rank === null ? "順位なし" : `${m.areaCount}中${m.rank}位 (${m.rankOrder ?? "向き不明"})`;
    const earliest = m.earliest ? ` / 最初 ${m.earliest.yearName} ${m.earliest.value}` : "";
    process.stdout.write(`    - ${m.label} | ${m.yearName} | ${m.value} | ${rank}${earliest}\n`);
  }
}

type CallRecorder = (call: Awaited<ReturnType<typeof callClaudeCli>>) => void;
/** 1 回の prompt で書かせる章の数。多いと 1 章ごとの読み取りが浅くなる */
const CHAPTERS_PER_CALL = 5;

/** 監査と独立審査を通った章だけを返す。summary と faq は変えない */
async function writeChapters(
  base: AreaThemeCommentary,
  facts: AreaThemeFacts,
  chapterInputs: NonNullable<ThemeInputs["chapters"]>,
  opts: Options,
  record: CallRecorder,
): Promise<{ chapters: AreaThemeChapterCommentary[]; outcome: NonNullable<PairResult["chapters"]> }> {
  const all = buildAreaThemeChapterFacts({ areaCode: base.areaCode, plans: chapterInputs.plans, sources: chapterInputs.sources })
    .map(selectChapterMetrics)
    // 関係も推移も言えない章 (値が 1 つだけ) は書かない
    .filter((chapter) => chapter.metrics.length >= 2 || chapter.metrics.some((metric) => metric.trend));
  const accepted = new Map<string, AreaThemeChapterCommentary>();
  const dropped: Record<string, string[]> = {};
  const inOrder = () => all.flatMap((chapter) => accepted.get(chapter.key) ?? []);
  const label = `${base.themeKey}/${base.areaCode}`;

  for (let start = 0; start < all.length; start += CHAPTERS_PER_CALL) {
    let pending = all.slice(start, start + CHAPTERS_PER_CALL);
    let previous: AreaThemeChapterText[] = [];
    let problems: Record<string, string[]> = {};
    for (let attempt = 0; attempt <= opts.retries && pending.length > 0; attempt++) {
      const author = await callClaudeCli({
        model: opts.model,
        prompt: buildAreaThemeChapterPrompt(facts, pending, base.summary, attempt > 0 ? { previous, problems } : undefined),
        systemPrompt: AREA_THEME_COMMENTARY_SYSTEM_PROMPT,
        effort: EFFORT,
        maxThinking: MAX_THINKING,
      });
      record(author);
      problems = {};
      try {
        previous = parseAreaThemeChapterOutput(author.text).filter((entry) => pending.some((chapter) => chapter.key === entry.key));
      } catch (e) {
        for (const chapter of pending) problems[chapter.key] = [`JSON の形が違う: ${e instanceof Error ? e.message : String(e)}`];
        continue;
      }
      // 出力から外した章は「言えることが無い」という判断なので、書かせ直さない
      for (const chapter of pending) if (!previous.some((entry) => entry.key === chapter.key)) dropped[chapter.key] = ["書き手が外した"];
      const drafts = previous.map((entry): AreaThemeChapterCommentary => ({
        ...entry,
        basedOn: (pending.find((chapter) => chapter.key === entry.key)?.metrics ?? []).map(({ rankingKey, yearCode }) => ({ rankingKey, yearCode })),
      }));
      const audit = auditAreaThemeChapters([...inOrder(), ...drafts], { ...facts, chapters: all }, base.summary);
      for (const draft of drafts) if (audit[draft.key]) problems[draft.key] = audit[draft.key];
      const audited = drafts.filter((draft) => !problems[draft.key]);
      if (audited.length > 0 && opts.critic !== "none") {
        const critic = await callClaudeCli({
          model: opts.critic,
          prompt: buildAreaThemeCriticPrompt(
            facts,
            { summary: base.summary, faq: base.faq, chapters: audited.map(({ key, body }) => ({ key, body })) },
            all.filter((chapter) => audited.some((draft) => draft.key === chapter.key)),
          ),
          systemPrompt: AREA_THEME_CRITIC_SYSTEM_PROMPT,
          effort: EFFORT,
          maxThinking: MAX_THINKING,
        });
        record(critic);
        let verdict: Record<string, string[]>;
        try {
          verdict = parseAreaThemeChapterVerdict(critic.text, audited.map((draft) => draft.key));
        } catch (e) {
          // 審査の結果が読めない章は通さない
          verdict = Object.fromEntries(audited.map((draft) => [draft.key, [`審査の出力が読めない: ${e instanceof Error ? e.message : String(e)}`]]));
        }
        Object.assign(problems, verdict);
      }
      for (const draft of audited) if (!problems[draft.key]) accepted.set(draft.key, draft);
      for (const [key, reasons] of Object.entries(problems))
        process.stdout.write(`  [chapter] ${label}/${key} attempt ${attempt + 1}: ${reasons.join(" / ")}\n`);
      pending = pending.filter((chapter) => problems[chapter.key]);
    }
    for (const chapter of pending) dropped[chapter.key] = problems[chapter.key] ?? ["不明"];
  }
  const chapters = inOrder();
  return { chapters, outcome: { eligible: all.length, written: chapters.map((chapter) => chapter.key), dropped } };
}

function writeCommentary(outFile: string, content: AreaThemeCommentary): void {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, `${JSON.stringify(content, null, 2)}\n`, "utf8");
}

async function processPair(theme: string, area: string, inputs: ThemeInputs | null, opts: Options): Promise<PairResult> {
  const result: PairResult = { theme, area, status: "failed", reason: "", calls: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 };
  const outFile = path.join(OUT_DIR, theme, `${area}.json`);
  const existing =
    opts.chapters && inputs?.chapters && fs.existsSync(outFile) ? parseAreaThemeCommentary(JSON.parse(fs.readFileSync(outFile, "utf8"))) : null;
  if (existing?.chapters && !opts.force && !opts.dryRun) return { ...result, status: "skipped", reason: "章の解説が既にある (--force で書き直す)" };
  if (!existing && !opts.force && !opts.dryRun && fs.existsSync(outFile)) return { ...result, status: "skipped", reason: "既にある (--force で書き直す)" };
  let facts: AreaThemeFacts;
  let metricText: string[];
  if (inputs) {
    facts = buildAreaThemeFacts({ themeKey: theme, themeTitle: inputs.title, areaCode: area, metrics: inputs.metrics });
    metricText = inputs.metricText;
  } else {
    ({ facts, metricText } = await loadOverview(area));
  }
  if (opts.dryRun) printFacts(`${theme}/${area}`, facts);
  if (facts.metrics.length < 3) return { ...result, status: "skipped", reason: `指標が ${facts.metrics.length} 件しかない` };
  const basedOn = facts.metrics.map((m) => ({ rankingKey: m.rankingKey, yearCode: m.yearCode }));

  const record = (r: Awaited<ReturnType<typeof callClaudeCli>>) => {
    result.calls += 1;
    result.inputTokens += r.usage.inputTokens;
    result.outputTokens += r.usage.outputTokens;
    result.costUsd += r.costUsd;
  };
  /** 章を足して書く。章を扱わない呼び出しでは summary と faq だけを書く */
  const finish = async (base: AreaThemeCommentary, reason: string): Promise<PairResult> => {
    if (!inputs?.chapters) {
      writeCommentary(outFile, base);
      return { ...result, status: "written", reason };
    }
    const { chapters, outcome } = await writeChapters(base, facts, inputs.chapters, opts, record);
    writeCommentary(outFile, chapters.length > 0 ? { ...base, chapters } : base);
    return { ...result, status: "written", reason: `${reason}・章 ${chapters.length}/${outcome.eligible}`, chapters: outcome };
  };
  if (existing && !opts.dryRun) {
    const { chapters: _replaced, ...base } = existing;
    const { blockers } = auditAreaThemeCommentary(base, facts, metricText);
    if (blockers.length === 0) return finish(base, "本文は既存のまま");
    process.stdout.write(`  [audit] ${theme}/${area} 既存の本文を書き直す: ${blockers.join(" / ")}\n`);
  }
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
    const audit = auditAreaThemeCommentary(content, facts, metricText);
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
    return finish(content, `attempt ${attempt + 1}`);
  }
  return { ...result, status: "rejected" };
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const pairs: Array<{ theme: string; area: string; inputs: ThemeInputs | null }> = [];
  const isNational = opts.areas?.length === 1 && opts.areas[0] === NATIONAL_AREA_CODE;
  for (const theme of opts.themes) {
    if (theme === AREA_OVERVIEW_THEME_KEY) {
      // 県のトップ: 事実は県ごとにデータブックから作る (テーマの指標は読まない)
      if (opts.areas?.some((area) => !isPrefectureAreaCode(area))) throw new Error("overview は都道府県の 5 桁コードだけ");
      const areas = opts.areas ?? [...PREFECTURE_AREA_CODES];
      for (const area of areas) pairs.push({ theme, area, inputs: null });
      continue;
    }
    if (opts.areas?.includes(NATIONAL_AREA_CODE) && !isNational) throw new Error("全国 (00000) は県と混ぜずに --national で渡す");
    const inputs = await loadTheme(theme, isNational, opts.chapters && !isNational);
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
  if (opts.chapters) {
    const outcomes = results.flatMap((r) => r.chapters ?? []);
    const total = (pick: (o: (typeof outcomes)[number]) => number) => outcomes.reduce((a, o) => a + pick(o), 0);
    process.stdout.write(`章: 書いた ${total((o) => o.written.length)} / 外した ${total((o) => Object.keys(o.dropped).length)} / 対象 ${total((o) => o.eligible)}\n`);
  }
  if (opts.report) fs.writeFileSync(opts.report, `${JSON.stringify({ startedAt: new Date().toISOString(), opts, results }, null, 2)}\n`);
  if (!opts.dryRun && count("written") === 0) process.exitCode = 1;
}

main().catch((err) => {
  process.stderr.write(`[generate-area-theme-commentary] ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(2);
});
