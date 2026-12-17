#!/usr/bin/env node
/**
 * 作業の流れの Slack 通知 (判断の依頼・週次の報告・障害・ログインの対応)。
 *
 *   node .claude/scripts/backlog-loop/notify-slack.mjs                          案を表示するだけ (既定)
 *   node .claude/scripts/backlog-loop/notify-slack.mjs --send [--kind decisions|weekly|incidents|auth]
 *
 * webhook は種類ごとの環境変数 (CHANNELS) か、Mac のキーチェーン (stats47-measurement-slack-<種類>) から読む。値は表示しない。
 * 未設定の種類は飛ばして exit 0。--send を呼ぶ定期処理はまだ無い (毎朝の定例は外へ書かない約束なので、足すのはオーナーの判断)。
 * 送れたものだけを `.local/slack-notify/sent.json` に記録する。送れなかったものは次の回にもう一度送る。
 * 設定の手順: .claude/rules/backlog-loop.md「Slack 通知」
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { buildNotifications, CHANNELS } from '../../../packages/ops/src/management/backlog-notify.mjs';
import { recordAuthEvent } from '../../../packages/ops/src/measurement/auth-events.mjs';
import { slackNotifications } from '../../../packages/ops/src/measurement/auth-notify.mjs';
import { readCredential } from '../../../packages/ops/src/measurement/credential-store.mjs';
import { PREFLIGHT_FILE } from '../../../packages/ops/src/measurement/session-states.mjs';
import { todayJst } from './backlog-store.mjs';

const require = createRequire(import.meta.url);
const { formatKpiValue, readStatus } = require('../../../packages/ops/src/management/backlog-kpi.cjs');
const { withFileLock, writeFileAtomic } = require('../../../packages/ops/src/management/file-lock.cjs');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const SENT_FILE = path.join(ROOT, '.local/slack-notify/sent.json');
const SENT_KEEP = 500;
const ATTEMPTS = 3;
const TIMEOUT_MS = 10_000;
const RETRY_WAIT_MS = 2_000;
const WEBHOOK_HOST = 'hooks.slack.com';

/** 429 と 5xx と通信の失敗だけをやり直す。それ以外の 4xx は設定の誤りなので、やり直さない */
async function post(url, text, { fetchImpl, wait }) {
  for (let attempt = 1; ; attempt += 1) {
    let problem;
    try {
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.ok) return;
      problem = `HTTP ${res.status}`;
      if (res.status !== 429 && res.status < 500) throw Object.assign(new Error(problem), { final: true });
    } catch (error) {
      if (error.final) throw error;
      // fetch の例外は URL を含むことがあるので、名前だけを残す
      problem ??= error.name;
    }
    if (attempt >= ATTEMPTS) throw new Error(problem);
    await wait(RETRY_WAIT_MS * attempt);
  }
}

/**
 * @param {any[]} notifications buildNotifications の戻り値
 * @returns {Promise<{sent:string[], skipped:string[], failed:string[], keys:string[]}>}
 */
