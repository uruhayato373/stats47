import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const petroleumCoalProductsSmokeFacilityCount: MetricConfig = {
  "key": "petroleum-coal-products-smoke-facility-count",
  "title": "石油・石炭製品製造業のばい煙発生施設の数",
  "description": "石油・石炭製品製造業の工場や事業場にある、ボイラーや炉などのばい煙を出す施設の数。",
  "note": "調査の対象になった施設の数で、大気汚染防止法の施設のほか電気事業法などの対象施設を含む。",
  "unit": "施設",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003350910",
    "cdTab": "110",
    "cdCat01": "280",
    "displayName": "大気汚染物質排出量総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003350910"
  },
  "denominator": "none",
  "surveyId": "air-pollutant-emission-survey",
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2023年度が最後"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2002, 2005, 2017, 2020, 2023],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "環境省「大気汚染物質排出量総合調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00650202",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "years": [2002, 2005, 2008, 2014, 2017, 2020, 2023]
  },
  "yearFormat": "fiscal",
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
