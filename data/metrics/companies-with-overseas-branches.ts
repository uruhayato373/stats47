import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companiesWithOverseasBranches: MetricConfig = {
  "key": "companies-with-overseas-branches",
  "title": "海外に支所・支店がある企業の数",
  "description": "海外に1か所以上の支所・支社・支店を持つ企業の数。",
  "note": "本社の所在地の都道府県で数える。海外の子会社は含まない。2009年は法人だけを数える。2009年から2014年にかけて約3倍に増えており、調査の方法の違いを含む可能性がある。",
  "unit": "社",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003111200",
    "cdTab": "174",
    "cdCat01": "000",
    "cdCat03": "000",
    "cdCat04": "010",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "002",
        "003",
        "004",
        "005",
        "006",
        "007",
        "008",
        "009"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003111200"
  },
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032682",
        "cdTab": "042",
        "cdCat01": "000",
        "cdCat02": "000",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032682"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090086",
        "cdTab": "003",
        "cdCat02": "010",
        "cdCat03": "000",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009"
          ]
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090086"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い (この項目を公表した経済センサス‐基礎調査の表)"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2009,
      2012,
      2014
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "社/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
