import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workersPerEstablishmentManufacturing: MetricConfig = {
  "key": "workers-per-establishment-manufacturing",
  "title": "製造業の1事業所当たりの従業者数",
  "description": "経済センサス‐活動調査で、製造業の民営事業所で働く人（事業従事者）の数を事業所数で割った数。",
  "note": "事業従事者は、従業者に他社からの出向・派遣者を加え、他社への出向・派遣者を除いた人数。",
  "unit": "人",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0004006340",
    "cdTab": "151-2021",
    "cdCat01": "E",
    "cdCat02": "0",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004006340"
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218722",
        "cdCat01": "000",
        "cdCat02": "01490",
        "cdTab": "929",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218722"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090193",
        "cdCat01": "000",
        "cdCat02": "1750",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "817"
          ],
          "denominatorCodes": [
            "811"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090193"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 0.01,
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218722",
        "cdCat01": "000",
        "cdCat02": "01490",
        "cdTab": "929",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218722"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2012,
      2016,
      2021
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "subtitle": "総数"
};
