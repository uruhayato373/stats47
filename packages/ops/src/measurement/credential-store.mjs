/**
 * credential-store.mjs — 計測ログインの ID / パスワード / TOTP 秘密鍵を OS の資格情報ストアから読む唯一の入口。
 *
 * Mac = キーチェーン (`security`)、Windows = 資格情報マネージャー (Win32 CredRead を PowerShell 5.1 から呼ぶ。
 * 追加モジュール不要)。同じサービス名を両 OS で使うので、スクリプト側は OS を意識しない。
 * 対象サービスの一覧は正本 `.claude/config/auth-credentials.json`。
 *
 * 読めるのは Mac と Windows だけ。それ以外の OS (CI を含む) では常に null を返す。ID/PW を環境変数や Secrets から
 * 読む経路は持たない (2026-10-20 に CI の取得を撤去し、ログインは Mac だけが持つ)。
 *
 * サービス名 (オーナーが各マシンで 1 回だけ登録する。値をログ・引数・ファイルへ出さない):
 *   stats47-measurement-<source>        アカウント = ログイン ID、パスワード = パスワード
 *   stats47-measurement-<source>-totp   パスワード = 認証アプリ用の TOTP 秘密鍵 (base32)。2FA が無いサービスは登録しない
 *
 * 登録コマンド:
 *   Mac:     security add-generic-password -s stats47-measurement-a8 -a <ログインID> -w          (-w 値なしで対話入力)
 *            security add-generic-password -s stats47-measurement-kdp-totp -a totp -w
 *   Windows: cmdkey /generic:stats47-measurement-a8 /user:<ログインID> /pass                    (/pass 値なしで対話入力)
 *            cmdkey /generic:stats47-measurement-kdp-totp /user:totp /pass
 *
 * 守ること: この関数の戻り値をログへ出さない。読み出しの失敗は理由を問わず null (登録なしと同じ扱い)。
 * 資格情報ストアを直接呼ぶコードをこのファイルの外に書かない (`credential-store-contract.test.mjs` が止める)。
 */
import { createHmac } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { datasetPath } from '../../../../config/datasets.mjs';

/**
 * repo root。管理画面の本番ビルドでは import.meta.url がビルド後の場所を指すので、ファイルの位置からは求めない。
 * STATS47_PROJECT_ROOT があればそれを使い、無ければ作業場所から上へたどって置き場の台帳 (config/datasets.mjs) を探す
 * (CLI は repo root、管理画面は apps/admin、packages のテストは packages/ops から呼ばれる)。
 */
function projectRoot() {
  if (process.env.STATS47_PROJECT_ROOT) return resolve(process.env.STATS47_PROJECT_ROOT);
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    if (existsSync(join(dir, 'config', 'datasets.mjs'))) return dir;
    if (dirname(dir) === dir) throw new Error('repo root (config/datasets.mjs) が見つからない。STATS47_PROJECT_ROOT を渡す');
  }
}

/** 正本 (auth-credentials.json) の services。呼ばれたときに読む (import 時には読まない)。 */
export function credentialServices() {
  return JSON.parse(readFileSync(join(projectRoot(), datasetPath('agent.auth-credentials')), 'utf8')).services;
}

export const API_KEYS = ['CLOUDFLARE_API_TOKEN', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY'];
export const envItem = name => 'stats47-env-' + name;

/** 値はコマンドラインへ渡さず、Mac の端末で直接入力する。 */
export function registerItem(item, account, exec = execFileSync) {
  exec('/usr/bin/security', ['add-generic-password', '-U', '-s', item, '-a', account, '-w'], { stdio: 'inherit' });
}

/** 実際のログインとキーチェーンは手元の端末だけで使う。 */
export function localAuthAllowed(env = process.env) {
  return !env.CI && !env.GITHUB_ACTIONS;
}

export function fillApiKeys(keys, { env = process.env, read = readSecret, platform = process.platform } = {}) {
  if (platform !== 'darwin' || !localAuthAllowed(env)) return;
  for (const key of keys) {
    if (env[key] || !API_KEYS.includes(key)) continue;
    const value = read(envItem(key))?.password;
    if (value) env[key] = value;
  }
}

export const SERVICE_PREFIX = 'stats47-measurement-';

export function serviceName(source, kind = 'login') {
  return `${SERVICE_PREFIX}${source}${kind === 'totp' ? '-totp' : ''}`;
}

/** `security find-generic-password` の属性出力からアカウント名を取り出す。 */
export function parseKeychainAccount(text) {
  const m = /"acct"<blob>="([^"]*)"/.exec(text);
  return m ? m[1] : null;
}

