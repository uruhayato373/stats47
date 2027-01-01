import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nonregularReasonFamilyCareBalanceRate: MetricConfig = {
  "key": "nonregular-reason-family-care-balance-rate",
  "title": "家事や育児と両立するため非正規やフリーランスで働く人の割合",
  "subtitle": "非正規とフリーランスの人に占める割合",
  "description": "非正規の職員・従業員とフリーランス (本業) のうち、今の就業形態に就いている主な理由が「家事・育児・介護等と両立しやすいから」の人の割合。",
  "note": "就業構造基本調査 (標本調査) の推計値で、調査した年の10月1日現在の状況。非正規の職員・従業員と、本業がフリーランスの人を合わせた割合で、非正規だけの割合ではない。主な理由を1つ答えたもので、理由が不詳の人は分母から除く。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008503",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "00",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "03"
      ],
      "denominatorCodes": [
        "01",
        "02",
        "03",
        "04",
        "05",
        "06",
        "07"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008503"
  },
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222813",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat04": "0",
        "cdTab": "001-2017",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "03"
          ],
          "denominatorCodes": [
            "01",
            "02",
            "03",
            "04",
            "05",
            "06",
            "07"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222813"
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
