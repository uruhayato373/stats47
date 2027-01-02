import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const manufacturingEstablishments300PlusEmployees: MetricConfig = {
  "key": "manufacturing-establishments-300-plus-employees",
  "title": "従業者300人以上の工場の数",
  "description": "従業者が300人以上の製造業の事業所の数。",
  "note": "2016年と2021年からは経済センサス‐活動調査と経済構造実態調査、ほかの年は工業統計調査の値。従業者4人以上の事業所のうち、規模の区分に当てはまる事業所の値。個人経営は2021年から含まない。市区町村の値は、2016年は経済センサス‐活動調査、ほかの年は工業統計調査の値。工業統計調査の年の市区町村は調査当時の区域で、その後の合併は反映していない。2013・2014年の市区町村の値は政令指定都市と東京特別区部だけ。2011年の値は平成24年経済センサス‐活動調査による。市区町村の2011年の値は無い。",
  "unit": "事業所",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003448120",
    "cdCat01": "17000000",
    "cdCat02": "03070",
    "areaRemap": "prefecture-code-offset-2",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003448120"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003389421",
    "cdCat01": "120",
    "cdCat02": "01490",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003389421"
  },
  "denominator": "none",
  "surveyId": "industrial-statistics",
  "supplementalSources": [
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003432908",
        "cdCat01": "17000000",
        "cdCat02": "03070",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003432908"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "areaRemap": "prefecture-code-offset-2",
      "entities": [
        "prefecture"
      ],
      "years": [
        2019
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003389993",
        "cdCat01": "17000000",
        "cdCat02": "03070",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389993"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "areaRemap": "prefecture-code-offset-2",
      "entities": [
        "prefecture"
      ],
      "years": [
        2018
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003325922",
        "cdCat01": "17000000",
        "cdCat02": "03070",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003325922"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "areaRemap": "prefecture-code-offset-2",
      "entities": [
        "prefecture"
      ],
      "years": [
        2017
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003144077",
        "cdCat01": "01000000",
        "cdCat02": "03070",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144077"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0003127800",
        "cdCat01": "01000000",
        "cdCat02": "03070",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003127800"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0003097828",
        "cdCat01": "01000000",
        "cdCat02": "03070",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097828"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ],
      "years": [
        2012
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003094709",
        "cdCat01": "01000000",
        "cdCat02": "03070",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094709"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0003085431",
        "cdCat01": "01000000",
        "cdCat02": "03070",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085431"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0003031535",
        "cdCat01": "01000000",
        "cdCat02": "03070",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031535"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0003013992",
        "cdCat01": "01000000",
        "cdCat02": "03070",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013992"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0003412798",
        "cdTab": "811",
        "cdCat01": "160",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412798"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0004012041",
        "cdCat01": "202104020010",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "time",
            "year",
            "area",
            "areaName",
            "class",
            "className"
          ],
          "classCode": "606",
          "yearOffset": 1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004012041"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ],
      "years": [
        2021
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0004048582",
        "cdCat01": "000004020010",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "time",
            "year",
            "area",
            "areaName",
            "class",
            "className"
          ],
          "classCode": "606",
          "yearOffset": 1
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048582"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ],
      "years": [
        2022
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0004028802",
        "cdCat01": "000004020010",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "time",
            "year",
            "area",
            "areaName",
            "class",
            "className"
          ],
          "classCode": "606",
          "yearOffset": 1
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004028802"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ],
      "years": [
        2023
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0004069475",
        "cdCat01": "000004020010",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "time",
            "year",
            "area",
            "areaName",
            "class",
            "className"
          ],
          "classCode": "606",
          "yearOffset": 1
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004069475"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ],
      "years": [
        2024
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0004068337",
        "cdCat01": "000004020010",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "time",
            "year",
            "area",
            "areaName",
            "class",
            "className"
          ],
          "classCode": "606",
          "yearOffset": 1
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004068337"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ],
      "years": [
        2025
      ]
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003014159",
        "cdCat01": "010020000",
        "cdCat02": "00",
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
        "statsDataId": "0003031587",
        "cdCat01": "010020000",
        "cdCat02": "00",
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
        "statsDataId": "0003086651",
        "cdCat01": "010020000",
        "cdCat02": "00",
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
        "statsDataId": "0003094938",
        "cdCat01": "010020000",
        "cdCat02": "00",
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
        "statsDataId": "0003097908",
        "cdCat01": "010020000",
        "cdCat02": "00",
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
        "statsDataId": "0003130818",
        "cdCat01": "010020000",
        "cdCat02": "00",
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
        "cdCat01": "010020000",
        "cdCat02": "00",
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
        "statsDataId": "0003325927",
        "cdCat01": "32000090",
        "cdCat02": "00",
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
        "cdCat02": "00",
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
        "cdCat02": "00",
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
        "statsDataId": "0003130747",
        "cdCat01": "010020000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130747"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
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
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144102"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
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
        "statsDataId": "0003389789",
        "cdCat01": "120",
        "cdCat02": "1750",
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
      2019,
      2020,
      2021,
      2022,
      2023,
      2024,
      2025
    ]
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
        "unit": "事業所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
