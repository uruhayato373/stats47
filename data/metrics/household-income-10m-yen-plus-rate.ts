import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdIncome10mYenPlusRate: MetricConfig = {
  "key": "household-income-10m-yen-plus-rate",
  "title": "世帯所得1,000万円以上の世帯の割合",
  "description": "世帯主と親族の世帯員が過去1年間に得た税込み収入の合計が1,000万円以上の世帯の割合。年金などの定期的な収入を含み、退職金や財産の売却などの臨時の収入は含まない。",
  "note": "調査年の10月1日現在の就業構造基本調査 (標本調査) の推計値。単身世帯を含む全世帯が対象。世帯所得の階級が不詳の世帯は分母から除く。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008601",
    "cdTab": "003-2022",
    "cdCat01": "0",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "11",
        "12",
        "13",
        "14"
      ],
      "denominatorCodes": [
        "01",
        "02",
        "03",
        "04",
        "05",
        "06",
        "07",
        "08",
        "09",
        "10",
        "11",
        "12",
        "13",
        "14"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008601"
  },
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003223042",
        "cdTab": "003-2017",
        "cdCat02": "0",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "11",
            "12",
            "13",
            "14"
          ],
          "denominatorCodes": [
            "01",
            "02",
            "03",
            "04",
            "05",
            "06",
            "07",
            "08",
            "09",
            "10",
            "11",
            "12",
            "13",
            "14"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003223042"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086527",
        "cdTab": "006",
        "cdCat02": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "011",
            "012",
            "013",
            "014"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011",
            "012",
            "013",
            "014"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086527"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005047",
        "cdTab": "006",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "011",
            "012",
            "013",
            "014"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011",
            "012",
            "013",
            "014"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003005047"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141154",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "011",
            "012"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011",
            "012"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141154"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1992
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000140628",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "009",
            "010"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009",
            "010"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000140628"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141902",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "011",
            "012",
            "013"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011",
            "012",
            "013"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141902"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1992,
      1997,
      2002,
      2007,
      2012,
      2017,
      2022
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
