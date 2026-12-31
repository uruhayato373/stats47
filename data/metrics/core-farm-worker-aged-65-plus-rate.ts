import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const coreFarmWorkerAged65PlusRate: MetricConfig = {
  "key": "core-farm-worker-aged-65-plus-rate",
  "title": "基幹的農業従事者に占める65歳以上の割合",
  "subtitle": "個人経営体",
  "description": "ふだん仕事として主に自営の農業に従事している人のうち、65歳以上の人の割合。",
  "note": "2020年と2025年の2月1日現在。個人経営体の世帯員だけを数え、法人などに雇われている人は含まない。",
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
      "description": "65歳以上の5つの年齢階層の人数を足し、男女計で割る。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500209",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040483794",
        "table": "確報 第2 総括編 Ⅱ-54(1)ア 年齢階層別の基幹的農業従事者数",
        "valueColumn": "男女計 65歳以上の合計 ÷ 男女計 計 × 100",
        "dataYear": "2020年・2025年",
        "accessedAt": "2026-12-25",
        "extraction": "ファイルをSHA-256で照合し、見出しと県名の並びを確かめて人数から割合を計算する（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47都道府県の年齢階層別の人数の合計が、両方の年で全国の値と一致することを確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric core-farm-worker-aged-65-plus-rate --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric core-farm-worker-aged-65-plus-rate --src-dir /tmp/stats47-source-files --write-local --out /tmp/core-farm-worker-aged-65-plus-rate.json"
      }
    },
    "displayName": "農林水産省「2025年農林業センサス」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500209"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072881",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1012",
        "1013",
        "1014",
        "1015",
        "1016"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-41",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072881"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2020,
    "to": 2025
  },
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
