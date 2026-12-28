#!/usr/bin/env node

/**
 * PreToolUse hook: Bash コマンドの安全性チェック
 *
 * 危険なコマンド（データ損失・シークレット漏洩リスク）を検出してブロックする。
 * Claude Code の hooks.PreToolUse で実行される。
 *
 * 入力: stdin から JSON { tool_name, tool_input: { command } }
 * 出力: block 時のみ stdout に hookSpecificOutput.permissionDecision="deny" を返す
 *       (旧 { decision } 形式は deprecated のため 2026-07-03 に現行スキーマへ更新)
 */

/**
 * rm -rf の対象がすべて Claude の一時領域 (セッションの scratchpad・タスク出力) の配下なら true。
 * それ以外の絶対パスと ~ は従来どおり止める。".." を含む対象は通さない (CI-TOOLING-FOLLOWUP-02 の案 a)。
 */
const CLAUDE_TEMP_ROOT = /^\/(?:private\/)?tmp\/claude-[^/\s]+\/\S+$/;
function rmTargetsAllInClaudeTemp(command) {
  const segments = command.split(/&&|\|\||[;|\n]/).filter((s) => /\brm\s+-rf\s/.test(s));
  return segments.every((segment) => {
    const targets = segment.replace(/^[\s\S]*?\brm\s+-rf\s+/, "").trim().split(/\s+/).filter(Boolean);
    const absolute = targets.filter((t) => t.startsWith("/") || t.startsWith("~"));
    return absolute.every((t) => CLAUDE_TEMP_ROOT.test(t) && !t.split("/").includes(".."));
  });
}

