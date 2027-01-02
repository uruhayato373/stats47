import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sugarBeetHarvestVolume: MetricConfig = {
  "key": "sugar-beet-harvest-volume",
  "title": "てんさいの収穫量",
  "unit": "t",
  "category": "agriculture",
  "description": "砂糖の原料になるてんさい（ビート）を収穫した量。",
  "note": "特定作物統計の長期累年の値。全国の9割以上が北海道で、ほかの県の栽培はその後減り、1968年からは北海道だけに値がある。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「作物統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "てんさいの収穫量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007054655",
        "table": "作物統計_14_収穫量累年統計_てんさい_北海道(昭和33年～平成24年)",
        "valueColumn": "収穫量/t",
        "dataYear": "1959〜1960年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500221.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric sugar-beet-harvest-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric sugar-beet-harvest-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/sugar-beet-harvest-volume.json"
      }
    },
    "displayName": "農林水産省「作物統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221"
  },
  "seriesEnd": {
    "lastYear": 1960,
    "reason": "1962年と1963年は北海道の値が無く、1964年からは値のある県が5つに満たない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1959,
    "to": 1960
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "crop-statistics",
  "isActive": false
};
