/**
 * MLIT KSJ zip ダウンロード・GeoJSON 抽出
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import unzipper from "unzipper";

import * as shapefile from "shapefile";

import type { KsjCodeConfig } from "./types";

interface UnzipperFile {
  path: string;
  buffer(): Promise<Buffer>;
}

export function sanitizeArchiveBaseName(rawPath: string, fallbackIndex: number): string {
  const rawBase = path.basename(rawPath, path.extname(rawPath));
  const administrativeCode = rawBase.match(/^(\d{5})(?:_|$)/)?.[1];
  if (administrativeCode) return administrativeCode;
  const ascii = rawBase
    .replace(/[^\x20-\x7e]/g, "-")
    .replace(/[^A-Za-z0-9._~-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return ascii || `archive-entry-${String(fallbackIndex).padStart(4, "0")}`;
}

/**
 * ダウンロード URL を構築
 */
export function buildDownloadUrl(
  def: Pick<KsjCodeConfig, "downloadUrlPattern">,
  version: string,
  prefCode?: string,
  meshCode?: string,
): string {
  if (!def.downloadUrlPattern) {
    throw new Error("downloadUrlPatternがない公式manifest取得型データセットです");
  }
  let url = def.downloadUrlPattern.replace(/\{VERSION\}/g, version);
  if (prefCode) {
    url = url.replace(/\{PREF\}/g, prefCode);
  }
  if (meshCode) {
    url = url.replace(/\{MESHCODE\}/g, meshCode);
  }
  const unresolved = url.match(/\{[A-Z]+\}/g);
  if (unresolved) {
    throw new Error(`ダウンロードURLに未解決の変数があります: ${unresolved.join(", ")}`);
  }
  return url;
}

/**
 * zip をダウンロードして /tmp/ に保存
 */
