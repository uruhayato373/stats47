import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const establishmentDensity: MetricConfig = {
  "key": "establishment-density",
  "title": "面積1平方キロ当たりの事業所数",
  "description": "事業所の数を都道府県の面積で割ったもの。",
  "note": "国や地方公共団体の事業所を含む。分母は山林や湖も含む総面積。2006年までは事業所・企業統計調査の値で、2009年からの経済センサスとは調査の方法が違うため、前後をそのまま比べられない。市区町村の2006年以前の値は、調査時点の市区町村の区域で数えた値で、その後に合併した市区町村は合併前の区域。",
  "unit": "事業所",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003117639",
    "cdTab": "017",
    "cdCat02": "000",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003117639"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004005640",
    "cdCat01": "0",
    "cdTab": "112-2021",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004005640"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032532",
        "cdTab": "017",
        "cdCat01": "001",
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032532"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0000040105",
        "cdCat01": "001",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040105"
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
        "statsDataId": "0000040593",
        "cdCat01": "007",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040593"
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
        "statsDataId": "0000041400",
        "cdCat01": "000",
        "cdCat02": "017",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041400"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004005641",
        "cdTab": "112-2021",
        "cdCat01": "0",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004005641"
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
        "statsDataId": "0000040256",
        "cdCat01": "001",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040256"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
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
        "statsDataId": "0000040712",
        "cdCat01": "007",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040712"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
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
        "statsDataId": "0000041449",
        "cdCat01": "016",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041449"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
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
        "statsDataId": "0000040986",
        "cdCat01": "017",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040986"
      },
      "reason": "1996年は同じ項目を載せた都道府県編の表から足す"
    }
  ],
  "seriesEnd": {
    "lastYear": 2021,
    "reason": "e-Stat のデータベースに2021年より後の県別の表が無い (この項目を公表した経済センサス‐基礎調査の表)"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1986,
      1991,
      1996,
      2001,
      2009,
      2014,
      2021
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
