import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const infantCareByGrandparentsRate: MetricConfig = {
  "key": "infant-care-by-grandparents-rate",
  "title": "乳幼児の保育に祖父母が関わる割合",
  "description": "小学校に入る前の子のうち、日中の保育者として祖父母をあげた子の割合。",
  "note": "3年に1度の大規模調査の値。抽出調査で、世帯数は千世帯単位の推計値。複数回答。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003441541",
    "cdTab": "155",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "140"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003441541"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003200244",
        "cdTab": "155",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "140"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003200244"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003136772",
        "cdTab": "5260",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "3"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003136772"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003136333",
        "cdTab": "155",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "3"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003136333"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002041640",
        "cdTab": "155",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "140"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002041640"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003047111",
        "cdTab": "155",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "1"
          ],
          "numeratorCodes": [
            "3"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003047111"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004067811",
        "cdTab": "155",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "1"
          ],
          "numeratorCodes": [
            "3"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004067811"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003026780",
        "cdTab": "155",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "3"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003026780"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2022,
    "reason": "e-Stat のデータベースに2022年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2001,
      2004,
      2007,
      2010,
      2013,
      2016,
      2019,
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
