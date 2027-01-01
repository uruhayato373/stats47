import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const frozenSardineProduction: MetricConfig = {
  "key": "frozen-sardine-production",
  "title": "冷凍いわしの生産量",
  "description": "生鮮冷凍水産物のうち、いわし類の生産量。",
  "note": "県内の加工場で生産した量。2020年から調べる県が減り、値のある県が少ない。値が公表されない県は載せていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003261912",
    "cdTab": "100",
    "cdCat01": "150",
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
        "cdCat02": "005",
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
        "cdCat01": "005",
        "displayName": "水産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003321443"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [2020],
      "source": {
        "kind": "estat",
        "statsDataId": "0001901012",
        "cdCat02": "005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "水産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001901012"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [2021],
      "source": {
        "kind": "estat",
        "statsDataId": "0001995543",
        "cdCat02": "1056",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "水産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001995543"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [2022],
      "source": {
        "kind": "estat",
        "statsDataId": "0002063717",
        "cdCat02": "1056",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "水産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002063717"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [2024],
      "source": {
        "kind": "estat",
        "statsDataId": "0004047180",
        "cdCat02": "1056",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "水産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004047180"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    }
  ],
  "denominator": "none",
  "surveyId": "marine-products-distribution-survey",
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2014, 2015, 2016, 2017, 2019, 2020, 2021, 2022, 2024]},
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
