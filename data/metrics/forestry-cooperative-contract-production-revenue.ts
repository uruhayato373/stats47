import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestryCooperativeContractProductionRevenue: MetricConfig = {
  "key": "forestry-cooperative-contract-production-revenue",
  "title": "森林組合が伐採・搬出を請け負った金額",
  "description": "森林組合が森林の所有者などから伐採や搬出を請け負った金額。",
  "note": "森林組合の一斉調査に調査票を出した組合の集計。組合の合併や未提出で年ごとに対象が変わる。",
  "unit": "億円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043670",
    "valueScale": 0.00001,
    "cdCat02": "1008",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "森林組合一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043670"
  },
  "denominator": "none",
  "surveyId": "forest-owners-cooperative-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111289",
        "cdCat02": "1008",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111289"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001873157",
        "cdCat02": "004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001873157"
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
        "statsDataId": "0003408482",
        "cdTab": "0270",
        "cdCat01": "120",
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003408482"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001924426",
        "cdCat02": "004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001924426"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002006696",
        "cdCat02": "1008",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002006696"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2017,
      2018,
      2019,
      2020,
      2022,
      2023
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
