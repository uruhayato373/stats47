// 週次監査 (npm run weekly:audits) の契約。2026-10-26 に CI の週次監査 11 本を週次レビューへ移したとき、
// 旧 workflow のテストが見ていた「検査の失敗を握りつぶさずに伝える」を、台本 (weekly-audits/<id>.sh) の側で固定する。
// 台本は偽の npm / npx / node / gh を PATH に置いて実際に走らせ、どれか 1 つが落ちたら exit 1 になることを確かめる。
import assert from "node:assert/strict";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const DIR = ".claude/scripts/management/weekly-audits";
const runner = readFileSync(join(ROOT, ".claude/scripts/management/run-weekly-audits.mjs"), "utf8");
const script = (id) => readFileSync(join(ROOT, DIR, `${id}.sh`), "utf8");

// 偽のコマンド: 呼ばれた引数を calls.log に残し、引数に FAIL_ON を含むときだけ失敗する
const FAKE = `#!/usr/bin/env bash
echo "$(basename "$0") $*" >> "$CALLS"
if [ -n "\${FAIL_ON:-}" ] && [[ "$*" == *"$FAIL_ON"* ]]; then exit 1; fi
if [ "$(basename "$0")" = gh ]; then
  case "$1 $2" in
    "run list") [ -n "\${GH_NO_RUN:-}" ] || echo 123 ;;
    "run download") while [ $# -gt 0 ]; do [ "$1" = --dir ] && { mkdir -p "$2"; echo '{}' > "$2/affiliate-portfolio-latest.json"; }; shift; done ;;
  esac
fi
if [ "$(basename "$0")" = node ] && [ "$1" = -e ]; then echo 0; fi
exit 0
`;

