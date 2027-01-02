import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const designatedEmergencyHospitalCount: MetricConfig = {
  "isActive": true,
  "key": "designated-emergency-hospital-count",
  "title": "救急告示病院数",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010109",
    "cdCat01": "I540201",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
        "unit": "施設/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "施設/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003421874",
    "cdTab": "58",
    "cdCat01": "6",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "code-name"
    },
    "url": "https://www.e-stat.go.jp/dbview?sid=0003421874",
    "displayName": "医療施設調査"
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
        "cdCat01": "7",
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
        "cdCat01": "7",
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
        "cdCat01": "7",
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
        "cdCat01": "7",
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
        "cdCat01": "7",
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
        "cdCat01": "6",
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
        "cdCat02": "6",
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
        "cdCat01": "6",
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
        "cdCat01": "6",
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
        "cdCat01": "6",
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
        "cdCat01": "6",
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
  "note": "市区町村の値は2008〜2019年。政令指定都市は区ごとの値で、市全体の値は無い。今の市区町村に無いコードの地域（再編前の浜松市の区、政令指定都市になる前の熊本市・相模原市・岡山市など）の値は載らない。"
};
