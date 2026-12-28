import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soleProprietorAged70PlusRate: MetricConfig = {
  "key": "sole-proprietor-aged-70-plus-rate",
  "title": "70歳以上の事業主の割合",
  "subtitle": "個人企業",
  "description": "個人企業のうち、事業主が70歳以上の企業の割合。",
  "note": "6月1日現在の標本調査で、県ごとの小さな差は誤差のことがある。農林漁業・医療・教育などは調査の対象に入らない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003421713",
    "cdTab": "920",
    "cdCat01": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "6",
        "7"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "個人企業経済調査",
    "url": "https://www.stat.go.jp/data/kojinke/index.html"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2019,
    "to": 2025
  },
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
