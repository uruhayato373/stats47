import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalTreasurerSalary: MetricConfig = {
  "key": "municipal-treasurer-salary",
  "title": "市区町村の収入役の給料月額",
  "description": "市区町村の収入役の給料の月額。",
  "note": "収入役の制度は2007年度に廃止され、任期の残っていた市区町村だけに値がある。政令指定都市は含まない。各年4月1日時点の調査。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003131958",
    "cdTab": "920",
    "zeroAsMissing": true,
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003131958"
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
    "decimalPlaces": 0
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
