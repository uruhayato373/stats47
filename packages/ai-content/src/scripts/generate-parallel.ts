import "dotenv/config";

/**
 * generate-parallel.ts — ランキング AI コンテンツの DBレス バッチ生成 orchestrator。
 *
 * 旧版 (7569bd5c で削除) は D1 (`metrics` 読み + `upsertRankingAiContent` 書き) に依存していた。
 * 本版は **完全DBレス**:
 *   入力  : R2 観測値 + ranking item.json (build-input.ts)
 *   生成  : Gemini API 直接呼び出し (日次 CI) / headless claude CLI (ローカル量産) / gemini CLI
 *
 * ★定期運用 (無人 CI) は --model gemini-api --critic gemini-api で、生成と意味レビューを
 *   別リクエストに分離する。
 * ★ローカル量産 (人が量と時期を決めるセッション運転) は --model claude-sonnet --critic claude-sonnet。
 *   headless `claude -p` を repo 外 cwd・tools 無し・独自 system prompt で spawn するため、
 *   prompt ≈7K + 出力 ≈7K トークンで 1 件が終わる (Agent tool 経路は CLAUDE.md+rules ≈150K を
 *   毎ターン読み 1 件 $16-18 だった。量産に Agent tool を使わない理由)。
 *   Claude を CI cron で無人実行しない規約は不変 (ranking-content-standards.md)。
 *   NotebookLM: Gemini 停止中の代わりの書き手 (--model notebooklm・critic 既定 none・並列 1)。
 *           入口は .claude/scripts/ai-content/run-notebooklm.sh (出力は .local/notebooklm-seo/ai-content)
 *   ゲート: 生成物を audit-ai-content.mjs に通し blocker 0 のものだけ採用 (★旧版に無かった品質ゲート)
 *   出力  : staging dir に AiContentSnapshotRow を書き出す (R2 直書きしない)
 *           → r2-publisher / diff-push-r2 が staging を app/ranking/<key>/ai-content.json へ push
 *
 * ★Claude Code セッション内では claude CLI への大きい stdin がサンドボックスでブロックされるため、
 *   実生成は **ユーザー端末 (Claude Code 外)** で実行する (入口: .claude/scripts/ai-content/run-claude-batch.sh)。
 *   セッション内検証は --dry-run を使う。spawn する binary は PATH の `claude` (env CLAUDE_CLI_BIN で上書き可)。
 *
 * CLI:
 *   NODE_OPTIONS='--conditions react-server' R2_PUBLIC_FETCH_URL=https://storage.stats47.jp \
 *     tsx packages/ai-content/src/scripts/generate-parallel.ts \
 *       [--model gemini-api|claude-haiku|claude-sonnet|claude-opus|gemini] \
 *       [--critic none|gemini-api|claude-haiku|claude-sonnet|claude-opus] [--concurrency N] \
 *       [--cli-json-schema] [--cli-max-thinking N] [--cli-effort low|medium|high|xhigh|max] \
 *       [--limit N] [--area prefecture] [--force] [--out <dir>] [--dry-run] [--keys k1,k2] \
 *       [--retries N] [--outbox] [--report <file>]
 *
 *   --dry-run : callAI を呼ばず、各 key の prompt 長と「書き込む予定の staging パス」だけ出す (LLM 課金なし)
 *   --keys    : 対象 key をカンマ区切りで明示 (pending 走査をスキップ)
 *   --retries : ゲート落ち / JSON 崩れ時に同じ prompt でやり直す回数 (既定 1)。安価モデルの
 *               失敗率を実行時間で吸収する。**ゲートを緩めて通すことはしない**
 *   --cli-json-schema : claude CLI に --json-schema (構造化出力) を渡す。**既定は渡さない** — 実測 (2026-09-05)
 *               で構造化出力は CLI 内部が 2 ターンになり input が 4.3K → 32K に増えた。構造は audit ゲートが
 *               検証するので、本文の json fence を parse する経路で足りる
 *   --cli-max-thinking N : claude CLI 子プロセスの MAX_THINKING_TOKENS (既定 1024)。実測で Sonnet の output が
 *               19.7K → 13.1K、費用 $0.54 → $0.33。0 で無効化を試みる
 *   --cli-effort L : claude CLI に --effort L を渡す (既定 low・none で渡さない)。実測 (同一 prompt・Sonnet 5):
 *               既定 $0.54 / 148 秒 / output 19.7K → low $0.23 / 69 秒 / output 7.5K。生成物は監査・critic を通す
 *   --outbox  : staging ではなく git 公開 outbox (contents/ai-content/<key>.json) へ書く。
 *               R2 creds を持たない環境 (クラウドセッション / Routine) はこちらを使い、
 *               develop へ push すると publish-ai-content.yml が gate → R2 → CDN purge まで実行する
 *   --revise-published : 公開中の解説のうち、観測値と合わない節を書き直す。今の監査に落ちるものは全体を作り直す。
 *               監査と意味レビューは全体に通す。誤りが無ければ SKIP
 *   --out     : staging dir (default .local/r2 = push ツールの固定ルート)。配下に app/ranking/<key>/ai-content.json
 *               → push は `push-r2-wrangler.ts app/ranking --apply` または `diff-push-r2.ts --prefix app/ranking`
 *                 (両者とも .local/r2 を読む。ai-content だけを surgical に push したいなら .local/r2/app/ranking に
 *                  ai-content.json のみを置いた状態で実行する)
 *
 * 関連: build-input.ts / list-pending.ts / .claude/scripts/ai-content/audit-ai-content.mjs
 *       .claude/agents/ranking-content-author.md
 */

