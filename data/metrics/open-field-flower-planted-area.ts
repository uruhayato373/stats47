import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const openFieldFlowerPlantedArea: MetricConfig = {
  "key": "open-field-flower-planted-area",
  "title": "露地で作る花や花木の面積",
  "description": "農業経営体が、屋外の畑で販売用の花や花木を育てている面積。",
  "note": "2月1日現在の調査。5年ごとに行う。2020年は埼玉県と京都府の値が無い。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003168821",
    "cdCat01": "020",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003168821"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002063394",
    "cdCat02": "1030",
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
        "cdCat01": "051",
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
        "cdCat01": "022",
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
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002063394",
        "cdCat01": "1001",
        "cdCat02": "1030",
        "areaTables": "agri-census-2020-14-pref",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002063394"
      },
      "reason": "2020年の県の値は、県ごとに分かれた表の県計の行から取る (埼玉県と京都府は表が無い)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "2020年より後の県別の表が無い"
  },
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
