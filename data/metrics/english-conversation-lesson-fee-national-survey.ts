import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const englishConversationLessonFeeNationalSurvey: MetricConfig = {
  "key": "english-conversation-lesson-fee-national-survey",
  "title": "英会話教室の月謝",
  "subtitle": "県内の平均",
  "description": "全国物価統計調査で調べた、英会話教室の月謝の県内の事業所の平均料金。",
  "note": "調査市町村の飲食店・サービス事業所を対象にした2007年11月の料金の平均。県庁所在市だけの値ではない。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003006562",
    "cdTab": "019",
    "cdCat01": "001",
    "cdCat02": "040",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003006562"
  },
  "denominator": "none",
  "surveyId": "national-price-statistics-survey",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "全国物価統計調査は2007年の調査を最後に終わり、小売物価統計調査に統合された"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2007
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
