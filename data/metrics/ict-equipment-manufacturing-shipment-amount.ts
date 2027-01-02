import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ictEquipmentManufacturingShipmentAmount: MetricConfig = {
  "key": "ict-equipment-manufacturing-shipment-amount",
  "title": "情報通信機械製造業の出荷額",
  "description": "経済構造実態調査の製造業事業所調査で、産業中分類「情報通信機械器具製造業」に当たる事業所 (通信機械器具、映像・音響機械器具、電子計算機など) の1年間の製造品出荷額等 (製品の出荷額に加工賃収入などを加えた金額) を地域ごとに合計した値。",
  "note": "各年の1年間の実績。2020年までは従業者4人以上の事業所、2021年からは従業者3人以下も含む全事業所が対象で、前後をそのまま比べられない。個人経営は2020年から含まない。2019年までは主に工業統計調査、2011年・2015年・2020年は経済センサス‐活動調査の値。2024年は、奈良県・香川県・高知県は該当する事業所が無いため値が無い。山口県・徳島県・愛媛県・熊本県・沖縄県は秘匿のため値を載せていない。市区町村の値は従業者4人以上の事業所の値で、調査当時の区域のため、その後の合併は反映していない。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0004068336",
    "cdCat01": "000004010050",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "compound-name",
      "separator": "_",
      "fields": [
        "time",
        "year",
        "class",
        "className",
        "area",
        "areaName"
      ],
      "classCode": "30"
    },
    "displayName": "経済構造実態調査（製造業事業所調査）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004068336"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048581",
        "cdCat01": "000004010050",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "time",
            "year",
            "class",
            "className",
            "area",
            "areaName"
          ],
          "classCode": "30"
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048581"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0004028801",
        "cdCat01": "000004010050",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "time",
            "year",
            "class",
            "className",
            "area",
            "areaName"
          ],
          "classCode": "30"
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004028801"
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
        "statsDataId": "0004035171",
        "cdCat01": "000004010050",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "time",
            "year",
            "class",
            "className",
            "area",
            "areaName"
          ],
          "classCode": "30"
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004035171"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003448119",
        "cdCat01": "22000000",
        "cdCat02": "30",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003448119"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003432907",
        "cdCat01": "22000000",
        "cdCat02": "30",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003432907"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003389992",
        "cdCat01": "22000000",
        "cdCat02": "30",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389992"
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
        "statsDataId": "0003325921",
        "cdCat01": "22000000",
        "cdCat02": "30",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003325921"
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
        "statsDataId": "0003144078",
        "cdCat01": "06000000",
        "cdCat02": "30",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144078"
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
        "statsDataId": "0003127833",
        "cdCat01": "06000000",
        "cdCat02": "30",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003127833"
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
        "statsDataId": "0003097829",
        "cdCat01": "06000000",
        "cdCat02": "30",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097829"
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
        "statsDataId": "0003094710",
        "cdCat01": "06000000",
        "cdCat02": "30",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094710"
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
        "statsDataId": "0003085471",
        "cdCat01": "06000000",
        "cdCat02": "30",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085471"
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
        "statsDataId": "0003090052",
        "cdCat01": "06000000",
        "cdCat02": "30",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090052"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003092814",
        "cdCat01": "06000000",
        "cdCat02": "28",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003092814"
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
        "statsDataId": "0003389789",
        "cdCat01": "160",
        "cdCat02": "10060",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389789"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 0.01,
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
        "statsDataId": "0003389393",
        "cdTab": "9700",
        "cdCat01": "08530",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389393"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0004012040",
        "cdCat01": "202104010050",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "time",
            "year",
            "class",
            "className",
            "area",
            "areaName"
          ],
          "classCode": "30"
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004012040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "cdCat01": "050000000",
        "cdCat02": "28",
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
        "statsDataId": "0003031587",
        "cdCat01": "050000000",
        "cdCat02": "30",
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
        "statsDataId": "0003086651",
        "cdCat01": "050000000",
        "cdCat02": "30",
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
        "statsDataId": "0003094938",
        "cdCat01": "050000000",
        "cdCat02": "30",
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
        "cdCat01": "050000000",
        "cdCat02": "30",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130747"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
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
        "statsDataId": "0003144102",
        "cdCat01": "050000000",
        "cdCat02": "30",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144102"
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
        "statsDataId": "0003130818",
        "cdCat01": "050000000",
        "cdCat02": "30",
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
        "cdCat01": "050000000",
        "cdCat02": "30",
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
        "cdCat01": "050000000",
        "cdCat02": "28",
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
        "cdCat01": "050000000",
        "cdCat02": "30",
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
        "cdCat01": "050000000",
        "cdCat02": "30",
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
        "cdCat01": "050000000",
        "cdCat02": "30",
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
        "cdCat01": "050000000",
        "cdCat02": "30",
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
        "cdCat01": "050000000",
        "cdCat02": "30",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097907"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
      "entities": [
        "city"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "economic-structure-survey",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2007,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 0.01,
    "decimalPlaces": 0,
    "displayUnit": "億円"
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      },
      {
        "type": "series",
        "metric": "ict-equipment-manufacturing-shipment-amount-per-employee"
      },
      {
        "type": "series",
        "metric": "ict-equipment-manufacturing-shipment-share",
        "label": "出荷額全体に占める割合"
      },
      {
        "type": "series",
        "metric": "ict-equipment-manufacturing-shipment-location-quotient",
        "label": "特化係数"
      }
    ]
  },
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003097908",
    "cdCat01": "050000000",
    "cdCat02": "30",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003097908",
    "valueScale": 0.01
  }
};
