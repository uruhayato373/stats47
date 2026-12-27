/**
 * Blog snapshot exporter (完全DBレス: .claude/rules/data-storage.md)
 *
 * 記事メタの SSOT は R2 `app/blog/<slug>/article.{md,mdx}` の YAML frontmatter。
 * D1 articles テーブルは廃止したため、frontmatter を直接読んで `app/blog/all.json` を生成する。
 *
 * published 判定 (重要): 古い記事は frontmatter に `published` を持たず publishedAt のみでライブな
 * ため、frontmatter だけからは published を完全復元できない (旧 D1 が sticky 状態を保持していた)。
 * よって旧 sync-articles-from-r2 と同じ **sticky 方式**: frontmatter の `published` boolean が
 * 最優先、無ければ配信中 all.json の状態を保持、初回生成時のみ publishedAt の有無で推定。
 * 全記事集合も「配信中 all.json ∪ ローカル」の和でローカルミラー欠落分を取りこぼさない。
 * title/seoTitle/description/tags 等は常に現行 frontmatter で refresh (brushup 反映)。
 *
 * 使用方法:
 *   R2_PUBLIC_FETCH_URL=https://storage.stats47.jp NODE_OPTIONS='--conditions react-server' npx tsx scripts/export-blog-snapshot.ts
 *   → 公開 URL から read。list 不可なので slug は記事台帳 blog.articles (data/blog/ledger/articles.json) から列挙
 */

import fs from 'fs';
import path from 'path';

import { resolveContentTag } from '@stats47/data-configs/content';
import {
  fetchFromR2AsJson,
  fetchFromR2AsString,
  listFromR2,
  writeR2Staging,
} from '@stats47/r2-storage/server';
import dotenv from 'dotenv';

import { parseBlogSnapshotFrontmatter } from './lib/blog-snapshot-frontmatter';
import { datasetPath } from '../../../config/datasets.mjs';

import { blogPublicationContract } from '../../../packages/r2-storage/src/scripts/lib/blog-publication-guard';
import { BLOG_SLUG_REDIRECTS } from '../src/config/blog-redirects';
import { GONE_BLOG_SLUGS } from '../src/config/gone-blog-slugs';
import { resolveArticleMetricPairs } from '../src/features/blog/services/article-metric-pairs';
import { resolveArticleRankingRefs } from '../src/features/blog/services/article-ranking-refs';
import {
  resolveArticleSourcesWithFigures,
  resolveArticleSurveyIds,
} from '../src/features/blog/services/article-survey-taxonomy';
import {
  BLOG_SNAPSHOT_KEY,
  buildMetricPairArticleIndex,
  buildRankingArticleIndex,
  buildSurveyArticleIndex,
  type BlogSnapshot,
  type SnapshotArticle,
  type SnapshotTagMeta,
} from '../src/features/blog/types/snapshot';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const BLOG_PREFIX = 'app/blog/';

function normalizeDate(v: unknown): string | null {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (v && /^\d{4}-\d{2}-\d{2}/.test(String(v))) return String(v).slice(0, 10);
  return null;
}

interface SlugInfo {
  ext: 'md' | 'mdx' | null;
  /** 台帳から列挙したときは分からないので持たない (配信中の all.json の値を使う) */
  hasCharts?: boolean;
}

/** 記事台帳 blog.articles の 1 行のうち、ここで使う項目 */
interface ArticleLedgerRow {
  slug: string;
  status: 'published' | 'unpublished' | 'gone';
  r2Path: string;
}

/**
 * slug → {ext, hasCharts} を列挙する。
 *  1. R2 list (ローカル FS / S3) — data/*.json まで見て hasCharts を実測
 *  2. 不可なら記事台帳 blog.articles から列挙 (公開URL専用環境)。終了した記事 (gone) は除き、
 *     拡張子は r2Path から決める。hasCharts は台帳に無いので配信中の all.json の値を使う。
 */
function collectSlugInfoFromLedger(): Map<string, SlugInfo> {
  const ledgerPath = path.resolve(__dirname, '../../..', datasetPath('blog.articles'));
  const ledger = JSON.parse(fs.readFileSync(ledgerPath, 'utf8')) as {
    articles: ArticleLedgerRow[];
  };
  const map = new Map<string, SlugInfo>();
  for (const row of ledger.articles) {
    if (row.status === 'gone') continue;
    map.set(row.slug, { ext: row.r2Path.endsWith('.mdx') ? 'mdx' : 'md' });
  }
  return map;
}

