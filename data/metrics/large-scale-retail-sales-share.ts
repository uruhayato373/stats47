import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeScaleRetailSalesShare: MetricConfig = {
  "key": "large-scale-retail-sales-share",
  "title": "小売の販売額に占める大型商業施設の割合",
  "description": "商業統計調査の小売業の販売額のうち、大規模小売店舗（売場面積1,000㎡超の建物）の中の事業所が占める割合。",
  "note": "調査の前の1年間の値。",
  "unit": "％",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003152348",
    "cdCat02": "010000000",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "0172170"
      ],
      "denominatorCodes": [
        "0171190"
      ]
    },
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003152348"
  },
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の商業統計調査の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
