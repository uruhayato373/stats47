import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nightEmergencyHospitalCountNeurosurgicalAlmostDaily: MetricConfig = {
  "key": "night-emergency-hospital-count-neurosurgical-almost-daily",
  "title": "夜間の救急対応の状況別の病院数",
  "subtitle": "脳神経外科：ほぼ毎日可能",
  "description": "夜間の救急患者への対応について、脳神経外科で「ほぼ毎日可能」と答えた病院の数。",
  "note": "病院の所在地で数える。3年に1度の詳しい調査の値。該当が無い県は値が出ない。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003074535",
    "cdTab": "51",
    "cdCat01": "1",
    "cdCat02": "4",
    "cdCat03": "1,23,30,40,48,57,62,70,80,86,97,108,118,132,144,152,157,162,167,172,183,189,198,211,216,224,231,240,251,257,265,269,277,283,291,300,307,313,320,325,339,345,354,366,373,381,391",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003074535"
  },
  "surveyId": "medical-facility-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2011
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
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003027780",
        "cdTab": "50",
        "cdCat01": "1",
        "cdCat02": "4",
        "cdCat03": "1,23,30,40,48,57,62,70,80,86,97,107,117,131,143,151,156,161,166,171,182,188,197,209,214,222,229,238,249,255,263,267,275,281,289,298,305,311,318,323,337,343,353,365,372,380,390",
        "areaAxis": {
          "axis": "cat03",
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
