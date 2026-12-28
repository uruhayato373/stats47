import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const doctorlessDistrictCount: MetricConfig = {
  "key": "doctorless-district-count",
  "title": "無医地区の数",
  "subtitle": "2025年10月",
  "unit": "地区",
  "category": "socialsecurity",
  "description": "医療機関が無く、中心から半径4キロメートルの範囲に50人以上が住んでいて、医療機関を簡単に利用できない地区の数。",
  "note": "2025年10月末の値。無医地区に準じる地区は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「無医地区等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450122",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県別の無医地区数の合計を読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450122",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040482528",
        "table": "第1表 都道府県別・人口規模別、無医地区等数",
        "valueColumn": "無医地区数の合計",
        "dataYear": "2025年10月",
        "accessedAt": "2026-12-24",
        "extraction": "原本をSHA-256で照合し、シートと列を見出しの文字で特定する（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47都道府県の合計が、公表の全国計と一致することを確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric doctorless-district-count --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric doctorless-district-count --src-dir /tmp/stats47-source-files --write-local --out /tmp/doctorless-district-count.json"
      }
    },
    "displayName": "厚生労働省「無医地区等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450122"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2025,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "doctorless-district-survey",
  "isActive": true,
};
