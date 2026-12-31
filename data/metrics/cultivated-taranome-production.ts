import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cultivatedTaranomeProduction: MetricConfig = {
  "key": "cultivated-taranome-production",
  "title": "栽培たらのめの生産量",
  "description": "人の手で栽培した山菜のたらのめの生産量。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004042785",
    "cdCat02": "1008",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "特用林産物生産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004042785"
  },
  "denominator": "none",
  "surveyId": "special-forest-products-statistics",
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002114828",
        "cdCat02": "1008",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "特用林産物生産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002114828"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
