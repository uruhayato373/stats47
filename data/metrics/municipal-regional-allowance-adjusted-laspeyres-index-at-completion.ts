import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalRegionalAllowanceAdjustedLaspeyresIndexAtCompletion: MetricConfig = {
  "key": "municipal-regional-allowance-adjusted-laspeyres-index-at-completion",
  "title": "地域手当を含めた給与水準の指数（ラスパイレス指数）",
  "subtitle": "制度完成時の支給率で補正",
  "description": "地域手当の制度が完成した時点の支給率で地域手当を含め、市区町村の一般行政職の給与を国家公務員と比べた指数（国が100）。",
  "note": "市区町村の値だけで、政令指定都市は含まない。各年4月1日時点の調査。",
  "unit": "指数",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003131738",
    "cdTab": "470",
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
    "decimalPlaces": 1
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
