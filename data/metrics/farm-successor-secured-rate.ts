import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmSuccessorSecuredRate: MetricConfig = {
  "key": "farm-successor-secured-rate",
  "title": "後継者を確保している農業経営体の割合",
  "description": "農業経営体のうち、後継者を確保している経営体の割合。親族のほか、経営の中や外の人材に引き継ぐ場合を含む。",
  "note": "2020年と2025年の2月1日現在。5年以内に引き継ぐ予定がない経営体も分母に含む。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「2025年農林業センサス」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500209",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "後継者を確保している経営体の数を、農業経営体の合計で割る。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500209",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040483790",
        "table": "確報 第2 総括編 Ⅱ-50 後継者の確保状況別経営体数",
        "valueColumn": "合計 後継者を確保している 小計 ÷ 合計 計 × 100",
        "dataYear": "2025年",
        "accessedAt": "2026-12-25",
        "extraction": "ファイルをSHA-256で照合し、見出しと県名の並びを確かめて経営体数から割合を計算する（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47都道府県の経営体数の合計が、全国836,054経営体・うち確保301,060経営体と一致することを確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric farm-successor-secured-rate --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric farm-successor-secured-rate --src-dir /tmp/stats47-source-files --write-local --out /tmp/farm-successor-secured-rate.json"
      }
    },
    "displayName": "農林水産省「2025年農林業センサス」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500209"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072876",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1002"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-36",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072876"
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001926067",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農林水産省「2025年農林業センサス」",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001926067"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": ["prefecture"]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2020,
      2025
    ]
  },
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "agriculture-forestry-census",
  "isActive": true
};
