import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agricultureForestryFisheryWorkerAverageAge: MetricConfig = {
  "key": "agriculture-forestry-fishery-worker-average-age",
  "title": "農林漁業の仕事をする人の平均年齢",
  "description": "職業が「農林漁業従事者」の就業者の平均年齢。",
  "note": "住んでいる県で数える。年齢が不詳の人は除いて計算している。",
  "unit": "歳",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450713",
    "cdCat01": "0",
    "cdCat02": "G",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450713"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003176500",
        "cdCat01": "1720",
        "cdCat02": "0000",
        "cdCat03": "1500",
        "cdCat04": "0000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003176500"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003067221",
        "cdCat01": "000",
        "cdCat02": "800",
        "cdCat03": "000",
        "cdCat04": "172",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003067221"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033205",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "007",
        "cdCat04": "001",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033205"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000034172",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "007",
        "cdCat04": "000",
        "cdCat05": "001",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000034172"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      2000,
      2005,
      2010,
      2015,
      2020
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
