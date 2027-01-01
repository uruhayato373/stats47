import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const serviceEstablishmentsNoRegularHolidayShare: MetricConfig = {
  "key": "service-establishments-no-regular-holiday-share",
  "title": "定休日のないサービス業事業所の割合",
  "description": "サービス業の事業所のうち、定休日を決めていない事業所の割合。",
  "note": "調査の対象だったサービス業の事業所（放送業や専門サービス業などを含む当時の分類）に占める割合。標本調査の推計値。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000120203",
    "cdCat01": "000",
    "cdCat02": "000",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "001"
      ],
      "denominatorCodes": [
        "000"
      ]
    },
    "displayName": "サービス業基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000120203"
  },
  "supplementalSources": [
    {
      "years": [
        1989
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000120106",
        "cdCat01": "000",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "サービス業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000120106"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "service-industry-basic-survey",
  "seriesEnd": {
    "lastYear": 1994,
    "reason": "e-Stat のデータベースにある県別の表は1994年の調査まで（サービス業基本調査は2004年を最後に廃止）"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1989,
      1994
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
