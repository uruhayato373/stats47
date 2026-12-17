/**
 * auth-notify.mjs — 認証の通知の組み立てと重複の抑止 (純粋関数)。
 *
 * 送り先は既存の 2 つ: Mac の通知 (refresh-session.mjs の notify。日次タスクの中では 1 通にまとまる) と、
 * Slack (.claude/scripts/backlog-loop/notify-slack.mjs の kind=auth。送信は --send を付けたときだけ)。
 * 同じ内容は NOTIFY_FILE に控え、重さごとの日数がたつまで出し直さない。直ったら 1 回だけ知らせる。
 */
import { PREFLIGHT_DIR } from './session-states.mjs';

export const NOTIFY_FILE = `${PREFLIGHT_DIR}/notified.json`;
const DAY_MS = 86400000;
/** 出し直すまでの日数。土曜の取得に要るものは短く、それ以外は長く */
const REPEAT_DAYS = { high: 3, low: 7 };
/** 金曜は、土曜の取得の前の最後の機会なので、取得に要るものを必ず出す */
const FRIDAY = 5;
export const ADMIN_URL = 'http://localhost:4747/ops/auth';

const keyOf = (r) => [r.id, r.state, r.cause ?? '', r.markedAt ?? ''].join('|');

/**
 * @param {{ services: any[] }} status buildAuthStatus の戻り値
 * @param {Record<string, { key: string, at: string, since: string }>} previous 前回までの控え
 * @returns {{ items: any[], recovered: any[], next: Record<string, { key: string, at: string, since: string }> }}
 */
export function planAuthNotices(status, previous = /** @type {Record<string, { key: string, at: string, since: string }>} */ ({}), now = Date.now()) {
  const at = new Date(now).toISOString();
  /** @type {Record<string, { key: string, at: string, since: string }>} */
  const next = {};
  const items = [];
  const friday = new Date(now + 9 * 3600000).getUTCDay() === FRIDAY;
  for (const r of status.services.filter((s) => s.who === 'owner')) {
    const before = previous[r.id];
    const severity = r.weekly ? 'high' : 'low';
    const changed = !before || before.key !== keyOf(r);
    const waited = before ? now - Date.parse(before.at) : Infinity;
    const due = changed || waited >= REPEAT_DAYS[severity] * DAY_MS || (friday && r.weekly && waited >= DAY_MS / 2);
    const since = before?.since ?? at;
    if (due) items.push({ ...r, severity, unresolvedDays: Math.floor((now - Date.parse(since)) / DAY_MS) });
    next[r.id] = { key: keyOf(r), at: due ? at : before.at, since };
  }
  // 本人待ちから外れても、直ったと確かめられるまで (有効になるまで) は控えを残す
  const recovered = [];
  for (const [id, before] of Object.entries(previous)) {
    if (next[id]) continue;
    const row = status.services.find((s) => s.id === id);
    if (row?.state === 'valid' || row?.state === 'expiring') recovered.push(row);
    else if (row) next[id] = before;
  }
  return { items: items.sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'high' ? -1 : 1)), recovered, next };
}

/** Mac の通知 (200 字で切られる) の 1 文 */
export function macNotice({ items, recovered }) {
  const parts = [];
  if (items.length) {
    const [first, ...rest] = items;
    parts.push(`${first.label}: ${first.causeLabel ?? first.stateLabel}。復旧 (約 5 分): ${first.recovery ?? '管理画面 /ops/auth'}${rest.length ? ` ほか ${rest.length} 件 (${rest.map((r) => r.label).join('・')})` : ''}`);
  }
  if (recovered.length) parts.push(`直った: ${recovered.map((r) => r.label).join('・')}`);
  return parts.join(' / ') || null;
}

/** Slack の文。サービス名・状態・止まる業務・操作・目安・管理画面だけで、ID や鍵は入らない */
export function slackNotice({ items, recovered }) {
  const lines = [];
  if (items.length) {
    lines.push(`*ログインの対応が要るサービス ${items.length} 件*`);
    for (const r of items) {
      lines.push(`• *${r.label}* — ${r.causeLabel ?? r.stateLabel}${r.unresolvedDays > 0 ? ` (${r.unresolvedDays} 日前から)` : ''}`,
        `   止まる業務: ${r.stoppedJobs.join('、') || 'なし (次の取得までに対応)'}`, `   操作 (約 5 分): \`${r.recovery ?? r.human}\``);
    }
  }
  if (recovered.length) lines.push(`*直ったサービス*: ${recovered.map((r) => r.label).join('、')}`);
  if (lines.length) lines.push(`状態 (Mac で開く): ${ADMIN_URL}`);
  return lines.join('\n') || null;
}

/** notify-slack.mjs に渡す通知。送れたキーは sent.json に残り、同じ内容を 2 回送らない */
export function slackNotifications(status, sentKeys = [], now = Date.now()) {
  const sent = new Set(sentKeys);
  const week = Math.floor(now / (7 * DAY_MS));
  const key = (r) => `auth:${keyOf(r)}:${week}`;
  const fixedKey = (id) => `auth-ok:${id}:`;
  const items = status.services.filter((r) => r.who === 'owner' && !sent.has(key(r)))
    .map((r) => ({ ...r, unresolvedDays: r.markedAt ? Math.floor((now - Date.parse(r.markedAt)) / DAY_MS) : 0 }));
  const lastIndex = (prefix) => sentKeys.findLastIndex((k) => k.startsWith(prefix));
  const recovered = status.services.filter((r) => r.state === 'valid' && lastIndex(`auth:${r.id}|`) > lastIndex(fixedKey(r.id)));
  const text = slackNotice({ items, recovered });
  return text ? [{ kind: 'auth', keys: [...items.map(key), ...recovered.map((r) => `${fixedKey(r.id)}${new Date(now).toISOString()}`)], text }] : [];
}
