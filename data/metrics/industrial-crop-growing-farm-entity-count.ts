import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const industrialCropGrowingFarmEntityCount: MetricConfig = {
  "key": "industrial-crop-growing-farm-entity-count",
  "title": "工芸作物を作る農業経営体の数",
  "description": "茶・さとうきび・てんさい・なたね・こんにゃくいもなど、加工して使う作物を販売用に育てている経営体の数。",
  "note": "2月1日現在の調査。5年ごとに行う。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002112564",
    "cdCat02": "1013",
    "areaTables": "agri-census-2020-type-crops",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002112564"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002063394",
    "cdCat02": "1013",
    "areaTables": "agri-census-2020-14",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002063394"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093387",
        "cdCat01": "042",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093387"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093387",
        "cdCat01": "013",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093387"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003168821",
        "cdCat01": "011",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168821"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた前の回の表から補う",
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
      2010,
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
