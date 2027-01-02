import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const textileExcludingApparelManufacturingShipmentShare: MetricConfig = {
  "key": "textile-excluding-apparel-manufacturing-shipment-share",
  "title": "製造業の出荷額に占める繊維工業（衣服などを除く）の割合",
  "subtitle": "2007年までの旧分類",
  "description": "都道府県の製造業全体の製造品出荷額等のうち、繊維工業（衣服などを除く）の事業所の出荷額が占める割合。",
  "note": "従業者4人以上の事業所が対象。2007年までの産業分類の区分。",
  "unit": "％",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014160",
    "cdCat01": "040020000",
    "cdCat02": "11",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014160"
  },
  "surveyId": "industrial-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "groupKey": "textile-excluding-apparel-manufacturing-shipment-amount",
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
