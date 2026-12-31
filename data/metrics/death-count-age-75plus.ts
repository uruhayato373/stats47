import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const deathCountAge75plus: MetricConfig = {
  "key": "death-count-age-75plus",
  "title": "75歳以上の死亡数",
  "description": "75歳以上で亡くなった人の数。",
  "note": "1年間の死亡数で、日本人が対象。人口の多い県ほど多くなる。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411685",
    "cdTab": "10100",
    "cdCat01": "00100",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "00380",
        "00400",
        "00410",
        "00420",
        "00430",
        "00440"
      ]
    },
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411685"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "supplementalSources": [
    {
      "years": [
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
        2005,
        2006,
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000010101",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "A4216",
            "A4217",
            "A4218",
            "A4219",
            "A4220",
            "A4221"
          ]
        },
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000010101"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
      2005,
      2006,
      2007,
      2014,
      2015,
      2016,
      2017,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023,
      2024
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
