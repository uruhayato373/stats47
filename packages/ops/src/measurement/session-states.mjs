/**
 * 認証の状態の語彙と結果の置き場。事前確認 (session-preflight.mjs)・自動ログイン (refresh-session.mjs)・
 * 状態のまとめ (auth-status.mjs)・管理画面 /ops/auth が同じ語を使う。
 * 管理画面 apps/admin もこれを import するので、node の API (fs・child_process) と相対 URL の解決を持たない。
 */
export const PREFLIGHT_DIR = '.local/session-preflight';
export const PREFLIGHT_FILE = `${PREFLIGHT_DIR}/latest.json`;

/**
 * 状態。who は次に動く人: none = 何もしない / auto = 次の自動処理が直す / wait = 時間を置く / owner = 本人の対応が要る。
 * 先頭の 5 つは cookie と失敗印だけで決まる状態、残りは実際に開いた・取得した結果で決まる状態。
 */
export const AUTH_STATES = {
  valid: { label: '有効', who: 'none' },
  expiring: { label: '期限が近い', who: 'owner' },
  expired: { label: '切れている', who: 'owner' },
  autologin_failed: { label: '自動ログイン失敗の印あり', who: 'owner' },
  unknown: { label: '確認できない', who: 'none' },
  rejected: { label: '切れている (期限内だが拒否された)', who: 'owner' },
  no_credential: { label: '資格情報が未登録', who: 'owner' },
  auth_failed: { label: '認証に失敗', who: 'owner' },
  human_2fa: { label: '2 段階認証・本人確認待ち', who: 'owner' },
  captcha: { label: 'CAPTCHA 待ち', who: 'owner' },
  account_mismatch: { label: 'アカウントが違う', who: 'owner' },
  permission_denied: { label: 'アクセス権が足りない', who: 'owner' },
  profile_in_use: { label: 'プロファイルが使用中', who: 'owner' },
  ui_changed: { label: '画面の仕様が変わった', who: 'owner' },
  network_error: { label: '一時的な通信障害', who: 'wait' },
  service_outage: { label: '外部サービスの障害', who: 'wait' },
};
export const STATE_LABELS = Object.fromEntries(Object.entries(AUTH_STATES).map(([id, s]) => [id, s.label]));
/** 通知・要対応に数える状態 */
export const ALERT_STATES = new Set(Object.entries(AUTH_STATES).filter(([, s]) => s.who === 'owner').map(([id]) => id));

/** ISO 時刻を日本時間の YYYY-MM-DD HH:mm にする */
export function formatJst(iso) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '—';
  return new Date(t + 9 * 3600000).toISOString().slice(0, 16).replace('T', ' ');
}
