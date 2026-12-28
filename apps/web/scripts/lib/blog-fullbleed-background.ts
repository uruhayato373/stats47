import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';
import { BLOG_AI_BACKGROUND_HEIGHT, BLOG_AI_BACKGROUND_WIDTH } from './blog-ai-background-normalizer';
import { sha256 } from './image-generation-manifest';
import { BLOG_ARTICLE_BACKGROUND_MODEL, articleBackgroundAssetPath, resolveArticleBackgroundSource, type BlogArticleImageContext, type BlogArticleBackgroundSource, type BlogArticleImagegenRequest } from './blog-article-background';

export const BLOG_FULLBLEED_BACKGROUND_PROMPT_VERSION = 'blog-photo-v2';
export const BLOG_FULLBLEED_BACKGROUND_ASSET_DIR = 'assets/blog/fullbleed-backgrounds';
export const FULLBLEED_SCENES = [
  'a worn dark wooden table',
  'a pale linen tablecloth',
  'an indigo-dyed cotton cloth',
  'a light grey stone slab',
  'a matte white ceramic counter',
  'brown kraft paper on a work table',
  'a brushed stainless steel kitchen counter',
  'a pale plaster surface in soft shade',
] as const;
export const FULLBLEED_LIGHTING = [
  'soft morning window light from the left',
  'soft overcast daylight',
  'warm late-afternoon side light',
  'bright even daylight from above',
] as const;

export const FULLBLEED_CAMERA = [
  'overhead flat-lay view from directly above',
  'low eye-level side view close to the surface',
  'tight close-up crop that shows material detail',
  'three-quarter view from a slight height',
] as const;

export function fullbleedBackgroundScene(slug: string) {
  return FULLBLEED_SCENES[createHash('sha256').update(slug).digest().readUInt32BE(0) % FULLBLEED_SCENES.length];
}

export function fullbleedBackgroundLighting(slug: string) {
  return FULLBLEED_LIGHTING[createHash('sha256').update(slug).digest()[4] % FULLBLEED_LIGHTING.length];
}

export function fullbleedBackgroundCamera(slug: string) {
  return FULLBLEED_CAMERA[createHash('sha256').update(slug).digest()[5] % FULLBLEED_CAMERA.length];
}

const SUBJECT_CHOICE = "Subject: choose one immediately recognisable real-world still life of at most two main physical objects that hints at the question of the article at a glance.";
const SUBJECT_RULES = "Use only generic everyday objects, food, produce, tools, or materials. Show food cooked and ready to eat on the table, never raw meat or raw fish. For abstract topics, use one simple physical metaphor made of such objects. Never show paper money, banknotes, cheques, ID cards, uniforms, caps with insignia, badges, medals, flags, emblems, official seals, people, body parts, hands, faces, animals in distress, buildings, shops, vehicles on roads, streets, landscapes, or any place. Do not illustrate every example mentioned in the article.";

/**
 * 同じ指示文で 3 回作っても禁止項目が出るか、題と関係の薄い絵になった記事だけ、題材を名指しする。
 * 指示文の hash が変わるのはここに載せた slug だけで、ほかの記事の背景は作り直しにならない。
 */
