import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdResidentialSiteOwnershipRate: MetricConfig = {
  "key": "household-residential-site-ownership-rate",
  "title": "住んでいる家の敷地を持つ世帯の割合",
  "description": "世帯のうち、現在住んでいる住居の敷地を世帯員が所有している世帯の割合。",
  "note": "世帯が住んでいる都道府県で集計した値で、県外に持つ土地も含む。標本調査にもとづく推計値。住宅を持つ割合（持ち家率）とは別で、敷地の所有を数える。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003187523",
    "cdCat01": "120",
    "displayName": "世帯土地統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003187523"
  },
  "denominator": "none",
  "surveyId": "household-land-statistics",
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
        "displayName": "国土交通省「世帯土地統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600475",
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
