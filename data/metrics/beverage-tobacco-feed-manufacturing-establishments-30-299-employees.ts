import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const beverageTobaccoFeedManufacturingEstablishments30299Employees: MetricConfig = {
  "key": "beverage-tobacco-feed-manufacturing-establishments-30-299-employees",
  "title": "飲料・たばこ・飼料製造業の事業所数",
  "subtitle": "従業者30〜299人",
  "description": "工業統計調査で、産業中分類「飲料・たばこ・飼料製造業」の事業所のうち、従業者が30〜299人の事業所の数。",
  "note": "従業者4人以上の事業所の値。市区町村の値は調査当時の区域で、その後の合併は反映していない。2017〜2019年の値は市区町村だけで、6月1日現在 (2014年までは12月31日現在)。2017〜2019年の市区町村の値に、政令指定都市と東京特別区部の合計は含まれない (区ごとの値はある)。",
  "unit": "事業所",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003097907",
    "cdCat01": "010010000",
    "cdCat02": "10",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003097907"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003097908",
    "cdCat01": "010010000",
    "cdCat02": "10",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003097908"
  },
  "surveyId": "industrial-statistics",
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014158",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014158"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014159",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014159"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003031586",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031586"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う",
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
        "statsDataId": "0003031587",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031587"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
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
        "statsDataId": "0003086631",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086631"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う",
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
        "statsDataId": "0003086651",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086651"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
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
        "statsDataId": "0003094919",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094919"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う",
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
        "statsDataId": "0003094938",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094938"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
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
        "statsDataId": "0003130747",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130747"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003144102",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144102"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003130818",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "code-name"
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130818"
      },
      "reason": "2013・2014年の市区町村の値を、地域を分類軸に持つ市区町村の表から補う",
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
        "statsDataId": "0003152821",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "code-name"
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003152821"
      },
      "reason": "2013・2014年の市区町村の値を、地域を分類軸に持つ市区町村の表から補う",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014158",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014158"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003031586",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031586"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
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
        "statsDataId": "0003086631",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086631"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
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
        "statsDataId": "0003094919",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094919"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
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
        "statsDataId": "0003097908",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097908"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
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
        "statsDataId": "0003097907",
        "cdCat01": "010010000",
        "cdCat02": "10",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097907"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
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
        "statsDataId": "0003325927",
        "cdCat01": "32000080",
        "cdCat02": "10",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "code-name"
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003325927"
      },
      "reason": "2017〜2019年の市区町村の値を、地域を分類軸に持つ市区町村別の表から補う",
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
        "statsDataId": "0003395318",
        "cdCat01": "32000080",
        "cdCat02": "10",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "code-name"
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003395318"
      },
      "reason": "2017〜2019年の市区町村の値を、地域を分類軸に持つ市区町村別の表から補う",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003433001",
        "cdCat01": "32000080",
        "cdCat02": "10",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "code-name"
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003433001"
      },
      "reason": "2017〜2019年の市区町村の値を、地域を分類軸に持つ市区町村別の表から補う",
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
    "years": [
      2007,
      2008,
      2009,
      2010,
      2012,
      2013,
      2014,
      2017,
      2018,
      2019
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
