import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const interestSubsidyFutureExpenditure: MetricConfig = {
  "key": "interest-subsidy-future-expenditure",
  "title": "利子補給の今後の支出予定額",
  "subtitle": "都道府県財政",
  "description": "事業者などの借入の利子を都道府県が補うことを約束し、今後支出する予定の額。",
  "note": "都道府県の会計の決算で、市町村の会計は含まない。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173098",
    "cdTab": "100100",
    "cdCat01": "110",
    "cdCat03": "450",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173098"
  },
  "denominator": "none",
  "surveyId": "local-finance",
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "e-Stat のデータベースの表は2009年度まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1989,
    "to": 2009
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "千円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
