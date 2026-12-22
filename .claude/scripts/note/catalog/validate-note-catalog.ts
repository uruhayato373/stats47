/**
 * note-catalog 検証 (決定的 lint)
 *
 * 参照整合性を検査し、error があれば exit 1 (将来 pre-commit / CI に配線)。
 *
 * Usage:
 *   npx tsx .claude/scripts/note/catalog/validate-note-catalog.ts [--strict]
 *   (--strict は warn も exit 1)
 */
import { existsSync, readFileSync } from "fs";
import { resolve, dirname, join } from "path";
import { fileURLToPath } from "url";
import {
  NOTE_ARTICLES,
  NOTE_MAGAZINES,
  NOTE_MAGAZINE_KEYS,
  getMagazine,
} from "../../../../packages/ops/src/note/catalog/index";
import { NOTE_PRODUCT_MAPPINGS } from "../../../../packages/product-factory/src/channels/note/product-note-mapping";
import { NOTE_URL_PATTERN } from "../../../../packages/ops/src/datasets/dataset-shape.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../../../..");
const STRICT = process.argv.includes("--strict");

const errors: string[] = [];
const warns: string[] = [];
const HARD_READER_TITLE_PATTERN = /行動者率/;

function parseFrontmatterTitle(markdown: string): string | null {
  const raw = markdown.match(/^title:\s*(.+?)\s*$/m)?.[1]?.trim();
  if (!raw) return null;
  if (
    (raw.startsWith('"') && raw.endsWith('"')) ||
    (raw.startsWith("'") && raw.endsWith("'"))
  ) {
    return raw.slice(1, -1);
  }
  return raw;
}

// KNOWN_RANKING_KEYS を正規表現で読む (react-server import を避ける)
let knownKeys = new Set<string>();
try {
  const src = readFileSync(
    join(ROOT, "packages/ranking/src/config/known-ranking-keys.ts"),
    "utf8",
  );
  const body = src.slice(src.indexOf("new Set(["));
  for (const m of body.matchAll(/"([a-z0-9-]{3,})"/g)) knownKeys.add(m[1]);
} catch {
  // 読めないまま通すと参照切れを見逃すので止める (2026-10-26 に warn から error へ)
  errors.push("KNOWN_RANKING_KEYS を読めず stats47Targets の実在を検証できない");
}
if (!knownKeys.size) errors.push("KNOWN_RANKING_KEYS から key を 1 件も読めない (stats47Targets の実在を検証できない)");

// Web商品ハブの生成物から、noteカードに出してよい公開商品だけを読む。
let storefrontTargets = new Set<string>();
try {
  const src = readFileSync(
    join(ROOT, "apps/web/src/features/products/storefront.generated.ts"),
    "utf8",
  );
  for (const match of src.matchAll(/"slug":\s*"([a-z0-9-]+)"/g)) {
    storefrontTargets.add(`/products/${match[1]}`);
  }
} catch {
  errors.push("商品ストア生成物を読めず productTarget を検証できない");
}

for (const magazine of NOTE_MAGAZINES) {
  if (magazine.paidProductId) {
    const mapping = NOTE_PRODUCT_MAPPINGS.find((item) => item.productId === magazine.paidProductId);
    const target = NOTE_ARTICLES.find((item) => item.key === mapping?.canonicalSlug);
    if (!target?.isPaid || target.status !== 'published' || !target.noteUrl) errors.push(`${magazine.key}: paidProductId の公開済み有料noteがありません (${magazine.paidProductId})`);
  }
  if (!magazine.productTarget) continue;
  if (!/^\/products\/[a-z0-9-]+$/.test(magazine.productTarget)) {
    errors.push(`${magazine.key}: productTarget は query/hash 無しの商品パス必須 (${magazine.productTarget})`);
  } else if (!storefrontTargets.has(magazine.productTarget)) {
    errors.push(`${magazine.key}: productTarget が公開商品ストアに不在 (${magazine.productTarget})`);
  }
}