const DANGEROUS_PATTERNS = [
  // データ損失
  { pattern: /rm\s+-rf\s+[\/~]/, allow: rmTargetsAllInClaudeTemp, reason: "rm -rf でルートまたはホームを削除しようとしています" },
  { pattern: /git\s+push\s+--force(?!-with-lease)/, reason: "git push --force はリモート履歴を破壊します (--force-with-lease は許可)" },
  { pattern: /git\s+reset\s+--hard/, reason: "git reset --hard は未コミット変更を破棄します" },
  { pattern: /DROP\s+TABLE/i, reason: "DROP TABLE はデータを完全に削除します" },
  { pattern: /DROP\s+DATABASE/i, reason: "DROP DATABASE はデータベースを完全に削除します" },
  { pattern: /TRUNCATE\s+TABLE/i, reason: "TRUNCATE TABLE は全行を削除します" },
  { pattern: /git\s+clean\s+-fd/, reason: "git clean -fd は追跡されていないファイルを削除します" },

  // 並行エージェント / branch-workflow (コマンド先頭のみ照合し、commit メッセージ中の言及では止めない)
  { pattern: /(?:^|[;&|(\n]\s*)git\s+add\s+(?:[^\s;&|()]+\s+)*(?:-A|--all|\.)(?=\s|$|[;&|)])/, reason: "git add -A / --all / . は禁止です (並行エージェントの WIP 混入防止)。対象ファイルを明示して add してください" },
  { pattern: /(?:^|[;&|(\n]\s*)git\s+push\b[^;&|\n]*\s\+?(?:\S*:)?(?:refs\/heads\/)?main(?=\s|$|[;&|)])/, reason: "main への直接 push は禁止です。develop→main は PR 経由のみ (.claude/rules/branch-workflow.md)" },
  // git commit / push の出力をパイプに流すと、成否が最終段 (tail 等) の exit に化ける。pre-commit が止めたコミットを
  // 成功と取り違えた事故がある (memory feedback-exit-code-not-via-pipe。記録だけでは守られなかったので 2026-11-16 に機械で止める)
  { pattern: /(?:^|[;&|(\n]\s*)git\s+(?:-[Cc]\s+\S+\s+)*(?:commit|push)\b(?:[^;&|\n]|>&)*\|(?!\|)/, reason: "git commit / git push の出力をパイプ (| tail 等) に流さないでください。成否が最終段の exit に化けて隠れます。`git push ... > /tmp/x.log 2>&1; echo \"EXIT=$?\"` の形でファイルに書き、後から読んでください (コミットメッセージの中の | で止まった場合は -F でファイルから渡す)" },

  // シークレット漏洩
  { pattern: /cat\s+\.env/, reason: ".env ファイルの内容がコンソールに出力されます" },
  { pattern: /echo\s+.*\$(ESTAT_API_KEY|SECRET|PASSWORD|TOKEN)/i, reason: "シークレットがコンソールに出力される可能性があります" },
  { pattern: /curl.*(-d|--data).*\b(key|token|secret|password)\b/i, reason: "シークレットが HTTP リクエストに含まれる可能性があります" },
];

/**
 * 注意喚起 (deny しない)。
 *
 * 2026-09-08 に `.claude/rules/` を paths: 条件付き読み込みへ切り替えた。paths 付き rule は
 * Claude が一致ファイルを Read したときだけ context に載るため、チャットから git push / deploy /
 * R2 push / SNS 投稿を Bash で直打ちした経路では branch-workflow 等の規律が読まれていない。
 * その経路だけ、正典の要約と参照先を additionalContext で返して補償する。
 * permission 判定は変えない (deny も allow もしない)。
 */
const ADVISORY_PATTERNS = [
  {
    id: "branch-workflow",
    pattern: /\bgit\s+push\b|\bgh\s+pr\s+(create|merge)\b|\bgh\s+workflow\s+run\b.*deploy/,
    context: [
      "[branch-workflow] develop→main は PR 経由のみ。main 直 push 禁止。",
      "commit 件名に skip-ci 系トークンを引用しない (run が 0 件になる)。merge 後に rebase しない。",
      "本番反映はオーナー本人が「本番反映OK」と書いたときだけ (フックが会話の記録で確かめる)。自分から勧めない。変更は develop に溜めて最後に 1 回。PR が開いている間は develop へ push しない。状況は npm run release:status。",
      "正典: .claude/rules/branch-workflow.md (Read すると全文が載る)",
    ].join("\n"),
  },
  {
    id: "r2-storage-design",
    // スクリプト経由に加えて、区分表の止めを通らない直接コマンド (wrangler / aws s3) と、削除を伴う workflow の起動も拾う
    pattern:
      /\b(diff-push-r2|push-r2-wrangler|push-generated-image-set|push-exact-r2-assets|delete-r2-prefix|r2-retention|r2-cleanup-orphans|purge-cache-r2)\b|\bwrangler\s+r2\s+object\s+(put|delete)\b|\baws\s+s3\s+(cp|mv|rm|sync)\b|\bgh\s+workflow\s+run\b.*\b(r2-maintenance|cleanup-r2-sns-videos|r2-isr-gc)\b/,
    context: [
      "[r2-storage-design] R2 は remote が唯一の真実源。app/ 配下は URL 対応 snapshot 専用、手編集 JSON を SSOT にしない。",
      "承認なしでよい: 作り直せる生成物 (区分表で regenerable) の再生成と push、新しいキーの追加、dry-run、検査・再生成の workflow の起動。",
      "オーナーの承認が要る: 正本 (authoritative・未登録の prefix を含む) の上書きと削除、削除を伴う workflow、公開状態の変更。",
      "wrangler r2 object / aws s3 の直打ちは区分表の止めを通らないので使わず、diff-push-r2 などのスクリプトか workflow を使う。削除は r2-maintenance.yml の allowlist 経由のみ (dry-run 既定)。",
      "正典: .claude/rules/r2-storage-design.md「書き込みの承認」",
    ].join("\n"),
  },
  {
    id: "sns-content-standards",
    pattern: /\b(publish-x|post-instagram|post-from-schedule|publish-note)\b/,
    context: [
      "[sns-content-standards] 頻度上限 (X 1日3本・IG 25/24h)、TikTok・YouTube 投稿禁止、posts.json は store 経由のみ。",
      "投稿は outward-facing。ユーザーの明示指示が無ければ draft / 予約止まりにする。",
      "正典: .claude/rules/sns-content-standards.md",
    ].join("\n"),
  },
];

/**
 * advisory は「実行するコマンドの先頭」に当たったときだけ出す (HOOK-BASH-ADVISORY-NOISE-01)。
 * DANGEROUS_PATTERNS が git add / push をコマンド先頭に限るのと同じ考え方で、パスや文字列にだけ語を含む
 * コマンド (grep・git add <path>・commit メッセージ・heredoc の本文) では出さない。
 *   - 引用符の中と heredoc の本文は捨てる
 *   - ; && || | 改行で区切った各段の先頭語 (env 代入・time/nohup 等を除く) で判定する
 *   - git push / gh pr / gh workflow は先頭がそのコマンドのときだけ。R2・SNS のスクリプトは先頭が実行系
 *     (node / npx / tsx / npm / bash / ./ など) か wrangler / aws / gh のときだけ。*.test.* は実行でないので除く
 */
const EXEC_LAUNCHER = /^(?:node|nodejs|npx|tsx|ts-node|bun|deno|npm|pnpm|yarn|bash|sh|zsh|python3?|wrangler|aws|gh|\.{0,2}\/\S+|[\w.-]+\/\S+)(?=\s|$)/;
const COMMAND_PREFIX = /^(?:\(\s*|(?:[A-Za-z_][A-Za-z0-9_]*=\S*\s+)|(?:time|nohup|env|sudo|command|exec)\s+)+/;

function stripQuotedAndHeredoc(command) {
  const withoutHeredoc = command.replace(/<<-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1[^\n]*\n[\s\S]*?(?:\n\s*\2\s*(?=\n|$)|$)/g, "\n");
  return withoutHeredoc
    .replace(/"(?:[^"\\]|\\.)*"/g, '""')
    .replace(/'[^']*'/g, "''");
}

function commandSegments(command) {
  return stripQuotedAndHeredoc(command)
    .split(/&&|\|\||[;|\n]/)
    .map((segment) => segment.trim().replace(COMMAND_PREFIX, ""))
    .filter(Boolean);
}

function advisoryMatches(advisory, segment) {
  if (advisory.id === "branch-workflow") {
    return /^(?:git\s+(?:-[Cc]\s+\S+\s+)*push\b|gh\s+pr\s+(?:create|merge)\b|gh\s+workflow\s+run\b.*deploy)/.test(segment);
  }
  if (!advisory.pattern.test(segment)) return false;
  return EXEC_LAUNCHER.test(segment) && !/\.test\.[cm]?[jt]sx?\b/.test(segment);
}

function matchedAdvisories(command) {
  const segments = commandSegments(command);
  return ADVISORY_PATTERNS.filter((advisory) => segments.some((segment) => advisoryMatches(advisory, segment)));
}

/** 同じ advisory は 1 会話 1 回。session_id が無ければ重複を抑えない (毎回出す側に倒す)。 */
function newAdvisoriesForSession(advisories, sessionId) {
  if (!sessionId || advisories.length === 0) return advisories;
  const fs = require("node:fs");
  const path = require("node:path");
  const dir = require("node:os").tmpdir();
  const file = path.join(dir, `stats47-bash-advisory-${String(sessionId).replace(/[^\w-]/g, "_")}.json`);
  let shown = [];
  try {
    shown = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    shown = [];
  }
  const fresh = advisories.filter((a) => !shown.includes(a.id));
  if (fresh.length > 0) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(file, JSON.stringify([...shown, ...fresh.map((a) => a.id)]));
    } catch {
      // 記録できなければ毎回出す側に倒す
    }
  }
  return fresh;
}

