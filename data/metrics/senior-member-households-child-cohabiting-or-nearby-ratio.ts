import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const seniorMemberHouseholdsChildCohabitingOrNearbyRatio: MetricConfig = {
  "key": "senior-member-households-child-cohabiting-or-nearby-ratio",
  "title": "高齢者のいる世帯で子と同居・近居する割合",
  "description": "65歳以上の世帯員のいる世帯のうち、子が一緒に住んでいる (同じ建物・敷地内を含む) か、片道15分未満の場所に住んでいる世帯の割合。",
  "note": "65歳以上の世帯員のいる主世帯が対象で、三世代世帯なども含む。子の有無が不詳の世帯を分母から除いた割合。不詳は全国で約2割、東京都・沖縄県・大阪府では3割を超え、これらの県の値は特に注意が要る。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021845",
    "cdCat01": "S1",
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
        "cdCat01": "S1",
        "cdTab": "13-2018",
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
    }
  ],
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
