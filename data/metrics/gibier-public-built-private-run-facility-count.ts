import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gibierPublicBuiltPrivateRunFacilityCount: MetricConfig = {
  "key": "gibier-public-built-private-run-facility-count",
  "title": "公設民営のジビエ処理施設の数",
  "description": "市町村などが建てて、民間が運営する施設の数。",
  "note": "ジビエ(野生の鳥や獣の肉)を処理する施設を調べた値。値が無い県は、該当が無いか公表されていない。",
  "unit": "施設",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002119716",
    "cdCat02": "1013",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "野生鳥獣資源利用実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002119716"
  },
  "denominator": "none",
  "surveyId": "wildlife-resource-use-survey",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002017380",
        "cdCat02": "1013",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002017380"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001919696",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001919696"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001879316",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001879316"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001876690",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001876690"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003324431",
        "cdCat01": "003",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003324431"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2018,
      2019,
      2020,
      2021,
      2022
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
