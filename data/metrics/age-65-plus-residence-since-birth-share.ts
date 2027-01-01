import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const age65PlusResidenceSinceBirthShare: MetricConfig = {
  "key": "age-65-plus-residence-since-birth-share",
  "title": "生まれたときから同じ住所の高齢者の割合",
  "description": "65歳以上の人のうち、生まれたときから今の住所に住み続けている人の割合。",
  "note": "居住期間を答えなかった人を総務省が補って集計した不詳補完値。今の住所に住んでいる期間で数え、同じ市区町村内の引っ越しでも数え直す。2015年以前は、不詳を補う前の値。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004069907",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "R3",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004069907"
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
        "statsDataId": "0004033060",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat03": "R3",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004033060"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003193180",
        "cdTab": "020",
        "cdCat01": "00710",
        "cdCat03": "0000",
        "cdCat04": "1770",
        "cdCat05": "0000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0010"
          ],
          "denominatorCodes": [
            "0010",
            "0020",
            "0030",
            "0040",
            "0050",
            "0060"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003193180"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003033037",
        "cdTab": "020",
        "cdCat01": "000",
        "cdCat02": "565",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003033037"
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
