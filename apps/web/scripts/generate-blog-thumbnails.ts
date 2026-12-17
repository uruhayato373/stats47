#!/usr/bin/env tsx
import { blogRendererSourcesForBackground, renderBlogImageBundleForBackground } from './lib/blog-fullbleed-render';
/**
 * staged blog article から、fingerprint が変わった画像 bundle だけを生成する。
 *
 * 入力: `.local/r2/app/blog/<slug>/article.md`
 * 出力: `.local/image-staging/blog/<R2 key>`
 * plan: `.local/image-generation-publish-plan-blog.json`
 *
 * R2 反映は必ず `push-generated-image-set.ts --plan ...` を使う。記事の
 * prefix push と画像 staging を分離し、古い画像や部分生成物の混入を防ぐ。
 */

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';

import { config as loadEnv } from 'dotenv';

import {
  BLOG_IMAGE_GENERATOR_SPEC,
} from './data/image-generator-registry';
import {
  blogBackgroundBlockMessage,
  resolveGitBackgroundSource,
} from './lib/blog-background-status';
import {
  BLOG_IMAGE_PUBLISH_PLAN,
  BLOG_IMAGE_STAGE_ROOT,
  blogImageKeys,
  createBlogImagePlan,
  resolveBlogImageData,
  stageBlogImagePath,
  writeBlogImageManifest,
  type BlogBackgroundMetadata,
  type BlogImageData,
  type BlogImageMetadata,
} from './lib/blog-image-generation';
import {
  parseOgpVisualFrontmatter,
  resolveOgpVisual,
} from './lib/blog-ogp-visual';
import {
  deriveOgpFromFrontmatter,
  parseFrontmatter,
} from './lib/blog-thumbnail-render';
import {
  calculateRendererHash,
  createImageGenerationPublishPlan,
  selectChangedImageBatch,
  sha256,
  type ImageGenerationPlan,
  type ImageGenerationStatus,
} from './lib/image-generation-manifest';
import { createImageGenerationInspector } from './lib/image-generation-r2-inspector';
import { SITE } from '@stats47/types';

const PUBLIC_URL =
  process.env.R2_PUBLIC_FETCH_URL ?? SITE.r2PublicBaseUrl;
const PROJECT_ROOT = join(import.meta.dirname ?? __dirname, '../../..');
const CONCURRENCY = 6;
loadEnv({ path: join(PROJECT_ROOT, '.env.local') });

// Auto-publish で既知の入力不足だけを skip できるよう、通信/SHA/生成失敗と分離する。
// CLI exit 20 は「記事固有背景未生成」専用。その他のエラーは従来どおり exit 1。
class MissingArticleBackgroundError extends Error {}
// 案内文に出す記事の path。このスクリプトが扱うのは送り箱 (contents/blog) の記事
const outboxArticlePath = (slug: string) => `contents/blog/${slug}/article.md`;

interface CliOptions {
  slugs: string[] | null;
  force: boolean;
  audit: boolean;
  limit: number | null;
  maxGenerate: number | null;
}

function readNumberArg(args: string[], flag: string): number | null {
  const index = args.indexOf(flag);
  if (index < 0) return null;
  const parsed = Number(args[index + 1]);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw new Error(`${flag} は1以上の整数で指定してください`);
  }
  return parsed;
}

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);
  const slugIndex = args.indexOf('--slug');
  const rawSlugs = slugIndex >= 0 ? args[slugIndex + 1] : null;
  const slugs = rawSlugs
    ? rawSlugs
        .split(',')
        .map((slug) => slug.trim())
        .filter(Boolean)
    : null;
  if (slugs?.some((slug) => !/^[a-z0-9][a-z0-9-]*$/.test(slug))) {
    throw new Error('--slug に不正な値が含まれています');
  }
  const force = args.includes('--force');
  if (force && !slugs) {
    throw new Error('--force は必ず --slug と組み合わせてください');
  }
  return {
    slugs,
    force,
    audit: args.includes('--audit'),
    limit: readNumberArg(args, '--limit'),
    maxGenerate: readNumberArg(args, '--max-generate'),
  };
}

async function pMap<T, R>(
  items: readonly T[],
  worker: (item: T) => Promise<R>,
  concurrency = CONCURRENCY
): Promise<R[]> {
  const output: R[] = [];
  let cursor = 0;
  async function run() {
    while (cursor < items.length) {
      const index = cursor++;
      output[index] = await worker(items[index]);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, run)
  );
  return output;
}

