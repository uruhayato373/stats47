import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const industrialCropShareOfAgriculturalOutput: MetricConfig = {
  "key": "industrial-crop-share-of-agricultural-output",
  "title": "農業産出額に占める工芸農作物の割合",
  "description": "県の農業産出額のうち、工芸農作物 (茶・てん菜・こんにゃくいもなど)が占める割合。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001894252",
    "cdCat02": "011",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "生産農業所得統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001894252"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004049635",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1011"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agricultural-output-municipal-2022",
    "displayName": "市町村別農業産出額（推計）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049635"
  },
  "denominator": "none",
  "surveyId": "agricultural-income-statistics",
  "supplementalSources": [
    {
      "years": [
        2014,
        2015,
        2016,
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003273643",
        "cdCat01": "240",
        "displayName": "生産農業所得統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003273643"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002001471",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1011"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaTables": "agricultural-output-municipal-2020",
        "displayName": "市町村別農業産出額（推計）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002001471"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001886391",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "011"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaTables": "agricultural-output-municipal-2019",
        "displayName": "市町村別農業産出額（推計）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001886391"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874116",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "011"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaTables": "agricultural-output-municipal-2018",
        "displayName": "市町村別農業産出額（推計）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874116"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001782329",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "011"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaTables": "agricultural-output-municipal-2017",
        "displayName": "市町村別農業産出額（推計）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001782329"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003322467",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "011"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaTables": "agricultural-output-municipal-2016",
        "displayName": "市町村別農業産出額（推計）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003322467"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Statのデータベースに2018年より後の県別の構成割合の表が無い"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2014,
      2015,
      2016,
      2017,
      2018,
      2019,
      2020,
      2022
    ]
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
