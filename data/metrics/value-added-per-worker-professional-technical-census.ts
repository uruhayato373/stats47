import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const valueAddedPerWorkerProfessionalTechnicalCensus: MetricConfig = {
  "key": "value-added-per-worker-professional-technical-census",
  "title": "学術研究・専門・技術サービス業の働く人1人当たりの付加価値額",
  "description": "経済センサス‐活動調査で、学術研究・専門・技術サービス業の民営事業所の純付加価値額を事業従事者の数で割った額。",
  "note": "付加価値額は売上高から費用を引き、給与と税を足した額で、調査の前の年の1年間の額。企業全体の付加価値を事業所に割り振って推計する。",
  "unit": "万円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004006340",
    "cdTab": "160-2021",
    "cdCat01": "L",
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
        "cdCat02": "14330",
        "cdTab": "931",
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
        "cdCat02": "16640",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "828"
          ],
          "denominatorCodes": [
            "817"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090193"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "cdCat02": "14330",
        "cdTab": "931",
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
  "entities": ["prefecture", "city"],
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
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