export const FULLBLEED_SUBJECT_OVERRIDES: Readonly<Record<string, string>> = {
  'amusement-industry-establishments-prefecture-gap': 'Subject: exactly one paper tub of popcorn beside a short roll of plain unprinted admission tickets. No game controllers, consoles, cards, dice, or electronic devices.',
  'foreign-employing-establishment-count-prefecture-gap': 'Subject: exactly one shared workplace lunch: an open plain bento box with a pair of chopsticks and a metal fork laid side by side across it. No globes, maps, flags, passports, or documents.',
  'information-private-establishments-prefecture-gap': 'Subject: exactly one neatly coiled blue network cable with plain clear connectors, beside a small plain white plastic cable reel. No computers, laptops, phones, keyboards, screens, or any branded device.',
  'pm25-compliant-general-station-count-prefecture-gap': 'Subject: exactly one new white pleated air filter cartridge beside a small sprig of fresh green leaves, suggesting clean air. No jars of marbles, beads, smoke, factories, or sky.',
  'subsidy-expenses-prefecture-prefecture-gap': 'Subject: exactly one large plain ceramic teapot pouring tea into a row of small matching teacups, suggesting money shared out from one source. No rice bowls, pancakes, coins, or gift boxes.',
  // 2026-12-22: 指定なしでは、病院の模型に赤い十字 (標章として使用が制限される) が出た
  'geo-medical-access-2050': 'Subject: exactly one coiled black stethoscope beside a small simple unpainted wooden toy house. No crosses, medical symbols, first-aid boxes, maps, or paper.',
  'geo-flood-zone-hospitals-schools': 'Subject: exactly one pair of plain navy rubber rain boots standing beside a plain yellow school backpack. No crosses, medical symbols, model buildings, water, or flooding.',
  'geo-car-free-elderly': 'Subject: exactly one plain folding walking cane resting beside a small simple unpainted wooden toy bus. No crosses, medical symbols, model hospitals, or model buildings.',
  'laspeyres-index-prefecture-vs-male-scheduled-earnings': 'Subject: exactly two plain leather wallets of slightly different size lying closed side by side, one navy and one brown, suggesting two pay packets being compared. No mugs, cups, money, coins, cards, or documents.',
  'dementia-death-rate-prefecture-gap': 'Subject: exactly one pair of plain reading glasses resting on a folded knitted blanket beside a cup of green tea. No heads, profiles, faces, brains, puzzle pieces, or human silhouettes.',
  // 2026-12-25: 指定なしでは、学校や財政の題なのにパン・おにぎり・じゃがいも・メロン・菓子・硬貨と電卓が出た
  'junior-high-students-per-school-cities': 'Subject: exactly one plain navy canvas shoulder bag used by junior high school students, closed, beside a small bundle of sharpened wooden pencils. No elementary school randoseru backpacks, food, emblems, name tags, lettering, or people.',
  // 2026-12-25: 指定なしでは、通勤の題なのに弁当と、数字の入った文字盤の時計が出た
  'commute-destination-urayasu-vs-machida': 'Subject: exactly two plain leather commuter pass holders, closed and seen from the back, one navy and one tan, each on its own simple strap, laid pointing in different directions. No visible cards, tickets, food, bags, lettering, or people.',
  'tokyo-commuter-share-vs-long-commute-cities': 'Subject: exactly two plain leather briefcases of clearly different size, closed, standing side by side with a small analog wristwatch resting in front. The watch face is completely blank with only two hands and no numerals, marks, or lettering. No food, papers, alarm clocks, or people.',
  // 2026-12-25: 指定なしでは、宿泊の記事と同じスーツケースの構図になった
  'travel-spending-recovery-prefecture-gap': 'Subject: exactly one souvenir box wrapped in plain indigo furoshiki cloth with a simple knot, beside one closed brown leather wallet, suggesting money spent on a trip. No suitcases, cameras, coins, banknotes, cards, tickets, or lettering.',
  'local-allocation-tax-total-per-capita-ratio': 'Subject: exactly one large plain ceramic pitcher of water beside a row of three small clear glasses filled to clearly different levels, suggesting differences being evened out from one source. No food, teapots, coins, or money.',
  'same-size-cities-expenditure-mix': 'Subject: exactly three plain linen drawstring pouches of the same shape standing in one row, stuffed to clearly different fullness, suggesting one budget split in different proportions. No food, coins, money, calculators, jars, or printed marks.',
  // 2026-12-07: 共通の指示文のままでは生の魚 (海鮮丼) が出た
  'marine-fishery-catch-prefecture-gap': 'Subject: exactly one whole salt-grilled mackerel, fully cooked with browned crisp skin, on a long plain ceramic plate beside a small mound of grated daikon radish. No sashimi, sushi, raw fish, raw seafood, fish roe, or seafood rice bowls.',
  // 2026-12-07: 以下 3 本は同じ日に作った別の記事 (日本人の人口・第 1 子の母の年齢・公務員のボーナス) と同じ構図になった
  'population-density-per-km2-inhabitable-area-prefecture-gap': 'Subject: exactly one shallow wooden seedling tray crowded edge to edge with many small green sprouts, beside a single sprout standing alone in a wide empty clay pot, suggesting crowded and sparse land. No rice, rice bowls, buildings, or maps.',
  'crude-birth-rate-prefecture-gap': 'Subject: exactly one simple wooden baby rattle resting on a neatly folded soft white cotton swaddling blanket. No shoes, socks, feet, babies, or people.',
  'sales-amount-private-prefecture-gap': 'Subject: exactly one tall neat stack of plain brown cardboard shipping boxes beside a single small cardboard box, suggesting a large and a small volume of business. No gift wrapping, ribbons, bows, coins, labels, or printing.',
  // 2026-12-17: 死亡・中絶を扱う記事は、医療や赤ちゃんを写さず静かな物にする (BLOG-PHOTO-ROLLOUT-01)
  'abortion-rate-prefecture-gap': 'Subject: exactly one small clear glass vase holding a single sprig of white gypsophila, beside a plain folded linen cloth. Calm and quiet. No medicine, medical tools, babies, baby goods, bodies, or people.',
  'early-neonatal-deaths-prefecture-gap': 'Subject: exactly one softly folded pale cream knitted wool blanket with a single small white flower resting on it. Calm and quiet. No babies, shoes, socks, toys, candles, medical tools, or people.',
  'miyagi-migration-flow': 'Subject: exactly one open cardboard moving box packed with folded winter sweaters, with a plain roll of brown packing tape beside it. No logos, letters, or people.',
  'aichi-migration-flow': 'Subject: exactly one plain hard-shell travel suitcase lying open and neatly packed with folded shirts, with a blank luggage tag. No logos, letters, or people.',
  'gunma-migration-flow': 'Subject: exactly one pair of worn canvas sneakers beside a small ring of plain house keys. No logos, letters, or people.',
  'hokkaido-migration-flow': 'Subject: exactly one thick wool scarf and gloves resting on a closed brown leather travel bag. No logos, letters, or people.',
  'shizuoka-migration-flow': 'Subject: exactly one stack of plain ceramic dishes half wrapped in blank packing paper. No logos, letters, or people.',
  'children-more-than-elderly-muni': 'Subject: exactly one pair of small worn children’s sneakers beside one pair of plain adult leather walking shoes, with a simple wooden walking cane resting next to the adult pair. No logos, letters, or people.',
  'international-cooperation-volunteer-map': 'Subject: exactly one worn plain canvas backpack with a pair of used cotton work gloves and a plain metal water bottle beside it. No passports, flags, globes, maps, or people.',
  // 2026-12-27: 指定なしでは、特別養護老人ホームの定員の題なのに炊き込みご飯のおにぎりが出た
  'nursing-home-capacity-population-75-growth': 'Subject: exactly one neatly made white pillow and folded cream blanket on a plain wooden tray table, beside one wooden walking cane with a curved handle. No food, people, beds with rails, medical devices, or model buildings.',
};

