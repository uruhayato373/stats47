/**
 * note に保存済みの無料記事の下書きを 1 本だけ公開する。
 *
 * 既定は確認だけ: R2 の原稿と下書きを照合し、公開設定の画面まで開いて止まる (「投稿する」は押さない)。
 * --commit を付けたときだけ公開し、未ログインの読者に見える内容を照合してから記事台帳と表紙台帳に記録する。
 *
 * - タグは原稿の hashtags.txt (重要な順の 99 個) の先頭から、note の上限の 30 個を送信内容に入れる。
 * - 送信内容の題名・価格・本文が下書きと違えば、note へ届く前に止める。
 * - 「投稿する」は 1 回しか押さない。結果が分からないときは note の状態を読み、押し直さない。
 * - すでに公開済みなら押さずに照合と記録だけを行う (記録の途中で落ちたときのやり直し)。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { chromium } from 'playwright';
import { LEDGER_ROOT, findLedgerArticle, readArticleLedger, updateArticleLedger } from './article-ledger.mjs';
import { createArticleStores, loadArticleFiles } from './article-store.mjs';
import { recordCoverObservation, updateCoverLedger } from './cover-assets.mjs';
import { cardEntries, noteRequest } from './lib/native-cards.mjs';
import { NOTE_HASHTAG_LIMIT, validateHashtags } from './lib/note-hashtags.mjs';
import { assertAccount, launchVerifiedContext, readAccount } from './lib/note-session.mjs';

export const NOTE_KEY = /^n[0-9a-f]{12}$/;
const LOCK = path.join(os.tmpdir(), 'stats47-note-browser.lock');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const squash = (text) => String(text ?? '').replace(/[\s\u200b]+/g, '');
const tagKey = (tag) => `#${String(tag).replace(/^#/, '')}`.normalize('NFKC').toLowerCase();

/** 原稿 (Markdown) から、note の本文にあるはずの文字・リンクカード・画像の数を取り出す。 */
export function expectedContent(markdown) {
  const lines = markdown.replace(/^---\n[\s\S]*?\n---\n/, '').split('\n');
  const text = [], cards = [];
  let images = 0;
  for (const raw of lines) {
    const line = raw.trim();
    if (/^!\[[^\]]*\]\([^)]+\)$/.test(line)) images += 1;
    else if (/^https?:\/\/\S+$/.test(line)) cards.push(line);
    else text.push(line.replace(/^#{1,3}\s+/, '').replace(/^(?:[-*]|\d+\.)\s+/, '').replace(/^>\s?/, '').replace(/\*\*/g, ''));
  }
  return { text: squash(text.join('')), cards, images };
}

/** note の本文 HTML から同じ 3 つを取り出す。引用も figure なので、文字は残し、カードと画像の figure だけ除く。 */
export function bodyContent(html) {
  const $ = cheerio.load(html || '');
  const cards = cardEntries(html).map((card) => card.url);
  const pictures = $('figure:not([embedded-service])').filter((_, element) => $(element).find('img').length > 0);
  const images = pictures.length;
  pictures.remove();
  $('figure[embedded-service]').remove();
  return { text: squash($('body').text()), cards, images };
}

export function contentDifferences(expected, actual) {
  const errors = [];
  if (expected.text !== actual.text) {
    let at = 0;
    while (at < expected.text.length && expected.text[at] === actual.text[at]) at += 1;
    const near = (text) => text.slice(Math.max(0, at - 10), at + 30);
    errors.push(`本文が原稿と違う (原稿「${near(expected.text)}」/ note「${near(actual.text)}」)`);
  }
  if (JSON.stringify(expected.cards) !== JSON.stringify(actual.cards)) errors.push(`リンクカードが原稿と違う (原稿 ${expected.cards.length} / note ${actual.cards.length})`);
  if (expected.images !== actual.images) errors.push(`画像の数が原稿と違う (原稿 ${expected.images} / note ${actual.images})`);
  return errors;
}

export function tagDifferences(expected, note) {
  const want = new Set(expected.map(tagKey));
  const got = new Set((note.hashtag_notes || []).map((entry) => entry.hashtag?.name).filter(Boolean).map(tagKey));
  const missing = [...want].filter((tag) => !got.has(tag)), extra = [...got].filter((tag) => !want.has(tag));
  return missing.length || extra.length ? [`タグが違う (足りない ${missing.join(' ') || 'なし'} / 余分 ${extra.join(' ') || 'なし'})`] : [];
}

