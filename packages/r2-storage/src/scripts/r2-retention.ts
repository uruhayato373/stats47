import { RANKING_R2_PREFIX, STATS_R2_PREFIX } from "../keys";
/**
 * R2 保持ポリシーの実行 (移行済み旧 prefix の棚卸しと削除)。
 *
 * 正典: `.claude/rules/r2-storage-design.md`「R2 保持・削除ポリシー」
 *
 * 安全設計:
 * - 削除できるのは下記 RETENTION_TARGETS に**コードとして書かれた prefix だけ**。
 *   任意 prefix を受け取る CLI 引数は持たない (`delete-r2-prefix.ts` との違い)。
 * - PROTECTED_PREFIXES と重なる target があれば起動時に throw する (typo で配信データを消せない)。
 * - 既定は dry-run。`--apply` を付けたときだけ削除する。
 *
 * 使い方:
 *   npx tsx packages/r2-storage/src/scripts/r2-retention.ts
 *   npx tsx packages/r2-storage/src/scripts/r2-retention.ts --target migrated-bare-ranking
 *   npx tsx packages/r2-storage/src/scripts/r2-retention.ts --apply
 */
import { config } from "dotenv";
import path from "path";

import { deleteMultipleFromR2, listFromR2WithSize } from "../lib";
import { formatBytes } from "../lib/utils/format-bytes";
import { assertR2WriteAllowed } from "./_assert-ci-write";
import {
  LICENSE_RETENTION_TARGETS,
  assertRetentionDateReached,
  assertUnchangedRetentionInventory,
  listLicenseRetentionObjects,
} from "./lib/license-retention";
import { SITE } from "@stats47/types";

config({ path: path.resolve(__dirname, "../../../..", ".env.local") });

interface RetentionTarget {
  /** --target で指定する識別子 */
  id: string;
  /** 削除対象の prefix (必ず "/" 終端) */
  prefix: string;
  /** なぜ削除してよいか (reader ゼロの根拠) */
  reason: string;
  /** 非公開 bucket (stats47-private) の prefix。省略時は配信用 bucket */
  bucket?: "private";
}

/** 公式ページで `non-commercial` と確認済みで、public mirrorを撤去するKSJ。 */
const NONCOMMERCIAL_KSJ_DATA_IDS = [
  "C02",
  "C09",
  "C23",
  "P03",
  "P12",
  "P13",
  "P17",
  "P18",
  "P35",
  "W01",
  "W05",
] as const;
const NONCOMMERCIAL_KSJ_PREFIXES = new Set(
  NONCOMMERCIAL_KSJ_DATA_IDS.map((dataId) => `gis/mlit-ksj/${dataId}/`),
);

/**
 * 削除してよい prefix の allowlist。
 *
 * 追加するときは「アプリの reader がゼロであること」を grep で裏取りし、
 * `.claude/rules/r2-storage-design.md` の保持ポリシー節にも記録すること。
 */
