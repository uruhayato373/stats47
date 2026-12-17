import { readdirSync } from 'node:fs';
import { REFRESH_COMMAND as noteRefreshCommand } from '../../../../packages/ops/src/note/lib/note-session.mjs';
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const NOTE_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "note");
const PUBLISHER = readFileSync(join(NOTE_DIR, "publish-new-note.sh"), "utf8");
const HELPERS = readFileSync(join(NOTE_DIR, "editor-helpers.sh"), "utf8");
const MAGAZINES = readFileSync(join(NOTE_DIR, "note-magazine.mjs"), "utf8");
const KAKEI = readFileSync(join(NOTE_DIR, "publish-kakei-one.sh"), "utf8");
const PUBLISH_LIB = readFileSync(join(NOTE_DIR, "note-publish-lib.sh"), "utf8");
const HASHTAG_UPDATER = readFileSync(join(NOTE_DIR, "update-published-hashtags.mjs"), "utf8");
const CATALOG_ENTRIES_BUILDER = readFileSync(join(NOTE_DIR, "build-kakei-catalog-entries.mjs"), "utf8");
const BROWSER = readFileSync(join(NOTE_DIR, "note-browser.sh"), "utf8");

test("new note publication serializes access to the one note browser through the shared entry", () => {
  assert.match(PUBLISHER, /source "\$ROOT\/\.claude\/scripts\/note\/note-browser\.sh"\nnote_session_begin\n/);
  assert.match(BROWSER, /stats47-note-browser\.lock/);
  assert.match(BROWSER, /kill -0 "\$holder"/);
  // 公開設定を目視した後の確定は、準備の段が残した画面を動かさない (照合でページを開き直さない)
  assert.match(PUBLISHER, /if \[ "\$PUBLISH" != "--commit-publish" \] && \[ "\$\{NOTE_PROFILE_LOCK_HELD:-0\}" != "1" \]; then\n  note_assert_account \|\| exit 1\nfi/);
});

test("publisher fails closed on image, magazine, settings, and submit failures", () => {
  assert.match(PUBLISHER, /FAIL image insert/);
  assert.match(PUBLISHER, /FAIL magazine assignment/);
  assert.match(PUBLISHER, /FAIL 公開に進む 未検出/);
  assert.match(PUBLISHER, /FAIL 投稿する 未検出/);
  assert.match(HELPERS, /\[FAIL\] image upload failed/);
  assert.match(HELPERS, /\[ -d "\$ARTICLE_DIR" \] \|\| ARTICLE_DIR=/);
});

test("publisher verifies ownership, state, title, price, hashtags, and embeds through the live API", () => {
  assert.match(PUBLISHER, /api\/v3\/notes\/\$\{process\.env\.NOTE_KEY\}/);
  for (const key of ["account", "status", "title", "price", "hashtags", "embedded"]) {
    assert.match(PUBLISHER, new RegExp(`\\b${key}:`));
  }
  assert.match(PUBLISHER, /hashtag_notes\?\.length \|\| 0\) >= 95/);
});

test("magazine assignment falls back to an owned published note lookup", () => {
  assert.match(MAGAZINES, /fetchOwnedPublishedNoteId/);
  assert.match(MAGAZINES, /note\?\.status !== "published"/);
  assert.match(MAGAZINES, /note\?\.user\?\.urlname !== "stats47"/);
});

test("nested kakei publication owns the full-session lock, cleanup, and payload guard", () => {
  assert.match(PUBLISHER, /NOTE_PROFILE_LOCK_HELD/);
  assert.match(KAKEI, /^note_session_begin$/m);
  assert.match(KAKEI, /^note_assert_account \|\| exit 1$/m);
  assert.match(KAKEI, /NOTE_PROFILE_LOCK_HELD=1 bash/);
  assert.match(KAKEI, /np_install_publish_guard/);
  assert.match(KAKEI, /np_verify_publish_guard/);
  assert.match(KAKEI, /np_update_published_hashtags/);
  assert.match(KAKEI, /head -5 "\$ADIR\/hashtags\.txt"/);
  assert.match(PUBLISH_LIB, /free body too short/);
  assert.match(PUBLISH_LIB, /body\.hashtags=tags/);
  assert.match(PUBLISH_LIB, /hashtag_notes\?\.length \|\| 0\) >= 95/);
});

