import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const uninsuredTreatmentRevenueShareGeneralClinic: MetricConfig = {
  "key": "uninsured-treatment-revenue-share-general-clinic",
  "title": "一般診療所の医業収入に占める自由診療の割合",
  "description": "経済センサス‐活動調査で、主な事業が一般診療所の民営事業所の医業収入のうち、保険が適用されない診療（自由診療）の収入の割合。",
  "note": "国や地方公共団体の診療所は含まない。収入を回答した事業所の合計から計算し、収入額は調査の前の年の1年間の額。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003215500",
    "cdCat01": "0000",
    "cdCat02": "17650",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "1071"
      ],
      "denominatorCodes": [
        "1070",
        "1071"
      ]
    },
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003215500"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "supplementalSources": [
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094840",
        "cdCat01": "000",
        "cdCat02": "19940",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "1071"
          ],
          "denominatorCodes": [
            "1070",
            "1071"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094840"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "経済センサス‐活動調査の医療・福祉の事業区分別の収入の表は、e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2016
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
