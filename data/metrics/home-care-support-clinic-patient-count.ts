import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const homeCareSupportClinicPatientCount: MetricConfig = {
  "key": "home-care-support-clinic-patient-count",
  "title": "在宅療養支援診療所が受け持つ在宅療養の患者数",
  "description": "自宅で療養する人を24時間支える届出をした診療所が受け持っている、在宅療養の患者の数。",
  "note": "届出をしていない診療所や病院が受け持つ患者は含まない。診療所がある県で数える。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024907",
    "cdTab": "7",
    "cdCat01": "4",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024907"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004002124",
        "cdTab": "7",
        "cdCat01": "4",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004002124"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003300595",
        "cdTab": "7",
        "cdCat01": "4",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003300595"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003074966",
        "cdCat01": "4",
        "cdTab": "16",
        "cdCat02": "1,23,30,40,48,57,62,70,80,86,97,108,118,132,144,152,157,162,167,172,183,189,198,211,216,224,231,240,251,257,265,269,277,283,291,300,307,313,320,325,339,345,354,366,373,381,391",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003074966"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003026955",
        "cdCat01": "4",
        "cdTab": "7",
        "cdCat02": "1,23,30,40,48,57,62,70,80,86,97,107,117,131,143,151,156,161,166,171,182,188,197,209,214,222,229,238,249,255,263,267,275,281,289,298,305,311,318,323,337,343,353,365,372,380,390",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003026955"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124679",
        "cdCat02": "4",
        "cdTab": "7",
        "cdCat01": "1,23,30,40,45,54,59,67,77,84,95,106,116,130,142,150,155,160,165,170,181,187,196,209,214,222,229,238,249,255,263,267,275,281,289,298,302,308,315,320,334,340,349,361,368,376,386",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124679"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2011,
      2014,
      2017,
      2020,
      2023
    ]
  },
  "yearFormat": "calendar",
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
