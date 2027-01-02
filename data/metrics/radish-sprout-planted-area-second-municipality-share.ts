import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const radishSproutPlantedAreaSecondMunicipalityShare: MetricConfig = {
  "key": "radish-sprout-planted-area-second-municipality-share",
  "title": "かいわれだいこんの作付面積に占める上位市町村の割合",
  "subtitle": "県内2位の市町村",
  "description": "地域特産野菜生産状況調査で、県内のかいわれだいこんの作付面積のうち、作付面積が2番目に多い市町村が占める割合。",
  "note": "市町村の名前は県ごとに違う。県内の割合であり、作付面積の大きさは表さない。市町村の割合が公表された県だけが順位に入る（年により1〜2県）。",
  "unit": "%",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001874432",
    "cdCat02": "004",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "地域特産野菜生産状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001874432"
  },
  "surveyId": "regional-vegetable-production-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2016,
      2018
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003321027",
        "cdCat01": "004",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003321027"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366138",
        "cdCat01": "004",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366138"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う"
    }
  ],
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
