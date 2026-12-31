import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const generalAffairsDepartmentStaffCountPrefecture: MetricConfig = {
  "key": "general-affairs-department-staff-count-prefecture",
  "title": "総務担当の職員数",
  "subtitle": "都道府県財政",
  "description": "都道府県の普通会計の職員のうち、総務を担当する人の数。",
  "note": "都道府県の会計の決算で、市町村の会計は含まない。",
  "unit": "人",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173072",
    "cdTab": "100900",
    "cdCat02": "100",
    "cdCat01": "100",
    "cdCat03": "120",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173072"
  },
  "denominator": "none",
  "surveyId": "local-finance",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "e-Stat のデータベースの表は2007年度まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2007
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
