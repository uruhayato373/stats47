import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hospitalEmrAdoptionCountPlannedFy2014OrLater: MetricConfig = {
  "key": "hospital-emr-adoption-count-planned-fy2014-or-later",
  "title": "電子カルテの導入状況別の病院数",
  "subtitle": "導入の予定あり（平成26年度以降）",
  "description": "電子カルテの導入状況が「導入の予定あり（平成26年度以降）」の病院の数。",
  "note": "病院の所在地で数える。3年に1度の詳しい調査の値。該当が無い県は値が出ない。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003078159",
    "cdTab": "51",
    "cdCat01": "14",
    "cdCat02": "1,23,30,40,48,57,62,70,80,86,97,108,118,132,144,152,157,162,167,172,183,189,198,211,216,224,231,240,251,257,265,269,277,283,291,300,307,313,320,325,339,345,354,366,373,381,391",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003078159"
  },
  "surveyId": "medical-facility-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011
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
