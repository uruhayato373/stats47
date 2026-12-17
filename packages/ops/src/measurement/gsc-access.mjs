/**
 * gsc-access.mjs — Search Console に「入れて、対象のプロパティを見られる」かの判定。確認と取得が共有する。
 *
 * 認証 cookie があること・URL が search.google.com であることだけでは ok にしない。到達した URL、対象プロパティの指定、
 * 画面に出ているもの (ログイン済みの印・プロパティ名・権限がない旨) を合わせて分ける。画面の数字は読まない。
 */

/**
 * 到達した URL だけで分ける。未ログインで開くと紹介ページ `/search-console/about` に着く (2026-12-06 に一時コピーで確認)。
 */
export function classifyLanding(url) {
  const text = String(url ?? '');
  if (/accounts\.google\.com|ServiceLogin|signin\/v2|challenge\//.test(text)) return 'auth_required';
  if (/^https:\/\/search\.google\.com\/search-console\/about/.test(text)) return 'auth_required';
  if (/^https:\/\/search\.google\.com\/search-console/.test(text)) return 'ok';
  return 'undetermined';
}

/**
 * @param {{ url: string, property: string, signals: { signedIn: boolean, propertyVisible: boolean, denied: boolean } | null }} page
 * @returns {'ok' | 'auth_required' | 'human_2fa' | 'permission_denied' | 'account_mismatch' | 'undetermined'}
 */
export function classifyGscPage({ url, property, signals }) {
  const landing = classifyLanding(url);
  // パスワードの再入力 (challenge/pwd) は入り直し、それ以外の challenge は 2 段階認証などの本人確認
  if (landing === 'auth_required' && /\/challenge\/(?!pwd)/.test(url)) return 'human_2fa';
  if (landing !== 'ok') return landing;
  if (!signals) return 'undetermined';
  const target = new URL(url);
  if (signals.denied || /\/not-verified/.test(target.pathname)) return 'permission_denied';
  if (target.searchParams.get('resource_id') !== property) return 'account_mismatch';
  return signals.signedIn || signals.propertyVisible ? 'ok' : 'undetermined';
}

/** 画面の印を真偽だけで読む (文字や数字は持ち出さない)。読めなければ null */
export function readGscSignals(page, property) {
  return page.evaluate((host) => {
    const text = document.body?.innerText ?? '';
    return {
      signedIn: Boolean(document.querySelector('a[href*="accounts.google.com/SignOutOptions"]')),
      propertyVisible: text.includes(host),
      denied: /アクセス権がありません|プロパティへのアクセス権|don.t have access to this property/i.test(text),
    };
  }, String(property).replace(/^sc-domain:/, '')).catch(() => null);
}
