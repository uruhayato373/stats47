/**
 * quality-gate の引数 (slug) から検査する記事を決める。
 *
 * 公開の段 (publish-blog.yml) は下書きを .local/r2/app/blog/<slug>/ へ写して slug で呼ぶ。手元ではそこに
 * 古い写しが残ることがあり、下書き (contents/blog/<slug>) の review.md の PASS が読まれなかった (2026-11-29)。
 * 写しと下書きの本文か review.md が違うときは下書きを検査する。公開の段が書き換える publishedAt / published の
 * 行の違いは数えない。
 */
import fs from 'node:fs';
import path from 'node:path';

const comparable = (file) =>
  fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/^(?:publishedAt|published):.*\r?\n/gm, '') : null;

/** @returns {{ articlePath: string, staleStaging: boolean }} */
export function resolveSlugArticle(root, slug) {
  const staged = path.join(root, '.local/r2/app/blog', slug);
  const draft = path.join(root, 'contents/blog', slug);
  const stagedArticle = path.join(staged, 'article.md');
  const draftArticle = path.join(draft, 'article.md');
  if (!fs.existsSync(draftArticle)) return { articlePath: stagedArticle, staleStaging: false };
  if (!fs.existsSync(stagedArticle)) return { articlePath: draftArticle, staleStaging: false };
  const differs = ['article.md', 'review.md'].some((f) => comparable(path.join(staged, f)) !== comparable(path.join(draft, f)));
  return { articlePath: differs ? draftArticle : stagedArticle, staleStaging: differs };
}
