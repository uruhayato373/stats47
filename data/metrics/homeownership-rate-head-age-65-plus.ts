import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const homeownershipRateHeadAge65Plus: MetricConfig = {
  "key": "homeownership-rate-head-age-65-plus",
  "title": "65歳以上の世帯の持ち家率",
  "description": "住宅・土地統計調査の主世帯のうち、家計を主に支える人が65歳以上の世帯で持ち家に住む割合。",
  "note": "標本調査の推計値。年齢は家計を主に支える人の年齢。持ち家と借家の合計に占める持ち家の割合で、住宅の所有の関係が分からない世帯は分母に含めない。2003年は、住宅以外の建物に住む世帯なども含む「普通世帯」の値。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021682",
    "cdCat02": "06",
    "cdCat03": "00",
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021682"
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
        "statsDataId": "0003356482",
        "cdCat01": "1",
        "cdCat03": "06",
        "cdCat04": "00",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "1",
            "2"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356482"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003100938",
        "cdCat01": "00000",
        "cdCat04": "00001",
        "cdCat05": "00019",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "00001"
          ],
          "denominatorCodes": [
            "00001",
            "00006"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003100938"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003010001",
        "cdCat01": "00",
        "cdCat02": "14",
        "cdCat03": "00",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "01"
          ],
          "denominatorCodes": [
            "01",
            "04"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003010001"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000083609",
        "cdCat01": "006",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "002",
            "003"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000083609"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2003,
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
