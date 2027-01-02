import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const laundryBeautyBathIndustryEmployees: MetricConfig = {
  "key": "laundry-beauty-bath-industry-employees",
  "title": "洗濯・理容・美容・浴場業の従業者数",
  "description": "洗濯・理容・美容・浴場業の従業者数を都道府県別に比較する。",
  "note": "日本標準産業分類2013年改定の中分類78（洗濯・理容・美容・浴場業）。生活関連サービス全体ではなく、その他の生活関連サービス79・娯楽80を除く。民営事業所（外国の会社及び法人でない団体を除く）が対象で、2021年は6月1日の値。事業所所在地別。男女計は性別不詳を含む。2006年までは事業所・企業統計調査の値で、2009年からの経済センサスとは調査の方法が違うため、前後をそのまま比べられない。市区町村の2006年以前の値は、調査時点の市区町村の区域で数えた値で、その後に合併した市区町村は合併前の区域。",
  "unit": "人",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004005665",
    "cdTab": "113-2021",
    "cdCat01": "78",
    "cdCat02": "0",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004005665"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003218646",
    "cdCat01": "15760",
    "cdTab": "005",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003218646"
  },
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032533",
        "cdCat01": "574",
        "cdTab": "004",
        "cdCat02": "001",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032533"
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
        "statsDataId": "0003218646",
        "cdCat01": "15760",
        "cdTab": "005",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218646"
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
        "statsDataId": "0003085536",
        "cdCat02": "18090",
        "cdTab": "005",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085536"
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
        "statsDataId": "0003111057",
        "cdCat02": "5700",
        "cdTab": "004",
        "cdCat01": "007",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003111057"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005450",
        "cdCat01": "010",
        "cdCat02": "571",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003005450"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005450",
        "cdCat01": "013",
        "cdCat02": "571",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -2
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003005450"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005450",
        "cdCat01": "016",
        "cdCat02": "571",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003005450"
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
        "statsDataId": "0003353932",
        "cdCat01": "5700",
        "cdCat02": "001",
        "cdTab": "189",
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003353932"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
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
        "statsDataId": "0003085536",
        "cdCat02": "18090",
        "cdTab": "005",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085536"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041681",
        "cdCat01": "535",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "001",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041681"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値が一致することを確認)",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003000564",
        "cdCat02": "537",
        "cdCat01": "001",
        "cdCat03": "000",
        "cdCat04": "000",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003000564"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値が一致することを確認)",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "years": {
    "years": [
      2001,
      2004,
      2006,
      2009,
      2012,
      2014,
      2016,
      2021
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "isActive": true
};
