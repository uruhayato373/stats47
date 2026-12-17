#!/usr/bin/env tsx
import { blogRendererSourcesForBackground, renderBlogImageBundleForBackground } from './lib/blog-fullbleed-render';
/**
 * R2 上の公開記事を入力に、変更された blog image bundle だけを生成する。
 *
 * - semantic input + renderer + output contract の fingerprint が一致した bundle は skip
 * - 背景は git の原本だけを使う。原本の無い記事は保留にする (lib/blog-background-status.ts)
 * - 404 だけを欠落と扱い、timeout / 5xx / invalid JSON は fail-closed
 * - R2へ直接書かず exact publish plan を出力
 *
 * R2反映:
 *   npx tsx packages/r2-storage/src/scripts/push-generated-image-set.ts \
 *     --plan .local/image-generation-publish-plan-blog.json
 */

import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import dotenv from 'dotenv';

import { BLOG_IMAGE_GENERATOR_SPEC } from './data/image-generator-registry';
import {
  blogBackgroundBlockMessage,
  BlogImageBlockedError,
  resolveGitBackgroundSource,
} from './lib/blog-background-status';
import {
  BLOG_IMAGE_PUBLISH_PLAN,
  BLOG_IMAGE_STAGE_ROOT,
  blogImageKeys,
  createBlogImagePlan,
  resolveBlogImageData,
  publishedBlogSlugsFromIndex,
  stageBlogImagePath,
  writeBlogImageManifest,
  type BlogBackgroundMetadata,
  type BlogImageData,
  type BlogImageMetadata,
} from './lib/blog-image-generation';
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

dotenv.config({ path: '.env.local' });

const PUBLIC_URL =
  process.env.R2_PUBLIC_FETCH_URL ?? SITE.r2PublicBaseUrl;
const PROJECT_ROOT = join(import.meta.dirname ?? __dirname, '../../..');
const CONCURRENCY = 8;

interface CliOptions {
  audit: boolean;
  force: boolean;
  slugs: string[] | null;
  limit: number | null;
  maxGenerate: number | null;
  outDir: string | null;
}

interface PreparedBlogImage {
  slug: string;
  data: BlogImageData;
  plan: ImageGenerationPlan;
  status: ImageGenerationStatus;
  background: {
    buffer: Buffer;
    metadata: BlogBackgroundMetadata & { source: 'ai' };
  };
}

function stringArg(args: string[], flag: string): string | null {
  const index = args.indexOf(flag);
  return index >= 0 ? (args[index + 1] ?? null) : null;
}

function positiveIntegerArg(args: string[], flag: string): number | null {
  const raw = stringArg(args, flag);
  if (raw === null) return null;
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error(`${flag} は1以上の整数で指定してください`);
  }
  return value;
}

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);
  if (args.includes('--apply')) {
    throw new Error(
      '--apply は廃止しました。生成後に exact plan publisher を実行してください'
    );
  }
  const rawSlugs = stringArg(args, '--slug');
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
  if (args.includes('--force-background')) {
    throw new Error(
      '--force-background は廃止しました。AI背景を更新する場合は' +
        'Codexで記事固有背景を作り直してください'
    );
  }
  const outDir = stringArg(args, '--out-dir');
  if (
    outDir &&
    (!outDir.startsWith('.local/') || outDir.split('/').includes('..'))
  ) {
    throw new Error('--out-dir は .local/ 配下を指定してください');
  }
  return {
    audit: args.includes('--audit'),
    force,
    slugs,
    limit: positiveIntegerArg(args, '--limit'),
    maxGenerate: positiveIntegerArg(args, '--max-generate'),
    outDir,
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

async function fetchRequired(url: string): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    throw new Error(`R2 fetch failed: ${url}: ${String(error)}`);
  }
  if (!response.ok) {
    throw new Error(`R2 fetch failed: ${url}: HTTP ${response.status}`);
  }
  return response;
}

async function listAllSlugs(): Promise<string[]> {
  const response = await fetchRequired(`${PUBLIC_URL}/app/blog/all.json`);
  const json = (await response.json()) as unknown;
  return publishedBlogSlugsFromIndex(json);
}

