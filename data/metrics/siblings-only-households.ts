import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const siblingsOnlyHouseholds: MetricConfig = {
  "key": "siblings-only-households",
  "title": "兄弟姉妹だけで暮らす世帯数",
  "description": "兄弟姉妹のみで構成される一般世帯の数。",
  "note": "一般世帯が対象で、寮や病院などの施設等の世帯は含まない。",
  "unit": "世帯",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065903",
    "cdCat01": "0",
    "cdCat02": "1209",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065903"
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
        "statsDataId": "0003445080",
        "cdCat01": "0",
        "cdCat02": "1209",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445080"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003193700",
        "cdTab": "6",
        "cdCat02": "0000",
        "cdCat01": "0280",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003193700"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003038599",
        "cdTab": "6",
        "cdCat01": "00710",
        "cdCat02": "0290",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038599"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1980,
        1990,
        1995,
        2000,
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410424",
        "cdTab": "6",
        "cdCat01": "260",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1985
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030358",
        "cdCat01": "00700",
        "cdCat02": "016",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030358"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      1995,
      2000,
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
