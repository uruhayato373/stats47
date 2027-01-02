import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const deadLivestockFacilityCount: MetricConfig = {
  "key": "dead-livestock-facility-count",
  "title": "死んだ家畜を処理する施設の数",
  "description": "死亡獣畜取扱場（解体・埋却・焼却の場所）の数。",
  "note": "年度末の数。",
  "unit": "施設",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003360896",
    "cdCat01": "100",
    "displayName": "食肉検査等情報還元調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003360896"
  },
  "denominator": "none",
  "surveyId": "meat-inspection-survey",
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2025年度が最後"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "厚生労働省「食肉検査等情報還元調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450192",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "from": 2002,
    "to": 2025
  },
  "yearFormat": "fiscal",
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
