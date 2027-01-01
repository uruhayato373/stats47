import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ruralSettlementDidCar30minShare: MetricConfig = {
  "key": "rural-settlement-did-car-30min-share",
  "title": "市街地まで車で30分以上の農業集落の割合",
  "description": "人口が集まる市街地 (人口集中地区) まで車で30分以上かかる農業集落の割合。",
  "note": "農業集落 (農家が協力して生活や生産をしてきた地域のまとまり) を単位にした調査の値。所要時間は地図の道路や時刻表をもとにした推計。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931588",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "009",
        "010",
        "011"
      ],
      "denominatorCodes": [
        "006"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931588"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003196865",
        "cdTab": "0080",
        "cdCat01": "130",
        "cdCat03": "100",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "130",
            "140",
            "150"
          ],
          "denominatorCodes": [
            "110",
            "120",
            "130",
            "140",
            "150"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003196865"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
