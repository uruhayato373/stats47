import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const tuberculosisBedCount: MetricConfig = {
  "key": "tuberculosis-bed-count",
  "title": "結核の患者のための病床数",
  "description": "病院にある結核病床の数。",
  "note": "実際に使われている数ではなく、許可された病床の数。市区町村の値は2008〜2019年。政令指定都市は区ごとの値で、市全体の値は無い。今の市区町村に無いコードの地域（再編前の浜松市の区、政令指定都市になる前の熊本市・相模原市・岡山市など）の値は載らない。",
  "unit": "床",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002013733",
    "cdTab": "47",
    "cdCat02": "6",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002013733"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002013832",
        "cdTab": "47",
        "cdCat02": "6",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002013832"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003421822",
        "cdTab": "47",
        "cdCat02": "6",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003421822"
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
        "statsDataId": "0003404367",
        "cdTab": "47",
        "cdCat02": "6",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404367"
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
        "statsDataId": "0003295947",
        "cdTab": "47",
        "cdCat01": "6",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003295947"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004011988",
        "cdTab": "47",
        "cdCat02": "6",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004011988"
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
        "statsDataId": "0003154274",
        "cdTab": "58",
        "cdCat01": "10",
        "cdCat02": "1,211,258,301,345,379,419,486,540,572,618,701,770,846,916,961,981,1005,1027,1059,1147,1195,1247,1329,1363,1390,1433,1514,1574,1619,1657,1680,1707,1743,1781,1809,1837,1860,1887,1926,2012,2038,2068,2129,2154,2188,2241",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003154274"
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
        "cdCat01": "11",
        "cdCat02": "1,211,258,301,348,382,422,489,543,576,622,706,775,851,921,966,986,1010,1032,1064,1152,1200,1252,1334,1368,1395,1438,1519,1579,1624,1662,1685,1713,1749,1787,1815,1846,1869,1896,1935,2021,2047,2077,2134,2159,2193,2246",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003074490"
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
        "cdCat01": "11",
        "cdCat02": "1,212,259,304,351,385,425,492,546,582,629,718,789,865,933,979,999,1023,1045,1078,1169,1217,1271,1359,1393,1427,1470,1551,1611,1656,1694,1717,1746,1782,1820,1849,1880,1903,1930,1969,2061,2087,2120,2178,2203,2239,2294",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079232"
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
        "cdCat01": "11",
        "cdCat02": "1,212,259,304,351,385,425,492,546,582,629,718,789,865,933,979,999,1023,1045,1078,1169,1217,1271,1359,1393,1427,1470,1551,1611,1656,1694,1717,1746,1782,1820,1849,1880,1903,1930,1969,2061,2087,2120,2179,2204,2240,2295",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003027878"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003092877",
        "cdTab": "58",
        "cdCat01": "11",
        "cdCat02": "1,211,258,301,348,382,422,489,543,576,622,705,774,850,920,965,985,1009,1031,1063,1151,1199,1251,1333,1367,1394,1437,1518,1578,1623,1661,1684,1711,1747,1785,1813,1844,1867,1894,1933,2019,2045,2075,2136,2161,2195,2248",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003092877"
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
        "cdCat01": "11",
        "cdCat02": "1,212,259,304,352,386,426,493,547,584,633,722,793,869,937,983,1003,1027,1049,1082,1174,1222,1280,1368,1402,1436,1479,1560,1620,1665,1703,1726,1755,1788,1826,1855,1886,1909,1936,1975,2067,2093,2126,2186,2211,2249,2305",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003027866"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048415",
        "cdCat03": "6",
        "cdTab": "47",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048415"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003124689",
        "cdTab": "58",
        "cdCat02": "10",
        "cdCat01": "1,211,258,301,345,379,419,486,540,572,618,701,770,846,916,961,981,1005,1027,1059,1147,1195,1247,1329,1363,1390,1433,1514,1574,1619,1657,1680,1707,1743,1781,1809,1837,1860,1887,1926,2012,2038,2068,2129,2154,2188,2241",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124689"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003106047",
        "cdTab": "58",
        "cdCat01": "10",
        "cdCat02": "1,211,258,301,345,379,419,486,540,573,619,702,771,847,917,962,982,1006,1028,1060,1148,1196,1248,1330,1364,1391,1434,1515,1575,1620,1658,1681,1708,1744,1782,1810,1838,1861,1888,1927,2013,2039,2069,2130,2155,2189,2242",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003106047"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0001455723",
        "cdTab": "58",
        "cdCat01": "10",
        "cdCat02": "1,211,258,301,345,379,419,486,540,572,618,701,770,846,916,961,981,1005,1027,1059,1147,1195,1247,1329,1363,1390,1433,1514,1574,1619,1657,1680,1707,1743,1781,1809,1837,1860,1887,1926,2012,2038,2068,2129,2154,2188,2241",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001455723"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0004024811",
        "cdTab": "47",
        "cdCat02": "6",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004024811"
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
        "cdCat01": "11",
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
        "cdCat01": "11",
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
        "cdCat01": "11",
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
        "cdCat01": "11",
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
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003092877",
        "cdTab": "58",
        "cdCat01": "11",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "code-name"
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0003092877",
        "displayName": "医療施設調査"
      },
      "reason": "市区町村の2012年の値は、この年の二次医療圏・市区町村別の表にしか無い。",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003106047",
        "cdTab": "58",
        "cdCat01": "10",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "code-name"
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0003106047",
        "displayName": "医療施設調査"
      },
      "reason": "市区町村の2013年の値は、この年の二次医療圏・市区町村別の表にしか無い。",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124689",
        "cdTab": "58",
        "cdCat02": "10",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "code-name"
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124689",
        "displayName": "医療施設調査"
      },
      "reason": "市区町村の2014年の値は、この年の二次医療圏・市区町村別の表にしか無い。",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003154274",
        "cdTab": "58",
        "cdCat01": "10",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "code-name"
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0003154274",
        "displayName": "医療施設調査"
      },
      "reason": "市区町村の2015年の値は、この年の二次医療圏・市区町村別の表にしか無い。",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001455723",
        "cdTab": "58",
        "cdCat01": "10",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "code-name"
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0001455723",
        "displayName": "医療施設調査"
      },
      "reason": "市区町村の2016年の値は、この年の二次医療圏・市区町村別の表にしか無い。",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003300509",
        "cdTab": "58",
        "cdCat01": "10",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "code-name"
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0003300509",
        "displayName": "医療施設調査"
      },
      "reason": "市区町村の2017年の値は、この年の二次医療圏・市区町村別の表にしか無い。",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404862",
        "cdTab": "58",
        "cdCat01": "10",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "code-name"
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404862",
        "displayName": "医療施設調査"
      },
      "reason": "市区町村の2018年の値は、この年の二次医療圏・市区町村別の表にしか無い。",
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
    "from": 2008,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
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
        "unit": "床/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003421874",
    "cdTab": "58",
    "cdCat01": "10",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "code-name"
    },
    "url": "https://www.e-stat.go.jp/dbview?sid=0003421874",
    "displayName": "医療施設調査"
  }
};
