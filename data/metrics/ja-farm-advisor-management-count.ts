import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const jaFarmAdvisorManagementCount: MetricConfig = {
  "key": "ja-farm-advisor-management-count",
  "title": "農家の経営指導を担当する農協の営農指導員数",
  "description": "総合農協の営農指導員のうち農家の経営指導を担当する人の数。",
  "note": "農業協同組合の一斉調査で調べた総合農協の集計。信用事業を行わない専門農協は含まない。",
  "unit": "人",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038699",
    "cdCat02": "1006",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農業協同組合及び同連合会一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004038699"
  },
  "denominator": "none",
  "surveyId": "agricultural-cooperative-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002110855",
        "cdCat02": "1006",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002110855"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002063197",
        "cdCat02": "1006",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002063197"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003,
        2004,
        2005,
        2006,
        2007,
        2008,
        2009,
        2010,
        2011,
        2012,
        2013,
        2014,
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411036",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "cdCat01": "160",
        "cdCat02": "100",
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411036"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2003,
      2004,
      2005,
      2006,
      2007,
      2008,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
      2015,
      2016,
      2021,
      2022,
      2023
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
