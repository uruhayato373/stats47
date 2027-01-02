import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalRegionalAllowanceAdjustedLaspeyresIndexWithoutPayCut: MetricConfig = {
  "key": "municipal-regional-allowance-adjusted-laspeyres-index-without-pay-cut",
  "title": "地域手当を含めた給与水準の指数（ラスパイレス指数）",
  "subtitle": "国の給与減額がない場合の参考値",
  "description": "国家公務員の給与の時限的な減額がなかったものとして、地域手当を含めて市区町村の一般行政職の給与を比べた指数。",
  "note": "市区町村の値だけで、政令指定都市は含まない。2013年の調査は国家公務員の給与が時限的に減額されていたため、参考値が公表された。各年4月1日時点の調査。",
  "unit": "指数",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003132060",
    "cdTab": "200",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003132060"
  },
  "surveyId": "local-public-employee-salary",
  "entities": [
    "city"
  ],
  "years": {
    "years": [
      2013
    ]
  },
  "yearFormat": "calendar",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースの市区町村の表でこの項目があるのは2013年の調査だけ"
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
