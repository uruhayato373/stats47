import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const clinicCareInsuranceHomeRehabilitationProviderCount: MetricConfig = {
  "key": "clinic-care-insurance-home-rehabilitation-provider-count",
  "title": "介護保険の訪問リハビリをする診療所数",
  "description": "介護保険による訪問リハビリテーションを行った一般診療所の数。",
  "note": "一般診療所の所在地で数える。調査した年の9月の1か月間の実績。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026600",
    "cdTab": "10",
    "cdCat01": "29",
    "cdCat03": "1",
    "cdCat04": "54",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026600"
  },
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003075016",
        "cdTab": "8",
        "cdCat01": "26",
        "cdCat02": "1,23,30,40,48,57,62,70,80,86,97,108,118,132,144,152,157,162,167,172,183,189,198,211,216,224,231,240,251,257,265,269,277,283,291,300,307,313,320,325,339,345,354,366,373,381,391",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003075016"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003026944",
        "cdTab": "10",
        "cdCat01": "26",
        "cdCat02": "1,23,30,40,48,57,62,70,80,86,97,107,117,131,143,151,156,161,166,171,182,188,197,209,214,222,229,238,249,255,263,267,275,281,289,298,305,311,318,323,337,343,353,365,372,380,390",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003026944"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124695",
        "cdTab": "10",
        "cdCat02": "26",
        "cdCat01": "1,23,30,40,45,54,59,67,77,84,95,106,116,130,142,150,155,160,165,170,181,187,196,209,214,222,229,238,249,255,263,267,275,281,289,298,302,308,315,320,334,340,349,361,368,376,386",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124695"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003300532",
        "cdTab": "10",
        "cdCat01": "26",
        "cdCat02": "1,23,30,40,45,54,59,67,77,84,95,106,116,130,142,150,155,160,165,170,181,187,196,209,214,222,229,238,249,255,263,267,275,281,289,298,302,308,315,320,334,340,349,361,368,376,386",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003300532"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004002240",
        "cdTab": "10",
        "cdCat01": "26",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004002240"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "medical-facility-survey",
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
        "unit": "施設/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