function readBlogData(
  directory: string
): { data: BlogImageData; markdown: string } | null {
  const articlePath = join(directory, 'article.md');
  if (existsSync(articlePath)) {
    const markdown = readFileSync(articlePath, 'utf8');
    const derived = deriveOgpFromFrontmatter(parseFrontmatter(markdown));
    if (derived) {
      return {
        data: {
          title: derived.title,
          subtitle: derived.subtitle ?? null,
        },
        markdown,
      };
    }
  }
  const legacyPath = join(directory, 'ogp/ogp.json');
  if (!existsSync(legacyPath)) return null;
  try {
    const legacy = JSON.parse(readFileSync(legacyPath, 'utf8')) as {
      title?: unknown;
      subtitle?: unknown;
    };
    const data =
      typeof legacy.title === 'string'
        ? {
            title: legacy.title,
            subtitle:
              typeof legacy.subtitle === 'string' ? legacy.subtitle : null,
          }
        : null;
    return data ? { data, markdown: '' } : null;
  } catch {
    return null;
  }
}

interface ArticleBackground {
  buffer: Buffer;
  metadata: BlogBackgroundMetadata & { source: 'ai' };
}

/** git の背景 (選択順は lib/blog-background-status.ts が持つ)。無ければ null */
async function readArticleBackground(
  slug: string,
  markdown: string
): Promise<ArticleBackground | null> {
  const source = await resolveGitBackgroundSource(PROJECT_ROOT, slug, markdown);
  if (!source) return null;
  const visual = resolveOgpVisual(parseOgpVisualFrontmatter(markdown));
  return {
    buffer: source.buffer,
    metadata: {
      source: 'ai',
      promptHash: source.promptHash,
      sha256: source.sha256,
      model: source.model,
      promptVersion: source.promptVersion,
      visualType: visual.visualType,
      motif: source.motif,
    },
  };
}

function outputFiles(plan: ImageGenerationPlan): Map<string, string> {
  return new Map(
    plan.assets.map((asset) => [
      asset.key,
      stageBlogImagePath(PROJECT_ROOT, plan, asset.key),
    ])
  );
}

