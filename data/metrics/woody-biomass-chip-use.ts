import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const woodyBiomassChipUse: MetricConfig = {
  "key": "woody-biomass-chip-use",
  "title": "燃料に使った木材チップの量",
  "subtitle": "木質バイオマスのエネルギー利用",
  "description": "発電や熱利用の燃料として使った木材チップの量。",
  "note": "2024年。埼玉と沖縄は実績がなく、値を載せていない。",
  "unit": "絶乾t",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004045594",
    "cdCat02": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "木質バイオマスエネルギー利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004045594"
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