/** この道具で公開してよい記事か。有料・会員向け・原稿が未保存・記録済みの別 URL は止める。 */
export function assertPublishable(article, noteKey) {
  if (!NOTE_KEY.test(noteKey ?? '')) throw Error('--note に下書きの番号 (n と 16 進 12 桁) を指定してください');
  if (article.isPaid || Number(article.priceJpy || 0) > 0) throw Error(`${article.key}: 有料記事はこの道具で公開しない`);
  if (article.vertical !== 'stats47-note') throw Error(`${article.key}: 無料の一般記事ではない (${article.vertical})`);
  if (article.body.store !== 'r2-public' || !article.body.manifest) throw Error(`${article.key}: 原稿が公開 R2 に保存されていない`);
  if (article.noteUrl && !article.noteUrl.endsWith(`/n/${noteKey}`)) throw Error(`${article.key}: 台帳に別の公開 URL がある (${article.noteUrl})`);
}

/** 下書き・公開版に共通の照合。どちらの API 応答も同じ形で返る。 */
export function noteDifferences(note, { title, expected, account = 'stats47' }) {
  const errors = [];
  if (note.user?.urlname !== account) errors.push(`アカウントが違う (${note.user?.urlname})`);
  if (note.name !== title) errors.push(`題名が違う (note「${note.name}」)`);
  if (Number(note.price || 0) !== 0) errors.push(`価格が付いている (${note.price})`);
  if (note.is_limited || note.separator) errors.push('公開範囲が限定されている');
  if (!note.eyecatch) errors.push('表紙がない');
  return [...errors, ...contentDifferences(expected, bodyContent(note.body))];
}

/** エディタが送ろうとしている内容を検め、タグだけを差し替えて返す。違いがあれば投げる (呼び出し側は送らない)。 */
export function publishPayload(payload, { title, expected, tags }) {
  const errors = [];
  if (payload.name !== title) errors.push(`題名が違う (「${payload.name}」)`);
  if (Number(payload.price || 0) !== 0) errors.push(`価格が付いている (${payload.price})`);
  if (payload.separator) errors.push('試し読みの境界がある');
  if (payload.pay_body) errors.push('有料部分の本文がある');
  if (payload.exclude_from_creator_top) errors.push('クリエイターページに表示しない設定になっている');
  errors.push(...contentDifferences(expected, bodyContent(payload.free_body)));
  if (errors.length) throw Error(`送信内容を止めた: ${errors.join(' / ')}`);
  return { ...payload, hashtags: tags };
}

/** 公開設定の画面を開き、無料・表示ありになっていることを確かめる。ボタンは押さない。 */
async function openSettings(context, url, button) {
  const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.locator('[contenteditable="true"][role="textbox"]').first().waitFor({ timeout: 40000 });
    await wait(2500);
    await page.getByRole('button', { name: '公開に進む' }).click({ timeout: 15000 });
    await page.locator('[placeholder="ハッシュタグを追加する"]').waitFor({ timeout: 20000 });
    const submit = page.getByRole('button', { name: button, exact: true });
    await submit.waitFor({ timeout: 15000 });
    if (!await submit.isEnabled()) throw Error(`「${button}」が押せない状態`);
    if (!await page.locator('input#free').isChecked()) throw Error('記事タイプが無料になっていない');
    return { page, submit };
  } catch (error) { await page.close(); throw error; }
}

/** 送信を 1 回だけ通す。戻り値の sent は note へ届けたかどうか (届けた後の失敗は、呼び出し側が note の状態で判断する)。 */
export async function submitOnce(page, submit, noteId, spec) {
  let sent = false, blocked = null;
  await page.route('**/api/v1/text_notes/**', async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();
    try {
      if (sent) throw Error('2 回目の送信を止めた');
      if (!new URL(route.request().url()).pathname.endsWith(`/text_notes/${noteId}`)) throw Error('別の記事への送信を止めた');
      const payload = publishPayload(route.request().postDataJSON(), spec);
      sent = true;
      return await route.continue({ postData: JSON.stringify(payload) });
    } catch (error) {
      blocked = error;
      return route.fulfill({ status: 409, contentType: 'application/json', body: '{"error":"stats47 publish guard"}' });
    }
  });
  const response = page.waitForResponse((item) => item.request().method() === 'PUT'
    && new URL(item.url()).pathname.endsWith(`/text_notes/${noteId}`), { timeout: 45000 }).catch((error) => error);
  await submit.click();
  const result = await response;
  if (blocked && !sent) throw blocked;
  if (result instanceof Error) return { sent, status: null };
  // 拒否の理由は note の応答本文にしか無い (HTTP の番号だけでは直せない)
  return { sent, status: result.status(), ...(result.status() >= 400 ? { reason: (await result.text().catch(() => '')).slice(0, 400) } : {}) };
}

