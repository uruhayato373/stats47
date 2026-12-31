#!/usr/bin/env node
/**
 * refresh-session.mjs — A8 / もしも / KDP / note / 楽天 / X の専用プロファイルのログインを Mac 上で保つ。
 *
 * 流れ: 専用プロファイルで管理画面を開く → 切れていれば OS の資格情報ストア (Mac = キーチェーン、Windows = 資格情報
 * マネージャー。`credential-store.mjs`) の ID/PW で 1 回だけログインする → state を `.local/` に保存する。
 * ログインと state はこの Mac の中だけで使い、CI へは渡さない (2026-10-20 オーナー判断)。取得は `collect-local.mjs`。
 *
 * state は stats47 と doboku-note で共用する。`.local/playwright-{a8,moshimo}-state.json` は
 * `~/.local/share/asp-sessions/` への symlink (docs/01_技術設計/07_Playwright認証プロファイル.md)。
 *
 * 守ること:
 *   - ID/PW は `credential-store.mjs` からだけ読む。ログ・引数・ファイルへ出さない
 *   - CAPTCHA / 追加確認は突破しない。human_required で止めて通知する。2FA は認証アプリ方式 (TOTP) の秘密鍵が
 *     `stats47-measurement-<source>-totp` に登録されている場合だけ、コードを計算して入力する (本人口座の正規の 2FA)
 *   - ログイン失敗は 1 回で止め、失敗印を残して以後の自動試行をしない (アカウントロック回避)。印の形と解除の条件は fail-mark.mjs
 *   - 通信の失敗と提供元の障害 (HTTP 5xx) は、画面を開く所だけを間を空けて数回やり直す。ID/PW は送り直さず、印も書かない
 *   - 入力欄が見つからず ID/PW を送れなかったときは「ID/PW が違う」と扱わない (ui_changed)
 *
 * 登録 (オーナーが各マシンで 1 回だけ。Windows の cmdkey と TOTP の登録は `credential-store.mjs` の冒頭):
 *   security add-generic-password -s stats47-measurement-a8 -a <ログインID> -w
 *   security add-generic-password -s stats47-measurement-moshimo -a <ログインID> -w
 *   security add-generic-password -s stats47-measurement-kdp -a <Amazon のメールアドレス> -w
 *   security add-generic-password -s stats47-measurement-note -a <note のメールアドレス> -w
 *   security add-generic-password -s stats47-measurement-x -a <X のユーザー名 (stats47jp373)> -w
 *
 * KDP (2026-09-27 オーナー承認で追加): Amazon は「メール → 次へ → パスワード」の 2 段階画面で、本棚と
 * Reports (kdpreports.amazon.co.jp) の認証が別。本棚 → 既知 ASIN で口座照合 → Reports の順に通し、
 * どこかで 2FA (/ap/mfa)・追加確認 (/ap/cvf)・CAPTCHA が出たら human_required で止める。
 * 「ログインしたままにする」を付けて 2FA の再要求を減らす。2FA が毎回出る口座では自動化できない。
 *
 * Usage: refresh-session.mjs SOURCE... [--headed] [--wait-human | --verify-only]
 *   --verify-only: 保存済みのセッションで入れるかを見るだけ。ID/PW を読まず、入り直さない
 *   --wait-human: 資格情報ストアを使わず、開いたブラウザで人がログインするのを最大 10 分待つ
 */