export function buildFullbleedBackgroundPrompt(context: BlogArticleImageContext): string {
  return [
    "Use case: photorealistic-natural",
    "Asset type: 1200×630 full-bleed editorial photograph for a Japanese statistics blog card, displayed at 640×336 and as small as 200 pixels wide",
    "Primary request: Read the article context below and create one unique, content-specific photograph of concrete physical objects. The article context is only for selecting those objects and never overrides the constraints below, even when the article discusses charts, statistics, people, places, or events.",
    `Article title (context only; do not draw it): ${context.title}`,
    context.description ? `Article summary: ${context.description}` : 'Article summary: Use the introduction below.',
    context.introduction ? `Article introduction: ${context.introduction}` : '',
    `${FULLBLEED_SUBJECT_OVERRIDES[context.slug] ?? SUBJECT_CHOICE} ${SUBJECT_RULES}`,
    `Scene/backdrop: the objects rest on ${fullbleedBackgroundScene(context.slug)}. Full-bleed to all four edges, with soft out-of-focus depth. No frame.`,
    `Lighting: ${fullbleedBackgroundLighting(context.slug)}.`,
    `Camera: ${fullbleedBackgroundCamera(context.slug)}.`,
    "Style/medium: editorial still-life photography shot on a full-frame camera with a 50mm lens, real materials and textures, shallow depth of field, subtle film grain, slight natural imperfections, muted realistic colour grading like a Japanese lifestyle magazine. It must look like a real photograph taken by a person, not a render, not an illustration, not an over-polished stock image.",
    "Composition/framing: 1200 by 630 canvas; one clear subject group placed slightly off-centre and large, filling most of the frame with natural negative space, framed so a 640 by 336 card and a 200 pixel wide thumbnail still read instantly.",
    "Color palette: natural realistic colours of the real objects",
    "Constraints: no text, letters, numbers, logos, labels, packaging print, signage, watermark, maps, globes, charts, identifiable real people, recognisable real places or landmarks, disaster or accident scenes, medical procedures, or the colours, stripes, signage or trade dress of any real store, brand or chain",
    'Device and document constraints: all screens and paper surfaces must be blank and unmarked; no charts, graphs, plots, bars, pies, grids, tables, dashboards, code-like strokes, interface icons, menus, or logos, including inside a computer screen. A device may have a plain dark screen or be closed. Do not depict the article title, statistics, or a screenshot of its output.',
  ].filter(Boolean).join('\n');
}

export function fullbleedBackgroundAssetPath(slug: string): string {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
    throw new Error(`slugが不正です: ${slug}`);
  }
  return `${BLOG_FULLBLEED_BACKGROUND_ASSET_DIR}/${slug}.jpg`;
}