/** 未ログインの読者として読む。公開前は 404 なので null。 */
export async function readPublic(noteKey, fetchImpl = fetch) {
  const response = await fetchImpl(`https://note.com/api/v3/notes/${noteKey}?ts=${Date.now()}`);
  if (response.status === 404) return null;
  if (!response.ok) throw Error(`note の公開 API が HTTP ${response.status}`);
  return (await response.json()).data;
}

async function waitPublic(noteKey, accept, attempts = 8) {
  let note = null;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    note = await readPublic(noteKey).catch(() => note);
    if (note && accept(note)) return note;
    if (attempt < attempts) await wait(attempt * 700);
  }
  return note;
}

export const jstDate = (iso) => new Date(Date.parse(iso) + 9 * 3600 * 1000).toISOString().slice(0, 10);

/** 公開を記事台帳と表紙台帳に書く。表紙台帳は記事台帳と同じ URL を持つ決まりなので、必ず両方を書く。 */
export async function recordPublication(key, note, { root = LEDGER_ROOT, observedAt = new Date().toISOString() } = {}) {
  const noteUrl = `https://note.com/${note.user.urlname}/n/${note.key}`;
  updateArticleLedger((ledger) => Object.assign(findLedgerArticle(ledger, key),
    { status: 'published', noteUrl, publishedAt: jstDate(note.publish_at), publicationVerifiedAt: observedAt }), root);
  await updateCoverLedger((ledger) => {
    const row = ledger.articles.find((article) => article.articleKey === key);
    if (!row) throw Error(`表紙台帳に無い: ${key}`);
    row.noteUrl = noteUrl;
    recordCoverObservation(ledger, { key, noteUrl, status: 'configured', url: note.eyecatch, observedAt });
  }, root);
  return noteUrl;
}

function acquireLock() {
  try { fs.mkdirSync(LOCK); } catch {
    const pid = Number(fs.existsSync(path.join(LOCK, 'pid')) ? fs.readFileSync(path.join(LOCK, 'pid'), 'utf8') : NaN);
    let alive = true;
    try { if (pid > 0) process.kill(pid, 0); } catch (error) { alive = error.code !== 'ESRCH'; }
    if (alive) throw Error(`note のブラウザは別の操作が使用中です (${LOCK})`);
    fs.rmSync(LOCK, { recursive: true });
    fs.mkdirSync(LOCK);
  }
  fs.writeFileSync(path.join(LOCK, 'pid'), `${process.pid}\n`);
  return () => fs.rmSync(LOCK, { recursive: true, force: true });
}

/** launch-note-cdp.mjs の口があればそこへつなぎ、無ければ専用プロファイルを開く。どちらもアカウントを照合する。 */
async function openContext() {
  if (!process.env.NOTE_BU_CDP) {
    const context = await launchVerifiedContext({ headless: false });
    return { context, close: () => context.close() };
  }
  const browser = await chromium.connectOverCDP(process.env.NOTE_BU_CDP);
  const context = browser.contexts()[0];
  await assertAccount(context);
  return { context, close: () => browser.close() };
}

export function parseArgs(argv) {
  const options = { commit: false };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--commit') options.commit = true;
    else if (argv[i] === '--key' || argv[i] === '--note') options[argv[i].slice(2)] = argv[i += 1];
    else throw Error(`知らない引数: ${argv[i]}`);
  }
  if (!options.key || !options.note) throw Error('使い方: publish-draft.mjs --key <記事キー> --note <下書きの番号> [--commit]');
  return options;
}

