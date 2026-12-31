import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workerAverageAgeConstruction: MetricConfig = {
  "key": "worker-average-age-construction",
  "title": "建設業で働く人の平均年齢",
  "description": "15歳以上の就業者のうち、産業大分類が「建設業」の人の平均年齢です。",
  "unit": "歳",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450617",
    "cdTab": "2020_38",
    "cdCat01": "0",
    "cdCat02": "D",
    "cdCat03": "0",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450617"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003209601",
        "cdCat01": "200",
        "cdCat05": "0170",
        "cdTab": "1030",
        "cdCat03": "0000",
        "cdCat04": "0000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003209601"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2020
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
  "isActive": true,
};
