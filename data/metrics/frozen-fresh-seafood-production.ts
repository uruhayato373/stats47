import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const frozenFreshSeafoodProduction: MetricConfig = {
  "key": "frozen-fresh-seafood-production",
  "title": "生鮮冷凍水産物の生産量",
  "description": "加工場で凍らせるなどして作った生鮮冷凍水産物の生産量。",
  "note": "県内の加工場で生産した量。値が公表されない県は載せていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003261912",
    "cdTab": "100",
    "cdCat01": "100",
    "displayName": "水産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003261912"
  },
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001871347",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "水産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001871347"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003321443",
        "cdCat01": "001",
        "displayName": "水産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003321443"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "marine-products-distribution-survey",
  "seriesEnd": {
    "lastYear": 2019,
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