/**
 * 索引 (index) に、このコマンドが名指ししていないファイルが既に載っているときのコミットを止める。
 *
 * 1 つの作業ツリーを Claude と Codex が共有すると索引も 1 つになる。パスを書かない `git commit` は、別の作業者が
 * `git add` したファイルまで自分のコミットに入れる (2026-12-16 の 6711746ab。別の作業者の 9 ファイルが混ざり、16 秒後に作り直した)。
 * 作業中かどうかの記録 (session-guard) では防げない。載せた側の最後の活動が 45 分より前だと「稼働中」に出ないため。
 * 止めるのは Claude のコマンドだけで、フックを持たない Codex の端末や人の操作には効かない。
 *
 * マージの途中はパスを指定したコミットができないので対象外。判定できないときは通す。
 */
const GIT_AT_HEAD = /^git\s+((?:-[Cc]\s+\S+\s+)*)/;
function foreignStagedFiles(command, cwd) {
  const path = require("node:path");
  const { execFileSync } = require("node:child_process");
  let dir = cwd || process.cwd();
  const named = [];
  for (const segment of commandSegments(command)) {
    const cd = /^cd\s+(\S+)$/.exec(segment);
    if (cd) dir = path.resolve(dir, cd[1]);
    const prefix = GIT_AT_HEAD.exec(segment);
    if (!prefix) continue;
    const words = segment.slice(prefix[0].length).split(/\s+/).filter(Boolean);
    const chdir = /-C\s+(\S+)/.exec(prefix[1]);
    const at = chdir ? path.resolve(dir, chdir[1]) : dir;
    if (["add", "rm", "mv"].includes(words[0])) named.push(...words.slice(1).filter((w) => !w.startsWith("-")).map((w) => path.resolve(at, w)));
    if (words[0] !== "commit" || words.includes("--") || words.includes("--dry-run")) continue;
    const git = (...args) => execFileSync("git", args, { cwd: at, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    const gitDir = git("rev-parse", "--path-format=absolute", "--git-dir");
    if (["MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD"].some((name) => require("node:fs").existsSync(path.join(gitDir, name)))) continue;
    const root = git("rev-parse", "--show-toplevel");
    const staged = git("diff", "--cached", "--name-only", "-z").split("\0").filter(Boolean);
    const foreign = staged.filter((file) => {
      const full = path.join(root, file);
      return !named.some((n) => full === n || full.startsWith(`${n}${path.sep}`));
    });
    if (foreign.length) return foreign;
  }
  return [];
}

async function main() {
  let input = "";
  for await (const chunk of process.stdin) {
    input += chunk;
  }

  try {
    const { tool_input, session_id, cwd, transcript_path } = JSON.parse(input);
    const command = tool_input?.command || "";

    for (const { pattern, allow, reason } of DANGEROUS_PATTERNS) {
      if (pattern.test(command) && !allow?.(command)) {
        console.log(
          JSON.stringify({
            hookSpecificOutput: {
              hookEventName: "PreToolUse",
              permissionDecision: "deny",
              permissionDecisionReason: reason,
            },
          }),
        );
        return;
      }
    }

    // 本番反映 (main へのマージ・手動デプロイ) は、オーナー本人の発言があるときだけ通す。判定に失敗したら止める
    let release;
    try {
      const { pathToFileURL } = require("node:url");
      const approval = await import(pathToFileURL(require("node:path").join(__dirname, "../../packages/ops/src/ci/release-approval.mjs")).href);
      release = approval.checkRelease(approval.releaseActions(command), transcript_path);
    } catch (error) {
      if (/\bgh\b/.test(command)) release = `本番反映の承認を判定できないので止めました: ${error.message}`;
    }
    if (release) {
      console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: release } }));
      return;
    }

    let foreign = [];
    try {
      foreign = foreignStagedFiles(command, cwd);
    } catch {
      // Git の外・存在しない場所など。判定できないときは通す
    }
    if (foreign.length > 0) {
      const list = `${foreign.slice(0, 10).join(", ")}${foreign.length > 10 ? ` ほか ${foreign.length - 10} 件` : ""}`;
      console.log(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "deny",
            permissionDecisionReason: `このコマンドが名指ししていないファイルが索引に載っています: ${list}。別の作業者の変更かもしれません。自分の分だけを \`git commit -m \"…\" -- <パス>\` で指定してください (.claude/rules/branch-workflow.md「共有の作業ツリーでのコミット」)`,
          },
        }),
      );
      return;
    }

    // ログインの要る管理画面を読むスクリプト・browser-use を止め、代わりに読む記録を返す (2026-10-20)。
    // 判定と例外 (オーナーの依頼) は admin-read-guard.mjs。正典: .claude/rules/recorded-measurement-first.md
    const { pathToFileURL } = require("node:url");
    const guard = await import(pathToFileURL(require("node:path").join(__dirname, "../scripts/measurement/admin-read-guard.mjs")).href);
    const adminRead = guard.checkBashCommand(command);
    if (adminRead) {
      console.log(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "deny",
            permissionDecisionReason: adminRead,
          },
        }),
      );
      return;
    }

    const advisories = newAdvisoriesForSession(matchedAdvisories(command), session_id);
    if (advisories.length > 0) {
      console.log(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            additionalContext: advisories.map((a) => a.context).join("\n\n"),
          },
        }),
      );
      return;
    }
    // pass: 何も出力しない (通常の permission フローに委ねる。auto-approve しない)
  } catch {
    // パースエラー時は素通し（フックがブロッカーにならないように）
  }
}

main();
