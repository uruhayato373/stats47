import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const japaneseOverseasDepartures: MetricConfig = {
  "key": "japanese-overseas-departures",
  "title": "海外渡航した日本人の数",
  "subtitle": "全年齢",
  "description": "その年に日本から出国した日本人の延べ人数。旅行・出張・留学などをすべて含む。",
  "note": "出入国の手続きをした日本人を、住所地の都道府県で数えた延べ人数。同じ人が何度出国しても回数分を数える。感染症の流行で渡航が制限された年は大きく減っている。1972年以前は、本土復帰前の沖縄県の数え方が違うため載せていない。",
  "unit": "人",
  "category": "international",
  "source": {
    "kind": "estat",
    "statsDataId": "0003288060",
    "cdTab": "120",
    "cdCat02": "100",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "110",
        "120"
      ]
    },
    "displayName": "出入国管理統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003288060"
  },
  "denominator": "none",
  "surveyId": "immigration-control-statistics",
  "supplementalSources": [
    {
      "years": [
        1973,
        1974,
        1975,
        1976,
        1977,
        1978,
        1979,
        1980,
        1981,
        1982,
        1983,
        1984,
        1985,
        1986,
        1987,
        1988,
        1989,
        1990,
        1991,
        1992,
        1993,
        1994,
        1995,
        1996,
        1997,
        1998,
        1999,
        2000,
        2001,
        2002,
        2003,
        2004,
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005869",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "出入国管理統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003005869"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1973,
    "to": 2025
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
