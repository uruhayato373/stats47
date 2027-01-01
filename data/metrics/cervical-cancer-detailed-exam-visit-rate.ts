import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cervicalCancerDetailedExamVisitRate: MetricConfig = {
  "key": "cervical-cancer-detailed-exam-visit-rate",
  "title": "子宮頸がん検診の後に精密検査を受けた人の割合",
  "description": "市区町村の子宮頸がん検診で精密検査が必要と判定された人のうち、実際に精密検査を受けた人の割合。",
  "note": "市区町村のがん検診だけの集計で、勤め先の健診や人間ドックは含まない。精密検査を受けたかどうか分からない人は、受けていない側に数える。年度は報告の年度で、検診を受けたのはその前の年度。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065491",
    "cdTab": "400",
    "cdCat02": "000000",
    "cdCat03": "230",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "510",
        "690",
        "710",
        "720",
        "730",
        "740",
        "750",
        "760",
        "770"
      ],
      "denominatorCodes": [
        "440"
      ]
    },
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065491"
  },
  "denominator": "none",
  "surveyId": "regional-health-promotion-report",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004044914",
        "cdTab": "400",
        "cdCat02": "000000",
        "cdCat03": "230",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "510",
            "690",
            "710",
            "720",
            "730",
            "740",
            "750",
            "760",
            "770"
          ],
          "denominatorCodes": [
            "440"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004044914"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027869",
        "cdTab": "400",
        "cdCat02": "000000",
        "cdCat03": "230",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "510",
            "690",
            "710",
            "720",
            "730",
            "740",
            "750",
            "760",
            "770"
          ],
          "denominatorCodes": [
            "440"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027869"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2022
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
