import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inlandCooperativeSpawningGroundCount: MetricConfig = {
  "key": "inland-cooperative-spawning-ground-count",
  "title": "魚の産卵場を整える漁協の数",
  "description": "産卵場の造成や管理に取り組んだ内水面漁業協同組合の数。",
  "note": "内水面（川や湖）の漁業協同組合が対象。",
  "unit": "組合",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003118487",
    "cdTab": "170",
    "cdCat01": "12",
    "cdCat02": "14",
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003118487"
  },
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003118748",
        "cdTab": "170",
        "cdCat01": "12",
        "cdCat02": "14",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003118748"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "fishery-census",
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
