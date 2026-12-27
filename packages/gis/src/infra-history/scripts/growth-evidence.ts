/**
 * `geo-analysis/growth/` が検算して残した evidence を読む。手元の原稿 (contents/blog/<slug>) を先に見て、
 * 公開して原稿が消えたあとは公開 R2 の同じ記事から読む (`ingest-geo-growth-metrics.mjs` と同じ)。
 */
import * as fs from "node:fs";
import * as path from "node:path";

import { SITE } from "@stats47/types";
import { parse } from "csv-parse/sync";

const ROOT = path.resolve(__dirname, "../../../../..");
const FETCH_TIMEOUT_MS = 60_000;

async function readEvidence(slug: string, name: string): Promise<string> {
  const local = path.join(ROOT, "contents/blog", slug, "data/evidence", name);
  if (fs.existsSync(local)) return fs.readFileSync(local, "utf8");
  const url = `${process.env.R2_PUBLIC_FETCH_URL ?? SITE.r2PublicBaseUrl}/app/blog/${slug}/data/evidence/${name}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
  return response.text();
}

/** 検算が PASS の版の表だけを返す */
export async function readVerifiedTables(slug: string, files: readonly string[]) {
  const [conservation, ...tables] = await Promise.all(["conservation.json", ...files].map((file) => readEvidence(slug, file)));
  const { status, passed, total } = JSON.parse(conservation) as { status: string; passed: number; total: number };
  if (status !== "PASS" || passed !== total) throw new Error(`${slug} の検算が PASS でない (${passed}/${total})`);
  return { checks: total, tables: tables.map((text) => parse(text, { columns: true, skip_empty_lines: true }) as Record<string, string>[]) };
}

/** `.local/r2/<key>` に書く。R2 へは書かない */
export function writeLocalR2(key: string, value: unknown): number {
  const outFile = path.join(ROOT, ".local/r2", key);
  const text = `${JSON.stringify(value)}\n`;
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, text);
  return Buffer.byteLength(text);
}
