import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const localGovernmentEducationBuildingFloorArea: MetricConfig = {
  "key": "local-government-education-building-floor-area",
  "title": "自治体が持つ教育施設の延べ床面積",
  "unit": "万m²",
  "category": "construction",
  "description": "県内の都道府県・市区町村が持つ、学校などの教育施設の延べ床面積。",
  "note": "都道府県と市区町村などが持つ建物の延べ床面積の総量。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「建築物ストック統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600940",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "自治体が持つ教育施設の延べ床面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600940",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031757156",
        "table": "公共の非住宅建築物－地方公共団体",
        "valueColumn": "※平成28年度公共施設状況調より/教育施設",
        "dataYear": "2011〜2016年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600940 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric local-government-education-building-floor-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric local-government-education-building-floor-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/local-government-education-building-floor-area.json"
      }
    },
    "displayName": "国土交通省「建築物ストック統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600940"
  },
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "この統計の県別の表は2016年度が最新"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2016
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "building-stock-statistics",
  "isActive": false
};