function runScript(id, env = {}) {
  const root = mkdtempSync(join(tmpdir(), "weekly-audits-"));
  try {
    mkdirSync(join(root, DIR), { recursive: true });
    copyFileSync(join(ROOT, DIR, `${id}.sh`), join(root, DIR, `${id}.sh`));
    const bin = join(root, "bin");
    mkdirSync(bin);
    for (const name of ["npm", "npx", "node", "gh"]) {
      writeFileSync(join(bin, name), FAKE);
      chmodSync(join(bin, name), 0o755);
    }
    const calls = join(root, "calls.log");
    writeFileSync(calls, "");
    const result = spawnSync("bash", [join(root, DIR, `${id}.sh`)], {
      env: { ...process.env, ...env, PATH: `${bin}:${process.env.PATH}`, CALLS: calls, TMPDIR: root },
      encoding: "utf8",
      timeout: 20_000,
    });
    return { status: result.status, out: `${result.stdout}${result.stderr}`, calls: readFileSync(calls, "utf8") };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("入口の一覧と台本のファイルが 1 対 1 で、台本は失敗を pipefail で拾う", () => {
  const ids = [...runner.matchAll(/\{ id: "([a-z0-9-]+)"/g)].map((m) => m[1]).sort();
  const files = readdirSync(join(ROOT, DIR)).filter((f) => f.endsWith(".sh")).map((f) => f.replace(/\.sh$/, "")).sort();
  assert.deepEqual(ids, files);
  for (const id of ids) {
    assert.match(script(id), /^set -uo pipefail$/m, `${id}: pipefail が無い`);
    assert.match(script(id), /^cd "\$\(dirname "\$0"\)\/\.\.\/\.\.\/\.\.\/\.\."$/m, `${id}: リポジトリの根へ移っていない`);
  }
  // consistency は他の監査が書き終えた文書を検査するので最後に置く
  assert.equal(ids.length, 15);
  assert.match(runner, /\{ id: "consistency"[^\n]*\n\];/);
  // 時間制限では台本の子の node までグループごと止める (bash だけ止めると後続の監査が始まらない)
  assert.match(runner, /detached: true/);
  assert.match(runner, /process\.kill\(-child\.pid, "SIGTERM"\)/);
});

test("出典監査: 全 validator が通れば exit 0、どれか 1 つでも落ちれば exit 1", () => {
  const ok = runScript("provenance");
  assert.equal(ok.status, 0, ok.out);
  for (const check of ["validate:config", "validate:catalog", "validate:area-databook", "validate:prefecture-statistics",
    "validate:open-data-catalog", "check:prefecture-statistics-links", "check:open-data-links", "check-japan-zue-evidence-inventory"]) {
    assert.match(ok.calls, new RegExp(check.replace(/[.:]/g, "\\$&")), `${check} を実行していない`);
    const ng = runScript("provenance", { FAIL_ON: check });
    assert.equal(ng.status, 1, `${check} の失敗が伝わらない`);
  }
});

test("ランキング整合: 公開データ契約・計算型 ranking・再取り込みキューのどれが落ちても exit 1", () => {
  assert.equal(runScript("ranking-integrity").status, 0);
  for (const failOn of ["audit:public-data-contract", "verify-calculated-rankings", "audit-reingest-queue", "audit-ranking-data-integrity"]) {
    assert.equal(runScript("ranking-integrity", { FAIL_ON: failOn }).status, 1, `${failOn} の失敗が伝わらない`);
  }
});

test("CI の健全性: 監査がどれか 1 つでも異常なら exit 1。成果物が無くても認証付き計測の検査は走る", () => {
  assert.equal(runScript("ci-health").status, 0);
  for (const failOn of ["workflow-catalog", "audit-r2-freshness", "check-affiliate-portfolio-freshness", "audit-superseded-dispatches", "measurement/health.mjs"]) {
    assert.equal(runScript("ci-health", { FAIL_ON: failOn }).status, 1, `${failOn} の異常が伝わらない`);
  }
  const noArtifact = runScript("ci-health", { GH_NO_RUN: "1" });
  assert.equal(noArtifact.status, 1, "アフィリエイトの成果物が無いのに通った");
  assert.match(noArtifact.calls, /measurement\/health\.mjs --check/, "成果物が無いと認証付き計測の検査が飛ぶ");
  // cron の健全性は workflow の手元の写し (.local/ci/workflows.json) と同じ実行で判定し、異常があれば exit 1 にする
  assert.match(script("ci-health"), /workflow-catalog\.mjs --strict/);
  // 手動の backfill の成果物で週次の成功を偽装しない
  assert.match(script("ci-health"), /gh run list --workflow affiliate-ga4-weekly\.yml --event schedule --status success/);
});

test("ブログ是正キュー: 縮小専用ラチェット 3 種と散布図の検査を持ち、増えた queue は HEAD に戻す", () => {
  const src = script("blog-remediation");
  for (const name of ["lineage", "value", "provenance"]) assert.match(src, new RegExp(`^ratchet ${name} `, "m"), `${name} ラチェットが無い`);
  assert.match(src, /git checkout -- "\$@"/, "増えた queue を基準に残してしまう");
  assert.match(src, /rerender-scatter-canonical\.mts --probe-only --require-canonical --verify-sources \|\| failed\+=/);
  assert.match(src, /exit 1; fi\s*$/, "ラチェットの失敗が終了コードに伝わらない");
});

test("土曜ランナー: GSC の入り直しと認証付き計測の後に週次監査を回し、各監査が書く記録をすべてコミットの対象にする", () => {
  const runnerSh = readFileSync(join(ROOT, "scripts/scheduled/weekly-saturday.sh"), "utf8");
  const steps = [...runnerSh.matchAll(/^step ([a-z-]+) /gm)].map((m) => m[1]);
  // gsc-login は認証付き計測より前 (GSC のセッションが切れていれば、取得の前に入り直す。2026-11-16)
  // ad-layout は本番の広告の配置の撮影で、作業フォルダ .local/ad-layout だけに書く (git に入れる記録は無い。
  // AD-LAYOUT-WEEKLY-CAPTURE-01・2026-11-24 オーナー決定 (a))
  // notebooklm-seo は SEO の文案を .local/notebooklm-seo に書くだけで、git に入れる記録は無い (2026-11-29)
  assert.deepEqual(steps, ["gsc-login", "measurement", "note-metrics", "scout-asp", "weekly-audits", "ad-layout", "notebooklm-seo"]);
  const records = runnerSh.match(/AUDIT_RECORDS=\(([\s\S]*?)\n\)/)[1].split(/\s+/).filter(Boolean);
  // 各台本の「出力:」に書いたパスが、どれかの記録パスの下にある (無いと監査の結果がコミットされず消える)
  for (const id of readdirSync(join(ROOT, DIR)).filter((f) => f.endsWith(".sh"))) {
    // 「出力:」の後ろの最初の文 (「。」まで) だけを出力とみなす (後ろの文は正典などの案内)
    const out = (script(id.replace(/\.sh$/, "")).match(/^# .*出力: (.*)$/m)?.[1] ?? "").split("。")[0];
    for (const path of out.match(/(?:data|contents|packages|\.claude)\/[^\s・(){},*]+/g) ?? []) {
      assert.ok(records.some((r) => path === r || path.startsWith(r.endsWith("/") ? r : `${r}/`)), `${id}: ${path} がコミットの対象に無い`);
    }
  }
  assert.ok(records.includes(".claude/todo/backlog.md"), "backlog を書く監査 (年カバレッジ・ブログ是正) の起票がコミットされない");
  // どれかの段が落ちたら最後に exit 1 (落ちた段を飛ばして成功に見せない)
  assert.match(runnerSh, /log_run "\$name" "\$@" \|\| failed\+=\("\$name"\)/);
  assert.match(runnerSh, /if \[ "\$\{#failed\[@\]\}" -gt 0 \]; then[\s\S]*?exit 1/);
});
