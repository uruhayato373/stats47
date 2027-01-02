import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const textileExcludingApparelManufacturingShipmentLocationQuotient: MetricConfig = {
  "key": "textile-excluding-apparel-manufacturing-shipment-location-quotient",
  "title": "繊維工業（衣服などを除く）の出荷額の特化係数",
  "subtitle": "2007年までの旧分類",
  "description": "都道府県の製造業の出荷額に占める繊維工業（衣服などを除く）の割合を、全国の同じ割合で割った値。1より大きいと全国より比重が高い。",
  "note": "従業者4人以上の事業所が対象。2007年までの産業分類の区分。",
  "unit": "倍",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014160",
    "cdCat01": "040040000",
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
    "decimalPlaces": 3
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
