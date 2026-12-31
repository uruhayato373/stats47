import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicHallClassFemaleParticipantRate: MetricConfig = {
  "key": "public-hall-class-female-participant-rate",
  "title": "公民館の学級・講座の受講者に占める女性の割合",
  "description": "公民館の学級・講座の受講者のうち、女性の割合。",
  "note": "公民館（公民館類似施設は含まない）が対象。調査の前年度1年間の実績。男女別を把握していない講座があるため、男女の合計は総数と一致しないことがある。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003228561",
    "cdCat02": "010",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "030"
      ],
      "denominatorCodes": [
        "010"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003228561"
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
        "statsDataId": "0003021581",
        "cdCat02": "110",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "040"
          ],
          "denominatorCodes": [
            "020"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021581"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103052",
        "cdCat02": "010",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "040"
          ],
          "denominatorCodes": [
            "020"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103052"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079809",
        "cdCat02": "010",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "030"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079809"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2008,
      2010,
      2014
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
