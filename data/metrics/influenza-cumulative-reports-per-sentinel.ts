import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const influenzaCumulativeReportsPerSentinel: MetricConfig = {
  "key": "influenza-cumulative-reports-per-sentinel",
  "title": "インフルエンザの累積報告数",
  "subtitle": "1定点当たり",
  "denominator": {
    "kind": "other",
    "per": 1,
    "counter": "定点"
  },
  "unit": "人",
  "category": "socialsecurity",
  "note": "2025年第1週から第52週までの定点当たり累積報告数（速報値）。指定した医療機関（定点）からの報告で、県内の全患者数ではない。2025年第15週から定点の設計が変わっていて、年の前半と後半は同じ基準ではない。利用規約には改変を認める節と認めない節が併存しているため、公表値をそのまま載せ、公開はしていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国立健康危機管理研究機構「感染症発生動向調査週報（IDWR）」速報データ",
        "url": "https://id-info.jihs.go.jp/surveillance/idwr/index.html",
        "license": "国立健康危機管理研究機構 感染症情報提供サイト利用規約 (https://id-info.jihs.go.jp/usage-contract.html)。改変の扱いは未解決。"
      },
      "description": "定点当たり累積報告数の表の、インフルエンザの都道府県別の定当の値。",
      "provenance": {
        "publicationIndexUrl": "https://id-info.jihs.go.jp/surveillance/idwr/index.html",
        "url": "https://id-info.jihs.go.jp/surveillance/idwr/provisional/2025/52/2025-52-teiten-ruiseki.csv",
        "table": "累積報告数・定点当り累積報告数、疾病・都道府県・性別(総数)",
        "valueColumn": "インフルエンザの定当",
        "dataYear": "2025年第1〜52週",
        "accessedAt": "2026-12-24",
        "extraction": "Shift_JISのCSVから47県の定当の値をそのまま取り出す（packages/ops/src/open-data/ingest-source-files.mjs）。SHA-256は59ef4e3b52a22c412802336351066e31330e0d3288a98073d0fb4d01530c4a57。",
        "verification": "47県の累積報告数の合計が総数1,853,723と一致。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric influenza-cumulative-reports-per-sentinel --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric influenza-cumulative-reports-per-sentinel --src-dir /tmp/stats47-source-files --write-local --out /tmp/influenza-cumulative-reports-per-sentinel.json"
      }
    },
    "displayName": "国立健康危機管理研究機構「感染症発生動向調査週報（IDWR）」速報データ",
    "url": "https://id-info.jihs.go.jp/surveillance/idwr/index.html"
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
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "感染症発生動向調査の速報値で、調査の台帳に対応する調査が無い",
  "isActive": false,
};
