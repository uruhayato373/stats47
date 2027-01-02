import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const psychiatricBedCount: MetricConfig = {
  "key": "psychiatric-bed-count",
  "title": "精神病床数",
  "subtitle": "総数",
  "unit": "床",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010109",
    "cdCat01": "I521130",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture",
    "city"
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
      2020,
      2021,
      2022,
      2023,
      2024
    ]
  },
  "supplementalSources": [
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048415",
        "cdCat02": "1",
        "cdCat03": "2",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.mhlw.go.jp/toukei/list/79-1.html"
      },
      "reason": "社会・人口統計体系 (0000010109) は医療施設調査の項目が 2023 年で止まるため、原典の医療施設 (静態・動態) 調査の 2024 年の第16表 病院の病床数 (病床の種類・開設者・都道府県別) の精神病床 (総数)から取る。開設者は総数。都道府県が分類軸にあるので areaAxis で県に写す。2023 年版の同じ表 (2024 年は 0004048415、2023 年は同名の表) の 47 都道府県の値が SSDS の 2023 年の値とすべて一致することを 2026-11-23 に確かめた (DATA-MEDICAL-FACILITY-SOURCE-01)",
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
        "cdCat01": "9",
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
        "cdCat01": "9",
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
        "cdCat01": "9",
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
        "cdCat01": "9",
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
        "cdCat01": "9",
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
        "cdCat01": "8",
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
        "cdCat02": "8",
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
        "cdCat01": "8",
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
        "cdCat01": "8",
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
        "cdCat01": "8",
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
        "cdCat01": "8",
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
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    "isReversed": false
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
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
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "床/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "groupKey": "psychiatric-bed-count",
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003421874",
    "cdTab": "58",
    "cdCat01": "8",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "code-name"
    },
    "url": "https://www.e-stat.go.jp/dbview?sid=0003421874",
    "displayName": "医療施設調査"
  },
  "note": "市区町村の値は2008〜2019年。政令指定都市は区ごとの値で、市全体の値は無い。今の市区町村に無いコードの地域（再編前の浜松市の区、政令指定都市になる前の熊本市・相模原市・岡山市など）の値は載らない。"
};
