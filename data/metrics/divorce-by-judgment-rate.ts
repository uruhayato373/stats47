import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const divorceByJudgmentRate: MetricConfig = {
  "key": "divorce-by-judgment-rate",
  "title": "判決離婚の割合",
  "description": "離婚件数のうち、判決離婚の割合。",
  "note": "件数が一けたの県もあり、数件の差で割合が動く。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411876",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00160"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411876"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [1998, 2008],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "厚生労働省「人口動態統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "years": [1998, 2008, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]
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
  "isActive": true,
};
