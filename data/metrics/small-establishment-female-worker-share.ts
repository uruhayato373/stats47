import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smallEstablishmentFemaleWorkerShare: MetricConfig = {
  "key": "small-establishment-female-worker-share",
  "title": "従業員1〜4人の事業所で働く人に占める女性の割合",
  "description": "従業員1〜4人の事業所の常用労働者のうち、女性の割合。",
  "note": "常用労働者が1〜4人の事業所の抽出調査で、各年7月の値。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003138102",
    "cdTab": "3039",
    "cdCat02": "TL",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "003"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "displayName": "毎月勤労統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003138102"
  },
  "denominator": "none",
  "surveyId": "monthly-labour-survey",
  "supplementalSources": [
    {
      "years": [
        2004,
        2005,
        2006,
        2007,
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003138253",
        "cdTab": "3039",
        "cdCat02": "TL",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "003"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "毎月勤労統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003138253"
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
    "from": 2004,
    "to": 2014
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
