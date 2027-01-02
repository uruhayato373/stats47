import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const other2007ClassManufacturingShipmentShare: MetricConfig = {
  "key": "other-2007-class-manufacturing-shipment-share",
  "title": "製造業の出荷額に占めるその他の製造業の割合",
  "subtitle": "2007年までの旧分類",
  "description": "都道府県の製造業全体の製造品出荷額等のうち、その他の製造業の事業所の出荷額が占める割合。",
  "note": "従業者4人以上の事業所が対象。2007年までの産業分類の区分。",
  "unit": "％",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014160",
    "cdCat01": "040020000",
    "cdCat02": "32",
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
  "groupKey": "other-2007-class-manufacturing-shipment-amount",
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