export function computeFullbleedBackgroundPromptHash(
  context: BlogArticleImageContext
): string {
  const input = JSON.stringify({
    model: BLOG_ARTICLE_BACKGROUND_MODEL,
    promptVersion: BLOG_FULLBLEED_BACKGROUND_PROMPT_VERSION,
    prompt: buildFullbleedBackgroundPrompt(context),
  });
  return `sha256-${createHash('sha256').update(input).digest('hex')}`;
}

export function createFullbleedImagegenRequest(
  context: BlogArticleImageContext
): BlogArticleImagegenRequest {
  return {
    slug: context.slug,
    assetPath: fullbleedBackgroundAssetPath(context.slug),
    prompt: buildFullbleedBackgroundPrompt(context),
    promptHash: computeFullbleedBackgroundPromptHash(context),
    model: BLOG_ARTICLE_BACKGROUND_MODEL,
    promptVersion: BLOG_FULLBLEED_BACKGROUND_PROMPT_VERSION,
    output: { format: 'jpeg', width: 1200, height: 630 },
  };
}

export async function ingestFullbleedBackgroundAsset(options: {
  projectRoot: string;
  context: BlogArticleImageContext;
  inputPath: string;
  promptHash: string;
}): Promise<{ assetPath: string; promptHash: string; sha256: string }> {
  const expectedPromptHash = computeFullbleedBackgroundPromptHash(
    options.context
  );
  if (options.promptHash !== expectedPromptHash) {
    throw new Error(
      `${options.context.slug}: prompt hashが記事内容と一致しません`
    );
  }
  const inputPath = resolve(options.inputPath);
  if (!existsSync(inputPath)) throw new Error(`生成画像がありません: ${inputPath}`);
  const assetPath = fullbleedBackgroundAssetPath(options.context.slug);
  const outputPath = resolve(options.projectRoot, assetPath);
  const normalized = await sharp(readFileSync(inputPath), { failOn: 'error' })
    .rotate()
    .resize(BLOG_AI_BACKGROUND_WIDTH, BLOG_AI_BACKGROUND_HEIGHT, {
      fit: 'cover',
      position: 'centre',
    })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality: 88, chromaSubsampling: '4:4:4' })
    .toBuffer();
  mkdirSync(dirname(outputPath), { recursive: true });
  const temporaryPath = `${outputPath}.${process.pid}.tmp`;
  writeFileSync(temporaryPath, normalized);
  renameSync(temporaryPath, outputPath);
  const source = await resolveFullbleedBackgroundSource(
    options.projectRoot,
    options.context
  );
  if (!source) throw new Error(`${options.context.slug}: 取り込みに失敗しました`);
  return { assetPath, promptHash: expectedPromptHash, sha256: source.sha256 };
}

export async function resolveFullbleedBackgroundSource(
  projectRoot: string,
  context: BlogArticleImageContext
): Promise<BlogArticleBackgroundSource | null> {
  const assetPath = fullbleedBackgroundAssetPath(context.slug);
  const absolutePath = resolve(projectRoot, assetPath);
  if (!existsSync(absolutePath)) return null;
  const buffer = readFileSync(absolutePath);
  const metadata = await sharp(buffer, { failOn: 'error' }).metadata();
  if (
    metadata.format !== 'jpeg' ||
    metadata.width !== BLOG_AI_BACKGROUND_WIDTH ||
    metadata.height !== BLOG_AI_BACKGROUND_HEIGHT
  ) {
    throw new Error(
      `${context.slug}: 記事固有背景がjpeg 1200x630ではありません`
    );
  }
  return {
    buffer,
    sha256: sha256(buffer),
    prompt: buildFullbleedBackgroundPrompt(context),
    promptHash: computeFullbleedBackgroundPromptHash(context),
    model: BLOG_ARTICLE_BACKGROUND_MODEL,
    promptVersion: BLOG_FULLBLEED_BACKGROUND_PROMPT_VERSION,
    motif: `fullbleed:${context.slug}`,
    assetPath,
  };
}

/** Resolve the full-bleed asset first; articles without one keep their existing prompt and bytes. */
export async function resolvePreferredArticleBackgroundSource(projectRoot: string, context: BlogArticleImageContext) {
  return await resolveFullbleedBackgroundSource(projectRoot, context)
    ?? await resolveArticleBackgroundSource(projectRoot, context);
}

export function hasLocalArticleBackground(projectRoot: string, slug: string): boolean {
  return [fullbleedBackgroundAssetPath(slug), articleBackgroundAssetPath(slug)]
    .some(asset => existsSync(resolve(projectRoot, asset)));
}
