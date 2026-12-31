import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const partTimeWorkerShareWholesaleRetailEating1999: MetricConfig = {
  "key": "part-time-worker-share-wholesale-retail-eating-1999",
  "title": "卸売・小売・飲食店で働く人に占めるパート・アルバイトの割合",
  "description": "事業所・企業統計調査で、卸売・小売業・飲食店の民営事業所の従業者のうち、パート・アルバイトなどの常用雇用者の割合。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000041177",
    "cdCat01": "012",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "007"
      ],
      "denominatorCodes": [
        "002"
      ]
    },
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000041177"
  },
  "denominator": "none",
  "surveyId": "establishment-enterprise-census-survey",
  "seriesEnd": {
    "lastYear": 1999,
    "reason": "事業所・企業統計調査は2006年で終わり、2001年以降の県別の表はパート・アルバイトを分けていない"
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