export async function downloadZip(
  url: string,
  dataId: string,
  version: string,
  scope?: string,
): Promise<string> {
  const suffix = scope ? `-${scope}` : "";
  const zipPath = `/tmp/mlit-ksj-${dataId}-${version}${suffix}.zip`;

  // 通常取得は常に公式URLから取り直す。中断時のpartial zipを正規データとして
  // 再利用しない。明示的な再利用はpipelineの --skip-download だけが担う。
  if (fs.existsSync(zipPath)) {
    fs.unlinkSync(zipPath);
  }

  console.log(`  ダウンロード中: ${url}`);
  const response = await fetch(url, {
    headers: {
      "User-Agent": "stats47-gis-pipeline/1.0",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Download failed: ${response.status} ${response.statusText} for ${url}`
    );
  }

  const body = response.body;
  if (!body) {
    throw new Error("Response body is null");
  }

  const writeStream = fs.createWriteStream(zipPath);
  await pipeline(Readable.fromWeb(body as never), writeStream);

  const stat = fs.statSync(zipPath);
  console.log(`  保存完了: ${zipPath} (${formatBytes(stat.size)})`);

  return zipPath;
}

/**
 * zip から GeoJSON ファイルを抽出
 *
 * UTF-8/ ディレクトリ内の .geojson ファイルを優先。
 * なければ直下の .geojson を探す。
 */
export async function extractGeoJson(
  zipPath: string,
  geojsonDirInZip: string,
  encodingOverride?: 'utf-8' | 'shift-jis',
): Promise<string[]> {
  const extractDir = zipPath.replace(/\.zip$/, "");
  if (!fs.existsSync(extractDir)) {
    fs.mkdirSync(extractDir, { recursive: true });
  }

  const geojsonFiles: string[] = [];
  const usedOutputNames = new Set<string>();

  const directory = await unzipper.Open.file(zipPath);
  const isLegacyGeoJson = (entryPath: string) => /shift[-_]?jis\//i.test(entryPath);
  const hasTargetGeoJson = geojsonDirInZip !== "" && directory.files.some(
    (entry: { path: string }) => entry.path.endsWith(".geojson") &&
      entry.path.includes(geojsonDirInZip) && !isLegacyGeoJson(entry.path)
  );

  for (const [entryIndex, entry] of directory.files.entries()) {
    const entryPath = entry.path;

    // .geojson ファイルのみ対象
    if (!entryPath.endsWith(".geojson")) continue;

    // UTF-8 ディレクトリ内を優先
    const isInTargetDir =
      !hasTargetGeoJson || entryPath.includes(geojsonDirInZip);
    // Shift-JIS ディレクトリは除外
    const isShiftJis = isLegacyGeoJson(entryPath);

    if (!isInTargetDir && geojsonDirInZip !== "") continue;
    if (isShiftJis) continue;

    const safeBase = sanitizeArchiveBaseName(entryPath, entryIndex);
    let outputName = `${safeBase}.geojson`;
    let duplicateIndex = 2;
    while (usedOutputNames.has(outputName)) {
      outputName = `${safeBase}-${duplicateIndex}.geojson`;
      duplicateIndex += 1;
    }
    usedOutputNames.add(outputName);
    const outputPath = path.join(extractDir, outputName);
    const content = await entry.buffer();
    // Legacy-encoding compatibility for A42–A44 originals; remove when all supported archives provide valid UTF-8 GeoJSON.
    // Only an explicitly verified DBF encoding authorizes this fallback. Never mix
    // partially extracted GeoJSON with a second representation of the same data.
    try {
      // 1GB 級の原典 (A45 北海道) は 1 本の文字列にできないため、分けて検査する。
      const decoder = new TextDecoder("utf-8", { fatal: true });
      for (let at = 0; at < content.length; at += 64 * 1024 * 1024)
        decoder.decode(content.subarray(at, at + 64 * 1024 * 1024), { stream: true });
      decoder.decode();
    } catch (error) {
      if (!encodingOverride) throw error;
      const files = await extractAndConvertShapefile(zipPath, extractDir, encodingOverride);
      if (!files.length) throw error;
      return files;
    }
    fs.writeFileSync(outputPath, content);
    geojsonFiles.push(outputPath);
    console.log(
      `  抽出: ${outputName} (${formatBytes(content.length)})`
    );
  }

  if (geojsonFiles.length === 0) {
    // GeoJSON がない場合 → Shapefile からの変換を試みる
    console.log(`  GeoJSON 未検出。Shapefile からの変換を試みます...`);
    const shpFiles = await extractAndConvertShapefile(zipPath, extractDir, encodingOverride);
    if (shpFiles.length === 0) {
      throw new Error(
        `GeoJSON/Shapefile not found in zip: ${zipPath}`
      );
    }
    return shpFiles;
  }

  return geojsonFiles;
}

/**
 * 一時ファイルをクリーンアップ
 */
export function cleanupTempFiles(zipPath: string): void {
  const extractDir = zipPath.replace(/\.zip$/, "");
  if (fs.existsSync(extractDir)) {
    fs.rmSync(extractDir, { recursive: true, force: true });
  }
  if (fs.existsSync(zipPath)) {
    fs.unlinkSync(zipPath);
  }
}

/**
 * zip から Shapefile を抽出し、Node.js の shapefile ライブラリで GeoJSON に変換
 */
export function resolveShapefileEncoding(cpg?: string, override?: 'utf-8' | 'shift-jis'): string {
  if (override) return override;
  const label = cpg?.trim().toLowerCase().replace(/[_\s-]/g, '');
  return label && ['shiftjis', 'sjis', '932', 'cp932', 'windows31j'].includes(label) ? 'shift-jis' : 'utf-8';
}

async function extractAndConvertShapefile(
  zipPath: string,
  extractDir: string,
  encodingOverride?: 'utf-8' | 'shift-jis',
): Promise<string[]> {
  const directory = await unzipper.Open.file(zipPath);

  // .shp / .dbf / .prj を全て抽出
  const shpEntries = new Map<string, Map<string, UnzipperFile>>();
  for (const entry of directory.files) {
    const ext = path.extname(entry.path).toLowerCase();
    if ([".shp", ".dbf", ".shx", ".prj", ".cpg"].includes(ext)) {
      const base = path.basename(entry.path, ext);
      if (!shpEntries.has(base)) shpEntries.set(base, new Map());
      shpEntries.get(base)!.set(ext, entry);
    }
  }

  const geojsonFiles: string[] = [];

  let shapeIndex = 0;
  for (const [rawBaseName, files] of shpEntries) {
    const shpEntry = files.get(".shp");
    const dbfEntry = files.get(".dbf");
    if (!shpEntry || !dbfEntry) continue;

    // ファイルを /tmp に書き出す
    const baseName = sanitizeArchiveBaseName(rawBaseName, shapeIndex++);
    const shpPath = path.join(extractDir, `${baseName}.shp`);
    const dbfPath = path.join(extractDir, `${baseName}.dbf`);
    fs.writeFileSync(shpPath, await shpEntry.buffer());
    fs.writeFileSync(dbfPath, await dbfEntry.buffer());

    // .prj があれば書き出す
    const prjEntry = files.get(".prj");
    if (prjEntry) {
      fs.writeFileSync(
        path.join(extractDir, `${baseName}.prj`),
        await prjEntry.buffer()
      );
    }

    // .cpg で文字エンコーディングを確認
    const cpgEntry = files.get(".cpg");
    const encoding = resolveShapefileEncoding(cpgEntry ? (await cpgEntry.buffer()).toString() : undefined, encodingOverride);

    // shapefile ライブラリで GeoJSON に変換
    console.log(
      `  Shapefile→GeoJSON: ${baseName} (encoding: ${encoding})`
    );
    const features: Array<{
      type: "Feature";
      geometry: unknown;
      properties: Record<string, unknown> | null;
    }> = [];

    const dbfBuffer = fs.readFileSync(dbfPath);
    const shpBuffer = fs.readFileSync(shpPath);

    const source = await shapefile.open(
      shpBuffer,
      dbfBuffer,
      { encoding }
    );

    let result = await source.read();
    while (!result.done) {
      features.push(result.value as never);
      result = await source.read();
    }

    const geojson = {
      type: "FeatureCollection" as const,
      features,
    };

    const outputPath = path.join(extractDir, `${baseName}.geojson`);
    fs.writeFileSync(outputPath, JSON.stringify(geojson), "utf-8");
    geojsonFiles.push(outputPath);

    const stat = fs.statSync(outputPath);
    console.log(
      `  変換完了: ${baseName}.geojson (${formatBytes(stat.size)}, ${features.length} features)`
    );
  }

  return geojsonFiles;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}
