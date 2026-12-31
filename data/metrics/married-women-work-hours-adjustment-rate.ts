import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const marriedWomenWorkHoursAdjustmentRate: MetricConfig = {
  "key": "married-women-work-hours-adjustment-rate",
  "title": "就業調整をしている既婚女性の割合",
  "subtitle": "非正規とフリーランスの女性のうち",
  "description": "配偶者のいる女性の非正規の職員・従業員とフリーランス (本業) のうち、収入を一定の金額以下に抑えるために就業時間や日数を調整している人 (就業調整をしている人)の割合。",
  "note": "調査年の10月1日現在の就業構造基本調査 (標本調査) の推計値。既婚女性全体や働く既婚女性全体に対する割合ではない。就業調整の有無が不詳の人は分母から除く。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008467",
    "cdTab": "001-2022",
    "cdCat01": "2",
    "cdCat02": "1",
    "cdCat03": "00",
    "cdCat04": "0",
    "cdCat06": "0",
    "axisRatio": {
      "axis": "cat05",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008467"
  },
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222982",
        "cdTab": "001-2017",
        "cdCat01": "2",
        "cdCat02": "1",
        "cdCat03": "0",
        "cdCat04": "0",
        "cdCat06": "0",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "1",
            "2"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222982"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2022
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
  "isActive": true,
};
