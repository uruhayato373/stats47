import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const tuberculosisSanatoriumCount: MetricConfig = {
  "key": "tuberculosis-sanatorium-count",
  "title": "結核療養所の数",
  "description": "結核の患者を入院させる結核療養所の数。",
  "note": "病院の所在地で数える。各年10月1日現在。該当が無い県や市区町村は値が出ない。市区町村の値は2008〜2012年。政令指定都市は区ごとの値で、市全体の値は無い。今の市区町村に無いコードの地域（再編前の浜松市の区、政令指定都市になる前の熊本市・相模原市・岡山市など）の値は載らない。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003092877",
    "cdTab": "58",
    "cdCat01": "3",
    "cdCat02": "1,211,258,301,348,382,422,489,543,576,622,705,774,850,920,965,985,1009,1031,1063,1151,1199,1251,1333,1367,1394,1437,1518,1578,1623,1661,1684,1711,1747,1785,1813,1844,1867,1894,1933,2019,2045,2075,2136,2161,2195,2248",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003092877"
  },
  "surveyId": "medical-facility-survey",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2008,
      2009,
      2010,
      2011,
      2012
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003027866",
        "cdTab": "58",
        "cdCat01": "3",
        "cdCat02": "1,212,259,304,352,386,426,493,547,584,633,722,793,869,937,983,1003,1027,1049,1082,1174,1222,1280,1368,1402,1436,1479,1560,1620,1665,1703,1726,1755,1788,1826,1855,1886,1909,1936,1975,2067,2093,2126,2186,2211,2249,2305",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003027878",
        "cdTab": "58",
        "cdCat01": "3",
        "cdCat02": "1,212,259,304,351,385,425,492,546,582,629,718,789,865,933,979,999,1023,1045,1078,1169,1217,1271,1359,1393,1427,1470,1551,1611,1656,1694,1717,1746,1782,1820,1849,1880,1903,1930,1969,2061,2087,2120,2179,2204,2240,2295",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003079232",
        "cdTab": "01",
        "cdCat01": "3",
        "cdCat02": "1,212,259,304,351,385,425,492,546,582,629,718,789,865,933,979,999,1023,1045,1078,1169,1217,1271,1359,1393,1427,1470,1551,1611,1656,1694,1717,1746,1782,1820,1849,1880,1903,1930,1969,2061,2087,2120,2178,2203,2239,2294",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003074490",
        "cdTab": "58",
        "cdCat01": "3",
        "cdCat02": "1,211,258,301,348,382,422,489,543,576,622,706,775,851,921,966,986,1010,1032,1064,1152,1200,1252,1334,1368,1395,1438,1519,1579,1624,1662,1685,1713,1749,1787,1815,1846,1869,1896,1935,2021,2047,2077,2134,2159,2193,2246",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003027866",
        "cdTab": "58",
        "cdCat01": "3",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "code-name"
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0003027866",
        "displayName": "医療施設調査"
      },
      "reason": "市区町村の2008年の値は、この年の二次医療圏・市区町村別の表にしか無い。",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003027878",
        "cdTab": "58",
        "cdCat01": "3",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "code-name"
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0003027878",
        "displayName": "医療施設調査"
      },
      "reason": "市区町村の2009年の値は、この年の二次医療圏・市区町村別の表にしか無い。",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079232",
        "cdTab": "01",
        "cdCat01": "3",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "code-name"
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079232",
        "displayName": "医療施設調査"
      },
      "reason": "市区町村の2010年の値は、この年の二次医療圏・市区町村別の表にしか無い。",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003074490",
        "cdTab": "58",
        "cdCat01": "3",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "code-name"
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0003074490",
        "displayName": "医療施設調査"
      },
      "reason": "市区町村の2011年の値は、この年の二次医療圏・市区町村別の表にしか無い。",
      "entities": [
        "city"
      ]
    }
  ],
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003092877",
    "cdTab": "58",
    "cdCat01": "3",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "code-name"
    },
    "url": "https://www.e-stat.go.jp/dbview?sid=0003092877",
    "displayName": "医療施設調査"
  }
};
