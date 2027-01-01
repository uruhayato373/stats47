import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inPrefecturePublicConstructionShare: MetricConfig = {
  "key": "in-prefecture-public-construction-share",
  "title": "県内の元請工事に占める公共工事の割合",
  "description": "都道府県内で施工された元請完成工事高のうち、公共が発注した工事が占める割合。",
  "note": "建設業の許可を受けた業者が対象で、工事を施工した都道府県で数える。2020年度以降は遡って集計し直した表の値で、2019年度以前とは水準が大きく違うため、年をまたいだ増減は比べられない。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004016774",
    "cdTab": "380",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "130"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "建設工事受注動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004016774"
  },
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126271",
        "cdTab": "380",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "110"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "construction-orders-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
