import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const plasticProductsManufacturingEstablishments300PlusEmployees: MetricConfig = {
  "key": "plastic-products-manufacturing-establishments-300-plus-employees",
  "title": "プラスチック製品製造業の事業所数",
  "subtitle": "従業者300人以上",
  "description": "工業統計調査で、産業中分類「プラスチック製品製造業」の事業所のうち、従業者が300人以上の事業所の数。",
  "note": "従業者4人以上の事業所の値。市区町村の値は調査当時の区域で、その後の合併は反映していない。2013・2014年の値は都道府県だけ。2011年の値は平成24年経済センサス‐活動調査による。2016年の値は平成28年経済センサス‐活動調査による。市区町村の2011年の値は無い。",
  "unit": "事業所",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003097907",
    "cdCat01": "010020000",
    "cdCat02": "18",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003097907"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003097908",
    "cdCat01": "010020000",
    "cdCat02": "18",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003097908"
  },
  "surveyId": "industrial-statistics",
  "supplementalSources": [
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003014158",
        "cdCat01": "010020000",
        "cdCat02": "19",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014158"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う",
      "entities": [
        "prefecture"
      ],
      "years": [
        2007
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003014159",
        "cdCat01": "010020000",
        "cdCat02": "19",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014159"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
      "entities": [
        "city"
      ],
      "years": [
        2007
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003031586",
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "cdCat01": "010020000",
        "cdCat02": "18",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130747"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う",
      "entities": [
        "prefecture"
      ],
      "years": [
        2013
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003144102",
        "cdCat01": "010020000",
        "cdCat02": "18",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144102"
      },
      "reason": "主出典の表に無い年の都道府県と政令指定都市の値を、同じ項目を同じ定義で載せた別の回の表から補う",
      "entities": [
        "prefecture"
      ],
      "years": [
        2014
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003130747",
        "cdCat01": "010020000",
        "cdCat02": "18",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130747"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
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
        "statsDataId": "0003130818",
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "statsDataId": "0003144102",
        "cdCat01": "010020000",
        "cdCat02": "18",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144102"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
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
        "statsDataId": "0003152821",
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "statsDataId": "0003014158",
        "cdCat01": "010020000",
        "cdCat02": "19",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014158"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
      "entities": [
        "city"
      ],
      "years": [
        2007
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003031586",
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "cdCat01": "010020000",
        "cdCat02": "18",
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
        "cdCat01": "32000090",
        "cdCat02": "18",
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
        "cdCat01": "32000090",
        "cdCat02": "18",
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
        "cdCat01": "32000090",
        "cdCat02": "18",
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
        "cdCat01": "120",
        "cdCat02": "5270",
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
        "cdCat01": "120",
        "cdCat02": "04510",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389420"
      },
      "reason": "2016年の値を、経済センサス‐活動調査の表から補う",
      "entities": [
        "prefecture"
      ],
      "years": [
        2016
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003389421",
        "cdCat01": "120",
        "cdCat02": "04510",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389421"
      },
      "reason": "経済センサス‐活動調査の市区町村の表から、政令指定都市以外の市区町村の値を足す",
      "entities": [
        "city"
      ],
      "years": [
        2016
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003389420",
        "cdCat01": "120",
        "cdCat02": "04510",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389420"
      },
      "reason": "中分類の政令指定都市の値は市区町村の表に無いので、政令指定都市の表から足す",
      "entities": [
        "city"
      ],
      "years": [
        2016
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
      2011,
      2012,
      2013,
      2014,
      2016,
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
