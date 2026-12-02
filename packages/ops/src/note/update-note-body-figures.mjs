#!/usr/bin/env node
/**
 * 公開済みの無料ランキング記事の本文 3 枚だけを、共通の型の画像へ差し替える。
 *
 * エディタで画像を入れ直すと位置がずれ (ins_img の既知の不具合)、本文全体の更新はカードやタグを巻き込むので、
 * 公開版の本文 HTML の <img> だけを置き換えて公開 PUT に差し込む。文章・カード・タグ・カバーは変えない。
 * 有料記事は対象にしない (止める)。正典: .claude/rules/note-image-assets.md
 *
 *   node .claude/scripts/note/update-note-body-figures.mjs --key a-maximum-temperature            # dry-run
 *   node .claude/scripts/note/update-note-body-figures.mjs --key a-maximum-temperature --commit   # 更新 + 公開版の検証
 *   node .claude/scripts/note/update-note-body-figures.mjs --keys k1,k2 [--commit]               # ランキング記事を順に処理
 *   node .claude/scripts/note/update-note-body-figures.mjs --plan <plan.json> [--commit]         # 指定した画像だけ差し替える
 *
 * --plan の形: { "articles": [ { "key", "replacements": [ { "oldSrc": "https://assets.st-note.com/img/..png", "file": "<png>" } ] } ] }
 * oldSrc (query を除く) が本文の figure の img とちょうど 1 件一致しなければその記事で止める。載せていない画像は 1 バイトも変えない。
 * 複数記事は順に処理し、最初の失敗で止めて完了分を表示する。--commit のたびに data/note/figure-updates/<key>.json へ
 * 旧→新 URL を追記する (戻すための記録)。
 *
 * dry-run はログインせず、画像を .local/note-figure-update/<key>/ に作って変更箇所を表示する。
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { R2_PUBLIC_BASE_URL } from '../../../types/mirror/site-config.cjs';
import { findLedgerArticle, readArticleLedger } from './article-ledger.mjs';
import { fetchNoteDetail } from './cover-storage.mjs';
import { datasetDir } from '../../../../config/datasets.mjs';
import { assertDatasetShape } from '../datasets/dataset-shape.mjs';
import { NOTE_RANKING_IMAGES } from './lib/note-render-spec.mjs';
import { assertAccount, launchContext } from './lib/note-session.mjs';
import { fetchOwnerNote, noteKeyFromUrl, pngSize, publishEditedBody, uploadImage } from './patch-note-paid-landing.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const R2 = process.env.R2_PUBLIC_FETCH_URL || R2_PUBLIC_BASE_URL;
/** note の本文の画像の表示幅 */
const BODY_WIDTH = 620;

const IMAGE_FIGURE = /<figure\b[^>]*>\s*<img\b[^>]*>[\s\S]*?<\/figure>/g;

/** 本文の画像 figure の src を、順番どおりに新しい画像へ置き換える。数が合わなければ止める (純粋関数) */
export function swapFigureImages(body, images) {
  const figures = body.match(IMAGE_FIGURE) ?? [];
  if (figures.length !== images.length) throw new Error(`本文の画像が ${figures.length} 枚で、差し替える画像は ${images.length} 枚`);
  let index = 0;
  return body.replace(IMAGE_FIGURE, (figure) => {
    const { url, width, height } = images[index++];
    return figure.replace(/<img\b[^>]*>/, (img) => img
      .replace(/src="[^"]*"/, `src="${url}"`)
      .replace(/width="\d+"/, `width="${BODY_WIDTH}"`)
      .replace(/height="\d+"/, `height="${Math.round(BODY_WIDTH * height / width)}"`));
  });
}

const stripQuery = (src) => String(src).split('?')[0];
const imgSrc = (figure) => /<img\b[^>]*\bsrc="([^"]*)"/.exec(figure)?.[1];

/**
 * 画像の参照を除いて本文が同じか。文章やカードが変わっていないことの検査。
 * removedSrcs (query を除く) を渡すと、その src の画像 figure だけが after から無くなっていてよい (それ以外の欠落は不一致)
 */
