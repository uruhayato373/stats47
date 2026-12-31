import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const freshwaterAnnualFishingLicenseCount: MetricConfig = {
  "key": "freshwater-annual-fishing-license-count",
  "title": "川や湖の年間遊漁券の発行枚数",
  "description": "内水面の漁業協同組合が発行した1年間有効の遊漁承認証の枚数。",
  "note": "内水面（川や湖）の漁業協同組合が対象。",
  "unit": "枚",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003118449",
    "cdTab": "350",
    "cdCat01": "12",
    "cdCat02": "11",
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003118449"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003118730",
        "cdTab": "350",
        "cdCat01": "12",
        "cdCat02": "11",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003118730"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに2013年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2013
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
