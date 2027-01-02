import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const burnIcuPatientDayCount: MetricConfig = {
  "key": "burn-icu-patient-day-count",
  "title": "重いやけどの集中治療室の患者の延べ数",
  "description": "病院の重いやけどの集中治療室で治療を受けた患者の延べ人数。",
  "note": "病院の所在地で数える。3年に1度の詳しい調査の値。調査の年の9月の1か月間。該当が無い県は値が出ない。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003027109",
    "cdTab": "52",
    "cdCat01": "19",
    "cdCat02": "1,23,30,40,48,57,62,70,80,86,97,107,117,131,143,151,156,161,166,171,182,188,197,209,214,222,229,238,249,255,263,267,275,281,289,298,305,311,318,323,337,343,353,365,372,380,390",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003027109"
  },
  "surveyId": "medical-facility-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008
    ]
  },
  "yearFormat": "calendar",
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