export function sameExceptImages(before, after, { removedSrcs = [] } = {}) {
  const blank = (html) => html.replace(/<img\b[^>]*>/g, '<img>');
  const gone = new Set(removedSrcs.map(stripQuery));
  const expected = gone.size === 0 ? before : before.replace(IMAGE_FIGURE, (figure) => (gone.has(stripQuery(imgSrc(figure) ?? '')) ? '' : figure));
  return blank(expected) === blank(after);
}
const figureImgs = (body) => (body.match(IMAGE_FIGURE) ?? []).map((figure) => imgSrc(figure) ?? '');

/**
 * 指定した src (query を除く) の画像だけを差し替える。各 oldSrc は本文の figure の img とちょうど 1 件一致しなければ止める (純粋関数)
 * @param {string} body
 * remove: true の指定はその figure ごと本文から消す (url/width/height は不要)
 * @param {{oldSrc: string, url?: string, width?: number, height?: number, remove?: boolean}[]} replacements
 */
export function swapSelectedFigureImages(body, replacements) {
  const srcs = figureImgs(body).map(stripQuery);
  const seen = new Set();
  for (const { oldSrc } of replacements) {
    const want = stripQuery(oldSrc);
    if (seen.has(want)) throw new Error(`oldSrc が重複している: ${want}`);
    seen.add(want);
    const hits = srcs.filter((src) => src === want).length;
    if (hits === 0) throw new Error(`oldSrc が本文に無い: ${want}`);
    if (hits > 1) throw new Error(`oldSrc が本文に ${hits} 件ある: ${want}`);
  }
  const bySrc = new Map(replacements.map((r) => [stripQuery(r.oldSrc), r]));
  return body.replace(IMAGE_FIGURE, (figure) => {
    const current = imgSrc(figure);
    const r = current === undefined ? undefined : bySrc.get(stripQuery(current));
    if (!r) return figure;
    if (r.remove) return '';
    return figure.replace(/<img\b[^>]*>/, (img) => img
      .replace(/src="[^"]*"/, `src="${r.url}"`)
      .replace(/width="\d+"/, `width="${BODY_WIDTH}"`)
      .replace(/height="\d+"/, `height="${Math.round(BODY_WIDTH * r.height / r.width)}"`));
  });
}

/** 差し替えの記録の 1 件を作る (純粋関数)。images = [{oldSrc,newSrc,file,sha256,width,height}] */
export function buildUpdateEntry({ key, noteUrl, at, images, checks }) {
  return { key, noteUrl, at, images, checks };
}

