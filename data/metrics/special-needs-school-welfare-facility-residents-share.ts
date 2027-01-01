import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specialNeedsSchoolWelfareFacilityResidentsShare: MetricConfig = {
  "key": "special-needs-school-welfare-facility-residents-share",
  "title": "福祉施設から特別支援学校に通う子どもの割合",
  "description": "特別支援学校の在学者のうち、児童福祉施設から通う人の割合。",
  "note": "特別支援学校（国公私立）が対象。小学校や中学校の特別支援学級は含まない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003210722",
    "cdCat01": "00011",
    "cdCat04": "0000000000",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "00003000"
      ],
      "denominatorCodes": [
        "00000000"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003210722"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003144923",
        "cdCat01": "00011",
        "cdCat04": "0000000000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00003000"
          ],
          "denominatorCodes": [
            "00000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144923"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003112982",
        "cdCat01": "00011",
        "cdCat04": "0000000000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00003000"
          ],
          "denominatorCodes": [
            "00000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003112982"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003083919",
        "cdCat01": "00011",
        "cdCat04": "0000000000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00003000"
          ],
          "denominatorCodes": [
            "00000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003083919"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003045371",
        "cdCat02": "0000000010",
        "cdCat03": "00000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00003000"
          ],
          "denominatorCodes": [
            "00000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003045371"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003036504",
        "cdCat02": "0000000000",
        "cdCat03": "00000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00003000"
          ],
          "denominatorCodes": [
            "00000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003036504"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011,
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003083919",
        "cdTab": "0000000450",
        "cdCat01": "00011",
        "cdCat04": "0000000000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00003000"
          ],
          "denominatorCodes": [
            "00000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003083919"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003041194",
        "cdCat02": "0000000000",
        "cdCat03": "00000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00003000"
          ],
          "denominatorCodes": [
            "00000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003041194"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2008,
    "to": 2016
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
