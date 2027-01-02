import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const clinicMedicalRecordDigitizationCountWithBedsPlannedFy2017OrLater: MetricConfig = {
  "key": "clinic-medical-record-digitization-count-with-beds-planned-fy2017-or-later",
  "title": "電子カルテの導入状況別の診療所数",
  "subtitle": "有床：電子化の予定あり（平成29年度以降）",
  "description": "診療録の電子化（電子カルテ）の状況が「電子化の予定あり（平成29年度以降）」の一般診療所の数（有床の診療所）。",
  "note": "一般診療所の所在地で数える。3年に1度の詳しい調査の値。該当が無い県は値が出ない。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003124694",
    "cdTab": "7",
    "cdCat02": "2",
    "cdCat03": "8",
    "cdCat01": "1,23,30,40,45,54,59,67,77,84,95,106,116,130,142,150,155,160,165,170,181,187,196,209,214,222,229,238,249,255,263,267,275,281,289,298,302,308,315,320,334,340,349,361,368,376,386",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003124694"
  },
  "surveyId": "medical-facility-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014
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
