/**
 * 本番反映 (main へのマージ・手動デプロイ) を、オーナー本人が会話で承認したときだけ通す。
 *
 * 2026-12-28 まではコマンドの先頭に OWNER_APPROVED_RELEASE=1 を付ければ通った。付けるのはエージェント自身なので
 * 止めにならず、12-20〜12-25 は 1 日 2〜8 回 main に入った。ここでは自己申告を見ず、会話の記録にある人の発言
 * (origin.kind が human。別セッションの依頼・システム通知・ツールの結果・要約には付かない) だけを承認とみなす。
 *
 * 呼び元: .claude/hooks/pre-bash-safety.js と .claude/hooks/pre-mcp-release.mjs。
 * 規則の正典: .claude/rules/branch-workflow.md「main へのマージは本番反映の判断」。
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

export const APPROVAL_PHRASE = "本番反映OK";
export const URGENT_PHRASE = "緊急 本番反映OK";
/** PR の検査とマージが終わるだけの時間。過ぎた承認は使い回さない */
const APPROVAL_TTL_MS = 3 * 60 * 60 * 1000;

const HEREDOC = /<<-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1[^\n]*\n[\s\S]*?(?:\n\s*\2\s*(?=\n|$)|$)/g;
/** コマンドの先頭 (区切り・制御語・環境変数の代入の後) の gh と、サブコマンドの前に置ける -R など */
const GH = String.raw`(?:^|[;&|(\n\x60]|\b(?:do|then|else)\s)\s*(?:(?:[A-Za-z_]\w*=\S*|time|nohup|env|command|exec)\s+)*gh\s+(?:-\S+\s+\S+\s+)*`;
const ARGS = String.raw`([^;&|\n)\x60]*)`;

/** 引用符は、値 1 語なら外し、文なら中身を捨てる (PR の本文やコミットメッセージでの言及を拾わない) */
function plainText(command) {
  return command
    .replace(HEREDOC, "\n")
    .replace(/\\\n/g, " ")
    .replace(/"((?:[^"\\]|\\.)*)"|'([^']*)'/g, (_, a, b) => (/^[\w./:=-]+$/.test(a ?? b) ? (a ?? b) : "_"));
}

const optionOf = (args, ...names) => {
  for (const name of names) {
    const hit = new RegExp(`(?:^|\\s)${name}(?:=|\\s+)(\\S+)`).exec(args);
    if (hit) return hit[1];
  }
  return undefined;
};

/**
 * コマンドに含まれる本番反映の操作。
 * @param {string} command
 * @returns {{ kind: "create" | "merge" | "deploy", pr?: string, repo?: string }[]}
 */
export function releaseActions(command) {
  // bash -c "…" と eval は引用符の中が実行される
  const nested = /(?:^|\s)(?:(?:ba|z)?sh\s+-\w*c|eval)\s/.test(command);
  const text = nested ? `${plainText(command)}\n${command.replace(/["']/g, "\n")}` : plainText(command);
  /** @type {{ kind: "create" | "merge" | "deploy", pr?: string, repo?: string }[]} */
  const actions = [];
  for (const [, args] of text.matchAll(new RegExp(`${GH}pr\\s+create\\b${ARGS}`, "g"))) {
    // --base を省くと既定ブランチ (main) 宛てになる
    const base = optionOf(args, "--base", "-B");
    if (/(?:^|\s)(?:--help|--dry-run)\b/.test(args)) continue;
    if (base === undefined || base === "main") actions.push({ kind: "create" });
  }
  for (const [, args] of text.matchAll(new RegExp(`${GH}pr\\s+merge\\b${ARGS}`, "g"))) {
    if (/(?:^|\s)(?:--help|--disable-auto)\b/.test(args)) continue;
    actions.push({ kind: "merge", pr: /(?:^|\s)(\d+|https:\S+)(?=\s|$)/.exec(args)?.[1], repo: optionOf(args, "--repo", "-R") });
  }
  if (new RegExp(`${GH}workflow\\s+run\\b[^;&|\\n]*deploy-workers`).test(text)) actions.push({ kind: "deploy" });
  for (const [, args] of text.matchAll(new RegExp(`${GH}api\\b${ARGS}`, "g"))) {
    const merge = /pulls\/(\d+)\/merge\b/.exec(args);
    if (merge) actions.push({ kind: "merge", pr: merge[1] });
    else if (/deploy-workers\.yml\/dispatches\b/.test(args)) actions.push({ kind: "deploy" });
    else if (/\/merges\b/.test(args)) actions.push({ kind: "merge" });
  }
  // GraphQL の本文は引用符の中にあるので、gh api graphql のときだけ元の文字で見る
  if (new RegExp(`${GH}api\\s+graphql\\b`).test(text) && /mergePullRequest|enablePullRequestAutoMerge/.test(command)) actions.push({ kind: "merge" });
  return actions;
}

function humanText(entry) {
  if (entry.isSidechain || entry.isMeta || entry.isCompactSummary) return "";
  const queued = entry.type === "attachment" && entry.attachment?.type === "queued_command" ? entry.attachment : undefined;
  const origin = queued ? queued.origin : entry.origin;
  if (origin?.kind !== "human" || !(queued || entry.type === "user")) return "";
  const content = queued ? queued.prompt : entry.message?.content;
  const text = typeof content === "string" ? content : (Array.isArray(content) ? content : []).filter((b) => b?.type === "text").map((b) => b.text).join("\n");
  // 貼り付けた文書とシステムの注記は、本人の言葉ではない
  return text.replace(/<(system-reminder|pasted_content)\b[^>]*>[\s\S]*?<\/\1[^>]*>/g, "");
}

