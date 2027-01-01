import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdsLivingOn15thFloorOrHigher: MetricConfig = {
  "key": "households-living-on-15th-floor-or-higher",
  "title": "超高層階(15階以上)に住む世帯数",
  "description": "共同住宅の15階以上に住んでいる一般世帯の数。",
  "note": "建物の高さではなく、世帯が住んでいる階で数える。",
  "unit": "世帯",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065952",
    "cdCat01": "0",
    "cdCat02": "13R5",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065952"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004065940",
    "cdCat01": "0",
    "cdCat02": "13R5",
    "cdTab": "2025_16",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065940"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445127",
        "cdCat01": "0",
        "cdCat02": "13R5",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445127"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0003154280",
        "cdTab": "6",
        "cdCat01": "0010",
        "cdCat05": "00710",
        "cdCat02": "023",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003154280"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0003038610",
        "cdTab": "6",
        "cdCat01": "013",
        "cdCat02": "000",
        "cdCat04": "00710",
        "cdCat03": "017",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038610"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033845",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "005",
        "cdCat05": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033845"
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
        "statsDataId": "0003445129",
        "cdCat01": "0",
        "cdCat02": "13R5",
        "cdTab": "2020_16",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445129"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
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
        "statsDataId": "0003154400",
        "cdCat01": "0010",
        "cdCat02": "023",
        "cdCat05": "00710",
        "cdTab": "6",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003154400"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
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
        "statsDataId": "0003038611",
        "cdCat01": "00710",
        "cdCat02": "013",
        "cdCat03": "000",
        "cdCat04": "017",
        "cdTab": "6",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038611"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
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
      2005,
      2010,
      2015,
      2020,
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "世帯/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
