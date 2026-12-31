/**
 * 認証の状態の語彙と結果の置き場。事前確認 (session-preflight.mjs)・自動ログイン (refresh-session.mjs)・
 * 状態のまとめ (auth-status.mjs)・管理画面 /ops/auth が同じ語を使う。
 * 管理画面 apps/admin もこれを import するので、node の API (fs・child_process) と相対 URL の解決を持たない。
 */
/** 毎朝の復旧対象と管理画面・通知で共通。売上の再確認が短時間で切れる note は最後。 */
export const DAILY_RELOGIN = ['a8', 'kdp', 'rakuten', 'x', 'moshimo', 'note'];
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
  scope_blocked: { label: '一部だけ有効', who: 'owner' },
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
/**
 * 1 つの取得元の中で、成否を別に持つ範囲。note は閲覧数の取得と売上の取得が独立していて、売上だけがパスワードの再確認を要る。
 * field は台帳 revenue.authenticated の quality の項目、jobs は止まる業務を見分ける語。main は取得元そのものの成否 (status) の呼び名。
 */
export const MEASUREMENT_SCOPES = { note: { main: '閲覧数', revenue: { label: '売上', field: 'revenueStatus', jobs: '売上' } } };

/** いまのログイン画面が受け付ける ID の形。A8 は 2026-12-08 からメールアドレスだけ。古い ID を登録・送信させない */
export const ACCEPTED_LOGIN_ID = { a8: (id) => id.includes('@') };

/** 通知・要対応に数える状態 */
export const ALERT_STATES = new Set(Object.entries(AUTH_STATES).filter(([, s]) => s.who === 'owner').map(([id]) => id));

/** ISO 時刻を日本時間の YYYY-MM-DD HH:mm にする */
export function formatJst(iso) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '—';
  return new Date(t + 9 * 3600000).toISOString().slice(0, 16).replace('T', ' ');
}