const RETENTION_TARGETS: RetentionTarget[] = [
  {
    id: "migrated-bare-ranking-items",
    prefix: "ranking-items/",
    reason: "app/ranking-items/all.json へ移行済み (reader は app/ 版のみ参照)",
  },
  {
    id: "migrated-bare-surveys",
    prefix: "surveys/",
    reason: "app/survey/all.json へ移行済み",
  },
  {
    id: "migrated-bare-area-profile",
    prefix: "area-profile/",
    reason: "app/areas/<code>/profile.json へ移行済み",
  },
  {
    id: "migrated-bare-ranking",
    prefix: "ranking/",
    reason:
      "app/ranking/<key>/* へ移行済み。廃止済み旧サムネイル ranking/prefecture/<key>/<year>/ を含む",
  },
  {
    id: "migrated-bare-correlation",
    prefix: "correlation/",
    reason: "app/correlation/by-ranking-key/<key>.json へ移行済み",
  },
  {
    id: "migrated-bare-blog",
    prefix: "blog/",
    reason: "app/blog/<slug>/* へ移行済み",
  },
  {
    id: "migrated-area-profile",
    prefix: "app/area-profile/",
    reason:
      "app/areas/<code>/profile.json へ移行済み。現行 reader/exporter は app/areas/ のみ構築する",
  },
  {
    id: "retired-fishing-ports",
    prefix: "app/fishing-ports/",
    reason:
      "ルート廃止 (2026-05-28)。reader/exporter とも commit 22092e9 (2026-06-13) で削除済み",
  },
  {
    id: "retired-ports",
    prefix: "app/ports/",
    reason: "同上 (/themes/ports は app/ranking/<key> のみ読む)",
  },
  {
    id: "retired-port-statistics",
    prefix: "app/port-statistics/",
    reason: "同上",
  },
  {
    id: "retired-japan-day-time-population-ratio",
    prefix: "app/japan/day-time-population-ratio/",
    reason:
      "昼夜間人口比率の全国値は常に 100 で意味が無く、/japan から外した (2026-10-21)。テーマの全国の推移は系列が無ければ出さず、refresh-japan-series は無い系列を作らない",
  },
  {
    id: "retired-geo-content-pipeline",
    prefix: "app/geo/content-pipeline/",
    reason:
      "販売・媒体展開の運用台帳でWeb readerが無い。.local/geo-content-pipeline/へ移行済み",
  },
  ...NONCOMMERCIAL_KSJ_DATA_IDS.map((dataId) => ({
    id: `license-remediation-ksj-${dataId.toLowerCase()}`,
    prefix: `gis/mlit-ksj/${dataId}/`,
    reason:
      "公式利用条件がnon-commercialのためpublic R2 source mirrorを撤去し、ローカル処理だけに限定する",
  })),
  {
    id: "retired-estat-table-0004006330",
    prefix: "estat-tables/0004006330/",
    bucket: "private",
    reason:
      "有効な指標から参照されない e-Stat の表の写し。2026-11-15 オーナー承認で削除。台帳 estat.table-snapshots から先に外す",
  },
  {
    id: "retired-youtube-master-station-passengers",
    prefix: "video/station-passengers-47/",
    reason:
      "YouTube 撤退 (2026-07-27) により用途消滅。22 分の長尺で Shorts/Reel 規格に転用不可。posts.json id=484 は platform=youtube のみ",
  },
  {
    id: "retired-youtube-master-migration-flow",
    prefix: "video/migration-flow-47/",
    reason: "同上 (47 県まとめ長尺・YouTube 専用)",
  },
];

/**
 * 上書き可否 (regenerable / authoritative) と書く場所 (ci / mac) の区分は隣の `r2-key-classes.ts` が持つ。
 *
 * 絶対に削除しない prefix。RETENTION_TARGETS がこれらと重なれば起動時に落とす。
 * (配信データ・再生成コストの高い派生物・正典が保持を明示しているもの)
 */
const PROTECTED_PREFIXES = [
  `${RANKING_R2_PREFIX}/`,
  "app/ranking-items/",
  "app/blog/",
  "app/areas/",
  "app/survey/",
  "app/category/",
  `${STATS_R2_PREFIX}/`,
  "app/correlation/",
  "app/home/",
  "app/page-components/",
  "app/affiliate-ads/",
  "app/gis-cross/",
  "staging/image-cache/",
  "incremental-cache/",
  "sns/",
  "note/",
  "ges/",
  "gis/",
  "estat-catalog/",
  // video/ は一括保護しない (YouTube 撤退で一部が不要になったため)。
  // 代わりに「他チャネルで生きている master」を個別に保護する。
  "video/highway-history/", // Instagram 投稿の master (posts.json id=510)
  "video/yoy-47/", // YouTube と X の両方に投稿実績あり
  "video/site-intro/", // 用途未確定の dormant。判断がつくまで消さない
];

function assertTargetsAreSafe(): void {
  for (const target of RETENTION_TARGETS) {
    if (!target.prefix.endsWith("/")) {
      throw new Error(`[unsafe target] prefix must end with "/": ${target.prefix}`);
    }
    for (const protectedPrefix of PROTECTED_PREFIXES) {
      const isExactLicenseRemediation =
        protectedPrefix === "gis/" &&
        NONCOMMERCIAL_KSJ_PREFIXES.has(target.prefix);
      if (
        !isExactLicenseRemediation &&
        (target.prefix.startsWith(protectedPrefix) ||
          protectedPrefix.startsWith(target.prefix))
      ) {
        throw new Error(
          `[unsafe target] "${target.prefix}" overlaps protected prefix "${protectedPrefix}"`,
        );
      }
    }
  }

  const ids = RETENTION_TARGETS.map((t) => t.id);
  const duplicated = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (duplicated.length > 0) {
    throw new Error(`[unsafe target] duplicated id: ${duplicated.join(", ")}`);
  }
}

