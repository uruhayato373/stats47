import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const roundwoodOtherPrefectureShare: MetricConfig = {
  "key": "roundwood-other-prefecture-share",
  "title": "工場に入る丸太のうち他県産材の割合",
  "description": "工場に入荷した素材のうち、ほかの都道府県で生産された丸太が占める割合。",
  "note": "木材統計調査。県内の工場に入荷した素材（丸太）を数えた。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002017599",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1004"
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0002017599"
  },
  "denominator": "none",
  "surveyId": "wood-supply-demand-report",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001935371",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "004"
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0001935371"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003217413",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003217413"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003172467",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003172467"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001705247",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "004"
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0001705247"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003121995",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003121995"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097555",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097555"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094119",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094119"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003071190",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003071190"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003070037",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003070037"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055353",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055353"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2002,
        2003,
        2004,
        2005,
        2006,
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234619",
        "cdTab": "170",
        "cdCat02": "100",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "130"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234619"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003159347",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003159347"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066018",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1004"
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066018"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119472",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1004"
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119472"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004041996",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1004"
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0004041996"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003415782",
        "cdCat02": "100",
        "cdTab": "170",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "100"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003415782"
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
