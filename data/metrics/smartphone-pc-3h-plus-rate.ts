import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smartphonePc3hPlusRate: MetricConfig = {
  "key": "smartphone-pc-3h-plus-rate",
  "title": "スマホ・パソコンを1日3時間以上使う人の割合",
  "subtitle": "10歳以上",
  "description": "10歳以上の人のうち、ある1日にスマートフォンやパソコンなどを学業・仕事以外の目的で3時間以上使った人の割合（週全体の平均）。",
  "note": "学業や仕事での使用は含まない。標本調査で、2021年調査は新型コロナウイルス感染症の流行期間にあたる。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457306",
    "cdTab": "202101A02",
    "cdCat01": "1",
    "cdCat02": "0",
    "cdCat04": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "23",
        "24",
        "25"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457306"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003198655",
        "cdCat06": "H02",
        "cdCat01": "1",
        "cdCat03": "0",
        "cdCat05": "00",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "23",
            "24",
            "25"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003198655"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016,
      2021
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
