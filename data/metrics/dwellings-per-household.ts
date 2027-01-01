import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dwellingsPerHousehold: MetricConfig = {
  "key": "dwellings-per-household",
  "title": "1世帯当たりの住宅の数",
  "description": "住宅の数を世帯の数で割った値。1より大きいと、世帯の数より住宅が多い。",
  "note": "住宅統計調査の長期表の値。空き家など人が住んでいない住宅を含む。",
  "unit": "戸",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0000081110",
    "cdCat01": "016",
    "areaAxis": {
      "axis": "area",
      "scheme": "name"
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000081110"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        1958
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081110",
        "cdCat01": "009",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -35
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081110"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の表から補う"
    },
    {
      "years": [
        1963
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081110",
        "cdCat01": "010",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -30
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081110"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の表から補う"
    },
    {
      "years": [
        1968
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081110",
        "cdCat01": "011",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -25
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081110"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の表から補う"
    },
    {
      "years": [
        1973
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081110",
        "cdCat01": "012",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -20
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081110"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の表から補う"
    },
    {
      "years": [
        1978
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081110",
        "cdCat01": "013",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -15
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081110"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の表から補う"
    },
    {
      "years": [
        1983
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081110",
        "cdCat01": "014",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -10
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081110"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の表から補う"
    },
    {
      "years": [
        1988
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081110",
        "cdCat01": "015",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081110"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1958,
      1963,
      1968,
      1973,
      1978,
      1983,
      1988,
      1993
    ]
  },
  "seriesEnd": {
    "lastYear": 1993,
    "reason": "e-Stat のデータベースに、この項目の1993年より後の県別の表が見当たらない"
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