/** 記録へ 1 件追記する。既存の記録は消さない。形は台帳の Schema で確かめてから書く */
export function appendUpdateRecord(entry, { root = ROOT } = {}) {
  const file = path.join(root, datasetDir('note.figure-updates'), `${entry.key}.json`);
  const doc = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { key: entry.key, updates: [] };
  doc.updates.push({ at: entry.at, noteUrl: entry.noteUrl, images: entry.images, checks: entry.checks });
  assertDatasetShape('note.figure-updates', doc);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(doc, null, 2)}\n`);
  return file;
}

/** --plan の JSON を読んで形を確かめる。file は絶対か repo ルート相対 */
export function readPlan(planPath) {
  const plan = JSON.parse(fs.readFileSync(path.resolve(planPath), 'utf8'));
  if (!Array.isArray(plan.articles) || plan.articles.length === 0) throw new Error('plan.articles が空');
  return plan.articles.map((a) => {
    if (!a.key || !Array.isArray(a.replacements) || a.replacements.length === 0) throw new Error(`plan: ${a.key ?? '?'} の replacements が空`);
    return {
      key: a.key,
      replacements: a.replacements.map((r) => {
        if (!r.oldSrc) throw new Error(`plan: ${a.key} の oldSrc が欠けている`);
        // file: null は「その画像の figure を本文から消す」
        if (r.file === null) return { oldSrc: r.oldSrc, file: null };
        if (!r.file) throw new Error(`plan: ${a.key} の file が欠けている (消すなら null)`);
        const file = path.resolve(ROOT, r.file);
        if (!fs.existsSync(file)) throw new Error(`plan: ${a.key} の画像が無い ${file}`);
        return { oldSrc: r.oldSrc, file };
      }),
    };
  });
}

async function buildImages(article, dir, rankingImagesScript) {
  const res = await fetch(`${R2}/${article.r2Path}/chart-data.json`);
  if (!res.ok) throw new Error(`${article.key}: chart-data.json が無い (HTTP ${res.status})`);
  fs.mkdirSync(dir, { recursive: true });
  const input = path.join(dir, 'chart-data.json');
  fs.writeFileSync(input, await res.text());
  execFileSync(process.execPath, [path.join(ROOT, 'node_modules/tsx/dist/cli.mjs'), path.join(ROOT, rankingImagesScript), '--chart-data', input, '--out', dir], { cwd: ROOT, stdio: 'inherit' });
  return NOTE_RANKING_IMAGES.map((image) => path.join(dir, path.basename(image.file)));
}

/** 1 記事を処理する。job = { key, files, oldSrcs? }。oldSrcs があれば選択差し替え、無ければ本文の画像を順に全部差し替える */
async function updateOne(job, commit) {
  const { key, files, oldSrcs } = job;
  const article = findLedgerArticle(readArticleLedger(), key);
  if (article.isPaid) throw new Error(`${key}: 有料記事は対象にしない`);
  const noteKey = noteKeyFromUrl(article.noteUrl);
  // files[i] === null は、その画像の figure を消す指定 (oldSrcs 必須)
  if (files.some((file) => file === null) && !oldSrcs) throw new Error(`${key}: 画像を消す指定には oldSrc が要る`);
  const sizes = files.map((file) => (file === null ? null : pngSize(fs.readFileSync(file))));
  const removedSrcs = oldSrcs ? oldSrcs.filter((_, i) => files[i] === null) : [];
  const before = await fetchNoteDetail(noteKey);
  const body = String(before.body ?? '');
  if (before.user?.urlname !== 'stats47' || before.status !== 'published') throw new Error(`${key}: 帰属か公開状態が不正`);
  const swap = (images) => (oldSrcs
    ? swapSelectedFigureImages(body, oldSrcs.map((oldSrc, i) => (files[i] === null ? { oldSrc, remove: true } : { oldSrc, ...images[i] })))
    : swapFigureImages(body, images));
  const preview = swap(files.map((file, i) => (file === null ? null : { url: `new:${path.basename(file)}`, ...sizes[i] })));
  if (!sameExceptImages(body, preview, { removedSrcs })) throw new Error(`${key}: 画像以外が変わる`);
  console.log(`${key}: ${article.noteUrl}`);
  console.log(`本文 ${body.length} 字 / 画像 ${files.length - removedSrcs.length} 枚を差し替え・${removedSrcs.length} 枚を削除する / カバー・タグ ${(before.hashtag_notes ?? []).length} 件・価格 ${before.price} は変えない`);
  const olds = oldSrcs ?? figureImgs(body);
  files.forEach((file, i) => console.log(file === null
    ? `  ${i + 1}. ${olds[i]}\n     → 削除 (figure ごと)`
    : `  ${i + 1}. ${olds[i]}\n     → ${path.basename(file)} ${sizes[i].width}×${sizes[i].height}`));
  if (!commit) {
    console.log('dry-run: note は変えていない');
    return;
  }
  const ctx = await launchContext({ headless: true });
  try {
    console.log(`account gate: ${await assertAccount(ctx)}`);
    const published = await fetchOwnerNote(ctx, noteKey);
    if (published.has_draft) throw new Error(`${key}: 未公開の下書きがあるので止める`);
    if (String(published.body ?? '') !== body) throw new Error(`${key}: 所有者 API と公開 API の本文が違う`);
    const uploaded = [];
    for (const file of files) {
      if (file === null) { uploaded.push(null); continue; }
      const { uploadedUrl, width, height } = await uploadImage(ctx, file);
      uploaded.push({ url: uploadedUrl, width, height });
    }
    const placed = uploaded.filter(Boolean);
    const next = swap(uploaded);
    await publishEditedBody(ctx, noteKey, published, { freeBody: next, payBody: null, separator: published.separator ?? null });
    let after;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      await new Promise((done) => setTimeout(done, 1500));
      after = await fetchNoteDetail(noteKey);
      if (placed.every((image) => String(after.body ?? '').includes(image.url))) break;
    }
    const checks = {
      images: placed.every((image) => String(after.body ?? '').includes(image.url))
        && removedSrcs.every((src) => !String(after.body ?? '').includes(stripQuery(src))),
      textUnchanged: sameExceptImages(body, String(after.body ?? ''), { removedSrcs }),
      hashtags: (after.hashtag_notes ?? []).length === (before.hashtag_notes ?? []).length,
      published: after.status === 'published',
    };
    // 公開した以上、検証の成否にかかわらず記録を残す (どの画像へ変わったかを戻せるように)
    const entry = buildUpdateEntry({
      key, noteUrl: article.noteUrl, at: new Date().toISOString(),
      // 削除は newSrc/file を 'removed'、sha256 を旧 src の SHA-256、寸法を 1×1 とする (記録の Schema を変えないための約束)
      images: files.map((file, i) => (file === null
        ? { oldSrc: olds[i], newSrc: 'removed', file: 'removed', sha256: createHash('sha256').update(olds[i]).digest('hex'), width: 1, height: 1 }
        : {
          oldSrc: olds[i], newSrc: uploaded[i].url, file: path.relative(ROOT, file),
          sha256: createHash('sha256').update(fs.readFileSync(file)).digest('hex'), width: uploaded[i].width, height: uploaded[i].height,
        })),
      checks,
    });
    console.log(`記録: ${path.relative(ROOT, appendUpdateRecord(entry))}`);
    const failed = Object.entries(checks).filter(([, ok]) => !ok).map(([name]) => name);
    if (failed.length) throw new Error(`${key}: 公開版の検証に失敗 ${failed.join(',')}`);
    console.log(`${key}: UPDATED ${JSON.stringify(checks)}`);
  } finally {
    await ctx.close();
  }
}

/**
 * @param {string[]} argv
 * @param {{rankingImagesScript: string}} paths
 *   rankingImagesScript = 図を作る CLI の、リポジトリのルートからのパス (.claude に残る入口が渡す)
 */
export async function main(argv, { rankingImagesScript }) {
  const arg = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : null);
  const commit = argv.includes('--commit');
  const planPath = arg('--plan');
  const keys = arg('--keys') ? arg('--keys').split(',').map((k) => k.trim()).filter(Boolean) : arg('--key') ? [arg('--key')] : [];
  if (planPath && keys.length) throw new Error('--plan と --key/--keys は同時に使えない');
  if (!planPath && !keys.length) throw new Error('--key <記事キー> / --keys k1,k2 / --plan <json> のどれかが要る');
  const done = [];
  try {
    if (planPath) {
      for (const a of readPlan(planPath)) {
        await updateOne({ key: a.key, files: a.replacements.map((r) => r.file), oldSrcs: a.replacements.map((r) => r.oldSrc) }, commit);
        done.push(a.key);
      }
    } else {
      for (const key of keys) {
        const article = findLedgerArticle(readArticleLedger(), key);
        if (article.isPaid) throw new Error(`${key}: 有料記事は対象にしない`);
        const files = await buildImages(article, path.join(ROOT, '.local/note-figure-update', key), rankingImagesScript);
        await updateOne({ key, files }, commit);
        done.push(key);
      }
    }
  } catch (error) {
    if (done.length) console.error(`完了: ${done.join(', ')} / 失敗で停止`);
    throw error;
  }
  if (done.length > 1) console.log(`完了 ${done.length} 件: ${done.join(', ')}`);
}