function assetFiles(
  plan: ImageGenerationPlan,
  root: string | null,
  slug: string
): Map<string, string> {
  if (!root) {
    return new Map(
      plan.assets.map((asset) => [
        asset.key,
        stageBlogImagePath(PROJECT_ROOT, plan, asset.key),
      ])
    );
  }
  const keys = blogImageKeys(slug);
  const localByKey = new Map<string, string>([
    [keys.light, join(root, slug, 'thumbnail-light.webp')],
    [keys.dark, join(root, slug, 'thumbnail-dark.webp')],
    [keys.ogp, join(root, slug, 'ogp/ogp.png')],
    [keys.background, join(root, slug, 'ogp/background.jpg')],
  ]);
  const files = new Map<string, string>();
  for (const asset of plan.assets) {
    const path = localByKey.get(asset.key);
    if (!path)
      throw new Error(`pilot output mapping がありません: ${asset.key}`);
    mkdirSync(join(path, '..'), { recursive: true });
    files.set(asset.key, path);
  }
  return files;
}

async function main(): Promise<void> {
  const options = parseArgs();
  const planPath = join(PROJECT_ROOT, BLOG_IMAGE_PUBLISH_PLAN);
  const stageRoot = join(PROJECT_ROOT, BLOG_IMAGE_STAGE_ROOT);
  rmSync(planPath, { force: true });
  rmSync(stageRoot, { recursive: true, force: true });

  const { deriveOgpFromFrontmatter, parseFrontmatter } =
    await import('./lib/blog-thumbnail-render');
  const { parseOgpVisualFrontmatter, resolveOgpVisual } =
    await import('./lib/blog-ogp-visual');

  const slugs = options.slugs ?? (await listAllSlugs());
  const inspector = createImageGenerationInspector(PUBLIC_URL);
  console.log(
    `blog画像候補=${slugs.length} inspector=${inspector.mode}`
  );

  const prepareBlogImage = async (slug: string): Promise<PreparedBlogImage> => {
    const response = await fetchRequired(
      `${PUBLIC_URL}/app/blog/${slug}/article.md`
    );
    const markdown = await response.text();
    const derived = deriveOgpFromFrontmatter(parseFrontmatter(markdown));
    if (!derived)
      throw new BlogImageBlockedError(`${slug}: article frontmatter title がありません`);
    const articleData: BlogImageData = {
      title: derived.title,
      subtitle: derived.subtitle ?? null,
    };
    const source = await resolveGitBackgroundSource(
      PROJECT_ROOT,
      slug,
      markdown
    );
    if (!source) {
      throw new BlogImageBlockedError(
        `${slug}: ${blogBackgroundBlockMessage(slug)}`
      );
    }
    const data = resolveBlogImageData(slug, articleData);
    const metadata: BlogBackgroundMetadata & { source: 'ai' } = {
      source: 'ai',
      promptHash: source.promptHash,
      sha256: source.sha256,
      model: source.model,
      promptVersion: source.promptVersion,
      visualType: resolveOgpVisual(parseOgpVisualFrontmatter(markdown)).visualType,
      motif: source.motif,
    };
    const plan = createBlogImagePlan({
      slug,
      data,
      background: {
        source: 'ai',
        promptHash: metadata.promptHash,
        sha256: metadata.sha256,
      },
      rendererHash: calculateRendererHash(
        PROJECT_ROOT,
        blogRendererSourcesForBackground(metadata.promptVersion)
      ),
    });
    const status = await inspector.inspect(plan);
    if (status.reason === 'probe-error') {
      throw new Error(`${slug}: R2 freshness probe に失敗しました`);
    }
    return { slug, data, plan, status, background: { buffer: source.buffer, metadata } };
  };
  // 1 記事だけの契約不一致はその記事を保留にして他の記事を続ける。通信・R2 の検査・資格情報の失敗は全体を止める
  const settled = await pMap(slugs, async (slug) => {
    try {
      return await prepareBlogImage(slug);
    } catch (error) {
      if (error instanceof BlogImageBlockedError) return { slug, blocked: error.message };
      throw error;
    }
  });
  const blocked = settled.filter(
    (item): item is { slug: string; blocked: string } => 'blocked' in item
  );
  const prepared = settled.filter(
    (item): item is PreparedBlogImage => !('blocked' in item)
  );
  if (blocked.length > 0) {
    console.log(`blog画像の保留 (記事ごとの契約不一致): ${blocked.length}件`);
    for (const item of blocked) console.log(`  [blocked] ${item.blocked}`);
  }
  // 記事を指定した実行 (公開時など) は、指定した記事を作れないなら黙って飛ばさずに止める
  if (options.slugs && blocked.length > 0) {
    throw new Error(`指定した記事の画像を作れません: ${blocked.map((item) => item.slug).join(', ')}`);
  }

  const changed = prepared.filter(
    (item) => options.force || !item.status.isCurrent
  );
  if (options.audit) {
    console.log(
      `blog画像監査: 全${prepared.length}件 / 更新必要${changed.length}件`
    );
    for (const item of changed.slice(0, 30)) {
      console.log(
        `  [${item.status.reason ?? 'changed'}] ${item.slug}`
      );
    }
    if (changed.length > 0 || blocked.length > 0) process.exitCode = 1;
    return;
  }

  const { targets, remaining } = selectChangedImageBatch(changed, options);
  if (targets.length === 0) {
    const emptyPlan = createImageGenerationPublishPlan({
      generator: BLOG_IMAGE_GENERATOR_SPEC.generator,
      stageRoot: BLOG_IMAGE_STAGE_ROOT,
      items: [],
    });
    writeFileSync(planPath, `${JSON.stringify(emptyPlan, null, 2)}\n`);
    console.log(
      `blog画像: fingerprint変更なし / plan=${BLOG_IMAGE_PUBLISH_PLAN}`
    );
    return;
  }
  if (remaining > 0) {
    console.log(`blog画像: 今回${targets.length}件 / 次回以降${remaining}件`);
  }

  const pilotRoot = options.outDir
    ? resolve(PROJECT_ROOT, options.outDir)
    : null;
  if (pilotRoot) rmSync(pilotRoot, { recursive: true, force: true });
  const { loadFonts } = await import('./lib/blog-thumbnail-render');
  const fonts = loadFonts(PROJECT_ROOT);
  const failures: Array<{ slug: string; error: unknown }> = [];
  const generatedManifests = new Map<
    string,
    ReturnType<typeof writeBlogImageManifest>
  >();

  await pMap(targets, async (item) => {
    try {
      const files = assetFiles(item.plan, pilotRoot, item.slug);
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
          background: files.get(keys.background)!,
        },
        aiBackground: {
          buffer: item.background.buffer,
          sha256: item.background.metadata.sha256,
        },
      });
      if (pilotRoot) {
        const metadataPath = join(pilotRoot, item.slug, 'ogp/ogp.json');
        mkdirSync(join(metadataPath, '..'), { recursive: true });
        writeFileSync(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`);
      } else {
        const manifest = writeBlogImageManifest({
          projectRoot: PROJECT_ROOT,
          plan: item.plan,
          assetFiles: files,
          metadata,
        });
        generatedManifests.set(item.slug, manifest);
      }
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

  if (pilotRoot) {
    console.log(`blog画像パイロット: ${targets.length}件 / ${options.outDir}`);
    return;
  }
  const publishPlan = createImageGenerationPublishPlan({
    generator: BLOG_IMAGE_GENERATOR_SPEC.generator,
    stageRoot: BLOG_IMAGE_STAGE_ROOT,
    items: targets.map((item) => ({
      plan: item.plan,
      manifest: generatedManifests.get(item.slug)!,
      expectedRemoteFingerprint: item.status.remoteFingerprint,
      expectedRemoteManifestSha256: item.status.remoteManifestSha256,
    })),
  });
  writeFileSync(planPath, `${JSON.stringify(publishPlan, null, 2)}\n`);
  console.log(
    `blog画像生成: ${targets.length}件 / ` +
      `plan=${BLOG_IMAGE_PUBLISH_PLAN}`
  );
}

main().catch((error) => {
  console.error(
    `Fatal: ${error instanceof Error ? error.message : String(error)}`
  );
  process.exit(1);
});
