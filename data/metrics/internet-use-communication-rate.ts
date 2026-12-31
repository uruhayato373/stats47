import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const internetUseCommunicationRate: MetricConfig = {
  "key": "internet-use-communication-rate",
  "title": "電子メールや掲示板でやりとりする人の割合",
  "subtitle": "10歳以上",
  "description": "10歳以上の人のうち、過去1年間に電子メールや掲示板などの情報交換にインターネットを使った人の割合。",
  "note": "携帯電話やパソコンでの利用が広がり始めた2001年の値。標本調査。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0000092158",
    "cdCat01": "000",
    "cdCat02": "009",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000092158"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "seriesEnd": {
    "lastYear": 2001,
    "reason": "平成18年の調査でインターネットの利用の区分が変わり、平成23年以降の社会生活基本調査には利用の種類の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2001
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
