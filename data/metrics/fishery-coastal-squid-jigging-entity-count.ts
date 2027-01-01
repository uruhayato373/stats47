import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryCoastalSquidJiggingEntityCount: MetricConfig = {
  "key": "fishery-coastal-squid-jigging-entity-count",
  "title": "沿岸のいか釣り漁を営む経営体数",
  "description": "過去1年間に沿岸いか釣り漁を営んだ漁業経営体の数。",
  "note": "海に面した39都道府県が対象。1つの経営体が複数の漁業を営む場合は、それぞれに数える。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002144747",
    "cdCat02": "1028",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002144747"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001828485",
        "cdCat02": "030",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001828485"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003116919",
        "cdTab": "150",
        "cdCat01": "40",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003116919"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003123528",
        "cdTab": "150",
        "cdCat01": "40",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003123528"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003260176",
        "cdTab": "150",
        "cdCat01": "40",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003260176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2003,
      2008,
      2013,
      2018,
      2023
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "経営体/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
