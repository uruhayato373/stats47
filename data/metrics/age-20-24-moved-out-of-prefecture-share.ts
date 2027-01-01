import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const age2024MovedOutOfPrefectureShare: MetricConfig = {
  "key": "age-20-24-moved-out-of-prefecture-share",
  "title": "20〜24歳の県外転出者の割合",
  "description": "5年前にその県に住んでいた今20〜24歳の人のうち、今は他の都道府県に住んでいる人の割合。",
  "note": "10月1日現在の常住地と5年前の常住地を比べた不詳補完値（答えなかった人を総務省が補って集計した参考表）。5年の間に転出して戻った人は移動に数えない。年齢は調査時点のもので、5年前はおおむね15〜19歳。5年前に住んでいた県で数え、国外へ移った人は含まない。2010年以前は、不詳を補う前の値。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004069897",
    "cdCat01": "0",
    "cdCat02": "05",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "1013"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004069897"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004033050",
        "cdCat01": "0",
        "cdCat02": "05",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "1013"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004033050"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004019720",
        "cdCat02": "0",
        "cdCat03": "05",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "1013"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004019720"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124350",
        "cdTab": "020",
        "cdCat02": "005",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00140"
          ],
          "denominatorCodes": [
            "00110"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124350"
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
      2010,
      2015,
      2020,
      2025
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
