import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const entrepreneurAverageAge: MetricConfig = {
  "key": "entrepreneur-average-age",
  "title": "起業者の平均年齢",
  "description": "今の事業を自ら起こした人(自営業主と会社役員)の平均年齢。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。調査時点の年齢で、起業した時の年齢ではない。",
  "unit": "歳",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008433",
    "cdTab": "002-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "11",
    "cdCat04": "00",
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008433"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222792",
        "cdTab": "002-2017",
        "cdCat02": "11",
        "cdCat01": "0",
        "cdCat03": "00",
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222792"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2022
    ]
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
