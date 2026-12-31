import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childcareCost70kOrMoreHouseholdRate: MetricConfig = {
  "key": "childcare-cost-70k-or-more-household-rate",
  "title": "育児の費用が月7万円以上の世帯の割合",
  "description": "乳幼児のいる世帯のうち、1か月の育児費用が7万円以上の世帯の割合。",
  "note": "2019年の大規模調査の値。抽出調査の推計値。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003441542",
    "cdTab": "154",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "6",
        "7",
        "8"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003441542"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003200304",
        "cdTab": "154",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "6",
            "7",
            "8"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003200304"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016,
      2019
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
