import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateOwnedLandAreaShare: MetricConfig = {
  "key": "corporate-owned-land-area-share",
  "title": "県の面積に占める法人所有地の割合",
  "description": "都道府県の面積に対して、法人が所有している土地の面積が占める割合。",
  "note": "土地がある都道府県で数えた値で、法人の本社がどこにあるかは問わない。標本調査にもとづく推計値で、国と地方公共団体は含まない。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003187455",
    "cdTab": "840",
    "cdCat01": "100",
    "displayName": "法人土地・建物基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003187455"
  },
  "denominator": "none",
  "surveyId": "corporate-land-building-survey",
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2023年が最後"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2018, 2023],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "国土交通省「法人土地・建物基本調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600470",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "years": [2013, 2018, 2023]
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
