import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const maleRegularEmployeeIncome5mYenPlusRate: MetricConfig = {
  "key": "male-regular-employee-income-5m-yen-plus-rate",
  "title": "年収500万円以上の男性正社員の割合",
  "description": "男性の正規の職員・従業員のうち、年収が500万円以上の人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。年収は主な仕事から通常得ている税込みの年間収入・収益。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008481",
    "cdTab": "001-2022",
    "cdCat01": "1",
    "cdCat02": "22",
    "cdCat04": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "09",
        "10",
        "11",
        "12",
        "13",
        "14",
        "15",
        "16"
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
        "14",
        "15",
        "16"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008481"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222951",
        "cdTab": "001-2017",
        "cdCat01": "1",
        "cdCat03": "11",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "09",
            "10",
            "11",
            "12",
            "13",
            "14",
            "15",
            "16"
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
            "14",
            "15",
            "16"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222951"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090150",
        "cdTab": "021",
        "cdCat03": "001",
        "cdCat02": "014",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "014",
            "016",
            "017",
            "019",
            "020",
            "021",
            "022",
            "024"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "004",
            "005",
            "006",
            "007",
            "008",
            "012",
            "014",
            "016",
            "017",
            "019",
            "020",
            "021",
            "022",
            "024"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090150"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1992
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000140576",
        "cdCat01": "001",
        "cdCat02": "003",
        "cdCat04": "515",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "009",
            "010",
            "011"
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
            "011"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000140576"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005005",
        "cdCat03": "001",
        "cdCat02": "009",
        "cdTab": "001",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "013",
            "014",
            "015",
            "016",
            "017",
            "018",
            "020"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "004",
            "005",
            "006",
            "007",
            "008",
            "012",
            "013",
            "014",
            "015",
            "016",
            "017",
            "018",
            "020"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003005005"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141742",
        "cdCat01": "001",
        "cdCat02": "003",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "009",
            "010",
            "011",
            "012",
            "013",
            "014",
            "015"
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
            "014",
            "015"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141742"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141045",
        "cdCat01": "001",
        "cdCat02": "003",
        "cdCat04": "515",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "009",
            "010",
            "011"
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
            "011"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141045"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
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
  "isActive": true
};