function readMacKeychain(service, exec) {
  const run = (extra) => exec('security', ['find-generic-password', '-s', service, ...extra],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  try {
    const user = parseKeychainAccount(run([]));
    const password = run(['-w']).replace(/\n$/, '');
    return user && password ? { user, password } : null;
  } catch { return null; }
}

// 対象名は環境変数で渡す (コマンド文字列へ埋め込まない)。出力は base64 の JSON 1 行で、文字コードの取り違えを避ける。
export const WINDOWS_CRED_READ_SCRIPT = `
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class Stats47Cred {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
  public struct CREDENTIAL {
    public int Flags; public int Type; public string TargetName; public string Comment;
    public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;
    public int CredentialBlobSize; public IntPtr CredentialBlob; public int Persist;
    public int AttributeCount; public IntPtr Attributes; public string TargetAlias; public string UserName;
  }
  [DllImport("advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
  public static extern bool CredRead(string target, int type, int flags, out IntPtr cred);
  [DllImport("advapi32.dll")]
  public static extern void CredFree(IntPtr cred);
}
"@
$ptr = [IntPtr]::Zero
if (-not [Stats47Cred]::CredRead($env:STATS47_CRED_TARGET, 1, 0, [ref]$ptr)) { exit 3 }
try {
  $c = [Runtime.InteropServices.Marshal]::PtrToStructure($ptr, [type][Stats47Cred+CREDENTIAL])
  $pw = if ($c.CredentialBlobSize -gt 0) { [Runtime.InteropServices.Marshal]::PtrToStringUni($c.CredentialBlob, $c.CredentialBlobSize / 2) } else { '' }
  $json = @{ user = $c.UserName; password = $pw } | ConvertTo-Json -Compress
  [Console]::Out.Write([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json)))
} finally { [Stats47Cred]::CredFree($ptr) }
`;

export function parseWindowsCredOutput(stdout) {
  try {
    const { user, password } = JSON.parse(Buffer.from(String(stdout).trim(), 'base64').toString('utf8'));
    return user && password ? { user, password } : null;
  } catch { return null; }
}

function readWindowsCredential(service, exec) {
  try {
    const out = exec('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', WINDOWS_CRED_READ_SCRIPT],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, STATS47_CRED_TARGET: service }, windowsHide: true });
    return parseWindowsCredOutput(out);
  } catch { return null; }
}

/** 1 つのサービス名を読む。登録なし・読めない・未対応 OS はすべて null。 */
export function readSecret(service, { platform = process.platform, exec = execFileSync } = {}) {
  if (platform === 'darwin') return readMacKeychain(service, exec);
  if (platform === 'win32') return readWindowsCredential(service, exec);
  return null;
}

/** ログイン用の資格情報。TOTP 秘密鍵が登録されていれば totpSecret に入れる (無ければ null)。 */
export function readCredential(source, options = {}) {
  const login = readSecret(serviceName(source), options);
  if (!login) return null;
  const totp = readSecret(serviceName(source, 'totp'), options);
  return { user: login.user, password: login.password, totpSecret: totp?.password ?? null };
}

/** `cmdkey /list` の出力から 項目名 → ユーザー名 を取り出す (英語・日本語表示の両方)。 */
export function parseCmdkeyList(text) {
  const accounts = new Map();
  let target = null;
  for (const line of String(text).split(/\r?\n/)) {
    const t = /(?:Target|ターゲット):\s*(?:LegacyGeneric:target=)?(\S+)/.exec(line);
    if (t) { target = t[1]; accounts.set(target, null); continue; }
    const u = /(?:User|ユーザー):\s*(.+)$/.exec(line);
    if (u && target) accounts.set(target, u[1].trim());
  }
  return accounts;
}

/**
 * この PC に登録された項目の有無とログイン ID だけを返す (パスワードは取り出さない)。管理画面用。
 * 戻り値: { [storeItem]: { stored, user } }。未対応 OS は null。
 */
export function storedAccounts(items, { platform = process.platform, exec = execFileSync } = {}) {
  if (platform === 'win32') {
    let listed = new Map();
    try {
      listed = parseCmdkeyList(exec('cmd.exe', ['/d', '/c', 'chcp 65001 >nul & cmdkey /list'],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true }));
    } catch { /* 読めなければ全件未登録として扱う */ }
    return Object.fromEntries(items.map((item) => [item, { stored: listed.has(item), user: listed.get(item) ?? null }]));
  }
  if (platform === 'darwin') {
    return Object.fromEntries(items.map((item) => {
      try {
        const out = exec('security', ['find-generic-password', '-s', item], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
        return [item, { stored: true, user: parseKeychainAccount(out) }];
      } catch { return [item, { stored: false, user: null }]; }
    }));
  }
  return null;
}

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function decodeBase32(text) {
  const clean = String(text).toUpperCase().replace(/[\s=-]/g, '');
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (const ch of clean) {
    const index = BASE32.indexOf(ch);
    if (index < 0) throw new Error('invalid_base32');
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/** RFC 6238 の TOTP。認証アプリと同じ既定 (SHA-1・30 秒・6 桁)。 */
export function totpCode(secret, { time = Date.now(), step = 30, digits = 6, algorithm = 'sha1' } = {}) {
  const key = Buffer.isBuffer(secret) ? secret : decodeBase32(secret);
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(time / 1000 / step)));
  const hmac = createHmac(algorithm, key).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary = ((hmac[offset] & 0x7f) << 24) | (hmac[offset + 1] << 16) | (hmac[offset + 2] << 8) | hmac[offset + 3];
  return String(binary % 10 ** digits).padStart(digits, '0');
}
