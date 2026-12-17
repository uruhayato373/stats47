#!/usr/bin/env tsx
/**
 * 送り箱の記事に、今の内容に合う背景があるかを判定して JSON を 1 行出す (読み取り専用)。
 * quality-gate.mjs が push 前に呼ぶ。判定の規則は lib/blog-background-status.ts。
 *
 *   npx tsx apps/web/scripts/check-blog-background.ts --article contents/blog/<slug>/article.md
 *
 * git の背景だけを見る。R2 の読み書きも認証情報も使わない。
 */
import { readFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import {
  decideBlogBackgroundStatus,
  resolveGitBackgroundSource,
} from './lib/blog-background-status';
import {
  deriveOgpFromFrontmatter,
  parseFrontmatter,
} from './lib/blog-thumbnail-render';

const PROJECT_ROOT = join(import.meta.dirname ?? __dirname, '../../..');

async function main(): Promise<void> {
  const index = process.argv.indexOf('--article');
  const articleArg = index === -1 ? undefined : process.argv[index + 1];
  if (!articleArg) {
    console.error('usage: check-blog-background.ts --article <path/to/article.md>');
    process.exit(2);
  }
  const markdown = readFileSync(articleArg, 'utf8');
  const slug = basename(dirname(articleArg));
  const articlePath = relative(PROJECT_ROOT, articleArg) || articleArg;
  const derived = deriveOgpFromFrontmatter(parseFrontmatter(markdown));
  if (!derived) {
    console.log(JSON.stringify({ slug, kind: 'missing', ok: false, message: 'frontmatter の title がありません' }));
    return;
  }
  // 公開時と同じく、記事固有背景と旧カタログは画像の形式・寸法まで検証して使う。壊れていれば例外になる
  const gitSource = await resolveGitBackgroundSource(PROJECT_ROOT, slug, markdown);
  const status = decideBlogBackgroundStatus({
    slug,
    articlePath,
    gitBackground: gitSource?.kind ?? null,
  });
  console.log(JSON.stringify({ slug, ...status }));
}

main().catch((error) => {
  console.log(
    JSON.stringify({
      kind: 'missing',
      ok: false,
      message: `背景を検証できません: ${error instanceof Error ? error.message : String(error)}`,
    })
  );
});
