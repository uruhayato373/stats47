import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const emergencyLevelHospitalCountTertiaryUndesignated: MetricConfig = {
  "key": "emergency-level-hospital-count-tertiary-undesignated",
  "title": "救急医療体制の区分別の病院数",
  "subtitle": "救命救急センター・救急告示なし",
  "description": "受け持つ救急医療体制の区分と救急告示の有無で分けた病院の数。当てはまる区分が複数ある病院は、それぞれに数える。",
  "note": "病院の所在地で数える。3年に1度の詳しい調査の値。該当が無い県は値が出ない。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003300521",
    "cdTab": "51",
    "cdCat01": "4",
    "cdCat02": "3",
    "cdCat03": "1,23,30,40,45,54,59,67,77,84,95,106,116,130,142,150,155,160,165,170,181,187,196,209,214,222,229,238,249,255,263,267,275,281,289,298,302,308,315,320,334,340,349,361,368,376,386",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003300521"
  },
  "surveyId": "medical-facility-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2017
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124664",
        "cdTab": "51",
        "cdCat02": "4",
        "cdCat03": "3",
        "cdCat01": "1,23,30,40,45,54,59,67,77,84,95,106,116,130,142,150,155,160,165,170,181,187,196,209,214,222,229,238,249,255,263,267,275,281,289,298,302,308,315,320,334,340,349,361,368,376,386",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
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