export async function main(argv) {
  const { key, note: noteKey, commit } = parseArgs(argv);
  const article = findLedgerArticle(readArticleLedger(), key);
  assertPublishable(article, noteKey);
  const files = await loadArticleFiles(article, createArticleStores(article));
  const read = (name) => {
    const file = files.find((entry) => entry.name === name);
    if (!file) throw Error(`${key}: R2 に ${name} がない`);
    return Buffer.from(file.bytes).toString('utf8');
  };
  const markdown = read('draft.md');
  const pool = read('hashtags.txt').split(/\s+/).filter(Boolean);
  const tagCheck = validateHashtags(pool, { title: article.title, text: markdown });
  if (!tagCheck.ok) throw Error(`${key}: タグが基準を満たさない: ${tagCheck.errors.join('; ')}`);
  const tags = pool.slice(0, NOTE_HASHTAG_LIMIT);
  const spec = { title: article.title, expected: expectedContent(markdown), tags, account: readAccount().urlname || 'stats47' };

  const release = acquireLock();
  let session;
  try {
    session = await openContext();
    let live = await readPublic(noteKey);
    if (!live) {
      const api = await session.context.newPage();
      let draft;
      const loadDraft = () => noteRequest(api, `/api/v3/notes/${noteKey}?draft=true&draft_reedit=false`);
      try {
        await api.goto('https://note.com/robots.txt');
        draft = await loadDraft();
        if (draft.status !== 'draft') throw Error(`下書きではない (${draft.status})`);
        const errors = noteDifferences(draft, spec);
        if (errors.length) throw Error(`下書きが原稿と違うので公開しない: ${errors.join(' / ')}\n  note 側で直したなら、同じ直しを原稿に入れて R2 へ保存し直す (npm run note:article -- save ${key})`);
        const { page, submit } = await openSettings(session.context, `https://editor.note.com/notes/${noteKey}/edit/`, '投稿する');
        try {
          const shot = path.join(os.tmpdir(), `note-publish-${key}.png`);
          await page.screenshot({ path: shot });
          console.log(`照合済み: ${article.title}\n  本文 ${spec.expected.text.length} 字・カード ${spec.expected.cards.length}・画像 ${spec.expected.images}・タグ ${tags.length}\n  公開設定の画面: ${shot}`);
          if (!commit) { console.log('確認だけで終了 (公開していない)。公開するときは --commit を付ける'); return; }
          const result = await submitOnce(page, submit, draft.id, spec);
          console.log(`送信: ${result.sent ? '1 回' : 'なし'} / HTTP ${result.status ?? '応答なし'}${result.reason ? ` / note の応答: ${result.reason}` : ''}`);
          live = await waitPublic(noteKey, (note) => note.status === 'published');
        } finally { await page.close(); }
      } finally { await api.close(); }
      if (live?.status !== 'published') throw Error('公開を確認できない。押し直さず、note の記事一覧で状態を確かめてから同じコマンドをやり直す');
    } else if (!commit) { console.log(`すでに公開済み: https://note.com/${spec.account}/n/${noteKey} (--commit で照合と記録だけを行う)`); return; }

    // 新規公開では、画面に出るタグだけが採用されることがある。そのときは同じ本文のまま 1 回だけ更新する
    // (失敗しても公開は済んでいるので、記録まで進んでから違いを報告する)
    if (tagDifferences(tags, live).length) {
      try {
        const { page, submit } = await openSettings(session.context, `https://editor.note.com/notes/${noteKey}/edit?draft_reedit=true`, '更新する');
        try { await submitOnce(page, submit, live.id, spec); } finally { await page.close(); }
        live = await waitPublic(noteKey, (note) => !tagDifferences(tags, note).length) ?? live;
      } catch (error) { console.error(`タグの入れ直しに失敗: ${error.message}`); }
    }
    const noteUrl = await recordPublication(key, live);
    const errors = [...noteDifferences(live, spec), ...tagDifferences(tags, live)];
    const status = (await fetch(noteUrl)).status;
    if (status !== 200) errors.push(`記事のページが HTTP ${status}`);
    console.log(`公開: ${noteUrl} (${jstDate(live.publish_at)})\n台帳に記録した。続けて: npx tsx .claude/scripts/note/catalog/generate-note-catalog.ts --apply`);
    if (errors.length) throw Error(`公開はできたが、照合で違いが出た: ${errors.join(' / ')}`);
    console.log(`照合: 題名・本文・表紙・カード・画像・タグ ${tags.length} 個が一致。未ログインで HTTP 200`);
  } finally {
    await session?.close().catch(() => {});
    release();
  }
}