function parseArgs(): { apply: boolean; targetId?: string } {
  const args = process.argv.slice(2);
  const targetIdx = args.indexOf("--target");
  const targetId = targetIdx >= 0 ? args[targetIdx + 1] : undefined;

  if (targetIdx >= 0 && !targetId) {
    throw new Error("--target requires an id");
  }
  if (args.includes("--apply") && !targetId) {
    throw new Error("--apply requires one explicit --target; broad deletion is forbidden");
  }
  if (targetId && ![...RETENTION_TARGETS, ...LICENSE_RETENTION_TARGETS].some((t) => t.id === targetId)) {
    throw new Error(
      `unknown --target "${targetId}". known: ${RETENTION_TARGETS.map((t) => t.id).join(", ")}`,
    );
  }

  return { apply: args.includes("--apply"), targetId };
}

async function deleteKeys(keys: string[]): Promise<{ deleted: number; errors: number }> {
  const chunkSize = 1000;
  let deleted = 0;
  let errors = 0;

  for (let i = 0; i < keys.length; i += chunkSize) {
    const chunk = keys.slice(i, i + chunkSize);
    const result = await deleteMultipleFromR2(chunk);
    deleted += result.deleted.length;
    errors += result.errors.length;

    for (const error of result.errors.slice(0, 10)) {
      console.error(`FAIL ${error.key}: ${error.message}`);
    }

    console.log(
      `  delete progress: ${Math.min(i + chunkSize, keys.length)} / ${keys.length} ` +
        `(deleted=${deleted}, errors=${errors})`,
    );
  }

  return { deleted, errors };
}

type PrivateStore = { list(prefix: string): Promise<{ key: string; size: number }[]>; delete(key: string): Promise<void> };

/** 非公開 bucket の写しは、台帳 (estat.table-snapshots) に残っている表なら消さない。 */
async function openPrivateStore(target: RetentionTarget): Promise<PrivateStore> {
  const match = /^estat-tables\/(\d{10})\/$/.exec(target.prefix);
  if (!match) throw new Error(`[unsafe target] private retention supports estat-tables/<id>/ only: ${target.prefix}`);
  const { readFileSync } = await import("node:fs");
  const { pathToFileURL } = await import("node:url");
  const root = path.resolve(__dirname, "../../../..");
  const { datasetPath } = (await import(pathToFileURL(path.join(root, "config/datasets.mjs")).href)) as { datasetPath: (id: string) => string };
  const ledgerPath = path.resolve(root, datasetPath("estat.table-snapshots"));
  const ledger = JSON.parse(readFileSync(ledgerPath, "utf8")) as { tables: { statsDataId: string }[] };
  if (ledger.tables.some((table) => table.statsDataId === match[1])) {
    throw new Error(`[unsafe target] ${match[1]} is still in the snapshot ledger; remove the ledger row first`);
  }
  const { createR2Store } = (await import(new URL("../lib/clients/private-r2-store.mjs", pathToFileURL(__filename)).href)) as {
    createR2Store: (options: { bucket: string }) => PrivateStore;
  };
  const { R2_PRIVATE_BUCKET } = await import("./r2-key-classes");
  return createR2Store({ bucket: R2_PRIVATE_BUCKET });
}

async function deletePrivateKeys(store: PrivateStore, prefix: string, keys: string[]): Promise<{ deleted: number; errors: number }> {
  let deleted = 0;
  let errors = 0;
  for (const key of keys) {
    try { await store.delete(key); deleted++; } catch (error) { errors++; console.error(`FAIL ${key}: ${error instanceof Error ? error.message : error}`); }
  }
  const remaining = await store.list(prefix);
  if (remaining.length) { errors += remaining.length; console.error(`remaining after delete: ${remaining.length}`); }
  console.log(`  private delete: deleted=${deleted}, errors=${errors}`);
  return { deleted, errors };
}