async function collectSlugInfo(): Promise<Map<string, SlugInfo>> {
  try {
    const keys = await listFromR2(BLOG_PREFIX);
    if (keys.length > 0) {
      const slugInfo = new Map<string, SlugInfo>();
      for (const key of keys) {
        const rest = key.slice(BLOG_PREFIX.length); // <slug>/...
        const slash = rest.indexOf('/');
        if (slash < 0) continue;
        const slug = rest.slice(0, slash);
        const file = rest.slice(slash + 1);
        const info = slugInfo.get(slug) ?? { ext: null, hasCharts: false };
        if (file === 'article.mdx') info.ext = 'mdx';
        else if (file === 'article.md' && info.ext !== 'mdx') info.ext = 'md';
        if (file.startsWith('data/') && file.endsWith('.json'))
          info.hasCharts = true;
        slugInfo.set(slug, info);
      }
      return slugInfo;
    }
  } catch {
    // R2 list 不可 (公開URL専用環境) → 記事台帳から列挙
  }
  console.log(
    'ℹ️  R2 list 不可。記事台帳 (blog.articles) から slug を列挙します'
  );
  return collectSlugInfoFromLedger();
}

function hasValidPublishedAt(v: unknown): boolean {
  if (v instanceof Date) return true;
  return !!v && /^\d{4}-\d{2}-\d{2}/.test(String(v));
}

/** 同時に読む記事の本数 */
const READ_CONCURRENCY = 16;

