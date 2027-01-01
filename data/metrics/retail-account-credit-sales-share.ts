import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const retailAccountCreditSalesShare: MetricConfig = {
  "key": "retail-account-credit-sales-share",
  "title": "小売の販売額に占める掛け売りなどの信用販売の割合",
  "description": "商業統計調査の小売業の年間商品販売額のうち、掛け売りなど、クレジットカード以外の信用販売で売った額の割合。",
  "note": "販売方法を回答した事業所の集計で、調査の前の1年間の値。",
  "unit": "％",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003149489",
    "cdCat01": "0031000",
    "cdCat03": "2",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "010020020"
      ],
      "denominatorCodes": [
        "010000000"
      ]
    },
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003149489"
  },
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014352",
        "cdCat01": "030000000",
        "cdCat03": "2",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "010020020"
          ],
          "denominatorCodes": [
            "010000000"
          ]
        },
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014352"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の商業統計調査の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2014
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
