import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const homeownershipRateChild1017: MetricConfig = {
  "key": "homeownership-rate-child-10-17",
  "title": "10〜17歳の子がいる夫婦世帯の持ち家率",
  "description": "住宅・土地統計調査の主世帯のうち、夫婦と10〜17歳の者から成る世帯で持ち家に住む割合。",
  "note": "標本調査の推計値。世帯の型は夫婦以外でいちばん若い世帯員の年齢で分ける。65歳以上の人も同居する世帯は別の型になる。持ち家と借家の合計に占める持ち家の割合で、住宅の所有の関係が分からない世帯は分母に含めない。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021677",
    "cdCat02": "07",
    "cdCat03": "00",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021677"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003355556",
        "cdCat02": "07",
        "cdCat03": "00",
        "cdCat04": "0",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "1",
            "2"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355556"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003100904",
        "cdCat01": "00016",
        "cdCat02": "00",
        "cdCat04": "00001",
        "cdCat05": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00001"
          ],
          "denominatorCodes": [
            "00001",
            "00003"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003100904"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2013,
      2018,
      2023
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
