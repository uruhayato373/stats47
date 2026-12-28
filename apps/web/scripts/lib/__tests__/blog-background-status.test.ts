// @vitest-environment node
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

import sharp from 'sharp';
import { afterEach, describe, expect, it } from 'vitest';

import { BLOG_CODEX_BACKGROUND_BY_SLUG } from '../../data/blog-codex-background-catalog';
import { articleBackgroundAssetPath } from '../blog-article-background';
import {
  BLOG_BACKGROUND_REUSE_PATH,
  blogBackgroundBlockMessage,
  decideBlogBackgroundStatus,
  hasGitBackground,
  resolveGitBackgroundSource,
} from '../blog-background-status';
import { fullbleedBackgroundAssetPath } from '../blog-fullbleed-background';

// 公開時のサムネイル生成と同じ選択順で、背景の無い記事を push 前に止めることを固定する
// (2026-10-07 に公開 run で初めて止まった)。公開済みの背景が R2 にあっても、git に原本が無ければ通さない。
const base = { slug: 'example', articlePath: 'contents/blog/example/article.md' };

describe('decideBlogBackgroundStatus', () => {
  it('git の背景があれば通し、無ければ止めて Codex で作る手順を示す', () => {
    expect(decideBlogBackgroundStatus({ ...base, gitBackground: 'article-asset' })).toEqual({ kind: 'article-asset', ok: true });
    const status = decideBlogBackgroundStatus({ ...base, gitBackground: null });
    expect(status).toMatchObject({ kind: 'missing', ok: false });
    expect(status.ok === false && status.message).toContain(
      'request-article --slug example --article contents/blog/example/article.md'
    );
  });
});

// 背景を選ぶ処理は、公開前の生成 (generate-blog-thumbnails.ts)・公開済み記事の生成 (-cloud.ts)・push 前の検査
// (check-blog-background.ts)・Codex の待ち行列 (manage-blog-codex-backgrounds.ts) に別々に書かれていた。
// 片方だけ直すと、検査は通るのに公開時に止まる (2026-10-07 は案内文が Gemini 経路を指していた)。
const PROJECT_ROOT = resolve(import.meta.dirname, '../../../../..');
const CATALOG_SLUG = 'tuna-consumption-quantity-vs-national-medical-expense-per';
const markdown = '---\ntitle: "統計の問い"\ndescription: "要約"\n---\n\n導入の段落。\n';
const dirs: string[] = [];
const root = () => {
  const dir = mkdtempSync(join(tmpdir(), 'blog-background-status-'));
  dirs.push(dir);
  return dir;
};
const jpeg = () =>
  sharp({ create: { width: 1200, height: 630, channels: 3, background: '#C8553D' } }).jpeg().toBuffer();
const put = (dir: string, file: string, bytes: Buffer) => {
  const dest = join(dir, file);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, bytes);
};
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('resolveGitBackgroundSource', () => {
  it('git の背景を 全面構図 > 記事固有 > 旧 Codex カタログ の順で 1 つ選ぶ', async () => {
    const dir = root();
    const bytes = await jpeg();
    expect(await resolveGitBackgroundSource(dir, 'example', markdown)).toBeNull();
    expect(hasGitBackground(dir, 'example')).toBe(false);

    put(dir, articleBackgroundAssetPath('example'), bytes);
    expect(await resolveGitBackgroundSource(dir, 'example', markdown)).toMatchObject({
      kind: 'article-asset',
      motif: 'article:example',
    });
    expect(hasGitBackground(dir, 'example')).toBe(true);

    put(dir, fullbleedBackgroundAssetPath('example'), bytes);
    expect(await resolveGitBackgroundSource(dir, 'example', markdown)).toMatchObject({
      kind: 'fullbleed-asset',
      motif: 'fullbleed:example',
    });
  });

  it('旧 Codex カタログは記事固有背景が無いときだけ使う', async () => {
    // カタログの画像だけを置いた作業ツリー (実リポジトリには同じ slug の全面構図背景もある)
    const dir = root();
    const { assetPath } = BLOG_CODEX_BACKGROUND_BY_SLUG[CATALOG_SLUG];
    put(dir, assetPath, readFileSync(resolve(PROJECT_ROOT, assetPath)));
    expect(await resolveGitBackgroundSource(dir, CATALOG_SLUG, markdown)).toMatchObject({
      kind: 'codex-catalog',
      motif: 'codex:tuna',
    });
    expect(hasGitBackground(dir, CATALOG_SLUG)).toBe(true);

    put(dir, articleBackgroundAssetPath(CATALOG_SLUG), await jpeg());
    expect((await resolveGitBackgroundSource(dir, CATALOG_SLUG, markdown))?.kind).toBe('article-asset');
  });

  it('壊れた背景は無いものとして次の候補へ進まず、例外で止める', async () => {
    const dir = root();
    put(dir, articleBackgroundAssetPath('example'), Buffer.from('bad image'));
    await expect(resolveGitBackgroundSource(dir, 'example', markdown)).rejects.toThrow();
  });
});