test("published hashtag updates share the note browser lock and stop before locking when the launcher is absent", () => {
  assert.match(HASHTAG_UPDATER, /stats47-note-browser\.lock/);
  assert.match(HASHTAG_UPDATER, /if \(options\.auditOnly\) return;\s+cdpUrl\(\);\n\s*acquireProfileLock\(\)/);
  assert.match(HASHTAG_UPDATER, /const target = \['--cdp-url', cdpUrl\(\)\];/);
  assert.match(HASHTAG_UPDATER, /node \.claude\/scripts\/note\/launch-note-cdp\.mjs/);
  assert.match(HASHTAG_UPDATER, /node packages\/ops\/src\/measurement\/refresh-session\.mjs note/);
  // 後始末はこの口につないだ daemon だけ。ほかの Chrome・一時プロファイル・タブには触れない
  assert.match(HASHTAG_UPDATER, /browser_use\.skill_cli\.daemon \.\*--cdp-url \$\{process\.env\.NOTE_BU_CDP\}/);
  assert.doesNotMatch(HASHTAG_UPDATER, /osascript|browser-use-user-data-dir|rmSync/);
});

test("kakei catalog entry builder defaults a-/d-kakei magazine to s47-kakei-reading (not s47-economy)", () => {
  assert.match(CATALOG_ENTRIES_BUILDER, /const magazine = "s47-kakei-reading";/);
  assert.doesNotMatch(CATALOG_ENTRIES_BUILDER, /const magazine = "s47-economy"/);
});

