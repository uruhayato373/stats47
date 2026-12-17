/**
 * note-operator セッション基盤 (kdp-session と同型)
 *
 * 永続プロファイル (.local/playwright-note-profile) で note.com を開き、
 * account assert (urlname==stats47) を通してから操作させる。別アカウントは即中断。
 *
 * note のログインはこの 1 つだけ。保つのは `packages/ops/src/measurement/refresh-session.mjs note` で、
 * 同じプロファイルで入り直して `.local/playwright-note-state.json` へ書き出す。launchContext はその保存済みの
 * Cookie を、プロファイルに無い・期限が切れている・保存済みのほうが期限が遅い場合だけ足す (プロファイルの
 * 新しいログインを古い保存で上書きしない)。ここからパスワードは入れない。切れていたら止まり、入り直しのコマンドを出す。
 *
 * ★書き込み系操作は呼び出し側で --commit gate を必須にすること。
 */
import { chromium } from "playwright";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { NOTE_ACCOUNT } from "../../../../../config/paths.mjs";
import { scopedState } from "../../measurement/sources.mjs";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..", "..");
export const PROFILE = join(ROOT, ".local/playwright-note-profile");
export const ACCOUNT_PATH = join(ROOT, NOTE_ACCOUNT);
/** refresh-session.mjs が書く保存済みセッション (Playwright の storage state)。 */
export const STATE_PATH = join(ROOT, ".local/playwright-note-state.json");
/** セッションが切れていたときに出す、入り直しのコマンド。シェル側 (note-browser.sh) の文言と揃える。 */
export const REFRESH_COMMAND = "node packages/ops/src/measurement/refresh-session.mjs note";
export const SESSION_HELP = `入り直し: ${REFRESH_COMMAND}\n  (human_required と出たとき・ログイン自体が切れているときは、オーナーが npm run auth:recover -- note を実行し、開いたブラウザでログインする)`;
export const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36";

export function readAccount() {
  try {
    return JSON.parse(readFileSync(ACCOUNT_PATH, "utf8"));
  } catch {
    return {};
  }
}

/** 保存済みセッションから note.com の Cookie だけを読む。ファイルが無い・壊れている・note の Cookie が無いときは []。 */
export function readSavedCookies(statePath = STATE_PATH) {
  if (!existsSync(statePath)) return [];
  try {
    return scopedState("note", JSON.parse(readFileSync(statePath, "utf8"))).cookies;
  } catch (error) {
    console.error(`[note-session] 保存済みセッションを読めないので使わない (${error instanceof Error ? error.message : String(error)})`);
    return [];
  }
}

/**
 * 保存済みの Cookie のうち、プロファイルへ足すものだけを返す。
 * 同じ Cookie (name・domain・path) がプロファイルに期限内で残っていれば、期限が遅いほうを新しいとみなす。
 * 期限が同じ・プロファイルのほうが遅い・どちらかがセッション Cookie で比べられない場合は、プロファイルを触らない。
 */
export function cookiesToRestore(profileCookies, savedCookies, nowSeconds = Date.now() / 1000) {
  const key = (c) => `${c.name}\n${String(c.domain).replace(/^\./, "")}\n${c.path ?? "/"}`;
  const persistent = (c) => typeof c.expires === "number" && c.expires > 0;
  const live = (c) => !persistent(c) || c.expires > nowSeconds;
  const current = new Map(profileCookies.filter(live).map((c) => [key(c), c]));
  return savedCookies.filter((saved) => {
    if (!live(saved)) return false;
    const existing = current.get(key(saved));
    if (!existing) return true;
    return persistent(saved) && persistent(existing) && saved.expires > existing.expires;
  });
}

/** 保存済みセッションを開いたプロファイルへ足す。足した Cookie の数を返す。足せなくても起動は止めない (判定は assertAccount)。 */
export async function restoreSavedSession(context, statePath = STATE_PATH) {
  const saved = readSavedCookies(statePath);
  if (!saved.length) return 0;
  try {
    const missing = cookiesToRestore(await context.cookies(), saved);
    if (missing.length) await context.addCookies(missing);
    return missing.length;
  } catch (error) {
    console.error(`[note-session] 保存済みセッションを足せなかった (${error instanceof Error ? error.message : String(error)})`);
    return 0;
  }
}

