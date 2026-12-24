import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const domesticTravelSpendingPerVisitorByDestination: MetricConfig = {
  "key": "domestic-travel-spending-per-visitor-by-destination",
  "title": "日本人旅行者1人の県内消費額",
  "subtitle": "1人1回当たり・全目的",
  "description": "日本人の国内旅行で、訪問先の都道府県で使ったお金を1人1回当たりで推計したものです。宿泊旅行と日帰り旅行を含む全目的の集計です。",
  "note": "標本調査による訪問先都道府県別の推計で、県ごとの標本サイズは133〜1,790です。観光以外の業務・家事目的なども含みます。団体・パックツアー料金の訪問地収入分を含み、都道府県間交通費は含みません。訪日外国人の系列とは調査と標本が異なります。",
  "unit": "万円",
  "category": "tourism",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "displayName": "観光庁「旅行・観光消費動向調査」都道府県別集計",
    "url": "https://www.mlit.go.jp/kankocho/content/002027511.xlsx",
    "config": {
      "source": {
        "name": "観光庁「旅行・観光消費動向調査」都道府県別集計",
        "url": "https://www.mlit.go.jp/kankocho/content/002027511.xlsx"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.mlit.go.jp/kankocho/tokei_hakusyo/shohidoko.html",
        "url": "https://www.mlit.go.jp/kankocho/content/002027511.xlsx",
        "table": "表1-2「都道府県（47区分）別，費目（7区分）別 消費単価【全目的】」（単位：万円／人）",
        "valueColumn": "C9:C55（訪問地B列。県間交通費の56行を除外）",
        "dataYear": "2025年（暦年）",
        "accessedAt": "2026-12-24",
        "extraction": "SHA固定の公式XLSXをExcelJSで読み、人口区分・全目的・年・単位・訪問県番号と県名を47県照合し、表1-2のC列の消費単価を原表精度で保持する。",
        "verification": "全47県、欠測・重複なし。表1-1のF列の消費単価と一致し、訪問者数×消費単価は丸め許容内で表1-3の消費額と整合。",
        "restore": "node --import tsx packages/ops/src/themes/ingest-tourism-consumption.mjs --write-local"
      }
    }
  },
  "entities": [
    "prefecture"
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "years": {
    "from": 2025,
    "to": 2025
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "isActive": true
};
