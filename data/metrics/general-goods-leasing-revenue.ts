import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const generalGoodsLeasingRevenue: MetricConfig = {
  "key": "general-goods-leasing-revenue",
  "title": "いろいろな品をまとめて貸すレンタル・リース業の収入額",
  "description": "サービス業基本調査で調べた、各種物品賃貸業を営む民営の事業所の年間の収入額。",
  "note": "民営の事業所だけを数えた値で、国や自治体が営むものは含まない。従業者30人未満の事業所は抽出して調べた推計値。1999年と2004年の調査の値。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0000120290",
    "cdCat01": "156",
    "cdCat02": "007",
    "displayName": "サービス業基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000120290"
  },
  "denominator": "none",
  "surveyId": "service-industry-basic-survey",
  "supplementalSources": [
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000120239",
        "cdCat01": "056",
        "cdCat02": "010",
        "displayName": "サービス業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000120239"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000120239",
        "cdCat01": "056",
        "cdCat02": "011",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "サービス業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000120239"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "サービス業基本調査は2004年の第4回調査を最後に廃止され、経済センサスに引き継がれた"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
    "isCalculated": false
  },
  "isActive": true
};
