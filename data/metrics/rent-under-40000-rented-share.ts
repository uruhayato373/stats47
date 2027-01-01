import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const rentUnder40000RentedShare: MetricConfig = {
  "key": "rent-under-40000-rented-share",
  "title": "家賃4万円未満の借家の割合",
  "description": "住宅・土地統計調査の借家 (専用住宅) のうち、1か月の家賃が4万円未満 (0円を含む)の住宅の割合。",
  "note": "標本調査の推計値。分母は家賃が分からない借家を除く。社宅などの安い借家も含む。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021454",
    "cdCat01": "1",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "01",
        "02",
        "03",
        "04"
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
        "10"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021454"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003355316",
        "cdCat01": "1",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "01",
            "02",
            "03",
            "04"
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
            "10"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355316"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000083788",
        "cdCat01": "001",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008"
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
            "015",
            "016",
            "017",
            "018",
            "019"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000083788"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081764",
        "cdCat01": "00700",
        "cdCat02": "001",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009"
          ],
          "denominatorCodes": [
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
            "015",
            "016",
            "017",
            "018",
            "019"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081764"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003016411",
        "cdTab": "34",
        "cdCat02": "00",
        "cdCat03": "00",
        "cdCat04": "00",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "01",
            "02",
            "04",
            "05",
            "07",
            "08",
            "09",
            "11"
          ],
          "denominatorCodes": [
            "01",
            "02",
            "04",
            "05",
            "07",
            "08",
            "09",
            "11",
            "12",
            "14",
            "15",
            "17",
            "18",
            "20",
            "21",
            "22",
            "24",
            "25",
            "26"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003016411"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105135",
        "cdTab": "34",
        "cdCat01": "00000",
        "cdCat02": "00000",
        "cdCat03": "00000",
        "cdCat07": "00001",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "00001",
            "00002",
            "00007",
            "00010",
            "00012",
            "00014",
            "00016",
            "00020"
          ],
          "denominatorCodes": [
            "00001",
            "00002",
            "00007",
            "00010",
            "00012",
            "00014",
            "00016",
            "00020",
            "00022",
            "00023",
            "00025",
            "00026",
            "00027",
            "00028",
            "00029",
            "00030",
            "00031",
            "00032",
            "00033"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105135"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1993
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000080739",
        "cdCat01": "00700",
        "cdCat03": "001",
        "cdCat04": "001",
        "cdCat05": "000",
        "axisRatio": {
          "axis": "cat06",
          "numeratorCodes": [
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009"
          ],
          "denominatorCodes": [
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
            "015",
            "016",
            "017",
            "018",
            "019"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000080739"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1988
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000080316",
        "cdCat01": "00700",
        "cdCat02": "001",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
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
          ],
          "denominatorCodes": [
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
            "015",
            "016",
            "017",
            "018",
            "019"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000080316"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      1988,
      1993,
      1998,
      2003,
      2008,
      2013,
      2018,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
