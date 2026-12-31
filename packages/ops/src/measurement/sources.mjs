/** Authenticated, read-only collectors. Commands are fixed here, never supplied by workflow input. */
export const SOURCES = {
  // もしも・afb は 2026-10-19 に A8・楽天へ集約して取得元から外した (ASP-CONSOLIDATE-A8-RAKUTEN-01)
  a8: { domains: ['a8.net'], profile: 'playwright-a8-profile', state: 'playwright-a8-state.json', capability: 'site-outcomes' },
  note: { domains: ['note.com'], profile: 'playwright-note-profile', capability: 'dashboard-metrics' },
  gsc: { domains: ['google.com'], profile: 'playwright-google-admin-profile', capability: 'verified-coverage-export',
    // cookie を書き出さず、専用プロファイルの一時コピーを同じ Chrome で開く (native-copy.mjs)
    transport: 'native-copy' },
  kdp: { domains: ['amazon.co.jp', 'amazon.com'], profile: 'playwright-kdp-profile', capability: 'publication-daily-and-monthly-royalties' },
  // 楽天アフィリエイト (2026-10-01): 管理画面の JSON API を読む。SSO は login.account.rakuten.com のため rakuten.com も含める
  rakuten: { domains: ['rakuten.co.jp', 'rakuten.com'], profile: 'playwright-rakuten-profile', state: 'playwright-rakuten-state.json', capability: 'monthly-outcomes' },
};

/**
 * 記録を「今の値」として使ってよい期間。取得は週 1 回 (土曜の朝。2026-10-20 に週次化、2026-10-26 に木曜から移動) なので、次の取得までの 7 日に
 * 1 日の猶予を足す。鮮度の判定 (health.mjs) と保管庫からの復元 (consumer-paths.mjs) が共有する。
 * 2 日のままだと、数日後に動くアフィリエイト週次が週次の記録を毎週 measurement_stale で拒んでいた。
 */
export const MEASUREMENT_MAX_AGE_MS = 8 * 86400000;

export function sourceFor(name) {
  const source = Object.hasOwn(SOURCES, name) ? SOURCES[name] : null;
  if (!source) throw new Error('unknown_source');
  return source;
}

export function scopedState(name, state) {
  // 提携だけを行うもしもは計測元には加えず、保存するドメインだけを制限する。
  const { domains } = name === 'moshimo' ? { domains: ['moshimo.com'] } : sourceFor(name);
  const allowed = domain => domains.some(root => domain === root || domain.endsWith(`.${root}`));
  if (!Array.isArray(state?.cookies) || !Array.isArray(state?.origins)) throw new Error('invalid_session');
  const cookies = state.cookies.filter(c => allowed(String(c.domain).replace(/^\./, '')));
  const origins = state.origins.filter(o => {
    try { const u = new URL(o.origin); return u.protocol === 'https:' && allowed(u.hostname); } catch { return false; }
  });
  if (cookies.length === 0) throw new Error('session_missing');
  return { cookies, origins };
}

export function failureCode(message = '') {
  if (/session_missing|secret_missing/.test(message)) return 'session_missing';
  if (/auth_required|login_required|未ログイン|ログイン待|not-signed-in|session_expired/.test(message)) return 'auth_required';
  if (/account_mismatch|別アカウント|口座不一致|サイト帰属|不一致.*site|site ID不一致/.test(message)) return 'account_mismatch';
  if (/permission_denied/.test(message)) return 'permission_denied';
  if (/native_profile_open/.test(message)) return 'profile_in_use';
  if (/net::ERR_|ENOTFOUND|ECONNRESET|ECONNREFUSED/.test(message)) return 'network_error';
  if (/Timeout|timeout|ETIMEDOUT/.test(message)) return 'timeout';
  if (/AccessDenied|vault_|SignatureDoesNotMatch|InvalidAccessKey/.test(message)) return 'storage_error';
  if (/catalog_missing|collection_incomplete|report_incomplete|report_schema_changed|publication_status_incomplete|reject_rows/.test(message)) return 'report_incomplete';
  return 'collection_failed';
}
