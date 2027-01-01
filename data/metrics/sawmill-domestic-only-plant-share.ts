import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sawmillDomesticOnlyPlantShare: MetricConfig = {
  "key": "sawmill-domestic-only-plant-share",
  "title": "国産材だけを使う製材工場の割合",
  "description": "丸太を入荷した製材工場のうち、国産材だけを入荷した工場の割合。",
  "note": "製材工場が対象。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003415789",
    "cdTab": "140",
    "cdCat01": "100",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "110"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "木材統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003415789"
  },
  "denominator": "none",
  "surveyId": "wood-supply-demand-report",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003217449",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003217449"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218390",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218390"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218366",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218366"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003122004",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003122004"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097604",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097604"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094188",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094188"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093736",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093736"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094300",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094300"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093723",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093723"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001705266",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001705266"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001935390",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001935390"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002017620",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1005"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002017620"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066025",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1005"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066025"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119488",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1005"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119488"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004042003",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1005"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004042003"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234629",
        "cdCat02": "100",
        "cdCat03": "100",
        "cdTab": "140",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "100"
          ],
          "numeratorCodes": [
            "110"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234629"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234629",
        "cdCat02": "100",
        "cdCat03": "100",
        "cdTab": "140",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "100"
          ],
          "numeratorCodes": [
            "110"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234629"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234629",
        "cdCat02": "100",
        "cdCat03": "100",
        "cdTab": "140",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "100"
          ],
          "numeratorCodes": [
            "110"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234629"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234629",
        "cdCat02": "100",
        "cdCat03": "100",
        "cdTab": "140",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "100"
          ],
          "numeratorCodes": [
            "110"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234629"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234629",
        "cdCat02": "100",
        "cdCat03": "100",
        "cdTab": "140",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "100"
          ],
          "numeratorCodes": [
            "110"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234629"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234629",
        "cdCat02": "100",
        "cdCat03": "100",
        "cdTab": "140",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "100"
          ],
          "numeratorCodes": [
            "110"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234629"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2023
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