// 2026-12-27 オーナー決定: 専用の写真が無い記事は、台帳で題材の近い記事の写真を借りる。
describe('写真の使い回し', () => {
  const ledger = (dir: string, backgrounds: Record<string, string>) =>
    put(dir, BLOG_BACKGROUND_REUSE_PATH, Buffer.from(JSON.stringify({ backgrounds })));

  it('台帳にある記事は借りた写真を全面構図として使い、専用の写真ができたらそちらを使う', async () => {
    const dir = root();
    put(dir, fullbleedBackgroundAssetPath('lender'), await jpeg());
    ledger(dir, { example: 'lender' });
    const lender = await resolveGitBackgroundSource(dir, 'lender', markdown);
    const reused = await resolveGitBackgroundSource(dir, 'example', markdown);
    expect(reused).toMatchObject({
      kind: 'reused-asset',
      motif: 'reuse:lender',
      sha256: lender?.sha256,
      promptVersion: lender?.promptVersion,
    });
    expect(hasGitBackground(dir, 'example')).toBe(true);
    expect(await resolveGitBackgroundSource(dir, 'unlisted', markdown)).toBeNull();

    put(dir, fullbleedBackgroundAssetPath('example'), await jpeg());
    expect((await resolveGitBackgroundSource(dir, 'example', markdown))?.kind).toBe('fullbleed-asset');
  });

  it('台帳の写真が無いときは、背景なしとして飛ばさず例外で止める', async () => {
    const dir = root();
    ledger(dir, { example: 'lender' });
    await expect(resolveGitBackgroundSource(dir, 'example', markdown)).rejects.toThrow('lender.jpg');
  });

  it('実際の台帳が指す写真はすべて git にある', () => {
    const { backgrounds } = JSON.parse(
      readFileSync(resolve(PROJECT_ROOT, BLOG_BACKGROUND_REUSE_PATH), 'utf8')
    ) as { backgrounds: Record<string, string> };
    const missing = [...new Set(Object.values(backgrounds))].filter(
      (from) => !existsSync(resolve(PROJECT_ROOT, fullbleedBackgroundAssetPath(from)))
    );
    expect(missing).toEqual([]);
  });
});

describe('blogBackgroundBlockMessage', () => {
  it('公開済みの記事と送り箱の記事のどちらにも Codex の手順を示す', () => {
    const published = blogBackgroundBlockMessage('example');
    expect(published).toContain('npm run blog-images:codex -- request-article --slug example');
    expect(published).not.toContain('--article');
    const draft = blogBackgroundBlockMessage('example', { articlePath: base.articlePath, beforePublish: true });
    expect(draft).toContain(`request-article --slug example --article ${base.articlePath}`);
    expect(draft).toContain('公開時に skip されます');
  });
});

// 選択順と案内文を呼び出し側へ書き戻すと、片方だけが古くなる。呼び出し側は lib の関数だけを使う。
describe('背景の選択と案内文の置き場', () => {
  const callers = [
    'apps/web/scripts/generate-blog-thumbnails.ts',
    'apps/web/scripts/generate-blog-thumbnails-cloud.ts',
    'apps/web/scripts/check-blog-background.ts',
    'apps/web/scripts/manage-blog-codex-backgrounds.ts',
  ] as const;

  // 一致した語だけを返す (ソース全文を失敗の出力に出さない)
  const found = (path: string, pattern: RegExp) =>
    readFileSync(resolve(PROJECT_ROOT, path), 'utf8').match(pattern)?.[0] ?? null;

  it.each(callers)('%s は git の背景を自分で選ばない', (path) => {
    expect(found(path, /from '\.\/lib\/blog-background-status'/)).not.toBeNull();
    expect(
      found(
        path,
        /resolvePreferredArticleBackgroundSource|resolveArticleBackgroundSource|resolveFullbleedBackgroundSource|resolveCodexBackgroundSource|hasLocalArticleBackground|BLOG_CODEX_BACKGROUND_BY_SLUG/
      )
    ).toBeNull();
  });

  // manage-blog-codex-backgrounds.ts は request-article の実装そのものなので、使い方の文に名前が出る
  it.each(callers.slice(0, 3))('%s は案内文を自分で持たない', (path) => {
    expect(found(path, /request-article|記事固有背景がありません|AI ?背景が使えません|Mode A/)).toBeNull();
  });
});