// 0. magazine key 重複 (update-published-navigation.mjs は new Map で後勝ちになり、
//    productTarget / description が黙って入れ替わる。2026-09-20 に s47-kakei-reading で実測)
const magazineSeen = new Map<string, number>();
for (const m of NOTE_MAGAZINES) magazineSeen.set(m.key, (magazineSeen.get(m.key) || 0) + 1);
for (const [key, n] of magazineSeen) if (n > 1) errors.push(`magazine key 重複: "${key}" が ${n} 回`);

// 1. key 重複 (vertical 横断で一意であること)
const seen = new Map<string, number>();
for (const a of NOTE_ARTICLES) seen.set(a.key, (seen.get(a.key) || 0) + 1);
for (const [key, n] of seen) if (n > 1) errors.push(`key 重複: "${key}" が ${n} 回`);
const articlesByKey = new Map(NOTE_ARTICLES.map((article) => [article.key, article]));

// 2. title 重複 (recovered-* 等の実質重複を surface)
const titleSeen = new Map<string, string[]>();
for (const a of NOTE_ARTICLES) {
  const t = a.title.trim();
  if (!titleSeen.has(t)) titleSeen.set(t, []);
  titleSeen.get(t)!.push(a.key);
}
for (const [title, keys] of titleSeen)
  if (keys.length > 1)
    warns.push(`title 重複の疑い: "${title.slice(0, 30)}…" → ${keys.join(", ")}`);

