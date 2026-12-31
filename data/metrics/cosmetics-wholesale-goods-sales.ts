import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cosmeticsWholesaleGoodsSales: MetricConfig = {
  "key": "cosmetics-wholesale-goods-sales",
  "title": "化粧品の卸売販売額",
  "subtitle": "ほかの品が本業の事業所の分も含む",
  "description": "商業統計調査の品目別の集計で、卸売の事業所が販売した「化粧品」の金額。業種を問わず、その品を売った事業所の分を合わせている。",
  "note": "調査の前の1年間の販売額。値が伏せられた都道府県は順位に含まれない。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003149507",
    "cdCat01": "0031000",
    "cdCat02": "55231",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003149507"
  },
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の商業統計調査の県別の表が無い"
  },
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2014,
    "to": 2014
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
