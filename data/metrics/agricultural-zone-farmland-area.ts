import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agriculturalZoneFarmlandArea: MetricConfig = {
  "key": "agricultural-zone-farmland-area",
  "title": "農業用に指定された区域の耕地の面積",
  "description": "農業振興地域のうち農用地区域に指定された耕地の面積。",
  "note": "2005年の市区町村への調査の値。農用地区域は市町村が農業に使う土地として指定し、転用を原則認めない区域。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279488",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0050",
    "cdCat01": "100",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003279488"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2007年が最後"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2007],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「農業資源調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500240",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "years": [2005, 2007]
  },
  "yearFormat": "calendar",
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
