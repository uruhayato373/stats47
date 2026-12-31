import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const museumSmokeFreePremisesRate: MetricConfig = {
  "key": "museum-smoke-free-premises-rate",
  "title": "敷地内を全面禁煙にしている博物館の割合",
  "description": "博物館のうち、建物の外も含めて敷地内をすべて禁煙にしている館の割合。",
  "note": "登録博物館と博物館相当施設を合わせた値。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348790",
    "cdCat02": "182",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "040"
      ],
      "denominatorCodes": [
        "022"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348790"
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
        "statsDataId": "0003079875",
        "cdCat03": "182",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "040"
          ],
          "denominatorCodes": [
            "022"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年度の調査より後の県別の表が無い"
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
