import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const textileExcludingApparelManufacturingShipmentAmountPerEmployee: MetricConfig = {
  "key": "textile-excluding-apparel-manufacturing-shipment-amount-per-employee",
  "title": "繊維工業（衣服などを除く）の従業者1人当たり出荷額",
  "subtitle": "2007年までの旧分類",
  "description": "繊維工業（衣服などを除く）の事業所の、従業者1人当たりの製造品出荷額等。工業統計調査 工業地区編が公表する値。",
  "note": "従業者4人以上の事業所が対象。原表が公表する値で、出荷額を従業者数で単純に割った値とは一致しない。2007年までの産業分類の区分。",
  "unit": "千円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014160",
    "cdCat01": "040030000",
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
    "decimalPlaces": 0
  },
  "denominator": {
    "kind": "person",
    "per": 1,
    "scope": "従業者"
  },
  "groupKey": "textile-excluding-apparel-manufacturing-shipment-amount",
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
