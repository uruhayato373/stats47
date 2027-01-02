import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicPensionEnrolledRateAge6064: MetricConfig = {
  "key": "public-pension-enrolled-rate-age-60-64",
  "title": "60〜64歳で公的年金に加入している人の割合",
  "description": "60〜64歳の人のうち、公的年金の加入者である人の割合。",
  "note": "公的年金加入状況等調査の抽出調査による推計値で、住んでいる都道府県で数える。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004017042",
    "cdTab": "100",
    "cdCat02": "Y60T64",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "110"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "公的年金加入状況等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004017042"
  },
  "denominator": "none",
  "surveyId": "public-pension-enrollment-survey",
  "seriesEnd": {
    "lastYear": 2022,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2022年が最後"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2004, 2016, 2022],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "厚生労働省「公的年金加入状況等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450461",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "years": [2004, 2016, 2019, 2022]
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
