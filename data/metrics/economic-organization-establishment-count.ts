import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const economicOrganizationEstablishmentCount: MetricConfig = {
  "key": "economic-organization-establishment-count",
  "title": "経済団体の事業所数",
  "description": "産業小分類が「経済団体」の民営事業所の数。",
  "note": "2024年は雇用者のいない個人経営の事業所を含まず、2021年までは含むので、前後をそのまま比べられない。2006年までは事業所・企業統計調査の値で、2009年からの経済センサスとは調査の方法が違うため、前後をそのまま比べられない。市区町村の2006年以前の値は、調査時点の市区町村の区域で数えた値で、その後に合併した市区町村は合併前の区域。",
  "unit": "事業所",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040101",
    "cdCat01": "931",
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040101"
  },
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003353919",
        "cdTab": "003",
        "cdCat01": "722",
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003353919"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture",
        "city"
      ]
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090063",
        "cdTab": "004",
        "cdCat02": "21590",
        "cdCat01": "000",
        "cdCat03": "000",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090063"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture",
        "city"
      ]
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003353932",
        "cdTab": "003",
        "cdCat01": "7180",
        "cdCat02": "001",
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003353932"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture",
        "city"
      ]
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218645",
        "cdTab": "832",
        "cdCat03": "18510",
        "cdCat01": "000",
        "cdCat02": "000",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218645"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture",
        "city"
      ]
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004005689",
        "cdTab": "102-2021",
        "cdCat01": "931",
        "cdCat02": "1",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004005689"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture",
        "city"
      ]
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005450",
        "cdCat01": "001",
        "cdCat02": "717",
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
        "cdCat01": "002",
        "cdCat02": "717",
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
        "cdCat01": "003",
        "cdCat02": "717",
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
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041599",
        "cdCat01": "627",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041599"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041277",
        "cdCat01": "515",
        "cdCat02": "001",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041277"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040984",
        "cdCat01": "515",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040984"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040853",
        "cdCat01": "508",
        "cdCat02": "001",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040853"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1986
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040706",
        "cdCat01": "487",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040706"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1981
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040050",
        "cdCat01": "441",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040050"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1986
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040363",
        "cdCat02": "487",
        "cdCat01": "001",
        "cdCat03": "000",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040363"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値が一致することを確認)",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040793",
        "cdCat01": "487",
        "cdCat02": "000",
        "cdCat03": "000",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040793"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値が一致することを確認)",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040870",
        "cdCat01": "508",
        "cdCat02": "001",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040870"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値が一致することを確認)",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041030",
        "cdCat01": "515",
        "cdCat02": "001",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041030"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値が一致することを確認)",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041318",
        "cdCat01": "515",
        "cdCat02": "001",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041318"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値が一致することを確認)",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041486",
        "cdCat01": "507",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041486"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値が一致することを確認)",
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
        "statsDataId": "0000041680",
        "cdCat01": "611",
        "cdCat02": "000",
        "cdCat03": "000",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041680"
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
        "cdCat02": "613",
        "cdCat01": "000",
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
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1981,
      1986,
      1991,
      1994,
      1996,
      1999,
      2001,
      2004,
      2006,
      2009,
      2012,
      2014,
      2016,
      2021,
      2024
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
