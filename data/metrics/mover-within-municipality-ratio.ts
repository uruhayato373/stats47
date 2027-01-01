import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const moverWithinMunicipalityRatio: MetricConfig = {
  "key": "mover-within-municipality-ratio",
  "title": "引っ越し世帯のうち同じ市区町村内の住み替えの割合",
  "description": "住宅・土地統計調査で、調査の前の約5年間に今の住宅へ入居した主世帯のうち、同じ市区町村の中で住み替えた世帯の割合。",
  "note": "標本調査の推計値。調査した年の約5年前の1月以降に入居した世帯が対象。従前の住まいは家計を主に支える人のもの。1998・2008年は、住宅以外の建物に住む世帯なども含む「普通世帯」の値。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021716",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021716"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003355581",
        "cdCat02": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355581"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003010291",
        "cdTab": "13",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00001"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003010291"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081805",
        "cdCat02": "001",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00800"
          ],
          "denominatorCodes": [
            "00811"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081805"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105439",
        "cdCat01": "00006",
        "cdCat02": "00000",
        "cdCat03": "00001",
        "cdTab": "03",
        "axisRatio": {
          "axis": "cat05",
          "denominatorCodes": [
            "00000"
          ],
          "numeratorCodes": [
            "00001"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105439"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1998,
      2008,
      2013,
      2018,
      2023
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
