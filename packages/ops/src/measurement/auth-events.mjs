/**
 * auth-events.mjs — 認証の出来事 (確認・自動ログイン・本人のログイン・失敗印・取得・通知) を 1 行ずつ残す。
 *
 * 置き場は `.local/session-preflight/events.jsonl` (git に入れない)。成功率・復旧までの時間の計算と、cookie の期限だけでは
 * 分からない「実際に開いた結果」の判定に使う。書ける項目は KEYS だけで、cookie・トークン・ID・パスワード・画面の文は入らない。
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { PREFLIGHT_DIR } from './session-states.mjs';

export const EVENTS_FILE = `${PREFLIGHT_DIR}/events.jsonl`;
const KEYS = ['source', 'kind', 'outcome', 'scope', 'by', 'runId'];
const KEEP = 3000;
/** 値は短い識別子だけ。自由文 (エラーの本文など) が紛れ込んだら書かない */
const CODE = /^[A-Za-z0-9_.:-]{1,64}$/;

/** @param {{ source: string, kind: string, outcome: string, scope?: string, by?: string, runId?: string, at?: string }} event */
export function recordAuthEvent(root, event) {
  const row = { at: event.at ?? new Date().toISOString() };
  for (const key of KEYS) if (event[key] != null) row[key] = CODE.test(String(event[key])) ? String(event[key]) : 'redacted';
  const file = join(root, EVENTS_FILE);
  try {
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    appendFileSync(file, `${JSON.stringify(row)}\n`, { mode: 0o600 });
  } catch { /* 記録は補助。ログインや取得を止めない */ }
  return row;
}

export function readAuthEvents(root) {
  const file = join(root, EVENTS_FILE);
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').filter(Boolean).flatMap((line) => { try { return [JSON.parse(line)]; } catch { return []; } });
}

export function trimAuthEvents(root, keep = KEEP) {
  const events = readAuthEvents(root);
  if (events.length > keep) writeFileSync(join(root, EVENTS_FILE), `${events.slice(-keep).map((e) => JSON.stringify(e)).join('\n')}\n`, { mode: 0o600 });
}
