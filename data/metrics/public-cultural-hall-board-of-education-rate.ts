import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicCulturalHallBoardOfEducationRate: MetricConfig = {
  "key": "public-cultural-hall-board-of-education-rate",
  "title": "教育委員会が所管する公立文化会館の割合",
  "description": "公立の劇場やホールのうち、首長ではなく教育委員会が受け持つ館の割合。",
  "note": "残りは知事や市町村長の部局が受け持つ。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003080052",
    "cdCat02": "010",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "020"
      ],
      "denominatorCodes": [
        "010",
        "020"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003080052"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021233",
        "cdCat02": "010",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020"
          ],
          "denominatorCodes": [
            "010",
            "020"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021233"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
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
