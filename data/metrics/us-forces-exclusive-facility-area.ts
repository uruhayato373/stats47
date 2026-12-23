import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const usForcesExclusiveFacilityArea: MetricConfig = {
  "key": "us-forces-exclusive-facility-area",
  "title": "在日米軍専用施設の面積",
  "subtitle": "2025年度",
  "unit": "千㎡",
  "category": "administrativefinancial",
  "description": "在日米軍だけが使う施設と区域の土地の面積。",
  "note": "自衛隊と共同で使う施設は含まない。施設がない県は0。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "防衛省「在日米軍施設・区域の状況」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00700011",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "専用施設の都道府県別面積のCSVを読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00700011",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000040430775",
        "table": "在日米軍施設・区域の状況（専用施設）都道府県別面積",
        "valueColumn": "面積（千㎡）",
        "dataYear": "2025年度",
        "accessedAt": "2026-12-24",
        "extraction": "CSVをSHA-256で照合し、見出しと県名を確かめて読む（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "県の面積から計算した全体に占める割合が、公表の割合と一致することを確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric us-forces-exclusive-facility-area --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric us-forces-exclusive-facility-area --src-dir /tmp/stats47-source-files --write-local --out /tmp/us-forces-exclusive-facility-area.json"
      }
    },
    "displayName": "防衛省「在日米軍施設・区域の状況」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00700011"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2025,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "防衛省が管理する施設・区域の面積の記録で、統計調査ではない",
  "isActive": true,
};