async function main() {
  // 配信中の all.json = published 状態の真実源 (旧 D1 articles の sticky 状態のブリッジ)。
  // 古い記事は frontmatter に `published` を持たず publishedAt のみでライブなので、
  // frontmatter だけからは published を完全復元できない。旧 sync-articles-from-r2 と同じく
  // 「frontmatter の published 明示が最優先、無ければ配信中の状態を保持」する sticky 方式にする。
  //
  // 運用注意: prior は「配信中 (cloud) の all.json」が真。R2_PUBLIC_FETCH_URL を設定して
  // cloud を読ませること (公開 URL 経由が標準)。
  const prior = await fetchFromR2AsJson<BlogSnapshot>(BLOG_SNAPSHOT_KEY);
  const priorBySlug = new Map<string, SnapshotArticle>(
    (prior?.articles ?? []).map((a) => [a.slug, a])
  );

  const slugInfo = await collectSlugInfo();

  // 全 slug = 配信中 all.json ∪ ローカル (article.md を持つもの)。
  // 配信側にしか無い記事 (ローカルミラー欠落分) も拾う。
  const allSlugs = new Set<string>([
    ...priorBySlug.keys(),
    ...[...slugInfo.entries()]
      .filter(([, v]) => v.ext !== null)
      .map(([s]) => s),
  ]);
  // 旧本文・sticky prior・seed が残っていても終了記事を再掲載しない。
  // 301 で別記事へまとめた slug も載せない。R2 に旧本文が残っていると一覧・関連記事に 301 先へのリンクが出るため
  // (2026-10-08 に重複記事を 301 でまとめたとき、export が 410 だけを除いていたので見つかった)。
  const slugs = [...allSlugs]
    .filter((slug) => !GONE_BLOG_SLUGS.has(slug) && !Object.hasOwn(BLOG_SLUG_REDIRECTS, slug))
    .sort();
  console.log(
    `📄 対象記事: ${slugs.length} 件 (配信 ${priorBySlug.size} ∪ ローカル ${slugInfo.size})`
  );

  // 図の source.json は surveyIds と metricPairs の両方が読むので、1 run で 1 回だけ取得する。
  const sourceCache = new Map<string, Promise<unknown | null>>();
  const fetchSource = (key: string): Promise<unknown | null> => {
    const cached = sourceCache.get(key);
    if (cached) return cached;
    const pending = fetchFromR2AsJson<unknown>(key);
    sourceCache.set(key, pending);
    return pending;
  };

  // 記事末尾「データ出典」を出せない公開記事。止めずに列挙し、日次の blog 監査 (ratchet) が増加を拒否する
  const sourcelessSlugs: string[] = [];
  const buildEntry = async (slug: string): Promise<SnapshotArticle | null> => {
    const info = slugInfo.get(slug);
    const prev = priorBySlug.get(slug);
    const ext: 'md' | 'mdx' =
      info?.ext ?? (prev?.format === 'mdx' ? 'mdx' : 'md');
    const content = await fetchFromR2AsString(
      `${BLOG_PREFIX}${slug}/article.${ext}`
    );
    if (content === null) {
      // 本文を取得できない場合は配信中エントリをそのまま保持 (記事を消さない)
      if (!prev) console.warn(`⚠️  本文を読めず配信エントリも無いためスキップ: ${slug}`);
      return prev ?? null;
    }
    const fm = parseBlogSnapshotFrontmatter(content, slug);
    const tags = (Array.isArray(fm.tags) ? (fm.tags as string[]) : []).map(
      (value) => {
        const tag = resolveContentTag(String(value));
        if (!tag) throw new Error(`未登録タグ: ${slug}: ${String(value)}。content.tagsのID台帳へ登録してください。`);
        return { tagKey: tag.key, tagId: tag.id };
      }
    );
    // sticky: frontmatter の boolean が最優先 → 配信状態 → (初回生成時のみ) publishedAt 推定
    const published =
      typeof fm.published === 'boolean'
        ? fm.published
        : prev
          ? prev.published
          : hasValidPublishedAt(fm.publishedAt);
    const surveyIds = published
      ? await resolveArticleSurveyIds({ slug, content }, fetchSource)
      : [];
    const metricPairs = published
      ? await resolveArticleMetricPairs({ slug, content }, fetchSource)
      : [];
    const { sources, figureSources } = published
      ? await resolveArticleSourcesWithFigures({ slug, content }, fetchSource)
      : { sources: [], figureSources: {} };
    const rankingRefs = published
      ? await resolveArticleRankingRefs({ slug, content }, fetchSource)
      : [];
    if (published && sources.length === 0) sourcelessSlugs.push(slug);
    return {
      slug,
      title: fm.title ?? slug,
      seoTitle: fm.seoTitle ?? null,
      description: fm.description ?? null,
      filePath: `blog/${slug}/article.${ext}`,
      format: ext,
      hasCharts: info?.hasCharts ?? prev?.hasCharts ?? false,
      published,
      publishedAt: normalizeDate(fm.publishedAt),
      ogImageType:
        typeof fm.ogImage === 'string' ? 'static' : (prev?.ogImageType ?? null),
      proofreadAt: prev?.proofreadAt ?? null,
      createdAt: prev?.createdAt ?? null,
      updatedAt: normalizeDate(fm.updatedAt) ?? prev?.updatedAt ?? null,
      tags,
      surveyIds,
      sources,
      figureSources,
      ...(metricPairs.length > 0 ? { metricPairs } : {}),
      ...(rankingRefs.length > 0 ? { rankingRefs } : {}),
    };
  };
  // 待ちの大半は R2 との通信。1 本ずつだと 1,091 本で 11 分かかったので並べて読む。並びは slugs の順を保つ
  const entries = new Array<SnapshotArticle | null>(slugs.length).fill(null);
  let next = 0;
  await Promise.all(
    Array.from({ length: READ_CONCURRENCY }, async () => {
      while (next < slugs.length) {
        const i = next++;
        entries[i] = await buildEntry(slugs[i]!);
      }
    })
  );
  const articles = entries.filter((entry) => entry !== null);
  sourcelessSlugs.sort();

  if (sourcelessSlugs.length > 0) {
    console.warn(
      `⚠️  データ出典を解決できない公開記事 ${sourcelessSlugs.length} 件 (source.json に displaySources を付ける): ${sourcelessSlugs.join(', ')}`
    );
  }

  const tagMetaCounter = new Map<string, number>();
  for (const a of articles) {
    if (!a.published) continue;
    for (const t of a.tags) {
      tagMetaCounter.set(t.tagKey, (tagMetaCounter.get(t.tagKey) ?? 0) + 1);
    }
  }
  const tagMeta: SnapshotTagMeta[] = [...tagMetaCounter.entries()]
    .map(([tagKey, articleCount]) => ({ tagKey, articleCount }))
    .sort((a, b) => b.articleCount - a.articleCount);

  const snapshot: BlogSnapshot = {
    publication: blogPublicationContract(prior),
    schemaVersion: 2,
    generatedAt: new Date().toISOString(),
    articles,
    tagMeta,
    surveyArticleIndex: buildSurveyArticleIndex(articles),
    metricPairArticleIndex: buildMetricPairArticleIndex(articles),
    rankingArticleIndex: buildRankingArticleIndex(articles),
  };

  const body = JSON.stringify(snapshot);
  const result = await writeR2Staging(BLOG_SNAPSHOT_KEY, body);

  const publishedCount = articles.filter((a) => a.published).length;
  console.log(
    `✅ blog snapshot: articles=${snapshot.articles.length} published=${publishedCount} tags=${snapshot.tagMeta.length} ` +
      `metricPairArticles=${articles.filter((a) => a.published && a.metricPairs).length} bytes=${result.size} key=${result.key}`
  );
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
