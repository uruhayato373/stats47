#!/usr/bin/env node
/** Export only a named service's dedicated session to a private local file for collect.mjs; never to stdout or off this machine. */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';
import { createInterface } from 'node:readline/promises';
import { sharedAspPlan } from '../../../packages/ops/src/measurement/shared-asp.mjs';
import { sourceFor, scopedState } from '../../../packages/ops/src/measurement/sources.mjs';
import { openKdpReports } from '../../../packages/ops/src/measurement/kdp-reports.mjs';

const [sourceName, ...args] = process.argv.slice(2);
if (!sourceName || args.includes('--help')) {
  console.log('Usage: bootstrap-session.mjs SOURCE [--root PATH] [--from-profile | --login] [--reports]\nExports a dedicated profile/state to .local/authenticated-measurement/SOURCE.bootstrap. --login opens a dedicated browser for HUMAN login. --reports selects the KDP Reports login (KDP only).');
  process.exit(0);
}
const source = sourceFor(sourceName);
if (args.includes('--reports') && (sourceName !== 'kdp' || !args.includes('--login'))) throw new Error('reports_requires_kdp_login');
// gsc は cookie を書き出さない。専用プロファイルの一時コピーを素の Chrome で開く (packages/ops/src/measurement/native-copy.mjs)。
// 書き出した cookie を同梱の Chromium に読ませる経路は、数日で auth_required になった (2026-12-05・12-12)
if (source.transport === 'native-copy') throw new Error(`no_bootstrap_for_${sourceName}: the collector opens a disposable copy of the native profile`);
const rootArg = args.indexOf('--root');
const root = resolve(rootArg < 0 ? process.cwd() : args[rootArg + 1]);
const privateDir = join(root, '.local/authenticated-measurement');
mkdirSync(privateDir, { recursive: true, mode: 0o700 });
const keyFile = join(privateDir, 'vault-key');
const repo = execFileSync('gh', ['repo', 'view', '--json', 'nameWithOwner', '--jq', '.nameWithOwner'], { encoding: 'utf8' }).trim();
if (repo !== 'uruhayato373/stats47') throw new Error('unexpected_repository');
// 保管庫の鍵の正本は最初に作った端末の鍵ファイル。CI が復元 (restore.mjs) に使う Secret が既にあるのに鍵ファイルが無い端末では、
// 別の鍵を作らずに止める。Secrets は名前の一覧を読むだけで、書かない。
const existingSecrets = JSON.parse(execFileSync('gh', ['secret', 'list', '--repo', repo, '--json', 'name'], { encoding: 'utf8' }));
if (!existsSync(keyFile)) {
  if (existingSecrets.some(s => s.name === 'MEASUREMENT_VAULT_KEY')) throw new Error('vault_key_already_exists: use its original bootstrap machine; do not rotate blindly');
  writeFileSync(keyFile, randomBytes(32).toString('hex'), { mode: 0o600 });
}
let state;
const localState = source.state && join(root, '.local', source.state);
const stateFile = localState && (sharedAspPlan(sourceName, root, localState)?.path ?? localState);
if (stateFile && existsSync(stateFile) && !args.includes('--from-profile') && !args.includes('--login')) state = JSON.parse(readFileSync(stateFile, 'utf8'));
else {
  const profile = join(root, '.local', source.profile);
  const login = args.includes('--login');
  if (!existsSync(profile) && !login) throw new Error('session_missing');
  if (login && !process.stdin.isTTY) throw new Error('login_requires_interactive_terminal');
  let context;
  try {
    context = await chromium.launchPersistentContext(profile, { channel: 'chrome', headless: !login });
    if (login) {
      const urls = { a8: 'https://pub.a8.net/',
        note: 'https://note.com/settings/account',
        kdp: 'https://kdp.amazon.co.jp/ja_JP/bookshelf',
        rakuten: 'https://affiliate.rakuten.co.jp/report/summary' };
      const page = context.pages()[0] || await context.newPage();
      await page.goto(args.includes('--reports') ? 'https://kdpreports.amazon.co.jp/' : urls[sourceName], { waitUntil: 'domcontentloaded', timeout: 60000 });
      const prompt = createInterface({ input: process.stdin, output: process.stdout });
      try { await prompt.question('専用ブラウザで対象アカウントへのログイン・2FAを完了後、Enterを押してください（10分以内）。パスワードをここへ入力しないでください。', { signal: AbortSignal.timeout(600000) }); }
      finally { prompt.close(); }
      // Enter acknowledges the human step; it is not evidence of Reports access.
      if (args.includes('--reports')) await openKdpReports(page);
    }
    state = await context.storageState({ indexedDB: true });
    if (login && localState) writeFileSync(localState, JSON.stringify(scopedState(sourceName, state)), { mode: 0o600 });
  }
  finally { await context?.close(); }
}
const bundle = { schemaVersion: 1, source: sourceName, capturedAt: new Date().toISOString(), state: scopedState(sourceName, state) };
if (sourceName === 'kdp') {
  const account = JSON.parse(readFileSync(join(root, '.local/kdp-account.local.json'), 'utf8'));
  if (!/^B0[A-Z0-9]{8}$/.test(account.knownAsin ?? '')) throw new Error('account_mismatch');
  bundle.account = { knownAsin: account.knownAsin };
}
const encoded = gzipSync(Buffer.from(JSON.stringify(bundle))).toString('base64');
writeFileSync(join(privateDir, `${sourceName}.bootstrap`), encoded, { mode: 0o600 });
console.log(JSON.stringify({ source: sourceName, cookies: bundle.state.cookies.length, bytes: Buffer.byteLength(encoded) }));
