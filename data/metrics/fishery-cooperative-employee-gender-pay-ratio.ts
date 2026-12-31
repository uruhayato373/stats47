import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryCooperativeEmployeeGenderPayRatio: MetricConfig = {
  "key": "fishery-cooperative-employee-gender-pay-ratio",
  "title": "漁協職員の男女の給与差（女性/男性）",
  "description": "漁業協同組合の男性職員の平均給与を100としたときの、女性職員の平均給与の水準。",
  "note": "海沿いの地区を持つ出資制の漁業協同組合(沿海地区出資漁協)の調査票を出した組合の集計。海のない県は含まれない。組合が少ない県は値が大きく振れる。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0002123695",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1020"
      ],
      "denominatorCodes": [
        "1012"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002123695"
  },
  "denominator": "none",
  "surveyId": "fishery-cooperative-staff-survey",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001996802",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1020"
          ],
          "denominatorCodes": [
            "1012"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001996802"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2020,
      2022
    ]
  },
  "yearFormat": "fiscal",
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
