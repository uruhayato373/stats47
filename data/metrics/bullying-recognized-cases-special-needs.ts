import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bullyingRecognizedCasesSpecialNeeds: MetricConfig = {
  "key": "bullying-recognized-cases-special-needs",
  "title": "特別支援学校のいじめの認知件数",
  "description": "特別支援学校が認知したいじめの件数。",
  "note": "国立・公立・私立の学校の値。学校からの報告に基づくため、把握の仕方の違いが県の差に出ることがある。",
  "unit": "件",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408953",
    "cdCat01": "170",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408953"
  },
  "denominator": "none",
  "surveyId": "student-guidance-issues-survey",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2017
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
