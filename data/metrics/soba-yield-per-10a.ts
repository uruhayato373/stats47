import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sobaYieldPer10a: MetricConfig = {
  "key": "soba-yield-per-10a",
  "title": "そばの10a当たり収量",
  "description": "作物統計調査で調べた、そばの作付面積10a(1000平方メートル)当たりの収穫量。",
  "note": "主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046422",
    "cdCat02": "1002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046422"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004039038",
    "cdCat02": "1039",
    "areaTables": "crops-municipal-2024",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004039038"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {
      "years": [1969, 1970, 1974, 1977],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「作物統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {"years": [2009], "source": {"kind": "estat", "statsDataId": "0003050346", "cdCat01": "002", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003050346"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2008], "source": {"kind": "estat", "statsDataId": "0003104371", "cdCat01": "002", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003104371"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2007], "source": {"kind": "estat", "statsDataId": "0003023342", "cdCat01": "02", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003023342"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002114574",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002114574"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002114356",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002114356"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002008837",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002008837"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003418951",
        "cdCat01": "110",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003418951"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003419962",
        "cdCat01": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003419962"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003217922",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003217922"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003175941",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003175941"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003130977",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130977"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003075413",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003075413"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003325047",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003325047"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104621",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104621"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093146",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093146"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003050520",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003050520"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001920527",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001920527"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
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
        1980,
        1983,
        1986,
        1989,
        1992,
        1995,
        1998,
        2001,
        2002,
        2003,
        2004,
        2005,
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002000606",
        "cdCat02": "1002",
        "areaTables": "crop-harvest-soba",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002000606"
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
        "cdCat02": "1039",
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
        "cdCat02": "1039",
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
        "cdCat02": "1039",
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
        2015,
        2016,
        2018,
        2019,
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003288482",
        "cdCat01": "110",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003288482"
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
    "years": [1958, 1959, 1960, 1961, 1962, 1963, 1964, 1965, 1966, 1967, 1968, 1969, 1970, 1974, 1977, 1980, 1983, 1986, 1989, 1992, 1995, 1998, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]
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
