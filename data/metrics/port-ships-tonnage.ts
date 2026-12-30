import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const portShipsTonnage: MetricConfig = {
  "key": "port-ships-tonnage",
  "title": "入港船舶総トン数（港湾統計）",
  "note": "栃木・群馬・埼玉・山梨・長野・岐阜・奈良は、出典の表に行が無い。滋賀は琵琶湖の港の値がある。",
  "unit": "総トン",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0003130773",
    "cdTab": "130",
    "axisSum": {
          "axis": "cat03",
          "codes": ["110", "120"],
        },
    "cdCat01": "100",
    "cdCat02": "100",
  },
  "entities": [
    "prefecture",
    "port",
  ],
  "years": {
    "from": 2005,
    "to": 2023,
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 0.0001,
    "decimalPlaces": 0,
    "displayUnit": "万総トン",
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "総トン/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "総トン/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "isActive": true,
};