export async function deliver(notifications, { env = process.env, fetchImpl = fetch, onSent = (keys) => {}, wait = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const result = { sent: [], skipped: [], failed: [], keys: [] };
  for (const n of notifications) {
    const url = env[CHANNELS[n.kind].env];
    if (!url) {
      result.skipped.push(`${n.kind}: ${CHANNELS[n.kind].env} が未設定`);
      continue;
    }
    if (!URL.canParse(url) || new URL(url).protocol !== 'https:' || new URL(url).host !== WEBHOOK_HOST) {
      result.failed.push(`${n.kind}: ${CHANNELS[n.kind].env} が Slack の webhook の形ではない`);
      continue;
    }
    try {
      await post(url, n.text, { fetchImpl, wait });
      await onSent(n.keys);
      result.sent.push(n.kind);
      result.keys.push(...n.keys);
    } catch (error) {
      result.failed.push(`${n.kind}: ${error.message}`);
    }
  }
  return result;
}

/** 環境変数に無い webhook をキーチェーンから補う。SLACK_WEBHOOK_INCIDENTS なら stats47-measurement-slack-incidents */
export function withStoredWebhooks(env = process.env, read = readCredential) {
  const names = [...new Set(Object.values(CHANNELS).map((c) => c.env))];
  return { ...env, ...Object.fromEntries(names.filter((n) => !env[n]).flatMap((n) => {
    const stored = read(n.replace('SLACK_WEBHOOK_', 'slack-').toLowerCase());
    return stored ? [[n, stored.password]] : [];
  })) };
}

/** 壊れた記録は空とみなす (最悪でも同じ通知が 1 回重なるだけ) */
export function readSent(file = SENT_FILE) {
  try {
    const { keys } = JSON.parse(fs.readFileSync(file, 'utf8'));
    return Array.isArray(keys) ? keys : [];
  } catch {
    return [];
  }
}

/** 直前に終わった ISO 週 */
async function finishedWeek(today) {
  const { addDays, isoWeekOf } = await import('../../../packages/ops/src/metrics/periods.mjs');
  return isoWeekOf(addDays(today, -7));
}

/** 認証の状態。毎朝の確認 (session-preflight.mjs --write) が書いた結果を読むだけで、無ければ通知しない */
export function readAuthState(root = ROOT) {
  try { return JSON.parse(fs.readFileSync(path.join(root, PREFLIGHT_FILE), 'utf8')).auth ?? null; } catch { return null; }
}

async function main() {
  const { values } = parseArgs({ options: { send: { type: 'boolean', default: false }, kind: { type: 'string' } } });
  if (values.kind && !CHANNELS[values.kind]) throw new Error(`--kind は ${Object.keys(CHANNELS).join(' / ')}`);
  const today = todayJst();
  const status = readStatus(ROOT, today);
  const options = { formatKpiValue, week: await finishedWeek(today) };
  const auth = readAuthState();
  const plan = (sent) => [...buildNotifications(status, options, sent), ...(auth ? slackNotifications(auth, sent) : [])].filter((n) => !values.kind || n.kind === values.kind);

  if (!values.send) {
    const notifications = plan(readSent());
    for (const n of notifications) console.log(`--- ${CHANNELS[n.kind].channel}\n${n.text}\n`);
    console.log(`[slack] 送っていない (案 ${notifications.length} 通)。送るのは --send を付けたときだけ`);
    return 0;
  }
  // 同時に 2 つ動いても二重に送らないよう、読む・送る・記録するを 1 つのロックで囲む
  fs.mkdirSync(path.dirname(SENT_FILE), { recursive: true });
  const lockDir = `${SENT_FILE}.sending`;
  try {
    fs.mkdirSync(lockDir);
  } catch {
    if (Date.now() - fs.statSync(lockDir).mtimeMs < ATTEMPTS * Object.keys(CHANNELS).length * (TIMEOUT_MS + RETRY_WAIT_MS * ATTEMPTS)) {
      console.log('[slack] 別の送信が動いているので何もしない');
      return 0;
    }
    fs.utimesSync(lockDir, new Date(), new Date()); // 落ちた送信が残した印を引き継ぐ
  }
  try {
    const sent = readSent();
    const result = await deliver(plan(sent), {
      env: withStoredWebhooks(),
      onSent(keys) {
        const now = new Date();
        fs.utimesSync(lockDir, now, now);
        sent.push(...keys);
        withFileLock(SENT_FILE, () => writeFileAtomic(SENT_FILE, `${JSON.stringify({ lastSentAt: now.toISOString(), keys: sent.slice(-SENT_KEEP) }, null, 2)}\n`));
      },
    });
    for (const outcome of [...result.sent.map(() => 'ok'), ...result.failed.map(() => 'failed')]) recordAuthEvent(ROOT, { source: 'slack', kind: 'notify', outcome });
    for (const line of result.skipped) console.log(`[slack] 飛ばした: ${line}`);
    for (const line of result.failed) console.error(`[slack] 送れなかった: ${line}`);
    console.log(`[slack] 送った ${result.sent.length} 通`);
    return result.failed.length ? 1 : 0;
  } finally {
    fs.rmSync(lockDir, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then((code) => { process.exitCode = code; }, (error) => {
    console.error(`[slack] ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 2;
  });
}
