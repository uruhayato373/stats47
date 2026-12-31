#!/usr/bin/env node
/** Mac の登録と状態確認。パスワード入力は security 自身に任せる。--rows は土木ノートとの共通表示用。 */
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { credentialServices, storedAccounts, registerItem, API_KEYS, envItem } from './credential-store.mjs';
import { runPreflight } from './session-preflight.mjs';
import { STATE_LABELS } from './session-states.mjs';

const root = process.env.STATS47_PROJECT_ROOT || fileURLToPath(new URL('../../../../', import.meta.url));

export function overviewRows({ services = credentialServices(), sources = runPreflight({ root }).sources, lookup = storedAccounts } = {}) {
  const items = Object.values(services).map(v => v.storeItem);
  const inventory = lookup(items);
  return Object.entries(services).map(([service, item]) => {
    const states = sources.filter(s => s.source === service || (service === 'kdp' && s.source === 'kdp-reports'));
    const state = ['autologin_failed', 'expired', 'expiring', 'unknown', 'valid'].find(key => states.some(s => s.state === key)) ?? 'unknown';
    const registered = inventory?.[item.storeItem]?.stored ?? null;
    const automatic = item.autoLogin;
    const next = state === 'valid' ? '不要' : state === 'autologin_failed' || !automatic
      ? (service === 'moshimo' ? 'node packages/ops/src/measurement/refresh-session.mjs moshimo --wait-human' : service === 'afb' ? '手動確認' : 'npm run auth:recover -- ' + service)
      : !registered ? 'npm run auth:setup -- --register-login ' + service
      : 'node packages/ops/src/measurement/refresh-session.mjs ' + service;
    return { service, registered, automatic, state: STATE_LABELS[state], next };
  });
}

async function main(args) {
  const [flag, name] = args;
  if (flag === '--rows' || flag === '--overview') {
    const rows = overviewRows();
    if (flag === '--rows') { console.log(JSON.stringify(rows)); return rows.length ? 0 : 2; }
    const other = join(homedir(), 'doboku-note', 'scripts/ops/auth-overview.mjs');
    const child = spawnSync(process.execPath, [other, '--stats-stdin'], {
      input: JSON.stringify(rows), stdio: ['pipe', 'inherit', 'ignore'], timeout: 30000,
    });
    if (child.status === 0 || child.status === 2) return child.status;
    console.table(rows);
    console.error('土木ノートの一覧を取得できません');
    return 2;
  }
  if (process.platform !== 'darwin' || process.env.CI || process.env.GITHUB_ACTIONS) return 2;
  const services = credentialServices();
  if (!args.length) {
    const tokens = storedAccounts(API_KEYS.map(envItem));
    console.table(overviewRows());
    console.table(API_KEYS.map(key => ({ key, keychain: tokens?.[envItem(key)]?.stored ?? null })));
    return 0;
  }
  const login = flag === '--register-login' && Object.hasOwn(services, name);
  if (args.length !== 2 || (!login && !(flag === '--register' && API_KEYS.includes(name))) || !process.stdin.isTTY) {
    console.error('端末で npm run auth:setup -- --register-login <サービス> または --register <変数名> を実行してください');
    return 2;
  }
  let account = name;
  if (login) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    try { account = (await rl.question('ログイン ID を入力してください ')).trim(); } finally { rl.close(); }
    if (!account || (name === 'a8' && !account.includes('@'))) return 2;
  }
  registerItem(login ? services[name].storeItem : envItem(name), account);
  console.log('キーチェーンに登録しました');
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2)).catch(() => { console.error('登録または確認に失敗しました'); return 1; });
}