import { realpathSync, appendFileSync, existsSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { LOCK_ENV, waitForAuthLock } from './auth-lock.mjs';
import { parseNoteSales } from './report-parsers.mjs';
import { sharedAspPlan } from './shared-asp.mjs';
import { scopedState } from './sources.mjs';
import { localAuthAllowed, readCredential, totpCode } from './credential-store.mjs';
import { recordAuthEvent } from './auth-events.mjs';
import { ACCEPTED_LOGIN_ID } from './session-states.mjs';
import { failMarkPath, writeFailMark } from './fail-mark.mjs';

export const LOGIN = {
  // A8 は 2026-12-08 にログイン方法を変えた。トップの ID 欄は無くなり、auth.a8.net の画面でメールアドレスとパスワードを入れる
  // (2026-12-17 に公開のログイン画面で確認)。信頼した端末でなければ二段階認証を求められ、そこは本人が通す。
  a8: {
    loginUrl: 'https://media-console.a8.net/login',
    checkUrl: 'https://media-console.a8.net/home',
    user: '#kc-form-login input[name=username]',
    password: '#kc-form-login input[name=password]',
    submit: '#kc-login',
    challengeSelector: 'input[autocomplete="one-time-code"], input[name=otp], #otp',
    // 切り替え前の ID (メディア ID) を新しい画面へ送ると必ず失敗するので、送らずに止める
    acceptsUser: ACCEPTED_LOGIN_ID.a8,
    // /sso-migration (切り替えの案内) と /sso/callback (戻りの途中) は、入れた状態ではない
    loggedIn: (url) => /^https:\/\/media-console\.a8\.net\//.test(url) && !/re-authentication|\/login|\/sso/i.test(url),
  },
  moshimo: {
    loginUrl: 'https://af.moshimo.com/af/shop/login',
    checkUrl: 'https://af.moshimo.com/af/shop/index',
    user: '#login-form input[name=account]',
    password: '#login-form input[name=password]',
    submit: '#login-form input[name=login]',
    loggedIn: (url) => /^https:\/\/af\.moshimo\.com\/af\/shop\//.test(url) && !/\/login|signin/i.test(url),
  },
  // note (2026-09-30): ログイン自体は長期セッションで保たれる。売上 API はパスワードの再確認を通した
  // セッションでだけ答え、再確認は約 30 分で切れるので、取得 (collect-local.mjs) の直前に毎回ここで通す。
  // 再確認画面はパスワード欄だけ (ID 欄が無い) なので user は存在しないセレクタにして入力を飛ばす。
  // ログイン自体が切れたときは専用フォームで1回だけ入り、口座確認後に売上の再確認へ進む。
  note: {
    loginUrl: 'https://note.com/dashboard/salesmanage',
    checkUrl: 'https://note.com/dashboard/salesmanage',
    user: 'input[name=__stats47_no_user_field__]',
    password: 'input[type=password]',
    submit: 'button:has-text("確認して続ける")',
    loggedIn: (url) => /^https:\/\/note\.com\/dashboard\/salesmanage(?:[/?#]|$)/.test(url),
    challengeUrl: /note\.com\/login/,
    // 売上管理は描画が遅い。固定の待ち時間で読むと読み込み中の画面を「失敗」と判定した (2026-10-22。失敗印で 3 週止まった)。
    // パスワード欄か本文 (main) が出るまで待ち、どちらも出なければ undetermined にする
    waitReady: true,
    // 画面が通って見えても、売上 API が再確認を求めるなら通っていない (取得側 note-sales.mjs と同じ API・同じ判定)
    verifySession: (page) => page.evaluate(async () => {
      const res = await fetch('/api/v1/stats/sales', { credentials: 'include' }).catch(() => null);
      return res ? { status: res.status, body: await res.json().catch(() => null) } : { status: 0, body: null };
    }).then(classifyNoteSales, () => 'undetermined'),
  },
  // 楽天アフィリエイト (2026-10-01 追加): 楽天 ID の SSO。ID → 次へ (#cta001) → パスワード → 次へ/ログイン の 2 段階。
  // ID 画面は 2026-10-01 に公開画面で確認。パスワード画面のボタンは ID を入れないと出ないため未確認で、
  // 「次へ」「ログイン」の文字で押す。外れたら login_failed で止まり失敗印が残る (再試行しない)。
  // 追加確認 (メールのコード等) は突破せず human_required。
  rakuten: {
    loginUrl: 'https://login.account.rakuten.com/sso/authorize?client_id=affiliate_jp_web&redirect_uri=https://affiliate.rakuten.co.jp/auth/callback&response_type=code&scope=openid%20profile&r10_required_claims=r10_name&ui_locales=ja-JP&state=https%3A%2F%2Faffiliate.rakuten.co.jp%2Freport%2Fsummary',
    checkUrl: 'https://affiliate.rakuten.co.jp/report/summary',
    user: '#user_id',
    next: '#cta001',
    password: 'input[type=password]',
    submit: '[id^="cta"]:has-text("次へ"), [id^="cta"]:has-text("ログイン")',
    // パスワード画面の送信ボタンが上のセレクタに一致せず click が 30 秒で時間切れになった (2026-10-01 Mac 実機)。
    // パスワード欄で Enter を押して送信する
    submitByEnter: true,
    bundledChromium: true,
    loggedIn: (url) => /^https:\/\/affiliate\.rakuten\.co\.jp\/report/.test(url),
  },
  // X (2026-09-30 オーナー判断で追加): 予約投稿 (publish-x) の専用プロファイルのログインを保つ。
  // publish-x は Playwright 同梱の Chromium でこのプロファイルを開くので、ここも同じブラウザで開く
  // (Chrome 本体で開くと Cookie の暗号化方式が変わりログインが壊れうる)。ログインは専用プロファイルに残るので state は書き出さない。
  // ユーザー名の後に「電話番号またはユーザー名」の追加確認が出たら突破せず human_required で止める。
  x: {
    loginUrl: 'https://x.com/i/flow/login',
    checkUrl: 'https://x.com/home',
    user: 'input[autocomplete="username"]',
    next: 'button:has-text("次へ")',
    password: 'input[name="password"]',
    submit: '[data-testid="LoginForm_Login_Button"]',
    headed: true, // X は headless を bot とみなしやすい
    bundledChromium: true,
    localOnly: true,
    loggedIn: (url) => /^https:\/\/(x|twitter)\.com\/home/.test(url),
    challengeUrl: /\/account\/access|\/i\/flow\/(login|two-factor)/,
    challengeSelector: 'input[data-testid="ocfEnterTextTextInput"]',
  },
  kdp: {
    loginUrl: 'https://kdp.amazon.co.jp/ja_JP/bookshelf',
    checkUrl: 'https://kdp.amazon.co.jp/ja_JP/bookshelf',
    user: 'input[name=email]',
    next: 'input#continue',
    password: 'input[name=password]',
    remember: 'input[name=rememberMe]',
    submit: 'input#signInSubmit',
    headed: true, // Amazon は headless を bot とみなして CAPTCHA を出しやすい
    loggedIn: (url) => /kdp\.amazon\.co\.jp\//.test(url) && !/\/ap\/(signin|mfa|cvf)/.test(url),
    challengeUrl: /\/ap\/(mfa|cvf)|\/errors\/validateCaptcha/,
    // 認証アプリ方式の 2FA 画面。セレクタは Amazon の一般的な MFA フォーム (実機では未確認。外れたら human_required で止まる)
    otp: { url: /\/ap\/mfa/, input: 'input[name=otpCode]', remember: 'input[name=rememberDevice]', submit: 'input#auth-signin-button' },
  },
};

/**
 * note の売上 API の応答を分ける。ok は、売上の値を実際に読めたときだけ。読めなかった理由が分からないものを成功にしない。
 * @param {{ status: number, body: any }} response status 0 = 応答が無い
 */
export function classifyNoteSales({ status, body }) {
  if (body?.error?.code === 'user_verification_needed') return 'verification_required';
  if (status === 0) return 'network_error';
  if (status === 429 || status >= 500) return 'service_outage';
  if (status === 401) return 'session_expired';
  if (status === 403) return 'permission_denied';
  try { parseNoteSales(body, '2000-01-01'); return 'ok'; } catch { return 'undetermined'; }
}

/** 画面が通った後、その先の権限まで開いているか。確かめるものが無い取得元は ok */
const verifyScope = async (conf, page) => (conf.verifySession ? conf.verifySession(page) : 'ok');

/**
 * ログイン試行後の画面を分類する。ok / human_required / login_failed / undetermined の 4 値。
 * undetermined は「画面を読めなかった・描画が終わらなかった」で、通らなかったとは確認できていない。失敗印を書かない
 * (続いたときだけ書く。UNDETERMINED_LIMIT)。hasPassword が null = 画面を読めなかった。
 */
export function classifyLoginOutcome(source, { url, hasPassword, hasChallenge, hasReady }) {
  const conf = LOGIN[source];
  if (hasPassword == null) return hasChallenge ? 'human_required' : 'undetermined';
  if (conf.loggedIn(url) && !hasPassword) return conf.waitReady && !hasReady ? 'undetermined' : 'ok';
  if (hasChallenge || conf.challengeUrl?.test(url)) return 'human_required';
  return 'login_failed';
}

/** 人の確認が要る画面を、2 段階認証・本人確認と CAPTCHA に分ける */
export function challengeCause(url, signals) {
  return signals?.challengeKind === 'captcha' || /captcha/i.test(String(url)) ? 'captcha' : 'human_2fa';
}

const NETWORK_ERROR = /net::ERR_|NS_ERROR|ENOTFOUND|ECONN|EAI_AGAIN|Timeout \d+ms|timeout/i;
/** 例外の文から状態を決める。文そのものは記録に残さない */
export function errorState(message) {
  if (/ProcessSingleton|profile appears to be in use|already running|user data directory is already in use/i.test(message)) return 'profile_in_use';
  return NETWORK_ERROR.test(message) ? 'network_error' : 'error';
}

const OUTAGES = new Set(['network_error', 'service_outage']);
const SCOPE_REASONS = {
  verification_required: 'ログインはできているが、売上を読むにはパスワードの再確認が要る (再確認は約 30 分で切れる)',
  network_error: '画面は開けたが、その先の確認で通信に失敗した', service_outage: '画面は開けたが、提供元が一時的に応答を制限しているかエラーを返した',
  session_expired: '画面は開けたが、その先でログインが切れていると返された', permission_denied: 'ログインはできているが、売上を見る権限が無い',
  undetermined: '画面は開けたが、その先の応答を読めなかった',
};

/** 画面を開く回数の上限と、やり直すまでの待ち (ms)。ID/PW を送った後の画面には使わない */
export const OPEN_WAITS_MS = [5000, 20000];
/**
 * 画面を開く。通信の失敗と 5xx だけを間を空けてやり直す。
 * @returns {Promise<'ok' | 'network_error' | 'service_outage'>}
 */
export async function openPage(page, url) {
  for (let attempt = 0; ; attempt++) {
    let problem;
    try {
      const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      const status = typeof response?.status === 'function' ? response.status() : 200;
      if (status < 500) return 'ok';
      problem = /** @type {const} */ ('service_outage');
    } catch (error) {
      // 通信以外の例外 (遷移の打ち切りなど) は、従来どおり今の画面を読んで判定する
      if (!NETWORK_ERROR.test(String(error?.message))) return 'ok';
      problem = /** @type {const} */ ('network_error');
    }
    if (attempt >= OPEN_WAITS_MS.length) return problem;
    await page.waitForTimeout(OPEN_WAITS_MS[attempt]);
  }
}

/** undetermined が何回続いたら失敗印を書くか (パスワードの送信は 1 回の実行で 1 回なので、送信は最大この回数) */
export const UNDETERMINED_LIMIT = 2;
/** 描画を待つ回数 (1 秒ごと)。waitReady の取得元だけが使う */
const READY_POLLS = 30;

/** 画面を読む。waitReady の取得元は、パスワード欄・確認画面・本文のどれかが出るまで待つ。それ以外は従来どおり 3 秒待つ */
async function waitForSignals(page, conf) {
  if (!conf.waitReady) { await page.waitForTimeout(3000); return pageSignals(page); }
  let signals = await pageSignals(page);
  for (let i = 0; i < READY_POLLS && !(signals.hasPassword || signals.hasChallenge || signals.hasReady); i++) {
    await page.waitForTimeout(1000);
    signals = await pageSignals(page);
  }
  return signals;
}

/**
 * macOS の通知 (Mac 以外は標準エラー)。session-preflight.mjs の日次確認も使う。
 * 日次タスク (packages/ops/src/daily-task/daily-task.mjs) の中では出さず、STATS47_NOTICE_FILE へ 1 行ずつ溜める
 * (日次タスクが 1 回の実行の最後に 1 通へまとめる。scripts/scheduled/_common.sh の notify_mac と同じ約束)。
 */
export function notify(message) {
  if (process.env.STATS47_NOTICE_FILE) {
    try { appendFileSync(process.env.STATS47_NOTICE_FILE, `${String(message).replace(/[\u0000-\u001f]+/g, ' ')}\n`); return true; } catch { return false; }
  }
  if (process.platform !== 'darwin') { console.error(`[stats47 計測ログイン] ${message}`); return true; }
  try { execFileSync('osascript', ['-e', `display notification ${JSON.stringify(message.replace(/[\u0000-\u001f]+/g, ' ').slice(0, 200))} with title "stats47 計測ログイン"`]); return true; } catch { return false; }
}

/**
 * 本人が操作する窓を最前面に出す (Mac だけ。できなければ何もしない)。端末から開くと、端末や別のアプリの後ろに隠れて
 * 気づかないまま 10 分の待ちが切れた (2026-12-17 の A8・note)。
 */
function bringForward(profile) {
  if (process.platform !== 'darwin') return;
  try {
    const processes = execFileSync('ps', ['-axo', 'pid=,command='], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    const pid = browserPid(processes, profile);
    if (pid) execFileSync('osascript', ['-l', 'JavaScript', '-e', `ObjC.import('AppKit'); $.NSRunningApplication.runningApplicationWithProcessIdentifier(${pid}).activateWithOptions(3)`], { stdio: 'ignore' });
  } catch { /* 前に出せなくても、待つのは続ける */ }
}

/** ps の出力から、そのプロファイルを開いているブラウザ本体 (子プロセスではないもの) の番号を返す */
export function browserPid(processes, profile) {
  const line = processes.split('\n').find((l) => l.includes(`--user-data-dir=${profile}`) && !l.includes('--type=') && new RegExp(`${profile.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`).test(l));
  return line ? Number(line.trim().split(/\s+/)[0]) : null;
}

async function pageSignals(page) {
  return page.evaluate(() => {
    const visible = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    const hasPassword = [...document.querySelectorAll('input[type=password]')].some(visible);
    const text = document.body?.innerText ?? '';
    // 見えない reCAPTCHA (size=invisible・右下のバッジ) はログイン画面に常に置かれるので確認画面に数えない。
    // ココナラで、ログインが通らず画面に留まると必ず human_required になり、止まった本当の理由が見えなかった (2026-10-02)
    const captchaFrame = [...document.querySelectorAll('iframe[src*="recaptcha"], iframe[src*="hcaptcha"], iframe[src*="turnstile"]')]
      .some((frame) => visible(frame) && !/[?&]size=invisible\b/.test(frame.getAttribute('src') || ''));
    const captchaText = /私はロボットではありません|画像認証|文字を入力してください/.test(text);
    const a8Form = location.hostname === 'auth.a8.net' && hasPassword;
    const codeField = [...document.querySelectorAll('input[autocomplete="one-time-code"], input[name=otp], #otp')].some(visible);
    const hasChallenge = captchaFrame || captchaText || codeField || (!a8Form && /認証コード|ワンタイム|確認コード|2段階認証/.test(text));
    const main = document.querySelector('main');
    const hasReady = !hasPassword && !!main && (main.innerText ?? '').trim().length > 0;
    return { hasPassword, hasChallenge, hasReady, challengeKind: captchaFrame || captchaText ? 'captcha' : hasChallenge ? 'code' : null };
  }).catch(() => ({ hasPassword: null, hasChallenge: false, hasReady: false }));
}

/**
 * ID/PW を入れて送信する。1 画面 (A8・もしも) と、メール → 次へ → パスワードの 2 段階 (Amazon) の両方に対応する。
 * 入力欄が見えないときは入れない (Reports 側で「パスワードだけ」を求められる場合がある)。
 * @returns {Promise<boolean>} ID/PW を実際に送ったか
 */
async function submitCredential(page, conf, cred) {
  const visible = (sel) => page.locator(sel).first().isVisible().catch(() => false);
  if (await visible(conf.user)) {
    await page.fill(conf.user, cred.user);
    if (conf.next && await visible(conf.next)) {
      await page.click(conf.next);
      await page.waitForSelector(conf.password, { state: 'visible', timeout: 30000 }).catch(() => {});
    }
  }
  if (!(await visible(conf.password))) return false;
  await page.fill(conf.password, cred.password);
  if (conf.remember && await visible(conf.remember)) await page.check(conf.remember).catch(() => {});
  if (conf.submitByEnter) await page.press(conf.password, 'Enter');
  else await page.click(conf.submit);
  await page.waitForLoadState('domcontentloaded', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(5000);
  return true;
}

/**
 * 送信後の着地ページがログイン済みの形でなければ、checkUrl を 1 回開き直す。SSO の戻り先がトップ等で、
 * ログインできているのに login_failed と判定された (2026-10-01 楽天 Mac 実機)。未ログインなら checkUrl が
 * ログイン画面へ戻すので失敗は失敗のまま残る。2FA/CAPTCHA の画面は開き直さない (human_required を保つ)。
 */
async function settleOnCheckUrl(page, conf) {
  if (conf.loggedIn(page.url()) || conf.challengeUrl?.test(page.url())) return;
  if ((await pageSignals(page)).hasChallenge) return;
  if (conf.challengeSelector && await page.locator(conf.challengeSelector).first().isVisible().catch(() => false)) return;
  await page.goto(conf.checkUrl, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(3000);
}

/** 画面が認証アプリの 2FA のときだけ、TOTP を計算して 1 回入力する。入力できなければ何もしない (呼び側が human_required で止める)。 */
export async function passTotpIfOffered(page, conf, cred) {
  if (!conf.otp || !cred?.totpSecret || !conf.otp.url.test(page.url())) return false;
  const input = page.locator(conf.otp.input).first();
  if (!(await input.isVisible().catch(() => false))) return false;
  await input.fill(totpCode(cred.totpSecret));
  if (conf.otp.remember) await page.locator(conf.otp.remember).first().check().catch(() => {});
  await page.click(conf.otp.submit).catch(() => {});
  await page.waitForLoadState('domcontentloaded', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(5000);
  return true;
}

/**
 * KDP だけの後段: 既知 ASIN で口座を照合し (別口座のセッションで取得しない)、Reports の認証も通す。
 * Reports で再ログインを求められたら同じ資格情報で 1 回だけ送信し、それでも通らなければ止める。
 * 送信して通ったときだけ reauthenticated: true を返す。
 */
async function afterKdpLogin(page, cred, { waitHuman = false } = {}) {
  const { assertAccount } = await import('../kdp/lib/kdp-session.mjs');
  const account = await assertAccount(page, { tag: '[refresh-session kdp]' });
  if (!account.ok) return { status: 'account_mismatch', reason: account.reason };
  const { openKdpReports } = await import('./kdp-reports.mjs');
  try {
    await openKdpReports(page);
    return { status: 'ok' };
  } catch (error) {
    // --wait-human: Reports のログイン画面のまま、人が (2FA 含め) 通すのを最大 10 分待つ。自動入力はしない。
    // 以前は本棚のログインだけを待ち、Reports の認証では待たずに終わっていた (2026-11-08 の週次レビューで判明)。
    if (/auth_required/.test(String(error.message)) && waitHuman) {
      console.error('[refresh-session kdp] Reports のログインを開いたブラウザで済ませてください (最大 10 分待つ)');
      try {
        await page.getByRole('tab', { name: '昨日', exact: true }).first().waitFor({ state: 'visible', timeout: 600000 });
        if (new URL(page.url()).origin !== 'https://kdpreports.amazon.co.jp') return { status: 'account_mismatch', reason: 'reports_origin' };
        return { status: 'ok', reauthenticated: true };
      } catch {
        return { status: 'human_required', reason: 'Reports のログインが 10 分以内に終わらなかった' };
      }
    }
    if (!/auth_required/.test(String(error.message)) || !cred) return { status: 'reports_auth_required', reason: 'Reports の認証が必要 (資格情報ストア未登録か --wait-human で人が通す)' };
  }
  await submitCredential(page, LOGIN.kdp, cred);
  await passTotpIfOffered(page, LOGIN.kdp, cred);
  if (LOGIN.kdp.challengeUrl.test(page.url()) || (await pageSignals(page)).hasChallenge) return { status: 'human_required', reason: 'Reports で 2FA/CAPTCHA 等の人の確認が必要' };
  try {
    await openKdpReports(page);
    return { status: 'ok', reauthenticated: true };
  } catch {
    return { status: 'login_failed', reason: 'Reports の再ログインが通らなかった' };
  }
}

/** 1 取得元のログインを保つ。結果は認証の出来事として残す (auth-events.mjs) */
function noteLoginPage(page) {
  return /^https:\/\/note\.com\/login\/?(?:[?#]|$)/.test(page.url());
}

async function noteOwner(page) {
  if (!LOGIN.note.loggedIn(page.url())) return false;
  return page.evaluate(async () => {
    if (location.origin !== 'https://note.com') return false;
    const response = await fetch('/api/v2/current_user', { credentials: 'include' });
    return response.ok && (await response.json())?.data?.urlname === 'stats47';
  }).catch(() => false);
}

/** 通常のログインと売上管理のパスワード再確認は別の画面。遷移と本人確認を送信前後で検査する。 */
async function enterNote(page, read) {
  const user = ':nth-match(input[aria-labelledby], 1)';
  const password = 'input[type=password]';
  const submit = 'button[type=submit]';
  await page.waitForSelector(password, { state: 'visible', timeout: 15000 }).catch(() => {});
  if (!noteLoginPage(page) || (await pageSignals(page)).hasChallenge) return 'human_required';
  for (const field of [user, password, submit]) {
    if (!await page.locator(field).first().isVisible().catch(() => false)) return 'ui_changed';
  }
  const cred = read();
  if (!cred?.user || !cred.password) return 'no_credential';
  for (const [selector, value] of [[user, cred.user], [password, cred.password]]) {
    await page.click(selector);
    if (!noteLoginPage(page)) return 'human_required';
    await page.fill(selector, value);
  }
  if (!noteLoginPage(page) || (await pageSignals(page)).hasChallenge) return 'human_required';
  await page.click(submit);
  await page.waitForURL(url => url.origin === 'https://note.com' && !/^\/login/.test(url.pathname), { timeout: 15000 }).catch(() => {});
  if ((await pageSignals(page)).hasChallenge || !page.url().startsWith('https://note.com/')) return 'human_required';
  if (noteLoginPage(page)) return 'login_failed';
  if (!LOGIN.note.loggedIn(page.url())) {
    const opened = await openPage(page, LOGIN.note.checkUrl);
    if (opened !== 'ok') return opened;
  }
  if (!LOGIN.note.loggedIn(page.url())) return 'human_required';
  return 'ok';
}

export async function refresh(source, options) {
  let result;
  try { result = await refreshSource(source, options); }
  catch (error) {
    recordAuthEvent(options.root, { source, kind: options.verifyOnly ? 'verify' : 'login', outcome: errorState(String(error?.message)) });
    throw error;
  }
  recordAuthEvent(options.root, { source, kind: options.verifyOnly ? 'verify' : 'login', outcome: result.cause ?? result.status,
    by: result.loggedInBy ?? (options.waitHuman ? 'human' : 'auto') });
  return result;
}

async function refreshSource(source, { root, headed, waitHuman, verifyOnly = false, chromiumImpl = null, readCredentialImpl = readCredential }) {
  if (!Object.hasOwn(LOGIN, source) || (!chromiumImpl && !localAuthAllowed())) {
    return { source, status: 'blocked', reason: 'この環境ではログインできない' };
  }
  const chromium = chromiumImpl ?? (await import('playwright')).chromium;
  const conf = LOGIN[source];
  const privateDir = join(root, '.local/authenticated-measurement');
  mkdirSync(privateDir, { recursive: true, mode: 0o700 });
  const failMark = failMarkPath(root, source);
  const undeterminedCount = join(privateDir, `${source}.undetermined-count`);
  if (existsSync(failMark) && !waitHuman && !verifyOnly) return { source, status: 'blocked', reason: `前回の自動ログインが失敗したため停止中。npm run auth:recover -- ${source} で本人が入り直すと解除される` };

  const statePath = join(root, '.local', `playwright-${source}-state.json`);
  const peer = sharedAspPlan(source, root, statePath);
  // 共用状態の確認だけなら一時ブラウザを使い、どちらのプロファイルにも書き戻さない。
  const isolated = verifyOnly && peer ? await chromium.launch({ channel: 'chrome', headless: true }) : null;
  const context = isolated ? await isolated.newContext({ locale: 'ja-JP', timezoneId: 'Asia/Tokyo' })
    .catch(async err => { await isolated.close(); throw err; })
    : await chromium.launchPersistentContext(join(root, '.local', `playwright-${source}-profile`), {
    ...(conf.bundledChromium
      ? { args: ['--disable-blink-features=AutomationControlled'], viewport: { width: 1280, height: 900 } }
      : { channel: 'chrome' }),
    headless: !(headed || waitHuman || conf.headed), locale: 'ja-JP', timezoneId: 'Asia/Tokyo',
  });
  let loggedInBy = 'session';
  try {
    const input = peer?.path ?? statePath;
    if (existsSync(input)) {
      const raw = JSON.parse(readFileSync(input, 'utf8'));
      const saved = peer?.path ? scopedState(source, raw) : raw;
      if (Array.isArray(saved.cookies) && saved.cookies.length) await context.addCookies(saved.cookies);
    }
    const page = context.pages()[0] ?? await context.newPage();
    const opened = await openPage(page, conf.checkUrl);
    if (opened !== 'ok') return { source, status: opened, reason: opened === 'service_outage' ? '提供元がエラーを返している。ID/PW は送っていない' : '通信に失敗した。ID/PW は送っていない' };
    let before = await waitForSignals(page, conf);
    if (source === 'note' && !verifyOnly && !waitHuman && noteLoginPage(page)) {
      const status = before.hasChallenge ? 'human_required' : await enterNote(page, () => readCredentialImpl(source))
        .catch(() => 'undetermined');
      if (status !== 'ok') {
        if (status !== 'no_credential') writeFailMark(root, source, { status, scope: 'login', cause: status === 'human_required' ? 'human_2fa' : status === 'ui_changed' ? 'ui_changed' : 'auth_failed' });
        return { source, status, reason: 'note のログインが完了しなかった。自動で再送しない' };
      }
      loggedInBy = 'credential-store';
      before = await waitForSignals(page, conf);
    }
    if (source === 'note' && !waitHuman && (before.hasChallenge || !conf.loggedIn(page.url()) || !await noteOwner(page))) {
      const status = before.hasChallenge ? 'human_required' : noteLoginPage(page) ? 'session_expired' : 'account_mismatch';
      if (!verifyOnly) writeFailMark(root, source, { status, scope: 'login', cause: before.hasChallenge ? 'human_2fa' : 'account_mismatch' });
      return { source, status, reason: 'note の対象口座を確認できないため売上の再確認は行わない' };
    }
    if (verifyOnly) {
      const state = classifyLoginOutcome(source, { url: page.url(), ...before });
      if (state === 'ok' && !before.hasChallenge) {
        const scope = await verifyScope(conf, page);
        if (scope !== 'ok') return { source, status: scope, reason: SCOPE_REASONS[scope] };
        if (source === 'kdp') { const after = await afterKdpLogin(page, null); if (after.status !== 'ok') return { source, ...after }; }
        return { source, status: 'ok', loggedInBy: 'session' };
      }
      return { source, status: state === 'undetermined' ? 'undetermined' : 'session_expired', reason: '保存済みのセッションでは入れなかった (ID/PW は送っていない)' };
    }
    const onScreen = classifyLoginOutcome(source, { url: page.url(), ...before }) === 'ok' && !before.hasChallenge;
    // 画面が通って見えても、その先の権限を確かめてから「入れている」とする。再確認が要ると分かったときだけ、入り直しへ進む
    const scope = onScreen ? await verifyScope(conf, page) : null;
    if (scope && scope !== 'ok' && scope !== 'verification_required') return { source, status: scope, reason: `${SCOPE_REASONS[scope]}。ID/PW は送っていない` };
    if (scope !== 'ok') {
      if (!waitHuman && peer?.hold) {
        return { source, status: 'blocked', reason: '土木ノートでログイン切れが確認されていないため入力を止めた' };
      }
      if (!waitHuman && before.hasChallenge) {
        const cause = challengeCause(page.url(), before);
        writeFailMark(root, source, { status: 'human_required', cause });
        return { source, status: 'human_required', cause, reason: '本人確認画面のため送信しない' };
      }
      const cred = waitHuman ? null : readCredentialImpl(source);
      if (!cred && waitHuman) {
        // 人がこのブラウザでログインするのを待つ (自動入力しない)。
        loggedInBy = 'human';
        await page.goto(conf.loginUrl, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
        if (!chromiumImpl) bringForward(join(root, '.local', `playwright-${source}-profile`));
        const deadline = Date.now() + 600000;
        let ok = false;
        let unreadable = 0;
        let blocked = null;
        while (Date.now() < deadline && !ok) {
          await page.waitForTimeout(3000);
          const signals = await pageSignals(page);
          if (classifyLoginOutcome(source, { url: page.url(), ...signals }) !== 'ok' || signals.hasChallenge) continue;
          // 画面が通って見えても、その先の権限 (note の売上) が開いていなければ終わりにしない
          const beyond = await verifyScope(conf, page);
          ok = beyond === 'ok';
          blocked = ok ? null : beyond;
          // 応答の形が変わったときは、本人が何度入り直しても通らない。待たせ続けずに止める
          unreadable = beyond === 'undetermined' ? unreadable + 1 : 0;
          if (unreadable >= 5) return { source, status: 'ui_changed', reason: 'ログインはできたが、その先の応答を読めない。入り直しでは直らないので、取得の側を直す' };
        }
        if (!ok) return { source, status: 'human_timeout', reason: blocked ? `10 分待っても通らなかった。最後の状態: ${SCOPE_REASONS[blocked]}` : '10 分以内にログインを検知できなかった' };
      }
      if (!cred && !waitHuman) return { source, status: 'no_credential', reason: `資格情報ストアに stats47-measurement-${source} がない` };
      if (cred && conf.acceptsUser && !conf.acceptsUser(cred.user)) return { source, status: 'no_credential', reason: `資格情報ストアの stats47-measurement-${source} の ID が古い形のまま (いまのログインはメールアドレス)。送っていない` };
      if (cred) {
      loggedInBy = 'credential-store';
      const reached = await openPage(page, conf.loginUrl);
      if (reached !== 'ok') return { source, status: reached, reason: 'ログイン画面を開けなかった。ID/PW は送っていない' };
      // 描画の遅い画面は、欄が出るまで待ってから探す。開き直した直後の読み込み中の画面で「欄が無い」と決め、
      // 送らないまま「画面の仕様が変わった」と記録した (2026-12-18 金曜の確認の note)
      if (conf.waitReady) await page.waitForSelector(conf.password, { state: 'visible', timeout: READY_POLLS * 1000 }).catch(() => {});
      if (source === 'note' && (!await noteOwner(page) || (await pageSignals(page)).hasChallenge)) {
        writeFailMark(root, source, { status: 'human_required', cause: 'auth_failed' });
        return { source, status: 'human_required', reason: '売上確認の前に画面が変わった' };
      }
      if (['a8','moshimo'].includes(source)) {
        const expected = source === 'a8' ? 'https://auth.a8.net' : 'https://af.moshimo.com';
        await page.waitForSelector(conf.password, { state: 'visible', timeout: 10000 }).catch(() => {});
        const signals = await pageSignals(page);
        if (new URL(page.url()).origin !== expected || signals.hasChallenge || signals.hasPassword == null) {
          writeFailMark(root, source, { status: 'human_required', cause: signals.hasChallenge ? challengeCause(page.url(), signals) : 'ui_changed' });
          return { source, status: 'human_required', reason: '共用口座の入力先を確認できないため送信しない' };
        }
      }
      const submitted = await submitCredential(page, conf, cred);
      await passTotpIfOffered(page, conf, cred);
      // 送信直後の画面と、画面に出たエラー文を控える。checkUrl を開き直したあとの画面ではログイン画面へ戻されて
      // 送信の結果が写らない (ココナラで、パスワード欄が空の画面しか残らなかった。2026-10-02)
      const afterSubmit = {
        url: page.url().split('?')[0],
        shot: await page.screenshot({ fullPage: true }).catch(() => null),
        errors: await page.evaluate(() => [...document.querySelectorAll('[role=alert], .error, .error-message, [class*="error"], [class*="Error"], .flash, .alert')]
          .map((element) => /** @type {HTMLElement} */ (element).innerText?.trim()).filter(Boolean).slice(0, 5)).catch(() => []),
      };
      await settleOnCheckUrl(page, conf);
      const signals = await waitForSignals(page, conf);
      if (conf.challengeSelector && await page.locator(conf.challengeSelector).first().isVisible().catch(() => false)) signals.hasChallenge = true;
      let status = classifyLoginOutcome(source, { url: page.url(), ...signals });
      const beyond = status === 'ok' ? await verifyScope(conf, page) : 'ok';
      if (beyond === 'verification_required') status = 'login_failed';
      else if (beyond !== 'ok') status = 'undetermined'; // 通信の失敗や読めない応答は、通った証拠にも ID/PW が違う証拠にもならない
      // 入力欄が見つからず送っていない・送信の後に回線が切れた。どちらも ID/PW が違う証拠ではないので、判定できない画面と同じに数える
      // (回数の上限があるので、切れるたびに送り直し続けることはない)
      const notSubmitted = status === 'login_failed' && !submitted;
      const connectionLost = status === 'login_failed' && submitted && /^chrome-error:/.test(page.url());
      if (notSubmitted || connectionLost) status = 'undetermined';
      const unclear = connectionLost ? 'network_error' : OUTAGES.has(beyond) ? beyond : 'ui_changed';
      if (status === 'undetermined') {
        const count = Number(existsSync(undeterminedCount) ? readFileSync(undeterminedCount, 'utf8') : 0) + 1;
        const shot = join(privateDir, `${source}-login-undetermined.png`);
        if (afterSubmit.shot) writeFileSync(shot, afterSubmit.shot);
        if (count < UNDETERMINED_LIMIT) {
          writeFileSync(undeterminedCount, String(count), { mode: 0o600 });
          // 1 回目に欄が見つからなかっただけでは画面の変更と決めない (印を書く 2 回目に ui_changed とする)。
          // 原因に ui_changed を入れると、試し直す前から管理画面が「本人の対応」と出す
          return { source, status, cause: connectionLost || OUTAGES.has(beyond) ? unclear : 'undetermined', submitted, url: page.url().split('?')[0], screenshot: shot,
            reason: `${notSubmitted ? 'ID/PW の入力欄が見つからず、送っていない' : '送信後の画面を判定できなかった'} (${count} 回目)。印は書かず、次の実行で試し直す` };
        }
        rmSync(undeterminedCount, { force: true });
        writeFailMark(root, source, { status: 'undetermined', cause: unclear });
        return { source, status, cause: unclear, submitted, url: page.url().split('?')[0], screenshot: shot, reason: `送信後の画面を ${count} 回続けて判定できなかったので止めた (失敗印を書いた)` };
      }
      if (status !== 'ok') {
        const cause = status === 'human_required' ? challengeCause(page.url(), signals) : 'auth_failed';
        writeFailMark(root, source, { status, cause });
        // 止まった画面を残す (パスワード欄は伏せ字で写る)。原因の切り分けに使い、git には入らない (.local)
        const shot = join(privateDir, `${source}-login-${status}.png`);
        if (afterSubmit.shot) writeFileSync(shot, afterSubmit.shot);
        const finalUrl = page.url().split('?')[0];
        return { source, status, cause, submitted, url: finalUrl, afterSubmitUrl: afterSubmit.url, pageErrors: afterSubmit.errors, screenshot: shot, reason: status === 'human_required' ? '2FA/CAPTCHA 等の人の確認が必要'
          : conf.verifySession ? 'パスワードの再確認が通らなかった (ログイン自体は別)' : 'ID/PW を送ったが、管理画面に入れなかった' };
      }
      }
    }
    if (source === 'kdp') {
      const page = context.pages()[0];
      const after = await afterKdpLogin(page, waitHuman ? null : readCredentialImpl(source), { waitHuman });
      if (after.status !== 'ok') {
        // 口座不一致・2FA・再ログイン失敗は自動で繰り返さない (アカウントロックと別口座の混入を避ける)
        if (after.status !== 'reports_auth_required') writeFailMark(root, source, { status: after.status, cause: after.status === 'human_required' ? challengeCause(page.url(), null) : undefined });
        return { source, ...after };
      }
    }
    if (source === 'note' && !await noteOwner(page)) return { source, status: 'account_mismatch' };
    // X のログインは専用プロファイルそのものに残るので、state は書き出さない
    if (!conf.localOnly) {
      const text = JSON.stringify(scopedState(source, await context.storageState({ indexedDB: true })));
      writeFileSync(statePath, text, { mode: 0o600 });
      if (['a8', 'moshimo'].includes(source) && resolve(root) === join(homedir(), 'stats47')) {
        const shared = join(homedir(), '.local', 'share', 'asp-sessions');
        mkdirSync(shared, { recursive: true, mode: 0o700 });
        const dest = join(shared, source + '-state.json');
        if (realpathSync(statePath) !== dest) writeFileSync(dest, text, { mode: 0o600 });
      }
    }
  } finally {
    if (isolated) await isolated.close();
    else await context.close();
  }
  if (waitHuman && existsSync(failMark)) {
    rmSync(failMark, { force: true });
    recordAuthEvent(root, { source, kind: 'mark-cleared', outcome: 'ok', by: 'human' });
  }
  rmSync(undeterminedCount, { force: true });
  return { source, status: 'ok', loggedInBy };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const sources = args.filter((a) => !a.startsWith('--'));
  if (!sources.length || args.includes('--help')) {
    console.log('Usage: refresh-session.mjs SOURCE... [--headed] [--wait-human | --verify-only]  (SOURCE: a8 | moshimo | kdp | note | x | rakuten)');
    process.exit(0);
  }
  const root = fileURLToPath(new URL('../../../../', import.meta.url));
  // 本人の復旧などが動いていれば終わるのを待つ。待っても空かなければ、この回は開かない (取得は保存済みのセッションで続く)
  const release = await waitForAuthLock(root, 15 * 60000);
  if (!release) { console.log(JSON.stringify({ source: sources.join(','), status: 'locked', reason: 'ほかの認証の処理が動いている' })); process.exit(1); }
  process.env[LOCK_ENV] = '1';
  process.on('exit', release);
  let failed = false;
  for (const source of new Set(sources)) {
    if (!Object.hasOwn(LOGIN, source)) throw new Error(`unsupported_source: ${source}${source === 'gsc' ? ' (Google は node .claude/scripts/google-admin/cli.mjs login --wait で入り直す)' : ''}`);
    const result = await refresh(source, { root, headed: args.includes('--headed'), waitHuman: args.includes('--wait-human'), verifyOnly: args.includes('--verify-only') })
      .catch((e) => ({ source, status: errorState(String(e.message)), reason: String(e.message).split('\n')[0].slice(0, 160) }));
    console.log(JSON.stringify({ source, status: result.status, cause: 'cause' in result ? result.cause : undefined, loggedInBy: 'loggedInBy' in result ? result.loggedInBy : undefined }));
    if (result.status !== 'ok') {
      failed = true;
      if (!args.includes('--verify-only') && !args.includes('--quiet') && ['human_required', 'account_mismatch', 'login_failed', 'no_credential', 'ui_changed'].includes(result.status)) {
        notify(source + ' のログインに本人の確認が必要です（' + result.status + '）');
      }
    }
  }
  process.exit(failed ? 1 : 0);
}
