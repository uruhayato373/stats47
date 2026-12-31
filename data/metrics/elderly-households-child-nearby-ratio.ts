import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elderlyHouseholdsChildNearbyRatio: MetricConfig = {
  "key": "elderly-households-child-nearby-ratio",
  "title": "子が近くに住む高齢単身・夫婦世帯の割合",
  "description": "高齢の単身・夫婦世帯のうち、子が同じ建物・敷地内か、片道15分未満の場所に住んでいる世帯の割合。",
  "note": "65歳以上の単身世帯と、夫婦の一方か両方が65歳以上の夫婦世帯を合わせた主世帯が対象。三世代世帯などは含まない。子の有無が不詳の世帯を分母から除いた割合。不詳は全国で約3割、東京都・沖縄県・大阪府では4割を超え、これらの県の値は特に注意が要る。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021845",
    "cdCat01": "0",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "11",
        "12",
        "13"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021845"
  },
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003356494",
        "cdTab": "13-2018",
        "cdCat01": "0",
        "cdCat02": "0",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "11",
            "12",
            "13"
          ],
          "denominatorCodes": [
            "1",
            "2"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356494"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003106577",
        "cdTab": "03",
        "cdCat01": "00000",
        "cdCat02": "00010",
        "cdCat03": "00000",
        "cdCat05": "00001",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "00002",
            "00003",
            "00004"
          ],
          "denominatorCodes": [
            "00001",
            "00007"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003106577"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
  "isActive": true,
};
