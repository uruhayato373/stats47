import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const neverMarriedPopulationFemaleAge85plus: MetricConfig = {
  "isActive": true,
  "key": "never-married-population-female-age-85plus",
  "title": "未婚人口",
  "subtitle": "女性・85歳以上",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A1601152",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003445236",
    "cdCat01": "0",
    "cdCat02": "2",
    "cdCat03": "1",
    "cdCat04": "R4",
    "cdTab": "2020_01",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003445236"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003174980",
        "cdCat01": "0000",
        "cdCat02": "1450",
        "cdCat03": "0020",
        "cdCat04": "0010",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174980"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052123",
        "cdCat01": "002",
        "cdCat02": "585",
        "cdCat03": "001",
        "cdCat04": "000",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052123"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