for (const a of NOTE_ARTICLES) {
  // 読者が最初に見る表題には、統計上の専門語ではなく平易なコピーを使う。
  // 本文中で正式名称として「行動者率」を説明することは許可する。
  if (HARD_READER_TITLE_PATTERN.test(a.title)) {
    errors.push(`${a.key}: catalog title に専門語「行動者率」が残存`);
  }

  // ローカル R2 mirror がある環境では、記事表題・H1・catalog のドリフトも検査する。
  const draftPath = join(ROOT, ".local/r2", a.r2Path, "draft.md");
  if (existsSync(draftPath)) {
    const markdown = readFileSync(draftPath, "utf8");
    const draftTitle = parseFrontmatterTitle(markdown);
    if (!draftTitle) {
      errors.push(`${a.key}: draft.md frontmatter に title なし`);
    } else {
      if (draftTitle !== a.title) {
        errors.push(`${a.key}: catalog title と draft.md title が不一致`);
      }
      if (HARD_READER_TITLE_PATTERN.test(draftTitle)) {
        errors.push(`${a.key}: draft.md title に専門語「行動者率」が残存`);
      }
    }

    const h1 = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim();
    if (h1 && HARD_READER_TITLE_PATTERN.test(h1)) {
      errors.push(`${a.key}: 記事H1に専門語「行動者率」が残存`);
    }
    if (
      draftTitle?.includes("都道府県ランキング") &&
      markdown.includes("行動者率") &&
      !a.stats47Targets?.length
    ) {
      errors.push(`${a.key}: 平易化したランキング記事だが stats47Targets なし`);
    }

    const coverManifestPath = join(
      ROOT,
      ".local/r2",
      a.r2Path,
      "images/cover-generation.json",
    );
    if (existsSync(coverManifestPath)) {
      try {
        const coverManifest = JSON.parse(
          readFileSync(coverManifestPath, "utf8"),
        ) as { metadata?: { title?: string } };
        const coverTitle = coverManifest.metadata?.title;
        if (!coverTitle) {
          errors.push(`${a.key}: cover-generation.json に metadata.title なし`);
        } else {
          if (draftTitle && coverTitle !== draftTitle) {
            errors.push(`${a.key}: cover title と draft.md title が不一致`);
          }
          if (HARD_READER_TITLE_PATTERN.test(coverTitle)) {
            errors.push(`${a.key}: cover title に専門語「行動者率」が残存`);
          }
        }
      } catch {
        errors.push(`${a.key}: cover-generation.json が不正なJSON`);
      }
    }
  }

  // 3. magazine キー実在 + vertical 整合
  if (a.magazine !== null) {
    if (!NOTE_MAGAZINE_KEYS.has(a.magazine)) {
      errors.push(`${a.key}: 未登録マガジンキー "${a.magazine}"`);
    } else {
      const mag = getMagazine(a.magazine)!;
      if (!mag.verticals.includes(a.vertical))
        errors.push(
          `${a.key}: マガジン "${a.magazine}" は vertical ${JSON.stringify(mag.verticals)} 用だが記事は ${a.vertical}`,
        );
      // 4. 有料マガジンに無料記事 (warn)
      if (mag.isPaid && !a.isPaid)
        warns.push(`${a.key}: 有料マガジン "${a.magazine}" に無料記事`);
    }
  }

  // 5. published は noteUrl 必須
  if (a.status === "published" && !a.noteUrl)
    errors.push(`${a.key}: status=published だが noteUrl なし`);
  // noteUrl の形は config/schema/common.schema.json の noteUrl が唯一の定義 (schema と同じ正規表現を使う)
  if (a.noteUrl && !NOTE_URL_PATTERN.test(a.noteUrl)) {
    errors.push(`${a.key}: noteUrl が stats47 公開記事URL形式ではない (${a.noteUrl})`);
  }

  // 会員限定記事は購読料に含まれるため、記事単体の販売価格は持たない。
  if (a.isPaid && a.vertical !== 'membership' && (!a.priceJpy || a.priceJpy <= 0))
    warns.push(`${a.key}: isPaid=true だが priceJpy 未設定`);

  // 7. ranking target のキー実在 (error。2026-10-26 に warn から上げた: 公開記事の誘導先が無いランキングを
  //    指していても検査が通っていた)。Geo/テーマ/area等の公開面はこの検査の責務外。
  if (a.stats47Targets && knownKeys.size) {
    for (const t of a.stats47Targets) {
      if (!t.startsWith("/ranking/")) continue;
      const key = t.replace(/^\/ranking\//, "").split(/[/?#]/)[0];
      if (!knownKeys.has(key))
        errors.push(`${a.key}: stats47Targets "${t}" は KNOWN_RANKING_KEYS に不在`);
    }
  }

  // 8. nextBestArticle は公開済みの別記事を参照する。
  if (a.nextBestArticle) {
    const next = articlesByKey.get(a.nextBestArticle);
    if (!next) errors.push(`${a.key}: nextBestArticle "${a.nextBestArticle}" が catalog に不在`);
    else if (next.key === a.key) errors.push(`${a.key}: nextBestArticle が自分自身を参照`);
    else if (next.status !== "published" || !next.noteUrl)
      errors.push(`${a.key}: nextBestArticle "${a.nextBestArticle}" が未公開`);
  }

  // 9. 公開本文のリンク修復は query 無しの stats47 HTTPS URL だけを許可する。
  for (const repair of a.publishedLinkRepairs || []) {
    for (const [label, value] of [
      ["fromUrl", repair.fromUrl],
      ["toUrl", repair.toUrl],
    ] as const) {
      try {
        const url = new URL(value);
        if (
          url.protocol !== "https:" ||
          url.hostname !== "stats47.jp" ||
          url.search ||
          url.hash
        ) {
          errors.push(
            `${a.key}: publishedLinkRepairs.${label} は query 無し stats47 HTTPS URL 必須 (${value})`,
          );
        }
      } catch {
        errors.push(`${a.key}: publishedLinkRepairs.${label} が不正 (${value})`);
      }
    }
    if (repair.fromUrl === repair.toUrl)
      errors.push(`${a.key}: publishedLinkRepairs の from/to が同一`);
    if (repair.mode === "replace-card" && !repair.linkText.trim())
      errors.push(`${a.key}: replace-card の linkText が空`);
  }
}

console.log(`=== note-catalog validate === (${NOTE_ARTICLES.length} 記事)`);
console.log(`error: ${errors.length} / warn: ${warns.length}`);
if (errors.length) {
  console.log("\n[ERROR]");
  for (const e of errors) console.log("  ✗ " + e);
}
if (warns.length) {
  console.log("\n[WARN]");
  for (const w of warns) console.log("  ! " + w);
}
if (errors.length || (STRICT && warns.length)) process.exit(1);
console.log("\n✓ 検証 pass");
