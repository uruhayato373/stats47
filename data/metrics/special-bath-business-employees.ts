import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specialBathBusinessEmployees: MetricConfig = {
  "key": "special-bath-business-employees",
  "title": "サウナ・温浴施設など銭湯以外の浴場の従業者数",
  "description": "サービス業基本調査で調べた、特殊浴場業（サウナ・温浴施設など）を営む民営の事業所の従業者数。",
  "note": "民営の事業所だけを数えた値で、国や自治体が営むものは含まない。従業者30人未満の事業所は抽出して調べた推計値。",
  "unit": "人",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0000120290",
    "cdCat01": "113",
    "cdCat02": "003",
    "displayName": "サービス業基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000120290"
  },
  "supplementalSources": [
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000120290",
        "cdCat01": "113",
        "cdCat02": "004",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "サービス業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000120290"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000120239",
        "cdCat01": "010",
        "cdCat02": "005",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "サービス業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000120239"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1989
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000120239",
        "cdCat01": "010",
        "cdCat02": "006",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -10
        },
        "displayName": "サービス業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000120239"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "service-industry-basic-survey",
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "サービス業基本調査は2004年の第4回調査を最後に廃止され、経済センサスに引き継がれた"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1989,
      1994,
      1999,
      2004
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
