import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const thirdFlushCrudeTeaProductionVolume: MetricConfig = {
  "key": "third-flush-crude-tea-production-volume",
  "title": "三番茶の荒茶の生産量",
  "unit": "t",
  "category": "agriculture",
  "description": "夏に三度目に摘んだ三番茶からつくった荒茶の量。",
  "note": "特定作物統計の値。荒茶は、摘んだ葉を蒸してもみ、乾かした仕上げ前の茶。主産県だけを調べた年があり、値の無い県は生産が無いとは限らない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「作物統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "三番茶の荒茶の生産量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000012198279",
        "table": "統計表（平成22年産）（2011年8月26日公表）_6_工芸農作物_工芸農作物の収穫量_茶_茶期別摘採面積・生葉収穫量・荒茶生産量（主産県別）",
        "valueColumn": "三番茶/荒茶生産量/(13)/t",
        "dataYear": "2004〜2010年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500221.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric third-flush-crude-tea-production-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric third-flush-crude-tea-production-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/third-flush-crude-tea-production-volume.json"
      }
    },
    "displayName": "農林水産省「作物統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221"
  },
  "seriesEnd": {
    "lastYear": 2010,
    "reason": "この表の形で e-Stat にある表計算ファイルは2010年産の分が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2004, 2005, 2006, 2007, 2009, 2010]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
