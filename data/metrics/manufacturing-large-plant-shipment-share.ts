import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const manufacturingLargePlantShipmentShare: MetricConfig = {
  "key": "manufacturing-large-plant-shipment-share",
  "title": "大規模工場が占める出荷額の割合",
  "subtitle": "従業者300人以上",
  "description": "製造業の出荷額のうち、従業者300人以上の事業所が出荷した分の割合。",
  "note": "従業者4人以上の事業所が対象。2016年からの金額は、前の年の1年間の値。",
  "unit": "％",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003448120",
    "cdCat01": "22000000",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "03070"
      ],
      "denominatorCodes": [
        "03010"
      ]
    },
    "areaRemap": "prefecture-code-offset-2",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003448120"
  },
  "denominator": "none",
  "surveyId": "industrial-statistics",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003432908",
        "cdCat01": "22000000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03070"
          ],
          "denominatorCodes": [
            "03010"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003432908"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "areaRemap": "prefecture-code-offset-2"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389993",
        "cdCat01": "22000000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03070"
          ],
          "denominatorCodes": [
            "03010"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389993"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "areaRemap": "prefecture-code-offset-2"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003325922",
        "cdCat01": "22000000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03070"
          ],
          "denominatorCodes": [
            "03010"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003325922"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "areaRemap": "prefecture-code-offset-2"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003144077",
        "cdCat01": "06000000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03070"
          ],
          "denominatorCodes": [
            "03010"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144077"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003127800",
        "cdCat01": "06000000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03070"
          ],
          "denominatorCodes": [
            "03010"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003127800"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097828",
        "cdCat01": "06000000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03070"
          ],
          "denominatorCodes": [
            "03010"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097828"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094709",
        "cdCat01": "06000000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03070"
          ],
          "denominatorCodes": [
            "03010"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094709"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085431",
        "cdCat01": "06000000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03070"
          ],
          "denominatorCodes": [
            "03010"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085431"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003031535",
        "cdCat01": "06000000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03070"
          ],
          "denominatorCodes": [
            "03010"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031535"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003013992",
        "cdCat01": "06000000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03070"
          ],
          "denominatorCodes": [
            "03010"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013992"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412798",
        "cdTab": "9700",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "160"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412798"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2008,
      2009,
      2010,
      2012,
      2013,
      2014,
      2016,
      2017,
      2018,
      2019,
      2020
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
