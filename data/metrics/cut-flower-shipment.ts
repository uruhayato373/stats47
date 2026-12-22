import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cutFlowerShipment: MetricConfig = {
  "key": "cut-flower-shipment",
  "title": "切り花の出荷量",
  "subtitle": "切り花類の合計",
  "description": "1年間に出荷した切り花の本数。",
  "note": "2024年産。12府県は公表値がなく、値を載せていない。",
  "unit": "千本",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046991",
    "cdCat02": "1002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046991"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