import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { readActiveRankingKeysFromR2 } from "@stats47/ranking/server";
import { fetchFromR2AsJson } from "@stats47/r2-storage/server";
import { isOk } from "@stats47/types";
import type { AreaType } from "@stats47/types";
import { aiContentKeyPath, type AiContentSnapshotRow } from "../types/snapshot";
import { findNationalClaimErrors } from "../audit/national-claim-audit";
import { findRegionClaimErrors } from "../audit/region-claim-audit";
import { buildRankingContentInput } from "./build-input";
import {
  buildIndicatorFacts,
  buildRankingContentPrompt,
  type RankingContentInput,
} from "../services/prompts/ranking-content-prompt";
import { decideOutcome } from "../services/generation-outcome";
import {
  GEMINI_CRITIC_RESPONSE_SCHEMA,
  buildAiContentResponseSchema,
} from "../services/gemini-content-schemas";
import {
  buildGeminiCriticPrompt,
  parseGeminiCriticVerdict,
  reviewAiContentWithGemini,
} from "../services/gemini-content-critic";
import {
  CLAUDE_CLI_MODELS,
  ClaudeCliError,
  createUtf8Collector,
  isClaudeCliAlias,
  parseClaudeCliOutput,
  type ClaudeCliAlias,
} from "../services/claude-cli-output";
import { NotebookLmError, askNotebookLm } from "../services/notebooklm-text-client";
import { fixNationalAverageWording } from "../services/national-average-fix";
import { fixRowPrefCountUnit } from "@stats47/ops/ai-content/lib/pref-count-unit.mjs";
import {
  buildFullRevisionPrompt,
  buildSectionRevisionPrompt,
  mergeRevisedSections,
  pickResponseSchema,
  planCriticRevision,
  type RevisableSection,
} from "../services/critic-revision";
import {
  GeminiTextError,
  generateContentText,
  resolveTextModel,
  type GeminiQuotaDetails,
  type GeminiTokenUsage,
} from "../services/gemini-text-client";
import { datasetDir } from "../../../../config/datasets.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// packages/ai-content/src/scripts → リポジトリルートは 4 つ上
const PROJECT_ROOT = path.resolve(__dirname, "../../../..");
const AUDIT_SCRIPT = path.join(
  PROJECT_ROOT,
  ".claude/scripts/ai-content/audit-ai-content.mjs",
);

type CriticChoice = "none" | "gemini-api" | ClaudeCliAlias;
const MODEL_CHOICES: readonly string[] = [
  "gemini-api",
  "gemini",
  "notebooklm",
  ...Object.keys(CLAUDE_CLI_MODELS),
];
const CRITIC_CHOICES: readonly string[] = ["none", "gemini-api", ...Object.keys(CLAUDE_CLI_MODELS)];

interface Options {
  model: string;
  critic: CriticChoice;
  concurrency: number;
  limit: number;
  areaType: AreaType;
  force: boolean;
  outDir: string;
  dryRun: boolean;
  keys: string[] | null;
  /** ゲート落ち / JSON 崩れ時に同じ prompt でやり直す回数 (0 = 再試行しない) */
  retries: number;
  /** true なら git 公開 outbox (contents/ai-content/<key>.json) へ書く (R2 creds 不要の公開経路) */
  outbox: boolean;
  /** CI 用の機械可読 run report (本文は含めない) */
  reportPath: string | null;
  /** claude CLI に --json-schema を渡すか (既定 false = 本文の json fence を parse する。true は 2 ターン化して高い) */
  cliJsonSchema: boolean;
  /** claude CLI 子プロセスの MAX_THINKING_TOKENS (0 = 設定しない) */
  cliMaxThinking: number;
  /** claude CLI の --effort (null = 渡さない) */
  cliEffort: string | null;
  /** 公開中の解説の誤りだけを直す */
  revisePublished: boolean;
}

function parseArgs(): Options {
  const a = process.argv.slice(2);
  const get = (flag: string) => {
    const i = a.indexOf(flag);
    return i >= 0 ? a[i + 1] : undefined;
  };
  const model = get("--model") ?? "gemini-api";
  if (!MODEL_CHOICES.includes(model)) {
    throw new Error(`--model は ${MODEL_CHOICES.join(" | ")} のいずれかです: ${model}`);
  }
  // NotebookLM は Gemini 停止中の書き手なので、critic の既定も Gemini API にしない
  const critic = get("--critic") ?? (model === "notebooklm" ? "none" : "gemini-api");
  if (!CRITIC_CHOICES.includes(critic)) {
    throw new Error(`--critic は ${CRITIC_CHOICES.join(" | ")} のいずれかです: ${critic}`);
  }
  const options: Options = {
    model,
    critic: critic as CriticChoice,
    concurrency: Number(get("--concurrency") ?? 1),
    limit: Number(get("--limit") ?? Infinity),
    areaType: (get("--area") ?? "prefecture") as AreaType,
    force: a.includes("--force"),
    // push ツール (push-r2-wrangler / diff-push-r2) は .local/r2 を固定ルートに読むため既定をそこに合わせる
    outDir: get("--out") ?? path.join(PROJECT_ROOT, ".local/r2"),
    dryRun: a.includes("--dry-run"),
    keys: get("--keys")?.split(",").map((s) => s.trim()).filter(Boolean) ?? null,
    retries: Number(get("--retries") ?? 1),
    outbox: a.includes("--outbox"),
    reportPath: get("--report") ?? null,
    cliJsonSchema: a.includes("--cli-json-schema"),
    cliMaxThinking: Number(get("--cli-max-thinking") ?? 1024),
    cliEffort: (() => {
      const v = get("--cli-effort") ?? "low";
      return v === "none" ? null : v;
    })(),
    revisePublished: a.includes("--revise-published"),
  };
  if (!Number.isInteger(options.cliMaxThinking) || options.cliMaxThinking < 0) {
    throw new Error("--cli-max-thinking は 0 以上の整数です");
  }
  if (options.cliEffort && !["low", "medium", "high", "xhigh", "max"].includes(options.cliEffort)) {
    throw new Error(`--cli-effort は low | medium | high | xhigh | max のいずれかです: ${options.cliEffort}`);
  }
  if (!Number.isInteger(options.concurrency) || options.concurrency < 1) {
    throw new Error("--concurrency は 1 以上の整数です");
  }
  if (!(options.limit === Infinity || (Number.isInteger(options.limit) && options.limit >= 0))) {
    throw new Error("--limit は 0 以上の整数です");
  }
  if (options.model === "notebooklm" && options.concurrency !== 1) {
    throw new Error("--model notebooklm は --concurrency 1 のみです");
  }
  if (!Number.isInteger(options.retries) || options.retries < 0 || options.retries > 3) {
    throw new Error("--retries は 0〜3 の整数です");
  }
  if ((options.model === "gemini-api" || options.critic === "gemini-api") && !options.dryRun) {
    if (!process.env.GEMINI_API_KEY?.trim()) {
      throw new Error("GEMINI_API_KEY が未設定です");
    }
  }
  return options;
}

