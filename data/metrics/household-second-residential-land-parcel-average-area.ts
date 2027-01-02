import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdSecondResidentialLandParcelAverageArea: MetricConfig = {
  "key": "household-second-residential-land-parcel-average-area",
  "title": "世帯が持つ住まい以外の宅地の1件当たり面積",
  "description": "世帯が所有する、住まいの敷地以外の宅地などの1件当たりの平均面積。",
  "note": "世帯が住んでいる都道府県で集計した値で、県外に持つ土地も含む。標本調査にもとづく推計値。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003350179",
    "cdTab": "300",
    "cdCat01": "100",
    "cdCat02": "100",
    "displayName": "世帯土地統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003350179"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
