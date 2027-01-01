import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleShareOfEmployed: MetricConfig = {
  "key": "female-share-of-employed",
  "title": "就業者に占める女性の割合",
  "description": "15歳以上の就業者のうち女性が占める割合。",
  "note": "住んでいる県で数える。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003410411",
    "cdTab": "334",
    "cdCat01": "100",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "timeScope": "annual",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003410411"
  },
  "supplementalSources": [
    {
      "years": [
        1980,
        1985,
        1990,
        1995,
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410412",
        "cdTab": "334",
        "cdCat01": "100",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410412"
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
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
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
  "isActive": true
};
