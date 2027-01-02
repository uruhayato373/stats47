import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wheatHarvestVolume: MetricConfig = {
  "key": "wheat-harvest-volume",
  "title": "小麦の収穫量",
  "description": "1年間に収穫された小麦の重さ。",
  "note": "農林水産省「作物統計調査」の子実用の小麦の値。畑と水田の両方を含む。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046418",
    "cdCat02": "1003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046418"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004039038",
    "cdCat02": "1012",
    "areaTables": "crops-municipal-2024",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004039038"
  },
  "supplementalSources": [
    {
      "years": [2003, 2004, 2005, 2006, 2007, 2008],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「食糧統計年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002114521",
        "cdCat02": "1009",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002114521"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002114350",
        "cdCat02": "1009",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002114350"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002008833",
        "cdCat02": "1009",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002008833"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1958,
        1959,
        1960,
        1961,
        1962,
        1963,
        1964,
        1965,
        1966,
        1967,
        1968,
        1969,
        1970,
        1971,
        1972,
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
        2005,
        2006,
        2007,
        2008,
        2009,
        2010,
        2011,
        2012,
        2013,
        2014,
        2015,
        2016,
        2017,
        2018,
        2019,
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001999472",
        "cdCat02": "1003",
        "areaTables": "crop-harvest-wheat",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001999472"
      },
      "reason": "県ごとに分かれた累年の表から、主出典の表に無い年を補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002112250",
        "cdCat02": "1012",
        "areaTables": "crops-municipal-2023",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002112250"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111974",
        "cdCat02": "1012",
        "areaTables": "crops-municipal-2022",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111974"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001994886",
        "cdCat02": "1012",
        "areaTables": "crops-municipal-2021",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001994886"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2010,
        2011,
        2012,
        2013,
        2014,
        2016,
        2017,
        2018,
        2019,
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003288081",
        "cdCat01": "100",
        "cdCat02": "140",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003288081"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 1958,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
    "domain": { "mode": "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "crop-statistics",
  "isActive": true,
};
