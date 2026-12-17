/**
 * 国土数値情報（MLIT KSJ）データセット型定義
 */

export type KsjGeometryType = "point" | "line" | "polygon" | "mesh" | "mixed";
export type KsjCoverage = "national" | "prefecture" | "mesh" | "region";
export type KsjLicense =
  | "cc-by-4.0"
  | "cc-by-4.0-partial"
  | "commercial-ok"
  | "non-commercial";
export type KsjCategory =
  | "land"
  | "policy"
  | "facility"
  | "transport"
  | "statistics";

export interface KsjSimplifyOptions {
  /** topojson quantize パラメータ（例: 1e5） */
  quantize: number;
  /** topojson simplify の quantile パラメータ（0〜1。0.01 = 上位99%の頂点を保持） */
  simplifyQuantile: number;
}

/**
 * pipeline 実行時に必要な技術設定だけを保持するslim型。
 * 純メタデータ (name, category, license 等) のSSOTは `datasets.ts`。
 */
export interface KsjCodeConfig {
  dataId: string;
  /** ダウンロード URL テンプレート。{VERSION}/{PREF}/{MESHCODE} を含む */
  downloadUrlPattern?: string;
  /** 公式ページのDownLd manifestから配布単位を決定的に選ぶデータセット。 */
  officialPageDiscovery?: true;
  /** zip 内の GeoJSON 格納パス */
  geojsonDirInZip: string;
  /** 明示されたDBF文字コード。CPGがない旧資料の再現に使用する。 */
  shapefileEncoding?: 'utf-8' | 'shift-jis';
  /** 簡略化パラメータ。省略時は geometryType から派生 */
  simplifyOptions?: KsjSimplifyOptions;
}

/**
 * `datasets.ts`の純メタデータとregistryのKsjCodeConfigをマージした実行時オブジェクト。
 * pipeline.ts 内部で組み立てる。
 */
export interface KsjResolvedDataset {
  dataId: string;
  name: string;
  nameEn: string;
  category: KsjCategory;
  geometryType: KsjGeometryType;
  coverage: KsjCoverage;
  license: string;
  latestVersion: string;
  downloadUrlPattern: string;
  geojsonDirInZip: string;
  shapefileEncoding?: 'utf-8' | 'shift-jis';
  simplifyOptions: KsjSimplifyOptions;
  attribution: string;
}

export interface KsjPipelineOptions {
  dataId: string;
  version?: string;
  prefCode?: string;
  /** 1次メッシュ単位で配布されるデータの4桁コード */
  meshCode?: string;
  outputDir?: string;
  /** 既存の zip を再利用する */
  skipDownload?: boolean;
}

import type { ObservedAttributes } from "./attribute-inventory";

export interface KsjPipelineResult {
  dataId: string;
  version: string;
  prefCode?: string;
  meshCode?: string;
  outputFiles: Array<{
    path: string;
    sizeBytes: number;
    featureCount: number;
  }>;
  totalDurationMs: number;
  /** 公式の GeoJSON から読んだ属性名 (GeoJSON ファイルごと)。記録するのは呼び出し側 (attribute-inventory.ts) */
  observedAttributes: ObservedAttributes[];
}
