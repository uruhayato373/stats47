import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const averageMonthlyChildcareCost: MetricConfig = {
  "key": "average-monthly-childcare-cost",
  "title": "1世帯あたりの1か月の育児費用",
  "description": "乳幼児のいる世帯が、1か月に育児にかけた費用の平均。",
  "note": "3年ごとの大規模調査の値。抽出調査の推計値。",
  "unit": "万円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003441543",
    "cdTab": "189",
    "cdCat01": "1",
    "cdCat02": "1",
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003441543"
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
        "statsDataId": "0003411541",
        "cdTab": "189",
        "cdCat01": "1",
        "cdCat03": "1",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411541"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003136292",
        "cdTab": "189",
        "cdCat01": "1",
        "cdCat02": "010",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003136292"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004054500",
        "cdTab": "189",
        "cdCat02": "1",
        "cdCat03": "1",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004054500"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003047997",
        "cdTab": "189",
        "cdCat01": "1",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003047997"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004067810",
        "cdTab": "189",
        "cdCat01": "1",
        "cdCat03": "1",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004067810"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002041642",
        "cdTab": "189",
        "cdCat01": "1",
        "cdCat02": "1",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002041642"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2022,
    "reason": "e-Stat のデータベースに2022年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2004,
      2007,
      2010,
      2013,
      2016,
      2019,
      2022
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
