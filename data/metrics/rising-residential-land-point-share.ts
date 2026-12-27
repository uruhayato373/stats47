import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const risingResidentialLandPointShare: MetricConfig = {
  "key": "rising-residential-land-point-share",
  "title": "地価が前年より上がった住宅地の割合",
  "subtitle": "地価公示の住宅地のうち価格が前年より高い地点の数 / 前年と比べられる地点の数",
  "note": "地価公示の標準地は地価を見るために選ばれた地点で、土地全体や住宅全体に占める割合ではない。上がり幅の大きさは含まない。前年に価格が無い新しい地点は除く。市区町村の値は比べられる住宅地が5地点以上ある自治体に限る。",
  "description": "国土数値情報の地価公示（2026年版）の住宅地の標準地について、2026年1月1日の1平方メートル当たりの価格が2025年1月1日より高い地点の数を、両方の年に価格がある地点の数で割った割合。",
  "unit": "%",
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
        "table": "地価公示: gis/mlit-ksj/L01/26/national.topojson（L01_002=000 住宅地、L01_104=2025年価格、L01_105=2026年価格）",
        "valueColumn": "contents/blog/geo-rising-residential-land/data/evidence/metric-values.json の prefectures・cities",
        "dataYear": "2026年1月1日と2025年1月1日",
        "accessedAt": "2026-12-27",
        "extraction": "計算の手順は packages/gis/src/geo-analysis/growth/land-price.ts の冒頭と、記事の data/evidence/summary.json に置く",
        "verification": "前年の価格から計算した変動率が原典の変動率と全地点で一致し、市区町村・県・全国の地点数の合計が一致する（data/evidence/conservation.json）",
        "restore": "node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/land-price.ts && node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs --write-local --out <report>",
      },
    },
    "displayName": "国土数値情報",
    "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-L01-2026.html",
  },
  "entities": [
    "prefecture",
    "city",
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
