import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const serviceWorkersSelfEmployedFamilyShare: MetricConfig = {
  "key": "service-workers-self-employed-family-share",
  "title": "サービス業で働く人の個人業主と家族従業者の割合",
  "description": "サービス業の事業所の従業者のうち個人業主と無給の家族従業者の割合。",
  "note": "1999年の調査で対象だったサービス業（放送業や専門サービス業などを含む当時の分類）の民営事業所の値。標本調査の推計値。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000120244",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "002"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "displayName": "サービス業基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000120244"
  },
  "denominator": "none",
  "surveyId": "service-industry-basic-survey",
  "seriesEnd": {
    "lastYear": 1999,
    "reason": "2004年の調査では従業上の地位の内訳を県別に公表する表が無く、サービス業基本調査は2004年を最後に廃止された"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1999,
    "to": 1999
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
