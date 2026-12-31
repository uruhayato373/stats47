import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const commuteMultipleModesShare: MetricConfig = {
  "key": "commute-multiple-modes-share",
  "title": "通勤・通学で2種類以上の交通手段を使う人の割合",
  "description": "自宅の外に通勤・通学する15歳以上の人のうち、2種類以上の交通手段を乗り継ぐ人の割合。",
  "note": "利用交通手段が分からない人は分母に含まない。徒歩だけの人は分母に含み、乗り物と徒歩の組み合わせは2種類に数えない。",
  "unit": "％",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0003454513",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "3",
        "4"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3",
        "4"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003454513"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003063775",
        "cdCat02": "017",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "011",
            "024"
          ],
          "denominatorCodes": [
            "001",
            "011",
            "024"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003063775"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033360",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "011",
            "024",
            "034"
          ],
          "denominatorCodes": [
            "001",
            "011",
            "024",
            "034"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033360"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      2000,
      2010,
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
