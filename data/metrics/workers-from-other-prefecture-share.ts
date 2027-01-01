import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workersFromOtherPrefectureShare: MetricConfig = {
  "key": "workers-from-other-prefecture-share",
  "title": "他の都道府県から通う就業者の割合",
  "description": "その県で働く15歳以上の就業者のうち、他の都道府県に住んでいる人の割合。",
  "note": "働いている場所の県で数える。通勤・通学先が分からない人は総務省が補って集計した不詳補完値。2010年以前は、不詳を補う前の値。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004019522",
    "cdCat02": "0",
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0004019522"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004019142",
        "cdCat02": "0",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0004019142"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000034069",
        "cdCat01": "000",
        "cdCat02": "T01",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "003"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000034069"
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
        "statsDataId": "0003063756",
        "cdTab": "020",
        "cdCat01": "000",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "030"
          ],
          "denominatorCodes": [
            "027"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003063756"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033335",
        "cdCat01": "000",
        "cdCat02": "T01",
        "axisRatio": {
          "axis": "cat03",
          "denominatorCodes": [
            "000"
          ],
          "numeratorCodes": [
            "003"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033335"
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
