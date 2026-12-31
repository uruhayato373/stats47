import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestryCooperativeThinningArea: MetricConfig = {
  "key": "forestry-cooperative-thinning-area",
  "title": "森林組合の間伐の実施面積",
  "description": "森林組合が1年間に間伐をした森林の面積。",
  "note": "森林組合の一斉調査に調査票を出した組合の集計。組合の合併や未提出で年ごとに対象が変わる。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043670",
    "cdCat02": "1075",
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
        "cdCat02": "1075",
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
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002006696",
        "cdCat02": "1075",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002006696"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003408484",
        "cdTab": "0210",
        "cdCat01": "100",
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003408484"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
