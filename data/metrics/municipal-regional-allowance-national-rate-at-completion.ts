import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalRegionalAllowanceNationalRateAtCompletion: MetricConfig = {
  "key": "municipal-regional-allowance-national-rate-at-completion",
  "title": "地域手当の国基準の支給率",
  "subtitle": "制度完成時",
  "description": "国の地域手当の制度が完成した時点の支給基準を当てはめた場合の、市区町村の地域手当の支給率。",
  "note": "市区町村の値だけで、政令指定都市は含まない。対象の地域が無い市区町村は0。各年4月1日時点の調査。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003131738",
    "cdTab": "450",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003131738"
  },
  "surveyId": "local-public-employee-salary",
  "entities": [
    "city"
  ],
  "years": {
    "years": [
      2008
    ]
  },
  "yearFormat": "calendar",
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "e-Stat のデータベースの市区町村の表でこの項目があるのは2008年の調査だけ"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
