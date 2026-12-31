import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const importedWoodPelletEnergyUse: MetricConfig = {
  "key": "imported-wood-pellet-energy-use",
  "title": "燃料に使う輸入の木質ペレットの量",
  "description": "事業所がエネルギー利用した木質ペレットのうち、輸入されたもの。",
  "note": "木質バイオマスを発電機やボイラーで使う事業所が対象。家庭の薪ストーブなどは含まない。",
  "unit": "t",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004045594",
    "cdCat02": "1025",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "木質バイオマスエネルギー利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004045594"
  },
  "denominator": "none",
  "surveyId": "woody-biomass-energy-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