/**
 * 最後の承認。1 行がまるごと承認の言葉のときだけ数える (「本番反映OKはまだ」や質問の中の言及は承認にしない)。
 * @param {string} transcript 会話の記録 (JSONL)
 * @returns {{ at: number, urgent: boolean } | undefined}
 */
export function findApproval(transcript) {
  const normal = (s) => s.normalize("NFKC").replace(/\s+/g, "").replace(/[。.!]+$/, "").toUpperCase();
  let found;
  for (const line of transcript.split("\n")) {
    if (!line.includes('"human"')) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    const at = Date.parse(entry.timestamp);
    if (Number.isNaN(at)) continue;
    for (const said of humanText(entry).split("\n").map(normal)) {
      if (said === normal(APPROVAL_PHRASE) || said === normal(URGENT_PHRASE)) found = { at, urgent: said === normal(URGENT_PHRASE) };
    }
  }
  return found;
}

const dayInTokyo = (ms) => new Date(ms).toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });

/**
 * 止める理由。通すときは undefined。
 * @param {{ approval?: { at: number, urgent: boolean }, mainUpdatedAt?: number, now: number }} state
 */
export function releaseDenial({ approval, mainUpdatedAt, now }) {
  const stop = "作業を続けるか、終わりなら変更が develop で反映を待っていることだけを報告する。反映を勧めない・急かさない。";
  if (!approval || now - approval.at > APPROVAL_TTL_MS) {
    return `本番反映は、オーナー本人がこの会話で「${APPROVAL_PHRASE}」と 1 行で書いたときだけできます (3 時間・1 回分)。環境変数や言い換えでは通りません。書いた直後に止まったなら、記録の書き込みが遅れているので少し待って再実行する。${stop} (.claude/rules/branch-workflow.md)`;
  }
  if (mainUpdatedAt === undefined) return `main の最終更新を確かめられないので止めました。git fetch origin main が通る状態でやり直してください。`;
  if (mainUpdatedAt > approval.at) return `この承認はもう使われています (承認の後に main が更新された)。次の反映には、オーナーの新しい承認が要ります。${stop}`;
  if (!approval.urgent && dayInTokyo(mainUpdatedAt) === dayInTokyo(now)) {
    return `今日はもう本番に反映しています。2 回目は障害の修正だけで、オーナー本人の「${URGENT_PHRASE}」が要ります。それ以外は次の反映にまとめてください。`;
  }
  return undefined;
}

const run = (file, args, timeout) => execFileSync(file, args, { cwd: ROOT, encoding: "utf8", timeout, stdio: ["ignore", "pipe", "ignore"] }).trim();

function mainUpdatedAt() {
  try {
    run("git", ["fetch", "-q", "origin", "main"], 15_000);
    return Number(run("git", ["log", "-1", "--format=%ct", "origin/main"], 5_000)) * 1000 || undefined;
  } catch {
    return undefined;
  }
}

/**
 * PR の宛先。読めなければ undefined (main 宛てとして扱う)
 * @param {{ pr?: string, repo?: string }} action
 */
function baseOf({ pr, repo }) {
  try {
    return run("gh", ["pr", "view", ...(pr ? [pr] : []), ...(repo ? ["-R", repo] : []), "--json", "baseRefName", "--jq", ".baseRefName"], 15_000) || undefined;
  } catch {
    return undefined;
  }
}

/**
 * 操作の一覧を判定する。main 以外へのマージは対象外。
 * @param {ReturnType<typeof releaseActions>} actions
 * @param {string | undefined} transcriptPath フックの入力の transcript_path
 */
export function checkRelease(actions, transcriptPath, deps = { baseOf, mainUpdatedAt }) {
  // 番号の無いマージは現在のブランチの PR だが、フックの場所と違うことがあるので main 宛てとして扱う
  const releases = actions.filter((action) => action.kind !== "merge" || !action.pr || (deps.baseOf(action) ?? "main") === "main");
  if (releases.length === 0) return undefined;
  const approval = transcriptPath && existsSync(transcriptPath) ? findApproval(readFileSync(transcriptPath, "utf8")) : undefined;
  return releaseDenial({ approval, mainUpdatedAt: approval && deps.mainUpdatedAt(), now: Date.now() });
}

/** MCP のツールで同じ操作をするとき。対象外なら空 */
export function mcpReleaseActions(toolName, input = {}) {
  if (/__create_pull_request$/.test(toolName)) return input.base && input.base !== "main" ? [] : [{ kind: "create" }];
  if (/__set_auto_merge$/.test(toolName)) return input.enabled === false ? [] : [{ kind: "merge" }];
  if (/__(?:merge_pull_request|enable_pr_auto_merge)$/.test(toolName)) {
    const pr = input.pullNumber ?? input.pull_number;
    return [{ kind: "merge", pr: pr && String(pr), repo: input.owner && input.repo ? `${input.owner}/${input.repo}` : undefined }];
  }
  return [];
}
