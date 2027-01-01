import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const culturalHallSmokeFreePremisesRate: MetricConfig = {
  "key": "cultural-hall-smoke-free-premises-rate",
  "title": "敷地内を全面禁煙にしている文化会館の割合",
  "description": "劇場やホールのうち、敷地内をすべて禁煙にしている館の割合。",
  "note": "建物内だけの禁煙は含まない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003080037",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "040"
      ],
      "denominatorCodes": [
        "028"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003080037"
  },
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021245",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "060"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021245"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "social-education-survey",
  "seriesEnd": {
    "lastYear": 2011,
    "reason": "e-Stat のデータベースに2011年度の調査より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2011
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
