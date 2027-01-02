import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const topEmergencyLevelHospitalCountTertiaryUndesignated: MetricConfig = {
  "key": "top-emergency-level-hospital-count-tertiary-undesignated",
  "title": "最も高い救急医療体制で分けた病院数",
  "subtitle": "救命救急センター・救急告示なし",
  "description": "病院を受け持つ救急医療体制のうち一つの区分だけに数えた数。救急告示の有無でも分けている。",
  "note": "病院の所在地で数える。3年に1度の詳しい調査の値。該当が無い県は値が出ない。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003300520",
    "cdTab": "50",
    "cdCat01": "4",
    "cdCat02": "3",
    "cdCat03": "1,23,30,40,45,54,59,67,77,84,95,106,116,130,142,150,155,160,165,170,181,187,196,209,214,222,229,238,249,255,263,267,275,281,289,298,302,308,315,320,334,340,349,361,368,376,386",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003300520"
  },
  "surveyId": "medical-facility-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017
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
