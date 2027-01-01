import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const denselyInhabitedDistrictPopulationChangeRate: MetricConfig = {
  "key": "densely-inhabited-district-population-change-rate",
  "title": "人口集中地区の人口増減率",
  "description": "市街地にあたる人口集中地区に住む人口の、5年前の調査からの増減率。",
  "note": "人口集中地区の範囲は調査ごとに設定し直されるため、同じ区域の人口の増減とは限らない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065883",
    "cdTab": "2025_35",
    "cdCat01": "0000A",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065883"
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004031804",
        "cdCat01": "0000A",
        "cdTab": "2020_35",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004031804"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445101",
        "cdCat01": "0000A",
        "cdTab": "2020_35",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445101"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003148500",
        "cdTab": "108",
        "cdCat01": "00711",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003148500"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture",
        "city"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "census",
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      2015,
      2020,
      2025
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateRdBu",
    "colorSchemeType": "diverging",
    "divergingMidpoint": "zero",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