async function main(): Promise<void> {
  const options = parseArgs();
  const blogRoot =
    process.env.BLOG_DIR ?? join(PROJECT_ROOT, '.local/r2/app/blog');
  const planPath = join(PROJECT_ROOT, BLOG_IMAGE_PUBLISH_PLAN);
  const stageRoot = join(PROJECT_ROOT, BLOG_IMAGE_STAGE_ROOT);
  rmSync(planPath, { force: true });
  rmSync(stageRoot, { recursive: true, force: true });

  if (!existsSync(blogRoot)) {
    throw new Error(`blog staging がありません: ${blogRoot}`);
  }
  const available = readdirSync(blogRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const slugs = options.slugs
    ? options.slugs.filter((slug) => available.includes(slug))
    : available;
  if (options.slugs && slugs.length !== options.slugs.length) {
    const missing = options.slugs.filter((slug) => !available.includes(slug));
    throw new Error(
      `blog staging に対象 slug がありません: ${missing.join(', ')}`
    );
  }

  const inspector = createImageGenerationInspector(PUBLIC_URL);
  const prepared = await pMap(slugs, async (slug) => {
    const source = readBlogData(join(blogRoot, slug));
    if (!source) return null;
    const background = source.markdown
      ? await readArticleBackground(slug, source.markdown)
      : null;
    if (!background) {
      throw new MissingArticleBackgroundError(
        `${slug}: ${blogBackgroundBlockMessage(slug, { articlePath: outboxArticlePath(slug) })}`
      );
    }
    const data = resolveBlogImageData(slug, source.data);
    return {
      slug,
      data,
      background,
      plan: createBlogImagePlan({
        slug,
        data,
        background: {
          source: 'ai',
          promptHash: background.metadata.promptHash,
          sha256: background.metadata.sha256,
        },
        rendererHash: calculateRendererHash(PROJECT_ROOT, blogRendererSourcesForBackground(background.metadata.promptVersion)),
      }),
    };
  });
  const unavailable = prepared.filter((entry) => entry === null).length;
  if (unavailable > 0) {
    throw new Error(`${unavailable}件の記事からOGP titleを導出できません`);
  }
  const items = prepared.filter(
    (entry): entry is NonNullable<typeof entry> => entry !== null
  );
  const checked = await pMap(items, async (item) => ({
    item,
    status: await inspector.inspect(item.plan),
  }));
  const probeErrors = checked.filter(
    ({ status }) => status.reason === 'probe-error'
  );
  if (probeErrors.length > 0) {
    throw new Error(
      `R2 freshness probe が${probeErrors.length}件失敗したため中止します`
    );
  }
  const changed = options.force
    ? checked
    : checked.filter(({ status }) => !status.isCurrent);

  if (options.audit) {
    console.log(
      `blog画像監査: 全${items.length}件 / 更新必要${changed.length}件`
    );
    for (const { item, status } of changed.slice(0, 30)) {
      console.log(`  [${status.reason}] ${item.slug}`);
    }
    if (changed.length > 0) process.exitCode = 1;
    return;
  }

  const { targets, remaining } = selectChangedImageBatch(changed, options);
  if (targets.length === 0) {
    const emptyPlan = createImageGenerationPublishPlan({
      generator: BLOG_IMAGE_GENERATOR_SPEC.generator,
      stageRoot: BLOG_IMAGE_STAGE_ROOT,
      items: [],
    });
    // Fresh CI has no .local directory when no renderer has produced a bundle.
    mkdirSync(dirname(planPath), { recursive: true });
    writeFileSync(planPath, `${JSON.stringify(emptyPlan, null, 2)}\n`);
    console.log(
      `blog画像: fingerprint変更なし / plan=${BLOG_IMAGE_PUBLISH_PLAN}`
    );
    return;
  }
  if (remaining > 0) {
    console.log(`blog画像: 今回${targets.length}件 / 次回以降${remaining}件`);
  }

  const { loadFonts } = await import('./lib/blog-thumbnail-render');
  const fonts = loadFonts(PROJECT_ROOT);
  const failures: Array<{ slug: string; error: unknown }> = [];
  const generatedManifests = new Map<
    string,
    ReturnType<typeof writeBlogImageManifest>
  >();
  await pMap(targets, async ({ item }) => {
    try {
      const files = outputFiles(item.plan);
      const keys = blogImageKeys(item.slug);
      const metadata: BlogImageMetadata = {
        title: item.data.title,
        subtitle: item.data.subtitle,
        background: item.background.metadata,
      };
      await renderBlogImageBundleForBackground(item.background.metadata.promptVersion, {
        data: item.data,
        fonts,
        outputs: {
          light: files.get(keys.light)!,
          dark: files.get(keys.dark)!,
          ogp: files.get(keys.ogp)!,
          ...(item.background
            ? { background: files.get(keys.background)! }
            : {}),
        },
        aiBackground: {
          buffer: item.background.buffer,
          sha256: item.background.metadata.sha256,
        },
      });
      const manifest = writeBlogImageManifest({
        projectRoot: PROJECT_ROOT,
        plan: item.plan,
        assetFiles: files,
        metadata,
      });
      generatedManifests.set(item.slug, manifest);
      console.log(`  [generated] ${item.slug}`);
    } catch (error) {
      failures.push({ slug: item.slug, error });
    }
  });
  if (failures.length > 0) {
    throw new Error(
      `blog画像生成失敗: ${failures
        .map(({ slug, error }) => `${slug}=${String(error)}`)
        .join(' / ')}`
    );
  }

  const statusBySlug = new Map<string, ImageGenerationStatus>(
    checked.map(({ item, status }) => [item.slug, status])
  );
  const publishPlan = createImageGenerationPublishPlan({
    generator: BLOG_IMAGE_GENERATOR_SPEC.generator,
    stageRoot: BLOG_IMAGE_STAGE_ROOT,
    items: targets.map(({ item }) => ({
      plan: item.plan,
      manifest: generatedManifests.get(item.slug)!,
      expectedRemoteFingerprint:
        statusBySlug.get(item.slug)?.remoteFingerprint ?? null,
      expectedRemoteManifestSha256:
        statusBySlug.get(item.slug)?.remoteManifestSha256 ?? null,
    })),
  });
  writeFileSync(planPath, `${JSON.stringify(publishPlan, null, 2)}\n`);
  console.log(
    `blog画像生成: ${targets.length}件 / plan=${BLOG_IMAGE_PUBLISH_PLAN}`
  );
}

main().catch((error) => {
  console.error(
    `Fatal: ${error instanceof Error ? error.message : String(error)}`
  );
  process.exit(error instanceof MissingArticleBackgroundError ? 20 : 1);
});
