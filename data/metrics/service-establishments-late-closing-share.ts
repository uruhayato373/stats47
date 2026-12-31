import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const serviceEstablishmentsLateClosingShare: MetricConfig = {
  "key": "service-establishments-late-closing-share",
  "title": "深夜まで営業するサービス業事業所の割合",
  "description": "サービス業の事業所のうち、営業を終える時刻が午後10時台以降（翌朝5時台まで）の事業所の割合。",
  "note": "1994年の調査で、調査の対象だったサービス業の事業所（放送業や専門サービス業などを含む当時の分類）に占める割合。標本調査の推計値。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000120202",
    "cdCat01": "000",
    "cdCat02": "000",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "017",
        "010"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "displayName": "サービス業基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000120202"
  },
  "denominator": "none",
  "surveyId": "service-industry-basic-survey",
  "seriesEnd": {
    "lastYear": 1994,
    "reason": "e-Stat のデータベースにある県別の表は1994年の調査まで（サービス業基本調査は2004年を最後に廃止）"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1994,
    "to": 1994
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
