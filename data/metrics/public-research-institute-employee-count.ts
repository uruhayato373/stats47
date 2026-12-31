import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicResearchInstituteEmployeeCount: MetricConfig = {
  "key": "public-research-institute-employee-count",
  "title": "自治体の研究機関の従業者数",
  "description": "都道府県や市町村が運営する研究機関 (試験場や研究所など) で働く人の総数。",
  "note": "地方独立行政法人が運営する研究機関は含まないため、公立の研究所を法人にした都道府県は小さく出る。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003321925",
    "cdTab": "0061",
    "cdCat01": "0070",
    "cdCat02": "0090",
    "displayName": "科学技術研究調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003321925"
  },
  "denominator": "none",
  "surveyId": "science-technology-research-survey",
  "supplementalSources": [
    {
      "years": [
        2000,
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003321925",
        "cdTab": "0061",
        "cdCat01": "0070",
        "cdCat02": "0030",
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003321925"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130677",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130677"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130618",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130618"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130559",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130559"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130500",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130500"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130448",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130448"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130396",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130396"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1993
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130344",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130344"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1992
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130292",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130292"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130240",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130240"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130188",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130188"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1989
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130136",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130136"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1988
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130084",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130084"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1987
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000130032",
        "cdCat01": "002",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "科学技術研究調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000130032"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1987,
    "to": 2026
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
