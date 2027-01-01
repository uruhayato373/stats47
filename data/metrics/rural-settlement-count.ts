import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ruralSettlementCount: MetricConfig = {
  "key": "rural-settlement-count",
  "title": "農業集落の数",
  "description": "農家が協力して暮らしと農業を支えてきた地域のまとまり (農業集落) の数。",
  "note": "市街化区域だけの地区など、農業集落の機能がない地域は含まない。",
  "unit": "集落",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931612",
    "cdCat02": "001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931612"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072907",
    "cdCat02": "1001",
    "areaTables": "agri-census-2020-67",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072907"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003196868",
        "cdTab": "0080",
        "cdCat01": "100",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003196868"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003279619",
        "cdTab": "0080",
        "cdCat02": "100",
        "cdCat03": "100",
        "cdCat01": "100",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003279619"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "areaRemap": "single-prefecture-region",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2005,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
