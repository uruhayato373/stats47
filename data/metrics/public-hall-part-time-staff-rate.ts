import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicHallPartTimeStaffRate: MetricConfig = {
  "key": "public-hall-part-time-staff-rate",
  "title": "公民館職員に占める非常勤職員の割合",
  "description": "公民館の職員のうち、非常勤の職員の割合。",
  "note": "公民館（公民館類似施設は含まない）が対象。調査年の10月1日現在の状況。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003226441",
    "cdCat01": "010",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "020",
        "070",
        "120",
        "170"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003226441"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079753",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "960"
          ],
          "denominatorCodes": [
            "880",
            "920",
            "960",
            "1000"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079753"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011,
      2015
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
