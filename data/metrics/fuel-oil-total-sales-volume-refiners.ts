import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fuelOilTotalSalesVolumeRefiners: MetricConfig = {
  "key": "fuel-oil-total-sales-volume-refiners",
  "title": "燃料油の販売量",
  "subtitle": "石油元売りの販売分",
  "description": "石油製品を作る会社と輸入する会社 (16社) が、都道府県ごとに販売したガソリン、灯油、軽油、重油などの燃料油の合計の量。",
  "note": "石油製品を作る会社と輸入する会社の16社が販売した分だけで、県内で売られた全部の量ではない。空港や工場が多い県に偏ることがある。1年間の値。北海道は元の表に都道府県としての値が載っていないため、順位に含まれない。",
  "unit": "kl",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003015511",
    "cdCat02": "020010000",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "経済産業省生産動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003015511"
  },
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003015512",
        "cdCat02": "020010000",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "経済産業省生産動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003015512"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "industrial-production-statistics",
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "e-Stat のデータベースに、2009年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2009
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "kl/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