// ============================================================
// AI 呼び出し (Gemini API が定期運用。CLI は手動フォールバック)
// ============================================================

/** Gemini の usage に API 換算費用を足したもの。cacheRead の割引を自前で掛けず、CLI の total_cost_usd を使う */
interface RunUsage extends GeminiTokenUsage {
  costUsd: number;
}

interface ModelCallResult {
  text: string;
  attempts: number;
  usage: RunUsage;
}

const ZERO_USAGE: RunUsage = {
  inputTokens: 0,
  outputTokens: 0,
  totalTokens: 0,
  thinkingTokens: 0,
  costUsd: 0,
};

/** claude CLI に渡す system prompt。既定の Claude Code system prompt (ツール説明・環境情報) を置き換えて prompt を軽くする */
const CLAUDE_CLI_SYSTEM_PROMPT =
  "あなたは統計データ解説の生成器です。ユーザーメッセージの指示だけに従い、要求された JSON を出力してください。前置き・補足説明・確認の質問は一切書かないでください。";

/**
 * claude CLI の cwd。**repo 外に固定**して CLAUDE.md / .claude/rules / .claude/settings.json の
 * project hooks / .mcp.json を自動読込させない (これが漏れると 1 call の入力が ≈150K トークンになる)。
 * run ごとに mkdtemp しないのは、~/.claude/projects/ に cwd ハッシュごとの空 dir が増え続けるため。
 */
const CLAUDE_CLI_CWD = path.join(tmpdir(), "stats47-ai-content-claude-cli");

/** run 中に CLI が実際に使った model ID (report の resolvedModel に載せる)。alias ではなく実 ID を記録する */
let observedClaudeModelId: string | null = null;
/** --cli-json-schema で true。parseArgs 後に main が設定する */
let cliJsonSchemaEnabled = false;
/** --cli-max-thinking。子 env の MAX_THINKING_TOKENS に載せる (0 なら載せない) */
let cliMaxThinking = 1024;
/** --cli-effort。claude CLI の --effort に渡す (既定 low) */
let cliEffort: string | null = "low";

/** サーバー側の一時スロットリング。利用枠 (usage limit) とは別物で、待てば通る */
const TRANSIENT_CLI_ERROR_RE = /temporarily limiting|rate limited|overloaded|529|503/i;
const CLI_TRANSIENT_RETRIES = 5;
const CLI_TRANSIENT_BACKOFF_MS = 60_000;

/**
 * callCliOnce を包み、一時スロットリングだけを待って再試行する (最大 CLI_TRANSIENT_RETRIES 回・60s/120s/180s/240s/300s = 計 15 分)。
 * 2026-09-05 深夜の実測: スロットリング episode は 5〜10 分続き、30/60/90s (計 3 分) では author が通った直後の critic が落ちて
 * author 出力ごと FAIL になっていた。待ちは時間で払い、トークンは捨てない。
 * 2026-09-05 実測: "API Error: Server is temporarily limiting requests (not your usage limit) · Rate limited" が
 * exit 1 で返り、そのまま key の attempt を消費して FAIL になっていた (batch1 の 26 件即失敗もこれの疑い)。
 * 利用枠の枯渇・未ログイン等は再試行しない (待っても通らない)。
 */