async function main(): Promise<void> {
  assertTargetsAreSafe();
  const { apply, targetId } = parseArgs();

  if (apply) {
    assertR2WriteAllowed({ op: "r2-retention --apply (R2 retired prefix deletion)" });
  }

  const exactTarget = LICENSE_RETENTION_TARGETS.find((target) => target.id === targetId);
  if (exactTarget) {
    if (process.env.NODE_ENV === "development" ||
      (process.env.CLOUDFLARE_R2_BUCKET_NAME && process.env.CLOUDFLARE_R2_BUCKET_NAME !== SITE.r2Bucket)) {
      throw new Error("License retention requires remote stats47 bucket, not local/other-site data");
    }
    if (apply) assertRetentionDateReached(exactTarget.notBefore);
    const actual = await listLicenseRetentionObjects(exactTarget.prefixes);
    // 試行では、台帳と違う実物をキー・バイト数・ETag で出し、承認前の照合に使えるようにする
    if (!apply) {
      const known = new Set(exactTarget.objects.map((object) => JSON.stringify(object)));
      for (const object of actual) if (!known.has(JSON.stringify(object))) console.log(`UNLISTED ${JSON.stringify(object)}`);
    }
    assertUnchangedRetentionInventory(exactTarget.objects, actual);
    console.log(JSON.stringify({ target: exactTarget.id, mode: apply ? "apply" : "dry-run",
      objects: actual.length, bytes: actual.reduce((sum, object) => sum + object.bytes, 0),
      inventory: "EXACT_KEY_SIZE_ETAG_MATCH" }));
    if (apply) {
      const result = await deleteKeys(exactTarget.objects.map((object) => object.key));
      const remaining = await listLicenseRetentionObjects(exactTarget.prefixes);
      if (result.errors || result.deleted !== actual.length || remaining.length) {
        throw new Error(`License retention incomplete: deleted=${result.deleted}, remaining=${remaining.length}`);
      }
      console.log("License retention complete: exact approved objects deleted, remote remainder=0");
    }
    return;
  }

  const targets = targetId
    ? RETENTION_TARGETS.filter((t) => t.id === targetId)
    : RETENTION_TARGETS;

  console.log(`mode: ${apply ? "APPLY (delete)" : "dry-run"}`);
  console.log(`targets: ${targets.length} / ${RETENTION_TARGETS.length}`);
  console.log("");

  let totalSize = 0;
  let totalCount = 0;
  let totalDeleted = 0;
  let totalErrors = 0;

  for (const target of targets) {
    const privateStore = target.bucket === "private" ? await openPrivateStore(target) : null;
    const files = privateStore
      ? (await privateStore.list(target.prefix)).map((o) => ({ key: o.key, size: o.size }))
      : await listFromR2WithSize(target.prefix);
    const size = files.reduce((sum, f) => sum + f.size, 0);
    totalSize += size;
    totalCount += files.length;

    console.log(`## ${target.id}  (${target.prefix})`);
    console.log(`   ${target.reason}`);
    console.log(`   objects: ${files.length} / size: ${formatBytes(size)}`);

    if (files.length > 0) {
      for (const file of files.slice(0, 3)) {
        console.log(`   e.g. ${file.key}`);
      }
      if (files.length > 3) console.log(`   ... (+${files.length - 3})`);
    }

    if (apply && files.length > 0) {
      if (NONCOMMERCIAL_KSJ_PREFIXES.has(target.prefix)) {
        const expected = LICENSE_RETENTION_TARGETS[0].objects.filter((object) => object.key.startsWith(target.prefix));
        assertUnchangedRetentionInventory(expected, await listLicenseRetentionObjects([target.prefix]));
      }
      const result = privateStore
        ? await deletePrivateKeys(privateStore, target.prefix, files.map((f) => f.key))
        : await deleteKeys(files.map((f) => f.key));
      totalDeleted += result.deleted;
      totalErrors += result.errors;
    }

    console.log("");
  }

  console.log("=".repeat(60));
  console.log(`total objects: ${totalCount}`);
  console.log(`total size:    ${formatBytes(totalSize)}`);

  if (apply) {
    console.log(`deleted:       ${totalDeleted}`);
    console.log(`errors:        ${totalErrors}`);
    if (totalErrors > 0) process.exitCode = 1;
  } else {
    console.log("");
    console.log("dry-run only. Add --apply to delete.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
