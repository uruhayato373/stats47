import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const socialEducationExpenditureLocalBondShare: MetricConfig = {
  "key": "social-education-expenditure-local-bond-share",
  "title": "社会教育費に占める借金（地方債）の割合",
  "description": "社会教育費（都道府県と市町村の合計）のうち、地方債でまかなった割合。",
  "note": "金額は調査の前の会計年度の支出。公民館や図書館などの建設があった年は高くなる。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003375555",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00000610"
      ],
      "denominatorCodes": [
        "00000100"
      ]
    },
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003375555"
  },
  "denominator": "none",
  "surveyId": "local-education-expense-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363729",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00000610"
          ],
          "denominatorCodes": [
            "00000100"
          ]
        },
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363729"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2016
  },
  "yearFormat": "fiscal",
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
