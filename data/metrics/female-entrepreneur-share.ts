import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleEntrepreneurShare: MetricConfig = {
  "key": "female-entrepreneur-share",
  "title": "起業者に占める女性の割合",
  "description": "今の事業を自ら起こした人(起業者)のうち、女性の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。起業者は自営業主と会社などの役員のうち、自分で事業を起こした人。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008433",
    "cdTab": "001-2022",
    "cdCat02": "0",
    "cdCat03": "11",
    "cdCat04": "00",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008433"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
