import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const informationProvidingServiceEmployees: MetricConfig = {
  "key": "information-providing-service-employees",
  "title": "データベースなどの情報提供サービス業の従業者数",
  "description": "サービス業基本調査で調べた、情報提供サービス業を営む民営の事業所の従業者数。",
  "note": "民営の事業所だけを数えた値で、業種の分類は調査した当時のもの。従業者30人未満の事業所は抽出して調べた推計値。",
  "unit": "人",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0000120239",
    "cdCat01": "075",
    "cdCat02": "004",
    "displayName": "サービス業基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000120239"
  },
  "supplementalSources": [
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000120239",
        "cdCat01": "075",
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
        "cdCat01": "075",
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
    "lastYear": 1999,
    "reason": "2004年の調査の業種分類にこの区分が無く、サービス業基本調査は2004年を最後に廃止された"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1989,
      1994,
      1999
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