test("new publication and paid-landing patches stop on unverified disclaimers in the body", () => {
  assert.match(PUBLISHER, /audit-note-unverified\.mjs" --file "\$ADIR\/draft\.md"/);
  assert.match(PUBLISHER, /FAIL: 未検証の断り書きが本文に残っている/);
  const patcher = readFileSync(join(NOTE_DIR, "../../../packages/ops/src/note/patch-note-paid-landing.mjs"), "utf8");
  assert.match(patcher, /findUnverifiedDisclosures\(`\$\{composed\.html\}\\n\$\{pay\}`\)/);
  const weekly = readFileSync(join(NOTE_DIR, "../management/weekly-audits/note-circulation.sh"), "utf8");
  assert.match(weekly, /note:unverified:audit/);
});

test("weekly note audit verifies the article ledger against R2 including private objects", () => {
  const weekly = readFileSync(join(NOTE_DIR, "../management/weekly-audits/note-circulation.sh"), "utf8");
  assert.match(weekly, /^run ledger-r2-verify npm run --silent note:article -- verify$/m);
});

// --- NOTE-PLAYWRIGHT-DIALOG-CRASH-01 ---
// Playwright が開いたブラウザを browser-use が CDP で同時に操作すると、ダイアログを browser-use が先に閉じたとき
// Playwright 側の Page.handleJavaScriptDialog が失敗し、未処理の rejection で起動スクリプトごとブラウザが落ちる。

const GUARD_URL = pathToFileURL(join(NOTE_DIR, "lib/dialog-race-guard.mjs")).href;
const DIALOG_RACE_MESSAGE = "Protocol error (Page.handleJavaScriptDialog): No dialog is showing";

/** 子プロセスで guard を入れてから rejection を 1 つ起こし、300ms 後も生きていれば ALIVE を出す。 */
function rejectUnderGuard(message) {
  const code = `
    const { installDialogRaceGuard } = await import(${JSON.stringify(GUARD_URL)});
    installDialogRaceGuard();
    Promise.reject(new Error(${JSON.stringify(message)}));
    setTimeout(() => console.log("ALIVE"), 300);
  `;
  return spawnSync(process.execPath, ["--input-type=module", "-e", code], { encoding: "utf8" });
}

test("dialog race guard recognizes only the lost-dialog protocol error", async () => {
  const { isDialogRaceError } = await import(GUARD_URL);
  assert.equal(isDialogRaceError(new Error(DIALOG_RACE_MESSAGE)), true);
  assert.equal(isDialogRaceError(new Error("Page.handleJavaScriptDialog: No dialog is showing")), true);
  assert.equal(isDialogRaceError(new Error("Protocol error (Page.handleJavaScriptDialog): Target closed")), false);
  assert.equal(isDialogRaceError(new Error("Protocol error (Page.navigate): No dialog is showing")), false);
  assert.equal(isDialogRaceError(new Error("browserContext.close: Target page, context or browser has been closed")), false);
  assert.equal(isDialogRaceError(undefined), false);
});

test("the launcher process survives the dialog race and still dies on any other unhandled rejection", () => {
  const race = rejectUnderGuard(DIALOG_RACE_MESSAGE);
  assert.equal(race.status, 0, race.stderr);
  assert.match(race.stdout, /ALIVE/);
  assert.match(race.stderr, /ダイアログ/);

  const other = rejectUnderGuard("net::ERR_CONNECTION_REFUSED at https://note.com");
  assert.notEqual(other.status, 0);
  assert.doesNotMatch(other.stdout, /ALIVE/);
  assert.match(other.stderr, /ERR_CONNECTION_REFUSED/);
});

test("the CDP launcher installs the guard before opening the note profile and gates on the account", () => {
  const launcher = readFileSync(join(NOTE_DIR, "launch-note-cdp.mjs"), "utf8");
  const guardAt = launcher.indexOf("installDialogRaceGuard()");
  const launchAt = launcher.indexOf("launchContext(");
  assert.ok(guardAt > 0 && launchAt > guardAt, "guard must be installed before the browser is launched");
  assert.match(launcher, /--remote-debugging-port=\$\{port\}/);
  assert.match(launcher, /assertAccount\(/);
  assert.match(launcher, /NOTE_BU_CDP=http:\/\/127\.0\.0\.1:\$\{port\}/);
  const session = readFileSync(join(NOTE_DIR, "../../../packages/ops/src/note/lib/note-session.mjs"), "utf8");
  assert.match(session, /"--disable-blink-features=AutomationControlled", \.\.\.extraArgs/);
});

/** 一時リポジトリ (bare の remote + clone) を作る。親の git の環境変数 (hook の中で動くときの GIT_DIR など) は渡さない。 */
function makeRecordRepo(t) {
  const root = mkdtempSync(join(tmpdir(), "note-publish-record-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));
  Object.assign(env, { GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_TERMINAL_PROMPT: "0" });
  const remote = join(root, "remote.git");
  const work = join(root, "work");
  const git = (cwd, ...args) => {
    const result = spawnSync("git", args, { cwd, env, encoding: "utf8" });
    assert.equal(result.status, 0, `git ${args.join(" ")}: ${result.stderr}`);
    return result.stdout.trim();
  };
  git(root, "init", "--bare", "--initial-branch=main", remote);
  git(root, "clone", remote, work);
  git(work, "config", "user.name", "test");
  git(work, "config", "user.email", "test@example.invalid");
  git(work, "config", "core.hooksPath", ".git/hooks");
  git(work, "checkout", "-B", "main");
  writeFileSync(join(work, "articles.json"), '{"status":"draft"}\n');
  git(work, "add", "articles.json");
  git(work, "commit", "-m", "init");
  git(work, "push", "-u", "origin", "main");
  const setHook = (exitCode) => {
    const hook = join(work, ".git/hooks/pre-commit");
    mkdirSync(join(work, ".git/hooks"), { recursive: true });
    writeFileSync(hook, `#!/bin/sh\nexit ${exitCode}\n`);
    chmodSync(hook, 0o755);
  };
  const record = (content = '{"status":"published"}\n') => {
    writeFileSync(join(work, "articles.json"), content);
    return spawnSync("bash", [join(NOTE_DIR, "commit-publish-record.sh"), "chore(note): record", "articles.json"], { cwd: work, env, encoding: "utf8" });
  };
  return { git, remote, work, setHook, record };
}

test("publish record: a pre-commit failure stops before push and shows up in the report line", (t) => {
  const repo = makeRecordRepo(t);
  const before = repo.git(repo.remote, "rev-parse", "main");
  repo.setHook(1);
  const result = repo.record();
  assert.notEqual(result.status, 0);
  assert.match(result.stdout.trim().split("\n").at(-1), /^PUBLISH_RECORD: FAILED commit/);
  assert.equal(repo.git(repo.remote, "rev-parse", "main"), before, "nothing may reach the remote");
  assert.equal(repo.git(repo.work, "rev-parse", "HEAD"), before, "no commit may be created");
});

test("publish record: commit and push succeed together, and a push failure is reported separately", (t) => {
  const repo = makeRecordRepo(t);
  repo.setHook(0);
  const pushed = repo.record();
  assert.equal(pushed.status, 0, pushed.stdout + pushed.stderr);
  const head = repo.git(repo.work, "rev-parse", "HEAD");
  assert.equal(repo.git(repo.remote, "rev-parse", "main"), head);
  assert.match(pushed.stdout.trim().split("\n").at(-1), new RegExp(`^PUBLISH_RECORD: pushed ${head.slice(0, 9)}`));

  rmSync(repo.remote, { recursive: true, force: true });
  const unpushed = repo.record('{"status":"published","noteUrl":"x"}\n');
  assert.notEqual(unpushed.status, 0);
  assert.match(unpushed.stdout.trim().split("\n").at(-1), /^PUBLISH_RECORD: FAILED push/);
});

test("the publish skill records the ledger through the fail-closed commit script and reports its last line", () => {
  const skill = readFileSync(join(NOTE_DIR, "../../skills/note/publish-note/SKILL.md"), "utf8");
  assert.match(skill, /commit-publish-record\.sh/);
  assert.match(skill, /PUBLISH_RECORD:/);
  assert.match(skill, /launch-note-cdp\.mjs/);
});

// --- note のログインは 1 つ (専用プロファイル + refresh-session.mjs の保存済みセッション) ---
// browser-use で操作するスクリプトは launch-note-cdp.mjs の口 (NOTE_BU_CDP) にだけつなぎ、無ければ止まる。
// 実物の browser-use・ブラウザ・note.com は使わない (PATH の先頭に置いた偽物と、この PC の中の偽の口だけ)。

const BROWSER_USE_SHELLS = [
  "publish-new-note.sh", "publish-kakei-one.sh", "publish-kakei-update.sh", "publish-kakei-update-batch.sh",
  "publish-kakei-paid.sh", "publish-kakei-paid-update.sh", "publish-product-paid-update.sh", "fix-note-figure-split.sh",
];
const NOTE_BROWSER_FILES = [
  ...BROWSER_USE_SHELLS, "note-browser.sh", "editor-helpers.sh", "note-publish-lib.sh", "launch-note-cdp.mjs", "check-note-session.mjs",
  "update-published-hashtags.mjs", "update-note-covers.mjs", "fetch-note-metrics.mjs",
];
const REFRESH_COMMAND = "node packages/ops/src/measurement/refresh-session.mjs note";
const LAUNCH_COMMAND = "node .claude/scripts/note/launch-note-cdp.mjs";

/** 偽の browser-use・pkill・osascript・sleep を PATH の先頭に置き、呼ばれた引数を 1 行ずつ記録する。 */
function makeFakeTools(t) {
  const root = mkdtempSync(join(tmpdir(), "note-browser-entry-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const bin = join(root, "bin");
  const log = join(root, "calls.log");
  mkdirSync(bin);
  mkdirSync(join(root, "home"));
  mkdirSync(join(root, "tmp"));
  const tool = (name, body) => {
    writeFileSync(join(bin, name), `#!/bin/bash\nprintf '%s\\n' "${name} $*" >> "${log}"\n${body}\n`);
    chmodSync(join(bin, name), 0o755);
  };
  // eval は current_user の urlname を返す形 (browser-use の出力は "result: <値>")
  tool("browser-use", 'for arg in "$@"; do if [ "$arg" = "eval" ]; then echo "result: ${FAKE_NOTE_ACCOUNT:-stats47}"; fi; done');
  tool("pkill", "exit 0");
  tool("osascript", "exit 0");
  tool("sleep", "exit 0");
  const calls = () => (existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").filter(Boolean) : []);
  const run = (script, extraEnv = {}) => new Promise((resolve) => {
    const file = join(root, "run.sh");
    writeFileSync(file, `set -uo pipefail\nsource "${join(NOTE_DIR, "note-browser.sh")}"\n${script}\n`);
    const env = { PATH: `${bin}:/usr/bin:/bin`, HOME: join(root, "home"), TMPDIR: join(root, "tmp"), ...extraEnv };
    const child = spawn("bash", [file], { env });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => { stdout += chunk; });
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.on("close", (status) => resolve({ status, stdout, stderr }));
  });
  return { root, calls, run, lock: join(root, "tmp", "stats47-note-browser.lock") };
}

/** launch-note-cdp.mjs の口の代わり。/json/version にだけ答える。 */
async function fakeCdpEndpoint(t) {
  const server = createServer((request, response) => {
    response.writeHead(request.url === "/json/version" ? 200 : 404, { "content-type": "application/json" });
    response.end("{}");
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return `http://127.0.0.1:${server.address().port}`;
}

test("no note script keeps a fallback to the owner's Chrome profile or a temporary browser-use profile", () => {
  for (const name of NOTE_BROWSER_FILES) {
    const source = readFileSync(join(NOTE_DIR, name), "utf8");
    assert.doesNotMatch(source, /Profile 5|profile5|--profile\b|--headed\b/, `${name}: 専用プロファイル以外のブラウザへ落とさない`);
    assert.doesNotMatch(source, /osascript|browser-use-user-data-dir|ms-playwright\/mcp-chrome|kill -9/, `${name}: ほかの Chrome・タブ・プロセスに触れない`);
  }
  for (const name of ["editor-helpers.sh", "note-publish-lib.sh"]) {
    assert.match(readFileSync(join(NOTE_DIR, name), "utf8"), /^source .*note-browser\.sh"$/m, `${name}: BU の定義は note-browser.sh の 1 つだけ`);
  }
  for (const name of NOTE_BROWSER_FILES.filter((file) => file.endsWith(".sh") && file !== "note-browser.sh")) {
    assert.doesNotMatch(readFileSync(join(NOTE_DIR, name), "utf8"), /browser-use --cdp-url|pkill/, `${name}: browser-use の起動と停止は入口に任せる`);
  }
});

test("every browser-use shell opens its session through the shared entry before the first browser command", () => {
  for (const name of BROWSER_USE_SHELLS) {
    const lines = readFileSync(join(NOTE_DIR, name), "utf8").split("\n");
    const begin = lines.findIndex((line) => line === "note_session_begin");
    assert.ok(begin >= 0, `${name}: note_session_begin が無い`);
    const early = lines.slice(0, begin).filter((line) => /\b(N?BU|browser-use) /.test(line) && !/^BU\(\)\{ NBU "\$@"; \}$/.test(line) && !/^\s*#/.test(line));
    assert.deepEqual(early, [], `${name}: 口の確認より前にブラウザを操作している`);
  }
});

test("every note browser script parses", () => {
  for (const name of NOTE_BROWSER_FILES) {
    const result = name.endsWith(".sh")
      ? spawnSync("bash", ["-n", join(NOTE_DIR, name)], { encoding: "utf8" })
      : spawnSync(process.execPath, ["--check", join(NOTE_DIR, name)], { encoding: "utf8" });
    assert.equal(result.status, 0, `${name}: ${result.stderr}`);
  }
});

test("without the launcher endpoint a script stops before any browser command and prints how to start and re-login", async (t) => {
  const tools = makeFakeTools(t);
  const missing = await tools.run('note_session_begin\nBU open "https://editor.note.com/new"\necho REACHED');
  assert.equal(missing.status, 78, missing.stderr);
  assert.doesNotMatch(missing.stdout, /REACHED/);
  assert.ok(missing.stderr.includes(LAUNCH_COMMAND));
  assert.ok(missing.stderr.includes(REFRESH_COMMAND));
  assert.deepEqual(tools.calls(), [], "no browser-use, pkill or osascript call");
  assert.equal(existsSync(tools.lock), false, "no lock is taken");

  // 口の値はあるが、起動側が終了している
  const dead = await tools.run("note_session_begin\necho REACHED", { NOTE_BU_CDP: "http://127.0.0.1:9" });
  assert.equal(dead.status, 78, dead.stderr);
  assert.match(dead.stderr, /つながらない/);
  assert.ok(dead.stderr.includes(LAUNCH_COMMAND));
  assert.deepEqual(tools.calls(), []);

  // source しただけの対話的な使い方でも、BU はほかのブラウザへ落とさない
  const direct = await tools.run('BU open "https://editor.note.com/new"; echo "status=$?"');
  assert.match(direct.stdout, /status=78/);
  assert.deepEqual(tools.calls(), []);
});

test("an attached session drives only the launcher endpoint and its cleanup leaves the launcher browser running", async (t) => {
  const tools = makeFakeTools(t);
  const endpoint = await fakeCdpEndpoint(t);
  const result = await tools.run(
    'note_session_begin\nnote_assert_account || exit 1\n[ -f "$NOTE_LOCK_DIR/pid" ] && echo LOCKED\nNBU open "https://editor.note.com/new"\necho WORK_DONE',
    { NOTE_BU_CDP: endpoint },
  );
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /LOCKED\nWORK_DONE/);
  const calls = tools.calls();
  const driving = calls.filter((line) => line.startsWith("browser-use ") && line !== "browser-use close");
  assert.equal(driving.length, 3);
  assert.ok(driving.every((line) => line.startsWith(`browser-use --cdp-url ${endpoint} `)), calls.join("\n"));
  // 後始末: 接続を切る → この口につないだ daemon だけを止める。ブラウザ本体を終了させる呼び出しは無い
  assert.deepEqual(calls.slice(-4), [
    "browser-use close",
    `pkill -TERM -f browser_use.skill_cli.daemon .*--cdp-url ${endpoint}`,
    "sleep 1",
    `pkill -KILL -f browser_use.skill_cli.daemon .*--cdp-url ${endpoint}`,
  ]);
  assert.equal(calls.some((line) => line.startsWith("osascript")), false);
  assert.equal(existsSync(tools.lock), false, "the lock is released");
});

test("a batch item under the parent's lock neither disconnects nor releases the shared launcher session", async (t) => {
  const tools = makeFakeTools(t);
  const endpoint = await fakeCdpEndpoint(t);
  mkdirSync(tools.lock);
  writeFileSync(join(tools.lock, "pid"), `${process.pid}\n`);
  const item = await tools.run('note_session_begin\nNBU open "https://editor.note.com/notes/n0/edit"\necho ITEM_DONE',
    { NOTE_BU_CDP: endpoint, NOTE_PROFILE_LOCK_HELD: "1" });
  assert.equal(item.status, 0, item.stderr);
  assert.match(item.stdout, /ITEM_DONE/);
  assert.deepEqual(tools.calls(), [`browser-use --cdp-url ${endpoint} open https://editor.note.com/notes/n0/edit`]);
  assert.equal(readFileSync(join(tools.lock, "pid"), "utf8"), `${process.pid}\n`, "the parent's lock is untouched");

  // 親のロックが生きている間、別の操作は割り込めない
  const rival = await tools.run("note_session_begin\necho REACHED", { NOTE_BU_CDP: endpoint });
  assert.equal(rival.status, 75, rival.stderr);
  assert.doesNotMatch(rival.stdout, /REACHED/);
  assert.equal(existsSync(join(tools.lock, "pid")), true);
});

test("an expired or foreign note session stops with the refresh command and no automatic login", async (t) => {
  const tools = makeFakeTools(t);
  const endpoint = await fakeCdpEndpoint(t);
  for (const account of ["unknown", "dobokunote"]) {
    const result = await tools.run('note_session_begin\nnote_assert_account || exit 1\nBU open "https://editor.note.com/new"\necho REACHED',
      { NOTE_BU_CDP: endpoint, FAKE_NOTE_ACCOUNT: account });
    assert.equal(result.status, 1, result.stderr);
    assert.doesNotMatch(result.stdout, /REACHED/);
    assert.match(result.stderr, new RegExp(`account gate: got '${account}' \\(expected stats47\\)`));
    assert.ok(result.stderr.includes(REFRESH_COMMAND));
    assert.match(result.stderr, /npm run auth:recover -- note/);
    assert.equal(tools.calls().some((line) => line.includes("editor.note.com")), false, "nothing is opened after a failed gate");
  }
  // 公開のスクリプトとその入口に、パスワードを入れる経路は無い
  for (const name of NOTE_BROWSER_FILES) {
    assert.doesNotMatch(readFileSync(join(NOTE_DIR, name), "utf8"), /credential-store|readCredential|refresh\(|type=password/, name);
  }
});

test("the publish skill and the auth profile doc describe the one note login and its refresh command", () => {
  const skillDir = join(NOTE_DIR, "../../skills/note/publish-note");
  const pages = ["SKILL.md", "references/editor-operations.md", "references/scheduling.md", "references/troubleshooting.md", "references/update-mode.md"];
  for (const page of pages) {
    const text = readFileSync(join(skillDir, page), "utf8");
    assert.doesNotMatch(text, /--profile "Profile 5"|--headed --profile|osascript/, `${page}: 専用プロファイル以外の手順が残っている`);
  }
  const skill = readFileSync(join(skillDir, "SKILL.md"), "utf8");
  assert.ok(skill.includes(REFRESH_COMMAND));
  assert.match(skill, /browser-use --cdp-url "\$NOTE_BU_CDP" <command>/);
  assert.match(skill, /note-browser\.sh/);
  const authDoc = readFileSync(join(NOTE_DIR, "../../../docs/01_技術設計/07_Playwright認証プロファイル.md"), "utf8");
  const noteSection = authDoc.slice(authDoc.indexOf("\n### note\n"), authDoc.indexOf("\n### Google Admin\n"));
  assert.ok(noteSection.includes(REFRESH_COMMAND), "the doc names the refresh command");
  for (const name of ["playwright-note-profile", "playwright-note-state.json", "launchContext", "launch-note-cdp.mjs", "note-browser.sh", "npm run auth:recover -- note"]) {
    assert.ok(noteSection.includes(name), `07_Playwright認証プロファイル.md「note」に ${name} が無い`);
  }
});

test("the cover updater and the dashboard collector open only the dedicated profile and gate on the account", () => {
  for (const name of ["update-note-covers.mjs", "fetch-note-metrics.mjs"]) {
    const source = readFileSync(join(NOTE_DIR, name), "utf8");
    assert.match(source, /unattended\(\) \? await measurementContext\('note'\) : await launchContext\(\)/, name);
    assert.match(source, /await assertAccount\(playwrightContext\)/, name);
    assert.doesNotMatch(source, /skill_cli|execFile\(|promisify|NOTE_COVER_BROWSER|BROWSER_USE_BIN|--session/, name);
    const cleanup = source.slice(source.indexOf("async function cleanup()"));
    assert.match(cleanup, /await playwrightContext\?\.close\(\);\s*if \(playwrightContext && !unattended\(\)\) pruneProfileCaches\(\);/, name);
  }
});

test('the dedicated profile is opened in exactly one place', () => {
  const noteScripts = fileURLToPath(new URL('../../note/', import.meta.url));
  const offenders = readdirSync(noteScripts, { recursive: true })
    .filter((name) => /\.(mjs|cjs|ts|py|sh)$/.test(name))
    .filter((name) => /launchPersistentContext|storageState|browser_cookie3|Google\/Chrome\/|user-data-dir/.test(readFileSync(join(noteScripts, name), 'utf8')));
  // ログインなしの公開ページの監査 (プロファイルを持たない chromium.launch) は対象外
  assert.deepEqual(offenders, [], 'ログインを持つブラウザは note-session.mjs の launchContext だけ');
  assert.equal(existsSync(join(noteScripts, 'catalog/login-note-playwright.py')), false, '別経路のログインは置かない');
  const restore = readFileSync(join(noteScripts, 'catalog/restore-from-notecom.py'), 'utf8');
  assert.match(restore, /STATE = ROOT \/ "\.local\/playwright-note-state\.json"/);
  assert.ok(restore.includes(`REFRESH_COMMAND = "${noteRefreshCommand}"`));
});

test('hashtag update keeps the published body for free articles without a members-only line', () => {
  const source = readFileSync(fileURLToPath(new URL('../../note/update-published-hashtags.mjs', import.meta.url)), 'utf8');
  assert.match(source, /publishedBody: before\.price === 0 && !before\.separator && before\.body \? before\.body : null/);
  assert.match(source, /if\(expected\.publishedBody!==null\)\{body\.free_body=expected\.publishedBody;/);
  assert.match(source, /published free body changed before update/, '有料・区切りのある記事は照合して止める');
});
