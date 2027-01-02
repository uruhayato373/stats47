import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherManufacturingRawMaterialCost: MetricConfig = {
  "key": "other-manufacturing-raw-material-cost",
  "title": "その他の製造業の原材料使用額",
  "subtitle": "総数",
  "description": "産業中分類「その他の製造業」の事業所が1年間に使った原材料、燃料、電力の費用と、外に出した加工の委託費などの合計額。",
  "note": "従業者4人以上の事業所の値。市区町村の値は調査当時の区域で、その後の合併は反映していない。2013・2014年の市区町村の値は政令指定都市と東京特別区部だけ。2011年の値は平成24年経済センサス‐活動調査による。2015年の値は平成28年経済センサス‐活動調査による。市区町村の2011年の値は無い。市区町村の2015年の値は無い。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003097907",
    "cdCat01": "040000000",
    "cdCat02": "32",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003097907",
    "valueScale": 0.01
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003097908",
    "cdCat01": "040000000",
    "cdCat02": "32",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003097908",
    "valueScale": 0.01
  },
  "surveyId": "industrial-statistics",
  "supplementalSources": [
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003031586",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031586"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う",
      "entities": [
        "prefecture"
      ],
      "years": [
        2008
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003031587",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031587"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
      "entities": [
        "city"
      ],
      "years": [
        2008
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003086631",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086631"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う",
      "entities": [
        "prefecture"
      ],
      "years": [
        2009
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003086651",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086651"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
      "entities": [
        "city"
      ],
      "years": [
        2009
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003094919",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094919"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う",
      "entities": [
        "prefecture"
      ],
      "years": [
        2010
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003094938",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094938"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
      "entities": [
        "city"
      ],
      "years": [
        2010
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003130747",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130747"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う",
      "years": [
        2013
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003144102",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144102"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う",
      "years": [
        2014
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003130818",
        "cdCat01": "040000000",
        "cdCat02": "32",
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
      ],
      "years": [
        2013
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003152821",
        "cdCat01": "040000000",
        "cdCat02": "32",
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
      ],
      "years": [
        2014
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003031586",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031586"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
      "entities": [
        "city"
      ],
      "years": [
        2008
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003086631",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086631"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
      "entities": [
        "city"
      ],
      "years": [
        2009
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003094919",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094919"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
      "entities": [
        "city"
      ],
      "years": [
        2010
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003097908",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097908"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
      "entities": [
        "city"
      ],
      "years": [
        2012
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003097907",
        "cdCat01": "040000000",
        "cdCat02": "32",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097907"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
      "entities": [
        "city"
      ],
      "years": [
        2012
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003325927",
        "cdCat01": "32000110",
        "cdCat02": "32",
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
      ],
      "years": [
        2017
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003395318",
        "cdCat01": "32000110",
        "cdCat02": "32",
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
      ],
      "years": [
        2018
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003433001",
        "cdCat01": "32000110",
        "cdCat02": "32",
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
      ],
      "years": [
        2019
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003389789",
        "cdCat01": "150",
        "cdCat02": "10650",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389789"
      },
      "reason": "工業統計調査が無い2011年を、経済センサス‐活動調査の表から補う",
      "entities": [
        "prefecture"
      ],
      "years": [
        2011
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003389420",
        "cdCat01": "150",
        "cdCat02": "09010",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389420"
      },
      "reason": "2015年の値を、平成28年経済センサス‐活動調査の表から補う",
      "entities": [
        "prefecture"
      ],
      "years": [
        2015
      ]
    }
  ],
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
      2012,
      2013,
      2014,
      2015,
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
