import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const rapeseedYieldPer10a: MetricConfig = {
  "key": "rapeseed-yield-per-10a",
  "title": "なたねの10a当たり収量",
  "description": "作物統計調査で調べた、なたねの作付面積10a(1000平方メートル)当たりの収穫量。",
  "note": "子実をとるもの。値が無い県は、該当が無いか公表されていない。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046429",
    "cdCat02": "1002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046429"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004039038",
    "cdCat02": "1034",
    "areaTables": "crops-municipal-2024",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004039038"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {
      "years": [1978, 1979, 1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987, 1988, 1989, 1990, 1991, 1992, 1993, 2002, 2003, 2004, 2005, 2006, 2007],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「作物統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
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
        "statsDataId": "0002114523",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002114523"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002114352",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002114352"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002008844",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002008844"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003418961",
        "cdCat01": "110",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003418961"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003419995",
        "cdCat01": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003419995"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003217940",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003217940"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003175943",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003175943"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003130951",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130951"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093203",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093203"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003075380",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003075380"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003325056",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003325056"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104603",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104603"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003050538",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003050538"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002000658",
        "cdCat02": "1002",
        "areaTables": "crop-harvest-rapeseed",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002000658"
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
        "cdCat02": "1034",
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
        "cdCat02": "1034",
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
        "cdCat02": "1034",
        "areaTables": "crops-municipal-2021",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001994886"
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
    "years": [1958, 1959, 1960, 1961, 1962, 1963, 1964, 1965, 1966, 1967, 1968, 1969, 1970, 1971, 1972, 1973, 1974, 1975, 1976, 1977, 1978, 1979, 1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987, 1988, 1989, 1990, 1991, 1992, 1993, 2002, 2003, 2004, 2005, 2006, 2007, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]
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
