/**
 * ブログ記事の背景を選ぶ規則と、背景が無いときの案内文の置き場 (ここ 1 か所)。
 *
 * 背景は次の順で選ぶ。
 *   0. git の全面構図背景 (assets/blog/fullbleed-backgrounds/<slug>.jpg)
 *   1. git の記事固有背景 (assets/blog/article-backgrounds/<slug>.jpg) — prompt は今の記事から計算する
 *   2. 旧 Codex カタログ (BLOG_CODEX_BACKGROUND_BY_SLUG) — prompt はタイトルに依らない
 *   3. 写真の使い回し (台帳 blog.background-reuse) — 題材の近い記事の全面構図背景を借りる
 *      (2026-12-27 オーナー決定)。専用の写真を 0 に置けば、台帳を直さなくてもそちらが優先される
 * どれにも当たらない記事は公開時に skip される。quality-gate がこの判定を push 前に行い、Codex で記事固有背景を
 * 作る手順を示す。公開済みの AI 背景を R2 から再利用する経路は、公開中の全記事の原本が git に揃ったので
 * 2026-12-17 に廃止した (BLOG-BG-PIPELINE-CONSOLIDATE-01)。
 *
 * 呼び出し側 (公開前の生成 generate-blog-thumbnails.ts・公開済み記事の生成 -cloud.ts・push 前の検査
 * check-blog-background.ts・Codex の待ち行列 manage-blog-codex-backgrounds.ts) は、背景を
 * resolveGitBackgroundSource / hasGitBackground で、案内文を blogBackgroundBlockMessage で得る。
 * 選択順や案内文を呼び出し側へ書き戻さない。
 */

import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { datasetPath } from '../../../../config/datasets.mjs';
import { BLOG_CODEX_BACKGROUND_BY_SLUG } from '../data/blog-codex-background-catalog';
import { parseBlogArticleImageContext } from './blog-article-background';
import { resolveCodexBackgroundSource } from './blog-codex-background-workflow';
import {
  BLOG_FULLBLEED_BACKGROUND_PROMPT_VERSION,
  fullbleedBackgroundAssetPath,
  hasLocalArticleBackground,
  resolveFullbleedBackgroundSource,
  resolvePreferredArticleBackgroundSource,
} from './blog-fullbleed-background';

export type GitBackgroundKind = 'fullbleed-asset' | 'article-asset' | 'codex-catalog' | 'reused-asset';

/** git に置いた背景 1 枚 (画像の形式・寸法は検証済み) */
export interface GitBackgroundSource {
  kind: GitBackgroundKind;
  buffer: Buffer;
  sha256: string;
  prompt: string;
  promptHash: string;
  model: string;
  promptVersion: string;
  motif: string;
}

/** 写真の使い回しの台帳。記事の slug → 写真を借りる記事の slug */
export const BLOG_BACKGROUND_REUSE_PATH = datasetPath('blog.background-reuse');

const reuseCache = new Map<string, Readonly<Record<string, string>>>();

function reusedBackgroundSlug(projectRoot: string, slug: string): string | null {
  const path = resolve(projectRoot, BLOG_BACKGROUND_REUSE_PATH);
  let backgrounds = reuseCache.get(path);
  if (!backgrounds) {
    backgrounds = existsSync(path)
      ? (JSON.parse(readFileSync(path, 'utf8')) as { backgrounds: Record<string, string> }).backgrounds
      : {};
    reuseCache.set(path, backgrounds);
  }
  return Object.hasOwn(backgrounds, slug) ? backgrounds[slug] : null;
}

/** 借りる写真。台帳にあるのに写真が無いときは、背景なしの扱いにせず例外で止める (台帳の誤り) */
async function resolveReusedBackgroundSource(
  projectRoot: string,
  slug: string
): Promise<GitBackgroundSource | null> {
  const from = reusedBackgroundSlug(projectRoot, slug);
  if (!from) return null;
  const source = await resolveFullbleedBackgroundSource(projectRoot, { slug: from, title: '', description: '', introduction: '' });
  if (!source) throw new Error(`${slug}: 使い回す写真がありません: ${fullbleedBackgroundAssetPath(from)}`);
  // 写真を作った指示文は借りる側の記事と関係が無いので、指紋は「どの記事のどの画像か」だけで決める
  const prompt = `reuse:${from}`;
  return {
    kind: 'reused-asset',
    buffer: source.buffer,
    sha256: source.sha256,
    prompt,
    promptHash: `sha256-${createHash('sha256').update(`${prompt}:${source.sha256}`).digest('hex')}`,
    model: source.model,
    promptVersion: source.promptVersion,
    motif: prompt,
  };
}

