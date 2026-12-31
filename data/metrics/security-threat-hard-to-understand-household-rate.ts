import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const securityThreatHardToUnderstandHouseholdRate: MetricConfig = {
  "key": "security-threat-hard-to-understand-household-rate",
  "title": "セキュリティの脅威が難しく理解できない世帯の割合",
  "description": "通信利用動向調査で、インターネット利用の不安の内容に「セキュリティ脅威が難解で具体的に理解できない」を挙げた世帯の割合。",
  "note": "標本調査。2012年の県ごとの回答は106〜198世帯で、差の小さい順位は入れ替わりうる。分母はインターネット利用に「不安を感じる」「少し不安を感じる」と答えた世帯。複数回答。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161418",
    "cdTab": "00100",
    "cdCat01": "190",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161418"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2012,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2012年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2012
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
