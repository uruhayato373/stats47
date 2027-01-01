import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agriculturalManagementEntityCount: MetricConfig = {
  "key": "agricultural-management-entity-count",
  "title": "農業経営体数",
  "subtitle": "個人経営体と団体経営体の合計",
  "description": "農産物の生産や農作業の受託を一定の規模以上で行う経営体の数。経営耕地が30a以上の世帯や法人などを数える。",
  "note": "調査年の2月1日現在。",
  "unit": "経営体",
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
      "description": "農業経営体の計を、2025年と2020年の列から読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500209",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040483737",
        "table": "確報 第2 総括編 Ⅱ-1 農業経営体数",
        "valueColumn": "農業経営体 計（令和7年・令和2年）",
        "dataYear": "2020年・2025年",
        "accessedAt": "2026-12-25",
        "extraction": "ファイルをSHA-256で照合し、見出しと県名の並びを確かめて読む（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47都道府県の合計が、2025年836,054・2020年1,075,705の全国値と一致することを確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric agricultural-management-entity-count --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric agricultural-management-entity-count --src-dir /tmp/stats47-source-files --write-local --out /tmp/agricultural-management-entity-count.json"
      }
    },
    "displayName": "農林水産省「2025年農林業センサス」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500209"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072843",
    "cdCat02": "1005",
    "areaTables": "agri-census-2020-03",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072843"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003156101",
        "cdCat01": "001",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003156101"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055027",
        "cdCat01": "001",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055027"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003278785",
        "cdCat01": "100",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003278785"
      },
      "areaRemap": "single-prefecture-region",
      "entities": [
        "prefecture"
      ],
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015,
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "agriculture-forestry-census",
  "isActive": true
};
