import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const switchboardControlEquipmentPartProducerEstablishmentCount: MetricConfig = {
  "key": "switchboard-control-equipment-part-producer-establishment-count",
  "title": "配電盤・電力制御装置の部分品の生産事業所数",
  "description": "工業統計調査で、品目「配電盤・電力制御装置の部分品・取付具・附属品」を産出した事業所の数。",
  "note": "2021年までは従業者4人以上の事業所、2022年からは従業者3人以下も含む全事業所が対象で、前後をそのまま比べられない。個人経営は2021年から含まない。1つの事業所が複数の品目をつくれば、それぞれの品目で数える。",
  "unit": "事業所",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003448100",
    "cdCat01": "291421",
    "cdCat02": "02010",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003448100"
  },
  "denominator": "none",
  "surveyId": "industrial-statistics",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003432848",
        "cdCat01": "291421",
        "cdCat02": "02010",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003432848"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389973",
        "cdCat01": "291421",
        "cdCat02": "02010",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389973"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003325902",
        "cdCat01": "291421",
        "cdCat02": "02010",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003325902"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003143771",
        "cdCat01": "291421",
        "cdCat02": "02010",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003143771"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126000",
        "cdCat01": "291421",
        "cdCat02": "02010",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126000"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097729",
        "cdCat01": "291421",
        "cdCat02": "02010",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097729"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094599",
        "cdCat01": "291421",
        "cdCat02": "02010",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094599"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079460",
        "cdCat01": "291421",
        "cdCat02": "02010",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079460"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003031068",
        "cdCat01": "291421",
        "cdCat02": "02010",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031068"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003013869",
        "cdCat01": "271321",
        "cdCat02": "02010",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013869"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404584",
        "cdTab": "9950",
        "cdCat01": "15050",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404584"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404609",
        "cdTab": "9950",
        "cdCat01": "14950",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404609"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004003981",
        "cdCat01": "202102040060",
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
          "classCode": "291421",
          "yearOffset": 1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004003981"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048564",
        "cdCat01": "000002030060",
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
          "classCode": "291421",
          "yearOffset": 1
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048564"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004028784",
        "cdCat01": "000002030060",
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
          "classCode": "291421",
          "yearOffset": 1
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004028784"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004069458",
        "cdCat01": "000002030060",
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
          "classCode": "291421",
          "yearOffset": 1
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004069458"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004068319",
        "cdCat01": "000002030060",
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
          "classCode": "291421",
          "yearOffset": 1
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004068319"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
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
