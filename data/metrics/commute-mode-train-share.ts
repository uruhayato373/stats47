import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const commuteModeTrainShare: MetricConfig = {
  "key": "commute-mode-train-share",
  "title": "通勤・通学に鉄道・電車を使う人の割合",
  "description": "自宅の外に通勤・通学する15歳以上の人のうち、鉄道・電車を使う人の割合。",
  "note": "自宅の外に通勤・通学する15歳以上の人が対象。2つ以上の手段を乗り継ぐ人はそれぞれの手段に数えるため、手段ごとの割合を足すと100%を超える。分母には利用交通手段が分からない人を含む。1990年はJRとそれ以外の鉄道を分けて数えているため、この指標には含めていない。",
  "unit": "％",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0003454514",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "02"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003454514"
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
        "statsDataId": "0003410872",
        "cdTab": "1370",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "003"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410872"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389171",
        "cdTab": "1370",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389171"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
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
