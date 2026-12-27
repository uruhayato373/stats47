import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const residentialLandPriceIndexSince1991: MetricConfig = {
  "key": "residential-land-price-index-since-1991",
  "title": "1991年と比べた住宅地の地価",
  "subtitle": "1991年と2026年の両方に価格がある地点の中央値（1991年=100）",
  "note": "1991年から同じ場所で調べ続けている地点だけの比べで、1991年より後に選ばれた地点は入らない。続いている地点は当時の市街地に偏る。県によっては11地点と少なく、数地点の違いで順位が変わる。物価の変化は差し引いていない。",
  "description": "国土数値情報の地価公示（2026年版）の住宅地の標準地のうち、1991年と2026年の両方に価格がある地点ごとに、2026年の価格を1991年の価格で割って100を掛け、県ごとに中央値をとった値。",
  "unit": "指数",
  "category": "construction",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土数値情報 地価公示（L01-26）",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-L01-2026.html",
        "license": "L01-26: CC BY 4.0",
      },
      "description": "国土数値情報から計算した県別・市区町村別の集計を、計算の検査に通った版から読む",
      "provenance": {
        "publicationIndexUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-L01-2026.html",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-L01-2026.html",
        "table": "地価公示: gis/mlit-ksj/L01/26/national.topojson（L01_002=000 住宅地、L01_070=1991年価格、L01_105=2026年価格）",
        "valueColumn": "contents/blog/geo-land-price-since-1991/data/evidence/metric-values.json の prefectures",
        "dataYear": "2026年1月1日と1991年1月1日",
        "accessedAt": "2026-12-27",
        "extraction": "計算の手順は packages/gis/src/geo-analysis/growth/land-price.ts の冒頭と、記事の data/evidence/summary.json に置く",
        "verification": "価格の列と年の対応を公示価格と変動率で確かめ、47都道府県のすべてに10地点以上ある（data/evidence/conservation.json）",
        "restore": "node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/land-price.ts && node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs --write-local --out <report>",
      },
    },
    "displayName": "国土数値情報",
    "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-L01-2026.html",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2026,
    "to": 2026,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "地価公示の地点ごとの価格から計算した派生値で、統計調査そのものの集計表ではないため",
  "isActive": false,
};
