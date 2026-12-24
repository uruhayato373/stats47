import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const inboundTravelSpendingPerVisitorByDestination: MetricConfig = {
  "key": "inbound-travel-spending-per-visitor-by-destination",
  "title": "訪日外国人1人の県内消費額",
  "subtitle": "1人1回当たり・全目的",
  "description": "訪日外国人一般客が訪問先の都道府県で使ったお金を1人1回当たりで推計したものです。県内宿泊と日帰り訪問を含む全目的の集計です。",
  "note": "標本調査による訪問先都道府県別の推計で、県ごとの消費の標本サイズは172〜30,827人です。クルーズ客と日本に居住する外国人は対象外です。パッケージツアー参加費の訪問地収入分を含み、都道府県間交通費は含みません。訪問地には出入国空海港の所在地も含まれます。日本人の系列とは調査と標本が異なります。",
  "unit": "万円",
  "category": "tourism",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "displayName": "観光庁「インバウンド消費動向調査」都道府県別集計",
    "url": "https://www.mlit.go.jp/kankocho/content/002020056.xlsx",
    "config": {
      "source": {
        "name": "観光庁「インバウンド消費動向調査」都道府県別集計",
        "url": "https://www.mlit.go.jp/kankocho/content/002020056.xlsx"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.mlit.go.jp/kankocho/tokei_hakusyo/gaikokujinshohidoko.html",
        "url": "https://www.mlit.go.jp/kankocho/content/002020056.xlsx",
        "table": "表1-2「都道府県（47区分）別，費目（7区分）別 消費単価【全目的】」（単位：万円／人）",
        "valueColumn": "C9:C55（訪問地B列。県間交通費の56行を除外）",
        "dataYear": "2025年（暦年）",
        "accessedAt": "2026-12-24",
        "extraction": "SHA固定の公式XLSXをExcelJSで読み、人口区分・全目的・年・単位・訪問県番号と県名を47県照合し、表1-2のC列の消費単価を原表精度で保持する。",
        "verification": "全47県、欠測・重複なし。表1-1のG列の消費単価と一致し、訪問者数×消費単価は丸め許容内で表1-3の消費額と整合。",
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