/**
 * git の背景を 全面構図 > 記事固有 > 旧 Codex カタログ > 写真の使い回し の順で 1 つ選ぶ。どれも無ければ null。
 * 画像が壊れている (jpeg 1200x630 でない) ときは、次の候補へ進まずに例外で止める。
 */
export async function resolveGitBackgroundSource(
  projectRoot: string,
  slug: string,
  markdown: string
): Promise<GitBackgroundSource | null> {
  // 全面構図 > 記事固有 の順は resolvePreferredArticleBackgroundSource が持つ
  const article = await resolvePreferredArticleBackgroundSource(
    projectRoot,
    parseBlogArticleImageContext(slug, markdown)
  );
  if (article) {
    const kind =
      article.promptVersion === BLOG_FULLBLEED_BACKGROUND_PROMPT_VERSION
        ? 'fullbleed-asset'
        : 'article-asset';
    return { kind, ...article };
  }
  const catalog = await resolveCodexBackgroundSource(projectRoot, slug);
  return catalog ? { kind: 'codex-catalog', ...catalog } : resolveReusedBackgroundSource(projectRoot, slug);
}

/** git の背景 (resolveGitBackgroundSource が選ぶ 4 種のどれか) が記事にあるか。画像の中身は読まない */
export function hasGitBackground(projectRoot: string, slug: string): boolean {
  return (
    hasLocalArticleBackground(projectRoot, slug) ||
    BLOG_CODEX_BACKGROUND_BY_SLUG[slug] !== undefined ||
    reusedBackgroundSlug(projectRoot, slug) !== null
  );
}

export type BlogBackgroundStatus =
  | { kind: GitBackgroundKind; ok: true }
  | { kind: 'missing'; ok: false; message: string };

/**
 * 1 記事だけの画像契約の不一致 (背景が無いなど)。通信や資格情報の失敗とは違い、その記事を直すまで画像を
 * 作れないだけなので、週次の自己修復はこの記事を保留して他の記事の生成を続ける。
 * 2026-08-01〜10-24 は 1 記事 (aging-rate-akita-vs-okinawa) の不一致でブログ全件の自己修復が止まっていた。
 */
export class BlogImageBlockedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BlogImageBlockedError';
  }
}

/**
 * 記事固有背景を Codex で作る手順 (/generate-blog-images の Mode A)。
 * articlePath を省くと、request-article は公開済みの記事本文を R2 から読む。
 */
export function codexBackgroundCommand(
  slug: string,
  articlePath?: string
): string {
  return (
    '/generate-blog-images の Mode A (Codex) で記事固有背景を作る: ' +
    `npm run blog-images:codex -- request-article --slug ${slug}` +
    (articlePath ? ` --article ${articlePath}` : '')
  );
}

/** 使える背景が無い記事に出す案内文。push 前の検査では、公開時にどうなるかも添える */
export function blogBackgroundBlockMessage(
  slug: string,
  options: { articlePath?: string; beforePublish?: boolean } = {}
): string {
  return (
    '記事固有背景がありません' +
    (options.beforePublish ? ' (公開時に skip されます)' : '') +
    `。${codexBackgroundCommand(slug, options.articlePath)}`
  );
}

/** push 前の検査の結果。gitBackground は resolveGitBackgroundSource が選んだもの */
export function decideBlogBackgroundStatus(input: {
  slug: string;
  articlePath: string;
  gitBackground: GitBackgroundKind | null;
}): BlogBackgroundStatus {
  if (input.gitBackground) return { kind: input.gitBackground, ok: true };
  return {
    kind: 'missing',
    ok: false,
    message: blogBackgroundBlockMessage(input.slug, {
      articlePath: input.articlePath,
      beforePublish: true,
    }),
  };
}
