import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryProductionCooperativeCount: MetricConfig = {
  "key": "fishery-production-cooperative-count",
  "title": "漁業生産組合の数",
  "description": "漁民が共同で漁業を営む漁業生産組合の数。",
  "note": "都道府県知事が認可した組合の数。年度末の数。",
  "unit": "組合",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001916590",
    "cdCat02": "005",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "水産業協同組合年次報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001916590"
  },
  "denominator": "none",
  "surveyId": "fishery-cooperative-annual-report",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003416897",
        "cdTab": "0100",
        "cdCat01": "140",
        "cdCat02": "160",
        "displayName": "水産業協同組合年次報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003416897"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015,
        2016,
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371212",
        "cdTab": "0100",
        "cdCat01": "140",
        "cdCat02": "160",
        "displayName": "水産業協同組合年次報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371212"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001785210",
        "cdCat02": "140",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "水産業協同組合年次報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001785210"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [2021],
      "source": {
        "kind": "estat",
        "statsDataId": "0002007843",
        "cdCat02": "1143",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "水産業協同組合統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002007843"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2022],
      "source": {
        "kind": "estat",
        "statsDataId": "0002073010",
        "cdCat02": "1143",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "水産業協同組合統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002073010"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2023],
      "source": {
        "kind": "estat",
        "statsDataId": "0002120253",
        "cdCat02": "1143",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "水産業協同組合統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002120253"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2024],
      "source": {
        "kind": "estat",
        "statsDataId": "0004044032",
        "cdCat02": "1143",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "水産業協同組合統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004044032"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]},
  "yearFormat": "fiscal",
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
