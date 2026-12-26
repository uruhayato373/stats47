#!/usr/bin/env node
/**
 * 下書き (contents/blog/<slug>/article.md) を公開中の本文と比べ、改稿で消えたものを出す。
 * 年の更新で本文が検査の下限まで縮み、今も正しい節が消えても quality-gate は通る (2026-12-26 の 124 本で 55 本)。
 * 題・説明の数字が本文に無いもの (古い順位が題に残る) も出す。同じ 124 本で 19 本。
 * 出すのは候補だけで、消したことの良し悪しは blog-critic が読む。書き込みはしない。
 *
 *   npm run blog:compare-published -- [slug ...] [--json]
 *   slug を省くと published: false の下書きすべて。候補が 1 本でもあれば終了コード 1、本文を取れなければ 2。
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { R2_PUBLIC_BASE_URL } = createRequire(import.meta.url)('../../../types/mirror/site-config.cjs');

/** 本文がこの割合を下回ったら、消えたリンクが無くても候補にする */
export const SHRINK_RATIO = 0.6;

const bodyOf = (text) => text.replace(/^---\n[\s\S]*?\n---\n/, '');
const lengthOf = (body) =>
  body.replace(/!\[[^\]]*\]\([^)]*\)|\]\([^)]*\)|<[^>]+>|\s/g, '').length;
const linksOf = (body) => new Set([...body.matchAll(/\/(?:ranking|blog)\/[a-z0-9-]+/g)].map((m) => m[0]));

const numbersOf = (text) => [...text.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => m[0].replaceAll(',', ''));

/** 題・説明にあって本文に無い数字。値を更新した本文に、古い順位や値の題が残る誤りの候補 (47 は都道府県の数なので除く) */
export function headlineOnlyNumbers(draft) {
  const front = draft.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
  const inBody = new Set(numbersOf(bodyOf(draft)));
  const headline = [...front.matchAll(/^(?:title|seoTitle|subtitle|description):(.*)$/gm)].map((m) => m[1]).join(' ');
  return [...new Set(numbersOf(headline))].filter((n) => n !== '47' && !inBody.has(n));
}

export function compareArticle(published, draft) {
  const [before, after] = [bodyOf(published), bodyOf(draft)];
  const ratio = lengthOf(after) / Math.max(1, lengthOf(before));
  const kept = linksOf(after);
  const lostLinks = [...linksOf(before)].filter((link) => !kept.has(link)).sort();
  const headlineOnly = headlineOnlyNumbers(draft);
  const review = ratio < SHRINK_RATIO || lostLinks.length > 0 || headlineOnly.length > 0;
  return { ratio: Math.round(ratio * 100) / 100, lostLinks, headlineOnly, review };
}

async function main(argv) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../contents/blog');
  const draftOf = (slug) => fs.readFileSync(path.join(root, slug, 'article.md'), 'utf8');
  const named = argv.filter((a) => !a.startsWith('--'));
  const slugs = named.length ? named : fs.readdirSync(root).filter((slug) =>
    fs.existsSync(path.join(root, slug, 'article.md')) && /^published: false$/m.test(draftOf(slug)));
  const base = process.env.R2_PUBLIC_FETCH_URL || R2_PUBLIC_BASE_URL;
  const rows = [];
  let failed = 0;
  const queue = [...slugs];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let slug = queue.shift(); slug; slug = queue.shift()) {
      try {
        const response = await fetch(`${base}/app/blog/${slug}/article.md`, { signal: AbortSignal.timeout(30_000) });
        if (response.status === 404) { rows.push({ slug, unpublished: true }); continue; }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        rows.push({ slug, ...compareArticle(await response.text(), draftOf(slug)) });
      } catch (error) {
        failed += 1;
        console.error(`取得できない: ${slug} (${error.message})`);
      }
    }
  }));
  const review = rows.filter((r) => r.review).sort((a, b) => a.ratio - b.ratio);
  if (argv.includes('--json')) console.log(JSON.stringify({ drafts: slugs.length, failed, rows }, null, 1));
  else {
    for (const r of review) console.log(`${r.slug}\t本文 ${Math.round(r.ratio * 100)}%\t消えたリンク ${r.lostLinks.join(' ') || 'なし'}\t本文に無い題の数字 ${r.headlineOnly.join(' ') || 'なし'}`);
    console.log(`下書き ${slugs.length} 本: 読み比べが要る ${review.length} / 新規 ${rows.filter((r) => r.unpublished).length} / 取得失敗 ${failed}`);
  }
  return failed ? 2 : review.length ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exitCode = await main(process.argv.slice(2));
