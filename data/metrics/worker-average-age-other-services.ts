import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workerAverageAgeOtherServices: MetricConfig = {
  "key": "worker-average-age-other-services",
  "title": "廃棄物処理・警備・人材派遣などのサービス業で働く人の平均年齢",
  "description": "産業が「サービス業（他に分類されないもの）」の就業者の平均年齢。",
  "note": "住んでいる県で数える。年齢が不詳の人は除いて計算している。",
  "unit": "歳",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450617",
    "cdTab": "2020_38",
    "cdCat01": "0",
    "cdCat02": "R",
    "cdCat03": "0",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450617"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003450706",
    "cdCat01": "0",
    "cdCat02": "R",
    "cdTab": "2020_38",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450706"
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
        "statsDataId": "0003175083",
        "cdCat01": "0000",
        "cdCat02": "1500",
        "cdCat03": "0000",
        "cdCat05": "3240",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003175083"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052129",
        "cdCat01": "000",
        "cdCat02": "800",
        "cdCat03": "000",
        "cdCat04": "323",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052129"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003175083",
        "cdCat01": "0000",
        "cdCat02": "1500",
        "cdCat03": "0000",
        "cdCat05": "3240",
        "cdTab": "1",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003175083"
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
        "statsDataId": "0003052129",
        "cdCat01": "000",
        "cdCat02": "800",
        "cdCat03": "000",
        "cdCat04": "323",
        "cdTab": "340",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052129"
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
  "years": {
    "years": [
      2010,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
