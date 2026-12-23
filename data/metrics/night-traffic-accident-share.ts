import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nightTrafficAccidentShare: MetricConfig = {
  "key": "night-traffic-accident-share",
  "title": "夜間に起きた交通事故の割合",
  "subtitle": "死亡・負傷事故のうち",
  "unit": "％",
  "category": "safetyenvironment",
  "description": "死亡か負傷のあった交通事故のうち、日の入りから日の出までに起きた事故の割合。",
  "note": "死亡か負傷のあった交通事故のうちの割合。夜間は日の入りから日の出まで。件数の割合なので、県の事故の多さや人口当たりの危険度は表さない。事故が起きた都道府県で数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "警察庁「交通事故統計情報のオープンデータ」本票（2025年）",
        "url": "https://www.npa.go.jp/publications/statistics/koutsuu/opendata/index_opendata.html",
        "license": "公共データ利用規約（第1.0版）(https://www.npa.go.jp/rules/index.html)。出典を明記しstats47が集計。"
      },
      "description": "本票の事故1件ごとの記録を都道府県別に数え、昼夜の区分21・22・23に当たる件数を全件数で割った値。",
      "provenance": {
        "publicationIndexUrl": "https://www.npa.go.jp/publications/statistics/koutsuu/opendata/index_opendata.html",
        "url": "https://www.npa.go.jp/publications/statistics/koutsuu/opendata/2025/honhyo_2025.csv",
        "table": "本票（2025年）",
        "valueColumn": "昼夜の区分21・22・23",
        "dataYear": "2025年",
        "accessedAt": "2026-12-24",
        "extraction": "取得定義の県コードの写像で47県に集計（packages/ops/src/open-data/ingest-source-files.mjs）。コードの意味は警察庁のコード表による。SHA-256は取得定義のスナップショットで固定。",
        "verification": "全国の夜間76,371件（287,023件の26.6%）が「令和7年中の交通事故の発生状況」の夜間の件数と一致。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric night-traffic-accident-share --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric night-traffic-accident-share --src-dir /tmp/stats47-source-files --write-local --out /tmp/night-traffic-accident-share.json"
      }
    },
    "displayName": "警察庁「交通事故統計情報のオープンデータ」本票（2025年）",
    "url": "https://www.npa.go.jp/publications/statistics/koutsuu/opendata/index_opendata.html"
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
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "traffic-accident-statistics",
  "isActive": true,
};