async function callCli(
  model: string,
  promptContent: string,
  jsonSchema: Record<string, unknown> | null = null,
  label = "cli",
  useJsonSchema: boolean = cliJsonSchemaEnabled,
): Promise<ModelCallResult> {
  let attempt = 0;
  for (;;) {
    try {
      const result = await callCliOnce(model, promptContent, jsonSchema, label, useJsonSchema);
      if (attempt > 0) result.attempts += attempt;
      return result;
    } catch (e) {
      const transient = e instanceof ClaudeCliError && TRANSIENT_CLI_ERROR_RE.test(e.message);
      if (!transient || attempt >= CLI_TRANSIENT_RETRIES) throw e;
      attempt += 1;
      const wait = CLI_TRANSIENT_BACKOFF_MS * attempt;
      process.stdout.write(
        `  [cli:${label}] 一時スロットリング → ${wait / 1000}s 待って再試行 (${attempt}/${CLI_TRANSIENT_RETRIES})\n`,
      );
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

function callCliOnce(
  model: string,
  promptContent: string,
  jsonSchema: Record<string, unknown> | null,
  label: string,
  useJsonSchema: boolean,
): Promise<ModelCallResult> {
  return new Promise((resolve, reject) => {
    let cmd: string;
    let args: string[];
    let cwd: string | undefined;
    if (isClaudeCliAlias(model)) {
      cmd = process.env.CLAUDE_CLI_BIN?.trim() || "claude";
      mkdirSync(CLAUDE_CLI_CWD, { recursive: true });
      cwd = CLAUDE_CLI_CWD;
      args = [
        "-p",
        "",
        "--output-format",
        "json",
        "--model",
        CLAUDE_CLI_MODELS[model],
        // lean 化: ツール・MCP・session file・user/project settings (hooks) を全部切る。
        // --bare は OAuth を読まない (API key 必須) ので使わず、個別 flag で同等にする。
        "--tools",
        "",
        "--strict-mcp-config",
        "--no-session-persistence",
        "--setting-sources",
        "local",
        "--system-prompt",
        CLAUDE_CLI_SYSTEM_PROMPT,
      ];
      if (jsonSchema && useJsonSchema) {
        args.push("--json-schema", JSON.stringify(jsonSchema));
      }
      if (cliEffort) args.push("--effort", cliEffort);
    } else if (model === "gemini") {
      cmd = "gemini";
      args = ["-p", "", "-o", "text"];
    } else {
      reject(new Error(`unsupported CLI model: ${model}`));
      return;
    }
    // 子に親 Claude Code セッションの文脈 (CLAUDECODE / CLAUDE_CODE_* / CLAUDE_*) を継がせない。
    // 継ぐと CLI は host 管理の認証を待って Keychain を読まず「Not logged in」になる (2026-09-05 実測)。
    // ANTHROPIC_* は残す (利用者が意図して置く proxy / provider 設定を壊さない)。
    const childEnv: NodeJS.ProcessEnv = {};
    for (const [key, value] of Object.entries(process.env)) {
      if (key === "NODE_OPTIONS" || key === "CLAUDECODE" || key.startsWith("CLAUDE_")) continue;
      childEnv[key] = value;
    }
    // thinking の上限。生成タスクは書式順守が主で長考の効果が薄く、output トークン (費用の主因) を直接減らす。
    if (cwd && cliMaxThinking > 0) childEnv.MAX_THINKING_TOKENS = String(cliMaxThinking);
    const proc = spawn(cmd, args, {
      stdio: ["pipe", "pipe", "pipe"],
      env: childEnv,
      ...(cwd ? { cwd } : {}),
    });
    // ★chunk ごとに toString しない (境界で割れたマルチバイト文字が U+FFFD になる。2026-09-05 に文字化けで critic BLOCK)
    const outCollector = createUtf8Collector();
    const errCollector = createUtf8Collector();
    proc.stdout.on("data", (d: Buffer) => outCollector.push(d));
    proc.stderr.on("data", (d: Buffer) => errCollector.push(d));
    proc.on("close", (code) => {
      const stdout = outCollector.end();
      const stderr = errCollector.end();
      if (code !== 0) {
        // ★claude CLI はレート制限・未ログイン等を exit 1 + stdout の wrapper (is_error / result) で返し、
        //   stderr は空のことが多い (batch1 で 26 件が「CLI failed (code 1):」だけになり原因不明だった)。
        //   stdout を wrapper として読めれば ClaudeCliError (subtype 付き) にして原因を残す。
        if (isClaudeCliAlias(model) && stdout.trim()) {
          try {
            parseClaudeCliOutput(stdout);
          } catch (e) {
            if (e instanceof ClaudeCliError && e.subtype !== "invalid-output") {
              reject(e);
              return;
            }
          }
        }
        reject(
          new Error(
            `${model} CLI failed (code ${code}): ${stderr.slice(0, 300) || stdout.slice(0, 300)}`,
          ),
        );
        return;
      }
      if (!isClaudeCliAlias(model)) {
        resolve({ text: stdout, attempts: 1, usage: { ...ZERO_USAGE } });
        return;
      }
      try {
        const parsed = parseClaudeCliOutput(stdout);
        if (parsed.modelId && !observedClaudeModelId) observedClaudeModelId = parsed.modelId;
        // パイロットの実測用: どのモデルが何ターン回り、prompt が何トークンだったか (本文は出さない)
        const b = parsed.breakdown;
        process.stdout.write(
          `  [cli:${label}] ${parsed.modelIds.join("+") || "?"} turns=${parsed.numTurns} ` +
            `in=${b.input} cache_w=${b.cacheWrite} cache_r=${b.cacheRead} out=${b.output} cost=$${parsed.costUsd.toFixed(3)}\n`,
        );
        resolve({
          text: parsed.text,
          attempts: 1,
          usage: { ...parsed.usage, costUsd: parsed.costUsd },
        });
      } catch (e) {
        reject(e);
      }
    });
    proc.on("error", (e) => reject(new Error(`spawn error: ${e.message}`)));
    proc.stdin.write(promptContent, "utf-8");
    proc.stdin.end();
  });
}

async function callAI(options: {
  model: string;
  prompt: string;
  responseJsonSchema: Record<string, unknown>;
}): Promise<ModelCallResult> {
  if (options.model === "notebooklm") {
    const text = await askNotebookLm(options.prompt);
    return { text, attempts: 1, usage: { ...ZERO_USAGE } };
  }
  if (options.model !== "gemini-api") {
    return callCli(options.model, options.prompt, options.responseJsonSchema, "author");
  }
  const generated = await generateContentText({
    prompt: options.prompt,
    apiKey: process.env.GEMINI_API_KEY ?? "",
    model: resolveTextModel(),
    responseJsonSchema: options.responseJsonSchema,
    // 無料枠の日次上限を内部retryで消費しない。再生成は外側の有界loopだけ。
    maxAttempts: 1,
  });
  return { ...generated, usage: { ...generated.usage, costUsd: 0 } };
}

function stripCodeFence(text: string): string {
  const match = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?\s*```/);
  return match ? match[1].trim() : text.trim();
}

// ============================================================
// audit ゲート: 候補 row を一時ファイルに書いて audit-ai-content.mjs --file に通す
// blocker 0 → true / 1 件でもあれば false
// ============================================================

function runAuditGate(row: AiContentSnapshotRow): Promise<{ ok: boolean; detail: string; messages: string[] }> {
  return new Promise((resolve) => {
    const dir = mkdtempSync(path.join(tmpdir(), "ai-content-audit-"));
    const file = path.join(dir, `${row.rankingKey}.json`);
    writeFileSync(file, JSON.stringify(row), "utf-8");
    const { NODE_OPTIONS: _n, ...childEnv } = process.env;
    const proc = spawn("node", [AUDIT_SCRIPT, "--file", file, "--json"], {
      stdio: ["ignore", "pipe", "pipe"],
      env: childEnv,
    });
    const outCollector = createUtf8Collector();
    proc.stdout.on("data", (d: Buffer) => outCollector.push(d));
    proc.on("close", (code) => {
      const out = outCollector.end();
      rmSync(dir, { recursive: true, force: true });
      // exit 0 = blocker なし / exit 1 = blocker あり / exit 2 = audit 自体のエラー
      let detail = "";
      let messages: string[] = [];
      try {
        const j = JSON.parse(out);
        messages = (j.blockers ?? []).map((b: { msg: string }) => b.msg);
        detail = (j.blockers ?? []).map((b: { code: string }) => b.code).join(",");
      } catch {
        detail = out.slice(0, 120);
      }
      resolve({ ok: code === 0, detail, messages });
    });
    proc.on("error", (e) => {
      rmSync(dir, { recursive: true, force: true });
      resolve({ ok: false, detail: `audit spawn error: ${e.message}`, messages: [] });
    });
  });
}

// ============================================================
// staging 書き出し: <outDir>/app/ranking/<key>/ai-content.json
// ============================================================

function writeStaging(outDir: string, row: AiContentSnapshotRow): string {
  const rel = aiContentKeyPath(row.rankingKey); // app/ranking/<key>/ai-content.json
  const dest = path.join(outDir, rel);
  mkdirSync(path.dirname(dest), { recursive: true });
  writeFileSync(dest, JSON.stringify(row, null, 2) + "\n", "utf-8");
  return dest;
}

/**
 * git 公開 outbox (`contents/ai-content/<rankingKey>.json`) へ書き出す。
 *
 * R2 creds を持たない実行環境 (クラウドセッション / Routine) から公開へ届けるための経路。
 * develop に push すると publish-ai-content.yml が gate → R2 push → CDN purge → outbox 削除
 * まで自動実行する。**パスは階層化せずフラット**にすること (workflow の検出 glob が
 * `contents/ai-content/*.json` なので、`app/ranking/<key>/` 配下に置くと拾われない)。
 */
function writeOutbox(row: AiContentSnapshotRow): string {
  const dir = path.join(PROJECT_ROOT, datasetDir("ai-content.staging"));
  mkdirSync(dir, { recursive: true });
  const dest = path.join(dir, `${row.rankingKey}.json`);
  writeFileSync(dest, JSON.stringify(row, null, 2) + "\n", "utf-8");
  return dest;
}

// ============================================================
// 1 件処理
// ============================================================

interface Counters {
  ok: number;
  fail: number;
  skip: number;
  rejected: number;
}

type ResultStatus = "ok" | "fail" | "skip" | "rejected";

interface KeyResult {
  rankingKey: string;
  status: ResultStatus;
  reason: string;
  authorRequests: number;
  criticRequests: number;
  usage: RunUsage;
  quota?: GeminiQuotaDetails;
}

function addUsage(target: RunUsage, usage: GeminiTokenUsage & { costUsd?: number }): void {
  target.inputTokens += usage.inputTokens;
  target.outputTokens += usage.outputTokens;
  target.totalTokens += usage.totalTokens;
  target.thinkingTokens += usage.thinkingTokens;
  target.costUsd += usage.costUsd ?? 0;
}

function pushResult(
  results: KeyResult[],
  rankingKey: string,
  status: ResultStatus,
  reason: string,
  authorRequests: number,
  criticRequests: number,
  usage: RunUsage,
  quota?: GeminiQuotaDetails,
): void {
  results.push({
    rankingKey,
    status,
    reason,
    authorRequests,
    criticRequests,
    usage: { ...usage },
    ...(quota ? { quota } : {}),
  });
}

/**
 * REJECT / FAIL した候補と critic 指摘を .local/ci/rejected に残す (git 管理外・outbox ではないので公開されない)。
 * 何を書いて何を指摘されたかが残らないと prompt 側を直せない。
 */
function dumpDiagnostic(
  rankingKey: string,
  opts: Options,
  diag: { attempts: number; failure: unknown; issues: unknown[]; row: AiContentSnapshotRow | null },
): void {
  // NotebookLM 経路は成果物も不合格候補も同じ出力先 (--out) にまとめる
  const dir =
    opts.model === "notebooklm"
      ? path.join(opts.outDir, "rejected")
      : path.join(PROJECT_ROOT, ".local/ci/rejected");
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${rankingKey}-${Date.now()}.json`);
  writeFileSync(
    file,
    `${JSON.stringify(
      {
        rankingKey,
        model: opts.model,
        critic: opts.critic,
        attempts: diag.attempts,
        failure: diag.failure,
        criticIssues: diag.issues,
        candidate: diag.row,
      },
      null,
      2,
    )}\n`,
    "utf-8",
  );
  process.stdout.write(`        → 候補と critic 指摘を保存 (公開しない): ${file}\n`);
}

/** 本文の主張と観測値の食い違い。地域別の節・考察・FAQ のすべてを見る */
function claimIssuesOf(row: AiContentSnapshotRow, input: RankingContentInput) {
  const issue = (section: RevisableSection, raw: string, fact: string) => ({
    section,
    severity: "MAJOR",
    message: `「${raw}」は観測値と合わない。正しくは ${fact}`,
  });
  // FAQ の JSON 文字列は、文の切れ目を保つため回答だけを取り出して見る
  const answers = row.faq
    ? ((JSON.parse(row.faq) as { items?: { answer?: string }[] }).items ?? []).map((item) => item.answer ?? "").join("\n")
    : null;
  return [
    ...findRegionClaimErrors(row.regionalAnalysis, input.allPrefectures, input.average).map((e) =>
      issue("regionalAnalysis", `${e.region}: ${e.raw}`, e.fact)),
    ...findNationalClaimErrors(row.insights, input).map((e) => issue("insights", e.raw, e.fact)),
    ...findNationalClaimErrors(answers, input).map((e) => issue("faq", e.raw, e.fact)),
  ];
}

async function processOne(
  rankingKey: string,
  opts: Options,
  counters: Counters,
  results: KeyResult[],
): Promise<void> {
  const usage = { ...ZERO_USAGE };
  let authorRequests = 0;
  let criticRequests = 0;
  // 診断用 (REJECT / FAIL のどちらでも残す)
  let lastRow: AiContentSnapshotRow | null = null;
  let lastIssues: Array<{ section: string; severity: string; message: string }> = [];
  try {
    const input = await buildRankingContentInput(rankingKey, opts.areaType);
    const built = input ? { meta: input, prompt: buildRankingContentPrompt(input.input) } : null;
    if (!built) {
      process.stdout.write(`[SKIP] ${rankingKey}: 入力なし (item/観測値が R2 に無い)\n`);
      counters.skip++;
      pushResult(results, rankingKey, "skip", "missing-input", 0, 0, usage);
      return;
    }
    const { meta, prompt } = built;

    if (opts.dryRun) {
      const dest = opts.outbox
        ? path.join(PROJECT_ROOT, datasetDir("ai-content.staging"), `${rankingKey}.json`)
        : path.join(opts.outDir, aiContentKeyPath(rankingKey));
      process.stdout.write(
        `[DRY] ${rankingKey} (${meta.yearCode}): prompt ${prompt.length}字 → ${dest}\n`,
      );
      counters.ok++;
      pushResult(results, rankingKey, "ok", "dry-run", 0, 0, usage);
      return;
    }

    // ★生成 → 品質ゲート、失敗したら同じ prompt でやり直す。
    //   安いモデル (haiku / gemini) は JSON 崩れ・ルール違反を一定率で出すため、品質を
    //   下げる代わりに実行回数で払う。ゲートを緩めて通すことは絶対にしない。
    const maxAttempts = Math.max(1, opts.retries + 1);
    let lastFailure: { kind: "parse" | "gate" | "critic"; detail: string } | null = null;
    let authorPrompt = prompt;
    // critic の指摘が一部の節だけなら、その節だけを書き直させて前回の候補に重ねる (services/critic-revision.ts)
    let revision: { sections: RevisableSection[]; previous: Record<string, unknown> } | null = null;

    if (opts.revisePublished) {
      const published = await fetchFromR2AsJson<AiContentSnapshotRow>(aiContentKeyPath(rankingKey));
      // 県別解説は生成しないので、検査にもかけない
      const base = published && {
        ...published,
        prefectureCommentary: null,
        // 古い版には FAQ を文字列でなくオブジェクトのまま持つものがある
        faq: published.faq && typeof published.faq !== "string" ? JSON.stringify(published.faq) : published.faq,
      };
      const issues = base ? claimIssuesOf(base, meta.input) : [];
      const gate = base ? await runAuditGate(base) : { ok: true };
      if (!base || (gate.ok && issues.length === 0)) {
        process.stdout.write(`[SKIP] ${rankingKey}: 公開中の解説に誤りなし\n`);
        counters.skip++;
        pushResult(results, rankingKey, "skip", "no-claim-error", 0, 0, usage);
        return;
      }
      // 監査に落ちる・年が古い・節が欠けた版は、残す節も使えないので全体を作り直す
      const sections = planCriticRevision(issues);
      if (gate.ok && sections && base.yearCode === meta.yearCode && base.faq && base.insights && base.regionalAnalysis) {
        const previous = {
          faq: JSON.parse(base.faq),
          regionalAnalysis: base.regionalAnalysis,
          insights: base.insights,
        };
        authorPrompt = buildSectionRevisionPrompt(prompt, issues, sections, previous);
        revision = { sections, previous };
      }
    }

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const fullSchema = buildAiContentResponseSchema();
      const generated = await callAI({
        model: opts.model,
        prompt: authorPrompt,
        responseJsonSchema: revision ? pickResponseSchema(fullSchema, revision.sections) : fullSchema,
      });
      authorRequests += generated.attempts;
      addUsage(usage, generated.usage);
      const stripped = stripCodeFence(generated.text.trim());
      let parsed: {
        faq?: unknown;
        regionalAnalysis?: string;
        insights?: string;
      };
      try {
        parsed = JSON.parse(stripped);
      } catch {
        lastFailure = { kind: "parse", detail: "JSON parse error" };
        if (attempt < maxAttempts) {
          process.stdout.write(`[RETRY ${attempt}/${maxAttempts}] ${rankingKey}: JSON parse error\n`);
        }
        continue;
      }
      if (revision) {
        const merged = mergeRevisedSections(revision.previous, parsed, revision.sections);
        if (!merged) {
          lastFailure = { kind: "parse", detail: `書き直す節 (${revision.sections.join("・")}) が応答に無い` };
          revision = null;
          authorPrompt = prompt;
          if (attempt < maxAttempts) {
            process.stdout.write(`[RETRY ${attempt}/${maxAttempts}] ${rankingKey}: ${lastFailure.detail}\n`);
          }
          continue;
        }
        parsed = merged;
      }
      // プロンプトの呼び名に反して書かれた「全国平均」を、文が崩れない箇所だけ置き換える (監査の前)
      const fixed = fixNationalAverageWording(parsed, meta.input.averageLabel ?? `${meta.input.totalCount}都道府県の単純平均`);
      if (fixed.replaced > 0) {
        process.stdout.write(
          `[FIX] ${rankingKey}: 「全国平均」${fixed.replaced} 件 → ${meta.input.averageLabel}` +
            (fixed.remaining ? ` (置換できない ${fixed.remaining} 件は監査へ)` : "") + "\n",
        );
      }
      parsed = fixed.parsed;
      const now = new Date().toISOString();
      // 東京都を含む集合を「33県」と数えた表記は、数を変えずに数え方の字だけを直す
      const { row }: { row: AiContentSnapshotRow } = fixRowPrefCountUnit({
        rankingKey,
        yearCode: meta.yearCode,
        faq: parsed.faq ? JSON.stringify(parsed.faq) : null,
        regionalAnalysis: parsed.regionalAnalysis ?? null,
        insights: parsed.insights ?? null,
        // 県別解説はサイトに表示していないので生成しない (2026-12-08 オーナー決定)
        prefectureCommentary: null,
        createdAt: now,
        updatedAt: now,
      }, meta.input.allPrefectures);
      if (row.faq) parsed.faq = JSON.parse(row.faq);
      if (row.insights) parsed.insights = row.insights;
      if (row.regionalAnalysis) parsed.regionalAnalysis = row.regionalAnalysis;
      lastRow = row;

      const gate = await runAuditGate(row);
      if (!gate.ok) {
        lastFailure = { kind: "gate", detail: gate.detail ?? "audit blocker" };
        if (attempt < maxAttempts) {
          process.stdout.write(
            `[RETRY ${attempt}/${maxAttempts}] ${rankingKey}: audit blocker (${gate.detail})\n`,
          );
        }
        // 落ちた理由を渡して全体を作り直す (残した節が原因のこともあるので、節だけの書き直しにはしない)
        revision = null;
        authorPrompt = buildFullRevisionPrompt(
          prompt,
          gate.messages.map((message) => ({ section: "overall", severity: "BLOCK", message })),
        );
        continue;
      }

      // 順位・県数・平均などの書き間違い。審査モデルが見落とすので、観測値と機械で照合してから審査へ回す
      const claimIssues = claimIssuesOf(row, meta.input);
      if (claimIssues.length > 0) {
        lastIssues = claimIssues;
        lastFailure = { kind: "gate", detail: `claim: ${claimIssues[0].section} ${claimIssues[0].message}` };
        if (attempt < maxAttempts) {
          const sections = planCriticRevision(claimIssues);
          process.stdout.write(`[RETRY ${attempt}/${maxAttempts}] ${rankingKey}: 観測値と合わない (${claimIssues[0].message}) → ${sections ? `${sections.join("・")} だけ書き直す` : "全体を作り直す"}\n`);
          authorPrompt = sections
            ? buildSectionRevisionPrompt(prompt, claimIssues, sections, parsed)
            : buildFullRevisionPrompt(prompt, claimIssues);
          revision = sections ? { sections, previous: parsed } : null;
        }
        continue;
      }

      // 意味レビュー (author と別リクエスト)。transport が違うだけで prompt / 判定 / REVISE 再生成は共通。
      let reviewed: {
        verdict: "PASS" | "REVISE";
        issues: Array<{ section: string; severity: string; message: string }>;
        attempts: number;
        usage: GeminiTokenUsage & { costUsd?: number };
      } | null = null;
      if (opts.critic === "gemini-api") {
        reviewed = await reviewAiContentWithGemini({
          rankingKey,
          candidate: parsed,
          observed: meta.input.allPrefectures,
          display: meta.input.display,
          facts: buildIndicatorFacts(meta.input),
          apiKey: process.env.GEMINI_API_KEY ?? "",
          model: resolveTextModel(),
          maxAttempts: 1,
        });
      } else if (isClaudeCliAlias(opts.critic)) {
        // critic は常に --json-schema。schema なしだと section 欠落や平文「判定: REVISE」が返り parse 失敗で
        // author の費用が無駄になる (2026-09-05 実測)。出力 ~600 トークンなので 2 ターン化の追加は ≈$0.02。
        const called = await callCli(
          opts.critic,
          buildGeminiCriticPrompt(rankingKey, parsed, meta.input.allPrefectures, meta.input.display, buildIndicatorFacts(meta.input)),
          GEMINI_CRITIC_RESPONSE_SCHEMA,
          "critic",
          true,
        );
        const verdict = parseGeminiCriticVerdict(stripCodeFence(called.text.trim()));
        reviewed = { ...verdict, attempts: called.attempts, usage: called.usage };
      }
      if (reviewed) {
        criticRequests += reviewed.attempts;
        addUsage(usage, reviewed.usage);
        if (reviewed.verdict === "REVISE") {
          const detail = reviewed.issues
            .filter((issue) => issue.severity !== "MINOR")
            .slice(0, 3)
            .map((issue) => `${issue.section}:${issue.severity}`)
            .join(" / ");
          lastFailure = { kind: "critic", detail: detail || "semantic review" };
          lastIssues = reviewed.issues;
          if (attempt < maxAttempts) {
            const sections = planCriticRevision(reviewed.issues);
            if (sections) {
              authorPrompt = buildSectionRevisionPrompt(prompt, reviewed.issues, sections, parsed);
              revision = { sections, previous: parsed };
            } else {
              authorPrompt = buildFullRevisionPrompt(prompt, reviewed.issues);
              revision = null;
            }
            process.stdout.write(
              `[RETRY ${attempt}/${maxAttempts}] ${rankingKey}: critic REVISE (${detail}) → ${sections ? `${sections.join("・")} だけ書き直す` : "全体を作り直す"}\n`,
            );
          }
          continue;
        }
      }

      const dest = opts.outbox ? writeOutbox(row) : writeStaging(opts.outDir, row);
      const note = attempt > 1 ? ` (attempt ${attempt})` : "";
      process.stdout.write(`[OK] ${rankingKey} (${meta.yearCode})${note} → ${dest}\n`);
      counters.ok++;
      pushResult(results, rankingKey, "ok", "passed-all-gates", authorRequests, criticRequests, usage);
      return;
    }

    if (lastFailure?.kind === "parse") {
      process.stdout.write(`[FAIL] ${rankingKey}: JSON parse error (${maxAttempts} 回)\n`);
      counters.fail++;
      pushResult(results, rankingKey, "fail", "json-parse", authorRequests, criticRequests, usage);
    } else {
      process.stdout.write(
        `[REJECT] ${rankingKey}: ${lastFailure?.kind ?? "gate"} (${maxAttempts} 回) ${lastFailure?.detail ?? ""}\n`,
      );
      dumpDiagnostic(rankingKey, opts, {
        attempts: maxAttempts,
        failure: lastFailure,
        issues: lastIssues,
        row: lastRow,
      });
      counters.rejected++;
      pushResult(
        results,
        rankingKey,
        "rejected",
        `${lastFailure?.kind ?? "gate"}:${lastFailure?.detail ?? "unknown"}`.slice(0, 500),
        authorRequests,
        criticRequests,
        usage,
      );
    }
  } catch (err) {
    const geminiError = err instanceof GeminiTextError ? err : null;
    const cliError = err instanceof ClaudeCliError ? err : null;
    const notebookError = err instanceof NotebookLmError ? err : null;
    process.stdout.write(
      `[FAIL] ${rankingKey}: ${err instanceof Error ? err.message.slice(0, 200) : String(err)}\n`,
    );
    if (lastRow) {
      dumpDiagnostic(rankingKey, opts, {
        attempts: 0,
        failure: { kind: "error", detail: err instanceof Error ? err.message.slice(0, 300) : String(err) },
        issues: lastIssues,
        row: lastRow,
      });
    }
    counters.fail++;
    pushResult(
      results,
      rankingKey,
      "fail",
      geminiError
        ? `gemini-${geminiError.classification}`
        : cliError
          ? `claude-${cliError.subtype}`
          : notebookError
            ? `notebooklm-${notebookError.kind}`
            : "generation-error",
      authorRequests,
      criticRequests,
      usage,
      geminiError?.quota,
    );
  }
}

// ============================================================
// pending 抽出 (DBレス: R2 active keys → ai-content.json 未完のもの)
// ============================================================

async function collectPendingKeys(opts: Options): Promise<string[]> {
  if (opts.keys) return opts.keys;
  const keysResult = await readActiveRankingKeysFromR2(opts.areaType);
  if (!isOk(keysResult)) {
    throw new Error(`active keys 取得失敗: ${keysResult.error.message}`);
  }
  const allKeys = keysResult.data.map((k) => k.rankingKey);
  if (opts.force) return allKeys;

  const pending: string[] = [];
  const CONCURRENCY = 16;
  for (let i = 0; i < allKeys.length; i += CONCURRENCY) {
    const batch = allKeys.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      batch.map(async (k) => {
        const row = await fetchFromR2AsJson<AiContentSnapshotRow>(
          aiContentKeyPath(k),
        ).catch(() => null);
        const complete =
          row &&
          row.faq &&
          row.regionalAnalysis &&
          row.insights;
        return complete ? null : k;
      }),
    );
    pending.push(...results.filter((k): k is string => k !== null));
  }
  return pending;
}

function writeRunReport(options: {
  path: string;
  opts: Options;
  startedAt: string;
  targets: number;
  counters: Counters;
  results: KeyResult[];
}): void {
  const usage = { ...ZERO_USAGE };
  let authorRequests = 0;
  let criticRequests = 0;
  for (const result of options.results) {
    addUsage(usage, result.usage);
    authorRequests += result.authorRequests;
    criticRequests += result.criticRequests;
  }
  const report = {
    version: 1,
    startedAt: options.startedAt,
    completedAt: new Date().toISOString(),
    model: options.opts.model,
    resolvedModel:
      options.opts.model === "gemini-api"
        ? resolveTextModel()
        : isClaudeCliAlias(options.opts.model)
          ? (observedClaudeModelId ?? CLAUDE_CLI_MODELS[options.opts.model])
          : options.opts.model,
    resolvedCritic:
      options.opts.critic === "gemini-api"
        ? resolveTextModel()
        : isClaudeCliAlias(options.opts.critic)
          ? CLAUDE_CLI_MODELS[options.opts.critic]
          : options.opts.critic,
    critic: options.opts.critic,
    dryRun: options.opts.dryRun,
    targets: options.targets,
    counters: options.counters,
    requests: {
      author: authorRequests,
      critic: criticRequests,
      total: authorRequests + criticRequests,
    },
    usage,
    results: options.results,
  };
  mkdirSync(path.dirname(options.path), { recursive: true });
  writeFileSync(options.path, `${JSON.stringify(report, null, 2)}\n`, "utf-8");
}

// ============================================================
// main
// ============================================================

async function main() {
  const startedAt = new Date().toISOString();
  const opts = parseArgs();
  cliJsonSchemaEnabled = opts.cliJsonSchema;
  cliMaxThinking = opts.cliMaxThinking;
  cliEffort = opts.cliEffort;
  const pending = await collectPendingKeys(opts);
  const targets = Number.isFinite(opts.limit)
    ? pending.slice(0, opts.limit)
    : pending;

  process.stdout.write(
    `=== AI Content Generator (model: ${opts.model}, critic: ${opts.critic}, concurrency: ${opts.concurrency}${opts.dryRun ? ", DRY-RUN" : ""}) ===\n`,
  );
  process.stdout.write(
    `pending ${pending.length} 件中 ${targets.length} 件を処理 → ${
      opts.outbox
        ? `outbox: ${path.join(PROJECT_ROOT, datasetDir("ai-content.staging"))} (develop へ push すると公開)`
        : `staging: ${opts.outDir}`
    }\n`,
  );

  const counters: Counters = { ok: 0, fail: 0, skip: 0, rejected: 0 };
  const results: KeyResult[] = [];
  for (let i = 0; i < targets.length; i += opts.concurrency) {
    const batch = targets.slice(i, i + opts.concurrency);
    await Promise.all(batch.map((k) => processOne(k, opts, counters, results)));
  }

  const totalUsage = results.reduce<RunUsage>((acc, r) => {
    addUsage(acc, r.usage);
    return acc;
  }, { ...ZERO_USAGE });
  process.stdout.write(
    `\n=== 完了: OK ${counters.ok} / REJECT ${counters.rejected} / FAIL ${counters.fail} / SKIP ${counters.skip} ===\n` +
      `tokens: input ${totalUsage.inputTokens} / output ${totalUsage.outputTokens} / cost(API換算) $${totalUsage.costUsd.toFixed(4)}` +
      (results.length > 0
        ? ` / 1件あたり input ${Math.round(totalUsage.inputTokens / results.length)}`
        : "") +
      "\n",
  );
  if (opts.reportPath) {
    writeRunReport({
      path: path.resolve(opts.reportPath),
      opts,
      startedAt,
      targets: targets.length,
      counters,
      results,
    });
  }
  if (!opts.dryRun && counters.ok > 0) {
    if (opts.outbox) {
      process.stdout.write("次: outbox を develop へ push すると publish-ai-content.yml が R2 公開します\n");
    } else {
      process.stdout.write(
        `次: ${opts.outDir}/app/ranking/<key>/ai-content.json を R2 へ push\n` +
          `   npx tsx packages/r2-storage/src/scripts/push-r2-wrangler.ts app/ranking --apply\n` +
          `   (または diff-push-r2.ts --prefix app/ranking。両者とも .local/r2 を読む)\n`,
      );
    }
  }

  // ★1 件も出せなかったら run を失敗させる (silent green の再発防止・2026-07-30)。
  //   部分的な失敗は成功扱い (残りは次回のキューが拾う)。判定は generation-outcome.ts。
  const outcome = decideOutcome(counters, targets.length, { dryRun: opts.dryRun });
  if (outcome.exitCode !== 0) {
    process.stderr.write(`::error::[generate-parallel] ${outcome.reason}\n`);
    process.exitCode = outcome.exitCode;
    return;
  }
  process.stdout.write(`${outcome.reason}\n`);
}

main().catch((err) => {
  process.stderr.write(
    `[generate-parallel] ${err instanceof Error ? err.message : String(err)}\n`,
  );
  process.exit(2);
});
