import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const detachedHouseLivingRateChildUnder3: MetricConfig = {
  "key": "detached-house-living-rate-child-under-3",
  "title": "3歳未満の子がいる夫婦世帯の一戸建て居住率",
  "description": "住宅・土地統計調査の夫婦と3歳未満の者から成る世帯のうち、一戸建ての住宅に住む割合。",
  "note": "標本調査の推計値。持ち家と借家を合わせた値。世帯の型は夫婦以外でいちばん若い世帯員の年齢で分ける。65歳以上の人も同居する世帯は別の型になる。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021639",
    "cdCat01": "0",
    "cdCat03": "00",
    "cdCat04": "04",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021639"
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
        "statsDataId": "0003355508",
        "cdCat01": "0",
        "cdCat03": "00",
        "cdCat04": "04",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355508"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003100901",
        "cdCat01": "00000",
        "cdCat02": "00010",
        "cdCat04": "00000",
        "cdCat05": "00001",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00001"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003100901"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003009984",
        "cdCat02": "14",
        "cdTab": "36",
        "cdCat01": "00",
        "cdCat04": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "02"
          ],
          "denominatorCodes": [
            "00"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003009984"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      2008,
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
