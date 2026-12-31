import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignCapitalCompanyCount: MetricConfig = {
  "key": "foreign-capital-company-count",
  "title": "外国資本が入っている会社の数",
  "description": "資本金のうち外国の資本が占める比率が0％を超える会社企業の数。",
  "note": "本社の所在地の都道府県で数える。比率の大きさは問わない。",
  "unit": "社",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003111163",
    "cdTab": "040",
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
        "008"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003111163"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032690",
        "cdTab": "040",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "000",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032690"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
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
