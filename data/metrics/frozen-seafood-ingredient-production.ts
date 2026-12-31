import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const frozenSeafoodIngredientProduction: MetricConfig = {
  "key": "frozen-seafood-ingredient-production",
  "title": "魚介類の冷凍食品の生産量",
  "description": "冷凍食品のうち、魚介類を冷凍したものの生産量。",
  "note": "県内の加工場で生産した量。値が公表されない県は載せていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003269701",
    "cdCat01": "140",
    "displayName": "水産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003269701"
  },
  "denominator": "none",
  "surveyId": "marine-products-distribution-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003321442",
        "cdCat01": "005",
        "displayName": "水産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003321442"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001871346",
        "cdCat02": "005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "水産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001871346"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースの2020年の表は、多くの県の値が公表されず、値のある県が25に満たない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2015,
      2016,
      2017,
      2019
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
