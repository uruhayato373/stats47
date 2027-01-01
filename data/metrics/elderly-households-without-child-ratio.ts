import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elderlyHouseholdsWithoutChildRatio: MetricConfig = {
  "key": "elderly-households-without-child-ratio",
  "title": "子がいない高齢単身・夫婦世帯の割合",
  "description": "高齢の単身・夫婦世帯のうち、子がいない世帯の割合。",
  "note": "65歳以上の単身世帯と、夫婦の一方か両方が65歳以上の夫婦世帯を合わせた主世帯が対象。三世代世帯などは含まない。子の有無が不詳の世帯を分母から除いた割合。不詳は全国で約3割、東京都・沖縄県・大阪府では4割を超え、これらの県の値は特に注意が要る。2013年は、住宅以外の建物に住む世帯なども含む「普通世帯」の値。",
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
        "2"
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
            "2"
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
        "statsDataId": "0003110027",
        "cdTab": "03",
        "cdCat01": "00000",
        "cdCat02": "00000",
        "cdCat04": "00010",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00007"
          ],
          "denominatorCodes": [
            "00001",
            "00007"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003110027"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": ["prefecture", "city"],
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