/**
 * 永続プロファイルで Chrome を起動 (channel:chrome、fallback default) し、保存済みセッションを足す。既定 headless。
 * extraArgs は Chrome の追加の起動引数。statePath と chromiumImpl はテスト用の差し替え口。
 */
export async function launchContext({ headless = true, extraArgs = [], statePath = STATE_PATH, chromiumImpl = chromium } = {}) {
  // 会社の Windows PC では、ブラウザは OS のプロキシ設定で通るが、ctx.request (APIRequestContext) は
  // プロキシを見ずに出て通信フィルターの 503「ブロックされました」になる (2026-11-13 実測: 指定なし 503・指定あり 200)。
  // HTTPS_PROXY がある環境でだけ context に渡す。Mac には無いので挙動は変わらない。
  const proxyServer = process.env.HTTPS_PROXY || process.env.https_proxy;
  const noProxy = process.env.NO_PROXY || process.env.no_proxy;
  const proxy = proxyServer ? { proxy: { server: proxyServer, ...(noProxy ? { bypass: noProxy } : {}) } } : {};
  const opts = { headless, viewport: { width: 1440, height: 1000 }, userAgent: UA, args: ["--disable-blink-features=AutomationControlled", ...extraArgs], ...proxy };
  let context;
  try {
    context = await chromiumImpl.launchPersistentContext(PROFILE, { ...opts, channel: "chrome" });
  } catch {
    context = await chromiumImpl.launchPersistentContext(PROFILE, opts);
  }
  await restoreSavedSession(context, statePath);
  return context;
}

/** current_user API で urlname を取得。 */
export async function currentUrlname(ctx) {
  try {
    const page = ctx.pages().find((p) => new URL(p.url()).origin === 'https://note.com');
    if (page) return await page.evaluate(async () => {
      if (location.origin !== 'https://note.com') return null;
      const response = await fetch('/api/v2/current_user', { credentials: 'include' });
      if (!response.ok) return null;
      return (await response.json())?.data?.urlname ?? null;
    });
    const r = await ctx.request.get("https://note.com/api/v2/current_user", { headers: { "User-Agent": UA } });
    const d = (await r.json())?.data;
    return d && typeof d === "object" ? d.urlname ?? null : null;
  } catch { /* Browser TLS can use the OS trust store when APIRequestContext cannot. */ }
  const page = await ctx.newPage();
  try {
    await page.goto('https://note.com', { waitUntil: 'domcontentloaded', timeout: 30000 });
    return await page.evaluate(async () => {
      const response = await fetch('/api/v2/current_user', { credentials: 'include' });
      return response.ok ? (await response.json())?.data?.urlname ?? null : null;
    });
  } catch { return null; }
  finally { await page.close(); }
}

/**
 * account assert。期待 urlname (note-account.json の urlname、既定 stats47) と一致を確認。
 * 不一致・未ログインは Error を throw (呼び出し側で即中断)。
 */
export async function assertAccount(ctx) {
  const expected = readAccount().urlname || "stats47";
  const name = await currentUrlname(ctx);
  if (!name) throw new Error(`[note-session] 未ログイン (current_user 取得不可)。${SESSION_HELP}`);
  if (name !== expected) throw new Error(`[note-session] 別アカウント: ${name} (期待 ${expected})。取り違え防止のため中断`);
  return name;
}

/** 専用プロファイルを開いて stats47 を照合する。照合に落ちたらブラウザを閉じてから投げる (読むだけの調査・取得スクリプト用)。 */
export async function launchVerifiedContext(options) {
  const context = await launchContext(options);
  try {
    await assertAccount(context);
  } catch (error) {
    await context.close().catch(() => {});
    throw error;
  }
  return context;
}

/** Call only after closing the persistent context; cookies and local storage remain intact. */
export function pruneProfileCaches() {
  for (const directory of ["Default/Cache", "Default/Code Cache", "Default/GPUCache", "GraphiteDawnCache"]) {
    rmSync(join(PROFILE, directory), { recursive: true, force: true });
  }
}
