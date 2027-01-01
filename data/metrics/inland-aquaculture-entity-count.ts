import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inlandAquacultureEntityCount: MetricConfig = {
  "key": "inland-aquaculture-entity-count",
  "title": "川や湖の地域で魚の養殖を営む経営体数",
  "description": "内水面（川・湖・池など）で養殖業を営んだ経営体の数。",
  "note": "湖や池、淡水を引いた養殖池などでの養殖を対象とする。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002146077",
    "cdCat02": "1005",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002146077"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001838708",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001838708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003123731",
        "cdTab": "150",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003123731"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124065",
        "cdTab": "150",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124065"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003267883",
        "cdTab": "150",
        "cdCat01": "15",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003267883"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003122536",
        "cdTab": "150",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003122536"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1993
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003122536",
        "cdTab": "150",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003122536"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1988
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003122536",
        "cdTab": "150",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003122536"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1983
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003122536",
        "cdTab": "150",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003122536"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1978
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003122536",
        "cdTab": "150",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003122536"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1973
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003122536",
        "cdTab": "150",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003122536"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1968
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003419227",
        "cdCat01": "030",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -50
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003419227"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1968,
      1973,
      1978,
      1983,
      1988,
      1993,
      1998,
      2003,
      2008,
      2013,
      2018,
      2023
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "経営体/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
