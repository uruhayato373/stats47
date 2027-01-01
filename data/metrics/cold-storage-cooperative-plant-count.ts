import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const coldStorageCooperativePlantCount: MetricConfig = {
  "key": "cold-storage-cooperative-plant-count",
  "title": "漁協などが営む水産の冷凍・冷蔵工場の数",
  "description": "水産物を扱う冷凍・冷蔵工場のうち、漁業協同組合・漁連・漁業生産組合が経営する工場の数。",
  "note": "水産物を扱う冷凍・冷蔵工場が対象。",
  "unit": "工場",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002146448",
    "cdCat02": "1004",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002146448"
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
        "statsDataId": "0001844584",
        "cdCat01": "004",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001844584"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003119160",
        "cdCat01": "14",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003119160"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003122774",
        "cdCat01": "14",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003122774"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003260727",
        "cdTab": "320",
        "cdCat01": "130",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003260727"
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
    "isCalculated": false
  },
  "isActive": true
};
